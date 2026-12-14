/* ---------- confort de jeu (maquette 17) ----------
   1. Démolir avec un filtre (Tout · Tapis · Poteaux · Machines) et par zone : Maj + glisser avec l'outil Démolir.
   2. R fait pivoter sur place la sélection de la vue plan (un quart de tour, autour de son coin).
   3. Part du gisement sous la foreuse, affichée près du curseur avant de la poser. */
if(window.CONFORT){
  const CF={rect:null,box:null,edge:null};window.CF=CF;
  const FILTRES=[['tout','Tout'],['tapis','Tapis'],['poteaux','Poteaux'],['machines','Machines']];
  const garde=b=>['depot','port','house','refuge','site'].includes(b.k);
  const rmOk=b=>{const f=S.rmF||'tout';if(f==='tout')return true;if(f==='tapis')return isNode(b);if(f==='poteaux')return isPole(b);return!isNode(b)&&!isPole(b)};
  // le filtre s'applique aussi à la démolition au pinceau et à l'annulation des plans
  removeB=(f=>function(b,q){if(b&&S&&S.tool==='rm'&&!rmOk(b))return;return f(b,q)})(removeB);
  if(typeof ghostCancel==='function')ghostCancel=(f=>function(g){if(g&&S&&S.tool==='rm'&&!rmOk(g))return;return f(g)})(ghostCancel);
  // barre du filtre, sous le menu, quand l'outil Démolir est pris
  const bar=document.createElement('div');bar.id='rmf';bar.className='pn';bar.hidden=true;
  bar.innerHTML='<span>Démolir</span>'+FILTRES.map(([k,t])=>`<button data-f="${k}">${t}</button>`).join('')+'<em>Maj + glisser : une zone</em>';
  document.body.appendChild(bar);
  bar.addEventListener('click',e=>{const f=e.target.dataset&&e.target.dataset.f;if(f){S.rmF=f;majBar()}});
  const st=document.createElement('style');st.textContent=`
#rmf{position:fixed;left:12px;top:256px;display:flex;align-items:center;gap:5px;padding:7px 9px;font-size:12.5px;z-index:6}#rmf[hidden]{display:none}
#rmf span{font-weight:700;margin-right:3px}#rmf button{padding:3px 8px;font-size:12px}#rmf button.on{background:#f2b431;color:#1b1d20;border-color:#f2b431}
#rmf em{font-style:normal;color:var(--mu);font-size:11.5px;margin-left:5px}
#gis{position:fixed;pointer-events:none;z-index:7;padding:4px 8px;font-size:12.5px;font-weight:600;border-radius:4px;background:rgba(20,24,30,.88);color:#fff;white-space:nowrap}
#gis[hidden]{display:none}#gis.ko{color:#ff9a8a}#gis i{font-style:normal;font-weight:400;color:#b8c0c8}`;document.head.appendChild(st);
  function majBar(){const f=S.rmF||'tout';bar.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.f===f))}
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
  addEventListener('pointerdown',e=>{if(typeof S==='undefined'||!S||S.tool!=='rm'||!e.shiftKey||e.button!==0)return;const c=caseSous(e);if(!c)return;
    z0=c;CF.rect={x0:c.x,y0:c.y,x1:c.x,y1:c.y};e.stopImmediatePropagation();e.preventDefault()},true);
  addEventListener('pointermove',e=>{if(!z0)return;e.stopImmediatePropagation();const c=caseSous(e);if(!c)return;
    CF.rect={x0:Math.min(z0.x,c.x),y0:Math.min(z0.y,c.y),x1:Math.max(z0.x,c.x),y1:Math.max(z0.y,c.y)};if(S.view==='p')S.selR=CF.rect},true);
  addEventListener('pointerup',e=>{if(!z0)return;e.stopImmediatePropagation();const r=CF.rect;z0=null;CF.rect=null;if(S.view==='p')S.selR=null;if(r)CF.demolir(r)},true);
  CF.demolir=r=>{
    const dans=b=>b.x+b.fw-1>=r.x0&&b.x<=r.x1&&b.y+b.fh-1>=r.y0&&b.y<=r.y1;
    const L=S.b.filter(b=>dans(b)&&!garde(b)&&rmOk(b)),G=(S.gh||[]).filter(g=>dans(g)&&rmOk(g));
    L.forEach(b=>removeB(b,true));if(typeof ghostCancel==='function')G.forEach(g=>ghostCancel(g));
    const n=L.length+G.length;if(n){sfx('rm');toast(n+' pièce'+(n>1?'s':'')+' démolie'+(n>1?'s':'')+' (prix rendu).','ok')}else toast('Rien à démolir dans cette zone'+(S.rmF&&S.rmF!=='tout'?' avec ce filtre':'')+'.','warn');return n};
  // R : faire pivoter la sélection de la vue plan sur place
  function pivoter(){const l=selList();if(!l.length)return;const x0=Math.min(...l.map(b=>b.x)),y0=Math.min(...l.map(b=>b.y));
    const avant=l.map(b=>({k:b.k,x:b.x,y:b.y,d:b.d,du:b.du,rec:b.rec}));
    let c=avant.map(p=>{const[fw,fh]=dims(p.k,p.d);return{k:p.k,rec:p.rec,d:(p.d+1)%4,du:p.du===undefined?undefined:(p.du+1)%4,dx:-(p.y-y0)-fh,dy:p.x-x0}});
    const mnx=Math.min(...c.map(p=>p.dx)),mny=Math.min(...c.map(p=>p.dy));c=c.map(p=>({...p,dx:p.dx-mnx,dy:p.dy-mny}));
    l.forEach(b=>removeB(b,true));const pose=[];let ko=0;
    for(const p of[...c].sort((a,b)=>isNode(a)-isNode(b))){const b=place(p.k,x0+p.dx,y0+p.dy,p.d,false,true,p.du);if(b){if(p.rec)b.rec=p.rec;pose.push(b)}else{ko++;break}}
    if(ko){// pas la place : on remet tout comme avant
      pose.forEach(b=>b.gh&&typeof ghostCancel==='function'?ghostCancel(b):removeB(b,true));for(const p of[...avant].sort((a,b)=>isNode(a)-isNode(b))){const b=place(p.k,p.x,p.y,p.d,false,true,p.du);if(b&&p.rec)b.rec=p.rec}
      toast('Pas la place de la faire pivoter ici.','warn');sfx('non');return}
    const W_=Math.max(...c.map(p=>p.dx+dims(p.k,p.d)[0])),H_=Math.max(...c.map(p=>p.dy+dims(p.k,p.d)[1]));S.selR={x0,y0,x1:x0+W_-1,y1:y0+H_-1};
    sfx('pose');toast('Sélection pivotée d\'un quart de tour'+(typeof DRN!=='undefined'?' : les drones la rebâtissent.':'.'),'ok');if(typeof updClip==='function')updClip()}
  CF.pivoter=pivoter;
  addEventListener('keydown',e=>{if(typeof S==='undefined'||!S||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
    if((e.key==='r'||e.key==='R')&&!e.ctrlKey&&S.view==='p'&&S.selR&&!S.paste&&!S.tool){e.stopImmediatePropagation();e.preventDefault();pivoter()}},true);
  // rectangle de la zone dans la 3D
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    init(o){if(base.init)base.init(o);const T=o.T;CF.box=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xff5a46,transparent:true,opacity:.18,depthWrite:false,toneMapped:false}));
      CF.edge=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),new T.LineBasicMaterial({color:0xff5a46,toneMapped:false}));CF.box.visible=CF.edge.visible=false;o.scene.add(CF.box,CF.edge)},
    draw(dt,t,o){if(base.draw)base.draw(dt,t,o);if(!CF.box)return;const r=CF.rect;CF.box.visible=CF.edge.visible=!!r;if(!r)return;
      const w=r.x1-r.x0+1,h=r.y1-r.y0+1;CF.box.scale.set(w,1.2,h);CF.box.position.set(r.x0+w/2,.6,r.y0+h/2);CF.edge.scale.copy(CF.box.scale);CF.edge.position.copy(CF.box.position)}});
  // 4. Menu de construction en bas au centre (retour du 14/12, façon Captain of Industry / Dyson Sphere Program) :
  //    les catégories sur une rangée, les pièces de la catégorie ouverte en tuiles juste au-dessus ; consigne et filtre au-dessus du menu.
  {const st=document.createElement('style');st.textContent=`
#tools{left:50%;top:auto;bottom:10px;transform:translateX(-50%);width:auto;max-width:calc(100vw - 680px);min-width:520px;display:flex;flex-wrap:wrap;justify-content:center;align-items:stretch;gap:4px;padding:6px 7px}
#tools #cats{order:3;flex-basis:100%;display:flex;justify-content:center;gap:4px;border-bottom:0;margin:0;padding:0}
#tools #cats button{width:78px;flex:0 0 auto}#cats .tt{display:none}
#tools>button[data-k]{order:1;width:128px;flex:0 0 auto}
#tools #cats:not(:only-child){border-top:0}
#tools .rot{order:2;flex-basis:100%;padding:1px 4px 3px;border-bottom:1px solid var(--ln);margin-bottom:2px}
#tools #clip{order:4;flex-basis:100%;display:flex;justify-content:center;gap:4px}#tools #clip:empty{display:none}
#tut{left:12px!important;top:186px!important}
#bilan{bottom:auto!important;top:186px}`;document.head.appendChild(st);
    // la consigne (#hint) et le filtre de démolition se posent juste au-dessus du menu, quelle que soit sa hauteur
    const caler=()=>{const t=$('#tools');if(!t)return;const cl=$('#clip');if(cl)cl.style.display=S&&S.view==='p'?'flex':'none';const h=t.getBoundingClientRect().height+18;const hi=$('#hint');if(hi)hi.style.bottom=h+'px';
      const f=$('#rmf');if(f){f.style.top='auto';f.style.left='50%';f.style.transform='translateX(-50%)';f.style.bottom=(h+(hi&&!hi.hidden?38:0))+'px'}};
    setInterval(caler,250);}
}
