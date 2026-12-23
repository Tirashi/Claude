'use strict';
/* port11.js : le port améliore ce que le laboratoire a trouvé. Chaque contrat rempli donne des plans, qui s'échangent contre l'amélioration de son choix.
   Les plans restants se calculent (gagnés - dépensés) : P.port={faits,dons,cours,livre,plus}. dons : améliorations prises ; plus : plans offerts. */
const rechFaite=r=>!!P.rech.faites[r],rechNom=r=>'Avec la recherche « '+recherche(r).nom+' »';
BONUS.sat=0;BONUS.portee=1;
Object.assign(DONS,{sat2(){BONUS.sat=Math.max(BONUS.sat,1);},sat3(){BONUS.sat=2;},portee(){BONUS.portee=2;},brasEco(){COUTS.bras={engrenage:.5};},tapisEco(){COUTS.tapis={plaque:.25};}});
// r : la recherche qu'il faut ; a : l'amélioration qu'il faut ; p2 : s'ouvre avec le palier 2
const AMELIOS=[
  ['Satellites',[
    {id:'sat2',nom:'Deuxième satellite',txt:'La station de Sablonne en suit un pour vous : deux satellites en l\'air',prix:1,p2:1},
    {id:'sat3',nom:'Troisième satellite',txt:'Les Phares du Nord se joignent au suivi : trois satellites en l\'air',prix:2,a:'sat2'}]],
  ['Bras et tapis',[
    {id:'portee',nom:'Bras longs',txt:'Un bras peut prendre ou poser à 2 cases, et passer par-dessus un tapis',prix:1,r:'bras1'},
    {id:'brasEco',nom:'Bras allégés',txt:'Un bras coûte moitié moins d\'engrenages',prix:1,r:'bras1'},
    {id:'tapisEco',nom:'Tapis allégés',txt:'Un tapis coûte moitié moins de plaques',prix:1,r:'tapis2'}]],
  ['Machines et hangar',[
    {id:'trepan',nom:'Trépans trempés',txt:'Les foreuses extraient 20 % plus vite',prix:1},
    {id:'vent',nom:'Pales profilées',txt:'Les éoliennes donnent 20 % de courant en plus',prix:1},
    {id:'labo',nom:'Échange de chercheurs',txt:'Les laboratoires étudient moitié plus vite',prix:1,p2:1},
    {id:'vapeur2',nom:'Chaudières calorifugées',txt:'Les centrales à vapeur donnent 80 kW au lieu de 60',prix:1,r:'vapeur'},
    {id:'cap',nom:'Rayonnages en hauteur',txt:'Les hangars gardent 200 pièces de plus de chaque sorte',prix:1},
    {id:'cap2',nom:'Hangars à étages',txt:'Encore 200 pièces de plus de chaque sorte',prix:1,a:'cap'}]],
  ['Recettes',[
    {id:'plaque2',nom:'Plaques laminées',txt:'2 lingots → 3 plaques, au lieu de 2',prix:1},
    {id:'engrenage2',nom:'Engrenages moulés',txt:'2 lingots → 3 engrenages, au lieu de 2',prix:1},
    {id:'beton2',nom:'Béton léger',txt:'2 calcaires → 3 bétons, au lieu de 2',prix:1},
    {id:'fil2',nom:'Fil étiré',txt:'1 lingot de cuivre → 3 fils, au lieu de 2',prix:1,r:'cuivre'},
    {id:'verre2',nom:'Verre flotté',txt:'3 sables → 2 verres, au lieu de 4 → 2',prix:1,r:'verre'},
    {id:'moteur2',nom:'Moteurs compacts',txt:'4 engrenages et 4 aimants → 4 moteurs, au lieu de 8 et 4',prix:1,r:'moteur'}]]];
const AMELIO=AMELIOS.flatMap(g=>g[1]),amelio=id=>AMELIO.find(a=>a.id==id);
// ce qui empêche de prendre une amélioration, ou rien
const bloque=a=>a.p2&&!P.phase.no?'Avec le palier 2':a.r&&!rechFaite(a.r)?rechNom(a.r):a.a&&!P.port.dons[a.a]?'Après « '+amelio(a.a).nom+' »':'';
const plansPort=()=>Math.max(0,CONTRATS.reduce((n,c)=>n+(P.port.faits[c.id]?c.plans||1:0),0)+(P.port.plus||0)-AMELIO.reduce((n,a)=>n+(P.port.dons[a.id]?a.prix:0),0));
const achetable=a=>!P.port.dons[a.id]&&!bloque(a)&&a.prix<=plansPort();
function prendDon(id){const a=amelio(id);if(!a||!achetable(a))return;P.port.dons[id]=1;DONS[id]();majSatellite();barre();majBandeau();fete('Amélioration : '+a.nom);dessineFen();}
function contratRempli(c){const p=P.port;p.faits[c.id]=1;p.cours=null;p.livre={};if(NAVIRE)NAVIRE.voyage=DUREE_VOYAGE;fete('Contrat rempli : '+c.client);ongletPort='amelio';if(fen=='port')dessineFen();else ouvreFen('port');}
// parties d'avant les plans : la récompense en attente devient un plan, et qui avait déjà trois satellites les garde
function majPort(){const p=P.port;if(p.recompense){p.faits[p.recompense]=1;p.recompense=null;p.cours=null;p.livre={};}
  if(!p.v){p.v=2;if(rechFaite('constel')){p.plus=(p.plus||0)+3;p.dons.sat2=p.dons.sat3=1;}}}

// ---------------------------------------------------------------- contrats en plus : une dizaine en tout, et ils ont une fin
CONTRATS.splice(3,0,{id:'moulins',client:'Moulins de l\'Est',q:{beton:60,plaque:60},mot:'Le vent a tout couché, sauf nous. On relève les moulins, mais il faut des socles et des ailes.'});
CONTRATS.push(
  {id:'radio',palier:2,client:'Radio des Îles',q:{aimant:80},mot:'On émet depuis un grenier. Avec des aimants, on ferait de vrais haut-parleurs, et on vous entendrait partout.'},
  {id:'observ',palier:2,plans:2,client:'Observatoire du Col',q:{verre:100,circuit:60},mot:'Nos miroirs sont fendus. Réparez l\'observatoire, et nous suivrons vos satellites jour et nuit.'},
  {id:'ponts',palier:2,plans:2,client:'Ponts et Chaussées',q:{beton:150,moteur:40},mot:'La grande route est coupée en onze endroits. Du béton et des moteurs, et les îles se rejoignent.'});

// ---------------------------------------------------------------- fenêtre
let ongletPort='contrats';
const nPlans=n=>n+' plan'+(n>1?'s':'');
function fenPort(){const p=P.port,c=contratCours(),n=plansPort();let h='<h2>Le port</h2>';if(!ouvert('port'))return h+'<p>Le port s\'ouvre avec la recherche « Le port ».</p>';
  h+='<div class="seg onglets">'+[['contrats','Contrats'],['amelio','Améliorations'+(n?' · '+nPlans(n):'')]].map(([k,t])=>`<button data-op="${k}" class="${ongletPort==k?'on':''}">${t}</button>`).join('')+'</div>';
  if(ongletPort=='contrats'){h+=`<p>${nb('port')?'Chaque contrat rempli donne des plans. Ils s\'échangent contre des améliorations.':'Pose d\'abord le terminal, sur son quai au sud de l\'île.'}</p><div class="cartes trois">`;
    for(const x of CONTRATS.filter(c=>(c.palier||1)<=palier()).sort((a,b)=>(p.faits[a.id]||0)-(p.faits[b.id]||0))){const f=p.faits[x.id],e=p.cours==x.id;
      h+=`<div class="carte${f?' faite':e?' encours':''}"><b>${x.client}</b>${f?'':`<span class="radio">${x.mot}</span><div class="ligne">${Object.entries(x.q).map(([t,q])=>`<span class="ct">${ico(t)}${e?(p.livre[t]||0)+' / ':''}${q} ${nomBas(t)}</span>`).join(' ')}</div>`}${e?`<div class="jauge"><div style="width:${somme(p.livre)/somme(x.q)*100}%"></div></div>`:''}<em>${f?'Rempli':nPlans(x.plans||1)+(e?' · en cours, livre par bras au terminal':nb('port')&&!c?` <button data-ct="${x.id}">Accepter</button>`:c?' · un seul contrat à la fois':'')}</em></div>`;}
    return h+'</div>';}
  h+=`<p><b>${n?nPlans(n)+' à dépenser.':'Aucun plan pour l\'instant.'}</b> Le laboratoire trouve les nouveautés, le port les améliore. Rien n'est perdu : ce que tu ne prends pas reste au catalogue.</p>`;
  for(const [g,l] of AMELIOS)h+=`<h3 class="grp">${g}</h3><div class="cartes trois">`+l.map(a=>{const pris=p.dons[a.id],b=bloque(a);return `<div class="carte am${pris?' faite':b?' ferme':''}"><b>${a.nom}</b><span>${a.txt}</span><em>${pris?'Prise':b||(achetable(a)?`<button data-don="${a.id}">Prendre · ${nPlans(a.prix)}</button>`:nPlans(a.prix))}</em></div>`;}).join('')+'</div>';
  return h;}

// ---------------------------------------------------------------- portée d'un bras : 1 ou 2 cases, de chaque côté. [prend, pose]
let PORTEE=[1,1];
const porteeDe=a=>[a.ar||1,a.av||1],codePortee=a=>(a.ar||1)*10+(a.av||1);
const ALLONGE=1.9;
function allonge(modele,R){const l=R[0]>1||R[1]>1,b=modele.getObjectByName('element-b');b.scale.set(l?1.2:1,l?ALLONGE:1,l?ALLONGE:1);return modele;}
function setPortee(a,R){const m=BONUS.portee;a.ar=Math.min(m,R[0]||1);a.av=Math.min(m,R[1]||1);allonge(a.obj,porteeDe(a));a.poses=null;return a;}
const modeleBras=R=>{const g=new THREE.Group(),a=clone('fk:robot-arm-a');a.scale.setScalar(SA);g.add(a);return allonge(g,R||[1,1]);};
// gestes du bras long : il lève plus haut, et descend à 1 ou 2 cases selon le côté
function posesBras(a){if(a.poses)return a.poses;const q=(a.ar||1)>1||(a.av||1)>1?ALLONGE:1;return a.poses=q==1?{haut:POSE_HAUT,ta:[POSE_TAPIS,POSE_TAPIS],ba:[POSE_BAT,POSE_BAT]}:{haut:ik(1.3,1.5,q),ta:[ik(a.ar||1,.52,q),ik(a.av||1,.52,q)],ba:[ik(a.ar||1,.9,q),ik(a.av||1,.9,q)]};}
function changePortee(a,R){if(a.porte&&a.phase!='attend'){oteItem(a.porte.m);P.stock[a.porte.t]=(P.stock[a.porte.t]||0)+1;entreIci(HANGAR,a.porte.t,1);a.porte=null;a.phase='revient';a.t=0;}setPortee(a,R);}
const SUITE_P=[[1,1],[2,1],[1,2],[2,2]],suiteP=R=>SUITE_P[(SUITE_P.findIndex(q=>q[0]==R[0]&&q[1]==R[1])+1)%4],motPortee=R=>`Prend à ${R[0]} case${R[0]>1?'s':''}, pose à ${R[1]}`;
function touchePortee(o){if(BONUS.portee<2){message('Les bras longs s\'obtiennent au port, avec un plan');return;}
  if(outil=='bras'){PORTEE=suiteP(PORTEE);S.remove(fantome);fantome=modeleFantome('bras');S.add(fantome);if(dernier)survol(caseSous(dernier));message(motPortee(PORTEE));}
  else if(!outil&&o&&o.type=='bras'){geste(()=>changePortee(o,suiteP(porteeDe(o))));message(motPortee(porteeDe(o)));if(SEL)majSel();if(dernier)survol(caseSous(dernier));}}
const choixPortee=o=>BONUS.portee<2?'':['Prend à','Pose à'].map((t,i)=>`<h4>${t}</h4><div class="ligne">${[1,2].map(n=>`<button class="garde${porteeDe(o)[i]==n?' on':''}" data-a="po-${i}-${n}">${n} case${n>1?'s':''}</button>`).join('')}</div>`).join('');
