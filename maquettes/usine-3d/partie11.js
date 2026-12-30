'use strict';
/* partie11.js : la partie de la maquette 11 (« Rallumer le ciel », palier 1 : Fondations).
   Coûts, hangar partagé, recherche, port, ascenseur, objectifs, sauvegarde, pose à la souris, fiche.
   Le bandeau, le menu de construction, les panneaux et les fenêtres sont dans interface11.js.
   S'appuie sur moteur11.js (même portée globale : ne pas réutiliser un nom de fonction). */
// ---------------------------------------------------------------- réglages
const MAT=['plaque','beton','engrenage'];
const COUTS={tapis:{plaque:.5},bras:{engrenage:1},separ:{plaque:2,engrenage:1},fusion_t:{plaque:2,engrenage:1},pont:{plaque:4,engrenage:2},poteau:{plaque:1},
  foreuse:{plaque:10,engrenage:5},fonderie:{plaque:8,beton:10},asm1:{plaque:10,beton:5,engrenage:5},cim:{plaque:10,beton:5,engrenage:5},lab:{plaque:10,beton:10,engrenage:5},
  eol:{plaque:6,beton:4,engrenage:2},solaire:{plaque:14,beton:6},stock:{plaque:10,beton:10},depot:{plaque:30,beton:30,engrenage:10},port:{plaque:40,beton:60,engrenage:20}};
const DEPART={plaque:260,beton:130,engrenage:90};
let PHASE={beton:400,plaque:200,engrenage:100};
const PHASES=['Fondations','Ancrage','Tour','Câble','Grimpeurs','Station'];
const RECH=[
  {id:'pont',nom:'Aires de stockage',prix:20,don:'Un tampon de 200 pièces d\'une seule sorte, à poser sur une ligne',img:'stock'},
  {id:'vite',nom:'Drones rapides',prix:30,don:'Les drones de construction volent moitié plus vite',img:'depot',fait(){REG.vol=16.5;}},
  {id:'caisse',nom:'Grosses caisses',prix:30,apres:'vite',don:'Chaque drone porte 32 pièces par voyage au lieu de 16',img:'i_beton',fait(){REG.charge=32;}},
  {id:'bras1',nom:'Bras rapides',prix:40,don:'Tous les bras passent de 45 à 65 pièces par minute',img:'bras',fait(){REG.bras=Math.max(REG.bras,1.6);}},
  {id:'bras2',nom:'Bras à servomoteurs',prix:80,apres:'bras1',don:'Tous les bras passent à 90 pièces par minute',img:'bras',fait(){REG.bras=2.5;}},
  {id:'solaire',nom:'Champ solaire',prix:40,don:'9 kW sur 6 × 4 cases, contre 5 kW pour une éolienne',img:'solaire'},
  {id:'port',nom:'Le port',prix:60,don:'Le terminal : il reçoit les commandes de ceux qui comptent sur nous',img:'port'},
  {id:'plans',nom:'Plans',prix:60,apres:'port',don:'Garder un groupe de machines sous un nom et le reposer quand on veut',img:'plans'}];
const DEBLOQUE={stock:'pont',solaire:'solaire',port:'port'};   // élément -> recherche qui l'ouvre
const CONTRATS=[
  {id:'ville',client:'Ville de Sablonne',q:{beton:80},mot:'Notre digue a cédé pendant la tempête et plus aucun satellite ne nous annonce la prochaine. Il nous faut du béton.'},
  {id:'naval',client:'Chantier naval du Cap',q:{plaque:120},mot:'Sans navigation, nos bateaux restent à quai. On les répare pour guider les convois à l\'ancienne. Envoyez des plaques.'},
  {id:'mines',client:'Mines du Sud',q:{engrenage:60},mot:'Nos treuils sont grillés, on remonte tout à la main. Des engrenages, et on repart.'}];
Object.assign(TYPES.asm1,{rec:['1 lingot de fer → 1 plaque ou 1 engrenage','1 engrenage → 1 fiole de données I','Une fonderie en nourrit une'],alt:null});
TYPES.fonderie.rec=['1 minerai de fer → 1 lingot de fer','Une foreuse en nourrit deux'];TYPES.eol.rec=['Environ 5 kW, jour et nuit','Collée à une autre source, elle partage son courant sans poteau'];TYPES.solaire.rec=['9 kW','Collé à une autre source, il partage son courant sans poteau'];TYPES.solaire.kw=9;TYPES.stock.tampon=1;
TYPES.stock.rec=['Tampon de 200 pièces d\'une seule sorte : un bras la remplit, un autre la vide','Posée sur un tapis droit, elle s\'y branche avec ses deux bras','Les chantiers n\'y puisent jamais'];
TYPES.depot.rec=['Ce qui entre ici sert à construire partout : tous les hangars partagent leur stock','Trois drones de plus, 400 places de plus par sorte','Un bras posé contre lui peut aussi en sortir des pièces, parmi celles qui y sont entrées'];TYPES.depot.nom='Hangar';
TYPES.poteau.rec=['Relie les autres poteaux à 12 cases. Glisser en pose une ligne','Donne le courant à ce qui est à 6 cases'];TYPES.foreuse.rec=['30 minerais / min, posée sur un gisement','Elle verse sur le tapis placé devant sa flèche'];
TYPES.port.rec=['Reçoit les pièces des contrats, par bras, sur n\'importe quel côté'];TYPES.site.rec=['Six phases de pièces, livrées par bras sur n\'importe quel côté'];
TYPES.lab.rec=['Étudie 15 fioles / min pour la recherche choisie'];
const TYP_OUTIL={tapis:{nom:'Tapis',rec:['Jusqu\'à 210 pièces / min. Se trace en glissant','Passe par-dessus les tapis qu\'il traverse','Tiré du côté d\'un tapis en marche, il y pose un séparateur','D\'une machine à l\'autre, il pose ses bras (Maj : sans bras)']},bras:{nom:'Bras',rec:['Se tire du départ à l\'arrivée, ou se pose d\'un clic : R le tourne','45 pièces / min au départ, plus avec la recherche']}};
const infoType=k=>TYPES[k]||TYP_OUTIL[k];
const BARRE=[['log','Logistique',['tapis','bras','separ','fusion_t','stock','depot']],['ext','Extraction',['foreuse']],['usi','Usines',['fonderie','cim','asm1','lab']],['ene','Énergie',['eol','solaire','poteau']],['pro','Port',['port']]];
let P,HANGAR,SITE,NAVIRE;
const nouvellePartie=()=>({stock:Object.assign({},DEPART),rech:{faites:{},cours:null,file:[],prog:{}},port:{faits:{},dons:{},cours:null,livre:{},v:2},phase:{livre:{},faite:false},sat:{vols:[],file:[],auto:{},lances:0,max:0},fait:{},entres:{},etape:0,temps:0,debut:0});
const el=id=>document.getElementById(id),nf=n=>Math.floor(n).toLocaleString('fr-FR');
const nomItem=t=>(ITEMS[t]||{nom:t}).nom;const nomBas=t=>nomItem(t).toLowerCase().replace(/ (i{1,3}|iv|vi?)$/,m=>m.toUpperCase());
const ouvert=k=>k=='tir'?tirOuvert():!DEBLOQUE[k]||!!P.rech.faites[DEBLOQUE[k]];
const nb=(t,f)=>bats.filter(b=>b.t==t&&b.pret&&(!f||f(b))).length;

// ---------------------------------------------------------------- stock des hangars
const capacite=()=>(400+BONUS.hangar)*Math.max(1,nb('depot'))+BONUS.cap;
function paye(c){for(const m in c)if((P.stock[m]||0)<c[m])return false;for(const m in c)P.stock[m]-=c[m];return true;}
function rembourse(c){for(const m in c)P.stock[m]=(P.stock[m]||0)+c[m];}
// sortie par bras : un hangar ne rend que ce qui est entré chez lui (sinon deux hangars remplaceraient les tapis), et garde une réserve pour les chantiers
function entreIci(b,t,n){b.ici=b.ici||{};b.ici[t]=(b.ici[t]||0)+n;}
// ce que les chantiers et les pièces en attente doivent encore recevoir : un bras ne le leur prend pas
let ATT={},attT=-1;function attendu(t){const i=Math.floor(temps*2);if(i!=attT){attT=i;ATT={};for(const c of chantiers)for(const m in c.cout)ATT[m]=(ATT[m]||0)+Math.max(0,c.cout[m]-(c.recu[m]||0)-(c.route[m]||0));for(const q of PLANS)for(const m in q.cout)ATT[m]=(ATT[m]||0)+q.cout[m];}return ATT[t]||0;}
const RESERVE=50,sortDuHangar=a=>{const c=cible(a,'ar');return !!c&&c.type=='bat'&&!!TYPES[c.t].entrepot;};
function pieceSortie(a,c,dst){if(!c.pret||dst.type=='bat'&&TYPES[dst.t].entrepot)return null;c.ici=c.ici||{};const g=a.reserve==null?RESERVE:a.reserve;
  return (a.prend?[a.prend]:estTour(dst)?MAT.filter(t=>demandeAilleurs(dst,t)).sort((x,y)=>(dst.stock[x]||0)-(dst.stock[y]||0)):dst.type=='bat'?MAT:[]).find(t=>(c.ici[t]||0)>=1&&(P.stock[t]||0)>=Math.max(g,attendu(t))+1&&accepte(dst,t)&&(dst.type!='tapis'||libreSur(dst)))||null;}
function veut(b,t){const T=TYPES[b.t];if(T.entrepot)return (P.stock[t]||0)<capacite();if(T.ascenseur)return !P.phase.fin3&&(P.phase.livre[t]||0)<(PHASE[t]||0);const c=contratCours();return !!c&&(P.port.livre[t]||0)<(c.q[t]||0);}
// l'ascenseur ne prend que les pièces de sa phase ; seule une pièce déjà dans la pince d'un bras est rendue au hangar. Le reste des tapis se vide d'un clic (videLignes)
const surplus=t=>!!P.phase.no&&(P.phase.fin3||(P.phase.livre[t]||0)>=(PHASE[t]||0));
function recoit(b,t){const T=TYPES[b.t];if(T.ascenseur&&surplus(t)){P.stock[t]=(P.stock[t]||0)+1;entreIci(HANGAR,t,1);return;}compteFlux(t,1,T.entrepot?'h':'l');
  if(T.entrepot){entreIci(b,t,1);P.stock[t]=(P.stock[t]||0)+1;P.entres[t]=(P.entres[t]||0)+1;}
  else if(T.ascenseur){P.phase.livre[t]=(P.phase.livre[t]||0)+1;if(P.phase.livre[t]==PHASE[t])message('L\'ascenseur a tout ce qu\'il lui faut : '+nomBas(t));verifiePhase();}
  else{P.port.livre[t]=(P.port.livre[t]||0)+1;const c=contratCours();if(Object.keys(c.q).every(m=>(P.port.livre[m]||0)>=c.q[m]))contratRempli(c);}}
const avancePhase=()=>P.phase.fin3?1:Object.keys(PHASE).reduce((a,m)=>a+Math.min(PHASE[m],P.phase.livre[m]||0),0)/somme(PHASE),phaseFinie=()=>P.phase.faite;
// les lignes qui mènent à l'ascenseur, remontées jusqu'au premier séparateur, et ce qu'elles portent d'inutile
function lignesAsc(){const amont=new Map(),vus=new Set(),file=[],T=[],B=[];for(const q of tapis.values()){if(q.noeud=='separ')continue;const n=voisinF(q,q.d);if(n){if(!amont.has(n))amont.set(n,[]);amont.get(n).push(q);}}
  for(const a of bras)if(!a.attend&&cible(a,'av')==SITE){const q=cible(a,'ar');if(q&&q.type=='tapis'&&!vus.has(q)){vus.add(q);file.push(q);}}
  while(file.length){const q=file.pop();T.push(q);if(q.noeud=='separ')continue;for(const n of amont.get(q)||[])if(!vus.has(n)){vus.add(n);file.push(n);}}
  for(const a of bras)if(a.porte&&vus.has(cible(a,'av')))B.push(a);return {T,B};}
const inutile=t=>!veut(SITE,t);
function resteLignes(){const N={},{T}=lignesAsc();for(const q of T)for(const i of q.items)if(inutile(i.t))N[i.t]=(N[i.t]||0)+1;return Object.entries(N);}
function videLignes(){const {T,B}=lignesAsc();let n=0;const rend=(t,m)=>{oteItem(m);P.stock[t]=(P.stock[t]||0)+1;entreIci(HANGAR,t,1);n++;};
  for(const q of T)q.items=q.items.filter(i=>!inutile(i.t)||(rend(i.t,i.m),false));for(const a of B)if(inutile(a.porte.t)){rend(a.porte.t,a.porte.m);a.porte=null;a.phase='revient';a.t=0;}
  message(n+' pièces renvoyées au hangar');}
const contratCours=()=>CONTRATS.find(c=>c.id==P.port.cours),portActif=()=>!!contratCours();
// ---------------------------------------------------------------- recherche
const recherche=id=>RECH.find(r=>r.id==id);
const verrou=r=>(r.palier||1)>palier()||r.apres&&!P.rech.faites[r.apres]&&P.rech.cours!=r.apres&&!P.rech.file.includes(r.apres);
// arrêter une recherche retire aussi celles qui en dépendent : rien ne reste en attente sans pouvoir avancer
function nettoieRech(){const R_=P.rech,L=[];for(const id of [R_.cours,...R_.file]){const r=recherche(id);if(r&&!R_.faites[id]&&!L.includes(id)&&(!r.apres||R_.faites[r.apres]||L.includes(r.apres)))L.push(id);}R_.cours=L.shift()||null;R_.file=L;}
function choisitRecherche(id){const R_=P.rech;if(R_.faites[id])return;if(R_.cours==id||R_.file.includes(id)){if(R_.cours==id)R_.cours=null;else R_.file.splice(R_.file.indexOf(id),1);nettoieRech();dessineFen();return;}if((recherche(id).palier||1)>palier()){message(ouvreQuand(recherche(id).palier));return;}if(verrou(recherche(id))){message('Il faut d\'abord « '+recherche(recherche(id).apres).nom+' »');return;}if(!R_.cours)R_.cours=id;else R_.file.push(id);dessineFen();}
function paquetEtudie(t){const R_=P.rech,r=recherche(R_.cours);t=t||'paquet1';if(!r||!resteRech()[t])return false;   // une fiole de trop retourne dans le laboratoire
  const i=FIOLES.findIndex(f=>f[0]==t),g=FIOLES[i][2],e='etudie'+(i?i+1:'');R_[g]=R_[g]||{};R_[g][r.id]=(R_[g][r.id]||0)+1;P.fait[e]=(P.fait[e]||0)+1;
  if(!Object.keys(resteRech()).length){R_.faites[r.id]=1;if(r.fait)r.fait();R_.cours=R_.file.shift()||null;fete('Recherche terminée : '+r.nom);barre();}return true;}
// ---------------------------------------------------------------- récompenses du port
const DONS={cap(){BONUS.cap=200;},vent(){BONUS.eol=1.2;},trepan(){BONUS.foreuse=1.2;},beton2(){TYPES.cim.choix=['beton','beton2'];},plaque2(){ajouteAsm('plaque2');},engrenage2(){ajouteAsm('engrenage2');}};
function ajouteAsm(r){if(!TYPES.asm1.choix.includes(r))TYPES.asm1.choix.push(r);}

// ---------------------------------------------------------------- objectifs, en messages radio
const recu=t=>P.entres[t]||0;
const ETAPES=[
  {t:'Percer le fer',m:'Ici le Contrôle. La tempête a grillé presque tout ce qui volait. Cette île est notre meilleure chance de rallumer le ciel. Commençons par le fer.',a:'Pose une foreuse sur le gisement de fer, puis un tapis devant sa flèche.',v:LIEUX.fer,q:()=>[nb('foreuse',b=>b.minerai=='fer'),1]},
  {t:'Du courant',m:'Le vent, lui, n\'est pas tombé en panne.',a:'Pose 2 éoliennes, puis des poteaux : 12 cases au plus entre deux, 6 jusqu\'aux machines.',v:LIEUX.fer,q:()=>[Math.min(nb('eol'),2)+(bats.some(b=>b.t=='foreuse'&&b.net&&b.net.offre>0)?1:0),3]},
  {t:'Premiers lingots',m:'On vous voit sur les écrans : la foreuse tourne.',a:'Mène le minerai jusqu\'à une fonderie. Un bras prend sur le tapis et nourrit la machine. Une foreuse nourrit deux fonderies.',v:LIEUX.fer,q:()=>[P.fait.lingot||0,5]},
  {t:'Des plaques au hangar',m:'Votre stock de départ ne durera pas. Fabriquez de quoi construire.',a:'Une fonderie nourrit une assembleuse I : règle-la sur les plaques, puis un tapis et un bras jusqu\'au hangar.',v:[92,62],q:()=>[recu('plaque'),10]},
  {t:'Du béton au hangar',m:'Tout ce qui tient debout ici commence par du béton.',a:'Foreuse sur le calcaire, cimenterie, puis le hangar.',v:LIEUX.calcaire,q:()=>[recu('beton'),10]},
  {t:'Des engrenages au hangar',m:'Et des engrenages, pour tout ce qui bouge.',a:'Une deuxième assembleuse I, réglée sur les engrenages.',v:[92,62],q:()=>[recu('engrenage'),10]},
  {t:'Première recherche',m:'Nos archives ont brûlé avec les satellites. Il faudra retrouver ce qu\'on savait faire.',a:'Fabrique des fioles I (1 engrenage chacun), nourris un laboratoire et choisis une recherche.',v:[92,62],f:'rech',q:()=>[P.fait.etudie||0,10]},
  {t:'Ouvrir le port',m:'Des gens appellent sur toutes les fréquences. Ils ont besoin de nous, et nous d\'eux.',a:'Recherche « Le port », puis pose le terminal sur son quai, au sud.',v:[97,110],f:'rech',q:()=>[nb('port'),1]},
  {t:'Un premier contrat',m:'Une voix sur la radio, enfin claire. Répondez-leur.',a:'Choisis un contrat et livre-le au terminal par tapis et bras.',v:[97,110],f:'port',q:()=>[Object.keys(P.port.faits).length,1]},
  {t:'Les fondations',m:'L\'ascenseur est la seule solution qui dure. Coulez ses fondations.',a:'Livre à l\'ascenseur, à l\'est : 400 bétons, 200 plaques et 100 engrenages. Des bras posés contre le hangar peuvent les en sortir.',v:[151,61],f:'asc',q:()=>[P.phase.faite?700:Math.floor(avancePhase()*700),700]}];
function majEtapes(){const e=ETAPES[P.etape];if(e){const [a,b]=e.q();if(a>=b){P.etape++;fete('Objectif atteint : '+e.t);}}
  const c=ETAPES[P.etape],o=el('objectif');if(!c){o.innerHTML='<h3>Palier 3 terminé</h3><p>La tour est debout. L\'usine continue de tourner.</p>';return;}
  const [a,b]=c.q(),h=`<small>Radio · Contrôle</small><p class="radio">${c.m}</p><h3>${c.t}</h3><p>${c.a}</p><div class="jauge"><div style="width:${Math.min(100,a/b*100)}%"></div></div><div class="l"><span>${Math.min(a,b)} / ${b}</span>${P.etape||DEMO?'':'<button data-demo="1">Regarder une partie</button>'}<button data-voir="1">Voir</button>${c.f?'<button data-fen="'+c.f+'">Ouvrir</button>':''}</div>`;if(o.dataset.h!=h){o.dataset.h=h;o.innerHTML=h;}}
el('objectif').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.demo)lanceDemo();else if(b.dataset.fen)ouvreFen(b.dataset.fen);else{const v=ETAPES[P.etape].v;Object.assign(vue,{x:v[0]+.5,z:v[1]+.5,dist:Math.min(vue.dist,60)});}};
let feteT=0;function fete(t){const f=el('fete');f.textContent=t;f.classList.add('on');feteT=3.6;}

// ---------------------------------------------------------------- le terrain de départ
function depart(){
  HANGAR=poseBat('depot',88,58,2,true);SITE=poseBat('site',140,50,2,true);
  HANGAR.ici=Object.assign({},DEPART);
  for(let z=QUAI.z-8;z<QUAI.z;z++)for(let x=QUAI.x0+1;x<QUAI.x0+25;x++)occupe.set(cle(x,z),{type:'reserve'});
  for(let x=88;x<96;x++)for(let z=66;z<70;z++)occupe.set(cle(x,z),{type:'reserve'});
  const m=new THREE.Group();reperes(m,24,8);m.position.set(QUAI.x0+13,.03,QUAI.z-4);S.add(m);MARQUE=m;
  nature();for(const [k,o] of [...occupe])if(o.type=='reserve'&&+k.split(',')[1]<90)occupe.delete(k);
  for(const [x,z] of [[90,128],[122,124],[100,152],[122,176]])poseBateau('wc:buoy',x,z,.8,0);}
let MARQUE;
function posePortIci(instant){for(let z=QUAI.z-8;z<QUAI.z;z++)for(let x=QUAI.x0+1;x<QUAI.x0+25;x++){const o=occupe.get(cle(x,z));if(o&&o.type=='reserve')occupe.delete(cle(x,z));}MARQUE.visible=false;return poseBat('port',QUAI.x0+1,QUAI.z-8,2,instant);}
function majPortNavire(){if(!NAVIRE&&nb('port')){NAVIRE=poseBateau('wc:ship-cargo-a',QUAI.x0+13,QUAI.z+2.2,10.54,Math.PI/2);NAVIRE.quai=1;NAVIRE.x0=QUAI.x0+13;NAVIRE.g.traverse(o=>{if(o.name=='cargo-a')o.visible=false;});}}

// ---------------------------------------------------------------- sauvegarde
// une partie d'essai (essais11.js) a sa propre sauvegarde, jusqu'à ce qu'on en sorte ou que l'onglet se ferme
let ESSAI=false;try{ESSAI=sessionStorage.getItem('usine11.mode')=='essai';}catch(e){}
const CLE=ESSAI?'usine11.essai':'usine11.partie';let sauveT=20;
function photo(){const st=Object.assign({},P.stock);for(const b of bats)if(b.drones)for(const d of b.drones)if(d.lot)for(const m in d.lot)st[m]=(st[m]||0)+d.lot[m];
  const vus=new Set(),T=[];for(const b of tapis.values()){if(b.noeud=='pontB')continue;T.push([b.x,b.z,b.d,b.noeud||0,b.attend?1:0,b.long||0,b.items.map(i=>[i.t,+i.p.toFixed(3),i.e]),b.vers?b.vers.items.map(i=>[i.t,+i.p.toFixed(3),i.e]):0]);}
  return JSON.stringify({v:1,P:Object.assign({},P,{stock:st,temps}),T,B:bats.filter(b=>b!=HANGAR&&b!=SITE).map(b=>({t:b.t,x:b.x,z:b.z,d:b.d,r:b.rec,s:b.t=='tour'?stockTour(b):b.stock,w:b.dem,o:b.sortie,p:+b.prog.toFixed(3),j:b.saut,f:b.feu>0?+b.feu.toFixed(2):undefined,q:b.paq,ok:b.pret?1:0,u:b.recu,n:b.nb,y:b.sorte,i:b.ici,l:b.lourde||undefined})),H:HANGAR.ici,O:chantiers.map(c=>c.x+','+c.z),A:bras.map(a=>[a.x,a.z,a.d,a.attend?1:0,a.porte?a.porte.t:0,a.prend||0,a.reserve==null?-1:a.reserve,codePortee(a)]),C:[vue.x,vue.z,vue.dist,vue.yaw,vue.pitch]});}
function sauve(){if(!P||effacee)return;try{localStorage.setItem(CLE,photo());}catch(e){}}
let effacee=false;
function charge11(t){let D;try{D=JSON.parse(t);}catch(e){return false;}if(!D||D.v!=1)return false;
  P=Object.assign(nouvellePartie(),D.P);reglePhase();temps=P.temps||0;P.debut=Math.floor(temps/5);
  // une recherche devenue moins chère que ce qui est déjà étudié est terminée
  for(const r of RECH)if(!P.rech.faites[r.id]&&FIOLES.every(([,p,g])=>((P.rech[g]||{})[r.id]||0)>=(r[p]||0))){P.rech.faites[r.id]=1;P.rech.file=P.rech.file.filter(i=>i!=r.id);if(P.rech.cours==r.id)P.rech.cours=P.rech.file.shift()||null;}
  for(const r of RECH)if(P.rech.faites[r.id]&&r.fait)r.fait();majPort();for(const d in P.port.dons)DONS[d]();majSatellite();nettoieRech();
  const objs=(b,l)=>{for(const [t,p,e] of l||[])b.items.push({t,p,e,m:meshItem(t)});};
  for(const [x,z,d,n,at,L,I,J] of D.T){let b;if(n=='pont')b=posePont(x,z,d,L+1,at);else if(n)b=poseNoeud(n,x,z,d,at);else b=poseTapis(x,z,d,at);if(!b)continue;objs(b,I);if(J)objs(b.vers,J);if(at)PLANS.push({o:b,cout:COUTS[n||'tapis']});}
  for(const q of D.B){const b=q.t=='port'?posePortIci(!!q.ok):poseBat(q.t,q.x,q.z,q.d,!!q.ok,{rec:q.r,saut:q.j,dem:q.w});if(!b)continue;b.stock=q.s;if(q.f)b.feu=q.f;if(q.q)b.paq=q.q;b.sortie=q.o;b.prog=q.p;b.recu=q.u||{};b.nb=q.n;b.sorte=q.y;if(q.i)b.ici=q.i;if(q.l)b.lourde=1;if(b.attend)PLANS.push({o:b,cout:COUTS[q.t]});}
  HANGAR.ici=D.H||Object.assign({},P.stock);
  chantiers.sort((a,b)=>D.O.indexOf(a.x+','+a.z)-D.O.indexOf(b.x+','+b.z));
  for(const [x,z,d,at,po,pr,re,lo] of D.A){const a=poseBras(x,z,d,at);if(!a)continue;if(lo>11)setPortee(a,[Math.floor(lo/10),lo%10]);if(pr)a.prend=pr;if(re>=0)a.reserve=re;if(at)PLANS.push({o:a,cout:COUTS.bras});if(po){a.porte={t:po,m:meshItem(po)};a.phase='va';a.t=0;}}
  [vue.x,vue.z,vue.dist,vue.yaw,vue.pitch]=D.C;return true;}

// ---------------------------------------------------------------- vignettes et barre de construction
const VIGN={};
function vignettes(){const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(160,160);r.outputEncoding=THREE.sRGBEncoding;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x887766,.8));const l=new THREE.DirectionalLight(0xffffff,.9);l.position.set(-3,6,4);sc.add(l);const c=new THREE.PerspectiveCamera(28,1,.1,400);
  const prend=(k,o)=>{sc.add(o);const b=boite(o),s=b.getSize(new THREE.Vector3()).length(),ce=b.getCenter(new THREE.Vector3());c.position.set(ce.x+s*.75,ce.y+s*.85,ce.z+s*1.1);c.lookAt(ce);r.render(sc,c);VIGN[k]=r.domElement.toDataURL();sc.remove(o);};
  for(const [,,ks] of BARRE)for(const k of ks){let o;if(k=='tapis'){o=new THREE.Group();o.add(tapisDroit(1,true,true),new THREE.Mesh(geoBande(3,1),MAT_BANDE));}else if(k=='bras'){o=clone('fk:robot-arm-a');o.getObjectByName('element-b').rotation.x=.5;o.getObjectByName('element-d').rotation.x=1;o=ajuste(o,1,1);}else o=modeleBat(k,2);prend(k,o);}{const o=modeleTete(true);o.children.filter(q=>q.isSprite).forEach(q=>o.remove(q));prend('tete',o);}
  l.intensity=.55;sc.children[0].intensity=.5;   // les marchandises ont des couleurs plus claires
  for(const t in ITEMS){const [g,m]=modeleItem(t);prend('i_'+t,new THREE.Mesh(g,m));}r.dispose();}
const ico=(t,c)=>`<img class="ico" src="${VIGN['i_'+t]}" alt="${nomItem(t)}" title="${nomItem(t)}">`+(c==null?'':c);
const coutHtml=(c,n)=>Object.entries(c||{}).map(([m,q])=>`<span class="ct${(P.stock[m]||0)<q*(n||1)?' non':''}">${ico(m)}${q<1?(n?Math.ceil(n*q):q==.5?'½':'¼'):q*(n||1)}</span>`).join('');
let outil=null,dir=1,fantome=null,catAct='ext',copieRec=null;let surToile=false;const ficheEl=el('fiche');
function choisir(k,rec){outil=k;if(k!='bras')PORTEE=[1,1];if(k!='tour')DEM_COPIE=null;if(k!='groupe')DEPLACE=null;copieRec=rec||null;if(k){selection(null);const c=BARRE.find(c=>c[2].includes(k));if(c)catAct=c[0];}barre();ficheEl.style.display='none';if(fantome){S.remove(fantome);fantome=null;}grille.material.opacity=k?.22:0;grille.visible=!!k;SIGNE.visible=false;
  if(k&&k!='demolir'){fantome=modeleFantome(k);S.add(fantome);if(dernier)survol(caseSous(dernier));}document.body.classList.toggle('demol',k=='demolir');majCouverture();}
function modeleFantome(k){if(k=='groupe')return fantomeGroupe();if(k=='reglage')return fantomeReglage();
  const o=new THREE.Group();let m;
  if(k=='tapis'){m=new THREE.Group();m.add(tapisDroit(1,false,false),new THREE.Mesh(geoBande(3,1),MAT_BANDE));m.position.set(.5,0,.5);}
  else if(k=='bras'){m=allonge(clone('fk:robot-arm-a'),PORTEE);m.scale.setScalar(SA);m.position.set(.5,0,.5);m.getObjectByName('element-b').rotation.x=POSE_HAUT[0];m.getObjectByName('element-d').rotation.x=POSE_HAUT[1];m.rotation.y=[Math.PI,Math.PI/2,0,-Math.PI/2][dir];}
  else{const [w,h]=emprise(k,dir);m=modeleBat(k,k=='port'?2:dir);m.position.set(w/2,0,h/2);}
  if(k=='tapis')m.rotation.y=(dir%2)?0:Math.PI/2;o.add(m);
  const fl=new THREE.Mesh(new THREE.ConeGeometry(.22,.5,3),new THREE.MeshBasicMaterial({color:0xf6c445,depthTest:false}));fl.renderOrder=6;fl.rotation.x=-Math.PI/2;o.add(fl);o.userData.fl=fl;
  if(k=='pompe'||k=='vapeur'){const [w,h]=emprise(k,dir),[x,z]=caseEau({t:k,x:0,z:0,w,h,d:dir}),q=marqueBride(x,z);q.userData.rond=1;o.add(q);}
  const zone=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x7cff9a,transparent:true,opacity:.28,depthWrite:false}));zone.rotation.x=-Math.PI/2;zone.position.y=.06;o.add(zone);o.userData.zone=zone;
  if(PORTEUR[k]){const c=cercle(DESSERT+.5),e=TYPES[k].w/2;c.position.set(e,.07,e);o.add(c);}
  o.traverse(n=>{if(n.isMesh&&n!==fl&&n!==zone&&!n.userData.rond){n.material=n.material.clone();n.material.transparent=true;n.material.opacity=.6;n.castShadow=false;}});return o;}
function cercle(r){const m=new THREE.Mesh(new THREE.CircleGeometry(r,48),new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.13,depthWrite:false}));m.rotation.x=-Math.PI/2;m.userData.rond=1;return m;}
// ce que les poteaux desservent : montré quand on pose quelque chose d'électrique, ou avec la vue Énergie (N) ; vert = alimenté, rouge = sans courant
const COUV=new THREE.Group();S.add(COUV);let energieOn=false;const MC={};
function majCouverture(){COUV_SALE=false;majBrides();while(COUV.children.length)COUV.remove(COUV.children[0]);if(!(energieOn||KW[outil]||SOURCE[outil]||PORTEUR[outil]))return;
  const mat=(n,o)=>{const c=!n||n.offre<.1?0xff5040:n.demande>n.offre?0xffb030:0x6ee08a,k=c+','+o;return MC[k]=MC[k]||new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false});};
  for(const b of bats){if(!b.pret)continue;if(estPoteau(b)){const c=cercle(DESSERT+.5),[x,z]=centreP(b);c.material=mat(b.net,.12);c.position.set(x,.05,z);COUV.add(c);}
    else if(energieOn&&(KW[b.t]||SOURCE[b.t])){const m=new THREE.Mesh(new THREE.PlaneGeometry(b.w+.5,b.h+.5),mat(b.net,.5));m.rotation.x=-Math.PI/2;m.position.set(b.x+b.w/2,.09,b.z+b.h/2);COUV.add(m);}}}

// ---------------------------------------------------------------- souris
const ray=new THREE.Raycaster(),planSol=new THREE.Plane(new THREE.Vector3(0,1,0),0),souris=new THREE.Vector2();
function caseSous(e){souris.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(souris,cam);const p=new THREE.Vector3();if(!ray.ray.intersectPlane(planSol,p))return null;return [Math.floor(p.x),Math.floor(p.z),p];}
let glisse=null,trace=null,dernier=null;const toile=R.domElement;
toile.addEventListener('contextmenu',e=>e.preventDefault());
toile.addEventListener('pointerdown',e=>{toile.setPointerCapture(e.pointerId);if(document.activeElement)document.activeElement.blur();dernier=e;
  if(e.button==2||e.button==1){glisse={mode:'tourne',x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};return;}
  const c=caseSous(e);if(!c)return;if(!outil&&e.shiftKey){const deja=GROUPE.length?[...GROUPE]:SEL?[SEL]:[];selection(null);glisse={mode:'zone',deja,x0:c[0],z0:c[1],x1:c[0],z1:c[1]};traceZone(glisse);return;}if(outil)debutGeste();if(outil=='tapis'||PORTEUR[outil]||outil=='conduite'){trace={x0:c[0],z0:c[1],x1:c[0],z1:c[1],libre:e.shiftKey};majTrace();return;}
  if(e.shiftKey&&enRangee(outil)){trace={x0:c[0],z0:c[1],x1:c[0],z1:c[1],rang:true,libre:true};majTrace();return;}
  if(outil=='demolir'||outil=='reglage'){glisse={mode:'demolir'};clicOutil(c);glisse.bouge=true;return;}if(outil=='bras'){trace={x0:c[0],z0:c[1],x1:c[0],z1:c[1],tire:true,sx:e.clientX,sy:e.clientY};majTrace();return;}if(outil){clicOutil(c);return;}glisse={mode:'deplace',x:e.clientX,y:e.clientY,p:c[2],c};});
addEventListener('pointerup',e=>{if(trace&&e.button==0){trace.libre=e.shiftKey;finTrace();}if(e.button==0)finGeste();const g=glisse;glisse=null;if(!g)return;if(g.mode=='zone'){finZone(g);return;}
  if(g.mode=='tourne'&&Math.hypot(e.clientX-g.x0,e.clientY-g.y0)<5){trace=null;otrace();choisir(null);selection(null);}
  if(g.mode=='deplace'&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<5){const o=occupe.get(cle(g.c[0],g.c[1]));selection(o&&['bat','bras','tapis'].includes(o.type)?o:null);}});
toile.addEventListener('pointermove',e=>{const c=caseSous(e);dernier=e;
  if(glisse&&glisse.mode=='tourne'){vue.yaw-=(e.clientX-glisse.x)*.006;vue.pitch+=(e.clientY-glisse.y)*.004;glisse.x=e.clientX;glisse.y=e.clientY;return;}
  if(glisse&&glisse.mode=='deplace'&&c){vue.x+=glisse.p.x-c[2].x;vue.z+=glisse.p.z-c[2].z;placeCam();cam.updateMatrixWorld();return;}
  if(glisse&&glisse.mode=='zone'){if(c&&(c[0]!=glisse.x1||c[1]!=glisse.z1)){glisse.x1=c[0];glisse.z1=c[1];traceZone(glisse);}return;}
  if(glisse&&glisse.mode=='demolir'&&c){clicOutil(c);return;}
  if(trace&&c){if(trace.x1!=c[0]||trace.z1!=c[1]||trace.libre!=e.shiftKey){trace.libre=e.shiftKey;trace.x1=c[0];trace.z1=c[1];majTrace();}return;}survol(c);});
toile.addEventListener('pointerleave',()=>{surToile=false;ficheEl.style.display='none';});toile.addEventListener('pointermove',()=>surToile=true);
toile.addEventListener('wheel',e=>{e.preventDefault();if(molette(e))return;vue.dist*=Math.pow(1.0015,e.deltaY);},{passive:false});
// ---------------------------------------------------------------- tracé : tapis, ponts et bras calculés ensemble
// Un seul calcul sert à l'aperçu et à la pose. Les deux coudes possibles sont essayés, le premier qui passe est gardé.
let traceObjs=[];const otrace=()=>{for(const o of traceObjs)S.remove(o);traceObjs=[];if(fantome)fantome.visible=true;ficheEl.style.display='none';};
let CHEMIN_H=true;   // le dernier chemin calculé part-il à l'horizontale ?
function chemin(x,z,x1,z1,autre){const pts=[],dx=Math.sign(x1-x),dz=Math.sign(z1-z),ax=Math.abs(x1-x),az=Math.abs(z1-z);if(!ax&&!az)return [[x,z,dir]];
  const seg=(n,d)=>{for(let i=0;i<n;i++){pts.push([x,z,d]);x+=DX[d];z+=DZ[d];}},dh=dx>0?1:3,dv=dz>0?2:0;
  const h=CHEMIN_H=(trace&&trace.coude?trace.coude=='h':ax>=az)!=!!autre;
  if(h){seg(ax,dh);if(az)seg(az,dv);pts.push([x,z,az?dv:dh]);}else{seg(az,dv);if(ax)seg(ax,dh);pts.push([x,z,ax?dh:dv]);}return pts;}
const occ=c=>occupe.get(cle(c[0],c[1])),videCase=c=>{const o=occ(c);return terre(c[0],c[1])&&(!o||o.type=='arbre');};
const batEn=c=>{const o=occ(c);return o&&o.type=='bat'?o:null;};
const recoitBras=b=>{const T=TYPES[b.t];return !!(T.entrepot||T.tampon||T.labo||T.ascenseur||T.port||T.choix||T.centrale||T.tir||T.tour||recDe(b)&&recDe(b).entrees);},donneBras=b=>{const T=TYPES[b.t];return !T.foreuse&&!T.labo&&!!(T.tour||T.entrepot||T.tampon||T.choix||recDe(b)&&recDe(b).entrees);};
function planTrace(autre){const t=trace,auto=!t.libre,Q={cases:[],ponts:[],bras:[],rouge:[],mot:'',sep:null},non=(c,m)=>{if(c)Q.rouge.push(c);Q.mot=Q.mot||m;};
  let B0=batEn([t.x0,t.z0]),B1=batEn([t.x1,t.z1]),x0=t.x0,z0=t.z0,deb=false,fin=false;
  if(auto&&B0&&TYPES[B0.t].foreuse){if(B1==B0)B1=null;[x0,z0]=caseSortie(B0);B0=null;if(batEn([t.x1,t.z1])&&!B1)return Object.assign(Q,{cases:videCase([x0,z0])?[[x0,z0,occ([t.x0,t.z0]).d]]:[]});}
  if(auto&&B0&&B0==B1){Q.mot='Glisse vers l\'extérieur : un bras sortira les pièces';return Q;}
  const pts=chemin(x0,z0,t.x1,t.z1,autre);Q.h=CHEMIN_H;const clic=pts.length==1,av=(c,n)=>[c[0]+DX[c[2]]*n,c[1]+DZ[c[2]]*n];
  if(auto){
    if(B0&&donneBras(B0)){let s=0;while(pts.length&&batEn(pts[0])==B0)s=pts.shift()[2];deb=true;if(pts.length&&pts[0][2]!=s&&pts.length>1)non(pts[0],'Le bras de sortie a besoin d\'une case droite');}
    if(B1&&recoitBras(B1)){while(pts.length&&batEn(pts[pts.length-1])==B1)pts.pop();fin=true;}
    if(!pts.length){Q.mot='Il faut au moins une case entre les deux machines';Q.rouge.push([t.x1,t.z1,0]);return Q;}
    // un bras déjà posé au bout du tracé sert tel quel
    const l=pts[pts.length-1],o1=occ(l),o0=occ(pts[0]);
    if(o1&&o1.type=='bras'&&o1.d==l[2]&&pts.length>1){pts.pop();fin=false;}
    if(o0&&o0.type=='bras'&&o0.d==pts[0][2]&&pts.length>1){pts.shift();deb=false;}
    // partir ou finir juste contre une machine compte aussi
    if(!B0&&!deb&&pts.length>1&&videCase(pts[0])){const b=batEn(av(pts[0],-1));if(b&&donneBras(b))deb=true;}
    if(!B1&&!fin&&pts.length>1&&videCase(pts[pts.length-1])&&pts[pts.length-2][2]==pts[pts.length-1][2]){const b=batEn(av(pts[pts.length-1],1));if(b&&recoitBras(b))fin=true;}
    if(deb&&fin&&pts.length==2){non(pts[1],'Entre deux machines : une seule case, ou au moins trois');return Q;}
    const br=c=>{if(!videCase(c)||sousPont(c[0],c[1],1,1))non(c,'La case du bras est occupée');Q.bras.push(c);};
    if(deb&&occ(pts[0])&&occ(pts[0]).type=='tapis')non(pts[0],'La case du bras est occupée');
    if(fin&&pts.length>1&&pts[pts.length-2][2]!=pts[pts.length-1][2])non(pts[pts.length-1],'Le bras d\'entrée a besoin d\'une case droite');
    if(deb)br(pts.shift());if(fin&&pts.length)br(pts.pop());}
  const c=pts,n=c.length-1,croise=[];
  for(let i=0;i<=n;i++){const o=occ(c[i]),d=c[i][2],bout=i==0||i==n,droit=i==0||c[i-1][2]==d;
    if(videCase(c[i])||o&&o.type=='tapis'&&bout)continue;
    if(o&&o.t=='conduite'&&!bout){if(droit)croise.push(i);else non(c[i],'Le virage tombe sur une conduite');continue;}
    if(!o||o.type!='tapis'){non(c[i],!terre(c[i][0],c[i][1])?'Le tapis ne va pas sur l\'eau':o.type=='bras'?'Un bras est dans le chemin':o.type=='reserve'?'Cette place est gardée pour le port':'Un bâtiment est dans le chemin');continue;}
    const trav=o.d%2!=d%2;if(o.noeud){if(trav&&/^pont/.test(o.noeud))non(c[i],'La rampe d\'un autre pont est dans le chemin');continue;}
    if(trav||entreeDe(o)!=opp(o.d)){if(droit)croise.push(i);else non(c[i],'Le virage tombe sur un autre tapis');}}
  const P_=[];for(const i of croise){const p=P_[P_.length-1];if(p&&i-1<=p[1])p[1]=i+1;else P_.push([i-1,i+1]);}
  const dessus=new Set();for(const [a,b] of P_){const d=c[a+1][2],L=b-a+1;let ok=true;const refus=(i,m)=>{ok=false;non(c[i],m);};
    for(let i=a;i<=b;i++)if(c[i][2]!=d)refus(i,'Pas la place de monter ou de redescendre');if(a>0&&c[a-1][2]!=d)refus(a,'Pas la place de monter : le virage est trop près');
    if(a==0&&deb||b==n&&fin)refus(a==0&&deb?a:b,'Laisse une case entre le pont et le bras');
    for(const i of [a,b]){const o=occ(c[i]);if(o&&o.type=='tapis'&&(o.noeud||o.d!=d&&(i!=0||voisin(o,o.d))))refus(i,i==a?'Pas la place de monter':'Pas la place de redescendre');}
    if(L>8)refus(b,'Un pont fait 8 cases au plus');if(ok){Q.ponts.push([c[a][0],c[a][1],d,L]);for(let i=a;i<=b;i++)dessus.add(i);}}
  c.forEach((q,i)=>{if(!dessus.has(i))Q.cases.push(q.concat(i==0&&(n||!deb)?1:i==n?2:0));});Q.seul=clic;
  // partir du flanc d'un tapis en marche : un séparateur s'y pose tout seul
  const o=c[0]&&occ(c[0]);if(auto&&n>0&&!deb&&!Q.rouge.length&&o&&o.type=='tapis'&&!o.noeud&&voisin(o,o.d)&&c[0][2]!=sensNoeud('separ',o)&&c[0][2]!=opp(sensNoeud('separ',o))&&!dessus.has(0)&&!(c[0][2]==o.d)){Q.sep=[c[0][0],c[0][1],sensNoeud('separ',o)];Q.cases=Q.cases.filter(q=>q[0]!=c[0][0]||q[1]!=c[0][1]);}
  jonction(Q,c,B0,fin);return Q;}
// un tapis qui finit sur un autre, ou juste devant, s'y verse : on le dit, et on prévient si les pièces vont se mélanger
const transporte=o=>{const s=new Set();let q=o;for(let i=0;i<14&&q;i++){for(const it of q.items)s.add(it.t);q=q.noeud?null:tapis.get(cle(q.x+DX[entreeDe(q)],q.z+DZ[entreeDe(q)]));if(q==o)break;}return s;};
function jonction(Q,c,B0,fin){const n=c.length-1;if(n<1||fin)return;const l=c[n],o=occ(l),v=o&&o.type=='tapis'?o:!o||o.type=='arbre'?tapis.get(cle(l[0]+DX[l[2]],l[1]+DZ[l[2]])):null;if(!v||v.noeud||v!=o&&v.d==opp(l[2]))return;
  const d0=occ(c[0]),src=d0&&d0.type=='tapis'?transporte(d0):new Set(),T0=B0||batEn([trace.x0,trace.z0]);if(T0){if(T0.minerai)src.add(T0.minerai);else if(recDe(T0).sortie)src.add(recDe(T0).sortie);}
  const dst=transporte(v),noms=s=>[...s].map(t=>nomBas(t)).join(', ');Q.rejoint=dst.size?'Se verse dans un tapis qui porte : '+noms(dst):'Se verse dans un autre tapis';Q.melange=src.size&&dst.size&&[...src].some(t=>!dst.has(t))?noms(src)+' et '+noms(dst):'';}
const meilleurPlan=()=>{const a=planTrace();if(!a.rouge.length||trace.coude)return a;const b=planTrace(true);return b.rouge.length?a:b;};
// l'aperçu est à plat sur le sol, dessiné par-dessus tout : en hauteur, la perspective le décalait du quadrillage
const GT=new THREE.PlaneGeometry(.92,.92).rotateX(-Math.PI/2),MT=[new THREE.MeshBasicMaterial({color:0x7cff9a,transparent:true,opacity:.5,depthWrite:false}),new THREE.MeshBasicMaterial({color:0xff5555,transparent:true,opacity:.6,depthWrite:false})],GF=new THREE.ConeGeometry(.2,.4,3).rotateX(-Math.PI/2),MF=new THREE.MeshBasicMaterial({color:0xf6c445}),MS=[0x7cff9a,0xff5555].map((c,i)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.55,depthWrite:false,depthTest:false})),MFS=new THREE.MeshBasicMaterial({color:0xf6c445,transparent:true,depthTest:false,depthWrite:false});
const caseSol=(x,z,r)=>{const m=new THREE.Mesh(GT,MS[r?1:0]);m.position.set(x+.5,.03,z+.5);m.renderOrder=r?5:4;return m;},flecheSol=(x,z,d)=>{const f=flecheEn(x,.04,z,d);f.material=MFS;f.scale.y=.02;f.renderOrder=6;return f;};
const APERCU={};function apercu(k,f){if(!APERCU[k]){const o=APERCU[k]=f();o.traverse(n=>{if(n.isMesh){n.material=MT[0];n.castShadow=false;}});}return APERCU[k].clone();}
function aCote(html){ficheEl.innerHTML=html;ficheEl.style.display='block';ficheEl.style.left=Math.min(innerWidth-330,dernier.clientX+18)+'px';ficheEl.style.top=Math.max(8,Math.min(innerHeight-ficheEl.offsetHeight-8,dernier.clientY+16))+'px';}
const flecheEn=(x,y,z,d)=>{const f=new THREE.Mesh(GF,MF);f.position.set(x+.5,y,z+.5);f.rotation.y=[0,-Math.PI/2,Math.PI,Math.PI/2][d];return f;};
function majTrace(){for(const o of traceObjs)S.remove(o);traceObjs=[];if(fantome)fantome.visible=false;const met=(...l)=>{S.add(...l);traceObjs.push(...l);};
  if(trace.rang){traceRangee(met);return;}
  if(trace.tire){traceBras(met);return;}
  if(outil=='conduite'){traceConduite(met);return;}
  if(PORTEUR[outil]){const {pts,mot,ancre}=planPoteaux(),e=TYPES[outil].w/2,ty=outil;let p=ancre;for(const q of pts){const m=new THREE.Mesh(GT,MT[0]);m.scale.set(2*e,1,2*e);m.position.set(q[0]+e,.08,q[1]+e);const r=cercle(DESSERT+.5);r.position.set(q[0]+e,.06,q[1]+e);const o=apercu(ty,()=>modeleBat(ty,0));o.position.set(q[0]+e,0,q[1]+e);met(m,r,o);if(p){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),l=new THREE.Mesh(new THREE.BoxGeometry(L,.06,.06),MF);l.position.set((p[0]+q[0])/2+e,ty=='pylone'?5:2.6,(p[1]+q[1])/2+e);l.rotation.y=-Math.atan2(q[1]-p[1],q[0]-p[0]);met(l);}p=q;}
    aCote(`<h4>${ty=='pylone'?'Pylône'+(pts.length>1?'s':'')+' × '+pts.length:pts.length+' poteau'+(pts.length>1?'x':'')}</h4>${mot?mot+'<br>':''}<div class="ligne">${coutHtml(COUTS[ty],pts.length)}</div>`);return;}
  const Q=meilleurPlan(),k={};let n=0;const compte=(c,q)=>{if(q)for(const m in c)k[m]=(k[m]||0)+c[m]*q;};
  for(const [x,z,d] of Q.cases){const r=Q.rouge.some(q=>q[0]==x&&q[1]==z),m=caseSol(x,z,r);met(m,flecheSol(x,z,d));if(!r&&!tapis.has(cle(x,z)))n++;}
  for(const [x,z,d,L] of Q.ponts){const o=apercu('pont'+L,()=>{const g=new THREE.Group(),m=modelePont(L);g.add(m);return g;});o.rotation.y=versD(d);o.position.set(x+.5,0,z+.5);met(o,flecheEn(x+DX[d]*(L-1)/2,1.4,z+DZ[d]*(L-1)/2,d));}
  for(const [x,z,d] of Q.bras){const o=apercu('bras',()=>modeleBras());o.rotation.y=[Math.PI,Math.PI/2,0,-Math.PI/2][d];o.position.set(x+.5,0,z+.5);met(o,signeBras(x,z,d));}
  if(Q.sep){const [x,z,d]=Q.sep,o=apercu('separ',()=>{const g=new THREE.Group();g.add(modeleNoeud('separ'));return g;});o.rotation.y=[Math.PI,Math.PI/2,0,-Math.PI/2][d];o.position.set(x+.5,.02,z+.5);met(o);}
  for(const [x,z] of Q.rouge)met(caseSol(x,z,true));
  compte(COUTS.tapis,n);compte(COUTS.pont,Q.ponts.length);compte(COUTS.bras,Q.bras.length);if(Q.sep)compte(COUTS.separ,1);for(const m in k)k[m]=Math.ceil(k[m]);const s=(q,m)=>q?q+' '+m+(q>1&&!/s$/.test(m)?'s':''):'';
  aCote(`<h4>${[s(n,'case')+(n?' de tapis':''),s(Q.ponts.length,'pont'),s(Q.bras.length,'bras'),Q.sep?'1 séparateur':''].filter(Boolean).join(', ')||'Tapis'}</h4>${Q.mot?`<div style="color:#ffb59f">${Q.mot}</div>`:''}${Q.rejoint?`<div>${Q.rejoint}</div>`:''}${Q.melange?`<div style="color:#ffb59f">Les pièces vont se mélanger</div>`:''}${Q.sep?'<div>Un séparateur prendra une partie de la ligne</div>':''}${trace.x0!=trace.x1&&trace.z0!=trace.z1?'<small><kbd>R</kbd>changer le virage de côté</small>':''}<div class="ligne">${coutHtml(k,1)}</div>`);}
function finTrace(){
  if(trace.rang){poseRangee();return;}
  if(trace.tire){poseBrasTire();return;}
  if(outil=='conduite'){poseConduites();return;}
  if(PORTEUR[outil]){const {pts}=planPoteaux();otrace();trace=null;for(const [x,z] of pts)clicOutil([x,z]);return;}
  const Q=meilleurPlan();otrace();trace=null;if(Q.rouge.length){message(Q.mot);return;}if(!Q.cases.length&&!Q.bras.length&&!Q.ponts.length){if(Q.mot)message(Q.mot);return;}
  if(Q.sep){const o=poseNoeud('separ',Q.sep[0],Q.sep[1],0,true);if(o)PLANS.push({o,cout:COUTS.separ});}
  for(const q of Q.ponts){const p=posePont(...q,true);if(p)PLANS.push({o:p,cout:COUTS.pont});}
  for(const [x,z,d,bout] of Q.cases){const b=tapis.get(cle(x,z));
    if(b){// rejoindre une ligne, ou en partir, ne la retourne pas
      if(b.noeud||!Q.seul&&(bout==2||bout==1&&voisin(b,b.d)))continue;b.d=d;b.cl=null;}
    else{const o=poseTapis(x,z,d,true);if(o)PLANS.push({o,cout:COUTS.tapis});}}
  for(const [x,z] of Q.cases)formes(x,z);let choix=null;
  for(const [x,z,d] of Q.bras){const a=poseBras(x,z,d,true);if(!a)continue;PLANS.push({o:a,cout:COUTS.bras});if(sortDuHangar(a)&&!a.prend||doitChoisir(a))choix=a;}
  if(Q.melange)message('Attention, ce tapis va mélanger : '+Q.melange+'. Ctrl+Z pour annuler');else if(Q.sep)message('Un séparateur est posé : une partie de la ligne part de ce côté');
  if(choix){selection(choix);message('Choisis la pièce que ce bras sort '+(sortDeTour(choix)?'de la tour':'du hangar'));}}
// poteaux en série : chacun aussi loin que le câble le permet, à partir d'un poteau existant si on part de lui
function planPoteaux(){const LIEN=PORTEUR[outil],n_=TYPES[outil].w,videCase=q=>libreEmprise(q[0],q[1],n_,n_),t=trace,a=[t.x0,t.z0],b=[t.x1,t.z1],o=occ(a),ancre=o&&o.type=='bat'&&o.t==outil?[o.x,o.z]:null,pts=[];let p=ancre,mot='';
  if(!ancre){if(!videCase(a))return {pts,mot:'Case occupée',ancre};pts.push(a);p=a;}
  for(let g=0;g<40;g++){const L=Math.hypot(b[0]-p[0],b[1]-p[1]);if(L<1)break;if(L<=LIEN&&videCase(b)){pts.push(b);break;}
    let m=null,s=-1e9;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const r=Math.min(L,LIEN-.5),q=[Math.round(p[0]+(b[0]-p[0])/L*r)+i,Math.round(p[1]+(b[1]-p[1])/L*r)+j];if(Math.hypot(q[0]-p[0],q[1]-p[1])>LIEN||!videCase(q))continue;const reste=Math.hypot(b[0]-q[0],b[1]-q[1]);if(reste>=L-.5)continue;const n=-reste-Math.hypot(i,j)*.4;if(n>s){s=n;m=q;}}
    if(!m){if(L>LIEN)mot='Pas de place pour continuer la ligne';break;}pts.push(m);p=m;if(L<=LIEN)break;}
  return {pts,mot,ancre};}
// ---------------------------------------------------------------- annuler et refaire : on compare l'usine avant et après chaque geste
const FAITS=[],DEFAITS=[];let avantGeste=null;
function structure(){const M=new Map();for(const b of tapis.values())if(b.noeud!='pontB')M.set(cle(b.x,b.z),{k:b.noeud||'tapis',x:b.x,z:b.z,d:b.d,L:b.long?b.long+1:0,fait:!b.attend});
  for(const a of bras)M.set(cle(a.x,a.z),{k:'bras',x:a.x,z:a.z,d:a.d,p:a.prend||null,g:a.reserve==null?null:a.reserve,pt:codePortee(a),fait:!a.attend});
  for(const b of bats)if(b!=HANGAR&&b!=SITE)M.set(cle(b.x,b.z),{k:b.t,bat:1,x:b.x,z:b.z,d:b.d,r:b.rec||null,j:b.saut?[...b.saut]:null,dm:b.dem?[...b.dem]:null,fait:b.pret});return M;}
const debutGeste=()=>{avantGeste=structure();};
function finGeste(){if(!avantGeste)return;const A=avantGeste,B=structure(),G=[];avantGeste=null;const sig=o=>o?[o.k,o.d,o.L,o.p,o.g,o.r,o.j,o.pt,o.dm].join():'';
  for(const k of new Set([...A.keys(),...B.keys()]))if(sig(A.get(k))!=sig(B.get(k)))G.push([A.get(k)||null,B.get(k)||null]);
  if(G.length){FAITS.push(G);if(FAITS.length>60)FAITS.shift();DEFAITS.length=0;}}
const geste=f=>{debutGeste();f();finGeste();};
function rejoue(de,vers,sens){const G=de.pop();if(!G){message(sens?'Rien à annuler':'Rien à refaire');return;}selection(null);let manque=0;const otes=[];
  const enPlace=q=>{const o=occupe.get(cle(q.x,q.z));return o&&(o.type=='bat'?o.t:o.noeud||o.type)==q.k&&(o.type!='bat'||o.x==q.x&&o.z==q.z)?o:null;},T=G.map(([a,b])=>sens?[b,a]:[a,b]);
  const change=(q,r)=>q&&r&&q.k==r.k&&q.k!='pont'&&(!q.bat||q.d==r.d)&&q.k!='bras'||q&&r&&q.k=='bras'&&r.k=='bras'&&q.d==r.d;
  for(const [q,r] of T)if(q&&!change(q,r)){const o=enPlace(q);if(o){demolir(o);if(o.type=='bat')otes.push(o);}}
  // d'abord les ponts, puis le reste ; ce qui était construit revient construit si le hangar peut payer
  for(const [q,r] of T.filter(e=>e[1]).sort((a,b)=>(b[1].k=='pont')-(a[1].k=='pont'))){
    if(change(q,r)){const o=enPlace(r);if(!o)continue;if(r.k=='bras'){o.prend=r.p;o.reserve=r.g;if(r.pt)setPortee(o,[Math.floor(r.pt/10),r.pt%10]);}else if(r.bat){if(r.r)regle(o,r.r);if(r.k=='conduite')o.saut=r.j?[...r.j]:null;if(r.k=='tour')o.dem=r.dm?[...r.dm]:[];}else{o.d=r.d;o.cl=null;formes(o.x,o.z);TSALE=true;}continue;}
    const o=remet(r,r.fait&&paye(COUTS[r.k])),i=r.bat?otes.findIndex(q=>q.t==r.k):-1;if(!o)manque++;else if(i>=0)reprend(o,otes.splice(i,1)[0]);}   // un déplacement annulé garde son contenu
  RSALE=true;TSALE=true;barre();majCouverture();vers.push(G);message((sens?'Annulé':'Refait')+(manque?' en partie : la place est prise':''));}
// repose un élément relevé par structure() ou par une copie ; net : déjà payé, donc construit aussitôt
function remet(r,net){const cout=COUTS[r.k];let o;
    if(r.k=='tapis')o=poseTapis(r.x,r.z,r.d,!net);else if(r.k=='pont')o=posePont(r.x,r.z,r.d,r.L,!net);else if(r.k=='bras'){o=poseBras(r.x,r.z,r.d,!net);if(o){o.prend=r.p;o.reserve=r.g;if(r.pt>11)setPortee(o,[Math.floor(r.pt/10),r.pt%10]);}}
    else if(r.k=='port')o=posePortIci(net);else o=r.bat?poseBat(r.k,r.x,r.z,r.d,net,{rec:r.r,saut:r.j,dem:r.dm}):poseNoeud(r.k,r.x,r.z,r.d,!net);
    if(!o){if(net)rembourse(cout);}else if(o.attend)PLANS.push({o,cout});return o;}
const annule=()=>{if(!trace)rejoue(FAITS,DEFAITS,true);},refait=()=>{if(!trace)rejoue(DEFAITS,FAITS,false);};
const coinOutil=(k,x,z)=>{const [w,h]=emprise(k,dir);return [x-Math.floor((w-1)/2),z-Math.floor((h-1)/2),w,h];};
function clicOutil(c){const [x,z]=c;if(outil=='groupe'){colleGroupe(x,z);return;}if(outil=='reglage'){const o=occupe.get(cle(x,z));if(!colleReglage(o)&&o&&['bat','bras'].includes(o.type)&&!(glisse&&glisse.bouge))message('Ne peut pas prendre ce réglage');survolReglage(x,z);return;}
  if(outil=='demolir'){const o=occupe.get(cle(x,z));if(o&&['tapis','bras','bat'].includes(o.type))demolir(o);return;}
  if(outil=='bras'){const a=!sousPont(x,z,1,1)&&poseBras(x,z,dir,true);if(a){setPortee(a,PORTEE);PLANS.push({o:a,cout:COUTS.bras});if(MAT.includes(copieRec))a.prend=copieRec;if(sortDuHangar(a)&&!a.prend&&!estTour(cible(a,'av')))message('Ce bras sort des pièces du hangar : clique dessus pour choisir lesquelles');else if(doitChoisir(a))message('Clique sur ce bras pour choisir la pièce qu\'il sort de la tour');}else message('Case occupée');return;}
  if(outil=='port'){posePortIci(false);choisir(null);return;}
  const [ox,oz,w,h]=NOEUDS.includes(outil)?[x,z,1,1]:coinOutil(outil,x,z),T=TYPES[outil];
  if(T.foreuse&&libreEmprise(ox,oz,w,h)&&surGisement(ox,oz,w,h)<w*h/2){message('Une foreuse se pose sur un gisement, au moins à moitié');return;}
  if(outil=='pompe'&&libreEmprise(ox,oz,w,h)&&!rive(ox,oz,dir)){message('La pompe se pose au bord de l\'eau');return;}
  if(outil=='stock'&&poseStockSurTapis(ox,oz,w,h))return;
  const b=poseBat(outil,ox,oz,dir,false,{rec:copieRec,dem:DEM_COPIE});if(!b){message('Pas la place ici');return;}if(b.attend)PLANS.push({o:b,cout:COUTS[outil]});majCouverture();}
// une aire posée sur une ligne droite la remplace ; un bras la remplit, un autre la vide dans la suite du tapis
function lignesSous(x,z,w,h){const L=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=occupe.get(cle(x+i,z+j));if(!terre(x+i,z+j)||o&&o.type!='arbre'&&(o.type!='tapis'||o.noeud))return null;if(o&&o.type=='tapis')L.push(o);}return L.length&&!sousPont(x,z,w,h)?L:null;}
function poseStockSurTapis(x,z,w,h){const L=lignesSous(x,z,w,h);if(!L)return false;const dans=(a,b)=>a>=x&&a<x+w&&b>=z&&b<z+h,sd=L[0].d,bords=[];
  for(const o of tapis.values())if(!o.noeud&&!dans(o.x,o.z)){if(dans(o.x+DX[o.d],o.z+DZ[o.d])||dans(o.x-DX[o.d],o.z-DZ[o.d])&&L.some(q=>q.x+DX[q.d]==o.x&&q.z+DZ[q.d]==o.z))bords.push([o.x,o.z,o.d]);}
  for(const o of [...L])demolir(o);const b=poseBat('stock',x,z,sd,false);if(!b)return true;
  for(const [a,c,d] of bords){const o=tapis.get(cle(a,c));if(o)demolir(o);const q=poseBras(a,c,d,true);if(q)PLANS.push({o:q,cout:COUTS.bras});}majCouverture();return true;}
// R sans outil : fait pivoter sur place un carrefour, un bras, un tapis ou une foreuse
function pivote(o,s){if(!o||o.type!='bras'&&o.type!='tapis'&&o.t!='foreuse'||/^pont/.test(o.noeud||'')){if(o&&o.type=='bat')message('Seules les foreuses ont un sens : les autres machines se servent de tous les côtés');return;}
  geste(()=>{o.d=(o.d+s+4)%4;const a=[Math.PI,Math.PI/2,0,-Math.PI/2][o.d];if(o.type=='bras')o.obj.rotation.y=a;else if(o.type=='bat')o.obj.children[0].rotation.y=a;else{for(const it of o.items.splice(0))oteItem(it.m);o.cl=null;if(o.noeud&&o.obj){S.remove(o.obj);o.obj=null;}formes(o.x,o.z);TSALE=true;}});}
function demolir(o){if(o==HANGAR||o==SITE){message(o==SITE?'L\'ascenseur reste où il est':'Le premier hangar reste où il est');return;}
  if(o.de)o=o.de;const i=PLANS.findIndex(q=>q.o==o);if(i>=0)PLANS.splice(i,1);const paye_=i<0;
  if(o.type=='tapis'){if(paye_)rembourse(COUTS[o.noeud||'tapis']);for(const q of [o,o.vers]){if(!q)continue;for(const it of q.items)oteItem(it.m);if(q.obj)S.remove(q.obj);tapis.delete(cle(q.x,q.z));occupe.delete(cle(q.x,q.z));}for(const q of [o,o.vers])if(q)formes(q.x,q.z);TSALE=true;}
  else if(o.type=='bras'){if(paye_)rembourse(COUTS.bras);if(o.porte)oteItem(o.porte.m);S.remove(o.obj);bras.splice(bras.indexOf(o),1);occupe.delete(cle(o.x,o.z));}
  else{if(o.tas)videTas(o);if(o.attend);else rembourse(o.pret?o.cout:o.recu);if(o.t=='tir')rembourse(o.stock);if(o.t=='tour')finTour(o);S.remove(o.obj);S.remove(o.icone);finChantier(o);for(const m of o.dalle||[])S.remove(m);if(o.etiq){o.etiq.remove();etiqs.splice(etiqs.findIndex(e=>e.b==o),1);}
    const c=chantiers.indexOf(o);if(c>=0)chantiers.splice(c,1);if(o.drones)for(const d of o.drones){if(d.lot){rembourse(d.lot);for(const m in d.lot)if(d.but.route)d.but.route[m]-=d.lot[m];}S.remove(d.o);S.remove(d.caisse);}
    bats.splice(bats.indexOf(o),1);for(let j=0;j<o.h;j++)for(let k=0;k<o.w;k++)occupe.delete(cle(o.x+k,o.z+j));
    if(o.t=='port'){for(let j=0;j<o.h;j++)for(let k=0;k<o.w;k++)occupe.set(cle(o.x+k,o.z+j),{type:'reserve'});MARQUE.visible=true;if(NAVIRE){S.remove(NAVIRE.g);bateaux.splice(bateaux.indexOf(NAVIRE),1);NAVIRE=null;}barre();}RSALE=true;}
  if(SEL==o)selection(null);}
const MANQUE=b=>{const m=b.manque;return m=='plein'?'Sortie pleine : rien ne la vide':m=='sortie'?'Pas de tapis devant la flèche':m=='poteau'?'Relié à rien : pose un poteau':m=='courant'?'Aucune source sur ce réseau de poteaux':m=='recherche'?'Aucune recherche choisie':m=='conduite'?'Aucune conduite à sa bride':m=='eau'?'Attend de l\'eau : la pompe ne suit pas':m?'Attend : '+nomBas(m):'';};
function etatBat(b){const T=TYPES[b.t];if(!b.pret)return b.attend?'Attend sa plaque':attendMateriel(b)?'Chantier : le hangar manque de matériaux':'Chantier en cours';
  if(b.manque)return MANQUE(b);if(T.tour)return etatTour(b);if(T.tir)return b.vol>0?'Décollage !':fuseePrete(b)?'Fusée '+(b.lourde?'lourde ':'')+'prête'+(P.sat.file.length?' : '+SATS[P.sat.file[0]].nom+' attend son tour':''):'Fusée montée à '+Math.floor(partFusee(b)*100)+' %';if(SOURCE[b.t])return b.net?'En marche':'Aucun poteau à portée';if(T.entrepot)return 'Stock commun aux hangars';if(T.tampon)return b.nb?b.nb+' '+nomBas(b.sorte):'Vide';if(T.ascenseur)return P.phase.fin3?'Phase 3 livrée':'Phase '+palier()+' : '+Math.round(avancePhase()*100)+' %'+(teteManque()?', il manque sa tête':'');
  if(T.port){const c=contratCours();return c?'Contrat : '+c.client:'Aucun contrat en cours';}if(T.nu)return '';return b.actif?(b.k<.98&&KW[b.t]?'Ralentie : '+Math.round(b.k*100)+' % du courant':'En marche'):'';}
function survol(c){montreSigne();if(!c||!P){ficheEl.style.display='none';return;}const [x,z]=c;
  if(outil=='groupe'){survolGroupe(x,z);return;}if(outil=='reglage'){survolReglage(x,z);return;}
  if(fantome){const fl=fantome.userData.fl,zo=fantome.userData.zone,un=outil=='tapis'||outil=='bras'||NOEUDS.includes(outil);let ox=x,oz=z,w=1,h=1,ok,mot='';
    if(outil=='port'){ox=QUAI.x0+1;oz=QUAI.z-8;w=24;h=8;ok=true;}
    else if(un){const o=occupe.get(cle(x,z));if(outil=='tapis'&&o&&o.type=='bat'&&(donneBras(o)||TYPES[o.t].foreuse))mot=TYPES[o.t].foreuse?'Glisse : le tapis part de la flèche':'Glisse : un bras sortira les pièces';ok=!!mot||terre(x,z)&&(!o||o.type=='arbre'||outil!='bras'&&o.type=='tapis'&&!o.noeud);}
    else{[ox,oz,w,h]=coinOutil(outil,x,z);ok=libreEmprise(ox,oz,w,h);if(outil=='pompe'&&ok&&!rive(ox,oz,dir)){const n=[1,2,3].map(i=>(dir+i)%4).find(i=>rive(ox,oz,i));if(n!=null){dir=n;S.remove(fantome);fantome=modeleFantome(outil);S.add(fantome);}else{ok=false;mot='À poser au bord de l\'eau';}}if(!ok&&outil=='stock'&&lignesSous(ox,oz,w,h)){ok=true;mot='Se branche sur le tapis, avec un bras de chaque côté';}if(ok&&TYPES[outil].foreuse){const n=surGisement(ox,oz,w,h);ok=n>=w*h/2;mot=ok?'Gisement : '+GIS[mineraiSous(ox,oz,w,h)].nom:'Il faut un gisement dessous';}
      if((KW[outil]||SOURCE[outil])&&ok){const q={x:ox,z:oz,w,h},p=bats.find(b=>estPoteau(b)&&ecartP(q,b)<=DESSERT),v=p||bats.find(b=>(SOURCE[outil]?KW[b.t]||SOURCE[b.t]:SOURCE[b.t])&&colles(q,b));mot+=(mot?'<br>':'')+(p?'Un poteau est à portée':v?'Collé à '+TYPES[v.t].nom.toLowerCase()+' : relié sans poteau':'<span style="color:#ffb59f">Pas relié : pose un poteau à 6 cases au plus</span>');if(KW[outil]&&v&&v.net&&v.net.demande+KW[outil]>v.net.offre)mot+=`<br><span style="color:#ffb59f">Courant trop juste : ${Math.round(v.net.demande)} + ${KW[outil]} kW demandés, ${Math.round(v.net.offre)} fournis</span>`;}}
    let d=dir;{const q=NOEUDS.includes(outil)&&tapis.get(cle(x,z));if(q&&!q.noeud)d=sensNoeud(outil,q);const t=[Math.PI,Math.PI/2,0,-Math.PI/2];if(NOEUDS.includes(outil))fantome.children[0].rotation.y=t[d]-t[dir];}
    fantome.position.set(ox,0,oz);const utile=outil=='tapis'||outil=='bras'||outil=='foreuse'||NOEUDS.includes(outil);fl.visible=utile&&outil!='bras';fl.position.set(w/2+DX[d]*(un?.35:w/2+.35),.75,h/2+DZ[d]*(un?.35:h/2+.35));fl.rotation.z=[0,-Math.PI/2,Math.PI,Math.PI/2][d];
    if(outil=='bras'){montreSigne(x,z,dir,PORTEE);mot=ok?texteBras(x,z,dir,PORTEE)+(BONUS.portee>1?`<small>I : portée (${motPortee(PORTEE).toLowerCase()})</small>`:''):'Case occupée';}
    if(outil=='foreuse'){const [a,b]=caseSortie({x:ox,z:oz,w,h,d});fl.position.set(a-ox+.5,.75,b-oz+.5);}
    zo.position.set(w/2,.06,h/2);zo.scale.set(w,h,1);zo.material.color.set(ok?0x7cff9a:0xff5555);if(mot)aCote(mot);else ficheEl.style.display='none';return;}
  const o=occupe.get(cle(x,z));let t='';
  if(o&&o==SEL){ficheEl.style.display='none';if(o.type=='bras')montreSigne(x,z,o.d,porteeDe(o));return;}   // son panneau dit déjà tout
  if(o&&o.type=='bat'){t=`<h4>${TYPES[o.t].nom}</h4>${etatBat(o)}`;const h=debitsBat(o);if(h)t+=h;}
  else if(o&&o.type=='tapis')t=`<h4>${o.noeud?TYPES[/^pont/.test(o.noeud)?'pont':o.noeud].nom:'Tapis'}</h4>${o.attend?'Attend ses matériaux':[...new Set(o.items.map(i=>nomItem(i.t)))].join(', ')||'Vide'}${o.attend?'':`<div class="dl"><span>Débit</span><b>${Math.round(debitTapis(o))} / min</b></div>`}<small>R : pivoter</small>`;
  else if(o&&o.type=='bras')montreSigne(x,z,o.d,porteeDe(o)),t=`<h4>Bras${codePortee(o)>11?' long':''}</h4>${texteBras(x,z,o.d,porteeDe(o))}${o.attend?'Attend son engrenage':o.porte?'Porte : '+nomBas(o.porte.t):'Attend'}<div class="dl"><span>Cadence</span><b>${cadBras()} / min au plus</b></div><small>R : pivoter${BONUS.portee>1?' · I : portée':''}</small>`;
  else if(o&&o.type=='reserve')t='<h4>Emplacement du port</h4>À débloquer par la recherche';
  else if(gis.has(cle(x,z))){const g=gis.get(cle(x,z));t='<h4>Gisement de '+GIS[g].nom+'</h4>'+(['fer','calcaire'].includes(g)||palier()>1&&['cuivre','sable','charbon'].includes(g)?'':['cuivre','sable','charbon'].includes(g)?'Servira au palier 2':'Servira aux paliers suivants')+'<br><small>'+GIS_NB(x,z)+'</small>';}
  if(t)aCote(t);else ficheEl.style.display='none';}
function mineraiSous(x,z,w,h){const c={};for(let j=0;j<h;j++)for(let i=0;i<w;i++){const g=gis.get(cle(x+i,z+j));if(g)c[g]=(c[g]||0)+1;}return Object.keys(c).sort((a,e)=>c[e]-c[a])[0];}

// ---------------------------------------------------------------- fiche de l'élément choisi
let SEL=null;const selEl=el('sel');
const recetteHtml=Q=>Object.entries(Q.entrees).map(([t,n])=>n+' '+ico(t)).join(' + ')+' → '+(Q.n||1)+' '+ico(Q.sortie);
const CADRE=new THREE.Group();{const m=new THREE.MeshBasicMaterial({color:0xf6c445});for(let i=0;i<4;i++)CADRE.add(new THREE.Mesh(new THREE.BoxGeometry(1,.05,.08),m));S.add(CADRE);CADRE.visible=false;}
function selection(o){videGroupe();montreSigne();ficheEl.style.display='none';if(o&&o.de)o=o.de;SEL=o;CADRE.visible=!!o;selEl.style.display=o?'block':'none';selEl.dataset.h='';if(o){const w=o.w||1,h=o.h||1;[[w,0,-h/2,0],[w,0,h/2,0],[h,-w/2,0,1],[h,w/2,0,1]].forEach(([l,x,z,r],i)=>{const m=CADRE.children[i];m.scale.x=l+.1;m.position.set(x,.1,z);m.rotation.y=r?Math.PI/2:0;});CADRE.position.set(o.x+w/2,0,o.z+h/2);majSel();}}
function majSel(){const o=SEL;if(!o)return;let h='';const bt=(a,t,c)=>`<button data-a="${a}"${c?' class="'+c+'"':''}>${t}</button>`,barreQ=(t,a,b)=>`<div class="q">${ico(t)}<span>${nomItem(t)}</span><b>${nf(a)} / ${nf(b)}</b></div><div class="jauge"><div style="width:${Math.min(100,a/b*100)}%"></div></div>`;
  if(o.type=='bat'){const T=TYPES[o.t];h=`<h3>${T.nom}</h3>${ROLE[o.t]?`<div class="role">${ROLE[o.t]}</div>`:''}<div class="etat ${o.manque||!o.pret?'mal':'bien'}">${etatBat(o)}</div>`;if(T.tampon&&o.pret)h+=barreQ(o.sorte||'plaque',o.nb||0,200).replace(o.sorte?'~':nomItem('plaque'),o.sorte?'~':'Vide');
    if(!o.pret&&T.choix){h+='<h4>Recette</h4>';for(const r of T.choix)h+=boutonRecette(r,o.rec==r);h+=pasIci(o.t);}
    if(!o.pret)h+=debitsBat(o)+'<h4>Chantier</h4>';
    if(!o.pret&&!o.attend){for(const m in o.cout)h+=barreQ(m,o.recu[m]||0,o.cout[m]);if(chantiers[0]!=o)h+=bt('premier','Passer en premier');}
    else if(o.pret){const Q=recDe(o);
      h+=debitsBat(o);
      if(Q.entrees&&T.choix){h+='<h4>Recette, par minute</h4>';for(const r of T.choix)h+=boutonRecette(r,o.rec==r);h+=pasIci(o.t);}
      if(Q.entrees)h+='<h4>Dans la machine</h4><div class="ligne">'+Object.keys(Q.entrees).map(t=>ico(t,' '+(o.stock[t]||0))).join(' ')+' · à sortir '+o.sortie.length+'</div>';
      if(T.labo){const r=recherche(P.rech.cours);h+=r?`<h4>${r.nom}</h4><div class="jauge"><div style="width:${faitRech(r)/totalRech(r)*100}%"></div></div>`:'';h+=`<div class="ligne">${Object.keys(PAQUETS).filter((t,i)=>i<palier()).map(t=>ico(t,' '+(o.stock[t]||0))).join(' ')} en réserve</div>`+bt('fen-rech','Choisir une recherche');}
      if(T.tour)h+=ficheTour(o,barreQ,bt);
      if(T.entrepot)for(const t in ITEMS)if(MAT.includes(t)||P.stock[t]>0)h+=barreQ(t,P.stock[t]||0,capacite());
      if(T.ascenseur){for(const t in PHASE)h+=barreQ(t,Math.min(PHASE[t],P.phase.livre[t]||0),PHASE[t]);const R_=resteLignes(),n=R_.reduce((a,q)=>a+q[1],0);if(n)h+=`<div class="ligne">Ses tapis portent des pièces dont il n'a pas besoin : ${R_.map(([t,n])=>`<span class="ct">${ico(t)}${n}</span>`).join(' ')}</div>`+bt('vider','Les renvoyer au hangar');h+=bt('fen-asc','Les six phases');}
      if(T.centrale)h+=barreQ('charbon',Math.floor(o.stock.charbon||0),6)+barreQ('eau',Math.floor(o.stock.eau||0),CUVE);if(o.t=='pompe')h+=`<div class="dl"><span>${ico('eau')} Verse</span><b>${Math.round(o.verse||0)} / min<i>, sur ${EAU_MIN}</i></b></div>`;
      if(T.tir){const F=besoinFusee(o);if(P.rech.faites.constel)h+=`<h4>Fusée</h4><button class="recette${o.lourde?'':' on'}" data-a="fus-0"><b>Légère</b><i>15 min</i></button><button class="recette${o.lourde?' on':''}" data-a="fus-1"><b>Lourde</b><i>20 min</i></button>`;for(const t in F)h+=barreQ(t,Math.min(F[t],o.stock[t]||0),F[t]);h+=bt('fen-ciel','Choisir le satellite');}
      if(T.port){const c=contratCours();if(c)for(const t in c.q)h+=barreQ(t,P.port.livre[t]||0,c.q[t]);h+=bt('fen-port','Voir les contrats');}
      if(SOURCE[o.t])h+=`<div class="ligne">Donne ${Math.round(SOURCE[o.t]*(o.t=='eol'?BONUS.eol*BONUS.meteo:o.t=='solaire'?BONUS.meteo:1)*10)/10} kW</div>`;}
    if(o.net&&(KW[o.t]||SOURCE[o.t]||estPoteau(o)))h+=ligneD('Son réseau fournit',Math.round(o.net.offre)+' kW')+ligneD(o.net.demande>o.net.offre+.05?'<span class="ret">Il en faudrait</span>':'<span class="ret">Ses machines en utilisent</span>',Math.round(o.net.demande)+' kW',o.net.demande>o.net.offre+.05?'non':'');}
  else h=`<h3>${o.type=='bras'?'Bras':o.noeud?TYPES[o.noeud].nom:'Tapis'}</h3><div class="etat">${o.attend?'Attend ses matériaux':o.type=='bras'?(o.porte?'Porte : '+nomBas(o.porte.t):sortDuHangar(o)&&o.prend&&attendu(o.prend)>=(P.stock[o.prend]||0)&&attendu(o.prend)?'Laisse ces pièces aux chantiers':'Attend une pièce'):Math.round(debitTapis(o))+' pièces / min'}</div>`;
  if(o.type=='bras')h+=choixPortee(o);
  if(o.type=='bras'&&sortDeTour(o))h+=choixBrasTour(o);
  if(o.type=='bras'&&sortDuHangar(o)){const g=o.reserve==null?RESERVE:o.reserve;h+='<h4>Pièce à sortir du hangar</h4>'+(estTour(cible(o,'av'))?`<button class="recette${o.prend?'':' on'}" data-prend="auto">Ce que les autres tours demandent</button>`:'')+'<div class="deux">'+MAT.map(t=>`<button class="recette${o.prend==t?' on':''}" data-prend="${t}">${ico(t)} ${nomItem(t)}</button>`).join('')+'</div><h4>Toujours garder au hangar</h4><div class="ligne">'+[0,50,100,200].map(n=>`<button class="garde${g==n?' on':''}" data-garde="${n}">${n}</button>`).join('')+'</div>';}
  if(reglable(o))h+=bt('reglage','Copier ce réglage <kbd>K</kbd>');
  h+='<div class="bas">'+(o!=HANGAR&&o!=SITE&&o.t!='port'?bt('copier','Copier <kbd>C</kbd>'):'')+(o!=HANGAR&&o!=SITE?bt('demolir','Démolir <kbd>Suppr</kbd>','rouge'):'')+'</div>';
  if(selEl.dataset.h!=h){selEl.dataset.h=h;selEl.innerHTML=h;}}
selEl.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||!SEL)return;e.preventDefault();const o=SEL,a=b.dataset.a;debutGeste();   // au pointerdown : la fiche se redessine pendant le clic
  if(b.dataset.prend)o.prend=b.dataset.prend=='auto'?null:b.dataset.prend;else if(a&&a.startsWith('t-'))actionTour(o,a);else if(b.dataset.garde)o.reserve=+b.dataset.garde;else if(b.dataset.r){regle(o,b.dataset.r);}else if(a=='premier'){chantiers.splice(chantiers.indexOf(o),1);chantiers.unshift(o);}else if(a=='copier')copier(o);else if(a=='reglage')prendReglage(o);else if(a=='demolir')demolir(o);else if(a=='vider')videLignes();else if(a&&a.startsWith('po-')){const [,i,n]=a.split('-'),R=porteeDe(o);R[i]=+n;changePortee(o,R);}else if(a&&a.startsWith('fus-'))regleFusee(o,a=='fus-1');else if(a&&a.startsWith('fen-'))ouvreFen(a.slice(4));finGeste();majSel();});
function regle(b,r){if(b.rec==r)return;b.rec=r;b.prog=0;for(const t in b.stock)if(!REC1[r].entrees[t])b.stock[t]=0;for(const a of bras)if(a.porte&&cible(a,'av')==b&&!REC1[r].entrees[a.porte.t]){oteItem(a.porte.m);a.porte=null;a.phase='revient';a.t=0;}}
function copier(o){if(!o)return;const k=o.type=='bat'?o.t:o.type=='bras'?'bras':o.noeud&&!/^pont/.test(o.noeud)?o.noeud:'tapis';if(k=='site'||k=='port')return;if(o.d!=null)dir=o.d;if(o.type=='bras')PORTEE=porteeDe(o);choisir(k,o.type=='bras'?o.prend:o.rec);if(k=='tour')DEM_COPIE=o.dem?[...o.dem]:null;}

// ---------------------------------------------------------------- clavier
const touches=new Set();let avantPause=1;
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&P&&!fen){const q=e.key.toLowerCase();if(q=='z'&&!e.shiftKey){e.preventDefault();annule();return;}if(q=='y'||q=='z'){e.preventDefault();refait();return;}
    const g={c:copieGroupe,x:deplaceGroupe,v:colleOutil}[q];if(g&&!e.shiftKey&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();if(!e.repeat&&!glisse&&!trace)g();return;}}
  if(e.ctrlKey||e.metaKey||e.altKey)return;if(/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&document.activeElement.type!='range')return;const k=e.key.toLowerCase();touches.add(k);if(!P)return;
  if(k==' '){e.preventDefault();if(vit11){avantPause=vit11;vitesse11(0);}else vitesse11(avantPause);}
  const vise=()=>{const c=dernier&&caseSous(dernier);return SEL||c&&occupe.get(cle(c[0],c[1]));};
  if(k=='r'&&trace&&(outil=='tapis'||outil=='conduite')&&trace.x0!=trace.x1&&trace.z0!=trace.z1){const Q=outil=='tapis'?meilleurPlan():meilleureConduite();trace.coude=Q.h?'v':'h';majTrace();}
  else if(k=='r'&&trace&&trace.tire&&brasTire());   // le geste donne déjà le sens
  else if(k=='r'){if(outil&&!['demolir','port','reglage'].includes(outil)&&!(trace&&trace.rang&&(dir=(dir+(e.shiftKey?3:1))%4,majTrace(),1))){dir=(dir+(e.shiftKey?3:1))%4;S.remove(fantome);fantome=modeleFantome(outil);S.add(fantome);if(dernier)survol(caseSous(dernier));}else if(GROUPE.length)message('Copie ou déplace le groupe d\'abord, puis R le fait pivoter');else if(!outil)pivote(vise(),e.shiftKey?-1:1);}
  if(k=='escape'){if(fen)ouvreFen(fen);else if(trace){trace=null;otrace();}else if(glisse&&glisse.mode=='zone'){glisse=null;selection(null);}else if(outil)choisir(null);else if(SEL||GROUPE.length)selection(null);else ouvreFen('menu');}
  if(k=='delete'){if(GROUPE.length)demolitGroupe();else if(SEL)geste(()=>demolir(SEL));}if(k=='c')copier(vise());if(k=='k'&&!fen)prendReglage(vise());if(k=='o'&&!fen)vaProbleme();if(k=='u'&&(!fen||fen=='plans')){if(plansOuverts())planOte=-1,ouvreFen('plans');else message('Il faut d\'abord la recherche « Plans »');}
  if(k=='i'&&!fen&&!trace)touchePortee(vise());
  if(k=='l')etiqOn=!etiqOn;if(k=='f')bascule('debits');if(k=='n')bascule('energie');if(k=='b')bascule('bilan');if(k=='j')ouvreFen('recettes');
  const t=TOUCHES[/^Digit\d$/.test(e.code)?e.code[5]:k];if(t&&!fen){if(t=='demolir')choisir(outil==t?null:t);else if(ouvert(t)&&!(t=='port'&&bats.some(b=>b.t=='port')))choisir(outil==t?null:t);else message('Pas encore débloqué : '+infoType(t).nom.toLowerCase());}});
addEventListener('keyup',e=>touches.delete(e.key.toLowerCase()));addEventListener('blur',()=>touches.clear());
function majClavier(dt){const v=vue.dist*.9*dt,f=[-Math.sin(vue.yaw),-Math.cos(vue.yaw)],r=[Math.cos(vue.yaw),-Math.sin(vue.yaw)],T=k=>touches.has(k);let mx=0,mz=0;if(T('z')||T('w')||T('arrowup'))mz++;if(T('s')||T('arrowdown'))mz--;if(T('q')||T('arrowleft'))mx--;if(T('d')||T('arrowright'))mx++;if(T('a'))vue.yaw+=dt*1.4;if(T('e'))vue.yaw-=dt*1.4;
  vue.x=Math.max(-5,Math.min(W+5,vue.x+(f[0]*mz+r[0]*mx)*v));vue.z=Math.max(-30,Math.min(H+5,vue.z+(f[1]*mz+r[1]*mx)*v));}

// ---------------------------------------------------------------- boucle
let avant=performance.now(),hudT=0;
// les ombres redessinent toute l'usine : une image sur trois suffit, sauf si la vue vient de sauter
let imOmbre=0,vueO=[1e9,0,0];function ombresParfois(){R.shadowMap.autoUpdate=false;const loin=Math.hypot(vue.x-vueO[0],vue.z-vueO[1])>vue.dist*.12||Math.abs(vue.dist-vueO[2])>vue.dist*.12;if(imOmbre++%3&&!loin)return;R.shadowMap.needsUpdate=true;vueO=[vue.x,vue.z,vue.dist];}
function pas(dt){temps+=dt;if(ESSAI)simEssai();simCiel(dt);majBats(dt);simTours(dt);majTapis(dt);majBras(dt,1);majChantiers(dt);majDrones(dt);}
function boucle(){const now=performance.now(),dt=Math.min(.05,(now-avant)/1000);avant=now;const g=dt*vit11;
  majClavier(dt);placeCam();if(g){TEX_BANDE.offset.y=(TEX_BANDE.offset.y-VIT*STRIES*g)%1;for(let i=0;i<vit11;i++)pas(dt);majFumee(g);majBateaux(g);majAnims(g);majCiel(g);}majPops(dt);dessineTousTapis();dessineItems();majPortNavire();
  if(msgT>0){msgT-=dt;if(msgT<=0)msgEl.style.opacity=0;}if(feteT>0){feteT-=dt;if(feteT<=0)el('fete').classList.remove('on');}
  hudT-=dt;if(hudT<=0){hudT=.25;if(COUV_SALE||energieOn)majCouverture();majProblemes();majBandeau();majEtapes();majCouts();majSel();if(surToile&&!outil&&!trace&&!fen&&dernier)survol(caseSous(dernier));if(fen)dessineFen();}
  sauveT-=dt;if(sauveT<=0){sauveT=15;sauve();}
  ombresParfois();R.render(S,cam);majEtiquettes();requestAnimationFrame(boucle);}
addEventListener('visibilitychange',()=>{if(document.hidden)sauve();});addEventListener('pagehide',sauve);
charge().then(()=>{
  ICT.manque=texIcone('!','#f6c445');ICT.plein=texIcone('■','#9ad0ff');ICT.energie=texIcone('⚡','#ff8a6a');ICT.prise=texIcone('⌁','#ff8a6a');ICT.attend=texIcone('…','#5fc8ff');
  P=nouvellePartie();prepareItems();prepareFumee();prepareBande();prepareDalle();prepareAnims();construitSol();depart();vignettes();options();
  let t=null;try{t=localStorage.getItem(CLE);}catch(e){}if(t&&!DEMO){CHARGE=true;try{charge11(t);}finally{CHARGE=false;}}if(DEMO)effacee=true;
  barre();choisir(null);vitesse11(1);el('charge').remove();placeCam();boucle();if(DEMO)joueDemo();
  solde();window.__usine11={avance(s){for(let i=0;i<s*20;i++)pas(.05);},P:()=>P,photo};
});
