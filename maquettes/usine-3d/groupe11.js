'use strict';
/* groupe11.js : sélectionner une zone (Maj + glisser), puis copier (Ctrl C), déplacer (Ctrl X), coller (Ctrl V) ou démolir (Suppr).
   La copie est un outil comme les autres (outil == 'groupe') : elle suit la souris, R la tourne (dir = quarts de tour), un clic la pose. */
let GROUPE=[],PRESSE=null,DEPLACE=null;   // sélection en cours, dernière copie, originaux d'un déplacement
const genre=o=>o.type=='bat'?o.t:o.type=='bras'?'bras':o.noeud||'tapis';
const unGroupe=n=>n+' élément'+(n>1?'s':'');

// ---------------------------------------------------------------- sélection
const CADRES=new THREE.Group(),ZONE_SOL=new THREE.Group();S.add(CADRES,ZONE_SOL);
const M_CADRE=new THREE.MeshBasicMaterial({color:0xf6c445}),M_VOILE=new THREE.MeshBasicMaterial({color:0xf6c445,transparent:true,opacity:.32,depthWrite:false}),G_BARRE=new THREE.BoxGeometry(1,1,1);
function vide3(g){for(const m of [...g.children]){g.remove(m);if(m.isInstancedMesh)m.dispose();}}
// un cadre jaune (quatre barres) et un voile par rectangle [x,z,w,h,y]
function cadres(g,L){vide3(g);if(!L.length)return;const b=new THREE.InstancedMesh(G_BARRE,M_CADRE,L.length*4),v=new THREE.InstancedMesh(GT,M_VOILE,L.length),M=new THREE.Matrix4(),e=.16;b.frustumCulled=v.frustumCulled=false;
  L.forEach(([x,z,w,h,y],i)=>{[[w,e,x+w/2,z],[w,e,x+w/2,z+h],[e,h,x,z+h/2],[e,h,x+w,z+h/2]].forEach(([a,c,u,t],j)=>{M.makeScale(a,.05,c);M.setPosition(u,y,t);b.setMatrixAt(i*4+j,M);});M.makeScale(w/.92,1,h/.92);M.setPosition(x+w/2,y,z+h/2);v.setMatrixAt(i,M);});g.add(b,v);}
const rects=L=>L.flatMap(o=>[[o.x,o.z,o.w||1,o.h||1,o.type=='tapis'?.5:o.type=='bat'?HPAD()+.09:.1],...(o.vers?[[o.vers.x,o.vers.z,1,1,.5]]:[])]);
// un bâtiment est pris quand au moins la moitié de sa dalle est dans la zone ; un pont, quand ses deux bouts y sont
function dansZone(x0,z0,x1,z1){const [a,b]=x0<x1?[x0,x1]:[x1,x0],[c,d]=z0<z1?[z0,z1]:[z1,z0],un=a==b&&c==d,vu=new Set(),dans=(x,z)=>x>=a&&x<=b&&z>=c&&z<=d;
  for(let z=Math.max(0,c);z<=Math.min(H-1,d);z++)for(let x=Math.max(0,a);x<=Math.min(W-1,b);x++){let o=occupe.get(cle(x,z));if(!o||!['bat','bras','tapis'].includes(o.type))continue;if(o.de)o=o.de;if(vu.has(o)||o==HANGAR||o==SITE||o.t=='port')continue;
    if(!un&&o.vers&&!(dans(o.x,o.z)&&dans(o.vers.x,o.vers.z)))continue;
    if(!un&&o.type=='bat'&&(Math.min(b+1,o.x+o.w)-Math.max(a,o.x))*(Math.min(d+1,o.z+o.h)-Math.max(c,o.z))<o.w*o.h/2)continue;vu.add(o);}
  return [...vu];}
function traceZone(q){const x=Math.min(q.x0,q.x1),z=Math.min(q.z0,q.z1);cadres(ZONE_SOL,[[x,z,Math.abs(q.x1-q.x0)+1,Math.abs(q.z1-q.z0)+1,.14]]);const un=q.x0==q.x1&&q.z0==q.z1;cadres(CADRES,rects([...new Set([...(un?q.deja||[]:[]),...dansZone(q.x0,q.z0,q.x1,q.z1)])]));ficheEl.style.display='none';}
function finZone(q){vide3(ZONE_SOL);const L=dansZone(q.x0,q.z0,q.x1,q.z1);selection(null);
  // Maj + clic : ajoute ce qui est sous la souris à la sélection, ou l'en retire
  if(q.x0==q.x1&&q.z0==q.z1){const D=(q.deja||[]).filter(o=>o!=HANGAR&&o!=SITE&&o.t!='port'),o=L[0],G=!o?D:D.includes(o)?D.filter(a=>a!=o):[...D,o];if(G.length)prendGroupe(G);if(!o)message('Rien à ajouter ici');return;}
  if(!L.length){message('Rien à prendre dans cette zone');return;}prendGroupe(L);}
function prendGroupe(L){GROUPE=L;cadres(CADRES,rects(L));const n={};for(const o of L){const k=genre(o);n[k]=(n[k]||0)+1;}const e=releve(L);
  selEl.innerHTML=`<h3>${unGroupe(L.length)}</h3>${Object.entries(n).map(([k,q])=>`<div class="dl"><span>${infoType(k).nom}</span><b>${q}</b></div>`).join('')}${courantTxt(e)}${reglagesGroupe(L)}<h4>Prix d'une copie</h4><div class="ligne">${prixGroupe(e.L)}</div><div class="bas" style="flex-wrap:wrap"><button data-g="copie">Copier <kbd>Ctrl C</kbd></button><button data-g="deplace">Déplacer <kbd>Ctrl X</kbd></button>${plansOuverts()?'<button data-g="plan">Garder en plan</button>':''}<button data-g="demolit" class="rouge">Démolir <kbd>Suppr</kbd></button></div>`;selEl.dataset.h='';selEl.style.display='block';}
function videGroupe(){GROUPE=[];vide3(CADRES);vide3(ZONE_SOL);}
selEl.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-g]');if(!b||!GROUPE.length)return;e.preventDefault();({copie:copieGroupe,deplace:deplaceGroupe,demolit:demolitGroupe,plan:gardePlan})[b.dataset.g]();});

// ---------------------------------------------------------------- relevé : positions relatives, réglages compris
function releve(L){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const [x,z,w,h] of rects(L)){x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x+w);z1=Math.max(z1,z+h);}
  return {w:x1-x0,h:z1-z0,L:L.map(o=>({k:genre(o),bat:o.type=='bat',x:o.x-x0,z:o.z-z0,w:o.w||1,h:o.h||1,d:o.d,L:o.vers?o.long+1:0,p:o.prend||null,g:o.reserve==null?null:o.reserve,pt:o.type=='bras'?codePortee(o):0,r:o.rec||null,j:o.saut?[...o.saut]:null,dm:o.dem?[...o.dem]:null,o}))};}
// n quarts de tour dans le sens des aiguilles d'une montre
function tourne(G,n){for(n=((n%4)+4)%4;n>0;n--)G={w:G.h,h:G.w,L:G.L.map(q=>({...q,x:G.h-q.z-q.h,z:q.x,w:q.h,h:q.w,d:q.k=='conduite'?0:(q.d+1)%4,j:q.j?[3,0,1,2].map(i=>q.j[i]):null}))};return G;}
function prixGroupe(L){const k={};for(const q of L)for(const m in COUTS[q.k])k[m]=(k[m]||0)+COUTS[q.k][m];for(const m in k)k[m]=Math.ceil(k[m]);return coutHtml(k,1);}
function courantTxt(G){let d=0,f=0;for(const q of G.L){d+=KW[q.k]||0;f+=SOURCE[q.k]||0;}return (d?`<div class="dl"><span>Courant demandé</span><b>${Math.round(d*10)/10} kW</b></div>`:'')+(f?`<div class="dl"><span>Courant fourni</span><b>${f} kW</b></div>`:'');}

// ---------------------------------------------------------------- commandes
function copieGroupe(){const L=GROUPE.length?GROUPE:SEL&&SEL!=HANGAR&&SEL!=SITE&&SEL.t!='port'?[SEL]:null;if(!L){message('Encadre d\'abord une zone : Maj + glisser');return;}PRESSE=releve(L);for(const q of PRESSE.L)delete q.o;colleOutil();}
function colleOutil(){if(!PRESSE){message('Rien à coller : encadre une zone avec Maj + glisser, puis Ctrl C');return;}dir=0;choisir('groupe');}
function deplaceGroupe(){const L=GROUPE.length?GROUPE:SEL&&SEL!=HANGAR&&SEL!=SITE&&SEL.t!='port'?[SEL]:null;if(!L){message('Encadre d\'abord une zone : Maj + glisser');return;}const G=releve(L);dir=0;choisir(null);DEPLACE=G;choisir('groupe');cadres(CADRES,rects(L));}
function demolitGroupe(){const L=GROUPE;selection(null);geste(()=>{for(const o of L)if(occupe.get(cle(o.x,o.z))==o)demolir(o);});majCouverture();message(unGroupe(L.length)+' démoli'+(L.length>1?'s':'')+', matériaux rendus');}
const groupeEnMain=()=>tourne(DEPLACE||PRESSE,dir);

// ---------------------------------------------------------------- aperçu et contrôle
const M_ROUGE=new THREE.MeshBasicMaterial({color:0xff4040,transparent:true,opacity:.65,depthWrite:false}),M_ORANGE=new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.65,depthWrite:false});
function fantomeGroupe(){const G=groupeEnMain(),o=new THREE.Group(),tp=[];o.userData.G=G;
  for(const q of G.L){if(q.k=='tapis'){tp.push(q);continue;}const a=[Math.PI,Math.PI/2,0,-Math.PI/2][q.d];let m;
    if(q.k=='bras'){const R=q.pt>11?[Math.floor(q.pt/10),q.pt%10]:[1,1];m=apercu('bras'+R,()=>modeleBras(R));m.rotation.y=a;}
    else if(q.k=='pont'){m=apercu('pont'+q.L,()=>{const g=new THREE.Group();g.add(modelePont(q.L));return g;});m.rotation.y=versD(q.d);}
    else if(NOEUDS.includes(q.k)){m=apercu(q.k,()=>{const g=new THREE.Group();g.add(modeleNoeud(q.k));return g;});m.rotation.y=a;}
    else m=apercu(q.k+q.d,()=>modeleBat(q.k,q.d));
    m.position.set(q.x+q.w/2,0,q.z+q.h/2);o.add(m);}
  if(tp.length){const c=new THREE.InstancedMesh(GT,MT[0],tp.length),f=new THREE.InstancedMesh(GF,MF,tp.length),M=new THREE.Matrix4();c.frustumCulled=f.frustumCulled=false;tp.forEach((q,i)=>{M.identity();M.setPosition(q.x+.5,.43,q.z+.5);c.setMatrixAt(i,M);M.makeRotationY([0,-Math.PI/2,Math.PI,Math.PI/2][q.d]);M.setPosition(q.x+.5,.48,q.z+.5);f.setMatrixAt(i,M);});o.add(c,f);}
  const n=G.L.reduce((s,q)=>s+q.w*q.h+(q.L?q.L:0),0);for(const [k,m] of [['rouge',M_ROUGE],['orange',M_ORANGE]]){const r=o.userData[k]=new THREE.InstancedMesh(GT,m,n);r.frustumCulled=false;r.renderOrder=4;r.count=0;o.add(r);}
  o.userData.fl=o.userData.zone=new THREE.Object3D();return o;}
const coinGroupe=(G,x,z)=>[x-Math.floor((G.w-1)/2),z-Math.floor((G.h-1)/2)];
// rouge : la place est prise ; orange : foreuse sans gisement, laissée de côté ; deja : la même pièce est déjà là
function controle(G,ox,oz){const libres=new Set(DEPLACE?DEPLACE.L.flatMap(q=>q.o.vers?[q.o,q.o.vers]:[q.o]):[]),R_={rouge:[],orange:[],deja:new Set(),saute:new Set()};
  const occ_=(x,z)=>{const o=occupe.get(cle(x,z));return o&&o.type!='arbre'&&!libres.has(o)?o:null;},sous=new Set();for(const b of tapis.values())if(b.noeud=='pont'&&!libres.has(b))for(let i=1;i<b.long;i++)sous.add(cle(b.x+DX[b.d]*i,b.z+DZ[b.d]*i));
  for(const q of G.L){const x=ox+q.x,z=oz+q.z,la=occ_(x,z);if(la&&genre(la)==q.k&&la.x==x&&la.z==z&&(la.d==q.d||PORTEUR[q.k])&&(!q.L||la.long+1==q.L)){R_.deja.add(q);continue;}
    if(q.L){for(let i=0;i<q.L;i++){const a=x+DX[q.d]*i,c=z+DZ[q.d]*i,o=occ_(a,c),bout=!i||i==q.L-1;if(bout?!terre(a,c)||o:o&&o.type!='tapis')R_.rouge.push([a,c]);}continue;}
    let mal=0;for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)if(!terre(x+i,z+j)||occ_(x+i,z+j)||(q.bat&&q.k!='conduite'||q.k=='bras')&&sous.has(cle(x+i,z+j))){mal=1;R_.rouge.push([x+i,z+j]);}
    if(!mal&&q.k=='pompe'&&!rive(x,z,q.d))R_.rouge.push([x+1,z+1]);
    if(!mal&&q.bat&&TYPES[q.k].foreuse&&surGisement(x,z,q.w,q.h)<q.w*q.h/2){R_.saute.add(q);for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)R_.orange.push([x+i,z+j]);}}
  return R_;}
function relieGroupe(G,ox,oz){if(!G.L.some(q=>KW[q.k])||G.L.some(q=>SOURCE[q.k]))return true;const V=bats.filter(b=>estPoteau(b)&&!(DEPLACE&&DEPLACE.L.some(q=>q.o==b)));return G.L.some(q=>PORTEUR[q.k]?V.some(b=>{const [x,z]=centreP(b),e=TYPES[q.k].w/2;return Math.hypot(x-ox-q.x-e,z-oz-q.z-e)<=Math.min(PORTEUR[q.k],PORTEUR[b.t]);}):KW[q.k]&&V.some(b=>ecart({x:ox+q.x,z:oz+q.z,w:q.w,h:q.h},...centreP(b))<=DESSERT));}
function survolGroupe(x,z){const G=fantome.userData.G,[ox,oz]=coinGroupe(G,x,z),C=controle(G,ox,oz),M=new THREE.Matrix4();fantome.position.set(ox,0,oz);
  for(const k of ['rouge','orange']){const m=fantome.userData[k];m.count=Math.min(C[k].length,m.instanceMatrix.count);for(let i=0;i<m.count;i++){M.makeTranslation(C[k][i][0]-ox+.5,.56,C[k][i][1]-oz+.5);m.setMatrixAt(i,M);}m.instanceMatrix.needsUpdate=true;}
  const reste=G.L.filter(q=>!C.deja.has(q)&&!C.saute.has(q)),al=t=>`<div style="color:#ffb59f">${t}</div>`;
  aCote(`<h4>${DEPLACE?'Déplacer':'Copie de'} ${unGroupe(G.L.length)}</h4>${C.rouge.length?al('La place est prise (en rouge)'):''}${C.saute.size?al(DEPLACE?'Une foreuse n\'aurait plus de gisement':'Sans gisement, laissé de côté : '+C.saute.size+' foreuse'+(C.saute.size>1?'s':'')):''}${relieGroupe(G,ox,oz)?'':al('Pas relié au courant')}${DEPLACE?'':`<div class="ligne">${prixGroupe(reste)}</div>`+courantTxt({L:reste})}<small>R : pivoter · clic : poser · Échap : ${DEPLACE?'annuler':'arrêter'}</small>`);}

// ---------------------------------------------------------------- poser
function reprend(o,de){for(const c of ['nb','sorte','ici','stock','sortie','feu'])if(de[c]!=null)o[c]=de[c];
  if(de.t=='tir'||de.t=='tour')for(const t in de.stock)if(de.t=='tir'||MAT.includes(t)){P.stock[t]=Math.max(0,(P.stock[t]||0)-de.stock[t]);if(de.t=='tour'&&HANGAR.ici)HANGAR.ici[t]=Math.max(0,(HANGAR.ici[t]||0)-de.stock[t]);}}
function colleGroupe(x,z){const G=groupeEnMain(),[ox,oz]=coinGroupe(G,x,z),dep=DEPLACE;
  if(dep&&dep.L.some(q=>occupe.get(cle(q.o.x,q.o.z))!=q.o)){message('Le groupe a changé entre-temps : encadre-le de nouveau');choisir(null);return;}
  const C=controle(G,ox,oz);if(C.rouge.length){message('La place est prise, en rouge');return;}if(dep&&C.saute.size){message('Une foreuse n\'aurait plus de gisement sous elle');return;}
  const L=G.L.filter(q=>!C.deja.has(q)&&!C.saute.has(q)).map(q=>({...q,x:ox+q.x,z:oz+q.z,fait:!!dep&&(q.bat?q.o.pret:!q.o.attend)}));if(!L.length){message('Ce groupe est déjà là');return;}
  if(dep)for(const q of L)demolir(q.o);
  let n=0;for(const q of L.sort((a,b)=>(b.k=='pont')-(a.k=='pont'))){const o=remet(q,q.fait&&paye(COUTS[q.k]));if(!o)continue;n++;
    if(dep&&q.bat)reprend(o,q.o);}   // un déplacement garde le contenu
  RSALE=TSALE=true;majCouverture();if(dep){choisir(null);message(unGroupe(n)+' déplacé'+(n>1?'s':''));}else{message(unGroupe(n)+' à construire'+(C.saute.size?', sans '+C.saute.size+' foreuse'+(C.saute.size>1?'s':''):''));survolGroupe(x,z);}}
