/* ======================================================================
   energie.js (lot D5, 17/12) : l'énergie du palier 2.
   1. Centrale à bois (5 × 5, recherche « Centrale à bois ») : brûle du bois (15 / min à pleine charge), 10 kW, sans vent.
   2. Pompe à eau (3 × 3, au bord de l'eau) et conduites (tracées en glissant comme les tapis, sur leur propre couche :
      elles passent sous les tapis et les poteaux) : l'eau va de la pompe aux bâtiments qui touchent la conduite.
      Prêtes pour la pétrochimie.
   3. Centrale à vapeur (7 × 7) : charbon (12 / min) + eau (60 / min) → 60 kW.
   4. Champs solaires : on glisse un rectangle ; panneaux 2 × 2 en rangées avec une allée sur trois ; un seul bâtiment
      (une fiche, une source du réseau) ; 1 kW par panneau.
   5. Tapis Mark II (180 / min) et III (360 / min) : reprendre l'outil Tapis change de niveau ; tracer sur un tapis
      d'un niveau plus bas l'améliore sur place. Fusionneurs, séparateurs et passages suivent le meilleur niveau cherché.
   Chargé après drones.js, avant ui.js. Modèles Blender : centralebois, pompe, vapeur, et pour le champ panneau, solcoffret, solmat, solrobot.
   ====================================================================== */
const EN={genb:{kw:10,f:4},vapeur:{kw:60,f:5,eau:60},pompe:{eau:120,kw:3},sol:{kw:1,cost:{plaque:2,fil:3}},cond:{cost:{lingot:.5}},solMax:40};
const SOL={w:6,h:5};// taille du champ solaire en cours de pose (K.solaire lit ces valeurs)
const solPos=(fw,fh)=>{const P=[];for(let j=0;j+2<=fh;j+=3)for(let i=0;i+2<=fw;i+=2)P.push([i+1-fw/2,j+1-fh/2]);return P};// centres des panneaux, depuis le centre du champ
const solN=(fw,fh)=>Math.floor(fw/2)*Math.floor((fh+1)/3);
const setSol=(w,h)=>{SOL.w=w;SOL.h=h};
const PASSE=['belt','merge','split','cross','pole','hv'];// ce qui se pose sur une conduite (et inversement)
if(window.FUSEE){
  // ---- les recherches : celles « à venir » du lot D2 deviennent vraies ----
  if(typeof TECHS!=='undefined'){const T_=id=>TECHS.find(t=>t.id===id),vrai=(id,o)=>{const t=T_(id);if(!t)return;delete t.avenir;Object.assign(t,o)};
    vrai('bois',{por:0,cost:{paquet1:30},don:'Brûle le bois des forestières : 10 kW, sans vent',fait(){S.tech.bois=true}});
    vrai('conduites',{por:1,cost:{paquet1:40,paquet2:20},fait(){S.tech.conduites=true}});
    vrai('vapeur',{por:1,cost:{paquet1:60,paquet2:40},don:'Charbon et eau : 60 kW',fait(){S.tech.vapeur=true}});
    vrai('tapis2',{por:1,cost:{paquet1:60,paquet2:30},fait(){S.tech.tapis2=true;S.bmkMax=Math.max(S.bmkMax||1,2);S.bmk=S.bmkMax}});
    vrai('solaire',{por:2,cost:{paquet1:80,paquet2:80},don:'Un champ de panneaux tracé en glissant, 1 kW par panneau',fait(){S.tech.solaire=true}});
    {const i=TECHS.findIndex(t=>t.id==='tapis2');TECHS.splice(i+1,0,{id:'tapis3',por:2,nom:'Tapis Mark III',req:['tapis2'],cost:{paquet1:100,paquet2:80},don:'360 objets / min',fait(){S.tech.tapis3=true;S.bmkMax=3;S.bmk=3}})}
    for(const id of['bois','conduites','vapeur','tapis2','solaire','tapis3'])TK[id]=T_(id)}
  newGame=(f=>function(){f();for(const t of['bois','conduites','vapeur','tapis2','solaire','tapis3'])S.tech[t]=false;S.bmk=S.bmkMax=1;S.cond=new Set();S.condV=0})(newGame);
  setTimeout(()=>{if(typeof PACKOF!=='undefined')Object.assign(PACKOF,{bois:'la recherche « Centrale à bois »',conduites:'la recherche « Pompe et conduites »',vapeur:'la recherche « Centrale à charbon à vapeur »',solaire:'la recherche « Champs solaires »'})},0);

  // ---- les pièces ----
  Object.assign(K,{
    genb:{nom:'Centrale à bois',court:'Centrale à bois',w:5,h:5,cost:{bois:15,lingot:8},colon:1,inp:{bois:1},in:[[2,2]],tech:'bois',
      desc:'Brûle du bois (15 / min à pleine charge) et donne '+EN.genb.kw+' kW, sans dépendre du vent. Moins puissante que la centrale au charbon, mais le bois est partout. Alimente à 9 cases autour.'},
    pompe:{nom:'Pompe à eau',court:'Pompe',w:3,h:3,cost:{lingot:8,plaque:4},kw:EN.pompe.kw,tech:'conduites',
      desc:'Au bord de l\'eau (elle se tourne seule vers la mer) : pompe '+EN.pompe.eau+' d\'eau par minute dans les conduites qui la touchent. Il lui faut déjà du courant ('+EN.pompe.kw+' kW).'},
    cond:{nom:'Conduite',court:'Conduite',w:1,h:1,cost:EN.cond.cost,tech:'conduites',
      desc:'Glisser trace une conduite (un coude au plus). Elle relie les pompes aux bâtiments qui la touchent et passe sous les tapis et les poteaux. Démolir (X) la retire.'},
    vapeur:{nom:'Centrale à vapeur',court:'Centrale à vapeur',w:7,h:7,cost:{beton:30,lingot:20,plaque:10},colon:1,inp:{charbon:1},in:[[2,3]],tech:'vapeur',
      desc:'Charbon (12 / min, par la trappe arrière) et eau ('+EN.vapeur.eau+' / min, par une conduite qui la touche) : '+EN.vapeur.kw+' kW. Alimente à 9 cases autour.'},
    solaire:{nom:'Champ solaire',court:'Champ solaire',get w(){return SOL.w},get h(){return SOL.h},
      get cost(){const n=solN(SOL.w,SOL.h),c={};for(const r in EN.sol.cost)c[r]=EN.sol.cost[r]*n;return c},tech:'solaire',
      desc:'Glisser trace le champ : panneaux 2 × 2 en rangées, une allée toutes les deux rangées. '+EN.sol.kw+' kW par panneau, de jour comme de nuit, sans rien brûler ; il ne fait que produire (relie-le par un poteau à moins de 12 cases de son bord).'}});
  Object.defineProperty(K.belt,'cost',{get(){return BMKC[(typeof S!=='undefined'&&S&&S.bmk)||1]},configurable:true});
  FUEL.genb={r:'bois',f:EN.genb.f,kw:EN.genb.kw};FUEL.vapeur={r:'charbon',f:EN.vapeur.f,kw:EN.vapeur.kw,eau:EN.vapeur.eau};
  PROD.genb=fuelKW;PROD.vapeur=fuelKW;PROD.solaire=b=>solN(b.fw,b.fh)*EN.sol.kw;
  PW.genb={cov:RCOV,link:99,top:5};PW.vapeur={cov:RCOV,link:99,top:6};PW.solaire={cov:0,link:12,top:1.4,big:1};
  MACH.push('genb','vapeur');
  Object.assign(HPMAX,{genb:100,vapeur:160,solaire:60,pompe:50});Object.assign(SIGK,{genb:2,vapeur:4});
  {const i=TOOLS.findIndex(t=>t.k==='rm');TOOLS.splice(i,0,{k:'genb'},{k:'vapeur'},{k:'solaire'},{k:'pompe'},{k:'cond'})}
  {const c=CATS.find(c=>c.id==='ene');if(c){const i=c.ks.indexOf('gen');c.ks.splice(i<0?c.ks.length:i,0,'genb');c.ks.splice(c.ks.indexOf('gen')+1,0,'vapeur','solaire');c.ks.push('pompe','cond')}}
  Object.assign(ICON,{genb:'<path d="M5 21h14M7 21V11h10v10"/><path d="M15 11V4h2v7"/><path d="M10 18c-1-2 1-3 1-5 1 1 3 2 2 5"/>',
    vapeur:'<path d="M4 21h16"/><path d="M6 21c1-4 1-8 0-12h6c-1 4-1 8 0 12"/><path d="M14 21V12h6v9"/><path d="M8 6c0-2 2-2 2-4"/>',
    solaire:'<path d="M4 18l3-9h13l-3 9z"/><path d="M5.5 13.5h13M10 9l-2 9M15 9l-2 9"/><path d="M12 18v3"/>',
    pompe:'<path d="M3 21h18"/><rect x="7" y="9" width="8" height="8" rx="1"/><path d="M15 13h5M5 13H3v6"/><path d="M11 9V5"/><path d="M18 3c1 1.5 1.5 2.5 0 3.5-1.5-1 -1-2 0-3.5z"/>',
    cond:'<path d="M3 9h11a3 3 0 0 1 3 3v9"/><path d="M3 15h7a1 1 0 0 1 1 1v5"/><path d="M6 7v10M14 7v4"/>'});
  Object.assign(LBL,{genb:'CENTRALE A BOIS',vapeur:'CENTRALE A VAPEUR',solaire:'CHAMP SOLAIRE',pompe:'POMPE',cond:'CONDUITE'});
  if(typeof B3D_K!=='undefined')Object.assign(B3D_K,{genb:'centralebois',vapeur:'vapeur',pompe:'pompe'});
  // 24/12 : les centrales qui brûlent quelque chose (charbon, bois, vapeur) ne se construisent plus (concept v3 : vent et soleil,
  // géothermie, fission, fusion) ; celles d'une vieille partie restent et marchent encore. La touche G est libre.
  {const HORS=['gen','genb','vapeur'],c=CATS.find(c=>c.id==='ene');if(c)c.ks=c.ks.filter(k=>!HORS.includes(k));
    for(const k of HORS){const i=TOOLS.findIndex(t=>t.k===k);if(i>=0)TOOLS.splice(i,1)}
    if(typeof TECHS!=='undefined'){const j=TECHS.findIndex(t=>t.id==='bois');if(j>=0)TECHS.splice(j,1)}
    pickTool=(f=>function(k){if(HORS.includes(k)){toast(K[k].nom+' : ne se construit plus. Le courant vient du vent et du soleil, puis de la géothermie.','warn');sfx('non');return}return f(k)})(pickTool)}

  // ---- la pompe se tourne vers l'eau ; rien de lourd sur une conduite ----
  const eauIci=(x,y)=>{const c=cell(x,y);return!!c&&c.t==='mer'};
  // le côté qui voit le plus de mer à moins de 4 cases : la pompe y tourne le dos (sa colonne d'aspiration)
  const pompeDir=(x,y,fw,fh)=>{let best=-1,bd=0;for(let s=0;s<4;s++){let n=0;for(let p=1;p<=4;p++)for(let k=0;k<(s%2?fw:fh);k++){const X=s===0?x+fw-1+p:s===2?x-p:x+k,Y=s===1?y+fh-1+p:s===3?y-p:y+k;if(eauIci(X,Y))n+=5-p}if(n>best){best=n;bd=s}}return{d:(bd+2)%4,n:best}};
  const condIdx=(x,y)=>y*W+x,condA=(x,y)=>!!S.cond&&S.cond.has(condIdx(x,y));
  why=(f=>function(k,x,y,d){if(k==='cond'){const c=cell(x,y);if(!c)return'hors de la carte';if(locked('cond'))return'se débloque avec la recherche';
      if(c.b&&!PASSE.includes(c.b.k))return'un bâtiment est là';if(c.gh&&!PASSE.includes(c.gh.k))return'un plan est là';if(c.zone)return'dans une zone d\'habitation';
      if(!FLAT.includes(c.t)&&c.t!=='greve')return{mer:'dans l\'eau',mont:'montagne',foret:'arbres à abattre (Démolir → Arbres)',roche:'rochers'}[c.t]||'terrain impossible';return null}
    const w=f(k,x,y,d);if(w||k==='rm')return w;
    if(!PASSE.includes(k)&&S.cond&&S.cond.size){const[fw,fh]=dims(k,d);for(let j=0;j<fh;j++)for(let i=0;i<fw;i++)if(condA(x+i,y+j))return'une conduite passe là (Démolir pour la retirer)'}
    if(k==='pompe'){const[fw,fh]=dims(k,d);if(pompeDir(x,y,fw,fh).n<1)return'il faut la mer à moins de 4 cases'}
    if(k==='solaire'&&(SOL.w<2||SOL.h<2))return'glisse un rectangle d\'au moins 2 × 2';
    return null})(why);
  place=(f=>function(k,x,y,d,free,quiet,du){if(k==='pompe'){const[fw,fh]=dims(k,0);d=pompeDir(x,y,fw,fh).d}if(k==='solaire')d=0;
    const r=f(k,x,y,d,free,quiet,du);if(r&&k==='belt')r.mk=S.bmk||1;return r})(place);
  // un plan bâti, annulé, ou un bâtiment démoli : le bon niveau de tapis et la bonne taille de champ pour le prix
  const avec=(o,fn)=>{if(!o)return fn();const m=S.bmk,w=SOL.w,h=SOL.h;if(o.k==='belt')S.bmk=o.mk||1;if(o.k==='solaire')setSol(o.fw,o.fh);try{return fn()}finally{S.bmk=m;setSol(w,h)}};
  ghostDone=(f=>function(g){const b=avec(g,()=>f(g));if(b&&g.k==='belt')b.mk=g.mk||1;return b})(ghostDone);
  ghostCancel=(f=>function(g){return avec(g,()=>f(g))})(ghostCancel);
  removeB=(f=>function(b,q){return avec(b,()=>f(b,q))})(removeB);
  // reprendre l'outil Tapis change de niveau
  pickTool=(f=>function(k){if(k==='belt'&&S.tool==='belt'&&(S.bmkMax||1)>1){S.bmk=(S.bmk||1)%S.bmkMax+1;toast('Tapis Mark '+['','I','II','III'][S.bmk]+' : '+Math.round(BELTV[S.bmk]*60)+' objets / min, '+Object.entries(BMKC[S.bmk]).map(([r,n])=>nf(n)+' '+rn(r)).join(' et ')+' par case.','ok');updTools();return}return f(k)})(pickTool);

  // ---- l'eau : réseaux de conduites, pompes et centrales qui les touchent ----
  const EAUK=['pompe','vapeur','puits','raff','enrich','fission','fusion'];let netV='',nets=null;// 19/12 : le pétrole (palier34.js) passe aussi par les conduites
  function reseaux(){const key=(S.condV||0)+':'+S.ver;if(key===netV)return nets;netV=key;const id=new Map();let n=0;
    for(const i of S.cond){if(id.has(i))continue;const q=[i];id.set(i,n);while(q.length){const c=q.pop(),x=c%W,y=(c/W)|0;for(const[dx,dy]of D){const j=condIdx(x+dx,y+dy);if(x+dx>=0&&x+dx<W&&S.cond.has(j)&&!id.has(j)){id.set(j,n);q.push(j)}}}n++}
    // un bâtiment touché par plusieurs bouts de conduite les réunit (union des réseaux)
    const par=[...Array(n).keys()],rac=a=>par[a]===a?a:(par[a]=rac(par[a])),tous=new Map();
    for(const b of S.b){if(!EAUK.includes(b.k))continue;const ids=new Set();
      for(let j=-1;j<=b.fh;j++)for(let i=-1;i<=b.fw;i++){if((i<0||i>=b.fw)===(j<0||j>=b.fh))continue;const X=b.x+i,Y=b.y+j;if(X<0||Y<0||X>=W)continue;const v=id.get(condIdx(X,Y));if(v!==undefined)ids.add(v)}
      const L=[...ids];for(const v of L.slice(1))par[rac(v)]=rac(L[0]);tous.set(b,L)}
    for(const[i,v]of id)id.set(i,rac(v));const lien=new Map();for(const[b,L]of tous)lien.set(b,L.length?rac(L[0]):-1);
    nets={id,n,lien};return nets}
  function eauStep(){if(!S.cond)return;const N=reseaux(),sup=new Array(N.n).fill(0),dem=new Array(N.n).fill(0),pw=S.pw||{r:0};
    const psup=new Array(N.n).fill(0),pdem=new Array(N.n).fill(0);
    for(const[b,r]of N.lien){if(b.k==='pompe'){b.eauQ=r<0?0:EN.pompe.eau*(b.cov?pw.r:0);if(r>=0)sup[r]+=b.eauQ}
      else if(b.k==='puits'){b.petQ=r<0?0:P34.puits*(b.cov?pw.r:0);if(r>=0)psup[r]+=b.petQ}
      else if(b.k==='raff'){if(r>=0&&b.staff&&(b.inv.petrole||0)<6)pdem[r]+=P34.raff}
      else if(b.k==='enrich'){if(r>=0&&b.staff&&(b.inv.eau||0)<6)dem[r]+=P56.eauEnr}
      else if(b.k==='fission'){if(r>=0&&b.staff&&(b.fuel>0||(b.inv.combustible||0)>0)&&pw.dem>0)dem[r]+=P56.eauFis}
      else if(b.k==='fusion'){if(r>=0&&b.staff&&pw.dem>0)dem[r]+=P56.eauFus}
      else if(r>=0&&b.staff&&(b.fuel>0||(b.inv.charbon||0)>0)&&(pw.dem>0))dem[r]+=EN.vapeur.eau}
    for(const[b,r]of N.lien){if(b.k==='pompe'){b.work=r>=0&&b.eauQ>0&&dem[r]>0;b.eauD=r>=0&&sup[r]?b.eauQ/sup[r]*Math.min(sup[r],dem[r]):0}
      else if(b.k==='puits'){b.work=r>=0&&b.petQ>0&&pdem[r]>0;b.petD=r>=0&&psup[r]?b.petQ/psup[r]*Math.min(psup[r],pdem[r]):0}
      else if(b.k==='raff')b.petR=r<0||!pdem[r]?0:Math.min(1,psup[r]/pdem[r])
      else b.eauR=r<0?0:dem[r]?Math.min(1,sup[r]/dem[r]):(sup[r]>0?1:0)}
    S.eauN=N}
  step=(f=>function(dt){if(!S.paused)eauStep();const r=f(dt);if(S.on)for(const b of S.b)if(b.k==='solaire')b.work=S.on.has(b);return r})(step);

  // ---- les conduites : tracé, pose, démolition ----
  function condPath(x0,y0,x1,y1,axis){const pts=[];let x=x0,y=y0;
    const legs=axis==='y'?[[0,y1-y0],[x1-x0,0]]:[[x1-x0,0],[0,y1-y0]];for(const[dx,dy]of legs){const n=Math.abs(dx||dy),sx=Math.sign(dx),sy=Math.sign(dy);for(let i=0;i<n;i++){pts.push([x,y]);x+=sx;y+=sy}}pts.push([x,y]);
    let lin=S.st.lingot||0;return pts.map(([x,y])=>{if(condA(x,y))return[x,y,true,true];const ok=!why('cond',x,y,0)&&lin>=EN.cond.cost.lingot;if(ok)lin-=EN.cond.cost.lingot;return[x,y,ok,false]})}
  function poserCond(L){let n=0,ko=0;for(const[x,y,ok,ex]of L){if(ex)continue;if(!ok||why('cond',x,y,0)||(S.st.lingot||0)<EN.cond.cost.lingot){ko++;continue}S.st.lingot-=EN.cond.cost.lingot;S.cond.add(condIdx(x,y));n++}
    if(n){S.condV++;sfx('pose');thud(.3)}if(ko)toast(ko+' case'+(ko>1?'s':'')+' impossible'+(ko>1?'s':'')+(S.st.lingot<EN.cond.cost.lingot?' : plus de lingots':' (bâtiment, eau, montagne ou arbres)')+'.','warn');return n}
  function retirerCond(x0,y0,x1,y1){let n=0;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(condA(x,y)){S.cond.delete(condIdx(x,y));S.st.lingot+=EN.cond.cost.lingot;n++}if(n){S.condV++;sfx('rm')}return n}
  const caseSous=e=>{if(!R||!e.target||e.target.tagName!=='CANVAS')return null;const p=R.pick(e.clientX,e.clientY);return p?{x:Math.floor(p.x),y:Math.floor(p.y)}:null};
  let dragC=null,dragS=null,rmC=null;
  addEventListener('pointerdown',e=>{if(!S||e.button!==0||S.paste)return;const c=caseSous(e);if(!c||!cell(c.x,c.y))return;
    if(S.tool==='cond'){e.stopPropagation();audioInit();dragC={x0:c.x,y0:c.y,axis:null};S.cprev=condPath(c.x,c.y,c.x,c.y);return}
    if(S.tool==='solaire'){e.stopPropagation();audioInit();dragS={x0:c.x,y0:c.y};majZone(c.x,c.y);return}
    if(S.tool==='rm')rmC=c},true);
  addEventListener('pointermove',e=>{if(!dragC&&!dragS)return;if(e.buttons===0){dragC=dragS=null;S.cprev=S.zprev=null;return}const c=caseSous(e);if(!c)return;const x=clamp(c.x,0,W-1),y=clamp(c.y,0,H-1);
    if(dragC){if(!dragC.axis&&(x!==dragC.x0||y!==dragC.y0))dragC.axis=Math.abs(x-dragC.x0)>=Math.abs(y-dragC.y0)?'x':'y';S.cprev=condPath(dragC.x0,dragC.y0,x,y,dragC.axis)}
    if(dragS)majZone(x,y)},true);
  addEventListener('pointerup',e=>{
    if(dragC){dragC=null;if(S.cprev){const n=poserCond(S.cprev);S.cprev=null;if(n)toast(n+' case'+(n>1?'s':'')+' de conduite posée'+(n>1?'s':'')+'.','ok')}}
    if(dragS){dragS=null;const r=S.zprev;S.zprev=null;if(r){setSol(r.x1-r.x0+1,r.y1-r.y0+1);const n=solN(SOL.w,SOL.h);
      if(place('solaire',r.x0,r.y0,0)){sfx('pose');toast('Champ solaire de '+n+' panneau'+(n>1?'x':'')+' ('+n*EN.sol.kw+' kW) : les drones le bâtissent.','ok')}
      else{const w=why('solaire',r.x0,r.y0,0);toast('Impossible : '+(w||'il manque '+missTxt('solaire'))+'.','warn');sfx('non')}}}
    // démolir : une conduite seule sous le curseur (sans bâtiment), ou toutes celles du rectangle tracé
    if(rmC&&S.tool==='rm'){const c=rmC;rmC=null;const r=window.CF&&CF.rect;if(r)retirerCond(r.x0,r.y0,r.x1,r.y1);else{const q=cell(c.x,c.y);if(q&&!q.b&&!q.gh&&condA(c.x,c.y))retirerCond(c.x,c.y,c.x,c.y)}}},true);
  function majZone(x,y){const x0=Math.min(dragS.x0,x),y0=Math.min(dragS.y0,y);let x1=Math.max(dragS.x0,x),y1=Math.max(dragS.y0,y);x1=Math.min(x1,x0+EN.solMax-1);y1=Math.min(y1,y0+EN.solMax-1);
    const w=SOL.w,h=SOL.h;setSol(x1-x0+1,y1-y0+1);const ok=!why('solaire',x0,y0,0)&&afford('solaire');S.zprev={x0,y0,x1,y1,ok,n:solN(SOL.w,SOL.h)};if(!ok)setSol(w,h);else setSol(SOL.w,SOL.h)}
  // l'aperçu au survol, sans glisser
  updHud=(f=>function(){f.apply(this,arguments);if(S.tool==='pompe'&&S.hover&&typeof anchor==='function'){const a=anchor('pompe',S.hover,0),r=pompeDir(a.x,a.y,3,3);if(r.n>0)S.rot=r.d}if(S.tool==='cond'&&!dragC)S.cprev=S.hover?condPath(S.hover.x,S.hover.y,S.hover.x,S.hover.y):null;else if(S.tool!=='cond')S.cprev=null})(updHud);

  // ---- fiches ----
  RINSP.pompe=(b,L)=>{const r=S.eauN&&S.eauN.lien.get(b),reliees=r>=0?S.b.filter(q=>['vapeur','enrich','fission','fusion'].includes(q.k)&&S.eauN.lien.get(q)===r).length:0;// 24/12 : tout ce qui boit de l'eau, pas seulement la vapeur
    let h=L('Débit',Math.round(b.eauD||0)+' / '+EN.pompe.eau+' eau / min',b.eauQ>0?'ok':'bad')+L('Conduite',r>=0?'reliée':'aucune',r>=0?'ok':'bad')+L('Bâtiments alimentés',reliees);
    h+=`<div class="st ${b.work?'ok':'bad'}">${!b.cov?'Pas de courant : poteau à moins de 7 cases':r<0?'Pose une conduite qui touche la pompe':!reliees?'Rien ne boit au bout de la conduite':S.pw.r<.999?'Courant faible : elle pompe moins':'Pompe'}</div>`;
    return h+`<div class="tip">Une pompe donne ${EN.pompe.eau} d'eau par minute : de quoi refroidir une centrale à fission ; il en faut deux pour une centrale à fusion. La conduite peut passer sous les tapis et les poteaux.</div>`};
  RINSP.solaire=(b,L)=>{const n=solN(b.fw,b.fh),on=S.on&&S.on.has(b);return L('Taille',b.fw+' × '+b.fh+' cases')+L('Panneaux',n)+L('Puissance',n*EN.sol.kw+' kW')+
    `<div class="st ${on?'ok':'bad'}">${on?'Relié au réseau':'Pas relié : un poteau à moins de 12 cases de son bord'}</div><div class="tip">Le solaire ne brûle rien et trahit peu l'usine, mais il prend de la place : ${EN.sol.kw} kW pour 6 cases.</div>`};

  // ---- 3D : conduites, champ solaire, modèles écrits en code si Blender manque ----
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    models(M,H){if(base.models)base.models(M,H);const{mat,box,cyl,slab,glow,T}=H;
      const coque=mat('#e4e6e3',{roughness:.5,metalness:.1}),gra=mat('#2a2e33',{roughness:.6}),ora=mat('#e07a2c',{roughness:.5}),blu=mat('#3a8fd0',{roughness:.4}),fen=mat('#ff8a3a',{emissive:'#ff6a1a',emissiveIntensity:1});
      const b3=(k,nom,code)=>{M[k]=(g,b)=>window.B3D&&B3D.on&&B3D.sc&&B3D.sc[nom]&&!b.vueCode&&typeof B3DM!=='undefined'?B3DM.batiment(k,g,b,H):code(g,b)};
      b3('genb','centralebois',(g,b)=>{slab(g,5,5);box(3,1.3,3,.2,.16,0,coque,g);box(3.06,.12,3.06,.2,1.2,0,ora,g);box(1.2,.14,.06,.2,.7,1.52,fen,g);cyl(.3,2.6,.95,1.46,.7,coque,g,16);for(let k=0;k<3;k++)cyl(.1,1.4,-.5+k*.0,.28+k*.18,1.95-k*.1,mat('#8a5a30',{roughness:.9}),g,8);return{}});
      b3('pompe','pompe',(g,b)=>{slab(g,3,3);box(1.5,.9,1.3,.2,.16,0,coque,g);box(1.56,.1,1.36,.2,.85,0,blu,g);cyl(.2,1.6,-1.55,-1,0,mat('#a8b2b8',{roughness:.4,metalness:.6}),g,12);return{}});
      // pompe faite dans Blender (24/12) : le tamis et les deux arbres tournent quand elle travaille ; le tuyau de prise part de la bride arrière,
      // court à demi enterré (il passe sous les bâtiments et les tapis), suit la plage et finit dans l'eau par une crépine sous une bouée
      const aci=mat('#a8b2b8',{roughness:.4,metalness:.5}),jau=mat('#e0a92c',{roughness:.5});
      const priseMer=(g,b)=>{const T=THREE,X0=b.x+b.fw/2,Z0=b.y+b.fh/2,th=-b.d*Math.PI/2,co=Math.cos(th),si=Math.sin(th),sol=(x,z)=>hAt(X0+x*co+z*si,Z0-x*si+z*co);
        // la rangée (milieu, sinon les voisines) où l'eau est assez profonde le plus tôt
        let R=0,fin=6;{let best=99;for(const z of[0,-1,1])for(let t=2;t<16;t+=.25)if(sol(-t,z)<SEA-.4){if(t+Math.abs(z)*.6<best){best=t+Math.abs(z)*.6;R=z;fin=t+.8}break}}
        const lat=t=>{const u=Math.max(0,Math.min(1,(t-2)/1.6));return R*u*u*(3-2*u)},P=[new T.Vector3(-1.44,.16,0)];
        for(let t=1.8;t<fin+.01;t+=.4){const z=lat(t);P.push(new T.Vector3(-t,Math.max(sol(-t,z),SEA-.45)+.03,z))}
        const c=new T.CatmullRomCurve3(P),add=(o,m)=>{const q=new T.Mesh(o,m);q.castShadow=q.receiveShadow=true;g.add(q);return q},z1=P[P.length-1];
        add(new T.TubeGeometry(c,P.length*3,.13,10,false),aci);const L=c.getLength(),n=Math.max(1,Math.round(L/1.5));
        for(let i=0;i<=n;i++){const u=(i+.25)/(n+.5),o=c.getPointAt(u),q=add(new T.CylinderGeometry(.17,.17,.09,12),blu);q.position.copy(o);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),c.getTangentAt(u))}
        const cr=add(new T.CylinderGeometry(.24,.24,.36,14),gra);cr.position.set(z1.x-.1,z1.y,z1.z);
        const bo=add(new T.SphereGeometry(.17,12,8),jau);bo.position.set(z1.x-.1,SEA+.05,z1.z);const ma=add(new T.CylinderGeometry(.02,.02,.4,6),gra);ma.position.set(z1.x-.1,SEA+.35,z1.z)};
      M.pompe=(f=>function(g,b){const r=f(g,b),N={};g.traverse(n=>{if(/^(TamisP|ArbreP[01])$/.test(n.name)){N[n.name]=n;n.userData.dyn=1}});if(!N.TamisP)return r;
        if(b.x!==undefined&&S.b.includes(b))priseMer(g,b);const a0=r&&r.anim;let v=0;
        return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);v+=((b.work?1:0)-v)*Math.min(1,dt*1.5);N.TamisP.rotation.z+=dt*.7*v;N.ArbreP0.rotation.y+=dt*9*v;N.ArbreP1.rotation.y+=dt*9*v}})})(M.pompe);
      b3('vapeur','vapeur',(g,b)=>{slab(g,7,7);box(2.4,2.6,2.4,-1.6,.16,0,coque,g);box(2.46,.12,2.46,-1.6,2.3,0,ora,g);cyl(1.3,3.9,1.65,.16,1.75,mat('#b9b7b0',{roughness:.9}),g,24);box(3,1.4,1.9,1.6,.16,-1.85,coque,g);cyl(.35,6.2,-2.5,.4,-2.5,coque,g,16);return{}});
      // champ solaire (24/12, quatre pièces Blender) : le panneau 2 × 2 répété, un coffret et un robot de nettoyage par rangée, un mât au
      // coin arrière gauche ; sinon une table écrite en code, tournée comme eux vers le soleil du jeu (+z)
      const PC={},bl=()=>window.B3D&&B3D.on&&B3D.sc&&B3D.sc.solmat&&typeof B3DM!=='undefined';
      const piece=nom=>{if(PC[nom])return PC[nom];const f=bl()?B3DM.fusion(nom):null;return f?PC[nom]={g:f.g,m:f.mat}:null};
      const tableCode=()=>{const geo=new T.BoxGeometry(1.9,.06,1.6);geo.rotateX(.454);geo.translate(0,.8,0);return{g:geo,m:mat('#1d3550',{roughness:.25,metalness:.5})}};
      PW.vapeur.mat=n=>{if(!(window.B3D&&B3D.on&&B3D.sc&&B3D.sc.vapeur)||n.vueCode)return null;const a=-(n.d||0)*Math.PI/2,c=Math.cos(a),s=Math.sin(a);// mât du réseau, à côté du transformateur : il tourne avec le bâtiment
        return[n.x+3.5+2.75*c+.1*s,3.54,n.y+3.5-2.75*s+.1*c]};
      PW.wind.mat=n=>bl()&&!n.vueCode?[n.x+3.2,2.46,n.y+2.83]:null;// éolienne (24/12) : petit mât du réseau, au pied ; le modèle n'est jamais tourné
      PW.solaire.mat=n=>bl()?[n.x+.22,2.43,n.y+.05]:null;// le câble du réseau arrive en haut du mât
      M.solaire=(g,b)=>{const fw=b.fw||SOL.w,fh=b.fh||SOL.h,P=solPos(fw,fh),o=new T.Object3D(),y=.08,x0=-fw/2+1,Z=[...new Set(P.map(p=>p[1]))],long=2*Math.floor(fw/2);
        const pose=(p,L)=>{const im=new T.InstancedMesh(p.g,p.m,Math.max(1,L.length));L.forEach(([x,z],i)=>{o.position.set(x,y,z);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.count=L.length;im.castShadow=true;im.receiveShadow=true;g.add(im);return im};
        pose(piece('panneau')||tableCode(),P);
        const sol=new T.Mesh(new T.BoxGeometry(fw-.1,.08,fh-.1),mat('#8c8a80',{roughness:.95}));sol.position.y=.04;sol.receiveShadow=true;g.add(sol);
        if(!Z.length||!piece('solrobot'))return{};
        pose(piece('solcoffret'),Z.map(z=>[x0,z]));pose(piece('solmat'),[[x0,Z[0]]]);
        if(Z.length>1){const l=Z[Z.length-1]-Z[0];box(.13,.08,l,-fw/2+.12,y,Z[0]-.74+l/2,gra,g)}// chemin de câbles d'une rangée à l'autre
        const R=pose(piece('solrobot'),Z.map(z=>[0,z])),bord=-fw/2,l1=x=>Math.max(0,Math.min(1,x)),V=.4,D=long-.56,T1=D/V,cyc=2*T1+16;R.frustumCulled=false;let tc=((b.x||0)*5+(b.y||0)*11)%cyc;
        // le robot traverse sa rangée, attend 4 s au bout, revient, attend 12 s ; les rangées sont décalées
        const met=()=>{Z.forEach((z,i)=>{const u=(tc+i*cyc*.37)%cyc,q=l1(u/T1)-l1((u-T1-4)/T1);o.position.set(bord+.2+q*D,y,z);o.updateMatrix();R.setMatrixAt(i,o.matrix)});R.instanceMatrix.needsUpdate=true};met();
        return{anim(dt){if(!b.work||!dt)return;tc=(tc+dt)%cyc;met()}}}},
    init(o){if(base.init)base.init(o);const T=o.T;this.T=T;this.sc=o.scene;
      const tube=new T.CylinderGeometry(.11,.11,1,10);tube.rotateZ(Math.PI/2);const demi=new T.CylinderGeometry(.11,.11,.5,10);demi.rotateZ(Math.PI/2);
      const mt=new T.MeshStandardMaterial({color:0xb8c2c9,roughness:.35,metalness:.6}),mj=new T.MeshStandardMaterial({color:0xffffff,roughness:.4,metalness:.3});
      const mk=(g,m,n)=>{const im=new T.InstancedMesh(g,m,n);im.count=0;im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;o.scene.add(im);return im};
      this.cap=0;this.mk=(n)=>{for(const k of['seg','dem','jt','pied','bride'])if(this[k])o.scene.remove(this[k]);this.cap=n;
        this.seg=mk(tube,mt,n*2);this.dem=mk(demi,mt,n);this.jt=mk(new T.SphereGeometry(.17,10,8),mj,n);this.pied=mk(new T.BoxGeometry(.09,.4,.09),new T.MeshStandardMaterial({color:0x2a2e33,roughness:.6}),n);
        this.bride=mk((()=>{const g=new T.CylinderGeometry(.18,.18,.08,12);g.rotateZ(Math.PI/2);return g})(),new T.MeshStandardMaterial({color:0x3a8fd0,roughness:.4}),n)};
      this.mk(256);this.prev=new T.InstancedMesh(new T.BoxGeometry(.5,.5,.5),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false}),400);this.prev.count=0;this.prev.frustumCulled=false;o.scene.add(this.prev);this.cv='';this.ct=0},
    draw(dt,t,o){if(base.draw)base.draw(dt,t,o);if(!this.T||!S.cond)return;const T=this.T,dm=new T.Object3D();
      const key=(S.condV||0)+':'+S.ver;if(key!==this.cv){this.cv=key;const n=S.cond.size;if(n>this.cap)this.mk(Math.max(256,n*2));
        const c={seg:0,dem:0,jt:0,pied:0,bride:0},put=(k,x,y,z,ry,sy=1)=>{dm.position.set(x,y,z);dm.rotation.set(0,ry,0);dm.scale.set(1,sy,1);dm.updateMatrix();this[k].setMatrixAt(c[k]++,dm.matrix)};
        const Y=.46,net=S.eauN;
        for(const i of S.cond){const x=i%W,y=(i/W)|0,cx=x+.5,cz=y+.5;put('jt',cx,Y,cz,0);if((x+y)%2===0)put('pied',cx,.2,cz,0);
          if(condA(x+1,y))put('seg',cx+.5,Y,cz,0);if(condA(x,y+1))put('seg',cx,Y,cz+.5,Math.PI/2);
          for(const[dx,dy]of D){const q=cell(x+dx,y+dy);if(q&&q.b&&EAUK.includes(q.b.k)){const ry=dx?0:Math.PI/2;put('dem',cx+dx*.25,Y,cz+dy*.25,ry);put('bride',cx+dx*.46,Y,cz+dy*.46,ry)}}}
        for(const k in c){this[k].count=c[k];this[k].instanceMatrix.needsUpdate=true}
        // couleur des raccords : bleu quand l'eau coule dans le réseau, gris sinon
        const fl=new Set();if(net)for(const[b,r]of net.lien)if(b.k==='pompe'&&b.work)fl.add(r);let j=0;const cB=new T.Color(0x45a8f0),cG=new T.Color(0x9aa3aa);
        for(const i of S.cond){this.jt.setColorAt(j++,net&&fl.has(net.id.get(i))?cB:cG)}if(this.jt.instanceColor)this.jt.instanceColor.needsUpdate=true}
      // les raccords se recolorent quand une pompe démarre ou s'arrête
      if((this.ct+=dt)>1){this.ct=0;const s=S.b.filter(b=>b.k==='pompe'&&b.work).length;if(s!==this.nw){this.nw=s;this.cv=''}}
      // aperçu du tracé
      const L=S.tool==='cond'&&S.cprev||null;if(L){const col=new T.Color();L.forEach(([x,y,ok,ex],i)=>{if(i>=400)return;dm.position.set(x+.5,.46,y+.5);dm.rotation.set(0,0,0);dm.scale.set(ex?.6:1,1,ex?.6:1);dm.updateMatrix();this.prev.setMatrixAt(i,dm.matrix);this.prev.setColorAt(i,col.set(ok?0x7cff9a:0xff6b5a))});
        this.prev.count=Math.min(400,L.length);this.prev.instanceMatrix.needsUpdate=true;if(this.prev.instanceColor)this.prev.instanceColor.needsUpdate=true}else this.prev.count=0}});
  // le tracé du champ solaire reprend l'aperçu des zones d'habitation (r3d.js, plan.js)
  window.AH_EN={pas:dt=>step(dt),EN,SOL,setSol,solN,solPos,condPath,poserCond,retirerCond,reseaux,eauStep,pompeDir,condIdx};// pour les essais et la sauvegarde
}
