'use strict';
/* essais11.js : les parties d'essai (menu Échap, onglet « Essais »). Une usine toute faite par étape, et des outils pour débloquer, remplir, bâtir d'un coup.
   Une partie d'essai a sa propre sauvegarde (« usine11.essai ») : la vraie partie n'est jamais écrite pendant ce temps.
   Les usines viennent de points11.js, fabriqué par outils/usine-essais.js. P.essai garde les réglages : {plein, vite, courant, monte}. */
const DEPARTS=[
  ['vide','Île vide','Le tout début, sans toucher à ta partie.'],
  ['base','Usine de base','Plaques, engrenages et béton arrivent au hangar. Rien n\'est encore cherché.'],
  ['port','Recherche et ascenseur','Le laboratoire tourne, les fondations se remplissent, le port est à poser.'],
  ['cuivre','Début du palier 2','Les fondations sont livrées : cuivre, verre et pas de tir à faire.'],
  ['fusee','Première fusée','Le pas de tir est nourri, la fusée est prête : choisis un satellite.'],
  ['fioles','Circuits et fioles bleues','Cuivre, fils, aimants, circuits, et l\'assembleuse à fioles II près du hangar. Le courant est juste.'],
  ['vapeur','Eau et vapeur','La même usine, avec le verre et une centrale à vapeur en marche.'],
  ['ancrage','Moteurs et ancrage','Tout le palier 2 est bâti et l\'ascenseur commence à recevoir ses pièces.'],
  ['fin','Début du palier 3','La tour est ancrée, la grande usine tourne : acier et silicium à chercher.'],
  ['acier','Premières poutres','Deux aciéries et l\'assembleuse à poutres nourrissent la tour. Le silicium reste à faire.'],
  ['silicium','Fioles violettes','Four à arc, semi-conducteurs et fioles III : tout le palier 3 est bâti, la tour monte.'],
  ['tour','Palier 3 terminé','La tour est debout, avec sa station.'],
  ['tours','Tours logistiques','La grande usine, avec un second hangar et deux tours : l\'une nourrit un pas de tir à l\'ouest.']];
const aEssai=()=>{try{return !!localStorage.getItem('usine11.essai');}catch(e){return false;}};
// ---------------------------------------------------------------- entrer et sortir
// t : la sauvegarde à ouvrir en essai ; null : une île vide ; undefined : l'essai déjà enregistré
function ouvreEssai(t){sauve();
  try{if(t===null)localStorage.removeItem('usine11.essai');else if(t)localStorage.setItem('usine11.essai',t);sessionStorage.setItem('usine11.mode','essai');}catch(e){message('Ce navigateur manque de place pour une partie d\'essai');return;}
  effacee=true;location.reload();}
function quitteEssai(){sauve();effacee=true;try{sessionStorage.removeItem('usine11.mode');}catch(e){}location.reload();}
async function deplie(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();}
let essaiCharge=false;
async function partDe(id){if(essaiCharge)return;if(id=='vide'){ouvreEssai(null);return;}essaiCharge=true;message('L\'usine se prépare…');
  try{const D=JSON.parse(await deplie(POINTS_ESSAI[id]));D.P.essai={monte:1};ouvreEssai(JSON.stringify(D));}catch(e){message('Cette usine n\'a pas pu être chargée');}essaiCharge=false;}
function copieEnEssai(){const D=JSON.parse(photo());D.P.essai={};ouvreEssai(JSON.stringify(D));}

// ---------------------------------------------------------------- les outils, seulement en essai
const reglageE=()=>P.essai=P.essai||{};
function finitTout(){for(const b of chantiers){b.recu=Object.assign({},b.cout);b.montee=1;}for(const q of PLANS.splice(0))pretPlan(q.o);}
// 3/4 de la place, ni plus ni moins : les bras ont toujours de quoi prendre, et les tapis qui arrivent ne se bouchent jamais
function garnit(){const n=Math.floor(capacite()*.75);for(const t of MAT){P.stock[t]=n;for(const b of bats)if(b.pret&&TYPES[b.t].entrepot)(b.ici=b.ici||{})[t]=n;}}
function simEssai(){const E=P.essai;COURANT_LIBRE=!!(E&&E.courant);if(!E)return;if(E.monte){finitTout();delete E.monte;}if(E.plein)garnit();if(E.vite)finitTout();}
// ouvrir un palier : les phases d'avant sont livrées d'office
function ouvrePalier(n){const F=P.phase;if(palier()>=n)return;F.faite=true;F.no=n-1;F.livre={};pageR=null;reglePhase();barre();}
function trouve(id){const r=recherche(id);if(P.rech.faites[id])return;ouvrePalier(r.palier||1);if(r.apres)trouve(r.apres);P.rech.faites[id]=1;if(r.fait)r.fait();nettoieRech();barre();}
const rechDe=n=>RECH.filter(r=>(r.palier||1)==n&&!P.rech.faites[r.id]);
// avancer : le jeu calcule par petits bouts entre deux images, sans figer la page
let avanceE=0;function avanceVite(){const f=performance.now()+30;while(avanceE>0&&performance.now()<f){pas(.05);avanceE-=.05;}
  if(avanceE>0){message('Encore '+Math.ceil(avanceE/60)+' min de jeu à passer');requestAnimationFrame(avanceVite);}else{avanceE=0;message('C\'est passé');}}
const OUTILS_E={
  copie:copieEnEssai,reprend(){ouvreEssai();},quitte:quitteEssai,part:partDe,
  regle(k){const E=reglageE();E[k]=!E[k];if(!vit11)simEssai();},
  trouve,palier(n){ouvrePalier(+n);for(const r of rechDe(+n))trouve(r.id);message('Recherches du palier '+n+' trouvées');},
  asc(){if(P.phase.fin3)return;if(P.phase.no==2&&!P.rech.faites.tete)trouve('tete');P.phase.livre=Object.assign({},PHASE);ouvreFen(fen);phaseLivree();},
  fusee(){const L=bats.filter(b=>b.t=='tir'&&b.pret);for(const b of L)b.stock=Object.assign({},b.stock,besoinFusee(b));message(L.length?'Fusée prête':'Pose d\'abord un pas de tir');},
  plans(){P.port.plus=(P.port.plus||0)+5;message('5 plans du port de plus');},
  retombe(){for(const v of P.sat.vols)v.reste=Math.min(v.reste,20);message(P.sat.vols.length?'Les satellites retombent dans 20 secondes':'Aucun satellite en vol');},
  avance(){const l=!avanceE;avanceE+=300;if(l)avanceVite();}};
function actionEssai(k,v){if(!ESSAI&&!['copie','reprend','part'].includes(k))return;OUTILS_E[k](v);if(fen)dessineFen();}

// ---------------------------------------------------------------- l'onglet et le bandeau
function fenEssais(){const lg=(t,s,b)=>`<div class="lg"><div><b>${t}</b><small>${s}</small></div>${b}</div>`,bt=(k,n,v)=>`<button data-ess="${k}"${v!=null?` data-v="${v}"`:''}>${n}</button>`;let h='';
  if(ESSAI){const E=P.essai||{},oui=(k,t,s)=>lg(t,s,`<div class="seg"><button data-ess="regle" data-v="${k}" class="${E[k]?'on':''}">${E[k]?'Oui':'Non'}</button></div>`),RR=[1,2,3].map(rechDe),reste=RR.flat();
    h+=lg('Tu es dans une partie d\'essai','Ta vraie partie attend, intacte.',bt('quitte','Revenir à ma partie'))
      +oui('plein','Hangars toujours garnis','Chaque pièce que tu sais utiliser reste en stock.')+oui('vite','Construction immédiate et gratuite','Tout ce que tu poses est bâti aussitôt.')+oui('courant','Courant à volonté','Une machine reliée à un poteau n\'en manque jamais.')
      +lg('Recherches',reste.length?'D\'un coup, ou une par une avec ce dont elle dépend.':'Tout est trouvé.',`<div class="bts">${RR.map((l,i)=>l.length?bt('palier','Tout le palier '+(i+1),i+1):'').join('')}</div>`)
      +(reste.length?`<div class="bts pt">${reste.map(r=>bt('trouve',r.nom,r.id)).join('')}</div>`:'')
      +lg('Aller plus loin','Sans attendre l\'usine.',`<div class="bts">${P.phase.fin3?'':bt('asc','Finir la phase de l\'ascenseur')}${bt('fusee','Remplir la fusée')}${bt('plans','5 plans du port')}${bt('retombe','Faire retomber les satellites')}${bt('avance','Passer 5 minutes')}</div>`);}
  else h+='<p>Une partie d\'essai a sa propre sauvegarde : la tienne ne bouge pas, et tu y reviens d\'un clic. Une fois dedans, cet onglet donne aussi de quoi débloquer les recherches, garnir les hangars et bâtir d\'un coup.</p>'
      +lg('Copier ma partie','Ton usine telle qu\'elle est, pour y essayer ce que tu veux.',bt('copie','Essayer dessus'))+(aEssai()?lg('Reprendre l\'essai','La dernière partie d\'essai, là où tu l\'as laissée.',bt('reprend','Reprendre')):'');
  return h+`<h3>${ESSAI?'Changer de point de départ':'Partir d\'une usine déjà bâtie'}</h3>`+(aEssai()?'<p>Un nouvel essai remplace le précédent, jamais ta partie.</p>':'')+DEPARTS.map(([id,t,s])=>lg(t,s,bt('part','Commencer',id))).join('');}
if(ESSAI&&!DEMO){const o=document.createElement('div');o.id='essai';o.innerHTML='<b>Partie d\'essai</b><button data-ess="outils">Outils</button><button data-ess="quitte">Revenir à ma partie</button>';document.body.append(o);
  o.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.ess=='quitte')quitteEssai();else{ongletMenu='essais';if(fen!='menu')ouvreFen('menu');else dessineFen();}};}
