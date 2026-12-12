/* ===== Vitrine : les deux hangars côte à côte, à regarder sur téléphone (variante 14c) =====
   Pas de partie : on cache l'interface du jeu, on pose un hangar « code » et un hangar « Blender », et on tourne autour au doigt. */
{const V={auto:true,last:0,foc:null};
  const c1=findSpot('depot',56,112,16);place('depot',c1[0],c1[1],0,true);const hA=S.b[S.b.length-1];hA.vue='code';hA.hno=1;
  const c2=findSpot('depot',c1[0]+11,c1[1],10);place('depot',c2[0],c2[1],0,true);const hB=S.b[S.b.length-1];hB.vue='blender';hB.hno=1;
  S.tu.off=true;S.paused=false;closeModal();S.tool=null;
  const mid=()=>{const a=ctr(hA),b=ctr(hB);return{x:(a.x+b.x)/2,z:(a.y+b.y)/2}};
  const por=()=>innerHeight>innerWidth*1.1,cam=R3.cam,m0=mid();Object.assign(cam,{tx:m0.x,tz:m0.z,ty:1.5,dist:por()?60:30,yaw:.75,pitch:.42});
  // tout cacher sauf la vue 3D
  const ov=document.createElement('div');ov.id='vit';document.body.appendChild(ov);
  for(const e of[...document.body.children])if(e!==ov&&e!==R3.el&&!e.contains(R3.el)&&e.tagName!=='SCRIPT'&&e.tagName!=='STYLE')e.style.display='none';
  const st=document.createElement('style');st.textContent=`#toast,#fzB,#fzmini,#tut,#modal,#tip,.goal,#insp{display:none!important}
#vit{position:fixed;inset:0;z-index:20;touch-action:none;font-family:Outfit,Inter,system-ui,sans-serif;color:#fff;-webkit-user-select:none;user-select:none}
#vit h1{position:absolute;left:0;right:0;top:max(10px,env(safe-area-inset-top));margin:0;text-align:center;font-size:17px;font-weight:700;text-shadow:0 1px 4px #0008}
#vit h1 small{display:block;font-size:12px;font-weight:500;opacity:.85}
.vl{position:absolute;transform:translate(-50%,-100%);padding:6px 11px;border-radius:999px;font-size:14px;font-weight:700;white-space:nowrap;pointer-events:none;box-shadow:0 2px 8px #0005}
.vl.c{background:#2b2f35;border:2px solid #9aa3ab}.vl.b{background:#e2ad2b;color:#1a1c1f}
#vb{position:absolute;left:0;right:0;bottom:max(12px,env(safe-area-inset-bottom));display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:0 10px}
#vb button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #ffffff40;background:rgba(24,27,31,.88);color:#fff;font:600 14px Outfit,Inter,sans-serif}
#vb button.on{background:#f2b431;color:#1a1c1f;border-color:#f2b431}`;document.head.appendChild(st);
  ov.innerHTML=`<h1>Le hangar de stockage : code ou Blender ?<small>Glisse pour tourner · pince pour zoomer</small></h1>
<div class="vl c" id="vlA">Écrit en code</div><div class="vl b" id="vlB">Fait dans Blender</div>
<div id="vb"><button data-f="deux" class="on">Les deux</button><button data-f="A">Code</button><button data-f="B">Blender</button><button data-f="toit">Toits</button><button id="vt" class="on">Tourne</button></div>`;
  const lA=ov.querySelector('#vlA'),lB=ov.querySelector('#vlB'),vt=ov.querySelector('#vt');
  const go=f=>{V.foc=f;ov.querySelectorAll('[data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f===f));const m=mid(),a=ctr(hA),b=ctr(hB);
    const k=por()?1.5:1,T={deux:{x:m.x,z:m.z,d:por()?60:30,p:.42},A:{x:a.x,z:a.y,d:15*k,p:.32},B:{x:b.x,z:b.y,d:15*k,p:.32},toit:{x:m.x,z:m.z,d:26*k,p:1.05}}[f];V.tgt=T};
  ov.querySelectorAll('[data-f]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();go(b.dataset.f)}));
  vt.addEventListener('click',e=>{e.stopPropagation();V.auto=!V.auto;vt.classList.toggle('on',V.auto)});
  // gestes : un doigt tourne, deux doigts zooment ; molette sur PC
  const P=new Map();let d0=0,dist0=0;
  ov.addEventListener('pointerdown',e=>{if(e.target.closest('#vb'))return;ov.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});V.last=performance.now();V.tgt=null;
    if(P.size===2){const[a,b]=[...P.values()];d0=Math.hypot(a.x-b.x,a.y-b.y);dist0=cam.dist}});
  ov.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;V.last=performance.now();
    if(P.size===1){cam.yaw-=(e.clientX-p.x)*.009;cam.pitch=clamp(cam.pitch+(e.clientY-p.y)*.006,.06,1.35)}
    p.x=e.clientX;p.y=e.clientY;if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(d0>0)cam.dist=clamp(dist0*d0/d,7,70)}});
  const fin=e=>{P.delete(e.pointerId);d0=0};ov.addEventListener('pointerup',fin);ov.addEventListener('pointercancel',fin);
  ov.addEventListener('wheel',e=>{e.preventDefault();cam.dist=clamp(cam.dist*(1+Math.sign(e.deltaY)*.1),7,70);V.last=performance.now()},{passive:false});
  let tp=performance.now();
  const loop=now=>{const dt=Math.min(.05,(now-tp)/1000);tp=now;
    if(V.tgt){const k=Math.min(1,dt*3);cam.tx+=(V.tgt.x-cam.tx)*k;cam.tz+=(V.tgt.z-cam.tz)*k;cam.dist+=(V.tgt.d-cam.dist)*k;cam.pitch+=(V.tgt.p-cam.pitch)*k}
    if(V.auto&&now-V.last>3500)cam.yaw+=dt*.16;cam.ty=1.5;
    for(const[l,h]of[[lA,hA],[lB,hB]]){const c=ctr(h),q=R3.project(c.x,6.2,c.y);l.style.left=q.x+'px';l.style.top=q.y+'px'}
    requestAnimationFrame(loop)};requestAnimationFrame(loop)}
