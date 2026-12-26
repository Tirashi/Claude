'use strict';
/* dessins11.js : moins d'appels de dessin. Cent bras identiques coûtaient neuf cents dessins par image ; juste avant chaque
   rendu, les pièces opaques qui partagent la même forme et la même matière sont dessinées ensemble (une instance par pièce).
   Les pièces d'origine restent dans la scène, animées comme avant : seul leur dessin passe par ici (calque 0 retiré).
   Restent dessinées une à une : les pièces transparentes, à ordre imposé, et les fils électriques. */
const DES={on:true,f:0,G:new Map(),formes:new Map(),de:new WeakMap(),num:new WeakMap(),nn:0,pieces:0,groupes:0};
const _dF=new THREE.Frustum(),_dM=new THREE.Matrix4(),_dS=new THREE.Sphere();
const numero=o=>{let n=DES.num.get(o);if(!n)DES.num.set(o,n=++DES.nn);return n;};
// deux machines du même type ont des formes égales (aux arrondis près) mais fabriquées à part : on garde la première
function listesForme(g){return Object.keys(g.attributes).sort().map(k=>[k,g.attributes[k]]).concat(g.index?[['index',g.index]]:[]);}
function memeForme(a,b){const A=listesForme(a),B=listesForme(b);return A.length==B.length&&A.every(([k,x],i)=>{const [l,y]=B[i];if(k!=l||x.itemSize!=y.itemSize||x.normalized!=y.normalized||x.array.length!=y.array.length)return false;for(let j=0;j<x.array.length;j++)if(Math.abs(x.array[j]-y.array[j])>2e-4)return false;return true;});}
function formeUnique(g){let c=DES.de.get(g);if(c)return c;
  if(Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute)||g.drawRange.count!=Infinity)c={g,vu:0};
  else{const h=listesForme(g).map(([k,a])=>k+a.array.length).join();
    const l=DES.formes.get(h)||[];DES.formes.set(h,l);c=l.find(e=>memeForme(e.g,g));if(!c)l.push(c={g,vu:0,h});}
  if(!c.g.boundingSphere)c.g.computeBoundingSphere();DES.de.set(g,c);return c;}
// une pièce peut-elle être groupée (0 non, 1 oui, 2 en miroir) ? Le miroir et la sorte ne changent jamais : retenus une fois.
function groupable(o){let k=o.userData.gr;if(k===undefined&&o.matrixWorld.determinant()==0)return false;   // en train d'apparaître : on ne sait pas encore
  if(k===undefined)k=o.userData.gr=(o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||o.morphTargetInfluences&&o.morphTargetInfluences.length?0:o.matrixWorld.determinant()<0?2:1);
  const m=o.material;return k&&!m.transparent&&m.visible!==false&&o.renderOrder==0;}
// une matière propre à une machine (lampe, métal qui chauffe) n'est à part que lorsqu'elle change ; au repos, elle rejoint
// celles qui ont le même aspect, sur une copie que personne ne modifie
const MAT_PAR=new Map(),MAT_ETAT=new WeakMap();
function aspect(m){const {uuid,name,userData,...r}=m.toJSON({textures:{},images:{}});return JSON.stringify(r)+'/'+m.toneMapped+m.fog+(m.map?m.map.uuid:'');}
function matiere(m){let e=MAT_ETAT.get(m);if(e&&e.f==DES.f)return e.q;const c=m.color,l=m.emissive;
  if(!c||!(m.isMeshStandardMaterial||m.isMeshBasicMaterial||m.isMeshLambertMaterial))return m;
  if(!e)MAT_ETAT.set(m,e={f:0,q:null,cal:0,r:-1});
  const same=e.r===c.r&&e.g===c.g&&e.b===c.b&&(!l||e.lr===l.r&&e.lg===l.g&&e.lb===l.b&&e.li===m.emissiveIntensity)&&e.map===m.map&&e.v===m.version;
  if(!same){const neuf=e.r==-1;e.r=c.r;e.g=c.g;e.b=c.b;if(l){e.lr=l.r;e.lg=l.g;e.lb=l.b;e.li=m.emissiveIntensity;}e.map=m.map;e.v=m.version;e.cal=neuf?0:40;e.q=neuf?null:m;}
  else if(e.cal>0&&!--e.cal)e.q=null;
  if(!e.q){const k=aspect(m);let p=MAT_PAR.get(k);if(!p)MAT_PAR.set(k,p={m:m.clone(),f:0});p.f=DES.f;e.q=p.m;}
  e.f=DES.f;return e.q;}
function ajoutePiece(o,ombres){const c=formeUnique(o.geometry);if(o.geometry!==c.g)o.geometry=c.g;
  const m=matiere(o.material),k=(numero(c)*65536+numero(m))*8+(o.userData.gr==2?4:0)+(o.castShadow?2:0)+(o.receiveShadow?1:0);let e=DES.G.get(k);
  if(!e)DES.G.set(k,e={c,m,cs:o.castShadow,rs:o.receiveShadow,mi:o.userData.gr==2,n:0,vu:0,im:null,place:0});
  c.vu=e.vu=DES.f;const M=o.matrixWorld;_dS.copy(c.g.boundingSphere).applyMatrix4(M);
  if(_dF.intersectsSphere(_dS)){ecrit(e,M);DES.pieces++;}else if(ombres&&o.castShadow&&ombres.intersectsSphere(_dS))DES.apres.push(e,M);}
// en miroir, la face visible d'un triangle s'inverse : le groupe entier est retourné, et chaque pièce une seconde fois
const _mi=new Float32Array(16),retourne11=s=>{for(let i=0;i<16;i++)_mi[i]=i%4?s[i]:-s[i];return _mi;};
DES.apres=[];   // hors de l'image mais dans la zone d'ombre : rangées après les autres, dessinées pour les ombres seulement
function ecrit(e,M){if(e.n>=e.place)agrandit(e);const t=e.im.instanceMatrix.array,s=e.mi?retourne11(M.elements):M.elements,d=e.n*16;for(let i=0;i<16;i++)if(t[d+i]!==Math.fround(s[i])){for(;i<16;i++)t[d+i]=s[i];e.sale=true;}
  e.n++;}
function agrandit(e){const n=Math.max(4,e.place*2),im=new THREE.InstancedMesh(e.c.g,e.m,n);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(e.im){im.instanceMatrix.array.set(e.im.instanceMatrix.array);retireGroupe(e);}
  im.castShadow=e.cs;im.receiveShadow=e.rs;im.frustumCulled=false;im.matrixAutoUpdate=false;im.userData.gr=0;if(e.mi){im.matrix.makeScale(-1,1,1);im.matrixWorldNeedsUpdate=true;}e.im=im;e.place=n;e.sale=true;DES.neufs.push(im);}
function retireGroupe(e){if(!e.im)return;S.remove(e.im);const i=DES.neufs.indexOf(e.im);if(i>=0)DES.neufs.splice(i,1);e.im.dispose();e.im=null;e.place=0;}
DES.neufs=[];
// la forêt (un bloc d'instances par modèle et par secteur) et les dalles de béton (un bloc par bâtiment) : les blocs visibles
// d'une même forme sont mis bout à bout. La copie n'est refaite que si la liste des blocs ou leur contenu change.
function ajouteBloc(o,ombres){const g=o.geometry,m=o.material;let b=o.userData.sph;if(!b){b=o.userData.sph=o.frustumCulled?g.boundingSphere:new THREE.Sphere();
    if(!o.frustumCulled){if(!g.boundingSphere)g.computeBoundingSphere();const B=new THREE.Box3();for(let i=0;i<o.count;i++){_dM2.fromArray(o.instanceMatrix.array,i*16);_dS.copy(g.boundingSphere).applyMatrix4(_dM2);B.expandByPoint(_v1.copy(_dS.center).addScalar(_dS.radius)).expandByPoint(_v1.copy(_dS.center).addScalar(-_dS.radius));}B.getBoundingSphere(b);}}
  const vu=_dF.intersectsSphere(b);if(!vu&&!(ombres&&o.castShadow&&ombres.intersectsSphere(b)))return;
  const k='b'+numero(g.attributes.position)+'/'+numero(m)+(o.castShadow?'o':'')+(o.receiveShadow?'r':'');let e=DES.G.get(k);if(!e)DES.G.set(k,e={c:{g:formeBloc(g),vu:0},m,cs:o.castShadow,rs:o.receiveShadow,n:0,nv:0,vu:0,im:null,place:0,bl:[],av:'',sign:''});
  e.vu=DES.f;(vu?e.bl:DES.blocsO).push(vu?o:[e,o]);}
DES.blocsO=[];const _dM2=new THREE.Matrix4(),_v1=new THREE.Vector3();
function formeBloc(g){const q=new THREE.BufferGeometry();q.index=g.index;q.attributes=g.attributes;q.groups=g.groups;return q;}
function rangeBlocs(){for(const e of DES.G.values())if(e.bl)e.nb=e.bl.length;for(const [e,o] of DES.blocsO)e.bl.push(o);DES.blocsO.length=0;
  for(const e of DES.G.values()){if(!e.bl)continue;let n=0,nv=0,s='';e.bl.forEach((o,i)=>{n+=o.count;if(i<e.nb)nv=n;s+=numero(o)+'.'+o.instanceMatrix.version+' ';});e.n=n;e.nv=nv;
    if(s!=e.sign&&n){e.sign=s;while(e.place<n)agrandit(e);let d=0;for(const o of e.bl){e.im.instanceMatrix.array.set(o.instanceMatrix.array.subarray(0,o.count*16),d);d+=o.count*16;}e.sale=true;}e.bl.length=0;}}
function visiteDessins(o,ombres){if(!o.visible||o===FILS_G)return;
  if(o.isInstancedMesh){if(o.userData.bloc&&!o.material.transparent){o.layers.mask=0;ajouteBloc(o,ombres);}return;}
  if(o.isMesh){if(groupable(o)){o.layers.mask=0;ajoutePiece(o,ombres);}else if(!o.layers.mask)o.layers.mask=1;}
  const l=o.children;for(let i=0;i<l.length;i++)visiteDessins(l[i],ombres);}
function prepareDessins(cam_){DES.f++;DES.pieces=DES.groupes=0;if(!cam_.parent)cam_.updateMatrixWorld();S.updateMatrixWorld();
  _dF.setFromProjectionMatrix(_dM.multiplyMatrices(cam_.projectionMatrix,cam_.matrixWorldInverse));
  let ombres=null;if(R.shadowMap.enabled&&(R.shadowMap.autoUpdate||R.shadowMap.needsUpdate)){sol.shadow.updateMatrices(sol);ombres=sol.shadow.getFrustum();}
  for(const e of DES.G.values()){e.n=0;e.sale=false;}
  visiteDessins(S,ombres);for(const e of DES.G.values())if(!e.bl)e.nv=e.n;rangeBlocs();const A=DES.apres;for(let i=0;i<A.length;i+=2)ecrit(A[i],A[i+1]);A.length=0;for(const im of DES.neufs)S.add(im);DES.neufs.length=0;
  for(const [k,e] of DES.G){if(e.im){e.im.visible=e.nv>0;e.im.count=e.nv;if(e.nv)DES.groupes++;if(e.sale){e.im.instanceMatrix.updateRange.count=e.n*16;e.im.instanceMatrix.needsUpdate=true;}}
    if(DES.f-e.vu>600){retireGroupe(e);DES.G.delete(k);}}
  // une forme qu'on ne voit plus depuis longtemps (bâtiment démoli) rend sa mémoire
  if(DES.f%600==0)for(const [h,l] of DES.formes){const r=l.filter(c=>DES.f-c.vu<1200||(c.g.dispose(),false));if(r.length)DES.formes.set(h,r);else DES.formes.delete(h);}}
{const r0=R.render;R.render=function(s,c){if(s!==S||!DES.on)return r0.call(R,s,c);prepareDessins(c);S.autoUpdate=false;for(const e of DES.G.values())if(e.im&&e.im.matrixWorldNeedsUpdate)e.im.updateMatrixWorld();
  try{r0.call(R,s,c);}finally{S.autoUpdate=true;}};}
// F9 compte aussi les dessins des ombres
{const r0=R.render;R.render=function(s,c){if(s!==S)return r0.call(R,s,c);R.info.autoReset=false;R.info.reset();try{r0.call(R,s,c);}finally{R.info.autoReset=true;}};}
// les ombres prennent toutes les pièces, l'image seulement celles qu'elle montre
{const r0=R.shadowMap.render;R.shadowMap.render=function(l,s,c){if(s!==S||!DES.on||!(R.shadowMap.enabled&&(R.shadowMap.autoUpdate||R.shadowMap.needsUpdate)))return r0.call(this,l,s,c);
  for(const e of DES.G.values())if(e.im){e.im.count=e.n;e.im.visible=e.n>0;}r0.call(this,l,s,c);for(const e of DES.G.values())if(e.im){e.im.count=e.nv;e.im.visible=e.nv>0;}};}
// pour comparer : reprendre l'ancien dessin, pièce par pièce
function groupeDessins(oui){DES.on=oui;if(!oui){S.traverse(o=>{if(o.isMesh&&!o.layers.mask)o.layers.mask=1;});for(const e of DES.G.values())retireGroupe(e);DES.G.clear();}}

