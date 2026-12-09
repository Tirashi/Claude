/* ---------- rendu 3D (maquette 8) : le diorama de la maquette 7, en lumière de jour, construit au fil de la partie ---------- */
// Repères : case (x, y) de la simulation = carré [x, x+1] × [z = y, y+1] du monde. Une machine est construite dans son repère local
// (centre de l'empreinte, sortie vers +x), puis tournée de -d × 90°.
const NEEDS=b=>{const i=recipe(b).inp;return i?Object.entries(i).map(([r,n])=>[r,Math.max(4,n*4)]):[]};
function iconRes(c,it,x,y,r){c.save();c.translate(x,y);
  const rocks=A=>{const poly=(ox,oy,rr,k)=>{c.beginPath();for(let i=0;i<7;i++){const a=i/7*Math.PI*2+k,q=rr*(.78+.22*Math.sin(i*2.3+k*5));c[i?'lineTo':'moveTo'](ox+Math.cos(a)*q,oy+Math.sin(a)*q)}c.closePath()};
    poly(-r*.25,r*.15,r*.62,.3);c.fillStyle=A[0];c.fill();poly(r*.3,r*.2,r*.5,1.1);c.fillStyle=A[1];c.fill();poly(0,-r*.25,r*.5,2);c.fillStyle=A[1];c.fill();
    c.fillStyle=A[2];c.beginPath();c.arc(-r*.12,-r*.38,r*.14,0,7);c.fill();c.beginPath();c.arc(r*.42,r*.05,r*.1,0,7);c.fill()};
  const ingot=(d,m,l)=>{c.fillStyle=d;c.beginPath();c.moveTo(-r*.95,r*.45);c.lineTo(r*.95,r*.45);c.lineTo(r*.65,-r*.35);c.lineTo(-r*.65,-r*.35);c.closePath();c.fill();
    c.fillStyle=m;c.beginPath();c.moveTo(-r*.65,-r*.35);c.lineTo(r*.65,-r*.35);c.lineTo(r*.5,-r*.05);c.lineTo(-r*.5,-r*.05);c.closePath();c.fill();c.fillStyle=l;c.fillRect(-r*.4,-r*.28,r*.5,r*.08)};
  if(it==='fer')rocks(['#8e4526','#c4683a','#f0a066']);else if(it==='charbon')rocks(['#16181c','#30343b','#8a95a6']);else if(it==='cuivre')rocks(['#8a4a2a','#c8763c','#5fd0a8']);
  else if(it==='bois'){c.rotate(-.35);c.fillStyle='#6b4628';c.fillRect(-r*.9,-r*.42,r*1.3,r*.84);c.fillStyle='#e2b878';c.beginPath();c.ellipse(r*.4,0,r*.34,r*.44,0,0,7);c.fill();c.strokeStyle='#a87a44';c.lineWidth=r*.08;c.beginPath();c.ellipse(r*.4,0,r*.18,r*.24,0,0,7);c.stroke()}
  else if(it==='lingot')ingot('#6d7680','#b8c2cc','#eef3f7');else if(it==='lcuivre')ingot('#9a4a22','#e08850','#ffd2b0');
  else if(it==='plaque'){c.rotate(-.2);[[r*.3,'#5d6670'],[0,'#8a949e'],[-r*.3,'#b6c0ca']].forEach(([o,cl])=>{c.fillStyle=cl;c.fillRect(-r*.85,o-r*.18,r*1.7,r*.3)});c.fillStyle='#e8eef4';c.fillRect(-r*.7,-r*.44,r*.9,r*.06)}
  else if(it==='fil'){c.fillStyle='#3a3f46';c.fillRect(-r*.75,-r*.8,r*.22,r*1.6);c.fillRect(r*.53,-r*.8,r*.22,r*1.6);c.fillStyle='#c8692e';c.fillRect(-r*.53,-r*.6,r*1.06,r*1.2);c.strokeStyle='#f0a060';c.lineWidth=r*.08;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-r*.53+i*r*.26,-r*.6);c.lineTo(-r*.4+i*r*.26,r*.6);c.stroke()}}
  else if(it==='poisson'){c.fillStyle='#7fb2cf';c.beginPath();c.ellipse(-r*.1,0,r*.7,r*.38,0,0,7);c.fill();c.beginPath();c.moveTo(r*.5,0);c.lineTo(r*.95,-r*.4);c.lineTo(r*.95,r*.4);c.closePath();c.fill();
    c.fillStyle='#d8eef8';c.beginPath();c.ellipse(-r*.15,r*.12,r*.5,r*.14,0,0,7);c.fill();c.fillStyle='#14202a';c.beginPath();c.arc(-r*.52,-r*.08,r*.08,0,7);c.fill()}
  else if(it==='moteur'){c.fillStyle='#3d4b58';c.fillRect(-r*.7,-r*.45,r*1.1,r*.9);c.fillStyle='#5f7282';for(let i=0;i<4;i++)c.fillRect(-r*.62+i*r*.27,-r*.6,r*.14,r*1.2);c.fillStyle='#d9a52a';c.fillRect(r*.4,-r*.16,r*.55,r*.32);c.fillStyle='#c8692e';c.beginPath();c.arc(-r*.15,0,r*.18,0,7);c.fill()}
  c.restore()}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

const GAL=typeof GALERIE!=='undefined'&&!!GALERIE;// galerie des modèles : sans la carte
function R3D(){
  const T=THREE;
  const ren=new T.WebGLRenderer({antialias:true,alpha:true});ren.setClearColor(0,0);ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
  const el=ren.domElement;$('#scene').appendChild(el);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,1,1600);
  scene.fog=new T.Fog(0xbfd4e6,170,470);
  const C=h=>new T.Color(h).convertSRGBToLinear();
  const hemi=new T.HemisphereLight(0xd4e6ff,0x6a5a40,.95);scene.add(hemi);
  const sun=new T.DirectionalLight(0xfff1dc,2.6);sun.castShadow=true;sun.shadow.mapSize.set(GAL?2048:4096,GAL?2048:4096);sun.shadow.bias=-.0003;sun.shadow.normalBias=.03;sun.shadow.camera.near=10;sun.shadow.camera.far=500;scene.add(sun,sun.target);
  const world=new T.Group();scene.add(world);
  function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
  const TX={
    clad:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#d9d9d9';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=8){x.fillStyle='#efefef';x.fillRect(i,0,3,h);x.fillStyle='#b0b0b0';x.fillRect(i+3,0,1,h)}for(let k=0;k<26;k++){x.fillStyle='rgba(60,50,40,.05)';x.fillRect(Math.random()*w,Math.random()*h*.5,2+Math.random()*5,h)}}),
    roof:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#cfcfcf';x.fillRect(0,0,w,h);for(let i=0;i<h;i+=6){x.fillStyle='#e6e6e6';x.fillRect(0,i,w,2);x.fillStyle='#a8a8a8';x.fillRect(0,i+2,w,1)}}),
    conc:canvasTex(256,256,(x,w,h)=>{x.fillStyle='#d8d8d8';x.fillRect(0,0,w,h);for(let k=0;k<2400;k++){const v=180+Math.random()*70|0;x.fillStyle=`rgba(${v},${v},${v},.35)`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=2;x.strokeRect(0,0,w,h);for(let k=0;k<6;k++){x.fillStyle='rgba(80,70,60,.06)';x.beginPath();x.arc(Math.random()*w,Math.random()*h,20+Math.random()*40,0,7);x.fill()}}),
    rust:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#7a5a44';x.fillRect(0,0,w,h);for(let k=0;k<180;k++){const c=['#8f5a36','#6a4632','#a56a3e','#5a4a40','#7d6a5c'][k%5];x.fillStyle=c;x.globalAlpha=.35;x.beginPath();x.arc(Math.random()*w,Math.random()*h,3+Math.random()*12,0,7);x.fill()}x.globalAlpha=1;for(let i=0;i<w;i+=16){x.fillStyle='rgba(0,0,0,.15)';x.fillRect(i,0,1,h)}}),
    beltS:null,belt:canvasTex(64,64,(x,w,h)=>{x.fillStyle='#23262a';x.fillRect(0,0,w,h);x.fillStyle='#2e3237';for(let i=0;i<w;i+=8)x.fillRect(i,0,3,h);x.strokeStyle='rgba(230,180,70,.45)';x.lineWidth=5;x.beginPath();x.moveTo(22,14);x.lineTo(42,32);x.lineTo(22,50);x.stroke()}),
  };
  TX.beltS=TX.belt.clone();TX.beltS.needsUpdate=true;
  const winMap=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#d6d2ca';x.fillRect(0,0,w,h);for(let f=0;f<4;f++)for(let i=0;i<4;i++){const px=i*64+14,py=f*64+16;x.fillStyle='#8f8b84';x.fillRect(px-3,py-3,42,34);x.fillStyle='#27323c';x.fillRect(px,py,36,28);x.fillStyle='#4a5a68';x.fillRect(px,py,36,6)}x.fillStyle='rgba(0,0,0,.12)';for(let f=0;f<4;f++)x.fillRect(0,f*64+60,w,4)});
  const MC={};function mat(c,o={}){const k=c+JSON.stringify(o,(k,v)=>v&&v.isTexture?v.uuid:v);return MC[k]||(MC[k]=new T.MeshStandardMaterial(Object.assign({color:C(c),roughness:.75,metalness:0},o)))}
  const M={conc:mat('#b6b4ad',{roughness:.92,map:TX.conc}),concL:mat('#d4d1c8',{roughness:.9,map:TX.conc}),concD:mat('#8e8c86',{roughness:.92,map:TX.conc}),
    steel:mat('#a3aab0',{roughness:.42,metalness:.6}),steelD:mat('#4d535a',{roughness:.55,metalness:.5}),dark:mat('#2a2e33',{roughness:.7}),railL:mat('#c8cbc9',{roughness:.5,metalness:.4}),
    rust:mat('#ffffff',{map:TX.rust,roughness:.85,metalness:.2}),rustD:mat('#6a4630',{roughness:.8,metalness:.2}),brown:mat('#80603f',{roughness:.8,metalness:.15}),wood:mat('#8a6440',{roughness:.9}),woodL:mat('#c9a06a',{roughness:.9}),
    cladB:mat('#6f8291',{map:TX.clad,roughness:.6,metalness:.25}),cladL:mat('#c9ccca',{map:TX.clad,roughness:.65,metalness:.2}),cladG:mat('#86978a',{map:TX.clad,roughness:.6,metalness:.2}),cladR:mat('#9b5a40',{map:TX.clad,roughness:.7,metalness:.2}),
    roof:mat('#8d9397',{map:TX.roof,roughness:.6,metalness:.3}),white:mat('#e9e8e3',{roughness:.55}),yellow:mat('#e2ad2b',{roughness:.5,metalness:.2}),red:mat('#b23a2b',{roughness:.6}),orange:mat('#d8682a',{roughness:.6}),
    blue:mat('#2f6ea6',{roughness:.5,metalness:.2}),green:mat('#4f7f63',{roughness:.55,metalness:.2}),tank:mat('#e8e7e2',{roughness:.4,metalness:.25}),copper:mat('#c8703a',{roughness:.35,metalness:.7}),
    pipeY:mat('#d9a52a',{roughness:.45,metalness:.3}),pipeB:mat('#3f7fb6',{roughness:.45,metalness:.3}),pipeG:mat('#9aa0a6',{roughness:.4,metalness:.6}),pipeR:mat('#a8442e',{roughness:.5,metalness:.3}),
    belt:new T.MeshStandardMaterial({map:TX.belt,roughness:.85}),hull:mat('#2c3a4a',{roughness:.55,metalness:.2}),hullR:mat('#8f2d24',{roughness:.6}),deck:mat('#5f6c58',{roughness:.8}),hatch:mat('#7d3a2a',{roughness:.6,metalness:.2}),
    glass:new T.MeshStandardMaterial({color:C('#1e2b36'),roughness:.15,metalness:.6}),
    trapO:new T.MeshStandardMaterial({color:C('#e8742a'),emissive:C('#e8742a'),emissiveIntensity:.35,roughness:.5}),trapI:new T.MeshStandardMaterial({color:C('#27b59b'),emissive:C('#27b59b'),emissiveIntensity:.35,roughness:.5}),
    beltS:new T.MeshStandardMaterial({map:TX.beltS,roughness:.85}),asph:mat('#4a4c4e',{roughness:.95,map:TX.conc}),brick:mat('#8c4a36',{roughness:.85,map:TX.rust}),
    hot:new T.MeshStandardMaterial({color:C('#3a1000'),emissive:C('#ff6a1a'),emissiveIntensity:2.2})};
  const add=(g,m,x,y,z,par=world,cast=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;par.add(o);return o};
  const BX=new T.BoxGeometry(1,1,1),CY={},SPH=new T.SphereGeometry(1,16,12);
  const cylG=(k,seg)=>{const key=k+'_'+seg;return CY[key]||(CY[key]=new T.CylinderGeometry(k,1,1,seg))};
  function box(w,h,d,x,y,z,m,par){const o=add(BX,m,x,y+h/2,z,par);o.scale.set(w,h,d);return o}
  function cyl(r,h,x,y,z,m,par,seg=24,k=1){const o=add(cylG(k,seg),m,x,y+h/2,z,par);o.scale.set(r,h,r);return o}
  function tbox(w,h,d,x,y,z,m,par,tile=4){const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv,fs=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*fs[f][0]/tile,uv.getY(k)*fs[f][1]/tile)}return add(g,m,x,y+h/2,z,par)}
  const UP=new T.Vector3(0,1,0);
  function beam(a,b,r,m,par,seg=10){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=add(cylG(1,seg),m,0,0,0,par);o.scale.set(r,d.length(),r);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(UP,d.normalize());return o}
  function pipe(pts,r,m,par){for(let i=0;i<pts.length-1;i++)beam(pts[i],pts[i+1],r,m,par,12);for(let i=1;i<pts.length-1;i++){const s=add(SPH,m,...pts[i],par);s.scale.setScalar(r*1.02)}}

  /* ---- vapeur, fumée, lueurs ---- */
  const puffTex=canvasTex(128,128,(x,w,h)=>{for(let k=0;k<14;k++){const px=32+Math.random()*64,py=32+Math.random()*64,r=18+Math.random()*26,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}});
  const glowTex=canvasTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
  const PUFFS=[];let EMIT=[];
  for(let i=0;i<420;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffTex,transparent:true,depthWrite:false,opacity:0,color:0xf6f8fa}));s.visible=false;scene.add(s);PUFFS.push({s,a:0})}
  function glow(par,x,y,z,s,col){const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.6}));sp.position.set(x,y,z);sp.scale.set(s,s,s);par.add(sp);return sp}

  /* ---- terrain peint ---- */
  const TPX=5;
  const blobD=(t,x,z)=>{let best=99;for(const[k,cx,cy,r]of BLOBS){if(k!==t)continue;const n=(fbm(x*.35+cx,z*.35,2)-.5)*2.4;best=Math.min(best,Math.hypot(x-cx,z-cy)+n-r)}return best};
  const forestD=(x,z)=>{let best=99;for(const[cx,cy,r]of FORESTS){const n=(fbm(x*.2+cy,z*.2,3)-.5)*4;best=Math.min(best,Math.hypot(x-cx,z-cy)+n-r)}return best};
  const terrCv=document.createElement('canvas');terrCv.width=DW*TPX;terrCv.height=DH*TPX;
  const terrTex=new T.CanvasTexture(terrCv);terrTex.encoding=T.sRGBEncoding;terrTex.anisotropy=8;
  let baseImg=null;
  function paintBase(){if(GAL)return;const g=terrCv.getContext('2d'),im=g.createImageData(terrCv.width,terrCv.height),Dd=im.data;
    const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
    for(let py=0;py<terrCv.height;py++)for(let px=0;px<terrCv.width;px++){const x=X0+(px+.5)/TPX,z=Z0+(py+.5)/TPX,h=hAt(x,z),gr=Math.hypot(hAt(x+.5,z)-hAt(x-.5,z),hAt(x,z+.5)-hAt(x,z-.5));
      const n=vn(x*.12,z*.12)*.55+vn(x*.5,z*.5)*.3+vn(x*2.2,z*2.2)*.15,sp=hash(px,py);let col;
      const inG=x>=0&&z>=0&&x<W&&z<H,c=inG?S.g[(z|0)*W+(x|0)]:null;
      if(h<SEA){col=mix([150,146,116],[16,48,58],clamp((SEA-h)/4))}
      else if(gr>.55||h>.5){col=mix([124,106,84],[178,156,122],n);const f=(h*1.7)%1;if(f<.16)col=mix(col,[88,74,60],.5);if(gr<.3&&h>.6)col=mix(col,[98,120,60],.75)}
      else if(PORT(x)&&z>QZ-2.2){col=mix([150,148,140],[176,174,166],n);if(((x-QX0)%4)<.08||((z-QZ)%2+2)%2<.06)col=mix(col,[90,90,90],.5)}
      else if(landD(x,z)<5.6){col=mix([150,142,124],[192,180,150],n)}
      else{col=mix([66,110,38],[122,156,60],n);if(vn(x*.05+9,z*.05)>.68)col=mix(col,[150,150,84],.25);
        const fd=forestD(x-.5,z-.5);if(fd<1.5)col=mix(col,[44,70,34],clamp((1.5-fd)/2)*.8);
        for(const[t,a,b]of[['fer',[150,84,52],[184,112,70]],['charbon',[44,44,46],[78,74,68]],['cuivre',[124,100,72],[160,128,88]]]){const bd=blobD(t,x-.5,z-.5);if(bd<.6){const k=clamp((.6-bd)/1.2);let oc=mix(a,b,n);if(t==='cuivre'&&vn(x*1.3,z*1.3)>.62)oc=mix(oc,[70,160,130],.6);if(t==='fer'&&sp<.2)oc=mix(oc,[90,40,24],.4);col=mix(col,oc,k)}}
        if(c&&c.t==='col')col=mix(col,[150,140,120],.6)}
      if(sp<.07)col=mix(col,[0,0,0],.12);else if(sp>.95)col=mix(col,[255,255,220],.06);
      const k=(py*terrCv.width+px)*4;Dd[k]=col[0];Dd[k+1]=col[1];Dd[k+2]=col[2];Dd[k+3]=255}
    g.putImageData(im,0,0);baseImg=im}
  paintBase();
  const tg=new T.PlaneGeometry(DW,DH,DW*2,DH*2);tg.rotateX(-Math.PI/2);tg.translate(X0+DW/2,0,Z0+DH/2);{const p=tg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hAt(p.getX(i),p.getZ(i)))}tg.computeVertexNormals();
  const terrain=add(tg,new T.MeshStandardMaterial({map:terrTex,roughness:.95}),0,0,0,world,false);
  // neige : la même surface, blanche, de plus en plus opaque avec l'hiver
  const snowA=canvasTex(512,512,(x,w,h)=>{const im=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=clamp((fbm(i*.03,j*.03,4)-.3)*2.2),k=(j*w+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=v*255;im.data[k+3]=255}x.putImageData(im,0,0)},false);
  snowA.repeat.set(DW/40,DH/40);
  const snowM=new T.MeshStandardMaterial({color:C('#f2f5f8'),roughness:.9,transparent:true,opacity:0,alphaMap:snowA,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const snowMesh=add(tg,snowM,0,.02,0,world,false);snowMesh.renderOrder=1;
  const bed=add(new T.PlaneGeometry(3000,3000),mat('#0f2c36',{roughness:1}),W/2,-7.3,H/2,world,false);bed.rotation.x=-Math.PI/2;
  const wn=canvasTex(256,256,(x,w,h)=>{const im=x.createImageData(w,h);const f=(i,j)=>Math.sin((i*3+j*1)/w*Math.PI*2)*.6+Math.sin((i*-2+j*5)/w*Math.PI*2)*.4+Math.sin((i*7-j*4)/w*Math.PI*2)*.18;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dx=f(i+1,j)-f(i-1,j),dz=f(i,j+1)-f(i,j-1),l=Math.hypot(dx*3,dz*3,1),k=(j*w+i)*4;im.data[k]=(-dx*3/l*.5+.5)*255;im.data[k+1]=(-dz*3/l*.5+.5)*255;im.data[k+2]=(1/l*.5+.5)*255;im.data[k+3]=255}x.putImageData(im,0,0)},false);
  const seaM=new T.MeshStandardMaterial({color:C('#1d5566'),roughness:.18,metalness:.25,transparent:true,opacity:.86,normalMap:wn,normalScale:new T.Vector2(.35,.35)});
  const seaGeo=(()=>{const P=[],U=[],q=(x0,z0,x1,z1)=>{P.push(x0,0,z0,x0,0,z1,x1,0,z0,x1,0,z0,x0,0,z1,x1,0,z1);U.push(x0/12,z0/12,x0/12,z1/12,x1/12,z0/12,x1/12,z0/12,x0/12,z1/12,x1/12,z1/12)};
    for(let z=Z0;z<Z1;z++)for(let x=X0;x<X1;x++){if(Math.min(hAt(x,z),hAt(x+1,z),hAt(x,z+1),hAt(x+1,z+1))<SEA+.05)q(x,z,x+1,z+1)}
    const R=900;q(X0-R,Z0-R,X1+R,Z0);q(X0-R,Z1,X1+R,Z1+R);q(X0-R,Z0,X0,Z1);q(X1,Z0,X1+R,Z1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g})();
  add(seaGeo,seaM,0,SEA,0,world,false);
  const foamTex=(()=>{const s=3,c=document.createElement('canvas');c.width=DW*s;c.height=DH*s;const x=c.getContext('2d'),im=x.createImageData(c.width,c.height);
    for(let py=0;py<c.height;py++)for(let px=0;px<c.width;px++){const wx=X0+(px+.5)/s,wz=Z0+(py+.5)/s,h=hAt(wx,wz);let a=0;
      if(!PORT(wx)||wz>QZ+2){const t=1-Math.abs(h-(SEA-.25))/.7;a=t>0?t*(vn(wx*1.6,wz*1.6)>.42?1:.45):0}
      if(PORT(wx)&&wz>QZ&&wz<QZ+1.5)a=Math.max(a,(1-(wz-QZ)/1.5)*.8*(vn(wx*2,wz)>.35?1:.5));
      const k=(py*c.width+px)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=clamp(a)*230}
    x.putImageData(im,0,0);return new T.CanvasTexture(c)})();
  const foamM=new T.MeshBasicMaterial({map:foamTex,transparent:true,depthWrite:false,opacity:.85});const foam=add(new T.PlaneGeometry(DW,DH),foamM,X0+DW/2,SEA+.03,Z0+DH/2,world,false);foam.rotation.x=-Math.PI/2;
  // le quai
  box(QX1-QX0,7.4,1,(QX0+QX1)/2,-7,QZ-.5,M.concD);for(let x=QX0+1.5;x<QX1;x+=3){box(.4,1.4,.3,x,-1.2,QZ+.15,M.dark);cyl(.18,.45,x+1.5,0,QZ-.4,M.steelD,world,10)}
  [QZ-1.6,QZ-.6].forEach(z=>box(QX1-QX0-1,.08,.14,(QX0+QX1)/2,.02,z,M.railL));

  /* ---- arbres et rochers ---- */
  const TREES=[];
  if(!GAL)for(let x=X0+.5;x<X1;x+=1.25)for(let z=Z0+.5;z<Z1;z+=1.25){const px=x+(hash(x,z)-.5)*1,pz=z+(hash(z,x)-.5)*1;
    const inG=px>=0&&pz>=0&&px<W&&pz<H;let ok=false;const h=hAt(px,pz);
    if(inG){const c=S.g[(pz|0)*W+(px|0)];ok=c.t==='foret'||(c.t==='mont'&&h>1&&hash(px*3,pz)<.18)}
    else{const d=landD(px,pz),gx=hAt(px+.5,pz)-hAt(px-.5,pz),gz=hAt(px,pz+.5)-hAt(px,pz-.5),sl=Math.hypot(gx,gz);ok=d>3&&h>-.2&&(sl<.6&&fbm(px*.09,pz*.09,3)>.42||h>1&&sl<.35&&hash(px*3,pz)<.22)}
    if(ok)TREES.push([px,h,pz,.8+hash(pz,px)*.6])}
  {const o=new T.Object3D(),col=new T.Color();
    const mk=(geo,m,list,f,tint)=>{const im=new T.InstancedMesh(geo,m,list.length);list.forEach((t,i)=>{f(o,t);o.updateMatrix();im.setMatrixAt(i,o.matrix);if(tint){col.copy(C(['#2f5a2e','#3a6a34','#2a4f2c','#45743a'][i%4]));im.setColorAt(i,col)}});im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;world.add(im);return im};
    mk(new T.CylinderGeometry(.6,1,1,6),M.brown,TREES,(o,[x,y,z,s])=>{o.position.set(x,y+.6*s,z);o.scale.set(.18*s,1.2*s,.18*s)});
    const cone=new T.ConeGeometry(1,1,8),pm=new T.MeshStandardMaterial({color:0xffffff,roughness:.85});
    [[1.15,2.1,1.6],[.85,1.8,2.7],[.5,1.4,3.7]].forEach(([r,h,y])=>mk(cone,pm,TREES,(o,[x,yy,z,s])=>{o.position.set(x,yy+y*s,z);o.scale.set(r*s,h*s,r*s);o.rotation.y=x},1))}
  const rockG=new T.DodecahedronGeometry(1,0),rockM=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,flatShading:true});
  let rocks=new T.InstancedMesh(rockG,rockM,4000);rocks.frustumCulled=false;rocks.castShadow=rocks.receiveShadow=true;world.add(rocks);
  const ROCKC={roche:'#8a8680',fer:'#8e4a2c',charbon:'#2a2c30',cuivre:'#7a6248',col:'#9a9286'};
  function buildRocks(){const o=new T.Object3D(),col=new T.Color();let n=0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=S.g[y*W+x];if(c.b)continue;const t=c.t,k=t==='roche'?3:ORE.includes(t)?(hash(x,y)<.5?1:0):t==='col'?2:0;
      for(let i=0;i<k&&n<4000;i++){const s=t==='roche'?.35+hash(x+i,y)*.3:t==='col'?.5+hash(x,y+i)*.5:.14+hash(y,x+i)*.14;o.position.set(x+.2+hash(x,y*3+i)*.6,s*.4,y+.2+hash(x*5+i,y)*.6);o.scale.set(s,s*.8,s);o.rotation.set(hash(i,x),hash(y,i)*6,0);o.updateMatrix();rocks.setMatrixAt(n,o.matrix);col.copy(C(ROCKC[t]));col.offsetHSL(0,0,(hash(x+i,y-i)-.5)*.08);rocks.setColorAt(n,col);n++}}
    rocks.count=n;rocks.instanceMatrix.needsUpdate=true;if(rocks.instanceColor)rocks.instanceColor.needsUpdate=true}

  /* ---- grille de construction (sur le terrain constructible seulement) ---- */
  const gridCv=document.createElement('canvas');gridCv.width=W*8;gridCv.height=H*8;const gridTex=new T.CanvasTexture(gridCv);gridTex.anisotropy=8;
  function buildGrid(){const x=gridCv.getContext('2d'),im=x.createImageData(gridCv.width,gridCv.height),s=8;
    for(let py=0;py<gridCv.height;py++)for(let px=0;px<gridCv.width;px++){const cx=(px/s)|0,cy=(py/s)|0,c=S.g[cy*W+cx];if(!(FLAT.includes(c.t)||(c.t==='col'&&S.col))||(c.lock&&!S.col))continue;
      const lx=px%s===0,lz=py%s===0;if(!lx&&!lz)continue;const big=(lx&&cx%10===0)||(lz&&cy%10===0),k=(py*gridCv.width+px)*4;im.data[k]=240;im.data[k+1]=250;im.data[k+2]=255;im.data[k+3]=big?150:70}
    x.putImageData(im,0,0);gridTex.needsUpdate=true}
  const grid=add(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:gridTex,transparent:true,depthWrite:false}),W/2,.06,H/2,world,false);grid.rotation.x=-Math.PI/2;grid.visible=false;grid.renderOrder=2;
  if(GAL)world.children.forEach(c=>c.visible=false);


  /* ---- modèles des bâtiments (repère local : centre de l'empreinte, avant vers +x) ---- */
  const ORECOL={fer:'#9c4c2a',charbon:'#26292e',cuivre:'#b8743e'};
  const RESCOL={bois:'#a87a44',lingot:'#a4adb6',lcuivre:'#c8703a',plaque:'#c0c8d0',fil:'#c8692e',moteur:'#4d5b68',poisson:'#8fb8d0',...ORECOL};
  function slab(g,w,h,m=M.conc){const s=tbox(w-.12,.16,h-.12,0,0,0,m,g,4);s.castShadow=false;return s}
  // trappe : un petit sas au bord de l'empreinte, ouverture sombre et cadre orange (sortie) ou vert d'eau (entrée)
  function trap(g,k,s,i,out){const[lx,lz]=portLocal(k,s,i,-.34),t=new T.Group();t.position.set(lx,0,lz);t.rotation.y=-s*Math.PI/2;g.add(t);const cm=out?M.trapO:M.trapI;
    box(.6,1.02,1.04,-.02,.1,0,M.steelD,t);box(.05,.62,.74,.3,.22,0,M.dark,t);box(.1,.14,1.08,.3,.98,0,cm,t);[-.46,.46].forEach(z=>box(.1,.88,.1,.3,.1,z,cm,t));
    box(.36,.05,.8,.46,.13,0,M.steel,t);if(out){const a=add(new T.ConeGeometry(.16,.3,3),cm,.32,1.32,0,t);a.rotation.z=-Math.PI/2}}
  function sawRoof(par,x0,z0,w,d,y,n,hh=1.2){const tw=w/n,s=new T.Shape();s.moveTo(0,0);s.lineTo(tw,0);s.lineTo(tw,hh);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});
    for(let i=0;i<n;i++){add(g,M.roof,x0+i*tw,y,z0,par);box(.06,hh*.8,d*.98,x0+(i+1)*tw-.04,y+.05,z0+d/2,M.glass,par)}}
  const flatArrow=(()=>{const s=new T.Shape();s.moveTo(-.3,-.12);s.lineTo(.02,-.12);s.lineTo(.02,-.26);s.lineTo(.32,0);s.lineTo(.02,.26);s.lineTo(.02,.12);s.lineTo(-.3,.12);s.closePath();const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g})();
  const MODEL={
    drill(g,b){slab(g,4,4);const res=b.res||'fer';
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,c])=>beam([a*1.35,.15,c*1.35],[a*.32,6.3,c*.32],.11,M.yellow,g,6));
      for(const y of[2.2,4.2])[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].forEach(([a,c,e,f])=>{const s=1.35-(1.35-.32)*y/6.3;beam([a*s,y,c*s],[e*s,y,f*s],.05,M.yellow,g,5)});
      box(1.3,.2,1.3,0,6.1,0,M.yellow,g);box(.8,.7,.9,0,6.3,0,M.steelD,g);const wh=new T.Group();wh.position.set(0,6.65,0);g.add(wh);[-.52,.52].forEach(z=>{add(new T.TorusGeometry(.42,.07,6,18),M.steel,0,0,z,wh);[0,1,2].forEach(i=>{const sp=box(.05,.8,.05,0,-.4,z,M.steel,wh);sp.rotation.z=i*Math.PI/3})});const rod=cyl(.16,6,0,.2,0,M.dark,g,8);
      tbox(1.6,1.6,1.4,-1.1,.16,-1.1,M.cladG,g,2);box(1.7,.12,1.5,-1.1,1.76,-1.1,M.roof,g);
      add(new T.ConeGeometry(.6,.7,10),mat(ORECOL[res],{roughness:.95}),.9,.5,1.1,g);
      return{anim(dt,t){if(b.work){wh.rotation.z+=dt*3;rod.rotation.y+=dt*6}},em:[{p:[0,.6,0],rate:.5,s0:.6,s1:2.6,vy:.8,life:2.6,dust:1}]}},
    saw(g,b){slab(g,4,4,M.concD);[[-1.7,-1.6],[.3,-1.6],[-1.7,1.6],[.3,1.6]].forEach(([x,z])=>box(.18,2.6,.18,x,.1,z,M.steelD,g));box(2.4,.14,3.7,-.7,2.7,0,M.roof,g);
      const lg=new T.CylinderGeometry(.22,.22,3,8);lg.rotateX(Math.PI/2);for(let i=0;i<9;i++)add(lg,i%3?M.wood:M.brown,-1.4+(i%3)*.46,.36+Math.floor(i/3)*.4,0,g);
      box(1.2,.8,1.2,1.1,.1,-1.2,M.yellow,g);const jib=new T.Group();jib.position.set(1.1,1.4,-1.2);g.add(jib);box(.24,1.6,.24,0,0,0,M.yellow,jib);box(2.4,.18,.18,.9,1.5,0,M.yellow,jib);box(.05,.9,.05,1.9,.6,0,M.dark,jib);
      const lg2=new T.CylinderGeometry(.2,.2,2.4,8);lg2.rotateZ(Math.PI/2);for(let i=0;i<3;i++)add(lg2,M.woodL,.6,.32+i*.32,1.3-i*.1,g);
      return{anim(dt,t){if(b.work)jib.rotation.y=Math.sin(t*.7+b.id)*1.2}}},
    fishery(g,b){slab(g,4,4,M.concL);tbox(2.6,2.4,2.2,-.6,.1,-.7,M.cladB,g,2);box(2.9,.18,2.5,-.6,2.5,-.7,M.white,g);cyl(.22,1.4,-1.5,2.5,-1.3,M.steelD,g,8);
      for(let i=0;i<4;i++)box(.55,.4,.45,-.5+(i%2)*.6,.1,.9+Math.floor(i/2)*.5,i%3?M.white:M.blue,g);
      [[-1.75,.4]].forEach(([x,z])=>{box(.08,1.4,.08,x,.1,z,M.wood,g);box(.08,1.4,.08,x,.1,z+1.3,M.wood,g)});box(.04,.9,1.25,-1.75,.6,1.05,mat('#4a5a50',{roughness:1}),g);
      // barques : elles vont pêcher au large et reviennent, tant que la pêcherie travaille
      g.updateMatrixWorld(true);const c=ctr(b);let dock=null,best=1e9;
      for(let z=c.y-12;z<=c.y+12;z+=.5)for(let x=c.x-12;x<=c.x+12;x+=.5){if(hAt(x,z)<SEA-.6){const d=Math.hypot(x-c.x,z-c.y);if(d<best){best=d;dock=[x,z]}}}
      if(!dock)return{em:[{p:[-1.5,4,-1.3],rate:.6,s0:.4,s1:2,vy:1.2,life:4}]};
      let sea=null,bd=-1;for(let a=0;a<16;a++){const ang=a/16*Math.PI*2,dx=Math.cos(ang),dz=Math.sin(ang);let ok=true,mn=9;for(let r=1;r<=18;r++){const h=hAt(dock[0]+dx*r,dock[1]+dz*r);if(h>SEA-.5){ok=false;break}mn=Math.min(mn,SEA-h)}if(ok&&mn>bd){bd=mn;sea=[dock[0]+dx*18,dock[1]+dz*18]}}
      if(!sea)sea=[dock[0],dock[1]+8];
      const boats=[0,1].map(i=>{const bg=new T.Group();world.add(bg);add(hullGeo(2.8,1.1,.7,.7),i?M.red:M.blue,0,-.35,0,bg);box(2.3,.06,.9,0,.36,0,M.wood,bg);box(.7,.6,.7,-.5,.36,0,M.white,bg);box(.72,.08,.72,-.5,.96,0,M.red,bg);beam([.5,.36,0],[.5,1.9,0],.04,M.wood,bg,5);beam([.5,1.8,0],[1.4,.8,0],.025,M.dark,bg,4);bg.position.set(dock[0],SEA,dock[1]);return{g:bg,t:i*12}});
      return{extra:boats.map(q=>q.g),em:[{p:[-1.5,4,-1.3],rate:.6,s0:.4,s1:2,vy:1.2,life:4}],
        anim(dt,t){const sp=S.paused?0:dt*S.speed*(winter()?.5:1);boats.forEach((q,i)=>{if(b.work||q.t%24>.5)q.t+=sp;const c=q.t%24;let x,z,h;
          const lerp=(f)=>[dock[0]+(sea[0]-dock[0])*f,dock[1]+(sea[1]-dock[1])*f];
          if(c<8){const f=smooth(c/8);[x,z]=lerp(f);h=Math.atan2(sea[1]-dock[1],sea[0]-dock[0])}
          else if(c<16){const a=(c-8)/8*Math.PI*2,r=2.6,o=i?1:-1;x=sea[0]+Math.cos(a*o)*r-r;z=sea[1]+Math.sin(a*o)*r;h=a*o+Math.PI/2*o}
          else{const f=smooth((c-16)/8);[x,z]=lerp(1-f);h=Math.atan2(dock[1]-sea[1],dock[0]-sea[0])}
          q.g.position.set(x+(i?1.4:-1.4)*(1-Math.min(1,Math.abs(c-12)/10)),SEA+Math.sin(t*1.7+i)*.06,z);q.g.rotation.y=-h})}}},
    smelter(g,b){slab(g,5,5,M.concD);
      tbox(3.2,3,4.3,-.75,.1,0,M.cladR,g,3);box(3.4,.22,4.5,-.75,3.1,0,M.roof,g);for(let i=0;i<3;i++)box(.6,.5,.6,-1.6+i*.85,3.3,-1.2,M.steel,g);
      tbox(1.9,4.4,1.9,1.25,.1,-1.05,M.brick,g,2);box(2.05,.22,2.05,1.25,4.5,-1.05,M.steelD,g);[1.6,3].forEach(y=>box(1.96,.1,1.96,1.25,y,-1.05,M.steelD,g));
      cyl(.42,2.6,1.25,4.72,-1.05,M.concL,g,16);cyl(.45,.36,1.25,6.6,-1.05,M.red,g,16);cyl(.46,.18,1.25,7.32,-1.05,M.dark,g,16);
      const door=box(.06,1.1,.9,2.21,.3,-1.05,M.hot,g);pipe([[.66,2.5,-1.05],[.3,2.5,-1.05]],.22,M.pipeG,g);
      const molds=[];for(let i=0;i<3;i++){box(.5,.36,.5,1.2+(i-1)*.62,.16,1.15,M.steelD,g);molds.push(box(.36,.08,.36,1.2+(i-1)*.62,.52,1.15,M.hot,g))}
      box(.4,.8,.4,-.2,.1,1.75,M.yellow,g);
      const gl=glow(g,2.5,.85,-1.05,2.2,0xff8a30);
      return{anim(dt,t){const on=b.work;gl.visible=on;door.material=on?M.hot:M.dark;molds.forEach((m,i)=>{m.visible=on;m.material=on&&Math.sin(t*2+i*2)>-.3?M.hot:M.steelD});if(on)gl.material.opacity=.45+.2*Math.sin(t*9+b.id)},em:[{p:[1.25,7.5,-1.05],rate:.7,s0:.6,s1:3,vy:1.5,life:4.5,dark:.3}]}},
    wire(g,b){slab(g,5,5);tbox(4.4,3,3,-.2,.1,-.8,M.cladL,g,3);sawRoof(g,-2.4,-2.3,4.4,3,3.1,3,1);
      const sp=[];const spG=new T.CylinderGeometry(.42,.42,.5,16);spG.rotateX(Math.PI/2);for(let i=0;i<4;i++){const s=add(spG,M.copper,-1.6+i*.9,.6,1.4,g);sp.push(s);[-.27,.27].forEach(o=>{const e=add(new T.CylinderGeometry(.52,.52,.06,16),M.dark,-1.6+i*.9,.6,1.4+o,g);e.rotation.x=Math.PI/2})}
      return{anim(dt){if(b.work)sp.forEach(s=>s.rotation.z+=dt*4)}}},
    press(g,b){slab(g,6,5);tbox(4.6,3.6,3.6,-.6,.1,-.5,M.cladB,g,3);box(4.8,.25,3.8,-.6,3.7,-.5,M.roof,g);box(1.6,2.6,1.6,-.6,3.95,-.5,M.steelD,g);box(2,.3,.5,-.6,6.55,-.5,M.yellow,g);
      const ram=box(.9,1.2,.9,-.6,2.2,1.75,M.steel,g);box(2.2,.3,1.2,-.6,3.1,1.75,M.yellow,g);[-1.5,.3].forEach(x=>box(.25,3,.25,x,.1,1.75,M.yellow,g));box(1.8,.5,1.1,-.6,.1,1.75,M.steelD,g);
      for(let i=0;i<5;i++)box(1.1,.07,.8,1.6,.2+i*.08,1.55,M.steel,g);
      return{anim(dt,t){ram.position.y=b.work?1.9+Math.abs(Math.sin(t*3.2+b.id))*.9:2.6}}},
    asm(g,b){slab(g,6,6);tbox(4.4,3.4,5,-.6,.1,0,M.cladG,g,3);sawRoof(g,-2.8,-2.5,4.4,5,3.5,4,1.1);
      box(.9,.3,3.4,2,.1,0,M.steelD,g);const arm=new T.Group();arm.position.set(2,.4,-.9);g.add(arm);cyl(.32,.5,0,0,0,M.yellow,arm,12);const up=new T.Group();up.position.y=.5;arm.add(up);box(.24,1.5,.24,0,0,0,M.yellow,up);const fo=new T.Group();fo.position.y=1.5;up.add(fo);box(1.2,.2,.2,.5,0,0,M.yellow,fo);box(.18,.4,.3,1.1,-.3,0,M.dark,fo);
      const parts=[];for(let i=0;i<3;i++)parts.push(box(.42,.34,.42,2,.4,.2+i*.7,M.steelD,g));
      return{anim(dt,t){if(b.work){arm.rotation.y=Math.sin(t*1.6+b.id)*1.1;up.rotation.z=.25+Math.sin(t*3.2)*.15}},em:[{p:[-1.4,4.4,-1.6],rate:.4,s0:.4,s1:1.6,vy:1,life:3}]}},
    gen(g,b){slab(g,6,6,M.concD);tbox(2.8,6,3.4,-1.4,.1,-.9,M.cladR,g,3);box(3,.3,3.6,-1.4,6.1,-.9,M.roof,g);tbox(2.6,3.6,4.6,1.5,.1,-.4,M.cladB,g,3);box(2.8,.25,4.8,1.5,3.7,-.4,M.roof,g);
      box(2.5,.6,.06,1.5,2.4,1.92,M.glass,g);const cx=-1.6,cz=1.9;cyl(.65,15,cx,.1,cz,M.concL,g,20,.62);cyl(.44,.9,cx,12.4,cz,M.red,g,20);cyl(.42,.9,cx,14,cz,M.red,g,20);
      tbox(1.6,1.8,1.6,.3,.1,2,M.rust,g,2);add(new T.ConeGeometry(.9,1,4),M.rustD,.3,2.4,2,g).rotation.y=Math.PI/4;pipe([[-.2,5,-.9],[1.2,5,-.9],[1.2,3.8,-.9]],.25,M.pipeY,g);
      [[2.4,1.8],[2.4,-2.4]].forEach(([x,z])=>{box(.9,1.3,.9,x,.1,z,M.green,g);cyl(.12,.6,x,1.4,z,M.white,g,8)});
      const red=glow(g,cx,15.4,cz,1.1,0xff2a1a);
      return{anim(dt,t){red.material.opacity=.4+.4*(Math.sin(t*2.4)>0)},em:[{p:[cx,15.1,cz],rate:2.4,s0:.9,s1:5,vy:2,life:7,dark:.25},{p:[1.5,4,-.4],rate:.8,s0:.6,s1:2.6,vy:1.4,life:3}]}},
    pole(g,b){const h=8,L=[[-1,-1],[1,-1],[1,1],[-1,1]];L.forEach(([a,c])=>beam([a*.42,0,c*.42],[a*.12,h,c*.12],.05,M.steel,g,5));
      for(let y=1.6;y<h;y+=1.6){const s=.42-(.3)*y/h;L.forEach(([a,c],i)=>{const[e,f]=L[(i+1)%4];beam([a*s,y-1.6,c*s],[e*(s-.06),y,f*(s-.06)],.025,M.steel,g,4)})}
      [[h-.6,1.6],[h-1.8,1.2]].forEach(([y,w])=>{box(.12,.12,w*2,0,y,0,M.steel,g);[-1,1].forEach(s=>cyl(.07,.35,0,y-.35,s*w*.9,M.white,g,6))});box(.9,.12,.9,0,0,0,M.concD,g)},
    merge(g,b){nodeBox(g,M.trapI);[[-.3,0,0],[0,-.3,1],[0,.3,3]].forEach(([x,z,d])=>{const a=add(flatArrow,M.trapI,x,BH+.02,z,g,false);a.scale.setScalar(.75);a.rotation.y=-d*Math.PI/2});const a=add(flatArrow,M.yellow,.28,BH+.02,0,g,false);a.scale.setScalar(.7)},
    split(g,b){nodeBox(g,M.trapO);const a0=add(flatArrow,M.yellow,-.28,BH+.02,0,g,false);a0.scale.setScalar(.7);[[.3,0,0],[0,.3,1],[0,-.3,3]].forEach(([x,z,d])=>{const a=add(flatArrow,M.trapO,x,BH+.02,z,g,false);a.scale.setScalar(.75);a.rotation.y=-d*Math.PI/2})},
    stock(g,b){slab(g,5,4,M.concL);[-1.78,1.78].forEach(z=>tbox(4.7,1.3,.26,0,.1,z,M.concD,g,2));[[-1.4,0],[1.4,0]].forEach(([x])=>box(.24,1.3,.24,x,.1,0,M.yellow,g));
      [[-2.1,-1.9],[-2.1,1.9],[1.9,-1.9],[1.9,1.9]].forEach(([x,z])=>box(.22,3.6,.22,x,.1,z,M.yellow,g));[-1.9,1.9].forEach(z=>box(4.2,.26,.26,-.1,3.6,z,M.yellow,g));const gan=box(.3,.3,4,0,3.6,0,M.yellow,g);
      const heap=add(new T.ConeGeometry(1.7,1.6,14),mat('#888',{roughness:.95,flatShading:true}),0,0,0,g);heap.scale.set(1.25,1,.95);
      const pal=[];for(let i=0;i<12;i++){const x=-1.6+(i%4)*1.05,z=-1+Math.floor(i/4)*1;const p=new T.Group();p.position.set(x,.1,z);g.add(p);box(.9,.12,.8,0,0,0,M.woodL,p);const c=box(.78,.5,.68,0,.12,0,M.steel,p);p.userData.c=c;pal.push(p)}
      return{anim(dt,t){const f=b.n/SCAP,r=b.res;gan.position.x=Math.sin(t*.4+b.id)*1.6;const vr=r&&VRAC.includes(r);heap.visible=!!vr&&f>0;pal.forEach((p,i)=>p.visible=!!r&&!vr&&i<Math.ceil(f*12));
        if(r){const c=RESCOL[r]||'#999';if(heap.userData.c!==c){heap.userData.c=c;const m=mat(c,{roughness:.9});heap.material=m;pal.forEach(p=>p.userData.c.material=r==='poisson'?M.blue:r==='bois'?M.wood:mat(c,{roughness:.4,metalness:.5}))}}
        if(heap.visible){const k=Math.cbrt(f);heap.scale.set(1.25*k,k,.95*k);heap.position.y=.1+.8*k}}}},
    market(g,b){slab(g,6,4,M.concL);tbox(3.4,2.8,2.4,-.9,.1,-.5,M.cladL,g,3);box(3.6,.24,2.6,-.9,2.9,-.5,M.roof,g);box(1.2,1.9,.08,-.9,.1,.73,M.dark,g);
      for(let i=0;i<6;i++)box(.6,.1,1,-2.3+i*.56,2.3,1.1,i%2?M.white:M.red,g);box(3.4,.08,.08,-.9,2.25,1.62,M.steelD,g);
      const sign=box(1.6,.5,.08,-.9,3.2,.6,M.green,g);
      const coal=box(1.2,.9,1.2,1.7,.1,-.8,M.steelD,g),ch=add(new T.ConeGeometry(.55,.6,8),mat('#25282d',{roughness:.9}),1.7,1,-.8,g);
      const cr=[];for(let i=0;i<6;i++)cr.push(box(.55,.35,.45,1.2+(i%3)*.55,.1+Math.floor(i/3)*.36,.9,M.blue,g));
      return{anim(){const p=b.inv.poisson/MCAP,c=b.inv.charbon/MCAP;ch.visible=c>0;ch.scale.set(.4+c,.3+c*1.2,.4+c);cr.forEach((m,i)=>m.visible=i<Math.ceil(p*6))}}},
    house(g,b){const cols=['#a05a44','#c9b896','#9d9b96','#b07a5a','#d2c7b0'],fl=2+(b.id%2),hgt=fl*3;slab(g,6,5,mat('#70746f',{roughness:.95,map:TX.conc}));
      const m=new T.MeshStandardMaterial({color:C(cols[b.id%5]),map:winMap,roughness:.8});tbox(5.4,hgt,4.2,0,.1,0,m,g,12);box(5.65,.5,4.45,0,hgt+.1,0,M.concD,g);box(4.8,.12,3.6,0,hgt+.5,0,M.dark,g);
      for(let i=0;i<2;i++)box(.9,.7,.9,-1.3+i*2.6,hgt+.55,(hash(b.id,i)-.5)*1.4,M.steel,g);box(1.4,2.2,.15,0,.1,2.15,M.dark,g);box(1.8,.12,.8,0,2.4,2.4,M.concD,g);
      return{em:[{p:[1.3,hgt+1.3,0],rate:.5,s0:.4,s1:1.6,vy:1,life:3.5,heat:1}]}},
    depot(g,b){slab(g,8,8,mat('#8f8e88',{roughness:.95,map:TX.conc}));tbox(6.6,5.2,5,0,.1,-1.2,M.cladL,g,4);box(6.9,.3,5.3,0,5.3,-1.2,M.roof,g);for(let i=0;i<3;i++)box(1,.6,1,-2.3+i*2.3,5.6,-1.2,M.steel,g);
      [-2.2,0,2.2].forEach(x=>{box(1.6,3,.1,x,.1,1.32,M.steelD,g)});
      for(let i=0;i<10;i++){const x=-2.6+(i%5)*1.3,z=2.3+Math.floor(i/5)*1.1;box(1,.7+(i%3)*.35,.85,x,.1,z,[M.woodL,M.blue,M.wood,M.green][i%4],g)}
      const fk=new T.Group();g.add(fk);box(.7,.6,1.1,0,.2,0,M.yellow,fk);box(.08,1.4,.6,0,.2,.6,M.dark,fk);
      return{anim(dt,t){fk.position.set(Math.sin(t*.3)*2.4,0,1.8);fk.rotation.y=Math.cos(t*.3)>0?0:Math.PI}}},
    port(g,b){slab(g,22,5,M.concL);
      tbox(4,4.4,3.4,-8.6,.1,0,M.cladG,g,3);box(4.2,.25,3.6,-8.6,4.5,0,M.roof,g);cyl(1.6,7.2,-4.8,.1,0,M.steel,g,24);add(new T.ConeGeometry(1.6,1,24),M.steel,-4.8,7.8,0,g);
      for(let y=1.4;y<7;y+=1.4)cyl(1.64,.08,-4.8,y,0,M.steelD,g,24);
      const a=new T.Vector3(-4.8,7.6,0),c=new T.Vector3(0,9.4,2.6),d=c.clone().sub(a),gal=new T.Group();gal.position.copy(a);gal.rotation.set(0,-Math.atan2(d.z,d.x),Math.atan2(d.y,Math.hypot(d.x,d.z)),'YZX');g.add(gal);
      const L=d.length();tbox(L,1.2,1.2,L/2,-.6,0,M.cladL,gal,2);box(L,.12,1.4,L/2,.6,0,M.roof,gal);
      [[-2.6,.2],[-1,1.6]].forEach(([x,z])=>box(.3,8.6,.3,x,.1,z,M.steelD,g));
      return{}},
  };
  function nodeBox(g,cm){box(.96,BH-.12,.96,0,0,0,M.steelD,g);box(.98,.1,.98,0,BH-.12,0,cm,g);box(.8,.04,.8,0,BH-.04,0,M.dark,g)}

  /* ---- bâtiments posés : création, suppression, animation (ils sortent de terre) ---- */
  const BR=new Map();let bVer=-1,firstSync=true;
  function mkBuilding(b){const g=new T.Group(),c=ctr(b);g.position.set(c.x,0,c.y);g.rotation.y=-b.d*Math.PI/2;world.add(g);
    const r=MODEL[b.k]?MODEL[b.k](g,b)||{}:{};
    if(b.P&&b.k!=='belt'){b.P.ins.forEach(p=>trap(g,b.k,p.s,p.i,false));b.P.outs.forEach(p=>trap(g,b.k,p.s,p.i,true))}
    g.updateMatrixWorld(true);
    const em=(r.em||[]).map(e=>{const p=new T.Vector3(...e.p);g.localToWorld(p);return Object.assign({x:p.x,y:p.y,z:p.z,acc:Math.random(),b},e)});EMIT.push(...em);
    const o={g,b,anim:r.anim,em,extra:r.extra||[],rise:firstSync?1:0,box:null};
    if(!firstSync){const n=Math.min(14,4+b.fw*b.fh/3);for(let i=0;i<n;i++)burst(c.x+(Math.random()-.5)*b.fw,.3,c.y+(Math.random()-.5)*b.fh)}
    return o}
  function syncBuildings(){const seen=new Set();
    for(const b of S.b){if(b.k==='belt')continue;seen.add(b.id);if(!BR.has(b.id))BR.set(b.id,mkBuilding(b))}
    for(const[id,o]of BR)if(!seen.has(id)){world.remove(o.g);o.extra.forEach(e=>world.remove(e));EMIT=EMIT.filter(e=>!o.em.includes(e));BR.delete(id)}
    firstSync=false}
  const DUST={life:1.4,s0:.5,s1:2.4,vy:.5,dust:1};
  function burst(x,y,z){const p=PUFFS.find(p=>p.a<=0);if(!p)return;p.a=1;p.e=DUST;p.s.visible=true;p.s.position.set(x,y,z);p.vx=(Math.random()-.5)*1.5;p.s.material.color.set('#c9b79c')}

  /* ---- tapis : droits (une case) ou en virage (quart de couronne), arrêtés quand ils sont bouchés ---- */
  const BH=.78;
  function arcGeo(sg,r0,r1,y0,y1,top){const P=[],U=[],N=10,C=[.5,sg*.5],pt=(r,f)=>{const a=Math.PI+sg*f*Math.PI/2;return[C[0]+r*Math.cos(a),C[1]+r*Math.sin(a)]};
    const q=(a,b,c,d,ua,ub,uc,ud)=>{P.push(...a,...b,...c,...a,...c,...d);U.push(...ua,...ub,...uc,...ua,...uc,...ud)};
    for(let i=0;i<N;i++){const f0=i/N,f1=(i+1)/N,[a0,b0]=pt(r0,f0),[a1,b1]=pt(r1,f0),[a2,b2]=pt(r1,f1),[a3,b3]=pt(r0,f1),u0=f0*.79,u1=f1*.79;
      if(top)q([a0,y1,b0],[a1,y1,b1],[a2,y1,b2],[a3,y1,b3],[u0,0],[u0,1],[u1,1],[u1,0]);
      if(y0<y1){q([a0,y0,b0],[a0,y1,b0],[a3,y1,b3],[a3,y0,b3],[0,0],[0,1],[1,1],[1,0]);q([a1,y0,b1],[a2,y0,b2],[a2,y1,b2],[a1,y1,b1],[0,0],[1,0],[1,1],[0,1])}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g}
  const DS=m=>{const c=m.clone();c.side=T.DoubleSide;return c};
  const topG=(()=>{const g=new T.BoxGeometry(1,.04,.74);return g})();
  const BP={frame:[BX,M.steelD],rail:[BX,M.railL],leg:[BX,M.steelD],top:[topG,M.belt],topS:[topG,M.beltS]};
  for(const sg of[1,-1]){const r=sg>0?3:1,fm=DS(M.steelD),rm=DS(M.railL);
    BP['cf'+r]=[arcGeo(sg,.04,.96,BH-.37,BH-.15,true),fm];BP['cr'+r]=[(()=>{const a=arcGeo(sg,.06,.1,BH-.15,BH+.06,true),b=arcGeo(sg,.9,.94,BH-.15,BH+.06,true),g=new T.BufferGeometry();
      const pa=[...a.attributes.position.array,...b.attributes.position.array],ua=[...a.attributes.uv.array,...b.attributes.uv.array];g.setAttribute('position',new T.Float32BufferAttribute(pa,3));g.setAttribute('uv',new T.Float32BufferAttribute(ua,2));g.computeVertexNormals();return g})(),rm];
    BP['ct'+r]=[arcGeo(sg,.13,.87,0,BH-.01,true),DS(M.belt)];BP['ctS'+r]=[BP['ct'+r][0],DS(M.beltS)]}
  const BI={};let bCap=0;
  function ensureBelts(n){if(n<=bCap)return;bCap=Math.max(256,n*2);for(const k in BP){if(BI[k])world.remove(BI[k]);const per=k==='rail'||k==='leg'?2:1;const im=new T.InstancedMesh(BP[k][0],BP[k][1],bCap*per);im.castShadow=!k.startsWith('top')&&!k.startsWith('ct');im.receiveShadow=true;im.frustumCulled=false;im.count=0;world.add(im);BI[k]=im}}
  function buildBelts(){const L=S.b.filter(b=>b.k==='belt');ensureBelts(L.length);const o=new T.Object3D(),n={};for(const k in BP)n[k]=0;
    const put=(k,x,y,z,ry,sx,sy,sz)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(sx,sy,sz);o.updateMatrix();BI[k].setMatrixAt(n[k]++,o.matrix)};
    for(const b of L){const sh=beltShape(b),cx=b.x+.5,cz=b.y+.5,ry=-b.d*Math.PI/2,lx=D[b.d][1],lz=-D[b.d][0];
      if(sh.rel===1||sh.rel===3){put('cf'+sh.rel,cx,0,cz,ry,1,1,1);put('cr'+sh.rel,cx,0,cz,ry,1,1,1);put((b.stuck?'ctS':'ct')+sh.rel,cx,0,cz,ry,1,1,1)}
      else{put('frame',cx,BH-.26,cz,ry,1,.22,.92);put(b.stuck?'topS':'top',cx,BH-.02,cz,ry,1,1,1);for(const sd of[-1,1])put('rail',cx+lx*.43*sd,BH+.01,cz+lz*.43*sd,ry,1,.09,.07)}
      if((b.x+b.y)%2===0){const ax=D[b.d][1],az=-D[b.d][0];for(const sd of[-1,1])put('leg',cx+ax*.36*sd,(BH-.37)/2,cz+az*.36*sd,0,.12,BH-.37,.12)}}
    for(const k in BI){BI[k].count=n[k];BI[k].instanceMatrix.needsUpdate=true}}
  // marchandises
  const RG={fer:new T.DodecahedronGeometry(.2),cuivre:new T.DodecahedronGeometry(.2),charbon:new T.DodecahedronGeometry(.2),bois:(()=>{const g=new T.CylinderGeometry(.13,.13,.62,7);g.rotateZ(Math.PI/2);return g})(),
    lingot:new T.BoxGeometry(.5,.16,.26),lcuivre:new T.BoxGeometry(.5,.16,.26),plaque:new T.BoxGeometry(.56,.08,.46),fil:(()=>{const g=new T.CylinderGeometry(.2,.2,.32,12);g.rotateX(Math.PI/2);return g})(),moteur:new T.BoxGeometry(.42,.3,.34),poisson:new T.SphereGeometry(.2,8,6)};
  const RM={fer:mat('#a5532e',{roughness:.9}),cuivre:mat('#b8743e',{roughness:.6,metalness:.3}),charbon:mat('#25282d',{roughness:.4,metalness:.3}),bois:mat('#a87a44',{roughness:.9}),lingot:mat('#b8c2cc',{roughness:.35,metalness:.8}),
    lcuivre:mat('#d98a4a',{roughness:.3,metalness:.8}),plaque:mat('#c6ced6',{roughness:.3,metalness:.8}),fil:M.copper,moteur:mat('#4d5b68',{roughness:.45,metalness:.6}),poisson:mat('#8fb8d0',{roughness:.4,metalness:.2})};
  const IT={};for(const k in RG){IT[k]=new T.InstancedMesh(RG[k],RM[k],3000);IT[k].castShadow=true;IT[k].frustumCulled=false;IT[k].count=0;world.add(IT[k])}
  IT.poisson.geometry.scale(1.5,.6,.8);

  /* ---- quartiers : rues, lots viabilisés, lampadaires, arbres ---- */
  let zoneG=null;
  function buildZones(){if(zoneG)world.remove(zoneG);zoneG=new T.Group();world.add(zoneG);const o=new T.Object3D();
    const roads=S.zones.flatMap(z=>z.roads),lamps=S.zones.flatMap(z=>z.lamps),trees=S.zones.flatMap(z=>z.trees),lots=S.zones.flatMap(z=>z.lots);
    const inst=(geo,m,list,f,shadow=true)=>{if(!list.length)return;const im=new T.InstancedMesh(geo,m,list.length);list.forEach((t,i)=>{o.rotation.set(0,0,0);o.scale.set(1,1,1);f(o,t,i);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=shadow;im.receiveShadow=true;im.frustumCulled=false;zoneG.add(im)};
    inst(BX,M.asph,roads,(o,[x,y])=>{o.position.set(x+.5,.03,y+.5);o.scale.set(1.002,.06,1.002)},false);
    inst(BX,M.concL,lots,(o,l)=>{o.position.set(l.x+3,.02,l.y+2.5);o.scale.set(5.8,.04,4.8)},false);
    inst(BX,M.white,roads.filter(([x,y])=>{const z=S.zones.find(z=>z.roads.some(r=>r[0]===x&&r[1]===y));return z&&(y-z.y)%12===0&&x>z.x+2&&x%3===0}),(o,[x,y])=>{o.position.set(x+.5,.065,y+1);o.scale.set(.8,.01,.1)},false);
    inst(cylG(1,8),M.steelD,lamps,(o,[x,y])=>{o.position.set(x,2,y);o.scale.set(.07,4,.07)});
    inst(BX,M.yellow,lamps,(o,[x,y])=>{o.position.set(x,4,y);o.scale.set(.5,.12,.22)});
    const cone=new T.ConeGeometry(1,1,7);
    inst(cone,mat('#3a6a34',{roughness:.85}),trees,(o,[x,y],i)=>{const s=.5+hash(x,y)*.35;o.position.set(x,1.5*s+.4,y);o.scale.set(s,2.6*s,s)});
    inst(cylG(1,6),M.brown,trees,(o,[x,y])=>{o.position.set(x,.3,y);o.scale.set(.1,.6,.1)});
    for(const z of S.zones){const pts=[[z.x,z.y],[z.x+z.w,z.y],[z.x+z.w,z.y+z.h],[z.x,z.y+z.h],[z.x,z.y]].map(([x,y])=>new T.Vector3(x,.12,y));const ln=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineDashedMaterial({color:0xffd15c,dashSize:.8,gapSize:.5,transparent:true,opacity:.7}));ln.computeLineDistances();zoneG.add(ln)}}
  const lampGlow=[];

  /* ---- port : chargeurs et extras selon le niveau, navire ---- */
  let portG=null,LOADERS=[],SHIP=null;
  function loader(x){const g=new T.Group();g.position.set(x,0,0);portG.add(g);const z0=QZ-1.6,z1=QZ-.3;
    [[-2,z0],[2,z0],[-2,z1],[2,z1]].forEach(([a,z])=>box(.4,7,.4,a,0,z,M.yellow,g));box(5,1,2.2,0,7,(z0+z1)/2,M.yellow,g);tbox(2.2,2,2,-1,8,(z0+z1)/2,M.cladL,g,2);
    beam([1.4,8,z0],[1.4,13,(z0+z1)/2],.16,M.yellow,g);beam([1.4,8,z1],[1.4,13,(z0+z1)/2],.16,M.yellow,g);
    box(1,1,12,0,8.6,QZ+5,M.yellow,g);beam([1.4,13,(z0+z1)/2],[0,9.6,QZ+11],.05,M.dark,g);const tr=new T.Group();g.add(tr);box(1.3,.8,1.3,0,7.8,0,M.steelD,tr);box(.6,3.6,.6,0,4.2,0,M.steelD,tr);tr.position.z=QZ+6;g.userData.tr=tr;return g}
  function buildPort(){if(GAL)return;if(portG)world.remove(portG);portG=new T.Group();world.add(portG);LOADERS=[];const t=S.tier;
    LOADERS.push(loader(DOCK));if(t>=2)LOADERS.push(loader(DOCK-9));if(t>=3)LOADERS.push(loader(DOCK+9));
    const p=S.b.find(b=>b.k==='port'),px=p.x,pz=p.y;
    if(t>=2){tbox(6.4,5,3.4,px+15.2,.1,pz+2.6,M.cladB,portG,3);box(6.6,.25,3.6,px+15.2,5.1,pz+2.6,M.roof,portG);box(2.4,3,.1,px+15.2,.1,pz+4.35,M.steelD,portG)}
    if(t>=3){[[px+20.4,pz+1.6],[px+20.4,pz+3.6]].forEach(([x,z])=>{cyl(.95,3.4,x,.1,z,M.tank,portG,24);add(SPH,M.tank,x,3.5,z,portG).scale.set(.95,.4,.95);cyl(.98,.06,x,1.8,z,M.steel,portG,24)})}
    if(t>=4){const gx=QX0+5;[[-3,QZ-1.6],[3,QZ-1.6]].forEach(([a,z])=>{box(.6,11,.6,gx+a,0,z,M.blue,portG);box(.6,11,.6,gx+a,0,z+1.2,M.blue,portG)});box(7,1,1.8,gx,11,QZ-1,M.blue,portG);box(1.2,1.4,16,gx,11.8,QZ+5,M.blue,portG)}}
  function hullGeo(L,B,h,bow){const s=new T.Shape(),l=L/2,b=B/2;s.moveTo(-l,-b*.82);s.quadraticCurveTo(-l,-b,-l+Math.min(1.2,L*.1),-b);s.lineTo(l-bow,-b);s.quadraticCurveTo(l-.4,-b*.88,l,0);s.quadraticCurveTo(l-.4,b*.88,l-bow,b);s.lineTo(-l+Math.min(1.2,L*.1),b);s.quadraticCurveTo(-l,b,-l,b*.82);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:10});g.rotateX(-Math.PI/2);return g}
  const SHIPS=[[26,6,4],[34,7,5],[44,8,6],[54,9,7]];
  function buildShip(){if(GAL)return;if(SHIP)scene.remove(SHIP.g);const[L,B,nh]=SHIPS[S.tier-1],g=new T.Group();scene.add(g);const k=B/9;
    add(hullGeo(L,B,6.6*k,L*.18),M.hull,0,SEA-2.6*k,0,g);add(hullGeo(L*1.004,B*1.01,2.95*k,L*.18),M.hullR,0,SEA-2.65*k,0,g);box(L-1,.12,.18,0,SEA+.3,B/2+.02,M.white,g);box(L-1,.12,.18,0,SEA+.3,-B/2-.02,M.white,g);
    const dy0=SEA+4*k;box(L-6,.25,B-.5,0,dy0-.1,0,M.deck,g);const dy=dy0+.1,heaps=[],boxes=[];
    // bastingage : main courante et montants
    for(const sd of[-1,1]){box(L-5,.06,.06,-.5,dy+.75,sd*(B/2-.28),M.white,g);for(let x=-L/2+3;x<L/2-4;x+=1.6)box(.05,.75,.05,x,dy,sd*(B/2-.28),M.white,g)}
    const hw=L*.68/nh;
    for(let i=0;i<nh;i++){const hx=-L/2+9*k+4+i*hw;box(hw-1,.6,B*.7,hx,dy,0,M.steelD,g);
      if(S.tier<4){const hp=add(new T.ConeGeometry(B*.27,1.2,6),mat('#24272c',{roughness:.9}),hx,dy+.6,0,g);hp.scale.set(1,1,1.3);hp.visible=false;heaps.push(hp);hp.userData.lid=box(hw-.8,.45,B*.72,hx,dy+.6,0,M.hatch,g)}
      else for(let j=0;j<6;j++){const c=['#b23a2b','#2f6ea6','#e2ad2b','#4f7f63','#d8682a','#8a8f96'][(i*3+j)%6];const cb=box(hw-1.3,1.1,B*.32,hx,dy+.6+Math.floor(j/2)*1.12,(j%2-.5)*B*.36,mat(c,{roughness:.6,map:TX.clad}),g);cb.visible=false;boxes.push(cb)}}
    // château arrière : étages, vitres de passerelle, ailerons, cheminée à bande, mât et feux
    const sx=-L/2+4*k+.8,lv=2+Math.floor(S.tier/2),lh=2.4*k+.4;
    for(let i=0;i<lv;i++){const w=(6.4-i*.5)*k,d=(8.4-i*.4)*k;box(w,lh,d,sx,dy+i*lh,0,M.white,g);box(.05,.5,d*.86,sx+w/2+.03,dy+i*lh+lh*.45,0,M.glass,g);if(i===lv-1){box(w+.1,.6,d*.9,sx+w/2+.05,dy+i*lh+lh*.4,0,M.glass,g);box(1.2*k,.25,B-.2,sx+w/2-.6*k,dy+(i+1)*lh-.3,0,M.white,g)}}
    const top=dy+lv*lh,fx=sx-2.4*k;cyl(1.1*k,3.6*k,fx,top-1,0,M.blue,g,16);cyl(1.12*k,.6*k,fx,top+1.4*k,0,M.yellow,g,16);cyl(1.12*k,.5*k,fx,top+2.6*k-1+.4,0,M.dark,g,16);
    beam([sx+.6,top,0],[sx+.6,top+4*k+1.5,0],.08,M.white,g,6);box(.06,.06,2*k,sx+.6,top+3*k,0,M.white,g);
    const lights=[glow(g,sx+.6,top+4*k+1.6,0,1.2,0xffffff),glow(g,sx+3.4*k,top-.3,B/2-.1,.9,0x30ff60),glow(g,sx+3.4*k,top-.3,-B/2+.1,.9,0xff3020),glow(g,L/2-1,dy+2,0,.8,0xffffff)];
    // canots de sauvetage orange sous bossoirs
    for(const sd of[-1,1]){const lb=box(2.4*k+.4,.5,.7,sx,dy+lh*1.3,sd*(B/2+.15),M.orange,g);box(2.4*k+.4,.12,.72,sx,dy+lh*1.3+.5,sd*(B/2+.15),M.white,g);[-1,1].forEach(e=>beam([sx+e*k,dy+lh*1.3+1.2,sd*(B/2-.3)],[sx+e*k,dy+lh*1.3+1.2,sd*(B/2+.15)],.05,M.white,g,4))}
    // grues de pont (cargo et au-delà), mât de charge à l'avant, guindeaux
    if(S.tier>=2)for(let i=0;i<nh-1;i++){if(i%2)continue;const hx=-L/2+9*k+4+(i+.5)*hw;cyl(.4,3.2,hx,dy,B/2-1,M.yellow,g,12);box(.9,.8,.9,hx,dy+3.2,B/2-1,M.yellow,g);beam([hx,dy+3.6,B/2-1],[hx+4,dy+6.5,B/2-1.6],.18,M.yellow,g,8);beam([hx+4,dy+6.5,B/2-1.6],[hx+4,dy+2,B/2-1.6],.03,M.dark,g,4)}
    beam([L/2-4,dy,0],[L/2-4,dy+5*k+2,0],.12,M.yellow,g,8);[[L/2-2.5,.8],[L/2-2.5,-.8]].forEach(([x,z])=>cyl(.3,.4,x,dy,z,M.dark,g,10));
    SHIP={g,heaps,boxes,L,B,lights}}
  function shipPose(){const sh=S.ship,zD=QZ+SHIP.B/2+.7,A=[DOCK+120,170],C2=[DOCK+38,zD+1],Dk=[DOCK,zD],C3=[DOCK-48,zD+1],E=[DOCK-140,170];
    const bez=(a,c,d,f)=>[(1-f)*(1-f)*a[0]+2*(1-f)*f*c[0]+f*f*d[0],(1-f)*(1-f)*a[1]+2*(1-f)*f*c[1]+f*f*d[1]];
    let f,p,q,vis=true;if(sh.state==='arrive'){f=smooth(Math.min(1,sh.t/16));p=bez(A,C2,Dk,f);q=bez(A,C2,Dk,Math.min(1,f+.01));if(f>=.995)q=[p[0]-1,p[1]]}
    else if(sh.state==='part'){f=smooth(Math.min(1,sh.t/16));p=bez(Dk,C3,E,f);q=bez(Dk,C3,E,Math.min(1,f+.01));if(f<=.005)q=[p[0]-1,p[1]]}
    else if(sh.state==='attente'){vis=false;p=A;q=A}else{p=Dk;q=[Dk[0]-1,Dk[1]]}
    SHIP.g.visible=vis;SHIP.g.position.set(p[0],0,p[1]);SHIP.g.rotation.y=-Math.atan2(q[1]-p[1],q[0]-p[0])}

  /* ---- électricité : fils et zones ---- */
  const wireM=new T.LineBasicMaterial({color:0x22262b});let wires=null;
  const zoneGeo=new T.CircleGeometry(1,48);zoneGeo.rotateX(-Math.PI/2);const zones=[];
  const mkZone=()=>{const z=new T.Mesh(zoneGeo,new T.MeshBasicMaterial({color:0xffd15c,transparent:true,opacity:.13,depthWrite:false,toneMapped:false,fog:false}));z.visible=false;z.renderOrder=4;scene.add(z);const e=new T.Mesh(new T.RingGeometry(.985,1,96),z.material.clone());e.rotation.x=-Math.PI/2;e.position.y=.01;e.material.opacity=.85;z.add(e);return z};
  for(let i=0;i<60;i++)zones.push(mkZone());
  const gCov=mkZone(),gLink=new T.Mesh(new T.RingGeometry(.993,1,128),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false,toneMapped:false,fog:false}));gLink.rotation.x=-Math.PI/2;gLink.renderOrder=5;scene.add(gLink);gLink.visible=false;
  const gLines=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x7cff9a,depthTest:false,transparent:true}));gLines.renderOrder=11;scene.add(gLines);
  const topOf=n=>{const c=ctr(n);if(n.k==='pole')return[[c.x,7.4,c.y-1.45],[c.x,7.4,c.y+1.45]];const o=BR.get(n.id);const v=new T.Vector3(-1.4,6.3,-.9);if(o)o.g.localToWorld(v);return[[v.x,v.y,v.z],[v.x,v.y,v.z]]};
  function buildWires(){if(wires)world.remove(wires);wires=null;const pts=[];
    for(const[a,b]of S.links||[]){const A=topOf(a),B=topOf(b);
      for(let s=0;s<2;s++){const pa=A[s],pb=B[s];for(let i=0;i<10;i++){const p=f=>[pa[0]+(pb[0]-pa[0])*f,pa[1]+(pb[1]-pa[1])*f-Math.sin(f*Math.PI)*.8,pa[2]+(pb[2]-pa[2])*f];pts.push(...p(i/10),...p((i+1)/10))}}}
    if(pts.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));wires=new T.LineSegments(g,wireM);world.add(wires)}}

  /* ---- pictogrammes d'état, étiquettes de débit, icônes qui montent ---- */
  const icoTex={};function icoT(k){if(icoTex[k])return icoTex[k];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
    x.fillStyle=k==='ok'?'#2b6b3e':k==='wait'?'#b07a1a':'#b3352a';x.beginPath();x.arc(32,32,27,0,7);x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.strokeStyle='#fff';
    if(k==='pow'){x.beginPath();x.moveTo(36,12);x.lineTo(20,36);x.lineTo(31,36);x.lineTo(27,53);x.lineTo(44,28);x.lineTo(33,28);x.closePath();x.fill()}
    else if(k==='staff'){x.beginPath();x.arc(32,22,7,0,7);x.fill();x.beginPath();x.moveTo(19,50);x.quadraticCurveTo(32,26,45,50);x.fill()}
    else if(k==='block'){x.fillRect(19,29,26,7)}else{x.font='800 34px Outfit,system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('…',32,26)}
    return icoTex[k]=new T.CanvasTexture(c)}
  const ICS=[];for(let i=0;i<160;i++){const s=new T.Sprite(new T.SpriteMaterial({depthTest:false,transparent:true,fog:false}));s.visible=false;s.renderOrder=9;scene.add(s);ICS.push(s)}
  const resTex={};function resT(r){if(resTex[r])return resTex[r];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(20,26,32,.85)';x.beginPath();x.arc(32,32,29,0,7);x.fill();x.strokeStyle='#8fdc9a';x.lineWidth=3;x.stroke();iconRes(x,r,32,32,20);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return resTex[r]=t}
  const FLOATS=[];for(let i=0;i<48;i++){const s=new T.Sprite(new T.SpriteMaterial({depthTest:false,transparent:true,fog:false}));s.visible=false;s.renderOrder=12;scene.add(s);FLOATS.push({s,a:0})}
  const lastFloat=new Map();
  const LABS=new Map();
  function label(b){let L=LABS.get(b.id);if(!L){const c=document.createElement('canvas');c.width=256;c.height=96;const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true,fog:false}));sp.renderOrder=10;scene.add(sp);L={c,tx,sp,key:''};LABS.set(b.id,L)}return L}
  function drawLabel(L,b){let need=NEEDS(b),mk=MAKES(b),rate,ok=b.work;
    if(b.k==='market'){need=[['poisson',MCAP],['charbon',MCAP]];mk=null;const z=zoneOfMarket(b),n=z?housesOf(z).length:0,u=HEAT[S.season]*n;rate=n?'charbon : '+(u?Math.round(b.inv.charbon/u)+' min':'—'):'aucun quartier';ok=b.inv.poisson>0&&b.inv.charbon>0}
    else if(b.k==='stock'){need=[];rate=b.n+' / '+SCAP;ok=true}
    else{const m=mOut(b),cad=cadence(b);rate=b.k==='gen'?'20 kW':(m===null?'—':Math.round(m))+' / '+Math.round(cad)+' par min'}
    const key=[mk,b.staff,b.cov,need.map(([r])=>r+Math.floor(b.inv[r]||0)).join(','),rate,ok].join('|');if(key===L.key)return;L.key=key;
    const c=L.c.getContext('2d');c.clearRect(0,0,256,96);const w=Math.max(150,need.length*48+(mk?64:40)+24),x0=128-w/2;
    c.fillStyle='rgba(20,26,32,.88)';rr(c,x0,6,w,86,10);c.fill();c.strokeStyle=ok?'rgba(242,180,49,.9)':'rgba(255,107,90,.8)';c.lineWidth=3;c.stroke();
    let x=x0+14;need.forEach(([r,max])=>{const n=b.inv[r]||0;iconRes(c,r,x+18,32,15);const seg=Math.min(max,8);for(let i=0;i<seg;i++){c.fillStyle=i<Math.ceil(n/max*seg)?'#8fdc9a':'rgba(255,255,255,.18)';c.fillRect(x+2+i*(34/seg),50,34/seg-3,4)}x+=44});
    c.font='800 26px Outfit,system-ui';c.textAlign='center';c.textBaseline='middle';
    if(mk){if(need.length){c.fillStyle='#f2b431';c.fillText('→',x+10,32);x+=26}else x=128-18;iconRes(c,mk,x+18,32,17)}else if(b.k==='gen'){c.fillStyle='#f2b431';c.fillText('→ ⚡',x+28,32)}
    c.font='700 21px Outfit,system-ui';c.fillStyle=ok?'#f2b431':'#ffb3a8';c.fillText(rate,128,74);L.tx.needsUpdate=true}

  /* ---- fantôme de construction, flèches des trappes, aperçu des tapis, sélection, chemin du tutoriel ---- */
  const ghost=new T.Group(),gm=new T.MeshBasicMaterial({color:0x7cff9a,transparent:true,opacity:.3,depthWrite:false}),gb=add(BX,gm,0,0,0,ghost,false);
  const gl=new T.LineSegments(new T.EdgesGeometry(BX),new T.LineBasicMaterial({color:0x7cff9a}));ghost.add(gl);scene.add(ghost);ghost.visible=false;
  const arrM={o:new T.MeshBasicMaterial({color:0xff8a2a,depthTest:false,transparent:true,toneMapped:false}),i:new T.MeshBasicMaterial({color:0x2ee0bd,depthTest:false,transparent:true,toneMapped:false})};
  const ARR=[];for(let i=0;i<12;i++){const a=new T.Mesh(flatArrow,arrM.o);a.renderOrder=12;a.visible=false;scene.add(a);ARR.push(a)}
  const chevT=canvasTex(64,64,(x)=>{x.strokeStyle='#fff';x.lineWidth=13;x.lineCap='round';x.beginPath();x.moveTo(20,12);x.lineTo(42,32);x.lineTo(20,52);x.stroke()});
  const prevBox=new T.InstancedMesh(BX,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.38,depthWrite:false}),400);prevBox.frustumCulled=false;prevBox.setColorAt(0,new T.Color());prevBox.count=0;scene.add(prevBox);
  const prevChev=new T.InstancedMesh(new T.PlaneGeometry(.8,.8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:chevT,transparent:true,depthWrite:false,toneMapped:false}),400);prevChev.frustumCulled=false;prevChev.setColorAt(0,new T.Color());prevChev.count=0;prevChev.renderOrder=6;scene.add(prevChev);
  const zbox=add(BX,new T.MeshBasicMaterial({color:0xffd15c,transparent:true,opacity:.22,depthWrite:false}),0,0,0,scene,false);zbox.visible=false;
  const zedge=new T.LineSegments(new T.EdgesGeometry(BX),new T.LineBasicMaterial({color:0xffd15c}));scene.add(zedge);zedge.visible=false;
  const selBox=new T.LineSegments(new T.EdgesGeometry(BX),new T.LineBasicMaterial({color:0xf2b431,depthTest:false,transparent:true}));selBox.renderOrder=8;scene.add(selBox);selBox.visible=false;
  const hovBox=new T.LineSegments(new T.EdgesGeometry(BX),new T.LineBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.6}));hovBox.renderOrder=8;scene.add(hovBox);hovBox.visible=false;
  const tutoM=new T.MeshBasicMaterial({map:chevT,color:0xffd15c,transparent:true,depthWrite:false,toneMapped:false});let tutoI=null,tutoL=null;
  function buildTuto(){if(tutoI)world.remove(tutoI);tutoI=new T.InstancedMesh(new T.PlaneGeometry(1.1,1.1).rotateX(-Math.PI/2),tutoM,Math.max(1,TUTO.length));tutoI.renderOrder=3;tutoI.frustumCulled=false;
    const o=new T.Object3D();TUTO.forEach(([x,y,d],i)=>{o.position.set(x+.5,.09,y+.5);o.rotation.set(0,-d*Math.PI/2,0);o.updateMatrix();tutoI.setMatrixAt(i,o.matrix)});tutoI.count=TUTO.length;world.add(tutoI);
    if(!tutoL){const c=document.createElement('canvas');c.width=600;c.height=80;const x=c.getContext('2d');x.fillStyle='rgba(20,26,32,.9)';rr(x,4,4,592,72,12);x.fill();x.strokeStyle='#f2b431';x.lineWidth=3;x.stroke();x.fillStyle='#ffd15c';x.font='700 30px Outfit,system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('Amène ce charbon au magasin du village',300,42);
      tutoL=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true,fog:false}));tutoL.renderOrder=10;scene.add(tutoL)}
    const m=TUTO[Math.floor(TUTO.length*.3)]||[20,40];tutoL.position.set(m[0]+5,4,m[1])}
  buildTuto();

  /* ---- caméra ---- */
  const cam={tx:34,tz:50,dist:130,yaw:.42,pitch:.86};
  function updCam(){const cp=Math.cos(cam.pitch);const ty=cam.ty||0;camera.position.set(cam.tx+Math.sin(cam.yaw)*cp*cam.dist,ty+Math.sin(cam.pitch)*cam.dist,cam.tz+Math.cos(cam.yaw)*cp*cam.dist);camera.lookAt(cam.tx,ty,cam.tz);camera.updateMatrixWorld();
    const s=Math.max(50,cam.dist*.75);sun.position.set(cam.tx+.55*200,.8*200,cam.tz+.35*200);sun.target.position.set(cam.tx,0,cam.tz);Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s});sun.shadow.camera.updateProjectionMatrix()}
  function resize(){ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
  const ray=new T.Raycaster(),ndc=new T.Vector2(),gp=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
  function pick(cx,cy){if(cx<0)return null;updCam();ndc.set(cx/innerWidth*2-1,-cy/innerHeight*2+1);ray.setFromCamera(ndc,camera);return ray.ray.intersectPlane(gp,hit)?{x:hit.x,y:hit.z}:null}
  // le bâtiment sous le curseur, à la forme exacte (un pylône se vise par ses poutres)
  function pickB(cx,cy){if(cx<0)return null;updCam();ndc.set(cx/innerWidth*2-1,-cy/innerHeight*2+1);ray.setFromCamera(ndc,camera);let best=null,bd=1e9;
    for(const o of BR.values()){if(o.rise<1)continue;if(!o.box)o.box=new T.Box3().setFromObject(o.g).expandByScalar(.1);if(!ray.ray.intersectsBox(o.box))continue;
      const hs=ray.intersectObject(o.g,true);for(const h of hs){if(h.object.isSprite)continue;if(h.distance<bd){bd=h.distance;best=o.b}break}}
    return best}
  function project(x,y,z){const v=new T.Vector3(x,y,z).project(camera);return{x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}}
  const bxOf=b=>{const o=BR.get(b.id);if(o&&o.box)return o.box;return null};

  /* ---- boucle de rendu ---- */
  const dmy=new T.Object3D();let mapv=-1,tierV=-1,zv=-1,linkKey='',stuckV=-1,stuckT=0,tutoN=-1;
  function draw(dt,t){
    if(S.mapv!==mapv){mapv=S.mapv;buildGrid();if(S.col)paintBase();terrTex.needsUpdate=true}
    if(S.ver!==bVer){bVer=S.ver;syncBuildings();buildBelts();buildRocks();stuckV=S.stuckV}
    stuckT-=dt;if(S.stuckV!==stuckV&&stuckT<=0){stuckV=S.stuckV;stuckT=.2;buildBelts()}
    if(S.zver!==zv){zv=S.zver;buildZones()}
    if(TUTO.length!==tutoN){tutoN=TUTO.length;buildTuto()}
    if(S.tier!==tierV){tierV=S.tier;buildPort();buildShip()}
    const lk=(S.links||[]).map(([a,b])=>a.id+'-'+b.id).join(',')+':'+BR.size;if(lk!==linkKey){linkKey=lk;buildWires()}
    updCam();
    snowM.opacity=S.snow*.9;foamM.opacity=(.7+.15*Math.sin(t*.8))*(1-S.snow*.4);seaM.color.copy(C('#1d5566')).lerp(C('#4f7484'),S.snow*.6);
    hemi.intensity=.95-S.snow*.1;sun.color.copy(C('#fff1dc')).lerp(C('#e4ecff'),S.snow);scene.fog.color.copy(C('#bfd4e6')).lerp(C('#dfe7ee'),S.snow);document.body.dataset.s=S.snow>.5?'hiver':'';
    wn.offset.set(t*.012,t*.02);TX.belt.offset.x=-S.bphase;
    // marchandises sur les tapis, fusionneurs et séparateurs
    const n={};for(const k in IT)n[k]=0;
    for(const b of S.b)if(isNode(b)&&b.item){const p=beltItemPos(b),im=IT[b.item];if(n[b.item]>=3000)continue;dmy.position.set(p.x,BH+.12,p.y);dmy.rotation.set(0,p.a+(ORE.includes(b.item)?b.x*1.3+b.y:0),0);dmy.updateMatrix();im.setMatrixAt(n[b.item]++,dmy.matrix)}
    for(const k in IT){IT[k].count=n[k];IT[k].instanceMatrix.needsUpdate=true}
    // machines : animation et sortie de terre
    for(const o of BR.values()){if(o.rise<1){o.rise=Math.min(1,o.rise+dt/.55);const f=o.rise,e=1+2.2*Math.pow(f-1,3)+1.2*Math.pow(f-1,2);o.g.scale.set(1,Math.max(.02,e),1);o.box=null}if(o.anim)o.anim(dt,t)}
    // chargeurs et navire
    const atQ=S.ship.state==='quai'||S.ship.state==='charge';
    LOADERS.forEach((g,i)=>{g.userData.tr.position.z=atQ?QZ+5+Math.sin(t*.4+i*2)*2:QZ+1.5});
    if(SHIP){shipPose();SHIP.g.position.y=Math.sin(t*.5)*.05;const L=LIVRAISONS[S.liv];let tot=0,got=0;if(L)for(const r in L.need){tot+=L.need[r];got+=Math.min(L.need[r],S.hold[r]||0)}
      const f=S.ship.state==='part'||S.ship.state==='charge'?1:tot?got/tot:0,r0=L?Object.keys(L.need)[0]:'lingot';
      SHIP.heaps.forEach((h,i)=>{const fi=clamp(f*SHIP.heaps.length-i);const open=atQ&&S.ship.state!=='charge';h.visible=open&&fi>0;h.scale.y=.2+fi;h.userData.lid.visible=!open;if(h.visible){const c=RESCOL[r0]||'#9aa3ab';if(h.userData.c!==c){h.userData.c=c;h.material=mat(c,{roughness:.8,metalness:.3})}}});
      SHIP.boxes.forEach((b,i)=>b.visible=(S.ship.state==='quai'||S.ship.state==='charge'||S.ship.state==='part')&&i<Math.round(f*SHIP.boxes.length));
      SHIP.lights[0].material.opacity=.5+.4*(Math.sin(t*3)>0)}
    // vapeur, fumée, poussière
    for(const e of EMIT){const on=e.heat?true:e.b.work;if(!on)continue;const r=e.heat?e.rate*(.3+S.snow*1.4)*(S.sat.heat?1:0):e.rate;e.acc+=dt*r;
      while(e.acc>=1){e.acc--;const p=PUFFS.find(p=>p.a<=0);if(!p)break;p.a=1;p.e=e;p.s.visible=true;p.s.position.set(e.x+(Math.random()-.5)*.3,e.y,e.z+(Math.random()-.5)*.3);p.vx=.5+Math.random()*.5;
        p.s.material.color.set(e.dust?'#b9a48a':'#f6f8fa')}}
    for(const p of PUFFS)if(p.a>0){const e=p.e;p.a-=dt/e.life;const age=1-p.a,sz=e.s0+(e.s1-e.s0)*Math.sqrt(age);p.s.scale.set(sz,sz,1);p.s.position.y+=dt*e.vy*(1-age*.6);p.s.position.x+=dt*p.vx;
      p.s.material.opacity=Math.max(0,Math.min(age*5,1)*(1-age))*.75;const dk=e.dark||0;if(dk)p.s.material.color.setScalar(1-dk*(1-age*.5));if(p.a<=0)p.s.visible=false}
    // icônes « +1 » quand une marchandise entre à l'entrepôt, au port ou au magasin
    const now=performance.now();for(const ev of S.ev){const lt=lastFloat.get(ev.id)||0;if(now-lt<280)continue;lastFloat.set(ev.id,now);const b=S.b.find(q=>q.id===ev.id);const f=FLOATS.find(f=>f.a<=0);if(!b||!f)continue;
      const c=ctr(b);f.a=1;f.s.visible=true;f.s.material.map=resT(ev.r);f.s.material.needsUpdate=true;f.x=c.x+(Math.random()-.5)*b.fw*.5;f.z=c.y+(Math.random()-.5)*b.fh*.5;f.y0=b.k==='port'?6:b.k==='depot'?6.5:4}
    S.ev.length=0;
    for(const f of FLOATS)if(f.a>0){f.a-=dt/1.3;const age=1-f.a,k=Math.min(2.2,cam.dist*.014);f.s.position.set(f.x,f.y0+age*3,f.z);f.s.scale.set(k,k,1);f.s.material.opacity=Math.min(1,f.a*2.5);if(f.a<=0)f.s.visible=false}
    // zones électriques (et portée du pylône ou de la centrale qu'on va poser)
    const showE=S.ov==='e'||S.tool==='pole'||S.tool==='gen';let zi=0;
    if(showE&&S.nodes)for(const nd of S.nodes){if(zi>=zones.length)break;const z=zones[zi++],c=ctr(nd);z.visible=true;z.position.set(c.x,.08,c.y);const r=RCOV+(nd.k==='gen'?3:.5);z.scale.set(r,1,r);z.material.color.set(S.on.has(nd)?0xffd15c:0xff8a70);z.children[0].material.color.copy(z.material.color)}
    for(;zi<zones.length;zi++)zones[zi].visible=false;
    gCov.visible=gLink.visible=false;gLines.visible=false;
    // pictogrammes et étiquettes
    let ii=0;const showR=S.ov==='r';const seen=new Set();
    for(const b of S.b){if(isNode(b)||b.k==='pole'||b.k==='depot'||b.k==='port'||b.k==='house')continue;const c=ctr(b),hh={drill:8,saw:3.5,fishery:3.5,smelter:8,wire:4.6,press:7,asm:5,gen:7,stock:4.2,market:4}[b.k]||4;
      let ic=null;if(needsColon(b)&&!b.staff)ic='staff';else if(kwOf(b)&&(!b.cov||S.pw.r<.999))ic='pow';else if(isMach(b)&&!b.work&&b.out.length>=2)ic='block';else if(isMach(b)&&b.k!=='gen'&&!b.work&&recipe(b).inp)ic='wait';
      else if(b.k==='market'&&(b.inv.poisson<1||b.inv.charbon<1))ic='wait';else if(b.k==='stock'&&b.n>=SCAP)ic='block';
      if(ic&&!GAL&&ii<ICS.length){const s=ICS[ii++];s.visible=true;s.material.map=icoT(ic);s.position.set(c.x,hh+1.2,c.y);const k=Math.min(2.6,cam.dist*.016);s.scale.set(k,k,1)}
      const hov=S.hovB===b;
      if(showR||S.sel===b||hov){const L=label(b);drawLabel(L,b);L.sp.visible=true;L.sp.position.set(c.x,hh+(ic?3.2:1.8),c.y);const k=Math.min(6,cam.dist*.035);L.sp.scale.set(k*2.67,k,1);seen.add(b.id)}}
    for(;ii<ICS.length;ii++)ICS[ii].visible=false;
    for(const[id,L]of LABS){if(!seen.has(id))L.sp.visible=false;if(!S.b.some(b=>b.id===id)){scene.remove(L.sp);LABS.delete(id)}}
    // fantôme, flèches des trappes, aperçu des tapis
    const hv=S.hover;ghost.visible=false;hovBox.visible=false;zbox.visible=zedge.visible=false;ARR.forEach(a=>a.visible=false);prevBox.count=prevChev.count=0;
    grid.visible=!!S.tool&&S.tool!=='rm'||S.paste;
    if(S.tool==='belt'&&S.bprev&&S.bprev.length){const col=new T.Color(),o=dmy;S.bprev.forEach(([x,y,d,ok],i)=>{if(i>=400)return;o.position.set(x+.5,.5,y+.5);o.rotation.set(0,0,0);o.scale.set(.92,1,.92);o.updateMatrix();prevBox.setMatrixAt(i,o.matrix);prevBox.setColorAt(i,col.set(ok?0x7cff9a:0xff6b5a));
        o.position.set(x+.5,1.04,y+.5);o.rotation.set(0,-d*Math.PI/2,0);o.scale.set(1,1,1);o.updateMatrix();prevChev.setMatrixAt(i,o.matrix);prevChev.setColorAt(i,col.set(ok?0xeaffef:0xffd0c8))});
      prevBox.count=prevChev.count=Math.min(400,S.bprev.length);prevBox.instanceMatrix.needsUpdate=prevChev.instanceMatrix.needsUpdate=true;if(prevBox.instanceColor)prevBox.instanceColor.needsUpdate=true;if(prevChev.instanceColor)prevChev.instanceColor.needsUpdate=true}
    else if(S.tool==='zone'&&S.zprev){const r=S.zprev,w=r.x1-r.x0+1,h=r.y1-r.y0+1;zbox.visible=zedge.visible=true;zbox.scale.set(w,.4,h);zbox.position.set(r.x0+w/2,.2,r.y0+h/2);zedge.scale.copy(zbox.scale);zedge.position.copy(zbox.position);const c=r.ok?0xffd15c:0xff6b5a;zbox.material.color.set(c);zedge.material.color.set(c)}
    else if(hv&&S.tool&&S.tool!=='rm'&&S.tool!=='zone'&&S.tool!=='belt'){const k=S.tool,[fw,fh]=dims(k,S.rot),a=anchor(k,hv,S.rot),ok=!why(k,a.x,a.y,S.rot)&&afford(k),ht=isNode({k})?1:k==='pole'?8:2.4;
      ghost.visible=true;gb.scale.set(fw,ht,fh);gb.position.set(0,ht/2,0);gl.scale.copy(gb.scale);gl.position.copy(gb.position);ghost.position.set(a.x+fw/2,0,a.y+fh/2);
      const col=ok?0x7cff9a:0xff6b5a;gm.color.set(col);gl.material.color.set(col);
      const fake={k,x:a.x,y:a.y,d:S.rot,fw,fh};let ai=0;const as=clamp(cam.dist*.042,2.2,6),arr=(x,y,d,m)=>{if(ai>=ARR.length)return;const A=ARR[ai++],o=(m==='i'?-1:1)*as*.32;A.visible=true;A.material=arrM[m];A.position.set(x+.5+D[d][0]*o,ht+.35,y+.5+D[d][1]*o);A.rotation.set(0,-d*Math.PI/2,0);A.scale.setScalar(as)};
      if(isNode(fake)){if(k==='merge'){[S.rot,(S.rot+1)%4,(S.rot+3)%4].forEach(d=>arr(a.x-D[d][0]*.9,a.y-D[d][1]*.9,d,'i'));arr(a.x+D[S.rot][0]*.9,a.y+D[S.rot][1]*.9,S.rot,'o')}else{arr(a.x-D[S.rot][0]*.9,a.y-D[S.rot][1]*.9,S.rot,'i');splitDirs(fake).forEach(d=>arr(a.x+D[d][0]*.9,a.y+D[d][1]*.9,d,'o'))}}
      else{const P=ports(fake);P.ins.forEach(p=>arr(p.x,p.y,p.d,'i'));P.outs.forEach(p=>arr(p.x,p.y,p.d,'o'))}
      if(k==='pole'||k==='gen'){const c=ctr(fake),r=RCOV+(k==='gen'?3:.5);gCov.visible=gLink.visible=true;gCov.position.set(c.x,.1,c.y);gCov.scale.set(r,1,r);gCov.material.color.set(0x7cff9a);gCov.children[0].material.color.set(0x7cff9a);gLink.position.set(c.x,.14,c.y);gLink.scale.set(RLINK,RLINK,1);
        const pts=[];for(const nd of S.nodes||[]){const q=ctr(nd);if(Math.hypot(q.x-c.x,q.y-c.y)<=RLINK)pts.push(c.x,k==='pole'?7.4:6,c.y,q.x,nd.k==='pole'?7.4:6,q.y)}
        gLines.geometry.dispose();gLines.geometry=new T.BufferGeometry();gLines.geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3));gLines.visible=pts.length>0}}
    const hb=S.hovB||(hv&&!S.tool&&bAt(hv.x,hv.y))||(hv&&S.tool==='rm'&&bAt(hv.x,hv.y));
    if(hb&&hb!==S.sel&&(!S.tool||S.tool==='rm')){hovBox.visible=true;hovBox.material.color.set(S.tool==='rm'?0xff6b5a:0xffffff);const bx=bxOf(hb);if(bx){bx.getSize(hovBox.scale);bx.getCenter(hovBox.position)}else{const h=isNode(hb)?1:4;hovBox.scale.set(hb.fw+.1,h,hb.fh+.1);hovBox.position.set(hb.x+hb.fw/2,h/2,hb.y+hb.fh/2)}}
    if(S.sel&&S.b.includes(S.sel)){const b=S.sel,bx=bxOf(b);selBox.visible=true;if(bx){bx.getSize(selBox.scale).addScalar(.3);bx.getCenter(selBox.position)}else{const h=isNode(b)?1:5;selBox.scale.set(b.fw+.25,h,b.fh+.25);selBox.position.set(b.x+b.fw/2,h/2,b.y+b.fh/2)}}else selBox.visible=false;
    if(tutoI){tutoI.visible=tutoL.visible=S.tuto;const k=Math.min(1.9,cam.dist*.016);tutoL.scale.set(k*7.5,k,1);tutoL.position.y=2+k}tutoM.opacity=.55+.35*Math.sin(t*4);
    ren.render(scene,camera)}
  return{el,resize,pick,pickB,draw,cam,project,camera,scene,world,BR}}
// coin haut-gauche d'une empreinte centrée sous le curseur
function anchor(k,p,d){const[fw,fh]=dims(k,d);return{x:Math.floor(p.x-fw/2+.5),y:Math.floor(p.y-fh/2+.5)}}
