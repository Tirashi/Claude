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

/* ---- crochets de style ---- */
const NOISE=`float hkh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float hkn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hkh(i),hkh(i+vec2(1.0,0.0)),f.x),mix(hkh(i+vec2(0.0,1.0)),hkh(i+vec2(1.0,1.0)),f.x),f.y);}
`;
const f3=a=>'vec3('+a.map(v=>v.toFixed(3)).join(',')+')';
function hook(s){
  if(s==='av')return null;
  const P=s==='A'?{desat:.3,tint:[1.03,1,.94],ao:.5,dirt:[.62,.52,.42],dirtK:.8,frost:0,frostC:[.9,.92,.95]}
                 :{desat:.45,tint:[.9,.97,1.08],ao:.42,dirt:[.55,.58,.66],dirtK:.5,frost:.9,frostC:[.82,.88,.96]};
  const frag=`{float y=vWP.y,vert=1.0-abs(vWN.y);
    float n=hkn(vWP.xz*1.3+vec2(vWP.y*.4))*.6+hkn(vWP.xz*5.0+vec2(vWP.y*2.0))*.4;
    float st=hkn(vec2((vWP.x+vWP.z)*7.0,vWP.y*.6));
    float dirt=(1.0-smoothstep(0.1,1.6,y))*.75*vert+smoothstep(.6,1.0,st)*.45*vert+(n-.5)*.4;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*${f3(P.dirt)},clamp(dirt*${P.dirtK.toFixed(2)},0.0,1.0));
    diffuseColor.rgb*=mix(1.0,mix(${P.ao.toFixed(2)},1.0,smoothstep(0.05,1.4,y)),vert*.9);
    float fr=smoothstep(.55,.9,vWN.y)*${P.frost.toFixed(2)}*smoothstep(.3,.65,n+.15);
    diffuseColor.rgb=mix(diffuseColor.rgb,${f3(P.frostC)},fr);}`;
  const patch=m=>{if(Array.isArray(m)){m.forEach(patch);return}
    if(!m||!m.isMeshStandardMaterial||m.userData.hk)return;m.userData.hk=1;
    const c=m.color,l=.2126*c.r+.7152*c.g+.0722*c.b;c.r=(c.r+(l-c.r)*P.desat)*P.tint[0];c.g=(c.g+(l-c.g)*P.desat)*P.tint[1];c.b=(c.b+(l-c.b)*P.desat)*P.tint[2];
    m.onBeforeCompile=sh=>{
      sh.vertexShader='varying vec3 vWP;varying vec3 vWN;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
        vec4 hkp=vec4(transformed,1.0);
        #ifdef USE_INSTANCING
        hkp=instanceMatrix*hkp;
        #endif
        vWP=(modelMatrix*hkp).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);`);
      sh.fragmentShader='varying vec3 vWP;varying vec3 vWN;\n'+NOISE+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+frag)};
    m.customProgramCacheKey=()=>'hk'+s;m.needsUpdate=true};
  return{
    mats(M,{C}){
      // le jaune de sécurité ne reste vif que sur les rambardes ; trappes moins lumineuses
      M.yellow.color.copy(C(s==='A'?'#c8992f':'#c9a03a'));M.pipeY.color.copy(C('#b98f34'));
      M.trapI.emissiveIntensity=M.trapO.emissiveIntensity=.12;M.trapI.color.copy(C('#3b8f7f'));M.trapO.color.copy(C('#b8642e'));
      M.white.color.copy(C('#d9d6cc'));M.tank.color.copy(C('#d6d3ca'));
      if(s==='B'){M.glass.emissive=C('#ffc879');M.glass.emissiveIntensity=.55}
      Object.values(M).forEach(patch)},
    mesh(o){patch(o.material)},
    slab(m,M,mat){return s==='A'?mat('#8e8b83',{roughness:.95,map:M.conc.map}):mat('#4e535c',{roughness:.65,metalness:.35,map:M.conc.map})},
    trap(t){t.scale.setScalar(.72)},
    init({ren}){ren.toneMappingExposure=s==='A'?1.02:1.08},
    frame({hemi,sun,scene,C,cam}){
      if(s==='A'){hemi.color.copy(C('#c9d9ea'));hemi.groundColor.copy(C('#7d6a52'));hemi.intensity=.72;sun.color.copy(C('#ffd9a8'));sun.intensity=2.9;
        sun.position.set(cam.tx+170,95,cam.tz+45);scene.fog.color.copy(C('#d8dccd'));scene.fog.near=150;scene.fog.far=430}
      else{hemi.color.copy(C('#93a8d6'));hemi.groundColor.copy(C('#262b36'));hemi.intensity=.5;sun.color.copy(C('#eef3ff'));sun.intensity=3.3;
        sun.position.set(cam.tx-90,75,cam.tz+160);
        if(PLAN){const cp=Math.cos(cam.pitch),ex=cam.tx+Math.sin(cam.yaw)*cp*cam.dist,ey=(cam.ty||0)+Math.sin(cam.pitch)*cam.dist,ez=cam.tz+Math.cos(cam.yaw)*cp*cam.dist,a=cam.yaw+.04,D=1150;
          PLAN.position.set(ex-Math.sin(a)*D,Math.tan(.13)*D,ez-Math.cos(a)*D)}scene.fog.color.copy(C('#232c40'));scene.fog.near=120;scene.fog.far=380}},
    models(MODEL,H){if(s!=='B')return;
      // module habitable pressurisé : deux (ou trois) cylindres sur berceaux, hublots allumés, sas, radiateurs et antenne
      MODEL.house=function(g,b){const{T,M,mat,box,cyl,add,slab,glow}=H,B=.16;slab(g,6,5);
        const hull=mat('#d4d8de',{roughness:.45,metalness:.3}),band=mat('#59626d',{roughness:.55,metalness:.45}),
          win=new T.MeshStandardMaterial({color:lin('#2a2620'),emissive:lin('#ffcf85'),emissiveIntensity:2.4});
        const mod=(z,y,L)=>{const c=add(new T.CylinderGeometry(1.02,1.02,L,22),hull,0,y,z,g);c.rotation.z=Math.PI/2;
          [-1,1].forEach(sg=>{const e=add(new T.SphereGeometry(1.02,22,10,0,Math.PI*2,0,Math.PI/2),hull,sg*L/2,y,z,g);e.rotation.z=-sg*Math.PI/2});
          for(const x of [-L/3,0,L/3]){const r=add(new T.CylinderGeometry(1.06,1.06,.12,22),band,x,y,z,g);r.rotation.z=Math.PI/2}
          for(let x=-L/2+.6;x<=L/2-.5;x+=.62)if(Math.abs(x)>.2)[-1,1].forEach(sg=>box(.36,.3,.08,x,y+.05,z+sg*.99,win,g))};
        const L=4.4,two=b.id%2;
        [-1.25,1.25].forEach(z=>{mod(z,B+1.2,L);[-1.4,1.4].forEach(x=>box(.3,.7,1.5,x,B,z,band,g))});
        if(two){mod(0,B+3.15,L-1.4);[-1,1].forEach(x=>box(.3,.5,1.1,x,B+2.05,0,band,g))}
        const lk=add(new T.CylinderGeometry(.42,.42,.5,16),hull,2.0,B+.95,2.3,g);lk.rotation.x=Math.PI/2;box(.5,.7,.06,2.0,B+.6,2.56,mat('#3a4048',{roughness:.5}),g);
        const top=two?B+4.2:B+2.25;[-1.3,1.3].forEach(x=>box(.9,.04,1.6,x,top+.35,0,mat('#33465e',{roughness:.3,metalness:.6}),g));
        cyl(.04,.9,0,top,-.2,band,g,6);const d=add(new T.ConeGeometry(.45,.25,16,1,true),hull,0,top+1.0,-.2,g);d.rotation.x=Math.PI;
        glow(g,2.0,B+1.55,2.5,.9,0xffd08a);glow(g,-2.6,B+.5,2.45,.6,0x8fd0ff);
        return{}}}}}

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
  const f=P('food',18,14);f.inv.poisson=150;f.inv.charbon=150;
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
  pitch=s==='B'?.14:.22;window.R3HOOK=hook(s);document.body.className='s-'+s;R3=R3D();R3.cam.yaw=yaw;gestes(R3.el);R3.resize();vo='';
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
    for(const b of S.b){b.staff=true;b.cov=true;if(isMach(b)||b.k==='food')b.work=true;if(b.k==='food'){b.inv.poisson=150;b.inv.charbon=150}if(b.k==='stock'){b.res='plaque';b.n=150}if(b.k==='gen'){b.inv.charbon=6;b.fuel=10}}
    if(tour&&now-lastTouch>3000)R3.cam.yaw+=dt*.12;
    decale();R3.draw(dt,now/1000);requestAnimationFrame(loop)})(last)}
boot();
