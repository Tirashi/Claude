'use strict';
/* iles11.js : ce qui se rallume autour du joueur (maquette du 27/12). Des îles voisines, au nord, mortes au départ : elles reprennent vie
   avec les phases de l'ascenseur (ILES.etape, 0 à 3) et les contrats remplis (ILES.contrats). Du décor seulement : rien à gérer.
   Chargé juste après moteur11.js : il ajoute ses modèles à la liste, et se construit à la première image. */
PACKS.sb='city-kit-suburban';LISTE.sb=['a','b','h','i','k','r'].map(l=>'building-type-'+l);
LISTE.wc.push('boat-sail-a','boat-sail-b','ship-ocean-liner-small','ship-cargo-b','boat-fishing-small');LISTE.ck.push('van');
const ILES={etape:0,contrats:{},vite:1,pret:false,
  // cx, cz, demi-largeurs ; dès : l'étape qui la réveille
  L:{ville:{x:18,z:-24,a:30,b:15,des:3},village:{x:103,z:-31,a:23,b:13,des:2},phare:{x:137,z:-14,a:7,b:5.5,des:1},moulins:{x:178,z:-25,a:20,b:11,c:'moulins'}}};
{
const couleur=c=>new THREE.Color(c).convertSRGBToLinear(),mt=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:couleur(c),roughness:.85},o||{}));
const M={blanc:mt(0xf1ede2),rouge:mt(0xc4493a),gris:mt(0x8b867c),sombre:mt(0x3a3d44),bois:mt(0x8a6240),toile:mt(0xf4ead0,{side:THREE.DoubleSide}),pierre:mt(0xa79e8f),jaune:mt(0xf2b63c),route:mt(0x6e6a64),creme:mt(0xefe0bd),verre:mt(0x9fd0e6,{roughness:.2})};
const maille=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
const boiteM=(g,w,h,d,m,x,y,z)=>maille(g,new THREE.BoxGeometry(w,h,d),m,x,y,z),cyl=(g,r1,r2,h,m,x,y,z,n)=>maille(g,new THREE.CylinderGeometry(r1,r2,h,n||16),m,x,y,z);
let gr=77;const al=()=>(gr=(gr*16807)%2147483647)/2147483647;
const doux=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);},saute=k=>{k=Math.max(0,Math.min(1,k));return k<=0?0:1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2);};   // dépasse un peu, puis se pose
const dansIle=(q,x,z,e)=>((x-q.x)/(q.a+(e||0)))**2+((z-q.z)/(q.b+(e||0)))**2+bruit(x,z)*.12<1;
// ---------------------------------------------------------------- le sol, peint case par case comme celui de l'île du joueur
function terrain(q){const k=10,m=6,w=Math.ceil(q.a*2)+m*2,h=Math.ceil(q.b*2)+m*2,x0=Math.floor(q.x-w/2),z0=Math.floor(q.z-h/2),c=document.createElement('canvas');c.width=w*k;c.height=h*k;const g=c.getContext('2d');
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i+.5,z=z0+j+.5;let d=9;const t=dansIle(q,x,z);for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)if(dansIle(q,x+a,z+b)!=t)d=Math.min(d,Math.hypot(a,b));
    if(!t){if(d>3.2)continue;g.fillStyle=d<=1.5?'#78c3d4':'#64aed2';}else{const n=bruit(x*1.7,z*1.7);g.fillStyle=d<=1?'#e4d49c':d<=2?'#d6c690':n>.2?'#9aa86a':n>-.3?'#a9ad72':'#b4ad78';}g.fillRect(i*k,j*k,k,k);}
  g.globalCompositeOperation='source-atop';for(let i=0;i<w*h*.5;i++){g.fillStyle=al()<.5?'rgba(80,70,40,.09)':'rgba(240,230,200,.09)';g.fillRect(al()*c.width,al()*c.height,3,3);}
  if(q.rues){g.strokeStyle='#cbbd97';g.lineWidth=k*1.5;g.lineCap='round';g.lineJoin='round';for(const r of q.rues){g.beginPath();r.forEach(([x,z],i)=>g[i?'lineTo':'moveTo']((x-x0)*k,(z-z0)*k));g.stroke();}}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;q.sol=new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.97});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateX(-Math.PI/2),q.sol);s.position.set(x0+w/2,.03,z0+h/2);s.receiveShadow=true;S.add(s);}
// ---------------------------------------------------------------- ce qui pousse : chaque objet a sa condition, et grandit quand elle devient vraie
const POUSSES=[],MOUV=[],RUES={ville:[[[-6,-23],[18,-20],[45,-24]],[[4,-22],[7,-34]],[[28,-21],[27,-34]],[[18,-20],[19,-10]]],village:[[[84,-31],[103,-28],[121,-31]],[[103,-28],[105,-20]]]};
function pousse(o,si,retard,ruine){S.add(o);if(ruine)S.add(ruine);POUSSES.push({o,si,k:0,r:retard||0,ruine});o.visible=false;return o;}
const depuis=n=>()=>ILES.etape>=n,contrat=n=>()=>!!ILES.contrats[n];
function ruine(x,z,ry,w,d){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;const h=()=>.5+al()*1;boiteM(g,w,h(),.22,M.gris,0,.4,-d/2);boiteM(g,.22,h(),d,M.gris,-w/2,.4,0);boiteM(g,.22,.5,d*.5,M.gris,w/2,.25,-d/4);boiteM(g,w*.4,.4,.22,M.gris,-w*.3,.2,d/2);boiteM(g,.8,.35,.6,M.gris,w*.1,.17,d*.1).rotation.y=al()*3;return g;}
// les toits du pack sont tous verts : la même texture, avec le vert tourné vers le brique ou l'ardoise
const TOITS=[];function toits(){let m0=null;MOD['sb:building-type-a'].traverse(o=>{if(o.isMesh&&o.material.map)m0=o.material;});const im=m0.map.image;for(const teinte of [[14,.62,.92],[208,.38,.8],[36,.6,1]]){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,c.width,c.height),d=D.data,k=new THREE.Color(),h={};
    for(let i=0;i<d.length;i+=4){k.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255).getHSL(h);if(h.h>.3&&h.h<.5&&h.s>.25){k.setHSL(teinte[0]/360,teinte[1],Math.min(.8,h.l*teinte[2]));d[i]=k.r*255;d[i+1]=k.g*255;d[i+2]=k.b*255;}}
    g.putImageData(D,0,0);const t=new THREE.CanvasTexture(c);t.encoding=m0.map.encoding;t.flipY=m0.map.flipY;t.wrapS=m0.map.wrapS;t.wrapT=m0.map.wrapT;t.magFilter=m0.map.magFilter;t.minFilter=m0.map.minFilter;const m=m0.clone();m.map=t;TOITS.push(m);}}
let nM=0;function maison(x,z,ry,mod,taille,si,retard){if(!TOITS.length)toits();const c0=clone('sb:building-type-'+mod),mat=TOITS[[0,1,0,2,0,1,2][nM++%7]];c0.traverse(o=>{if(o.isMesh)o.material=mat;});const g=ajuste(c0,taille,taille,1),o=new THREE.Group();o.add(g);o.position.set(x,.04,z);o.rotation.y=ry;pousse(o,si,retard,ruine(x,z,ry,taille*.7,taille*.55));o.userData.feu=al()<.45?[x+Math.sin(ry)*-.4,taille*.95,z]:null;return o;}
function arbres(q,n,eviter){const par={};for(let i=0,e=0;i<n&&e<900;e++){const x=q.x+(al()*2-1)*q.a,z=q.z+(al()*2-1)*q.b;if(!dansIle(q,x,z,-2.5)||eviter.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)||(q.rues||[]).some(l=>l.some((p,j)=>j&&distSeg(x,z,l[j-1],p)<1.7)))continue;i++;const k=ARBRES[Math.floor(al()*ARBRES.length)];(par[k]=par[k]||[]).push(matrice(x,0,z,al()*6.3,(1.4+al()*1.1)/hauteurDe(k)));}
  for(const k in par)instancier(k,par[k]);}
const distSeg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
// ---------------------------------------------------------------- le phare, les moulins, le pont, les dirigeables
// le phare de KayKit : ses couleurs sont portées par les sommets ; mort, il est terne
function phareKK(haut){const m=PHARE_KK,oct=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer,p=new Uint16Array(oct(m.p)),n=new Int8Array(oct(m.n)),c=new Uint8Array(oct(m.c)),P=new Float32Array(p.length),N=new Float32Array(p.length),vif=new Float32Array(p.length),mort=new Float32Array(p.length),q=new THREE.Color();
  for(let k=0;k<p.length;k++){const a=k%3;P[k]=m.mn[a]+p[k]/65535*(m.mx[a]-m.mn[a]);N[k]=n[k]/127;}
  for(let k=0;k<c.length;k+=3){q.setRGB(c[k]/255,c[k+1]/255,c[k+2]/255).convertSRGBToLinear().toArray(vif,k);const l=(q.r*.3+q.g*.59+q.b*.11)*.42+.05;mort[k]=l*1.05+q.r*.08;mort[k+1]=l+q.g*.08;mort[k+2]=l*.92+q.b*.08;}
  const G=new THREE.BufferGeometry(),C=new THREE.BufferAttribute(mort.slice(),3);G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',C);G.setIndex(new THREE.BufferAttribute(new Uint16Array(oct(m.i)),1));
  const o=new THREE.Mesh(G,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));o.castShadow=o.receiveShadow=true;o.scale.setScalar(haut/(m.mx[1]-m.mn[1]));let fait=0;
  return {o,k:haut/(m.mx[1]-m.mn[1]),peint(v){if(Math.abs(v-fait)<.004)return;fait=v;for(let i=0;i<vif.length;i++)C.array[i]=mort[i]+(vif[i]-mort[i])*v;C.needsUpdate=true;}};}
ILES.phareKK=true;const FEU_KK=3.6;   // hauteur de la lampe dans le modèle
function phare(x,z){const G0=new THREE.Group();G0.position.set(x,0,z);S.add(G0);const kk=phareKK(11);G0.add(kk.o);const g=new THREE.Group();G0.add(g);cyl(g,2.4,2.7,.5,M.pierre,0,.25,0);const c=[mt(0x9d978c),mt(0x857f76)];for(let i=0;i<5;i++)cyl(g,1.12-i*.12,1.24-i*.12,1.5,c[i%2],0,1.25+i*1.5,0);cyl(g,1,1,.18,M.sombre,0,8.1,0);const lampe=mt(0x4a4e55,{emissive:0});cyl(g,.42,.42,1,lampe,0,8.7,0);maille(g,new THREE.ConeGeometry(.75,.8,16),M.sombre,0,9.6,0);
  const h=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX_HALO,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));h.position.set(0,8.7,0);h.scale.set(5,5,1);G0.add(h);
  const cf=document.createElement('canvas');cf.width=4;cf.height=64;const gf=cf.getContext('2d'),dg=gf.createLinearGradient(0,0,0,64);dg.addColorStop(0,'#fff');dg.addColorStop(.35,'#777');dg.addColorStop(1,'#000');gf.fillStyle=dg;gf.fillRect(0,0,4,64);const tf=new THREE.CanvasTexture(cf);
  const F=new THREE.Group();F.position.y=8.7;G0.add(F);for(const s of [0,Math.PI]){const e=new THREE.Mesh(new THREE.ConeGeometry(2.1,26,20,1,true).translate(0,-13,0).rotateZ(Math.PI/2),new THREE.MeshBasicMaterial({color:0xfff6cc,alphaMap:tf,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));e.rotation.y=s;F.add(e);}
  let v=0,f=0;const A=[couleur(0x9d978c),couleur(0x857f76)],B=[couleur(0xf3efe5),couleur(0xc4493a)];
  MOUV.push(dt=>{const K=ILES.phareKK;kk.o.visible=K;g.visible=!K;h.position.y=F.position.y=K?FEU_KK*kk.k:8.7;v+=((ILES.etape>0?1:0)-v)*Math.min(1,dt*1.2);kk.peint(v);f+=((ILES.contrats.phares&&ILES.etape>0?1:0)-f)*Math.min(1,dt*1.5);c.forEach((m,i)=>m.color.copy(A[i]).lerp(B[i],v));lampe.emissive.setRGB(1*v,.72*v,.25*v);h.material.opacity=v*(.75+.25*Math.sin(temps*2));F.rotation.y+=dt*.7;F.visible=f>.02;F.children.forEach(e=>e.material.opacity=f*.42);});}
function moulin(x,z,ry,retard){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);const mur=mt(0x9b9488),toit=mt(0x6f665c),toile=M.toile.clone();cyl(g,1.15,1.75,4.6,mur,0,2.3,0,10);maille(g,new THREE.ConeGeometry(1.45,1.5,10),toit,0,5.3,0);boiteM(g,.8,1.3,.2,M.bois,0,.65,1.66);cyl(g,.16,.16,1.1,M.bois,0,4.5,1.45).rotation.x=Math.PI/2;
  const p=new THREE.Group();p.position.set(0,4.5,2);g.add(p);const ailes=[];for(let i=0;i<4;i++){const a=new THREE.Group();a.rotation.z=i*Math.PI/2+.35;boiteM(a,.13,3.9,.1,M.bois,0,1.95,0);const t=boiteM(a,.85,2.9,.04,toile,.46,2.3,0);ailes.push(t);p.add(a);}
  let v=0,w=0;const a=[couleur(0x9b9488),couleur(0x6f665c),couleur(0x9a8f78)],b=[couleur(0xf2ecdd),couleur(0xb5523a),couleur(0xf6ecd2)];
  MOUV.push(dt=>{w=ILES.contrats.moulins?w+dt:0;v+=((w>retard?1:0)-v)*Math.min(1,dt*.9);[mur,toit,toile].forEach((m,i)=>m.color.copy(a[i]).lerp(b[i],v));ailes.forEach((t,i)=>{const q=i==1?v:.35+.65*v;t.scale.set(1,Math.max(.01,q),1);t.position.y=.85+1.45*q;});p.rotation.z-=dt*1.1*v;});}
function pont(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0),g=new THREE.Group();g.position.set(x0,0,z0);g.rotation.y=ang;S.add(g);const n=9,pas_=L/n;
  for(let i=1;i<n;i+=2){cyl(g,.75,.95,3.2,M.pierre,0,1.2,(i+.5)*pas_,10);}
  for(let i=0;i<n;i++){const s=new THREE.Group();boiteM(s,3,.35,pas_*1.01,M.pierre,0,0,0);boiteM(s,2.2,.06,pas_*1.01,M.route,0,.2,0);for(const c of [-1,1]){boiteM(s,.14,.14,pas_,M.rouge,c*1.42,.75,0);boiteM(s,.14,.7,.14,M.rouge,c*1.42,.4,0);}
    const u=(i+.5)/n,o=new THREE.Group();o.add(s);o.position.set(x0+Math.sin(ang)*(i+.5)*pas_,2.3+Math.sin(u*Math.PI)*.7-Math.max(0,.14-Math.min(u,1-u))*9,z0+Math.cos(ang)*(i+.5)*pas_);o.rotation.set(-Math.cos(u*Math.PI)*.1*(u<.12||u>.88?3:1),ang,0,'YXZ');pousse(o,contrat('pont'),Math.min(i,n-1-i)*.45);}
  // une camionnette fait la navette entre les deux îles
  const v=ajuste(clone('ck:van'),1.3,2.2,1);S.add(v);let t=0;MOUV.push(dt=>{const ok=ILES.contrats.pont&&ILES.etape>2;t=ok?t+dt:-4;v.visible=t>0;if(t<=0)return;const T=16,k=(t%T)/T,al_=k<.42,q=al_?k/.42:k<.5?1:k<.92?1-(k-.5)/.42:0,u=Math.max(0,Math.min(1,q*1.3-.15));v.position.set(x0+(x1-x0)*(q*1.3-.15)+Math.cos(ang)*(al_?.5:-.5),q*1.3<.15||q*1.3>1.15?.05:2.55+Math.sin(u*Math.PI)*.7-Math.max(0,.14-Math.min(u,1-u))*17,z0+(z1-z0)*(q*1.3-.15));v.rotation.y=ang+(k<.46?0:Math.PI);});}
function dirigeable(teinte,si,ph,ry_,h){const g=new THREE.Group(),c=mt(teinte);const b=maille(g,new THREE.SphereGeometry(1,22,14),M.creme,0,0,0);b.scale.set(1.45,1.45,4.2);const r=maille(g,new THREE.SphereGeometry(1.012,22,14,0,6.3,1.15,.75),c,0,0,0);r.scale.set(1.45,1.45,4.2);
  for(let i=0;i<4;i++){const f=boiteM(g,.1,1.5,1.3,c,0,0,0),a=i*Math.PI/2;f.position.set(Math.sin(a)*1.05,Math.cos(a)*1.05,-3.4);f.rotation.z=-a;}boiteM(g,.8,.65,1.9,M.bois,0,-1.75,.3);boiteM(g,.84,.25,1.6,M.verre,0,-1.68,.3);const H_=[];for(const s of [-1,1]){boiteM(g,.3,.3,.7,M.sombre,s*.75,-1.6,-.5);const q=boiteM(g,.1,1,.06,M.bois,s*.75,-1.6,-.9);H_.push(q);}
  S.add(g);g.scale.setScalar(1.25);let v=0,t=ph;MOUV.push(dt=>{v=Math.max(0,Math.min(1,v+(si()?dt:-dt)*.4));g.visible=v>0;t+=dt*.028;if(!v)return;const p=a=>[88+Math.cos(a)*(108+ry_*3),-19+Math.sin(a)*(15+ry_)],[x,z]=p(t),[x1,z1]=p(t+.02);g.position.set(x,h+(1-doux(v))*22+Math.sin(t*22)*.35,z);g.rotation.y=Math.atan2(x1-x,z1-z);for(const q of H_)q.rotation.z+=dt*14;});}
// ---------------------------------------------------------------- la mer : deux routes, une dans chaque sens, autour de l'île ; et des barques au travail
const VENT=[[-34,40],[-30,8],[8,1],[60,0],[104,0],[137,2],[176,4],[240,4],[330,-6],[366,40],[372,150],[330,232],[230,238],[130,240],[40,226],[-22,200],[-36,120]],INV=[[-48,40],[-46,-4],[8,-5],[60,-6],[104,-8],[137,-4],[176,-6],[240,-8],[340,-20],[384,40],[390,150],[340,246],[230,252],[130,254],[40,240],[-34,212],[-50,120]].reverse();
const courbe=l=>{const c=new THREE.CatmullRomCurve3(l.map(([x,z])=>new THREE.Vector3(x,0,z)),true,'centripetal');c.arcLengthDivisions=600;c.L=c.getLength();return c;};
const SILLAGE=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.34,depthWrite:false});
function navire(k,long,route,ph,v,si,feu){const o=clone(k),b=boite(o),s=long/Math.max(b.max.z-b.min.z,b.max.x-b.min.x);o.scale.setScalar(s);const bb=boite(o),larg=bb.max.x-bb.min.x;o.position.set(-(bb.max.x+bb.min.x)/2,-bb.min.y-(bb.max.y-bb.min.y)*.04,-(bb.max.z+bb.min.z)/2);
  const g=new THREE.Group();g.add(o);const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute([0,.02,long*.4,-larg*.95,.02,-long*1.1,-larg*.45,.02,-long*.8,0,.02,long*.4,larg*.45,.02,-long*.8,larg*.95,.02,-long*1.1],3));const w=new THREE.Mesh(t,SILLAGE);w.material.side=THREE.DoubleSide;g.add(w);S.add(g);
  let u=ph,vis=0;const r=al()*6;let fu=0;MOUV.push(dt=>{vis=Math.max(0,Math.min(1,vis+(si()?dt:-dt)*.5));g.visible=vis>0;u=(u+dt*v/route.L)%1;if(!vis)return;const p=route.getPointAt(u),q=route.getTangentAt(u);g.position.set(p.x,.06+Math.sin(temps*1.2+r)*.04,p.z);g.rotation.set(0,Math.atan2(q.x,q.z),Math.sin(temps*.9+r)*.03);g.scale.setScalar(Math.max(.01,saute(vis)));
    if(feu&&vue.dist>30&&(fu-=dt)<0){fu=.7;emet(new THREE.Vector3(p.x-q.x*long*.12,bb.max.y-bb.min.y+.3,p.z-q.z*long*.12),'#dfe3e6',.7);}});return g;}
function mouettes(x,z,si){const g=new THREE.Group();S.add(g);const L=[];const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.12,0,0,-.12,.62,0,-.05],3));t.computeVertexNormals();const m=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
  for(let i=0;i<5;i++){const o=new THREE.Group(),a=new THREE.Mesh(t,m),b=new THREE.Mesh(t,m);b.scale.x=-1;o.add(a,b);g.add(o);L.push({o,a,b,r:2.5+al()*4,h:4+al()*4,p:al()*6,v:.5+al()*.4});}
  MOUV.push(()=>{g.visible=si();if(!g.visible)return;for(const q of L){const a=temps*q.v+q.p;q.o.position.set(x+Math.cos(a)*q.r,q.h+Math.sin(a*2.3)*.5,z+Math.sin(a)*q.r);q.o.rotation.y=-a;const f=Math.sin(temps*7+q.p)*.5*(Math.sin(temps*.7+q.p)>-.2?1:.15);q.a.rotation.z=f;q.b.rotation.z=-f;}});}
// ---------------------------------------------------------------- tout construire
function construit(){ILES.pret=true;const I=ILES.L;I.ville.rues=RUES.ville;I.village.rues=RUES.village;for(const k in I)terrain(I[k]);
  // des falaises au nord des îles, comme sur l'île du joueur
  const roches=(q,n,x0,x1)=>{const s=new Set();for(let x=x0;x<x1;x++){let z=Math.floor(q.z-q.b-4);while(z<q.z&&!dansIle(q,x+.5,z+.5))z++;for(let j=0;j<n;j++)if(dansIle(q,x+.5,z+j+1.5))s.add(cle(x,z+j));}massif(s);};roches(I.ville,4,-4,20);roches(I.village,4,104,120);roches(I.moulins,3,166,186);
  // la ville : trois rangées le long des rues
  const mods=['a','b','h','i','k','r'],V=[[-3,-27,1],[3,-17,0],[10,-26,1],[11,-16,0],[13,-31,1],[21,-25.5,1],[24,-15.5,0],[33,-27,1],[33,-17,0],[39,-28,1],[40,-19,0],[21,-31.5,1],[33,-33,1],[-4,-18.5,0]];V.forEach(([x,z,s],i)=>maison(x,z,s?0:Math.PI,mods[i%6],4.6,depuis(3),i*.22));
  const W_=[[88,-34.5,1],[90,-27,0],[95,-34,1],[98,-24,0],[102,-32.5,1],[109,-32.5,1],[111,-25,0],[116,-34.5,1],[117,-27,0]];W_.forEach(([x,z,s],i)=>maison(x,z,s?0:Math.PI,mods[(i*5+2)%6],4.2,depuis(2),i*.25));
  arbres(I.ville,34,V.map(q=>[q[0],q[1],3.6]));arbres(I.village,26,W_.map(q=>[q[0],q[1],3.4]));const Mo=[[168,-24],[178,-27],[188,-23]];arbres(I.moulins,20,Mo.map(q=>[...q,3.4]));arbres(I.phare,3,[[137,-14,3.4]]);
  phare(137,-14);Mo.forEach(([x,z],i)=>moulin(x,z,-.15+i*.15,i*.8));pont(45.5,-25,82,-31);
  // les quais : du bois au village, de la pierre à la ville, avec sa grue
  const jetee=(x,z,l,w,m,si)=>{const g=new THREE.Group();boiteM(g,w,.25,l,m,0,.5,0);for(let i=0;i<l/2;i++)for(const s of [-1,1])cyl(g,.12,.12,1.1,M.bois,s*(w/2-.15),.1,-l/2+.6+i*2,6);g.position.set(x,0,z);pousse(g,si,.3);};jetee(105,-17.5,7,1.5,M.bois,depuis(2));jetee(19,-8.2,6,5,M.pierre,depuis(3));
  {const g=new THREE.Group(),c=ajuste(clone('fk:crane'),3.4,3.4,1);g.add(c);g.position.set(19,.62,-8.6);pousse(g,depuis(3),1.6);}
  const A=courbe(VENT),B=courbe(INV),p1=depuis(1),p2=depuis(2),p3=depuis(3);
  for(const [x,z,rx,rz,ph,si] of [[124,-7,6,2.6,0,p1],[92,-10,6,3,.5,p1],[137,150,5,9,.2,p1],[60,-11,5,3,.7,p2],[92,150,5,8,.6,p2]]){const l=[];for(let i=0;i<8;i++){const a=-i/8*6.283;l.push([x+Math.cos(a)*rx,z+Math.sin(a)*rz]);}navire('wc:boat-fishing-small',2.6,courbe(l),ph,.55,si);}
  navire('wc:boat-sail-a',4.6,A,.06,1.5,p2);navire('wc:boat-sail-b',4.6,A,.13,1.35,p2);navire('wc:boat-sail-a',4.6,A,.6,1.5,p2);navire('wc:ship-cargo-b',12,B,.86,2,p2,1);navire('wc:ship-cargo-b',12,B,.35,2,p2,1);
  navire('wc:boat-sail-b',4.6,A,.22,1.4,p3);navire('wc:ship-ocean-liner-small',17,B,.74,2.2,p3,1);navire('wc:ship-cargo-b',12,A,.5,1.9,p3,1);
  mouettes(124,-9,p1);mouettes(104,-15,p2);mouettes(19,-6,p3);
  dirigeable(0xc4493a,()=>ILES.contrats.dirig||ILES.etape>2,3.9,0,20);dirigeable(0x3f6fb0,()=>ILES.contrats.dirig&&ILES.etape>2,.7,6,25);}
let der=0;
function vit(dt){if(!ILES.pret)construit();
  for(const p of POUSSES){const ok=p.si();if(ok)p.at=(p.at||0)+dt;else p.at=0;p.k=Math.max(0,Math.min(1,p.k+(ok&&p.at>p.r?dt:ok?0:-dt)*1.4));p.o.visible=p.k>0;p.o.scale.setScalar(Math.max(.01,saute(p.k)));if(p.ruine)p.ruine.visible=p.k<.35;
    if(p.k==1&&p.o.userData.feu&&vue.dist>30&&al()<dt*.5)emet(new THREE.Vector3(...p.o.userData.feu),'#e4e2dc',.5);}
  // le sol mort est terne ; il reverdit avec sa population
  for(const k in ILES.L){const q=ILES.L[k],v=q.c?!!ILES.contrats[q.c]:ILES.etape>=q.des;q.v=q.v==null?+v:q.v+(v-q.v)*Math.min(1,dt*.8);q.sol.color.setRGB(.5+.5*q.v,.46+.54*q.v,.46+.5*q.v);}
  for(const f of MOUV)f(dt);}
const mb=majBateaux;majBateaux=function(dt){mb(dt);vit(Math.min(.1,dt));};
ILES.routes=()=>({A:courbe(VENT),B:courbe(INV)});ILES.dans=(x,z,e)=>Object.keys(ILES.L).find(k=>dansIle(ILES.L[k],x,z,e));
}
