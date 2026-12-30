'use strict';
/* tetes11.js : la station spatiale en haut de l'ascenseur. « lisse » est celle du jeu ; « modules » reste pour la maquette du 28/12 (usine-3d-tour.html). Repère : y = 0 au sommet du mât, large de 3,6 cases ; tout ce qui descend
   le long du mât a un y négatif. Chaque tête rend un groupe ; userData.vie(dt) l'anime. Ce qui ne bouge pas est fondu en un dessin par couleur. */
const TETES={};
LISTE.sk.push('craft_speederA');
{
const TAU=Math.PI*2,pol=(r,a,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
const tore=(o,R_,r,y,m,seg,arc)=>{const n=_om(o,new THREE.TorusGeometry(R_,r,6,seg||36,arc||TAU),m,0,y,0);n.rotation.x=-Math.PI/2;return n;};
// fond tout ce qui est fixe : une seule forme par matière
function fond(g){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),par=new Map(),ote=[];
  (function va(o){for(const e of o.children){if(e.userData.bouge)continue;if(e.isMesh&&!e.material.transparent)ote.push(e);va(e);}})(g);
  for(const e of ote){let q=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();const M=new THREE.Matrix4().multiplyMatrices(inv,e.matrixWorld);q.applyMatrix4(M);
    if(M.determinant()<0)for(const k in q.attributes){const {array:A,itemSize:t}=q.attributes[k];for(let i=0;i<A.length;i+=3*t)for(let j=0;j<t;j++){const v=A[i+t+j];A[i+t+j]=A[i+2*t+j];A[i+2*t+j]=v;}}   // pièce en miroir : on retourne ses faces
    const L=par.get(e.material)||[];L.push(q);par.set(e.material,L);}
  for(const e of ote)e.parent.remove(e);
  for(const [m,L] of par){const n=L.reduce((a,q)=>a+q.attributes.position.count,0),f=new THREE.BufferGeometry();for(const [k,t] of [['position',3],['normal',3],['uv',2]]){const A=new Float32Array(n*t);let i=0;for(const q of L){if(q.attributes[k])A.set(q.attributes[k].array,i);i+=q.attributes.position.count*t;}f.setAttribute(k,new THREE.BufferAttribute(A,t));}
    const x=new THREE.Mesh(f,m);x.castShadow=x.receiveShadow=true;g.add(x);}return g;}
const mobile=(o,x,y,z)=>{const g=grp(o,x,y,z);g.userData.bouge=1;return g;};
const VITRE=mc(0x6fc3e8,.25),LAMPE=mc(0xffb23e,.9),SOLT=0xb9bccb;
// deux cabines font la navette le long du mât, à l'opposé l'une de l'autre
function cabines(g,F,bas){const C=[0,1].map(i=>{const q=mobile(g);q.rotation.y=i*Math.PI;const c=grp(q,0,0,2.45);bx(c,1.7,1.9,1.1,0,0,0,CO.clair);bx(c,1.74,.6,1.14,0,.8,0,VITRE);bx(c,1.8,.18,1.2,0,1.9,0,CO.jaune);bx(c,1.8,.18,1.2,0,-.18,0,CO.jaune);for(const s of [-.7,.7])bx(c,.16,2.6,.2,s,-.3,-.6,CO.fonce);fond(c);return c;});
  for(const s of [-1,1])for(const x of [-.7,.7])bx(g,.14,-bas,.14,x,bas,s*1.86,CO.fonce);let t=0;F.push(dt=>{t=(t+dt/26)%1;const k=t<.5?lisse(Math.min(1,t/.42)):1-lisse(Math.min(1,(t-.5)/.42));C[0].position.y=bas+.4+(-bas-3.2)*k;C[1].position.y=bas+.4+(-bas-3.2)*(1-k);});}
function feux(g,F,L){const S_=L.map(([x,y,z],i)=>lueur(g,0xff6a50,2.2,x,y,z));let t=0;F.push(dt=>{t+=dt;const k=.35+.65*Math.pow(Math.max(0,Math.sin(t*2.2)),2);for(const s of S_)s.material.opacity=k;});}
function garde(g,R_,y,n,trous){tore(g,R_,.05,y+.75,CO.acier,40);tore(g,R_,.04,y+.4,CO.acier,40);for(let i=0;i<n;i++){const [x,,z]=pol(R_,i*TAU/n,0);bx(g,.09,.78,.09,x,y,z,CO.acier);}}
const fini=(g,F)=>{fond(g);g.userData.vie=dt=>{for(const f of F)f(dt);};g.userData.vie(0);return g;};

const SOLAIRE=mc(0x2c62b8,.18),HUBLOT=mc(0xffd98a,.75);
// un morceau d'anneau, couché à plat ; l'angle a tourne comme pol()
const arcT=(o,R_,r,a,l,m,rad)=>{const n=_om(o,new THREE.TorusGeometry(R_,r,rad||12,Math.max(2,Math.ceil(l/TAU*72)),l),m,0,0,0);n.rotation.set(-Math.PI/2,0,-a-l);return n;};
// une aile de panneaux solaires, au bout d'une poutre, vers +x
function aile(o,x,y,z,n,L,s){const q=grp(o,x,y,z);q.scale.x=s;for(const [dy,dz] of [[-.28,-.28],[-.28,.28],[.28,0]])entre(q,[0,dy,dz],[n*2.7+.4,dy,dz],.07,CO.clair);for(let i=0;i<=n*2;i++){const u=i*1.35;entre(q,[u,-.28,-.28],[u,.28,0],.05,CO.lilas);entre(q,[u,-.28,.28],[u,.28,0],.05,CO.lilas);}
  for(let i=0;i<n;i++)for(const d of [-1,1]){const p=grp(q,1.75+i*2.7,.1,d*(.55+L/2));p.rotation.x=.16;bx(p,2.4,.1,L,0,0,0,CO.clair);for(let j=0;j<4;j++)for(const e of [-.56,.56])bx(p,1.02,.06,L/4-.14,e,.09,-L/2+L/8+j*L/4,SOLAIRE);bx(p,.14,.14,.6,0,0,-d*(L/2+.25),CO.fonce);}return q;}
// un module en tonneau, le long de l'axe donné
function module(o,x,y,z,axe,r,l){hz(o,r,l,x,y,z,axe,CO.clair,r,14);for(const s of [-1,1]){const d=s*(l/2-.12),P=axe=='x'?[x+d,y,z]:[x,y,z+d],Q=axe=='x'?[x+s*(l/2+.18),y,z]:[x,y,z+s*(l/2+.18)];hz(o,r*1.07,.2,...P,axe,CO.jaune,r*1.07,14);hz(o,r*.72,.4,...Q,axe,CO.fonce,r*.72,12);}}
const vaisseau=(o,k,t,x,y,z,ry)=>{const q=pose('sk:'+k,t,t,x,y,z,ry);o.add(q);return q;};
// une navette qui tourne autour de la station
function ronde(g,F,y,r,v){const q=mobile(g),n=grp(q,r,0,0);n.add(pose('sk:craft_speederA',2.3,2.3,0,0,0,Math.PI));n.rotation.z=-.22;let t=0;F.push(dt=>{t+=dt;q.rotation.y=-t*v;q.position.y=y+Math.sin(t*.5)*1.3;});}
// le col qui pose la station sur la tour
function col(g){for(const y of [-4.6,-2.6])tore(g,2.72,.2,y,CO.jaune,24);for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;entre(g,pol(2.7,a,-4.6),pol(3.3,a,-.7),.15,CO.clair);}cy(g,2.6,.9,0,-1.2,0,CO.lilas,3.5,28);cy(g,3.6,.35,0,-.3,0,CO.jaune,3.6,28);}

// ---------------------------------------------------------------- 1 : la station en modules
TETES.modules=function(){const g=new THREE.Group(),F=[];cabines(g,F,-17.6);col(g);
  cy(g,2.5,1.6,0,.05,0,CO.clair,2.5,28);cy(g,2.56,.5,0,.6,0,VITRE,2.56,28);cy(g,2.15,2.3,0,1.65,0,CO.fonce,2.15,24);cy(g,2.5,1.5,0,3.95,0,CO.clair,2.5,28);cy(g,2.6,.22,0,3.9,0,CO.jaune,2.6,28);cy(g,2.6,.22,0,5.3,0,CO.jaune,2.6,28);
  // le grand anneau : seize modules reliés par des soufflets, quatre rayons, il tourne
  const R_=9.2,q=mobile(g,0,2.8,0),n=16,p=TAU/n;arcT(q,R_,.88,0,TAU,CO.fonce,10);for(let i=0;i<n;i++){const a=i*p;arcT(q,R_,1.22,a+p*.09,p*.82,i%4==0?CO.lilas:CO.clair);for(const u of [.09,.86])arcT(q,R_,1.32,a+p*u,p*.05,CO.jaune);
    for(let j=0;j<3;j++){const b=a+p*(.3+j*.2);for(const [d,y] of [[1.17,-.17],[-1.17,-.17]]){const [x,,z]=pol(R_+d,b,0);bx(q,.18,.36,.42,x,y,z,HUBLOT,-b);}}const [x,,z]=pol(R_,a+p/2,0);if(i%4==2)bx(q,1.1,.3,1.6,x,1.1,z,CO.gris,-a-p/2);else if(i%2)bx(q,.7,.14,2,x,1.14,z,SOLAIRE,-a-p/2);}
  for(let i=0;i<4;i++){const a=i*TAU/4+p/2;entre(q,pol(2,a,0),pol(R_-1,a,0),.5,CO.clair,12);for(const r of [3,5.4,7.6])entre(q,pol(r,a,0),pol(r+.25,a,0),.62,CO.jaune,12);for(const s of [-1,1])entre(q,pol(2.1,a+s*.3,0),pol(R_-1,a+s*.16,0),.08,CO.lilas);}
  cy(q,2.35,1.1,0,-.55,0,CO.lilas,2.35,24);fond(q);F.push(dt=>{q.rotation.y+=dt*.07;});
  // au-dessus : une croix de modules, les ailes solaires, la coupole
  cy(g,1.5,3.2,0,5.5,0,CO.clair,1.5,20);cy(g,1.62,.2,0,6.1,0,CO.jaune,1.62,20);module(g,0,7,3,'z',1,3.2);module(g,0,7,-3,'z',1,3.2);
  aile(g,1.4,7.6,0,3,3.6,1);aile(g,-1.4,7.6,0,3,3.6,-1);ronde(g,F,1,14.5,.22);
  cy(g,1.75,.3,0,8.7,0,CO.jaune,1.75,20);cy(g,1.5,.9,0,9,0,VITRE,1.05,12);cy(g,1.1,.25,0,9.9,0,CO.clair,.9,12);cy(g,.1,2.8,0,10.1,0,CO.fonce,.05);cy(g,.24,.36,0,12.8,0,LAMPE,.24,8);lueur(g,0xffc46a,3.4,0,13,0);
  vaisseau(g,'satelliteDish_large',2,0,8,3.1,0);vaisseau(g,'craft_speederA',2.4,0,6.1,-6.4,0);vaisseau(g,'craft_speederA',2.4,0,6.3,6.2,Math.PI);
  feux(g,F,[[9.9,7.9,0],[-9.9,7.9,0],[0,8.2,-4.6]]);return fini(g,F);};

// ---------------------------------------------------------------- 2 : la station lisse, un seul grand anneau habité
TETES.lisse=function(nu){const g=new THREE.Group(),F=[];if(!nu)cabines(g,F,-17.6);col(g);
  const L=(o,P,m,s)=>_om(o,new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),s||40),m,0,0,0);
  L(g,[[3.5,0],[3.9,.9],[3.9,1.5]],CO.clair);cy(g,3.86,.8,0,1.5,0,VITRE,3.6,40);L(g,[[3.66,2.3],[3.3,3.3],[2.4,4.2],[1.3,4.7]],CO.clair);tore(g,3.94,.14,1.42,CO.jaune,40);cy(g,1.5,.35,0,4.6,0,CO.jaune,1.4,20);cy(g,1.15,1.1,0,4.95,0,VITRE,.8,16);cy(g,.85,.25,0,6.05,0,CO.clair,.6,16);cy(g,.12,3.6,0,6.2,0,CO.fonce,.04);cy(g,.24,.36,0,9.6,0,LAMPE,.24,8);lueur(g,0xffc46a,3.6,0,9.8,0);
  // l'anneau : une coque blanche, un bandeau vitré continu dehors, un toit de verre par-dessus des jardins
  const R_=10,q=mobile(g,0,1.4,0);L(q,[[R_-1.3,.9],[R_-1.6,.2],[R_-1.3,-.7],[R_,-1.1],[R_+1.3,-.7],[R_+1.6,.1]],CO.clair,64);L(q,[[R_+1.6,.1],[R_+1.52,.62]],VITRE,64);L(q,[[R_+1.52,.62],[R_+1.25,1],[R_+.85,1.12],[R_+.8,.8]],CO.clair,64);L(q,[[R_-.8,.8],[R_-.85,1.12],[R_-1.15,1.1],[R_-1.3,.9]],CO.clair,64);
  L(q,[[R_+.85,.82],[R_-.85,.82]],mc(0x7fc56a),64);tore(q,R_+1.6,.1,.08,CO.jaune,72);
  for(let i=0;i<24;i++){const a=i*TAU/24,[x,,z]=pol(R_,a,0);if(i%4==0){bx(q,2.3,.7,1.5,x,.75,z,CO.lilas,-a);bx(q,2.4,.14,1.6,x,1.42,z,CO.jaune,-a);}else{for(let j=0;j<2;j++){const [u,,w]=pol(R_-.35+j*.7,a+(j-.5)*.09,0);cy(q,.07,.3,u,.82,w,CO.brun);cy(q,.36,.75,u,1.05,w,mc(j?0x4fa35a:0x68b862),.05,7);}}
    const [X,,Z]=pol(R_+1.57,a+TAU/48,0);bx(q,.12,.54,.12,X,.09,Z,CO.clair,-a);entre(q,pol(R_-.85,a,1.1),pol(R_+.85,a,1.1),.05,CO.acier);}
  for(let i=0;i<3;i++){const a=i*TAU/3+TAU/24;entre(q,pol(3.4,a,0),pol(R_-1.4,a,0),.62,CO.clair,14);for(const r of [4.3,7.6])entre(q,pol(r,a,0),pol(r+.3,a,0),.74,CO.jaune,14);const [x,,z]=pol(6.1,a,0);bx(q,2.6,.3,.5,x,.5,z,VITRE,-a);}
  fond(q);F.push(dt=>{q.rotation.y+=dt*.06;});
  if(!nu)ronde(g,F,4,15.5,.2);
  // deux ailes solaires au-dessus de l'anneau
  for(const s of [-1,1]){entre(g,[s*1.2,4.6,0],[s*3,5.4,0],.22,CO.clair);aile(g,s*2.8,5.5,0,2,3.2,s);}
  feux(g,F,[[8.7,5.8,0],[-8.7,5.8,0]]);return fini(g,F);};
}
