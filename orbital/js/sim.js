/* ---------- Avant l'hiver, maquette 8 : simulation sur la grille fine (1 case ≈ 1 m) ---------- */
const $=s=>document.querySelector(s);
// gestes du joueur (16/12, pour annuler / refaire dans raccourcis.js) : écoutés ici, avant tous les autres écouteurs en capture
// (plusieurs arrêtent l'événement : démolir un plan, démolir par zone)
const GESTE={n:0,actif:false};
addEventListener('pointerdown',e=>{if(e.target&&e.target.tagName==='CANVAS'){GESTE.n++;GESTE.actif=true}},true);
addEventListener('pointerup',()=>setTimeout(()=>GESTE.actif=false,0),true);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey)return;GESTE.n++;GESTE.actif=true;setTimeout(()=>GESTE.actif=false,0)},true);
const IL=typeof ILE_T!=='undefined'?ILE_T:null;// maquette 20 : la carte de l'île entière (ile.js)
const ECH=window.ECHELLE||1;// échelle de la carte : 2 = mêmes terres, cases deux fois plus fines (maquette 10)
const REF=!!window.REFUGE;// maquette 11 : le Refuge, l'hiver et les raids (refuge.js)
const BELTV=[0,1.5,3,6];// cases / s des tapis Mark I, II, III (90, 180, 360 / min ; lot D5)
const W=IL?IL.W:200*ECH,H=IL?IL.H:88*ECH,SEASON=REF?90:180,BELT=1.5,RCOV=9,RLINK=16,SEA=-.45*ECH,SCAP=200,MCAP=200;
const D=[[1,0],[0,1],[-1,0],[0,-1]],opp=d=>(d+2)%4;
const SAISONS=['Printemps','Été','Automne','Hiver'];
const RES=['bois','fer','cuivre','charbon','lingot','lcuivre','plaque','fil','moteur','poisson'];
const RN={bois:'Bois',fer:'Minerai de fer',cuivre:'Minerai de cuivre',charbon:'Charbon',lingot:'Lingots de fer',lcuivre:'Lingots de cuivre',plaque:'Plaques de fer',fil:'Fil de cuivre',moteur:'Moteurs',poisson:'Poisson'};
const RC={bois:'Bois',fer:'Fer',cuivre:'Cuivre',charbon:'Charbon',lingot:'Lingot fer',lcuivre:'Lingot cuivre',plaque:'Plaque',fil:'Fil',moteur:'Moteur',poisson:'Poisson'};
const VRAC=['fer','cuivre','charbon'];// en tas ; le reste s'empile en palettes
const rn=r=>RN[r].toLowerCase();
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=t=>t*t*(3-2*t);
// bâtiments : empreinte w × h (avant = côté +x quand d = 0). Trappes : [côté, rang] dans le repère local
// (côté 0 = avant +x, 1 = +z, 2 = arrière −x, 3 = −z ; rang compté le long du côté).
const K={
  belt:{nom:'Tapis',w:1,h:1,cost:{bois:.5},desc:'Transporte une ressource, une case après l\'autre. Débit maximum : 90 / min (trois foreuses). Glisser trace une ligne droite (un coude au plus).'},
  merge:{nom:'Fusionneur',w:1,h:1,cost:{bois:1,lingot:1},desc:'Réunit jusqu\'à trois tapis (arrière et côtés) en un seul, vers l\'avant.'},
  split:{nom:'Séparateur',w:1,h:1,cost:{bois:1,lingot:1},desc:'Partage un tapis entre l\'avant et les deux côtés, chacun son tour. Une sortie bouchée est sautée.'},
  cross:{nom:'Passage',w:1,h:1,cost:{bois:2,lingot:1},desc:'Un tapis enjambe l\'autre : chacun garde sa direction. Il se pose tout seul quand on trace un tapis en travers d\'un autre, avec une case droite de chaque côté pour ses rampes.'},
  drill:{nom:'Foreuse',w:4,h:4,cost:{bois:6,lingot:4},kw:3,colon:1,cad:15,out:[[0,2]],desc:'Se pose sur un gisement (au moins la moitié de l\'empreinte) : fer, charbon, puis cuivre avec la recherche.'},
  saw:{nom:'Exploitation forestière',court:'Forestière',w:4,h:4,cost:{bois:8},kw:0,colon:1,outR:'bois',out:[[0,2]],desc:'Se pose au bord d\'une forêt : plus il y a d\'arbres à 3 cases, plus elle coupe. Sans électricité.'},
  smelter:{nom:'Fonderie',w:5,h:5,cost:{bois:8,lingot:6},kw:4,colon:1,cad:15,in:[[2,2]],out:[[0,2]],desc:'1 minerai donne 1 lingot (15 / min). Elle fond le premier minerai qu\'elle reçoit : fer, cuivre (recherche « Le cuivre ») ou sable siliceux (2 sables → 1 verre).'},
  wire:{nom:'Tréfilerie',w:5,h:5,cost:{bois:6,lingot:8},kw:3,colon:1,inp:{lcuivre:1},outR:'fil',n:2,cad:30,tech:'cuivre',in:[[2,2]],out:[[0,2]],desc:'1 lingot de cuivre donne 2 bobines de fil (30 / min).'},
  press:{nom:'Presse',w:6,h:5,cost:{lingot:14},kw:5,colon:1,inp:{lingot:3},outR:'plaque',n:2,cad:10,tech:'usinage',in:[[2,2]],out:[[0,2]],desc:'3 lingots de fer donnent 2 plaques (10 plaques / min) : plus c\'est élaboré, plus il en faut.'},
  asm:{nom:'Assembleuse II',court:'Assembleuse II',w:6,h:6,cost:{lingot:10,plaque:8},kw:6,colon:1,inp:{plaque:1,fil:4},outR:'moteur',cad:5,tech:'usinage',in:[[2,1],[2,4]],out:[[0,3]],desc:'1 plaque et 4 bobines de fil donnent 1 moteur (5 / min). Deux trappes d\'entrée à l\'arrière.'},
  fishery:{nom:'Pêcherie',w:4,h:4,cost:{bois:8},kw:0,colon:1,outR:'poisson',cad:12,out:[[0,2]],desc:'Se pose au bord de l\'eau ; ses barques vont pêcher au large. L\'hiver, la glace la ralentit de moitié.'},
  gen:{nom:'Centrale au charbon',court:'Centrale',w:6,h:6,cost:{bois:10,lingot:10},colon:1,inp:{charbon:1},in:[[2,3]],desc:'Brûle du charbon (6 / min à pleine charge) et donne 20 kW. Alimente les machines à 9 cases autour.'},
  pole:{nom:'Poteau électrique',court:'Poteau',w:1,h:1,cost:{bois:1},desc:'Un poteau léger : il se relie à un autre poteau ou à une centrale à moins de 12 cases, et alimente les machines à 7 cases autour.'},
  hv:{nom:'Pylône haute tension',court:'Pylône HT',w:1,h:1,cost:{bois:2,lingot:3},tech:'cuivre',desc:'Grand pylône d\'acier : il porte le courant loin, jusqu\'à 30 cases d\'un autre pylône haute tension ou d\'une centrale, et alimente à 9 cases autour. Avec un poteau, la liaison reste à 12 cases.'},
  stock:{nom:'Aire de stockage',court:'Stockage',w:5,h:4,cost:{bois:6,lingot:2},in:[[2,2]],out:[[0,2]],desc:'Un tampon sur une ligne : garde jusqu\'à 200 ressources d\'une seule sorte (tas pour le vrac, palettes pour le reste) et les rend au rythme de l\'aval. Ne compte pas dans les stocks.'},
  zone:{nom:'Zone d\'habitation',court:'Habitat',w:1,h:1,cost:{},desc:'Glisser pour tracer un quartier (8 × 7 cases au moins). Rues, lampadaires et immeubles y poussent tout seuls, tant que son marché est approvisionné et que l\'entrepôt a du bois et des lingots.'},
  market:{nom:'Marché aux vivres',court:'Marché',w:6,h:4,cost:{bois:8,lingot:4},in:[[2,2],[0,2]],desc:'Un long hangar à coller contre une zone d\'habitation : le quartier y vient chercher ses vivres. Il reçoit le poisson et le charbon (pour le chauffage) par ses deux trappes, aux deux bouts.'},
  house:{nom:'Immeuble ouvrier',court:'Immeuble',w:6,h:5,cost:{bois:12,lingot:4},desc:'Loge 8 ouvriers. Il pousse tout seul dans une zone d\'habitation ; ses habitants mangent et se chauffent au marché aux vivres.'},
  depot:{nom:'Entrepôt central',w:8,h:8,in:[[0,2],[0,5],[1,2],[1,5],[2,2],[2,5],[3,2],[3,5]],desc:'Huit trappes, deux par côté. Son stock sert à construire (et à faire grandir le village). Il ne nourrit pas les habitants : c\'est le rôle du marché.'},
  port:{nom:'Terminal du port',w:22,h:5,in:[[3,2],[3,6],[3,10],[3,14],[3,18],[2,2],[0,2]],desc:'Sept trappes. Il ne prend que ce que demande la livraison en cours et le charge sur le navire. Livraison complète : le navire part et la Couronne envoie un pack de technologie.'},
};
const TOOLS=[{k:'belt',key:'1'},{k:'merge',key:'2'},{k:'split',key:'3'},{k:'cross',key:'C'},{k:'drill',key:'4'},{k:'saw',key:'5'},{k:'smelter',key:'6'},{k:'wire',key:'7'},{k:'press',key:'8'},{k:'asm',key:'9'},{k:'fishery',key:'0'},{k:'gen',key:'G'},{k:'pole',key:'P'},{k:'hv',key:'L'},{k:'stock',key:'T'},{k:'zone',key:'H'},{k:'market',key:'M'},{k:'rm',key:'X'}];
// le menu de construction, rangé par catégories
const CATS=[{id:'log',nom:'Logistique',ico:'belt',ks:['belt','merge','split','cross','stock']},{id:'ext',nom:'Extraction',ico:'drill',ks:['drill','saw','fishery']},
  {id:'usi',nom:'Usines',ico:'smelter',ks:['smelter','wire','press','asm']},{id:'ene',nom:'Énergie',ico:'gen',ks:['gen','pole','hv']},{id:'vil',nom:'Village',ico:'market',ks:['zone','market']}];
const catOf=k=>(CATS.find(c=>c.ks.includes(k))||CATS[0]).id;
const ICON={cross:'<path d="M12 3v18"/><path d="M3 15h4c1-5 9-5 10 0h4"/><path d="M9 18l3 3 3-3"/>',belt:'<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M7 10l3 2-3 2M13 10l3 2-3 2"/>',merge:'<path d="M3 5h5l4 7h9M3 19h5l4-7M18 9l3 3-3 3"/>',split:'<path d="M3 12h9l4-7h5M12 12l4 7h5M12 12h9"/>',drill:'<circle cx="12" cy="12" r="7"/><path d="M12 7v10M7.7 14.5l8.6-5M7.7 9.5l8.6 5"/>',saw:'<path d="M12 3l6 9h-4l5 7H5l5-7H6z"/><path d="M12 19v3"/>',smelter:'<path d="M4 21V10h10v11M14 21v-7h6v7"/><path d="M7 10V5h3v5"/><path d="M8 17h3"/>',wire:'<circle cx="8" cy="12" r="5"/><circle cx="8" cy="12" r="1.5"/><path d="M13 12h8"/>',press:'<path d="M4 4h16M6 4v6h12V4M12 10v4M5 20h14M7 14h10v6H7z"/>',asm:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',fishery:'<path d="M3 12c4-5 10-5 14 0-4 5-10 5-14 0z"/><path d="M17 12l4-3v6z"/>',gen:'<path d="M13 2L5 13h6l-2 9 8-11h-6z"/>',pole:'<path d="M12 3v18M6 6h12M8 9h8"/><path d="M6 6v1.5M18 6v1.5"/>',hv:'<path d="M12 3l-5 18M12 3l5 18M8 9h8M6 6h12M9 15h6"/>',stock:'<path d="M3 20V8h18v12"/><path d="M6 20l3-6 3 3 2-4 4 7"/>',zone:'<path d="M3 3h18v18H3z" stroke-dasharray="3 2"/><path d="M7 17v-6h4v6M13 17V9h4v8"/>',market:'<path d="M3 10l2-6h14l2 6M4 10v10h16V10M3 10h18"/><path d="M9 20v-5h6v5"/>',rm:'<path d="M6 6l12 12M18 6L6 18"/>'};
// livraisons : pas de temps limite ; chacune finie fait grandir le port et ouvre un pack de technologie
const LIVRAISONS=[
  {need:{lingot:30},pack:'cuivre',titre:'Pack Cuivre',d:'Foreuses sur le cuivre, la fonderie fond le cuivre, nouvelle machine : la tréfilerie (1 lingot de cuivre → 2 fils).'},
  {need:{lingot:40,fil:60},pack:'usinage',titre:'Pack Usinage',d:'La presse (3 lingots → 2 plaques) et l\'assembleuse (1 plaque + 4 fils → 1 moteur). Les ingénieurs déblaient le col : la deuxième région s\'ouvre à l\'est.'},
  {need:{plaque:40,moteur:10},pack:'industrie',titre:'Pack Grande industrie',d:'Dans le vrai jeu : train de marchandises, centrale plus grosse, cuves pour les liquides. La maquette s\'arrête là.'},
  {need:{plaque:120,moteur:40,fil:200},pack:null,titre:'Suite',d:'Les livraisons continuent et grossissent.'},
];
const PORTN=['Quai, un chargeur et un caboteur','Deuxième chargeur, hangar et cargo','Réservoirs, troisième chargeur et vraquier','Portique, conteneurs et grand porte-conteneurs'];
let TUTO=[];// chemin conseillé : le charbon de la 2e foreuse jusqu'au marché aux vivres
let S,seed;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function hash(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,o=4){let s=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){s+=a*vn(x*f+i*17,y*f+i*31);n+=a;a*=.5;f*=2}return s/n}

/* ---------- relief : côte au sud avec un quai droit, montagnes au nord, crête à l'est percée d'un col ---------- */
const PORTX=ECH===1?50:46*ECH;// x du terminal du port
const CALE1=window.CALE||[40,76];// maquette 17 : plus de port, une petite cale de débarquement (x de CALE[0] à CALE[1])
const QX0=IL?IL.QX0:CALE1[0]*ECH,QX1=IL?IL.QX1:CALE1[1]*ECH,QZ=IL?IL.QZ:76*ECH;// le quai (x de 40 à 76, bord à z = 76, en unités de la maquette 8)
const PORT=IL?IL.PORT:x=>x>QX0&&x<QX1;
// le relief est décrit en unités de la maquette 8 (suffixe 1) puis agrandi de ECH
const PORT1=x=>x>CALE1[0]&&x<CALE1[1];
const coastZ1=x=>PORT1(x)?76:79+2*Math.sin(x*.11)+1.2*Math.sin(x*.27+2)+(fbm(x*.08,3.1,3)-.5)*4-(x<CALE1[0]?clamp((x-CALE1[0]+8)/8)*3:0)-(x>CALE1[1]?clamp((CALE1[1]+8-x)/8)*3:0);
const coastX1=z=>200+34+3*Math.sin(z*.13)+(fbm(5.2,z*.08,3)-.5)*5;
const landD1=(x,z)=>Math.min(coastZ1(x)-z,coastX1(z)-x,x-(-80+26+(fbm(1.3,z*.05,3)-.5)*20),z-(-70+20+(fbm(x*.05,7.7,3)-.5)*16));
const edgeN1=x=>(ECH>1?5:8)+(fbm(x*.05,1.7,3)-.5)*(ECH>1?4:6);// montagnes du nord (moins épaisses : plus de place pour construire)
const ridgeX1=z=>150+2*Math.sin(z*.09)+1.5*Math.sin(z*.23);
const colK1=z=>smooth(clamp(Math.min(z-37,47-z)/3));
function rawH1(x,z){const d=landD1(x,z);
  if(d<0)return PORT1(x)&&z<76+6?-7:Math.max(-7,-1.3+d*.8);
  let h=PORT1(x)?0:-1.3+1.3*smooth(clamp(d/2.5));
  const m=clamp((edgeN1(x)-z)/11),rd=Math.abs(x-ridgeX1(z)),r=clamp((7.5-rd)/5)*(1-colK1(z))*smooth(clamp((76-6-z)/10));
  const k=Math.max(m,r);
  if(k>0){let mh=k*(7+fbm(x*.04,z*.04,4)*26+Math.max(0,-z)*.3)+(fbm(x*.2,z*.2,2)-.5)*1.6*k;mh=Math.max(0,mh)*smooth(clamp(d/14));const st=2.6;mh=Math.floor(mh/st)*st+Math.pow((mh%st)/st,3)*st;h+=mh}
  return h}
const coastZ=x=>ECH*coastZ1(x/ECH),coastX=z=>ECH*coastX1(z/ECH),landD=IL?IL.landD:(x,z)=>ECH*landD1(x/ECH,z/ECH),edgeN=x=>ECH*edgeN1(x/ECH),ridgeX=IL?()=>1e9:z=>ECH*ridgeX1(z/ECH);
// à l'échelle 2, les montagnes ne montent que de 1,2 fois (et non 2) : elles écrasent moins le décor
const rawH=IL?IL.rawH:(x,z)=>{const h=rawH1(x/ECH,z/ECH);return ECH>1&&h>0?h*1.2:ECH*h};
const X0=IL?IL.X0:-80*ECH,Z0=IL?IL.Z0:-70*ECH,X1=IL?IL.X1:W+60*ECH,Z1=IL?IL.Z1:H+50*ECH;
const COL0=37*ECH,COL1=47*ECH;// le col
const DW=X1-X0,DH=Z1-Z0,HS=2/ECH,NX=DW*HS+1,NZ=DH*HS+1,HM=new Float32Array(NX*NZ);// échantillons tous les .5 × ECH
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)HM[j*NX+i]=rawH(X0+i/HS,Z0+j/HS);
function hAt(x,z){const fx=clamp((x-X0)*HS,0,NX-1.001),fz=clamp((z-Z0)*HS,0,NZ-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=HM[j*NX+i],b=HM[j*NX+i+1],c=HM[(j+1)*NX+i],d=HM[(j+1)*NX+i+1];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}

/* ---------- cases ---------- */
const cell=(x,y)=>x>=0&&y>=0&&x<W&&y<H?S.g[y*W+x]:null;
const bAt=(x,y)=>{const c=cell(x,y);return c&&c.b};
const ORE=['fer','charbon','cuivre'];
const FLAT=['herbe','sable','fer','charbon','cuivre','roche'];// les petits rochers se déblaient à la construction
const NODE=['belt','merge','split','cross'];// les pièces de convoyage, une case chacune
const isNode=b=>NODE.includes(b.k);
const locked=k=>!!K[k]&&!!K[k].tech&&!S.tech[K[k].tech];
const needsColon=b=>!REF&&!!K[b.k].colon;
const MACH=['drill','saw','smelter','wire','press','asm','asm1','fishery','gen'],isMach=b=>MACH.includes(b.k);
const R2B=b=>b.k==='asm'&&b.rec&&typeof RASM!=='undefined'&&RASM[b.rec]?RASM[b.rec]:b.k==='fab'&&b.rec&&window.RFAB&&RFAB[b.rec]?RFAB[b.rec]:null;// 19/12 : et celle du fabricateur (palier56.js)// 17/12 : recette choisie d'une assembleuse II (recherche.js)
const recipe=b=>R2B(b)||(b.k==='asm1'?R1[b.rec||'obus']:b.k==='smelter'?(b.ore==='silice'?{inp:{silice:2},out:'verre'}:{inp:{[b.ore||'fer']:1},out:b.ore==='cuivre'?'lcuivre':'lingot'}):{inp:K[b.k].inp,out:K[b.k].outR});
const MAKES=b=>b.k==='drill'||b.k==='stock'?b.res:recipe(b).out||null;
// empreinte tournée, trappes
const dims=(k,d)=>d%2?[K[k].h,K[k].w]:[K[k].w,K[k].h];
const rotV=(d,x,z)=>{const t=-d*Math.PI/2,c=Math.round(Math.cos(t)),s=Math.round(Math.sin(t));return[x*c+z*s,-x*s+z*c]};
const inFoot=(b,x,y)=>x>=b.x&&y>=b.y&&x<b.x+b.fw&&y<b.y+b.fh;
const ctr=b=>({x:b.x+b.fw/2,y:b.y+b.fh/2});
function footDist(b,px,py){const dx=Math.max(b.x-px,0,px-(b.x+b.fw)),dy=Math.max(b.y-py,0,py-(b.y+b.fh));return Math.hypot(dx,dy)}
// point local (repère du bâtiment) juste devant la trappe [côté s, rang i]
function portLocal(k,s,i,out=.5){const w=K[k].w,h=K[k].h,len=s%2?w:h,o=i+.5-len/2;
  return s===0?[w/2+out,o]:s===1?[o,h/2+out]:s===2?[-(w/2+out),o]:[o,-(h/2+out)]}
function portCell(b,s,i){const[lx,lz]=portLocal(b.k,s,i),[rx,rz]=rotV(b.d,lx,lz),c=ctr(b);return{x:Math.floor(c.x+rx),y:Math.floor(c.y+rz),dir:(s+b.d)%4}}
// entrées : la case devant la trappe et la direction d'un objet qui entre ; sorties : la case où l'objet est poussé
function ports(b){const ins=(K[b.k].in||[]).map(([s,i])=>{const p=portCell(b,s,i);return{x:p.x,y:p.y,d:opp(p.dir),s,i}});
  const outs=(K[b.k].out||[]).map(([s,i])=>{const p=portCell(b,s,i);return{x:p.x,y:p.y,d:p.dir,s,i}});return{ins,outs}}
const hasOut=b=>!!(K[b.k].out&&K[b.k].out.length);

/* ---------- qui pousse où, qui prend quoi (communs à la 3D et au plan) ---------- */
const splitDirs=b=>[b.d,(b.d+1)%4,(b.d+3)%4];
// direction de l'objet que n pousse dans la case (x, y), ou -1
function feeds(n,x,y){if(!n)return-1;
  if(n.k==='belt'||n.k==='merge')return n.x+D[n.d][0]===x&&n.y+D[n.d][1]===y?n.d:-1;
  if(n.k==='cross'){for(const d of[n.d,n.du])if(n.x+D[d][0]===x&&n.y+D[d][1]===y)return d;return-1}
  if(n.k==='split'){for(const d of splitDirs(n))if(n.x+D[d][0]===x&&n.y+D[d][1]===y)return d;return-1}
  if(n.P)for(const o of n.P.outs)if(o.x===x&&o.y===y)return o.d;return-1}
// t prend-il un objet qui vient de la case (fx, fy) en allant dans la direction m ?
function canTake(t,fx,fy,m){if(t.k==='belt'||t.k==='merge')return m!==opp(t.d);if(t.k==='cross')return m===t.d||m===t.du;if(t.k==='split')return m===t.d;
  return!!t.P&&t.P.ins.some(p=>p.x===fx&&p.y===fy&&p.d===m)}
function beltShape(b){let rel=0,fed=false;const fr=[];
  for(const m of[b.d,(b.d+1)%4,(b.d+3)%4]){const n=bAt(b.x-D[m][0],b.y-D[m][1]);if(n&&n!==b&&feeds(n,b.x,b.y)===m)fr.push(m)}
  if(fr.includes(b.d))fed=true;else if(fr.length===1){rel=(fr[0]-b.d+4)%4;fed=true}
  const n=bAt(b.x+D[b.d][0],b.y+D[b.d][1]);
  return{rel,start:!fed,end:!(n&&canTake(n,b.x,b.y,b.d))}}
function beltLocal(rel,p){if(rel!==1&&rel!==3)return{x:-.5+p,z:0,tx:1,tz:0};
  const sg=rel===3?1:-1,C=[.5,sg*.5],a=Math.PI+sg*p*Math.PI/2;return{x:C[0]+.5*Math.cos(a),z:C[1]+.5*Math.sin(a),tx:-sg*Math.sin(a),tz:sg*Math.cos(a)}}
const toWorld=(d,x,z)=>{const t=-d*Math.PI/2,c=Math.cos(t),s=Math.sin(t);return[x*c+z*s,-x*s+z*c]};
// passage (26/12) : le pont est à plat à PONT_H au-dessus des tapis ; les cases droites d'avant et d'après lui servent de rampes.
// rampe d'un tapis bâti : 'u' monte vers un pont, 'v' en redescend, 'h' reste en haut entre deux ponts, '' tapis ordinaire
const PONT_H=.6,montee=s=>{const a=.25,k=PONT_H/(1-a);s=Math.max(0,Math.min(1,s));return s<a?k*s*s/(2*a):s>1-a?PONT_H-k*(1-s)*(1-s)/(2*a):k*(s-a/2)};
function rampe(b){if(b._rv===S.ver)return b._r;let r='';if(b.k==='belt'&&!(typeof B3D!=='undefined'&&!B3D.on)){const[dx,dy]=D[b.d],n=bAt(b.x+dx,b.y+dy),p=bAt(b.x-dx,b.y-dy),N=!!n&&n.k==='cross'&&n.d===b.d,P=!!p&&p.k==='cross'&&p.d===b.d;
    if((N||P)&&!beltShape(b).rel)r=N&&P?'h':N?'u':'v'}b._rv=S.ver;b._r=r;return r}
// profil de hauteur d'une case de tapis ou de pont : [case d'avant, celle-ci, case d'après], null si tout est au ras du tapis ; '' = à plat, '-' = pièce sans profil
function profil(b){const c=b.k==='cbelt',m=c?b.d:b.from;if(b._pv===S.ver&&b._pm===m)return b._pr;const t=q=>!q?'-':q.k==='cross'?q.d===b.d?'h':'-':q.k==='belt'&&q.d===b.d?rampe(q):'-',[dx,dy]=D[b.d];
  const L=[c||m===b.d?t(bAt(b.x-dx,b.y-dy)):'-',c?'h':rampe(b),t(bAt(b.x+dx,b.y+dy))];b._pv=S.ver;b._pm=m;return b._pr=/[uvh]/.test(L.join(''))&&(c||b.k==='belt')?L:null}
const hProf=(t,q)=>t==='u'?montee(q):t==='v'?montee(1-q):t==='h'?PONT_H:0;
// hauteur et inclinaison d'une marchandise : elle porte sur la bande par ses deux bouts (±.25 case)
function surPente(b,p,r){const L=profil(b);if(!L)return r;let e=.25;if(L[0]==='-')e=Math.min(e,p);if(L[2]==='-')e=Math.min(e,1-p);if(L[1]==='h'&&(L[0]==='-'||L[2]==='-'))e=0;
  const H=q=>q<0?hProf(L[0],1+q):q>1?hProf(L[2],q-1):hProf(L[1],q),a=H(p-e),c=H(p+e);r.h=Math.max(H(p),(a+c)/2);r.t=e>.01?Math.atan2(c-a,2*e):0;return r}
const smP=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
// vitesse dans un fusionneur ou un séparateur : 1,4 fois celle du tapis de sortie (fusionneur) ou d'arrivée (séparateur), pour ne pas rattraper la marchandise de devant ni freiner
function noeudV(b){const s=b.k==='merge'?1:-1,t=bAt(b.x+s*D[b.d][0],b.y+s*D[b.d][1]);return 1.4*BELTV[t&&t.k==='belt'?t.mk||1:S.bmkMax||1]}
// sortie que prendra la marchandise d'un séparateur (dessin seulement) : la première à son tour qui prend et sera vide à temps, sinon celle dont c'est le tour ; -1 : aucune ouverte, elle attend au centre du plateau
const SPO=new WeakMap();
function splitOut(b){const m=SPO.get(b);if(m&&m.it===b.item&&m.p<=b.p+.3){const t=m.o<0?null:bAt(b.x+D[m.o][0],b.y+D[m.o][1]);if(m.o<0||t&&canTake(t,b.x,b.y,m.o)){m.p=b.p;return m.o}}
  const ds=splitDirs(b);let o=-1,o2=-1;for(let k=0;k<3;k++){const d=ds[((b.rr||0)+k)%3],t=bAt(b.x+D[d][0],b.y+D[d][1]);if(!t||t===b||!canTake(t,b.x,b.y,d))continue;if(o2<0)o2=d;if(isNode(t)?!t.item||t.p<1&&(1-t.p)/BELTV[t.k==='belt'?t.mk||1:S.bmkMax||1]<=(1-b.p)/noeudV(b)+.01:!(b.bl&1<<ds.indexOf(d))){o=d;break}}
  if(o<0)o=o2;SPO.set(b,{it:b.item,p:b.p,o});return o}
// place d'une marchandise ; si elle n'était pas dessinée au bord d'où elle repart (séparateur débouché, caissette retenue en amont), l'écart se rattrape en douceur
const VD=new WeakMap();let RECU=null;
function beltItemPos(b){const r=beltItemPos0(b),v=VD.get(b);if(v&&b.p<.6){const k=1-smP(b.p/.6);r.x+=v[0]*k;r.y+=v[1]*k}return r}
function beltItemPos0(b){if(b.k==='cbelt'){const q=b.p-.5,u=Math.min(b.p,1-b.p);
    const r={x:b.x+.5+D[b.d][0]*q,y:b.y+.5+D[b.d][1]*q,a:-b.d*Math.PI/2,h:0};
    if(typeof B3D!=='undefined'&&B3D.on)return b.over?surPente(b,b.p,r):r;
    r.h=(b.over?.32:-.28)*smooth(clamp(u/.4));return r}
  // séparateur (26/12) : jusqu'au centre du plateau, pivot, puis vers la sortie prévue ; rien d'ouvert devant : la marchandise attend au centre
  if(b.k==='split'){const m=b.from,o=b.p<.35?m:splitOut(b),q=b.p-.5,v=q<0||o<0?m:o,l=o<0?Math.min(0,q):q,r=o<0?0:(o-m+4)%4;
    return{x:b.x+.5+D[v][0]*l,y:b.y+.5+D[v][1]*l,a:-m*Math.PI/2+(r===1?-1:r===3?1:0)*Math.PI/2*smP((b.p-.35)/.3)}}
  // devant un séparateur sans sortie libre, la caissette s'arrête avant celle qui attend au centre
  let pp=b.p;if(pp>.6){const n=bAt(b.x+D[b.d][0],b.y+D[b.d][1]);if(n&&n.item&&n.k==='split'&&n.p>=.5&&splitOut(n)<0)pp=Math.min(pp,.66)}
  const rel=(b.from-b.d+4)%4,q=beltLocal(rel,pp),[wx,wz]=toWorld(b.d,q.x,q.z),[tx,tz]=toWorld(b.d,q.tx,q.tz);const r={x:b.x+.5+wx,y:b.y+.5+wz,a:-Math.atan2(tz,tx)};return b.k==='belt'?surPente(b,pp,r):r}

/* ---------- itinéraire de tapis (Dijkstra, les coudes coûtent plus cher) ---------- */
function route(sx,sy,m0,goal,opt={}){const pen=opt.pen||3,N=W*H*4,dist=new Float32Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N);
  const ok=(x,y)=>{const c=cell(x,y);return!!c&&!c.b&&!c.zone&&!(c.lock&&!S.col)&&(FLAT.includes(c.t)||(c.t==='col'&&S.col)||(!!opt.clear&&(c.t==='foret'||c.t==='roche')))};
  const hp=[];const hpush=(k,v)=>{hp.push([v,k]);let i=hp.length-1;while(i){const p=(i-1)>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}};
  const hpop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return t};
  if(!ok(sx,sy))return null;
  for(let d=0;d<4;d++)if(d!==opp(m0)){const k=(sy*W+sx)*4+d,v=1+(d!==m0?pen:0);dist[k]=v;hpush(k,v)}
  while(hp.length){const[v,k]=hpop();if(done[k])continue;done[k]=1;const d=k&3,ci=k>>2,x=ci%W,y=(ci/W)|0;
    if(goal(x,y,d)){const path=[];let q=k;while(q>=0){const c=q>>2;path.push([c%W,(c/W)|0,q&3]);q=prev[q]}return path.reverse()}
    const nx=x+D[d][0],ny=y+D[d][1];if(!ok(nx,ny))continue;
    for(let d2=0;d2<4;d2++){if(d2===opp(d))continue;const k2=(ny*W+nx)*4+d2,v2=v+1+(d2!==d?pen:0);if(v2<dist[k2]){dist[k2]=v2;prev[k2]=k;hpush(k2,v2)}}}
  return null}
const goalIn=t=>(x,y,d)=>t.P.ins.some(p=>p.x===x&&p.y===y&&p.d===d);

/* ---------- la carte ---------- */
const BLOBS1=IL?IL.depots.map(([t,x,y,r])=>[t,x/ECH,y/ECH,r/ECH]):[['fer',30,42,5.6],['fer',64,24,4.6],['charbon',18,27,6],['charbon',84,46,4.8],['cuivre',56,54,5.2],['cuivre',90,62,4.2],['fer',112,24,5.2],['charbon',124,52,5],['cuivre',136,30,4.8],
  ['fer',169,26,5.5],['charbon',176,52,5],['cuivre',166,68,5.4]].concat(window.BETON?[['calcaire',20,68,4.6],['calcaire',46,47,4.4]]:[]).concat(window.DEBUT?[['charbon',24,50,3.2]]:[]);// maquette 12 : deux gisements de calcaire près du départ
const FORESTS8=[[4,40,9],[2,62,8],[19,46,4.6],[46,64,3.4],[94,20,5],[96,64,4],[70,40,3.2],[108,44,4],[134,66,5],[140,14,4],[166,44,4.5],[180,70,4],[182,20,4]];
// à l'échelle 2 : des forêts moins vastes et des bosquets un peu partout, pour le bois
const FORESTS1=IL?[]:ECH===1?FORESTS8:FORESTS8.map(([x,y,r])=>[x,y,Math.max(2.4,r*.55)]).concat((()=>{const o=[];
  for(let i=0;o.length<34&&i<400;i++){const x=6+hash(i,3.1)*136,y=12+hash(7.7,i)*60,r=1.2+hash(i,i*.37)*1.1;
    if(x>8&&x<62&&y>20&&y<74&&hash(i,9)<.75||Math.hypot(x-34,y-62)<9)continue;// peu de bosquets dans la région de départ
    if(BLOBS1.some(([,bx,by,br])=>Math.hypot(x-bx,y-by)<br+3)||o.some(([a,b])=>Math.hypot(x-a,y-b)<7))continue;o.push([x,y,r])}return o})());
const BLOBS=BLOBS1.map(([t,x,y,r])=>[t,x*ECH,y*ECH,r*ECH]),FORESTS=FORESTS1.map(([x,y,r])=>[x*ECH,y*ECH,r*ECH]);
// distance (en cases) au bord d'un gisement ou d'une forêt, bord bruité ; < 0 = dedans
// le bruit du bord est borné (±1,2 pour un gisement, ±2 pour une forêt) : on ne le calcule que pour les taches assez proches
// pour être la plus proche, et une grille ne garde par carré de 6 cases que les taches voisines ; la distance est exacte
// tant qu'elle est sous 4 cases (les appelants ne comparent qu'à 0 ou 1,5) : c'était l'essentiel du temps de chargement
const NEAR={};function nearOf(L,x,z,key){const i=Math.floor(x/6),j=Math.floor(z/6),k=key+i+','+j;if(NEAR[k])return NEAR[k];
  const x0=i*6,z0=j*6;return NEAR[k]=L.filter(f=>{const cx=f[f.length-3],cy=f[f.length-2],r=f[f.length-1],dx=Math.max(x0-cx,0,cx-x0-6),dz=Math.max(z0-cy,0,cy-z0-6);return Math.hypot(dx,dz)-r<=6})}
function blobD(t,x,z){x/=ECH;z/=ECH;const L=nearOf(BLOBS1,x,z,'b'+t);let lo=99,best=99;for(const[k,cx,cy,r]of L)if(k===t)lo=Math.min(lo,Math.hypot(x-cx,z-cy)-r);
  for(const[k,cx,cy,r]of L){if(k!==t)continue;const d=Math.hypot(x-cx,z-cy)-r;if(d-1.2>lo+1.2)continue;const n=(fbm(x*.35+cx,z*.35,2)-.5)*2.4;best=Math.min(best,d+n)}return best*ECH}
function forestD(x,z){if(IL){const c=cell(Math.floor(x),Math.floor(z));return c&&c.t==='foret'?-1:3}x/=ECH;z/=ECH;const L=nearOf(FORESTS1,x,z,'f');let lo=99,best=99;for(const[cx,cy,r]of L)lo=Math.min(lo,Math.hypot(x-cx,z-cy)-r);
  for(const[cx,cy,r]of L){const d=Math.hypot(x-cx,z-cy)-r;if(d-2>lo+2)continue;const n=(fbm(x*.2+cy,z*.2,3)-.5)*4*(ECH>1?Math.min(1,r/5):1);best=Math.min(best,d+n)}return best*ECH}
function newGame(){
  seed=7;
  S={view:'3d',ov:null,clip:S&&S.clip||null,selR:null,paste:false,g:[],b:[],zones:[],nid:0,ver:1,zver:1,stuckV:0,time:SEASON*.3,st:{bois:60*ECH,fer:0,cuivre:0,charbon:0,lingot:24,lcuivre:0,plaque:0,fil:0,moteur:0,poisson:0},hold:{},
    tech:{},liv:0,tier:1,speed:1,paused:true,tool:null,rot:0,snow:0,tuto:true,sel:null,hover:null,hovB:null,bphase:0,ev:[],modal:null,grow:0,growWhy:null,
    happy:.8,sat:{food:1,heat:1},vil:{n:0,poisson:0,charbon:0,use:{poisson:0,charbon:0}},colons:16,busy:0,pw:{sup:0,dem:0,r:1,load:0},col:false,ship:{x:-90,state:'arrive',t:0},seasonLast:-1,
    fl:{p:{},c:{},e:{}},hist:[],statT:0,year:0,season:0,mapv:1};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const cs=[[x,y],[x+1,y],[x,y+1],[x+1,y+1],[x+.5,y+.5]].map(([a,b])=>hAt(a,b)),lo=Math.min(...cs),hi=Math.max(...cs),d=landD(x+.5,y+.5);
    let t='herbe';
    if(lo<SEA+.05)t='mer';else if(PORT(x+.5)&&y>=QZ-2)t='quai';else if(hi>.05||lo<-.05)t=hi>.4*ECH&&d>4*ECH?'mont':'greve';else if(d<5.5*ECH)t='sable';
    if(t==='herbe'&&Math.abs(x+.5-ridgeX(y+.5))<6*ECH&&y+.5>COL0-ECH&&y+.5<COL1+ECH)t='col';
    S.g.push({t,b:null,v:hash(x*.7,y*.9),lock:x+.5>ridgeX(y+.5)-1})}
  for(const[t,cx,cy,r]of BLOBS)for(let y=Math.floor(cy-r-2*ECH);y<=cy+r+2*ECH;y++)for(let x=Math.floor(cx-r-2*ECH);x<=cx+r+2*ECH;x++){const c=cell(x,y);if(!c||c.t!=='herbe')continue;if(blobD(t,x+.5,y+.5)<0)c.t=t}
  if(IL)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=S.g[y*W+x];if(c.t==='herbe'&&IL.foret(x+.5,y+.5))c.t='foret'}
  for(const[cx,cy,r]of FORESTS)for(let y=Math.floor(cy-r-3*ECH);y<=cy+r+3*ECH;y++)for(let x=Math.floor(cx-r-3*ECH);x<=cx+r+3*ECH;x++){const c=cell(x,y);if(!c||c.t!=='herbe')continue;if(forestD(x+.5,y+.5)<0)c.t='foret'}
  for(let i=0;i<120*ECH*ECH*(IL?3:1);i++){const x=(rnd()*W)|0,y=(rnd()*H)|0;const c=cell(x,y);if(c.t==='herbe'&&!(IL?Math.hypot(x-IL.DEPART[0],y-IL.DEPART[1])<50:x>8*ECH&&x<62*ECH&&y>20*ECH&&y<74*ECH))c.t='roche'}
  // bâtiments du départ (les cases sont dégagées dessous), reliés par des tapis tracés par l'itinéraire
  const clear=(x,y,fw,fh,keepOre)=>{for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);if(!c)continue;if(['foret','roche','greve'].includes(c.t)||(!keepOre&&ORE.includes(c.t)))c.t='herbe'}};
  const P=(k,x,y,d)=>{const[fw,fh]=dims(k,d);clear(x,y,fw,fh,k==='drill');const b=place(k,x,y,d,true);if(!b)console.warn('départ impossible',k,x,y,why(k,x,y,d));return b};
  const lay=path=>{for(const[x,y,d]of path){const c=cell(x,y);if(['foret','roche'].includes(c.t))c.t='herbe';place('belt',x,y,d,true)}};
  const link=(a,b)=>{const o=a.P.outs[0],p=route(o.x,o.y,o.d,goalIn(b),{clear:true});if(!p){console.warn('pas d\'itinéraire',a.k,b.k);return}lay(p)};
  if(IL){const[hx,hy]=IL.HANGAR;P('depot',hx,hy,0);let best=null;const[dx,dy]=IL.DEPART;
    for(let y=dy-40;y<=dy+40;y++)for(let x=dx-40;x<=dx+40;x++){const d=Math.hypot(x+2-dx,y+2-dy);if(best&&d>=best[2]||d<14)continue;if(why('saw',x,y,0))continue;let ok=true,f=0;
      for(let j=0;j<4&&ok;j++)for(let i=0;i<4;i++)if(cell(x+i,y+j).t!=='herbe'){ok=false;break}if(!ok)continue;for(let j=-3;j<7;j++)for(let i=-3;i<7;i++){const c=cell(x+i,y+j);if(c&&c.t==='foret')f++}if(f>=12)best=[x,y,d]}
    if(best)P('saw',best[0],best[1],0);S.ver++;S.mapv++;return}
  const E=v=>Math.round(v*ECH);// le départ de la maquette 8, écarté de ECH (les bâtiments gardent leur taille en cases)
  const port=window.CALE?null:P('port',PORTX,QZ-7,0),depot=P('depot',E(30),E(58),0);
  let mk;if(REF){mk=depot;P('refuge',E(10)+2,E(54)+1,0);S.st.charbon=60}else{
  clear(E(10),E(54),18,13);const z=placeZone(E(10),E(54),E(10)+17,E(54)+12,true);
  mk=P('market',E(12),E(54)+13,0);mk.inv.poisson=40;mk.inv.charbon=40;
  for(let i=0;i<2;i++)growZone(z,true)}
  const dA=P('drill',E(16),E(22),0),gen=ECH>1?P('gen',E(16)+21,E(21)-4,0):P('gen',24,21,0);link(dA,gen);// la centrale à côté du gisement, pas dessus
  const dB=P('drill',E(16),E(28),0);
  const dF=P('drill',E(27),E(40),0),sm=ECH>1?P('smelter',E(27)+21,E(40)+4,1):P('smelter',36,40,1);link(dF,sm);if(port)link(sm,port);
  let sx=E(22),sy=E(49);if(ECH>1){const[fx,fy]=FORESTS[2];let best=null;// la forestière au bord du bois le plus proche, sans le raser
    for(let y=fy-14;y<=fy+14;y++)for(let x=fx-14;x<=fx+14;x++){let ok=!why('saw',x,y,0);for(let j=0;j<4&&ok;j++)for(let i=0;i<4;i++)if(cell(x+i,y+j).t!=='herbe'){ok=false;break}
      const d=Math.hypot(x+2-E(22),y+2-E(49));if(ok&&(!best||d<best[2]))best=[x,y,d]}if(best)[sx,sy]=best}
  const saw=P('saw',sx,sy,0);if(saw)link(saw,depot);
  let fy=E(72);if(ECH>1){fy=Math.round(coastZ(E(24)+2));while(fy>0&&why('fishery',E(24),fy,2))fy--}// au bord de l'eau
  if(!REF){const fi=P('fishery',E(24),fy,2);if(fi)link(fi,mk)}
  if(ECH===1)[[30,33],[40,35]].forEach(([x,y])=>P('pole',x,y,0));
  else{// une ligne de pylônes de la centrale (ou du pylône le plus proche) jusqu'à chaque machine du départ
    const c=b=>[b.x+(b.fw/2|0),b.y+(b.fh/2|0)],nodes=[c(gen)];
    for(const m of[dA,dB,dF,sm]){const[mx,my]=c(m);let n=nodes[0];for(const q of nodes)if(Math.hypot(q[0]-mx,q[1]-my)<Math.hypot(n[0]-mx,n[1]-my))n=q;
      if(Math.hypot(n[0]-mx,n[1]-my)<8)continue;
      for(const[x,y,ok]of polePath(n[0],n[1],m.x-1,m.y-1))if(ok&&!nodes.some(q=>Math.hypot(q[0]-x,q[1]-y)<5)&&P('pole',x,y,0))nodes.push([x,y])}}
  {const o=dB.P.outs[0],p=route(o.x,o.y,o.d,goalIn(mk),{clear:true,pen:4});TUTO=p||[];TUTO.forEach(([x,y])=>{const c=cell(x,y);if(!FLAT.includes(c.t))c.t='herbe'})}
  gen.inv.charbon=6;gen.fuel=10;
  S.ver++;S.mapv++}

/* ---------- zones d'habitation : rues, lots, immeubles qui poussent ---------- */
const ZMIN=[9,7],ZMAX=40;
function zoneWhy(x0,y0,x1,y1){const w=x1-x0+1,h=y1-y0+1;if(w<ZMIN[0]||h<ZMIN[1])return'trop petite (9 × 7 cases au moins)';if(w>ZMAX||h>ZMAX)return'trop grande (40 × 40 au plus)';
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=cell(x,y);if(!c)return'hors de la carte';if(c.b)return'la place est prise';if(c.zone)return'déjà une zone ici';if(c.lock&&!S.col)return'derrière le col, encore fermé';
    if(!['herbe','sable','roche'].includes(c.t))return{mer:'dans l\'eau',greve:'terrain en pente',mont:'montagne',foret:'arbres à abattre (Démolir → Arbres)',roche:'rochers',quai:'le quai est réservé au port',col:'le col',fer:'sur un gisement',charbon:'sur un gisement',cuivre:'sur un gisement'}[c.t]||'terrain impossible'}
  return null}
function placeZone(x0,y0,x1,y1,free){if(zoneWhy(x0,y0,x1,y1))return null;
  const z={id:++S.nid,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,lots:[],roads:[],lamps:[],trees:[]};
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=cell(x,y);c.zone=z.id;if(c.t==='roche'){c.t='herbe';S.mapv++}}
  const R=new Set();
  for(let y=y0;y<=y1;y++)for(const x of[x0,x0+1])R.add(x+','+y);
  for(let r=y0;r<=y1;r+=12){for(let x=x0;x<=x1;x++){R.add(x+','+r);if(r+1<=y1)R.add(x+','+(r+1))}
    for(let lx=x0+3;lx+6<=x1+1;lx+=7){if(r+6<=y1)z.lots.push({x:lx,y:r+2,d:2,b:null});if(r+11<=y1)z.lots.push({x:lx,y:r+7,d:0,b:null})}}
  z.roads=[...R].map(s=>s.split(',').map(Number));z.roads.forEach(([x,y])=>cell(x,y).road=true);
  for(let r=y0;r<=y1;r+=12)for(let x=x0+4;x<=x1;x+=6)z.lamps.push([x,r+(r+1<=y1?1.95:1)]);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(R.has(x+','+y)||z.lots.some(l=>x>=l.x&&x<l.x+6&&y>=l.y&&y<l.y+5))continue;if(hash(x*1.7,y*2.3)<.3)z.trees.push([x+.5,y+.5])}
  S.zones.push(z);S.zver++;S.ver++;if(!free)sfx('plan');return z}
function removeZone(z){for(const l of z.lots)if(l.b){const b=parId(l.b);if(b)removeB(b,true)}
  for(let y=z.y;y<z.y+z.h;y++)for(let x=z.x;x<z.x+z.w;x++){const c=cell(x,y);c.zone=null;c.road=false}
  S.zones.splice(S.zones.indexOf(z),1);S.zver++;S.ver++;sfx('rm')}
const zoneAt=(x,y)=>{const c=cell(x,y);return c&&c.zone?S.zones.find(z=>z.id===c.zone):null};
// le marché d'une zone : un marché collé à son bord
function marketOf(z){return S.b.find(m=>m.k==='market'&&Math.max(z.x-(m.x+m.fw),0,m.x-(z.x+z.w))===0&&Math.max(z.y-(m.y+m.fh),0,m.y-(z.y+z.h))===0)||null}
const zoneOfMarket=m=>S.zones.find(z=>marketOf(z)===m)||null;
const housesOf=z=>S.b.filter(b=>b.k==='house'&&b.zone===z.id);
function growZone(z,free){const m=marketOf(z),lots=z.lots.filter(l=>!l.b);if(!lots.length)return null;
  const c=m?ctr(m):{x:z.x,y:z.y};lots.sort((a,b)=>Math.hypot(a.x+3-c.x,a.y+2.5-c.y)-Math.hypot(b.x+3-c.x,b.y+2.5-c.y));const l=lots[0];
  if(!free){for(const[r,n]of Object.entries(K.house.cost))S.st[r]-=n}
  const b=mkB('house',l.x,l.y,l.d);b.zone=z.id;l.b=b.id;return b}

/* ---------- pose ---------- */
function why(k,x,y,d){if(k==='rm')return null;const[fw,fh]=dims(k,d);let ore={},on=0;
  for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);if(!c)return'hors de la carte';if(c.b&&!((ONBELT.includes(k)||k==='canon'||k==='stock')&&c.b.k==='belt'))return'la place est prise';if(c.zone)return'dans une zone d\'habitation';if(c.lock&&!S.col)return'derrière le col, encore fermé';
    if(c.t==='col'&&!S.col)return'le col est encore fermé';if(IL&&c.t==='greve'&&IL.colline(x+i+.5,y+j+.5)<0)return'colline à aplanir (outil à venir)';if(!FLAT.includes(c.t)&&!(c.t==='col'&&S.col))return{mer:'dans l\'eau',greve:'terrain en pente',mont:'montagne',foret:'arbres à abattre (Démolir → Arbres)',roche:'rochers',quai:'le quai est réservé au port'}[c.t]||'terrain impossible';
    if(ORE.includes(c.t)){cnt(ore,c.t);on++}}
  if(locked(k))return'se débloque avec la recherche';
  if(k==='drill'){const best=Object.entries(ore).sort((a,b)=>b[1]-a[1])[0];if(!best||best[1]<fw*fh/2)return'il faut au moins la moitié de l\'empreinte sur un gisement';if(best[0]==='cuivre'&&!S.tech.cuivre)return'le cuivre attend la recherche « Le cuivre »';if(best[0]==='silice'&&!S.tech.verre)return'le sable siliceux attend la recherche « Le verre »';return null}
  if(!isNode({k})&&!isPole({k})&&on)return'pas sur un gisement (réservé aux foreuses)';
  if(k==='saw'&&treesNear(x,y,fw,fh)<6)return'trop peu d\'arbres autour';
  if(k==='fishery'){let w=false;for(let j=-1;j<=fh;j++)for(let i=-1;i<=fw;i++){const c=cell(x+i,y+j);if(c&&(c.t==='mer'||c.t==='greve'))w=true}if(!w)return'il faut toucher le bord de l\'eau'}
  return null}
const canPlace=(k,x,y,d=S.rot)=>!why(k,x,y,d);
// fusionneur, séparateur et passage se posent aussi sur un tapis : ils le remplacent et prennent son sens
const ONBELT=['merge','split','cross'];
const BMKC=[null,{bois:.5},{lingot:.5},{plaque:.5}];// prix d'une case de tapis Mark I, II, III
const bmS=b=>!b.stuck&&b.mk>1?'m'+b.mk:'';// suffixe des pièces de rendu d'un tapis Mark II ou III
function nodeDir(k,x,y,d,du){const ex=ONBELT.includes(k)&&bAt(x,y);if(!ex||ex.k!=='belt')return{d,du:k==='cross'?(d+1)%4:undefined};
  // séparateur sur un virage : il regarde dans le sens d'arrivée, la sortie du virage devient l'un de ses côtés (retour du 14/12)
  if(k==='split'){const sh=beltShape(ex);return{d:sh.rel&&!sh.start?(ex.d+sh.rel)%4:ex.d}}
  if(k!=='cross')return{d:ex.d};if(du!==undefined&&(du===ex.d||d===ex.d))return{d,du};
  const o=d%2!==ex.d%2?d:(ex.d+1)%4,c=typeof PASSAGE!=='undefined'?PASSAGE.choix(x,y,o,ex.d):null;return c&&!c.err?{d:c.d,du:c.du}:{d:o,du:ex.d}}// passage.js choisit la voie qui a la place de monter
function treesNear(x,y,fw,fh){let n=0;for(let j=-3;j<fh+3;j++)for(let i=-3;i<fw+3;i++){const c=cell(x+i,y+j);if(c&&c.t==='foret')n++}return n}
const cost=k=>K[k].cost;
const afford=k=>Object.entries(cost(k)).every(([r,n])=>S.st[r]>=n);
function mkB(k,x,y,d,du){const[fw,fh]=dims(k,d);
  const b={k,x,y,d,du:k==='cross'?(du===undefined?(d+1)%4:du):undefined,fw,fh,id:++S.nid,item:null,p:0,from:d,t:0,out:[],inv:{},staff:true,work:false,pw:1,ra:{},hw:[],po:0,rr:0,stuck:false,born:performance.now()};
  b.P=ports(b);
  if(k==='drill'){const o={};for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);if(ORE.includes(c.t))cnt(o,c.t)}b.res=Object.entries(o).sort((a,b)=>b[1]-a[1])[0][0]}
  if(k==='saw')b.n=treesNear(x,y,fw,fh);if(k==='stock'){b.res=null;b.n=0}if(k==='gen')b.fuel=0;if(k==='canon'){b.ammo=0;b.yaw=0;b.cd=0}if(k==='asm1')b.rec=S.rec1||'obus';if(k==='market'){b.inv={poisson:0,charbon:0}}
  for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);c.b=b;if(c.t==='roche'){c.t='herbe';S.mapv++}}
  S.b.push(b);S.ver++;return b}
function place(k,x,y,d,free,quiet,du){
  if(why(k,x,y,d))return null;
  const ex=ONBELT.includes(k)&&bAt(x,y);let carry=null;
  if(ex&&ex.k==='belt'){const nd=nodeDir(k,x,y,d,du);d=nd.d;if(du===undefined)du=nd.du;
    if(!free&&!afford(k)){if(!quiet){toast(K[k].nom+' : il manque '+missTxt(k)+'.','warn');sfx('non')}return null}
    carry=ex.item;removeB(ex,true)}
  if(!free){if(!afford(k)){if(quiet)return null;toast(K[k].nom+' : il manque '+missTxt(k)+'.','warn');sfx('non');return null}
    for(const[r,n]of Object.entries(K[k].cost))S.st[r]-=n}
  const b=mkB(k,x,y,d,du);if(k==='cross'&&ex){b.sous=true;if(ex.mk>1)b.mk=ex.mk}// de quoi remettre le tapis du dessous si le pont s'en va
  if(carry){if(k==='cross'){const q=crossSubs(b)[b.du===ex.d?1:0];q.item=carry;q.p=.5}else{b.item=carry;b.p=.5;b.from=b.d}}
  return b}
function removeB(b,quiet){if(!b||b.k==='depot'||b.k==='port'||b.k==='refuge')return;for(const[r,n]of Object.entries(K[b.k].cost))S.st[r]+=n;if(b.k==='stock'&&b.res)S.st[b.res]+=b.n;
  if(b.k==='house'){const z=S.zones.find(z=>z.id===b.zone);if(z)z.lots.forEach(l=>{if(l.b===b.id)l.b=null})}
  for(let j=0;j<b.fh;j++)for(let i=0;i<b.fw;i++)cell(b.x+i,b.y+j).b=null;S.b.splice(S.b.indexOf(b),1);if(S.sel===b)S.sel=null;if(S.hovB===b)S.hovB=null;S.ver++;if(!quiet)sfx('rm')}
const cnt=(m,r,n=1)=>m[r]=(m[r]||0)+n;
const livNeed=()=>S.ship.state==='quai'&&LIVRAISONS[S.liv]?LIVRAISONS[S.liv].need:null;

// une ligne de pylônes tirée à la souris : un tous les 12 cases (ils se relient à 16), le dernier sous le curseur
// réseau électrique : portée de liaison (link), rayon d'alimentation (cov), hauteur des fils (top), pas d'une ligne tracée (step)
const PW={pole:{cov:7,link:12,top:4.3,step:10},hv:{cov:9,link:30,top:7.4,step:26},gen:{cov:RCOV,link:99,top:6}};
// sources d'énergie : kW fournis par chacune (lot D5 : energie.js en ajoute)
// centrales à combustible : r brûlé, f secondes par unité à pleine charge, kw ; eau : il leur faut aussi de l'eau (b.eauR, energie.js)
const FUEL={gen:{r:'charbon',f:10,kw:20}};
const fuelKW=b=>{const F=FUEL[b.k];return b.fuel>0||(b.inv[F.r]||0)>0?F.kw*(F.eau?(b.eauR||0):1):0};
const PROD={gen:fuelKW,wind:b=>windKW(b)};
const isPole=b=>b.k==='pole'||b.k==='hv',isNet=b=>!!PROD[b.k]||isPole(b);// wind : l'éolienne de la maquette 13 (debut.js)
const netLink=(a,b)=>Math.min(PW[a.k].link,PW[b.k].link)+(PW[a.k].big?Math.max(a.fw||0,a.fh||0)/2:0)+(PW[b.k].big?Math.max(b.fw||0,b.fh||0)/2:0);// big : un champ solaire se relie depuis son bord// un poteau limite la liaison, même vers un pylône HT
function polePath(x0,y0,x1,y1,pk='pole'){const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(L/PW[pk].step)),out=[],seen=new Set();const st={...S.st},cost=K[pk].cost;
  for(let i=0;i<=n;i++){let x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);
    // un pylône ne tombe pas sur un bâtiment : on cherche la case libre la plus proche
    if(why(pk,x,y,0)){let best=null;for(let r=1;r<=2&&!best;r++)for(let j=-r;j<=r&&!best;j++)for(let k=-r;k<=r;k++)if(!why(pk,x+k,y+j,0)){best=[x+k,y+j];break}if(best)[x,y]=best}
    const key=x+','+y;if(seen.has(key))continue;seen.add(key);const ex=bAt(x,y)&&bAt(x,y).k===pk;
    const ok=ex||(!why(pk,x,y,0)&&Object.entries(cost).every(([r,v])=>(st[r]||0)>=v));if(ok&&!ex)for(const r in cost)st[r]-=cost[r];out.push([x,y,ok,ex])}
  return out}

/* ---------- les objets passent d'une pièce à l'autre ---------- */
function pushTo(src,fx,fy,m,it){const x=fx+D[m][0],y=fy+D[m][1],t=bAt(x,y);if(!t||t===src)return false;if(!canTake(t,fx,fy,m))return false;return accept(t,it,m)}
function push(src,it){if(!isNode(src)&&src.k!=='cbelt')return push0(src,it);const a=beltItemPos(src);RECU=null;if(!push0(src,it))return false;
  if(RECU){const z=beltItemPos0(RECU),x=a.x-z.x,y=a.y-z.y;if(x*x+y*y>.05)VD.set(RECU,[x,y])}return true}
function push0(src,it){
  if(src.k==='cbelt')return pushTo(src.cross,src.x,src.y,src.d,it);
  if(src.k==='belt'||src.k==='merge')return pushTo(src,src.x,src.y,src.d,it);
  if(src.k==='split'){const ds=splitDirs(src);for(let k=0;k<3;k++){const j=(src.rr+k)%3;if(pushTo(src,src.x,src.y,ds[j],it)){src.rr=(j+1)%3;src.bl&=~(1<<j);return true}src.bl|=1<<j/* sortie pleine : le dessin ne l'annonce plus */}return false}
  for(const o of src.P.outs)if(pushTo(src,o.x-D[o.d][0],o.y-D[o.d][1],o.d,it))return true;return false}
const fx=(t,it)=>S.ev.push({r:it,id:t.id});
let CARRY=0;// l'avance gardée d'une case à l'autre (sinon un tapis plein perd du débit à chaque pas)
// une entrée du fusionneur servie moins récemment que m a-t-elle un objet prêt à entrer ? (26/12 : l'ancien « pas deux fois de suite la même » oubliait pour toujours la troisième voie)
function mergeWaits(t,m){const se=t.serv||{};for(const m2 of[t.d,(t.d+1)%4,(t.d+3)%4]){if(m2===m||(se[m2]||0)>=(se[m]||0))continue;const n=bAt(t.x-D[m2][0],t.y-D[m2][1]);if(!n||feeds(n,t.x,t.y)!==m2)continue;
    if(n.k==='cross'){const q=crossSubs(n).find(q=>q.d===m2);if(q&&q.item&&q.p>=1)return true;continue}
    if(isNode(n)?n.item&&n.p>=1:n.out&&n.out.length)return true}return false}
function accept(t,it,m){
  if(t.k==='cross'){const q=crossSubs(t).find(q=>q.d===m);if(!q||q.item)return false;q.item=it;q.p=Math.max(CARRY,q.vac||0);q.vac=0;q.from=m;q.moved=true;RECU=q;VD.delete(q);return true}
  if(isNode(t)){if(t.item)return false;
    // le fusionneur prend chaque entrée à son tour : une ligne pleine n'affame plus les autres
    if(t.k==='merge'){if(mergeWaits(t,m))return false;const se=t.serv||(t.serv={});se[m]=Math.max(se[0]||0,se[1]||0,se[2]||0,se[3]||0)+1}
    t.item=it;t.p=Math.max(CARRY,t.vac||0);t.vac=0;t.from=m;t.last=m;t.moved=true;RECU=t;VD.delete(t);return true}
  if(t.k==='depot'){S.st[it]+=1;t.mv=(t.mv||0)+1;/* fait bouger le transtockeur du hangar */cnt(S.recu||(S.recu={}),it);fx(t,it);if(REF&&it==='charbon'&&S.tuto){S.tuto=false;toast('Le charbon arrive à l\'entrepôt : c\'est la réserve qui chauffe le Refuge.','ok')}return true}
  if(t.k==='canon'){if(it!=='obus')return false;if(t.ammo<CANON.cap){t.ammo++;cnt(S.fl.c,'obus');return true}if(t.out.length<2){t.out.push(it);return true}return false}// plein : la munition continue vers la sortie
  if(t.k==='port'){const n=livNeed();if(!n||!n[it]||(S.hold[it]||0)>=n[it])return false;cnt(S.hold,it);cnt(S.fl.e,it);sfx('ding');fx(t,it);return true}
  if(t.k==='market'){if(it!=='poisson'&&it!=='charbon')return false;if(t.inv[it]>=MCAP)return false;t.inv[it]++;cnt(t.ra,it);fx(t,it);
    if(it==='charbon'&&S.tuto){S.tuto=false;toast('Le charbon arrive au marché aux vivres : les habitants auront chaud cet hiver.','ok')}return true}
  if(t.k==='stock'){if(t.res&&t.res!==it||t.n>=SCAP)return false;t.res=it;t.n++;cnt(t.ra,it);return true}
  if(t.k==='smelter'){if(it!=='fer'&&it!=='cuivre'&&it!=='silice')return false;if(it==='cuivre'&&!S.tech.cuivre||it==='silice'&&!S.tech.verre)return false;if(t.ore&&t.ore!==it){if((t.inv[t.ore]||0)>0||t.out.length)return false;t.inv={}}t.ore=it}
  const inp=recipe(t).inp;if(!inp||!inp[it])return false;const cap=Math.max(4,inp[it]*4);if((t.inv[it]||0)>=cap)return false;
  t.inv[it]=(t.inv[it]||0)+1;cnt(t.ra,it);return true}
// liste des pièces de convoyage, refaite seulement quand les bâtiments changent
let nodesV=-1,nodesL=[];const NODES=()=>{if(nodesV!==S.ver){nodesV=S.ver;nodesL=[];for(const b of S.b)if(isNode(b)){if(b.k==='cross')nodesL.push(...crossSubs(b));else nodesL.push(b)}}return nodesL};
// les deux voies d'un passage : celle du dessus (direction d) et celle du dessous (direction du)
function crossSubs(b){if(!b.sub||b.sub[0].d!==b.d||b.sub[1].d!==b.du)b.sub=[{k:'cbelt',x:b.x,y:b.y,d:b.d,from:b.d,over:1,item:null,p:0,cross:b},{k:'cbelt',x:b.x,y:b.y,d:b.du,from:b.du,over:0,item:null,p:0,cross:b}];return b.sub}
const SAW={per:.6,max:24};// bois par arbre et par minute, plafond (la maquette 13 les relève)
// ce qui manque pour bâtir k, avec d'où ça vient ; trappes déjà reliées ; pourquoi une machine ne tourne pas (ou mal)
const missOf=k=>Object.entries(K[k].cost).filter(([r,q])=>(S.st[r]||0)<q).map(([r,q])=>[r,Math.ceil(q-(S.st[r]||0))]);
const missTxt=k=>missOf(k).map(([r,n])=>n+' '+rn(r)).join(' et ');
const inOk=p=>{const t=bAt(p.x,p.y);return!!t&&feeds(t,p.x+D[p.d][0],p.y+D[p.d][1])===p.d};
const outOk=p=>{const t=bAt(p.x,p.y);return!!t&&isNode(t)&&!(t.k==='belt'&&t.d===opp(p.d))};
function causeOf(b){if(b.k==='canon')return b.ammo<1?'plus de munitions : amène-lui un tapis de munitions':null;
  if(!isMach(b))return null;if(FUEL[b.k]){const F=FUEL[b.k];if(F.eau&&!(b.eauR>0))return'pas d\'eau : relie-la à une pompe par une conduite';return(b.inv[F.r]||0)>0||b.fuel>0?null:'plus de '+rn(F.r)}
  if(kwOf(b)&&!b.cov)return'pas de courant : poteau ou éolienne à moins de 7 cases';
  if(b.out.length>=2)return'sortie bouchée : rien ne prend sa production';
  const inp=recipe(b).inp;if(inp&&!b.work){const m=Object.keys(inp).filter(r=>(b.inv[r]||0)<inp[r]);if(m.length)return'attend '+m.map(rn).join(' et ')}
  if(kwOf(b)&&S.pw.r<.999)return'courant faible ('+Math.round(S.pw.r*100)+' %)'+(typeof windF==='function'&&S.b.some(q=>q.k==='wind')&&windF()<.55?' : le vent faiblit':' : il faut plus de production');
  return null}
function cadence(b){if(R2B(b))return R2B(b).cad;if(b.k==='asm1')return R1[b.rec||'obus'].cad;if(b.k==='drill')return K.drill.cad;if(b.k==='saw')return Math.min(SAW.max,SAW.per*b.n);if(FUEL[b.k])return 60/FUEL[b.k].f;return K[b.k].cad||0}
const kwOf=b=>(K[b.k].kw||0)*(b.k==='lab'?(b.et||1):1);// 17/12 : un laboratoire consomme par étage
const perOf=b=>(R2B(b)?R2B(b).n:b.k==='asm1'?R1[b.rec||'obus'].n:K[b.k].n)||1;// objets sortis par cycle
const winter=()=>S.season===3;
const HEAT=[1,.8,2,3.6],FOOD=2.4;// par immeuble et par minute

/* ---------- électricité ---------- */
// 28/12 : le réseau (liaisons, qui est relié, qui est couvert) n'est refait que si on bâtit, démolit, ou si une source s'arrête ;
// à chaque pas, on ne refait que l'addition des kW
let RES_EL={};// v : S.ver, b : S.b, n : nombre de bâtiments, s : sources arrêtées
function power(){let sig='';for(const b of S.b)if(PROD[b.k]&&!b.staff)sig+=b.id+',';
  if(RES_EL.v!==S.ver||RES_EL.b!==S.b||RES_EL.n!==S.b.length||RES_EL.s!==sig){reseauEl();RES_EL={v:S.ver,b:S.b,n:S.b.length,s:sig,src:S.b.filter(b=>PROD[b.k]),dem:S.b.filter(b=>!PROD[b.k]&&K[b.k].kw)}}
  let sup=0,dem=0;for(const b of RES_EL.src)if(b.staff){b.kwP=PROD[b.k](b);sup+=b.kwP}
  for(const b of RES_EL.dem)if(b.cov&&b.staff)dem+=kwOf(b);
  S.pw={sup,dem,r:dem?Math.min(1,sup/dem):1,load:sup?Math.min(1,dem/sup):0}}
// un bâtiment par son numéro, sans parcourir toute l'usine
let PARID={};function parId(id){if(PARID.v!==S.ver||PARID.b!==S.b||PARID.n!==S.b.length){const m=new Map();for(const b of S.b)m.set(b.id,b);PARID={v:S.ver,b:S.b,n:S.b.length,m}}return PARID.m.get(id)}
function reseauEl(){const nodes=S.b.filter(isNet);const on=new Set(),links=[];
  nodes.filter(b=>PROD[b.k]&&b.staff).forEach(b=>on.add(b));
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=ctr(nodes[i]),c=ctr(nodes[j]);if(Math.hypot(a.x-c.x,a.y-c.y)<=netLink(nodes[i],nodes[j]))links.push([nodes[i],nodes[j]])}
  let ch=true;while(ch){ch=false;for(const[a,b]of links){if(on.has(a)!==on.has(b)){on.add(a);on.add(b);ch=true}}}
  S.links=links;S.nodes=nodes;S.on=on;const L=[...on].map(n=>[ctr(n),PW[n.k].cov]);
  for(const b of S.b)b.cov=PROD[b.k]||!K[b.k].kw?true:L.some(([c,r])=>footDist(b,c.x,c.y)<=r)}

/* ---------- livraisons et navire ---------- */
const DOCK=PORTX+11;// le navire s'amarre au milieu du terminal
const livDone=()=>{const n=livNeed();return!!n&&Object.entries(n).every(([r,k])=>(S.hold[r]||0)>=k)};
function shipStep(dt){const sh=S.ship;sh.t+=dt;
  if(sh.state==='arrive'){if(sh.t>=16){sh.state='quai';sh.t=0}}
  else if(sh.state==='quai'){if(livDone()){sh.state='charge';sh.t=0;toast('Livraison complète ! On ferme les cales.','ok');sfx('plan')}}
  else if(sh.state==='charge'){if(sh.t>=6){sh.state='part';sh.t=0}}
  else if(sh.state==='part'){if(sh.t>=16){sh.state='attente';sh.t=0;livFinie()}}
  else if(sh.state==='attente'){if(sh.t>=5&&LIVRAISONS[S.liv]){sh.state='arrive';sh.t=0}}}
function livFinie(){const L=LIVRAISONS[S.liv];for(const r in L.need)S.hold[r]=0;S.liv++;S.tier=Math.min(4,S.tier+1);
  if(L.pack)S.tech[L.pack]=true;if(L.pack==='usinage'){S.col=true;S.g.forEach(g=>{if(g.t==='col')g.t='herbe';g.lock=false})}S.mapv++;S.ver++;
  openPack(L)}
const snowAt=t=>{const s=Math.floor(t/SEASON)%4,f=t%SEASON/SEASON;return s===3?1:s===2?clamp((f-.6)/.4)*.5:s===0?clamp(1-f/.25):0};

/* ---------- le village ---------- */
const GROW=12;
function village(dt,s){let n=0,nf=0,nh=0,po=0,ch=0;const use={poisson:0,charbon:0};
  for(const z of S.zones){const hs=housesOf(z).length,m=marketOf(z);z.mk=m?m.id:null;if(!hs)continue;n+=hs;
    if(!m){z.food=z.heat=false;continue}
    const u={poisson:FOOD*hs,charbon:HEAT[s]*hs};for(const r in u){use[r]+=u[r];const q=u[r]/60*dt;if(m.inv[r]>0){m.inv[r]=Math.max(0,m.inv[r]-q);cnt(S.fl.c,r,q)}}
    z.food=m.inv.poisson>0;z.heat=m.inv.charbon>0;if(z.food)nf+=hs;if(z.heat)nh+=hs}
  for(const m of S.b)if(m.k==='market'){po+=m.inv.poisson;ch+=m.inv.charbon}
  S.vil={n,poisson:po,charbon:ch,use};
  S.sat={food:n?nf/n:1,heat:n?nh/n:1};
  const tgt=.5*S.sat.food+.5*S.sat.heat;S.happy+=(tgt-S.happy)*Math.min(1,dt*.08);
  S.colons=Math.round(n*8*(S.happy>=.75?1:S.happy>=.45?.75:.5));
  // un nouvel immeuble toutes les 12 s, si une zone a de la place, un marché garni, un village content et l'entrepôt de quoi bâtir
  S.grow+=dt;if(S.grow<GROW)return;S.grow=0;let why=null;
  const zs=S.zones.filter(z=>z.lots.some(l=>!l.b));
  if(!S.zones.length)why='aucune zone d\'habitation';else if(!zs.length)why='toutes les zones sont pleines';
  else{const z=zs.find(z=>{const m=marketOf(z);return m&&m.inv.poisson>=5&&m.inv.charbon>=5});
    if(!zs.some(z=>marketOf(z)))why='aucune zone n\'a de marché collé à son bord';else if(!z)why='le marché manque de poisson ou de charbon';
    else if(S.happy<.6)why='le village est mécontent';else if(!afford('house'))why='l\'entrepôt manque de '+Object.entries(K.house.cost).filter(([r,q])=>S.st[r]<q).map(([r])=>rn(r)).join(' et ')+' ('+costTxt('house')+')';
    else{growZone(z);toast('Un nouvel immeuble au village : 8 ouvriers de plus.','ok');sfx('pose')}}
  S.growWhy=why}

/* ---------- pas de simulation ---------- */
function step(dt){
  if(S.paused)return;
  S.time+=dt;S.snow=snowAt(S.time);
  const si=Math.floor(S.time/SEASON),s=si%4;S.year=Math.floor(si/4);S.season=s;
  if(si!==S.seasonLast){if(REF)refugeSeason(s,si);else if(S.seasonLast>=0)toast(s===3?'L\'hiver : la glace ralentit la pêche, le village brûle trois fois plus de charbon.':s===2?'L\'automne : il faut du charbon au marché aux vivres avant l\'hiver.':SAISONS[s]+(s===0?' : la neige fond.':'.'),s>=2?'warn':'ok');S.seasonLast=si}
  shipStep(dt);if(REF)refugeStep(dt,s);else village(dt,s);if(S.over)return;
  let free=S.colons;for(const b of S.b)if(needsColon(b)){b.staff=free>0;if(free>0)free--}S.busy=S.colons-free;
  power();
  for(const b of S.b){
    if(!isMach(b)&&b.k!=='stock')continue;b.work=false;
    if(b.k==='stock')continue;
    if(FUEL[b.k]){const F=FUEL[b.k];b.fuel=b.fuel||0;if(!b.staff)continue;const go=S.pw.dem>0&&(!F.eau||(b.eauR||0)>0);if(b.fuel<=0&&(b.inv[F.r]||0)>0&&go){b.inv[F.r]--;b.fuel+=F.f;cnt(S.fl.c,F.r)}b.work=b.fuel>0&&go;if(b.work)b.fuel-=dt*S.pw.load;continue}
    const kw=kwOf(b),pf=kw?(b.cov?S.pw.r:0):1,room=b.out.length<2;b.pf=pf;
    if(b.staff&&room&&pf>0){const{inp}=recipe(b);
      const ok=!inp||Object.entries(inp).every(([r,n])=>(b.inv[r]||0)>=n);
      const slow=1;// 16/12 : l'hiver ne ralentit plus rien (reste de l'ancien concept du Refuge, malus invisible)
      if(ok){b.work=true;const per=perOf(b);b.t+=dt*pf*slow*cadence(b)/60/per;if(b.t>=1){b.t-=1;if(inp)for(const[r,n]of Object.entries(inp)){b.inv[r]-=n;cnt(S.fl.c,r,n)}const it=MAKES(b);for(let i=0;i<per;i++)b.out.push(it);cnt(S.fl.p,it,per);b.po+=per}}}
    b.stuck=b.out.length>=2}
  const sp=BELT,vN=BELTV[S.bmkMax||1];S.bphase=(S.bphase+dt*sp)%1;S.bph2=((S.bph2||0)+dt*BELTV[2])%1;S.bph3=((S.bph3||0)+dt*BELTV[3])%1;
  for(const b of NODES())b.moved=false;
  const wait=[];
  for(const b of NODES()){if(!b.item)continue;if(b.p<1&&!b.moved)b.p+=dt*(b.k==='belt'?(b.mk>1?BELTV[b.mk]:sp):b.k==='merge'||b.k==='split'?noeudV(b):vN);if(b.p>=1&&!b.moved){CARRY=Math.min(.5,b.p-1);if(push(b,b.item)){b.item=null;b.vac=CARRY}else{b.p=1;wait.push(b)}CARRY=0}}
  // seconde passe : la case d'aval a pu se libérer après coup (l'ordre de passage ne doit pas freiner une ligne pleine)
  for(let k=0;k<4&&wait.length;k++){let mv=false;for(let i=wait.length-1;i>=0;i--){const b=wait[i];if(push(b,b.item)){b.item=null;b.vac=0;wait.splice(i,1);mv=true}}if(!mv)break}
  // « bouché » : une case qui n'avance plus depuis 6 s ; une ligne pleine qui avance au pas de la machine d'aval n'est pas bouchée (retour du 14/12)
  for(const b of wait)b.wf=1;
  for(const b of NODES()){if(b.item&&b.wf)b.wt=(b.wt||0)+dt;else b.wt=0;b.wf=0;const st=b.wt>6;if(st!==b.stuck){b.stuck=st;S.stuckV++}}
  // les machines et les aires poussent leur production une fois les tapis avancés, avec l'avance de la case libérée
  for(const b of S.b){if(b.k==='stock'){if(b.n>0&&push(b,b.res)){b.n--;if(!b.n)b.res=null}}else if((isMach(b)||b.k==='canon')&&b.out.length&&push(b,b.out[0])){b.out.shift();b.stuck=b.out.length>=2}}
  for(const b of NODES())b.vac=0;
  S.statT+=dt;if(S.statT>=5){S.statT-=5;S.hist.push(S.fl);if(S.hist.length>12)S.hist.shift();S.fl={p:{},c:{},e:{}};
    for(const b of S.b)if(b.ra){b.hw.push({ra:b.ra,po:b.po,t:b.t||0});if(b.hw.length>6)b.hw.shift();b.ra={};b.po=0}}
}
function flow(kind,r){const n=S.hist.length;if(!n)return 0;let s=0;for(const h of S.hist)s+=h[kind][r]||0;return s*12/n}
// débit d'une machine : on compte aussi l'avancement du cycle en cours, sinon 7,5 objets par 30 s se lisent 7 ou 8 (« 14 / 15 »)
function bFlow(b,r){const n=b.hw.length;if(!n)return null;if(r||n<2){let s=0;for(const h of b.hw)s+=r?(h.ra[r]||0):h.po;return s*12/n}
  let s=0;for(let i=1;i<n;i++)s+=b.hw[i].po;const per=isMach(b)?perOf(b):1;s+=(b.hw[n-1].t-b.hw[0].t)*per;return Math.max(0,s)*12/(n-1)}
function mOut(b){const m=bFlow(b);return m===null?null:Math.min(m,cadence(b))}
