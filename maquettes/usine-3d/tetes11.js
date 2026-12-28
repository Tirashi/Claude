'use strict';
/* tetes11.js : trois têtes possibles pour l'ascenseur (maquette du 28/12). Repère : y = 0 au sommet du mât, large de 3,6 cases ; tout ce qui descend
   le long du mât a un y négatif. Chaque tête rend un groupe ; userData.vie(dt) l'anime. Ce qui ne bouge pas est fondu en un dessin par couleur. */
const TETES={};
{
const TAU=Math.PI*2,pol=(r,a,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
const tore=(o,R_,r,y,m,seg,arc)=>{const n=_om(o,new THREE.TorusGeometry(R_,r,6,seg||36,arc||TAU),m,0,y,0);n.rotation.x=-Math.PI/2;return n;};
// fond tout ce qui est fixe : une seule forme par matière
function fond(g){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),par=new Map(),ote=[];
  (function va(o){for(const e of o.children){if(e.userData.bouge)continue;if(e.isMesh&&!e.material.transparent)ote.push(e);va(e);}})(g);
  for(const e of ote){let q=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,e.matrixWorld));const L=par.get(e.material)||[];L.push(q);par.set(e.material,L);}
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

// ---------------------------------------------------------------- A : la gare ronde, d'où partiront les cabines
TETES.gare=function(){const g=new THREE.Group(),F=[];
  cabines(g,F,-17.6);
  // la corolle : deux anneaux serrés sur le mât, douze jambes qui s'ouvrent
  for(const y of [-6.2,-3.4]){tore(g,2.75,.22,y,CO.jaune,24);for(let i=0;i<4;i++){const a=i*TAU/4+TAU/8;entre(g,pol(2.4,a,y),pol(2.9,a,y),.2,CO.fonce);}}
  for(let i=0;i<12;i++){const a=(i+.5)*TAU/12;entre(g,pol(2.75,a,-6.2),pol(6.4,a,-.5),.15,CO.clair);entre(g,pol(2.75,a,-3.4),pol(4.6,a,-.5),.11,CO.lilas);}
  cy(g,5.4,.9,0,-.9,0,CO.lilas,7.1,36);cy(g,7.3,.45,0,0,0,CO.clair,7.3,36);tore(g,7.32,.24,.22,CO.jaune,48);cy(g,6.9,.04,0,.45,0,SOLT,6.9,36);cy(g,6,.05,0,.45,0,CO.lilas,6,36);cy(g,5.7,.06,0,.45,0,SOLT,5.7,36);garde(g,7,.45,36);
  // la halle : un tambour vitré, un toit à redans, une verrière
  cy(g,3.9,.35,0,.45,0,CO.fonce,3.9,24);cy(g,3.6,2.1,0,.8,0,CO.clair,3.6,24);cy(g,3.68,.85,0,1.35,0,VITRE,3.68,24);for(let i=0;i<12;i++){const a=i*TAU/12,[x,,z]=pol(3.66,a,0);bx(g,.22,2.1,.22,x,.8,z,CO.clair,-a);}
  cy(g,4.15,.3,0,2.9,0,CO.jaune,4.15,24);cy(g,4,.7,0,3.2,0,CO.lilas,2.7,24);cy(g,2.6,.9,0,3.9,0,CO.clair,2.6,24);cy(g,2.66,.4,0,4.15,0,VITRE,2.66,24);cy(g,2.8,.22,0,4.8,0,CO.jaune,2.8,24);
  // le treuil : une grande poulie sous quatre jambes, et l'anneau où passera le câble
  for(let i=0;i<4;i++){const a=i*TAU/4+TAU/8;entre(g,pol(2.3,a,5),pol(.95,a,9.6),.17,CO.clair);entre(g,pol(1.75,a,6.9),pol(1.75,a+TAU/4,6.9),.09,CO.lilas);}
  const p=mobile(g,0,6.35,0);const r=roue(p,1.05,.17,0,0,0,'x',CO.rouge,3);fond(p);F.push(dt=>{p.rotation.x+=dt*.9;});
  cy(g,1.35,.5,0,9.6,0,CO.jaune,1.35,16);cy(g,.95,.9,0,10.1,0,CO.fonce,.55,16);cy(g,.3,.5,0,11,0,LAMPE,.3,10);lueur(g,0xffc46a,4,0,11.3,0);
  // quatre quais : passerelle, portique jaune, un wagon prêt à partir sur deux d'entre eux
  for(let i=0;i<4;i++){const q=grp(g);q.rotation.y=i*TAU/4+TAU/8;bx(q,2.6,.4,3.4,0,.02,8.4,CO.clair);bx(q,2.8,.16,.3,0,.42,10,CO.jaune);for(const s of [-1,1]){bx(q,.22,.16,3.4,s*1.3,.42,8.4,CO.jaune);bx(q,.24,2.7,.24,s*1.2,.42,8.9,CO.fonce);entre(q,[s*1.1,0,9.6],[s*1.1,-2.4,6],.12,CO.lilas);}bx(q,2.9,.34,.5,0,3.1,8.9,CO.jaune);bx(q,.5,.18,.2,0,2.92,9.1,LAMPE);
    if(i%2)q.add(pose('sk:monorail_trainBox',1.8,1.8,0,.45,8.5));else{bx(q,1,.8,1,-.45,.45,8,CO.brun);bx(q,.8,.6,.8,.6,.45,8.3,CO.bois);}}
  g.add(pose('sk:satelliteDish_large',2.7,2.7,5.35,.45,.2,.6),pose('sk:machine_generatorLarge',2,2,-5.35,.45,0,Math.PI/2));for(const z of [-.7,.3])cy(g,.42,1.5,.1+z*1.1,.45,-5.5,CO.acier);bx(g,.1,3.6,.1,-1.2,.45,-5.6,CO.fonce);bx(g,.9,.08,.08,-1.2,3.3,-5.6,CO.fonce);bx(g,.6,.08,.08,-1.2,3.7,-5.6,CO.fonce);
  feux(g,F,[...[0,1,2,3].map(i=>pol(10.2,i*TAU/4+TAU/8,1)),[-1.2,4.2,-5.6]]);return fini(g,F);};

// ---------------------------------------------------------------- B : les anneaux, un écho au halo du pied
TETES.anneaux=function(){const g=new THREE.Group(),F=[];
  cabines(g,F,-17.6);
  // une soucoupe vitrée, puis un fuseau
  for(let i=0;i<8;i++){const a=i*TAU/8+TAU/16;entre(g,pol(2.6,a,-4.6),pol(4.4,a,-.4),.15,CO.clair);}tore(g,2.65,.22,-4.6,CO.jaune,24);
  const L=(P,m)=>_om(g,new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),36),m,0,0,0);
  L([[2.4,-1],[5,-.2],[5.6,.5],[5.6,.8]],CO.clair);cy(g,5.45,.9,0,.8,0,VITRE,5.05,36);for(let i=0;i<18;i++){const a=i*TAU/18;entre(g,pol(5.52,a,.8),pol(5.12,a,1.7),.07,CO.clair);}tore(g,5.62,.16,.72,CO.jaune,48);L([[5.3,1.7],[5.2,2],[3.2,2.9],[1.9,3.6],[1.35,5]],CO.clair);tore(g,5.2,.12,1.8,CO.lilas,48);
  L([[1.35,5],[1.05,8],[.75,11.5],[.4,15]],CO.clair);for(const [y,r] of [[5,1.5],[8,1.2],[11.5,.9]])cy(g,r,.4,0,y-.2,0,CO.fonce,r,16);
  // trois anneaux de six segments, comme le halo : ils tournent lentement, chacun dans son sens
  for(const [y,R_,v,n] of [[5,7,.12,3],[8,5.1,-.17,2],[11.5,3.3,.24,1]]){const q=mobile(g,0,y,0);for(let i=0;i<6;i++){const b=_om(q,new THREE.TorusGeometry(R_,.27,6,9,TAU/6*.86),i%2?LAMPE:CO.clair,0,0,0);b.rotation.set(-Math.PI/2,0,i*TAU/6);const a=-(i+.93)*TAU/6,[x,,z]=pol(R_,a,0);bx(q,.75,.75,.75,x,-.37,z,CO.jaune,-a);}
    for(let i=0;i<3;i++){const a=i*TAU/3;entre(q,pol(1,a,0),pol(R_-.2,a,0),.1,CO.lilas);}fond(q);F.push(dt=>{q.rotation.y+=dt*v;});}
  cy(g,.12,3,0,15,0,CO.fonce,.05);cy(g,.34,.5,0,14.8,0,LAMPE,.34,10);lueur(g,0xffc46a,5,0,15.2,0);
  feux(g,F,[[0,18,0]]);return fini(g,F);};

// ---------------------------------------------------------------- C : le chantier du ciel, deux ponts et des grues
TETES.chantier=function(){const g=new THREE.Group(),F=[];
  cabines(g,F,-17.6);
  // contrefiches en treillis sous les quatre côtés
  for(let i=0;i<4;i++){const q=grp(g);q.rotation.y=i*TAU/4;for(const s of [-1.8,1.8]){entre(q,[s,-6,1.8],[s*1.9,-.4,6],.17,CO.clair);entre(q,[s,-3,1.8],[s*1.4,-3.15+.6,4],.1,CO.lilas);entre(q,[s,-1,1.8],[s*1.4,-2.55,4],.1,CO.lilas);}entre(q,[-2.6,-2.55,4],[2.6,-2.55,4],.1,CO.lilas);}
  for(const y of [-6.2,-3.1])for(const s of [-1,1]){bx(g,4.5,.34,.34,0,y,s*2.05,CO.jaune);bx(g,.34,.34,4.5,s*2.05,y,0,CO.jaune);}
  // pont bas
  bx(g,13,.5,13,0,-.4,0,CO.fonce);bx(g,12.6,.12,12.6,0,.1,0,SOLT);for(const s of [-1,1]){bx(g,13.3,.5,.34,0,-.3,s*6.5,CO.jaune);bx(g,.34,.5,13.3,s*6.5,-.3,0,CO.jaune);for(const y of [.6,.98]){bx(g,12.8,.06,.06,0,y,s*6.3,CO.acier);bx(g,.06,.06,12.8,s*6.3,y,0,CO.acier);}for(let i=-4;i<=4;i++){bx(g,.09,.8,.09,i*1.57,.22,s*6.3,CO.acier);bx(g,.09,.8,.09,s*6.3,.22,i*1.57,CO.acier);}}
  for(const [x,z,c,y,r] of [[-4.6,4.7,CO.rouge,.22,0],[-4.6,3.4,CO.bleu,.22,0],[-4.5,4.1,CO.jaune,1.32,.06],[-4.7,.7,CO.vert,.22,1.57]]){const q=grp(g,x,y,z);q.rotation.y=r;bx(q,2.6,1.1,1.15,0,0,0,c);for(let i=0;i<6;i++)bx(q,.07,.95,1.2,-1.05+i*.42,.07,0,c);bx(q,2.64,.1,1.19,0,1.02,0,CO.fonce);}
  g.add(pose('sk:hangar_smallA',3.2,3.2,4.3,.2,-4.2),pose('sk:machine_generatorLarge',2.3,2.3,4.6,.2,-.4,Math.PI/2),pose('sk:barrels',1.3,1.3,4.7,.2,2));for(const x of [-5.2,-4.1,-3])cy(g,.45,1.7,x,.2,-4.9,CO.acier);tuyau(g,[[-5.2,1.9,-4.9],[-5.2,2.3,-4.9],[-3,2.3,-4.9],[-3,1.9,-4.9]],.09,CO.cuivre);
  // pont haut sur quatre piles croisillonnées, autour du puits du treuil
  for(let i=0;i<4;i++){const q=grp(g);q.rotation.y=i*TAU/4;bx(q,.42,4.1,.42,2.9,.2,2.9,CO.clair);entre(q,[-2.9,.4,2.9],[2.9,4,2.9],.09,CO.lilas);entre(q,[2.9,.4,2.9],[-2.9,4,2.9],.09,CO.lilas);bx(q,7.6,.5,.4,0,4.25,3.6,CO.jaune);bx(q,7.2,.06,.06,0,5.55,3.6,CO.acier);for(let j=-2;j<=2;j++)bx(q,.09,.85,.09,j*1.75,4.75,3.6,CO.acier);}
  bx(g,7.2,.3,7.2,0,4.35,0,SOLT);
  const tr=mobile(g,0,2.2,0);roue(tr,1.45,.26,0,0,0,'x',CO.rouge,4);hz(tr,.8,2.4,0,0,0,'x',CO.fonce);fond(tr);F.push(dt=>{tr.rotation.x+=dt*.6;});
  g.add(pose('sk:satelliteDish_large',2.8,2.8,-2,4.65,-2,2.4));bx(g,2.2,1.5,1.7,2,4.65,-2.2,CO.clair);bx(g,2.24,.5,1.74,2,5.3,-2.2,VITRE);bx(g,2.4,.16,1.9,2,6.15,-2.2,CO.lilas);
  // chevalement du câble
  for(let i=0;i<4;i++){const a=i*TAU/4+TAU/8;entre(g,pol(1.9,a,4.6),pol(.7,a,10),.16,CO.jaune);for(const y of [6.3,8]){const r=1.9-(y-4.6)*.222;entre(g,pol(r,a,y),pol(r,a+TAU/4,y),.08,CO.lilas);}}cy(g,1,.5,0,10,0,CO.fonce,1,12);cy(g,.3,.5,0,10.5,0,LAMPE,.3,10);lueur(g,0xffc46a,3.4,0,10.9,0);
  // grue à flèche au coin du pont haut : elle tourne, son crochet monte et descend au-dessus du vide
  const G=mobile(g,2.6,4.65,2.6);cy(G,.34,4.2,0,0,0,CO.jaune);const fl=grp(G,0,4.2,0);bx(fl,1.1,.9,1.1,0,0,0,CO.clair);bx(fl,1.14,.4,1.14,0,.35,0,VITRE);entre(fl,[0,.55,.4],[0,1.1,8.4],.14,CO.jaune);entre(fl,[0,1.25,.4],[0,1.35,8.2],.09,CO.jaune);for(let i=1;i<8;i++)entre(fl,[0,.55+i*.07,.4+i],[0,1.25+i*.012,.9+i],.05,CO.jaune);bx(fl,1,.8,1.4,0,.3,-1.5,CO.fonce);entre(fl,[0,.6,-.4],[0,.6,-1.6],.16,CO.jaune);const cr=grp(fl,0,1,8.1);cr.userData.bouge=1;bx(cr,.05,1,.05,0,-1,0,CO.noir);const ch=grp(fl,0,0,8.1);ch.userData.bouge=1;bx(ch,1.5,.8,.8,0,-.9,0,CO.bleu);bx(ch,1.6,.1,.1,0,-.1,0,CO.jaune);fond(fl);let t=0;
  F.push(dt=>{t+=dt;G.rotation.y=.8+Math.sin(t*.16)*1.1;const l=4.6+Math.sin(t*.4)*2.6;cr.scale.y=l;ch.position.y=1-l;});
  feux(g,F,[[6.5,.6,6.5],[-6.5,.6,6.5],[6.5,.6,-6.5],[-6.5,.6,-6.5]]);return fini(g,F);};
}
