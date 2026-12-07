/* Racines : jardin zen cozy en temps réel (Clover Valley, interface Verre). Voir racines/CLAUDE.md. */
(function(){
const $=id=>document.getElementById(id);
const cv=$('c'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
const W=384,H=768,K=3;
const IMG={};let pending=0;
const NOMS=['uiicons','build','floor','misc','furn','tables','crops','trees','fruit','forage','natdecor','objects','mines','stones','grass','dirt','wetdirt','fences','items','allee','dalles','sprink','cow','cow2','hen','hen2','sheep','pig','goat'];
['idle','walk','chop','mine','water','hoe'].forEach(a=>['down','side','up'].forEach(d=>NOMS.push('boy_'+a+'_'+d)));
NOMS.forEach(n=>{pending++;const i=new Image();i.onload=()=>{if(--pending===0)start();};i.onerror=()=>console.error('image manquante '+n);i.src='img/'+n+'.png';IMG[n]=i;});

/* ---------- utilitaires ---------- */
function hs(x,y){let h=(x*73856093)^(y*19349663);h=(h^(h>>>13))*1274126177;return (h>>>0)%1000;}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return c;}
function tile(x,img,sx,sy,dx,dy){x.drawImage(img,sx*16,sy*16,16,16,dx,dy,48,48);}
/* un sprite : rectangle de la feuille, rogné des bords vides, agrandi 3 fois ; posé par le bas et le milieu */
function RT(img,x,y,w,h){
  const c=mk(w,h),cx=c.getContext('2d');cx.drawImage(img,x,y,w,h,0,0,w,h);
  const d=cx.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>20){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;}
  if(x1<0)return mk(1,1);
  const tw=x1-x0+1,th=y1-y0+1,o=mk(tw*K,th*K);o.getContext('2d').drawImage(c,x0,y0,tw,th,0,0,tw*K,th*K);return o;
}
function put(c,cx,by,x){(x||g).drawImage(c,Math.round(cx-c.width/2),Math.round(by-c.height));}
/* teinte : ne touche que les pixels chauds (fleurs), pas les feuilles */
function tint(src,o){
  const k=mk(src.width,src.height),x=k.getContext('2d');x.drawImage(src,0,0);
  const d=x.getImageData(0,0,k.width,k.height),a=d.data;
  for(let i=0;i<a.length;i+=4){
    if(!a[i+3])continue;
    let r=a[i]/255,gg=a[i+1]/255,b=a[i+2]/255;
    const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);let l=(mx+mn)/2;const dd=mx-mn;
    let h=0,s=0;
    if(dd){s=dd/(1-Math.abs(2*l-1));
      if(mx===r)h=((gg-b)/dd+(gg<b?6:0));else if(mx===gg)h=(b-r)/dd+2;else h=(r-gg)/dd+4;h*=60;}
    if(!((h<75||h>=300)&&s>.3))continue;
    if(o.h!==undefined)h=o.h;else h=(h+(o.dh||0)+360)%360;
    s=Math.min(1,s*(o.s===undefined?1:o.s));l=Math.max(0,Math.min(1,l+(o.l||0)));
    const c=(1-Math.abs(2*l-1))*s,xx=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let R=0,G=0,B=0;
    if(h<60){R=c;G=xx}else if(h<120){R=xx;G=c}else if(h<180){G=c;B=xx}else if(h<240){G=xx;B=c}else if(h<300){R=xx;B=c}else{R=c;B=xx}
    a[i]=(R+m)*255;a[i+1]=(G+m)*255;a[i+2]=(B+m)*255;
  }
  x.putImageData(d,0,0);return k;
}
function mute(src){const k=mk(src.width,src.height),x=k.getContext('2d');x.drawImage(src,0,0);const d=x.getImageData(0,0,k.width,k.height),a=d.data;
  for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const gr=.3*a[i]+.59*a[i+1]+.11*a[i+2];a[i]=(gr+(a[i]-gr)*.35)*.88;a[i+1]=(gr+(a[i+1]-gr)*.35)*.88;a[i+2]=(gr+(a[i+2]-gr)*.35)*.88;}
  x.putImageData(d,0,0);return k;}
function silhouette(src){const k=mk(src.width,src.height),x=k.getContext('2d');x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#2a1a10';x.fillRect(0,0,k.width,k.height);return k;}
/* terre retournée : la feuille du pack est un autotile « blob » de 47 tuiles (12 × 4, case (10,1) vide) ;
   la tuile dépend des 8 voisins (masque N, NE, E, SE, S, SO, O, NO ; un coin ne compte que si ses deux côtés sont là) */
const BLOB={'00000000':[0,3],'00000010':[3,3],'00001000':[0,0],'00001010':[3,0],'00001110':[11,0],'00100000':[1,3],'00100010':[2,3],'00101000':[1,0],'00101010':[2,0],'00101110':[6,0],'00111000':[8,0],'00111010':[5,0],'00111110':[10,0],'10000000':[0,2],'10000010':[3,2],'10000011':[11,3],'10001000':[0,1],'10001010':[3,1],'10001011':[7,2],'10001110':[7,1],'10001111':[11,2],'10100000':[1,2],'10100010':[2,2],'10100011':[6,3],'10101000':[1,1],'10101010':[2,1],'10101011':[4,0],'10101110':[4,3],'10101111':[11,1],'10111000':[4,1],'10111010':[7,3],'10111011':[10,2],'10111110':[9,0],'10111111':[6,1],'11100000':[8,3],'11100010':[5,3],'11100011':[9,3],'11101000':[4,2],'11101010':[7,0],'11101011':[10,3],'11101110':[9,1],'11101111':[6,2],'11111000':[8,1],'11111010':[8,2],'11111011':[5,2],'11111110':[5,1],'11111111':[9,2]};
function blobTuile(on,c,r){
  const N=on(c,r-1),E=on(c+1,r),S=on(c,r+1),O=on(c-1,r);
  const NE=N&&E&&on(c+1,r-1),SE=S&&E&&on(c+1,r+1),SO=S&&O&&on(c-1,r+1),NO=N&&O&&on(c-1,r-1);
  return BLOB[[N,NE,E,SE,S,SO,O,NO].map(v=>v?1:0).join('')];
}
function blob(x,sheet,px,py,cols,rows){
  const on=(c,r)=>c>=0&&r>=0&&c<cols&&r<rows;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const [tc,tr]=blobTuile(on,c,r);tile(x,sheet,tc,tr,px+c*48,py+r*48);}
}
function grassFill(cx,y0,y1,seed){
  for(let r=Math.floor(y0/48);r<Math.ceil(y1/48);r++)for(let c=0;c<8;c++){const k=hs(c,r+seed)%10;tile(cx,IMG.grass,k<6?3:k<8?4:5,0,c*48,r*48);}
}

/* ---------- les sprites ---------- */
const SPR={};
function def(k,img,x,y,w,h){SPR[k]=RT(IMG[img],x,y,w,h);}
/* ---------- les espèces : la fleur orange de Clover Valley, recolorée ---------- */
const HR=3600e3;
const SPDEF={
  mauve:{n:'Mauve-douce',t:{h:285,s:.95},dur:4*HR,coul:'mauve',forme:'tulipe',taille:'moyenne',bud:'#a96bd6',page:'Elle pousse là où personne ne regarde. Je lui parle un peu chaque matin, elle ne répond jamais, mais elle s’ouvre.'},
  soleil:{n:'Soleilline',t:{h:46,s:1.05,l:.02},dur:6*HR,coul:'jaune',forme:'croix',taille:'grande',bud:'#f2b134',page:'Elle suit la lumière, même quand il n’y en a pas. Têtue, comme moi.'},
  givre:{n:'Givrette',t:{h:205,s:.45,l:.3},dur:3*HR,coul:'blanc glace',forme:'marguerite',taille:'petite',bud:'#cfe9ff',page:'Une fleur qui préfère les matins frais. Elle brille un peu avant de fermer.'},
  pomme:{n:'Pomme-rose',t:{h:338,s:.85,l:.1},dur:8*HR,coul:'rose',forme:'cœur',taille:'moyenne',bud:'#e25a8f',page:'Les enfants la préfèrent aux autres : elle sent la compote de pommes.'},
  cloche:{n:'Clochette',t:{h:222,s:1,l:-.02},dur:10*HR,coul:'bleu nuit',forme:'cloche',taille:'moyenne',bud:'#6b78e0',page:'Quand le vent passe, elle sonne. Presque. Il faut tendre l’oreille.'},
  brume:{n:'Brume-blanche',t:{h:40,s:.1,l:.42},dur:12*HR,coul:'blanc',forme:'bouquet',taille:'petite',bud:'#f4f0e6',page:'Née d’un croisement, un matin de brouillard. Je ne l’avais pas prévue, elle est venue quand même.'},
  aube:{n:'Aubépine',t:{h:14,s:1,l:.05},dur:5*HR,coul:'orange vif',forme:'étoile',taille:'moyenne',bud:'#f07a2a',page:'Elle ouvre ses pétales avant le chant du coq. Je crois qu’elle aime être la première.'},
  menthe:{n:'Menthine',t:{h:165,s:.8,l:.12},dur:7*HR,coul:'vert menthe',forme:'pompon',taille:'petite',bud:'#6fd1a8',page:'Une fleur qui sent le thé glacé. Les abeilles en raffolent.'},
  lilas:{n:'Lilasine',t:{h:262,s:.7,l:.12},dur:9*HR,coul:'lilas',forme:'grappe',taille:'moyenne',bud:'#b49be8',page:'Elle garde ses secrets jusqu’au printemps, puis les raconte à tout le jardin.'},
  braise:{n:'Braisette',t:{h:0,s:1.1,l:-.06},dur:11*HR,coul:'rouge braise',forme:'spirale',taille:'grande',bud:'#d8362f',page:'Elle rougit quand on la regarde. Ou quand on lui parle d’elle.'},
  ciel:{n:'Ciel-d’été',t:{h:190,s:.9,l:.08},dur:14*HR,coul:'bleu ciel',forme:'corolle',taille:'grande',bud:'#5fc3e8',page:'Elle semble avoir gardé un morceau de ciel pour elle toute seule.'},
  cuivre:{n:'Cuivrine',t:{h:24,s:.8,l:-.12},dur:16*HR,coul:'cuivre',forme:'soucis',taille:'moyenne',bud:'#b8703a',page:'Elle vieillit en beauté : plus les jours passent, plus ses pétales dorent.'}
};
const ETAT=['une graine en terre','une jeune pousse','un bouton prêt à s’ouvrir','en fleur','fait la sieste'];
/* anneau des teintes : une graine peut muter vers une espèce voisine */
const RING=Object.keys(SPDEF).sort((a,b)=>SPDEF[a].t.h-SPDEF[b].t.h);
function buildSprites(){

  def('house','build',104,15,64,68);def('barn','build',11,516,90,81);
  def('tree','trees',54,8,36,56);def('stump','trees',100,40,23,24);def('apple','fruit',70,24,36,56);def('blossom','fruit',166,24,36,56);
  def('lamp','objects',80,32,16,32);def('mail','objects',48,48,16,16);def('scare','objects',0,0,16,32);def('barrel','objects',96,16,16,16);def('crate','objects',80,0,16,32);def('chest','objects',32,80,16,16);def('anvil','objects',32,16,16,16);
  def('rock','stones',16,0,16,16);def('rock2','stones',0,32,16,16);def('bush','natdecor',16,0,16,16);def('bush2','natdecor',0,0,16,16);
  def('door','misc',16,0,16,48);def('win','misc',80,16,32,16);def('win2','misc',48,16,16,16);def('clock','misc',48,48,16,16);def('curt','misc',48,32,16,32);
  def('lit','furn',256,240,32,32);def('canape','furn',0,64,32,32);def('biblio','furn',0,192,32,32);def('plante','furn',128,144,16,32);def('commode','furn',80,144,16,32);def('tapis','furn',160,288,32,32);
  def('table','tables',16,32,38,32);def('tabouret','tables',64,16,16,16);def('chevet','tables',16,16,16,16);
  def('seeds','crops',32,272,16,16);def('sprout','crops',48,272,16,16);def('young','crops',64,272,16,16);def('budp','crops',80,256,16,32);def('bloom','crops',96,256,16,32);
  for(const k in SPDEF){const P=SPDEF[k];P.fleur=tint(SPR.bloom,P.t);P.sieste=mute(P.fleur);P.sil=silhouette(SPR.bloom);}
  SPR.zz=null;
  /* tufts et petits parterres de la prairie */
  SPR.tuft=[0,1,2,3].map(c=>RT(IMG.natdecor,c*16,16,16,16));
  SPR.meadow=[0,1,2,3].map(c=>RT(IMG.natdecor,c*16,32,16,16));
  /* objets du sac : icônes 16 × 16 */
  ICON={bois:[0,0],pierre:[1,0],cuivre:[3,2],fer:[3,0],or:[3,1],cristal:[2,2],lait:[9,1],laine:[10,3],oeufs:[10,1],hache:[6,0],pioche:[5,0],arrosoir:[9,2],sac:null};
  for(const k in ICON){if(!ICON[k])continue;const c=mk(16,16);c.getContext('2d').drawImage(IMG.items,ICON[k][0]*16,ICON[k][1]*16,16,16,0,0,16,16);IC[k]=c;ICU[k]=c.toDataURL();}
  {const h=mk(16,16);h.getContext('2d').drawImage(IMG.items,8*16,0,16,16,0,0,16,16);IC.houe=h;const f=mk(16,16);f.getContext('2d').drawImage(IMG.fences,0,0,16,16,0,0,16,16);IC.construire=f;}
  const sc=mk(16,16);sc.getContext('2d').drawImage(IMG.objects,32,80,16,16,0,0,16,16);IC.sac=sc;ICU.sac=sc.toDataURL();
  const pk=mk(16,16);pk.getContext('2d').drawImage(IMG.crops,16,48,16,16,0,0,16,16);
  for(const k in SPDEF){const c=mk(16,16),x=c.getContext('2d');x.drawImage(pk,0,0);x.fillStyle=SPDEF[k].bud;x.fillRect(6,6,5,5);IC['s_'+k]=c;ICU['s_'+k]=c.toDataURL();}
}
let ICON={};const IC={},ICU={};

/* ---------- état ---------- */
const now=()=>Date.now()+OFF;let OFF=0;
const SIESTE=72*HR,WET=30*60e3,GRAINES=18*HR;
const GARDEN=[];for(let i=0;i<12;i++)GARDEN.push({sp:null});
const S={scene:'ferme',rain:false,night:false,nightMode:'auto',tool:'main',seedSel:'mauve',seeds:{},disc:{mauve:true,soleil:true,givre:true},fx:[],t:0,edit:false,pick:null,
  res:{bois:12,pierre:6,cuivre:0,fer:0,or:0,cristal:0,lait:0,laine:0,oeufs:0}};
for(const k in SPDEF)S.seeds[k]=0;S.seeds.mauve=3;S.seeds.soleil=2;S.seeds.givre=2;
const FIELD={x:48,y:272,cols:6,rows:5};
const SLOTS=[];for(let r=0;r<3;r++)for(let c=0;c<4;c++)SLOTS.push({x:FIELD.x+48+c*48,y:FIELD.y+48+r*48});
/* une plante : sp, at (planté), dur, water (dernier arrosage), seedAt (graines prêtes) */
function stageOf(p){
  if(!p||!p.sp)return -1;
  const t=now();if(t-p.water>SIESTE)return 4;
  const f=(t-p.at)/p.dur;return f<.2?0:f<.55?1:f<1?2:3;
}
/* ---------- les sols (un par scène) ---------- */
const GR={};
function buildJardin(){
  const G=mk(W,H),cx=G.getContext('2d');
  grassFill(cx,0,H,1);
  blob(cx,IMG.dirt,FIELD.x,FIELD.y,FIELD.cols,FIELD.rows);
  GR.jardin=G;GR.ferme=G;
}
function fenceH(cx,x,y,n){for(let i=0;i<n;i++)tile(cx,IMG.fences,i===0?0:i===n-1?2:1,0,x+i*48,y);}
function fenceV(cx,x,y,n){for(let i=0;i<n;i++)tile(cx,IMG.fences,3,1,x,y+i*48);}
function buildEtable(){
  const G=mk(W,H),cx=G.getContext('2d');
  grassFill(cx,0,H,5);
  fenceH(cx,0,600,8);fenceV(cx,0,300,6);fenceV(cx,336,300,6);
  GR.etable=G;
}
function buildMaison(){
  const G=mk(W,H),cx=G.getContext('2d');
  cx.fillStyle='#efd6b0';cx.fillRect(0,0,W,240);
  for(let x=0;x<W;x+=24){cx.fillStyle='#e6caa0';cx.fillRect(x+10,0,3,168);}
  cx.fillStyle='#c98a62';cx.fillRect(0,168,W,72);
  for(let x=0;x<W;x+=48){cx.fillStyle='#b8744f';cx.fillRect(x+22,174,3,60);}
  cx.fillStyle='#e6a878';cx.fillRect(0,164,W,6);cx.fillStyle='#7a3d2c';cx.fillRect(0,170,W,3);cx.fillRect(0,232,W,8);
  for(let r=5;r<16;r++)for(let c=0;c<8;c++)tile(cx,IMG.floor,0,r%2?2:0,c*48,r*48);
  cx.fillStyle='rgba(60,20,10,.28)';cx.fillRect(0,240,W,6);
  GR.maison=G;
}
function buildMine(){
  const G=mk(W,H),cx=G.getContext('2d');
  cx.fillStyle='#46303a';cx.fillRect(0,0,W,H);cx.fillStyle='#2a1318';cx.fillRect(0,0,48,H);cx.fillRect(336,0,48,H);
  for(let i=0;i<90;i++){cx.fillStyle=i%2?'#53394a':'#3b2832';cx.fillRect(hs(i,5)%380,200+hs(i,6)%560,6,3);}
  for(let r=0;r<4;r++)for(let c=0;c<8;c++)tile(cx,IMG.mines,5+(hs(c,r)%3),2,c*48,r*48);
  for(let c=0;c<8;c++){if(c===0)tile(cx,IMG.mines,1,4,0,192);else if(c===7)tile(cx,IMG.mines,13,4,336,192);else tile(cx,IMG.mines,5+(c%3),4,c*48,192);}
  for(let r=5;r<15;r++){tile(cx,IMG.mines,1,4+(r%4),0,r*48);tile(cx,IMG.mines,13,4+(r%4),336,r*48);}
  for(let c=0;c<8;c++)tile(cx,IMG.mines,6+(c%3),12,c*48,720);
  tile(cx,IMG.mines,1,9,0,720);tile(cx,IMG.mines,13,9,336,720);
  /* échelle vers la surface */
  for(let r=0;r<3;r++)tile(cx,IMG.mines,8,6+r,168,240+r*48);
  GR.mine=G;
}

/* ---------- acteurs ---------- */
const PL={x:112,y:250,tx:null,ty:null,act:null,face:0,moving:false,busy:0,anim:null};
const ANIM=[];
const ANI={ // k : feuille, hauteur approximative, taille de l'ombre
  cow:{h:100,pr:'lait'},sheep:{h:84,pr:'laine'},goat:{h:84},pig:{h:76},hen:{h:66,pr:'oeufs'}
};
function mkAnimal(k,name,x,y,extra){return Object.assign({k,name,x,y,tx:x,ty:y,face:0,t:Math.random()*5,love:2,h:ANI[k].h,sheet:k},extra||{});}
const ALL_ANIM=[
  ['cow','Marguerite',150,440,{prod:'lait',cool:8*HR}],['sheep','Nuage',90,540,{prod:'laine',cool:24*HR}],['goat','Capucine',70,440,{}],
  ['hen','Poule',60,366,{prod:'oeufs',cool:6*HR}],['hen','Poule',130,380,{prod:'oeufs',cool:6*HR,sheet:'hen2'}],
  ['cow','Noisette',270,500,{prod:'lait',cool:8*HR,sheet:'cow2'}],['sheep','Flocon',220,400,{prod:'laine',cool:24*HR}],['pig','Rosette',300,560,{}],['hen','Poule',230,350,{prod:'oeufs',cool:6*HR}]
];
let N_ANIM=5;
function initAnimals(saved){
  ANIM.length=0;
  ALL_ANIM.slice(0,N_ANIM).forEach((d,i)=>{const a=mkAnimal(d[0],d[1],d[2],d[3],Object.assign({n:1,readyAt:0},d[4]));if(saved&&saved[i]){a.love=saved[i].love;a.readyAt=saved[i].readyAt;}ANIM.push(a);});
}
const TREE={hp:3,shake:0,x:252,y:490,back:0};
const ROCKS=[{x:40,y:590,hp:2,shake:0,back:0},{x:140,y:640,hp:2,shake:0,back:0}];
const NODES=[
  {sp:[48,32],res:'or',x:80,y:270,hp:3,shake:0,back:0,n:2},{sp:[0,32],res:'fer',x:250,y:300,hp:3,shake:0,back:0,n:2},
  {sp:[48,16],res:'cuivre',x:60,y:420,hp:3,shake:0,back:0,n:2},{sp:[32,32],res:'or',x:260,y:470,hp:4,shake:0,back:0,n:3},
  {sp:[16,16],res:'cristal',x:70,y:590,hp:4,shake:0,back:0,n:1},{sp:[48,16],res:'cuivre',x:240,y:630,hp:2,shake:0,back:0,n:1},{sp:[0,32],res:'fer',x:150,y:540,hp:2,shake:0,back:0,n:1},{sp:[0,16],res:'pierre',x:170,y:380,hp:2,shake:0,back:0,n:2},{sp:[0,16],res:'pierre',x:110,y:680,hp:2,shake:0,back:0,n:2}
];
[TREE].concat(ROCKS,NODES).forEach(o=>{o.max=o.hp;});
function nodeSpr(n){if(!n.c){n.c=RT(IMG.forage,n.sp[0],n.sp[1],16,16);}return n.c;}

/* ---------- la maison : meubles ---------- */
const CAT={
  lit:{n:'Lit',w:2,h:2,cost:{bois:12}},
  table:{n:'Table',w:2,h:1,cost:{bois:10}},
  tabouret:{n:'Tabouret',w:1,h:1,cost:{bois:3}},
  chevet:{n:'Chevet',w:1,h:1,cost:{bois:5}},
  canape:{n:'Canapé',w:2,h:2,cost:{bois:12,laine:3}},
  biblio:{n:'Bibliothèque',w:2,h:2,cost:{bois:16}},
  commode:{n:'Commode',w:1,h:2,cost:{bois:8}},
  coffre:{n:'Coffre',w:1,h:1,cost:{bois:6,fer:1}},
  plante:{n:'Plante',w:1,h:1,cost:{pierre:2}},
  lanterne:{n:'Lanterne',w:1,h:1,cost:{cuivre:1}},
  tapis:{n:'Tapis',w:2,h:2,cost:{laine:4},rug:true}
};
const SKEY={coffre:'chest',lanterne:'lamp'};
const ROOM=[
  {k:'lit',gx:0,gy:5},{k:'chevet',gx:2,gy:5},{k:'plante',gx:3,gy:5},{k:'biblio',gx:5,gy:5},{k:'tapis',gx:2,gy:8},{k:'table',gx:2,gy:8},{k:'tabouret',gx:1,gy:9},{k:'tabouret',gx:4,gy:9},{k:'canape',gx:5,gy:11},{k:'coffre',gx:0,gy:11},{k:'lanterne',gx:7,gy:8}
];
function drawFurn(o){const c=CAT[o.k],s=SPR[SKEY[o.k]||o.k];put(s,(o.gx+c.w/2)*48,(o.gy+c.h)*48-2);}

/* ---------- objets de scène (tri en profondeur) ---------- */
function sceneObjs(){
  const L=[];
  if(S.scene==='jardin'){
    L.push([216,()=>put(SPR.lamp,250,216)]);
    L.push([262,()=>put(SPR.apple,326,262)]);
    L.push([400,()=>put(SPR.scare,24,400)]);
    if(TREE.hp>0)L.push([TREE.y+168,()=>{const sx=Math.sin(TREE.shake*22)*TREE.shake*4;put(SPR.tree,TREE.x+54+sx,TREE.y+168);}]);
    else L.push([TREE.y+150,()=>put(SPR.stump,TREE.x+54,TREE.y+168)]);
    ROCKS.forEach(r=>{if(r.hp>0)L.push([r.y+48,()=>put(SPR.rock,r.x+24+Math.sin(r.shake*22)*r.shake*3,r.y+48)]);});
    L.push([600,()=>put(SPR.bush,176,606)]);L.push([670,()=>put(SPR.bush,350,672)]);
    SLOTS.forEach((s,i)=>L.push([s.y+46,()=>drawPlant(i,S.t)]));
    for(let i=0;i<16;i++){const x=hs(i,21)%360+12,y=hs(i,22)%400+250;if(x>FIELD.x-12&&x<FIELD.x+FIELD.cols*48+12&&y>FIELD.y-12&&y<FIELD.y+FIELD.rows*48+12)continue;if(x>TREE.x-20&&y>TREE.y)continue;if(y<230&&x<230)continue;if(x<50&&y>300&&y<440)continue;if(y>690)continue;
      const t=SPR.tuft[1];L.push([y,()=>put(t,x,y)]);}
    [[300,600],[20,250],[100,680],[350,540],[196,246]].forEach((p,i)=>{const t=SPR.meadow[i%4];L.push([p[1],()=>put(t,p[0],p[1])]);});
  }
  if(S.scene==='etable'){
    L.push([287,()=>put(SPR.barn,192,287)]);
    L.push([318,()=>put(SPR.barrel,330,326)]);
    L.push([330,()=>put(SPR.crate,28,330)]);
    L.push([300,()=>put(SPR.tuft[1],350,296)]);
    ANIM.forEach(a=>L.push([a.y,()=>drawAnimal(a)]));
  }
  if(S.scene==='maison'){
    L.push([100,()=>put(SPR.win,150,158)]);
    L.push([100,()=>put(SPR.win,258,158)]);
    L.push([100,()=>put(SPR.clock,70,140)]);
    L.push([240,()=>put(SPR.door,362,240)]);
    ROOM.forEach(o=>{const c=CAT[o.k];L.push([c.rug?250:(o.gy+c.h)*48,()=>drawFurn(o)]);});
  }
  if(S.scene==='mine'){
    L.push([700,()=>put(SPR.chest,300,700)]);
    NODES.forEach(n=>{if(n.hp>0){const c=nodeSpr(n);L.push([n.y+48,()=>put(c,n.x+24+Math.sin(n.shake*22)*n.shake*3,n.y+48)]);}});
  }
  return L;
}
/* ---------- dessin ---------- */
function drawPlant(i,t){
  const p=GARDEN[i],st=stageOf(p);if(st<0)return;
  const P=SPDEF[p.sp],s=SLOTS[i],cx=s.x+24,by=s.y+45;
  if(st===0){put(SPR.seeds,cx,by);return;}
  if(st===1){put(SPR.sprout,cx,by);return;}
  if(st===2){put(SPR.budp,cx,by);g.fillStyle=P.bud;g.fillRect(cx-3,by-SPR.budp.height+2,6,6);return;}
  const sw=Math.round(Math.sin(t/700+i)*1);
  if(st===4){put(P.sieste,cx,by+2);const z=Math.floor(t/500)%4;[0,1].forEach(k=>{const q=(z+k*2)%4,zy=by-58-q*3,zx=cx+14+q;
    g.fillStyle='#3a2a20';g.fillRect(zx-1,zy-1,14,14);g.fillStyle='#fff';g.fillRect(zx,zy,12,3);g.fillRect(zx+7,zy+3,3,3);g.fillRect(zx+4,zy+6,3,3);g.fillRect(zx,zy+9,12,3);});return;}
  put(P.fleur,cx+sw,by);
  if(p.seedAt&&now()>=p.seedAt){g.fillStyle='#fff3a0';g.fillRect(cx+16,by-82+Math.round(Math.sin(t/300+i)*2),5,5);}
}
const WALK=[0,1,2,3,4,5];
function boySheet(kind,dir){return IMG['boy_'+kind+'_'+dir];}
function drawPlayer(){
  const f=PL.face,dir=f===0?'down':f===3?'up':'side',flip=f===1;
  let kind,fr;
  if(PL.anim){kind=PL.anim.kind;const k=(S.t-PL.anim.t0)/PL.anim.dur;fr=Math.min(6,Math.floor(k*7));}
  else if(PL.moving){kind='walk';fr=Math.floor(S.t/110)%6;}
  else{kind='idle';fr=Math.floor(S.t/260)%6;}
  const im=boySheet(kind,dir),x=Math.round(PL.x),y=Math.round(PL.y);
  if(flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(im,fr*64,0,64,64,-96,y-123,192,192);g.restore();}
  else g.drawImage(im,fr*64,0,64,64,x-96,y-123,192,192);
}
function drawAnimal(a){
  const im=IMG[a.sheet],f=a.face,row=f===0?2:f===3?0:4,flip=f===1;
  const n=a.moving?Math.floor(S.t/130+a.t*7)%10:0,r=row+(n>=6?1:0),c=n%6;
  const x=Math.round(a.x),y=Math.round(a.y);
  if(flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(im,c*64,r*64,64,64,-96,y-150,192,192);g.restore();}
  else g.drawImage(im,c*64,r*64,64,64,x-96,y-150,192,192);
  if(a.ready){const by=y-a.h-6+Math.sin(S.t/300+a.t)*2;const ic=IC[a.prod];g.fillStyle='rgba(255,251,233,.95)';g.strokeStyle='#6d3a1b';g.lineWidth=3;g.beginPath();g.arc(x,by-10,17,0,7);g.fill();g.stroke();g.drawImage(ic,x-14,by-24,28,28);}
}
function update(dt){
  S.t+=dt*1000;
  const tn=now();
  [TREE].concat(ROCKS,NODES).forEach(o=>{if(o.hp<=0&&tn>=o.back)o.hp=o.max;});
  ANIM.forEach(a=>{a.ready=!!a.prod&&tn>=a.readyAt;});
  {const h=new Date().getHours();S.night=S.nightMode==='nuit'||(S.nightMode==='auto'&&(h>=21||h<6));}
  if(S.scene==='ferme')FE.update(dt);
  else if(PL.anim&&S.t-PL.anim.t0>=PL.anim.dur){const f=PL.anim.cb;PL.anim=null;if(f)f();}
  if(S.scene!=='ferme'&&!PL.anim&&PL.tx!==null){
    const dx=PL.tx-PL.x,dy=PL.ty-PL.y,d=Math.hypot(dx,dy);
    if(d<2){PL.tx=null;PL.moving=false;if(PL.act){const f=PL.act;PL.act=null;f();}}
    else{PL.moving=true;const v=170*dt;PL.x+=dx/d*Math.min(v,d);PL.y+=dy/d*Math.min(v,d);
      if(Math.abs(dx)>Math.abs(dy))PL.face=dx>0?2:1;else PL.face=dy>0?0:3;}
  }
  if(S.scene==='etable')ANIM.forEach(a=>{
    if(Math.random()<dt*.35){a.tx=Math.max(70,Math.min(310,a.x+(Math.random()*2-1)*90));a.ty=Math.max(350,Math.min(585,a.y+(Math.random()*2-1)*60));}
    const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);
    if(d>2){const v=(a.k==='hen'?30:20)*dt;a.moving=true;a.x+=dx/d*Math.min(v,d);a.y+=dy/d*Math.min(v,d);
      a.face=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3);}else a.moving=false;
  });
  [TREE].concat(ROCKS,NODES).forEach(o=>{if(o.shake>0)o.shake=Math.max(0,o.shake-dt*3);});
  S.fx=S.fx.filter(f=>S.t-f.t0<f.life);
}
function glow(x,y,r,a){const gl=g.createRadialGradient(x,y,4,x,y,r);gl.addColorStop(0,'rgba(255,200,90,'+a+')');gl.addColorStop(1,'rgba(255,200,90,0)');g.fillStyle=gl;g.fillRect(x-r,y-r,r*2,r*2);}
function draw(){
  if(S.scene==='ferme'){g.save();g.translate(-Math.round(FE.cam.x),-Math.round(FE.cam.y));FE.draw();}
  else{
  g.drawImage(GR[S.scene],0,0);
  if(S.scene==='jardin'){
    SLOTS.forEach((s,i)=>{const p=GARDEN[i];if(!p.sp||now()-p.water>WET)return;tile(g,IMG.wetdirt,9,2,s.x,s.y);});
  }
  if(S.scene==='maison'&&S.night===false){}
  const L=sceneObjs();
  L.push([PL.y,drawPlayer]);
  L.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  }
  if(S.scene==='maison'&&S.edit){g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1;for(let x=0;x<=W;x+=48){g.beginPath();g.moveTo(x,240);g.lineTo(x,720);g.stroke();}for(let y=240;y<=720;y+=48){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}}
  S.fx.forEach(fx=>{const k=(S.t-fx.t0)/fx.life;
    if(fx.type==='eau'){g.fillStyle='#8fd0ff';for(let i=0;i<7;i++){const yy=fx.y-54+((k*3+i*.17)%1)*60;g.fillRect(fx.x-18+i*6,yy,3,6);}
      if(k>.3){g.fillStyle='#fff7b0';for(let i=0;i<4;i++)g.fillRect(fx.x-15+i*9,fx.y-24-(k-.3)*36+(i%2)*6,3,3);}}
    if(fx.type==='graine'){g.fillStyle='#e8c070';for(let i=0;i<5;i++)g.fillRect(fx.x-12+i*6,fx.y-12-k*24*(i%2+1),3,3);}
    if(fx.type==='eclat'){g.fillStyle=fx.col||'#d8b078';for(let i=0;i<7;i++){const a=i*0.9+fx.x;g.fillRect(fx.x+Math.cos(a)*k*34,fx.y-10+Math.sin(a)*k*26+k*k*30,4,4);}}
    if(fx.type==='coeur'){g.font='22px serif';g.textAlign='center';g.globalAlpha=1-k;g.fillText('❤️',fx.x,fx.y-k*40);g.globalAlpha=1;}
    if(fx.type==='txt'){g.font='800 17px Nunito, sans-serif';g.textAlign='center';g.globalAlpha=Math.min(1,2-2*k);g.lineWidth=4;g.strokeStyle='#4a2a12';g.strokeText(fx.txt,fx.x+(fx.ic?12:0),fx.y-k*36);g.fillStyle='#fff6cc';g.fillText(fx.txt,fx.x+(fx.ic?12:0),fx.y-k*36);
      if(fx.ic&&IC[fx.ic])g.drawImage(IC[fx.ic],fx.x-g.measureText(fx.txt).width/2-14,fx.y-k*36-18,24,24);g.globalAlpha=1;}
  });
  if(S.scene==='ferme')g.restore();
  if((S.scene==='ferme'||S.scene==='jardin'||S.scene==='etable')&&S.rain){g.fillStyle='rgba(120,130,150,.18)';g.fillRect(0,0,W,H);g.fillStyle='#a6cfee';
    for(let i=0;i<70;i++){const x=(hs(i,7)%420+S.t*.04)%400,y=((hs(i,9)*.8+S.t*.4*(1+hs(i,3)/1000))%800);g.fillRect(Math.round(x-y*.05),Math.round(y),2,7);}}
  if(S.night){
    if(S.scene==='ferme'||S.scene==='jardin'||S.scene==='etable'){
      g.fillStyle='rgba(22,26,88,.5)';g.fillRect(0,0,W,H);
      g.globalCompositeOperation='lighter';
      if(S.scene==='ferme')FE.lumieres().forEach(l=>glow(l[0],l[1],l[2],.55));else if(S.scene==='jardin')glow(250,150,120,.6);else glow(192,260,170,.4);
      g.globalCompositeOperation='source-over';
      for(let i=0;i<9;i++){const x=20+hs(i,11)%340+Math.sin(S.t/900+i)*14,y=260+hs(i,13)%400+Math.cos(S.t/1100+i*2)*10;if(Math.sin(S.t/500+i*3)>-.3){g.fillStyle='#fff3a0';g.fillRect(Math.round(x),Math.round(y),3,3);}}
    } else if(S.scene==='maison'){
      g.fillStyle='rgba(22,26,88,.42)';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';glow(192,300,230,.7);ROOM.forEach(o=>{if(o.k==='lanterne')glow(o.gx*48+24,o.gy*48+20,100,.55);});g.globalCompositeOperation='source-over';
    }
  }
  if(S.scene==='mine'){
    const gl=g.createRadialGradient(PL.x,PL.y-40,40,PL.x,PL.y-40,300);gl.addColorStop(0,'rgba(10,6,20,0)');gl.addColorStop(1,'rgba(10,6,20,.7)');g.fillStyle=gl;g.fillRect(0,0,W,H);
    g.globalCompositeOperation='lighter';glow(PL.x,PL.y-40,130,.18);g.globalCompositeOperation='source-over';
  }
}
let last=0;
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;update(dt);draw();}

/* ---------- sauvegarde ---------- */
const CLE='racines.save';
function snapshot(){return {v:1,seen:now(),garden:GARDEN,seeds:S.seeds,sel:S.seedSel,res:S.res,disc:S.disc,room:ROOM,nA:N_ANIM,
  anim:ANIM.map(a=>({love:a.love,readyAt:a.readyAt})),obj:[TREE].concat(ROCKS,NODES).map(o=>({hp:o.hp,back:o.back})),nm:S.nightMode,tool:S.tool,ferme:FE.snapshot()};}
function save(){try{localStorage.setItem(CLE,JSON.stringify(snapshot()));}catch(e){}}
function charger(){
  let d=null;try{d=JSON.parse(localStorage.getItem(CLE)||'null');}catch(e){}
  if(!d||d.v!==1)return null;
  d.garden.forEach((p,i)=>{if(i<GARDEN.length)GARDEN[i]=p;});
  Object.assign(S.seeds,d.seeds);Object.assign(S.res,d.res);S.disc=d.disc||S.disc;S.seedSel=d.sel||S.seedSel;S.nightMode=d.nm||'auto';
  if(d.room){ROOM.length=0;d.room.forEach(o=>{if(CAT[o.k])ROOM.push(o);});}
  N_ANIM=d.nA||N_ANIM;
  (d.obj||[]).forEach((o,i)=>{const t=[TREE].concat(ROCKS,NODES)[i];if(t){t.hp=o.hp;t.back=o.back;}});
  return d;
}
/* ---------- interface ---------- */
const U=n=>{const c=mk(16,16);c.getContext('2d').drawImage(IMG.uiicons,2*64+UIC[n][0]*16,UIC[n][1]*16,16,16,0,0,16,16);return c.toDataURL();};
const UIC={gear:[0,0],home:[1,0],plus:[2,0],check:[0,1],x:[1,1],help:[2,1],dollar:[0,2],star:[2,3],cart:[3,3],excl:[0,3],play:[2,2],pause:[1,2],back:[3,1]};
const UIcache={};
const uimg=n=>'<img src="'+(UIcache[n]||(UIcache[n]=U(n)))+'" alt="">';
function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('hide');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.add('hide'),6500);}
function bulle(txt,x,y){const b=$('bulle');b.textContent=txt;const k=$('phone').clientWidth/W;b.style.left=(x*k)+'px';b.style.top=(y*k)+'px';b.classList.add('on');clearTimeout(bulle.t);bulle.t=setTimeout(()=>b.classList.remove('on'),1800);}
function floatTxt(txt,x,y,ic){S.fx.push({type:'txt',txt,x,y,t0:S.t,life:1300,ic});}
function fmt(ms){const m=Math.max(1,Math.ceil(ms/60000)),h=Math.floor(m/60),mm=m%60;return h?h+' h '+(mm<10?'0':'')+mm:mm+' min';}
const LBL={bois:'Bois',pierre:'Pierre',cuivre:'Cuivre',fer:'Fer',or:'Or',cristal:'Cristal',lait:'Lait',laine:'Laine',oeufs:'Œufs'};
const im=k=>'<img class="ic" src="'+ICU[k]+'" alt="">';
function gain(res,n,x,y){S.res[res]=(S.res[res]||0)+n;floatTxt('+'+n+' '+LBL[res],x,y,res);save();}
function costTxt(c){return Object.keys(c).map(k=>c[k]+im(k)).join(' ');}
function canPay(c){return Object.keys(c).every(k=>(S.res[k]||0)>=c[k]);}
function pay(c){Object.keys(c).forEach(k=>S.res[k]-=c[k]);}
function costPlain(c){return Object.keys(c).map(k=>c[k]+' '+LBL[k]).join(', ');}
function goAct(x,y,face,cb){PL.tx=x;PL.ty=y;PL.act=()=>{if(face!==undefined)PL.face=face;cb();};PL.moving=true;}
function swing(cb,kind,dur){PL.anim={t0:S.t,dur:dur||620,cb,kind:kind||'chop'};}
/* bulle d'actions posée sur l'objet touché */
function closeCtx(){$('ctx').classList.add('hide');}
function ctx(x,y,title,sub,btns){
  const c=$('ctx');
  c.innerHTML=`<b>${title}</b>${sub?`<small id="cs">${sub}</small>`:''}<div class="cb">${btns.map((b,i)=>`<button data-i="${i}" ${b.off?'disabled':''}>${b.ic}<span>${b.t}</span></button>`).join('')}</div>`;
  c.classList.remove('hide');
  const k=$('phone').clientWidth/W,pw=$('phone').clientWidth,w=c.offsetWidth;
  let left=x*k;left=Math.max(w/2+6,Math.min(pw-w/2-6,left));
  c.style.left=left+'px';c.style.top=Math.max(c.offsetHeight+50,y*k)+'px';c.style.setProperty('--ax',(50+((x*k-left)/w)*100)+'%');
  c.querySelectorAll('button').forEach(bt=>bt.onclick=()=>btns[+bt.dataset.i].f());
}
function say(t){const e=$('cs');if(e)e.textContent=t;}
/* ---------- les fleurs ---------- */
function decouvrir(sp){if(S.disc[sp])return;S.disc[sp]=true;toast('Nouvelle espèce dans l’herbier : '+SPDEF[sp].n+' !');save();}
function openPlot(i){
  const p=GARDEN[i],s=SLOTS[i],ax=s.x+24,ay=s.y-70,re=()=>openPlot(i);
  if(!p.sp){
    const own=RING.filter(k=>S.seeds[k]>0);
    if(!own.length){ctx(ax,ay+30,'Emplacement libre','Tu n’as plus de graines : récolte-en sur une fleur épanouie.',[]);return;}
    ctx(ax,ay+30,'Emplacement libre','Quelle graine ?',own.map(k=>({ic:'<img src="'+ICU['s_'+k]+'">',t:SPDEF[k].n.split('-')[0]+' ×'+S.seeds[k],f:()=>planter(i,k)})));return;
  }
  const P=SPDEF[p.sp],st=stageOf(p),t=now();
  if(st===3)decouvrir(p.sp);
  const prete=st===3&&p.seedAt&&t>=p.seedAt;
  const sub=st===3?(prete?'En fleur · des graines sont prêtes':'En fleur · graines dans '+fmt(p.seedAt-t)):st===4?'Elle fait la sieste · un peu d’eau la réveille':ETAT[st][0].toUpperCase()+ETAT[st].slice(1)+' · fleurit dans '+fmt(p.at+p.dur-t);
  const b=[{ic:'<img src="'+ICU.arrosoir+'">',t:'Arroser',f:()=>{arroser(i);say(st===4?'Elle se réveille, toute contente.':'Ça fait du bien.');}}];
  if(st===3)b.push({ic:'<img src="'+ICU['s_'+p.sp]+'">',t:'Graines',off:!prete,f:()=>recolter(i)});
  b.push({ic:uimg('x'),t:'Arracher',f:()=>{S.seeds[p.sp]++;GARDEN[i]={sp:null};closeCtx();buildDock();save();bulle('Graine récupérée',ax,s.y-30);}});
  ctx(ax,ay,P.n,sub,b);
}
function planter(i,sp){
  const s=SLOTS[i];
  if(!(S.seeds[sp]>0)){bulle('Plus de graines !',s.x+24,s.y-6);return;}
  S.seeds[sp]--;if(S.seeds[sp]<=0)choisirGraine();
  const t=now();GARDEN[i]={sp,at:t,dur:SPDEF[sp].dur,water:t,seedAt:null};
  GARDEN[i].seedAt=t+SPDEF[sp].dur+GRAINES;
  S.fx.push({type:'graine',x:s.x+24,y:s.y+30,t0:S.t,life:900});
  closeCtx();buildDock();save();bulle('Planté !',s.x+24,s.y-6);
}
function arroser(i){
  const p=GARDEN[i],s=SLOTS[i],t=now();if(!p.sp)return;
  const st=stageOf(p);
  if(st===4){p.at=t-p.dur*.55;p.seedAt=t+GRAINES;}
  else if(st<3&&t-(p.boost||0)>4*HR){p.at-=p.dur*.06;p.boost=t;p.seedAt=p.at+p.dur+GRAINES;}
  p.water=t;S.fx.push({type:'eau',x:s.x+24,y:s.y+44,t0:S.t,life:1800});save();
}
function recolter(i){
  const p=GARDEN[i],s=SLOTS[i],t=now();if(!(p.seedAt&&t>=p.seedAt))return;
  const idx=RING.indexOf(p.sp);let nouv=[];
  for(let k=0;k<2;k++){
    let sp=p.sp;
    if(Math.random()<.22){const c=[RING[(idx+1)%RING.length],RING[(idx+RING.length-1)%RING.length],RING[(idx+2)%RING.length],RING[(idx+RING.length-2)%RING.length]];sp=c[Math.floor(Math.random()*c.length)];}
    S.seeds[sp]++;if(!S.disc[sp])nouv.push(sp);
    floatTxt('+1 graine',s.x+24+(k?14:-14),s.y-10-k*14);
  }
  p.seedAt=t+GRAINES;nouv.forEach(decouvrir);buildDock();save();
  openPlot(i);
}
function choisirGraine(){const own=RING.filter(k=>S.seeds[k]>0);if(own.length&&!own.includes(S.seedSel))S.seedSel=own[0];}
function toucherSlot(i){
  const s=SLOTS[i];
  goAct(s.x+24,s.y+66,3,()=>{
    const p=GARDEN[i];
    if(S.tool==='arrosoir'){swing(()=>{if(p.sp){arroser(i);bulle('Ça fait du bien',s.x+24,s.y-30);}else bulle('Rien à arroser',s.x+24,s.y-30);},'water');}
    else if(S.tool==='graines'){if(!p.sp)planter(i,S.seedSel);else openPlot(i);}
    else if(S.tool==='hache'||S.tool==='pioche'){bulle(S.tool==='hache'?'On ne coupe pas les fleurs !':'Pas de cailloux ici',s.x+24,s.y-30);}
    else openPlot(i);
  });
}
function frapper(o,outil,opts){
  if(S.tool!==outil){bulle('Il me faut '+(outil==='hache'?'la hache':'la pioche'),PL.x,PL.y-130);return false;}
  swing(()=>{o.hp--;o.shake=1;S.fx.push({type:'eclat',x:opts.x,y:opts.y,t0:S.t,life:500,col:opts.col});
    if(o.hp<=0){o.back=now()+opts.retour;gain(opts.res,opts.n,opts.x,opts.y-20);if(opts.fin)bulle(opts.fin,opts.x,opts.y-70);}
    else floatTxt(o.hp+' coup'+(o.hp>1?'s':'')+' restant'+(o.hp>1?'s':''),opts.x,opts.y-10);},outil==='hache'?'chop':'mine');
  return true;
}
/* ---------- les animaux ---------- */
function openAnimal(a){
  const coeurs='❤'.repeat(a.love)+'♡'.repeat(5-a.love),nom=a.k==='hen'?'Poule':a.name,t=now();
  const pi=a.prod==='lait'?'lait':a.prod==='laine'?'laine':'oeufs';
  const sub=coeurs+(a.prod?(a.ready?' · '+(a.prod==='lait'?'lait prêt':a.prod==='laine'?'laine prête':'œuf prêt'):' · prochain dans '+fmt(a.readyAt-t)):'');
  const b=[{ic:'🤚',t:'Caresser',f:()=>{a.love=Math.min(5,a.love+1);S.fx.push({type:'coeur',x:a.x,y:a.y-a.h,t0:S.t,life:1100});save();openAnimal(a);}},
    {ic:'🌾',t:'Nourrir',f:()=>{a.love=Math.min(5,a.love+1);floatTxt('Miam !',a.x,a.y-a.h);save();openAnimal(a);}}];
  if(a.prod)b.push({ic:'<img src="'+ICU[pi]+'">',t:a.prod==='lait'?'Traire':a.prod==='laine'?'Tondre':'Ramasser',off:!a.ready,f:()=>{
    const cool=ALL_ANIM[ANIM.indexOf(a)][4].cool,bonus=a.love>=4?1:0;
    a.readyAt=t+cool;if(a.prod==='lait')gain('lait',1+bonus,a.x,a.y-a.h);else if(a.prod==='laine')gain('laine',2+bonus,a.x,a.y-a.h);else gain('oeufs',1+bonus,a.x,a.y-a.h);openAnimal(a);}});
  ctx(a.x,a.y-a.h-34,nom,sub,b);
}
function openBarn(){
  const full=N_ANIM>=ALL_ANIM.length;
  ctx(192,60,'L’étable',N_ANIM+' bêtes sur '+ALL_ANIM.length+' places · les bêtes aimées (4 cœurs) produisent plus',[{ic:uimg('plus'),t:full?'Complète':'Accueillir',off:full,f:()=>{const c={bois:20,pierre:10};if(!canPay(c)){say('Il manque : '+costPlain(c));return;}pay(c);N_ANIM++;initAnimals(ANIM.map(a=>({love:a.love,readyAt:a.readyAt})));save();closeCtx();toast('Une nouvelle bête est arrivée : '+ALL_ANIM[N_ANIM-1][1]);}}]);
  say('Accueillir une bête : '+costPlain({bois:20,pierre:10}));
}
/* ---------- panneaux plein écran ---------- */
function over(html){$('overBody').innerHTML=html+'<button class="x" id="ovX">'+uimg('x')+'</button>';$('over').classList.remove('hide');$('ovX').onclick=closeOver;}
function closeOver(){$('over').classList.add('hide');}
$('over').addEventListener('pointerdown',e=>{if(e.target===$('over'))closeOver();});
function openSac(){over('<h1>Sac à dos</h1><div class="sac">'+Object.keys(LBL).map(k=>`<div>${im(k)}${LBL[k]} ×${S.res[k]||0}</div>`).join('')+'</div><h1 style="font-size:16px;margin-top:12px">Graines</h1><div class="sac">'+RING.filter(k=>S.disc[k]||S.seeds[k]>0).map(k=>`<div>${im('s_'+k)}${SPDEF[k].n} ×${S.seeds[k]}</div>`).join('')+'</div>');}
function openHerb(){
  const nd=RING.filter(k=>S.disc[k]).length;
  over('<h1>Herbier</h1><small>'+nd+' espèce'+(nd>1?'s':'')+' découverte'+(nd>1?'s':'')+' sur '+RING.length+' (d’autres viendront)</small><div class="grille" id="grille"></div><div id="page"><b>Journal de l’ancien jardinier</b>Touche une espèce pour lire sa page. Les graines d’une fleur peuvent donner une espèce voisine.</div>');
  const gr=$('grille');
  const paint=(src)=>{const cc=document.createElement('canvas');cc.width=16;cc.height=32;const x=cc.getContext('2d');x.imageSmoothingEnabled=false;const w=src.width/K,h=src.height/K;x.drawImage(src,0,0,src.width,src.height,Math.round((16-w)/2),32-h,w,h);return cc;};
  Object.keys(SPDEF).forEach((k,i)=>{const P=SPDEF[k],ok=!!S.disc[k],c=document.createElement('div');c.className='card'+(ok?'':' vide');
    c.appendChild(paint(ok?P.fleur:P.sil));c.insertAdjacentHTML('beforeend','<span>'+(ok?P.n:'???')+'</span>');
    if(ok)c.onclick=()=>{$('page').innerHTML=`<b>Page ${i+1} — ${P.n}</b>« ${P.page} »<br><small>${P.coul} · ${P.forme} · ${P.taille} · ${fmt(P.dur)} de pousse</small>`;};gr.appendChild(c);});
}
/* aménager : une bande de meubles en bas */
function buildStrip(){
  const st=$('strip');st.innerHTML='';
  Object.keys(CAT).forEach(k=>{
    const c=CAT[k],b=document.createElement('button');b.className=S.pick===k?'sel':'';
    const cv2=mk(36,36),sp=SPR[SKEY[k]||k],r=Math.min(34/sp.width,34/sp.height);
    cv2.getContext('2d').drawImage(sp,0,0,sp.width,sp.height,(36-sp.width*r)/2,(36-sp.height*r)/2,sp.width*r,sp.height*r);
    b.appendChild(cv2);b.insertAdjacentHTML('beforeend','<span>'+c.n+'</span><small>'+costTxt(c.cost)+'</small>');
    b.onclick=()=>{S.pick=k;buildStrip();};st.appendChild(b);
  });
}
function setEdit(on){S.edit=on;$('strip').classList.toggle('hide',!on);if(on){buildStrip();toast('Choisis un meuble puis touche le sol ; touche un meuble pour le reprendre');}buildMenu();}
/* ---------- le pointeur sur la scène ---------- */
cv.addEventListener('pointerdown',e=>{
  const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
  $('menu').classList.add('hide');
  const wasCtx=!$('ctx').classList.contains('hide');closeCtx();
  const sc=S.scene;
  if(sc==='ferme'){if(!wasCtx)FE.tap(x,y);return;}
  if(sc==='jardin'){
    for(let i=0;i<SLOTS.length;i++){const s=SLOTS[i];if(x>=s.x&&x<s.x+48&&y>=s.y-30&&y<s.y+48){toucherSlot(i);return;}}
    if(TREE.hp>0&&x>TREE.x+10&&x<TREE.x+100&&y>TREE.y&&y<TREE.y+170){goAct(TREE.x+54,Math.min(690,TREE.y+178),3,()=>{frapper(TREE,'hache',{x:TREE.x+54,y:TREE.y+120,res:'bois',n:4,retour:6*HR,col:'#9a6a3a',fin:'L’arbre est tombé ! Il repoussera.'});});return;}
    for(const rk of ROCKS){if(rk.hp>0&&x>rk.x-6&&x<rk.x+54&&y>rk.y-6&&y<rk.y+54){goAct(rk.x+24,rk.y+76,3,()=>{frapper(rk,'pioche',{x:rk.x+24,y:rk.y+20,res:'pierre',n:3,retour:4*HR,col:'#a8a8a0'});});return;}}
    if(wasCtx)return;
    PL.tx=Math.max(24,Math.min(360,x));PL.ty=Math.max(60,Math.min(700,y));PL.act=null;PL.moving=true;return;
  }
  if(sc==='etable'){
    for(const a of ANIM){if(Math.abs(x-a.x)<a.h*.45&&y>a.y-a.h&&y<a.y+8){goAct(a.x,a.y+22,3,()=>openAnimal(a));return;}}
    if(y>20&&y<290&&x>57&&x<327){goAct(192,330,3,openBarn);return;}
    if(wasCtx)return;
    PL.tx=Math.max(40,Math.min(344,x));PL.ty=Math.max(330,Math.min(690,y));PL.act=null;PL.moving=true;return;
  }
  if(sc==='maison'){
    if(S.edit){
      if(y<240)return;
      const gx=Math.floor(x/48),gy=Math.floor(y/48);
      for(let i=ROOM.length-1;i>=0;i--){const o=ROOM[i],c=CAT[o.k];if(gx>=o.gx&&gx<o.gx+c.w&&gy>=o.gy&&gy<o.gy+c.h){ROOM.splice(i,1);Object.keys(c.cost).forEach(k=>S.res[k]+=c.cost[k]);floatTxt('Repris',x,y);save();return;}}
      if(!S.pick){bulle('Choisis un meuble',x,y);return;}
      const c=CAT[S.pick];
      if(gx+c.w>8||gy+c.h>13||gy<5){bulle('Ça ne rentre pas',x,y);return;}
      if(!canPay(c.cost)){bulle('Il manque : '+costPlain(c.cost),x,y);return;}
      pay(c.cost);ROOM.push({k:S.pick,gx,gy});floatTxt('Posé !',x,y);save();return;
    }
    PL.tx=Math.max(30,Math.min(354,x));PL.ty=Math.max(300,Math.min(690,y));PL.act=null;PL.moving=true;return;
  }
  if(sc==='mine'){
    for(const n of NODES){if(n.hp>0&&x>n.x-4&&x<n.x+52&&y>n.y-4&&y<n.y+52){goAct(n.x+24,n.y+82,3,()=>{frapper(n,'pioche',{x:n.x+24,y:n.y+24,res:n.res,n:n.n,retour:12*HR,col:n.res==='or'?'#f4cf3a':n.res==='cristal'?'#58a8ff':n.res==='cuivre'?'#d98a4a':'#b8b8c4'});});return;}}
    if(wasCtx)return;
    PL.tx=Math.max(60,Math.min(324,x));PL.ty=Math.max(270,Math.min(690,y));PL.act=null;PL.moving=true;return;
  }
});
/* ---------- la barre : un bouton de lieu, puis les outils du lieu ---------- */
const LIEUX=[['ferme','🌾','La ferme'],['jardin','🌸','Le jardin de fleurs'],['etable','🐄','L’étable'],['maison','🏠','La maison'],['mine','⛏️','La mine']];
function iconCanvas(c){const k=mk(16,16);k.getContext('2d').drawImage(c,0,0);return k;}
function lieux(){ctx(46,690,'Aller à…','',LIEUX.map(l=>({ic:l[1],t:l[2].replace(/^(La |Le |L’)/,''),f:()=>setScene(l[0])})));}
function buildDock(){
  const d=$('dock');d.innerHTML='';
  const l=LIEUX.find(q=>q[0]===S.scene),b0=document.createElement('button');b0.className='db lieu';b0.textContent=l[1];b0.onclick=()=>{const o=!$('ctx').classList.contains('hide');closeCtx();if(!o)lieux();};d.appendChild(b0);
  d.insertAdjacentHTML('beforeend','<div class="sep"></div>');
  const ferme=S.scene==='ferme';
  const outils=ferme?[{id:'hache',img:'hache'},{id:'pioche',img:'pioche'},{id:'houe',img:'houe'},{id:'arrosoir',img:'arrosoir'},{id:'graines',img:'c_'+FE.F.cult,n:FE.F.graines[FE.F.cult]||0,seed:true},{id:'construire',img:'construire'}]
    :[{id:'arrosoir',img:'arrosoir'},{id:'graines',img:'s_'+S.seedSel,n:S.seeds[S.seedSel],seed:true},{id:'hache',img:'hache'},{id:'pioche',img:'pioche'}];
  if(!ferme&&(S.tool==='houe'||S.tool==='construire'))S.tool='main';
  outils.forEach(s=>{
    const on=S.tool===s.id,b=document.createElement('button');b.className='db'+(on?' on':'');
    if(!IC[s.img]){const c=mk(16,16);const cu=FE.CU[s.img.slice(2)];if(cu)c.getContext('2d').drawImage(IMG.crops,cu.pk*16,cu.y,16,16,0,0,16,16);IC[s.img]=c;}
    b.appendChild(iconCanvas(IC[s.img]));
    if(s.seed){const n=document.createElement('i');n.textContent='×'+s.n;b.appendChild(n);}
    b.onclick=()=>{closeCtx();
      if(!ferme&&s.seed&&on){const own=RING.filter(k=>S.seeds[k]>0);if(own.length>1){S.seedSel=own[(own.indexOf(S.seedSel)+1)%own.length];toast(SPDEF[S.seedSel].n+' · ×'+S.seeds[S.seedSel]);}}
      else S.tool=on?'main':s.id;
      buildDock();save();};
    d.appendChild(b);
  });
  FE.bande();
}
function buildMenu(){
  const m=$('menu'),modes={auto:'Auto',jour:'Jour',nuit:'Nuit'};
  const items=[['cart','Sac à dos',()=>openSac()],['star','Herbier',()=>openHerb()]];
  if(S.scene==='maison')items.push(['home',S.edit?'Terminer l’aménagement':'Aménager la maison',()=>setEdit(!S.edit)]);
  items.push(['pause','Lumière : '+modes[S.nightMode],()=>{S.nightMode=S.nightMode==='auto'?'jour':S.nightMode==='jour'?'nuit':'auto';save();buildMenu();}]);
  items.push(['x','Nouvelle partie',()=>{if(confirm('Effacer le jardin et recommencer ?')){try{localStorage.removeItem(CLE);}catch(e){}location.reload();}}]);
  m.innerHTML='';
  items.forEach(it=>{const b=document.createElement('button');b.innerHTML=uimg(it[0])+'<span>'+it[1]+'</span>';b.onclick=()=>{m.classList.add('hide');it[2]();};m.appendChild(b);});
  m.insertAdjacentHTML('beforeend','<hr><a href="../index.html" class="ludo-retour">'+uimg('back')+'<span>Retour à la Ludothèque</span></a>');
}
$('menuB').onclick=()=>{closeCtx();buildMenu();$('menu').classList.toggle('hide');};
const POS={ferme:{x:112,y:256},jardin:{x:112,y:256},etable:{x:192,y:340},maison:{x:200,y:340},mine:{x:200,y:340}};
function setScene(n){
  S.scene=n;if(S.edit)setEdit(false);
  PL.x=POS[n].x;PL.y=POS[n].y;PL.tx=null;PL.act=null;PL.anim=null;PL.moving=false;PL.face=0;
  if(n==='ferme')FE.entrer();
  closeCtx();closeOver();$('menu').classList.add('hide');buildDock();
}
function horloge(){const d=new Date();$('heure').textContent=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
  const j=['Dim.','Lun.','Mar.','Mer.','Jeu.','Ven.','Sam.'],mo=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  $('jour').textContent=j[d.getDay()]+' '+d.getDate()+' '+mo[d.getMonth()];$('meteoI').textContent=S.night?'🌙':'☀️';}
function absence(d){
  if(!d||!d.ferme)return 'Ta ferme ! Prends la houe et touche l’herbe pour retourner la terre, puis sème tes radis et arrose-les.';
  const t=now(),from=d.seen;let fl=0,lait=0,laine=0,oeufs=0;
  GARDEN.forEach(p=>{if(p.sp){const b=p.at+p.dur;if(b>from&&b<=t)fl++;}});
  ANIM.forEach(a=>{if(a.prod&&a.readyAt>from&&a.readyAt<=t){if(a.prod==='lait')lait++;else if(a.prod==='laine')laine++;else oeufs++;}});
  const l=[],mu=FE.absence();if(mu)l.push(mu+' récolte'+(mu>1?'s':'')+' prête'+(mu>1?'s':'')+' au potager');if(fl)l.push(fl+' floraison'+(fl>1?'s':''));if(lait)l.push('du lait');if(laine)l.push('de la laine');if(oeufs)l.push(oeufs+' œuf'+(oeufs>1?'s':''));
  return l.length?'Pendant ton absence : '+l.join(', '):'';
}
let FE=null;
const FC={g,IMG,W,H,S,HR,now,mk,blobTuile,LBL,save:()=>save(),toast:t=>toast(t),bulle:(t,x,y)=>bulle(t,x,y),floatTxt:(t,x,y,ic)=>floatTxt(t,x,y,ic),gain:(r,n,x,y)=>gain(r,n,x,y),
  fmt:m=>fmt(m),dock:()=>buildDock(),strip:()=>FE.bande(),over:h=>over(h),canPay:c=>canPay(c),pay:c=>pay(c),costPlain:c=>costPlain(c),setScene:n=>setScene(n),
  argent:n=>{$('argent').textContent=n;},uiSrc:n=>UIcache[n]||(UIcache[n]=U(n)),
  icon:(im,sx,sy)=>{const k=im+sx+','+sy;if(ICU[k])return ICU[k];const c=mk(16,16);c.getContext('2d').drawImage(IMG[im],sx,sy,16,16,0,0,16,16);return ICU[k]=c.toDataURL();},
  eclat:(x,y,col)=>S.fx.push({type:'eclat',x,y,t0:S.t,life:500,col}),eau:(x,y)=>S.fx.push({type:'eau',x,y,t0:S.t,life:1500}),graine:(x,y)=>S.fx.push({type:'graine',x,y,t0:S.t,life:900})};
function start(){
  $('menuB').innerHTML=uimg('gear');
  buildSprites();FE=window.RacinesFerme(FC);buildJardin();buildEtable();buildMaison();buildMine();
  const d=charger();FE.init(d&&d.ferme);initAnimals(d&&d.anim);choisirGraine();S.tool=d&&d.tool&&d.tool!=='graines'?d.tool:'main';
  setScene('ferme');buildDock();buildMenu();horloge();setInterval(horloge,5000);
  const m=absence(d);if(m)toast(m);
  setInterval(save,10000);document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});window.addEventListener('pagehide',save);
  const h=location.hash.slice(1);if(h&&(GR[h]||h==='ferme'))setScene(h);
  requestAnimationFrame(loop);
}
window.Racines={get ferme(){return FE;},S,GARDEN,ANIM,TREE,ROCKS,NODES,ROOM,avancer(min){OFF+=min*60000;},etat(){return snapshot();},stage:stageOf,setScene,save,planter,recolter,arroser,SPDEF,RING};
})();
