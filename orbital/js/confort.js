/* ---------- confort de jeu (maquette 17) ----------
   1. Démolir avec un filtre (Tout · Tapis · Poteaux · Machines) et par zone : Maj + glisser avec l'outil Démolir.
   2. R fait pivoter sur place la sélection de la vue plan (un quart de tour, autour de son coin).
   3. Part du gisement sous la foreuse, affichée près du curseur avant de la poser. */
if(window.CONFORT){
  const CF={rect:null,box:null,edge:null};window.CF=CF;
  const FILTRES=[['tout','Tout'],['tapis','Tapis'],['poteaux','Poteaux'],['machines','Machines']].concat(typeof marquerArbres==='function'?[['arbres','Arbres']]:[]);
  const garde=b=>['depot','port','house','refuge','site'].includes(b.k);
  const rmOk=b=>{const f=S.rmF||'tout';if(f==='tout')return true;if(f==='arbres')return false;if(f==='tapis')return isNode(b);if(f==='poteaux')return isPole(b);return!isNode(b)&&!isPole(b)};
  // le filtre s'applique aussi à la démolition au pinceau et à l'annulation des plans
  removeB=(f=>function(b,q){if(b&&S&&S.tool==='rm'&&!rmOk(b))return;return f(b,q)})(removeB);
  if(typeof ghostCancel==='function')ghostCancel=(f=>function(g){if(g&&S&&S.tool==='rm'&&!rmOk(g))return;return f(g)})(ghostCancel);
  // barre du filtre, sous le menu, quand l'outil Démolir est pris
  const bar=document.createElement('div');bar.id='rmf';bar.className='pn';bar.hidden=true;
  bar.innerHTML='<span>Démolir</span>'+FILTRES.map(([k,t])=>`<button data-f="${k}">${t}<b></b></button>`).join('')+'<em></em>';
  document.body.appendChild(bar);
  bar.addEventListener('click',e=>{const f=e.target.dataset&&e.target.dataset.f;if(f){S.rmF=f;majBar()}});
  const st=document.createElement('style');st.textContent=`
#rmf{position:fixed;left:12px;top:256px;display:flex;align-items:center;gap:5px;padding:7px 9px;font-size:12.5px;z-index:6}#rmf[hidden]{display:none}
#rmf span{font-weight:700;margin-right:3px}#rmf button{padding:3px 8px;font-size:12px}#rmf button.on{background:#f2b431;color:#1b1d20;border-color:#f2b431}
#rmf button b{font-weight:700;opacity:.75}
#rmc{position:fixed;pointer-events:none;z-index:7;padding:5px 9px;font-size:12.5px;font-weight:600;border-radius:4px;background:rgba(60,14,10,.92);color:#fff;white-space:nowrap;border:1px solid #ff6b5a}#rmc[hidden]{display:none}#rmc i{font-style:normal;font-weight:400;color:#f3c9c2;display:block;font-size:11.5px}
#rmf em{font-style:normal;color:var(--mu);font-size:11.5px;margin-left:5px}
#gis{position:fixed;pointer-events:none;z-index:7;padding:4px 8px;font-size:12.5px;font-weight:600;border-radius:4px;background:rgba(20,24,30,.88);color:#fff;white-space:nowrap}
#gis[hidden]{display:none}#gis.ko{color:#ff9a8a}#gis i{font-style:normal;font-weight:400;color:#b8c0c8}`;document.head.appendChild(st);
  function majBar(){const f=S.rmF||'tout',n=CF.rect?compter(CF.rect):null;
    bar.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.f===f);const q=b.querySelector('b');q.textContent=n&&n[b.dataset.f]!==undefined?' '+n[b.dataset.f]:''});
    bar.querySelector('em').textContent=f==='arbres'?'clic ou glisser : arbres à abattre':'F : filtre suivant'}
  // part du gisement sous la foreuse
  const gis=document.createElement('div');gis.id='gis';gis.hidden=true;document.body.appendChild(gis);
  let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},true);
  setInterval(()=>{if(typeof S==='undefined'||!S)return;
    bar.hidden=S.tool!=='rm';if(!bar.hidden)majBar();
    if(S.tool!=='drill'||!S.hover){gis.hidden=true;return}
    const a=anchor('drill',S.hover,S.rot),[fw,fh]=dims('drill',S.rot),ore={};let n=fw*fh;
    for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(a.x+i,a.y+j);if(c&&ORE.includes(c.t))ore[c.t]=(ore[c.t]||0)+1}
    const best=Object.entries(ore).sort((p,q)=>q[1]-p[1])[0];
    if(!best){gis.textContent='Pas de gisement ici';gis.className='ko'}
    else{const ok=best[1]>=n/2;gis.innerHTML=`${RN[best[0]]||best[0]} · ${best[1]} / ${n} cases`+(ok?'':` <i>(il en faut ${Math.ceil(n/2)})</i>`);gis.className=ok?'':'ko'}
    gis.hidden=false;gis.style.left=(mx+18)+'px';gis.style.top=(my+14)+'px'},80);
  // démolir une zone : Maj + glisser avec l'outil Démolir (3D et vue plan)
  const caseSous=e=>{if(!R||e.target.tagName!=='CANVAS')return null;const p=R.pick(e.clientX,e.clientY);return p?{x:Math.floor(p.x),y:Math.floor(p.y)}:null};
  let z0=null;
  addEventListener('pointerdown',e=>{if(typeof S==='undefined'||!S||S.tool!=='rm'||S.rmF!=='arbres'||e.button!==0)return;const c=caseSous(e);if(!c)return;
    z0=c;CF.rect={x0:c.x,y0:c.y,x1:c.x,y1:c.y};e.stopImmediatePropagation();e.preventDefault()},true);
  addEventListener('pointermove',e=>{if(!z0)return;e.stopImmediatePropagation();const c=caseSous(e);if(!c)return;
    CF.rect={x0:Math.min(z0.x,c.x),y0:Math.min(z0.y,c.y),x1:Math.max(z0.x,c.x),y1:Math.max(z0.y,c.y)};if(S.view==='p')S.selR=CF.rect},true);
  addEventListener('pointerup',e=>{if(!z0)return;e.stopImmediatePropagation();const r=CF.rect;z0=null;CF.rect=null;if(S.view==='p')S.selR=null;if(r)CF.demolir(r)},true);
  // 16/12 : glisser (sans Maj) trace la zone ; ce qui sera démoli s'allume en rouge, un compteur suit le curseur,
  // la barre du filtre compte chaque sorte ; clic droit ou Échap abandonne la zone, F change de filtre
  const dansR=(b,r)=>b.x+b.fw-1>=r.x0&&b.x<=r.x1&&b.y+b.fh-1>=r.y0&&b.y<=r.y1;
  const sorte=b=>isNode(b)?'tapis':isPole(b)?'poteaux':'machines';
  function compter(r){const n={tout:0,tapis:0,poteaux:0,machines:0};for(const b of S.b.concat(S.gh||[]))if(dansR(b,r)&&!garde(b)){n.tout++;n[sorte(b)]++}return n}
  function cibles(r){const L=S.b.filter(b=>dansR(b,r)&&!garde(b)&&rmOk(b)),G=(S.gh||[]).filter(g=>dansR(g,r)&&rmOk(g));return[L,G]}
  const rmc=document.createElement('div');rmc.id='rmc';rmc.hidden=true;document.body.appendChild(rmc);
  let cleR='';CF.vis=[];
  setInterval(()=>{if(typeof S==='undefined'||!S)return;const r=CF.rect;if(!r||S.tool!=='rm'||S.rmF==='arbres'){rmc.hidden=true;CF.vis=[];cleR='';return}
    const k=[r.x0,r.y0,r.x1,r.y1,S.rmF,S.ver].join();if(k!==cleR){cleR=k;const[L,G]=cibles(r);CF.vis=L.concat(G);const n=CF.vis.length;
      rmc.innerHTML=n?`${n} pièce${n>1?'s':''} à démolir<i>relâcher pour démolir · clic droit : abandonner</i>`:`Rien à démolir ici${S.rmF&&S.rmF!=='tout'?' avec ce filtre':''}<i>clic droit : abandonner</i>`;majBar()}
    rmc.hidden=false;rmc.style.left=(mx+18)+'px';rmc.style.top=(my+16)+'px'},60);
  const abandon=()=>{CF.rect=null;if(S.view==='p')S.selR=null;if(typeof drag!=='undefined'&&drag&&drag.rm)drag=null;z0=null;toast('Zone abandonnée.')};
  for(const ev of['pointerdown','mousedown'])addEventListener(ev,e=>{if(typeof S==='undefined'||!S||S.tool!=='rm'||e.button!==2||!CF.rect)return;e.stopImmediatePropagation();e.preventDefault();abandon()},true);// un 2e bouton pendant un glisser n'envoie pas de pointerdown
  addEventListener('keydown',e=>{if(typeof S==='undefined'||!S||S.tool!=='rm'||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
    if(e.key==='Escape'&&CF.rect){e.stopImmediatePropagation();e.preventDefault();abandon();return}
    if((e.key==='f'||e.key==='F')&&!e.ctrlKey){e.stopImmediatePropagation();e.preventDefault();const i=FILTRES.findIndex(([k])=>k===(S.rmF||'tout'));S.rmF=FILTRES[(i+1)%FILTRES.length][0];majBar();toast('Filtre : '+FILTRES[(i+1)%FILTRES.length][1]+'.')}},true);
  CF.demolir=r=>{if(S.rmF==='arbres')return marquerArbres(r);
    const[L,G]=cibles(r);
    PASSAGE.lot(()=>{L.forEach(b=>removeB(b,true));if(typeof ghostCancel==='function')G.forEach(g=>ghostCancel(g))});
    const n=L.length+G.length;if(n){sfx('rm');toast(n+' pièce'+(n>1?'s':'')+' démolie'+(n>1?'s':'')+' (prix rendu).','ok')}else toast('Rien à démolir dans cette zone'+(S.rmF&&S.rmF!=='tout'?' avec ce filtre':'')+'.','warn');return n};
  // R : faire pivoter la sélection de la vue plan sur place
  function pivoter(){return PASSAGE.lot(pivoter0)}
  function pivoter0(){const l=selList();if(!l.length)return;const x0=Math.min(...l.map(b=>b.x)),y0=Math.min(...l.map(b=>b.y));
    const avant=l.map(b=>({k:b.k,x:b.x,y:b.y,d:b.d,du:b.du,rec:b.rec}));
    let c=avant.map(p=>{const[fw,fh]=dims(p.k,p.d);return{k:p.k,rec:p.rec,d:(p.d+1)%4,du:p.du===undefined?undefined:(p.du+1)%4,dx:-(p.y-y0)-fh,dy:p.x-x0}});
    const mnx=Math.min(...c.map(p=>p.dx)),mny=Math.min(...c.map(p=>p.dy));c=c.map(p=>({...p,dx:p.dx-mnx,dy:p.dy-mny}));
    l.forEach(b=>removeB(b,true));const pose=[];let ko=0;
    for(const p of[...c].sort((a,b)=>rangPose(a)-rangPose(b))){const b=place(p.k,x0+p.dx,y0+p.dy,p.d,false,true,p.du);if(b){if(p.rec)b.rec=p.rec;pose.push(b)}else{ko++;break}}
    if(ko){// pas la place : on remet tout comme avant
      pose.forEach(b=>b.gh&&typeof ghostCancel==='function'?ghostCancel(b):removeB(b,true));for(const p of[...avant].sort((a,b)=>rangPose(a)-rangPose(b))){const b=place(p.k,p.x,p.y,p.d,false,true,p.du);if(b&&p.rec)b.rec=p.rec}
      toast('Pas la place de la faire pivoter ici.','warn');sfx('non');return}
    const W_=Math.max(...c.map(p=>p.dx+dims(p.k,p.d)[0])),H_=Math.max(...c.map(p=>p.dy+dims(p.k,p.d)[1]));S.selR={x0,y0,x1:x0+W_-1,y1:y0+H_-1};
    sfx('pose');toast('Sélection pivotée d\'un quart de tour'+(typeof DRN!=='undefined'?' : les drones la rebâtissent.':'.'),'ok');if(typeof updClip==='function')updClip()}
  CF.pivoter=pivoter;
  addEventListener('keydown',e=>{if(typeof S==='undefined'||!S||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
    if((e.key==='r'||e.key==='R')&&!e.ctrlKey&&S.view==='p'&&S.selR&&!S.paste&&!S.tool){e.stopImmediatePropagation();e.preventDefault();pivoter()}},true);
  // rectangle de la zone dans la 3D
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    init(o){if(base.init)base.init(o);const T=o.T;CF.T=T;CF.box=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xff5a46,transparent:true,opacity:.18,depthWrite:false,toneMapped:false}));
      CF.edge=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),new T.LineBasicMaterial({color:0xff5a46,toneMapped:false}));CF.box.visible=CF.edge.visible=false;o.scene.add(CF.box,CF.edge);
      CF.inst=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xff3b2a,transparent:true,opacity:.42,depthWrite:false,toneMapped:false}),600);CF.inst.count0=600;CF.inst.count=0;CF.inst.visible=false;CF.inst.frustumCulled=false;o.scene.add(CF.inst)},
    draw(dt,t,o){if(base.draw)base.draw(dt,t,o);if(!CF.box)return;const r=CF.rect;CF.box.visible=CF.edge.visible=!!r;if(!r){if(CF.inst)CF.inst.visible=false;return}
      if(CF.inst){const l=CF.vis||[],m=CF.inst,M=CF.M||(CF.M=new CF.T.Matrix4()),n=Math.min(l.length,m.count0);
        for(let i=0;i<n;i++){const b=l[i],hh=isNode(b)?.9:isPole(b)?3:2.6;M.makeScale(b.fw+.1,hh,b.fh+.1);M.setPosition(b.x+b.fw/2,hh/2,b.y+b.fh/2);m.setMatrixAt(i,M)}
        m.count=n;m.instanceMatrix.needsUpdate=true;m.visible=n>0}
      CF.box.material.opacity=CF.vis&&CF.vis.length?.07:.18;
      const w=r.x1-r.x0+1,h=r.y1-r.y0+1;CF.box.scale.set(w,1.2,h);CF.box.position.set(r.x0+w/2,.6,r.y0+h/2);CF.edge.scale.copy(CF.box.scale);CF.edge.position.copy(CF.box.position)}});
  // 4. Menu de construction en bas au centre (retour du 14/12, façon Captain of Industry / Dyson Sphere Program) :
  //    les catégories sur une rangée, les pièces de la catégorie ouverte en tuiles juste au-dessus ; consigne et filtre au-dessus du menu.
  {const st=document.createElement('style');st.textContent=`
#tools{left:50%;top:auto;bottom:10px;transform:translateX(-50%);width:600px;max-width:calc(100vw - 360px);box-sizing:border-box;display:flex;flex-wrap:wrap;justify-content:center;align-items:stretch;gap:4px;padding:6px 7px}
#tools #cats{order:3;flex-basis:100%;display:flex;justify-content:center;gap:4px;border-bottom:0;margin:0;padding:0}
#tools #cats button{width:78px;flex:0 0 auto}#cats .tt{display:none}
#tools>button[data-k]{order:1;width:136px;flex:0 0 auto}#tools>button[data-k] span:nth-of-type(1){white-space:normal;overflow:visible;line-height:1.1;font-size:12.5px}
#tools #cats:not(:only-child){border-top:0}
#tools .rot{order:2;flex-basis:100%;padding:1px 4px 3px;border-bottom:1px solid var(--ln);margin-bottom:2px}
#tools #clip{order:4;flex-basis:100%;display:flex;justify-content:center;gap:4px}#tools #clip:empty{display:none}
body:not([data-v="p"]) #tools #clip{display:none!important}/* 16/12 : caché d'emblée hors de la vue plan (il apparaissait un instant à chaque ouverture de catégorie) */
#tut{left:12px!important;top:186px!important}
#bilan{bottom:auto!important;top:186px}`;document.head.appendChild(st);
    // la consigne (#hint) et le filtre de démolition se posent juste au-dessus du menu, quelle que soit sa hauteur
    const caler=()=>{const t=$('#tools');if(!t)return;const h=t.getBoundingClientRect().height+18;const hi=$('#hint');if(hi)hi.style.bottom=h+'px';
      const f=$('#rmf');if(f){f.style.top='auto';f.style.left='50%';f.style.transform='translateX(-50%)';f.style.bottom=(h+(hi&&!hi.hidden?38:0))+'px'}};
    setInterval(caler,250);buildTools=(f=>function(){f();caler()})(buildTools);}
  // 5. Canon et aire de stockage posés sur un tapis (retours du 14/12) : ils prennent le sens du tapis survolé et remplacent les tapis
  //    sous leur empreinte (remboursés) ; le tapis entre par une trappe et ressort par l'autre
  if(typeof K!=='undefined'&&K.canon){
    const SUR=['canon','stock'];
    place=(f=>function(k,x,y,d,free,quiet,du){if(!SUR.includes(k))return f(k,x,y,d,free,quiet,du);if(why(k,x,y,d))return f(k,x,y,d,free,quiet,du);
      const[fw,fh]=dims(k,d),sous=new Set();for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const c=cell(x+i,y+j);if(c&&c.b&&c.b.k==='belt')sous.add(c.b)}
      if(!sous.size)return f(k,x,y,d,free,quiet,du);if(!free&&!afford(k)){if(!quiet){toast(K[k].nom+' : il manque '+missTxt(k)+'.','warn');sfx('non')}return null}
      for(const b of sous)removeB(b,true);return f(k,x,y,d,free,quiet,du)})(place);
    // 16/12 : sur un tapis vertical ou allant vers l'ouest, l'empreinte se décalait d'une case et les trappes manquaient le tapis :
    // on cale l'empreinte pour que l'entrée et la sortie tombent sur la ligne du tapis survolé
    anchor=(f=>function(k,p,d){const a=f(k,p,d);if(!SUR.includes(k)||!p)return a;const cx=Math.floor(p.x),cy=Math.floor(p.y),c=cell(cx,cy);
      if(!c||!c.b||c.b.k!=='belt')return a;const[fw,fh]=dims(k,d);
      for(const[ox,oy]of[[0,0],[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]){const b={k,x:a.x+ox,y:a.y+oy,d,fw,fh},P=ports(b);
        if(P.ins.concat(P.outs).every(q=>d%2?q.x===cx:q.y===cy))return{x:b.x,y:b.y}}return a})(anchor);
    window.AH_CF={anchor:(...a)=>anchor(...a),place:(...a)=>place(...a),ports:b=>ports(b),cell:(x,y)=>cell(x,y)};// pour les essais
    let vu=null;setInterval(()=>{if(typeof S==='undefined'||!S||!SUR.includes(S.tool)||!S.hover){vu=null;return}const b=bAt(S.hover.x,S.hover.y);
      if(b&&b.k==='belt'&&b!==vu){vu=b;S.rot=b.d}else if(!b||b.k!=='belt')vu=null},120)}
  // 6. Alignement (retour du 14/12) : bâtiment en main, une ligne part de chaque trappe ; elle passe au vert quand elle tombe en face
  //    d'une sortie (pour une entrée) ou d'une entrée (pour une sortie) d'un bâtiment, d'un séparateur, d'un fusionneur ou d'un bout de tapis.
  {const AL={key:'',mapK:-1,outs:null,ins:null,lv:null,lg:null};CF.al=AL;
    const cle=(x,y)=>x+','+y;
    function cartes(){if(AL.mapK===S.ver)return;AL.mapK=S.ver;const O=new Map(),I=new Map();
      for(const b of S.b){if(b.k==='belt'){const nx=b.x+D[b.d][0],ny=b.y+D[b.d][1];if(!bAt(nx,ny))O.set(cle(nx,ny),b.d);
          const px=b.x-D[b.d][0],py=b.y-D[b.d][1];if(!bAt(px,py))I.set(cle(px,py),b.d);continue}
        if(b.k==='split'){for(const d of splitDirs(b))O.set(cle(b.x+D[d][0],b.y+D[d][1]),d);I.set(cle(b.x-D[b.d][0],b.y-D[b.d][1]),b.d);continue}
        if(b.k==='merge'){O.set(cle(b.x+D[b.d][0],b.y+D[b.d][1]),b.d);for(const d of[b.d,(b.d+1)%4,(b.d+3)%4])I.set(cle(b.x-D[d][0],b.y-D[d][1]),d);continue}
        if(b.k==='cross'||!K[b.k]||(!K[b.k].in&&!K[b.k].out))continue;const P=ports(b);for(const o of P.outs)O.set(cle(o.x,o.y),o.d);for(const i of P.ins)I.set(cle(i.x,i.y),i.d)}
      AL.outs=O;AL.ins=I}
    // rayon depuis la case devant une trappe : on avance dans le sens donné tant que la case est libre
    function rayon(x,y,dx,dy,cible,dir){for(let n=0;n<30;n++){const c=cell(x,y);if(!c||(c.b&&!(c.b.k==='belt'&&n===0)))return{x,y,ok:false,n};
        if(cible.get(cle(x,y))===dir)return{x,y,ok:true,n};x+=dx;y+=dy}return{x,y,ok:false,n:30}}
    // tapis en main (retour du 14/12) : depuis le début du tracé, en arrière, vers une sortie ; depuis le bout, en avant, vers une entrée
    function lignesTapis(){const P=S.bprev;if(S.view!=='3d'||!P||!P.length)return null;const f=P[0],l=P[P.length-1],
        key='belt'+f[0]+','+f[1]+','+f[2]+'|'+l[0]+','+l[1]+','+l[2]+'|'+S.ver;if(key===AL.key)return AL.res;AL.key=key;cartes();
      const r1=rayon(f[0],f[1],-D[f[2]][0],-D[f[2]][1],AL.outs,f[2]),r2=rayon(l[0],l[1],D[l[2]][0],D[l[2]][1],AL.ins,l[2]);
      return AL.res=[{x0:f[0],y0:f[1],x1:r1.x,y1:r1.y,ok:r1.ok},{x0:l[0],y0:l[1],x1:r2.x,y1:r2.y,ok:r2.ok}]}
    function lignes(){const k=S.tool;if(k==='belt')return lignesTapis();if(!k||k==='rm'||k==='zone'||isNode({k})||isPole({k})||S.view!=='3d'||!S.hover||!K[k]||(!K[k].in&&!K[k].out))return null;
      const a=anchor(k,S.hover,S.rot),[fw,fh]=dims(k,S.rot),key=k+a.x+','+a.y+','+S.rot+','+S.ver;if(key===AL.key)return AL.res;AL.key=key;cartes();
      const P=ports({k,x:a.x,y:a.y,d:S.rot,fw,fh}),L=[];
      for(const i of P.ins){const r=rayon(i.x,i.y,-D[i.d][0],-D[i.d][1],AL.outs,i.d);L.push({x0:i.x,y0:i.y,x1:r.x,y1:r.y,ok:r.ok})}
      for(const o of P.outs){const r=rayon(o.x,o.y,D[o.d][0],D[o.d][1],AL.ins,o.d);L.push({x0:o.x,y0:o.y,x1:r.x,y1:r.y,ok:r.ok})}
      return AL.res=L}
    const base2=window.R3HOOK||{};
    window.R3HOOK=Object.assign({},base2,{
      init(o){if(base2.init)base2.init(o);const T=o.T;AL.T=T;AL.grp=new T.Group();AL.grp.renderOrder=12;o.scene.add(AL.grp);AL.box=new T.BoxGeometry(1,.05,.16);
        const m=(c,op)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthTest:false,toneMapped:false,fog:false});AL.mv=m(0x5dff8a,.95);AL.mg=m(0xffffff,.35)},
      draw(dt,t,o){if(base2.draw)base2.draw(dt,t,o);if(!AL.grp)return;const L=lignes();AL.grp.visible=!!L;if(L)AL.mv.opacity=.7+.3*Math.sin(t*6);if(!L||L===AL.vu)return;AL.vu=L;
        while(AL.grp.children.length)AL.grp.remove(AL.grp.children[0]);
        const seg=(x0,z0,x1,z1,mat,w)=>{const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);if(len<.01)return;const me=new AL.T.Mesh(AL.box,mat);me.renderOrder=12;me.scale.set(len,1,w);me.position.set((x0+x1)/2,.4,(z0+z1)/2);me.rotation.y=-Math.atan2(dz,dx);AL.grp.add(me)};
        for(const l of L){const ax=l.x0+.5,az=l.y0+.5,bx=l.x1+.5,bz=l.y1+.5;if(l.ok){seg(ax,az,bx,bz,AL.mv,1.6);seg(bx-.45,bz-.45,bx+.45,bz+.45,AL.mv,1.6);seg(bx-.45,bz+.45,bx+.45,bz-.45,AL.mv,1.6)}
          else seg(ax,az,bx,bz,AL.mg,.7)}}})}
  // 8. Mesure (retour du 14/12) : F9 ou un clic sur le compteur d'images affiche ce que coûte chaque image : simulation, préparation
  //    du rendu (processeur), attente de la carte graphique, dessins et triangles, et ce qu'il y a sur la carte
  {const M={on:false,sim:0,dr:0,fr:0,n:0,last:performance.now(),acc:{sim:0,dr:0,fr:0,n:0}};CF.mes=M;CF.gpu=()=>gpu();
    const el=document.createElement('div');el.id='mesure';el.hidden=true;document.body.appendChild(el);
    const st=document.createElement('style');st.textContent='#mesure{position:fixed;right:12px;top:150px;z-index:30;background:rgba(12,16,20,.86);color:#dfe7ee;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;padding:8px 11px;border-radius:6px;pointer-events:none;white-space:pre}#mesure b{color:#f2b431}#qual .kk{cursor:pointer}';document.head.appendChild(st);
    const bas=()=>{if(typeof R3==='undefined'||!R3||!R3.draw||R3._mes){setTimeout(bas,300);return}R3._mes=1;const d0=R3.draw;
      R3.draw=function(dt,t){const a=performance.now();const r=d0.apply(this,arguments);const e=performance.now()-a;M.acc.dr+=e;if(M.tot)M.tot.dr+=e;return r};
      step=(f=>function(dt){const a=performance.now();const r=f(dt);const e=performance.now()-a;M.acc.sim+=e;if(M.tot)M.tot.sim+=e;return r})(step);
      (function boucle(now){const A=M.acc;A.fr+=now-M.last;A.n++;M.last=now;
        if(A.fr>=1000){const k=1/A.n;M.sim=A.sim*k;M.dr=A.dr*k;M.fr=A.fr*k;A.sim=A.dr=A.fr=0;A.n=0;if(M.on)montre()}requestAnimationFrame(boucle)})(performance.now())};
    setTimeout(bas,500);
    // la carte graphique réellement utilisée (15/12 : sur un portable à deux puces, le navigateur prend souvent la puce intégrée)
    let GPU=null;const gpu=()=>{if(GPU!==null)return GPU;GPU='?';try{const c=document.querySelector('canvas'),gl=c&&(c.getContext('webgl2')||c.getContext('webgl'));if(gl){const x=gl.getExtension('WEBGL_debug_renderer_info');GPU=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}}catch(e){}return GPU};
    function montre(){const i=R3.info?R3.info():{},nb=S.b.filter(b=>b.k!=='belt').length,nt=S.b.length-nb;let no=0;for(const b of S.b)if(b.item)no++;
      const att=Math.max(0,M.fr-M.sim-M.dr);
      el.textContent='';el.innerHTML='<b>'+Math.round(1000/M.fr)+' images/s</b>  ('+M.fr.toFixed(1)+' ms par image)\n'+
        'simulation       '+M.sim.toFixed(2)+' ms\n'+'préparer l\'image  '+M.dr.toFixed(2)+' ms\n'+'carte graphique  ~'+att.toFixed(1)+' ms (attente)\n'+
        'dessins          '+(i.calls||0)+'\n'+'triangles        '+((i.triangles||0)/1e6).toFixed(2)+' M\n'+'résolution       ×'+(window.AH_PRD||1).toFixed(2)+'\n'+
        'bâtiments '+nb+' · tapis '+nt+' · objets '+no+'\n'+'carte : '+gpu().replace(/^ANGLE \(|\)$/g,'').replace(/Direct3D.*$/,'').slice(0,46)+(/Intel|UHD|Iris|SwiftShader|Basic Render/i.test(gpu())?'\n<b style="color:#ff8a6a">puce intégrée : voir la carte graphique du PC</b>':'')+'\n<span style="opacity:.6">F9 pour fermer</span>'}
    const bascule=()=>{M.on=!M.on;el.hidden=!M.on;if(M.on)montre()};
    addEventListener('keydown',e=>{if(e.key==='F9'){e.preventDefault();bascule()}});
    addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('#qual .kk')){e.stopPropagation();e.preventDefault();bascule()}},true);
  }
  // 7. Qualité du rendu (retour du 14/12 : ralentissements) : Haute (ombres 4096, résolution ×1,5), Moyenne (2048, ×1), Basse (1024, ×0,8,
  //    ombres moins souvent) ; compteur d'images par seconde à côté. Gardé dans localStorage.
  // 14/12 (lot de performances) : ombres recalculées une image sur 4 / 6 / 12 quand rien ne bouge, tout de suite quand la caméra bouge
  //    (sauf en Basse) ; rayons du détail (arbres, tapis, objets sur les tapis, animations) ; en Basse, sans anticrénelage (au chargement)
  //    et les arbres lointains sans ombre
  {const Q=[['Haute',4096,1.5,4],['Moyenne',2048,1,6],['Basse',1024,.8,12]];let qi=+(localStorage.getItem('ah.qualite')||0)||0,R=null,n=0,t0=performance.now(),fps=0,prD=1;
    const bt=document.createElement('button');bt.id='qual';bt.title='Qualité du rendu : moins d\'ombres et une résolution plus basse vont plus vite';
    const pose=()=>{const v=document.getElementById('spd');if(v&&!v.contains(bt))v.appendChild(bt)};setInterval(pose,1000);
    const appliquer=()=>{const[nom,sh,pr]=Q[qi];bt.innerHTML=nom+' <span class="kk">'+(fps?fps+' i/s':'')+'</span>';if(!R)return;
      prD=Math.min(devicePixelRatio||1,pr);R.ren.setPixelRatio(prD);R.ren.setSize(innerWidth,innerHeight);window.AH_PRD=prD;
      if(R.sun.shadow.mapSize.x!==sh){R.sun.shadow.mapSize.set(sh,sh);if(R.sun.shadow.map){R.sun.shadow.map.dispose();R.sun.shadow.map=null}}R.ren.shadowMap.needsUpdate=true;// ombres recalculées une image sur 3, 4 ou 8 ; en Basse, pas à chaque mouvement de caméra
      window.AH_SHF=Q[qi][3];window.AH_SHLENT=qi===2;window.AH_ARB=[55,35,16][qi];window.AH_ARBR=[2000,170,0][qi];window.AH_TAPL=[85,50,20][qi];window.AH_OBJL=[95,60,30][qi];/* 16/12 : rayons du détail élargis (« avec une carte graphique, ça tourne bien » ; transitions moins visibles) */window.AH_ANIM=[55,40,25][qi];window.AH_LODOMB=qi!==2};
    bt.onclick=()=>{const a=qi;qi=(qi+1)%3;localStorage.setItem('ah.qualite',qi);appliquer();if((a===2)!==(qi===2))toast('L\'anticrénelage (bords lissés) '+(qi===2?'sera coupé':'reviendra')+' au prochain chargement de la page.','ok')};
    addEventListener('resize',()=>setTimeout(appliquer,0));
    const base3=window.R3HOOK||{};
    window.R3HOOK=Object.assign({},base3,{init(o){if(base3.init)base3.init(o);R=o;appliquer()},
      draw(dt,t,o){if(base3.draw)base3.draw(dt,t,o);n++;const now=performance.now();if(now-t0>1000){fps=Math.round(n*1000/(now-t0));n=0;t0=now;bt.querySelector('.kk').textContent=fps+' i/s';
          // résolution automatique (15/12, la carte graphique limite) : sous 28 i/s, la finesse baisse par pas jusqu'aux deux tiers du réglage ;
          // au-dessus de 45 i/s, elle remonte. Changée au plus une fois par seconde, sans toucher au reste du réglage
          const pr=Math.min(devicePixelRatio||1,Q[qi][2]),lo=pr*.67;let v=prD;if(window.AH_FIXE)v=pr;else if(fps<28&&prD>lo+.01&&CF.mes&&CF.mes.fr-CF.mes.sim-CF.mes.dr>8)v=Math.max(lo,prD-.1);else if(fps>45&&prD<pr-.01)v=Math.min(pr,prD+.1);
          if(v!==prD&&R){prD=v;window.AH_PRD=v;R.ren.setPixelRatio(v);R.ren.setSize(innerWidth,innerHeight)}}
}})}
}
