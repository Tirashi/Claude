/* ---------- données ---------- */
const $=s=>document.querySelector(s);
const W=44,H=28,SEASON=100,BELT=1.6,RCOV=4.6,RLINK=7.2;
const D=[[1,0],[0,1],[-1,0],[0,-1]],opp=d=>(d+2)%4;
const SAISONS=['Printemps','Été','Automne','Hiver'];
const RES=['bois','planche','fer','charbon','lingot','poisson'];
const RN={bois:'Bois',planche:'Planches',fer:'Minerai de fer',charbon:'Charbon',lingot:'Lingots',poisson:'Poisson'};
const rn=r=>RN[r].toLowerCase();
// chaque bâtiment : nom, prix, kW consommés, colon, recette (entrées par cycle, sortie, cadence en sorties / min)
const K={
  belt:{nom:'Tapis',cost:{bois:1},desc:"Transporte une ressource d'une case à la suivante. Débit maximum : 96 / min."},
  drill:{nom:'Foreuse',cost:{bois:4,planche:2},kw:3,colon:1,cad:15,desc:'Se pose sur un gisement de fer ou de charbon.'},
  saw:{nom:'Bûcheron',cost:{bois:6},kw:0,colon:1,out:'bois',desc:'Se pose à côté des arbres : plus il y en a, plus il coupe. Pas besoin d\'électricité.'},
  smelter:{nom:'Fonderie',cost:{bois:4,planche:4},kw:4,colon:1,inp:{fer:1,charbon:1},out:'lingot',cad:15,desc:'1 minerai de fer + 1 charbon donnent 1 lingot.'},
  joiner:{nom:'Menuiserie',cost:{bois:8},kw:3,colon:1,inp:{bois:2},out:'planche',cad:10,desc:'2 bois donnent 1 planche.'},
  fishery:{nom:'Pêcherie',cost:{bois:6},kw:0,colon:1,out:'poisson',cad:12,desc:'Se pose au bord de la mer. Elle s\'arrête quand la mer gèle, en hiver.'},
  gen:{nom:'Générateur',cost:{planche:6,lingot:4},colon:1,inp:{charbon:1},kwGen:20,desc:'Brûle du charbon (6 / min à pleine charge) et donne 20 kW au réseau. Alimente les machines à 4 cases autour de lui.'},
  pole:{nom:'Poteau',cost:{bois:2},desc:'Prolonge le réseau électrique : il se relie à un poteau ou un générateur à moins de 7 cases, et alimente les machines à 4 cases autour.'},
  stock:{nom:'Entrepôt tampon',cost:{planche:4},cap:40,desc:'Garde jusqu\'à 40 ressources d\'une seule sorte et les rend par sa sortie au rythme où l\'aval les prend. Il amortit les à-coups.'},
  house:{nom:'Maison',cost:{planche:6,bois:4},desc:'Loge 4 colons. Le village prend son poisson, son charbon et ses planches dans le magasin.'},
  school:{nom:'École',cost:{planche:16,lingot:8},desc:'Bonheur +10 % et un plan de plus proposé à chaque navire.'},
  depot:{nom:'Magasin de la colonie',w:2,h:2,desc:'Reçoit tout par ses quatre côtés. Ce qu\'il garde sert à construire et à nourrir, chauffer et meubler le village.'},
  port:{nom:'Port',w:3,h:2,desc:'Ce qui arrive ici part au navire de la Couronne. Le navire passe une fois par saison, sauf l\'hiver quand la mer gèle.'},
};
const TOOLS=[{k:'belt',key:'1'},{k:'drill',key:'2'},{k:'saw',key:'3'},{k:'smelter',key:'4'},{k:'joiner',key:'5'},{k:'fishery',key:'6'},{k:'gen',key:'7'},{k:'pole',key:'8'},{k:'stock',key:'9'},{k:'house',key:'0'},{k:'school',key:'É'},{k:'rm',key:'X'}];
const ICON={belt:'<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M7 10l3 2-3 2M13 10l3 2-3 2"/>',drill:'<circle cx="12" cy="12" r="7"/><path d="M12 7v10M7.7 14.5l8.6-5M7.7 9.5l8.6 5"/>',saw:'<path d="M12 3l6 9h-4l5 7H5l5-7H6z"/><path d="M12 19v3"/>',smelter:'<path d="M4 9h12v11H4zM13 9V3h4v17"/><path d="M8 20v-4h4v4"/>',joiner:'<path d="M3 9h18M3 14h18M3 19h18"/><path d="M6 9v10M18 9v10"/>',fishery:'<path d="M3 12c4-5 10-5 14 0-4 5-10 5-14 0z"/><path d="M17 12l4-3v6z"/>',gen:'<path d="M13 2L5 13h6l-2 9 8-11h-6z"/>',pole:'<path d="M12 3v18M6 6h12M8 6v2M16 6v2"/>',stock:'<path d="M4 8l8-4 8 4v11H4z"/><path d="M8 19v-6h8v6"/>',house:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',school:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',rm:'<path d="M6 6l12 12M18 6L6 18"/>'};
const PLANS=[
  {id:'belt',t:'Tapis graissés',d:'Les tapis vont 50 % plus vite (144 / min).',f:()=>S.mod.belt=1.5},
  {id:'drill',t:'Foreuses à vapeur',d:'Les foreuses produisent 60 % de plus (24 / min) mais tirent 4 kW.',f:()=>S.mod.drill=1.6},
  {id:'smelt',t:'Hauts fourneaux',d:'Les fonderies coulent 60 % plus vite (24 / min).',f:()=>S.mod.smelt=1.6},
  {id:'heat',t:'Poêles en fonte',d:'Les maisons brûlent deux fois moins de charbon.',f:()=>S.mod.heat=.5},
  {id:'gen',t:'Chaudières à haute pression',d:'Chaque générateur donne 30 kW au lieu de 20, pour le même charbon.',f:()=>S.mod.gen=1.5},
  {id:'school',t:'Maître d\'école',d:'Débloque l\'école : bonheur +10 % et un plan de plus à choisir.',f:()=>S.school=true},
  {id:'prime',t:'Avance de la Couronne',d:'+20 planches et +10 lingots tout de suite au magasin.',f:()=>{S.st.planche+=20;S.st.lingot+=10}},
  {id:'saw',t:'Haches affûtées',d:'Les bûcherons coupent 50 % plus vite.',f:()=>S.mod.saw=1.5},
];
// contrats de la Couronne : un par saison, sauf l'hiver
const CONTRATS=[{lingot:10},{lingot:20,planche:10},{lingot:30,planche:20}];
const TUTO=[[25,12,2],[24,12,2],[23,12,2],[22,12,2]];
let S,seed,R=null;const cam={x:17,y:12,z:1};
const OFS=()=>innerWidth>900?[-40,40]:[0,40];
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const hsh=(x,y,i)=>{const s=Math.sin(x*12.9898+y*78.233+i*37.719)*43758.5453;return s-Math.floor(s)};
const cell=(x,y)=>x>=0&&y>=0&&x<W&&y<H?S.g[y*W+x]:null;
const bAt=(x,y)=>{const c=cell(x,y);return c&&c.b};
const around=(x,y,t)=>{let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const c=cell(x+i,y+j);if(c&&c.t===t)n++}return n};
const nextTo=(x,y,t)=>D.some(([a,b])=>{const c=cell(x+a,y+b);return c&&c.t===t});
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const needsColon=b=>!!K[b.k].colon;
const isMach=b=>!!(K[b.k].out||K[b.k].cad||b.k==='gen');
const hasOut=b=>b.k==='drill'||b.k==='saw'||b.k==='smelter'||b.k==='joiner'||b.k==='fishery'||b.k==='stock';
// une machine prend-elle cette ressource par ce côté (monde) ?
const takesFrom=(t,s)=>t.k==='depot'||t.k==='port'||t.k==='gen'||((t.k==='smelter'||t.k==='joiner'||t.k==='stock')&&s!==t.d);
const MAKES=b=>b.k==='drill'?b.res:b.k==='stock'?b.res:K[b.k].out||null;

/* ---------- formes des tapis (communes à la 3D et au plan) ---------- */
const feedsInto=(n,x,y)=>!!n&&(n.k==='belt'||hasOut(n))&&n.x+D[n.d][0]===x&&n.y+D[n.d][1]===y;
function beltShape(b){let rel=0,fed=feedsInto(bAt(b.x-D[b.d][0],b.y-D[b.d][1]),b.x,b.y);
  if(!fed){const f=[1,3].filter(s=>{const sd=(b.d+s)%4,n=bAt(b.x+D[sd][0],b.y+D[sd][1]);return feedsInto(n,b.x,b.y)});if(f.length===1){const sd=(b.d+f[0])%4;rel=(opp(sd)-b.d+4)%4;fed=true}}
  const n=bAt(b.x+D[b.d][0],b.y+D[b.d][1]);
  const goes=!!n&&(n.k==='belt'?n.d!==opp(b.d):takesFrom(n,opp(b.d)));
  return{rel,start:!fed,end:!goes}}
// points d'un tapis en coordonnées locales (sortie vers +x) : droit, ou quart de cercle de rayon 0,5
function beltPts(rel,n){const out=[];
  if(!rel){for(let i=0;i<=n;i++){const t=i/n;out.push({x:-.5+t,z:0,tx:1,tz:0,s:t})}return out}
  const sg=rel===3?1:-1,C=[.5,sg*.5],L=Math.PI/4;
  for(let i=0;i<=n;i++){const t=i/n,a=Math.PI+sg*t*Math.PI/2;out.push({x:C[0]+.5*Math.cos(a),z:C[1]+.5*Math.sin(a),tx:-sg*Math.sin(a),tz:sg*Math.cos(a),s:t*L})}return out}
function beltLocal(rel,p){if(rel!==1&&rel!==3)return{x:-.5+p,z:0,tx:1,tz:0};
  const sg=rel===3?1:-1,C=[.5,sg*.5],a=Math.PI+sg*p*Math.PI/2;return{x:C[0]+.5*Math.cos(a),z:C[1]+.5*Math.sin(a),tx:-sg*Math.sin(a),tz:sg*Math.cos(a)}}
const toWorld=(d,x,z)=>{const t=-d*Math.PI/2,c=Math.cos(t),s=Math.sin(t);return[x*c+z*s,-x*s+z*c]};
// position d'une ressource sur un tapis, en coordonnées de la carte
function beltItemPos(b){const rel=(b.from-b.d+4)%4,q=beltLocal(rel,b.p),[wx,wz]=toWorld(b.d,q.x,q.z),[tx,tz]=toWorld(b.d,q.tx,q.tz);return{x:b.x+.5+wx,y:b.y+.5+wz,a:-Math.atan2(tz,tx)}}

/* ---------- carte : la côte du Nord ---------- */
function coastY(x){if(x>=10&&x<=24)return 4;return 3+Math.round(Math.sin(x*.35)*.8+Math.sin(x*.13+1)*.7)}
const montX=y=>34+Math.round(Math.sin(y*.55)*1.1+Math.sin(y*.21)*.6);
function newGame(){
  seed=7;
  S={view:S&&S.view||'a',ov:null,clip:S&&S.clip||null,selR:null,paste:false,g:[],b:[],nid:0,time:0,st:{bois:30,planche:24,fer:0,charbon:20,lingot:6,poisson:20},hold:{},
    mod:{belt:1,drill:1,smelt:1,heat:1,gen:1,saw:1},school:false,taken:[],speed:1,paused:true,tool:null,rot:0,snow:0,tuto:true,sel:null,hover:null,bphase:0,ev:[],modal:null,
    happy:.8,sat:{food:1,heat:1,comfort:1},colons:16,busy:0,pw:{sup:0,dem:0,r:1},col:false,ship:{x:-8,state:'away'},contract:null,cIdx:-1,seasonLast:-1,
    fl:{p:{},c:{},e:{}},hist:[],statT:0,acc:{},freeHouse:0,year:0,season:0};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)S.g.push({t:'herbe',b:null,v:rnd(),lock:x>=37});
  const T=(x,y,t)=>{const c=cell(x,y);if(c)c.t=t};
  const blob=(cx,cy,r,t)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Math.hypot(x-cx,y-cy)+(rnd()-.5)*.9<r&&S.g[y*W+x].t==='herbe')S.g[y*W+x].t=t};
  for(let x=0;x<W;x++){const c=coastY(x);for(let y=0;y<c;y++)T(x,y,'mer');T(x,c,'sable')}
  for(let y=0;y<H;y++){const m=montX(y);for(let x=m;x<m+3+(hsh(y,1,3)>.5?1:0);x++)if(cell(x,y).t!=='mer')T(x,y,'mont')}
  // le col : un passage dans la montagne, fermé au début
  for(let y=13;y<=15;y++)for(let x=31;x<=39;x++)if(cell(x,y).t==='mont'){T(x,y,'col');cell(x,y).lock=true}
  // rivière à l'ouest, de la forêt à la mer
  for(let y=coastY(3)+1;y<H;y++){const x=3+Math.round(Math.sin(y*.4)*.8);T(x,y,'eau');if(y%5===2)T(x+1,y,'eau')}
  blob(8,23,3.4,'foret');blob(10,26,2.2,'foret');blob(1,14,2.6,'foret');blob(28,24,3,'foret');blob(24,27,2,'foret');blob(30,7,2.2,'foret');blob(41,21,3,'foret');blob(40,5,1.8,'foret');
  blob(21,18.5,1.7,'fer');blob(41,11,2.1,'fer');
  blob(11,17,1.5,'charbon');blob(27,12,1.5,'charbon');blob(42,16,1.3,'charbon');
  for(let i=0;i<34;i++){const x=(rnd()*W)|0,y=(rnd()*H)|0;if(S.g[y*W+x].t==='herbe')S.g[y*W+x].t='roche'}
  const big=(k,x,y)=>{const w=K[k].w,h=K[k].h,b={k,x,y,w,h,d:k==='port'?3:0,id:++S.nid,out:[],inv:{}};S.b.push(b);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=cell(x+i,y+j);c.t=k==='port'?'sable':'herbe';c.b=b}return b};
  big('depot',14,9);big('port',19,4);
  const P=(k,x,y,d,t)=>{const c=cell(x,y);if(t)c.t=t;else if(['roche','eau','foret','mont'].includes(c.t)||(k!=='belt'&&(c.t==='fer'||c.t==='charbon')))c.t=c.t==='sable'?'sable':'herbe';return place(k,x,y,d,true)};
  const line=(pts)=>{for(let i=0;i<pts.length-1;i++){let[x,y]=pts[i];const[x1,y1]=pts[i+1];while(x!==x1||y!==y1){const d=x1>x?0:x1<x?2:y1>y?1:3;P('belt',x,y,d);x+=D[d][0];y+=D[d][1]}}};
  // village
  [[5,8],[7,8],[5,10],[7,10]].forEach(([x,y])=>P('house',x,y,1));
  // pêcherie → magasin
  P('fishery',12,4,1,'sable');line([[12,5],[12,9],[14,9]]);
  // bûcheron → magasin
  [[9,20],[10,20],[11,20],[9,21],[10,21]].forEach(([x,y])=>T(x,y,'foret'));P('saw',10,19,3);line([[10,18],[10,10],[14,10]]);
  // charbon → générateur
  P('drill',11,17,0,'charbon');line([[12,17],[13,17],[13,15]]);P('gen',13,15,0);
  // fer → fonderie → port ; le charbon de la fonderie est à amener (tuto)
  P('drill',21,18,3,'fer');line([[21,17],[21,12]]);P('smelter',21,12,3);line([[21,11],[21,5]]);
  P('drill',26,12,2,'charbon');
  [[18,14],[20,16],[24,14]].forEach(([x,y])=>P('pole',x,y,0));
  TUTO.forEach(([x,y])=>{const c=cell(x,y);if(c.t!=='herbe'&&c.t!=='charbon'&&c.t!=='fer')c.t='herbe'});
  const gen=S.b.find(b=>b.k==='gen');gen.inv.charbon=6;gen.fuel=10;
  S.mapv=(S.mapv||0)+1;newSeason(0,0);
}
function canPlace(k,x,y){const c=cell(x,y);if(!c||c.b||c.lock)return false;if(['roche','eau','foret','mer','mont'].includes(c.t))return false;
  if(k==='drill')return c.t==='fer'||c.t==='charbon';if(k!=='belt'&&(c.t==='fer'||c.t==='charbon'))return false;
  if(k==='saw')return around(x,y,'foret')>0;if(k==='fishery')return nextTo(x,y,'mer');if(k==='school')return S.school;return true}
const cost=k=>k==='house'&&S.freeHouse>0?{}:K[k].cost;
const afford=k=>Object.entries(cost(k)).every(([r,n])=>S.st[r]>=n);
function place(k,x,y,d,free,quiet){
  if(!canPlace(k,x,y))return null;
  if(!free){if(!afford(k)){if(quiet)return null;toast('Pas assez au magasin pour : '+K[k].nom.toLowerCase()+' ('+costTxt(k)+').','warn');sfx('non');return null}
    if(k==='house'&&S.freeHouse>0)S.freeHouse--;else for(const[r,n]of Object.entries(K[k].cost))S.st[r]-=n}
  const c=cell(x,y),b={k,x,y,d,w:1,h:1,id:++S.nid,item:null,p:0,from:d,t:0,out:[],inv:{},staff:true,work:false,pw:1,ra:{},hw:[],po:0,pow:[]};
  if(k==='drill')b.res=c.t;if(k==='saw')b.n=around(x,y,'foret');if(k==='stock'){b.res=null;b.n=0}if(k==='gen')b.fuel=0;
  c.b=b;S.b.push(b);return b}
function removeB(b,quiet){if(!b||b.k==='depot'||b.k==='port')return;for(const[r,n]of Object.entries(K[b.k].cost))S.st[r]+=n;if(b.k==='stock'&&b.res)S.st[b.res]+=b.n;
  cell(b.x,b.y).b=null;S.b.splice(S.b.indexOf(b),1);if(S.sel===b)S.sel=null;if(!quiet)sfx('rm')}
const cnt=(m,r,n=1)=>m[r]=(m[r]||0)+n;
function push(src,it,d){const t=bAt(src.x+D[d][0],src.y+D[d][1]);return t?accept(t,it,d):false}
function accept(t,it,d){
  if(t.k==='belt'){if(t.item||d===opp(t.d))return false;t.item=it;t.p=0;t.from=d;t.moved=true;return true}
  if(t.k==='depot'){S.st[it]+=1;return true}
  if(t.k==='port'){cnt(S.hold,it);cnt(S.fl.e,it);if(it==='lingot')sfx('ding');S.ev.push(it);return true}
  const s=opp(d);if(!takesFrom(t,s))return false;
  if(t.k==='stock'){if(t.res&&t.res!==it||t.n>=K.stock.cap)return false;t.res=it;t.n++;cnt(t.ra,it);return true}
  const inp=K[t.k].inp;if(!inp||!inp[it])return false;const cap=inp[it]*4;if((t.inv[it]||0)>=cap)return false;
  t.inv[it]=(t.inv[it]||0)+1;cnt(t.ra,it);
  if(t.k==='smelter'&&it==='charbon'&&S.tuto){S.tuto=false;toast('La fonderie a son charbon : les lingots partent vers le port.','ok')}
  return true}
// cadence théorique d'une machine, en sorties par minute (à plein régime)
function cadence(b){const m=S.mod;if(b.k==='drill')return 15*m.drill;if(b.k==='saw')return 4.2*b.n*m.saw;if(b.k==='smelter')return 15*m.smelt;if(b.k==='gen')return 6;return K[b.k].cad||0}
const kwOf=b=>b.k==='drill'&&S.mod.drill>1?4:K[b.k].kw||0;
const winter=()=>S.season===3;

/* ---------- électricité ---------- */
function power(){const nodes=S.b.filter(b=>b.k==='gen'||b.k==='pole');const on=new Set(),links=[];
  const q=nodes.filter(b=>b.k==='gen'&&b.staff);q.forEach(b=>on.add(b));
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++)if(Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y)<=RLINK)links.push([nodes[i],nodes[j]]);
  let ch=true;while(ch){ch=false;for(const[a,b]of links){if(on.has(a)!==on.has(b)){on.add(a);on.add(b);ch=true}}}
  S.links=links;S.nodes=nodes;S.on=on;
  let sup=0,dem=0;
  for(const b of S.b){if(b.k==='gen'){b.cov=true;if(b.staff&&(b.fuel>0||b.inv.charbon>0))sup+=20*S.mod.gen;continue}
    const kw=kwOf(b);if(!kw){b.cov=true;continue}
    b.cov=nodes.some(n=>on.has(n)&&Math.hypot(n.x-b.x,n.y-b.y)<=RCOV);if(b.cov&&b.staff)dem+=kw}
  S.pw={sup,dem,r:dem?Math.min(1,sup/dem):1,load:sup?Math.min(1,dem/sup):0}}

/* ---------- saisons, navire, contrats ---------- */
function newSeason(y,s){S.year=y;S.season=s;
  if(s<3){const c=CONTRATS[s],f=1+y*.6;S.contract={};for(const r in c)S.contract[r]=Math.round(c[r]*f/5)*5}else S.contract=null}
function shipLeaves(){const c=S.contract;if(!c)return;const miss=Object.entries(c).filter(([r,n])=>(S.hold[r]||0)<n);
  if(miss.length){toast('Le navire repart sans rien : il manquait '+miss.map(([r,n])=>(n-(S.hold[r]||0))+' '+rn(r)).join(' et ')+'.','warn');S.contract=null;return}
  for(const r in c)S.hold[r]-=c[r];S.contract=null;sfx('plan');
  const first=!S.col&&S.season>=1;if(first){S.col=true;S.g.forEach(g=>{if(g.t==='col'){g.t='herbe'}g.lock=false});S.mapv++}
  openPlans(first)}
const snowAt=t=>{const s=Math.floor(t/SEASON)%4,f=t%SEASON/SEASON;return s===3?1:s===2?clamp((f-.55)/.45)*.55:s===0?clamp(1-f/.3):0};

/* ---------- pas de simulation ---------- */
function step(dt){
  if(S.paused)return;
  S.time+=dt;S.snow=snowAt(S.time);
  const si=Math.floor(S.time/SEASON),y=Math.floor(si/4),s=si%4,ts=S.time%SEASON;
  if(si!==S.seasonLast){if(S.seasonLast>=0){newSeason(y,s);toast(s===3?'L\'hiver est là : la mer gèle, plus de pêche ni de navire. Le village brûle deux fois plus de charbon.':s===0?'Le printemps revient, et le navire de la Couronne avec lui.':SAISONS[s]+' : un nouveau contrat attend au port.',s===3?'warn':'ok');if(s===0)yearEnd()}S.seasonLast=si}
  // navire : arrive, reste à quai, repart
  const sh=S.ship;if(s<3){const st=ts<12?'arrive':ts<88?'quai':'part';if(st==='part'&&sh.state==='quai')shipLeaves();sh.state=st;sh.x=st==='arrive'?-14+ts/12*34:st==='quai'?20:20+(ts-88)/12*34}else{sh.state='away';sh.x=-20}
  // village
  const houses=S.b.filter(b=>b.k==='house'),nH=houses.length,sc=S.b.some(b=>b.k==='school');
  const heatK=(s===3?1.8:s===2?1:.5)*S.mod.heat,use={poisson:1.2*nH,charbon:heatK*nH,planche:.4*nH};
  for(const r in use){const n=use[r]/60*dt;if(S.st[r]>0){S.st[r]=Math.max(0,S.st[r]-n);cnt(S.fl.c,r,n)}}
  S.sat={food:S.st.poisson>0?1:0,heat:S.st.charbon>0?1:0,comfort:S.st.planche>0?1:0};
  const tgt=Math.min(1,.4*S.sat.food+.4*S.sat.heat+.2*S.sat.comfort+(sc?.1:0));S.happy+=(tgt-S.happy)*Math.min(1,dt*.08);
  S.colons=Math.round(nH*4*(S.happy>=.75?1:S.happy>=.45?.75:.5));
  let free=S.colons;for(const b of S.b)if(needsColon(b)){b.staff=free>0;if(free>0)free--}S.busy=S.colons-free;
  power();
  for(const b of S.b){
    if(!isMach(b)&&b.k!=='stock')continue;b.work=false;
    if(b.k==='stock'){if(b.n>0&&push(b,b.res,b.d)){b.n--;if(!b.n)b.res=null}continue}
    if(b.k==='gen'){if(!b.staff)continue;if(b.fuel<=0&&b.inv.charbon>0&&S.pw.dem>0){b.inv.charbon--;b.fuel+=10;cnt(S.fl.c,'charbon')}b.work=b.fuel>0&&S.pw.dem>0;if(b.work)b.fuel-=dt*S.pw.load;continue}
    const kw=kwOf(b),pf=kw?(b.cov?S.pw.r:0):1,room=b.out.length<2;b.pf=pf;
    if(b.staff&&room&&pf>0){const inp=K[b.k].inp;
      const ok=!inp||Object.entries(inp).every(([r,n])=>(b.inv[r]||0)>=n);
      const frozen=b.k==='fishery'&&s===3;
      if(ok&&!frozen){b.work=true;b.t+=dt*pf*cadence(b)/60;if(b.t>=1){b.t-=1;if(inp)for(const[r,n]of Object.entries(inp)){b.inv[r]-=n;cnt(S.fl.c,r,n)}const it=MAKES(b);b.out.push(it);cnt(S.fl.p,it);b.po++}}}
    if(b.out.length&&push(b,b.out[0],b.d))b.out.shift()}
  const sp=BELT*S.mod.belt*(s===3?.75:1);S.bphase=(S.bphase+dt*sp)%1;
  for(const b of S.b)b.moved=false;
  for(const b of S.b)if(b.k==='belt'&&b.item){if(b.p<1)b.p=Math.min(1,b.p+dt*sp);if(b.p>=1&&!b.moved&&push(b,b.item,b.d))b.item=null}
  // mesures : fenêtres de 5 s, sur la dernière minute
  S.statT+=dt;if(S.statT>=5){S.statT-=5;S.hist.push(S.fl);if(S.hist.length>12)S.hist.shift();S.fl={p:{},c:{},e:{}};
    for(const b of S.b)if(b.ra){b.hw.push({ra:b.ra,po:b.po});if(b.hw.length>6)b.hw.shift();b.ra={};b.po=0}}
}
// débit mesuré sur la dernière minute (par minute)
function flow(kind,r){const n=S.hist.length;if(!n)return 0;let s=0;for(const h of S.hist)s+=h[kind][r]||0;return s*12/n}
function bFlow(b,r){const n=b.hw.length;if(!n)return null;let s=0;for(const h of b.hw)s+=r?(h.ra[r]||0):h.po;return s*12/n}
// production mesurée, bornée à la cadence possible (les fenêtres de 5 s font du bruit)
function mOut(b){const m=bFlow(b);return m===null?null:Math.min(m,cadence(b))}
