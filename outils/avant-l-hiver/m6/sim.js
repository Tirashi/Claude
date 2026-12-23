/* ---------- données ---------- */
const $=s=>document.querySelector(s);
const W=60,H=38,SEASON=120,BELT=1.6,RCOV=4.6,RLINK=7.2;
const D=[[1,0],[0,1],[-1,0],[0,-1]],opp=d=>(d+2)%4;
const SAISONS=['Printemps','Été','Automne','Hiver'];
const RES=['bois','fer','cuivre','charbon','lingot','lcuivre','plaque','fil','poisson'];
const RN={bois:'Bois',fer:'Minerai de fer',cuivre:'Minerai de cuivre',charbon:'Charbon',lingot:'Lingots de fer',lcuivre:'Lingots de cuivre',plaque:'Plaques de fer',fil:'Fil de cuivre',poisson:'Poisson'};
const RC={bois:'Bois',fer:'Fer',cuivre:'Cuivre',charbon:'Charbon',lingot:'Lingot fer',lcuivre:'Lingot cuivre',plaque:'Plaque',fil:'Fil',poisson:'Poisson'};
const rn=r=>RN[r].toLowerCase();
// chaque bâtiment : nom, prix, kW, colon, recette (entrées par cycle, sortie, nombre par cycle, cadence en sorties / min)
const K={
  belt:{nom:'Tapis',cost:{bois:1},desc:"Transporte une ressource d'une case à la suivante. Débit maximum : 96 / min."},
  drill:{nom:'Foreuse',cost:{bois:4,lingot:2},kw:3,colon:1,cad:15,desc:'Se pose sur un gisement (fer, charbon, puis cuivre avec le pack Cuivre).'},
  saw:{nom:'Exploitation forestière',court:'Forestière',cost:{bois:6},kw:0,colon:1,out:'bois',desc:'Se pose à côté des arbres : plus il y en a, plus elle coupe. Sans électricité.'},
  smelter:{nom:'Fonderie',cost:{bois:6,lingot:4},kw:4,colon:1,cad:15,desc:'Minerai + charbon donnent un lingot. Elle fond le premier minerai qu\'elle reçoit : fer, ou cuivre avec le pack Cuivre.'},
  wire:{nom:'Tréfilerie',cost:{bois:4,lingot:6},kw:3,colon:1,inp:{lcuivre:1},out:'fil',n:2,cad:20,tech:'cuivre',desc:'1 lingot de cuivre donne 2 bobines de fil.'},
  press:{nom:'Presse',cost:{lingot:10},kw:5,colon:1,inp:{lingot:1},out:'plaque',cad:15,tech:'usinage',desc:'1 lingot de fer donne 1 plaque de fer.'},
  fishery:{nom:'Pêcherie',cost:{bois:6},kw:0,colon:1,out:'poisson',cad:12,desc:'Se pose au bord de la mer. L\'hiver, la glace la ralentit de moitié.'},
  gen:{nom:'Centrale au charbon',court:'Centrale',cost:{bois:6,lingot:6},colon:1,inp:{charbon:1},desc:'Brûle du charbon (6 / min à pleine charge) et donne 20 kW. Alimente les machines à 4 cases autour.'},
  pole:{nom:'Pylône',cost:{bois:2},desc:'Prolonge le réseau électrique : il se relie à un pylône ou une centrale à moins de 7 cases, et alimente les machines à 4 cases autour.'},
  stock:{nom:'Silo tampon',cost:{lingot:4},cap:40,desc:'Garde jusqu\'à 40 ressources d\'une seule sorte et les rend au rythme où l\'aval les prend.'},
  house:{nom:'Maisons ouvrières',court:'Maisons',cost:{bois:8,lingot:2},desc:'Logent 4 ouvriers. Le village prend son poisson et son charbon (chauffage) à l\'entrepôt.'},
  depot:{nom:'Entrepôt central',w:2,h:2,desc:'Reçoit tout par ses quatre côtés. Son stock sert à construire et à nourrir et chauffer le village.'},
  port:{nom:'Port',w:4,h:2,desc:'Il ne prend que ce que demande la livraison en cours et le charge sur le navire, au fur et à mesure. Livraison complète : le navire part et la Couronne envoie un pack de technologie.'},
};
const TOOLS=[{k:'belt',key:'1'},{k:'drill',key:'2'},{k:'saw',key:'3'},{k:'smelter',key:'4'},{k:'wire',key:'5'},{k:'press',key:'6'},{k:'fishery',key:'7'},{k:'gen',key:'8'},{k:'pole',key:'9'},{k:'stock',key:'0'},{k:'house',key:'H'},{k:'rm',key:'X'}];
const ICON={belt:'<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M7 10l3 2-3 2M13 10l3 2-3 2"/>',drill:'<circle cx="12" cy="12" r="7"/><path d="M12 7v10M7.7 14.5l8.6-5M7.7 9.5l8.6 5"/>',saw:'<path d="M12 3l6 9h-4l5 7H5l5-7H6z"/><path d="M12 19v3"/>',smelter:'<path d="M5 21V9l4-2v14M9 21V7h8v14"/><path d="M13 7V3h3v4"/>',wire:'<circle cx="8" cy="12" r="5"/><circle cx="8" cy="12" r="1.5"/><path d="M13 12h8"/>',press:'<path d="M4 4h16M6 4v6h12V4M12 10v4M5 20h14M7 14h10v6H7z"/>',fishery:'<path d="M3 12c4-5 10-5 14 0-4 5-10 5-14 0z"/><path d="M17 12l4-3v6z"/>',gen:'<path d="M13 2L5 13h6l-2 9 8-11h-6z"/>',pole:'<path d="M12 3l-5 18M12 3l5 18M8 9h8M6 6h12M9 15h6"/>',stock:'<path d="M6 7c0-2 12-2 12 0v12c0 2-12 2-12 0z"/><path d="M6 7c0 2 12 2 12 0"/>',house:'<path d="M3 11l5-4 5 4 5-4 3 3"/><path d="M4 10v10h16V10"/><path d="M8 20v-5h3v5"/>',rm:'<path d="M6 6l12 12M18 6L6 18"/>'};
// livraisons : pas de temps limite ; chacune finie fait grandir le port et ouvre un pack de technologie
const LIVRAISONS=[
  {need:{lingot:20},pack:'cuivre',titre:'Pack Cuivre',d:'Foreuses sur le cuivre, la fonderie fond le cuivre, nouvelle machine : la tréfilerie (fil de cuivre).'},
  {need:{lingot:40,lcuivre:30},pack:'usinage',titre:'Pack Usinage',d:'Nouvelle machine : la presse (plaques de fer). Les ingénieurs ouvrent le col vers la deuxième région.'},
  {need:{plaque:60,fil:80},pack:'industrie',titre:'Pack Grande industrie',d:'Dans le vrai jeu : assembleuse (moteurs), train de marchandises, centrale plus grosse. La maquette s\'arrête là.'},
  {need:{plaque:120,fil:160,lingot:80},pack:null,titre:'Suite',d:'Les livraisons continuent et grossissent.'},
];
const PORTN=['Quai de béton et caboteur','Grue sur rails et cargo','Hangar, deux grues et cargo à grues','Terminal à conteneurs et porte-conteneurs'];
const TUTO=[[30,13,2],[29,13,2],[28,13,2],[27,13,2]];
let S,seed,R=null;const cam={x:22,y:13,z:1};
const OFS=()=>innerWidth>900?[-40,40]:[0,40];
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const hsh=(x,y,i)=>{const s=Math.sin(x*12.9898+y*78.233+i*37.719)*43758.5453;return s-Math.floor(s)};
const cell=(x,y)=>x>=0&&y>=0&&x<W&&y<H?S.g[y*W+x]:null;
const bAt=(x,y)=>{const c=cell(x,y);return c&&c.b};
const around=(x,y,t)=>{let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const c=cell(x+i,y+j);if(c&&c.t===t)n++}return n};
const nextTo=(x,y,t)=>D.some(([a,b])=>{const c=cell(x+a,y+b);return c&&c.t===t});
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const needsColon=b=>!!K[b.k].colon;
const isMach=b=>['drill','saw','smelter','wire','press','fishery','gen'].includes(b.k);
const hasOut=b=>['drill','saw','smelter','wire','press','fishery','stock'].includes(b.k);
const takesFrom=(t,s)=>t.k==='depot'||t.k==='port'||t.k==='gen'||(['smelter','wire','press','stock'].includes(t.k)&&s!==t.d);
// recette d'une machine (la fonderie suit le minerai qu'elle a reçu)
const recipe=b=>b.k==='smelter'?{inp:{[b.ore||'fer']:1,charbon:1},out:b.ore==='cuivre'?'lcuivre':'lingot'}:{inp:K[b.k].inp,out:K[b.k].out};
const MAKES=b=>b.k==='drill'||b.k==='stock'?b.res:recipe(b).out||null;
const locked=k=>!!K[k]&&!!K[k].tech&&!S.tech[K[k].tech];

/* ---------- formes des tapis (communes à la 3D et au plan) ---------- */
const feedsInto=(n,x,y)=>!!n&&(n.k==='belt'||hasOut(n))&&n.x+D[n.d][0]===x&&n.y+D[n.d][1]===y;
function beltShape(b){let rel=0,fed=feedsInto(bAt(b.x-D[b.d][0],b.y-D[b.d][1]),b.x,b.y);
  if(!fed){const f=[1,3].filter(s=>{const sd=(b.d+s)%4,n=bAt(b.x+D[sd][0],b.y+D[sd][1]);return feedsInto(n,b.x,b.y)});if(f.length===1){const sd=(b.d+f[0])%4;rel=(opp(sd)-b.d+4)%4;fed=true}}
  const n=bAt(b.x+D[b.d][0],b.y+D[b.d][1]);
  const goes=!!n&&(n.k==='belt'?n.d!==opp(b.d):takesFrom(n,opp(b.d)));
  return{rel,start:!fed,end:!goes}}
function beltPts(rel,n){const out=[];
  if(!rel){for(let i=0;i<=n;i++){const t=i/n;out.push({x:-.5+t,z:0,tx:1,tz:0,s:t})}return out}
  const sg=rel===3?1:-1,C=[.5,sg*.5],L=Math.PI/4;
  for(let i=0;i<=n;i++){const t=i/n,a=Math.PI+sg*t*Math.PI/2;out.push({x:C[0]+.5*Math.cos(a),z:C[1]+.5*Math.sin(a),tx:-sg*Math.sin(a),tz:sg*Math.cos(a),s:t*L})}return out}
function beltLocal(rel,p){if(rel!==1&&rel!==3)return{x:-.5+p,z:0,tx:1,tz:0};
  const sg=rel===3?1:-1,C=[.5,sg*.5],a=Math.PI+sg*p*Math.PI/2;return{x:C[0]+.5*Math.cos(a),z:C[1]+.5*Math.sin(a),tx:-sg*Math.sin(a),tz:sg*Math.cos(a)}}
const toWorld=(d,x,z)=>{const t=-d*Math.PI/2,c=Math.cos(t),s=Math.sin(t);return[x*c+z*s,-x*s+z*c]};
function beltItemPos(b){const rel=(b.from-b.d+4)%4,q=beltLocal(rel,b.p),[wx,wz]=toWorld(b.d,q.x,q.z),[tx,tz]=toWorld(b.d,q.tx,q.tz);return{x:b.x+.5+wx,y:b.y+.5+wz,a:-Math.atan2(tz,tx)}}

/* ---------- carte : la côte du Nord, en plus grand ---------- */
function coastY(x){if(x>=10&&x<=34)return 4;return 3+Math.round(Math.sin(x*.35)*.8+Math.sin(x*.13+1)*.7)}
const montX=y=>46+Math.round(Math.sin(y*.45)*1.3+Math.sin(y*.19)*.7);
function newGame(){
  seed=7;
  S={view:S&&S.view||'a',ov:null,clip:S&&S.clip||null,selR:null,paste:false,g:[],b:[],nid:0,time:SEASON*.32,st:{bois:40,fer:0,cuivre:0,charbon:20,lingot:20,lcuivre:0,plaque:0,fil:0,poisson:20},hold:{},
    mod:{belt:1},tech:{},liv:0,tier:1,speed:1,paused:true,tool:null,rot:0,snow:0,tuto:true,sel:null,hover:null,bphase:0,ev:[],modal:null,
    happy:.8,sat:{food:1,heat:1},colons:16,busy:0,pw:{sup:0,dem:0,r:1,load:0},col:false,ship:{x:-10,state:'arrive',t:0},seasonLast:-1,
    fl:{p:{},c:{},e:{}},hist:[],statT:0,year:0,season:0};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)S.g.push({t:'herbe',b:null,v:rnd(),lock:x>=50});
  const T=(x,y,t)=>{const c=cell(x,y);if(c)c.t=t};
  const blob=(cx,cy,r,t)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Math.hypot(x-cx,y-cy)+(rnd()-.5)*.9<r&&S.g[y*W+x].t==='herbe')S.g[y*W+x].t=t};
  for(let x=0;x<W;x++){const c=coastY(x);for(let y=0;y<c;y++)T(x,y,'mer');T(x,c,'sable')}
  for(let y=0;y<H;y++){const m=montX(y);for(let x=m;x<m+3+(hsh(y,1,3)>.5?1:0);x++)if(cell(x,y).t!=='mer')T(x,y,'mont')}
  for(let y=18;y<=20;y++)for(let x=43;x<=52;x++)if(cell(x,y).t==='mont'){T(x,y,'col');cell(x,y).lock=true}
  for(let y=coastY(3)+1;y<H;y++){const x=3+Math.round(Math.sin(y*.4)*.8);T(x,y,'eau');if(y%5===2)T(x+1,y,'eau')}
  blob(10,30,3.6,'foret');blob(13,35,2.6,'foret');blob(1,16,2.6,'foret');blob(36,34,3.2,'foret');blob(30,36,2.2,'foret');blob(41,8,2.4,'foret');blob(24,32,2,'foret');blob(55,30,3,'foret');blob(54,6,2,'foret');
  blob(26,24.5,1.7,'fer');blob(14,22,1.5,'fer');blob(55,13,2.3,'fer');
  blob(17,19,1.4,'charbon');blob(31,13,1.4,'charbon');blob(38,29,1.4,'charbon');blob(53,34,1.5,'charbon');
  blob(38,20,1.7,'cuivre');blob(21,31,1.4,'cuivre');blob(56,23,2,'cuivre');
  for(let i=0;i<50;i++){const x=(rnd()*W)|0,y=(rnd()*H)|0;if(S.g[y*W+x].t==='herbe')S.g[y*W+x].t='roche'}
  const big=(k,x,y)=>{const w=K[k].w,h=K[k].h,b={k,x,y,w,h,d:k==='port'?3:0,id:++S.nid,out:[],inv:{}};S.b.push(b);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=cell(x+i,y+j);c.t=k==='port'?'sable':'herbe';c.b=b}return b};
  big('depot',16,10);big('port',24,4);
  const P=(k,x,y,d,t)=>{const c=cell(x,y);if(t)c.t=t;else if(['roche','eau','foret','mont'].includes(c.t)||(k!=='belt'&&['fer','charbon','cuivre'].includes(c.t)))c.t=c.t==='sable'?'sable':'herbe';return place(k,x,y,d,true)};
  const line=(pts)=>{for(let i=0;i<pts.length-1;i++){let[x,y]=pts[i];const[x1,y1]=pts[i+1];while(x!==x1||y!==y1){const d=x1>x?0:x1<x?2:y1>y?1:3;P('belt',x,y,d);x+=D[d][0];y+=D[d][1]}}};
  [[7,9],[9,9],[7,11],[9,11]].forEach(([x,y])=>P('house',x,y,1));
  P('fishery',14,4,1,'sable');line([[14,5],[14,10],[16,10]]);
  [[12,27],[13,27],[14,27],[12,28],[13,28]].forEach(([x,y])=>T(x,y,'foret'));P('saw',13,26,3);line([[13,25],[13,11],[16,11]]);
  P('drill',17,19,0,'charbon');line([[18,19],[19,19],[19,17]]);P('gen',19,17,0);
  P('drill',26,24,3,'fer');line([[26,23],[26,13]]);P('smelter',26,13,3);line([[26,12],[26,5]]);
  P('drill',31,13,2,'charbon');
  [[24,16],[25,20],[29,15]].forEach(([x,y])=>P('pole',x,y,0));
  TUTO.forEach(([x,y])=>{const c=cell(x,y);if(!['herbe','charbon','fer'].includes(c.t))c.t='herbe'});
  const gen=S.b.find(b=>b.k==='gen');gen.inv.charbon=6;gen.fuel=10;
  S.mapv=(S.mapv||0)+1;
}
function canPlace(k,x,y){const c=cell(x,y);if(!c||c.b||c.lock)return false;if(['roche','eau','foret','mer','mont','col'].includes(c.t))return false;if(locked(k))return false;
  if(k==='drill')return c.t==='fer'||c.t==='charbon'||(c.t==='cuivre'&&S.tech.cuivre);if(k!=='belt'&&['fer','charbon','cuivre'].includes(c.t))return false;
  if(k==='saw')return around(x,y,'foret')>0;if(k==='fishery')return nextTo(x,y,'mer');return true}
const cost=k=>K[k].cost;
const afford=k=>Object.entries(cost(k)).every(([r,n])=>S.st[r]>=n);
function place(k,x,y,d,free,quiet){
  if(!canPlace(k,x,y))return null;
  if(!free){if(!afford(k)){if(quiet)return null;toast('Pas assez à l\'entrepôt pour : '+K[k].nom.toLowerCase()+' ('+costTxt(k)+').','warn');sfx('non');return null}
    for(const[r,n]of Object.entries(K[k].cost))S.st[r]-=n}
  const c=cell(x,y),b={k,x,y,d,w:1,h:1,id:++S.nid,item:null,p:0,from:d,t:0,out:[],inv:{},staff:true,work:false,pw:1,ra:{},hw:[],po:0};
  if(k==='drill')b.res=c.t;if(k==='saw')b.n=around(x,y,'foret');if(k==='stock'){b.res=null;b.n=0}if(k==='gen')b.fuel=0;
  c.b=b;S.b.push(b);return b}
function removeB(b,quiet){if(!b||b.w>1)return;for(const[r,n]of Object.entries(K[b.k].cost))S.st[r]+=n;if(b.k==='stock'&&b.res)S.st[b.res]+=b.n;
  cell(b.x,b.y).b=null;S.b.splice(S.b.indexOf(b),1);if(S.sel===b)S.sel=null;if(!quiet)sfx('rm')}
const cnt=(m,r,n=1)=>m[r]=(m[r]||0)+n;
const livNeed=()=>S.ship.state==='quai'&&LIVRAISONS[S.liv]?LIVRAISONS[S.liv].need:null;
function push(src,it,d){const t=bAt(src.x+D[d][0],src.y+D[d][1]);return t?accept(t,it,d):false}
function accept(t,it,d){
  if(t.k==='belt'){if(t.item||d===opp(t.d))return false;t.item=it;t.p=0;t.from=d;t.moved=true;return true}
  if(t.k==='depot'){S.st[it]+=1;return true}
  if(t.k==='port'){const n=livNeed();if(!n||!n[it]||(S.hold[it]||0)>=n[it])return false;cnt(S.hold,it);cnt(S.fl.e,it);sfx('ding');S.ev.push(it);return true}
  const s=opp(d);if(!takesFrom(t,s))return false;
  if(t.k==='stock'){if(t.res&&t.res!==it||t.n>=K.stock.cap)return false;t.res=it;t.n++;cnt(t.ra,it);return true}
  if(t.k==='smelter'&&(it==='fer'||it==='cuivre')){if(it==='cuivre'&&!S.tech.cuivre)return false;if(t.ore&&t.ore!==it){if((t.inv[t.ore]||0)>0||t.out.length)return false}t.ore=it}
  const inp=recipe(t).inp;if(!inp||!inp[it])return false;const cap=inp[it]*4;if((t.inv[it]||0)>=cap)return false;
  t.inv[it]=(t.inv[it]||0)+1;cnt(t.ra,it);
  if(t.k==='smelter'&&it==='charbon'&&S.tuto){S.tuto=false;toast('La fonderie a son charbon : les lingots partent au port, sur le navire.','ok')}
  return true}
function cadence(b){const m=S.mod;if(b.k==='drill')return 15;if(b.k==='saw')return 4.2*b.n;if(b.k==='gen')return 6;return K[b.k].cad||0}
const kwOf=b=>K[b.k].kw||0;
const winter=()=>S.season===3;

/* ---------- électricité ---------- */
function power(){const nodes=S.b.filter(b=>b.k==='gen'||b.k==='pole');const on=new Set(),links=[];
  nodes.filter(b=>b.k==='gen'&&b.staff).forEach(b=>on.add(b));
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++)if(Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y)<=RLINK)links.push([nodes[i],nodes[j]]);
  let ch=true;while(ch){ch=false;for(const[a,b]of links){if(on.has(a)!==on.has(b)){on.add(a);on.add(b);ch=true}}}
  S.links=links;S.nodes=nodes;S.on=on;let sup=0,dem=0;
  for(const b of S.b){if(b.k==='gen'){b.cov=true;if(b.staff&&(b.fuel>0||b.inv.charbon>0))sup+=20;continue}
    const kw=kwOf(b);if(!kw){b.cov=true;continue}
    b.cov=nodes.some(n=>on.has(n)&&Math.hypot(n.x-b.x,n.y-b.y)<=RCOV);if(b.cov&&b.staff)dem+=kw}
  S.pw={sup,dem,r:dem?Math.min(1,sup/dem):1,load:sup?Math.min(1,dem/sup):0}}

/* ---------- livraisons et navire ---------- */
const livDone=()=>{const n=livNeed();return!!n&&Object.entries(n).every(([r,k])=>(S.hold[r]||0)>=k)};
function shipStep(dt){const sh=S.ship;sh.t+=dt;
  if(sh.state==='arrive'){sh.x=-10+Math.min(1,sh.t/12)*(25.5+10);if(sh.t>=12){sh.state='quai';sh.t=0;sh.x=25.5}}
  else if(sh.state==='quai'){if(livDone()){sh.state='charge';sh.t=0;toast('Livraison complète ! On ferme les cales.','ok');sfx('plan')}}
  else if(sh.state==='charge'){if(sh.t>=6){sh.state='part';sh.t=0}}
  else if(sh.state==='part'){sh.x=25.5+sh.t/12*40;if(sh.t>=12){sh.state='attente';sh.t=0;livFinie()}}
  else if(sh.state==='attente'){if(sh.t>=5&&LIVRAISONS[S.liv]){sh.state='arrive';sh.t=0}}}
function livFinie(){const L=LIVRAISONS[S.liv];for(const r in L.need)S.hold[r]=0;S.liv++;S.tier=Math.min(4,S.tier+1);
  if(L.pack)S.tech[L.pack]=true;if(L.pack==='usinage'){S.col=true;S.g.forEach(g=>{if(g.t==='col')g.t='herbe';g.lock=false})}S.mapv++;
  openPack(L)}
const snowAt=t=>{const s=Math.floor(t/SEASON)%4,f=t%SEASON/SEASON;return s===3?1:s===2?clamp((f-.55)/.45)*.55:s===0?clamp(1-f/.3):0};

/* ---------- pas de simulation ---------- */
function step(dt){
  if(S.paused)return;
  S.time+=dt;S.snow=snowAt(S.time);
  const si=Math.floor(S.time/SEASON),s=si%4;S.year=Math.floor(si/4);S.season=s;
  if(si!==S.seasonLast){if(S.seasonLast>=0)toast(s===3?'L\'hiver : la glace ralentit la pêche, le village brûle deux fois plus de charbon.':SAISONS[s]+(s===0?' : la neige fond.':'.'),s===3?'warn':'ok');S.seasonLast=si}
  shipStep(dt);
  const nH=S.b.filter(b=>b.k==='house').length;
  const heatK=s===3?1.8:s===2?1:.5,use={poisson:1.2*nH,charbon:heatK*nH};
  for(const r in use){const n=use[r]/60*dt;if(S.st[r]>0){S.st[r]=Math.max(0,S.st[r]-n);cnt(S.fl.c,r,n)}}
  S.sat={food:S.st.poisson>0?1:0,heat:S.st.charbon>0?1:0};
  const tgt=.5*S.sat.food+.5*S.sat.heat;S.happy+=(tgt-S.happy)*Math.min(1,dt*.08);
  S.colons=Math.round(nH*4*(S.happy>=.75?1:S.happy>=.45?.75:.5));
  let free=S.colons;for(const b of S.b)if(needsColon(b)){b.staff=free>0;if(free>0)free--}S.busy=S.colons-free;
  power();
  for(const b of S.b){
    if(!isMach(b)&&b.k!=='stock')continue;b.work=false;
    if(b.k==='stock'){if(b.n>0&&push(b,b.res,b.d)){b.n--;if(!b.n)b.res=null}continue}
    if(b.k==='gen'){if(!b.staff)continue;if(b.fuel<=0&&b.inv.charbon>0&&S.pw.dem>0){b.inv.charbon--;b.fuel+=10;cnt(S.fl.c,'charbon')}b.work=b.fuel>0&&S.pw.dem>0;if(b.work)b.fuel-=dt*S.pw.load;continue}
    const kw=kwOf(b),pf=kw?(b.cov?S.pw.r:0):1,room=b.out.length<2;b.pf=pf;
    if(b.staff&&room&&pf>0){const{inp,out}=recipe(b);
      const ok=!inp||Object.entries(inp).every(([r,n])=>(b.inv[r]||0)>=n);
      const slow=b.k==='fishery'&&s===3?.5:1;
      if(ok){b.work=true;const per=K[b.k].n||1;b.t+=dt*pf*slow*cadence(b)/60/per;if(b.t>=1){b.t-=1;if(inp)for(const[r,n]of Object.entries(inp)){b.inv[r]-=n;cnt(S.fl.c,r,n)}const it=MAKES(b);for(let i=0;i<per;i++)b.out.push(it);cnt(S.fl.p,it,per);b.po+=per}}}
    if(b.out.length&&push(b,b.out[0],b.d))b.out.shift()}
  const sp=BELT*S.mod.belt*(s===3?.85:1);S.bphase=(S.bphase+dt*sp)%1;
  for(const b of S.b)b.moved=false;
  for(const b of S.b)if(b.k==='belt'&&b.item){if(b.p<1)b.p=Math.min(1,b.p+dt*sp);if(b.p>=1&&!b.moved&&push(b,b.item,b.d))b.item=null}
  S.statT+=dt;if(S.statT>=5){S.statT-=5;S.hist.push(S.fl);if(S.hist.length>12)S.hist.shift();S.fl={p:{},c:{},e:{}};
    for(const b of S.b)if(b.ra){b.hw.push({ra:b.ra,po:b.po});if(b.hw.length>6)b.hw.shift();b.ra={};b.po=0}}
}
function flow(kind,r){const n=S.hist.length;if(!n)return 0;let s=0;for(const h of S.hist)s+=h[kind][r]||0;return s*12/n}
function bFlow(b,r){const n=b.hw.length;if(!n)return null;let s=0;for(const h of b.hw)s+=r?(h.ra[r]||0):h.po;return s*12/n}
function mOut(b){const m=bFlow(b);return m===null?null:Math.min(m,cadence(b))}
