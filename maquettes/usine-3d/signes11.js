'use strict';
/* signes11.js : montrer le sens d'un bras. Bleu « PREND » derrière lui, orange « POSE » devant, une flèche de l'un à l'autre,
   et la fiche dit en toutes lettres ce qu'il y a de chaque côté. Sert à la pose, au survol, à la sélection et au tracé des tapis. */
const COL_PREND='#4fb4ff',COL_POSE='#ff9a2e';
const signeMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.6,depthTest:false,depthWrite:false});
const MSB={prend:signeMat(COL_PREND),pose:signeMat(COL_POSE),non:signeMat('#ff4a4a')};
function texMot(mot,col){const c=document.createElement('canvas');c.width=192;c.height=64;const g=c.getContext('2d');g.fillStyle='#10141bee';g.beginPath();g.roundRect(3,3,186,58,16);g.fill();g.lineWidth=5;g.strokeStyle=col;g.stroke();g.fillStyle=col;g.font='600 38px Titillium,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(mot,96,34);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
let MOTS=null;
// flèche à plat, de la case de prise à la case de pose (vers +z dans son repère)
const G_FL=(()=>{const s=new THREE.Shape([[-.1,-.95],[.1,-.95],[.1,.45],[.3,.45],[0,1],[-.3,.45],[-.1,.45]].map(q=>new THREE.Vector2(...q))),g=new THREE.ShapeGeometry(s);g.rotateX(Math.PI/2);return g;})(),M_FL=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92,depthTest:false,depthWrite:false,side:THREE.DoubleSide});
function signeBras(x,z,d,mots,ok){const g=new THREE.Group();g.position.set(x+.5,0,z+.5);
  if(mots&&!MOTS)MOTS=['PREND','POSE'].map((m,i)=>new THREE.SpriteMaterial({map:texMot(m,[COL_PREND,COL_POSE][i]),depthTest:false,depthWrite:false,transparent:true}));
  [-1,1].forEach((s,i)=>{const bon=!ok||ok[i],m=new THREE.Mesh(GT,bon?MSB[i?'pose':'prend']:MSB.non);m.position.set(DX[d]*s,.035,DZ[d]*s);m.renderOrder=5;g.add(m);
    if(mots){const t=new THREE.Sprite(MOTS[i]);t.scale.set(1.26,.42,1);t.position.set(DX[d]*s*1.25,1.15,DZ[d]*s*1.25);t.renderOrder=9;g.add(t);}});
  const f=new THREE.Mesh(G_FL,M_FL);f.rotation.y=[Math.PI,Math.PI/2,0,-Math.PI/2][d];f.position.y=.04;f.renderOrder=7;g.add(f);return g;}
const SIGNE=new THREE.Group();S.add(SIGNE);
// ce qu'il y a d'un côté du bras : [nom, est-ce que ça marche]
function coteBras(x,z,d,pose){const e=pose?d:opp(d),o=occupe.get(cle(x+DX[e],z+DZ[e]));if(!o||!['tapis','bat'].includes(o.type))return ['rien',false];
  if(o.type=='tapis')return o.noeud?[(TYPES[/^pont/.test(o.noeud)?'pont':o.noeud].nom||'carrefour').toLowerCase(),false]:['le tapis'+(o.items.length?' ('+[...new Set(o.items.map(i=>nomItem(i.t).toLowerCase()))].join(', ')+')':''),true];
  return [TYPES[o.t].nom,pose?recoitBras(o):donneBras(o)];}
function montreSigne(x,z,d){const k=x==null?'':[x,z,d,coteBras(x,z,d,false)[1],coteBras(x,z,d,true)[1]].join();SIGNE.visible=!!k;if(!k||SIGNE.userData.k==k)return;SIGNE.userData.k=k;SIGNE.children.length=0;
  // une case vide n'est pas une erreur : on peut poser le bras avant sa machine
  const libre=e=>!occupe.get(cle(x+DX[e],z+DZ[e]));SIGNE.add(signeBras(x,z,d,true,[coteBras(x,z,d,false)[1]||libre(opp(d)),coteBras(x,z,d,true)[1]||libre(d)]));}
function texteBras(x,z,d){const a=coteBras(x,z,d,false),b=coteBras(x,z,d,true),i=opp(d),l=(m,c,q)=>`<div class="dl"><span style="color:${c}">${m}</span><b class="${q[1]?'':'non'}">${q[0]}</b></div>`;
  const mieux=(!a[1]||!b[1])&&coteBras(x,z,i,false)[1]&&coteBras(x,z,i,true)[1];return l('Prend sur',COL_PREND,a)+l('Pose dans',COL_POSE,b)+(mieux?'<div class="astuce">À l\'envers : R deux fois pour le retourner</div>':'');}
