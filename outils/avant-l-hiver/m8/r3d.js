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
    door:mat('#9ba3a8',{map:TX.roof,roughness:.5,metalness:.4}),hot:new T.MeshStandardMaterial({color:C('#3a1000'),emissive:C('#ff6a1a'),emissiveIntensity:2.2})};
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
  // petites pièces : poutre orientée, garde-corps, échelle, fûts, caisses, fenêtres, pignon
  function obox(a,b,w,h,m,par){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz),o=add(BX,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,par);o.scale.set(L,h,w);o.rotation.set(0,-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)),'YZX');return o}
  function rail(par,x0,z0,x1,z1,y,m=M.yellow){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.1));for(let i=0;i<=n;i++){const f=i/n;box(.05,1,.05,x0+(x1-x0)*f,y,z0+(z1-z0)*f,m,par)}[.5,1].forEach(h=>obox([x0,y+h,z0],[x1,y+h,z1],.05,.05,m,par))}
  function ladder(par,x,z,y0,y1,ry=0){const l=new T.Group();l.position.set(x,0,z);l.rotation.y=ry;par.add(l);[-.2,.2].forEach(o=>box(.05,y1-y0,.05,0,y0,o,M.steel,l));for(let y=y0+.3;y<y1;y+=.3)box(.04,.04,.4,0,y,0,M.steel,l);return l}
  function barrel(par,x,y,z,m=M.blue){cyl(.24,.78,x,y,z,m,par,14);[.18,.56].forEach(h=>cyl(.25,.04,x,y+h,z,M.dark,par,14))}
  function crate(par,x,y,z,w,h,d,m=M.woodL){const c=new T.Group();c.position.set(x,y,z);par.add(c);box(w,h,d,0,0,0,m,c);box(w+.02,.06,d+.02,0,h*.5,0,M.wood,c);return c}
  function winX(par,x,y,z,w,h){box(w,h,.06,x,y,z,M.glass,par);for(let i=0;i<=Math.round(w/.9);i++)box(.05,h,.08,x-w/2+i*w/Math.round(w/.9),y,z,M.steelD,par)}
  function winZ(par,x,y,z,d,h){box(.06,h,d,x,y,z,M.glass,par);for(let i=0;i<=Math.round(d/.9);i++)box(.08,h,.05,x,y,z-d/2+i*d/Math.round(d/.9),M.steelD,par)}
  function vent(par,x,y,z){box(.7,.3,.7,x,y,z,M.steel,par);cyl(.26,.14,x,y+.3,z,M.steelD,par,12)}
  function acUnit(par,x,y,z){box(1,.55,.6,x,y,z,M.white,par);cyl(.2,.03,x-.22,y+.55,z,M.dark,par,12);cyl(.2,.03,x+.22,y+.55,z,M.dark,par,12)}
  function lamp(par,x,z,h=3.2,y=.1){cyl(.06,h,x,y,z,M.steelD,par,6);box(.5,.1,.18,x+.2,y+h,z,M.steelD,par);box(.36,.04,.14,x+.25,y+h-.03,z,M.white,par)}
  function gable(par,x,z0,z1,y0,y1,m,th=.12){const s=new T.Shape();s.moveTo(z0,y0);s.lineTo(z1,y0);s.lineTo((z0+z1)/2,y1);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false});g.rotateY(-Math.PI/2);return add(g,m,x+th/2,0,0,par)}
  // toit à deux pans : faîte le long de x (au-dessus de z = zc), de x0 à x1
  function roof2(par,x0,x1,z0,z1,y0,y1,m=M.roof){const zc=(z0+z1)/2,w=x1-x0+.2,xc=(x0+x1)/2;obox([xc,y0,z0-.15],[xc,y1,zc],w,.1,m,par);obox([xc,y0,z1+.15],[xc,y1,zc],w,.1,m,par);box(w,.12,.22,xc,y1-.04,zc,M.steelD,par)}
  const signT=txt=>canvasTex(256,64,(x,w,h)=>{x.fillStyle='#2e5a45';x.fillRect(0,0,w,h);x.strokeStyle='#e9e8e3';x.lineWidth=4;x.strokeRect(4,4,w-8,h-8);x.fillStyle='#f3f1ea';x.font='800 34px Outfit,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+2)});
  const SIGN={};const signM=t=>SIGN[t]||(SIGN[t]=new T.MeshStandardMaterial({map:signT(t),roughness:.6}));
  const DSM={};const dsm=(c,o={})=>{const k=c+JSON.stringify(o);return DSM[k]||(DSM[k]=Object.assign(mat(c,o).clone(),{side:T.DoubleSide}))};
  const netM=new T.MeshStandardMaterial({map:canvasTex(64,64,(x,w,h)=>{x.strokeStyle='rgba(60,75,65,.95)';x.lineWidth=2;for(let i=0;i<=w;i+=8){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}}),transparent:true,alphaTest:.3,side:T.DoubleSide,roughness:1});
  // façade d'immeuble dessinée à la taille exacte du mur : fenêtres entières, centrées, loin des angles ; la porte au rez-de-chaussée de l'avant
  const FAC={};function facade(w,fl,col,door){const k=w+'/'+fl+col+door;if(FAC[k])return FAC[k];const P=48,H=fl*3;
    const t=canvasTex(Math.round(w*P),H*P,(x,cw,ch)=>{const m=v=>v*P,Y=v=>ch-m(v);x.fillStyle=col;x.fillRect(0,0,cw,ch);
      for(let i=0;i<260;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*.05})`;x.fillRect(Math.random()*cw,Math.random()*ch,2+Math.random()*6,2+Math.random()*6)}
      x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,Y(.9),cw,m(.9));x.fillStyle='rgba(255,255,255,.25)';x.fillRect(0,Y(.92),cw,m(.06));
      for(let f=1;f<fl;f++){x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,Y(f*3)-m(.06),cw,m(.12))}
      x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,0,m(.12),ch);x.fillRect(cw-m(.12),0,m(.12),ch);
      const n=Math.max(1,Math.floor((w-.6)/1.75)),sp=(w-.6)/n,ww=1.05,wh=1.4;
      for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const cx=.3+sp*(i+.5);if(door&&f===0&&Math.abs(cx-w/2)<1.3)continue;const x0=m(cx-ww/2),y0=Y(f*3+1.0+wh);
        x.fillStyle='#e8e4da';x.fillRect(x0-m(.07),y0-m(.07),m(ww+.14),m(wh+.14));
        const gr=x.createLinearGradient(0,y0,0,y0+m(wh));gr.addColorStop(0,'#5b7184');gr.addColorStop(1,'#22303b');x.fillStyle=gr;x.fillRect(x0,y0,m(ww),m(wh));
        x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(x0+m(.15),y0+m(wh));x.lineTo(x0+m(.55),y0);x.lineTo(x0+m(.75),y0);x.lineTo(x0+m(.35),y0+m(wh));x.fill();
        x.fillStyle='#e8e4da';x.fillRect(x0+m(ww/2-.03),y0,m(.06),m(wh));x.fillRect(x0,y0+m(.45),m(ww),m(.05));
        x.fillStyle='#bfb9ad';x.fillRect(x0-m(.15),y0+m(wh+.07),m(ww+.3),m(.1))}});
    return FAC[k]=new T.MeshStandardMaterial({map:t,roughness:.85})}
  const MODEL={
    // foreuse : derrick sur socle, palan qui descend pendant le forage, moteur à part, goulotte vers la trappe
    drill(g,b){slab(g,4,4);const res=b.res||'fer',cx=-.35,cz=-.35,B=.16,P0=B+.45,lb=1.15,lt=.32,yt=7.2,sAt=y=>lb-(lb-lt)*(y-P0)/(yt-P0),C4=[[-1,-1],[1,-1],[1,1],[-1,1]];
      tbox(2.7,.45,2.7,cx,B,cz,M.concD,g,2);
      C4.forEach(([a,c])=>beam([cx+a*lb,P0,cz+c*lb],[cx+a*lt,yt,cz+c*lt],.1,M.yellow,g,6));
      const L=[P0+.3,2.5,4.4,6.0];L.forEach((y,li)=>{const s=sAt(y);C4.forEach(([a,c],i)=>{const[e,f]=C4[(i+1)%4];beam([cx+a*s,y,cz+c*s],[cx+e*s,y,cz+f*s],.045,M.yellow,g,5);
        if(li<3){const y2=L[li+1],s2=sAt(y2),fl=(i+li)%2;beam(fl?[cx+a*s,y,cz+c*s]:[cx+e*s,y,cz+f*s],fl?[cx+e*s2,y2,cz+f*s2]:[cx+a*s2,y2,cz+c*s2],.035,M.yellow,g,4)}})});
      // plancher de travail (troué au centre pour la tige) et son garde-corps
      const pw=sAt(2.5)+.45,ph=.32;[[0,-(pw+ph)/2,2*pw,pw-ph],[0,(pw+ph)/2,2*pw,pw-ph],[-(pw+ph)/2,0,pw-ph,2*ph],[(pw+ph)/2,0,pw-ph,2*ph]].forEach(([x,z,w,d])=>box(w,.08,d,cx+x,2.5,cz+z,M.steelD,g));
      rail(g,cx-pw,cz-pw,cx+pw,cz-pw,2.58);rail(g,cx-pw,cz+pw,cx+pw,cz+pw,2.58);rail(g,cx-pw,cz-pw,cx-pw,cz+pw,2.58);rail(g,cx+pw,cz+.15,cx+pw,cz+pw,2.58);
      ladder(g,cx+pw+.08,cz-.25,B,2.58);
      // tête du derrick : moufle fixe, poulies
      box(1.0,.35,1.0,cx,yt,cz,M.yellow,g);[-.2,.2].forEach(z=>box(.6,.75,.06,cx,yt+.35,cz+z,M.steelD,g));const wh=add(new T.TorusGeometry(.25,.05,6,18),M.steel,cx,yt+.75,cz,g);[0,1,2].forEach(i=>{const s=box(.03,.48,.03,0,-.24,0,M.steel,wh);s.rotation.z=i*Math.PI/3});
      const bea=glow(g,cx,yt+1.3,cz,.7,0xff3020);
      // table de rotation, tige, moufle mobile et câbles
      cyl(.5,.22,cx,P0,cz,M.steelD,g,16);cyl(.36,.1,cx,P0+.22,cz,M.dark,g,16);
      const dr=new T.Group();dr.position.set(cx,6,cz);g.add(dr);box(.36,.55,.36,0,0,0,M.yellow,dr);box(.2,.25,.2,0,-.25,0,M.steelD,dr);const rod=cyl(.1,3.6,0,-3.85,0,M.dark,dr,8);
      const cab=[-.1,.1].map(o=>box(.03,1,.03,cx+o,0,cz,M.dark,g));
      // moteur et radiateur, à l'écart du derrick
      box(2.3,.15,.8,-.8,B,1.5,M.steelD,g);tbox(1.3,.75,.6,-1.15,B+.15,1.5,M.green,g,1);for(let i=0;i<4;i++)box(.22,.18,.4,-1.6+i*.3,B+.9,1.5,M.steelD,g);box(.2,.85,.7,.1,B+.15,1.5,M.dark,g);for(let i=0;i<5;i++)box(.22,.03,.66,.1,B+.25+i*.15,1.5,M.steel,g);pipe([[-.45,B+.55,1.5],[-.05,B+.55,1.5]],.08,M.pipeG,g);
      pipe([[-1.6,B+1.05,1.5],[-1.6,B+1.3,1.75],[-1.6,B+2.4,1.75]],.07,M.steelD,g);cyl(.1,.1,-1.6,B+2.4,1.75,M.dark,g,8);barrel(g,.85,B,1.75,M.red);
      // goulotte vers la trappe de sortie, petit tas de minerai
      obox([cx+.35,1.35,cz+.35],[1.33,1.0,.5],.42,.1,M.steelD,g);obox([cx+.35,1.5,cz+.35],[1.33,1.15,.5],.42,.04,mat(ORECOL[res],{roughness:.95}),g);
      add(new T.ConeGeometry(.45,.55,9),mat(ORECOL[res],{roughness:.95,flatShading:true}),1.5,B+.27,-1.55,g);
      return{anim(dt,t){bea.material.opacity=.35+.35*(Math.sin(t*2.6+b.id)>0);if(b.work){wh.rotation.z+=dt*2;rod.rotation.y+=dt*6;dr.position.y-=dt*.35;if(dr.position.y<3.4)dr.position.y=6.1}
        const top=yt,bot=dr.position.y+.55;cab.forEach(c=>{c.scale.y=top-bot;c.position.y=(top+bot)/2})},em:[{p:[cx,P0+.4,cz],rate:.5,s0:.6,s1:2.4,vy:.8,life:2.6,dust:1}]}},
    // exploitation forestière : hangar de sciage ouvert, scie circulaire, pont roulant sur le parc à grumes
    saw(g,b){slab(g,4,4,M.concD);const B=.16;
      [-1.85,-.25].forEach(x=>[-1.8,0,1.8].forEach(z=>box(.16,2.4,.16,x,B,z,M.steelD,g)));tbox(.1,2.4,3.8,-1.97,B,0,M.cladL,g,2);roof2r(g);
      box(1.0,.7,3.0,-1.05,B,0,M.steelD,g);box(.9,.06,2.9,-1.05,B+.7,0,M.steel,g);
      const disk=add(new T.CylinderGeometry(.48,.48,.04,24),M.steel,-1.05,B+.95,0,g);disk.rotation.z=Math.PI/2;box(.5,.3,.3,-1.05,B+1.2,0,M.orange,g);
      const lg=new T.CylinderGeometry(.2,.2,1.25,9);lg.rotateX(Math.PI/2);add(lg,M.brown,-1.05,B+.96,-.75,g);
      for(let i=0;i<4;i++)box(.7,.06,.9,-1.05,B+.76+i*.07,1.0,M.woodL,g);
      obox([-.52,B+.5,.5],[1.33,B+.5,.5],.5,.12,M.steelD,g);[-.2,.6].forEach(x=>box(.1,.5,.4,x,B,.5,M.steelD,g));box(.9,.06,.4,.5,B+.62,.5,M.woodL,g);
      // parc à grumes sous le pont roulant
      const lg2=new T.CylinderGeometry(.2,.2,1.3,9);lg2.rotateZ(Math.PI/2);[[-1.5,0],[-1.1,0],[-.7,0],[-1.3,1],[-.9,1],[-1.1,2]].forEach(([z,r],i)=>add(lg2,i%2?M.wood:M.brown,1.0,B+.2+r*.35,z,g));
      [.15,1.85].forEach(x=>[-1.9,-.3].forEach(z=>box(.14,3.0,.14,x,B,z,M.yellow,g)));[-1.9,-.3].forEach(z=>box(1.86,.16,.16,1.0,B+3.0,z,M.yellow,g));
      const br=new T.Group();br.position.set(1.0,B+3.16,0);g.add(br);box(.2,.2,1.78,0,0,-1.1,M.yellow,br);box(.34,.26,.34,0,-.26,-1.1,M.steelD,br);const cb=box(.03,1.1,.03,0,-1.36,-1.1,M.dark,br);box(.5,.16,.3,0,-1.52,-1.1,M.dark,br);
      box(.85,.08,.65,.78,B,1.55,M.wood,g);for(let i=0;i<5;i++)box(.8,.09,.6,.78,B+.08+i*.1,1.55,M.woodL,g);
      return{anim(dt,t){if(b.work){br.position.x=1.0+Math.sin(t*.6+b.id)*.6}}}},
    fishery(g,b){slab(g,4,4,M.concL);const B=.16;
      tbox(2.4,2.1,2.3,-.75,B,-.8,M.cladB,g,2);roof2z(g,-1.95,.45,-1.95,.35,B+2.1,B+2.75);gable(g,-1.95,-1.95,.35,B+2.1,B+2.75,M.cladB);gable(g,.45,-1.95,.35,B+2.1,B+2.75,M.cladB);
      box(.06,1.6,1.1,.47,B,-.8,M.door,g);box(.07,.36,1.5,.48,B+1.72,-.8,M.blue,g);cyl(.1,1.0,-1.5,B+2.5,-1.4,M.steelD,g,8);
      const buoy=add(new T.TorusGeometry(.2,.05,8,16),M.red,.5,B+1.1,.08,g);buoy.rotation.y=Math.PI/2;
      // séchoirs à filets
      [-1.7,-.3].forEach(x=>[1.0,1.75].forEach(z=>box(.07,1.4,.07,x,B,z,M.wood,g)));[1.0,1.75].forEach(z=>box(1.5,.06,.06,-1.0,B+1.4,z,M.wood,g));
      [1.0,1.75].forEach(z=>{const n=obox([-1.65,B+1.38,z],[-.35,B+1.38,z],.01,.9,netM,g);n.position.y-=.47;n.castShadow=false});for(let i=0;i<6;i++){const f=box(.06,.2,.03,-1.5+i*.24,B+.95,1.0,M.steelD,g);f.rotation.z=.1*(i%2)}
      // caisses de poisson, fûts, tapis à rouleaux vers la trappe
      [[.75,0,-1.75],[1.25,0,-1.75],[.75,1,-1.75],[1.25,1,-1.75],[.75,0,-1.25],[1.25,0,-1.25]].forEach(([x,l,z],i)=>crate(g,x,B+l*.32,z,.45,.3,.42,i%3?M.white:M.blue));
      barrel(g,1.6,B,-1.65);barrel(g,1.62,B,-1.1,M.green);
      obox([.5,B+.45,-.3],[1.33,B+.45,.5],.5,.1,M.steelD,g);[.65,1.15].forEach((x,i)=>box(.08,.45,.08,x,B,-.15+i*.5,M.steelD,g));
      const dav=new T.Group();dav.position.set(1.7,B,1.7);g.add(dav);cyl(.09,2.1,0,0,0,M.yellow,dav,8);obox([0,2.05,0],[.0,2.05,-.75],.08,.08,M.yellow,dav);box(.02,.6,.02,0,1.4,-.72,M.dark,dav);
      lamp(g,.35,1.75,3);
      g.updateMatrixWorld(true);const c=ctr(b);let dock=null,best=1e9;
      for(let z=c.y-12;z<=c.y+12;z+=.5)for(let x=c.x-12;x<=c.x+12;x+=.5){if(hAt(x,z)<SEA-.6){const d=Math.hypot(x-c.x,z-c.y);if(d<best){best=d;dock=[x,z]}}}
      if(!dock)return{em:[{p:[-1.5,B+3.6,-1.4],rate:.6,s0:.4,s1:2,vy:1.2,life:4}]};
      let sea=null,bd=-1;for(let a=0;a<16;a++){const ang=a/16*Math.PI*2,dx=Math.cos(ang),dz=Math.sin(ang);let ok=true,mn=9;for(let r=1;r<=18;r++){const h=hAt(dock[0]+dx*r,dock[1]+dz*r);if(h>SEA-.5){ok=false;break}mn=Math.min(mn,SEA-h)}if(ok&&mn>bd){bd=mn;sea=[dock[0]+dx*18,dock[1]+dz*18]}}
      if(!sea)sea=[dock[0],dock[1]+8];
      const boats=[0,1].map(i=>{const bg=new T.Group();world.add(bg);add(hullGeo(2.8,1.1,.7,.7),i?M.red:M.blue,0,-.35,0,bg);box(2.3,.06,.9,0,.36,0,M.wood,bg);box(.7,.6,.7,-.5,.36,0,M.white,bg);box(.72,.08,.72,-.5,.96,0,M.red,bg);beam([.5,.36,0],[.5,1.9,0],.04,M.wood,bg,5);beam([.5,1.8,0],[1.4,.8,0],.025,M.dark,bg,4);bg.position.set(dock[0],SEA,dock[1]);return{g:bg,t:i*12}});
      return{extra:boats.map(q=>q.g),em:[{p:[-1.5,B+3.6,-1.4],rate:.6,s0:.4,s1:2,vy:1.2,life:4}],
        anim(dt,t){const sp=S.paused?0:dt*S.speed*(winter()?.5:1);boats.forEach((q,i)=>{if(b.work||q.t%24>.5)q.t+=sp;const c=q.t%24;let x,z,h;
          const lerp=(f)=>[dock[0]+(sea[0]-dock[0])*f,dock[1]+(sea[1]-dock[1])*f];
          if(c<8){const f=smooth(c/8);[x,z]=lerp(f);h=Math.atan2(sea[1]-dock[1],sea[0]-dock[0])}
          else if(c<16){const a=(c-8)/8*Math.PI*2,r=2.6,o=i?1:-1;x=sea[0]+Math.cos(a*o)*r-r;z=sea[1]+Math.sin(a*o)*r;h=a*o+Math.PI/2*o}
          else{const f=smooth((c-16)/8);[x,z]=lerp(1-f);h=Math.atan2(dock[1]-sea[1],dock[0]-sea[0])}
          q.g.position.set(x+(i?1.4:-1.4)*(1-Math.min(1,Math.abs(c-12)/10)),SEA+Math.sin(t*1.7+i)*.06,z);q.g.rotation.y=-h})}}},
    // fonderie : petit haut fourneau dans sa charpente, monte-charge, cowpers, dépoussiéreur, coulée en lingotières
    smelter(g,b){slab(g,5,5,M.concD);const B=.16,fz=-.1;
      tbox(2.0,.7,2.0,0,B,fz,M.concD,g,2);const sh=cyl(1.0,4.3,0,B+.7,fz,M.brick,g,22,.72);
      [1.7,2.6,3.5,4.4].forEach(y=>{const r=1-.28*(y-B-.7)/4.3;cyl(r*1.04,.1,0,y,fz,M.steelD,g,22)});
      cyl(.78,.5,0,B+5,fz,M.steelD,g,20,.5);cyl(.35,.45,0,B+5.5,fz,M.rustD,g,14);
      // charpente, deux planchers troués et garde-corps
      const cs=[[-1.15,-1.15],[1.15,-1.15],[1.15,1.15],[-1.15,1.15]].map(([x,z])=>[x,fz+z]);cs.forEach(([x,z])=>box(.16,5.7,.16,x,B,z,M.steelD,g));
      for(const[y,hole]of[[3.0,1.0],[5.75,.86]]){const o=1.3,w=o-hole;[[0,-o+w/2,2*o,w],[0,o-w/2,2*o,w],[-o+w/2,0,w,2*hole],[o-w/2,0,w,2*hole]].forEach(([x,z,ww,dd])=>box(ww,.08,dd,x,y,fz+z,M.steelD,g));
        rail(g,-o,fz-o,o,fz-o,y+.08);rail(g,-o,fz+o,o,fz+o,y+.08);rail(g,o,fz-o,o,fz+o,y+.08);if(y>4)rail(g,-o,fz+.4,-o,fz+o,y+.08)}
      ladder(g,1.32,fz+1.15,B,3.08);ladder(g,1.3,fz-1.15,3.08,5.83);
      // monte-charge incliné depuis la trappe d'entrée
      const s0=[-1.8,B+.95,0],s1=[-.95,B+5.4,0];[-.28,.28].forEach(o=>obox([s0[0],s0[1],o],[s1[0],s1[1],o],.08,.12,M.steelD,g));box(.5,.8,.8,-1.62,B,0,M.steelD,g);
      const skip=box(.45,.4,.45,0,0,0,M.yellow,g);
      // cowpers (récupérateurs de chaleur) et conduite d'air chaud
      [[0,-1.95,.45],[-1.0,-2.0,.42]].forEach(([x,z,r])=>{cyl(r,4.3,x,B,z,M.steel,g,18);const d=add(SPH,M.steel,x,B+4.3,z,g);d.scale.set(r,r*.7,r);cyl(r*1.03,.08,x,B+1.4,z,M.steelD,g,18)});
      add(new T.TorusGeometry(1.13,.1,8,28),M.pipeR,0,B+1.6,fz,g).rotation.x=Math.PI/2;pipe([[0,B+1.6,-1.55],[0,B+1.6,-1.23]],.12,M.pipeR,g);pipe([[-.58,B+1.2,-2.0],[-.42,B+1.2,-1.95]],.1,M.pipeR,g);
      // prise de gaz vers le dépoussiéreur, purgeurs
      pipe([[.55,B+5.2,fz-.3],[.55,7.15,fz-.3],[1.75,7.15,-1.75],[1.75,B+3.2,-1.75]],.15,M.pipeG,g);[[-.5,.2],[.1,.5]].forEach(([x,z])=>{cyl(.08,1.9,x,B+5.3,fz+z,M.pipeG,g,8);cyl(.12,.1,x,B+7.2,fz+z,M.dark,g,8)});
      cyl(.4,1.6,1.75,B+1.6,-1.75,M.steel,g,16);const dc=add(new T.ConeGeometry(.4,.7,16),M.steel,1.75,B+1.25,-1.75,g);dc.rotation.x=Math.PI;[[-1,-1],[1,1],[1,-1],[-1,1]].forEach(([a,c])=>box(.07,1.6,.07,1.75+a*.3,B,-1.75+c*.3,M.steelD,g));
      // cheminée à bandes rouges
      cyl(.34,7.6,-1.85,B,1.85,M.concL,g,16,.75);cyl(.29,.36,-1.85,B+6.1,1.85,M.red,g,16);cyl(.28,.18,-1.85,B+7.42,1.85,M.dark,g,16);
      // trou de coulée, rigole et lingotières vers la trappe de sortie
      const tap=box(.08,.3,.36,1.02,B+.72,0,M.hot,g);const run=obox([1.05,B+.72,0],[1.4,B+.55,0],.18,.06,M.hot,g);
      const molds=[];[-.55,0,.55].forEach(z=>{box(.44,.3,.44,1.6,B,z,M.steelD,g);molds.push(box(.32,.06,.32,1.6,B+.3,z,M.hot,g))});
      box(1.1,.12,.85,1.2,B,2.0,M.woodL,g);for(let l=0;l<3;l++)for(let i=0;i<3;i++)box(.3,.12,.7,.88+i*.32,B+.12+l*.13,2.0,M.steel,g);
      const gl=glow(g,1.45,B+.8,0,1.8,0xff8a30);
      return{anim(dt,t){const on=b.work;gl.visible=on;tap.material=run.material=on?M.hot:M.dark;molds.forEach((m,i)=>{m.material=on&&Math.sin(t*2+i*2)>-.3?M.hot:M.steelD});if(on)gl.material.opacity=.45+.2*Math.sin(t*9+b.id);
        const f=on?(Math.sin(t*.9+b.id)*.5+.5):0;skip.position.set(s0[0]+(s1[0]-s0[0])*f,s0[1]+(s1[1]-s0[1])*f+.1,0)},
        em:[{p:[-1.85,B+7.7,1.85],rate:.7,s0:.6,s1:3,vy:1.5,life:4.5,dark:.3},{p:[-.5,B+7.3,fz+.2],rate:.25,s0:.4,s1:1.6,vy:1,life:3}]}},
    // tréfilerie : atelier à sheds, banc d'étirage dehors avec ses cabestans, bobines de fil
    // tréfilerie : une machine à nu (façon Satisfactory) : trémie, carter, cabestans qui tournent, bobine de sortie
    wire(g,b){slab(g,5,5);const B=.16;
      box(3.6,.25,2.6,-.1,B,0,M.steelD,g);[-1.6,1.4].forEach(x=>[-1.1,1.1].forEach(z=>box(.3,.12,.3,x,B,z,M.dark,g)));
      tbox(2.9,1.2,1.9,-.25,B+.25,0,M.cladB,g,2);box(3.0,.1,2.0,-.25,B+1.45,0,M.steelD,g);[-1.2,-.25,.7].forEach(x=>box(.06,.9,2.0,x,B+.4,0,M.dark,g));
      const strip=box(2.7,.08,.02,-.25,B+1.15,.96,M.trapI,g);for(let i=0;i<4;i++)box(.5,.06,.02,-1.4+i*.65,B+.55,.96,M.dark,g);
      // trémie d'entrée au-dessus de la trappe
      const hp=add(new T.CylinderGeometry(.55,.25,.7,4),M.yellow,-1.45,B+1.9,0,g);hp.rotation.y=Math.PI/4;box(.5,.35,.5,-1.45,B+1.45,0,M.yellow,g);
      // cabestans sur le pont, fil de cuivre
      const caps=[-.75,-.1,.55].map(x=>{cyl(.08,.18,x,B+1.55,0,M.steelD,g,8);return cyl(.3,.22,x,B+1.68,0,M.steel,g,18)});[-.75,-.1,.55].forEach(x=>cyl(.31,.05,x,B+1.78,0,M.copper,g,18));
      obox([-1.2,B+1.82,0],[1.35,B+1.0,0],.02,.02,M.copper,g);
      // bobine de sortie dans son cadre, au bord de la trappe
      [-.55,.55].forEach(z=>box(.12,1.5,.12,1.55,B+.25,z,M.yellow,g));box(.12,.12,1.22,1.55,B+1.75,0,M.yellow,g);
      const spG=new T.CylinderGeometry(.5,.5,.6,18);spG.rotateX(Math.PI/2);const sp=add(spG,M.copper,1.55,B+.95,0,g);[-.32,.32].forEach(o=>{const e=add(new T.CylinderGeometry(.58,.58,.05,18),M.dark,1.55,B+.95,o,g);e.rotation.x=Math.PI/2});
      // réservoir de lubrifiant et pupitre
      const tk=add(new T.CylinderGeometry(.38,.38,1.8,16),M.tank,-.3,B+.55,-1.75,g);tk.rotation.z=Math.PI/2;[-1,.4].forEach(x=>box(.12,.35,.6,x,B,-1.75,M.steelD,g));pipe([[-.3,B+.95,-1.4],[-.3,B+.95,-.95]],.06,M.pipeY,g);
      box(.12,1.1,.12,-.6,B,1.75,M.steelD,g);const scr=box(.55,.4,.08,-.6,B+1.1,1.75,M.glass,g);scr.rotation.x=-.4;
      box(1.0,.12,.85,-1.75,B,1.8,M.woodL,g);for(let i=0;i<3;i++){const c=add(new T.TorusGeometry(.3,.11,8,18),M.copper,-1.75,B+.24+i*.2,1.8,g);c.rotation.x=Math.PI/2}
      box(1.0,.12,.85,1.0,B,1.85,M.woodL,g);[.75,1.25].forEach(x=>{const s=add(spG,M.copper,x,B+.42,1.85,g);s.scale.setScalar(.6)});
      return{anim(dt,t){const on=b.work;strip.material=on?M.trapI:M.dark;if(on){caps.forEach(c=>c.rotation.y+=dt*5);sp.rotation.z+=dt*3}}}},
    press(g,b){slab(g,6,5);const B=.16;tbox(2.15,4,4.8,-1.175,B,0,M.cladB,g,3);box(2.3,.25,4.95,-1.175,B+4,0,M.roof,g);box(.06,2.4,1.6,-.08,B,0,M.dark,g);
      vent(g,-1.6,B+4.25,-1.5);vent(g,-1.6,B+4.25,1.5);winZ(g,-.08,B+2.8,-1.5,1.4,.6);winZ(g,-.08,B+2.8,1.5,1.4,.6);
      box(1.9,.7,1.5,1.0,B,0,M.steelD,g);box(1.0,.1,.9,1.0,B+.7,0,M.dark,g);for(let i=0;i<3;i++)box(.2,.71,1.52,.2+i*.8,B,0,M.yellow,g);
      [.3,1.7].forEach(x=>[-.55,.55].forEach(z=>box(.3,3.9,.3,x,B+.7,z,M.yellow,g)));box(2.1,1.0,1.7,1.0,B+4.6,0,M.yellow,g);
      [.55,1.45].forEach(x=>{cyl(.22,1.0,x,B+5.6,0,M.steel,g,14);cyl(.25,.1,x,B+6.6,0,M.steelD,g,14)});rail(g,0,-.85,2.0,-.85,B+5.6);rail(g,0,.85,2.0,.85,B+5.6);
      const ram=new T.Group();g.add(ram);box(1.0,.7,.9,1.0,0,0,M.steel,ram);const rods=[.7,1.3].map(x=>cyl(.09,1,x,0,0,M.pipeG,g,8));
      const plate=box(.8,.05,.7,1.0,B+.8,0,M.steel,g);
      obox([1.95,B+.75,0],[2.34,B+.75,0],.8,.1,M.steelD,g);
      box(.9,.9,1.1,1.0,B,-1.75,M.blue,g);pipe([[1.0,B+.9,-1.6],[1.0,B+5.1,-1.6],[1.0,B+5.1,-.85]],.07,M.pipeY,g);
      for(let i=0;i<6;i++)box(1.0,.07,.8,1.0,B+i*.08,1.75,M.steel,g);box(1.1,.1,.9,1.0,B,1.75,M.woodL,g);
      tbox(.9,.6,.8,2.4,B,-1.8,M.rust,g,1);for(let i=0;i<5;i++){const s=box(.3,.05,.2,2.2+(i%3)*.2,B+.6,-1.9+i*.1,M.steel,g);s.rotation.y=i}
      return{anim(dt,t){const y=b.work?B+.82+Math.pow(Math.abs(Math.sin(t*1.6+b.id)),.6)*1.7:B+2.5;ram.position.y=y;const top=B+4.6;rods.forEach(r=>{r.scale.y=top-y-.7;r.position.y=(top+y+.7)/2})}}},
    // assembleuse : halle à sheds, robot qui pose les pièces sur le convoyeur, établi et bouteilles de gaz
    // assembleuse : une cellule de montage ouverte (façon Satisfactory) : quatre piliers, capot technique, deux robots autour d'un établi
    asm(g,b){slab(g,6,6);const B=.16;
      box(4.6,.2,5.0,-.05,B,0,M.steelD,g);for(let i=-2;i<=2;i++)box(4.6,.01,.05,-.05,B+.2,i*1.0,M.yellow,g);
      [[-2.0,-2.1],[-2.0,2.1],[1.95,-2.1],[1.95,2.1]].forEach(([x,z])=>{box(.26,2.9,.26,x,B+.2,z,M.cladB,g);box(.32,.2,.32,x,B+.2,z,M.dark,g)});
      [-2.1,2.1].forEach(z=>box(4.2,.3,.26,-.03,B+3.1,z,M.cladB,g));[-2.0,1.95].forEach(x=>box(.26,.3,4.4,x,B+3.1,0,M.cladB,g));[-.7,.65].forEach(x=>box(.14,.18,4.2,x,B+3.16,0,M.steelD,g));
      const rl=new T.Group();g.add(rl);box(.3,.2,4.2,0,B+2.94,0,M.yellow,rl);box(.4,.3,.4,0,B+2.64,0,M.steelD,rl);
      const strip=box(4.0,.08,.02,-.03,B+3.2,2.24,M.trapI,g);
      const bea=glow(g,1.95,B+3.75,2.1,.8,0xffa020);box(.2,.2,.2,1.95,B+3.4,2.1,M.orange,g);
      // amenées depuis les deux trappes d'entrée, établi, sortie vers la trappe
      [-1,1].forEach(s=>{obox([-2.3,B+.6,s*1.5],[-.75,B+.6,s*.55],.45,.1,M.steelD,g);obox([-2.3,B+.66,s*1.5],[-.75,B+.66,s*.55],.36,.02,M.belt,g)});
      box(1.4,.6,1.3,0,B+.2,0,M.dark,g);box(1.5,.06,1.4,0,B+.8,0,M.steel,g);
      const mt=new T.Group();mt.position.set(0,B+.86,.0);g.add(mt);const mc=add(new T.CylinderGeometry(.22,.22,.5,14),M.blue,0,.25,0,mt);mc.rotation.z=Math.PI/2;box(.36,.1,.4,0,0,0,M.dark,mt);
      obox([.75,B+.62,.5],[2.34,B+.62,.5],.6,.1,M.steelD,g);obox([.75,B+.68,.5],[2.34,B+.68,.5],.5,.02,M.belt,g);
      const mot=[0,1].map(()=>{const m=new T.Group();g.add(m);const c=add(new T.CylinderGeometry(.16,.16,.36,12),M.blue,0,.18,0,m);c.rotation.z=Math.PI/2;box(.26,.08,.3,0,0,0,M.dark,m);return m});
      // robots : socle, colonne, avant-bras vers l'établi, pince
      const arms=[[-.2,-1.4],[-.2,1.4]].map(([px,pz])=>{cyl(.3,.4,px,B+.2,pz,M.dark,g,14);const a=new T.Group();a.position.set(px,B+.6,pz);g.add(a);cyl(.25,.3,0,0,0,M.orange,a,14);
        box(.26,.95,.26,0,.3,0,M.orange,a);add(SPH,M.steelD,0,1.3,0,a).scale.setScalar(.19);obox([0,1.3,0],[1.15,1.3,0],.2,.2,M.orange,a);box(.12,.3,.12,1.15,.95,0,M.steelD,a);box(.26,.1,.26,1.15,.86,0,M.dark,a);
        return{a,f:Math.atan2(-pz,-px)}});
      const spark=glow(g,0,B+1.3,0,.9,0xbfe4ff);
      box(.9,.7,.6,1.4,B+.2,-1.8,M.rust,g);crate(g,1.4,B+.9,-1.8,.5,.3,.4,M.blue);[[-1.6,-2.4]].forEach(([x,z])=>{});
      return{anim(dt,t){const on=b.work;strip.material=on?M.trapI:M.dark;bea.visible=on;if(on)bea.material.opacity=.3+.5*(Math.sin(t*6)>0);
        rl.position.x=on?Math.sin(t*.5+b.id)*1.2:0;arms.forEach((r,i)=>{const w=on?Math.sin(t*1.7+i*2+b.id)*.35:0;r.a.rotation.y=-(r.f+w)});spark.visible=on&&Math.sin(t*37)>.2;
        mot.forEach((m,i)=>{const f=on?((t*.18+i*.5)%1):i*.5;m.position.set(.85+f*1.4,B+.69,.5)})},
        }},
    gen(g,b){slab(g,6,6,M.concD);const B=.16;
      tbox(1.0,1.5,1.1,-1.7,B,.5,M.rust,g,1);add(new T.ConeGeometry(.42,.35,8),mat('#25282d',{roughness:.9,flatShading:true}),-1.7,B+1.67,.5,g);
      obox([-1.7,B+1.8,.5],[-1.05,B+5.0,.3],.5,.3,M.cladL,g);
      tbox(2.2,6.2,3.3,.1,B,-1.05,M.cladR,g,3);box(2.35,.25,3.45,.1,B+6.2,-1.05,M.roof,g);vent(g,-.4,B+6.45,-1.9);vent(g,.6,B+6.45,-1.9);
      tbox(1.55,3.6,3.3,2.0,B,-1.05,M.cladB,g,3);box(1.7,.25,3.45,2.0,B+3.6,-1.05,M.roof,g);winX(g,2.0,B+2.3,.62,1.3,.6);winZ(g,2.8,B+2.3,-1.05,2.6,.6);box(.06,2,1,2.8,B,-.1,M.door,g);
      const cx=-1.95,cz=-1.95;cyl(.62,15,cx,B,cz,M.concL,g,20,.62);cyl(.46,.6,cx,B+12.2,cz,M.red,g,20);cyl(.43,.6,cx,B+13.8,cz,M.red,g,20);
      pipe([[-1.0,B+4.5,-1.6],[-1.5,B+4.5,-1.6]],.3,M.steelD,g);pipe([[.6,B+6.45,-.5],[.6,B+6.9,-.5],[2.0,B+6.9,-.5],[2.0,B+3.85,-.5]],.16,M.pipeY,g);
      // tas de charbon de réserve
      add(new T.ConeGeometry(.9,.8,10),mat('#25282d',{roughness:.9,flatShading:true}),-.5,B+.4,1.9,g);
      [[1.55,1.9],[2.5,1.9]].forEach(([x,z])=>{box(.8,1.1,.8,x,B,z,M.green,g);for(let i=-1;i<=1;i++)box(.04,.8,.9,x+i*.22,B+.15,z,M.steelD,g);[-.22,.22].forEach(o=>{cyl(.07,.5,x+o,B+1.1,z,M.white,g,8);cyl(.12,.05,x+o,B+1.35,z,M.white,g,8)})});
      const red=glow(g,cx,B+15.3,cz,1.1,0xff2a1a);
      return{anim(dt,t){red.material.opacity=.4+.4*(Math.sin(t*2.4)>0)},em:[{p:[cx,B+15,cz],rate:2.4,s0:.9,s1:5,vy:2,life:7,dark:.25}]}},
    pole(g,b){const h=8,L=[[-1,-1],[1,-1],[1,1],[-1,1]];L.forEach(([a,c])=>beam([a*.42,0,c*.42],[a*.12,h,c*.12],.05,M.steel,g,5));
      for(let y=1.6;y<h;y+=1.6){const s=.42-(.3)*y/h;L.forEach(([a,c],i)=>{const[e,f]=L[(i+1)%4];beam([a*s,y-1.6,c*s],[e*(s-.06),y,f*(s-.06)],.025,M.steel,g,4)})}
      [[h-.6,1.6],[h-1.8,1.2]].forEach(([y,w])=>{box(.12,.12,w*2,0,y,0,M.steel,g);[-1,1].forEach(s=>cyl(.07,.35,0,y-.35,s*w*.9,M.white,g,6))});box(.9,.12,.9,0,0,0,M.concD,g)},
    merge(g,b){nodeBox(g,M.trapI);[[-.3,0,0],[0,-.3,1],[0,.3,3]].forEach(([x,z,d])=>{const a=add(flatArrow,M.trapI,x,BH+.02,z,g,false);a.scale.setScalar(.75);a.rotation.y=-d*Math.PI/2});const a=add(flatArrow,M.yellow,.28,BH+.02,0,g,false);a.scale.setScalar(.7)},
    split(g,b){nodeBox(g,M.trapO);const a0=add(flatArrow,M.yellow,-.28,BH+.02,0,g,false);a0.scale.setScalar(.7);[[.3,0,0],[0,.3,1],[0,-.3,3]].forEach(([x,z,d])=>{const a=add(flatArrow,M.trapO,x,BH+.02,z,g,false);a.scale.setScalar(.75);a.rotation.y=-d*Math.PI/2})},
    // aire de stockage : murets, portique roulant avec benne preneuse, tas ou palettes
    // aire de stockage : un hangar ouvert sur le devant ; dedans, un tas (vrac) ou des palettes ; jauge de remplissage sur le poteau
    stock(g,b){slab(g,5,4,M.concL);const B=.16;
      tbox(3.5,2.4,.1,0,B,-1.8,M.cladG,g,2);[-1.75,1.75].forEach(x=>{tbox(.1,2.4,3.6,x,B,0,M.cladG,g,2);box(.12,.9,.9,x,B,.5,M.dark,g)});
      [-1.75,0,1.75].forEach(x=>box(.16,2.4,.16,x,B,1.78,M.steelD,g));box(3.66,.2,.16,0,B+2.3,1.78,M.steelD,g);
      roof2(g,-1.75,1.75,-1.85,1.85,B+2.45,B+3.15);gable(g,-1.75,-1.85,1.85,B+2.45,B+3.15,M.cladG);gable(g,1.75,-1.85,1.85,B+2.45,B+3.15,M.cladG);
      box(3.4,.02,.1,0,B+.01,1.45,M.yellow,g);lamp(g,-1.1,1.6,2.1);
      box(.16,1.9,.1,1.62,B+.2,1.9,M.dark,g);const gauge=box(.1,1.8,.06,1.62,B+.25,1.94,M.trapO,g);
      const heap=add(new T.ConeGeometry(1.25,1.3,14),mat('#888',{roughness:.95,flatShading:true}),0,0,-.3,g);heap.scale.set(1.2,1,1);
      const pal=[];for(let i=0;i<16;i++){const x=-1.1+(i%4)*.73,z=i%8<4?-1.2:-.35,y=B+(i>=8?.66:0);const p=new T.Group();p.position.set(x,y,z);g.add(p);box(.66,.1,.7,0,0,0,M.woodL,p);const c=box(.58,.54,.62,0,.1,0,M.steel,p);p.userData.c=c;pal.push(p)}
      return{anim(dt,t){const f=b.n/SCAP,r=b.res;gauge.scale.y=Math.max(.001,f);gauge.position.y=B+.25+.9*f;const vr=r&&VRAC.includes(r);heap.visible=!!vr&&f>0;pal.forEach((p,i)=>p.visible=!!r&&!vr&&i<Math.ceil(f*16));
        if(r){const c=RESCOL[r]||'#999';if(heap.userData.c!==c){heap.userData.c=c;heap.material=mat(c,{roughness:.9,flatShading:true});pal.forEach(p=>p.userData.c.material=r==='poisson'?M.blue:r==='bois'?M.wood:mat(c,{roughness:.4,metalness:.5}))}}
        if(heap.visible){const k=Math.cbrt(f);heap.scale.set(1.2*k,k,k);heap.position.y=B+.65*k}}}},
    // magasin du village : un dépôt de distribution ; halle côté quartier, cour avec trois cases à charbon et un auvent pour le poisson
    market(g,b){slab(g,8,5,M.concD);const B=.16;
      tbox(4.5,3.0,1.8,-1.05,B,-1.55,M.cladL,g,3);roof2(g,-3.3,1.2,-2.45,-.65,B+3.0,B+3.6);gable(g,-3.3,-2.45,-.65,B+3.0,B+3.6,M.cladL);gable(g,1.2,-2.45,-.65,B+3.0,B+3.6,M.cladL);
      winX(g,-2.2,B+1.6,-2.47,1.6,.6);winX(g,.3,B+1.6,-2.47,1.2,.6);box(1.2,2.1,.06,-.9,B,-2.48,M.dark,g);box(1.6,.1,.6,-.9,B+2.3,-2.7,M.steelD,g);
      [-2.3,-.2].forEach(x=>box(1.4,2.2,.06,x,B,-.63,M.door,g));box(4.6,.1,1.0,-1.05,B+2.5,-.15,M.steelD,g);
      // cases à charbon
      [-3.3,-2.33,-1.37,-.4].forEach(x=>box(.16,.95,1.8,x,B,.8,M.concL,g));box(3.06,.95,.16,-1.85,B,1.7,M.concL,g);
      const heaps=[-2.82,-1.85,-.88].map(x=>add(new T.ConeGeometry(.55,.8,9),mat('#25282d',{roughness:.9,flatShading:true}),x,0,.85,g));
      // auvent du poisson : palettes de caisses
      [[1.15,-.45],[3.2,-.45],[1.15,1.65],[3.2,1.65]].forEach(([x,z])=>box(.12,2.5,.12,x,B,z,M.steelD,g));box(2.3,.1,2.35,2.17,B+2.5,.6,M.roof,g);
      const cr=[];for(let i=0;i<6;i++){const x=1.6+(i%2)*.95,z=-.05+Math.floor(i/2)*.65;box(.8,.1,.55,x,B,z,M.woodL,g);const c=new T.Group();c.position.set(x,B+.1,z);g.add(c);for(let l=0;l<2;l++)crate(c,0,l*.32,0,.7,.3,.48,(i+l)%2?M.blue:M.white);cr.push(c)}
      // tapis de la trappe arrière vers la halle, chariot élévateur
      obox([.5,B+.55,1.86],[.5,B+.55,-.6],.5,.1,M.steelD,g);obox([.5,B+.61,1.86],[.5,B+.61,-.6],.4,.02,M.belt,g);[1.4,.4].forEach(z=>box(.08,.5,.4,.5,B,z,M.steelD,g));
      const fk=new T.Group();g.add(fk);box(.9,.5,.55,0,.22,0,M.yellow,fk);box(.35,.45,.5,-.2,.72,0,M.dark,fk);box(.07,1.2,.45,.5,.2,0,M.dark,fk);
      lamp(g,-3.7,2.2,3.4);
      return{anim(dt,t){const p=b.inv.poisson/MCAP,c=b.inv.charbon/MCAP;heaps.forEach((h,i)=>{const f=clamp(c*3-i);h.visible=f>0;h.scale.set(.6+f*.5,.3+f*.9,.6+f*.5);h.position.y=B+(.3+f*.9)*.4});cr.forEach((m,i)=>m.visible=i<Math.ceil(p*6));
        fk.position.set(-1.6+Math.sin(t*.35)*1.1,B,-.36);fk.rotation.y=Math.cos(t*.35)>0?0:Math.PI}}},
    // chaufferie de quartier : soute à charbon, chaudière en brique, cheminée, conduites de vapeur vers le quartier (côté −z)
    heat(g,b){slab(g,4,4,M.concD);const B=.16;
      [[-1.3,.5,.12,1.2],[-.7,.5,.12,1.2],[-1.0,-.08,.72,.12],[-1.0,1.08,.72,.12]].forEach(([x,z,w,d])=>box(w,.8,d,x,B,z,M.concL,g));
      const heap=add(new T.ConeGeometry(.32,.5,8),mat('#25282d',{roughness:.9,flatShading:true}),-1.0,B+.25,.5,g);obox([-1.0,B+.7,.5],[-.6,B+1.9,.3],.3,.12,M.steelD,g);
      tbox(2.4,2.6,2.7,.6,B,.45,M.brick,g,2);box(2.55,.18,2.85,.6,B+2.6,.45,M.concD,g);
      const wm=new T.MeshStandardMaterial({color:C('#2a2620'),emissive:C('#ffc56a'),emissiveIntensity:0,roughness:.4});
      [[.1,-.93],[1.1,-.93]].forEach(([x,z])=>{box(.7,.9,.06,x,B+1.2,z,wm,g);box(.8,.08,.12,x,B+1.12,z-.02,M.concL,g)});[0,.9].forEach(z=>box(.06,.9,.7,1.82,B+1.2,z,wm,g));
      box(.06,1.9,.9,1.82,B,1.35,M.door,g);box(.4,.1,1.0,1.98,B,1.35,M.concL,g);
      const tk=add(new T.CylinderGeometry(.35,.35,1.6,14),M.tank,.6,B+3.15,.9,g);tk.rotation.z=Math.PI/2;[0,1.2].forEach(x=>box(.12,.35,.5,x,B+2.78,.9,M.steelD,g));cyl(.06,.4,.95,B+3.45,.9,M.red,g,8);
      cyl(.34,6.4,-1.35,B,-1.35,M.brick,g,16,.8);cyl(.3,.3,-1.35,B+5.4,-1.35,M.concL,g,16);cyl(.29,.15,-1.35,B+6.4,-1.35,M.dark,g,16);pipe([[-.6,B+2.0,-.6],[-1.15,B+2.0,-1.15]],.16,M.steelD,g);
      [[.2,M.pipeR],[.85,M.white]].forEach(([x,m])=>{pipe([[x,B+1.9,-.95],[x,B+1.9,-1.97]],.13,m,g);cyl(.19,.06,x,B+1.84,-1.92,M.steelD,g,12).rotation.x=Math.PI/2});
      box(1.3,.1,.2,.52,B+1.65,-1.5,M.steelD,g);box(.1,1.65,.1,-.05,B,-1.5,M.steelD,g);box(.1,1.65,.1,1.1,B,-1.5,M.steelD,g);
      return{anim(dt,t){const on=b.work;wm.emissiveIntensity=on?.9+.2*Math.sin(t*3+b.id):0;const c=(b.inv.charbon||0)/MCAP;heap.visible=c>0;heap.scale.set(.6+c,.4+c*1.2,.6+c*2.2)},em:[{p:[-1.35,B+6.6,-1.35],rate:1.2,s0:.6,s1:3,vy:1.5,life:5,dark:.2}]}},
    // marché aux vivres : long hangar en tôle blanche rouillée au pied, toit à deux pans, appentis à l'avant, quai à palettes derrière
    food(g,b){slab(g,6,4,M.concL);const B=.16;
      if(!TX.rouille)TX.rouille=canvasTex(128,128,(x,w,h)=>{let r=7;const R=()=>(r=(r*9301+49297)%233280)/233280;x.fillStyle='#ebe9e2';x.fillRect(0,0,w,h);
        for(let i=0;i<w;i+=8){x.fillStyle='#f6f5f0';x.fillRect(i,0,3,h);x.fillStyle='#c9c7c0';x.fillRect(i+3,0,1,h)}
        const gr=x.createLinearGradient(0,h*.72,0,h);gr.addColorStop(0,'rgba(140,82,40,0)');gr.addColorStop(1,'rgba(120,64,30,.8)');x.fillStyle=gr;x.fillRect(0,h*.72,w,h*.28);
        for(let i=0;i<26;i++){const sx=R()*w,l=10+R()*45;x.fillStyle='rgba(130,72,34,'+(.25+R()*.4)+')';x.fillRect(sx,h-l,1+R()*2,l)}
        for(let i=0;i<10;i++){const sx=R()*w,l=6+R()*22;x.fillStyle='rgba(125,80,45,'+(.2+R()*.3)+')';x.fillRect(sx,0,1+R()*2,l)}});
      const MW=mat('#ffffff',{map:TX.rouille,roughness:.75,metalness:.15}),MG=mat('#e4e2da',{roughness:.75});
      tbox(3.9,2.3,3.0,-.25,B,0,MW,g,2.3);roof2(g,-2.2,1.7,-1.5,1.5,B+2.3,B+3.3);gable(g,-2.2,-1.5,1.5,B+2.3,B+3.3,MG);gable(g,1.7,-1.5,1.5,B+2.3,B+3.3,MG);
      const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(1.1,0);sh.lineTo(1.1,1.85);sh.lineTo(0,2.25);sh.closePath();const ag=new T.ExtrudeGeometry(sh,{depth:2.4,bevelEnabled:false});ag.translate(1.7,B,-1.3);add(ag,M.cladL,0,0,0,g);
      obox([1.62,B+2.32,-.1],[2.98,B+1.82,-.1],2.62,.08,M.roof,g);
      box(.06,1.6,1.1,-2.23,B,.5,M.door,g);box(.3,.1,1.2,-2.38,B,.5,M.concD,g);
      box(.55,1.15,.06,.6,B,1.52,mat('#3d5468',{roughness:.6}),g);box(.75,.08,.35,.6,B,1.68,M.concD,g);box(.06,1.1,.6,2.82,B,.3,mat('#3d5468',{roughness:.6}),g);
      winX(g,-1.2,B+1.3,1.52,1.6,.5);winX(g,-.6,B+1.3,-1.52,2.2,.5);vent(g,-1.4,B+3.2,0);vent(g,0,B+3.2,0);
      cyl(.11,1.5,1.25,B+2.6,-.75,M.steelD,g,10);cyl(.17,.08,1.25,B+4.1,-.75,M.dark,g,10);acUnit(g,2.25,B+0,-1.62);
      const cr=[];[[-2.6,-1.25],[-2.6,-.45]].forEach(([x,z])=>{box(.6,.1,.7,x,B,z,M.woodL,g);for(let l=0;l<2;l++){cr.push(crate(g,x,B+.1+l*.32,z,.5,.3,.6,l%2?M.blue:M.white))}});
      return{anim(dt,t){const p=(b.inv.poisson||0)/MCAP;cr.forEach((m,i)=>m.visible=i<Math.ceil(p*4))},em:[{p:[1.25,B+4.2,-.75],rate:.3,s0:.3,s1:1.2,vy:1,life:2.5}]}},
    house(g,b){const cols=['#a05a44','#c9b896','#9d9b96','#b07a5a','#d2c7b0'],fl=2+(b.id%2),hgt=fl*3;slab(g,6,5,mat('#70746f',{roughness:.95,map:TX.conc}));
      const col=cols[b.id%5],fz=facade(4.2,fl,col,false),fx=facade(5.4,fl,col,false),ff=facade(5.4,fl,col,true),top=mat(col,{roughness:.9});add(BX,[fz,fz,top,top,ff,fx],0,.1+hgt/2,0,g).scale.set(5.4,hgt,4.2);box(5.65,.5,4.45,0,hgt+.1,0,M.concD,g);box(4.8,.12,3.6,0,hgt+.5,0,M.dark,g);
      
      [[1.2,-.8],[1.9,-.8],[1.2,-.2],[1.9,-.2]].forEach(([x,z])=>box(.08,.7,.08,x,hgt+.6,z,M.steelD,g));cyl(.45,.9,1.55,hgt+1.3,-.5,M.wood,g,14);
      cyl(.025,1.8,-2.1,hgt+.6,1.3,M.steelD,g,4);box(.6,.03,.03,-2.1,hgt+2.1,1.3,M.steelD,g);
      [-2.68,2.68].forEach(x=>cyl(.06,hgt,x,.1,2.08,M.steelD,g,6));
      box(1.6,2.35,.1,0,.1,2.12,mat('#e8e4da',{roughness:.7}),g);box(1.3,2.1,.12,0,.1,2.13,M.glass,g);box(.05,2.1,.13,0,.1,2.14,M.steelD,g);box(1.9,.12,.8,0,2.45,2.45,M.concD,g);box(1.9,.1,.4,0,.1,2.4,M.concL,g);
      return{em:[{p:[1.55,hgt+2.3,-.5],rate:.5,s0:.4,s1:1.6,vy:1,life:3.5,heat:1}]}},
    // entrepôt central : grand hangar à deux pans, quais de chargement, cour avec palettes et chariot élévateur
    depot(g,b){slab(g,8,8,mat('#8f8e88',{roughness:.95,map:TX.conc}));const B=.16;
      tbox(6.5,5.0,4.4,0,B,-1.0,M.cladL,g,4);roof2(g,-3.25,3.25,-3.2,1.2,B+5.0,B+5.8);gable(g,-3.25,-3.2,1.2,B+5,B+5.8,M.cladL);gable(g,3.25,-3.2,1.2,B+5,B+5.8,M.cladL);
      [-2,0,2].forEach(x=>vent(g,x,B+5.72,-1.0));winZ(g,3.27,B+3.6,-1.0,3.4,.6);winZ(g,-3.27,B+3.6,-1.0,3.4,.6);winX(g,0,B+3.6,1.24,5.4,.6);
      [-2.2,0,2.2].forEach(x=>{box(1.4,2.3,.08,x,B,1.24,M.door,g);box(.12,.3,.14,x-.75,B+.2,1.3,M.dark,g);box(.12,.3,.14,x+.75,B+.2,1.3,M.dark,g)});
      box(6.2,.1,.9,0,B+2.7,1.65,M.steelD,g);[-2.9,0,2.9].forEach(x=>obox([x,B+2.0,1.25],[x,B+2.7,2.0],.08,.08,M.steelD,g));
      // cour : palettes de caisses en deux îlots, chariot élévateur entre les quais et les îlots
      [[-2.6,2.45],[-1.45,2.45],[-2.6,3.0],[-1.45,3.0],[1.45,2.45],[2.6,2.45],[1.45,3.0],[2.6,3.0]].forEach(([x,z],i)=>{box(1.0,.12,.5,x,B,z,M.woodL,g);crate(g,x,B+.12,z,.9,.35+(i*37%5)*.12,.45,[M.woodL,M.blue,M.wood,M.green][i%4])});
      lamp(g,-3.6,3.6,3.6);lamp(g,3.3,3.6,3.6);
      const fk=new T.Group();g.add(fk);box(1.0,.55,.6,0,.25,0,M.yellow,fk);box(.4,.5,.55,-.2,.8,0,M.dark,fk);box(.08,1.5,.5,.55,.2,0,M.dark,fk);[-.15,.15].forEach(z=>box(.5,.04,.08,.85,.25,z,M.steelD,fk));crate(fk,.85,.29,0,.45,.35,.45);
      [[-.3,.32],[.3,.32],[-.3,-.32],[.3,-.32]].forEach(([x,z])=>{const w=add(new T.CylinderGeometry(.16,.16,.1,10),M.dark,x,.16,z,fk);w.rotation.x=Math.PI/2});
      return{anim(dt,t){fk.position.set(Math.sin(t*.3)*2.2,B,1.85);fk.rotation.y=Math.cos(t*.3)>0?0:Math.PI}}},
    // terminal du port : bâtiment et vigie, silo et sa galerie, hangar, conteneurs, mâts d'éclairage
    port(g,b){slab(g,22,5,M.concL);const B=.16;
      tbox(3.4,4.3,3.3,-8.3,B,.05,M.cladG,g,3);box(3.55,.25,3.45,-8.3,B+4.3,.05,M.roof,g);winX(g,-8.3,B+2.6,1.72,3,.6);winX(g,-8.3,B+1.2,1.72,1.4,.6);box(.9,2,.06,-9.4,B,1.72,M.dark,g);
      
      cyl(1.6,7.2,-4.8,B,0,M.steel,g,24);add(new T.ConeGeometry(1.6,1,24),M.steel,-4.8,B+7.7,0,g);for(let y=1.4;y<7;y+=1.4)cyl(1.64,.08,-4.8,B+y,0,M.steelD,g,24);ladder(g,-3.15,0,B,B+7.2,0);
      const a=new T.Vector3(-4.8,7.6,0),c=new T.Vector3(0,9.4,2.6),d=c.clone().sub(a),gal=new T.Group();gal.position.copy(a);gal.rotation.set(0,-Math.atan2(d.z,d.x),Math.atan2(d.y,Math.hypot(d.x,d.z)),'YZX');g.add(gal);
      const L=d.length();tbox(L,1.2,1.2,L/2,-.6,0,M.cladL,gal,2);box(L,.12,1.4,L/2,.6,0,M.roof,gal);
      [[-2.6,.2],[-1,1.6]].forEach(([x,z])=>box(.3,8.6,.3,x,.1,z,M.steelD,g));
      tbox(2.8,3.6,3.3,1.1,B,.15,M.cladL,g,3);sawRoof(g,-.3,-1.5,2.8,3.3,B+3.6,2,.8);box(1.4,2.4,.08,1.1,B,1.84,M.door,g);
      ctn(g,5.4,B,-.6,M.red);ctn(g,5.4,B,1.25,M.green);ctn(g,5.5,B+1.62,-.6,M.blue);crate(g,8.6,B,.3,1.0,.8,.9);crate(g,8.6,B+.8,.3,.8,.5,.7,M.blue);
      lamp(g,9.9,-1.8,8.5);lamp(g,-6.1,2.1,8.5);
      return{}},
  };
  function ctn(par,x,y,z,m){const c=new T.Group();c.position.set(x,y,z);par.add(c);tbox(4,1.6,1.6,0,0,0,m,c,1);for(let i=-1.8;i<=1.81;i+=.3)box(.04,1.52,1.63,i,.04,0,m,c);box(.05,1.45,1.45,2.0,.07,0,M.steelD,c);return c}
  function roof2r(par){obox([-2.05,2.5,0],[-1.05,3.0,0],4.0,.08,M.roof,par);obox([-.05,2.5,0],[-1.05,3.0,0],4.0,.08,M.roof,par)}
  function roof2z(par,x0,x1,z0,z1,y0,y1){const xc=(x0+x1)/2,zc=(z0+z1)/2,w=x1-x0+.3;obox([xc,y0,z0-.15],[xc,y1,zc],w,.08,M.roof,par);obox([xc,y0,z1+.15],[xc,y1,zc],w,.08,M.roof,par)}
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
    for(const b of S.b){if(isNode(b)||b.k==='pole'||b.k==='depot'||b.k==='port'||b.k==='house')continue;const c=ctr(b),hh={drill:8.5,saw:3.6,fishery:3.2,smelter:8,wire:3.8,press:7,asm:5,gen:7,stock:4.2,market:4}[b.k]||4;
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
