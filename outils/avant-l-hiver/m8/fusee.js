/* ---------- Avant l'hiver, maquette 14 : du tutoriel au premier satellite (window.FUSEE, après debut.js, avant ui.js) ----------
   Le concept du 12/12 : plus de Refuge à chauffer ni d'hiver qui tue. On s'enfuit de l'île par une fusée : le site de lancement
   grandit en six lancements, le premier met en orbite un satellite d'observation (la mini-carte). Le joueur pose lui-même le premier
   hangar de stockage, qui contient les caisses du départ ; tous les hangars partagent leur stock, et leurs drones bâtissent les plans
   posés dans leur rayon. Les machines pillardes visent l'énergie : des saboteurs débarquent sur la plage, les canons les abattent.
   Tous les fichiers sont concaténés dans un seul script : les fonctions des autres fichiers sont emballées par réaffectation. */
const FUSEE=!!window.FUSEE;
const DRN={range:64,n:3,v:21,alt:7.5,belt:.16,rep:14,abat:.5,lot:6};// abat : secondes par case d'arbres ; lot : cases par voyage (1 bois chacune)// drones de construction : rayon (cases), par hangar, vitesse, altitude, temps par tapis, PV réparés / s
const SABK={v:3.4,hp:4,dps:9,but:.5};// saboteurs : vitesse (cases / s), points de vie, dégâts / s, but (repli quand la signature tombe à cette part de celle du début de l'attaque)
const HPMAX={gen:120,wind:70};
const LOTF={bois:150,lingot:40,beton:12};// les caisses du premier hangar
const SITEXY=IL?IL.SITE:[132,118];// l'ancien site de lancement, près de la côte
const ETAPES=[
  {nom:'Satellite d\'observation',court:'Observation',need:{plaque:20,beton:20,lingot:20},don:'la mini-carte et une première portion de l\'arbre de recherche'},
  {nom:'Satellite d\'alerte',court:'Alerte',don:'les attaques annoncées plus tôt, et une autre portion de recherche'},
  {nom:'Satellites de frappe',court:'Frappe',don:'les frappes orbitales'},
  {nom:'Frappe renforcée',court:'Frappe +',don:'plus de frappes orbitales'},
  {nom:'Satellites solaires',court:'Solaire',don:'un pas de tir qui envoie des panneaux solaires en continu : du courant intouchable'},
  {nom:'La fusée du départ',court:'Départ',don:'tout le monde quitte l\'île : fin de la partie'}];
const PADS=[[-1.9,-1.45],[1.0,-1.45],[-.45,1.5]];let ROOFY=3.56;// aires des drones sur le toit du hangar (repère local)
const SIGK={drill:1.5,smelter:2.5,gen:3,saw:1,asm1:1.5,cim:3};
const GH_H={};// hauteur des modèles, mesurée sur les plans (pour l'altitude de travail des drones)
const NB8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const hpMax=b=>HPMAX[b.k]||80;
const nbHang=()=>S.b.filter(b=>b.k==='depot').length;
const fzPetit=k=>NODE.includes(k)||k==='pole'||k==='hv';
const fzDanger=(x,z)=>S.sab.some(r=>r.st!=='mort'&&r.st!=='parti'&&Math.hypot(r.x-x,r.z-z)<18);
function inRange(x,y){for(const b of S.b)if(b.k==='depot'){const c=ctr(b);if(Math.hypot(c.x-x,c.y-y)<=DRN.range)return true}return false}
function padPos(h,i){const c=ctr(h),[lx,lz]=toWorld(h.d,PADS[i][0],PADS[i][1]);return{x:c.x+lx,y:ROOFY+.24,z:c.y+lz}}
function killB(b){for(let j=0;j<b.fh;j++)for(let i=0;i<b.fw;i++){const c=cell(b.x+i,b.y+j);if(c)c.b=null}S.b.splice(S.b.indexOf(b),1);S.ver++}
const placeRaw=place;

if(FUSEE){
  K.depot=Object.assign({},K.depot,{nom:'Hangar de stockage',court:'Hangar',cost:{},desc:'Huit trappes, deux par côté. Tout ce qui y entre rejoint le stock commun de tous les hangars, qui sert à construire. Ses 3 drones bâtissent les plans posés à moins de 44 cases et réparent ce qui tombe en panne. Le premier contient les caisses du départ.'});
  K.site={nom:'Site de lancement',court:'Site',w:20,h:18,cost:{},in:[[2,4],[2,9],[2,13],[1,5],[3,5]],desc:'L\'ancien pas de tir de l\'île. Chaque étape demande ses pièces, livrées par tapis dans les trémies (les cinq trappes). Quand tout est à bord, on lance : un satellite part en orbite. Six lancements, et le dernier emporte tout le monde.'};
  TOOLS.unshift({k:'depot',key:'H'});
  CATS.find(c=>c.id==='log').ks=['belt','merge','split','cross','stock','depot'];// le hangar à la fin (retour du 14/12)
  ICON.depot='<path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-7h10v7M7 17.5h10"/><circle cx="12" cy="9.5" r="1.3"/>';
  ICON.site='<path d="M12 2c3 3 4 7 3 12H9C8 9 9 5 12 2z"/><path d="M9 14l-3 4h4M15 14l3 4h-4M11 18l1 4 1-4"/>';
  LBL.depot='HANGAR';LBL.site='SITE DE LANCEMENT';
  HUDRES=['bois','lingot','beton','plaque','charbon','fer'];
  newGame=(f=>function(){f();
    for(const b of S.b.slice())if(b.k==='depot'||b.k==='refuge')killB(b);
    for(const r of RES)S.st[r]=0;S.tech.usinage=true;S.liv=LIVRAISONS.length;
    const[sx,sy]=SITEXY;for(let j=-1;j<=K.site.h;j++)for(let i=-1;i<=K.site.w;i++){const c=cell(sx+i,sy+j);if(c&&c.t!=='mer'&&c.t!=='quai'){c.t='herbe';c.b=null}}
    placeRaw('site',sx,sy,0,true,true);K.depot.cost={};
    Object.assign(S,{site:{stage:0,have:{},ph:'charge',t:0},gh:[],cd:[],sab:[],barges:[],atk:null,atkN:0,orb:0,drones:[],fxq:[],fzfx:[],sig:0,raid:null,vole:{},abattus:0,fz:{free:false},ab:[],abV:0,abT:0,ghv:0,mini:0});
    S.tu.freeze=false;S.mapv++;S.ver++})(newGame);
  // le temps du calendrier ne compte plus : pas de saisons (le vent garde son propre temps, S.wt)
  step=(f=>function(dt){const t0=S.time;f(dt);S.time=t0})(step);
  refugeSeason=function(){};refugeStep=fuseeStep;refugeHud=fzHud;
  tuPasser=function(){S.tu.off=true;tuPanel(true);toast(nbHang()?'Tutoriel passé.':'Tutoriel passé : pose d\'abord le hangar de stockage (touche H).','ok')};
  depC=(f=>function(){return nbHang()?f():IL?[IL.HANGAR[0]+4,IL.HANGAR[1]+4]:[64,121]})(depC);
  causeOf=(f=>function(b){if(b.broken)return'en panne : les drones la réparent dès que la zone est sûre';return f(b)})(causeOf);
  accept=(f=>function(t,it,m){if(t.k==='site')return siteAccept(t,it);return f(t,it,m)})(accept);
  removeB=(f=>function(b,q){if(b&&b.k==='site')return;return f(b,q)})(removeB);
  // un plan ne se pose que dans le rayon d'un hangar, et pas sur un autre chantier
  why=(f=>function(k,x,y,d){const w=f(k,x,y,d);if(w||k==='rm'||!S.fz||S.fz.free)return w;const[fw,fh]=dims(k,d);
    for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);if(c&&c.gh)return'un chantier est déjà prévu ici'}
    if(!nbHang())return k==='depot'?null:'pose d\'abord le hangar de stockage (touche H)';
    if(!inRange(x+fw/2,y+fh/2))return'hors de portée des drones : pose un hangar plus près';
    return null})(why);
  // poser = créer un plan (un chantier) : le prix est pris tout de suite, un drone viendra le bâtir
  place=(f=>function(k,x,y,d,free,quiet,du){
    if(free||!S.fz||S.fz.free)return f(k,x,y,d,free,quiet,du);
    if(k==='depot'&&!nbHang()){if(why(k,x,y,d))return null;const b=f(k,x,y,d,true,quiet,du);if(b)premierHangar(b);return b}
    const c0=cell(x,y);if(k==='belt'&&c0&&c0.gh&&c0.gh.k==='belt'){if(c0.gh.d!==d){c0.gh.d=d;S.ghv++}return c0.gh}
    if(why(k,x,y,d))return null;
    const ex=ONBELT.includes(k)&&bAt(x,y);if(ex&&ex.k==='belt'){const r=nodeDir(k,x,y,d);d=r.d;if(du===undefined)du=r.du}
    if(!afford(k)){if(!quiet){toast(K[k].nom+' : il manque '+missTxt(k)+'.','warn');sfx('non')}return null}
    for(const[r,n]of Object.entries(K[k].cost))S.st[r]-=n;
    const[fw,fh]=dims(k,d),g={gh:1,id:++S.nid,k,x,y,d,du:k==='cross'?(du===undefined?(d+1)%4:du):du,fw,fh,st:'att',p:0,rec:S.rec1};
    for(let j=0;j<fh;j++)for(let i=0;i<fw;i++)cell(x+i,y+j).gh=g;S.gh.push(g);S.ghv++;return g})(place);
  rotateSel=(f=>function(dir){f(dir);if(S.sel&&S.sel.gh)S.sel=null})(rotateSel);
  // démolir un plan : il disparaît, les matériaux reviennent
  const gAt=e=>{if(!R||!e.target||e.target.tagName!=='CANVAS')return null;const c=cellOf(R.pick(e.clientX,e.clientY)),q=c&&cell(c.x,c.y);return q&&q.gh||null};
  addEventListener('pointerdown',e=>{if(!S||S.tool!=='rm'||e.button!==0)return;window.AH_GRM=gAt(e)||null},true);// 16/12 : annulé au relâcher (ui.js), si on n'a pas tracé de zone
  addEventListener('pointermove',e=>{if(!S||S.tool!=='rm'||!(e.buttons&1)||(window.CF&&CF.rect))return;const g=gAt(e);if(g){ghostCancel(g);sfx('rm')}},true);
  addEventListener('click',e=>{if(e.target&&e.target.id==='fzGo'){audioInit();lancer()}});
}
function premierHangar(b){b.hno=1;K.depot.cost={bois:20,lingot:8,beton:6};Object.assign(S.st,LOTF);
  toast('Le hangar est monté ! Ses caisses rejoignent le stock : '+LOTF.bois+' bois, '+LOTF.lingot+' lingots, '+LOTF.beton+' béton.','ok');sfx('plan');S.ver++;try{buildTools()}catch(e){}}
function ghostCancel(g){for(let j=0;j<g.fh;j++)for(let i=0;i<g.fw;i++){const c=cell(g.x+i,g.y+j);if(c&&c.gh===g)c.gh=null}
  const i=S.gh.indexOf(g);if(i>=0)S.gh.splice(i,1);g.gone=true;for(const[r,n]of Object.entries(K[g.k].cost))S.st[r]+=n;S.ghv++}
function ghostDone(g){for(let j=0;j<g.fh;j++)for(let i=0;i<g.fw;i++){const c=cell(g.x+i,g.y+j);if(c&&c.gh===g)c.gh=null}
  const i=S.gh.indexOf(g);if(i>=0)S.gh.splice(i,1);g.gone=true;S.ghv++;
  S.fz.free=true;const b=placeRaw(g.k,g.x,g.y,g.d,true,true,g.du);S.fz.free=false;
  if(!b){for(const[r,n]of Object.entries(K[g.k].cost))S.st[r]+=n;return null}
  if(g.k==='asm1'&&g.rec)b.rec=g.rec;if(g.k==='depot')b.hno=nbHang();
  if(!fzPetit(g.k))tone(560,.08,'triangle',.035,700);return b}

/* ---------- le pas de temps de la maquette 14 (remplace celui du Refuge) ---------- */
function fuseeStep(dt){if(!S.gh)return;
  let sg=S.pw.sup/5;for(const b of S.b)if(b.work)sg+=SIGK[b.k]||0;S.sig+=(sg-S.sig)*Math.min(1,dt*.5);
  for(const b of S.b)if(b.k==='depot'&&!b.drn){b.drn=1;for(let i=0;i<DRN.n;i++){const p=padPos(b,i);S.cd.push({id:++S.nid,h:b.id,pad:i,x:p.x,y:p.y,z:p.z,yaw:-b.d*Math.PI/2,st:'dock',task:[],ti:0})}}
  cdStep(dt);atkStep(dt);bargeStep(dt);sabStep(dt);
  if(S.abT>0){S.abT-=dt;if(S.abT<=0)S.mapv++}// carte (plan, mini-carte, grille) redessinée par paquets, pas à chaque case
  if(S.raid){droneStep(dt);if(!S.drones.length)raidFin()}
  defStep(dt);siteStep(dt)}

/* ---- drones de construction : un plan (ou une file de tapis) à la fois, puis les réparations quand la zone est sûre ---- */
function nextTask(d,hc){let best=null,bd=1e9;
  for(const g of S.gh){if(g.st!=='att')continue;const gx=g.x+g.fw/2,gz=g.y+g.fh/2;if(Math.hypot(gx-hc.x,gz-hc.y)>DRN.range+.5)continue;const L=Math.hypot(gx-d.x,gz-d.z);if(L<bd){bd=L;best=g}}
  if(best){const L=[best];best.st='as';
    if(fzPetit(best.k)){let cur=best;while(L.length<16){let nb=null,nd=5.5;for(const g of S.gh){if(g.st!=='att'||!fzPetit(g.k))continue;const q=Math.hypot(g.x-cur.x,g.y-cur.y);if(q<nd&&Math.hypot(g.x+.5-hc.x,g.y+.5-hc.y)<=DRN.range+.5){nd=q;nb=g}}if(!nb)break;nb.st='as';L.push(nb);cur=nb}}
    return L}
  let rb=null;bd=1e9;for(const b of S.b){if(b.hp===undefined||b.hp>=hpMax(b)||b.rep)continue;const c=ctr(b);if(Math.hypot(c.x-hc.x,c.y-hc.y)>DRN.range||fzDanger(c.x,c.y))continue;const L=Math.hypot(c.x-d.x,c.y-d.z);if(L<bd){bd=L;rb=b}}
  if(rb){rb.rep=d.id;return[{rep:1,b:rb}]}
  // abattre : les cases marquées les plus proches, par lots voisins
  let ab=null;bd=1e9;for(const a of S.ab){if(a.st!=='att'||Math.hypot(a.x+.5-hc.x,a.y+.5-hc.y)>DRN.range+.5)continue;const L=Math.hypot(a.x+.5-d.x,a.y+.5-d.z);if(L<bd){bd=L;ab=a}}
  if(ab){const L=[ab];ab.st='as';let cur=ab;while(L.length<DRN.lot){let nb=null,nd=3.2;for(const a of S.ab){if(a.st!=='att')continue;const q=Math.hypot(a.x-cur.x,a.y-cur.y);if(q<nd&&Math.hypot(a.x+.5-hc.x,a.y+.5-hc.y)<=DRN.range+.5){nd=q;nb=a}}if(!nb)break;nb.st='as';L.push(nb);cur=nb}return L}
  return null}
function taskPt(g){if(g.ab)return{x:g.x+.5,z:g.y+.5,y:5.4};if(g.rep){const c=ctr(g.b);return{x:c.x,z:c.y,y:(g.b.k==='wind'?7.6:g.b.k==='gen'?7:5)+.8}}
  return{x:g.x+g.fw/2,z:g.y+g.fh/2,y:fzPetit(g.k)?(PW[g.k]?PW[g.k].top+1.3:1.9):(GH_H[g.k]||4)+1.7}}
const buildT=g=>fzPetit(g.k)?DRN.belt:clamp(.5+.04*g.fw*g.fh,.6,2.6);
function cdStep(dt){
  for(const d of S.cd){if(d.st==='ronde')continue;// au repos, en l'air (drones.js)
    const h=S.b.find(b=>b.id===d.h);if(!h)continue;const hc=ctr(h);d.wk=false;
    const suite=()=>{d.ti++;if(d.ti<d.task.length){d.st='go';return}if(d.load){d.task=[];d.st='back';return}const t=nextTask(d,hc);if(t){d.task=t;d.ti=0;d.st='go'}else{d.task=[];d.st='back'}};
    if(d.st==='dock'){const p=padPos(h,d.pad);d.x=p.x;d.y=p.y;d.z=p.z;const t=nextTask(d,hc);if(t){d.task=t;d.ti=0;d.st='go'}continue}
    if(d.st==='back'){const p=padPos(h,d.pad),dx=p.x-d.x,dz=p.z-d.z,L=Math.hypot(dx,dz),v=DRN.v*dt;d.y+=((L<2.5?p.y:DRN.alt)-d.y)*Math.min(1,dt*3);
      if(L<=v){d.x=p.x;d.z=p.z;if(Math.abs(d.y-p.y)<.12){d.y=p.y;d.st='dock';if(d.load){S.st.bois+=d.load;S.ev.push({r:'bois',id:h.id});d.load=0}}}else{d.x+=dx/L*v;d.z+=dz/L*v;d.yaw=Math.atan2(dz,dx)}
      if(L>3&&!d.load){const t=nextTask(d,hc);if(t){d.task=t;d.ti=0;d.st='go'}}continue}
    const g=d.task[d.ti];
    if(!g||g.gone||(g.ab&&!g.c.cut)||(g.rep&&(!S.b.includes(g.b)||g.b.hp>=hpMax(g.b)))){if(g&&g.rep&&g.b)g.b.rep=null;suite();continue}
    if(g.rep&&fzDanger(d.x,d.z)){g.b.rep=null;d.task=[];d.st='back';continue}
    const tp=taskPt(g),dx=tp.x-d.x,dz=tp.z-d.z,L=Math.hypot(dx,dz);
    if(d.st==='go'){const v=DRN.v*dt;d.y+=((L<4?tp.y:Math.max(DRN.alt,tp.y))-d.y)*Math.min(1,dt*3.5);
      if(L<=v){d.x=tp.x;d.z=tp.z;if(Math.abs(d.y-tp.y)<.5){d.st='work';d.t=0;if(g.gh)g.st='bat'}}else{d.x+=dx/L*v;d.z+=dz/L*v;d.yaw=Math.atan2(dz,dx)}continue}
    // au travail
    d.wk=true;d.y+=(tp.y-d.y)*Math.min(1,dt*4);
    if(g.gh){g.p+=dt/buildT(g);if(g.p>=1){ghostDone(g);suite()}}
    else if(g.ab){g.p=(g.p||0)+dt/DRN.abat;if(g.p>=1){abatFin(g,d);suite()}}
    else{const b=g.b;b.hp=Math.min(hpMax(b),b.hp+DRN.rep*dt);if(b.hp>=hpMax(b)){b.rep=null;if(b.broken){b.broken=false;b.staff=true;toast(K[b.k].nom+' réparée par les drones.','ok')}suite()}}}}

/* ---- abattre des arbres (15/12) : Démolir → Arbres, puis clic ou glisser ; les drones coupent et rapportent le bois au hangar ---- */
function abatFin(a,d){const c=a.c;if(c.cut&&c.t==='foret'){c.t='herbe';d.load=(d.load||0)+1;if(R3&&R3.couper)R3.couper(a.x,a.y);S.abT=S.abT>0?S.abT:1.2;
    if(FZHOOK.T)for(let k=0;k<5;k++)FZHOOK.spawn(false,a.x+Math.random(),1+Math.random()*3,a.y+Math.random(),{vy:.8,vx:(Math.random()-.5),life:1.1,s0:.7,s1:1.6,op:.55,col:k<3?0x6f8f4a:0x8a6a44})}
  c.cut=false;const i=S.ab.indexOf(a);if(i>=0)S.ab.splice(i,1);S.abV++}
function marquerArbres(r){const L=[];for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++){const c=cell(x,y);if(c&&c.t==='foret')L.push([x,y,c])}
  if(!L.length){toast('Pas d\'arbres dans cette zone.','warn');sfx('non');return 0}
  const H_=S.b.filter(b=>b.k==='depot').map(ctr),loin=(x,y)=>!H_.some(h=>Math.hypot(x+.5-h.x,y+.5-h.y)<=DRN.range+.5);
  if(L.every(([,,c])=>c.cut)){// tout est déjà marqué : on retire les marques
    for(const[,,c]of L)c.cut=false;S.ab=S.ab.filter(a=>{if(a.c.cut)return true;a.gone=true;return false});S.abV++;toast(L.length+' case'+(L.length>1?'s':'')+' d\'arbres démarquée'+(L.length>1?'s':'')+'.','ok');sfx('rm');return L.length}
  let n=0,hp=0;for(const[x,y,c]of L){if(c.cut)continue;c.cut=true;S.ab.push({ab:1,x,y,c,st:'att',p:0});n++;if(loin(x,y))hp++}S.abV++;
  toast(n+' case'+(n>1?'s':'')+' d\'arbres à abattre'+(hp?' ('+hp+' hors de portée des drones : pose un hangar plus près)':' : les drones y vont.'),hp?'warn':'ok');sfx('pose');return n}

/* ---- attaques : annonce au radar, barges de débarquement, saboteurs, pillards volants ---- */
function fzLand(x){x=Math.round(x);let z=H-1;while(z>0&&cell(x,z)&&cell(x,z).t==='mer')z--;return z}// la première case de terre en remontant de la mer
function startAtk(nom,plan,air,t){S.atk={nom,ph:'annonce',t,air,kills:0,pannes:0,fuite:0,plan:plan.map(p=>({x:p.x,n:p.n,lz:fzLand(p.x)})),tot:plan.reduce((s,p)=>s+p.n,0)+air};
  tone(880,.18,'square',.05);tone(660,.18,'square',.05,null,.25);tone(880,.18,'square',.05,null,.5)}
function atkStep(dt){const A=S.atk;if(!A)return;
  if(A.ph==='annonce'){A.t-=dt;if(A.t<=0){A.ph='cours';A.t=0;A.sig0=Math.max(S.sig,4);A.sigBut=A.sig0*SABK.but;A.plan.forEach((p,i)=>S.barges.push({id:++S.nid,x:p.x+.5,z:H+60,lx:p.x,lz:p.lz,st:'app',t:-i*4,n:p.n,out:0,ramp:0,v:0}));
      if(A.air){S.raid={ph:'vol',n:A.air,tot:A.air,abat:0,vole:{}};for(let i=0;i<A.air;i++)S.drones.push(newDrone(i))}
      toast(A.nom+' : '+(A.plan.length>1?'les barges arrivent':'la barge arrive')+(A.air?', et des pillards volants foncent sur les hangars':'')+' !','warn');
      tone(440,.3,'sawtooth',.04,220);tone(440,.3,'sawtooth',.04,220,.35)}}
  else if(A.ph==='cours'){A.t+=dt;if(!S.barges.length&&!S.sab.some(r=>r.st!=='mort'&&r.st!=='parti')&&!S.raid){A.ph='fini';S.atkN++;
    toast((A.repli?'Les robots sont repartis, mission remplie : ':'Attaque repoussée : ')+A.kills+' saboteur'+(A.kills>1?'s':'')+' détruit'+(A.kills>1?'s':'')+(A.fuite?', '+A.fuite+' en fuite':'')+(A.pannes?', '+A.pannes+' panne'+(A.pannes>1?'s':'')+' (les drones réparent)':', aucune panne')+'.','ok')}}}
function bargeStep(dt){for(const g of S.barges){g.t+=dt;if(g.t<0)continue;const sz=g.lz+3.6;
    if(g.st==='app'){const L=g.z-sz,v=Math.min(7,.5+L*.3);g.v=v;g.z-=v*dt;if(L<=.04){g.z=sz;g.st='ramp';g.t=0;g.v=0;thud(.7)}}
    else if(g.st==='ramp'){g.ramp=Math.min(1,g.t/1.6);if(g.ramp>=1){g.st='unload';g.t=0}}
    else if(g.st==='unload'){if(g.t>=.7&&g.out<g.n){g.t=0;g.out++;S.sab.push({id:++S.nid,x:g.lx+.5+(Math.random()-.5)*1.4,z:g.lz+2.4,hp:SABK.hp,st:'debarque',tgt:null,yaw:-Math.PI/2,ph:Math.random()*6,t:0,hit:0,lx:g.lx,lz:g.lz,cut:0})}
      if(g.out>=g.n&&g.t>2.5){g.st='leave';g.t=0}}
    else if(g.st==='leave'){g.ramp=Math.max(0,1-g.t/1.4);if(g.t>1.4){g.v=Math.min(8,g.v+dt*3);g.z+=g.v*dt;if(g.z>H+70)g.gone=1}}}
  S.barges=S.barges.filter(g=>!g.gone)}
function fzCible(r){let best=null,bd=1e9;for(const b of S.b){if(!PROD[b.k]||b.broken)continue;const c=ctr(b),L=Math.hypot(c.x-r.x,c.y-r.z);if(L<bd){bd=L;best=b}}return best}
function fzBord(b){const o=[];for(let j=-1;j<=b.fh;j++)for(let i=-1;i<=b.fw;i++)if(i<0||j<0||i>=b.fw||j>=b.fh)o.push([b.x+i,b.y+j]);return o}
// carte des distances jusqu'à une cible (parcours en largeur sur la grille ; les tapis et les poteaux se franchissent)
const FIELDS={};
function fieldFor(key,seeds){const c=FIELDS[key],now=performance.now();if(c&&(c.ver===S.ver||now-c.t<1500))return c.F;
  const F=c&&c.F||new Float32Array(W*H);F.fill(1e9);const Q=new Int32Array(W*H);let qh=0,qt=0;
  const ok=(x,y)=>{const q=cell(x,y);if(!q||q.t==='mer'||q.t==='mont')return false;const b=q.b;return!b||isNode(b)||isPole(b)};
  for(const[x,y]of seeds)if(ok(x,y)){const i=y*W+x;if(F[i]>0){F[i]=0;Q[qt++]=i}}
  while(qh<qt){const i=Q[qh++],x=i%W,y=(i/W)|0,v=F[i]+1;
    for(let k=0;k<8;k++){const ax=NB8[k][0],ay=NB8[k][1],nx=x+ax,ny=y+ay;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;if(F[j]<=v||!ok(nx,ny))continue;if(k>=4&&!(ok(x+ax,y)&&ok(x,y+ay)))continue;F[j]=v;Q[qt++]=j}}
  FIELDS[key]={F,ver:S.ver,t:now};return F}
function followF(r,F,dt){const cx=Math.floor(r.x),cz=Math.floor(r.z);let bv=cx>=0&&cz>=0&&cx<W&&cz<H?F[cz*W+cx]:1e9,bx=null,bz=null;if(!(bv<1e9))bv=1e9;
  for(const[ax,az]of NB8){const nx=cx+ax,nz=cz+az;if(nx<0||nz<0||nx>=W||nz>=H)continue;const v=F[nz*W+nx];if(v<bv){bv=v;bx=nx+.5;bz=nz+.5}}
  if(bx===null)return;const dx=bx-r.x,dz=bz-r.z,L=Math.hypot(dx,dz)||1,sp=Math.min(SABK.v*dt,L+.2);r.x+=dx/L*sp;r.z+=dz/L*sp;
  const ya=Math.atan2(dz,dx);r.yaw+=((ya-r.yaw+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*8);r.ph+=dt*SABK.v*3.2}
function sabStep(dt){
  for(const r of S.sab){r.hit=Math.max(0,r.hit-dt);r.cut=0;
    if(r.st==='mort'){r.t+=dt;continue}
    if(r.st==='debarque'){r.z-=SABK.v*.8*dt;r.ph+=dt*SABK.v*2.6;r.yaw=-Math.PI/2;const c=cell(Math.floor(r.x),Math.floor(r.z));if(c&&c.t!=='mer'&&r.z<r.lz+.7)r.st='marche';continue}
    if(r.st==='retraite'){if(Math.hypot(r.x-r.lx-.5,r.z-r.lz-.5)<1.6)r.st='fuite';else followF(r,fieldFor('R'+r.lx+','+r.lz,[[r.lx,r.lz]]),dt);continue}
    if(r.st==='fuite'){r.z+=SABK.v*dt;r.ph+=dt*SABK.v*3.2;r.yaw=Math.PI/2;if(r.z>r.lz+5){r.st='parti';if(S.atk)S.atk.fuite++}continue}
    // 15/12 : leur mission est de faire tomber la signature ; une fois tombée sous le but, ils retournent à la barge
    if(S.atk&&S.atk.sigBut&&S.sig<=S.atk.sigBut&&r.st!=='retraite'){r.st='retraite';r.tgt=null;if(!S.atk.repli){S.atk.repli=1;toast('La signature est tombée : les robots ont rempli leur mission et retournent vers la mer.','warn')}continue}
    let b=r.tgt&&S.b.find(q=>q.id===r.tgt);
    if(!b||b.broken){b=fzCible(r);if(!b){r.st='retraite';r.tgt=null;continue}r.tgt=b.id;r.st='marche'}
    if(r.st==='attaque'){if(footDist(b,r.x,r.z)>1.9){r.st='marche';continue}if(b.hp===undefined)b.hp=hpMax(b);b.hp-=SABK.dps*dt;r.cut=1;r.ph+=dt*2;
      const c=ctr(b),ya=Math.atan2(c.y-r.z,c.x-r.x);r.yaw+=((ya-r.yaw+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*8);
      if(Math.random()<dt*9)S.fzfx.push({k:'etin',x:r.x+Math.cos(r.yaw)*1.1,z:r.z+Math.sin(r.yaw)*1.1});if(b.hp<=0)breakB(b);continue}
    if(footDist(b,r.x,r.z)<=1.3){r.st='attaque';continue}followF(r,fieldFor('B'+b.id,fzBord(b)),dt)}
  // ils ne se marchent pas dessus
  const L=S.sab;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],c=L[j];if(a.st==='mort'||c.st==='mort')continue;const dx=c.x-a.x,dz=c.z-a.z,q=Math.hypot(dx,dz);if(q<1.5&&q>1e-4){const p=(1.5-q)/2/q*.6;a.x-=dx*p;a.z-=dz*p;c.x+=dx*p;c.z+=dz*p}}
  S.sab=S.sab.filter(r=>r.st!=='parti'&&!(r.st==='mort'&&r.t>9))}
function breakB(b){b.hp=0;b.broken=true;b.staff=false;b.work=false;if(S.atk)S.atk.pannes++;const c=ctr(b);S.fxq.push({k:'boom',x:c.x,y:2.5,z:c.y});thud(1.3);toast(K[b.k].nom+' en panne !','warn')}
function sabMort(r){r.st='mort';r.t=0;if(S.atk)S.atk.kills++;S.fxq.push({k:'boom',x:r.x,y:.9,z:r.z});thud(1.1)}
// les canons tirent sur ce qui approche, au sol comme en l'air
function defStep(dt){for(const b of S.b){if(b.k!=='canon')continue;b.cd-=dt;b.work=false;const c=ctr(b);let best=null,bd=CANON.range,air=true;
    for(const d of S.drones){if(d.wait>0||d.st==='chute'||d.st==='parti'||d.st==='fini')continue;const L=Math.hypot(d.x-c.x,d.z-c.y);if(L<bd){bd=L;best=d;air=true}}
    for(const r of S.sab){if(r.st==='mort'||r.st==='parti')continue;const L=Math.hypot(r.x-c.x,r.z-c.y);if(L<bd){bd=L;best=r;air=false}}
    b.tgt=best?best.id:null;if(!best)continue;const ty=air?best.y:.9;b.yaw=Math.atan2(best.z-c.y,best.x-c.x);b.pitch=Math.atan2(ty-2,bd);
    if(b.ammo<1)continue;b.work=true;if(b.cd>0)continue;b.cd=CANON.rate;b.ammo--;b.fire=performance.now();const hit=Math.random()<CANON.hit;
    S.fxq.push({k:'tir',id:b.id,alt:b.ammo%2,x0:c.x,z0:c.y,x:best.x+(hit?0:(Math.random()-.5)*4),y:ty+(hit?0:air?2:.3),z:best.z+(hit?0:(Math.random()-.5)*4)});tone(200,.06,'square',.035,90);
    if(hit){if(air){if(--best.hp<=0)abattu(best)}else{best.hp--;best.hit=.15;if(best.hp<=0)sabMort(best)}}}}

/* ---- le site de lancement ---- */
const siteNeed=()=>ETAPES[S.site.stage].need||{};
function siteFrac(){const n=siteNeed();let a=0,c=0;for(const r in n){a+=Math.min(n[r],S.site.have[r]||0);c+=n[r]}return c?a/c:0}
function siteAccept(t,it){const n=siteNeed();if(S.site.ph!=='charge'||!n[it]||(S.site.have[it]||0)>=n[it])return false;cnt(S.site.have,it);fx(t,it);cnt(S.fl.e,it);cnt(t.ra,it);
  if(siteFrac()>=1){S.site.ph='pret';toast('Tout est à bord : le satellite est prêt à partir !','ok');sfx('plan')}return true}
function lancer(){if(!S.site||S.site.ph!=='pret')return;S.site.ph='compte';S.site.t=10;S.site.beep=11;S.paused=false;toast('Lancement dans 10 secondes…','ok')}
function fzRumble(){for(let i=0;i<10;i++)setTimeout(()=>thud(1.6-i*.1),i*260);tone(52,3.2,'sawtooth',.05,28);tone(80,2.4,'square',.02,40,.3)}
function siteStep(dt){const s=S.site;
  if(s.ph==='compte'){s.t-=dt;const k=Math.ceil(s.t);if(k<s.beep){s.beep=k;if(k>0)tone(k<=3?990:740,.12,'sine',.05)}if(s.t<=0){s.ph='vol';s.t=0;fzRumble()}}
  else if(s.ph==='vol'){s.t+=dt;if(s.t>=13){s.ph='fait';s.t=0;S.orb=1;s.stage=1;s.have={};S.mini=performance.now();toast('Satellite d\'observation en orbite : la mini-carte s\'allume !','ok');sfx('plan')}}}

/* ---------- interface : bandeau, objectif du site, fiches ---------- */
function fzHud(){const A=S.atk,libre=S.cd.filter(d=>d.st==='dock').length,viv=S.sab.filter(r=>r.st!=='mort'&&r.st!=='parti').length+S.barges.reduce((s,g)=>s+g.n-g.out,0)+S.drones.filter(d=>d.st!=='chute').length;
  const radar=!A||A.ph==='fini'?`<div>Radar<b>calme</b>${S.atkN?S.atkN+' attaque'+(S.atkN>1?'s':'')+' repoussée'+(S.atkN>1?'s':''):'rien en vue'}</div>`
    :A.ph==='annonce'?`<div class="bad">${A.nom}<b>dans ${mmss(A.t)}</b>${A.tot} robots</div>`:`<div class="bad" title="Leur mission : faire tomber la signature à ${Math.round(A.sigBut||0)} (la moitié de celle du début de l'attaque) en cassant éoliennes et centrales. Ensuite ils repartent.">${A.nom}<b>${viv} robot${viv>1?'s':''}</b>${A.repli?'en repli':A.kills+' détruit'+(A.kills>1?'s':'')}</div>`;
  return`<i>Défense<small>drones</small></i><div title="Drones de construction posés sur les toits des hangars">Drones<b>${libre} / ${S.cd.length}</b>au hangar</div>`+
    `<div class="${S.gh.length?'warn':''}" title="Plans posés qui attendent un drone">Chantiers<b>${S.gh.length}</b>en attente</div>`+
    `<div class="${S.sig>=30?'warn':''}" title="Ce que l'usine trahit aux machines : fumées, machines, courant. Plus elle est forte, plus les attaques sont grosses.">Signature<b>${Math.round(S.sig)}</b>${sigNiv(S.sig)}</div>`+radar+
    `<div>Satellites<b>${S.orb} / 6</b>en orbite</div>`}
let fzGoalKey='';
function goalHud(){const goal=document.querySelector('.goal');if(!goal)return;let el=$('#fzg');
  if(!el){el=document.createElement('div');el.id='fzg';goal.appendChild(el);goal.classList.add('fz')}
  const s=S.site,st=ETAPES[s.stage],f=siteFrac(),n=siteNeed();
  const ph=s.ph==='charge'?(Object.keys(n).length?Math.round(f*100)+' % à bord':'pas dans cette maquette'):s.ph==='pret'?'prêt au lancement':s.ph==='compte'?'T − '+Math.ceil(s.t)+' s':s.ph==='vol'?'décollage !':'en orbite';
  const chips=Object.entries(n).map(([r,q])=>{const h=Math.floor(s.have[r]||0);return`<span class="chip ${h>=q?'ok':''}">${icoHTML(r)} ${Math.min(h,q)} / ${q} ${rn(r)}</span>`}).join('');
  const key=s.stage+'|'+ph+'|'+chips+'|'+S.orb;if(key===fzGoalKey)return;fzGoalKey=key;
  el.innerHTML=`<div class="row"><span><b>Site de lancement</b> · ${s.ph==='fait'&&s.stage===1?'étape 2 : '+st.nom:'étape '+(s.stage+1)+' : '+st.nom}</span><span>${ph}</span></div>`+
    `<div class="fzst">${ETAPES.map((e,i)=>`<i class="${i<S.orb?'ok':i===s.stage?'on':''}" title="${e.nom} : ${e.don}"><b style="width:${i<S.orb?100:i===s.stage?f*100:0}%"></b><span>${i+1}. ${e.court}</span></i>`).join('')}</div>`+
    `<div class="fzc">${chips}${s.ph==='pret'?'<button id="fzGo" class="on">Lancer le satellite</button>':''}</div>`;fillIcons(el)}
if(FUSEE){
  updHud=(f=>function(){f();if(S&&S.site){goalHud();miniDraw()}})(updHud);
  updInsp=(f=>function(){f();const b=S.sel||(!S.tool?S.hovB:null);if(b&&b.broken){const st=document.querySelector('#insp .st');const t='En panne : '+Math.max(0,b.hp|0)+' / '+hpMax(b)+' PV. Les drones la réparent dès que la zone est sûre.';
    if(st){if(st.textContent!==t){st.className='st bad';st.textContent=t}}else $('#insp').insertAdjacentHTML('beforeend',`<div class="st bad">${t}</div>`)}})(updInsp);
  RINSP.depot=(b,L)=>{const mine=S.cd.filter(d=>d.h===b.id),au=mine.filter(d=>d.st==='dock').length;
    return['bois','lingot','beton','plaque','charbon','fer','calcaire','obus'].filter(r=>S.st[r]>=1||['bois','lingot','beton'].includes(r)).map(r=>L(RN[r],Math.floor(S.st[r]))).join('')+
      L('Drones',au+' au hangar sur '+mine.length)+L('Rayon d\'action',DRN.range+' cases')+L('Plans en attente',S.gh.length,S.gh.length?'':'ok')+
      `<div class="tip">Le stock est <b>commun</b> à tous les hangars. Pose un autre hangar (touche H) pour bâtir plus loin : ses drones partent de lui.</div>`};
  RINSP.site=(b,L)=>{const s=S.site,n=siteNeed();let h=ETAPES.map((e,i)=>L((i+1)+'. '+e.nom,i<S.orb?'en orbite':i===s.stage?'en cours':'—',i<S.orb?'ok':'')).join('');
    if(Object.keys(n).length)h+=Object.entries(n).map(([r,q])=>L(RN[r]+' à bord',Math.floor(s.have[r]||0)+' / '+q,(s.have[r]||0)>=q?'ok':'')).join('');
    h+=`<div class="st ${s.ph==='pret'?'ok':''}">${s.ph==='charge'?(Object.keys(n).length?'En charge : amène les pièces par tapis jusqu\'aux trémies':'L\'étape 2 n\'est pas dans cette maquette'):s.ph==='pret'?'Prêt : lance-le depuis le bandeau du haut':s.ph==='compte'?'Compte à rebours…':s.ph==='vol'?'Décollage !':'Satellite en orbite'}</div>`;
    if(s.ph==='pret')h+='<div class="acts" style="margin-top:8px"><button id="fzGo" class="on">Lancer le satellite</button></div>';
    return h+`<div class="tip">${ETAPES[Math.min(5,s.stage)].nom} : ${ETAPES[Math.min(5,s.stage)].don}.</div>`};
}

/* ---------- la mini-carte (le satellite d'observation) ---------- */
const MINIC={herbe:'#4f6b3c',foret:'#2b4429',roche:'#6f706b',fer:'#6a7d92',charbon:'#25272b',cuivre:'#a46a3a',calcaire:'#bdb7a6',sable:'#b9a77c',mer:'#173f50',greve:'#857b64',mont:'#77786f',quai:'#77776f',col:'#8e8a78'};
let miniEl=null,miniTerr=null,miniV=-1;
function miniInit(){if(miniEl||!FUSEE)return;miniEl=document.createElement('div');miniEl.id='fzmini';miniEl.className='pn';
  miniEl.innerHTML='<div class="h"><b>Mini-carte</b><span id="fzmS"></span></div><canvas width="400" height="'+Math.round(400*H/W)+'"></canvas>';document.body.appendChild(miniEl);// 16/12 : aux proportions de la carte (780 × 320) ; avant, 400 × 176 à l'échelle 1 n'en montrait que le coin
  const cv=miniEl.querySelector('canvas');let drag=false;
  const go=e=>{if(!S.orb||!R3)return;const r=cv.getBoundingClientRect();R3.cam.tx=clamp((e.clientX-r.left)/r.width*W,0,W);R3.cam.tz=clamp((e.clientY-r.top)/r.height*H,0,H+10)};
  cv.addEventListener('pointerdown',e=>{drag=true;go(e);e.stopPropagation()});addEventListener('pointermove',e=>{if(drag)go(e)});addEventListener('pointerup',()=>drag=false)}
function miniDraw(){if(!FUSEE)return;miniInit();const cv=miniEl.querySelector('canvas'),x=cv.getContext('2d'),now=performance.now();
  const CW=cv.width,CH_=cv.height,mk=CW/W;x.setTransform(1,0,0,1,0,0);
  if(!S.orb){x.fillStyle='#0d1216';x.fillRect(0,0,CW,CH_);for(let i=0;i<900;i++){const v=20+Math.random()*40|0;x.fillStyle=`rgb(${v},${v+4},${v+8})`;x.fillRect(Math.random()*CW|0,Math.random()*CH_|0,3,2)}
    const my=CH_/2;x.fillStyle='rgba(13,18,22,.75)';x.fillRect(80,my-26,240,52);x.fillStyle='#a3b0ba';x.font='600 15px Outfit, sans-serif';x.textAlign='center';x.fillText('Pas de satellite',200,my-4);
    x.font='12.5px Outfit, sans-serif';x.fillText('Lance le satellite d\'observation (étape 1)',200,my+15);$('#fzmS').textContent='hors ligne';return}
  if(miniV!==S.mapv){miniV=S.mapv;miniTerr=document.createElement('canvas');miniTerr.width=W;miniTerr.height=H;const t=miniTerr.getContext('2d'),im=t.createImageData(W,H);
    for(let i=0;i<W*H;i++){const c=S.g[i],h=MINIC[c.t]||'#4f6b3c',v=(c.v-.5)*14;im.data[i*4]=clamp(parseInt(h.slice(1,3),16)+v,0,255);im.data[i*4+1]=clamp(parseInt(h.slice(3,5),16)+v,0,255);im.data[i*4+2]=clamp(parseInt(h.slice(5,7),16)+v,0,255);im.data[i*4+3]=255}
    t.putImageData(im,0,0)}
  const rv=clamp((now-S.mini)/1600);// balayage à l'allumage
  x.fillStyle='#0d1216';x.fillRect(0,0,CW,CH_);x.setTransform(mk,0,0,mk,0,0);const u=1/mk;// dessin en cases ; u : un pixel de la mini-carte
  x.drawImage(miniTerr,0,0,W*rv,H,0,0,W*rv,H);
  for(const b of S.b){const col=b.k==='belt'||isNode(b)?'#8a9097':b.k==='depot'?'#5fd4ff':b.k==='site'?'#ffffff':isNet(b)?'#ffd15c':b.k==='canon'?'#ff9b6b':b.k==='port'?'#9aa3ab':'#d9dde0';
    if(b.x>W*rv)continue;x.fillStyle=b.broken&&(now/300|0)%2?'#ff5a4a':col;x.fillRect(b.x,b.y,Math.max(u,b.fw),Math.max(u,b.fh))}
  x.fillStyle='rgba(95,212,255,.55)';for(const g of S.gh)x.fillRect(g.x,g.y,g.fw,g.fh);
  x.fillStyle='#5fd4ff';for(const d of S.cd)if(d.st!=='dock')x.fillRect(d.x-u,d.z-u,2*u,2*u);
  const A=S.atk;if(A&&A.ph!=='fini'){const bl=(now/350|0)%2;for(const p of A.plan){x.strokeStyle=bl?'#ff5a4a':'rgba(255,90,74,.4)';x.lineWidth=2*u;x.beginPath();x.arc(p.x,p.lz,7*u,0,7);x.stroke()}}
  x.fillStyle='#ff4a3a';for(const g of S.barges)if(g.t>=0)x.fillRect(g.x-3*u,g.z-5*u,6*u,10*u);for(const r of S.sab)if(r.st!=='mort'&&r.st!=='parti')x.fillRect(r.x-1.5*u,r.z-1.5*u,3*u,3*u);
  for(const d of S.drones){if(d.wait>0||d.st==='chute')continue;x.beginPath();x.moveTo(d.x,d.z-3*u);x.lineTo(d.x+2.5*u,d.z+2*u);x.lineTo(d.x-2.5*u,d.z+2*u);x.fill()}
  // ce que voit la caméra
  if(R3&&S.view==='3d'){const P=[[0,0],[innerWidth,0],[innerWidth,innerHeight],[0,innerHeight]].map(([a,c])=>R3.pick(a,c)).filter(Boolean);
    if(P.length>2){x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.5*u;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.closePath();x.stroke()}}
  if(rv<1){x.fillStyle='rgba(95,212,255,.8)';x.fillRect(W*rv-2*u,0,3*u,H)}x.setTransform(1,0,0,1,0,0);
  $('#fzmS').textContent=A&&A.ph!=='fini'?'menace en vue':'en orbite'}

/* ---------- le tutoriel de la maquette 14 (remplace les étapes de la 13) ---------- */
const atkLz=()=>{const p=S.atk&&S.atk.plan[0];const x0=IL?IL.ATK1:74;return p?[p.x,p.lz]:[x0,fzLand(x0)]};
function siteOuest(){const s=S.b.find(b=>b.k==='site');return s?[s.x-1,s.y+s.fh/2]:SITEXY}
const siteLoin=()=>{const[x,y]=siteOuest();return!inRange(x,y)};
if(FUSEE){
  tuSpot=(f=>function(n){
    if(n==='hangar')return findSpot('depot',...(IL?IL.HANGAR:[58,112]),14);
    if(n==='site'){const s=S.b.find(b=>b.k==='site');return s?[s.x,s.y,s.fw,s.fh]:null}
    if(n==='hangar2'){const[sx,sy]=siteOuest();let h=null,bd=1e9;for(const b of S.b)if(b.k==='depot'){const c=ctr(b),L=Math.hypot(sx-c.x,sy-c.y);if(L<bd){bd=L;h=b}}if(!h)return null;const c=ctr(h),L=Math.hypot(sx-c.x,sy-c.y),k=Math.min(1,36/L);return findSpot('depot',c.x+(sx-c.x)*k-4,c.y+(sy-c.y)*k-4,12)}
    if(n==='canon'){const[lx,lz]=atkLz();let e=null,bd=1e9;for(const b of S.b)if(PROD[b.k]){const c=ctr(b),L=Math.hypot(c.x-lx,c.y-lz);if(L<bd){bd=L;e=c}}
      if(!e){const h=S.b.find(b=>b.k==='depot');if(!h)return null;e=ctr(h)}return findSpot('canon',lx+(e.x-lx)*.45-1,lz+(e.y-lz)*.45-1,12)}
    if(n==='saw2'){const g=S.b.find(b=>b.k==='genb')||S.gh.find(b=>b.k==='genb'),s0=S.b.find(b=>b.k==='saw');const r=s0?[s0.x,s0.y]:S.tu&&S.tu.sp&&S.tu.sp.saw;if(!r)return null;
      const p=findSpot('saw',r[0],r[1]+5,10)||findSpot('saw',r[0],r[1],14);return p}
    if(n==='genb'){const s0=S.b.find(b=>b.k==='saw');const r=s0?[s0.x,s0.y]:S.tu&&S.tu.sp&&S.tu.sp.saw;if(!r)return null;const[x,y]=versDep(r[0],r[1],.3);return findSpot('genb',x-2,y-2,12)}
    if(n==='asm1'){const s=S.b.find(b=>b.k==='smelter');if(!s)return null;return findSpot('asm1',s.x+s.fw+3,s.y,12)}
    if(n==='lab'){const a=S.b.find(b=>b.k==='asm1')||S.gh.find(g=>g.k==='asm1');if(!a)return null;return findSpot('lab',a.x+a.fw+3,a.y-1,12)}
    return f(n)})(tuSpot);
  // bâti ou en chantier (les drones n'ont pas encore fini) : l'outil suivant clignote dès que le joueur a posé la machine
  // listes à cocher des étapes : [libellé, fait ?, consigne affichée tant que ce n'est pas fait, outil qui clignote]
  // les plans comptent : un tapis tracé coche sa ligne sans attendre que les drones l'aient bâti
  const tapisA=(x,y)=>{const t=bAt(x,y);if(t)return t;const c=cell(x,y);return c&&c.gh&&c.gh.k==='belt'?c.gh:null};
  const outG=p=>{if(outOk(p))return true;const t=tapisA(p.x,p.y);return!!t&&t.gh&&t.d!==opp(p.d)};
  const inG=p=>{if(inOk(p))return true;const t=tapisA(p.x,p.y);return!!t&&t.gh&&t.d===p.d};
  const tous=()=>S.b.concat(S.gh);
  const sortT=k=>tous().some(b=>b.k===k&&ports(b).outs.some(outG)),entreT=k=>tous().some(b=>b.k===k&&ports(b).ins.some(inG));
  const sortR=(k,r)=>tous().some(b=>b.k===k&&(b.res===r||b.gh&&!b.res)&&ports(b).outs.some(outG));
  const auCourant=L=>{const B=S.b.filter(L);return B.length>0&&B.every(b=>b.cov)};
  // la consigne (obj) suit la liste : définie après coup, car la décomposition {...etape()} figerait sa valeur
  const etape=(L,fin)=>({_L:L,obj:fin,_fin:fin,
    k:()=>{const e=L.find(x=>!x[1]());return e?e[3]:null},
    prog:()=>{let vu=false;return L.map(([t,f])=>{const ok=f(),on=!ok&&!vu;if(!ok)vu=true;return`<div class="ck ${ok?'ok':on?'on':''}">${ok?'✓':on?'→':'·'} ${typeof t==='function'?t():t}</div>`}).join('')}});
  Promise.resolve().then(()=>TUS.forEach(u=>{if(u._L)Object.defineProperty(u,'obj',{get(){const e=S&&u._L.find(x=>!x[1]());return e&&e[2]?e[2]:u._fin},enumerable:true,configurable:true})}));
  {const st=document.createElement('style');st.textContent='#tut .ck{font-size:12.5px;line-height:1.5;color:var(--mu)}#tut .ck.ok{color:#7fdc9a}#tut .ck.on{color:#fff;font-weight:600}';document.head.appendChild(st)}
  const aK=(k,res)=>nbK(k,res)||S.gh.some(g=>g.k===k&&(!res||!g.res||g.res===res));
  tuLire=(f=>function(i){f(i);const u=TUS[i],b=$('#tugo');if(u&&u.go&&b){const o=b.onclick;b.onclick=()=>{o();u.go()}}})(tuLire);
  const gF=()=>S.b.some(b=>b.k==='genb'&&(b.fuel>0||(b.inv.bois||0)>0));
  // l'étape de la recherche (lot D3) : le cuivre cherché, ou des paquets déjà arrivés au laboratoire
  const rchOk=()=>!!(S.rch&&S.rch.done.cuivre),rchPct=()=>{const R=S.rch;if(!R)return 0;if(R.done.cuivre)return 1;return R.cur==='cuivre'?Math.min(1,(R.prog.paquet1||0)/20):0};
  const labPq=()=>S.b.some(b=>b.k==='lab'&&((b.inv.paquet1||0)>0||b.work))||!!(S.rch&&S.rch.prog&&S.rch.prog.paquet1);
  const viv=()=>S.sab.filter(r=>r.st!=='mort'&&r.st!=='parti').length+S.barges.reduce((s,g)=>s+g.n-g.out,0)+S.drones.filter(d=>d.st!=='chute').length;
  TUS.length=0;TUS.push(
  {id:'intro',t:'Avant l\'hiver',ouvre:['depot'],but:'Commencer',done:()=>true,lire:()=>`
    <p>Les machines ont pris le continent. Sur cette île du Nord, il reste un vieux <b>site de lancement</b>, près de la côte. Le plan : rebâtir une fusée, et <b>partir pour de bon</b>.</p>
    <p>Le site grandit en <b>six lancements</b>. Chacun met en orbite un satellite qui t'aide (mini-carte, alertes, frappes orbitales, courant solaire), et le dernier emporte tout le monde.</p>
    <p>Le navire a débarqué un <b>hangar de stockage</b> en pièces et quelques caisses. Pas une seule machine : tout est à bâtir. Plus de Refuge à chauffer ni d'hiver qui tue : la menace, ce sont les <b>machines pillardes</b>. Elles visent ton énergie… et elles écoutent le bruit de ton usine.</p>
    <p>Ce tutoriel va jusqu'au premier satellite. <b>Le jeu est en pause pendant que tu lis</b> ; une balise jaune montre où construire. Le <b>menu de construction</b> se remplit au fil des étapes : chaque nouvelle pièce y arrive avec une annonce et une pastille « nouveau ».</p>
    <p class="small">Caméra : ZQSD ou flèches, molette pour zoomer, A et E pour tourner. Espace met en pause. Survole un bouton du menu pour voir sa fiche ; <b>I</b> ou un clic de la molette reprend un bâtiment en main (pipette).</p>`},
  {id:'hangar',t:'1. Le hangar',ouvre:['depot'],k:'depot',at:()=>nbHang()?null:'hangar',obj:'Poser le hangar de stockage',prog:()=>nbHang()?'monté':'à poser',done:()=>nbHang()>=1,lire:()=>`
    <p>Pose le <b>hangar de stockage</b> (touche <b>H</b>) à l'endroit signalé, au milieu des gisements. Le premier est gratuit : il contient les caisses du départ, <b>${LOTF.bois} bois, ${LOTF.lingot} lingots et ${LOTF.beton} béton</b>.</p>
    <p>Tout ce qu'un tapis amène dans un hangar rejoint le <b>stock commun</b>. Tu pourras en poser d'autres plus loin : ils partagent tout.</p>`},
  {id:'bois',t:'2. Les drones et le bois',ouvre:['saw','belt'],...etape([['Exploitation forestière',()=>aK('saw'),'Poser une exploitation forestière (touche 5)','saw'],['Tapis : forestière → hangar',()=>recu('bois')>0||sortT('saw')&&entreT('depot'),'Tracer un tapis de sa sortie au hangar (touche 1)','belt'],[()=>'5 bois au hangar ('+Math.min(5,recu('bois'))+' / 5)',()=>recu('bois')>=5]],'Amener 5 bois au hangar'),at:()=>nbK('saw')||S.gh.some(g=>g.k==='saw')?null:'saw',done:()=>recu('bois')>=5,lire:()=>`
    <p>Le hangar abrite <b>3 drones de construction</b>, posés sur son toit. Désormais, ce que tu poses est un <b>plan</b>, en bleu : un drone part avec les matériaux et le bâtit sous tes yeux. Ils travaillent dans un <b>rayon de ${DRN.range} cases</b> autour du hangar : le cercle bleu qui s'affiche quand tu tiens un outil.</p>
    <p>Pose une <b>exploitation forestière</b> (touche <b>5</b>) au bord du bois signalé, puis trace un <b>tapis</b> (touche <b>1</b>, en glissant) de sa trappe de sortie, la flèche orange, jusqu'à une trappe du hangar.</p>
    <p class="small">X puis un clic sur un plan l'annule : les matériaux reviennent.</p>`},
  {id:'vent',t:'3. Le vent',ouvre:['wind','pole'],k:'wind',at:()=>nbK('wind')>=3?null:'wind',obj:'Bâtir 3 éoliennes',prog:()=>Math.min(3,nbK('wind'))+' / 3',done:()=>nbK('wind')>=3,lire:()=>`
    <p>Les machines ont besoin de courant, et au début il vient du <b>vent</b>. Pose <b>3 éoliennes</b> (touche <b>V</b>, catégorie Énergie) près du gisement de fer, là où iront les premières machines.</p>
    <p>Une éolienne donne jusqu'à ${WIND.kw} kW selon le vent et alimente les machines à ${PW.wind.cov} cases autour. Plus loin, des <b>poteaux</b> (touche <b>P</b>) portent le courant.</p>`},
  {id:'fer',t:'4. Le fer',ouvre:['drill','smelter','merge','split','cross'],...etape([['Foreuse sur le fer',()=>aK('drill','fer'),'Poser une foreuse sur le fer (touche 4)','drill'],['Fonderie',()=>aK('smelter'),'Poser une fonderie (touche 6)','smelter'],['Tapis : foreuse → fonderie',()=>recu('lingot')>0||sortR('drill','fer')&&entreT('smelter'),'Tracer un tapis de la foreuse à la fonderie (touche 1)','belt'],['Tapis : fonderie → hangar',()=>recu('lingot')>0||sortT('smelter'),'Tracer un tapis de la fonderie au hangar (touche 1)','belt'],['Courant pour les deux',()=>recu('lingot')>0||auCourant(b=>b.k==='smelter'||b.k==='drill'&&b.res==='fer'),'Les mettre dans la zone d\'une éolienne ou d\'un poteau (touche P)','pole'],[()=>'5 lingots au hangar ('+Math.min(5,recu('lingot'))+' / 5)',()=>recu('lingot')>=5]],'Amener 5 lingots au hangar'),at:()=>nbK('drill','fer')?(nbK('smelter')?null:'smelter'):'fer',done:()=>recu('lingot')>=5,lire:()=>`
    <p>Pose une <b>foreuse</b> (touche <b>4</b>) sur le gisement de fer : 30 minerais par minute. Puis une <b>fonderie</b> (touche <b>6</b>) : un tapis de la foreuse à la fonderie, un autre de la fonderie au hangar. Les deux doivent être dans la zone d'une éolienne ou d'un poteau.</p>
    <p class="small">Nouveau aussi dans Logistique : le <b>fusionneur</b> (2), le <b>séparateur</b> (3) et le <b>passage</b> (C), pour croiser deux tapis.</p>`},
  {id:'beton',t:'5. Le béton',ouvre:['cim','stock'],...etape([['Foreuse sur le calcaire',()=>aK('drill','calcaire'),'Poser une foreuse sur le calcaire (touche 4)','drill'],['Cimenterie',()=>aK('cim'),'Poser une cimenterie (touche 8)','cim'],['Tapis : foreuse → cimenterie',()=>recu('beton')>0||sortR('drill','calcaire')&&entreT('cim'),'Tracer un tapis de la foreuse à la cimenterie (touche 1)','belt'],['Tapis : cimenterie → hangar',()=>recu('beton')>0||sortT('cim'),'Tracer un tapis de la cimenterie au hangar (touche 1)','belt'],['Courant pour les deux',()=>recu('beton')>0||auCourant(b=>b.k==='cim'||b.k==='drill'&&b.res==='calcaire'),'Les mettre dans la zone d\'une éolienne ou d\'un poteau (touche P)','pole'],[()=>'5 béton au hangar ('+Math.min(5,recu('beton'))+' / 5)',()=>recu('beton')>=5]],'Amener 5 béton au hangar'),at:()=>nbK('drill','calcaire')?(nbK('cim')?null:'cim'):'calc',done:()=>recu('beton')>=5,lire:()=>`
    <p>Le <b>béton</b> sert aux bâtiments solides et à la fusée. Il vient du <b>calcaire</b>, la roche claire signalée : une foreuse dessus, puis une <b>cimenterie</b> (touche <b>8</b>) qui fait 1 béton avec 2 calcaire. Relie-la au hangar, sans oublier le courant.</p>
    <p class="small">Nouveau aussi : l'<b>aire de stockage</b>, posée sur un tapis, qui fait tampon.</p>`},
  {id:'courant',t:'6. Le vrai courant',ouvre:['genb'],...etape([['Centrale à bois',()=>gF()||aK('genb'),'Poser une centrale à bois (touche G, catégorie Énergie)','genb'],
      ['Une forestière pour elle',()=>gF()||nbK('saw')+S.gh.filter(g=>g.k==='saw').length>=2,'Poser une deuxième exploitation forestière (touche 5)','saw'],
      ['Tapis : forestière → centrale',()=>gF()||entreT('genb'),'Tracer un tapis de la forestière à la centrale (touche 1)','belt'],
      ['La centrale brûle du bois',gF]],'Allumer une centrale à bois'),
    at:()=>!aK('genb')?'genb':nbK('saw')+S.gh.filter(g=>g.k==='saw').length<2?'saw2':null,done:gF,lire:()=>`
    <p>Les éoliennes ne suffiront pas : quand le vent tombe, tout ralentit. La <b>centrale à bois</b> (touche <b>G</b>) donne ${EN.genb.kw} kW stables, quel que soit le vent ; elle coûte 15 bois et 8 lingots.</p>
    <p>Nourris-la par tapis avec une <b>deuxième exploitation forestière</b>, au bord du bois signalé. Elle alimente elle-même les machines à ${RCOV} cases autour et se relie aux poteaux.</p>
    <p><b>Attention</b> : elle fume. Chaque cheminée fait monter la <b>signature</b> de l'usine (en haut à droite)… et quelque chose l'écoute. Plus tard, la recherche ouvrira la <b>centrale à vapeur</b> : charbon et eau, bien plus puissante.</p>`},
  {id:'rch',t:'7. La recherche',ouvre:['asm1','lab'],...etape([['Assembleuse I',()=>rchOk()||aK('asm1'),'Poser une assembleuse I (touche 7)','asm1'],
      ['Réglée sur le paquet I',()=>rchOk()||S.b.some(b=>b.k==='asm1'&&b.rec==='paquet1'),'Clic sur l\'assembleuse : choisir « Paquet de recherche I » dans sa fiche',null],
      ['Des lingots pour elle',()=>rchOk()||entreT('asm1'),'Lui amener des lingots : un séparateur (touche 3) sur le tapis des lingots','split'],
      ['Laboratoire',()=>rchOk()||aK('lab'),'Poser un laboratoire (touche O, catégorie Usines)','lab'],
      ['Tapis : assembleuse → laboratoire',()=>rchOk()||labPq()||sortT('asm1')&&entreT('lab'),'Tracer un tapis de l\'assembleuse au laboratoire (touche 1)','belt'],
      ['Recherche « Le cuivre » lancée',()=>rchOk()||!!S.rch&&S.rch.cur==='cuivre','Clic sur « Recherche » dans le bandeau noir, puis sur « Le cuivre »','rch'],
      [()=>'Le cuivre : '+Math.round(rchPct()*100)+' %',rchOk]],'Rechercher le cuivre'),
    at:()=>!aK('asm1')?'asm1':!aK('lab')?'lab':null,done:rchOk,lire:()=>`
    <p>Pour aller plus loin, il faut <b>chercher</b>. Le <b>laboratoire</b> avance la recherche choisie en consommant des <b>paquets de recherche</b>, que fabrique l'usine.</p>
    <p>Pose une <b>assembleuse I</b> (touche <b>7</b>) et règle-la, dans sa fiche, sur le <b>paquet de recherche I</b> : 2 lingots → 1 paquet. Amène-lui des lingots avec un <b>séparateur</b> sur le tapis de la fonderie, puis envoie les paquets par tapis à un <b>laboratoire</b> (touche <b>O</b>).</p>
    <p>Ouvre ensuite l'<b>arbre de recherche</b> d'un clic sur « Recherche », au milieu du bandeau noir, et lance <b>Le cuivre</b> : 20 paquets. Un laboratoire en traite 10 par minute ; poses-en un autre <b>par-dessus</b> pour ajouter un étage.</p>`},
  {id:'radar',t:'8. Le radar s\'affole',ouvre:['canon','nid'],k:()=>!aK('canon')?'canon':'asm1',at:()=>aK('canon')?null:'canon',obj:'Charger un canon de munitions',go:()=>{if(!S.atk)startAtk('Débarquement',[{x:IL?IL.ATK1:74,n:5}],0,150)},
    prog:()=>S.atk&&S.atk.ph==='annonce'?'barge dans '+mmss(S.atk.t):nbK('canon')?'amène-lui des munitions':'à construire',done:()=>S.b.some(b=>b.k==='canon'&&b.ammo>=1)||!!(S.atk&&S.atk.ph!=='annonce'),lire:()=>`
    <p>« Une barge approche ! » Le radar capte une <b>barge de débarquement</b>, au sud-ouest : elle accostera sur la plage dans <b>2 min 30</b> avec des <b>saboteurs</b>, des robots qui courent droit sur tes <b>éoliennes et ta centrale</b> pour les mettre en panne. Ils ne touchent pas aux tapis.</p>
    <p>Pose un <b>canon</b> (touche <b>K</b>, catégorie Défense) entre la plage et ton énergie. Il tire des <b>munitions</b> : une <b>assembleuse I</b> (touche <b>7</b>) en fait 2 avec 1 lingot, et un tapis les lui amène. Le canon vise tout ce qui approche, au sol comme en l'air.</p>
    <p class="small">Ton assembleuse fait des paquets : pose-en une deuxième, ou change sa recette un moment.</p>`},
  {id:'debarq',t:'9. Le débarquement',obj:'Repousser le débarquement',prog:()=>{const A=S.atk;return!A?'':A.ph==='annonce'?'barge dans '+mmss(A.t):viv()+' robot'+(viv()>1?'s':'')+' · '+A.kills+' détruit'+(A.kills>1?'s':'')},done:()=>S.atkN>=1,lire:()=>`
    <p>${S.atk&&S.atk.ph==='annonce'?'La barge arrive dans '+mmss(S.atk.t)+'.':'La barge est là !'} Si un saboteur atteint une éolienne ou la centrale, il la met <b>en panne</b> : elle s'arrête. Une fois la zone sûre, les <b>drones du hangar</b> viendront la réparer.</p>
    <p>Un deuxième canon, ou plus de munitions, ne seraient pas de trop. Les vitesses ×2 et ×4 sont en haut à droite.</p>`},
  {id:'site',t:'10. Le site de lancement',ouvre:'*',k:()=>siteLoin()?'depot':'asm1',at:()=>siteLoin()?'hangar2':'site',obj:'Livrer le satellite au site de lancement',
    prog:()=>Object.entries(siteNeed()).map(([r,q])=>Math.min(q,Math.floor(S.site.have[r]||0))+'/'+q+' '+rn(r)).join(' · '),done:()=>S.site.ph!=='charge',lire:()=>`
    <p>${S.atk?'Attaque repoussée : '+S.atk.kills+' saboteur'+(S.atk.kills>1?'s':'')+' détruit'+(S.atk.kills>1?'s':'')+'. ':''}Cap sur la fusée ! Le <b>site de lancement</b> attend le premier satellite : <b>20 plaques, 20 béton et 20 lingots</b>, livrés par tapis dans ses <b>trémies</b> (ses cinq trappes, côté ouest et sur les côtés).</p>
    <p>Les <b>plaques</b> : une assembleuse I réglée sur « Plaques de fer » (dans sa fiche) fait 2 plaques avec 3 lingots.</p>
    ${siteLoin()?'<p>Le site est sur le <b>cap est</b>, loin de ton usine : chaque hangar ne bâtit qu\'à '+DRN.range+' cases. Pose des <b>hangars en chaîne</b> vers le site (la balise montre le suivant) : leurs drones bâtiront sur tout le chemin, et le stock reste commun. Ensuite, un long tapis, une petite usine près du site… ou des <b>tours logistiques</b> (recherche) : une en offre près de l\'usine, une en demande près du site, et leurs vaisseaux font la navette.</p>':''}
    <p class="small">Le menu de construction est maintenant complet.</p>`},
  {id:'lance',t:'11. Le lancement',ouvre:'*',at:'site',obj:'Lancer le satellite',prog:()=>S.site.ph==='pret'?'bouton « Lancer » en haut':S.site.ph==='compte'?'T − '+Math.ceil(S.site.t)+' s':'décollage !',done:()=>S.site.ph==='fait',lire:()=>`
    <p>Tout est à bord. Appuie sur <b>Lancer le satellite</b>, en haut au centre (ou dans la fiche du site). Compte à rebours de 10 secondes.</p>
    <p><b>Attention</b> : un lancement fait un bruit énorme. Toute l'île va l'entendre.</p>`},
  {id:'orbite',t:'Le satellite est en orbite',ouvre:'*',but:'Continuer',obj:'Repousser la grosse attaque',go:()=>{if(S.atkN<2&&(!S.atk||S.atk.ph==='fini'))startAtk('Grosse attaque',IL?[{x:IL.ATK2[0],n:5},{x:IL.ATK2[1],n:6}]:[{x:74,n:5},{x:232,n:6}],7,90)},
    prog:()=>{const A=S.atk;return!A?'':A.ph==='annonce'?'arrivée dans '+mmss(A.t):A.ph==='fini'?'repoussée':viv()+' robot'+(viv()>1?'s':'')+' · '+A.kills+' détruit'+(A.kills>1?'s':'')},done:()=>S.atkN>=2,lire:()=>`
    <p>Le <b>satellite d'observation</b> est en orbite. La <b>mini-carte</b> s'allume en bas à droite : toute l'île, tes chantiers, et les machines dès qu'elles approchent. Un clic dessus y emmène la caméra.</p>
    <p>Le lancement ouvre aussi une nouvelle <b>portion de l'arbre de recherche</b> : hangars à longue portée, canons rayés, éoliennes profilées… Le prochain lancement, le satellite d'alerte, annoncera les attaques plus tôt.</p>
    <p class="tuobj"><b>Le grondement du décollage a porté loin.</b> Le radar capte une <b>grosse attaque</b> : deux barges de saboteurs et des <b>pillards volants</b> qui viennent voler le stock des hangars. Arrivée dans <b>1 min 30</b>.</p>`},
  {id:'fin',t:'La suite',ouvre:'*',but:'Continuer à jouer',done:()=>false,lire:()=>`
    <p>${S.atk?'Grosse attaque repoussée : '+S.atk.kills+' saboteur'+(S.atk.kills>1?'s':'')+' et '+(S.raid?0:S.atk.air)+' pillards au tapis. ':''}Fin du tutoriel : tu connais le hangar et ses drones, l'usine, la recherche, la défense et le site de lancement.</p>
    <p>La suite : le satellite d'alerte (étape 2), les frappes orbitales (3 et 4), le pas de tir solaire qui lance en continu (5), puis la fusée du départ (6). Chaque lancement ouvre une portion de l'arbre de recherche.</p>
    <p class="small">Tu peux continuer à bâtir librement.</p>`});
  // retour du 14/12 : pour les essais, partir directement de l'usine du tutoriel (étapes 1 à 7 bâties d'un coup), puis reprendre à l'attaque
  tuLire=(f=>function(i){f(i);if(i!==0)return;const a=document.querySelector('#mbox .acts');if(!a||$('#tuusine'))return;
    const b=document.createElement('button');b.id='tuusine';b.textContent='Usine du tutoriel déjà bâtie';b.title='Commencer avec tout ce que le tutoriel fait construire, jusqu\'au canon chargé, puis reprendre à l\'attaque';
    a.insertBefore(b,a.firstChild.nextSibling);b.onclick=()=>{audioInit();closeModal();const n=usineTuto();S.paused=false;toast('Usine du tutoriel bâtie : '+n+' bâtiments et tapis.','ok');tuLire(TUS.findIndex(u=>u.id==='radar'))}
    // retour du 15/12 : une grande usine sur toute la carte, pour voir la charge (images/s dans F9)
    const g=document.createElement('button');g.id='tugrande';g.textContent='Grande usine (essai de charge)';g.title='L\'usine du tutoriel, plus des foreuses, fonderies, assembleuses, cimenteries, centrales, éoliennes et hangars sur les gisements de toute la carte';
    b.after(g);g.onclick=()=>{audioInit();closeModal();const n=usineTuto()+grandeUsine();S.paused=false;toast('Grande usine bâtie : '+n+' bâtiments et tapis. F9 pour mesurer.','ok');tuLire(TUS.findIndex(u=>u.id==='radar'))}})(tuLire);
}
// bâtit d'un coup ce que les étapes 1 à 7 font poser, aux places que la balise aurait conseillées ; renvoie le nombre d'objets posés
function usineTuto(){const n0=S.b.length;S.fz.free=true;
  try{
    const P=(k,spot,d=0)=>{if(!spot)return null;const b=placeRaw(k,spot[0],spot[1],d,true,true);if(!b)console.warn('usine du tuto : pas de place pour',k);return b};
    const link=(a,b)=>{if(!a||!b)return;for(const o of a.P.outs){const p=route(o.x,o.y,o.d,goalIn(b),{clear:true});
      if(p){for(const[x,y,d]of p){const c=cell(x,y);if(c.t==='foret'||c.t==='roche'){c.t='herbe';S.mapv++}placeRaw('belt',x,y,d,true,true)}return}}console.warn('usine du tuto : pas d\'itinéraire',a.k,'→',b.k)};
    const h=P('depot',tuSpot('hangar'));if(!h)return 0;premierHangar(h);
    const saw=P('saw',tuSpot('saw'));link(saw,h);
    const dF=P('drill',tuSpot('fer'));
    for(let i=0;i<3;i++)P('wind',tuSpot('wind'));
    const sm=P('smelter',tuSpot('smelter'));link(dF,sm);link(sm,h);
    const dC=P('drill',tuSpot('calc')),cim=P('cim',tuSpot('cim'));link(dC,cim);link(cim,h);
    const gb=P('genb',tuSpot('genb')),sw2=P('saw',tuSpot('saw2'));link(sw2,gb);if(gb){gb.inv.bois=6;gb.fuel=10}
    // les munitions : une deuxième fonderie (une foreuse de fer en nourrit deux) envoie ses lingots à l'assembleuse, puis au canon
    const sm2=dF&&P('smelter',findSpot('smelter',dF.x+dF.fw+4,dF.y-6,14));
    const pa=sm2&&findSpot('asm1',sm2.x+sm2.fw+3,sm2.y,12),as=pa&&P('asm1',pa);
    if(dF&&sm2){const dF2=P('drill',findSpot('drill',dF.x,dF.y,10));link(dF2||dF,sm2)}link(sm2,as);
    const ca=P('canon',tuSpot('canon'));link(as,ca);if(ca)ca.ammo=4;
    // le courant : des poteaux depuis le réseau le plus proche jusqu'à chaque machine
    const nodes=S.b.filter(b=>b.k==='wind'||b.k==='gen'||b.k==='genb').map(b=>{const c=ctr(b);return[c.x,c.y]});
    for(const m of S.b.filter(b=>(isMach(b)||b.k==='cim')&&b.k!=='saw'&&b.k!=='gen'&&b.k!=='genb')){const c=ctr(m);let q=nodes[0];if(!q)break;
      for(const r of nodes)if(Math.hypot(r[0]-c.x,r[1]-c.y)<Math.hypot(q[0]-c.x,q[1]-c.y))q=r;
      if(Math.hypot(q[0]-c.x,q[1]-c.y)<6)continue;
      for(const[x,y,ok]of polePath(q[0],q[1],m.x-1,m.y-1))if(ok&&!nodes.some(r=>Math.hypot(r[0]-x,r[1]-y)<5)&&placeRaw('pole',x,y,0,true,true))nodes.push([x,y])}
    // les étapes faites comptent comme livrées
    S.recu=Object.assign(S.recu||{},{bois:5,lingot:5,beton:5,charbon:10});
  }finally{S.fz.free=false}
  S.ver++;S.mapv++;S.ghv++;try{buildTools()}catch(e){}return S.b.length-n0}

// essai de charge (15/12) : sur chaque gisement de la carte, un hangar, des foreuses, leurs usines, des éoliennes et les poteaux ;
// fer → fonderies → assembleuse → hangar ; cuivre → fonderie → hangar ; calcaire → cimenterie → hangar ; charbon → centrale
function grandeUsine(){const n0=S.b.length;S.fz.free=true;S.tech.cuivre=true;
  try{
    const P=(k,spot,d=0)=>spot?placeRaw(k,spot[0],spot[1],d,true,true):null;
    const link=(a,b)=>{if(!a||!b)return;for(const o of a.P.outs){const p=route(o.x,o.y,o.d,goalIn(b),{clear:true});
      if(p){for(const[x,y,d]of p){const c=cell(x,y);if(c.t==='foret'||c.t==='roche'){c.t='herbe';S.mapv++}placeRaw('belt',x,y,d,true,true)}return true}}return false};
    for(const[t,gx,gy,gr]of BLOBS){if(!['fer','cuivre','charbon','calcaire'].includes(t))continue;
      // le gisement de départ est déjà exploité par l'usine du tutoriel : on garde les autres
      if(S.b.some(b=>b.k==='drill'&&Math.hypot(b.x-gx,b.y-gy)<gr+4))continue;
      const R=Math.ceil(gr)+3,dr=[];for(let i=0;i<3;i++){const d=P('drill',findSpot('drill',gx-2,gy-2,R));if(d)dr.push(d)}if(!dr.length)continue;
      const ox=gx+gr+7,h=P('depot',findSpot('depot',ox,gy-2,14));
      const machines=[];
      // une centrale par gisement de charbon ; le reste du charbon part au hangar
      if(t==='charbon'){const g=P('gen',findSpot('gen',dr[0].x+6,dr[0].y,10));if(g){g.inv.charbon=6;g.fuel=10;machines.push(g)}
        dr.forEach((d,i)=>{(i===0&&link(d,g))||link(d,h)})}
      else{const k=t==='calcaire'?'cim':'smelter',us=[];
        for(const d of dr){const u=P(k,findSpot(k,d.x+d.fw+4,d.y,10));if(u&&link(d,u)){us.push(u);machines.push(u)}else link(d,h)}
        let as=null;if(t==='fer'&&us.length>=2){as=P('asm1',findSpot('asm1',us[0].x+us[0].fw+5,us[0].y,12));if(as){machines.push(as);link(as,h)}}
        us.forEach((u,i)=>{(as&&i<2&&link(u,as))||link(u,h)})}
      for(let i=0;i<3;i++)P('wind',findSpot('wind',gx,gy-gr-6,12));
      // le courant : des poteaux depuis l'éolienne la plus proche
      const nodes=S.b.filter(b=>b.k==='wind'||b.k==='gen').map(b=>{const c=ctr(b);return[c.x,c.y]});
      for(const m of machines.concat(dr)){if(m.k==='gen')continue;const c=ctr(m);let q=nodes[0];for(const r of nodes)if(Math.hypot(r[0]-c.x,r[1]-c.y)<Math.hypot(q[0]-c.x,q[1]-c.y))q=r;
        if(!q||Math.hypot(q[0]-c.x,q[1]-c.y)<6)continue;
        if(Math.hypot(q[0]-c.x,q[1]-c.y)>40){const w=P('wind',findSpot('wind',m.x-4,m.y-4,10));if(w){const cw=ctr(w);nodes.push([cw.x,cw.y]);q=[cw.x,cw.y]}}// pas de poteaux à travers l'île
        for(const[x,y,ok]of polePath(q[0],q[1],m.x-1,m.y-1))if(ok&&!nodes.some(r=>Math.hypot(r[0]-x,r[1]-y)<5)&&placeRaw('pole',x,y,0,true,true))nodes.push([x,y])}}
    // 15/12 : tout ce qui a été bâti doit être à portée d'un hangar ; sinon un hangar de plus à côté
    const sans=new Set();
    for(let k=0;k<60;k++){const o=S.b.find(b=>b.k!=='depot'&&!sans.has(b)&&!inRange(ctr(b).x,ctr(b).y));if(!o)break;const c=ctr(o);
      if(!P('depot',findSpot('depot',Math.round(c.x)-2,Math.round(c.y)-2,20))){console.warn('grande usine : pas de hangar possible près de',o.k);sans.add(o)}}
  }catch(e){console.error('grande usine',e)}finally{S.fz.free=false}
  S.ver++;S.mapv++;S.ghv++;try{buildTools()}catch(e){}return S.b.length-n0}

/* ---------- styles ---------- */
if(FUSEE){const st=document.createElement('style');st.textContent=`
.goal.fz>.row,.goal.fz>.seas,.goal.fz>#ctr{display:none}
#fzg{display:grid;gap:6px}
.fzst{display:grid;grid-template-columns:repeat(6,1fr);gap:3px}
.fzst i{position:relative;height:17px;border-radius:3px;background:rgba(255,255,255,.07);overflow:hidden;font-style:normal}
.fzst i b{position:absolute;inset:0 auto 0 0;background:rgba(242,180,49,.55)}.fzst i.ok b{background:rgba(143,220,154,.55)}
.fzst i span{position:relative;display:block;font-size:10.5px;line-height:17px;text-align:center;color:var(--mu);white-space:nowrap;overflow:hidden}
.fzst i.on span{color:var(--ink);font-weight:700}.fzst i.ok span{color:#1d2a1f;font-weight:700}
.fzc{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#fzGo{margin-left:auto;padding:5px 14px;font-weight:700;animation:fzP 1.2s ease-in-out infinite}
@keyframes fzP{0%,100%{box-shadow:0 0 0 0 rgba(242,180,49,0)}50%{box-shadow:0 0 0 4px rgba(242,180,49,.55)}}
#fzmini{position:fixed;right:12px;bottom:12px;width:316px;padding:7px 8px 8px;z-index:4}
#fzmini .h{display:flex;justify-content:space-between;font-size:11.5px;color:var(--mu);margin:0 2px 5px}#fzmini .h b{color:var(--ac);text-transform:uppercase;letter-spacing:.6px;font-size:11px}
#fzmini canvas{display:block;width:300px;height:auto;border-radius:3px;image-rendering:pixelated;cursor:crosshair}
#insp{max-height:calc(100vh - 400px)!important}
#bilan{bottom:190px!important}`;document.head.appendChild(st)}

/* ---------- 3D : le hangar, le site de lancement et sa fusée, les plans, les drones, les saboteurs et leurs barges ---------- */
const FZV={};
const FZLIN=m=>{m.color.convertSRGBToLinear();if(m.emissive)m.emissive.convertSRGBToLinear();return m};// couleurs données en hexadécimal : comme mat(), passer en linéaire// références vers des pièces des modèles (fusée, pour les effets)
const FZHOOK={
  models(MODEL,H){const{T,M,mat,add,box,cyl,obox,beam,pipe,slab,lamp,glow,winX,ladder,acUnit,vent}=H;this.MODEL=MODEL;
    const txt=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
    const hz=mat('#e2ad2b',{roughness:.55}),wh=mat('#eef0ef',{roughness:.42,metalness:.08}),blk=mat('#1d2024',{roughness:.55}),stl=mat('#8a939b',{roughness:.42,metalness:.6}),
      red=mat('#b8412d',{roughness:.55,metalness:.25}),cz=mat('#8f8b82',{roughness:.95}),asph=mat('#3b3e42',{roughness:.95});
    /* le hangar de stockage : entrepôt à toit plat, deux portes roulantes (l'une à demi levée, éclairée), trois aires de drones sur le toit,
       mât d'antennes à parabole, manche à air, projecteurs ; le numéro peint sur le bandeau */
    MODEL.depot=(g,b)=>{const B=.16;slab(g,8,8,mat('#8f8e88',{roughness:.95}));
      const wall=mat('#d3d6d4',{roughness:.62,metalness:.12}),blue=mat('#2f5f86',{roughness:.5,metalness:.3}),warm=mat('#ffcf8a',{emissive:'#ffb055',emissiveIntensity:1.1,roughness:.6});
      box(6.32,.32,6.12,-.2,B,0,M.concD,g);box(6.2,3.0,6.0,-.2,B+.3,0,wall,g);
      box(6.34,.44,6.14,-.2,B+3.0,0,blue,g);box(6.38,.06,6.18,-.2,B+3.44,0,M.steelD,g);box(5.9,.06,5.7,-.2,B+3.32,0,asph,g);
      for(const x of[-3.3,-1.75,-.2,1.35,2.9])for(const z of[-3.03,3.03])box(.16,3.0,.1,x,B+.3,z,M.steelD,g);
      for(const z of[-3.03,3.03])winX(g,-.2,B+2.05,z,5.0,.55);
      box(.5,.02,5.4,3.15,B,0,hz,g);for(let i=0;i<7;i++)box(.5,.022,.32,3.15,B,-2.4+i*.8,blk,g);
      [-1.5,1.5].forEach((zc,k)=>{[-1.07,1.07].forEach(o=>box(.12,2.55,.14,2.96,B+.3,zc+o,hz,g));box(.14,.18,2.28,2.96,B+2.75,zc,hz,g);
        if(k===0){box(.06,2.45,2.0,2.93,B+.3,zc,M.door,g);for(let i=0;i<6;i++)box(.08,.035,2.0,2.96,B+.55+i*.38,zc,M.steelD,g)}
        else{box(.06,1.05,2.0,2.93,B+1.7,zc,M.door,g);for(let i=0;i<3;i++)box(.08,.035,2.0,2.96,B+1.85+i*.3,zc,M.steelD,g);box(.04,1.4,1.95,2.86,B+.3,zc,warm,g);
          H.crate(g,2.45,B+.3,zc-.45,.62,.42,.62);H.crate(g,2.45,B+.72,zc-.45,.55,.36,.55,M.blue);H.crate(g,2.5,B+.3,zc+.4,.6,.5,.6)}});
      const no=b.hno||1,sg=new T.Mesh(new T.PlaneGeometry(3.4,.34).rotateY(Math.PI/2),new T.MeshBasicMaterial({map:txt(512,52,(x,w,h)=>{x.fillStyle='#2f5f86';x.fillRect(0,0,w,h);x.fillStyle='#ffffff';x.font='800 38px Outfit, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('HANGAR '+no,w/2,h/2+2);
        x.fillStyle='#e2ad2b';[[40],[w-40]].forEach(([cx])=>{for(let i=0;i<3;i++){x.beginPath();x.moveTo(cx-18+i*11,8);x.lineTo(cx-10+i*11,h/2);x.lineTo(cx-18+i*11,h-8);x.lineTo(cx-13+i*11,h-8);x.lineTo(cx-5+i*11,h/2);x.lineTo(cx-13+i*11,8);x.fill()}})})}));
      sg.position.set(2.985,B+3.22,0);g.add(sg);
      box(.06,1.7,.85,-3.34,B+.3,1.7,M.door,g);box(.5,.06,1.0,-3.55,B+2.1,1.7,M.steelD,g);ladder(g,-3.4,-2.1,B+.3,B+3.5);
      acUnit(g,-2.65,B+3.38,2.25);vent(g,2.2,B+3.38,2.35);vent(g,2.2,B+3.38,.4);lamp(g,2.5,2.7,1.0,B+3.38);lamp(g,2.5,-2.7,1.0,B+3.38);
      const padM=mat('#2c2f33',{roughness:.9}),lights=[];
      PADS.forEach(([px,pz])=>{cyl(.98,.03,px,ROOFY-.03,pz,padM,g,28);const r=add(new T.TorusGeometry(.8,.045,6,36),hz,px,ROOFY+.012,pz,g);r.rotation.x=Math.PI/2;
        box(.09,.012,.62,px-.2,ROOFY,pz,M.white,g);box(.09,.012,.62,px+.2,ROOFY,pz,M.white,g);box(.32,.012,.09,px,ROOFY,pz,M.white,g);
        const lm=FZLIN(new T.MeshStandardMaterial({color:0x6fe0ff,emissive:0x2ec8ff,emissiveIntensity:1.2}));const L=[];for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4,s=add(new T.SphereGeometry(.055,8,6),lm,px+Math.cos(a)*.93,ROOFY+.03,pz+Math.sin(a)*.93,g);s.userData.dyn=1;L.push(s)}lights.push(lm)});
      // mât d'antennes : parabole qui balaie le ciel, feu rouge
      cyl(.06,3.0,-2.9,ROOFY,-2.55,M.steelD,g,8);[.8,1.6,2.4].forEach(h=>box(.5,.04,.04,-2.9,ROOFY+h,-2.55,M.steelD,g));
      const dg=new T.Group();dg.position.set(-2.9,ROOFY+2.7,-2.55);dg.userData.dyn=1;g.add(dg);const dish=add(new T.SphereGeometry(.5,16,8,0,Math.PI*2,0,Math.PI/2.8),mat('#f1f2f0',{roughness:.4,side:2}),.12,0,0,dg);dish.rotation.z=-1.25;
      add(new T.CylinderGeometry(.03,.03,.5,6),M.steelD,.42,.12,0,dg).rotation.z=-1.25;
      const bea=add(new T.SphereGeometry(.07,8,6),FZLIN(new T.MeshStandardMaterial({color:0xff3b2a,emissive:0xff2010,emissiveIntensity:1.5})),-2.9,ROOFY+3.05,-2.55,g);bea.userData.dyn=1;
      // manche à air
      cyl(.035,1.7,2.3,ROOFY,-2.6,M.steelD,g,6);const sk=new T.Group();sk.position.set(2.3,ROOFY+1.6,-2.6);sk.userData.dyn=1;g.add(sk);
      for(let i=0;i<4;i++){const c=add(new T.CylinderGeometry(.13-i*.022,.15-i*.022,.22,10,1,true),mat(i%2?'#f2f2ee':'#e2682a',{roughness:.6,side:2}),.12+i*.22,0,0,sk);c.rotation.z=Math.PI/2}
      return{anim(dt,t){const away=S.cd?S.cd.filter(d=>d.h===b.id&&d.st!=='dock').length:0;lights.forEach((m,i)=>m.emissiveIntensity=away?(.4+1.4*((t*2+i*.33)%1<.5)):1.1);
        dg.rotation.y=t*.35;bea.material.emissiveIntensity=(t%1.6)<.2?2.2:.15;const w=typeof windF==='function'?windF():.6;sk.rotation.y=-.6+.25*Math.sin(t*.7);sk.rotation.z=-.5+w*.42+.05*Math.sin(t*3.1)}}};

    /* le site de lancement : dalle, trémies et tapis vers le hall d'assemblage, pas de tir et carneau des flammes, tour de lancement en treillis
       (bras de service, ascenseur, grue), fusée qui se monte à mesure que les pièces arrivent, sphères d'ergols, bunker de contrôle, projecteurs */
    MODEL.site=(g,b)=>{const B=.16,PY=B+1.12,RX=4,RZ=-.5;slab(g,20,18,mat('#aaa8a1',{roughness:.95}));
      const ring=add(new T.TorusGeometry(4.3,.09,4,64),hz,RX,B+.012,RZ,g);ring.rotation.x=Math.PI/2;
      for(let i=0;i<9;i++)box(.9,.02,.22,-1.5+i*1.15,B,-8.35,i%2?blk:hz,g);
      const paint=new T.Mesh(new T.PlaneGeometry(4,1.5).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,map:txt(400,150,(x,w,h)=>{x.fillStyle='rgba(255,255,255,.85)';x.font='900 120px Outfit, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('01',w/2,h/2+6)})}));
      paint.position.set(-.4,B+.015,-6.3);g.add(paint);
      // trémies (une par trappe) et petits tapis jusqu'au hall
      const hop=(x,z,ry,len)=>{const h=new T.Group();h.position.set(x,0,z);h.rotation.y=ry;g.add(h);
        [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].forEach(([a,c])=>box(.1,1.25,.1,a,B,c,M.steelD,h));box(1.15,.1,1.15,0,B+1.15,0,M.steelD,h);
        const f=add(new T.CylinderGeometry(.82,.24,.85,4,1,true),mat('#b9c0c6',{roughness:.45,metalness:.55,side:2}),0,B+1.7,0,h);f.rotation.y=Math.PI/4;
        box(1.18,.08,1.18,0,B+2.1,0,hz,h);box(len,.12,.5,len/2+.35,B+.85,0,M.dark,h);box(len,.06,.56,len/2+.35,B+.97,0,M.belt,h);for(let i=.6;i<len;i+=1.2)box(.08,.85,.4,i+.35,B,0,M.steelD,h)};
      [-4.5,.5,4.5].forEach(z=>hop(-8.7,z,0,.9));hop(-4.5,7.9,Math.PI/2,3.4);hop(-4.5,-7.9,-Math.PI/2,1.6);
      // hall d'assemblage
      const hx=-4.8,hzc=-.9;box(4.8,8.4,9,hx,B,hzc,M.cladL,g);box(5.0,.25,9.2,hx,B+8.4,hzc,M.steelD,g);box(4.9,.9,9.1,hx,B,hzc,M.concD,g);
      for(let i=0;i<4;i++)H.vent(g,hx-1.4+i*.95,B+8.65,hzc+2.8);acUnit(g,hx+.8,B+8.65,hzc-2.5);
      box(.1,7.6,2.9,-2.36,B+.2,RZ,blue2(),g);for(let i=0;i<10;i++)box(.12,.05,2.9,-2.32,B+.6+i*.72,RZ,M.steelD,g);[-1.55,1.55].forEach(o=>box(.2,8.0,.24,-2.34,B,RZ+o,hz,g));box(.2,.3,3.34,-2.34,B+7.95,RZ,hz,g);
      for(const z of[3.62,-5.42])winX(g,hx,B+6.6,z,4.0,.7);
      const emb=new T.Mesh(new T.PlaneGeometry(3,3),new T.MeshBasicMaterial({transparent:true,map:txt(256,256,(x,w,h)=>{x.fillStyle='#16324a';x.beginPath();x.arc(128,128,120,0,7);x.fill();x.lineWidth=8;x.strokeStyle='#e2ad2b';x.stroke();
        x.fillStyle='#ffffff';x.beginPath();x.moveTo(128,40);x.quadraticCurveTo(162,82,154,168);x.lineTo(102,168);x.quadraticCurveTo(94,82,128,40);x.fill();x.fillStyle='#e2ad2b';x.beginPath();x.moveTo(108,172);x.lineTo(128,226);x.lineTo(148,172);x.fill();
        x.fillStyle='#ffffff';x.beginPath();x.moveTo(102,140);x.lineTo(80,178);x.lineTo(104,168);x.fill();x.beginPath();x.moveTo(154,140);x.lineTo(176,178);x.lineTo(152,168);x.fill()})}));
      emb.position.set(hx,B+4.6,3.62);g.add(emb);
      // rails du hall au pas de tir
      [-.7,.7].forEach(o=>box(4.4,.07,.12,-.2,B,RZ+o,stl,g));for(let i=0;i<9;i++)box(.18,.05,1.8,-2.1+i*.5,B,RZ,M.brown,g);
      // pas de tir et carneau
      cyl(3.0,.95,RX,B,RZ,cz,g,8);cyl(2.55,.17,RX,B+.95,RZ,stl,g,28);cyl(1.08,.02,RX,PY,RZ,blk,g,24);
      for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;box(.42,.42,.26,RX+Math.cos(a)*1.32,PY,RZ+Math.sin(a)*1.32,M.steelD,g).rotation.y=-a}
      H.rail(g,RX-2.4,RZ-1.2,RX-2.4,RZ+1.2,PY,hz);
      box(6.2,.03,2.3,RX+5.6,B,RZ,blk,g);[-1.3,1.3].forEach(o=>box(6.2,.55,.3,RX+5.6,B,RZ+o,cz,g));obox([RX+2.6,B,RZ],[RX+4.6,B+.6,RZ],2.3,.12,M.steelD,g);
      // tour de lancement en treillis
      const TX=RX,TZ=RZ-3.95,HT=20.5,s2=1.1,C4=[[-s2,-s2],[s2,-s2],[s2,s2],[-s2,s2]];
      C4.forEach(([a,c])=>box(.2,HT,.2,TX+a,B,TZ+c,red,g));
      for(let y=B;y<B+HT-.1;y+=2.05){for(let k=0;k<4;k++){const[a1,c1]=C4[k],[a2,c2]=C4[(k+1)%4];obox([TX+a1,y,TZ+c1],[TX+a2,y,TZ+c2],.09,.09,red,g);
          const up=Math.min(y+2.05,B+HT);(Math.round(y/2.05)%2?obox([TX+a1,y,TZ+c1],[TX+a2,up,TZ+c2],.06,.06,red,g):obox([TX+a2,y,TZ+c2],[TX+a1,up,TZ+c1],.06,.06,red,g))}}
      for(let y=B+4.1;y<B+HT;y+=4.1)box(2.6,.08,2.6,TX,y,TZ,mat('#6d757c',{roughness:.6,metalness:.5}),g);
      box(2.7,.3,2.7,TX,B+HT,TZ,M.steelD,g);cyl(.05,4.2,TX+.9,B+HT+.3,TZ+.9,M.steelD,g,6);
      const tb=add(new T.SphereGeometry(.09,8,6),FZLIN(new T.MeshStandardMaterial({color:0xff3b2a,emissive:0xff2010,emissiveIntensity:1.5})),TX+.9,B+HT+4.5,TZ+.9,g);tb.userData.dyn=1;
      const el=new T.Group();el.userData.dyn=1;g.add(el);box(.72,1.15,.72,0,0,0,mat('#e9e3cf',{roughness:.5}),el);box(.76,.08,.76,0,1.15,0,hz,el);el.position.set(TX-s2-.5,PY+2,TZ);
      const arms=[7.2,11.8,15.4].map((h,i)=>{const a=new T.Group();a.position.set(TX,PY+h,TZ+s2);a.userData.dyn=1;g.add(a);const L=2.85-1.0-(i===2?0:0);
        [[-.25,0],[.25,0],[-.25,.4],[.25,.4]].forEach(([x,y])=>box(.07,.07,L,x,y,L/2,stl,a));for(let z=.3;z<L;z+=.55){box(.55,.05,.05,0,0,z,stl,a);box(.05,.45,.05,(z*2|0)%2?-.25:.25,0,z,stl,a)}
        box(.8,.6,.22,0,-.1,L,wh,a);box(.86,.08,.26,0,.5,L,hz,a);return a});
      const cr=new T.Group();cr.position.set(TX,B+HT+.3,TZ);cr.userData.dyn=1;g.add(cr);box(.6,.7,.6,0,0,0,hz,cr);box(.4,.3,.5,.45,.25,0,mat('#1e2b36',{roughness:.2,metalness:.6}),cr);
      obox([0,.7,0],[-7.5,.85,0],.22,.32,hz,cr);obox([0,.7,0],[2.4,.75,0],.22,.32,hz,cr);box(1.0,.7,.7,2.4,.35,0,cz,cr);obox([0,2.3,0],[-7.5,.95,0],.03,.03,M.steelD,cr);obox([0,2.3,0],[2.4,.95,0],.03,.03,M.steelD,cr);box(.12,1.6,.12,0,.7,0,hz,cr);
      const hook=box(.05,3,.05,-6.2,-2.1,0,M.steelD,cr);box(.3,.25,.3,-6.2,-2.35,0,hz,cr);
      // la fusée, pièce par pièce
      const rk=new T.Group();rk.position.set(RX,PY,RZ);rk.userData.dyn=1;g.add(rk);const parts=[];const part=()=>{const p=new T.Group();rk.add(p);p.userData.s=0;p.visible=false;parts.push(p);return p};
      const nz=mat('#3a3e44',{roughness:.35,metalness:.85,side:2});
      let p=part();cyl(1.0,.25,0,0,0,blk,p,28);add(new T.CylinderGeometry(1.0,1.12,1.0,28),wh,0,.75,0,p);
      [[0,0],[.48,0],[-.24,.42],[-.24,-.42]].forEach(([x,z],i)=>{if(!i)return;add(new T.CylinderGeometry(.2,.36,.62,16,1,true),nz,x,-.25,z,p)});add(new T.CylinderGeometry(.2,.36,.62,16,1,true),nz,0,-.25,0,p);
      for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4,f=box(.07,1.35,.75,Math.cos(a)*1.1,0,Math.sin(a)*1.1,wh,p);f.rotation.y=-a;box(.075,.35,.76,Math.cos(a)*1.1,1.0,Math.sin(a)*1.1,blk,p).rotation.y=-a}
      p=part();cyl(1.0,4.5,0,1.25,0,wh,p,32);cyl(1.012,.38,0,1.25,0,blk,p,32);for(let k=0;k<4;k++){const a=k*Math.PI/2;box(.04,1.6,.75,Math.cos(a)*1.0,3.4,Math.sin(a)*1.0,blk,p).rotation.y=-a}
      p=part();cyl(1.0,4.0,0,5.75,0,wh,p,32);box(.14,4.0,.14,1.0,5.75,0,mat('#d9dcdc',{roughness:.5}),p);box(.03,.42,.62,-1.0,8.6,0,mat('#c8402e',{roughness:.5}),p);box(.035,.2,.62,-1.0,8.6,0,M.white,p);
      p=part();cyl(1.0,.9,0,9.75,0,mat('#2a2e33',{roughness:.6,metalness:.3}),p,32);for(let i=0;i<4;i++)cyl(1.02,.04,0,9.85+i*.22,0,M.steelD,p,32);
      p=part();cyl(.95,3.0,0,10.65,0,wh,p,32);cyl(.962,.22,0,12.9,0,blk,p,32);
      p=part();cyl(1.0,1.3,0,13.65,0,wh,p,32);{const pts=[];for(let i=0;i<=12;i++){const f=i/12;pts.push(new T.Vector2(Math.max(.03,1.0*Math.sqrt(1-f*f*.98)),f*2.3))}add(new T.LatheGeometry(pts,32),wh,0,14.95,0,p)}
      box(.03,3.5,.06,1.0,13.7,0,blk,p);
      // les flammes (le décollage)
      const fm1=new T.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),fm2=new T.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false});
      const fl=new T.Group();fl.visible=false;rk.add(fl);const f1=add(new T.ConeGeometry(.95,7,20,1,true),fm1,0,-4,0,fl,false);f1.rotation.x=Math.PI;const f2=add(new T.ConeGeometry(.5,3.6,16,1,true),fm2,0,-2.3,0,fl,false);f2.rotation.x=Math.PI;
      // sphères d'ergols et conduites
      [[8.2,6.7,'#3f7fb6'],[5.0,7.0,'#d8682a']].forEach(([x,z,c])=>{[[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]].forEach(([a,o])=>box(.13,1.45,.13,x+a,B,z+o,M.steelD,g));
        add(new T.SphereGeometry(1.25,24,16),M.tank,x,B+2.6,z,g);cyl(1.27,.18,x,B+2.5,z,mat(c,{roughness:.5}),g,24);H.ladder(g,x-1.3,z,B,B+3.6);
        pipe([[x,B+1.3,z-1.1],[x,B+.5,z-1.6],[x,B+.5,2.4],[RX+(x>6?1.4:-.6),B+.5,2.4],[RX+(x>6?1.4:-.6),B+.5,RZ+2.6]],.11,M.pipeG,g)});
      // bunker de contrôle
      box(4.2,1.55,2.6,-.5,B,6.65,cz,g);obox([-2.6,B+1.55,5.35],[-2.6,B+2.0,6.65],4.2,.12,cz,g);box(4.4,.45,1.4,-.5,B+1.55,7.3,cz,g);
      box(3.0,.2,.05,-.5,B+1.05,5.33,mat('#7ad7ff',{emissive:'#3ab8ff',emissiveIntensity:1.1,roughness:.3}),g);box(.8,1.1,.06,1.15,B,5.33,M.door,g);
      const ad=new T.Group();ad.position.set(-1.9,B+2.05,7.2);ad.userData.dyn=1;g.add(ad);cyl(.08,.5,0,0,0,M.steelD,ad,8);const d2=add(new T.SphereGeometry(.7,16,8,0,Math.PI*2,0,Math.PI/2.8),mat('#f1f2f0',{roughness:.4,side:2}),0,.9,0,ad);d2.rotation.z=-.9;
      // projecteurs
      const lgt=mat('#fff6d8',{emissive:'#fff1c0',emissiveIntensity:1.6});
      [[.6,-7.8],[9.2,-7.6],[9.3,4.2]].forEach(([x,z])=>{cyl(.1,8,x,B,z,M.steelD,g,8);const hd=new T.Group();hd.position.set(x,B+8,z);hd.rotation.y=-Math.atan2(RZ-z,RX-x);g.add(hd);
        box(.3,.9,1.3,0,-.1,0,M.steelD,hd);[-.4,0,.4].forEach(o=>box(.05,.3,.3,.17,0,o,lgt,hd));glow(hd,.4,.1,0,2.6,0xfff1c0)});
      const V0={g,rk,fl,PY,RX,RZ};FZV.site=V0;
      return{anim(dt,t){FZV.site=V0;const s=S.site;if(!s)return;const ph=s.ph,f=ph==='charge'?siteFrac():ph==='fait'?0:1,th=[.001,.17,.34,.52,.7,.88];
        parts.forEach((q,i)=>{const on=f>=th[i];q.userData.s=clamp(q.userData.s+(on?dt*1.8:-dt*3));q.visible=q.userData.s>.01;q.scale.set(1,Math.max(.01,smooth(q.userData.s)),1)});
        const open=ph==='vol'||(ph==='compte'&&s.t<4);arms.forEach((a,i)=>{const tg=open?1.45:0;a.rotation.y+=(tg-a.rotation.y)*Math.min(1,dt*(1.2+i*.3))});
        el.position.y=PY+2+(ph==='charge'?(Math.sin(t*.32)*.5+.5)*13:0);cr.rotation.y=ph==='charge'&&f<1?-.35+.45*Math.sin(t*.16):cr.rotation.y*.98;hook.scale.y=1+.4*Math.sin(t*.3);
        tb.material.emissiveIntensity=(t%1.4)<.2?2.4:.15;ad.rotation.y=t*.25;
        const fire=(ph==='compte'&&s.t<1.4)||ph==='vol';fl.visible=fire;if(fire){const k=ph==='vol'?Math.min(1.25,.55+s.t*.25):.45;fl.scale.set(1+.08*Math.sin(t*47),k*(1+.12*Math.sin(t*33)),1+.08*Math.cos(t*41))}
        const y=ph==='vol'?.85*Math.pow(s.t,2.15):0,sh=(ph==='compte'&&s.t<1.4)||(ph==='vol'&&s.t<3)?.035:0;
        // 16/12 : bascule douce après 4 s (virage de gravité) ; la caméra cesse de monter vers 6 s et la fusée sort de l'image par le haut
        const pen=ph==='vol'?Math.min(.32,Math.max(0,s.t-4)*.06):0,dx=ph==='vol'?Math.max(0,y-12)*Math.sin(pen)*.55:0;rk.rotation.z=-pen;rk.position.set(RX+dx+(Math.random()-.5)*sh,PY+y,RZ+(Math.random()-.5)*sh);rk.visible=!(ph==='vol'&&y>330)&&ph!=='fait'}}};
    function blue2(){return mat('#2f5f86',{roughness:.5,metalness:.3})}
  },
  init(o){const T=o.T;this.T=T;this.scene=o.scene;this.gm=new Map();this.cdP=[];this.sabP=[];this.bgP=[];this.hpP=[];this.ringP=[];this.mkP=[];
    const sc=o.scene;
    this.holo=new T.MeshBasicMaterial({color:0x1f8fff,transparent:true,opacity:.32,depthWrite:false});this.holo2=new T.MeshBasicMaterial({color:0x35b6ff,transparent:true,opacity:.5,depthWrite:false});
    this.edgeM=new T.LineBasicMaterial({color:0x2fb4ff,transparent:true,opacity:1});
    this.scanM=new T.MeshBasicMaterial({color:0x8fe8ff,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false});
    this.beamM=new T.MeshBasicMaterial({color:0x7fe4ff,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false});
    // plans de tapis (instanciés)
    const ch=document.createElement('canvas');ch.width=ch.height=64;{const x=ch.getContext('2d');x.strokeStyle='#fff';x.lineWidth=11;x.lineCap='round';x.beginPath();x.moveTo(22,14);x.lineTo(42,32);x.lineTo(22,50);x.stroke()}
    this.gb=new T.InstancedMesh(new T.BoxGeometry(.9,.14,.9),this.holo,3000);this.gb.count=0;this.gb.frustumCulled=false;sc.add(this.gb);
    this.gc=new T.InstancedMesh(new T.PlaneGeometry(.7,.7).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(ch),color:0xbff0ff,transparent:true,depthWrite:false}),3000);this.gc.count=0;this.gc.frustumCulled=false;sc.add(this.gc);
    // rayon d'action des hangars
    this.ringG=new T.RingGeometry(DRN.range-.45,DRN.range,160).rotateX(-Math.PI/2);this.diskG=new T.CircleGeometry(DRN.range,120).rotateX(-Math.PI/2);
    this.ringM=new T.MeshBasicMaterial({color:0x5fd4ff,transparent:true,opacity:.7,depthWrite:false});this.diskM=new T.MeshBasicMaterial({color:0x5fd4ff,transparent:true,opacity:.05,depthWrite:false});
    // particules : fumée (normale) et lueurs (additives)
    const pc=document.createElement('canvas');pc.width=pc.height=64;{const x=pc.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64)}
    const ptx=new T.CanvasTexture(pc);this.P=[];
    for(let i=0;i<560;i++){const add=i>=420,s=new T.Sprite(new T.SpriteMaterial({map:ptx,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,fog:!add}));s.visible=false;sc.add(s);this.P.push({s,a:0,add})}
    this.pl=new T.PointLight(0xff9a3c,0,160,1.4);sc.add(this.pl);
    // marqueur de débarquement
    const lc=document.createElement('canvas');lc.width=420;lc.height=80;{const x=lc.getContext('2d');x.fillStyle='rgba(40,8,6,.88)';H_rr(x,4,4,412,72,12);x.fill();x.strokeStyle='#ff5a4a';x.lineWidth=4;x.stroke();x.fillStyle='#ffb3a8';x.font='800 34px Outfit, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('DÉBARQUEMENT',210,43)}
    this.mkTex=new T.CanvasTexture(lc);
    function H_rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}},
  acc(k,v){const a=(this._a||(this._a={}));a[k]=(a[k]||0)+v;const n=Math.floor(a[k]);a[k]-=n;return n},
  spawn(add,x,y,z,o){const p=this.P.find(q=>q.a<=0&&q.add===add);if(!p)return;p.a=1;p.s.visible=true;p.s.position.set(x,y,z);Object.assign(p,{vx:0,vy:1,vz:0,life:2,s0:1,s1:3,op:.7,col:0xffffff,g:0},o);p.s.material.color.set(p.col);p.s.material.rotation=Math.random()*6},
  // un plan : le modèle du bâtiment en hologramme, son contour, le plan de balayage qui monte quand un drone le bâtit
  mkHolo(g){const T=this.T,o=new T.Group(),inner=new T.Group();o.position.set(g.x+g.fw/2,0,g.y+g.fh/2);o.rotation.y=g.k==='wind'?0:-g.d*Math.PI/2;o.add(inner);this.scene.add(o);
    const fake={k:g.k,x:g.x,y:g.y,d:g.d,du:g.du,fw:g.fw,fh:g.fh,id:-g.id,inv:{},out:[],res:'fer',n:12,staff:true,work:false,cov:true,rec:g.rec,ammo:0,fuel:0,hno:nbHang()+1,hw:[],ra:{}};
    try{fake.P=ports(fake);if(this.MODEL[g.k])this.MODEL[g.k](inner,fake)}catch(e){}
    inner.traverse(m=>{if(m.isMesh){m.material=this.holo;m.castShadow=m.receiveShadow=false}else if(m.isSprite||m.isLine||m.isPoints)m.visible=false});
    const bx=new T.Box3().setFromObject(inner),h=Math.max(1,isFinite(bx.max.y)?bx.max.y:3);GH_H[g.k]=h;
    const w=K[g.k].w,d=K[g.k].h,e=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,h,d)),this.edgeM);e.position.y=h/2;o.add(e);
    const fl=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),this.holo);fl.position.y=.06;o.add(fl);
    const sc=new T.Mesh(new T.BoxGeometry(w+.25,.07,d+.25),this.scanM);sc.visible=false;o.add(sc);
    return{o,inner,h,sc,st:'att'}},
  mkCD(){const T=this.T,g=new T.Group(),G=this.cdG||(this.cdG={body:new T.SphereGeometry(.42,14,10),arm:new T.BoxGeometry(1.25,.06,.11),mot:new T.CylinderGeometry(.1,.11,.14,10),disc:new T.CircleGeometry(.34,18).rotateX(-Math.PI/2),
      blade:new T.BoxGeometry(.66,.015,.07),led:new T.SphereGeometry(.05,6,4),cam:new T.SphereGeometry(.11,10,8),crate:new T.BoxGeometry(.46,.36,.46),strap:new T.BoxGeometry(.48,.38,.06),beam:new T.CylinderGeometry(1,1,1,8,1,true).translate(0,.5,0).rotateX(Math.PI/2)});
    const m=this.cdm||(this.cdm={w:FZLIN(new T.MeshStandardMaterial({color:0xeef1f2,roughness:.35,metalness:.15})),y:FZLIN(new T.MeshStandardMaterial({color:0xe2ad2b,roughness:.5})),d:FZLIN(new T.MeshStandardMaterial({color:0x2a2e33,roughness:.5,metalness:.4})),
      disc:new T.MeshBasicMaterial({color:0x111418,transparent:true,opacity:.28,side:2,depthWrite:false}),led:new T.MeshBasicMaterial({color:0x62e2ff}),red:new T.MeshBasicMaterial({color:0xff4a3a}),cr:FZLIN(new T.MeshStandardMaterial({color:0xc4823e,roughness:.8}))});
    const M_=(geo,mt,x,y,z,p=g)=>{const o=new T.Mesh(geo,mt);o.position.set(x,y,z);p.add(o);return o};
    const b=M_(G.body,m.w,0,0,0);b.scale.set(1.25,.42,1);b.castShadow=true;M_(G.blade,m.y,0,.13,0).scale.set(1.2,4,5.5);M_(G.cam,m.d,.32,-.16,0);M_(G.led,m.led,.55,0,0);M_(G.led,m.red,-.53,.02,0);
    const R=[];[1,-1].forEach(sx=>{const a=M_(G.arm,m.d,0,.06,0);a.rotation.y=sx*Math.PI/4});
    [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,c])=>{const px=a*.44,pz=c*.44;M_(G.mot,m.d,px,.08,pz);M_(G.disc,m.disc,px,.17,pz);M_(G.led,a>0?m.led:m.red,px*1.18,.0,pz*1.18);
      const r=new T.Group();r.position.set(px,.17,pz);g.add(r);M_(G.blade,m.d,0,0,0,r);M_(G.blade,m.d,0,0,0,r).rotation.y=Math.PI/2;R.push(r)});
    const cr=new T.Group();cr.position.y=-.42;g.add(cr);M_(G.crate,m.cr,0,0,0,cr);M_(G.strap,m.y,0,0,0,cr);M_(G.strap,m.y,0,0,0,cr).rotation.y=Math.PI/2;
    const beam=new T.Mesh(G.beam,this.beamM);beam.visible=false;this.scene.add(beam);
    g.scale.setScalar(.8);this.scene.add(g);return{g,R,cr,beam,px:0,pz:0}},
  mkSab(){const T=this.T,g=new T.Group(),G=this.sbG||(this.sbG={body:new T.CylinderGeometry(.5,.6,.32,6),top:new T.CylinderGeometry(.34,.46,.16,6),eye:new T.BoxGeometry(.06,.09,.52),up:new T.BoxGeometry(.62,.08,.08).translate(.31,0,0),lo:new T.BoxGeometry(.07,.86,.07).translate(0,-.43,0),
      arm:new T.BoxGeometry(.55,.09,.09).translate(.27,0,0),saw:new T.CylinderGeometry(.27,.27,.035,18),ant:new T.CylinderGeometry(.012,.012,.42,4),pack:new T.BoxGeometry(.24,.14,.3)});
    const m=this.sbm||(this.sbm={b:FZLIN(new T.MeshStandardMaterial({color:0x22252a,roughness:.38,metalness:.7,flatShading:true})),t:FZLIN(new T.MeshStandardMaterial({color:0x3a3f46,roughness:.45,metalness:.6,flatShading:true})),
      st:FZLIN(new T.MeshStandardMaterial({color:0xd8682a,roughness:.5})),eye:new T.MeshBasicMaterial({color:0xff2a1f}),saw:FZLIN(new T.MeshStandardMaterial({color:0x9aa3ab,roughness:.3,metalness:.85,emissive:0xff5a10,emissiveIntensity:0}))});
    const body=new T.Group();body.position.y=.62;g.add(body);const M_=(geo,mt,x,y,z,p=body)=>{const o=new T.Mesh(geo,mt);o.position.set(x,y,z);p.add(o);o.castShadow=true;return o};
    M_(G.body,m.b,0,0,0);M_(G.top,m.t,0,.22,0);const eye=M_(G.eye,m.eye.clone(),.47,.06,0);M_(G.pack,m.t,-.3,.3,0);M_(G.eye,m.st,-.42,.3,0).scale.set(.6,.6,.5);
    [[-.15,.14],[-.15,-.14]].forEach(([x,z],i)=>{const a=M_(G.ant,m.t,x-.1,.5,z);a.rotation.z=.25*(i?1:-1)});
    const legs=[];for(let k=0;k<4;k++){const a=Math.PI/4+k*Math.PI/2,hip=new T.Group();hip.position.set(Math.cos(a)*.42,-.04,Math.sin(a)*.42);hip.rotation.y=-a;body.add(hip);
      const up=M_(G.up,m.t,0,0,0,hip);up.rotation.z=.5;const knee=new T.Group();knee.position.set(.62*Math.cos(.5),.62*Math.sin(.5),0);hip.add(knee);M_(G.lo,m.b,0,0,0,knee);knee.rotation.z=.22;legs.push({hip,knee,up,a,k})}
    const arm=new T.Group();arm.position.set(.45,-.05,.18);body.add(arm);M_(G.arm,m.t,0,0,0,arm);arm.rotation.z=-.5;const saw=M_(G.saw,m.saw,.58,0,0,arm);saw.rotation.x=Math.PI/2;
    g.scale.setScalar(1.05);this.scene.add(g);return{g,body,eye,legs,arm,saw}},
  mkBarge(){const T=this.T,g=new T.Group(),hm=FZLIN(new T.MeshStandardMaterial({color:0x3b4249,roughness:.6,metalness:.45})),hd=FZLIN(new T.MeshStandardMaterial({color:0x22262b,roughness:.6,metalness:.4})),
      hz=FZLIN(new T.MeshStandardMaterial({color:0xd8682a,roughness:.55})),rd=new T.MeshBasicMaterial({color:0xff3a2a});const B=(w,h,d,x,y,z,mt,p=g)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mt);o.position.set(x,y+h/2,z);o.castShadow=true;p.add(o);return o};
    B(8.2,.9,3.4,0,-.5,0,hm);B(8.3,.12,3.5,0,-.65,0,hd);[-1.62,1.62].forEach(z=>{B(7.4,.55,.18,-.4,.4,z,hm);for(let i=0;i<7;i++)B(.5,.08,.2,-3.6+i*1.05,.95,z,i%2?hd:hz)});
    B(.2,.5,3.2,-4.0,.4,0,hm);B(1.7,1.4,2.2,-3.1,.4,0,hm);B(1.72,.35,2.22,-3.1,1.55,0,FZLIN(new T.MeshStandardMaterial({color:0x111a22,roughness:.2,metalness:.7})));B(.12,.9,.12,-3.6,1.8,.7,hd);
    const l1=B(.14,.14,.14,-3.6,2.7,.7,rd),l2=B(.12,.12,.12,3.9,.95,1.5,rd);B(.5,.6,.5,-3.7,1.8,-.6,hd);
    const ramp=new T.Group();ramp.position.set(4.05,.4,0);g.add(ramp);B(.16,2.4,3.0,0,0,0,hm,ramp).position.y=1.2;for(let i=0;i<5;i++)B(.2,.06,2.8,.04,.3+i*.45,0,hd,ramp);
    const bots=[];for(let i=0;i<6;i++){const s=new T.Group();s.position.set(-1.6+(i%3)*1.3,.4,i<3?-.65:.65);g.add(s);B(.7,.32,.7,0,.25,0,hd,s);B(.06,.09,.4,.36,.36,0,rd,s);bots.push(s)}
    const wk=new T.Mesh(new T.PlaneGeometry(10,3.6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));wk.position.set(-8,.05,0);g.add(wk);
    this.scene.add(g);return{g,ramp,bots,wk,l1,l2}},
  mkHp(){const T=this.T,c=document.createElement('canvas');c.width=96;c.height=14;const tx=new T.CanvasTexture(c),s=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true,fog:false}));s.renderOrder=11;this.scene.add(s);return{s,c,tx,v:-1}},
  mkMk(){const T=this.T,g=new T.Group(),m=new T.MeshBasicMaterial({color:0xff4a3a,transparent:true,opacity:.6,depthWrite:false,side:2});
    const r=new T.Mesh(new T.RingGeometry(5.2,6,48).rotateX(-Math.PI/2),m);g.add(r);const c=new T.Mesh(new T.CylinderGeometry(.35,.35,22,10,1,true),new T.MeshBasicMaterial({color:0xff6a5a,transparent:true,opacity:.28,depthWrite:false,side:2}));c.position.y=11;g.add(c);
    const lb=new T.Sprite(new T.SpriteMaterial({map:this.mkTex,depthTest:false,transparent:true,fog:false}));lb.renderOrder=12;g.add(lb);this.scene.add(g);return{g,r,lb}},
  draw(dt,t,o){if(!S.gh||!this.T)return;const T=this.T,cam=o.cam;
    // rayon d'action des hangars (quand on tient un outil, ou au survol d'un hangar)
    const hs=S.b.filter(b=>b.k==='depot'),showR=(S.tool&&S.tool!=='rm'&&S.view==='3d')||(S.hovB&&S.hovB.k==='depot')||(S.sel&&S.sel.k==='depot');let ri=0;
    if(showR)for(const h of hs){const p=this.ringP[ri]||(this.ringP[ri]=(()=>{const a=new T.Mesh(this.ringG,this.ringM),b=new T.Mesh(this.diskG,this.diskM);a.renderOrder=3;b.renderOrder=2;this.scene.add(a,b);return{a,b}})());ri++;const c=ctr(h);
      p.a.visible=p.b.visible=true;p.a.position.set(c.x,.16,c.y);p.b.position.set(c.x,.12,c.y)}
    // hangar en main : son rayon suit le curseur (retour du 14/12 : voir avant de poser quels gisements il couvrira)
    if(S.tool==='depot'&&S.hover&&S.view==='3d'){const p=this.ringP[ri]||(this.ringP[ri]=(()=>{const a=new T.Mesh(this.ringG,this.ringM),b=new T.Mesh(this.diskG,this.diskM);a.renderOrder=3;b.renderOrder=2;this.scene.add(a,b);return{a,b}})());ri++;
      const[fw,fh]=dims('depot',S.rot||0);p.a.visible=p.b.visible=true;p.a.position.set(S.hover.x+fw/2,.16,S.hover.y+fh/2);p.b.position.set(S.hover.x+fw/2,.12,S.hover.y+fh/2)}
    for(;ri<this.ringP.length;ri++)this.ringP[ri].a.visible=this.ringP[ri].b.visible=false;this.ringM.opacity=.55+.2*Math.sin(t*3);
    // portée des canons (15/12) : celle du canon qu'on va poser suit le curseur, et celles des canons déjà là ; aussi au survol d'un canon
    if(typeof CANON!=='undefined'){if(!this.cRG){this.cRG=new T.RingGeometry(CANON.range-.4,CANON.range,128).rotateX(-Math.PI/2);this.cDG=new T.CircleGeometry(CANON.range,96).rotateX(-Math.PI/2);
        this.cRM=new T.MeshBasicMaterial({color:0xff7a5a,transparent:true,opacity:.75,depthWrite:false,fog:false,toneMapped:false});this.cDM=new T.MeshBasicMaterial({color:0xff7a5a,transparent:true,opacity:.07,depthWrite:false,fog:false,toneMapped:false});this.cP=[]}
      const sel=b=>b&&b.k==='canon',showC=S.view==='3d'&&(S.tool==='canon'||sel(S.hovB)||sel(S.sel)),pts=[];
      if(showC){for(const b of S.b)if(b.k==='canon'){const c=ctr(b);pts.push([c.x,c.y])}
        if(S.tool==='canon'&&S.hover){const[fw,fh]=dims('canon',S.rot||0);pts.push([S.hover.x+fw/2,S.hover.y+fh/2])}}
      let ci=0;for(const[x,y]of pts){const p=this.cP[ci]||(this.cP[ci]=(()=>{const a=new T.Mesh(this.cRG,this.cRM),b=new T.Mesh(this.cDG,this.cDM);a.renderOrder=3;b.renderOrder=2;this.scene.add(a,b);return{a,b}})());ci++;
        p.a.visible=p.b.visible=true;p.a.position.set(x,.18,y);p.b.position.set(x,.13,y)}
      for(;ci<this.cP.length;ci++)this.cP[ci].a.visible=this.cP[ci].b.visible=false}
    // plans
    const dm=new T.Object3D();let nb=0;const seen=new Set();
    for(const g of S.gh){if(fzPetit(g.k)){if(nb>=3000)continue;const y=g.k==='belt'||NODE.includes(g.k)?.5:1;dm.position.set(g.x+.5,y,g.y+.5);dm.rotation.set(0,-g.d*Math.PI/2,0);dm.scale.set(1,isPole(g)?20:1,1);
        if(isPole(g)){dm.position.y=(PW[g.k].top+.4)/2;dm.scale.set(.35,(PW[g.k].top+.4)/.14,.35)}dm.updateMatrix();this.gb.setMatrixAt(nb,dm.matrix);dm.position.y=y+.09;dm.scale.set(1,1,1);dm.updateMatrix();this.gc.setMatrixAt(nb,dm.matrix);nb++;continue}
      seen.add(g.id);let q=this.gm.get(g.id);if(!q){q=this.mkHolo(g);this.gm.set(g.id,q)}
      if(q.st!==g.st){q.st=g.st;const mt=g.st==='bat'?this.holo2:this.holo;q.inner.traverse(m=>{if(m.isMesh)m.material=mt})}
      q.sc.visible=g.st==='bat';if(q.sc.visible)q.sc.position.y=q.h*g.p}
    this.gb.count=this.gc.count=nb;this.gb.instanceMatrix.needsUpdate=this.gc.instanceMatrix.needsUpdate=true;this.holo.opacity=.3+.07*Math.sin(t*3);this.scanM.opacity=.55+.3*Math.sin(t*14);
    for(const[id,q]of this.gm)if(!seen.has(id)){this.scene.remove(q.o);q.o.traverse(m=>{if(m.geometry&&m.isLineSegments)m.geometry.dispose()});this.gm.delete(id);
      const g0=ctr({x:0,y:0,fw:0,fh:0});void g0;for(let k=0;k<10;k++)this.spawn(true,q.o.position.x+(Math.random()-.5)*3,1+Math.random()*q.h,q.o.position.z+(Math.random()-.5)*3,{vy:1.5,life:.6,s0:.6,s1:.1,op:.9,col:0x9ae6ff})}
    // cases d'arbres marquées : un losange orange au-dessus des arbres
    if(!this.abM){const m=new T.InstancedMesh(new T.OctahedronGeometry(.32,0),new T.MeshBasicMaterial({color:0xffa020,toneMapped:false}),8000);m.count=0;m.frustumCulled=false;this.scene.add(m);this.abM=m;this.abV=-1}
    if(this.abV!==S.abV){this.abV=S.abV;const o=new T.Object3D(),m=this.abM;let n=0;for(const a of S.ab){if(n>=8000)break;o.position.set(a.x+.5,5.6,a.y+.5);o.scale.set(1,1.5,1);o.updateMatrix();m.setMatrixAt(n++,o.matrix)}m.count=n;m.instanceMatrix.needsUpdate=true}
    this.abM.position.y=Math.sin(t*2.5)*.18;
    // drones de construction
    let i=0;for(const d of S.cd){const p=this.cdP[i]||(this.cdP[i]=this.mkCD());i++;p.g.visible=true;const vx=(d.x-p.px)/Math.max(dt,1e-3),vz=(d.z-p.pz)/Math.max(dt,1e-3);p.px=d.x;p.pz=d.z;
      p.g.position.set(d.x,d.y+(d.st==='dock'?0:Math.sin(t*2.3+i)*.08),d.z);p.g.rotation.y=-d.yaw;const sp=Math.min(1,Math.hypot(vx,vz)/DRN.v);p.g.rotation.z=d.st==='go'||d.st==='back'?-.22*sp:0;
      p.R.forEach((r,k)=>r.rotation.y=d.st==='dock'?k:t*45+k);const g=d.task&&d.task[d.ti];p.cr.visible=d.st==='go'&&!!g&&!!g.gh;
      p.beam.visible=d.wk;if(d.wk&&g){const tp=g.gh?{x:g.x+g.fw/2+(Math.sin(t*7)*g.fw*.3),y:(GH_H[g.k]||1)*clamp(g.p)*(fzPetit(g.k)?.3:1)+.2,z:g.y+g.fh/2+Math.cos(t*5.3)*g.fh*.3}:g.ab?{x:g.x+.5+Math.sin(t*8)*.35,y:3.2-2.6*clamp(g.p),z:g.y+.5+Math.cos(t*6)*.35}:{x:ctr(g.b).x+Math.sin(t*6)*1.2,y:3+Math.sin(t*3),z:ctr(g.b).y+Math.cos(t*5)*1.2};
        const a=new T.Vector3(d.x,d.y-.36,d.z),b=new T.Vector3(tp.x,tp.y,tp.z);p.beam.position.copy(a);p.beam.lookAt(b);const L=a.distanceTo(b),w=.05+.03*Math.sin(t*30);p.beam.scale.set(w,w,L);
        if(Math.random()<dt*14)this.spawn(true,tp.x,tp.y,tp.z,{vx:(Math.random()-.5)*3,vy:1+Math.random()*2,vz:(Math.random()-.5)*3,g:-6,life:.45,s0:.35,s1:.05,op:1,col:g.gh?0x9ae6ff:g.ab?0xffb347:0xffd27a})}}
    for(;i<this.cdP.length;i++){this.cdP[i].g.visible=false;this.cdP[i].beam.visible=false}
    // saboteurs
    i=0;for(const r of S.sab){const p=this.sabP[i]||(this.sabP[i]=this.mkSab());i++;p.g.visible=true;const gy=Math.max(hAt(r.x,r.z),SEA-.55);p.g.position.set(r.x,gy,r.z);p.g.rotation.y=-r.yaw;
      if(r.st==='mort'){const k=Math.min(1,r.t*2);p.body.rotation.z=.5*k;p.body.position.y=.62-.42*k;p.eye.material.color.set(0x220806);p.legs.forEach(L=>{L.up.rotation.z=.5-1.1*k});p.saw.rotation.y+=0;
        if(Math.random()<dt*5*(1-r.t/9))this.spawn(false,r.x,gy+.8,r.z,{vy:1.3,vx:.4,life:2.6,s0:.6,s1:2.6,op:.5,col:0x2a2a2a});continue}
      p.body.position.y=.62+Math.abs(Math.sin(r.ph*2))*.04;p.body.rotation.z=0;p.eye.material.color.set(r.hit>0?0xffffff:0xff2a1f);
      p.legs.forEach(L=>{const s=Math.sin(r.ph*2+(L.k%2?Math.PI:0));L.hip.rotation.y=-L.a+s*.35;L.up.rotation.z=.5+Math.max(0,s)*.35;L.up.rotation.x=0});
      p.saw.rotation.y+=dt*(r.cut?40:4);p.saw.material.emissiveIntensity=r.cut?1.4:0;p.arm.rotation.z=r.cut?-.15+.1*Math.sin(t*20):-.5}
    for(;i<this.sabP.length;i++)this.sabP[i].g.visible=false;
    for(const f of S.fzfx.splice(0)){if(f.k==='etin')for(let k=0;k<3;k++)this.spawn(true,f.x,1.1,f.z,{vx:(Math.random()-.5)*6,vy:2+Math.random()*3,vz:(Math.random()-.5)*6,g:-14,life:.35,s0:.3,s1:.05,op:1,col:0xffc070})}
    // barges
    i=0;for(const g of S.barges){if(g.t<0)continue;const p=this.bgP[i]||(this.bgP[i]=this.mkBarge(),this.bgP[i].g.traverse(o=>o.castShadow=false),this.bgP[i]);i++;p.g.visible=true;p.g.position.set(g.x,SEA+.05+Math.sin(t*1.3+g.id)*.08,g.z);p.g.rotation.set(Math.sin(t*1.1)*.02,Math.PI/2,0);
      p.ramp.rotation.z=-g.ramp*1.75;p.bots.forEach((s,k)=>s.visible=k<g.n-g.out);p.wk.visible=false;p.l1.material.color.setHex((t%1)<.5?0xff3a2a:0x401010);
      if(g.v>.5){const m=this.acc('bg'+g.id,dt*g.v*3);for(let k=0;k<m;k++){const sd=Math.random()<.5?-1:1;this.spawn(false,g.x+sd*(1.7+Math.random()*.6),SEA+.15,g.z+3.4+Math.random()*1.5,{vx:sd*.8,vy:.15,vz:1.2,life:2.2,s0:.7,s1:2.6,op:.55,col:0xf4f8fa})}}}
    for(;i<this.bgP.length;i++)this.bgP[i].g.visible=false;
    // marqueurs de débarquement (tant que la barge n'a pas vidé ses saboteurs)
    i=0;const A=S.atk;if(A&&A.ph!=='fini')A.plan.forEach((pl,k)=>{const bg=S.barges.find(b=>b.lx===pl.x);if(A.ph==='cours'&&(!bg||bg.out>=bg.n))return;const p=this.mkP[i]||(this.mkP[i]=this.mkMk());i++;p.g.visible=true;
      p.g.position.set(pl.x+.5,Math.max(0,hAt(pl.x,pl.lz))+.2,pl.lz-1);const s=1+.15*Math.sin(t*5);p.r.scale.set(s,1,s);p.r.material.opacity=.4+.3*Math.sin(t*5);const k2=Math.min(2.4,cam.dist*.018);p.lb.scale.set(k2*5.2,k2,1);p.lb.position.y=6+k2*1.5});
    for(;i<this.mkP.length;i++)this.mkP[i].g.visible=false;
    // barres de vie des bâtiments abîmés, fumée des pannes
    i=0;for(const b of S.b){if(b.hp===undefined||b.hp>=hpMax(b))continue;const p=this.hpP[i]||(this.hpP[i]=this.mkHp());i++;p.s.visible=true;const c=ctr(b),hh=b.k==='wind'?9:FUEL[b.k]?8.5:5.5,k=Math.min(2.6,cam.dist*.02);
      p.s.position.set(c.x,hh,c.y);p.s.scale.set(k*3.4,k*.5,1);const v=Math.round(b.hp/hpMax(b)*40);if(v!==p.v){p.v=v;const x=p.c.getContext('2d');x.clearRect(0,0,96,14);x.fillStyle='rgba(15,18,22,.85)';x.fillRect(0,0,96,14);
        x.fillStyle=v>26?'#8fdc9a':v>12?'#f2b431':'#ff5a4a';x.fillRect(2,2,92*v/40,10);p.tx.needsUpdate=true}
      if(b.broken&&Math.random()<dt*7)this.spawn(false,c.x+(Math.random()-.5)*2,hh-2.5,c.y+(Math.random()-.5)*2,{vy:1.6,vx:.5,life:3,s0:.8,s1:3.4,op:.55,col:0x2b2b2b});
      if(b.broken&&Math.random()<dt*3)this.spawn(true,c.x+(Math.random()-.5)*2,hh-3,c.y+(Math.random()-.5)*2,{vx:(Math.random()-.5)*4,vy:2+Math.random()*2,vz:(Math.random()-.5)*4,g:-10,life:.4,s0:.3,s1:.05,op:1,col:0xffb050})}
    for(;i<this.hpP.length;i++)this.hpP[i].s.visible=false;
    // le décollage : fumée au pied, traînée, lueur, la caméra suit la fusée
    const s=S.site,V=FZV.site;let ly=0;
    if(V&&(s.ph==='compte'||s.ph==='vol')){const w=new T.Vector3();V.rk.getWorldPosition(w);const base=new T.Vector3(V.RX,V.PY,V.RZ);V.g.localToWorld(base);
      if(s.ph==='compte'){if(Math.random()<dt*6)[[8.2,6.7],[5.0,7.0]].forEach(([x,z])=>{const q=new T.Vector3(x,4.2,z);V.g.localToWorld(q);this.spawn(false,q.x,q.y,q.z,{vy:1.2,vx:.6,life:2.4,s0:.4,s1:1.8,op:.5})});
        if(s.t<1.4){const n=this.acc('ig',dt*40);for(let k=0;k<n;k++)this.spawn(false,base.x+(Math.random()-.5)*2,base.y,base.z+(Math.random()-.5)*2,{vx:(Math.random()-.5)*8,vy:.5,vz:(Math.random()-.5)*8,life:3,s0:1,s1:5,op:.6,col:0xe8e4dc})}}
      else{const n=this.acc('lv',dt*(s.t<4?55:22));for(let k=0;k<n;k++){const a=Math.random()*6.28,v=5+Math.random()*9,far=s.t<4?1:.35;this.spawn(false,base.x+Math.cos(a)*1.5,base.y+.3,base.z+Math.sin(a)*1.5,{vx:Math.cos(a)*v*far,vy:.4+Math.random()*1.2,vz:Math.sin(a)*v*far,life:s.t<4?5:3.2,s0:2,s1:11,op:.7,col:Math.random()<.5?0xe9e5dd:0xd6d1c8})}
        if(s.t<5){const m=this.acc('lt',dt*14);for(let k=0;k<m;k++)this.spawn(false,base.x+5+Math.random()*3,base.y+.2,base.z+(Math.random()-.5)*2,{vx:7+Math.random()*5,vy:2.5+Math.random()*2,life:4,s0:2,s1:9,op:.65,col:0xeeeae2})}
        if(w.y-base.y>3){const m=this.acc('tr',dt*45);for(let k=0;k<m;k++)this.spawn(false,w.x+(Math.random()-.5)*.6,w.y-1.5-Math.random()*2.5,w.z+(Math.random()-.5)*.6,{vx:(Math.random()-.5)*.8,vy:-1.5,vz:(Math.random()-.5)*.8,life:4.5,s0:1.2,s1:5.5,op:.6,col:0xf4f2ec})}
        this.spawn(true,w.x,w.y-1.6,w.z,{vy:-2,life:.3,s0:5,s1:2,op:.8,col:0xffb050})}
      ly=s.ph==='vol'?w.y-base.y:0;this.pl.position.set(w.x,w.y-2.5,w.z);this.pl.intensity=s.ph==='vol'?4.5+Math.random()*1.5:s.t<1.4?3*Math.random():0;
      const c=new T.Vector3(V.RX,0,V.RZ);V.g.localToWorld(c);cam.tx+=(c.x-cam.tx)*Math.min(1,dt*1.5);cam.tz+=(c.z+6-cam.tz)*Math.min(1,dt*1.5);cam.dist+=(Math.max(110,Math.min(150,90+ly*.35))-cam.dist)*Math.min(1,dt*1.2);
      cam.ty=(cam.ty||0)+(Math.min(ly*.8,34)-(cam.ty||0))*Math.min(1,dt*1.6)}// la caméra s'arrête à 34 de haut : la fusée file hors de l'image (avant, elle la suivait et semait figée)
    else{this.pl.intensity=0;if(cam.ty)cam.ty=Math.abs(cam.ty)<.05?0:cam.ty*(1-Math.min(1,dt*1.2))}
    // particules
    for(const p of this.P)if(p.a>0){p.a-=dt/p.life;if(p.a<=0){p.s.visible=false;continue}const age=1-p.a,sz=p.s0+(p.s1-p.s0)*Math.sqrt(age);p.vy+=p.g*dt;
      p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;p.vx*=1-dt*.8;p.vz*=1-dt*.8;if(!p.add)p.vy*=1-dt*.3;p.s.scale.set(sz,sz,1);p.s.material.opacity=p.op*Math.min(1,age*6)*(1-age)}}};
if(FUSEE){const base=window.R3HOOK||{};window.R3HOOK=Object.assign({},base,{models(M,H){if(base.models)base.models(M,H);FZHOOK.models(M,H)},
  init(o){if(base.init)base.init(o);FZHOOK.init(o)},draw(dt,t,o){if(base.draw)base.draw(dt,t,o);FZHOOK.draw(dt,t,o)}})}
if(FUSEE)window.AH_FZ={FZV,get S(){return S},get step(){return step},place,why,ghostDone,startAtk,lancer,inRange,FZHOOK,tuSpot,fieldFor,siteFrac,miniDraw,marquerArbres,get R3(){return R3}};// pour les essais
