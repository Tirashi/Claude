'use strict';
/* tours11.js : les tours logistiques. Une tour garde jusqu'à 6 sortes de pièces, 100 de chaque.
   Ce qu'on y verse sans l'avoir demandé est offert aux autres ; b.dem = les pièces qu'elle demande, et que ses deux cargos vont chercher.
   b.route[t] : pièces commandées, pas encore arrivées ; b.pris[t] : pièces offertes déjà promises à un cargo ; b.navettes : ses cargos. */
const CAP_TOUR=100,SORTES_TOUR=6,VIT_CARGO=13,PAD_TOUR=1.68;
BONUS.conteneur=20;CHOIX.dCar='vaisseau';COUL_ROLE.dCar=0xf0683a;
Object.assign(TYPES.tour,{tour:1,rec:['Ses deux cargos vont chercher les pièces qu\'elle demande dans les tours qui les offrent, partout sur l\'île','Ce qu\'un bras y verse sans demande est offert aux autres tours','Jusqu\'à 6 sortes, 100 pièces de chaque']});
COUTS.tour={plaque:30,beton:20,circuit:10};KW.tour=3;DEBLOQUE.tour='tours';BARRE.find(c=>c[0]=='log')[2].push('tour');
RECH.push({id:'tours',palier:2,nom:'Tours logistiques',prix:20,prix2:40,apres:'asm2',don:'Des cargos portent les pièces d\'une tour à l\'autre, sans tapis et à toute distance',img:'tour'});
DONS.conteneur=()=>{BONUS.conteneur=40;};
AMELIOS.find(g=>g[0]=='Bras et tapis')[0]='Transport';
{const a={id:'conteneur',nom:'Grands conteneurs',txt:'Les cargos des tours portent 40 pièces par voyage au lieu de 20',prix:1,r:'tours'};AMELIOS.find(g=>g[0]=='Transport')[1].push(a);AMELIO.push(a);}

// ---------------------------------------------------------------- ce qu'une tour garde, demande, offre
const estTour=o=>!!o&&o.type=='bat'&&o.t=='tour',demande=(b,t)=>!!b.dem&&b.dem.includes(t);
const sortesTour=b=>[...new Set([...(b.dem||[]),...Object.keys(b.stock).filter(t=>b.stock[t]>0)])];
const lesTours=()=>bats.filter(b=>b.t=='tour'&&b.pret);
const offre=(b,t)=>demande(b,t)?0:Math.max(0,(b.stock[t]||0)-((b.pris||{})[t]||0));
const tourAccepte=(b,t)=>(b.stock[t]||0)<CAP_TOUR&&(b.stock[t]>0||demande(b,t)||sortesTour(b).length<SORTES_TOUR);
// un bras sans réglage, du hangar à la tour, n'apporte que ce qu'une autre tour demande, la pièce la plus rare d'abord
const demandeAilleurs=(b,t)=>!demande(b,t)&&bats.some(q=>q!=b&&q.t=='tour'&&q.pret&&demande(q,t));
// ce qu'un bras prend dans une tour : la pièce réglée, sinon ce que la machine d'en face accepte ; sur un tapis, il faut choisir s'il y a plusieurs sortes
function pieceTour(a,c,dst){if(estTour(dst))return null;const S_=sortesTour(c),L=a.prend?[a.prend]:dst.type=='bat'?S_.sort((x,y)=>((dst.stock||{})[x]||0)-((dst.stock||{})[y]||0)):S_.length==1?S_:[];
  return L.find(t=>(c.stock[t]||0)-(demande(c,t)?0:(c.pris||{})[t]||0)>=1&&accepte(dst,t)&&(dst.type!='tapis'||libreSur(dst)))||null;}
const sortDeTour=a=>estTour(cible(a,'ar')),doitChoisir=a=>{if(a.prend||!sortDeTour(a))return false;const o=occupe.get(cle(a.x+DX[a.d]*(a.av||1),a.z+DZ[a.d]*(a.av||1)));return (!o||o.type!='bat')&&sortesTour(cible(a,'ar')).length!=1;};
function rendHangar(t,n){if(n>0&&MAT.includes(t)){P.stock[t]=(P.stock[t]||0)+n;entreIci(HANGAR,t,n);}}
function basculeDemande(b,t){b.dem=b.dem||[];const i=b.dem.indexOf(t);if(i>=0)b.dem.splice(i,1);else if(!demande(b,t)&&!(b.stock[t]>0)&&sortesTour(b).length>=SORTES_TOUR)message('6 sortes au plus par tour');else b.dem.push(t);}
const PRESETS_TOUR=[['fusee','Pour la fusée',()=>ouvert('tir')?Object.keys(P.rech.faites.constel?FUSEE2:FUSEE):[]],['asc','Pour l\'ascenseur',()=>P.phase.fin3?[]:Object.keys(PHASE)]];
function demandeTout(b,k){const L=PRESETS_TOUR.find(p=>p[0]==k)[2](),garde_=sortesTour(b).filter(t=>offre(b,t)>0&&!L.includes(t));if(garde_.length+L.length>SORTES_TOUR){message('Trop de sortes : vide d\'abord ce qu\'elle offre');return;}b.dem=[...L];}
function videOffre(b){let n=0;for(const t in b.stock)if(!demande(b,t)&&b.stock[t]>0){rendHangar(t,b.stock[t]);n+=b.stock[t];b.stock[t]=0;}message(n+' pièces retirées de la tour');}
const demandables=()=>Object.keys(ITEMS).filter(t=>t!='eau'&&(MAT.includes(t)||P.fait[t]>0));

// ---------------------------------------------------------------- cargos : trajet vers la tour qui offre, chargement en vol, retour
const placeTour=(b,co,y)=>new THREE.Vector3(b.x+2.5+DZ[b.d]*co,HPAD()+DECK+(y||0),b.z+2.5-DX[b.d]*co),capTour=b=>Math.atan2(DX[b.d],DZ[b.d])+Math.PI;
const MAT_CAISSE={};function caisseTour(){const c=pose('wc:cargo-container-a',.68,1.36,0,0,0);c.visible=false;S.add(c);return c;}
function teinteCaisse(c,t){const M=MAT_CAISSE[t]||(MAT_CAISSE[t]=mat3(parseInt(ITEMS[t].col.slice(1),16)));c.traverse(o=>{if(o.isMesh)o.material=M;});}
function navettes(b){if(!b.navettes)b.navettes=[1,-1].map((s,i)=>{const o=new THREE.Group();S.add(o);o.position.copy(placeTour(b,s*PAD_TOUR));o.rotation.y=capTour(b);const d={o,cote:s,caisse:caisseTour(),role:'dCar',etat:'pose',t:1+i,v:0,q:0,alt:11+((b.x*7+b.z*3+i*5)%6)*.75};habilleDrone(d);return d;});return b.navettes;}
// la pièce la plus basse d'abord, dans la tour qui en offre le plus (à offre égale, la plus proche) ; un petit reste n'est emporté qu'après 15 secondes
function mission(b){let m=null;b.att=b.att||{};for(const t of b.dem||[]){const libre=CAP_TOUR-(b.stock[t]||0)-((b.route||{})[t]||0);if(libre<1){b.att[t]=null;continue;}
    let s=null,n=0;for(const q of lesTours()){if(q==b||q.k<=.05)continue;const o=Math.min(BONUS.conteneur,offre(q,t),libre),dist=Math.hypot(q.x-b.x,q.z-b.z);if(o>=1&&(o>n||o==n&&dist<Math.hypot(s.x-b.x,s.z-b.z))){n=o;s=q;}}
    if(!s){b.att[t]=null;continue;}if(b.att[t]==null)b.att[t]=temps;
    if(n<Math.min(10,libre)&&temps-b.att[t]<15)continue;const plein=(b.stock[t]||0)+((b.route||{})[t]||0);if(!m||plein<m.plein)m={t,s,n,plein};}
  return m;}
function lacheMission(b,d){if(!d.but)return;d.but.pris[d.piece]-=d.q;if(d.quai!=null&&d.but.quais[d.quai]==d)d.but.quais[d.quai]=null;d.quai=null;}
const ETATS_CARGO={pose:'Au repos',monte:'Part',aller:'Va chercher',attend:'Attend une place',approche:'Va chercher',charge:'Charge',remonte:'Rapporte',retour:'Rapporte',atterrit:'Rapporte',livre:'Décharge'};
function simNavette(b,d,dt){const p=d.o.position,home=placeTour(b,d.cote*PAD_TOUR),cap=capTour(b);d.t-=dt;
  if(d.but&&['monte','aller','attend','approche','charge'].includes(d.etat)&&!bats.includes(d.but)){b.route[d.piece]-=d.q;d.q=0;d.but=null;d.quai=null;d.caisse.visible=false;d.etat='remonte';}
  if(d.etat=='pose'){tourneVers(d.o,cap,3,dt);if(d.t<=0){d.t=.5;const m=b.k>.05&&mission(b);if(m){Object.assign(d,{but:m.s,piece:m.t,q:m.n,etat:'monte',v:0});m.s.pris=m.s.pris||{};m.s.pris[m.t]=(m.s.pris[m.t]||0)+m.n;b.route[m.t]=(b.route[m.t]||0)+m.n;b.att[m.t]=null;teinteCaisse(d.caisse,m.t);}}}
  else if(d.etat=='monte'){if(voleVers(d,{x:home.x,y:d.alt,z:home.z},4,dt))d.etat='aller';}
  else if(d.etat=='aller'||d.etat=='attend'){const q=d.but,Q=q.quais=q.quais||[null,null];if(d.etat=='aller'){const c=placeTour(q,0);if(Math.hypot(c.x-p.x,c.z-p.z)>7)voleVers(d,{x:c.x,y:d.alt,z:c.z},VIT_CARGO,dt);else d.etat='attend';}
    if(d.etat=='attend'){const i=Q.findIndex(e=>!e);if(i>=0){Q[i]=d;d.quai=i;d.etat='approche';}}}
  else if(d.etat=='approche'){const c=placeTour(d.but,(d.quai?-1:1)*PAD_TOUR,3.1);if(Math.hypot(c.x-p.x,c.z-p.z)<2)tourneVers(d.o,capTour(d.but),4,dt);if(voleVers(d,c,8,dt)){d.etat='charge';d.t=1.6;}}
  else if(d.etat=='charge'){const s=d.but,e=lisse(Math.max(0,Math.min(1,(1.6-d.t)/1.3)));tourneVers(d.o,capTour(s),5,dt);d.caisse.visible=true;d.caisse.position.set(p.x,HPAD()+DECK+(p.y-HPAD()-DECK)*e,p.z);d.caisse.rotation.y=d.o.rotation.y;   // le conteneur monte du pont vers le cargo
    if(d.t<=0){s.pris[d.piece]-=d.q;const n=demande(s,d.piece)?0:Math.min(d.q,s.stock[d.piece]||0);b.route[d.piece]-=d.q-n;d.q=n;if(n){s.stock[d.piece]-=n;note(s,'s',n);}else d.caisse.visible=false;s.quais[d.quai]=null;d.quai=null;d.but=null;d.etat='remonte';d.v=0;}}
  else if(d.etat=='remonte'){if(voleVers(d,{x:p.x,y:d.alt+.9,z:p.z},5,dt))d.etat='retour';}
  else if(d.etat=='retour'){if(voleVers(d,{x:home.x,y:d.alt+.9,z:home.z},VIT_CARGO,dt))d.etat='atterrit';}
  else if(d.etat=='atterrit'){tourneVers(d.o,cap,4,dt);if(voleVers(d,home,4,dt)){d.etat='livre';d.t=d.q?1:.1;}}
  else if(d.etat=='livre'&&d.t<=0){if(d.q){b.stock[d.piece]=(b.stock[d.piece]||0)+d.q;b.route[d.piece]-=d.q;note(b,'a',d.q);P.fait.cargo=(P.fait.cargo||0)+d.q;}d.q=0;d.caisse.visible=false;d.etat='pose';d.t=.6;}
  if(d.q&&['remonte','retour','atterrit','livre'].includes(d.etat)){d.caisse.position.copy(p);d.caisse.rotation.y=d.o.rotation.y;d.caisse.scale.y=d.etat=='livre'?Math.max(.02,d.t):1;}else d.caisse.scale.y=1;
  animeDrone(d,dt);}
function simTours(dt){for(const b of bats){if(b.t!='tour'||!b.pret)continue;const u=b.obj.userData;b.route=b.route||{};u.parabole.rotation.y+=dt*.5*Math.min(1,b.k||0);u.feuTour.opacity=b.k>.05?Math.pow(Math.max(0,Math.sin(temps*2+b.x)),3)*.9:0;
    for(const d of navettes(b))simNavette(b,d,dt);b.actif=b.navettes.some(d=>d.etat!='pose')||debitBat(b,'s')>0;}}
// démolition : les cargos rapportent ce qu'ils portaient, les promesses aux autres tours tombent
function finTour(b){for(const t in b.stock)rendHangar(t,b.stock[t]);for(const d of b.navettes||[]){if(d.but&&d.but.pris)lacheMission(b,d);if(d.q&&!d.but&&d.etat!='pose')rendHangar(d.piece,d.q);S.remove(d.o);S.remove(d.caisse);}b.navettes=null;}
// sauvegarde : ce qui est en vol est compté arrivé
function stockTour(b){const s=Object.assign({},b.stock);for(const d of b.navettes||[])if(d.q&&!d.but)s[d.piece]=(s[d.piece]||0)+d.q;return s;}

// ---------------------------------------------------------------- fiche et textes
const manquants=b=>(b.dem||[]).filter(t=>(b.stock[t]||0)<1&&!((b.route||{})[t]>0)&&!lesTours().some(q=>q!=b&&offre(q,t)>0));
function etatTour(b){const v=(b.navettes||[]).filter(d=>d.etat!='pose').length,S_=sortesTour(b);return v?v+' cargo'+(v>1?'s':'')+' en vol':!S_.length?'Vide : verse-lui des pièces, ou choisis ce qu\'elle demande':!(b.dem||[]).length?'Offre ses pièces aux autres tours':manquants(b).length?'Personne n\'offre : '+manquants(b).map(nomBas).join(', '):'Cargos au repos';}
const debitsTour=b=>{const a=debitBat(b,'a'),s=debitBat(b,'s');return ((b.dem||[]).length||a?ligneD('Apporté par cargo',n1(a)+' / min'):'')+(s?ligneD('Emporté par cargo',n1(s)+' / min'):'')+ligneD('Courant',KW.tour+' kW'+(b.pret&&b.k<.98?` <i>reçoit ${Math.round(b.k*100)} %</i>`:''),b.pret?b.k<.98?'non':'oui':'');};
function ficheTour(b,barreQ,bt){const D=b.dem||[],off=Object.keys(b.stock).filter(t=>b.stock[t]>0&&!demande(b,t));let h='';
  h+='<h4>Pièces à demander</h4><div class="choixT">'+demandables().map(t=>`<button class="${D.includes(t)?'on':''}" data-a="t-dem-${t}" title="${nomItem(t)}">${ico(t)}</button>`).join('')+'</div><div class="ligne">'+PRESETS_TOUR.filter(p=>p[2]().length).map(p=>bt('t-tout-'+p[0],p[1])).join(' ')+'</div>';
  if(D.length)h+='<h4>En réserve</h4>'+D.map(t=>barreQ(t,b.stock[t]||0,CAP_TOUR)).join('');if(off.length)h+='<h4>Offre aux autres tours</h4>'+off.map(t=>barreQ(t,b.stock[t],CAP_TOUR)).join('')+(b.pret?bt('t-vide','Vider ce qu\'elle offre'):'');
  return h;}
function actionTour(b,a){if(a=='t-vide')videOffre(b);else if(a.startsWith('t-dem-'))basculeDemande(b,a.slice(6));else demandeTout(b,a.slice(7));}
const choixBrasTour=a=>{const c=cible(a,'ar'),L=[...new Set([...sortesTour(c),...(a.prend?[a.prend]:[])])],dst=cible(a,'av'),auto=dst&&dst.type=='bat'||L.length==1;
  return '<h4>Pièce à sortir de la tour</h4>'+(auto?`<button class="recette${a.prend?'':' on'}" data-prend="auto">Tout ce qui est accepté en face</button>`:'')+L.map(t=>`<button class="recette${a.prend==t?' on':''}" data-prend="${t}">${ico(t)} ${nomItem(t)}</button>`).join('')+(L.length?'':'<div class="ligne">Choisis d\'abord ce que la tour demande</div>');};
let DEM_COPIE=null;   // la tour copiée garde ses demandes
