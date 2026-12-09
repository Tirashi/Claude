/* ---------- Avant l'hiver, maquette 8 : simulation sur la grille fine (1 case ≈ 1 m) ---------- */
const $=s=>document.querySelector(s);
const W=144,H=88,SEASON=180,BELT=3,RCOV=9,RLINK=16,SEA=-.45;
const D=[[1,0],[0,1],[-1,0],[0,-1]],opp=d=>(d+2)%4;
const SAISONS=['Printemps','Été','Automne','Hiver'];
const RES=['bois','fer','cuivre','charbon','lingot','lcuivre','plaque','fil','poisson'];
const RN={bois:'Bois',fer:'Minerai de fer',cuivre:'Minerai de cuivre',charbon:'Charbon',lingot:'Lingots de fer',lcuivre:'Lingots de cuivre',plaque:'Plaques de fer',fil:'Fil de cuivre',poisson:'Poisson'};
const RC={bois:'Bois',fer:'Fer',cuivre:'Cuivre',charbon:'Charbon',lingot:'Lingot fer',lcuivre:'Lingot cuivre',plaque:'Plaque',fil:'Fil',poisson:'Poisson'};
const rn=r=>RN[r].toLowerCase();
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=t=>t*t*(3-2*t);
// bâtiments : empreinte w × h (la sortie est sur le côté +x quand d = 0), prix, kW, ouvriers, recette
const K={
  belt:{nom:'Tapis',w:1,h:1,cost:{bois:.5},desc:'Transporte une ressource, une case après l\'autre. Débit maximum : 180 / min.'},
  drill:{nom:'Foreuse',w:4,h:4,cost:{bois:6,lingot:4},kw:3,colon:1,cad:15,desc:'Se pose sur un gisement (au moins la moitié de l\'empreinte) : fer, charbon, puis cuivre avec le pack Cuivre.'},
  saw:{nom:'Exploitation forestière',court:'Forestière',w:4,h:4,cost:{bois:8},kw:0,colon:1,out:'bois',desc:'Se pose au bord d\'une forêt : plus il y a d\'arbres à 3 cases, plus elle coupe. Sans électricité.'},
  smelter:{nom:'Fonderie',w:5,h:5,cost:{bois:8,lingot:6},kw:4,colon:1,cad:15,desc:'Minerai + charbon donnent un lingot. Elle fond le premier minerai qu\'elle reçoit : fer, ou cuivre avec le pack Cuivre.'},
  wire:{nom:'Tréfilerie',w:5,h:5,cost:{bois:6,lingot:8},kw:3,colon:1,inp:{lcuivre:1},out:'fil',n:2,cad:20,tech:'cuivre',desc:'1 lingot de cuivre donne 2 bobines de fil.'},
  press:{nom:'Presse',w:6,h:5,cost:{lingot:14},kw:5,colon:1,inp:{lingot:1},out:'plaque',cad:15,tech:'usinage',desc:'1 lingot de fer donne 1 plaque de fer.'},
  fishery:{nom:'Pêcherie',w:4,h:4,cost:{bois:8},kw:0,colon:1,out:'poisson',cad:12,desc:'Se pose sur la grève, au bord de l\'eau. L\'hiver, la glace la ralentit de moitié.'},
  gen:{nom:'Centrale au charbon',court:'Centrale',w:6,h:6,cost:{bois:10,lingot:10},colon:1,inp:{charbon:1},desc:'Brûle du charbon (6 / min à pleine charge) et donne 20 kW. Alimente les machines à 9 cases autour.'},
  pole:{nom:'Pylône',w:1,h:1,cost:{bois:2},desc:'Prolonge le réseau : il se relie à un pylône ou une centrale à moins de 16 cases, et alimente les machines à 9 cases autour.'},
  stock:{nom:'Silo tampon',court:'Silo',w:3,h:3,cost:{lingot:4},cap:60,desc:'Garde jusqu\'à 60 ressources d\'une seule sorte et les rend au rythme où l\'aval les prend.'},
  house:{nom:'Immeuble ouvrier',court:'Immeuble',w:6,h:5,cost:{bois:12,lingot:4},desc:'Loge 8 ouvriers. Le village prend son poisson et son charbon (chauffage) à l\'entrepôt.'},
  depot:{nom:'Entrepôt central',w:8,h:8,desc:'Reçoit tout, par tous ses côtés. Son stock sert à construire, à nourrir et à chauffer le village.'},
  port:{nom:'Terminal du port',w:22,h:5,desc:'Il ne prend que ce que demande la livraison en cours et le charge sur le navire, au fur et à mesure. Livraison complète : le navire part et la Couronne envoie un pack de technologie.'},
};
const TOOLS=[{k:'belt',key:'1'},{k:'drill',key:'2'},{k:'saw',key:'3'},{k:'smelter',key:'4'},{k:'wire',key:'5'},{k:'press',key:'6'},{k:'fishery',key:'7'},{k:'gen',key:'8'},{k:'pole',key:'9'},{k:'stock',key:'0'},{k:'house',key:'H'},{k:'rm',key:'X'}];
const ICON={belt:'<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M7 10l3 2-3 2M13 10l3 2-3 2"/>',drill:'<circle cx="12" cy="12" r="7"/><path d="M12 7v10M7.7 14.5l8.6-5M7.7 9.5l8.6 5"/>',saw:'<path d="M12 3l6 9h-4l5 7H5l5-7H6z"/><path d="M12 19v3"/>',smelter:'<path d="M5 21V9l4-2v14M9 21V7h8v14"/><path d="M13 7V3h3v4"/>',wire:'<circle cx="8" cy="12" r="5"/><circle cx="8" cy="12" r="1.5"/><path d="M13 12h8"/>',press:'<path d="M4 4h16M6 4v6h12V4M12 10v4M5 20h14M7 14h10v6H7z"/>',fishery:'<path d="M3 12c4-5 10-5 14 0-4 5-10 5-14 0z"/><path d="M17 12l4-3v6z"/>',gen:'<path d="M13 2L5 13h6l-2 9 8-11h-6z"/>',pole:'<path d="M12 3l-5 18M12 3l5 18M8 9h8M6 6h12M9 15h6"/>',stock:'<path d="M6 7c0-2 12-2 12 0v12c0 2-12 2-12 0z"/><path d="M6 7c0 2 12 2 12 0"/>',house:'<path d="M4 21V5h10v16M14 21V10h6v11"/><path d="M7 8h2M7 12h2M7 16h2M10 8h1M10 12h1M10 16h1M16 13h2M16 17h2"/>',rm:'<path d="M6 6l12 12M18 6L6 18"/>'};
// livraisons : pas de temps limite ; chacune finie fait grandir le port et ouvre un pack de technologie
const LIVRAISONS=[
  {need:{lingot:20},pack:'cuivre',titre:'Pack Cuivre',d:'Foreuses sur le cuivre, la fonderie fond le cuivre, nouvelle machine : la tréfilerie (fil de cuivre).'},
  {need:{lingot:40,lcuivre:30},pack:'usinage',titre:'Pack Usinage',d:'Nouvelle machine : la presse (plaques de fer). Les ingénieurs déblaient le col : la deuxième région s\'ouvre à l\'est.'},
  {need:{plaque:60,fil:80},pack:'industrie',titre:'Pack Grande industrie',d:'Dans le vrai jeu : assembleuse (moteurs), train de marchandises, centrale plus grosse. La maquette s\'arrête là.'},
  {need:{plaque:120,fil:160,lingot:80},pack:null,titre:'Suite',d:'Les livraisons continuent et grossissent.'},
];
const PORTN=['Quai, un chargeur et un caboteur','Deuxième chargeur, hangar et cargo','Réservoirs, troisième chargeur et vraquier','Portique, conteneurs et grand vraquier'];
// tutoriel : le charbon de la 2e foreuse jusqu'à la fonderie
const TUTO=[];for(let x=20;x<=38;x++)TUTO.push([x,30]);for(let y=31;y<=39;y++)TUTO.push([38,y]);
let S,seed;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function hash(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,o=4){let s=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){s+=a*vn(x*f+i*17,y*f+i*31);n+=a;a*=.5;f*=2}return s/n}

/* ---------- relief : côte au sud avec un quai droit, montagnes au nord, crête à l'est percée d'un col ---------- */
const QX0=40,QX1=76,QZ=76;// le quai (x de 40 à 76, bord à z = 76)
const PORT=x=>x>QX0&&x<QX1;
const coastZ=x=>PORT(x)?QZ:79+2*Math.sin(x*.11)+1.2*Math.sin(x*.27+2)+(fbm(x*.08,3.1,3)-.5)*4-(x<QX0?clamp((x-QX0+8)/8)*3:0)-(x>QX1?clamp((QX1+8-x)/8)*3:0);
const coastX=z=>W+34+3*Math.sin(z*.13)+(fbm(5.2,z*.08,3)-.5)*5;
const X0=-80,Z0=-70,X1=W+60,Z1=H+50;
const landD=(x,z)=>Math.min(coastZ(x)-z,coastX(z)-x,x-(X0+26+(fbm(1.3,z*.05,3)-.5)*20),z-(Z0+20+(fbm(x*.05,7.7,3)-.5)*16));
const edgeN=x=>12+(fbm(x*.05,1.7,3)-.5)*8;
const ridgeX=z=>108+2*Math.sin(z*.09)+1.5*Math.sin(z*.23);
const COL0=37,COL1=47;// le col : de z = 37 à 47
const colK=z=>smooth(clamp(Math.min(z-COL0,COL1-z)/3));
function rawH(x,z){const d=landD(x,z);
  if(d<0)return PORT(x)&&z<QZ+6?-7:Math.max(-7,-1.3+d*.8);
  let h=PORT(x)?0:-1.3+1.3*smooth(clamp(d/2.5));
  const m=clamp((edgeN(x)-z)/11),rd=Math.abs(x-ridgeX(z)),r=clamp((7.5-rd)/5)*(1-colK(z))*smooth(clamp((QZ-6-z)/10));
  const k=Math.max(m,r);
  if(k>0){let mh=k*(7+fbm(x*.04,z*.04,4)*26+Math.max(0,-z)*.3)+(fbm(x*.2,z*.2,2)-.5)*1.6*k;mh=Math.max(0,mh)*smooth(clamp(d/14));const st=2.6;mh=Math.floor(mh/st)*st+Math.pow((mh%st)/st,3)*st;h+=mh}
  return h}
const DW=X1-X0,DH=Z1-Z0,NX=DW*2+1,NZ=DH*2+1,HM=new Float32Array(NX*NZ);
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)HM[j*NX+i]=rawH(X0+i/2,Z0+j/2);
function hAt(x,z){const fx=clamp((x-X0)*2,0,NX-1.001),fz=clamp((z-Z0)*2,0,NZ-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=HM[j*NX+i],b=HM[j*NX+i+1],c=HM[(j+1)*NX+i],d=HM[(j+1)*NX+i+1];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}

/* ---------- cases ---------- */
const cell=(x,y)=>x>=0&&y>=0&&x<W&&y<H?S.g[y*W+x]:null;
const bAt=(x,y)=>{const c=cell(x,y);return c&&c.b};
const ORE=['fer','charbon','cuivre'];
const FLAT=['herbe','sable','fer','charbon','cuivre'];
const locked=k=>!!K[k]&&!!K[k].tech&&!S.tech[K[k].tech];
const needsColon=b=>!!K[b.k].colon;
const isMach=b=>['drill','saw','smelter','wire','press','fishery','gen'].includes(b.k);
const hasOut=b=>['drill','saw','smelter','wire','press','fishery','stock'].includes(b.k);
const recipe=b=>b.k==='smelter'?{inp:{[b.ore||'fer']:1,charbon:1},out:b.ore==='cuivre'?'lcuivre':'lingot'}:{inp:K[b.k].inp,out:K[b.k].out};
const MAKES=b=>b.k==='drill'||b.k==='stock'?b.res:recipe(b).out||null;
// empreinte tournée et case de sortie (le milieu du côté avant, calculé dans le repère local puis tourné)
const dims=(k,d)=>d%2?[K[k].h,K[k].w]:[K[k].w,K[k].h];
const rotV=(d,x,z)=>{const t=-d*Math.PI/2,c=Math.round(Math.cos(t)),s=Math.round(Math.sin(t));return[x*c+z*s,-x*s+z*c]};
const outOff=k=>{const h=K[k].h;return Math.floor(h/2)+.5-h/2};
function outCell(b){const[fw,fh]=dims(b.k,b.d),cx=b.x+fw/2,cy=b.y+fh/2,[ox,oz]=rotV(b.d,K[b.k].w/2+.5,outOff(b.k));return{x:Math.floor(cx+ox),y:Math.floor(cy+oz)}}
const inFoot=(b,x,y)=>x>=b.x&&y>=b.y&&x<b.x+b.fw&&y<b.y+b.fh;
const ctr=b=>({x:b.x+b.fw/2,y:b.y+b.fh/2});
function footDist(b,px,py){const dx=Math.max(b.x-px,0,px-(b.x+b.fw)),dy=Math.max(b.y-py,0,py-(b.y+b.fh));return Math.hypot(dx,dy)}

/* ---------- formes des tapis (communes à la 3D et au plan) ---------- */
function feedsInto(n,x,y){if(!n)return false;if(n.k==='belt')return n.x+D[n.d][0]===x&&n.y+D[n.d][1]===y;if(!hasOut(n))return false;const o=outCell(n);return o.x===x&&o.y===y}
function takesBelt(t,b){if(t.k==='belt')return t.d!==opp(b.d);if(!acceptsAny(t))return false;if(hasOut(t)){const o=outCell(t);if(o.x===b.x&&o.y===b.y)return false}return true}
const acceptsAny=t=>['depot','port','gen','smelter','wire','press','stock'].includes(t.k);
function beltShape(b){let rel=0,fed=feedsInto(bAt(b.x-D[b.d][0],b.y-D[b.d][1]),b.x,b.y);
  if(!fed){const f=[1,3].filter(s=>{const sd=(b.d+s)%4;return feedsInto(bAt(b.x+D[sd][0],b.y+D[sd][1]),b.x,b.y)});if(f.length===1){const sd=(b.d+f[0])%4;rel=(opp(sd)-b.d+4)%4;fed=true}}
  const n=bAt(b.x+D[b.d][0],b.y+D[b.d][1]);
  return{rel,start:!fed,end:!(n&&takesBelt(n,b))}}
function beltLocal(rel,p){if(rel!==1&&rel!==3)return{x:-.5+p,z:0,tx:1,tz:0};
  const sg=rel===3?1:-1,C=[.5,sg*.5],a=Math.PI+sg*p*Math.PI/2;return{x:C[0]+.5*Math.cos(a),z:C[1]+.5*Math.sin(a),tx:-sg*Math.sin(a),tz:sg*Math.cos(a)}}
const toWorld=(d,x,z)=>{const t=-d*Math.PI/2,c=Math.cos(t),s=Math.sin(t);return[x*c+z*s,-x*s+z*c]};
function beltItemPos(b){const rel=(b.from-b.d+4)%4,q=beltLocal(rel,b.p),[wx,wz]=toWorld(b.d,q.x,q.z),[tx,tz]=toWorld(b.d,q.tx,q.tz);return{x:b.x+.5+wx,y:b.y+.5+wz,a:-Math.atan2(tz,tx)}}

/* ---------- la carte ---------- */
const BLOBS=[['fer',30,42,5.6],['fer',64,24,4.6],['charbon',18,27,6],['charbon',84,46,4.8],['cuivre',56,54,5.2],['fer',127,26,5.5],['charbon',134,52,5],['cuivre',124,68,5.4],['cuivre',90,62,4.2]];
const FORESTS=[[4,40,9],[2,62,8],[19,46,4.6],[46,64,3.4],[94,20,5],[96,64,4],[70,40,3.2],[124,44,4.5],[138,70,4],[140,20,4]];
function newGame(){
  seed=7;
  S={view:'3d',ov:null,clip:S&&S.clip||null,selR:null,paste:false,g:[],b:[],nid:0,ver:1,time:SEASON*.3,st:{bois:60,fer:0,cuivre:0,charbon:30,lingot:24,lcuivre:0,plaque:0,fil:0,poisson:30},hold:{},
    tech:{},liv:0,tier:1,speed:1,paused:true,tool:null,rot:0,snow:0,tuto:true,sel:null,hover:null,bphase:0,ev:[],modal:null,
    happy:.8,sat:{food:1,heat:1},colons:16,busy:0,pw:{sup:0,dem:0,r:1,load:0},col:false,ship:{x:-90,state:'arrive',t:0},seasonLast:-1,
    fl:{p:{},c:{},e:{}},hist:[],statT:0,year:0,season:0,mapv:1};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const cs=[[x,y],[x+1,y],[x,y+1],[x+1,y+1],[x+.5,y+.5]].map(([a,b])=>hAt(a,b)),lo=Math.min(...cs),hi=Math.max(...cs),d=landD(x+.5,y+.5);
    let t='herbe';
    if(lo<SEA+.05)t='mer';else if(PORT(x+.5)&&y>=QZ-2)t='quai';else if(hi>.05||lo<-.05)t=hi>.4&&d>4?'mont':'greve';else if(d<5.5)t='sable';
    if(t==='herbe'&&Math.abs(x+.5-ridgeX(y+.5))<6&&y+.5>COL0-1&&y+.5<COL1+1)t='col';
    S.g.push({t,b:null,v:hash(x*.7,y*.9),lock:x+.5>ridgeX(y+.5)-1})}
  const T=(x,y,t)=>{const c=cell(x,y);if(c)c.t=t};
  for(const[t,cx,cy,r]of BLOBS)for(let y=Math.floor(cy-r-2);y<=cy+r+2;y++)for(let x=Math.floor(cx-r-2);x<=cx+r+2;x++){const c=cell(x,y);if(!c||c.t!=='herbe')continue;const n=(fbm(x*.35+cx,y*.35,2)-.5)*2.4;if(Math.hypot(x+.5-cx,y+.5-cy)+n<r)c.t=t}
  for(const[cx,cy,r]of FORESTS)for(let y=Math.floor(cy-r-3);y<=cy+r+3;y++)for(let x=Math.floor(cx-r-3);x<=cx+r+3;x++){const c=cell(x,y);if(!c||c.t!=='herbe')continue;const n=(fbm(x*.2+cy,y*.2,3)-.5)*4;if(Math.hypot(x+.5-cx,y+.5-cy)+n<r)c.t='foret'}
  for(let i=0;i<90;i++){const x=(rnd()*W)|0,y=(rnd()*H)|0;const c=cell(x,y);if(c.t==='herbe'&&!(x>10&&x<62&&y>20&&y<74))c.t='roche'}
  // bâtiments du départ (les cases sont dégagées dessous)
  const P=(k,x,y,d)=>{const[fw,fh]=dims(k,d);for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);if(c&&!ORE.includes(c.t)&&c.t!=='sable')c.t='herbe';if(k!=='drill'&&c&&ORE.includes(c.t))c.t='herbe'}const b=place(k,x,y,d,true);if(!b)console.warn('départ impossible',k,x,y);return b};
  const line=(pts)=>{for(let i=0;i<pts.length-1;i++){let[x,y]=pts[i];const[x1,y1]=pts[i+1];while(x!==x1||y!==y1){const d=x1>x?0:x1<x?2:y1>y?1:3;if(!bAt(x,y)){const c=cell(x,y);if(['foret','roche'].includes(c.t))c.t='herbe';place('belt',x,y,d,true)}x+=D[d][0];y+=D[d][1]}}};
  P('port',50,69,0);P('depot',30,58,0);
  P('house',14,57,0);P('house',14,64,0);
  P('drill',16,22,0);line([[20,24],[24,24]]);P('gen',24,21,0);
  P('drill',16,28,0);
  P('drill',27,40,0);line([[31,42],[36,42]]);P('smelter',36,40,1);
  { const o=outCell(S.b.find(b=>b.k==='smelter'));line([[o.x,o.y],[o.x,70],[50,70]]) }
  P('saw',22,49,0);line([[26,51],[33,51],[33,58]]);
  P('fishery',30,72,3);{const o=outCell(S.b.find(b=>b.k==='fishery'));line([[o.x,o.y],[o.x,65]])}
  [[30,33],[40,35]].forEach(([x,y])=>P('pole',x,y,0));
  TUTO.forEach(([x,y])=>{const c=cell(x,y);if(!c.b&&!FLAT.includes(c.t))c.t='herbe'});
  const gen=S.b.find(b=>b.k==='gen');gen.inv.charbon=6;gen.fuel=10;
  S.ver++;S.mapv++}
// pose
function why(k,x,y,d){if(k==='rm')return null;const[fw,fh]=dims(k,d);let ore={},on=0,lockN=0;
  for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);if(!c)return'hors de la carte';if(c.b)return'la place est prise';if(c.lock&&!S.col)return'derrière le col, encore fermé';
    if(c.t==='col'&&!S.col)return'le col est encore fermé';if(!FLAT.includes(c.t)&&!(c.t==='col'&&S.col))return{mer:'dans l\'eau',greve:'terrain en pente',mont:'montagne',foret:'arbres à abattre',roche:'rochers',quai:'le quai est réservé au port'}[c.t]||'terrain impossible';
    if(ORE.includes(c.t)){cnt(ore,c.t);on++}}
  if(locked(k))return'se débloque avec un pack';
  if(k==='drill'){const best=Object.entries(ore).sort((a,b)=>b[1]-a[1])[0];if(!best||best[1]<fw*fh/2)return'il faut au moins la moitié de l\'empreinte sur un gisement';if(best[0]==='cuivre'&&!S.tech.cuivre)return'le cuivre attend le pack Cuivre';return null}
  if(k!=='belt'&&k!=='pole'&&on)return'pas sur un gisement (réservé aux foreuses)';
  if(k==='saw'&&treesNear(x,y,fw,fh)<6)return'trop peu d\'arbres autour';
  if(k==='fishery'){let w=false;for(let j=-1;j<=fh;j++)for(let i=-1;i<=fw;i++){const c=cell(x+i,y+j);if(c&&(c.t==='mer'||c.t==='greve'))w=true}if(!w)return'il faut toucher le bord de l\'eau'}
  return null}
const canPlace=(k,x,y,d=S.rot)=>!why(k,x,y,d);
function treesNear(x,y,fw,fh){let n=0;for(let j=-3;j<fh+3;j++)for(let i=-3;i<fw+3;i++){const c=cell(x+i,y+j);if(c&&c.t==='foret')n++}return n}
const cost=k=>K[k].cost;
const afford=k=>Object.entries(cost(k)).every(([r,n])=>S.st[r]>=n);
function place(k,x,y,d,free,quiet){
  if(why(k,x,y,d))return null;
  if(!free){if(!afford(k)){if(quiet)return null;toast('Pas assez à l\'entrepôt pour : '+K[k].nom.toLowerCase()+' ('+costTxt(k)+').','warn');sfx('non');return null}
    for(const[r,n]of Object.entries(K[k].cost))S.st[r]-=n}
  const[fw,fh]=dims(k,d);
  const b={k,x,y,d,fw,fh,id:++S.nid,item:null,p:0,from:d,t:0,out:[],inv:{},staff:true,work:false,pw:1,ra:{},hw:[],po:0,born:performance.now()};
  if(k==='drill'){const o={};for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);if(ORE.includes(c.t))cnt(o,c.t)}b.res=Object.entries(o).sort((a,b)=>b[1]-a[1])[0][0]}
  if(k==='saw')b.n=treesNear(x,y,fw,fh);if(k==='stock'){b.res=null;b.n=0}if(k==='gen')b.fuel=0;
  for(let j=0;j<fh;j++)for(let i=0;i<fw;i++)cell(x+i,y+j).b=b;
  S.b.push(b);S.ver++;return b}
function removeB(b,quiet){if(!b||b.k==='depot'||b.k==='port')return;for(const[r,n]of Object.entries(K[b.k].cost))S.st[r]+=n;if(b.k==='stock'&&b.res)S.st[b.res]+=b.n;
  for(let j=0;j<b.fh;j++)for(let i=0;i<b.fw;i++)cell(b.x+i,b.y+j).b=null;S.b.splice(S.b.indexOf(b),1);if(S.sel===b)S.sel=null;S.ver++;if(!quiet)sfx('rm')}
const cnt=(m,r,n=1)=>m[r]=(m[r]||0)+n;
const livNeed=()=>S.ship.state==='quai'&&LIVRAISONS[S.liv]?LIVRAISONS[S.liv].need:null;
// une machine pousse sa production dans la case de sortie ; un tapis, dans la case suivante
function push(src,it){let x,y,d=src.d;if(src.k==='belt'){x=src.x+D[d][0];y=src.y+D[d][1]}else{const o=outCell(src);x=o.x;y=o.y}
  const t=bAt(x,y);if(!t||t===src)return false;
  if(src.k==='belt'&&t.k!=='belt'&&!takesBelt(t,src))return false;
  return accept(t,it,d)}
function accept(t,it,d){
  if(t.k==='belt'){if(t.item||d===opp(t.d))return false;t.item=it;t.p=0;t.from=d;t.moved=true;return true}
  if(t.k==='depot'){S.st[it]+=1;return true}
  if(t.k==='port'){const n=livNeed();if(!n||!n[it]||(S.hold[it]||0)>=n[it])return false;cnt(S.hold,it);cnt(S.fl.e,it);sfx('ding');S.ev.push(it);return true}
  if(!acceptsAny(t))return false;
  if(t.k==='stock'){if(t.res&&t.res!==it||t.n>=K.stock.cap)return false;t.res=it;t.n++;cnt(t.ra,it);return true}
  if(t.k==='smelter'&&(it==='fer'||it==='cuivre')){if(it==='cuivre'&&!S.tech.cuivre)return false;if(t.ore&&t.ore!==it){if((t.inv[t.ore]||0)>0||t.out.length)return false}t.ore=it}
  const inp=recipe(t).inp;if(!inp||!inp[it])return false;const cap=inp[it]*4;if((t.inv[it]||0)>=cap)return false;
  t.inv[it]=(t.inv[it]||0)+1;cnt(t.ra,it);
  if(t.k==='smelter'&&it==='charbon'&&S.tuto){S.tuto=false;toast('La fonderie a son charbon : les lingots partent au port, sur le navire.','ok')}
  return true}
function cadence(b){if(b.k==='drill')return 15;if(b.k==='saw')return Math.min(24,.6*b.n);if(b.k==='gen')return 6;return K[b.k].cad||0}
const kwOf=b=>K[b.k].kw||0;
const winter=()=>S.season===3;
const HEAT=[1,.8,2,3.6],FOOD=2.4;// par immeuble et par minute

/* ---------- électricité ---------- */
function power(){const nodes=S.b.filter(b=>b.k==='gen'||b.k==='pole');const on=new Set(),links=[];
  nodes.filter(b=>b.k==='gen'&&b.staff).forEach(b=>on.add(b));
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=ctr(nodes[i]),c=ctr(nodes[j]);if(Math.hypot(a.x-c.x,a.y-c.y)<=RLINK)links.push([nodes[i],nodes[j]])}
  let ch=true;while(ch){ch=false;for(const[a,b]of links){if(on.has(a)!==on.has(b)){on.add(a);on.add(b);ch=true}}}
  S.links=links;S.nodes=nodes;S.on=on;let sup=0,dem=0;
  for(const b of S.b){if(b.k==='gen'){b.cov=true;if(b.staff&&(b.fuel>0||b.inv.charbon>0))sup+=20;continue}
    const kw=kwOf(b);if(!kw){b.cov=true;continue}
    b.cov=nodes.some(n=>{if(!on.has(n))return false;const c=ctr(n);return footDist(b,c.x,c.y)<=RCOV});if(b.cov&&b.staff)dem+=kw}
  S.pw={sup,dem,r:dem?Math.min(1,sup/dem):1,load:sup?Math.min(1,dem/sup):0}}

/* ---------- livraisons et navire (x : position du centre le long du quai) ---------- */
const DOCK=61;
const livDone=()=>{const n=livNeed();return!!n&&Object.entries(n).every(([r,k])=>(S.hold[r]||0)>=k)};
function shipStep(dt){const sh=S.ship;sh.t+=dt;
  if(sh.state==='arrive'){const f=Math.min(1,sh.t/16);sh.x=-90+(DOCK+90)*(1-Math.pow(1-f,2));if(sh.t>=16){sh.state='quai';sh.t=0;sh.x=DOCK}}
  else if(sh.state==='quai'){if(livDone()){sh.state='charge';sh.t=0;toast('Livraison complète ! On ferme les cales.','ok');sfx('plan')}}
  else if(sh.state==='charge'){if(sh.t>=6){sh.state='part';sh.t=0}}
  else if(sh.state==='part'){const f=Math.min(1,sh.t/16);sh.x=DOCK+f*f*(W+80-DOCK);if(sh.t>=16){sh.state='attente';sh.t=0;livFinie()}}
  else if(sh.state==='attente'){if(sh.t>=5&&LIVRAISONS[S.liv]){sh.state='arrive';sh.t=0}}}
function livFinie(){const L=LIVRAISONS[S.liv];for(const r in L.need)S.hold[r]=0;S.liv++;S.tier=Math.min(4,S.tier+1);
  if(L.pack)S.tech[L.pack]=true;if(L.pack==='usinage'){S.col=true;S.g.forEach(g=>{if(g.t==='col')g.t='herbe';g.lock=false})}S.mapv++;S.ver++;
  openPack(L)}
const snowAt=t=>{const s=Math.floor(t/SEASON)%4,f=t%SEASON/SEASON;return s===3?1:s===2?clamp((f-.6)/.4)*.5:s===0?clamp(1-f/.25):0};

/* ---------- pas de simulation ---------- */
function step(dt){
  if(S.paused)return;
  S.time+=dt;S.snow=snowAt(S.time);
  const si=Math.floor(S.time/SEASON),s=si%4;S.year=Math.floor(si/4);S.season=s;
  if(si!==S.seasonLast){if(S.seasonLast>=0)toast(s===3?'L\'hiver : la glace ralentit la pêche, le village brûle trois fois plus de charbon.':s===2?'L\'automne : il faut du charbon à l\'entrepôt avant l\'hiver.':SAISONS[s]+(s===0?' : la neige fond.':'.'),s>=2?'warn':'ok');S.seasonLast=si}
  shipStep(dt);
  const nH=S.b.filter(b=>b.k==='house').length;
  const use={poisson:FOOD*nH,charbon:HEAT[s]*nH};
  for(const r in use){const n=use[r]/60*dt;if(S.st[r]>0){S.st[r]=Math.max(0,S.st[r]-n);cnt(S.fl.c,r,n)}}
  S.sat={food:S.st.poisson>0?1:0,heat:S.st.charbon>0?1:0};
  const tgt=.5*S.sat.food+.5*S.sat.heat;S.happy+=(tgt-S.happy)*Math.min(1,dt*.08);
  S.colons=Math.round(nH*8*(S.happy>=.75?1:S.happy>=.45?.75:.5));
  let free=S.colons;for(const b of S.b)if(needsColon(b)){b.staff=free>0;if(free>0)free--}S.busy=S.colons-free;
  power();
  for(const b of S.b){
    if(!isMach(b)&&b.k!=='stock')continue;b.work=false;
    if(b.k==='stock'){if(b.n>0&&push(b,b.res)){b.n--;if(!b.n)b.res=null}continue}
    if(b.k==='gen'){if(!b.staff)continue;if(b.fuel<=0&&b.inv.charbon>0&&S.pw.dem>0){b.inv.charbon--;b.fuel+=10;cnt(S.fl.c,'charbon')}b.work=b.fuel>0&&S.pw.dem>0;if(b.work)b.fuel-=dt*S.pw.load;continue}
    const kw=kwOf(b),pf=kw?(b.cov?S.pw.r:0):1,room=b.out.length<2;b.pf=pf;
    if(b.staff&&room&&pf>0){const{inp}=recipe(b);
      const ok=!inp||Object.entries(inp).every(([r,n])=>(b.inv[r]||0)>=n);
      const slow=b.k==='fishery'&&s===3?.5:1;
      if(ok){b.work=true;const per=K[b.k].n||1;b.t+=dt*pf*slow*cadence(b)/60/per;if(b.t>=1){b.t-=1;if(inp)for(const[r,n]of Object.entries(inp)){b.inv[r]-=n;cnt(S.fl.c,r,n)}const it=MAKES(b);for(let i=0;i<per;i++)b.out.push(it);cnt(S.fl.p,it,per);b.po+=per}}}
    if(b.out.length&&push(b,b.out[0]))b.out.shift()}
  const sp=BELT*(s===3?.85:1);S.bphase=(S.bphase+dt*sp)%1;
  for(const b of S.b)b.moved=false;
  for(const b of S.b)if(b.k==='belt'&&b.item){if(b.p<1)b.p=Math.min(1,b.p+dt*sp);if(b.p>=1&&!b.moved&&push(b,b.item))b.item=null}
  S.statT+=dt;if(S.statT>=5){S.statT-=5;S.hist.push(S.fl);if(S.hist.length>12)S.hist.shift();S.fl={p:{},c:{},e:{}};
    for(const b of S.b)if(b.ra){b.hw.push({ra:b.ra,po:b.po});if(b.hw.length>6)b.hw.shift();b.ra={};b.po=0}}
}
function flow(kind,r){const n=S.hist.length;if(!n)return 0;let s=0;for(const h of S.hist)s+=h[kind][r]||0;return s*12/n}
function bFlow(b,r){const n=b.hw.length;if(!n)return null;let s=0;for(const h of b.hw)s+=r?(h.ra[r]||0):h.po;return s*12/n}
function mOut(b){const m=bFlow(b);return m===null?null:Math.min(m,cadence(b))}
