/* Maquette de comparaison (09/12) : la même petite usine et son quartier, rendus dans trois styles.
   « Avant » = la maquette 8 telle quelle ; A = la côte du Nord polie ; B = une lune glacée avant la longue nuit.
   Les styles passent par les crochets window.R3HOOK de r3d.js (couleurs, salissure, socles, trappes, lumière, modèles). */
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
const CX=40,CY=40,UX=CX-20,UY=CY-11,GX=UX+20,GZ=UY+11;
let PLAN=null,R3=null,sty="A",tour=true,lastTouch=0,vue=0,deco=null,yaw=.75,pitch=.22;

const TXT={
  av:'Les modèles tels qu\'ils sont dans la maquette 8 : couleurs vives, socles blancs, grosses trappes fluo, sol uni.',
  A:'La côte du Nord, polie. Couleurs ternies et gris chauds, salissure au pied des murs et coulures, ombre dans les recoins, socles de béton sali, trappes plus petites, soleil d\'automne rasant, terrain calme et forêt de pins autour de l\'usine.',
  B:'Une lune glacée avant la longue nuit. Régolithe gris-bleu, cratères et plaques de glace, givre sur les toits, fenêtres allumées, géante gazeuse dans un ciel noir ; les immeubles deviennent des modules habitables. Les machines sont les mêmes, givrées : il faudrait ensuite les adapter (réacteur, astroport…).'};

/* ---- sol, ciel et décor de chaque style ---- */
function tex(f,n=1024){const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
function alea(seed){let r=seed;return()=>(r=(r*9301+49297)%233280)/233280}
function decor(s){const T=THREE,g=new T.Group(),R=alea(11),W=128,px=x=>(x-(GX-W/2))*1024/W,pz=z=>(z-(GZ-W/2))*1024/W;
  const base={av:'#7d9a5e',A:'#6f8550',B:'#7a8291'}[s];
  const sol=new T.Mesh(new T.CircleGeometry(1300,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:lin(base),roughness:1}));sol.position.set(GX,-.03,GZ);sol.receiveShadow=true;g.add(sol);
  if(s!=='av'){
    const t=tex((x,n)=>{x.fillStyle=base;x.fillRect(0,0,n,n);
      const blob=(cx,cy,r,col,a)=>{const gr=x.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=a;x.fillStyle=gr;x.fillRect(cx-r,cy-r,2*r,2*r);x.globalAlpha=1};
      if(s==='A'){for(let i=0;i<260;i++)blob(R()*n,R()*n,20+R()*90,['#83975a','#62774a','#8f9560','#56693f'][i%4],.22);
        // cour de terre battue sous l'usine, bords adoucis, traces de roues
        x.save();x.filter='blur(14px)';x.fillStyle='#8a8070';x.fillRect(px(UX-3),pz(UY-3),px(UX+31)-px(UX-3),pz(UY+16)-pz(UY-3));x.fillRect(px(UX+15),pz(UY+10),px(UX+24)-px(UX+15),pz(UY+20)-pz(UY+10));x.restore();
        for(let i=0;i<900;i++){x.fillStyle=R()<.5?'rgba(60,52,40,.18)':'rgba(170,160,140,.16)';x.fillRect(px(UX-3)+R()*(px(UX+31)-px(UX-3)),pz(UY-3)+R()*(pz(UY+16)-pz(UY-3)),2+R()*5,2+R()*5)}
        x.strokeStyle='rgba(70,60,45,.25)';x.lineWidth=5;for(const yy of [UY+5.5,UY+6.3]){x.beginPath();x.moveTo(px(UX-3),pz(yy));x.lineTo(px(UX+31),pz(yy));x.stroke()}}
      else{for(let i=0;i<300;i++)blob(R()*n,R()*n,15+R()*80,['#858d9c','#6c7382','#959cab','#5e6573'][i%4],.25);
        for(let i=0;i<4000;i++){x.fillStyle=R()<.5?'rgba(40,44,55,.3)':'rgba(200,210,225,.2)';x.fillRect(R()*n,R()*n,1+R()*2,1+R()*2)}
        for(let i=0;i<46;i++){let cx=R()*n,cy=R()*n;const r=8+R()*(i<6?70:30);if(cx>px(UX-4)&&cx<px(UX+43)&&cy>pz(UY-4)&&cy<pz(UY+25))continue;
          const gr=x.createRadialGradient(cx-r*.15,cy-r*.15,r*.1,cx,cy,r);gr.addColorStop(0,'rgba(40,44,54,.55)');gr.addColorStop(.75,'rgba(70,75,88,.35)');gr.addColorStop(.92,'rgba(190,198,212,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}
        for(let i=0;i<40;i++)blob(R()*n,R()*n,20+R()*60,'#dfe8f3',.55);
        x.save();x.filter='blur(10px)';x.fillStyle='#5b616c';x.fillRect(px(UX-3),pz(UY-3),px(UX+31)-px(UX-3),pz(UY+16)-pz(UY-3));x.fillRect(px(UX+15),pz(UY+10),px(UX+24)-px(UX+15),pz(UY+20)-pz(UY+10));x.restore();
        x.strokeStyle='rgba(30,34,42,.35)';x.lineWidth=4;for(const yy of [UY+5.5,UY+6.3]){x.beginPath();x.moveTo(px(UX-3),pz(yy));x.lineTo(px(UX+31),pz(yy));x.stroke()}}
      // bords fondus dans le sol lointain
      const gr=x.createRadialGradient(n/2,n/2,n*.36,n/2,n/2,n*.5);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,base);x.fillStyle=gr;x.fillRect(0,0,n,n)});
    const p=new T.Mesh(new T.PlaneGeometry(W,W).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:t,roughness:1}));p.position.set(GX,-.015,GZ);p.receiveShadow=true;g.add(p)}
  // pins (A et avant) ou rochers (B), hors de l'usine et du quartier
  const libre=(x,z)=>!(x>UX-5&&x<UX+43&&z>UY-5&&z<UY+26);
  const pts=[];for(let i=0;i<2600&&pts.length<(s==='B'?160:230);i++){const a=R()*Math.PI*2,d=12+Math.pow(R(),.8)*55,x=GX+Math.cos(a)*d*1.3,z=GZ+Math.sin(a)*d;if(libre(x,z))pts.push([x,z,.6+R()*.7,R()*6])}
  const o=new T.Object3D(),inst=(geo,m,f)=>{const im=new T.InstancedMesh(geo,m,pts.length);pts.forEach((p,i)=>{f(o,p);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;g.add(im)};
  if(s==='B'){const geo=new T.DodecahedronGeometry(1,0);inst(geo,new T.MeshStandardMaterial({color:lin('#5c626e'),roughness:.9,flatShading:true}),(o,[x,z,k,r])=>{o.position.set(x,k*.2,z);o.rotation.set(r,r*2,r*.5);o.scale.set(k*1.4,k*.8,k*1.1)})}
  else{const c1=new T.ConeGeometry(1,1.4,7),c2=new T.ConeGeometry(.75,1.2,7),tr=new T.CylinderGeometry(.12,.14,1,6),fm=new T.MeshStandardMaterial({color:lin(s==='A'?'#43573f':'#3a6a34'),roughness:.9,flatShading:true});
    inst(tr,new T.MeshStandardMaterial({color:lin('#5a4634'),roughness:.9}),(o,[x,z,k])=>{o.rotation.set(0,0,0);o.position.set(x,.5*k,z);o.scale.set(k,k,k)});
    inst(c1,fm,(o,[x,z,k,r])=>{o.rotation.set(0,r,0);o.position.set(x,1.6*k,z);o.scale.set(k*1.2,k*1.8,k*1.2)});
    inst(c2,fm,(o,[x,z,k,r])=>{o.rotation.set(0,r,0);o.position.set(x,3.3*k,z);o.scale.set(k*1.1,k*1.7,k*1.1)})}
  if(s==='B'){// géante gazeuse à anneau, loin dans le ciel noir
    const pt=tex((x,n)=>{const c=n/2,r=n*.3;x.save();x.beginPath();x.arc(c,c,r,0,7);x.clip();x.translate(c,c);x.rotate(-.32);const bd=['#c9a57b','#b0855e','#dcc7a3','#a06e4c','#cfb28c','#b98d64','#e0cfae'];
        for(let y=-r,i=0;y<r;i++){const h=r*(.05+((i*37)%7)/60);x.fillStyle=bd[i%bd.length];x.fillRect(-r,y,2*r,h+1);y+=h}x.rotate(.32);x.translate(-c,-c);
        const sh=x.createRadialGradient(c-r*.35,c-r*.35,r*.2,c,c,r*1.05);sh.addColorStop(0,'rgba(255,240,220,.15)');sh.addColorStop(.6,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(3,5,12,.92)');x.fillStyle=sh;x.fillRect(0,0,n,n);x.restore();
        x.strokeStyle='rgba(225,210,185,.4)';x.lineWidth=n*.018;x.beginPath();x.ellipse(c,c,r*1.6,r*.28,-.32,Math.PI*.98,Math.PI*2.02);x.stroke()},512);
    const sp=new T.Sprite(new T.SpriteMaterial({map:pt,fog:false,depthWrite:false,transparent:true}));sp.scale.set(560,560,1);sp.renderOrder=-1;g.add(sp);PLAN=sp}
  R3.scene.add(g);return g}

function ciel(s){const c=$('#etoiles');if(s!=='B'||c.dataset.ok)return;c.dataset.ok=1;c.width=innerWidth*2;c.height=innerHeight*2;const x=c.getContext('2d'),R=alea(5);
  for(let i=0;i<500;i++){x.fillStyle='rgba(255,255,255,'+(.2+R()*.7)+')';const r=R()<.94?1:2.2;x.fillRect(R()*c.width,R()*c.height*.8,r,r)}}

/* ---- la scène : deux foreuses, fonderie, presse, stockage, centrale, pylônes, marché et quartier ---- */
function vider(){for(const c of S.g){c.t='herbe';c.lock=false;c.b=null;c.zone=null}S.b=[];S.zones=[];TUTO=[];S.tuto=false;S.sel=null;S.hovB=null;S.ver++;S.zver++;S.mapv++}
function usine(){vider();const P=(k,x,y)=>mkB(k,UX+x,UY+y,0);
  const fore=(x,y,t)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++)cell(UX+x+i,UY+y+j).t=t;return P('drill',x,y)};
  const tapis=(x0,x1,y,it)=>{for(let x=x0;x<=x1;x++){const b=P('belt',x,y);if((x-x0)%2===0){b.item=it;b.p=Math.random()}}};
  fore(0,0,'fer');tapis(4,6,2,'fer');P('smelter',7,0);tapis(12,14,2,'lingot');P('press',15,0);tapis(21,23,2,'plaque');const st=P('stock',24,0);st.res='plaque';st.n=150;
  fore(0,8,'charbon');tapis(4,6,11,'charbon');const g=P('gen',7,8);g.inv.charbon=6;g.fuel=10;
  P('pole',15,9);P('pole',29,6);
  const f=P('market',18,14);f.inv.poisson=150;f.inv.charbon=150;
  const z=placeZone(UX+24,UY+9,UX+40,UY+22,true);if(z){while(growZone(z,true));if(sty==='B')z.trees=[]}
  S.ver++;S.zver++}

/* ---- caméra : trois vues ---- */
const VUES=[[UX-2,UY-2,UX+41,UY+23,6],[UX-1,UY-1,UX+31,UY+16,6],[UX+16,UY+8,UX+41,UY+23,9]];
function cadre(){const[x0,y0,x1,y1,ht]=VUES[vue],w=x1-x0,h=y1-y0,r=.5*Math.hypot(w,h,ht)+.5,cv=R3.camera,vf=cv.fov*Math.PI/180,
    fr=(innerHeight-$('#bas').offsetHeight-60)/innerHeight,hf=2*Math.atan(Math.tan(vf/2)*cv.aspect);
  Object.assign(R3.cam,{tx:(x0+x1)/2,tz:(y0+y1)/2,ty:ht*.3,dist:clamp(r/Math.sin(Math.min(vf*fr,hf)/2)*.92,8,260),pitch})}
let vo='';function decale(){const W=innerWidth,H=innerHeight,oy=Math.round(($('#bas').offsetHeight-50)/2),k=W+'/'+H+'/'+oy;if(k===vo)return;vo=k;R3.camera.setViewOffset(W,H,0,oy,W,H);R3.camera.updateProjectionMatrix()}

function gestes(el){const Pt=new Map();let d0=0,z0=0;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);Pt.set(e.pointerId,{x:e.clientX,y:e.clientY});lastTouch=performance.now();if(Pt.size===2){const[a,b]=[...Pt.values()];d0=Math.hypot(a.x-b.x,a.y-b.y);z0=R3.cam.dist}});
  el.addEventListener('pointermove',e=>{const p=Pt.get(e.pointerId);if(!p)return;lastTouch=performance.now();
    if(Pt.size===1){R3.cam.yaw-=(e.clientX-p.x)*.009;R3.cam.pitch=clamp(R3.cam.pitch+(e.clientY-p.y)*.006,.12,1.45)}
    p.x=e.clientX;p.y=e.clientY;if(Pt.size===2){const[a,b]=[...Pt.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(d0>0)R3.cam.dist=clamp(z0*d0/d,4,260)}});
  const up=e=>{Pt.delete(e.pointerId);d0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();R3.cam.dist=clamp(R3.cam.dist*Math.exp(e.deltaY*.0012),4,260);lastTouch=performance.now()},{passive:false})}

function style(s){sty=s;if(R3){yaw=R3.cam.yaw;const d=R3.cam.dist;R3.dispose();R3=null;style.d=d}
  pitch=s==='B'?.14:.22;window.R3HOOK=styleHook(s);document.body.className='s-'+s;R3=R3D();R3.cam.yaw=yaw;gestes(R3.el);R3.resize();vo='';
  usine();PLAN=null;deco=decor(s);ciel(s);cadre();
  document.querySelectorAll('#styles button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));$('#fd').textContent=TXT[s]}
function boot(){newGame();S.paused=false;S.colons=999;S.tech={cuivre:true,usinage:true};
  document.querySelectorAll('#styles button').forEach(b=>b.onclick=()=>style(b.dataset.s));
  document.querySelectorAll('#vues button').forEach((b,i)=>b.onclick=()=>{vue=i;document.querySelectorAll('#vues button').forEach((c,j)=>c.classList.toggle('on',i===j));cadre()});
  $('#bTour').onclick=()=>{tour=!tour;$('#bTour').classList.toggle('on',tour)};$('#plie').onclick=()=>{document.body.classList.toggle('plie');vo='';cadre()};
  addEventListener('resize',()=>{if(R3){R3.resize();vo=''}});
  style('A');let last=performance.now();
  (function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
    step(dt);S.time=SEASON*.3;S.snow=0;S.pw.r=1;
    for(const b of S.b){b.staff=true;b.cov=true;if(isMach(b)||b.k==='market')b.work=true;if(b.k==='market'){b.inv.poisson=150;b.inv.charbon=150}if(b.k==='stock'){b.res='plaque';b.n=150}if(b.k==='gen'){b.inv.charbon=6;b.fuel=10}}
    if(tour&&now-lastTouch>3000)R3.cam.yaw+=dt*.12;
    decale();R3.draw(dt,now/1000);requestAnimationFrame(loop)})(last)}
boot();
