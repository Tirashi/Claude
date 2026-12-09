/* ---------- rendu 3D (maquette 8) : le diorama de la maquette 7, en lumière de jour, construit au fil de la partie ---------- */
// Repères : case (x, y) de la simulation = carré [x, x+1] × [z = y, y+1] du monde. Une machine est construite dans son repère local
// (centre de l'empreinte, sortie vers +x), puis tournée de -d × 90°.
const NEEDS=b=>{const i=recipe(b).inp;return i?Object.entries(i).map(([r,n])=>[r,n*4]):[]};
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
  c.restore()}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

function R3D(){
  const T=THREE;
  const ren=new T.WebGLRenderer({antialias:true,alpha:true});ren.setClearColor(0,0);ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
  const el=ren.domElement;$('#scene').appendChild(el);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,1,1600);
  scene.fog=new T.Fog(0xbfd4e6,170,470);
  const C=h=>new T.Color(h).convertSRGBToLinear();
  const hemi=new T.HemisphereLight(0xd4e6ff,0x6a5a40,.95);scene.add(hemi);
  const sun=new T.DirectionalLight(0xfff1dc,2.6);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0003;sun.shadow.normalBias=.03;sun.shadow.camera.near=10;sun.shadow.camera.far=500;scene.add(sun,sun.target);
  const world=new T.Group();scene.add(world);
  function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
  const TX={
    clad:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#d9d9d9';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=8){x.fillStyle='#efefef';x.fillRect(i,0,3,h);x.fillStyle='#b0b0b0';x.fillRect(i+3,0,1,h)}for(let k=0;k<26;k++){x.fillStyle='rgba(60,50,40,.05)';x.fillRect(Math.random()*w,Math.random()*h*.5,2+Math.random()*5,h)}}),
    roof:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#cfcfcf';x.fillRect(0,0,w,h);for(let i=0;i<h;i+=6){x.fillStyle='#e6e6e6';x.fillRect(0,i,w,2);x.fillStyle='#a8a8a8';x.fillRect(0,i+2,w,1)}}),
    conc:canvasTex(256,256,(x,w,h)=>{x.fillStyle='#d8d8d8';x.fillRect(0,0,w,h);for(let k=0;k<2400;k++){const v=180+Math.random()*70|0;x.fillStyle=`rgba(${v},${v},${v},.35)`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=2;x.strokeRect(0,0,w,h);for(let k=0;k<6;k++){x.fillStyle='rgba(80,70,60,.06)';x.beginPath();x.arc(Math.random()*w,Math.random()*h,20+Math.random()*40,0,7);x.fill()}}),
    rust:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#7a5a44';x.fillRect(0,0,w,h);for(let k=0;k<180;k++){const c=['#8f5a36','#6a4632','#a56a3e','#5a4a40','#7d6a5c'][k%5];x.fillStyle=c;x.globalAlpha=.35;x.beginPath();x.arc(Math.random()*w,Math.random()*h,3+Math.random()*12,0,7);x.fill()}x.globalAlpha=1;for(let i=0;i<w;i+=16){x.fillStyle='rgba(0,0,0,.15)';x.fillRect(i,0,1,h)}}),
    belt:canvasTex(64,64,(x,w,h)=>{x.fillStyle='#23262a';x.fillRect(0,0,w,h);x.fillStyle='#2e3237';for(let i=0;i<w;i+=8)x.fillRect(i,0,3,h);x.strokeStyle='rgba(230,180,70,.45)';x.lineWidth=5;x.beginPath();x.moveTo(22,14);x.lineTo(42,32);x.lineTo(22,50);x.stroke()}),
  };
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
  function paintBase(){const g=terrCv.getContext('2d'),im=g.createImageData(terrCv.width,terrCv.height),Dd=im.data;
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
  for(let x=X0+.5;x<X1;x+=1.25)for(let z=Z0+.5;z<Z1;z+=1.25){const px=x+(hash(x,z)-.5)*1,pz=z+(hash(z,x)-.5)*1;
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

  /* ---- modèles des bâtiments (repère local : centre de l'empreinte, sortie vers +x) ---- */
  const ORECOL={fer:'#9c4c2a',charbon:'#26292e',cuivre:'#b8743e'};
  function slab(g,w,h,m=M.conc){const s=tbox(w-.12,.16,h-.12,0,0,0,m,g,4);s.castShadow=false;return s}
  function chute(g,k){const w=K[k].w,o=outOff(k);box(.9,.12,.9,w/2-.2,.55,o,M.steelD,g);box(.7,.5,.12,w/2-.2,.6,o-.4,M.steelD,g);box(.7,.5,.12,w/2-.2,.6,o+.4,M.steelD,g);box(.35,.6,.35,w/2-.55,0,o,M.yellow,g)}
  function sawRoof(par,x0,z0,w,d,y,n,hh=1.2){const tw=w/n,s=new T.Shape();s.moveTo(0,0);s.lineTo(tw,0);s.lineTo(tw,hh);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});
    for(let i=0;i<n;i++){add(g,M.roof,x0+i*tw,y,z0,par);box(.06,hh*.8,d*.98,x0+(i+1)*tw-.04,y+.05,z0+d/2,M.glass,par)}}
  const MODEL={
    drill(g,b){slab(g,4,4);const res=b.res||'fer';
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,c])=>beam([a*1.35,.15,c*1.35],[a*.32,6.3,c*.32],.11,M.yellow,g,6));
      for(const y of[2.2,4.2])[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].forEach(([a,c,e,f])=>{const s=1.35-(1.35-.32)*y/6.3;beam([a*s,y,c*s],[e*s,y,f*s],.05,M.yellow,g,5)});
      box(1.3,.2,1.3,0,6.1,0,M.yellow,g);box(.8,.7,.9,0,6.3,0,M.steelD,g);const wh=new T.Group();wh.position.set(0,6.65,0);g.add(wh);[-.52,.52].forEach(z=>{const w=add(new T.TorusGeometry(.42,.07,6,18),M.steel,0,0,z,wh);[0,1,2].forEach(i=>{const sp=box(.05,.8,.05,0,-.4,z,M.steel,wh);sp.rotation.z=i*Math.PI/3})});const rod=cyl(.16,6,0,.2,0,M.dark,g,8);
      tbox(1.6,1.6,1.4,-1.1,.16,-1.1,M.cladG,g,2);box(1.7,.12,1.5,-1.1,1.76,-1.1,M.roof,g);
      const hp=add(new T.ConeGeometry(.75,.8,10),mat(ORECOL[res],{roughness:.95}),1.25,.55,outOff('drill'),g);chute(g,'drill');
      return{anim(dt,t){if(b.work){wh.rotation.z+=dt*3;rod.rotation.y+=dt*6}},em:[{p:[0,.6,0],rate:.5,s0:.6,s1:2.6,vy:.8,life:2.6,dust:1}]}},
    saw(g,b){slab(g,4,4,M.concD);[[-1.7,-1.6],[.3,-1.6],[-1.7,1.6],[.3,1.6]].forEach(([x,z])=>box(.18,2.6,.18,x,.1,z,M.steelD,g));box(2.4,.14,3.7,-.7,2.7,0,M.roof,g);
      const lg=new T.CylinderGeometry(.22,.22,3,8);lg.rotateX(Math.PI/2);for(let i=0;i<9;i++)add(lg,i%3?M.wood:M.brown,-1.4+(i%3)*.46,.36+Math.floor(i/3)*.4,0,g);
      box(1.2,.8,1.2,1.1,.1,-1.2,M.yellow,g);const jib=new T.Group();jib.position.set(1.1,1.4,-1.2);g.add(jib);box(.24,1.6,.24,0,0,0,M.yellow,jib);box(2.4,.18,.18,.9,1.5,0,M.yellow,jib);const hook=box(.05,.9,.05,1.9,.6,0,M.dark,jib);
      const lg2=new T.CylinderGeometry(.2,.2,2.4,8);lg2.rotateZ(Math.PI/2);for(let i=0;i<3;i++)add(lg2,M.woodL,1,.32+i*.32,1.2-i*.1,g);chute(g,'saw');
      return{anim(dt,t){if(b.work)jib.rotation.y=Math.sin(t*.7+b.id)*1.2}}},
    fishery(g,b){slab(g,4,4,M.concL);tbox(2.6,2.4,2.2,-.6,.1,-.7,M.cladB,g,2);const r=box(2.9,.18,2.5,-.6,2.5,-.7,M.white,g);cyl(.22,1.4,-1.5,2.5,-1.3,M.steelD,g,8);
      for(let i=0;i<4;i++)box(.55,.4,.45,.3+(i%2)*.6,.1,.8+Math.floor(i/2)*.5,i%3?M.white:M.blue,g);
      [[-1.6,.6],[-1.6,1.7]].forEach(([x,z])=>{box(.08,1.4,.08,x,.1,z,M.wood,g);box(.08,1.4,.08,x+1.2,.1,z,M.wood,g)});const net=box(1.2,.9,.04,-1,.6,1.15,mat('#4a5a50',{roughness:1,transparent:true,opacity:.85}),g);chute(g,'fishery');
      return{em:[{p:[-1.5,4,-1.3],rate:.6,s0:.4,s1:2,vy:1.2,life:4}]}},
    smelter(g,b){slab(g,5,5,M.concD);tbox(3.4,1.6,3.4,-.3,.1,0,M.rust,g,2);cyl(1.3,1.2,-.3,1.7,0,M.rustD,g,20);const dm=add(SPH,M.steelD,-.3,2.9,0,g);dm.scale.set(1.3,.5,1.3);
      [-.5,0,.5].forEach(dx=>cyl(.16,2.6,-.3+dx,2.9,0,M.dark,g,8));box(.3,5,.3,-2.1,.1,-1.6,M.yellow,g);box(.3,5,.3,-2.1,.1,1.6,M.yellow,g);box(.35,.35,3.6,-2.1,5,0,M.yellow,g);box(2,.3,.3,-1.2,4.6,0,M.yellow,g);
      pipe([[.6,3.2,-.8],[1.6,4.5,-.8],[1.6,4.5,-2.2]],.36,M.brown,g);const pour=box(1.1,.4,.8,1.2,.15,outOff('smelter')+.9,M.hot,g);
      const gl=glow(g,-.3,3.1,0,2.4,0xff9a3a),gl2=glow(g,1.2,.8,outOff('smelter')+.9,2,0xff7020);chute(g,'smelter');
      return{anim(dt,t){const on=b.work;gl.visible=gl2.visible=on;pour.material=on?M.hot:M.rustD;if(on)gl.material.opacity=.45+.2*Math.sin(t*9+b.id)},em:[{p:[-.3,5.6,0],rate:.7,s0:.6,s1:3,vy:1.5,life:4.5,dark:.3}]}},
    wire(g,b){slab(g,5,5);tbox(4.6,3,3,-.1,.1,-.8,M.cladL,g,3);sawRoof(g,-2.4,-2.3,4.6,3,3.1,3,1);
      const sp=[];const spG=new T.CylinderGeometry(.42,.42,.5,16);spG.rotateX(Math.PI/2);for(let i=0;i<4;i++){const s=add(spG,M.copper,-1.6+i*.9,.6,1.5,g);sp.push(s);[-.27,.27].forEach(o=>{const e=add(new T.CylinderGeometry(.52,.52,.06,16),M.dark,-1.6+i*.9,.6,1.5+o,g);e.rotation.x=Math.PI/2})}
      chute(g,'wire');return{anim(dt){if(b.work)sp.forEach(s=>s.rotation.z+=dt*4)}}},
    press(g,b){slab(g,6,5);tbox(5,3.6,3.6,-.4,.1,-.5,M.cladB,g,3);box(5.2,.25,3.8,-.4,3.7,-.5,M.roof,g);box(1.6,2.6,1.6,-.4,3.9,-.5,M.steelD,g);box(2,.3,.5,-.4,6.5,-.5,M.yellow,g);
      const ram=box(.9,1.2,.9,-.4,2.2,1.8,M.steel,g);box(2.2,.3,1.2,-.4,3.1,1.8,M.yellow,g);[-1.3,.5].forEach(x=>box(.25,3.2,.25,x,.1,1.8,M.yellow,g));box(1.8,.5,1.1,-.4,.1,1.8,M.steelD,g);
      for(let i=0;i<5;i++)box(1.1,.07,.8,1.9,.2+i*.08,1.6,M.steel,g);chute(g,'press');
      return{anim(dt,t){ram.position.y=b.work?1.9+Math.abs(Math.sin(t*3.2+b.id))*.9:2.6}}},
    gen(g,b){slab(g,6,6,M.concD);tbox(2.8,6,3.4,-1.4,.1,-.9,M.cladR,g,3);box(3,.3,3.6,-1.4,6.1,-.9,M.roof,g);tbox(2.6,3.6,4.6,1.5,.1,-.4,M.cladB,g,3);box(2.8,.25,4.8,1.5,3.7,-.4,M.roof,g);
      box(2.5,.6,.06,1.5,2.4,1.92,M.glass,g);const cx=-1.6,cz=1.9;cyl(.65,15,cx,.1,cz,M.concL,g,20,.62);cyl(.44,.9,cx,12.4,cz,M.red,g,20);cyl(.42,.9,cx,14,cz,M.red,g,20);
      tbox(1.6,1.8,1.6,.3,.1,2,M.rust,g,2);add(new T.ConeGeometry(.9,1,4),M.rustD,.3,2.4,2,g).rotation.y=Math.PI/4;pipe([[-.2,5,-.9],[1.2,5,-.9],[1.2,3.8,-.9]],.25,M.pipeY,g);
      [[2.4,1.8],[2.4,-2.4]].forEach(([x,z])=>{box(.9,1.3,.9,x,.1,z,M.green,g);cyl(.12,.6,x,1.4,z,M.white,g,8)});
      const red=glow(g,cx,15.4,cz,1.1,0xff2a1a);
      return{anim(dt,t){red.material.opacity=.4+.4*(Math.sin(t*2.4)>0)},em:[{p:[cx,15.1,cz],rate:2.4,s0:.9,s1:5,vy:2,life:7,dark:.25},{p:[1.5,4,-.4],rate:.8,s0:.6,s1:2.6,vy:1.4,life:3}]}},
    pole(g,b){const h=8,L=[[-1,-1],[1,-1],[1,1],[-1,1]];L.forEach(([a,c])=>beam([a*.42,0,c*.42],[a*.12,h,c*.12],.05,M.steel,g,5));
      for(let y=1.6;y<h;y+=1.6){const s=.42-(.3)*y/h;L.forEach(([a,c],i)=>{const[e,f]=L[(i+1)%4];beam([a*s,y-1.6,c*s],[e*(s-.06),y,f*(s-.06)],.025,M.steel,g,4)})}
      [[h-.6,1.6],[h-1.8,1.2]].forEach(([y,w])=>{box(.12,.12,w*2,0,y,0,M.steel,g);[-1,1].forEach(s=>cyl(.07,.35,0,y-.35,s*w*.9,M.white,g,6))});box(.9,.12,.9,0,0,0,M.concD,g)},
    stock(g,b){slab(g,3,3);const r=1.3,h=4.6;add(new T.CylinderGeometry(r,r,h,28,1,true),new T.MeshStandardMaterial({color:C('#5a6067'),roughness:.55,metalness:.5,side:T.DoubleSide}),0,h/2+.15,0,g);
      for(let y=1;y<h;y+=1.1)cyl(r+.04,.1,0,y,0,M.steelD,g);cyl(r+.08,.22,0,h,0,M.steel,g);const heap=add(new T.ConeGeometry(r*.95,.9,28),mat('#888',{roughness:.9}),0,.6,0,g);box(.3,h+.3,.3,r+.15,0,0,M.steelD,g);chute(g,'stock');
      return{anim(){const f=b.n/K.stock.cap;heap.visible=f>0;heap.position.y=.6+f*(h-1);if(b.res){const c=ORECOL[b.res]||{bois:'#a87a44',lingot:'#a4adb6',lcuivre:'#c8703a',plaque:'#c0c8d0',fil:'#c8692e',poisson:'#8fb8d0'}[b.res];if(heap.userData.c!==c){heap.userData.c=c;heap.material=mat(c,{roughness:.9})}}}}},
    house(g,b){const cols=['#a05a44','#c9b896','#9d9b96','#b07a5a','#d2c7b0'],fl=2+(b.id%2),hgt=fl*3;slab(g,6,5,mat('#70746f',{roughness:.95,map:TX.conc}));
      const m=new T.MeshStandardMaterial({color:C(cols[b.id%5]),map:winMap,roughness:.8});tbox(5.4,hgt,4.2,0,.1,0,m,g,12);box(5.65,.5,4.45,0,hgt+.1,0,M.concD,g);box(4.8,.12,3.6,0,hgt+.5,0,M.dark,g);
      for(let i=0;i<2;i++)box(.9,.7,.9,-1.3+i*2.6,hgt+.55,(hash(b.id,i)-.5)*1.4,M.steel,g);box(1.4,2.2,.15,0,.1,2.15,M.dark,g);box(1.8,.12,.8,0,2.4,2.4,M.concD,g);
      return{em:[{p:[1.3,hgt+1.3,0],rate:.5,s0:.4,s1:1.6,vy:1,life:3.5,heat:1}]}},
    depot(g,b){slab(g,8,8,mat('#8f8e88',{roughness:.95,map:TX.conc}));tbox(7.2,5.2,5,0,.1,-1.2,M.cladL,g,4);box(7.5,.3,5.3,0,5.3,-1.2,M.roof,g);for(let i=0;i<3;i++)box(1,.6,1,-2.5+i*2.5,5.6,-1.2,M.steel,g);
      [-2.4,0,2.4].forEach(x=>{box(1.8,3,.1,x,.1,1.32,M.steelD,g)});[-3.65,3.65].forEach(x=>box(.1,3,2.2,x,.1,-1.2,M.steelD,g));box(2.2,3,.1,0,.1,-3.72,M.steelD,g);
      for(let i=0;i<10;i++){const x=-3.2+(i%5)*1.5,z=2.4+Math.floor(i/5)*1.2;box(1.1,.7+(i%3)*.35,.9,x,.1,z,[M.woodL,M.blue,M.wood,M.green][i%4],g)}
      const fk=new T.Group();g.add(fk);box(.7,.6,1.1,0,.2,0,M.yellow,fk);box(.08,1.4,.6,0,.2,.6,M.dark,fk);
      return{anim(dt,t){fk.position.set(Math.sin(t*.3)*2.6,0,1.9);fk.rotation.y=Math.cos(t*.3)>0?0:Math.PI}}},
    port(g,b){slab(g,22,5,M.concL);
      tbox(4,4.4,3.4,-8.6,.1,-.4,M.cladG,g,3);box(4.2,.25,3.6,-8.6,4.5,-.4,M.roof,g);cyl(1.6,7.2,-4.8,.1,-.4,M.steel,g,24);add(new T.ConeGeometry(1.6,1,24),M.steel,-4.8,7.8,-.4,g);
      for(let y=1.4;y<7;y+=1.4)cyl(1.64,.08,-4.8,y,-.4,M.steelD,g,24);box(.3,.3,5,-6.5,.1,1.8,M.yellow,g);
      // galerie couverte : du silo au chargeur central
      const a=new T.Vector3(-4.8,7.6,-.4),c=new T.Vector3(0,9.4,2.6),d=c.clone().sub(a),gal=new T.Group();gal.position.copy(a);gal.rotation.set(0,-Math.atan2(d.z,d.x),Math.atan2(d.y,Math.hypot(d.x,d.z)),'YZX');g.add(gal);
      const L=d.length();tbox(L,1.2,1.2,L/2,-.6,0,M.cladL,gal,2);box(L,.12,1.4,L/2,.6,0,M.roof,gal);
      [[-2.6,-.4],[-1,1.4]].forEach(([x,z])=>box(.3,8.6,.3,x,.1,z,M.steelD,g));
      return{}},
  };
  /* ---- bâtiments posés : création, suppression, animation ---- */
  const BR=new Map();let bVer=-1;
  function mkBuilding(b){const g=new T.Group(),c=ctr(b);g.position.set(c.x,0,c.y);g.rotation.y=-b.d*Math.PI/2;world.add(g);
    const r=MODEL[b.k]?MODEL[b.k](g,b)||{}:{};g.updateMatrixWorld(true);
    const em=(r.em||[]).map(e=>{const p=new T.Vector3(...e.p);g.localToWorld(p);return Object.assign({x:p.x,y:p.y,z:p.z,acc:Math.random(),b},e)});EMIT.push(...em);
    return{g,anim:r.anim,em}}
  function syncBuildings(){const seen=new Set();
    for(const b of S.b){if(b.k==='belt')continue;seen.add(b.id);if(!BR.has(b.id))BR.set(b.id,mkBuilding(b))}
    for(const[id,o]of BR)if(!seen.has(id)){world.remove(o.g);o.g.traverse(m=>{if(m.geometry&&m.geometry!==BX&&m.geometry!==SPH&&!Object.values(CY).includes(m.geometry))m.geometry.dispose()});EMIT=EMIT.filter(e=>!o.em.includes(e));BR.delete(id)}}

  /* ---- tapis : demi-tronçons en instances (entrée → centre, centre → sortie), pilotis une case sur deux ---- */
  const BH=.78;
  const halfG=(u0)=>{const g=new T.BoxGeometry(.5,.04,.74),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,u0+uv.getX(i)*.5);return g};
  const BP={frame:[BX,M.steelD],topIn:[halfG(0),M.belt],topOut:[halfG(.5),M.belt],rail:[BX,M.railL],leg:[BX,M.steelD]};
  const BI={};let bCap=0;
  function ensureBelts(n){if(n<=bCap)return;bCap=Math.max(256,n*2);for(const k in BP){if(BI[k])world.remove(BI[k]);const per=k==='rail'?4:k==='leg'?2:k==='frame'?2:1;const im=new T.InstancedMesh(BP[k][0],BP[k][1],bCap*per);im.castShadow=k!=='topIn'&&k!=='topOut';im.receiveShadow=true;im.frustumCulled=false;im.count=0;world.add(im);BI[k]=im}}
  function buildBelts(){const L=S.b.filter(b=>b.k==='belt');ensureBelts(L.length);const o=new T.Object3D(),n={};for(const k in BP)n[k]=0;
    const put=(k,x,y,z,ry,sx,sy,sz)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(sx,sy,sz);o.updateMatrix();BI[k].setMatrixAt(n[k]++,o.matrix)};
    for(const b of L){const sh=beltShape(b),din=(b.d+sh.rel)%4,cx=b.x+.5,cz=b.y+.5;
      for(const[half,dir]of[['In',din],['Out',b.d]]){const s=half==='In'?-1:1,px=cx+D[dir][0]*.25*s,pz=cz+D[dir][1]*.25*s,ry=-dir*Math.PI/2,lx=D[dir][1],lz=-D[dir][0];
        const ext=half==='In'&&sh.rel?.05:0;
        put('frame',px,BH-.26,pz,ry,.5+ext,.22,.92);put('top'+half,px,BH-.02,pz,ry,1,1,1);
        for(const sd of[-1,1])put('rail',px+lx*.43*sd*-1,BH+.01,pz+lz*.43*sd*-1,ry,.5,.09,.07)}
      if((b.x+b.y)%2===0){const ax=D[b.d][1],az=-D[b.d][0];for(const sd of[-1,1])put('leg',cx+ax*.36*sd,(BH-.37)/2,cz+az*.36*sd,0,.12,BH-.37,.12)}}
    for(const k in BI){BI[k].count=n[k];BI[k].instanceMatrix.needsUpdate=true}}
  // marchandises
  const RG={fer:new T.DodecahedronGeometry(.2),cuivre:new T.DodecahedronGeometry(.2),charbon:new T.DodecahedronGeometry(.2),bois:(()=>{const g=new T.CylinderGeometry(.13,.13,.62,7);g.rotateZ(Math.PI/2);return g})(),
    lingot:new T.BoxGeometry(.5,.16,.26),lcuivre:new T.BoxGeometry(.5,.16,.26),plaque:new T.BoxGeometry(.56,.08,.46),fil:(()=>{const g=new T.CylinderGeometry(.2,.2,.32,12);g.rotateX(Math.PI/2);return g})(),poisson:new T.SphereGeometry(.2,8,6)};
  const RM={fer:mat('#a5532e',{roughness:.9}),cuivre:mat('#b8743e',{roughness:.6,metalness:.3}),charbon:mat('#25282d',{roughness:.4,metalness:.3}),bois:mat('#a87a44',{roughness:.9}),lingot:mat('#b8c2cc',{roughness:.35,metalness:.8}),
    lcuivre:mat('#d98a4a',{roughness:.3,metalness:.8}),plaque:mat('#c6ced6',{roughness:.3,metalness:.8}),fil:M.copper,poisson:mat('#8fb8d0',{roughness:.4,metalness:.2})};
  const IT={};for(const k in RG){IT[k]=new T.InstancedMesh(RG[k],RM[k],3000);IT[k].castShadow=true;IT[k].frustumCulled=false;IT[k].count=0;world.add(IT[k])}
  if(IT.poisson)IT.poisson.geometry.scale(1.5,.6,.8);

  /* ---- port : chargeurs et extras selon le niveau, navire ---- */
  let portG=null,portTier=0,LOADERS=[],SHIP=null,shipTier=0;
  function loader(x){const g=new T.Group();g.position.set(x,0,0);portG.add(g);const z0=QZ-1.6,z1=QZ-.3;
    [[-2,z0],[2,z0],[-2,z1],[2,z1]].forEach(([a,z])=>box(.4,7,.4,a,0,z,M.yellow,g));box(5,1,2.2,0,7,(z0+z1)/2,M.yellow,g);tbox(2.2,2,2,-1,8,(z0+z1)/2,M.cladL,g,2);
    beam([1.4,8,z0],[1.4,13,(z0+z1)/2],.16,M.yellow,g);beam([1.4,8,z1],[1.4,13,(z0+z1)/2],.16,M.yellow,g);
    box(1,1,12,0,8.6,QZ+5,M.yellow,g);beam([1.4,13,(z0+z1)/2],[0,9.6,QZ+11],.05,M.dark,g);const tr=new T.Group();g.add(tr);box(1.3,.8,1.3,0,7.8,0,M.steelD,tr);box(.6,3.6,.6,0,4.2,0,M.steelD,tr);tr.position.z=QZ+6;g.userData.tr=tr;return g}
  function buildPort(){if(portG)world.remove(portG);portG=new T.Group();world.add(portG);LOADERS=[];const t=S.tier;
    LOADERS.push(loader(DOCK));if(t>=2)LOADERS.push(loader(DOCK-9));if(t>=3)LOADERS.push(loader(DOCK+9));
    const p=S.b.find(b=>b.k==='port'),px=p.x,pz=p.y;// coin du terminal
    if(t>=2){tbox(6.4,5,3.6,px+15.2,.1,pz+2.4,M.cladB,portG,3);box(6.6,.25,3.8,px+15.2,5.1,pz+2.4,M.roof,portG);box(2.4,3,.1,px+15.2,.1,pz+4.25,M.steelD,portG)}
    if(t>=3){[[px+20.2,pz+1.3],[px+20.2,pz+3.7]].forEach(([x,z])=>{cyl(1.05,3.4,x,.1,z,M.tank,portG,24);add(SPH,M.tank,x,3.5,z,portG).scale.set(1.05,.4,1.05);cyl(1.08,.06,x,1.8,z,M.steel,portG,24)})}
    if(t>=4){const gx=QX0+5;[[-3,QZ-1.6],[3,QZ-1.6]].forEach(([a,z])=>{box(.6,11,.6,gx+a,0,z,M.blue,portG);box(.6,11,.6,gx+a,0,z+1.2,M.blue,portG)});box(7,1,1.8,gx,11,QZ-1,M.blue,portG);box(1.2,1.4,16,gx,11.8,QZ+5,M.blue,portG);
      for(let i=0;i<12;i++){const c=['#b23a2b','#2f6ea6','#e2ad2b','#4f7f63','#d8682a'][i%5];box(2.4,1.1,1,QX0+1.5+(i%6)*.0+Math.floor(i/6)*2.6,.1+(i%3)*1.1,QZ-1.2-((i>>1)%2)*.0,mat(c,{roughness:.6,map:TX.clad}),portG)}}
    portTier=t}
  function hullGeo(L,B,h,bow){const s=new T.Shape(),l=L/2,b=B/2;s.moveTo(-l,-b*.82);s.quadraticCurveTo(-l,-b,-l+1.2,-b);s.lineTo(l-bow,-b);s.quadraticCurveTo(l-.4,-b*.88,l,0);s.quadraticCurveTo(l-.4,b*.88,l-bow,b);s.lineTo(-l+1.2,b);s.quadraticCurveTo(-l,b,-l,b*.82);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:10});g.rotateX(-Math.PI/2);return g}
  const SHIPS=[[26,6,4],[34,7,5],[44,8,6],[54,9,7]];
  function buildShip(){if(SHIP)scene.remove(SHIP.g);const[L,B,nh]=SHIPS[S.tier-1],g=new T.Group();scene.add(g);const k=B/9;
    add(hullGeo(L,B,6.6*k,L*.18),M.hull,0,SEA-2.6*k,0,g);add(hullGeo(L*1.004,B*1.01,2.95*k,L*.18),M.hullR,0,SEA-2.65*k,0,g);box(L-1,.12,.18,0,SEA+.3,B/2+.02,M.white,g);
    box(L-6,.25,B-.5,0,SEA+3.9*k,0,M.deck,g);const dy=SEA+4*k+.1;const heaps=[];
    for(let i=0;i<nh;i++){const hx=-L/2+9*k+3+i*(L*.72/nh);box(L*.72/nh-1,.6,B*.7,hx,dy,0,M.steelD,g);const hp=add(new T.ConeGeometry(B*.27,1.2,6),mat('#24272c',{roughness:.9}),hx,dy+.6,0,g);hp.scale.set(1,1,1.3);hp.visible=false;heaps.push(hp);
      const lid=box(L*.72/nh-.8,.45,B*.72,hx,dy+.6,0,M.hatch,g);hp.userData.lid=lid}
    const sx=-L/2+4*k+.8;[[6.4,8.4],[5.8,8],[5.2,7.6],[4.8,11]].forEach(([w,d],i)=>{if(i>=2+S.tier/2)return;box(w*k,2.4*k+.4,d*k,sx,dy+i*(2.4*k+.4),0,M.white,g);box(.06,.8,d*k*.9,sx+w*k/2+.03,dy+.8+i*(2.4*k+.4),0,M.glass,g)});
    box(2.2*k,3.8*k,2.6*k,sx-2.4*k,dy+5*k,0,M.blue,g);box(2.22*k,.7,2.62*k,sx-2.4*k,dy+5*k+3.8*k-.7,0,M.yellow,g);
    if(S.tier===2)[0,1].forEach(i=>{const hx=-L/2+13+i*11;cyl(.45,2.6,hx,dy,B/2-1.1,M.yellow,g,12);beam([hx,dy+2.4,B/2-1.1],[hx+5,dy+6,B/2-1.4],.2,M.yellow,g,8)});
    SHIP={g,heaps,L,B};shipTier=S.tier}
  function shipPose(){const sh=S.ship,zD=QZ+SHIP.B/2+.7,A=[DOCK+120,170],C2=[DOCK+38,zD+1],Dk=[DOCK,zD],C3=[DOCK-48,zD+1],E=[DOCK-140,170];
    const bez=(a,c,d,f)=>[(1-f)*(1-f)*a[0]+2*(1-f)*f*c[0]+f*f*d[0],(1-f)*(1-f)*a[1]+2*(1-f)*f*c[1]+f*f*d[1]];
    let f,p,q,vis=true;if(sh.state==='arrive'){f=smooth(Math.min(1,sh.t/16));p=bez(A,C2,Dk,f);q=bez(A,C2,Dk,Math.min(1,f+.01));if(f>=.995)q=[p[0]-1,p[1]]}
    else if(sh.state==='part'){f=smooth(Math.min(1,sh.t/16));p=bez(Dk,C3,E,f);q=bez(Dk,C3,E,Math.min(1,f+.01));if(f<=.005)q=[p[0]-1,p[1]]}
    else if(sh.state==='attente'){vis=false;p=A;q=A}else{p=Dk;q=[Dk[0]-1,Dk[1]]}
    SHIP.g.visible=vis;SHIP.g.position.set(p[0],0,p[1]);SHIP.g.rotation.y=-Math.atan2(q[1]-p[1],q[0]-p[0])}

  /* ---- électricité : fils et zones ---- */
  const wireM=new T.LineBasicMaterial({color:0x22262b});let wires=null;
  const zoneG=new T.CircleGeometry(1,48);zoneG.rotateX(-Math.PI/2);const zones=[];
  for(let i=0;i<60;i++){const z=new T.Mesh(zoneG,new T.MeshBasicMaterial({color:0xffd15c,transparent:true,opacity:.13,depthWrite:false,toneMapped:false,fog:false}));z.visible=false;z.renderOrder=4;scene.add(z);const e=new T.Mesh(new T.RingGeometry(.985,1,96),z.material.clone());e.rotation.x=-Math.PI/2;e.position.y=.01;e.material.opacity=.85;z.add(e);zones.push(z)}
  const topOf=n=>{const c=ctr(n);if(n.k==='pole')return[[c.x,7.4,c.y-1.45],[c.x,7.4,c.y+1.45]];const o=BR.get(n.id);const v=new T.Vector3(-1.4,6.3,-.9);if(o)o.g.localToWorld(v);return[[v.x,v.y,v.z],[v.x,v.y,v.z]]};
  function buildWires(){if(wires)world.remove(wires);wires=null;const pts=[];
    for(const[a,b]of S.links||[]){const A=topOf(a),B=topOf(b),c1=ctr(a),c2=ctr(b),dz=c2.y-c1.y,dx=c2.x-c1.x;
      for(let s=0;s<2;s++){const pa=A[s],pb=B[Math.abs(dx)>Math.abs(dz)?s:s];for(let i=0;i<10;i++){const p=f=>[pa[0]+(pb[0]-pa[0])*f,pa[1]+(pb[1]-pa[1])*f-Math.sin(f*Math.PI)*.8,pa[2]+(pb[2]-pa[2])*f];pts.push(...p(i/10),...p((i+1)/10))}}}
    if(pts.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));wires=new T.LineSegments(g,wireM);world.add(wires)}}

  /* ---- pictogrammes d'état et étiquettes de débit ---- */
  const icoTex={};function icoT(k){if(icoTex[k])return icoTex[k];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
    x.fillStyle=k==='ok'?'#2b6b3e':k==='wait'?'#b07a1a':'#b3352a';x.beginPath();x.arc(32,32,27,0,7);x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.strokeStyle='#fff';
    if(k==='pow'){x.beginPath();x.moveTo(36,12);x.lineTo(20,36);x.lineTo(31,36);x.lineTo(27,53);x.lineTo(44,28);x.lineTo(33,28);x.closePath();x.fill()}
    else if(k==='staff'){x.beginPath();x.arc(32,22,7,0,7);x.fill();x.beginPath();x.moveTo(19,50);x.quadraticCurveTo(32,26,45,50);x.fill()}
    else if(k==='block'){x.fillRect(19,29,26,7)}else{x.font='800 34px Outfit,system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('…',32,26)}
    return icoTex[k]=new T.CanvasTexture(c)}
  const ICS=[];for(let i=0;i<160;i++){const s=new T.Sprite(new T.SpriteMaterial({depthTest:false,transparent:true,fog:false}));s.visible=false;s.renderOrder=9;scene.add(s);ICS.push(s)}
  const LABS=new Map();
  function label(b){let L=LABS.get(b.id);if(!L){const c=document.createElement('canvas');c.width=256;c.height=96;const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true,fog:false}));sp.renderOrder=10;scene.add(sp);L={c,tx,sp,key:''};LABS.set(b.id,L)}return L}
  function drawLabel(L,b){const mk=MAKES(b),need=NEEDS(b),m=mOut(b),cad=cadence(b);
    const rate=b.k==='stock'?b.n+' / '+K.stock.cap:b.k==='gen'?'20 kW':(m===null?'—':Math.round(m))+' / '+Math.round(cad)+' par min';
    const key=[mk,b.staff,b.cov,need.map(([r])=>r+(b.inv[r]||0)).join(','),rate,b.work].join('|');if(key===L.key)return;L.key=key;
    const c=L.c.getContext('2d');c.clearRect(0,0,256,96);const w=Math.max(150,need.length*48+(mk?64:40)+24),x0=128-w/2;
    c.fillStyle='rgba(20,26,32,.88)';rr(c,x0,6,w,86,10);c.fill();c.strokeStyle=b.work?'rgba(242,180,49,.9)':'rgba(255,107,90,.8)';c.lineWidth=3;c.stroke();
    let x=x0+14;need.forEach(([r,max])=>{const n=b.inv[r]||0;iconRes(c,r,x+18,32,15);for(let i=0;i<max;i++){c.fillStyle=i<n?'#8fdc9a':'rgba(255,255,255,.18)';c.fillRect(x+2+i*(34/max),50,34/max-3,4)}x+=44});
    c.font='800 26px Outfit,system-ui';c.textAlign='center';c.textBaseline='middle';
    if(mk){if(need.length){c.fillStyle='#f2b431';c.fillText('→',x+10,32);x+=26}else x=128-18;iconRes(c,mk,x+18,32,17)}else if(b.k==='gen'){c.fillStyle='#f2b431';c.fillText('→ ⚡',x+28,32)}
    c.font='700 21px Outfit,system-ui';c.fillStyle=b.work?'#f2b431':'#ffb3a8';c.fillText(rate,128,74);L.tx.needsUpdate=true}

  /* ---- fantôme de construction, sélection, chemin du tutoriel ---- */
  const ghost=new T.Group(),gm=new T.MeshBasicMaterial({color:0x7cff9a,transparent:true,opacity:.34,depthWrite:false}),gb=add(BX,gm,0,0,0,ghost,false);
  const gl=new T.LineSegments(new T.EdgesGeometry(BX),new T.LineBasicMaterial({color:0x7cff9a}));ghost.add(gl);
  const arrow=add(new T.ConeGeometry(.42,.9,3),gm,0,0,0,ghost,false);arrow.rotation.z=-Math.PI/2;scene.add(ghost);ghost.visible=false;
  const selBox=new T.LineSegments(new T.EdgesGeometry(BX),new T.LineBasicMaterial({color:0xf2b431,depthTest:false,transparent:true}));selBox.renderOrder=8;scene.add(selBox);selBox.visible=false;
  const hovBox=new T.LineSegments(new T.EdgesGeometry(BX),new T.LineBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.6}));hovBox.renderOrder=8;scene.add(hovBox);hovBox.visible=false;
  const chevT=canvasTex(64,64,(x)=>{x.strokeStyle='#ffd15c';x.lineWidth=13;x.lineCap='round';x.beginPath();x.moveTo(20,12);x.lineTo(42,32);x.lineTo(20,52);x.stroke()});
  const tutoM=new T.MeshBasicMaterial({map:chevT,transparent:true,depthWrite:false,toneMapped:false}),tutoI=new T.InstancedMesh(new T.PlaneGeometry(1.1,1.1).rotateX(-Math.PI/2),tutoM,TUTO.length);tutoI.renderOrder=3;tutoI.frustumCulled=false;
  {const o=new T.Object3D();TUTO.forEach(([x,y],i)=>{const n=TUTO[i+1]||[38,40],d=n[0]>x?0:1;o.position.set(x+.5,.09,y+.5);o.rotation.set(0,-d*Math.PI/2,0);o.updateMatrix();tutoI.setMatrixAt(i,o.matrix)})}world.add(tutoI);
  const tutoL=(()=>{const c=document.createElement('canvas');c.width=512;c.height=80;const x=c.getContext('2d');x.fillStyle='rgba(20,26,32,.9)';rr(x,4,4,504,72,12);x.fill();x.strokeStyle='#f2b431';x.lineWidth=3;x.stroke();x.fillStyle='#ffd15c';x.font='700 30px Outfit,system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('Amène ce charbon à la fonderie',256,42);
    const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true,fog:false}));sp.position.set(29,4,29);sp.scale.set(12,1.9,1);sp.renderOrder=10;scene.add(sp);return sp})();

  /* ---- caméra ---- */
  const cam={tx:38,tz:46,dist:135,yaw:.42,pitch:.86};
  function updCam(){const cp=Math.cos(cam.pitch);camera.position.set(cam.tx+Math.sin(cam.yaw)*cp*cam.dist,Math.sin(cam.pitch)*cam.dist,cam.tz+Math.cos(cam.yaw)*cp*cam.dist);camera.lookAt(cam.tx,0,cam.tz);
    const s=Math.max(50,cam.dist*.75);sun.position.set(cam.tx+.55*200,.8*200,cam.tz+.35*200);sun.target.position.set(cam.tx,0,cam.tz);Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s});sun.shadow.camera.updateProjectionMatrix()}
  function resize(){ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
  const ray=new T.Raycaster(),ndc=new T.Vector2(),gp=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
  function pick(cx,cy){if(cx<0)return null;ndc.set(cx/innerWidth*2-1,-cy/innerHeight*2+1);ray.setFromCamera(ndc,camera);return ray.ray.intersectPlane(gp,hit)?{x:hit.x,y:hit.z}:null}
  function project(x,y,z){const v=new T.Vector3(x,y,z).project(camera);return{x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}}

  /* ---- boucle de rendu ---- */
  const dmy=new T.Object3D();let mapv=-1,tierV=-1,linkKey='';const SNOWC=C('#f2f5f8');
  function draw(dt,t){
    if(S.mapv!==mapv){mapv=S.mapv;buildGrid();if(S.col)paintBase();terrTex.needsUpdate=true}
    if(S.ver!==bVer){bVer=S.ver;syncBuildings();buildBelts();buildRocks()}
    if(S.tier!==tierV){tierV=S.tier;buildPort();buildShip()}
    const lk=(S.links||[]).map(([a,b])=>a.id+'-'+b.id).join(',')+':'+BR.size;if(lk!==linkKey){linkKey=lk;buildWires()}
    updCam();
    // saisons : neige au sol, lumière plus froide l'hiver
    snowM.opacity=S.snow*.9;foamM.opacity=(.7+.15*Math.sin(t*.8))*(1-S.snow*.4);seaM.color.copy(C('#1d5566')).lerp(C('#4f7484'),S.snow*.6);
    hemi.intensity=.95-S.snow*.1;sun.color.copy(C('#fff1dc')).lerp(C('#e4ecff'),S.snow);scene.fog.color.copy(C('#bfd4e6')).lerp(C('#dfe7ee'),S.snow);document.body.dataset.s=S.snow>.5?'hiver':'';
    wn.offset.set(t*.012,t*.02);TX.belt.offset.x=-S.bphase;
    // marchandises sur les tapis
    const n={};for(const k in IT)n[k]=0;
    for(const b of S.b)if(b.k==='belt'&&b.item){const p=beltItemPos(b),im=IT[b.item];if(n[b.item]>=3000)continue;dmy.position.set(p.x,BH+.12,p.y);dmy.rotation.set(0,p.a+(ORE.includes(b.item)?b.x*1.3+b.y:0),0);dmy.updateMatrix();im.setMatrixAt(n[b.item]++,dmy.matrix)}
    for(const k in IT){IT[k].count=n[k];IT[k].instanceMatrix.needsUpdate=true}
    // machines
    for(const b of S.b){if(b.k==='belt')continue;const o=BR.get(b.id);if(o&&o.anim)o.anim(dt,t)}
    // chargeurs et navire
    const atQ=S.ship.state==='quai'||S.ship.state==='charge';
    LOADERS.forEach((g,i)=>{g.userData.tr.position.z=atQ?QZ+5+Math.sin(t*.4+i*2)*2:QZ+1.5});
    if(SHIP){shipPose();SHIP.g.position.y=Math.sin(t*.5)*.05;const L=LIVRAISONS[S.liv];let tot=0,got=0;if(L)for(const r in L.need){tot+=L.need[r];got+=Math.min(L.need[r],S.hold[r]||0)}
      const f=S.ship.state==='part'||S.ship.state==='charge'?1:tot?got/tot:0,r0=L?Object.keys(L.need)[0]:'lingot';
      SHIP.heaps.forEach((h,i)=>{const fi=clamp(f*SHIP.heaps.length-i);const open=atQ&&S.ship.state!=='charge';h.visible=open&&fi>0;h.scale.y=.2+fi;h.userData.lid.visible=!open;h.userData.lid.position.z=0;if(h.visible){const c=ORECOL[r0]||'#9aa3ab';if(h.userData.c!==c){h.userData.c=c;h.material=mat(c,{roughness:.8,metalness:.3})}}})}
    // vapeur et fumée
    for(const e of EMIT){const on=e.heat?true:e.b.work;if(!on)continue;const r=e.heat?e.rate*(.3+S.snow*1.4)*(S.sat.heat?1:0):e.rate;e.acc+=dt*r;
      while(e.acc>=1){e.acc--;const p=PUFFS.find(p=>p.a<=0);if(!p)break;p.a=1;p.e=e;p.s.visible=true;p.s.position.set(e.x+(Math.random()-.5)*.3,e.y,e.z+(Math.random()-.5)*.3);p.vx=.5+Math.random()*.5;
        const col=e.dust?'#b9a48a':'#f6f8fa';p.s.material.color.copy(new T.Color(col))}}
    for(const p of PUFFS)if(p.a>0){const e=p.e;p.a-=dt/e.life;const age=1-p.a,sz=e.s0+(e.s1-e.s0)*Math.sqrt(age);p.s.scale.set(sz,sz,1);p.s.position.y+=dt*e.vy*(1-age*.6);p.s.position.x+=dt*p.vx;
      p.s.material.opacity=Math.max(0,Math.min(age*5,1)*(1-age))*.75;const dk=e.dark||0;if(dk)p.s.material.color.setScalar(1-dk*(1-age*.5));if(p.a<=0)p.s.visible=false}
    // zones électriques
    const showE=S.ov==='e'||S.tool==='pole'||S.tool==='gen';let zi=0;
    if(showE&&S.nodes)for(const nd of S.nodes){if(zi>=zones.length)break;const z=zones[zi++],c=ctr(nd);z.visible=true;z.position.set(c.x,.08,c.y);const r=RCOV+(nd.k==='gen'?3:.5);z.scale.set(r,1,r);z.material.color.set(S.on.has(nd)?0xffd15c:0xff8a70);z.children[0].material.color.copy(z.material.color)}
    for(;zi<zones.length;zi++)zones[zi].visible=false;
    // pictogrammes et étiquettes
    let ii=0;const showR=S.ov==='r';const seen=new Set();
    for(const b of S.b){if(b.k==='belt'||b.k==='pole'||b.k==='depot'||b.k==='port'||b.k==='house')continue;const c=ctr(b),hh={drill:8,saw:3.5,fishery:3.5,smelter:5.8,wire:4.6,press:7,gen:7,stock:5.6}[b.k]||4;
      let ic=null;if(needsColon(b)&&!b.staff)ic='staff';else if(kwOf(b)&&(!b.cov||S.pw.r<.999))ic='pow';else if(isMach(b)&&!b.work&&b.out.length>=2)ic='block';else if(isMach(b)&&b.k!=='gen'&&!b.work&&recipe(b).inp)ic='wait';
      if(ic&&ii<ICS.length){const s=ICS[ii++];s.visible=true;s.material.map=icoT(ic);s.position.set(c.x,hh+1.2,c.y);const k=Math.min(2.6,cam.dist*.016);s.scale.set(k,k,1)}
      const hov=S.hover&&inFoot(b,S.hover.x,S.hover.y);
      if(showR||S.sel===b||hov){const L=label(b);drawLabel(L,b);L.sp.visible=true;L.sp.position.set(c.x,hh+(ic?3.2:1.8),c.y);const k=Math.min(6,cam.dist*.035);L.sp.scale.set(k*2.67,k,1);seen.add(b.id)}}
    for(;ii<ICS.length;ii++)ICS[ii].visible=false;
    for(const[id,L]of LABS){if(!seen.has(id))L.sp.visible=false;if(!S.b.some(b=>b.id===id)){scene.remove(L.sp);LABS.delete(id)}}
    // fantôme, survol, sélection
    const hv=S.hover;ghost.visible=false;hovBox.visible=false;grid.visible=!!S.tool&&S.tool!=='rm'||S.paste;
    if(hv&&S.tool&&S.tool!=='rm'){const k=S.tool,[fw,fh]=dims(k,S.rot),a=anchor(k,hv,S.rot),ok=!why(k,a.x,a.y,S.rot)&&afford(k),ht=k==='belt'?.9:k==='pole'?8:2.4;
      ghost.visible=true;gb.scale.set(fw,ht,fh);gb.position.set(0,ht/2,0);gl.scale.copy(gb.scale);gl.position.copy(gb.position);ghost.position.set(a.x+fw/2,0,a.y+fh/2);
      const col=ok?0x7cff9a:0xff6b5a;gm.color.set(col);gl.material.color.set(col);const showA=k==='belt'||hasOut({k});arrow.visible=showA;
      if(showA){if(k==='belt'){arrow.position.set(D[S.rot][0]*.15,1.2,D[S.rot][1]*.15)}else{const fake={k,x:a.x,y:a.y,d:S.rot},o=outCell(fake);arrow.position.set(o.x+.5-(a.x+fw/2),1.2,o.y+.5-(a.y+fh/2))}arrow.rotation.set(0,-S.rot*Math.PI/2,-Math.PI/2)}}
    else if(hv){const b=bAt(hv.x,hv.y);if(b&&b!==S.sel){hovBox.visible=true;hovBox.material.color.set(S.tool==='rm'?0xff6b5a:0xffffff);const h=b.k==='belt'?1:4;hovBox.scale.set(b.fw+.1,h,b.fh+.1);hovBox.position.set(b.x+b.fw/2,h/2,b.y+b.fh/2)}}
    if(S.sel&&S.b.includes(S.sel)){const b=S.sel,h=b.k==='belt'?1:5;selBox.visible=true;selBox.scale.set(b.fw+.25,h,b.fh+.25);selBox.position.set(b.x+b.fw/2,h/2,b.y+b.fh/2)}else selBox.visible=false;
    tutoI.visible=tutoL.visible=S.tuto;{const k=Math.min(1.9,cam.dist*.016);tutoL.scale.set(k*6.4,k,1);tutoL.position.y=2+k}tutoM.opacity=.55+.35*Math.sin(t*4);
    ren.render(scene,camera)}
  return{el,resize,pick,draw,cam,project,camera}}
// coin haut-gauche d'une empreinte centrée sous le curseur
function anchor(k,p,d){const[fw,fh]=dims(k,d);return{x:Math.floor(p.x-fw/2+.5),y:Math.floor(p.y-fh/2+.5)}}
