'use strict';
/* moteur11.js : le socle de la maquette 11 (rendu, île, tapis, bras, bâtiments, courant, chantiers, drones).
   Repris de la maquette 10. Les règles de la partie et les menus sont dans partie11.js. */
// ---------------------------------------------------------------- rendu
const W=340,H=220;
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);
R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.prepend(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color(0xa9c6dc);S.fog=new THREE.Fog(0xa9c6dc,110,260);
const hemi=new THREE.HemisphereLight(0xeef4ff,0x8a7458,.62);S.add(hemi);
const sol=new THREE.DirectionalLight(0xfff3e2,1.05);sol.castShadow=true;
sol.shadow.mapSize.set(4096,4096);const sc=sol.shadow.camera;sc.left=-55;sc.right=55;sc.top=45;sc.bottom=-45;sc.near=1;sc.far=160;sol.shadow.bias=-.0004;sol.shadow.normalBias=.03;
S.add(sol);S.add(sol.target);
const cam=new THREE.PerspectiveCamera(30,innerWidth/innerHeight,.5,900);
const vue={x:78,z:62,dist:70,yaw:.3,pitch:.95};const visite=null;
function placeCam(){vue.pitch=Math.max(.42,Math.min(1.38,vue.pitch));vue.dist=Math.max(visite?4:10,Math.min(260,vue.dist));
  const cx=vue.x,cz=vue.z,d=vue.dist;cam.position.set(cx+Math.sin(vue.yaw)*Math.cos(vue.pitch)*d,Math.sin(vue.pitch)*d,cz+Math.cos(vue.yaw)*Math.cos(vue.pitch)*d);if(vue.y)cam.position.y+=vue.y;cam.lookAt(cx,vue.y||0,cz);S.fog.near=Math.max(110,d*1.5);S.fog.far=S.fog.near+190;
  const e=Math.min(1.6,Math.max(.6,d/60));sc.left=-55*e;sc.right=55*e;sc.top=45*e;sc.bottom=-45*e;sc.far=160*e;sc.updateProjectionMatrix();
  sol.position.set(cx-30,55,cz+36);sol.target.position.set(cx,0,cz);}
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();});

// ---------------------------------------------------------------- outils
let graine=11;const rnd=()=>(graine=(graine*16807)%2147483647)/2147483647;
const DX=[0,1,0,-1],DZ=[-1,0,1,0];
const opp=d=>(d+2)%4, cle=(x,z)=>x+','+z;
const msgEl=document.getElementById('msg');let msgT=0;
function message(t){msgEl.textContent=t;msgEl.style.opacity=1;msgT=2.5;}
function bruit(x,z){const s=Math.sin(x*.21+z*.13)*.5+Math.sin(x*.07-z*.19)*.8+Math.sin(x*.37+z*.41)*.25;return s/1.55;}

// ---------------------------------------------------------------- modèles
const PACKS={fk:'factory-kit',ci:'city-kit-industrial',ck:'car-kit',sk:'space-kit',nk:'nature-kit',rd:'city-kit-roads',wc:'watercraft-kit',sv:'survival-kit',ss:'space-station-kit'};
const NOMS_PACKS={fk:'Factory Kit',ci:'City Kit Industrial',ck:'Car Kit',sk:'Space Kit',nk:'Nature Kit',rd:'City Kit Roads',wc:'Watercraft Kit',sv:'Survival Kit',ss:'Space Station Kit'};
const LISTE={
 fk:['conveyor-long-stripe-sides-part-middle','conveyor-long-stripe-sides-part-end','arrow','arrow-rounded','cog-c','warning-traffic','machine-window','conveyor-stripe-sides','conveyor-stripe-cross','robot-arm-a','piston-round','piston-thin-round','cog-a','crane','box-large','door-wide-closed'],
 ci:['building-c','building-k','chimney-large','chimney-medium','windmill','solar-panel-landscape-group'],
 ck:[],
 sk:['hangar_roundA','hangar_smallA','machine_generatorLarge','machine_barrelLarge','satelliteDish_large','satelliteDish_detailed','structure_detailed','platform_large','platform_small','monorail_trainBox','barrels','structure_diagonal','structure_closed','satelliteDish','platform_high','rocket_baseA','rocket_sidesB','rocket_fuelA','rocket_topB','rocket_baseB','rocket_sidesA','rocket_fuelB','rocket_topA'],
 nk:['tree_default','tree_oak','tree_pineDefaultA','tree_pineRoundC','tree_tall','tree_detailed','tree_fat','tree_cone','rock_largeA','rock_largeC','rock_tallC','stone_largeB','stone_tallC','plant_bushLarge','plant_bush','log_stackLarge','flower_yellowA','flower_redA','grass_large'],
 rd:['tile-low','construction-cone'],
 wc:['ship-cargo-a','cargo-container-a','cargo-container-b','cargo-container-c','buoy'],

 sv:[],
 ss:['computer-system','container-flat','skip-rocks']};
const MOD={},PACK_DE={};
function charge(){const lo=new THREE.GLTFLoader();const B=window.U10_B64||{};const dec=t=>{const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;};
  const tout=[];for(const p in LISTE)for(const n of LISTE[p])tout.push([p,n]);let n=0;
  return new Promise(ok=>tout.forEach(([p,nom])=>{const f=PACKS[p]+'/'+nom,k=p+':'+nom;PACK_DE[k]=p;
    const fin=g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const m=o.material;m.metalness=0;m.roughness=.85;if(m.map)m.map.anisotropy=4;}});
      if(p=='nk')g.scene.traverse(o=>{if(o.isMesh){const h={};o.material.color.getHSL(h);if(h.h>.38&&h.h<.56&&h.s>.3)o.material.color.setHSL(.27+(h.h-.47)*.5,h.s*.75,h.l*.9);}});
      if(k=='rd:tile-low')g.scene.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.map=null;o.material.color.set(0xb4b0a8).convertSRGBToLinear();o.castShadow=false;}});
      MOD[k]=g.scene;if(++n==tout.length)ok();},err=e=>{console.error(k,e);if(++n==tout.length)ok();};
    if(B[f])lo.parse(dec(B[f]),'usine-3d/'+PACKS[p]+'/',fin,err);else lo.load('usine-3d/'+f+'.glb',fin,undefined,err);}));}
function clone(k){if(!MOD[k]){console.warn('modèle absent',k);return new THREE.Group();}return MOD[k].clone(true);}
function boite(o){o.updateMatrixWorld(true);return new THREE.Box3().setFromObject(o);}
function ajuste(o,w,h,marge){const b=boite(o),sx=b.max.x-b.min.x,sz=b.max.z-b.min.z;const s=Math.min(w/sx,h/sz)*(marge||.94);
  o.scale.multiplyScalar(s);const g=new THREE.Group();o.position.set(-(b.min.x+b.max.x)/2*s,-b.min.y*s,-(b.min.z+b.max.z)/2*s);g.add(o);return g;}
function sommet(o,zone){o.updateMatrixWorld(true);let best=null;const v=new THREE.Vector3();
  o.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
    if(zone&&!zone(v))continue;if(!best||v.y>best.y)best=v.clone();}});return best;}
// instances : un InstancedMesh par maillage du modèle
function instancier(k,mats){const m=MOD[k],R_=[];if(!m||!mats.length)return R_;m.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(m.matrixWorld).invert();
  m.traverse(o=>{if(!o.isMesh)return;const loc=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);const im=new THREE.InstancedMesh(o.geometry,o.material,mats.length);
    const t=new THREE.Matrix4();mats.forEach((M,i)=>{t.multiplyMatrices(M,loc);im.setMatrixAt(i,t);});im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.userData.bloc=true;S.add(im);R_.push(im);});return R_;}
function matrice(x,y,z,ry,s,sy){const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry||0);return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(s,sy||s,s));}

// ---------------------------------------------------------------- l'île : terre, mer, gisements
const occupe=new Map(),gis=new Map();
const terreG=new Uint8Array(W*H),QUAI={x0:84,x1:110,z:115};
function estTerre(x,z){
  const n=bruit(x,z)*.12;
  const a=((x-92)/84)**2+((z-64)/54)**2+n<1;
  const cap=((x-172)/32)**2+((z-58)/24)**2+n<1;
  const ile=((x-308)/12)**2+((z-186)/9)**2+n*.6<1;
  // l'île a grandi (22/12) sans rien déplacer : terres de l'est, du sud-est et du sud-ouest, et une baie abritée devant le port
  const est=((x-240)/86)**2+((z-84)/62)**2+n<1,sudEst=((x-212)/62)**2+((z-160)/46)**2+n<1,sudOuest=((x-44)/36)**2+((z-132)/62)**2+n<1;
  if(x>=QUAI.x0&&x<QUAI.x1&&z>QUAI.z-9)return z<QUAI.z;   // le quai : une côte droite, l'eau au ras du béton
  return a||cap||ile||est||sudEst||sudOuest;}
for(let z=0;z<H;z++)for(let x=0;x<W;x++)terreG[z*W+x]=estTerre(x+.5,z+.5)?1:0;
const terre=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&terreG[z*W+x]==1;
// distance à la mer (pour la plage)
const plage=new Uint8Array(W*H);
for(let z=0;z<H;z++)for(let x=0;x<W;x++){if(!terre(x,z))continue;let d=9;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){if(!terre(x+i,z+j))d=Math.min(d,Math.hypot(i,j));}plage[z*W+x]=d<9?Math.ceil(d):9;}
// c : fond, éclats foncés, éclats, éclats clairs, reflet (peints dans le sol, comme dans Orbital Corp)
const GIS={fer:{nom:'fer',caillou:0x8c5a48,c:['#7d5a48','#5e3f34','#935c46','#b5795c','#e0b09a']},charbon:{nom:'charbon',caillou:0x26262b,c:['#4a4746','#1c1c20','#2b2b31','#41424a','#8b93a3']},
  calcaire:{nom:'calcaire',caillou:0xe6e0cf,c:['#c2b999','#a59c82','#d6cdb3','#ebe4cf','#fffaea']},cuivre:{nom:'cuivre',caillou:0xc0703a,c:['#9a7a52','#7c4b2a','#c0703a','#3fa287','#9fe0cc']},
  sable:{nom:'sable siliceux',caillou:0xf0e2a8,c:['#dcc88e','#c4ae74','#ecdca4','#f7efc9','#ffffff']},uranium:{nom:'uranium',caillou:0x7ab83c,c:['#6c7350','#3f4a34','#5c7a38','#86c640','#d8ff9a']},
  terres:{nom:'terres rares',caillou:0x9a64c8,c:['#84748e','#503e62','#7a4fa0','#a674d6','#e6ccff']},petrole:{nom:'nappe de pétrole',caillou:0x18181c,c:['#6b5a40','#453827','#54452f','#3a2f22','#7d6b4e']},source:{nom:'source chaude',caillou:0x9ad6dc,c:['#c9c4a4','#b3a886','#dcd8c0','#eef0e2','#ffffff']}};
function gisement(cx,cz,r,type){const Rr=Math.ceil(r);for(let z=cz-Rr;z<=cz+Rr;z++)for(let x=cx-Rr;x<=cx+Rr;x++){const d=Math.hypot(x-cx,z-cz)+rnd()*1.2;if(d<r&&terre(x,z))gis.set(cle(x,z),type);}}
const LIEUX={fer:[58,50],fer2:[66,31],calcaire:[60,72],charbon:[44,61],cuivre:[38,42],sable:[32,80],uranium:[122,22],terres:[308,186],petrole:[140,94],source:[154,28]};
gisement(58,50,5.2,'fer');gisement(66,31,4.6,'fer');gisement(60,72,4.8,'calcaire');gisement(44,61,4.8,'charbon');gisement(38,42,4.4,'cuivre');gisement(32,80,4.4,'sable');
gisement(122,22,3.6,'uranium');gisement(308,186,4,'terres');gisement(140,94,5.2,'petrole');gisement(151,30,2.6,'source');gisement(158,27,2,'source');
// nouveaux gisements des terres agrandies, plus gros que ceux du départ
for(const [x,z,q,t] of [[112,92,4.8,'fer'],[226,60,6.5,'fer'],[196,152,6,'fer'],[40,112,5.5,'fer'],[112,30,4.6,'calcaire'],[244,98,6,'calcaire'],[30,150,5.5,'calcaire'],[262,76,6,'charbon'],[208,180,5,'charbon'],[214,112,6,'cuivre'],[56,162,5.5,'cuivre'],[282,104,6,'sable'],[180,176,5,'sable'],[290,62,4.5,'uranium'],[250,140,6,'petrole']])gisement(x,z,q,t);

function peintSol(){
  const k=12,c=document.createElement('canvas');c.width=W*k;c.height=H*k;const g=c.getContext('2d');
  g.fillStyle='#c9b78a';g.fillRect(0,0,c.width,c.height);
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){if(!terre(x,z)){g.fillStyle='#c6b27e';g.fillRect(x*k,z*k,k,k);continue;}
    const p=plage[z*W+x];const n=bruit(x*1.7,z*1.7);
    g.fillStyle=p<=1?'#e4d49c':p<=2?'#d6c690':n>.35?'#9aa86a':n>-.1?'#b4ad78':'#bba67a';g.fillRect(x*k,z*k,k,k);}
  for(let i=0;i<9000;i++){const x=rnd()*c.width,y=rnd()*c.height,r=6+rnd()*26;const t=rnd();
    g.fillStyle=t<.45?'rgba(120,140,80,.13)':t<.75?'rgba(170,140,98,.12)':'rgba(220,206,160,.12)';g.beginPath();g.arc(x,y,r,0,7);g.fill();}
  for(let i=0;i<32000;i++){g.fillStyle=rnd()<.5?'rgba(80,70,40,.10)':'rgba(240,230,200,.10)';g.fillRect(rnd()*c.width,rnd()*c.height,2,2);}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t;}
let grille;
function construitSol(){
  const s=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshLambertMaterial({map:peintSol()}));s.rotation.x=-Math.PI/2;s.position.set(W/2,0,H/2);s.receiveShadow=true;S.add(s);
  // la grande mer hors carte, sous le sol peint
  const large=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500),new THREE.MeshBasicMaterial({color:new THREE.Color(0x5ba5d3).convertSRGBToLinear(),toneMapped:false}));large.rotation.x=-Math.PI/2;large.position.set(W/2,-.05,H/2);S.add(large);
  const c=document.createElement('canvas');c.width=W*4;c.height=H*4;const g=c.getContext('2d');
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){if(terre(x,z))continue;let pres=9;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(terre(x+i,z+j))pres=Math.min(pres,Math.hypot(i,j));
    g.fillStyle=pres<=1.5?'#78c3d4':pres<=3?'#5eaccd':'#4a92c2';g.fillRect(x*4,z*4,4,4);}
  const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;
  const al=document.createElement('canvas');al.width=W;al.height=H;const ga=al.getContext('2d');ga.fillStyle='#000';ga.fillRect(0,0,W,H);ga.fillStyle='#fff';for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(!terre(x,z))ga.fillRect(x,z,1,1);
  const at=new THREE.CanvasTexture(al);at.magFilter=THREE.LinearFilter;
  const eau=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshStandardMaterial({map:tx,alphaMap:at,transparent:true,depthWrite:false,roughness:.25,metalness:.05,opacity:.95}));eau.rotation.x=-Math.PI/2;eau.position.set(W/2,.05,H/2);S.add(eau);
  // gisements : une plaque de sol minéralisé par case, qui se fond dans ses voisines, et de petits cailloux plats
  const plq=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),peb=new THREE.IcosahedronGeometry(.1,0);peb.scale(1,.42,1);const oo=new THREE.Object3D(),col=new THREE.Color();
  for(const t in GIS){const cases=[...gis].filter(e=>e[1]==t).map(e=>e[0].split(',').map(Number));if(!cases.length)continue;const eau=t=='source'||t=='petrole';
    const pl=new THREE.InstancedMesh(plq,new THREE.MeshLambertMaterial({map:texGisement(t),transparent:true,depthWrite:false}),cases.length);pl.receiveShadow=true;pl.renderOrder=1;
    const pc=new THREE.InstancedMesh(peb,new THREE.MeshStandardMaterial({roughness:t=='charbon'?.4:.85,flatShading:true,emissive:t=='uranium'?0x2c5a08:t=='terres'?0x2a1040:0}),cases.length*4);let n=0;
    cases.forEach(([x,z],i)=>{let v=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(gis.get(cle(x+a,z+b))==t)v++;const q=1.2+v/9*1.3+rnd()*.35;oo.position.set(x+.5+(rnd()-.5)*.6,.010+rnd()*.004,z+.5+(rnd()-.5)*.6);oo.rotation.set(0,rnd()*6.28,0);oo.scale.set(q,1,q);oo.updateMatrix();pl.setMatrixAt(i,oo.matrix);
      if(!eau)for(let j=0;j<4;j++){if(rnd()>.35+v*.05)continue;const e=.7+rnd()*1.3;oo.position.set(x+rnd(),.012,z+rnd());oo.scale.set(e,e,e);oo.updateMatrix();CAILLOUX.push([pc,n,oo.position.x,oo.position.z]);pc.setMatrixAt(n,oo.matrix);pc.setColorAt(n++,col.set(GIS[t].c[1+Math.floor(rnd()*3)]).convertSRGBToLinear());}});
    pc.count=n;pc.receiveShadow=pc.castShadow=true;pl.frustumCulled=pc.frustumCulled=false;S.add(pl);if(n)S.add(pc);}
  // pétrole et eau chaude : une vraie mare d'un seul tenant, avec son bord et ses bulles
  for(const [x,z,q,t] of MARES)mare(x,z,q,t);
  // quadrillage : un sol de tuiles peintes d'un trait au bord, exactement sur les cases (les lignes d'un pixel ne se voyaient pas partout)
  const cg=document.createElement('canvas');cg.width=cg.height=128;const gq=cg.getContext('2d');gq.strokeStyle='#1a1408';gq.lineWidth=5;gq.strokeRect(0,0,128,128);const tq=new THREE.CanvasTexture(cg);tq.wrapS=tq.wrapT=THREE.RepeatWrapping;tq.repeat.set(W,H);tq.anisotropy=16;
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(W,H).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:tq,transparent:true,depthWrite:false,opacity:0}));gr.position.set(W/2,.02,H/2);gr.renderOrder=2;S.add(gr);grille=gr;}
const sources=[],bulles=[],CAILLOUX=[];
function texGisement(t){const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),P=GIS[t].c,gros=t=='calcaire'?1.6:t=='sable'?.55:1;g.fillStyle=P[0];g.fillRect(0,0,N,N);
  for(let i=0;i<220;i++){g.globalAlpha=.25+rnd()*.3;g.fillStyle=P[1+Math.floor(rnd()*3)];g.beginPath();g.arc(rnd()*N,rnd()*N,3+rnd()*8,0,7);g.fill();}g.globalAlpha=1;
  if(t!='petrole'&&t!='source')for(let i=0;i<(gros>1?30:gros<1?90:52);i++){const x=rnd()*N,y=rnd()*N,q=(7+rnd()*12)*gros,n=5+Math.floor(rnd()*3),a0=rnd()*7,p=[];for(let j=0;j<n;j++){const a=a0+j/n*6.283,k=q*(.65+rnd()*.45);p.push([x+Math.cos(a)*k,y+Math.sin(a)*k]);}
    const poly=(dx,dy,l)=>{g.beginPath();l.forEach(([u,v],j)=>j?g.lineTo(u+dx,v+dy):g.moveTo(u+dx,v+dy));g.closePath();g.fill();};g.fillStyle='rgba(0,0,0,.3)';poly(3,4,p);g.fillStyle=P[1+Math.floor(rnd()*3)];poly(0,0,p);g.globalAlpha=.4;g.fillStyle=P[4];poly(0,0,[p[0],p[1],[x,y]]);g.globalAlpha=1;}
  // bord fondu et irrégulier
  const m=document.createElement('canvas');m.width=m.height=N;const h=m.getContext('2d'),q=h.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);q.addColorStop(0,'rgba(0,0,0,.95)');q.addColorStop(.5,'rgba(0,0,0,.8)');q.addColorStop(1,'rgba(0,0,0,0)');h.fillStyle=q;h.fillRect(0,0,N,N);h.globalCompositeOperation='destination-out';
  for(let i=0;i<12;i++){const a=rnd()*6.283,d=N*(.3+rnd()*.18),x=N/2+Math.cos(a)*d,y=N/2+Math.sin(a)*d,k=N*(.06+rnd()*.08),e=h.createRadialGradient(x,y,0,x,y,k);e.addColorStop(0,'rgba(0,0,0,.85)');e.addColorStop(1,'rgba(0,0,0,0)');h.fillStyle=e;h.fillRect(0,0,N,N);}
  g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);const x=new THREE.CanvasTexture(c);x.encoding=THREE.sRGBEncoding;x.anisotropy=8;return x;}
const MARES=[[136.6,98.4,1.5,'petrole'],[141.6,98.6,2.0,'petrole'],[144.2,94.6,1.5,'petrole'],[139.4,90.6,1.1,'petrole'],[247.4,138.4,1.9,'petrole'],[252.6,142,1.6,'petrole'],[249.4,144.2,1.2,'petrole'],[151.6,31.4,1.4,'source'],[158.6,28,1.7,'source']];
function mare(x,z,q,t){const pet=t=='petrole',n=22,f=[...Array(n)].map((_,i)=>1+.16*Math.sin(i/n*6.283*2+x)+.12*Math.sin(i/n*6.283*3+z)+(rnd()-.5)*.08);const forme=k=>{const s=new THREE.Shape();for(let i=0;i<=n;i++){const a=i/n*6.283,d=q*k*f[i%n];i?s.lineTo(Math.cos(a)*d,Math.sin(a)*d):s.moveTo(Math.cos(a)*d,Math.sin(a)*d);}return new THREE.ShapeGeometry(s).rotateX(-Math.PI/2);};
  const add=(k,y,m)=>{const o=new THREE.Mesh(forme(k),m);o.position.set(x,y,z);o.receiveShadow=true;S.add(o);return o;};add(1.22,.046,mat3(pet?0x3f3325:0xe8ead8));add(1.08,.054,mat3(pet?0x2a2119:0xf4f6ea));if(!pet)add(1,.06,mat3(0x9fe6e4,{roughness:.2}));add(pet?1:.72,.068,mat3(pet?0x0d0c12:0x36b9c9,{roughness:pet?.12:.15,metalness:pet?.35:0}));if(pet)add(.5,.076,new THREE.MeshBasicMaterial({color:0x5a4a86,transparent:true,opacity:.16}));
  for(let i=0;i<4;i++){const a=i*1.9+x,d=q*(.2+.13*i);const b=new THREE.Mesh(new THREE.SphereGeometry(.17,9,5,0,6.3,0,1.57),mat3(pet?0x1c1a24:0xd9fbff,{roughness:.1,metalness:pet?.3:0}));b.position.set(x+Math.cos(a)*d,.07,z+Math.sin(a)*d);S.add(b);bulles.push({b,t:rnd()*3,v:.35+rnd()*.3});}
  if(!pet)sources.push(new THREE.Vector3(x,.1,z));}
function majBulles(dt){for(const q of bulles){q.t+=dt*q.v;const k=q.t%1.6;q.b.visible=k<1;q.b.scale.setScalar(Math.max(.01,k*k*(1.1-.1*k)));}}

// ---------------------------------------------------------------- nature (Nature Kit), voie ferrée, route, bateaux
const ARBRES=['nk:tree_default','nk:tree_oak','nk:tree_pineDefaultA','nk:tree_pineRoundC','nk:tree_tall','nk:tree_detailed','nk:tree_fat','nk:tree_cone'];
function hauteurDe(k){const b=boite(MOD[k]);return b.max.y-b.min.y;}
// massif rocheux : un relief à facettes dont les bords tombent à pic ; l'herbe ne pousse que sur les replats
function massif(set){const h=(i,j)=>Math.abs(Math.sin(i*127.1+j*311.7)*43758.5453)%1,P=new Map();const pt=(i,j)=>{const k=i+','+j;if(P.has(k))return P.get(k);let d=9;for(let b=-4;b<4;b++)for(let a=-4;a<4;a++)if(!set.has(cle(i+a,j+b)))d=Math.min(d,Math.max(a<0?-a-1:a,b<0?-b-1:b));
    const bord=d<=0,y=bord?-.12:Math.round((1.5+(d-1)*.95+bruit(i*1.3,j*1.7)*.9+h(i,j)*.35)/.55)*.55+h(j,i)*.12;const v=[i+(h(i,j)-.5)*(bord?.25:.5),Math.max(bord?-.12:.9,y),j+(h(j+9,i)-.5)*(bord?.25:.5)];P.set(k,v);return v;};
  const pos=[],coul=[],ro=[0x9b8d7c,0x8a7d6e,0xa89a87].map(c=>new THREE.Color(c).convertSRGBToLinear()),he=[0x93b05c,0xa3bd68].map(c=>new THREE.Color(c).convertSRGBToLinear()),A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();
  const tri=(a,b,c)=>{A.set(...a);B.set(...b);C.set(...c);const n=B.clone().sub(A).cross(C.clone().sub(A)).normalize();const plat=n.y>.8&&Math.min(a[1],b[1],c[1])>.5,q=(plat?he:ro)[Math.floor(h(a[0],c[2])*(plat?2:3))];for(const v of [a,b,c]){pos.push(...v);coul.push(q.r,q.g,q.b);}};
  for(const c of set){const [x,z]=c.split(',').map(Number),a=pt(x,z),b=pt(x+1,z),d=pt(x,z+1),e=pt(x+1,z+1);if(h(x,z)<.5){tri(a,d,b);tri(b,d,e);}else{tri(a,d,e);tri(a,e,b);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(coul,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95}));m.castShadow=m.receiveShadow=true;S.add(m);}
function nature(){
  const pos={};const add=(k,M)=>{(pos[k]=pos[k]||[]).push(M);const e=M.elements;M.c=cle(Math.floor(e[12]),Math.floor(e[14]));};
  const libre=(x,z)=>terre(x,z)&&!occupe.has(cle(x,z))&&!gis.has(cle(x,z))&&plage[z*W+x]>2;
  const H0={};for(const k of ARBRES)H0[k]=hauteurDe(k);
  // les cols du nord : falaises le long de la côte, posées sur une grille de 2 cases
  {const dedans=new Set();for(let x=46;x<306;x+=2){if(x>=152&&x<212)continue;let z0=0;while(z0<H&&!terre(x,z0)&&!terre(x+1,z0))z0++;z0-=z0%2;for(let q=0;q<3;q++){const z=z0+q*2;if(q==2&&bruit(x*.6,z)<.05)continue;let ok=true;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const c=cle(x+i,z+j);if(occupe.has(c)||gis.has(c))ok=false;}if(ok)for(let j=0;j<2;j++)for(let i=0;i<2;i++)dedans.add(cle(x+i,z+j));}}
    // pas de rocher isolé : on ne garde que les massifs d'au moins seize cases
    const vus=new Set();for(const c0 of [...dedans]){if(vus.has(c0))continue;const g=[c0];vus.add(c0);for(let i=0;i<g.length;i++){const [x,z]=g[i].split(',').map(Number);for(let d=0;d<4;d++){const n=cle(x+DX[d],z+DZ[d]);if(dedans.has(n)&&!vus.has(n)){vus.add(n);g.push(n);}}}if(g.length<16)for(const c of g)dedans.delete(c);}
    for(const c of dedans)occupe.set(c,{type:'roche'});massif(dedans);}
  const forets=[[14,50,8],[20,86,9],[42,104,8],[58,18,7],[90,20,7],[122,104,8],[156,104,6],[178,42,6],[26,28,7],[134,36,7],[74,94,7],[10,68,6],[194,62,5],[106,38,5],[86,40,4],[218,34,9],[252,44,9],[286,84,8],[262,112,9],[230,84,6],[206,92,7],[180,128,8],[222,140,8],[240,168,9],[196,196,7],[164,160,7],[310,72,6],[36,132,8],[62,140,7],[24,170,7],[50,184,7],[70,120,5],[308,190,3]];
  for(const [fx,fz,r] of forets){const n=Math.floor(r*r*2.6);for(let i=0;i<n;i++){const a=rnd()*6.3,d=Math.sqrt(rnd())*r;const x=Math.floor(fx+Math.cos(a)*d),z=Math.floor(fz+Math.sin(a)*d);if(!libre(x,z))continue;
    const k=fz<30||fx>150?ARBRES[2+Math.floor(rnd()*2)]:ARBRES[Math.floor(rnd()*ARBRES.length)];const s=(2+rnd()*1.4)/H0[k];
    add(k,matrice(x+.2+rnd()*.6,0,z+.2+rnd()*.6,rnd()*6.3,s));occupe.set(cle(x,z),{type:'arbre'});}}
  // arbres isolés, buissons, fleurs, herbes, rochers
  for(let i=0;i<4800;i++){const x=Math.floor(rnd()*W),z=Math.floor(rnd()*H);if(!libre(x,z))continue;const t=rnd();let k,hs;
    if(t<.12){k=ARBRES[Math.floor(rnd()*ARBRES.length)];hs=(1.5+rnd())/H0[k];occupe.set(cle(x,z),{type:'arbre'});}
    else if(t<.3){k=rnd()<.5?'nk:plant_bushLarge':'nk:plant_bush';hs=.9+rnd()*.4;}
    else if(t<.5){k=rnd()<.5?'nk:flower_yellowA':'nk:flower_redA';hs=.9;}
    else if(t<.78){k='nk:grass_large';hs=1;}
    else{k=['nk:rock_largeA','nk:rock_largeC','nk:stone_largeB'][Math.floor(rnd()*3)];hs=.6+rnd()*.5;occupe.set(cle(x,z),{type:'arbre'});}
    add(k,matrice(x+.5,0,z+.5,rnd()*6.3,hs));}
  // les cols du nord : pitons
  for(let i=0;i<60;i++){const x=Math.floor(rnd()*W),z=13+Math.floor(rnd()*14);if(!libre(x,z))continue;add(rnd()<.5?'nk:rock_tallC':'nk:stone_tallC',matrice(x+.5,0,z+.5,rnd()*6,1.5+rnd()));occupe.set(cle(x,z),{type:'arbre'});}
  const SEC=68;for(const k in pos){const par=new Map();for(const M of pos[k]){const q=Math.floor(M.elements[12]/SEC)+','+Math.floor(M.elements[14]/SEC);if(!par.has(q))par.set(q,[]);par.get(q).push(M);}
    for(const [q,l_] of par){const ims=instancier(k,l_),[a,b]=q.split(',').map(Number);for(const im of ims){const g=new THREE.BufferGeometry();g.index=im.geometry.index;g.attributes=im.geometry.attributes;g.groups=im.geometry.groups;g.boundingSphere=new THREE.Sphere(new THREE.Vector3((a+.5)*SEC,2,(b+.5)*SEC),SEC*.72+4);im.geometry=g;im.frustumCulled=true;}
      l_.forEach((M,i)=>{for(const im of ims){const l=DECOR.get(M.c)||[];l.push([im,i]);DECOR.set(M.c,l);}});}}}
// plantes et petits rochers : ils disparaissent sous ce qu'on bâtit
const DECOR=new Map(),NUL=new THREE.Matrix4().makeScale(0,0,0);
function effaceDecor(x,z){const k=cle(x,z),l=DECOR.get(k);if(l){for(const [im,i] of l){im.setMatrixAt(i,NUL);im.instanceMatrix.needsUpdate=true;}DECOR.delete(k);}const o=occupe.get(k);if(o&&o.type=='arbre')occupe.delete(k);}
// voie ferrée et train (Train Kit), route (City Kit Roads)
const bateaux=[],DUREE_VOYAGE=44,QB=[QUAI.x0+13,QUAI.z+2.2];
const ROUTES_MER=[[QB,[QB[0]+7,QB[1]+.6],[QB[0]+14,QB[1]+7],[QB[0]+17,QB[1]+20],[QB[0]+18,190],[QB[0]+18,300]],[[QB[0]-6,300],[QB[0]-6,190],[QB[0]-8,QB[1]+26],[QB[0]-10,QB[1]+10],[QB[0]-5,QB[1]+1.4],QB]].map(l=>new THREE.CatmullRomCurve3(l.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'));
function majBateaux(dt){  for(const b of bateaux){b.t+=dt;if(b.boucle){const a=b.t*b.v;b.g.position.set(b.cx+Math.cos(a)*b.rx,.05,b.cz+Math.sin(a)*b.rz);b.g.rotation.y=-a+(b.v>0?0:Math.PI);}
    else{const a=b.quai?.3:1;if(b.voyage>0){b.voyage=Math.max(0,b.voyage-dt);const q=1-b.voyage/DUREE_VOYAGE,l=q<.47,k=l?Math.pow(q/.47,1.7):q<.53?0:1-Math.pow((1-q)/.47,1.7),C=ROUTES_MER[l||q<.5?0:1],p=C.getPointAt(Math.min(1,k)),t=C.getTangentAt(Math.min(1,k));b.g.visible=l||q>=.53;b.g.position.x=p.x;b.g.position.z=p.z;b.g.rotation.y=Math.atan2(t.x,t.z);}
      b.g.position.y=.05+Math.sin(b.t*1.3+b.ph)*.05*a;b.g.rotation.z=b.quai?0:Math.sin(b.t*.9+b.ph)*.03;}}}
function poseBateau(k,x,z,long,ang,boucle){const o=clone(k);const b=boite(o);const s=long/Math.max(b.max.z-b.min.z,b.max.x-b.min.x);o.scale.setScalar(s);
  const bb=boite(o);o.position.y=-bb.min.y*.55;const g=new THREE.Group();g.add(o);g.position.set(x,.05,z);g.rotation.y=ang||0;S.add(g);
  const r={g,k,t:rnd()*9,ph:rnd()*6};if(boucle)Object.assign(r,boucle,{boucle:true});bateaux.push(r);return r;}

// ---------------------------------------------------------------- marchandises
const ITEMS={fer:{nom:'Minerai de fer',col:'#83432a'},charbon:{nom:'Charbon',col:'#2d2d33'},calcaire:{nom:'Calcaire',col:'#e6e0cf'},lingot:{nom:'Lingots de fer',col:'#ada397'},
  beton:{nom:'Béton',col:'#9a9a96'},engrenage:{nom:'Engrenages',col:'#e0a13a'},plaque:{nom:'Plaques de fer',col:'#8fc0ea'},paquet1:{nom:'Fioles de données I',col:'#d8463a'}};
let GEO={};
// chaque marchandise n'est qu'une position ; tout est dessiné d'un coup, une instance par objet
const VUS=new Set(),POOL={},NPOOL=5200;
function meshItem(t){const m=new THREE.Object3D();m.t=t;VUS.add(m);return m;}
function oteItem(m){VUS.delete(m);}
function modeleItem(t){if(GEO.II[t])return GEO.II[t];if(t=='fer'||t=='charbon'||t=='calcaire')return [GEO.pepite,GEO[t]];if(t=='lingot')return [GEO.lingot,GEO.lingotM];if(t=='beton')return [GEO.cube,GEO.betonM];if(t=='engrenage')return [GEO.eng,GEO.engM];if(t=='plaque')return [GEO.plaque,GEO.plaqueM];return [GEO.fiole,GEO.paqM];}
let HALOS;const _mh=new THREE.Matrix4();
function dessineItems(){const n={};let nh=0;if(!HALOS){HALOS=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.15,1.15).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:TEX_HALO,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),600);for(const t in PAQUETS)PAQUETS[t]=new THREE.Color(PAQUETS[t]);HALOS.frustumCulled=false;HALOS.renderOrder=3;S.add(HALOS);}for(const m of VUS){const t=m.t;let P=POOL[t];if(!P){const [g,ma]=modeleItem(t);P=POOL[t]=new THREE.InstancedMesh(g,ma,NPOOL);P.castShadow=true;P.frustumCulled=false;S.add(P);}
    const i=n[t]||0;if(i>=NPOOL)continue;m.updateMatrix();P.setMatrixAt(i,m.matrix);n[t]=i+1;
    if(PAQUETS[t]&&nh<600){HALOS.setColorAt(nh,PAQUETS[t]);const e=m.scale.x*(1+.12*Math.sin(temps*4+m.position.x*2+m.position.z*2));_mh.makeScale(e,1,e);_mh.setPosition(m.position.x,m.position.y+.14*m.scale.x,m.position.z);HALOS.setMatrixAt(nh++,_mh);}}
  HALOS.count=nh;if(HALOS.instanceColor)HALOS.instanceColor.needsUpdate=true;HALOS.instanceMatrix.needsUpdate=true;
  for(const t in POOL){POOL[t].count=n[t]||0;POOL[t].instanceMatrix.needsUpdate=true;}}
function prepareItems(){const M=(c,x)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,flatShading:true},x||{}));
  GEO.pepite=new THREE.DodecahedronGeometry(.15,0);GEO.pepite.scale(1,.8,1);{const c=clone('fk:cog-a');c.updateMatrixWorld(true);let g;c.traverse(o=>{if(o.isMesh&&!g){g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);}});g.computeBoundingBox();const v=g.boundingBox.getSize(new THREE.Vector3());g.center();const e=.36/Math.max(v.x,v.y,v.z);g.scale(e,e,e);GEO.eng=g;}GEO.fer=M(0x83432a);GEO.charbon=M(0x2b2b31,{roughness:.6});GEO.calcaire=M(0xe8e2d0);
  // lingot : trois barres trapues en pyramide, d'un gris chaud ; plaque : deux grandes tôles minces et bleutées, rivetées
  {const barre=(x,y,z)=>{const g=new THREE.CylinderGeometry(.07,.118,.13,4,1).toNonIndexed();g.rotateY(Math.PI/4);g.scale(1,1,2.5);g.translate(x,y,z);return g;};GEO.lingot=colle([barre(-.1,-.02,0),barre(.1,-.02,0),barre(0,.11,0)]);}
  GEO.lingotM=M(0xada397,{roughness:.5,metalness:.15});
  {const tole=(w,h,l,x,y,z,ry)=>{const g=new THREE.BoxGeometry(w,h,l).toNonIndexed();if(ry)g.rotateY(ry);g.translate(x,y,z);return g;},L=[tole(.46,.028,.4,0,-.04,0,.06),tole(.46,.028,.4,0,0,0,-.05)];for(const x of [-.17,.17])for(const z of [-.14,.14])L.push(tole(.045,.03,.045,x,.02,z));GEO.plaque=colle(L);}GEO.plaqueM=M(0x86b7e2,{roughness:.35,metalness:.25});
  {const c=(a,b,h,y)=>{const g=new THREE.CylinderGeometry(a,b,h,6).toNonIndexed();g.translate(0,y,0);return g;};GEO.fiole=colle([c(.13,.15,.2,-.01),c(.09,.09,.09,.13)]);}
  GEO.engM=M(0xe0a13a,{roughness:.45});GEO.cube=new THREE.BoxGeometry(.26,.22,.26);GEO.betonM=M(0x9c9c98);GEO.paqM=M(0xff5a48,{emissive:0xff3018,emissiveIntensity:.85});modelesPalier2(M);poseKaykit();}
function colle(L){const P=[];for(const g of L)P.push(...g.attributes.position.array);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g;}

// ---------------------------------------------------------------- tapis
let VIT=1.5;const ECART=.34, HT=.36;       // cases par seconde, écart entre marchandises, hauteur du tapis
const tapis=new Map();                  // case -> {x,z,d,items:[{t,p,e,m}],obj,forme}
function poseTapis(x,z,d,attend){const k=cle(x,z);if(!terre(x,z))return null;effaceDecor(x,z);if(occupe.has(k))return null;
  const b={type:'tapis',x,z,d,items:[],obj:null,attend:!!attend};tapis.set(k,b);occupe.set(k,b);formes(x,z);return b;}
// carrefours : séparateur (une entrée, trois sorties), fusionneur (trois entrées, une sortie) ; pont : une rampe d'entrée et une de sortie liées
const NOEUDS=['separ','fusion_t','pont'];
const sortVers=(b,dir)=>b.noeud=='separ'?dir!=opp(b.d):b.noeud=='pont'?false:b.d==dir;
const entreEn=(n,dir)=>n.noeud=='separ'||n.noeud=='pont'?n.d==dir:n.noeud=='pontB'?false:n.d!=opp(dir);
function voisin(b,dir){if(b.noeud=='pont')return dir==b.d?b.vers:null;const n=tapis.get(cle(b.x+DX[dir],b.z+DZ[dir]));return n&&sortVers(b,dir)&&entreEn(n,dir)?n:null;}
const voisinF=(b,dir)=>{const n=voisin(b,dir);return n&&!n.attend?n:null;};   // le même, s'il est déjà construit
const vientDe=(b,s)=>{const n=tapis.get(cle(b.x+DX[s],b.z+DZ[s]));return !!n&&sortVers(n,opp(s))&&entreEn(b,opp(s));};
function entreeDe(b){ // côté d'entrée : derrière, sinon un tapis de côté qui y mène
  const der=opp(b.d);if(vientDe(b,der))return der;const cotes=[(b.d+1)%4,(b.d+3)%4].filter(s=>vientDe(b,s));return cotes.length==1?cotes[0]:der;}
const ROTV={'2,3':0,'1,2':Math.PI/2,'0,1':Math.PI,'0,3':-Math.PI/2};   // virage du kit : relie le sud et l'ouest
function formes(x,z){for(let d=-1;d<4;d++){const b=tapis.get(cle(x+(d<0?0:DX[d]),z+(d<0?0:DZ[d])));if(b)dessineTapis(b);}}
const versD=d=>Math.atan2(-DZ[d],DX[d]);   // tourne un modèle couché selon +x vers la direction d
function tapisDroit(d,suite,avant){const o=new THREE.Group();for(const [s,plein] of [[1,suite],[-1,avant]]){const m=clone('fk:conveyor-long-stripe-sides-part-'+(plein?'middle':'end'));m.position.x=.25*s;m.rotation.y=s>0?0:Math.PI;o.add(m);}
  o.rotation.y=versD(d);const g=new THREE.Group();g.add(o);return g;}
// la pièce droite du kit, répétée et déformée : elle sert aux virages et aux ponts, qui ont donc exactement la même coupe
const GEO_T={};
function pieceCourbee(nom,n,f){if(GEO_T[nom])return GEO_T[nom];const m=MOD['fk:conveyor-long-stripe-sides-part-middle'];m.updateMatrixWorld(true);const pos=[],uv=[],v=new THREE.Vector3();let mat;
  m.traverse(o=>{if(!o.isMesh)return;mat=o.material;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<n;i++)for(let j=0;j<P.count;j++){v.fromBufferAttribute(P,j).applyMatrix4(o.matrixWorld);f(v,(i+v.x*2+.5)/n);pos.push(v.x,v.y,v.z);uv.push(U.getX(j),U.getY(j));}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return GEO_T[nom]={g,mat};}
const maille=q=>{const m=new THREE.Mesh(q.g,q.mat);m.castShadow=m.receiveShadow=true;return m;};
const tapisVirage=()=>maille(pieceCourbee('virage',6,(v,u)=>{const a=u*Math.PI/2,q=.5-v.z;v.x=-.5+q*Math.sin(a);v.z=.5-q*Math.cos(a);}));   // relie l'ouest et le sud
const HPONT=.78,monte=(p,L)=>HPONT*lisse(Math.max(0,Math.min(1,p,L-p)));   // hauteur ajoutée le long d'un pont de L cases
function modelePont(L){const o=new THREE.Group();const m=maille(pieceCourbee('pont'+L,L*6,(v,u)=>{const p=u*L,h=monte(p,L);v.x=p-.5;v.y=v.y*(1-.45*h/HPONT)+.4*.45*h/HPONT+h;}));o.add(m);
  const k='pont'+L;if(!GEO_BANDE[k]){const pos=[],uv=[],idx=[],n=L*6;for(let i=0;i<=n;i++){const p=i/n*L,y=.412+monte(p,L)+.03*Math.sin(Math.PI*monte(p,L)/HPONT);pos.push(p-.5,y,-.31,p-.5,y,.31);uv.push(0,p*STRIES,1,p*STRIES);if(i<n){const j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();GEO_BANDE[k]=g;}
  const b=new THREE.Mesh(GEO_BANDE[k],MAT_BANDE);b.receiveShadow=true;o.add(b);
  for(let c=1;c<L;c++)for(const z of [-.44,.44]){if(c>1&&c<L-1&&(c-1)%2)continue;cy(o,.055,monte(c,L)+.2,c-.5,0,z,CO.lilas,null,8);cy(o,.1,.06,c-.5,0,z,CO.jaune,null,8);}
  return o;}
function posePont(x,z,d,L,attend){const dx=DX[d],dz=DZ[d],fin=[x+dx*(L-1),z+dz*(L-1)];for(const [a,b] of [[x,z],fin]){const o=occupe.get(cle(a,b));if(!terre(a,b)||o&&o.type!='arbre'&&(o.type!='tapis'||o.noeud))return null;}
  for(let i=1;i<L-1;i++){const o=occupe.get(cle(x+dx*i,z+dz*i));if(o&&o.type!='arbre'&&o.type!='tapis'&&o.t!='conduite')return null;effaceDecor(x+dx*i,z+dz*i);}
  effaceDecor(x,z);effaceDecor(...fin);const it=n=>({type:'tapis',noeud:n,x,z,d,items:[],obj:null,attend:!!attend});const a=it('pont'),b=it('pontB');b.x=fin[0];b.z=fin[1];a.long=L-1;a.vers=b;b.de=a;
  for(const q of [a,b]){const o=occupe.get(cle(q.x,q.z));if(o&&o.type=='tapis')demolir(o);tapis.set(cle(q.x,q.z),q);occupe.set(cle(q.x,q.z),q);}formes(a.x,a.z);formes(b.x,b.z);return a;}
// carrefour vu de face (+z) : un capot sur quatre pieds, une flèche jaune par entrée, une bleue par sortie
function modeleNoeud(t,lie){const o=new THREE.Group();o.add(clone('fk:conveyor-stripe-cross'));const gris=mat3(0x3d4054),capot=mat3(0x2c2f3e);
  for(const x of [-.41,.41])for(const z of [-.41,.41]){const p=new THREE.Mesh(new THREE.BoxGeometry(.1,.86,.1),gris);p.position.set(x,.43,z);p.castShadow=true;o.add(p);}
  const c=new THREE.Mesh(new THREE.BoxGeometry(.96,.12,.96),capot);c.position.y=.88;c.castShadow=true;o.add(c);
  const S4={f:[0,1],b:[0,-1],r:[1,0],l:[-1,0]},R=t=='separ'?{b:0,f:1,r:1,l:1}:{b:0,r:0,l:0,f:1};
  const fleche=(cote,sort)=>{const [x,z]=S4[cote];const a=clone(sort?'fk:arrow-rounded':'fk:arrow');a.scale.setScalar(.36);a.position.set(x*.3,.94,z*.3);const sx=sort?x:-x,sz=sort?z:-z;a.rotation.y=Math.atan2(-sz,sx)+ANG_FLECHE;o.add(a);};
  for(const k in R)if(!lie||lie[k])fleche(k,R[k]);
  return o;}
const ANG_FLECHE=Math.PI;   // la flèche du kit pointe vers -x
function dessineNoeud(b){if(b.noeud=='pontB')return;if(b.noeud=='pont'){if(b.obj)return;const o=new THREE.Group();const m=modelePont(b.long+1);m.rotation.y=versD(b.d);o.add(m);o.position.set(b.x+.5,0,b.z+.5);S.add(o);b.obj=o;if(b.attend)plan(o,1);return;}
  const L={f:b.d,b:opp(b.d),r:(b.d+3)%4,l:(b.d+1)%4},lie={};for(const k in L)lie[k]=vientDe(b,L[k])||!!voisin(b,L[k]);
  const cl=JSON.stringify(lie);if(b.obj&&b.cl==cl)return;b.cl=cl;if(b.obj)S.remove(b.obj);
  const rien=!['f','b','r','l'].some(k=>lie[k]);const o=new THREE.Group();const m=modeleNoeud(b.noeud,rien?null:lie);m.rotation.y=[Math.PI,Math.PI/2,0,-Math.PI/2][b.d];o.add(m);
  o.position.set(b.x+.5,0,b.z+.5);S.add(o);b.obj=o;if(b.attend)plan(o,1);if(!b.pop){b.pop=1;pop(o);}}
// posé sur un tapis, il en garde le sens ; un séparateur sur un virage regarde dans le sens d'arrivée (comme dans Orbital Corp)
const sensNoeud=(t,o)=>t=='separ'?opp(entreeDe(o)):o.d;
function poseNoeud(t,x,z,d,attend){if(t=='pont')return posePont(x,z,d,3,attend);const k=cle(x,z),oc=occupe.get(k);if(!terre(x,z)||oc&&oc.type!='arbre'&&(oc.type!='tapis'||oc.noeud))return null;
  if(oc&&oc.type=='tapis'){d=sensNoeud(t,oc);demolir(oc);}
  effaceDecor(x,z);const b={type:'tapis',noeud:t,x,z,d,items:[],obj:null,vu:{},att:{},rr:0,attend:!!attend};tapis.set(k,b);occupe.set(k,b);formes(x,z);return b;}
function dessineTapis(b){if(b.noeud)return dessineNoeud(b);const e=entreeDe(b);const forme=e==opp(b.d)?'droit':'virage',suite=!!voisin(b,b.d),avant=vientDe(b,e),cl=[forme,e,suite,avant].join();
  if(b.obj&&b.cl==cl)return;b.cl=cl;b.forme=forme;b.e=e;
  let m;
  if(forme=='droit')m=tapisDroit(b.d,suite,avant);
  else{m=tapisVirage();const ed=[e,b.d].sort().join(',');m.rotation.y=ROTV[ed];}
  const o=new THREE.Group();o.add(m);const bd=new THREE.Mesh(geoBande(e,b.d),MAT_BANDE);bd.receiveShadow=true;o.add(bd);
  o.position.set(b.x+.5,0,b.z+.5);b.obj=o;o.updateMatrixWorld(true);b.pieces=[];o.traverse(n=>{if(n.isMesh)b.pieces.push([n.geometry,n.material,n.matrixWorld]);});TSALE=true;}
// tous les tapis droits et virages sont dessinés ensemble, une instance par pièce
let TSALE=false;const TPOOL=[];
function dessineTousTapis(){if(!TSALE)return;TSALE=false;for(const m of TPOOL)S.remove(m);TPOOL.length=0;const G=new Map();
  for(const b of tapis.values())if(b.pieces)for(const [g,ma,M] of b.pieces){const q=b.attend?MAT_PLAN:ma,k=g.uuid+q.uuid;let e=G.get(k);if(!e)G.set(k,e={g,q,l:[]});e.l.push(M);}
  for(const {g,q,l} of G.values()){const im=new THREE.InstancedMesh(g,q,l.length);l.forEach((M,i)=>im.setMatrixAt(i,M));im.castShadow=q!=MAT_BANDE&&q!=MAT_PLAN;im.receiveShadow=true;im.frustumCulled=false;S.add(im);TPOOL.push(im);}}
// un plan pas encore payé se voit en bleu
const MAT_PLAN=new THREE.MeshBasicMaterial({color:0x5fc8ff,transparent:true,opacity:.34,depthWrite:false});
function plan(o,oui){if(!o)return;o.traverse(n=>{if(n.isMesh){if(oui){n.userData.vrai=n.userData.vrai||n.material;n.material=MAT_PLAN;n.castShadow=false;}else if(n.userData.vrai){n.material=n.userData.vrai;delete n.userData.vrai;n.castShadow=!n.material.transparent;}}});}
// bande du tapis qui défile : une texture partagée dont on fait glisser le décalage
let TEX_BANDE,MAT_BANDE;const GEO_BANDE={};const STRIES=1;
function prepareBande(){const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');   // une case de bande : huit lattes et un chevron, collés aux marchandises
  g.fillStyle='#4a4c66';g.fillRect(0,0,128,256);for(let i=0;i<8;i++){g.fillStyle='#40425a';g.fillRect(0,i*32,128,3);g.fillStyle='#585b78';g.fillRect(0,i*32+3,128,2);}g.fillStyle='#3b3d54';g.fillRect(0,0,9,256);g.fillRect(119,0,9,256);
  g.fillStyle='#ffc65c';g.beginPath();g.moveTo(64,92);g.lineTo(94,136);g.lineTo(94,168);g.lineTo(64,124);g.lineTo(34,168);g.lineTo(34,136);g.closePath();g.fill();
  TEX_BANDE=new THREE.CanvasTexture(c);TEX_BANDE.encoding=THREE.sRGBEncoding;TEX_BANDE.wrapS=TEX_BANDE.wrapT=THREE.RepeatWrapping;TEX_BANDE.anisotropy=8;
  MAT_BANDE=new THREE.MeshLambertMaterial({map:TEX_BANDE});}
function geoBande(e,d){const k=e+','+d;if(GEO_BANDE[k])return GEO_BANDE[k];
  const droit=e==opp(d),n=droit?1:18,y=.404,larg=.62,lon=1;const pos=[],uv=[],idx=[];
  const pt=t=>{const it={e,p:t};const v=posItem({x:-.5,z:-.5,d},it,new THREE.Vector3());return v;};
  for(let i=0;i<=n;i++){const t=i/n,a=pt(t),b=pt(Math.min(1,t+.01)),c=pt(Math.max(0,t-.01));const tx=b.x-c.x,tz=b.z-c.z,l=Math.hypot(tx,tz);const nx=tz/l,nz=-tx/l;
    pos.push(a.x+nx*larg/2,y,a.z+nz*larg/2,a.x-nx*larg/2,y,a.z-nz*larg/2);uv.push(0,t*lon*STRIES,1,t*lon*STRIES);
    if(i<n){const j=i*2;idx.push(j,j+2,j+1,j+1,j+2,j+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  if(g.attributes.normal.getY(0)<0){idx.reverse();g.setIndex(idx);g.computeVertexNormals();}
  return GEO_BANDE[k]=g;}
function posItem(b,it,v){ // position d'une marchandise dans sa case
  if(b.noeud=='pont'||b.noeud=='pontB'){const q=b.noeud=='pont'?it.p:it.p+b.de.long,L=(b.de||b).long+1,o=b.de||b;v.set(o.x+.5+DX[b.d]*(q-.5),.47+monte(q,L),o.z+.5+DZ[b.d]*(q-.5));return v;}
  if(b.noeud=='separ'){const e=it.e,s=it.s==null?b.d:it.s,q=it.p<.5?.5-it.p:it.p-.5,k=it.p<.5?e:s;v.set(b.x+.5+DX[k]*q,.47,b.z+.5+DZ[k]*q);return v;}
  const e=it.e,d=b.d,cx=b.x+.5,cz=b.z+.5;const ax=cx+DX[e]*.5,az=cz+DZ[e]*.5,bx=cx+DX[d]*.5,bz=cz+DZ[d]*.5;
  const hy=.47;
  if(e==opp(d)){v.set(ax+(bx-ax)*it.p,hy,az+(bz-az)*it.p);return v;}
  const ox=cx+(DX[e]+DX[d])*.5,oz=cz+(DZ[e]+DZ[d])*.5;let a0=Math.atan2(az-oz,ax-ox),a1=Math.atan2(bz-oz,bx-ox);let da=a1-a0;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;
  const a=a0+da*it.p;v.set(ox+Math.cos(a)*.5,hy,oz+Math.sin(a)*.5);return v;}
// la marchandise suit le tapis : elle tourne avec le virage et se penche avec la pente
function penche(b,it){const R=it.m.rotation;R.order='YXZ';let pente=0,cap=b.d;if(b.noeud=='pont'||b.noeud=='pontB'){const q=b.noeud=='pont'?it.p:it.p+b.de.long,L=(b.de||b).long+1;pente=Math.atan((monte(q+.04,L)-monte(q-.04,L))/.08);}
  else{const de=opp(it.e),vers=b.noeud=='separ'?(it.s==null?de:it.s):b.d,k=((vers-de+5)%4)-1;cap=de+k*(b.noeud=='separ'?lisse(Math.max(0,Math.min(1,(it.p-.3)/.4))):it.p);}
  R.set(pente,-cap*Math.PI/2,0);}
const _v=new THREE.Vector3();
// jusqu'où peut avancer une marchandise qui quitte b dans la direction dir
function butee(b,dir){const n=voisinF(b,dir),L=b.long||1;if(!n)return L-.14;const l=n.items;return L+(l.length?Math.min(...l.map(i=>i.p)):9)-(b.noeud=='separ'||n.noeud=='separ'?ECART*.76:ECART);}   // un peu plus serré autour d'un séparateur, pour qu'il ne freine pas la ligne
// fusionneur : chaque entrée passe à son tour
function sonTour(n,e){n.att[e]=temps;for(const k in n.att)if(+k!=e&&temps-n.att[k]<.12&&(n.vu[k]||0)<(n.vu[e]||0))return false;return true;}
function avance1(b,l,dir,dt){let limite=butee(b,dir);const n=voisinF(b,dir),t=l[0];if(n&&n.noeud=='fusion_t'&&t&&t.p>.55&&!sonTour(n,opp(dir)))limite=Math.min(limite,.95);
  for(const it of l){it.p=Math.max(it.p,Math.min(it.p+VIT*dt,limite));limite=it.p-ECART;}
  const L=b.long||1;if(n&&t&&t.p>=L)PASSE.push([b,n,t,L,opp(dir)]);}
const PASSE=[];
// débit d'une case de tapis, en pièces par minute : moyenne qui oublie en une vingtaine de secondes
const compte20=b=>{b.q20=(b.q20||0)*Math.exp(-(temps-(b.t20||0))/20)+1;b.t20=temps;if(b.n20==null)b.n20=temps;},debitTapis=b=>b.q20?b.q20*Math.exp(-(temps-b.t20)/20)*3/Math.max(.2,1-Math.exp(-(temps-b.n20)/20)):0;
function majTapis(dt){
  for(const b of tapis.values()){if(!b.items.length)continue;b.items.sort((a,c)=>c.p-a.p);
    if(b.noeud=='separ'){for(const it of [...b.items]){
        // à chaque sortie son tour ; une sortie qui n'a plus que la place d'une pièce déjà partie vers elle est sautée tant qu'une autre est libre
        if(it.s==null&&it.p+VIT*dt>=.45){const D=[b.d,(b.d+1)%4,(b.d+3)%4];for(let i=0;i<6&&it.s==null;i++){const j=(b.rr+i)%3,n=i<3?b.items.filter(o=>o.s==D[j]).length:0;if(voisinF(b,D[j])&&butee(b,D[j])>=1+n*ECART*.9){it.s=D[j];b.rr=(j+1)%3;}}}
        // la sortie choisie s'est bouchée entre-temps (un bras ou un tapis de côté l'a remplie) : la pièce repart vers une autre sortie libre
        if(it.s!=null&&it.p<.98&&butee(b,it.s)<Math.max(.99,it.p+.02)){const D=[b.d,(b.d+1)%4,(b.d+3)%4].filter(d=>d!=it.s&&voisinF(b,d)&&butee(b,d)>=1&&!b.items.some(o=>o!=it&&o.s==d&&o.p<.5+ECART));
          if(D.length){posItem(b,it,_v);const ax=_v.x,az=_v.z;it.s=D[0];it.p=.5;posItem(b,it,_v);it.dec=new THREE.Vector3(ax-_v.x,0,az-_v.z);it.dt=1;}}
        const devant=b.items.reduce((m,o)=>o!=it&&(o.s==it.s||o.s==null||it.s==null||o.p<.5+ECART*.6)&&o.p>=it.p&&(o.p>it.p||b.items.indexOf(o)<b.items.indexOf(it))?Math.min(m,o.p):m,9);
        const lim=Math.min(devant-ECART*.8,it.s==null?.45:butee(b,it.s));it.p=Math.max(it.p,Math.min(it.p+VIT*dt,lim));
        if(it.s!=null&&it.p>=1){const n=voisinF(b,it.s);if(n)PASSE.push([b,n,it,1,opp(it.s)]);else it.p=.86;}}}
    else avance1(b,b.items,b.d,dt);}
  for(const [b,n,t,L,e] of PASSE){b.items.splice(b.items.indexOf(t),1);t.p-=L;t.e=e;t.s=null;n.items.push(t);compte20(n);if(n.noeud=='fusion_t')n.vu[e]=temps;}PASSE.length=0;
  for(const b of tapis.values())for(const it of b.items){posItem(b,it,_v);it.m.position.copy(_v);if(it.dec){it.dt-=dt*5;if(it.dt>0)it.m.position.addScaledVector(it.dec,lisse(it.dt));else it.dec=null;}penche(b,it);}
}
function placeSurTapis(b,t,p,e){ // pose une marchandise si la place est libre
  if(b.noeud||b.attend||b.items.some(i=>Math.abs(i.p-p)<ECART))return false;b.items.push({t,p,e:e==null?opp(b.d):e,m:meshItem(t)});return true;}

// ---------------------------------------------------------------- bâtiments d'Orbital Corp, faits de modèles Kenney
// pièces : [modèle, largeur, profondeur, décalage x, décalage z (depuis le centre de l'emprise), rotation, marge]
const TYPES={
 // logistique
 fusion_t:{nom:'Fusionneur',cat:'log',w:1,h:1,rec:['Réunit jusqu\'à trois tapis en un seul, chacun son tour','Flèche jaune : entrée. Flèche bleue : sortie'],p:[],nu:1},
 separ:{nom:'Séparateur',cat:'log',w:1,h:1,rec:['Partage un tapis entre l\'avant et les deux côtés','Flèche jaune : entrée. Flèche bleue : sortie'],p:[],nu:1},
 pont:{nom:'Pont de tapis',cat:'log',w:1,h:1,rec:['Le tapis monte, passe par-dessus les autres et redescend','Clic : 3 cases. Glisser : jusqu\'à 8 cases'],p:[],nu:1},
 stock:{nom:'Aire de stockage',cat:'log',w:5,h:4,rec:['Tampon de 200 ressources d\'une seule sorte'],p:[]},
 depot:{nom:'Hangar de stockage',cat:'log',w:8,h:8,rec:['Stock commun qui sert à construire ; ses 3 drones bâtissent et réparent'],p:[['ci:building-k',5.9,4,1,-1.9,0,1],['sk:platform_small',2.4,2.4,-2.6,2.5,0,1],['sk:platform_small',2.4,2.4,0,2.5,0,1],['sk:platform_small',2.4,2.4,2.6,2.5,0,1]],entrepot:1},
 tour:{nom:'Tour logistique',cat:'log',w:5,h:5,rec:['Ses cargos portent des conteneurs d\'une tour à l\'autre, même par-dessus la mer'],p:[],mod:'platform_high, structure_closed, structure_detailed, satelliteDish (Space Kit), cargo-container (Watercraft Kit)'},
 // extraction
 foreuse:{nom:'Foreuse',cat:'ext',w:4,h:4,rec:['Gisement → minerai, 30 / min (fer, charbon, cuivre, calcaire, sable)'],foreuse:1,p:[],mod:'structure_detailed (Space Kit), cog-c, machine-window, warning-traffic (Factory Kit)'},
 foret:{nom:'Exploitation forestière',cat:'ext',w:4,h:4,rec:['Arbres alentour → bois, sans électricité'],p:[]},
 puits:{nom:'Puits de pétrole',cat:'ext',w:4,h:4,rec:['Nappe de pétrole → pétrole (par conduite)'],p:[]},
 minu:{nom:'Mine d\'uranium',cat:'ext',w:4,h:4,rec:['Gisement d\'uranium → uranium'],p:[]},
 mint:{nom:'Extracteur de terres rares',cat:'ext',w:4,h:4,rec:['Gisement de terres rares (île au large) → terres rares'],p:[]},
 // usines
 fonderie:{nom:'Fonderie',cat:'usi',w:5,h:5,rec:['1 minerai de fer → 1 lingot de fer','1 minerai de cuivre → 1 lingot de cuivre','2 sables siliceux → 1 verre'],p:[['ci:building-c',3.9,3.9,0.5,-.45,0,1]],entrees:{fer:1},sortie:'lingot',duree:4},
 cim:{nom:'Cimenterie',cat:'usi',w:7,h:5,rec:['1 calcaire → 1 béton'],p:[],choix:['beton']},
 asm1:{nom:'Assembleuse I',cat:'usi',w:6,h:5,rec:['3 lingots de fer → 2 plaques','2 lingots de fer → 1 engrenage','2 engrenages → 1 fiole de données I','1 lingot de cuivre → 2 fils','2 aciers → 1 poutre d\'acier'],p:[],choix:['plaque','engrenage','paquet1'],alt:['Fil étiré : 1 lingot de cuivre → 3 fils','Plaque laminée : 2 lingots de fer → 1 plaque','Aimant fritté : 3 lingots de fer → 1 aimant']},
 asm2:{nom:'Assembleuse II',cat:'usi',w:6,h:6,rec:['1 plaque + 3 fils → 1 circuit imprimé','1 lingot + 2 fils → 1 aimant','1 circuit + 1 aimant → 1 fiole II','2 engrenages + 1 aimant → 1 moteur','2 lingots de cuivre + 1 plaque → 1 batterie','1 silicium + 2 fils → 1 semi-conducteur','1 semi-conducteur + 1 poutre → 1 fiole III','2 charbons + 1 résine → 1 fibre de carbone','1 microcontrôleur + 2 fibres → 1 fiole IV','4 fibres + 1 acier → 1 câble tressé','1 moteur linéaire + 1 câble → 1 fiole V','1 terre rare + 2 lingots de cuivre → 1 supraconducteur','2 microcontrôleurs + 1 supra → 1 processeur','1 processeur + 1 supra → 1 fiole VI'],p:[],alt:['Plaque rivetée : 2 lingots + 1 béton → 3 plaques','Béton armé : 2 calcaires + 1 lingot → 4 bétons','Béton prompt : 1 calcaire + 1 sable siliceux → 2 bétons','Moteur à engrenages : 3 engrenages + 2 fils → 1 moteur','Circuit sur verre : 1 verre + 2 fils → 1 circuit']},
 lab:{nom:'Laboratoire',cat:'usi',w:4,h:4,rec:['Consomme les fioles de données pour la recherche'],p:[],labo:1},
 acierie:{nom:'Aciérie',cat:'usi',w:6,h:5,rec:['2 lingots de fer + 1 charbon → 1 acier'],p:[]},
 fourarc:{nom:'Four à arc',cat:'usi',w:5,h:5,rec:['2 sables siliceux + 1 charbon → 1 silicium'],p:[]},
 raff:{nom:'Raffinerie',cat:'usi',w:7,h:5,rec:['2 pétroles → 1 plastique + 1 résine'],p:[]},
 fab:{nom:'Fabricateur',cat:'usi',w:7,h:5,rec:['1 circuit + 2 semi-conducteurs + 1 plastique → 1 microcontrôleur','2 moteurs + 4 aimants + 1 micro → 1 moteur linéaire','2 moteurs linéaires + 4 batteries + 4 poutres → 1 grimpeur','6 poutres + 4 verres + 2 processeurs → 1 module de station','6 supras + 4 processeurs + 8 aciers → 1 cœur de fusion'],p:[]},
 enrich:{nom:'Enrichisseur',cat:'usi',w:5,h:5,rec:['2 uraniums + 4 eaux → 1 combustible'],p:[]},
 // énergie
 eol:{nom:'Éolienne',cat:'ene',w:4,h:4,rec:['Jusqu\'à 5 kW selon le vent'],p:[['ci:windmill',2.6,2.6,0,0,0,1]],kw:5},
 pompe:{nom:'Pompe à eau',cat:'ene',w:3,h:3,rec:['Au bord de l\'eau → 120 eau / min dans les conduites'],p:[]},
 vapeur:{nom:'Centrale à vapeur',cat:'ene',w:7,h:7,rec:['1 charbon + 10 eaux → 60 kW','L\'eau arrive par conduite, le charbon par tapis'],p:[],centrale:1},
 solaire:{nom:'Champ solaire',cat:'ene',w:6,h:4,rec:['1 kW par panneau, le jour'],p:[['ci:solar-panel-landscape-group',2.9,3.8,-1.5,0],['ci:solar-panel-landscape-group',2.9,3.8,1.5,0]]},
 batt:{nom:'Banc de batteries',cat:'ene',w:3,h:3,rec:['Garde le courant du vent pour plus tard'],p:[]},
 geo:{nom:'Centrale géothermique',cat:'ene',w:5,h:5,rec:['Sur une source chaude → beaucoup de courant sur peu de place'],p:[]},
 fission:{nom:'Centrale à fission',cat:'ene',w:10,h:9,rec:['1 combustible + eau → beaucoup de kW'],p:[]},
 fusionC:{nom:'Centrale à fusion',cat:'ene',w:12,h:12,rec:['De l\'eau seulement → énormément de kW'],p:[]},
 poteau:{nom:'Poteau électrique',cat:'ene',w:1,h:1,rec:['Relie le courant à 12 cases'],p:[],nu:1},
 pylone:{nom:'Pylône haute tension',cat:'ene',w:2,h:2,rec:['Porte le courant à 30 cases'],p:[],nu:1},
 conduite:{nom:'Conduite',cat:'ene',w:1,h:1,rec:['Un tuyau : il amène l\'eau d\'une pompe à une centrale, ou le pétrole d\'un puits à la raffinerie','Remplace le tapis pour les liquides'],p:[],nu:1},
 // grands projets
 port:{nom:'Terminal du port',cat:'pro',w:24,h:8,rec:['Charge les livraisons des contrats sur le navire'],port:1,p:[]},
 site:{nom:'Ascenseur orbital',cat:'pro',w:23,h:23,rec:['Six phases de pièces livrées par tapis dans les quatre quais','Phase 1 : 400 bétons, 200 plaques, 100 engrenages'],ascenseur:1,
   p:[['sk:platform_large',22,22,0,0,0,1],['sk:hangar_smallA',4,4,0,-9.3],['sk:hangar_smallA',4,4,0,9.3,Math.PI],['sk:hangar_smallA',4,4,-9.3,0,Math.PI/2],['sk:hangar_smallA',4,4,9.3,0,-Math.PI/2],['sk:satelliteDish_large',3.4,3.4,-6.4,6.2,0,1,0,.57],['sk:machine_generatorLarge',3.2,3.2,6.4,-6.2,0,1,0,.57]]},
};
// recettes de l'assembleuse I (durées tirées des cadences d'Orbital Corp : 15, 10 et 10 / min)
// palier 1 : chaque machine prend 15 pièces par minute et en rend 15, une foreuse (30) en nourrit donc deux
const REC1={engrenage:{nom:'engrenages',entrees:{lingot:1},sortie:'engrenage',n:1,duree:4},paquet1:{nom:'fioles de données I',entrees:{engrenage:1},sortie:'paquet1',n:1,duree:4},plaque:{nom:'plaques de fer',entrees:{lingot:1},sortie:'plaque',n:1,duree:4},beton:{nom:'béton',entrees:{calcaire:1},sortie:'beton',n:1,duree:4},
  plaque2:{nom:'plaques laminées',entrees:{lingot:2},sortie:'plaque',n:3,duree:8,alt:1},engrenage2:{nom:'engrenages moulés',entrees:{lingot:2},sortie:'engrenage',n:3,duree:8,alt:1},beton2:{nom:'béton léger',entrees:{calcaire:2},sortie:'beton',n:3,duree:8,alt:1}};
const recDe=b=>b.rec?REC1[b.rec]:TYPES[b.t];   // la recette suivie par un bâtiment
const CATS=[['log','Logistique'],['ext','Extraction'],['usi','Usines'],['ene','Énergie'],['pro','Grands projets']];
const bats=[];
for(const k in MODS_BAT)TYPES[k].mod=MODS_BAT[k];
let PAD=null;   // dalle de béton : la tuile « tile-low » du City Kit Roads
function prepareDalle(){const t=MOD['rd:tile-low'];const b=boite(t);PAD={s:1/(b.max.x-b.min.x),sz:1/(b.max.z-b.min.z),h:(b.max.y-b.min.y)/(b.max.x-b.min.x),geo:[]};
  t.updateMatrixWorld(true);t.traverse(o=>{if(o.isMesh)PAD.geo.push(o);});PAD.cx=(b.min.x+b.max.x)/2;PAD.cz=(b.min.z+b.max.z)/2;PAD.y0=b.min.y;}
function dalle(b){const m=[];for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++)m.push(new THREE.Matrix4().compose(new THREE.Vector3(b.x+i+.5-PAD.cx*PAD.s,-PAD.y0*PAD.s,b.z+j+.5-PAD.cz*PAD.sz),new THREE.Quaternion(),new THREE.Vector3(PAD.s,PAD.s,PAD.sz)));b.dalle=instancier('rd:tile-low',m);}
const HPAD=()=>PAD?PAD.h:.06;
function emprise(t,d){const T=TYPES[t];if(!T)return [1,1];return d%2?[T.h,T.w]:[T.w,T.h];}
let CHARGE=false;const sousPont=(x,z,w,h)=>{for(const b of tapis.values())if(b.noeud=='pont')for(let i=1;i<b.long;i++){const a=b.x+DX[b.d]*i,c=b.z+DZ[b.d]*i;if(a>=x&&a<x+w&&c>=z&&c<z+h)return true;}return false;};
function libreEmprise(x,z,w,h,surEau){if(!CHARGE&&sousPont(x,z,w,h))return false;   // (une ancienne partie peut en avoir)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=cle(x+i,z+j);if(x+i<0||z+j<0||x+i>=W||z+j>=H)return false;const o=occupe.get(k);if(o&&o.type!='arbre')return false;if(!surEau&&!terre(x+i,z+j))return false;}return true;}
// repères jaunes aux quatre coins de la dalle, comme dans Orbital Corp
function reperes(o,w,h){const l=Math.min(w,h)<4?.45:.8,m=mc(0xf2b632);for(const x of [-1,1])for(const z of [-1,1])for(const [a,b] of [[l,.1],[.1,l]]){const q=new THREE.Mesh(new THREE.BoxGeometry(a,.016,b),m);q.position.set(x*(w/2-.13-a/2),.01,z*(h/2-.13-b/2));q.receiveShadow=true;o.add(q);}}
// le blanc de Kenney brûle au soleil : la dalle de l'ascenseur est assombrie, ses hangars un peu moins
const GRIS={};
function grise(o,col){o.traverse(n=>{if(!n.isMesh)return;const k=n.material.uuid+col;if(!GRIS[k]){GRIS[k]=n.material.clone();const q=GRIS[k].color;q.multiplyScalar(Math.max(q.r,q.g,q.b)-Math.min(q.r,q.g,q.b)>.2?.85:col);}n.material=GRIS[k];});}
function modeleBat(t,d){const T=TYPES[t];const o=new THREE.Group();const anim={};
  for(const [k,w,h,dx,dz,r,m,etage,y] of T.p){const c=clone(k);if(t=='site')grise(c,k=='sk:platform_large'?.42:.62);if(r)c.rotation.y=r;const g=ajuste(c,w,h,m||.94);g.position.set(dx,0,dz);
    if(etage){const b=boite(c);g.position.y=etage*(b.max.y-b.min.y)*.98;}if(y)g.position.y=y;o.add(g);
    equipe(k,c,anim);
    if(k=='fk:piston-round')anim.piston=(anim.piston||[]).concat(c.getObjectByName('arm')||[]);
    if(k=='ci:windmill')anim.pales=c.getObjectByName('blades');
}
  if(EQUIPE_BAT[t])EQUIPE_BAT[t](o,anim);if(BATIMENTS[t]||['port','pont','site','depot','foreuse','tour'].includes(t))soude(o,anim);if(!T.nu){const q=new THREE.Group();reperes(q,T.w,T.h);soude(q);o.add(q);}
  const g=new THREE.Group();g.add(o);o.rotation.y=[Math.PI,Math.PI/2,0,-Math.PI/2][d];g.userData=anim;return g;}
// b.pret : terminé. Sinon, un petit élément attend d'être payé (b.attend), un grand est un chantier que les drones livrent.
function poseBat(t,x,z,d,instant,opt){if(NOEUDS.includes(t))return poseNoeud(t,x,z,d,!instant);const [w,h]=emprise(t,d);const T=TYPES[t];
  if(t=='conduite'){d=0;const o=occupe.get(cle(x,z));if(!terre(x,z)||o&&o.type!='arbre')return null;}else if(!libreEmprise(x,z,w,h))return null;if(t=='pompe'&&!rive(x,z,d))return null;if(T.foreuse&&surGisement(x,z,w,h)<w*h/2)return null;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)effaceDecor(x+i,z+j);
  const b={type:'bat',t,x,z,d,w,h,stock:{},sortie:[],prog:0,actif:false,pret:!!instant,montee:instant?1:0,manque:'',k:1,recu:{},route:{},cout:COUTS[t]||{}};if(T.choix)b.rec=opt&&opt.rec||T.choix[0];if(opt&&opt.saut)b.saut=[...opt.saut];if(opt&&opt.dem)b.dem=[...opt.dem];
  for(const [m,i,u,v] of CAILLOUX)if(u>x-.05&&u<x+w+.05&&v>z-.05&&v<z+h+.05){m.setMatrixAt(i,NUL);m.instanceMatrix.needsUpdate=true;}
  b.obj=modeleBat(t,d);const hp=T.nu?0:HPAD();b.obj.position.set(x+w/2,hp,z+h/2);S.add(b.obj);b.haut=boite(b.obj).max.y;
  if(T.foreuse){const c={};for(let j=0;j<h;j++)for(let i=0;i<w;i++){const g=gis.get(cle(x+i,z+j));if(g)c[g]=(c[g]||0)+1;}b.minerai=Object.keys(c).sort((a,e)=>c[e]-c[a])[0];}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)occupe.set(cle(x+i,z+j),b);
  bats.push(b);b.icone=icone();b.icone.position.set(b.x+w/2,b.haut+.7,b.z+h/2);S.add(b.icone);
  if(instant){if(!T.nu)dalle(b);}else if(T.nu){b.attend=true;plan(b.obj,1);}else chantier(b);
  if(!T.nu)etiquette(b);RSALE=true;return b;}
function surGisement(x,z,w,h){let n=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(gis.has(cle(x+i,z+j)))n++;return n;}
function caseSortie(b){const d=b.d,w=b.w,h=b.h;
  if(d==0)return [b.x+Math.floor((w-1)/2),b.z-1];if(d==2)return [b.x+Math.floor(w/2),b.z+h];if(d==1)return [b.x+w,b.z+Math.floor((h-1)/2)];return [b.x-1,b.z+Math.floor(h/2)];}
const ICT={};const tailleIcone=()=>.03*Math.max(.42,Math.min(1,46/vue.dist));
function texIcone(sym,fond){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=fond;g.beginPath();g.arc(32,32,27,0,7);g.fill();
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;g.stroke();g.fillStyle='#1c1c22';g.font='bold 36px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(sym,32,34);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
function icone(){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ICT.manque,depthTest:false,transparent:true,sizeAttenuation:false}));s.scale.set(.034,.034,1);s.visible=false;s.renderOrder=5;return s;}
// étiquettes (noms des bâtiments)
const etiqEl=document.getElementById('etiq');let etiqOn=false,debitOn=false;const etiqs=[];
function etiquette(b){const d=document.createElement('div');etiqEl.appendChild(d);etiqs.push({b,d});b.etiq=d;}
const FILS_PY=[[4.34,-1.5],[4.34,1.5],[5.24,-1.9],[5.24,1.9],[6.14,-1.3],[6.14,1.3]];   // sous les isolateurs du pylône
function cable(a,b,y,r0,S_,y2){const S=S_,n=12;if(y2==null)y2=y;for(let i=0;i<n;i++){const p=k=>[a[0]+(b[0]-a[0])*k,y+(y2-y)*k-Math.sin(k*Math.PI)*Math.hypot(a[0]-b[0],a[1]-b[1])*.045,a[1]+(b[1]-a[1])*k];entre(S,p(i/n),p((i+1)/n),r0||.025,CO.noir,4);}}
const _p=new THREE.Vector3();let etiqT=0;
function majEtiquettes(){const on=etiqOn||debitOn;etiqEl.style.display=on?'block':'none';if(!on)return;const neuf=performance.now()-etiqT>400;if(neuf)etiqT=performance.now();
  for(const e of etiqs){const b=e.b,h=debitOn?texteDebit(b):null;_p.set(b.x+b.w/2,b.haut+(debitOn?.2:.4),b.z+b.h/2).project(cam);const vis=(!debitOn||h)&&_p.z<1&&Math.abs(_p.x)<1.1&&Math.abs(_p.y)<1.1&&vue.dist<(debitOn?150:110);
    e.d.style.display=vis?'block':'none';if(!vis)continue;e.d.style.left=((_p.x+1)/2*innerWidth)+'px';e.d.style.top=((1-_p.y)/2*innerHeight)+'px';
    if(neuf||!e.d.innerHTML||e.mode!=debitOn){e.mode=debitOn;const t=debitOn?h[0]:TYPES[b.t].nom;if(e.t!=t){e.t=t;e.d.innerHTML=t;}e.d.className=debitOn?h[1]:b.pret?(b.actif?'marche':''):'vitrine';}}}

// ---------------------------------------------------------------- bras
const bras=[];
const SA=.5,L1=.9,L2=1.42,EP=.6;       // échelle du bras, longueurs (unités du modèle), hauteur de l'épaule
function poseBras(x,z,d,attend){const k=cle(x,z);if(!terre(x,z))return null;effaceDecor(x,z);if(occupe.has(k))return null;
  const o=clone('fk:robot-arm-a');o.scale.setScalar(SA);const g=new THREE.Group();g.add(o);g.position.set(x+.5,0,z+.5);g.rotation.y=[Math.PI,Math.PI/2,0,-Math.PI/2][d];S.add(g);pop(g);
  const n=k=>o.getObjectByName(k);
  const a={type:'bras',x,z,d,obj:g,A:n('element-a'),B:n('element-b'),D:n('element-d'),F:n('element-f'),cA:n('claw-a'),cB:n('claw-b'),phase:'attend',t:0,yaw:Math.PI,porte:null,pose:[.6,1.3],ouv:1,attend:!!attend};if(attend)plan(g,1);
  occupe.set(k,a);bras.push(a);return a;}
function ik(f,h,q){ // f, h en cases depuis le pied du bras → angles épaule / coude
  f/=SA*(q||1);h=(h/SA-EP)/(q||1);const D=Math.min(Math.hypot(f,h),L1+L2-.01);   // q : allonge du bras long
  const al=Math.atan2(f,h);
  const be=Math.acos((L1*L1+D*D-L2*L2)/(2*L1*D));const ga=Math.acos((L1*L1+L2*L2-D*D)/(2*L1*L2));return [al-be,Math.PI-ga];}
const POSE_HAUT=ik(.75,1.05),POSE_TAPIS=ik(1,.52),POSE_BAT=ik(1,.9);
function cible(a,cote){const d=cote=='av'?a.d:opp(a.d);const n=(cote=='av'?a.av:a.ar)||1,o=occupe.get(cle(a.x+DX[d]*n,a.z+DZ[d]*n));return o&&!o.attend?o:null;}
function accepte(c,t){if(!c)return false;if(c.type=='tapis')return !c.noeud;if(c.type!='bat'||!c.pret)return false;
  const T=TYPES[c.t];if(T.entrepot||T.port||T.ascenseur)return veut(c,t);if(T.tampon)return (!c.sorte||c.sorte==t||!c.nb)&&(c.nb||0)<200;if(T.tour)return tourAccepte(c,t);if(T.labo)return !!PAQUETS[t]&&(c.stock[t]||0)<8;if(T.centrale)return t=='charbon'&&(c.stock.charbon||0)<6;if(T.tir){const F=besoinFusee(c);return t in F&&!(c.vol>0)&&(c.stock[t]||0)<F[t];}
  const E=recDe(c).entrees;if(E&&E[t])return (c.stock[t]||0)<E[t]*4;return false;}
function prendre(a){const c=cible(a,'ar'),dst=cible(a,'av');if(!c||!dst||c.noeud)return null;
  if(c.type=='tapis'){for(let i=0;i<c.items.length;i++){const it=c.items[i];if(it.p>.25&&accepte(dst,it.t)&&(dst.type!='tapis'||libreSur(dst))){c.items.splice(i,1);return it;}}return null;}
  if(c.type=='bat'&&TYPES[c.t].entrepot){const t=pieceSortie(a,c,dst);if(!t)return null;P.stock[t]--;c.ici[t]--;compteFlux(t,-1,'h');return {t,m:meshItem(t)};}
  if(estTour(c)){const t=c.pret&&pieceTour(a,c,dst);if(!t)return null;c.stock[t]--;return {t,m:meshItem(t)};}
  if(c.type=='bat'&&c.pret&&c.nb>0&&accepte(dst,c.sorte)&&(dst.type!='tapis'||libreSur(dst))){if(passeSonTour(a,c))return null;a.pris=temps;c.nb--;note(c,'s',1);return {t:c.sorte,m:meshItem(c.sorte)};}
  if(c.type=='bat'&&c.pret&&c.sortie.length&&accepte(dst,c.sortie[0])&&(dst.type!='tapis'||libreSur(dst))){if(passeSonTour(a,c))return null;a.pris=temps;const t=c.sortie.shift();return {t,m:meshItem(t)};}
  return null;}
// plusieurs bras vident la même machine : celui qui a pris le plus récemment laisse passer les autres
function passeSonTour(a,c){const t=c.nb>0?c.sorte:c.sortie[0];return bras.some(o=>o!=a&&o.phase=='attend'&&!o.attend&&(o.pris||0)<(a.pris||0)&&cible(o,'ar')==c&&(q=>q&&accepte(q,t)&&(q.type!='tapis'||libreSur(q)))(cible(o,'av')));}
function libreSur(b){return !b.items.some(i=>Math.abs(i.p-.5)<ECART);}
function deposer(a,it){const dst=cible(a,'av');if(!dst)return false;
  if(dst.type=='tapis'){if(!libreSur(dst))return false;it.p=.5;it.e=opp(dst.d);posItem(dst,it,_v);it.dec=it.m.position.clone().sub(_v);it.dt=1;dst.items.push(it);return true;}   // l'écart entre la pince et le tapis se résorbe en douceur
  const T=TYPES[dst.t];if(!accepte(dst,it.t)&&!(T.ascenseur&&surplus(it.t)))return false;oteItem(it.m);if(T.entrepot||T.port||T.ascenseur)recoit(dst,it.t);else if(T.tampon){dst.sorte=it.t;dst.nb=(dst.nb||0)+1;}else dst.stock[it.t]=(dst.stock[it.t]||0)+1;if(!T.entrepot)note(dst,'e'+it.t,1);return true;}
const _pa=new THREE.Vector3(),_pb=new THREE.Vector3();
function majBras(dt,vit){
  for(const a of bras){if(a.attend)continue;a.t+=dt*vit*REG.bras;const PO=posesBras(a),HT=PO.haut;let pose=HT,yaw=a.yaw,ouv=a.ouv;
    const swing=.42,desc=.2;
    if(a.phase=='attend'){yaw=Math.PI;pose=HT;const it=vit>0&&prendre(a);if(it){a.porte=it;a.phase='prise';a.t=0;a.src=cible(a,'ar').type;}}
    if(a.phase=='prise'){const k=Math.min(1,a.t/desc);const bas=(a.src=='tapis'?PO.ta:PO.ba)[0];pose=mix(HT,bas,Math.sin(k*Math.PI));ouv=1-k;if(a.t>=desc){a.phase='va';a.t=0;}}
    if(a.phase=='va'){const k=lisse(Math.min(1,a.t/swing));yaw=Math.PI*(1-k);pose=HT;ouv=0;if(a.t>=swing){a.phase='pose';a.t=0;}}
    if(a.phase=='pose'){const dst=cible(a,'av');const bas=(dst&&dst.type=='tapis'?PO.ta:PO.ba)[1];yaw=0;const k=Math.min(1,a.t/desc);pose=mix(HT,bas,Math.min(1,k*2));ouv=0;
      if(a.t>=desc){if(dst&&deposer(a,a.porte)){a.porte=null;a.phase='revient';a.t=0;}else{a.t=desc;}}}
    if(a.phase=='revient'){const k=lisse(Math.min(1,a.t/swing));yaw=Math.PI*k;pose=mix(PO.ba[1],HT,Math.min(1,k*3));ouv=k;if(a.t>=swing){a.phase='attend';a.t=0;}}
    a.A.rotation.y=yaw;a.B.rotation.x=pose[0];a.D.rotation.x=pose[1];
    a.cA.position.x=.2+.12*ouv;a.cB.position.x=-(.2+.12*ouv);
    if(a.porte){a.cA.localToWorld(_pa.set(0,.34,0));a.cB.localToWorld(_pb.set(0,.34,0));_pa.add(_pb).multiplyScalar(.5);a.porte.m.position.copy(_pa);a.porte.m.rotation.set(0,a.obj.rotation.y+yaw,0);}
  }}
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
const lisse=k=>k*k*(3-2*k);

// ---------------------------------------------------------------- chantiers : les drones livrent, le bâtiment monte à mesure
const chantiers=[],PLANS=[];   // PLANS : petits éléments à payer (tapis, bras, poteaux), posés dès que le hangar peut
function chantier(b){const g=new THREE.Group(),[w,h]=[b.w,b.h];
  const dl=new THREE.Mesh(new THREE.BoxGeometry(w-.1,.06,h-.1),new THREE.MeshStandardMaterial({color:0x7c766c,roughness:1}));dl.position.y=.03;dl.receiveShadow=true;g.add(dl);
  for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]]){const p=clone('rd:construction-cone');const pb=boite(p);p.scale.multiplyScalar(.35/(pb.max.x-pb.min.x));p.position.set((i-.5)*(w-.3),0,(j-.5)*(h-.3));g.add(p);}
  // l'hologramme du bâtiment fini
  b.obj.updateMatrixWorld(true);const ho=new THREE.Group();b.obj.traverse(n=>{if(!n.isMesh||n.material.transparent)return;const m=new THREE.Mesh(n.geometry,MAT_PLAN);m.matrixAutoUpdate=false;m.matrix.copy(n.matrixWorld);ho.add(m);});S.add(ho);b.holo=ho;
  g.position.set(b.x+w/2,0,b.z+h/2);S.add(g);b.chantier=g;b.obj.position.y=-b.haut-.05;chantiers.push(b);}
const somme=o=>Object.values(o).reduce((a,b)=>a+b,0);
const fractionRecue=b=>somme(b.cout)?somme(b.recu)/somme(b.cout):1;
function majChantiers(dt){
  for(const b of chantiers){const vise=fractionRecue(b);b.montee=Math.min(vise,b.montee+dt/(b.w*b.h>30?5:3));
    b.obj.position.y=(-b.haut-.05)*(1-lisse(b.montee))+HPAD()*lisse(b.montee);
    if(b.montee>=1){b.pret=true;finChantier(b);dalle(b);RSALE=true;}}
  for(let i=chantiers.length-1;i>=0;i--)if(chantiers[i].pret)chantiers.splice(i,1);
  let n=0;for(let i=0;i<PLANS.length&&n<2;i++){const q=PLANS[i];if(!paye(q.cout))continue;n++;PLANS.splice(i--,1);pretPlan(q.o);}}
function finChantier(b){if(b.chantier)S.remove(b.chantier);if(b.holo)S.remove(b.holo);b.chantier=b.holo=null;}
function pretPlan(o){for(const q of [o,o.vers]){if(!q)continue;q.attend=false;if(q.type=='bat'){q.pret=true;plan(q.obj,0);pop(q.obj);RSALE=true;}else if(q.type=='bras')plan(q.obj,0);else if(q.noeud)plan(q.obj,0);else TSALE=true;}}

// ---------------------------------------------------------------- drones de construction : un hangar, trois drones, aucune limite de portée
const REG={vol:11,charge:16,bras:1},cadBras=()=>REG.bras<1.5?45:REG.bras<2?65:90;   // pièces par minute mesurées, tapis chargé   // vitesse de vol et pièces par voyage (améliorées par la recherche)
// ce qu'un drone peut emporter maintenant pour un chantier ; le stock est pris au départ
function prendCharge(c){let place=REG.charge;const l={};for(const m in c.cout){const n=Math.min(place,c.cout[m]-(c.recu[m]||0)-(c.route[m]||0),Math.floor(P.stock[m]||0));if(n>0){l[m]=n;place-=n;}}
  if(place==REG.charge)return null;for(const m in l){P.stock[m]-=l[m];c.route[m]=(c.route[m]||0)+l[m];}return l;}
function majDrones(dt){for(const b of bats){const u=b.obj.userData;if(!u.rideaux||!b.pret)continue;
  const cx=b.x+b.w/2,cz=b.z+b.h/2,fx=DX[b.d],fz=DZ[b.d],pt=(co,av,y)=>new THREE.Vector3(cx+fx*av+fz*co,y,cz+fz*av-fx*co);
  const cap=Math.atan2(fx,fz)+Math.PI,n=Math.min(u.pile.length,Math.ceil(somme(P.stock)/40));u.pile.forEach((g,i)=>g.visible=i<n);
  if(!b.drones)b.drones=PADS.map((co,i)=>{const gg=new THREE.Group();S.add(gg);const caisse=pose('fk:box-large',.7,.7,0,0,0);caisse.visible=false;S.add(caisse);const base=pt(co,2.5,.3);gg.position.copy(base);gg.rotation.y=cap;const d={o:gg,role:'dBat',caisse,base,co,i,porte:u.rideaux[i].g.position.x,etat:'pose',t:i*.5,v:0};habilleDrone(d);return d;});
  for(const d of b.drones){const p=d.o.position,r=u.rideaux[d.i];d.t-=dt;let ouvre=0;const vole=(but,vm)=>voleVers(d,but,vm,dt),V=REG.vol;
    if(d.etat=='pose'){tourneVers(d.o,cap,3,dt);if(d.t<=0){d.t=.4;for(const c of chantiers){const l=prendCharge(c);if(l){d.lot=l;d.but=c;d.etat='charge';d.t=2;break;}}}}
    else if(d.etat=='charge'){ouvre=d.t>.5?1:0;vole({x:d.base.x,y:1.35,z:d.base.z},1.6);const e=lisse(Math.max(0,Math.min(1,(1.7-d.t)/1.4)));   // le drone se soulève, la caisse glisse dessous
      d.caisse.visible=d.t<1.8;d.caisse.scale.setScalar(1);d.caisse.position.copy(pt(d.porte+(d.co-d.porte)*e,-.1+2.6*e,.06+.24*lisse(Math.min(1,e*2.5))));d.caisse.rotation.y=cap;if(d.t<=0){d.etat='monte';d.v=0;}}
    else{const c=d.but,vivant=bats.includes(c),bx_=c.x+c.w/2,bz=c.z+c.h/2,hy=c.haut+1.9,alt=Math.max(7,hy+.6)+d.i*.8;
      if(d.lot&&!vivant){for(const m in d.lot)P.stock[m]=(P.stock[m]||0)+d.lot[m];d.lot=null;d.caisse.visible=false;d.etat='rentre';}   // chantier annulé : la caisse revient au stock
      if(d.etat=='monte'){if(vole({x:d.base.x,y:alt,z:d.base.z},5))d.etat='va';}
      else if(d.etat=='va'){if(vole({x:bx_,y:alt,z:bz},V))d.etat='descend';}
      else if(d.etat=='descend'){if(vole({x:bx_,y:hy,z:bz},3)){d.etat='livre';d.t=.9;}}
      else if(d.etat=='livre'){if(d.t<=0){for(const m in d.lot){c.recu[m]=(c.recu[m]||0)+d.lot[m];c.route[m]-=d.lot[m];}d.lot=null;d.caisse.visible=false;d.etat='remonte';}}
      else if(d.etat=='remonte'){if(vole({x:bx_,y:alt,z:bz},5))d.etat='rentre';}
      else if(d.etat=='rentre'){if(vole({x:d.base.x,y:alt,z:d.base.z},V))d.etat='atterrit';}
      else if(d.etat=='atterrit'){tourneVers(d.o,cap,3,dt);if(vole(d.base,3)){d.etat='pose';d.t=.3;}}
      if(d.caisse.visible){const l=d.etat=='livre'?1-d.t/.9:0;d.caisse.position.set(p.x,p.y-.42-l*1.3,p.z);d.caisse.rotation.y=d.o.rotation.y;d.caisse.scale.setScalar(Math.max(.05,1-l*.95));}}
    animeDrone(d,dt);r.o+=Math.max(-2.2*dt,Math.min(2.2*dt,ouvre-r.o));r.g.scale.y=1-.9*lisse(r.o);}}}

// ---------------------------------------------------------------- fumée
const FUM=[];let texFum;
function prepareFumee(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,2,32,32,30);
  r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.6,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
  texFum=new THREE.CanvasTexture(c);
  for(let i=0;i<380;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texFum,transparent:true,depthWrite:false,opacity:0}));s.visible=false;S.add(s);FUM.push({s,v:0});}}
let iFum=0;
function emet(p,col,taille){if(muet)return;const f=FUM[iFum++%FUM.length];f.s.position.copy(p);f.s.visible=true;f.age=0;f.vie=3+rnd()*1.5;f.taille=taille||.6;f.s.material.color.set(col);
  f.vx=.35+rnd()*.25;f.vz=-.15+rnd()*.3;f.vy=.8+rnd()*.4;}
function majFumee(dt){for(const f of FUM){if(!f.s.visible)continue;f.age+=dt;const k=f.age/f.vie;if(k>=1){f.s.visible=false;continue;}
  f.s.position.x+=f.vx*dt;f.s.position.y+=f.vy*dt*(1-k*.6);f.s.position.z+=f.vz*dt;const t=f.taille*(1+k*2.6);f.s.scale.set(t,t,1);f.s.material.opacity=.55*(1-k)*Math.min(1,k*6);}}

// ---------------------------------------------------------------- courant : les poteaux se relient entre eux à 12 cases et servent ce qui est à 6 cases
let temps=0,RSALE=true;const RESEAUX=[],LIEN=12,DESSERT=6,PORTEUR={poteau:12,pylone:30};let energie={offre:0,demande:0,k:1},COURANT_LIBRE=false;const FILS_G=new THREE.Group();S.add(FILS_G);
const KW={foreuse:3,fonderie:4,asm1:4,cim:4,lab:4},SOURCE={eol:5,solaire:9};
const BONUS={eol:1,foreuse:1,cap:0,meteo:1,releve:1,relais:1,horloge:1,veille:1};   // récompenses des contrats
const estPoteau=b=>!!PORTEUR[b.t],centreP=b=>[b.x+b.w/2,b.z+b.h/2],ecartP=(b,p)=>ecart(b,...centreP(p)),portee2=(a,b)=>Math.min(PORTEUR[a.t],PORTEUR[b.t]);   // un pylône relie un autre pylône à 30 cases, un poteau à 12
const ecart=(b,x,z)=>Math.hypot(Math.max(b.x-x,0,x-b.x-b.w),Math.max(b.z-z,0,z-b.z-b.h));
// deux emprises collées, ou séparées d'une case au plus
const colles=(a,b)=>Math.max(a.x-b.x-b.w,b.x-a.x-a.w)<=1&&Math.max(a.z-b.z-b.h,b.z-a.z-a.h)<=1;
// Un seul réseau par ensemble relié : poteau à poteau (12 cases), poteau à tout ce qu'il dessert (6 cases), et source à ce qui la touche.
function majReseaux(){if(!RSALE)return;RSALE=false;ESALE=true;const V=bats.filter(b=>b.pret&&(estPoteau(b)||KW[b.t]||SOURCE[b.t])),L=V.filter(estPoteau);for(const c of [...FILS_G.children]){FILS_G.remove(c);c.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  const f=new Map(V.map(b=>[b,b])),rac=a=>{while(f.get(a)!=a)a=f.get(a);return a;},unit=(a,b)=>{a=rac(a);b=rac(b);if(a==b)return false;f.set(a,b);return true;};
  const E=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const [ax,az]=centreP(L[i]),[bx_,bz]=centreP(L[j]),d=Math.hypot(ax-bx_,az-bz);if(d<=portee2(L[i],L[j]))E.push([d,L[i],L[j]]);}E.sort((a,b)=>a[0]-b[0]);
  const T=[],dirs=new Map(L.map(b=>[b,[0,0]]));for(const [,A,B] of E){if(!unit(A,B))continue;T.push([A,B]);const ca=centreP(A),cb=centreP(B),a=2*Math.atan2(cb[1]-ca[1],cb[0]-ca[0]);for(const q of [A,B]){const v=dirs.get(q);v[0]+=Math.cos(a);v[1]+=Math.sin(a);}}
  // la traverse de chaque poteau se tourne en travers de la direction moyenne de ses câbles ; un câble part toujours d'un isolateur
  const tours=[Math.PI,Math.PI/2,0,-Math.PI/2];for(const b of L){const [c,s]=dirs.get(b),g=c||s?-(Math.atan2(s,c)/2+Math.PI/2):b.obj.rotation.y+tours[b.d];b.ux=[Math.cos(g),-Math.sin(g)];b.obj.rotation.y=g-tours[b.d];}
  const q=new THREE.Group(),iso=(b,l)=>{const [x,z]=centreP(b);return [x+b.ux[0]*l,z+b.ux[1]*l];},dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(const [A,B] of T){const s=dist(iso(A,.5),iso(B,.5))+dist(iso(A,-.5),iso(B,-.5))<=dist(iso(A,.5),iso(B,-.5))+dist(iso(A,-.5),iso(B,.5))?1:-1;
    if(A.t==B.t)for(const [y,l] of A.t=='pylone'?FILS_PY:FILS)cable(iso(A,l),iso(B,l*s),y,A.t=='pylone'?.026:.018,q);
    else{const h=A.t=='pylone';for(const l of [-.5,.5]){const p=l*3;cable(iso(A,h?p:l),iso(B,(h?l:p)*s),h?FILS_PY[0][0]:FILS[0][0],.02,q,h?FILS[0][0]:FILS_PY[0][0]);}}}
  if(q.children.length){soude(q);FILS_G.add(q);}
  for(const b of V){if(!estPoteau(b))for(const p of L)if(ecartP(b,p)<=DESSERT)unit(b,p);}
  const Q=V.filter(b=>SOURCE[b.t]);for(const a of Q)for(const b of V)if(a!=b&&!estPoteau(b)&&colles(a,b))unit(a,b);
  RESEAUX.length=0;const par=new Map();for(const b of bats)b.net=null;for(const b of V){const k=rac(b);let n=par.get(k);if(!n)par.set(k,n={offre:0,demande:0,k:0,nb:0,src:0});n.nb++;if(SOURCE[b.t])n.src++;b.net=n;}
  for(const b of V)if(KW[b.t]&&b.net.nb==1)b.net=null;RESEAUX.push(...par.values());COUV_SALE=true;}
let COUV_SALE=false;
// ---------------------------------------------------------------- production
const FLUX_T={};   // par ressource : pièces faites et consommées, par tranches de 5 s
// compteurs d'une machine : pièces reçues ('e' + type), faites ('p'), sorties d'une aire ('s'), par tranches de 5 s
function note(b,k,n){const i=Math.floor(temps/5);b.fx=b.fx||{};const F=b.fx[k]=b.fx[k]||[];let e=F[F.length-1];if(!e||e[0]!=i){F.push(e=[i,0]);if(F.length>13)F.shift();}e[1]+=n;if(b.fx0==null)b.fx0=i;}
function debitBat(b,k){const i=Math.floor(temps/5);if(b.fx0==null)return 0;const n=Math.max(1,Math.min(12,i-b.fx0));let q=0;for(const e of (b.fx||{})[k]||[])if(e[0]<i&&e[0]>=i-n)q+=e[1];return q*12/n;}
function compteFlux(t,n,sens){const i=Math.floor(temps/5),F=FLUX_T[t]=FLUX_T[t]||[];let e=F[F.length-1];if(!e||e.i!=i){F.push(e={i,p:0,c:0,h:0,l:0});if(F.length>13)F.shift();}e[sens]+=n;if(sens=='p')P.fait[t]=(P.fait[t]||0)+n;}
function parMinute(t,sens){const i=Math.floor(temps/5),n=Math.max(2,Math.min(12,i-(P.debut||0)));let q=0;for(const e of FLUX_T[t]||[])if(e.i<i&&e.i>=i-n)q+=e[sens];return q*12/n;}
function majBats(dt){majReseaux();for(const r of RESEAUX)r.offre=r.demande=0;
  for(const b of bats){if(!b.pret||!b.net)continue;if(b.t=='eol')b.net.offre+=(SOURCE.eol+Math.sin(temps*.3+b.x)*.4)*BONUS.eol*BONUS.meteo;else if(b.t=='solaire')b.net.offre+=SOURCE.solaire*BONUS.meteo;else if(TYPES[b.t].centrale)b.net.offre+=b.feu>0?SOURCE[b.t]:0;else if(KW[b.t])b.net.demande+=(b.actif||b.t=='foreuse'?KW[b.t]:.8)*BONUS.veille;}
  majEau(dt);
  energie={offre:0,demande:0,k:1};for(const r of RESEAUX){if(COURANT_LIBRE)r.offre=Math.max(r.offre,r.demande+1);r.k=r.offre<=0?0:Math.min(1,r.offre/Math.max(.01,r.demande));energie.offre+=r.offre;energie.demande+=r.demande;}energie.k=energie.demande?Math.min(1,energie.offre/energie.demande):1;
  for(const b of bats){const T=TYPES[b.t],u=b.obj.userData;if(!b.pret){b.icone.visible=!T.nu&&attendMateriel(b);if(b.icone.visible){b.icone.material.map=ICT.attend;b.icone.position.y=b.haut+.7+Math.sin(temps*3)*.08;}continue;}if(T.nu){b.icone.visible=false;continue;}
    const Q=recDe(b);let manque='';b.k=KW[b.t]?(b.net?b.net.k:0):1;const k=b.k;
    if(u.pales)u.pales.rotation.x-=dt*2.2;if(T.centrale)manque=majCentrale(b,dt);else if(SOURCE[b.t])b.actif=true;if(b.t=='pompe'&&!b.rEau)manque='conduite';
    if(T.foreuse){const [x,z]=caseSortie(b),q=tapis.get(cle(x,z)),tp=q&&!q.attend?q:null;b.actif=!!tp&&k>.05;if(!tp)manque='sortie';
      if(b.actif){b.prog+=dt*k/2*BONUS.foreuse;if(b.prog>=1){if(placeSurTapis(tp,b.minerai,.15,opp(b.d)==tp.d?opp(tp.d):opp(b.d))){b.prog=0;compteFlux(b.minerai,1,'p');note(b,'p',1);}else{b.prog=1;b.actif=false;manque='plein';}}}
      if(b.actif&&rnd()<dt*2){const p=b.obj.position.clone();p.y=.25;p.x+=(rnd()-.5)*b.w;p.z+=(rnd()-.5)*b.h;emet(p,'#a89878',.4);}}
    if(Q.entrees){const ok=Object.entries(Q.entrees).every(([t,n])=>(b.stock[t]||0)>=n);
      if(b.sortie.length>=4){b.actif=false;manque='plein';}
      else if(b.prog>0||ok){if(k>.05){if(b.prog==0)for(const [t,n] of Object.entries(Q.entrees)){b.stock[t]-=n;compteFlux(t,n,'c');}b.prog+=dt*k/Q.duree;}b.actif=k>.05;
        if(b.prog>=1){b.prog=0;b.cycles=(b.cycles||0)+1;const n=(Q.n||1)+enPlus(b,((b.t=='fonderie'?BONUS.releve:b.t=='asm2'?BONUS.horloge:1)-1)*(Q.n||1));for(let i=0;i<n;i++)b.sortie.push(Q.sortie);compteFlux(Q.sortie,n,'p');note(b,'p',n);}}
      else{b.actif=false;manque=Object.entries(Q.entrees).filter(([t,n])=>(b.stock[t]||0)<n).map(e=>e[0])[0];}}
    if(T.labo){const R_=P.rech;if(!R_.cours){b.actif=false;manque='recherche';}else{const pq=b.prog>0?b.paq||'paquet1':choisitPaquet(b);if(pq){if(k>.05){if(b.prog==0){b.paq=pq;b.stock[pq]--;compteFlux(pq,1,'c');}b.prog+=dt*k/4*BONUS.labo;}b.actif=k>.05;if(b.prog>=1){b.prog=0;note(b,'p',1);if(!paquetEtudie(pq))b.stock[pq]=(b.stock[pq]||0)+1;else for(let i=enPlus(P.sat,BONUS.relais-1);i>0;i--)paquetEtudie(pq);}}else{b.actif=false;manque=Object.keys(resteRech())[0]||'paquet1';}}}
    b.manque=KW[b.t]&&!b.net?'poteau':KW[b.t]&&k<=.05?'courant':manque;
    const m=b.manque,ic=!m?(KW[b.t]&&k<.6?ICT.energie:null):m=='poteau'?ICT.prise:m=='courant'?ICT.energie:m=='plein'?(vue.dist<60?ICT.plein:null):m=='sortie'?ICT.manque:ICT.manque;
    b.icone.visible=!!ic;if(ic){b.icone.material.map=ic;const e=tailleIcone();b.icone.scale.set(e,e,1);}b.icone.position.y=b.haut+.7+Math.sin(temps*3)*.08;if(T.tampon){b.actif=!!(b.nb&&(debitBat(b,'s')||debitBat(b,'e'+b.sorte)));majTas(b);}}
  if(rnd()<dt*4&&sources.length){const s=sources[Math.floor(rnd()*sources.length)];emet(s.clone(),'#f2f4f6',.5);}}
// aire de stockage : la ressource gardée s'y empile vraiment, 60 places pour 200 pièces
function majTas(b){const n=Math.ceil((b.nb||0)/200*60);b.tas=b.tas||[];if(b.tas.length&&b.tas[0].t!=b.sorte)videTas(b);while(b.tas.length>n)oteItem(b.tas.pop());
  while(b.tas.length<n){const i=b.tas.length,m=meshItem(b.sorte),e=i%20,et=Math.floor(i/20),l=b.d%2,u=(e%5-2)*.8,v=(Math.floor(e/5)-1.5)*.68,h={plaque:.2,lingot:.42,engrenage:.4}[b.sorte]||.5;m.scale.setScalar(2.05);m.position.set(b.x+b.w/2+(l?v:u),.3+et*h,b.z+b.h/2+(l?u:v));m.rotation.set(0,(l?Math.PI/2:0)+((i*7)%5-2)*.05,0);b.tas.push(m);}}
const videTas=b=>{for(const m of b.tas||[])oteItem(m);b.tas=[];};
// un chantier attend-il une matière que le hangar n'a pas ?
const attendMateriel=b=>Object.keys(b.cout).some(m=>b.cout[m]-(b.recu[m]||0)-(b.route[m]||0)>0&&(P.stock[m]||0)<1);

// ---------------------------------------------------------------- animations ajoutées aux modèles de Kenney
// Détache d'un modèle le morceau (volume non relié au reste) dont le centre est en c : il devient un maillage à part, centré sur lui-même.
function detache(k,c,nom){let cible=null;MOD[k].traverse(o=>{if(!o.isMesh||cible)return;const P=o.geometry.attributes.position,I=[...o.geometry.index.array];
    const num={},id=[],f=[];for(let i=0;i<P.count;i++){const q=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*2000)).join();if(!(q in num)){num[q]=f.length;f.push(f.length);}id[i]=num[q];}
    const rac=a=>{while(f[a]!=a)a=f[a]=f[f[a]];return a;};
    for(let i=0;i<I.length;i+=3){f[rac(id[I[i]])]=rac(id[I[i+1]]);f[rac(id[I[i+1]])]=rac(id[I[i+2]]);}
    const G={};I.forEach(i=>{const g=rac(id[i]);(G[g]=G[g]||{b:new THREE.Box3(),i:[]});G[g].b.expandByPoint(new THREE.Vector3().fromBufferAttribute(P,i));G[g].i.push(i);});
    for(const g of Object.values(G))if(g.b.getCenter(new THREE.Vector3()).distanceTo(c)<.012&&g.i.length>=150){cible={o,g,reste:Object.values(G).filter(x=>x!=g).flatMap(x=>x.i)};break;}});
  if(!cible){console.error('morceau introuvable',k,nom);return;}
  const {o,g,reste}=cible,ce=g.b.getCenter(new THREE.Vector3());const geo=o.geometry.clone();geo.setIndex(g.i);geo.translate(-ce.x,-ce.y,-ce.z);o.geometry=o.geometry.clone();o.geometry.setIndex(reste);
  const m=new THREE.Mesh(geo,o.material);m.name=nom;m.castShadow=m.receiveShadow=true;m.position.copy(ce);o.parent.add(m);return m;}
let TEX_BAIN,TEX_HALO;
function prepareAnims(){
  const rad=(st)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);st.forEach(([p,v])=>q.addColorStop(p,v));g.fillStyle=q;g.fillRect(0,0,64,64);const x=new THREE.CanvasTexture(c);x.encoding=THREE.sRGBEncoding;return x;};
  TEX_BAIN=rad([[0,'#fff6c8'],[.45,'#ffc04a'],[.8,'#ff7a1c'],[1,'#c43c08']]);TEX_HALO=rad([[0,'rgba(255,170,70,.85)'],[.35,'rgba(255,120,30,.35)'],[1,'rgba(255,90,10,0)']]);
  for(let i=0;i<48;i++){const e=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,color:0xffe0a0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));e.visible=false;e.scale.set(.2,.2,1);S.add(e);ETIN.push({s:e,v:new THREE.Vector3(),t:0});}}
const ETIN=[];let iEt=0;
function etincelle(p){if(muet)return;const e=ETIN[iEt++%ETIN.length];e.s.visible=true;e.s.position.copy(p);e.t=.7+rnd()*.5;const a=rnd()*6.3,v=.5+rnd()*1.1;e.v.set(Math.cos(a)*v,2.4+rnd()*1.6,Math.sin(a)*v);}
// ce que chaque exemplaire a en propre (appelé à la création du bâtiment)
function equipe(k,c,anim){
  if(k=='ci:building-c')c.traverse(o=>{if(o.isMesh&&/specular/.test(o.material.name)){o.material=o.material.clone();o.material.emissive.set(0xffa030);o.material.emissiveIntensity=0;(anim.vitres=anim.vitres||[]).push(o.material);}});
  if(k=='ci:building-c'){let par=null;c.traverse(o=>{if(o.isMesh&&!par)par=o.parent;});   // la tour carrée devient le creuset
    const b=new THREE.Mesh(new THREE.PlaneGeometry(.32,.32),new THREE.MeshBasicMaterial({map:TEX_BAIN,color:0x2a1c18}));b.rotation.x=-Math.PI/2;b.position.set(-.03,.915,-.11);par.add(b);anim.bain=b;
    const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));h.position.set(-.03,1.0,-.11);h.scale.set(.9,.9,1);par.add(h);anim.halo=h;
    anim.cheminees=[.17,-.18].map(z=>{const o=new THREE.Object3D();o.position.set(.34,1.27,z);par.add(o);return o;});}
}
const FROID=new THREE.Color(0x2a1c18),CHAUD=new THREE.Color(0xffffff),_q=new THREE.Vector3();
function majAnims(dt){majBulles(dt);
  for(const b of bats){const u=b.obj.userData,k=b.k;if(!b.pret)continue;
    if(u.vie||u.tambour||u.bain||u.vitres){b.regime=(b.regime||0)+((b.actif||b.t=='batt'?k:0)-(b.regime||0))*Math.min(1,dt*2.2);const g=b.regime;
      if(b.vitrine)b.pv=((b.pv==null?(b.x*.37)%1:b.pv)+dt*g/9)%1;const pr=b.vitrine?b.pv:TYPES[b.t].centrale?(b.feu>0?1-b.feu/10:0):b.prog;
      if(u.vie)for(const f of u.vie)f(dt,g,b,pr);
      if(u.fum&&g>.05)for(const [o,c,t,n] of u.fum)if(rnd()<dt*n*g)emet(o.getWorldPosition(new THREE.Vector3()),c,t);   // inertie : la machine se lance et ralentit
      if(u.tambour)u.tambour.rotation.x+=dt*g*2.6;
      if(u.vitres)for(const m of u.vitres){m.emissiveIntensity=g*.7;m.color.setRGB(1-g*.4,1-g*.6,1-g*.85);}
      if(u.bain){const ch=Math.max(0,Math.min(1,g*(.45+.55*b.prog)));   // le métal chauffe pendant la fonte, puis la coulée part
        u.bain.material.color.copy(FROID).lerp(CHAUD,ch);u.halo.material.opacity=ch*.95;const t=.75+ch*.45;u.halo.scale.set(t,t,1);
        if(b.actif&&rnd()<dt*2*g)for(const c of u.cheminees)emet(c.getWorldPosition(new THREE.Vector3()),'#d9d6d0',.35);
        if((b.cycles||0)!=(b.vus||0)){b.vus=b.cycles;for(const c of u.cheminees)for(let i=0;i<4;i++){const p=c.getWorldPosition(new THREE.Vector3());p.y+=i*.16;emet(p,'#f1ede6',.6);}
          u.halo.getWorldPosition(_q);for(let i=0;i<9;i++)etincelle(_q);}}}
    if(u.gruesPort)majPort(b,u,dt);if(u.cabines)majAscenseur(b,u,dt);if(u.foret)majForeuse(b,u,dt);}
  for(const e of ETIN){if(!e.s.visible)continue;e.t-=dt;if(e.t<=0){e.s.visible=false;continue;}e.v.y-=7*dt;e.s.position.addScaledVector(e.v,dt);e.s.material.opacity=Math.min(1,e.t*2.5);}}
// ---------------------------------------------------------------- bâtiments assemblés avec plusieurs modèles
const mat3=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.85},o||{}));
function pose(k,w,h,x,y,z,ry){const c=clone(k);if(ry)c.rotation.y=ry;const g=ajuste(c,w,h,1);g.position.set(x,y,z);return g;}
// la palette de Kenney est une petite image de couleurs : on en fabrique des variantes (gris-violet -> couleur voulue)
const TEINTES={};
function teinte(o,col){o.traverse(m=>{if(!m.isMesh||!m.material.map)return;const k=m.material.uuid+col;
  if(!TEINTES[k]){const im=m.material.map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height),n=parseInt(col.slice(1),16),R0=n>>16,G0=n>>8&255,B0=n&255;
    for(let i=0;i<d.data.length;i+=4){const a=d.data[i],b=d.data[i+1],e=d.data[i+2];if(e>a&&e>b&&e-a<60&&e>120){const l=Math.min(1.25,e/165);d.data[i]=Math.min(255,R0*l);d.data[i+1]=Math.min(255,G0*l);d.data[i+2]=Math.min(255,B0*l);}
      else if(a>200&&b<140&&e<90){d.data[i]=236;d.data[i+1]=232;d.data[i+2]=222;}}   // la tête orange passe au blanc
    g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.flipY=m.material.map.flipY;const M=m.material.clone();M.map=t;TEINTES[k]=M;}
  m.material=TEINTES[k];});return o;}
const PADS=[-2.6,0,2.6],PLACES=[];for(let y=0;y<3;y++)for(let j=0;j<4;j++)for(let i=0;i<2;i++)PLACES.push([-3.45+i*1.0,y*.55,-3.35+j*.98]);
const DECK=2.62;   // hauteur du pont d'envol des tours logistiques
// la tête de la tour : la station à anneau (tetes11.js) ; nu : sans cabines ni navette, pour l'icône
function modeleTete(nu){return TETES.lisse(nu);}
const EQUIPE_BAT={
  separ(o){o.add(modeleNoeud('separ'));},fusion_t(o){o.add(modeleNoeud('fusion_t'));},
  // foreuse : un trépan d'engrenages empilés qui descend dans le gisement en tournant, sous un chevalement
  foreuse(o,anim){const X=-.45,Z=-.45,gris=mat3(0x5b5f78);
    const trou=new THREE.Mesh(new THREE.CircleGeometry(.92,14),mat3(0x1d1713));trou.rotation.x=-Math.PI/2;trou.position.set(X,.03,Z);o.add(trou);
    const bord=new THREE.Mesh(new THREE.TorusGeometry(.95,.1,5,14),mat3(0x8d8a86));bord.rotation.x=Math.PI/2;bord.position.set(X,.05,Z);bord.castShadow=true;o.add(bord);
    o.add(pose('sk:structure_detailed',2.7,2.7,X,0,Z));
    const tete=new THREE.Group();tete.position.set(X,0,Z);o.add(tete);const rot=new THREE.Group();tete.add(rot);
    const arbre=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,2.6,8),gris);arbre.position.y=2.1;arbre.castShadow=true;rot.add(arbre);
    for(let i=0;i<6;i++){const c=clone('fk:cog-c'),t=.45+i*.24;c.scale.set(t,1.1,t);c.position.y=.14+i*.24;c.rotation.y=i*.32;c.traverse(m=>{if(m.isMesh)m.material=i%2?mat3(0xf0a83a):mat3(0x9ea3b8);});rot.add(c);}
    const moteur=new THREE.Mesh(new THREE.BoxGeometry(.8,.5,.8),mat3(0xf0a83a));moteur.position.y=2.95;moteur.castShadow=true;tete.add(moteur);
    const capot=new THREE.Mesh(new THREE.BoxGeometry(.5,.18,.5),gris);capot.position.y=3.28;tete.add(capot);
    for(const x of [-1,1]){const g=new THREE.Mesh(new THREE.BoxGeometry(.12,4.1,.12),gris);g.position.set(X+x*.52,2.05,Z);g.castShadow=true;o.add(g);}
    const lin=new THREE.Mesh(new THREE.BoxGeometry(1.5,.16,.4),mat3(0xe9e9ef));lin.position.set(X,4.12,Z);lin.castShadow=true;o.add(lin);
    o.add(pose('fk:machine-window',1.2,1.35,.5,0,1.12,Math.PI/2));   // le minerai sort sur le tapis, sous l'arche
    bx(o,.75,1.0,.9,1.4,0,-1.2,CO.gris);bx(o,.8,.1,.95,1.4,1.0,-1.2,CO.jaune);for(let i=0;i<3;i++)bx(o,.02,.1,.7,1.785,.25+i*.2,-1.2,CO.noir);
    tuyau(o,[[1.4,.7,-.7],[1.4,1.5,-.4],[.75,2.05,-.4]],.1,CO.lilas);tuyau(o,[[.0,.75,.35],[.35,1.05,.6]],.2,CO.lilas);
    const t=new THREE.Group();t.add(tapisDroit(2,true,false),new THREE.Mesh(geoBande(0,2),MAT_BANDE));t.position.set(.5,0,1.5);o.add(t);{const q=new THREE.Group();q.add(tapisDroit(2,true,false),new THREE.Mesh(geoBande(0,2),MAT_BANDE));q.position.set(.5,0,.5);o.add(q);}
    const feu=pose('fk:warning-traffic',.42,.42,-1.65,0,1.6);o.add(feu);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));h.scale.set(1.3,1.3,1);h.position.set(-1.65,1.72,1.6);o.add(h);const lampe=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),new THREE.MeshBasicMaterial({color:0x4dff88}));lampe.position.copy(h.position);o.add(lampe);
    anim.foret={tete,rot,feu:h.material,lampe:lampe.material};},
  // tour logistique : un silo, un pont d'envol à deux places et un mât avec sa parabole
  tour(o,anim){const p=clone('sk:platform_high'),b=boite(p);p.scale.set(4.9,DECK,4.9);p.position.set(-(b.min.x+b.max.x)/2*4.9,0,-(b.min.z+b.max.z)/2*4.9);o.add(p);
    o.add(pose('sk:structure_closed',2.3,2.3,0,0,0));for(let i=0;i<3;i++)o.add(pose('sk:structure_detailed',1.05,1.05,0,DECK-.1+i*1.04,0));
    const par=pose('sk:satelliteDish',1.5,1.5,0,DECK+3.05,0);o.add(par);anim.parabole=par;
    for(const [x,c] of [[1.68,0xf0a83a],[-1.68,0x4f9be8]]){const a=new THREE.Mesh(new THREE.RingGeometry(.62,.74,20),mat3(c));a.rotation.x=-Math.PI/2;a.position.set(x,DECK+.03,0);a.receiveShadow=true;o.add(a);}
    ['a','b','c'].forEach((k,i)=>o.add(pose('wc:cargo-container-'+k,.62,1.24,[-1.6,-1.6,1.6][i],0,[-.9,.7,.1][i])));
    const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,color:0xff6a50,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));h.position.set(0,DECK+4.6,0);h.scale.set(1.4,1.4,1);o.add(h);anim.feuTour=h.material;},
  // hangar : entrepôt fermé, trois portes, une aire d'envol par drone, et le stock empilé dehors
  depot(o,anim){anim.rideaux=[-.7,1,2.7].map(x=>{const cadre=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.6,.12),mat3(0x4d5064));cadre.position.set(x,.8,.12);cadre.castShadow=true;o.add(cadre);
      const fond=new THREE.Mesh(new THREE.PlaneGeometry(1.24,1.42),mat3(0x17181f));fond.position.set(x,.72,.185);o.add(fond);
      const c=clone('fk:door-wide-closed'),g=new THREE.Group(),b=boite(c);c.scale.set(1.24/(b.max.x-b.min.x),1.42/(b.max.y-b.min.y),1);c.position.set(0,-1.42,-b.max.z);g.add(c);g.position.set(x,1.42,.2);o.add(g);return {g,o:0};});
    // aires d'atterrissage : cercle, balises qui clignotent, borne de charge et son câble
    const by=boite(MOD['sk:platform_small']),hp=(by.max.y-by.min.y)*2.4/(by.max.x-by.min.x);const bal=mprop(0x6fe0ff,{emissive:0x30b0ff,emissiveIntensity:.4});for(const x of [-2.6,0,2.6]){for(const [r,c] of [[.62,CO.jaune],[.3,CO.gris]]){const t=new THREE.Mesh(new THREE.RingGeometry(r-.05,r,26),mc(c));t.rotation.x=-Math.PI/2;t.position.set(x,hp+.012,2.5);o.add(t);}
      for(const u of [-1,1])for(const v of [-1,1])cy(o,.055,.1,x+u*.98,hp-.02,2.5+v*.98,bal,null,8);bx(o,.24,.95,.2,x-1.28,0,1.25,CO.clair);bx(o,.28,.08,.24,x-1.28,.95,1.25,CO.jaune);bx(o,.14,.2,.03,x-1.28,.62,1.36,bal);tuyau(o,[[x-1.28,.45,1.36],[x-1.1,.2,1.55],[x-.98,hp,1.75]],.03,CO.noir);}
    vie(anim,()=>bal.emissiveIntensity=.25+.75*onde(temps,2.4));
    anim.pile=PLACES.map(([x,y,z],i)=>{const g=pose('fk:box-large',.92,.92,x,y,z,(i*7%5-2)*.04);g.visible=false;o.add(g);return g;});},
  // port : trois grues de couleurs différentes qui déplacent chacune un conteneur à l'échelle du navire
  port(o,anim){const K=['a','b','c'],COL=['#e0523f','#4a86d8','#3fae74'];
    // au centre, la grue charge le navire ; les deux autres rangent la cour
    anim.gruesPort=[-8,0,8].map((x,i)=>{const z=i==1?2:-.3,c=teinte(clone('fk:crane'),COL[i]);c.scale.setScalar(1.5);c.position.set(x,0,z);o.add(c);
      const bras=c.getObjectByName('arm'),cable=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1,6),mat3(0x2b2d38));cable.geometry.translate(0,-.5,0);cable.position.set(0,.1,-2.8);bras.add(cable);
      const pince=new THREE.Mesh(new THREE.BoxGeometry(1.1,.14,.5),mat3(0xf0b840));pince.castShadow=true;o.add(pince);
      const charge=pose('wc:cargo-container-'+K[(i+1)%3],1.31,2.62,0,0,0);o.add(charge);return {x,z,mer:i==1,bras,cable,pince,charge,t0:i*5.3};});
    // cour de stockage au fond, marquée au sol
    for(const [x,y,k] of [[-4.2,0,'b'],[-4.2,1,'a'],[4.2,0,'c'],[4.2,1,'b'],[-10.4,0,'c'],[-10.4,1,'c']])o.add(pose('wc:cargo-container-'+k,2.62,1.31,x,y*1.045,-3.1,Math.PI/2));o.add(pose('wc:cargo-container-a',2.62,1.31,-4.2,0,-1.5,Math.PI/2),pose('wc:cargo-container-b',2.62,1.31,4.2,0,-1.5,Math.PI/2));
    // quai : mur, bordure jaune et noire, bollards, défenses
    bx(o,24,1.2,.5,0,-1.25,4.12,CO.fonce);bx(o,24,.2,.34,0,-.02,3.83,CO.beton);for(let i=0;i<24;i++)bx(o,.5,.012,.35,-11.75+i,.18,3.83,i%2?CO.noir:0xf2b632);
    for(let i=0;i<8;i++){const x=-10.5+i*3;cy(o,.13,.3,x,.18,3.8,CO.noir);cy(o,.2,.09,x,.45,3.8,CO.noir);const p=_om(o,new THREE.TorusGeometry(.24,.11,6,12),CO.noir,x+1.5,-.05,4.44);p.position.y=-.02;}
    for(const s of [-.42,.42])bx(o,23.6,.02,.07,0,.002,2.9+s,CO.lilas);bx(o,23,.014,.09,0,.004,1.2,0xf2b632);
    // bureau, mâts d'éclairage, clôture et portail
    bx(o,2.3,1.1,1.9,10.5,0,-2.6,CO.clair);bx(o,2.36,.35,1.96,10.5,0,-2.6,CO.fonce);bx(o,2.5,.12,2.1,10.5,1.1,-2.6,CO.gris);bx(o,1.5,.8,1.3,10.8,1.22,-2.7,CO.bleu);bx(o,1.62,.1,1.42,10.8,2.02,-2.7,CO.gris);for(const x of [10,11])fenetre(o,.6,.4,x,.5,-1.62,0,anim);fenetre(o,1.2,.34,10.8,1.5,-2.03,0,anim);cy(o,.03,1,11.3,2.1,-3,CO.gris);
    for(const x of [-7.3,7.3]){cy(o,.09,4.6,x,0,-3.6,CO.gris,.06);bx(o,1.2,.14,.3,x,4.6,-3.5,CO.gris);for(const s of [-.4,0,.4])bx(o,.26,.06,.3,x+s,4.55,-3.4,mc(0xfff2c0,.8));}
    for(let i=0;i<=16;i++){const x=-11.85+i*1.48;if(Math.abs(x)<1.3)continue;cy(o,.035,.8,x,0,-3.88,CO.gris);if(i<16&&Math.abs(x+1.48)>=1.3)for(const y of [.35,.7])bx(o,1.48,.035,.035,x+.74,y,-3.88,CO.lilas);}for(const s of [-1,1])bx(o,.2,1,.2,s*1.3,0,-3.88,0xf2b632);
    rouleaux(o,2.4,0,-2.75,0,0,.7);o.add(pose('fk:box-large',.55,.55,0,.38,-2.4));},
  // ascenseur : quatre quais dont les caisses montent en cabine, halo de six segments (un par phase)
  site(o,anim){const Y=.57;anim.cabines=[];
    const E=anim.etapes={pieds:[],haut:[],halo:[]};for(let i=0;i<3;i++){const g=pose('sk:structure_diagonal',3.64,3.64,0,i*3.6,0);o.add(g);E.pieds.push(g);}   // pied renforcé
    for(const a of [0,1,2,3]){const q=new THREE.Group();q.rotation.y=a*Math.PI/2;o.add(q);
      for(let i=0;i<4;i++){const p=new THREE.Group();p.position.set(0,Y,6.6-i);p.add(tapisDroit(0,true,i<3));const b=new THREE.Mesh(geoBande(2,0),MAT_BANDE);p.add(b);q.add(p);}
      const rail=new THREE.Mesh(new THREE.BoxGeometry(.16,86,.16),mat3(0x5a5d70));rail.position.set(0,43+Y,2.02);q.add(rail);E.haut.push(rail);
      const cab=pose('sk:monorail_trainBox',1.3,1.5,0,0,2.85);q.add(cab);E.haut.push(cab);const caisse=pose('fk:box-large',.62,.62,0,Y+.42,6.8);q.add(caisse);E.haut.push(caisse);
      anim.cabines.push({cab,caisse,t0:a*5.5});
      // coins du plateau : réserves de chantier
      const k=new THREE.Group();k.rotation.y=a*Math.PI/2;o.add(k);
      if(a==0||a==2){k.add(pose('sk:barrels',1.7,1.7,5.4,Y,6.6),pose('sk:barrels',1.7,1.7,7.3,Y,6.6),pose('fk:box-large',1.1,1.1,5.6,Y,4.6),pose('fk:box-large',1.1,1.1,5.6,Y+.55,4.6,.1),pose('fk:box-large',1.1,1.1,6.8,Y,4.7,.2));}}
    // halo : six segments portés par quatre bras ; ceux des phases livrées sont allumés, celui en cours bat lentement
    const H=9.5;anim.halo6=[];for(let i=0;i<6;i++){const g=new THREE.TorusGeometry(5,.3,6,8,Math.PI/3*.88);const m=new THREE.Mesh(g,mat3(i<1?0xffb23e:0x8b90a6,{emissive:0xff9a20,emissiveIntensity:0,flatShading:true}));m.rotation.set(-Math.PI/2,0,i*Math.PI/3-Math.PI/2);m.position.y=H;m.castShadow=true;o.add(m);anim.halo6.push(m.material);E.halo.push(m);}
    for(let a=0;a<4;a++){const b=new THREE.Mesh(new THREE.BoxGeometry(3.2,.22,.22),mat3(0xe9e9ee));const w=a*Math.PI/2+Math.PI/4;b.position.set(Math.cos(w)*3.5,H,Math.sin(w)*3.5);b.rotation.y=-w;b.castShadow=true;o.add(b);E.halo.push(b);}
    anim.feux=[];for(let i=1;i<9;i++)for(const [x,z] of [[1.8,1.8],[-1.8,-1.8]]){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,color:0xff6a50,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(x,i*10.5,z);m.scale.set(1.5,1.5,1);o.add(m);anim.feux.push(m.material);E.haut.push(m);}
    E.tour=[];for(let i=0;i<5;i++){const g=pose('sk:structure_detailed',3.6,3.6,0,10.8+i*3.55,0);g.visible=false;o.add(g);E.tour.push(g);}
    E.haute=[];for(let i=0;i<5;i++){const g=pose('sk:structure_detailed',3.6,3.6,0,28.55+i*3.55,0);g.userData.y=28.55+i*3.55;E.haute.push(g);}
    const t=modeleTete();t.userData.y=46.3;E.haute.push(t);for(const g of E.haute){g.visible=false;o.add(g);}}};
// aire de stockage de cette maquette : le portique roule au-dessus de la ressource empilée (majTas)
Object.assign(BATIMENTS,{stock(o,anim){for(const z of [-1.72,1.72])bx(o,4.8,.07,.12,0,0,z,CO.fonce);
    bx(o,4.3,.03,2.95,0,.005,0,CO.gris);for(const x of [-2.12,2.12])bx(o,.08,.22,2.9,x,.02,0,CO.jaune);for(const z of [-1.45,1.45])bx(o,4.3,.22,.08,0,.02,z,CO.jaune);const X=[-1.75];
    const pt=grp(o,X[0],0,0);for(const z of [-1.72,1.72]){for(const x of [-.42,.42])bx(pt,.13,2.75,.13,x,.12,z,CO.jaune);bx(pt,1.1,.16,.2,0,.07,z,CO.fonce);}
    // chaque pied porte une traverse, les deux poutres reposent dessus, goussets et boulons aux angles
    for(const s of [-1,1]){bx(pt,1.12,.18,.2,0,2.82,s*1.72,CO.jaune);for(const x of [-.42,.42]){bx(pt,.24,.1,.26,x,2.74,s*1.72,CO.gris);const g=bx(pt,.09,.62,.09,x,2.28,s*1.5,CO.jaune);g.rotation.x=s*.72;for(const q of [-.06,.06])bx(pt,.05,.05,.03,x+q,2.88,s*1.83,CO.fonce);}}
    for(const x of [-.3,.3]){bx(pt,.16,.24,3.9,x,3.0,0,CO.jaune);for(const s of [-1,1])bx(pt,.24,.05,.3,x,2.98,s*1.72,CO.gris);}bx(pt,.9,.24,.5,0,3.24,0,CO.clair);bx(pt,.4,.45,.45,.72,2.45,1.1,CO.bleu);
    const pince=grp(pt),cable=bx(pt,.05,1,.05,0,0,0,CO.noir);bx(pince,1,.1,1.5,0,0,0,CO.fonce);bx(pince,.4,.14,.5,0,.1,0,CO.jaune);
    let tp=0;vie(anim,(dt,g)=>{tp+=dt*g;const c=tp%8,x=1.7*Math.sin(tp*Math.PI/8),y=2.35-.25*Math.max(0,Math.sin(c/8*Math.PI*2));
      pt.position.x=x;pince.position.y=y;cable.scale.y=2.9-y;cable.position.y=y+(2.9-y)/2;});}});
Object.assign(EQUIPE_BAT,BATIMENTS,{pont(o){const m=modelePont(3);m.rotation.y=versD(2);o.add(m);}});
const melange=(a,b,t)=>a+(b-a)*lisse(Math.max(0,Math.min(1,t)));
function majPort(b,u,dt){const k=portActif()?1:0;b.tPort=(b.tPort||0)+dt*k;const R=4.2;
  for(const g of u.gruesPort){const T=16,t=(b.tPort+g.t0)%(2*T),sens=t<T?0:1,p=t%T;const angle=s=>g.mer?(s?0:Math.PI):s?Math.PI-.667:Math.PI+.667,A=angle(sens),B=angle(1-sens),pont_=q=>g.mer&&Math.cos(q)<0?.98:0,ya=pont_(A),yb=pont_(B);
    // 0-3 descend, 3-5.5 remonte chargée, 5.5-9 tourne, 9-11.5 dépose, 11.5-13.5 remonte à vide, puis attend
    const a=melange(A,B,(p-5.5)/3.5),haut=3.4,bas=1.12;let y=p<5.5?(p<3?melange(haut,bas+ya,p/2.6):melange(bas+ya,haut,(p-3)/2.5)):p<9?haut:p<11.5?melange(haut,bas+yb,(p-9)/2.3):melange(bas+yb,haut,(p-11.5)/2);
    g.bras.rotation.y=a;const x=g.x-Math.sin(a)*R,z=g.z-Math.cos(a)*R;g.pince.position.set(x,y,z);g.cable.scale.y=(3.1*1.5+.1-y)/1.5+.05;
    const pris=p>=2.8&&p<11.5;const f=p<2.8?A:B;if(pris)g.charge.position.set(x,Math.max(0,y-bas),z);else g.charge.position.set(g.x-Math.sin(f)*R,p<2.8?ya:yb,g.z-Math.cos(f)*R);}}
// fondations : le pied monte par tiers, puis les bras du halo ; la phase livrée, son segment s'allume et la tour sort de terre
function majAscenseur(b,u,dt){const E=u.etapes,fini=phaseFinie(),p=fini?1:avancePhase();E.pieds.forEach((g,i)=>g.visible=p>=(i+1)*.27);E.halo.forEach(g=>g.visible=p>=.95);for(const g of E.haut)g.visible=false;
  u.halo6[0].emissiveIntensity=fini?.5+.35*Math.sin(temps*1.6):0;
  const no=P.phase.no||0;for(let i=1;i<3;i++){const m=u.halo6[i],ok=i<no||!!P.phase.fin3;m.emissiveIntensity=ok?.5+.35*Math.sin(temps*1.6+i):i==no?avancePhase()*.3:0;if(ok&&!m.livre){m.livre=1;m.color.copy(u.halo6[0].color);}}
  // phase 3 : la tour monte avec les livraisons, la station descend du ciel quand tout y est
  const N=E.haute.length,h=P.phase.fin3?N:no==2?Math.floor(avancePhase()*(N-1)):0;b.tHaute=b.tHaute==null?h:Math.min(h,b.tHaute+dt*.8);
  E.haute.forEach((g,i)=>{const k=Math.max(0,Math.min(1,b.tHaute-i));g.visible=k>0;g.position.y=g.userData.y-(1-lisse(k))*(i<N-1?3.4:-9);});
  b.tTour=!fini?0:b.tTour==null?99:b.tTour+dt;E.tour.forEach((g,i)=>{const k=Math.max(0,Math.min(1,b.tTour/1.6-i));g.visible=k>0;g.position.y=10.8+i*3.55-(1-lisse(k))*3.4;});
  const t=E.haute[N-1];if(t.visible){if(t.userData.vie)t.userData.vie(dt);if(geneTete(b,t))t.visible=false;}}
// vue de près, la station passerait entre la caméra et l'usine : on l'efface tant qu'elle gêne
const _gA=new THREE.Vector3(),_gB=new THREE.Vector3(),_gL=new THREE.Line3();
function geneTete(b,t){if(vue.dist>110||(vue.y||0)>5)return b.gene=false;t.getWorldPosition(_gA);_gL.start.copy(cam.position);_gL.end.set(vue.x,0,vue.z);_gL.closestPointToPoint(_gA,true,_gB);return b.gene=_gB.distanceTo(_gA)<(b.gene?17:14);}
const VERT=new THREE.Color(0x4dff88),ORANGE=new THREE.Color(0xffa030),ROUGE=new THREE.Color(0xff4030);
function majForeuse(b,u,dt){const F=u.foret,k=b.k,va=b.actif;b.regime=(b.regime||0)+((va?k:0)-(b.regime||0))*Math.min(1,dt*2);
  F.rot.rotation.y-=dt*b.regime*5;b.tFor=((b.tFor==null?b.x*.7:b.tFor)+dt*b.regime)%6;const t=b.tFor;F.tete.position.y=t<4?.55-1.0*lisse(t/4):-.45+1.0*lisse((t-4)/2);   // 4 s de forage, 2 s de remontée
  F.feu.color.copy(va?VERT:k<=.05?ROUGE:ORANGE);F.feu.opacity=.8;F.lampe.color.copy(F.feu.color);}
function tourneVers(o,a,v,dt){a-=o.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));o.rotation.y+=a*Math.min(1,dt*v);}
function voleVers(d,but,vm,dt){const p=d.o.position,dx=but.x-p.x,dy=but.y-p.y,dz=but.z-p.z,L=Math.hypot(dx,dy,dz);d.v+=(Math.min(vm,.4+L*1.5)-d.v)*Math.min(1,dt*2);const q=d.v*dt;
  if(Math.hypot(dx,dz)>.4)tourneVers(d.o,Math.atan2(dx,dz)+Math.PI,2.5,dt);if(L<=q+.02){p.copy(but);return true;}p.x+=dx/L*q;p.y+=dy/L*q;p.z+=dz/L*q;return false;}
const CHOIX={dBat:'drone'},COUL_ROLE={dBat:0xffb02e};
function piece(o,t){const b=boite(o),v=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),s=t/Math.max(v.x,v.y,v.z);const g=new THREE.Group();o.position.sub(c);const h=new THREE.Group();h.add(o);h.scale.setScalar(s);g.add(h);return g;}
// drone à quatre hélices : cuve du Space Station Kit, moteurs du Factory Kit, hélices = pales de l'éolienne du City Kit Industrial
function fabriqueDrone(col){const g=new THREE.Group(),gris=mat3(0x5b5f78),clair=mat3(0xe9e9ef),coul=mat3('#'+col.toString(16).padStart(6,'0')),noir=mat3(0x20222b);
  const bloc=(w,h,l,x,y,z,m,ry)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m);b.position.set(x,y,z);if(ry)b.rotation.y=ry;b.castShadow=true;g.add(b);return b;};
  const corps=piece(clone('ss:container-flat'),.86),v=boite(corps).getSize(new THREE.Vector3());if(v.x>v.z)corps.rotation.y=Math.PI/2;corps.position.y=.42;g.add(corps);
  for(const a of [1,-1])bloc(.1,.08,1.56,0,.5,0,gris,a*Math.PI/4);
  bloc(.3,.12,.36,0,.63,.02,clair);bloc(.16,.05,.2,0,.71,.02,coul);
  const oeil=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,.1,8),noir);oeil.rotation.x=Math.PI/2;oeil.position.set(0,.42,-.45);g.add(oeil);
  const iris=new THREE.Mesh(new THREE.CircleGeometry(.06,8),new THREE.MeshBasicMaterial({color:0x8fe3ff}));iris.rotation.y=Math.PI;iris.position.set(0,.42,-.505);g.add(iris);
  for(const x of [-.36,.36]){bloc(.06,.05,.82,x,.025,0,gris);for(const z of [-.24,.24]){const j=bloc(.045,.36,.045,x*.82,.2,z,gris);j.rotation.z=x>0?.34:-.34;}}   // patins
  const pince=bloc(.3,.05,.3,0,.2,0,coul);pince.name='pince';
  const helices=[];for(const x of [-.55,.55])for(const z of [-.55,.55]){const m=piece(clone('fk:piston-thin-round'),.24);m.position.set(x,.54,z);g.add(m);
    const an=new THREE.Mesh(new THREE.TorusGeometry(.36,.032,5,14),coul);an.rotation.x=Math.PI/2;an.position.set(x,.6,z);an.castShadow=true;g.add(an);
    const pal=MOD['ci:windmill'].getObjectByName('blades').clone(true);pal.position.set(0,0,0);pal.rotation.set(0,0,0);pal.traverse(o=>{if(o.isMesh)o.material=clair;});
    const p=piece(pal,.62),axe=new THREE.Group();p.rotation.z=Math.PI/2;axe.add(p);axe.position.set(x,.67,z);g.add(axe);
    const flou=new THREE.Mesh(new THREE.CircleGeometry(.33,16),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));flou.rotation.x=-Math.PI/2;flou.position.set(x,.675,z);g.add(flou);
    helices.push({axe,flou,sens:x*z>0?1:-1});}
  g.userData.helices=helices;soude(g,{h:helices.map(q=>[q.axe,q.flou])});return g;}
// vaisseau-cargo : coque du Space Kit, berceau et pinces pour le conteneur, deux propulseurs qui s'allument en vol
function fabriqueVaisseau(col){const g=new THREE.Group(),c='#'+col.toString(16).padStart(6,'0'),oc=0xe8742a;
  // coque blanche allongée, nez effilé à dessus noir, deux perches de guidage ; l'avant est à -z
  bx(g,.84,.42,2.1,0,.78,-.2,CO.clair);bx(g,.6,.1,2.0,0,1.2,-.2,CO.clair);bx(g,.88,.09,2.12,0,.9,-.2,oc);
  const nz=_om(g,new THREE.CylinderGeometry(.16,.58,.95,4,1),CO.clair,0,.97,-1.7);nz.rotation.set(-Math.PI/2,Math.PI/4,0,'XYZ');nz.geometry.rotateY(Math.PI/4);nz.rotation.set(-Math.PI/2,0,0);nz.scale.set(1.02,1,.55);const nn=bx(g,.5,.06,.7,0,1.16,-1.5,CO.noir);nn.rotation.x=-.2;
  for(const x of [-.14,.14]){entre(g,[x,.95,-2.1],[x,.93,-2.85],.022,CO.noir,6);_om(g,new THREE.IcosahedronGeometry(.045,1),mc(0xff4030,.8),x,.93,-2.87);}
  bx(g,.34,.07,.24,0,1.3,-.75,CO.noir);bx(g,.2,.09,.2,0,1.3,-.35,oc);for(const s of [-1,1]){bx(g,.05,.02,1.3,s*.24,1.3,-.5,CO.lilas);for(let i=0;i<3;i++)bx(g,.02,.2,.26,s*.43,.98,-.95+i*.42,i==1?CO.jaune:CO.gris);}
  // cabine jaune vitrée, parabole, antenne
  bx(g,.8,.42,.72,0,1.26,.5,CO.jaune);bx(g,.7,.08,.62,0,1.68,.5,CO.jaune);bx(g,.62,.17,.03,0,1.42,.13,0x5fc4ea);for(const s of [-1,1])bx(g,.03,.16,.44,s*.405,1.42,.5,0x5fc4ea);cy(g,.12,.05,.12,1.76,.5,CO.clair,.05);cy(g,.018,.55,-.26,1.7,.66,CO.noir,null,5);_om(g,new THREE.IcosahedronGeometry(.04,1),mc(0xff4030,.8),-.26,2.27,.66);
  // dérives inclinées à bout orange
  for(const s of [-1,1]){const q=grp(g,s*.44,1.0,.75);q.rotation.z=s*-.5;for(const k of [-1,1]){const p=bx(q,.07,.62,.5,s*.12,k>0?.05:-.67,0,CO.clair);bx(q,.08,.12,.52,s*.12,k>0?.66:-.76,0,oc);}bx(q,.16,.2,.3,.02*s,-.1,0,CO.fonce);}
  // berceau sombre autour du conteneur
  for(const z of [-.95,-.3,.35]){for(const x of [-.5,.5]){bx(g,.06,.74,.07,x,.06,z,CO.fonce);}bx(g,1.06,.06,.07,0,.76,z,CO.fonce);}for(const x of [-.5,.5]){bx(g,.05,.05,1.4,x,.4,-.3,CO.gris);bx(g,.12,.06,1.6,x,0,-.3,CO.fonce);}
  // bloc moteur et deux tuyères
  bx(g,.74,.5,.5,0,.8,1.05,CO.fonce);bx(g,.78,.06,.52,0,.96,1.05,oc);
  const flammes=[];for(const x of [-.23,.23]){hz(g,.2,.34,x,1.03,1.42,'z',CO.noir,.16,12);hz(g,.23,.07,x,1.03,1.58,'z',CO.lilas,null,12);hz(g,.15,.03,x,1.03,1.61,'z',mc(0xffc890,1),null,12);const f=_om(g,new THREE.ConeGeometry(.15,.8,9),new THREE.MeshBasicMaterial({color:0x9fe8ff,transparent:true,opacity:.85,depthWrite:false}),x,1.03,2.0);f.rotation.x=Math.PI/2;f.castShadow=false;const h=lueur(g,0x60c8ff,.9,x,1.03,1.66);flammes.push({f,h});}
  const feux=[[-.78,0xff5040],[.78,0x50ff80]].map(([x,q])=>lueur(g,q,.45,x,1.5,.75).material);g.userData.flammes=flammes;g.userData.feux=feux;return g;}
function modeleDrone(k,role){if(k=='vaisseau')return fabriqueVaisseau(COUL_ROLE[role]||0xf0683a);if(k=='drone')return fabriqueDrone(COUL_ROLE[role]||0xffb02e);const o=clone(k),q=boite(o);const cargo=role=='dCar';o.scale.multiplyScalar((cargo?2.1:1.5)/(q.max.x-q.min.x));const b=boite(o);o.position.set(-(b.min.x+b.max.x)/2,(cargo?.6:0)-b.min.y,-(b.min.z+b.max.z)/2);const g=new THREE.Group();g.add(o);if(cargo)for(const x of [-.46,.46])for(const z of [-.5,.5]){const j=new THREE.Mesh(new THREE.BoxGeometry(.07,.75,.07),mat3(0x5b5f78));j.position.set(x,.37,z);j.castShadow=true;g.add(j);}return g;}
function habilleDrone(d){if(d.corps)d.o.remove(d.corps);d.corps=modeleDrone(CHOIX[d.role],d.role);d.o.add(d.corps);}
// les hélices se lancent avant le décollage et s'arrêtent après l'atterrissage ; le drone penche vers l'avant quand il file
function animeDrone(d,dt){const p=d.o.position,vh=d.px==null?0:Math.hypot(p.x-d.px,p.z-d.pz)/Math.max(dt,.001);d.px=p.x;d.pz=p.z;
  d.penche=(d.penche||0)+(Math.min(.3,vh*.055)-(d.penche||0))*Math.min(1,dt*2.5);d.corps.rotation.x=-d.penche;
  d.tours=(d.tours||0)+((d.etat=='pose'?0:1)-(d.tours||0))*Math.min(1,dt*1.8);
  const F=d.corps.userData;if(F.flammes){d.pousse=(d.pousse||0)+((d.etat=='pose'||d.etat=='livre'||d.etat=='charge'?.12:Math.min(1,.4+vh*.09))*(d.etat=='pose'?0:1)-(d.pousse||0))*Math.min(1,dt*2);const q=d.pousse;for(const {f,h} of F.flammes){f.scale.set(.6+q*.5,Math.max(.01,q*(1+.07*Math.sin(temps*9))),.6+q*.5);f.position.z=1.62+.4*q;f.visible=q>.05;h.material.opacity=q*.9;}F.feux.forEach((m,i)=>m.opacity=Math.max(.15,Math.sin(temps*3+i*3.14)));
    if(vh>3&&rnd()<dt*9)emet(p.clone().add(new THREE.Vector3(Math.sin(d.o.rotation.y)*1.4,1,Math.cos(d.o.rotation.y)*1.4)),'#dff3ff',.22);}
  for(const h of F.helices||[]){h.axe.rotation.y+=h.sens*d.tours*24*dt;h.flou.material.opacity=d.tours*d.tours*.22;}}
function changeModele(role,k){CHOIX[role]=k;try{localStorage.setItem('usine10.choix',JSON.stringify(CHOIX));}catch(e){}
  for(const b of bats)if(b.drones)for(const d of b.drones)if(d.role==role)habilleDrone(d);}

// ---------------------------------------------------------------- petite animation d'apparition
const pops=[];function pop(o){o.scale.multiplyScalar(.01);pops.push({o,t:0,s:o.scale.x*100});}
function majPops(dt){for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t+=dt*5;const k=Math.min(1,p.t);const e=1+Math.sin(k*Math.PI)*.18;p.o.scale.setScalar(p.s*k*e||p.s*.01);if(k>=1){p.o.scale.setScalar(p.s);pops.splice(i,1);}}}
