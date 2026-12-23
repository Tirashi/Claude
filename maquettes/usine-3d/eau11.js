'use strict';
/* eau11.js : pompe, conduites et centrale à vapeur.
   Une conduite se raccorde aux conduites voisines et aux brides (caseEau). Elle passe sous les obstacles : b.saut[d] = longueur du passage souterrain. */
let ESALE=true;const RES_EAU=[],SAUT_MAX=12,TUYAUX={};
const estConduite=(x,z)=>{const o=occupe.get(cle(x,z));return o&&o.type=='bat'&&o.t=='conduite'?o:null;};
// la case où une conduite rejoint la bride : derrière la pompe, devant la centrale
function caseEau(b){const d=b.t=='pompe'?opp(b.d):b.d,cx=b.x+(b.w-1)/2,cz=b.z+(b.h-1)/2;return [cx+DX[d]*(b.w+1)/2,cz+DZ[d]*(b.h+1)/2,opp(d)];}
const aBride=b=>b.t=='pompe'||b.t=='vapeur';
// la pompe est à terre et son tuyau d'aspiration plonge dans la case d'en face
function rive(x,z,d){const a=x+1+DX[d]*2,c=z+1+DZ[d]*2;return a>=0&&c>=0&&a<W&&c<H&&!terre(a,c);}
function versEau(b,d){if(b.saut&&b.saut[d]){const q=estConduite(b.x+DX[d]*b.saut[d],b.z+DZ[d]*b.saut[d]);return q&&q.saut&&q.saut[opp(d)]==b.saut[d]?q:null;}
  const x=b.x+DX[d],z=b.z+DZ[d],q=estConduite(x,z);if(q)return q.saut&&q.saut[opp(d)]?null:q;const o=occupe.get(cle(x,z));if(o&&o.type=='bat'&&aBride(o)){const [a,c,e]=caseEau(o);return a==b.x&&c==b.z&&e==d?o:null;}return null;}

// ---------------------------------------------------------------- modèle : un tronçon par combinaison de raccords (0 rien, 1 conduite, 2 bride, 3 passage souterrain)
function modeleTuyau(f){const k=f.join('');if(!TUYAUX[k]){const o=new THREE.Group(),g=new THREE.Group();o.add(g);const r=.17,n=f.filter(Boolean).length,droit=n==2&&(f[0]==1&&f[2]==1||f[1]==1&&f[3]==1);
    if(!droit)_om(g,new THREE.IcosahedronGeometry(n>2?.27:.215,1),CO.bleu,0,.36,0);
    f.forEach((q,d)=>{if(!q)return;const u=DX[d],v=DZ[d];if(q<3){const l=q==2?.8:.5;entre(g,[0,.36,0],[u*l,.36,v*l],r,CO.bleu,9);}else{entre(g,[0,.36,0],[u*.28,.36,v*.28],r,CO.bleu,9);_om(g,new THREE.IcosahedronGeometry(.215,1),CO.bleu,u*.28,.36,v*.28);entre(g,[u*.28,.36,v*.28],[u*.28,-.1,v*.28],r,CO.bleu,9);cy(g,.27,.09,u*.28,0,v*.28,CO.gris);}});
    if(!n){hz(g,r,.7,0,.36,0,'x',CO.bleu);}
    bx(g,.3,.2,.3,0,0,0,CO.gris);if(droit)hz(g,.215,.1,0,.36,0,f[0]?'z':'x',CO.lilas);soude(o,{});TUYAUX[k]=o;}
  return TUYAUX[k].clone();}
function formeTuyau(b){const f=[0,1,2,3].map(d=>{if(b.saut&&b.saut[d])return 3;const q=versEau(b,d);return !q?0:q.t=='conduite'?1:2;}),k=f.join('');if(b.forme==k)return;b.forme=k;while(b.obj.children.length)b.obj.remove(b.obj.children[0]);b.obj.rotation.y=0;const m=modeleTuyau(f);b.obj.add(m);if(b.attend)plan(b.obj,1);}
EQUIPE_BAT.conduite=o=>o.add(modeleTuyau([1,0,1,0]));

// ---------------------------------------------------------------- réseaux : la même eau pour tout ce qui est relié
function majReseauEau(){ESALE=false;RES_EAU.length=0;for(const b of bats){if(b.t=='conduite'){formeTuyau(b);b.rEau=null;}else if(aBride(b))b.rEau=null;}
  for(const s of bats){if(s.t!='conduite'||s.rEau||!s.pret)continue;const R_={pompes:[],centrales:[],nb:0},file=[s];s.rEau=R_;
    while(file.length){const b=file.pop();R_.nb++;for(let d=0;d<4;d++){const q=versEau(b,d);if(!q||!q.pret||q.rEau)continue;q.rEau=R_;if(q.t=='conduite')file.push(q);else R_[q.t=='pompe'?'pompes':'centrales'].push(q);}}RES_EAU.push(R_);}}
const EAU_MIN=120,CUVE=60;
function majEau(dt){if(ESALE)majReseauEau();
  for(const b of bats)if(b.t=='pompe'&&b.pret){b.actif=false;b.verse=0;}
  for(const r of RES_EAU){const soif=r.centrales.filter(c=>c.pret&&(c.stock.eau||0)<CUVE-.01);if(!soif.length||!r.pompes.length)continue;let q=0;for(const p of r.pompes)if(p.pret&&p.net&&p.net.k>.05)q+=EAU_MIN/60*dt*p.net.k;
    const part=q/soif.length;let bu=0;for(const c of soif){const n=Math.min(part,CUVE-(c.stock.eau||0));c.stock.eau=(c.stock.eau||0)+n;bu+=n;}
    const k=q?bu/q:0;for(const p of r.pompes)if(p.pret&&p.net&&p.net.k>.05){p.actif=k>.02;p.verse=k*EAU_MIN*p.net.k;}}}
// la centrale brûle à la mesure du courant demandé ; en veille, le feu couve à un dixième
function majCentrale(b,dt){const n=b.net,l=n&&n.offre>0?Math.max(.1,Math.min(1,n.demande/n.offre)):.1;b.charge=(b.charge==null?l:b.charge+(l-b.charge)*Math.min(1,dt));
  if(b.feu>0)b.feu-=dt*l;if(b.feu>0){b.actif=true;return '';}
  if((b.stock.charbon||0)>=1&&(b.stock.eau||0)>=10){b.stock.charbon--;b.stock.eau-=10;b.feu=(b.feu||0)+10;compteFlux('charbon',1,'c');b.actif=true;return '';}
  b.feu=0;b.actif=false;return (b.stock.charbon||0)<1?'charbon':b.rEau?'eau':'conduite';}

// ---------------------------------------------------------------- tracé : deux coudes essayés, les obstacles se passent par-dessous
function planConduite(autre){const t=trace,b0=batEn([t.x0,t.z0]),b1=batEn([t.x1,t.z1]);let a=[t.x0,t.z0],b=[t.x1,t.z1];if(b0&&aBride(b0))a=caseEau(b0);if(b1&&aBride(b1)&&b1!=b0)b=caseEau(b1);
  const c=chemin(a[0],a[1],b[0],b[1],autre),Q={cases:[],sauts:[],rouge:[],mot:''},non=(i,m)=>{Q.rouge.push(c[i]);Q.mot=Q.mot||m;},bon=i=>videCase(c[i])||!!estConduite(c[i][0],c[i][1]);
  for(let i=0;i<c.length;i++){if(bon(i)){Q.cases.push(c[i]);continue;}if(!terre(c[i][0],c[i][1])){non(i,'La conduite ne va pas dans l\'eau');continue;}
    let j=i;while(j<c.length&&!bon(j)&&terre(c[j][0],c[j][1]))j++;const d=i?c[i-1][2]:-1;
    if(!i||j>=c.length){for(let k=i;k<j;k++)non(k,'La case du bout est occupée');i=j-1;continue;}
    let droit=j-i+1<=SAUT_MAX;for(let k=i-1;k<j;k++)if(c[k][2]!=d)droit=false;if(i>1&&!bon(i-1))droit=false;
    if(!droit){for(let k=i;k<j;k++)non(k,j-i+1>SAUT_MAX?'Le passage souterrain fait '+(SAUT_MAX-1)+' cases au plus':'Il faut une ligne droite pour passer dessous');i=j-1;continue;}
    Q.sauts.push([c[i-1],c[j],d,j-i+1]);i=j-1;}
  return Q;}
const meilleureConduite=()=>{const a=planConduite();if(!a.rouge.length)return a;const b=planConduite(true);return b.rouge.length?a:b;};
function traceConduite(met){const Q=meilleureConduite();let n=0;
  for(const [x,z] of Q.cases){const m=new THREE.Mesh(GT,MT[0]);m.position.set(x+.5,.4,z+.5);met(m);if(!estConduite(x,z))n++;}
  for(const [a,b,d,L] of Q.sauts){const m=new THREE.Mesh(new THREE.BoxGeometry(d%2?L-1:.16,.06,d%2?.16:L-1),M_EAU);m.position.set((a[0]+b[0])/2+.5,.62,(a[1]+b[1])/2+.5);met(m);}
  for(const [x,z] of Q.rouge){const m=new THREE.Mesh(GT,MT[1]);m.position.set(x+.5,.5,z+.5);met(m);}
  aCote(`<h4>Conduite, ${n} case${n>1?'s':''}</h4>${Q.mot?`<div style="color:#ffb59f">${Q.mot}</div>`:''}${Q.sauts.length?`${Q.sauts.length} passage${Q.sauts.length>1?'s':''} souterrain${Q.sauts.length>1?'s':''}<br>`:''}<div class="ligne">${coutHtml(COUTS.conduite,n)}</div>`);}
const M_EAU=new THREE.MeshBasicMaterial({color:0x5fc8ff,transparent:true,opacity:.75});
function poseConduites(){const Q=meilleureConduite();otrace();trace=null;if(Q.rouge.length){message(Q.mot);return;}
  for(const [x,z] of Q.cases)if(!estConduite(x,z)){const o=poseBat('conduite',x,z,0,false);if(o)PLANS.push({o,cout:COUTS.conduite});}
  for(const [a,b,d,L] of Q.sauts){const p=estConduite(a[0],a[1]),q=estConduite(b[0],b[1]);if(!p||!q)continue;p.saut=p.saut||[0,0,0,0];q.saut=q.saut||[0,0,0,0];p.saut[d]=L;q.saut[opp(d)]=L;}
  RSALE=ESALE=true;}

// ---------------------------------------------------------------- repères des brides, tant qu'on pose de l'eau
const BRIDES=new THREE.Group();S.add(BRIDES);const G_BRIDE=new THREE.RingGeometry(.26,.44,20).rotateX(-Math.PI/2);
function marqueBride(x,z){const m=new THREE.Mesh(G_BRIDE,M_EAU);m.position.set(x+.5,.1,z+.5);return m;}
function majBrides(){while(BRIDES.children.length)BRIDES.remove(BRIDES.children[0]);if(!['conduite','pompe','vapeur'].includes(outil))return;for(const b of bats)if(aBride(b)){const [x,z]=caseEau(b);if(!estConduite(x,z))BRIDES.add(marqueBride(x,z));}}
Object.assign(TYPES.pompe,{rec:['120 eaux / min, au bord de l\'eau','Elle se tourne seule vers la mer. Une conduite part de sa bride, à l\'arrière']});
Object.assign(TYPES.conduite,{rec:['Amène l\'eau de la pompe à la centrale. Se trace en glissant','Passe sous les tapis, les bras et les machines']});
Object.assign(TYPES.vapeur,{rec:['60 kW avec 6 charbons et 60 eaux / min ; moins si on lui demande moins','Un bras y verse le charbon, une conduite arrive à sa bride']});
