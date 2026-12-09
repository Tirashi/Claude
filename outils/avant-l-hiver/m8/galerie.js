/* ---------- Avant l'hiver : galerie des modèles 3D (un bâtiment à la fois, sur téléphone) ---------- */
// La simulation et le rendu 3D sont ceux de la maquette 8 ; la carte est vide et cachée (GALERIE).
function toast(){}function sfx(){}function openPack(){}
function costTxt(k){const c=Object.entries(K[k].cost||{});return c.length?c.map(([r,n])=>n+' '+rn(r)).join(', '):'—'}
const CX=40,CY=40;
const ENT=[
  {k:'drill'},{k:'saw'},{k:'smelter'},{k:'wire'},{k:'press'},{k:'asm'},{k:'fishery'},{k:'gen'},{k:'pole'},
  {k:'stock',nom:'Aire de stockage (vrac)',res:'charbon'},{k:'stock',nom:'Aire de stockage (palettes)',res:'plaque'},
  {k:'heat'},{k:'canteen'},{k:'market',nom:'Magasin du village (ancien)'},{k:'house'},{k:'depot'},{k:'port'},
  {id:'tapis',nom:'Tapis, fusionneur, séparateur',desc:'Une boucle de tapis avec ses virages ; un séparateur envoie une partie des marchandises par une bretelle, qu\'un fusionneur ramène dans la boucle. En bas, une ligne sans issue : bouchée, elle s\'arrête (bande plus sombre).'},
  {id:'quartier',nom:'Quartier d\'habitation',desc:'Une zone d\'habitation pleine : rues, lampadaires, arbres et immeubles ouvriers poussent tout seuls autour de la chaufferie et de la cantine.'},
  {id:'gamme',nom:'Toute la gamme',desc:'Tous les bâtiments côte à côte, pour comparer leurs tailles. Le personnage mesure 1,80 m.'},
];
const HT={drill:8,saw:4,fishery:4,smelter:8.5,wire:5,press:7,asm:5.5,gen:15.5,stock:4,market:4,heat:7,canteen:4,pole:8.5,house:11,depot:7,port:9.5};
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
let cur=0,R3,on=true,tour=true,ech=false,lastTouch=0,frame={tx:CX,tz:CY,dist:30};

function vider(){for(const c of S.g){c.t='herbe';c.lock=false;c.b=null;c.zone=null}S.b=[];S.zones=[];TUTO=[];S.tuto=false;S.sel=null;S.hovB=null;S.ver++;S.zver++;S.mapv++}
function poser(k,x,y,d=0){const[fw,fh]=dims(k,d);if(k==='drill')for(let j=0;j<fh;j++)for(let i=0;i<fw;i++)cell(x+i,y+j).t='fer';
  const b=mkB(k,x,y,d);if(k==='saw')b.n=30;if(k==='market'){b.inv.poisson=150;b.inv.charbon=150}if(k==='gen'){b.inv.charbon=6;b.fuel=10}return b}
function poserCentre(k){const[fw,fh]=dims(k,0);return poser(k,CX-(fw>>1),CY-(fh>>1))}
function cadre(x0,y0,x1,y1,ht=4){const w=x1-x0,h=y1-y0,r=.5*Math.hypot(w,h,ht)+.8,cv=R3.camera,vf=cv.fov*Math.PI/180,fr=(innerHeight-$('#bas').offsetHeight-50)/innerHeight,hf=2*Math.atan(Math.tan(vf/2)*cv.aspect);
  frame={tx:(x0+x1)/2,tz:(y0+y1)/2,ty:ht*.4,dist:clamp(r/Math.sin(Math.min(vf*fr,hf)/2),8,260)};recadrer()}
function recadrer(){Object.assign(R3.cam,{tx:frame.tx,tz:frame.tz,ty:frame.ty,dist:frame.dist,pitch:.55});placeHomme()}
let vo='';function decale(){const W=innerWidth,H=innerHeight,oy=Math.round(($('#bas').offsetHeight-50)/2),k=W+'/'+H+'/'+oy;if(k===vo)return;vo=k;R3.camera.setViewOffset(W,H,0,oy,W,H);R3.camera.updateProjectionMatrix()}

function montrer(i){cur=(i+ENT.length)%ENT.length;const e=ENT[cur];vider();fiche();vo='';
  if(e.k){const b=poserCentre(e.k);if(e.res){b.res=e.res;b.n=150}cadre(b.x,b.y,b.x+b.fw,b.y+b.fh,HT[e.k])}
  else if(e.id==='tapis'){const x0=CX-6,y0=CY-3,x1=x0+11,y1=y0+5,its=['charbon','lingot','bois','plaque','fer','fil','moteur','poisson'];let n=0;
    const B=(x,y,d,item)=>{const b=mkB('belt',x,y,d);if(item){b.item=item;b.p=Math.random()}return b},it=()=>n++%2?null:its[(n>>1)%its.length];
    for(let x=x0;x<x1;x++){if(x===x0+3)mkB('split',x,y0,0);else if(x===x0+8)mkB('merge',x,y0,0);else B(x,y0,0,it())}
    for(let y=y0;y<y1;y++)B(x1,y,1,it());for(let x=x1;x>x0;x--)B(x,y1,2,it());for(let y=y1;y>y0;y--)B(x0,y,3,it());
    B(x0+3,y0-1,3,null);B(x0+3,y0-2,0,null);for(let x=x0+4;x<x0+8;x++)B(x,y0-2,0,null);B(x0+8,y0-2,1,null);B(x0+8,y0-1,1,null);
    for(let x=x0+1;x<x0+9;x++)B(x,y1+3,0,'lingot');
    cadre(x0,y0-2,x1+1,y1+4,1)}
  else if(e.id==='quartier'){const x0=CX-12,y0=CY-9,x1=x0+24,y1=y0+15,z=placeZone(x0,y0,x1,y1,true);poser('heat',x0+3,y1+1);poser('canteen',x0+9,y1+1);
    if(z)while(growZone(z,true));cadre(x0,y0,x1+1,y1+5,8)}
  else if(e.id==='gamme'){const L=['pole','drill','saw','fishery','smelter','wire','press','asm','gen','stock','heat','canteen','house','depot'];let x=CX-40;
    for(const k of L){const[fw,fh]=dims(k,0),b=poser(k,x,CY-(fh>>1));if(k==='stock'){b.res='lingot';b.n=120}if(k==='market'){}x+=fw+3}
    cadre(CX-40,CY-6,x,CY+6,13);frame.dist*=.8;recadrer()}
  S.ver++;document.querySelectorAll('#chips button').forEach((b,j)=>b.classList.toggle('on',j===cur));
  const ch=document.querySelectorAll('#chips button')[cur];if(ch)ch.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}

function fiche(){const e=ENT[cur],k=e.k,q=k&&K[k];$('#nom').textContent=e.nom||q.nom;let h='<p>'+(e.desc||q.desc)+'</p>';
  if(q){const ni=(q.in||[]).length,no=(q.out||[]).length;h+='<dl><dt>Empreinte</dt><dd>'+q.w+' × '+q.h+' cases (1 case ≈ 1 m)</dd>';
    if(Object.keys(q.cost||{}).length)h+='<dt>Coût</dt><dd>'+costTxt(k)+'</dd>';
    if(q.kw)h+='<dt>Électricité</dt><dd>'+q.kw+' kW</dd>';if(k==='gen')h+='<dt>Production</dt><dd>20 kW</dd>';
    if(ni||no)h+='<dt>Trappes</dt><dd>'+(ni?'<span class="ti" style="background:#27b59b"></span>'+ni+' entrée'+(ni>1?'s':'')+' ':'')+(no?'<span class="ti" style="background:#e8742a"></span>'+no+' sortie'+(no>1?'s':''):'')+'</dd>';
    h+='</dl>'}
  if(k==='fishery')h+='<p style="color:var(--mu);margin-top:6px">Ses deux barques ne sortent qu\'au bord de la mer : on les voit dans la maquette jouable.</p>';
  if(k==='port')h+='<p style="color:var(--mu);margin-top:6px">Le quai, les chargeurs et le navire sont dessinés avec la mer : on les voit dans la maquette jouable.</p>';
  $('#fd').innerHTML=h}

/* ---- sol, grille d'un mètre et personnage de 1,80 m ---- */
let sol,grille,homme;
function decor(){const T=THREE;
  sol=new T.Mesh(new T.CircleGeometry(260,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:lin('#7d9a5e'),roughness:1}));sol.receiveShadow=true;sol.position.set(CX,-.01,CY);R3.scene.add(sol);
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.strokeRect(0,0,64,64);
  const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(120,120);tx.anisotropy=4;
  grille=new T.Mesh(new T.PlaneGeometry(120,120).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));grille.position.set(CX,.03,CY);grille.renderOrder=2;grille.visible=false;R3.scene.add(grille);
  homme=new T.Group();const m=new T.MeshStandardMaterial({color:lin('#f2b431'),roughness:.6}),p=new T.MeshStandardMaterial({color:lin('#3b4652'),roughness:.8});
  const add=(geo,mt,y)=>{const o=new T.Mesh(geo,mt);o.position.y=y;o.castShadow=true;homme.add(o);return o};
  add(new T.CylinderGeometry(.13,.13,.85,8),p,.425).scale.x=1.6;add(new T.CylinderGeometry(.21,.17,.62,10),m,1.16);add(new T.SphereGeometry(.13,12,10),new T.MeshStandardMaterial({color:lin('#e0b294')}),1.6);add(new T.SphereGeometry(.145,12,8,0,Math.PI*2,0,Math.PI/2),m,1.64);
  R3.scene.add(homme)}
function placeHomme(){const e=ENT[cur];let x=CX,z=CY;if(e.k){const[fw,fh]=dims(e.k,0);x=CX-(fw>>1)-1.2;z=CY-(fh>>1)+fh+1.2}else if(e.id==='gamme'){x=CX-42;z=CY+2}else if(e.id==='tapis'){x=CX-8;z=CY+4}else{x=CX-14;z=CY+8}
  homme.position.set(x,0,z);homme.visible=ech;grille.visible=ech}

/* ---- toucher : tourner au doigt, pincer pour zoomer ---- */
function gestes(el){const P=new Map();let d0=0,z0=0;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});lastTouch=performance.now();if(P.size===2){const[a,b]=[...P.values()];d0=Math.hypot(a.x-b.x,a.y-b.y);z0=R3.cam.dist}});
  el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;lastTouch=performance.now();
    if(P.size===1){R3.cam.yaw-=(e.clientX-p.x)*.009;R3.cam.pitch=clamp(R3.cam.pitch+(e.clientY-p.y)*.006,.12,1.45)}
    p.x=e.clientX;p.y=e.clientY;if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(d0>0)R3.cam.dist=clamp(z0*d0/d,4,260)}});
  const up=e=>{P.delete(e.pointerId);d0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();R3.cam.dist=clamp(R3.cam.dist*Math.exp(e.deltaY*.0012),4,260);lastTouch=performance.now()},{passive:false})}

function boot(){newGame();vider();S.paused=false;S.colons=999;S.tech={cuivre:true,usinage:true};
  R3=R3D();R3.cam.yaw=.7;decor();gestes(R3.el);addEventListener('resize',()=>R3.resize());R3.resize();
  const ch=$('#chips');ENT.forEach((e,i)=>{const b=document.createElement('button');b.textContent=e.nom||K[e.k].court||K[e.k].nom;b.onclick=()=>montrer(i);ch.appendChild(b)});
  $('#prev').onclick=()=>montrer(cur-1);$('#next').onclick=()=>montrer(cur+1);$('#plie').onclick=()=>{document.body.classList.toggle('plie');vo=''};
  const tg=(id,f)=>{const b=$(id);b.onclick=()=>{b.classList.toggle('on',f())}};
  tg('#bMarche',()=>on=!on);tg('#bTour',()=>tour=!tour);tg('#bEch',()=>{ech=!ech;placeHomme();return ech});$('#bVue').onclick=recadrer;
  addEventListener('keydown',e=>{if(e.key==='ArrowLeft')montrer(cur-1);if(e.key==='ArrowRight')montrer(cur+1)});
  montrer(0);let last=performance.now();
  (function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
    step(dt);S.time=SEASON*.3;S.snow=0;S.pw.r=1;
    for(const b of S.b){b.staff=true;b.cov=true;if(isMach(b)||b.k==='heat'||b.k==='canteen')b.work=on;if(b.k==='heat')b.inv.charbon=150;if(b.k==='canteen')b.inv.poisson=150;if(b.k==='stock'&&ENT[cur].res){b.res=ENT[cur].res;b.n=150}if(b.k==='market'){b.inv.poisson=150;b.inv.charbon=150}}
    if(tour&&now-lastTouch>2500)R3.cam.yaw+=dt*.18;
    decale();R3.draw(dt,now/1000);requestAnimationFrame(loop)})(last)}
boot();
