/* ---------- rendu 3D fait main (maquette 5) ---------- */
// Repères : le côté « sortie » d'une machine est son +x local (direction b.d). Index de côté local : 0 +x, 1 +z, 2 -x, 3 -z.
const LV=[[1,0],[0,1],[-1,0],[0,-1]];
const NEEDS=b=>K[b.k].inp?Object.entries(K[b.k].inp).map(([r,n])=>[r,n*4]):[];
// petites icônes 2D des ressources (pastilles au-dessus des machines)
function iconRes(c,it,x,y,r){c.save();c.translate(x,y);
  if(it==='fer'||it==='charbon'){const A=it==='fer'?['#8e4526','#c4683a','#f0a066']:['#16181c','#30343b','#8a95a6'];
    const poly=(ox,oy,rr,k)=>{c.beginPath();for(let i=0;i<7;i++){const a=i/7*Math.PI*2+k,q=rr*(.78+.22*Math.sin(i*2.3+k*5));c[i?'lineTo':'moveTo'](ox+Math.cos(a)*q,oy+Math.sin(a)*q)}c.closePath()};
    poly(-r*.25,r*.15,r*.62,.3);c.fillStyle=A[0];c.fill();poly(r*.3,r*.2,r*.5,1.1);c.fillStyle=A[1];c.fill();poly(0,-r*.25,r*.5,2);c.fillStyle=A[1];c.fill();
    c.fillStyle=A[2];c.beginPath();c.arc(-r*.12,-r*.38,r*.14,0,7);c.fill();c.beginPath();c.arc(r*.42,r*.05,r*.1,0,7);c.fill()}
  else if(it==='bois'){c.rotate(-.35);c.fillStyle='#6b4628';c.fillRect(-r*.9,-r*.42,r*1.3,r*.84);c.fillStyle='#e2b878';c.beginPath();c.ellipse(r*.4,0,r*.34,r*.44,0,0,7);c.fill();
    c.strokeStyle='#a87a44';c.lineWidth=r*.08;c.beginPath();c.ellipse(r*.4,0,r*.18,r*.24,0,0,7);c.stroke()}
  else if(it==='planche'){c.rotate(-.25);[[-.3,'#c9965a'],[0,'#e0b478'],[.3,'#d4a466']].forEach(([o,cl])=>{c.fillStyle=cl;c.fillRect(-r*.95,o*r-r*.13,r*1.9,r*.26);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(-r*.95,o*r+r*.09,r*1.9,r*.04)})}
  else if(it==='poisson'){c.fillStyle='#7fb2cf';c.beginPath();c.ellipse(-r*.1,0,r*.7,r*.38,0,0,7);c.fill();c.beginPath();c.moveTo(r*.5,0);c.lineTo(r*.95,-r*.4);c.lineTo(r*.95,r*.4);c.closePath();c.fill();
    c.fillStyle='#d8eef8';c.beginPath();c.ellipse(-r*.15,r*.12,r*.5,r*.14,0,0,7);c.fill();c.fillStyle='#14202a';c.beginPath();c.arc(-r*.52,-r*.08,r*.08,0,7);c.fill()}
  else if(it==='lingot'){c.fillStyle='#b8841f';c.beginPath();c.moveTo(-r*.95,r*.45);c.lineTo(r*.95,r*.45);c.lineTo(r*.65,-r*.35);c.lineTo(-r*.65,-r*.35);c.closePath();c.fill();
    c.fillStyle='#ffd863';c.beginPath();c.moveTo(-r*.65,-r*.35);c.lineTo(r*.65,-r*.35);c.lineTo(r*.5,-r*.05);c.lineTo(-r*.5,-r*.05);c.closePath();c.fill();
    c.fillStyle='#fff3c4';c.fillRect(-r*.4,-r*.28,r*.5,r*.08)}
  c.restore()}
function groundCol(g){
  const sn=clamp(S.snow*1.6-.3-g.v*.5)*.9;
  if(g.t==='mer')return mixA('#2f6f9e','#cfe0ea',clamp(S.snow*1.3-.3));
  if(g.t==='eau')return mixA('#4d8fc4','#d6e6ef',clamp(S.snow*1.4-.4));
  const base=g.t==='fer'?'#9a7656':g.t==='charbon'?'#6d6a62':g.t==='sable'?'#d8c48e':g.t==='mont'?mix('#7d766c','#8d877c',g.v):g.t==='col'?'#9c9478':g.t==='foret'?mix('#6f9c50','#7aa555',g.v):g.t==='roche'?'#8ba864':mix('#86b35c','#9bc26c',g.v);
  return mixA(base[0]==='#'?base:rgb2hex(base),'#eef2f5',g.t==='mont'?Math.max(sn,.15):sn)}

function R3D(){
  const T=THREE;
  const ren=new T.WebGLRenderer({antialias:true,alpha:true});ren.setClearColor(0,0);ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.25;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
  const el=ren.domElement;$('#scene').appendChild(el);
  const L=h=>new T.Color(h).convertSRGBToLinear();
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,200),OFF=new T.Vector3(6,16,13);
  const hemi=new T.HemisphereLight(L(0xe4eef8),L(0x6a5a44),.85);scene.add(hemi);
  const sun=new T.DirectionalLight(L(0xffe2b5),1.25);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-24,right:24,top:18,bottom:-18,near:1,far:90});sun.shadow.bias=-.0004;sun.shadow.normalBias=.015;
  scene.add(sun,sun.target);
  const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:L(c),roughness:.8,metalness:0,flatShading:true},o||{}));
  const mesh=(g,m,x,y,z,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;return o};
  scene.add(mesh(new T.BoxGeometry(W+.5,1.4,H+.5),M(0x5e4632),W/2,-.96,H/2,false));
  scene.add(mesh(new T.BoxGeometry(W+.9,.25,H+.9),M(0x3e2e22),W/2,-1.6,H/2,false));
  const dm=new T.Object3D(),col=new T.Color();
  const tiles=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true}),W*H);tiles.receiveShadow=true;tiles.castShadow=true;scene.add(tiles);
  const water=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.12,metalness:.25,transparent:true,opacity:.86}),W*H);scene.add(water);
  const G={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,16),cyl6:new T.CylinderGeometry(1,1,1,6),cone:new T.ConeGeometry(1,1,8),cone4:new T.ConeGeometry(1,1,4),cone6:new T.ConeGeometry(1,1,6),sph:new T.SphereGeometry(1,14,10),dome:new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2),dode:new T.DodecahedronGeometry(1,0)};
  const MAT={steel:M(0x9aa3ad,{metalness:.6,roughness:.38,flatShading:false}),dark:M(0x2a2e34),frame:M(0x3a4350,{metalness:.45,roughness:.5}),lip:M(0xe8b13a,{roughness:.5}),orange:M(0xe0802c),plate:M(0x5a616b,{metalness:.3,roughness:.6}),
    wood:M(0xb57d47),wood2:M(0x8a5a32),plank:M(0x6e4426),brick:M(0xa9563f),stoneb:M(0x8d877e),stone2:M(0xa49c90),clay:M(0x9a6040),roof:M(0xa8452f),slate:M(0x4f5866),walls:M(0xcfa36a),plaster:M(0xe6dcc6),crate:M(0x9a6a38),flag:M(0x2b6cb0,{side:T.DoubleSide}),snow:M(0xf4f7fa),
    sail:M(0xf2ead8,{side:T.DoubleSide}),hull:M(0x5b3b22),
    black:new T.MeshBasicMaterial({color:0x07080a}),inF:M(0x2f9a8f,{roughness:.45,metalness:.25}),outF:M(0xe57a26,{roughness:.45,metalness:.25}),hatch:M(0x9fd2c8,{roughness:.6}),
    win:new T.MeshStandardMaterial({color:L(0x2a3440),emissive:L(0xffb34a),emissiveIntensity:0,roughness:.3}),
    glow:new T.MeshStandardMaterial({color:L(0x2a0a00),emissive:L(0xff7a1a),emissiveIntensity:0})};
  const P=(g,m,sx,sy,sz,x,y,z,par)=>{const o=mesh(g,m,x,y,z);o.scale.set(sx,sy,sz);par.add(o);return o};
  const up=new T.Vector3(0,1,0);
  const beam=(a,b,r,m,par)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=mesh(G.cyl6,m,0,0,0);o.scale.set(r,d.length(),r);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(up,d.normalize());par.add(o);return o};
  // toit à deux pans (prisme) de largeur w (le long de x), profondeur d, hauteur h
  const roofGeo=(()=>{const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(0,1);s.lineTo(.5,0);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.rotateY(Math.PI/2);return g})();
  const roof=(par,m,w,d,h,x,y,z,ry=0)=>{const o=mesh(roofGeo,m,x,y,z);o.scale.set(w,h,d*1.0);o.rotation.y=ry;par.add(o);return o};
  function merge(parts){let n=0;const gs=parts.map(([g,c])=>{const q=g.index?g.toNonIndexed():g;n+=q.attributes.position.count;return[q,c]});
    const pos=new Float32Array(n*3),nor=new Float32Array(n*3),cl=new Float32Array(n*3);let o=0;
    for(const[q,c]of gs){q.computeVertexNormals();pos.set(q.attributes.position.array,o*3);nor.set(q.attributes.normal.array,o*3);const cc=L(c);
      for(let i=0;i<q.attributes.position.count;i++){cl[(o+i)*3]=cc.r;cl[(o+i)*3+1]=cc.g;cl[(o+i)*3+2]=cc.b}o+=q.attributes.position.count}
    const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(pos,3));r.setAttribute('normal',new T.BufferAttribute(nor,3));r.setAttribute('color',new T.BufferAttribute(cl,3));return r}
  const tf=(g,sx,sy,sz,x,y,z,ry=0,rx=0)=>{g=g.clone();g.scale(sx,sy,sz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);return g};

  // ---- ressources ----
  const VC=o=>new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.75,flatShading:true},o||{}));
  const cy10=new T.CylinderGeometry(1,1,1,10);
  const RG={
    fer:merge([[tf(G.dode,.1,.08,.09,-.04,.05,.02,.4),0xa24e28],[tf(G.dode,.08,.07,.08,.06,.05,-.04,1.2),0xc4683a],[tf(G.dode,.035,.03,.035,-.02,.11,-.03),0xf2a463],[tf(G.dode,.03,.03,.03,.08,.09,.03),0xf2a463]]),
    charbon:merge([[tf(G.dode,.1,.08,.09,-.04,.05,.02,.4),0x1a1c20],[tf(G.dode,.085,.07,.08,.06,.05,-.04,1.2),0x2c3037],[tf(G.dode,.05,.045,.05,0,.1,.05,2),0x3b414b]]),
    bois:merge([[tf(cy10,.075,.3,.075,0,0,-.04,0,Math.PI/2),0x6b4628],[tf(cy10,.065,.28,.065,0,0,.07,0,Math.PI/2),0x7d5230]]),
    planche:merge([[tf(G.box,.34,.035,.08,0,.02,-.045),0xd9a868],[tf(G.box,.34,.035,.08,.01,.02,.045),0xc8955a],[tf(G.box,.34,.035,.08,0,.056,0,.08),0xe6bb80]]),
    poisson:(()=>{const b=tf(G.sph,.13,.055,.06,0,.06,0),t=tf(G.cone4,.06,.09,.02,.15,.06,0,0,0);t.rotateZ(Math.PI/2);t.translate(.02,0,0);return merge([[b,0x6fa3c4],[t,0x5a88a8],[tf(G.sph,.09,.03,.045,-.01,.045,0),0xdcecf4]])})(),
    lingot:(()=>{const g=new T.BoxGeometry(.28,.09,.14).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*.78);p.setZ(i,p.getZ(i)*.7)}g.translate(0,.045,0);return merge([[g,0xf1c24a]])})()};
  {const g=RG.bois,n=g.attributes.normal,c=g.attributes.color,k=L(0xe6bd7f);for(let i=0;i<n.count;i++)if(Math.abs(n.getZ(i))>.7){c.setXYZ(i,k.r,k.g,k.b)}}
  const RMAT={fer:VC({roughness:.85}),charbon:VC({roughness:.32,metalness:.25}),bois:VC({roughness:.85}),planche:VC({roughness:.8}),poisson:VC({roughness:.3,metalness:.2}),lingot:VC({roughness:.28,metalness:.75,emissive:L(0x3a2400),emissiveIntensity:.6})};

  // ---- décor ----
  let mapv=-1,snowK=-1;const deco=[];let snowCaps=null,folMats=[];const tileH=new Float32Array(W*H);
  function inst(geo,mat,list,shadow=true){const m=new T.InstancedMesh(geo,mat,Math.max(1,list.length));list.forEach((t,i)=>{dm.position.set(t[0],t[1],t[2]);dm.rotation.set(t[6]||0,t[3]||0,0);dm.scale.set(t[4],t[5]??t[4],t[7]??t[4]);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)});m.count=list.length;m.castShadow=shadow;m.receiveShadow=true;scene.add(m);deco.push(m);return m}
  const fogM=(()=>{const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');for(let i=0;i<260;i++){const px=Math.random()*256,py=Math.random()*256,r=14+Math.random()*30,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(240,245,250,.5)');g.addColorStop(1,'rgba(240,245,250,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}
    const m=x.getImageData(0,0,256,256);for(let py=0;py<256;py++)for(let px=0;px<256;px++){const k=(py*256+px)*4,e=Math.min(1,px/40,(256-py)/20,py/20);m.data[k+3]=Math.min(255,(m.data[k+3]*.6+150)*e)}x.putImageData(m,0,0);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.85})})();
  function buildMap(){deco.forEach(m=>scene.remove(m));deco.length=0;let nw=0;
    S.g.forEach((g,i)=>{const x=i%W,y=(i/W)|0;let top=g.t==='mer'?-.42:g.t==='eau'?-.24:g.t==='herbe'?g.v*.05:g.t==='mont'?.14:.03;tileH[i]=top;
      const h=top+.6;dm.position.set(x+.5,top-h/2,y+.5);dm.rotation.set(0,0,0);dm.scale.set(1,h,1);dm.updateMatrix();tiles.setMatrixAt(i,dm.matrix);
      if(g.t==='mer'||g.t==='eau'){dm.position.set(x+.5,-.1,y+.5);dm.rotation.set(-Math.PI/2,0,0);dm.scale.set(1,1,1);dm.updateMatrix();water.setMatrixAt(nw,dm.matrix);water.setColorAt(nw,col.set(g.t==='mer'?L(0x2d6a96):L(0x4f95c8)));nw++}});
    water.count=nw;tiles.instanceMatrix.needsUpdate=water.instanceMatrix.needsUpdate=true;if(water.instanceColor)water.instanceColor.needsUpdate=true;
    const F=[],FE=[],DF=[],DC=[],RK=[],MR=[],MS=[];
    S.g.forEach((g,i)=>{const x=i%W,y=(i/W)|0;
      if(g.t==='foret')for(let k=0;k<2;k++)F.push([x+.25+hsh(x,y,k)*.5,y+.25+hsh(x,y,k+2)*.5,hsh(x,y,k+8)*6,.8+hsh(x,y,k+4)*.5,hsh(x,y,k+3)]);
      if(g.t==='fer'||g.t==='charbon')for(let k=0;k<4;k++)(g.t==='fer'?DF:DC).push([x+.2+hsh(x,y,k)*.6,0,y+.2+hsh(x,y,k+3)*.6,hsh(x,y,k+1)*6,.95+hsh(x,y,k+6)*.5]);
      if(g.t==='roche')RK.push([x+.5,y+.5,hsh(x,y,2)*6,1.4]);
      if(g.t==='mont'){const far=Math.min(...[-2,-1,1,2].map(d=>{const c=cell(x+d,y);return c&&c.t!=='mont'?Math.abs(d):3})),hh=.9+(far-1)*.55+hsh(x,y,9)*.9,r=.62+hsh(x,y,4)*.25,px=x+.5+(hsh(x,y,1)-.5)*.35,pz=y+.5+(hsh(x,y,2)-.5)*.35,ro=hsh(x,y,3)*6;
        MR.push([px,.14+hh/2,pz,ro,r,hh]);if(hh>1.3)MS.push([px,.14+hh*.83,pz,ro,r*.36,hh*.34]);if(hsh(x,y,7)>.5)RK.push([x+.15+hsh(x,y,8)*.7,y+.15+hsh(x,y,6)*.7,ro,1])}
      
      if(g.t==='herbe'&&g.v>.86)FE.push([x+.3+hsh(x,y,5)*.4,y+.3+hsh(x,y,6)*.4,hsh(x,y,7)*6,.5])});
    const trunk=M(0x6b4a2f);folMats=[M(0x356f40),M(0x41804a),M(0x4f9152)];
    inst(G.cyl6,trunk,F.map(t=>[t[0],.12*t[3],t[1],t[2],.05*t[3],.24*t[3]]));
    [[.32,.5,.42],[.25,.42,.7],[.16,.34,.95]].forEach(([r,h,y],k)=>inst(G.cone,folMats[k],F.map(t=>[t[0],y*t[3],t[1],t[2],r*t[3],h*t[3]])));
    snowCaps=inst(G.cone,MAT.snow,F.map(t=>[t[0],1.06*t[3],t[1],t[2],.1*t[3],.16*t[3]]));
    inst(RG.fer,RMAT.fer,DF);inst(RG.charbon,RMAT.charbon,DC);inst(G.dode,M(0x8f959b),RK.map(t=>[t[0],.1,t[1],t[2],.3,.22]));
    inst(G.cone6,M(0x7d7468),MR);inst(G.cone6,MAT.snow,MS,false);
    inst(G.cone,M(0x5e9a48),FE.map(t=>[t[0],.06,t[1],t[2],.07,.14]),false);
    if(!S.col){const hy=3,f=mesh(new T.PlaneGeometry(W-35+2,H+3),fogM,0,0,0,false);f.rotation.x=-Math.PI/2;f.position.set((35+W+2)/2+6/16*hy,hy,H/2+13/16*hy);f.renderOrder=3;scene.add(f);deco.push(f)}
    // barrière du col
    if(!S.col){const cs=S.g.map((g,i)=>g.t==='col'?i%W:99);const x0=Math.min(...cs);const g=new T.Group();
      for(let y=13;y<=15;y++){P(G.box,MAT.wood2,.12,.7,.12,x0+.2,.35,y+.15,g);P(G.box,MAT.wood2,.12,.7,.12,x0+.2,.35,y+.85,g)}
      [.3,.55].forEach(h=>{const b=P(G.box,MAT.lip,.08,.1,3,x0+.2,h,14.5,g)});
      P(G.box,MAT.wood2,.08,1.2,.08,x0-.4,.6,12.6,g);const sg=P(G.box,MAT.walls,.06,.4,.8,x0-.4,1.1,12.6,g);
      scene.add(g);deco.push(g)}}
  function paint(){S.g.forEach((g,i)=>{const c=groundCol(g);col.setRGB(c[0]/255*.8,c[1]/255*.78,c[2]/255*.74).convertSRGBToLinear();if(g.lock)col.multiplyScalar(.8);tiles.setColorAt(i,col)});tiles.instanceColor.needsUpdate=true;
    const sn=clamp(S.snow*1.5-.3);let nw=0;S.g.forEach(g=>{if(g.t==='mer'||g.t==='eau'){water.setColorAt(nw++,col.copy(L(mix(g.t==='mer'?'#2d6a96':'#4f95c8','#dfeaf0',clamp(S.snow*1.4-.5)))))}});if(water.instanceColor)water.instanceColor.needsUpdate=true;
    water.material.roughness=.12+sn*.6;
    ['#356f40','#41804a','#4f9152'].forEach((c,k)=>folMats[k]&&folMats[k].color.copy(L(mix(c,'#e9eef1',sn*(.2+k*.2)))));if(snowCaps)snowCaps.visible=sn>.15;
    sun.color.copy(L(mix('#ffe2b5','#dfe9ff',S.snow)));sun.intensity=1.25-.25*S.snow;hemi.intensity=.85+.1*S.snow}

  // ---- tapis ----
  const bt=document.createElement('canvas');bt.width=64;bt.height=64;{const c=bt.getContext('2d');c.fillStyle='#24272c';c.fillRect(0,0,64,64);
    c.fillStyle='#30343a';for(let i=0;i<64;i+=4)c.fillRect(0,i,64,1);c.fillStyle='#4a5058';c.fillRect(0,0,64,6);
    c.strokeStyle='rgba(240,190,80,.55)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(18,44);c.lineTo(32,28);c.lineTo(46,44);c.stroke()}
  const btex=new T.CanvasTexture(bt);btex.wrapS=btex.wrapT=T.RepeatWrapping;btex.encoding=T.sRGBEncoding;btex.anisotropy=4;
  const BMAT={top:new T.MeshStandardMaterial({map:btex,roughness:.85}),rail:M(0x37404c,{metalness:.5,roughness:.45,flatShading:false,side:T.DoubleSide}),lip:M(0xe8b13a,{roughness:.45,flatShading:false,side:T.DoubleSide}),bed:M(0x1d2024,{side:T.DoubleSide})};
  function ribbon(pts,a,b,y,uv){const pos=[],nor=[],uvs=[],idx=[];
    pts.forEach((p,i)=>{const nx=-p.tz,nz=p.tx;pos.push(p.x+nx*a,y,p.z+nz*a,p.x+nx*b,y,p.z+nz*b);nor.push(0,1,0,0,1,0);uvs.push(0,p.s*uv,1,p.s*uv);if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(idx);return g}
  function wall(pts,o,y0,y1){const pos=[],idx=[];pts.forEach((p,i)=>{const nx=-p.tz,nz=p.tx;pos.push(p.x+nx*o,y0,p.z+nz*o,p.x+nx*o,y1,p.z+nz*o);if(i){const k=i*2;idx.push(k-2,k,k-1,k-1,k,k+1)}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
  const BG={};
  function beltGeo(rel){if(BG[rel])return BG[rel];const pts=beltPts(rel,rel?16:1),r={};
    r.top=ribbon(pts,-.27,.27,.225,2);r.bed=ribbon(pts,-.31,.31,.13,1);
    r.rail=[wall(pts,-.37,.12,.27),wall(pts,-.31,.12,.27),wall(pts,.31,.12,.27),wall(pts,.37,.12,.27)];
    r.lip=[ribbon(pts,-.38,-.3,.275,1),ribbon(pts,.3,.38,.275,1)];r.mid=pts[Math.floor(pts.length/2)];return BG[rel]=r}
  function buildBelt(g,sh){while(g.children.length)g.remove(g.children[0]);const r=beltGeo(sh.rel);
    const add=(geo,m,cs=true)=>{const o=new T.Mesh(geo,m);o.castShadow=cs;o.receiveShadow=true;g.add(o);return o};
    add(r.top,BMAT.top,false);add(r.bed,BMAT.bed,false);r.rail.forEach(w=>add(w,BMAT.rail));r.lip.forEach(w=>add(w,BMAT.lip,false));
    const m=r.mid,nx=-m.tz,nz=m.tx;[-1,1].forEach(s=>{P(G.box,MAT.dark,.05,.13,.05,m.x+nx*.33*s,.065,m.z+nz*.33*s,g);P(G.box,MAT.plate,.1,.02,.1,m.x+nx*.33*s,.01,m.z+nz*.33*s,g)});
    const cap=(x,z,tx,tz,stop)=>{const ro=P(G.cyl,MAT.steel,.075,.66,.075,x,.19,z,g);ro.quaternion.setFromUnitVectors(up,new T.Vector3(-tz,0,tx));
      if(stop){const b=P(G.box,MAT.lip,.05,.12,.7,x+tx*.04,.27,z+tz*.04,g);b.rotation.y=-Math.atan2(tz,tx);const k=P(G.box,MAT.dark,.052,.04,.7,x+tx*.04,.27,z+tz*.04,g);k.rotation.y=b.rotation.y}};
    const pts=beltPts(sh.rel,1);if(sh.rel)pts[0]={x:0,z:sh.rel===3?.5:-.5,tx:0,tz:sh.rel===3?-1:1};
    if(sh.start)cap(pts[0].x+pts[0].tx*.06,pts[0].z+pts[0].tz*.06,pts[0].tx,pts[0].tz,false);
    if(sh.end)cap(.44,0,1,0,true)}

  // ---- bouches : entrées (vert-bleu) et sortie (orange) ----
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,190,90,1)');gr.addColorStop(.4,'rgba(255,120,30,.5)');gr.addColorStop(1,'rgba(255,90,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
  function glowSprite(g,x,y,z,s){const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));sp.position.set(x,y,z);sp.scale.set(s,s,s);g.add(sp);return sp}
  const arrowGeo=(()=>{const s=new T.Shape();s.moveTo(-.07,-.08);s.lineTo(.07,0);s.lineTo(-.07,.08);s.lineTo(-.03,0);s.closePath();const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g})();
  function port(par,li,hw,kind){const g=new T.Group();g.position.set(LV[li][0]*hw,0,LV[li][1]*hw);g.rotation.y=-li*Math.PI/2;par.add(g);
    const F=kind==='in'?MAT.inF:MAT.outF;
    P(G.box,MAT.black,.02,.27,.5,.006,.37,0,g);
    P(G.box,F,.1,.46,.1,.04,.33,-.3,g);P(G.box,F,.1,.46,.1,.04,.33,.3,g);P(G.box,F,.12,.1,.72,.045,.58,0,g);P(G.box,MAT.lip,.125,.025,.72,.045,.64,0,g);
    P(G.box,F,.22,.05,.62,.09,.205,0,g);
    const apron=P(G.box,F,.36,.02,.7,.22,.012,0,g);apron.material=apron.material.clone();apron.material.transparent=true;apron.material.opacity=.55;
    const ar=new T.Mesh(arrowGeo,new T.MeshBasicMaterial({color:kind==='in'?0xbff5ec:0xffe0b0}));ar.scale.setScalar(1.4);ar.position.set(.11,.233,0);ar.rotation.y=kind==='in'?Math.PI:0;g.add(ar);
    const ar2=new T.Mesh(arrowGeo,ar.material);ar2.scale.setScalar(1.8);ar2.position.set(.3,.025,0);ar2.rotation.y=ar.rotation.y;g.add(ar2);
    const hatch=P(G.box,kind==='in'?MAT.hatch:MAT.orange,.025,.26,.5,.02,.37,0,g);
    for(let i=0;i<3;i++)P(G.box,MAT.frame,.03,.015,.5,.034,.29+i*.07,0,g).userData.slat=1;
    const lamp=P(G.sph,new T.MeshStandardMaterial({color:0x222222,emissive:0x000000}),.05,.05,.05,.07,.7,0,g);
    const slats=g.children.filter(c=>c.userData.slat);if(kind==='out'){hatch.visible=false;slats.forEach(x=>x.visible=false)}
    return{g,hatch,lamp,kind,li,open:0,apron,ar2,slats}}

  // ---- corps des bâtiments ; renvoie la demi-largeur des parois portant les bouches ----
  const ROOFS=[MAT.roof,MAT.slate,M(0x8a4b2c),M(0x6b4a3a)],WALLS=[MAT.plaster,MAT.walls,M(0xd8c7a6),M(0xbfae8c)];
  function body(g,b){const k=b.k,v=(b.x*7+b.y*13)%4;
    if(k==='drill'){P(G.box,MAT.plate,.9,.08,.9,0,.04,0,g);P(G.box,MAT.steel,.76,.56,.76,0,.36,0,g);P(G.box,MAT.plate,.8,.06,.8,0,.66,0,g);P(G.box,MAT.lip,.78,.05,.78,0,.12,0,g);
      [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach(([x,z])=>{beam([x,.58,z],[0,1.45,0],.028,MAT.frame,g)});
      const o={hw:.38};o.piston=P(G.cyl,MAT.steel,.06,.75,.06,0,.95,0,g);o.wheel=P(G.cyl,MAT.orange,.15,.05,.15,0,1.42,0,g);o.wheel.rotation.x=Math.PI/2;
      P(G.box,MAT.dark,.24,.2,.24,-.22,.68,.2,g);P(G.cyl,MAT.dark,.04,.3,.04,-.28,.9,.28,g);o.chim=[-.28,1.06,.28];
      for(let i=0;i<5;i++)P(G.box,MAT.dark,.77,.04,.04,0,.12+i*.09,-.38,g);return o}
    if(k==='saw'){P(G.box,MAT.stoneb,.9,.1,.9,0,.05,0,g);P(G.box,MAT.walls,.7,.45,.6,-.05,.32,-.08,g);[[-.4,-.38],[.3,-.38],[-.4,.22],[.3,.22]].forEach(([x,z])=>P(G.box,MAT.plank,.07,.5,.07,x,.35,z,g));
      const o={hw:.4,roofs:[roof(g,MAT.wood,.9,.8,.32,-.05,.55,-.08)]};
      P(G.box,MAT.wood2,.5,.08,.08,.05,.12,.33,g);o.disc=P(G.cyl,MAT.steel,.14,.02,.14,.05,.2,.33,g);o.disc.rotation.x=Math.PI/2;
      for(let i=0;i<4;i++){const l=P(G.cyl,MAT.wood2,.06,.5,.06,-.25+i%2*.02,.08+Math.floor(i/2)*.11,.36-(i%2)*.12,g);l.rotation.z=Math.PI/2}
      P(G.cyl,MAT.wood2,.02,.3,.02,.32,.5,.3,g);return o}
    if(k==='smelter'){P(G.box,MAT.stoneb,.92,.14,.92,0,.07,0,g);P(G.box,MAT.brick,.8,.5,.8,0,.39,0,g);P(G.box,MAT.stoneb,.86,.07,.86,0,.67,0,g);
      P(G.box,MAT.brick,.5,.2,.5,0,.8,0,g);P(G.cyl,MAT.brick,.13,.9,.13,-.24,1.1,-.24,g);P(G.cyl,MAT.dark,.16,.06,.16,-.24,1.57,-.24,g);
      const o={hw:.4,chim:[-.24,1.62,-.24]};o.glowM=MAT.glow.clone();P(G.box,o.glowM,.3,.1,.3,0,.92,0,g);o.gl=glowSprite(g,0,1,0,.7);return o}
    if(k==='joiner'){P(G.box,MAT.stoneb,.92,.1,.92,0,.05,0,g);P(G.box,MAT.walls,.76,.46,.76,0,.33,0,g);for(let i=-1;i<=1;i++)P(G.box,MAT.plank,.78,.03,.03,0,.18+(i+1)*.13,.385,g);
      [[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38]].forEach(([x,z])=>P(G.box,MAT.plank,.07,.52,.07,x,.32,z,g));
      const o={hw:.4,roofs:[roof(g,MAT.slate,.98,.94,.32,0,.56,0)]};P(G.box,MAT.dark,.06,.06,.4,.2,.75,0,g);
      for(let i=0;i<3;i++)P(G.box,i%2?MAT.wood:MAT.walls,.14,.05,.6,-.2+i*.15,.84+i*.0,0,g).visible=false;
      o.disc=P(G.cyl,MAT.steel,.12,.02,.12,.0,.62,.5,g);o.disc.visible=false;return o}
    if(k==='fishery'){P(G.box,MAT.wood2,.9,.06,.9,0,.2,0,g);[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]].forEach(([x,z])=>P(G.box,MAT.plank,.07,.25,.07,x,.1,z,g));
      P(G.box,MAT.wood,.5,.36,.46,-.12,.41,-.14,g);const o={hw:.42,roofs:[roof(g,MAT.wood2,.62,.58,.22,-.12,.59,-.14)]};
      P(G.box,MAT.wood2,.04,.36,.04,.18,.41,.12,g);P(G.box,MAT.wood2,.04,.36,.04,.38,.41,.12,g);P(G.box,MAT.wood2,.26,.02,.02,.28,.56,.12,g);
      for(let i=0;i<3;i++){const f=new T.Mesh(RG.poisson,RMAT.poisson);f.scale.setScalar(.9);f.rotation.z=Math.PI/2;f.position.set(.22+i*.07,.42,.12);g.add(f)}
      const bt=P(G.box,MAT.hull,.36,.08,.14,-.1,.24,.3,g);bt.rotation.y=.3;return o}
    if(k==='gen'){P(G.box,MAT.stoneb,.94,.12,.94,0,.06,0,g);P(G.box,MAT.brick,.76,.56,.76,0,.4,0,g);P(G.box,MAT.stoneb,.82,.06,.82,0,.7,0,g);
      P(G.cyl,MAT.brick,.12,1.2,.12,.22,1.25,-.22,g);P(G.cyl,MAT.dark,.15,.06,.15,.22,1.86,-.22,g);
      P(G.box,MAT.plate,.36,.22,.36,-.15,.84,.12,g);P(G.box,MAT.dark,.3,.04,.3,-.15,.96,.12,g);
      const o={hw:.4,chim:[.22,1.9,-.22]};o.wheel=P(G.cyl,MAT.steel,.22,.05,.22,0,.42,.43,g);o.wheel.rotation.x=Math.PI/2;
      for(let i=0;i<4;i++){const s=P(G.box,MAT.dark,.4,.03,.02,0,0,0,o.wheel);s.rotation.y=i*Math.PI/4;s.position.set(0,0,0);s.scale.set(1.6,.5,.12)}
      o.coil=[0,1,2].map(i=>P(G.cyl,MAT.lip,.05,.1,.05,.3,.82+i*.0,.25-i*.12,g));
      o.glowM=MAT.glow.clone();P(G.box,o.glowM,.24,.12,.02,0,.25,.385,g);o.gl=glowSprite(g,0,.3,.45,.5);return o}
    if(k==='pole'){P(G.cyl6,MAT.wood2,.05,1.6,.05,0,.8,0,g);P(G.box,MAT.wood2,.6,.05,.06,0,1.5,0,g);[-.25,0,.25].forEach(x=>P(G.cyl,MAT.lip,.025,.06,.025,x,1.55,0,g));
      P(G.box,MAT.stoneb,.2,.05,.2,0,.025,0,g);return{hw:0,top:[0,1.57,0]}}
    if(k==='stock'){P(G.box,MAT.plate,.92,.08,.92,0,.04,0,g);[[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38]].forEach(([x,z])=>P(G.box,MAT.frame,.06,.8,.06,x,.44,z,g));
      P(G.box,MAT.steel,.76,.06,.76,0,.82,0,g);
      for(const s of[-1,1]){P(G.box,MAT.plate,.76,.5,.03,0,.4,s*.37,g);P(G.box,MAT.plate,.03,.5,.76,s*.37,.4,0,g)}
      const o={hw:.4};o.fill=P(G.box,M(0xffffff),.7,1,.7,0,.12,0,g);o.fill.material=o.fill.material.clone();o.gauge=P(G.box,MAT.lip,.04,1,.04,.39,.15,.39,g);return o}
    if(k==='house'||k==='school'){const big=k==='school',w=big?.86:.74,d=big?.8:.66,h=big?.52:.42;
      P(G.box,MAT.stoneb,w+.08,.1,d+.08,0,.05,0,g);P(G.box,WALLS[v],w,h,d,0,.1+h/2,0,g);
      [-1,1].forEach(s=>P(G.box,MAT.plank,.05,h,.05,s*w/2,.1+h/2,d/2,g));P(G.box,MAT.plank,w+.02,.05,.05,0,.1+h,d/2,g);
      const o={hw:.4,roofs:[roof(g,big?MAT.slate:ROOFS[v],w+.14,d+.12,big?.42:.36,0,.1+h,0)],win:[]};
      P(G.box,MAT.plank,.14,.24,.02,0,.22,d/2+.005,g);
      [[-w*.3,.1+h*.62],[w*.3,.1+h*.62]].forEach(([x,y])=>{o.win.push(P(G.box,MAT.win,.12,.1,.02,x,y,d/2+.005,g));P(G.box,MAT.plank,.15,.02,.025,x,y-.06,d/2+.01,g)});
      o.win.push(P(G.box,MAT.win,.02,.1,.12,w/2+.005,.1+h*.62,0,g));
      P(G.box,MAT.brick,.1,.34,.1,w*.28,.1+h+.25,-d*.15,g);o.chim=[w*.28,.1+h+.45,-d*.15];
      if(big){P(G.box,MAT.plaster,.2,.3,.2,0,.1+h+.5,0,g);const t=mesh(G.cone4,MAT.slate,0,.1+h+.8,0);t.scale.set(.18,.24,.18);t.rotation.y=Math.PI/4;g.add(t);P(G.sph,MAT.lip,.04,.04,.04,0,.1+h+.6,.1,g)}
      else{P(G.box,MAT.wood2,.04,.14,.3,-w/2-.12,.07,.1,g);for(let i=0;i<3;i++){const l=P(G.cyl,MAT.wood2,.04,.18,.04,-w/2-.2,.04+i*.07,.1,g);l.rotation.x=Math.PI/2}}
      return o}}
  // bords d'un grand bâtiment : [côté, x et y de la case dehors, décalage le long du côté]
  function rim(b){const r=[];for(let i=0;i<b.w;i++){r.push([3,b.x+i,b.y-1,i-(b.w-1)/2],[1,b.x+i,b.y+b.h,i-(b.w-1)/2])}for(let j=0;j<b.h;j++){r.push([2,b.x-1,b.y+j,j-(b.h-1)/2],[0,b.x+b.w,b.y+j,j-(b.h-1)/2])}return r}
  const PILE={lingot:[.3,.1,.16],planche:[.36,.05,.1],bois:[.34,.08,.1],charbon:[.16,.12,.16],poisson:[.24,.07,.1],fer:[.16,.12,.16]};
  function pile(g,r,x,z,max){const p={r,ms:[]};const[sx,sy,sz]=PILE[r];for(let i=0;i<max;i++){const m=new T.Mesh(RG[r],RMAT[r]);const lay=Math.floor(i/6),k=i%6;m.position.set(x+(k%3-1)*sx*.95,lay*sy*1.1,z+(Math.floor(k/3)-.5)*sz*1.3);m.rotation.y=lay%2?.05:-.05;m.castShadow=true;m.visible=false;g.add(m);p.ms.push(m)}return p}
  function build(b){const g=new T.Group(),o={g,born:performance.now(),ports:[]};
    if(b.k==='belt'){o.belt=new T.Group();g.add(o.belt);return o}
    if(b.k==='depot'){P(G.box,MAT.stoneb,1.9,.12,1.9,0,.06,0,g);P(G.box,MAT.walls,1.5,.8,1.1,-.1,.5,-.3,g);[[-.85,-.85],[.65,-.85],[-.85,.25],[.65,.25]].forEach(([x,z])=>P(G.box,MAT.plank,.09,.86,.09,x,.5,z,g));
      o.roofs=[roof(g,MAT.roof,1.66,1.24,.48,-.1,.9,-.3)];P(G.box,MAT.plank,.4,.5,.02,-.1,.35,.255,g);
      P(G.cyl,MAT.dark,.025,1.5,.025,.75,.8,-.75,g);o.flag=P(G.box,MAT.flag,.44,.26,.02,.97,1.4,-.75,g);
      o.piles=['bois','planche','charbon','poisson','lingot'].map((r,i)=>pile(g,r,-.65+i*.36,.62,12));o.docks=new Map();return o}
    if(b.k==='port'){// quai de pierre qui avance dans la mer, grue, hangar
      P(G.box,MAT.stone2,3,.5,3.2,0,-.1,-.6,g);P(G.box,MAT.stoneb,3.06,.08,3.26,0,.17,-.6,g);
      for(let i=0;i<7;i++)P(G.cyl,MAT.wood2,.06,.5,.06,-1.4+i*.47,.05,-2.2,g);
      P(G.box,MAT.walls,1.1,.6,.8,.85,.5,.45,g);o.roofs=[roof(g,MAT.slate,1.2,.92,.32,.85,.8,.45)];
      const cr=new T.Group();cr.position.set(-1.05,.2,-1.6);g.add(cr);P(G.cyl6,MAT.wood2,.08,1.5,.08,0,.75,0,cr);o.jib=new T.Group();o.jib.position.y=1.45;cr.add(o.jib);
      P(G.box,MAT.wood2,1.2,.08,.08,.45,0,0,o.jib);o.rope=P(G.box,MAT.dark,.015,.8,.015,.95,-.4,0,o.jib);o.hook=P(G.box,MAT.crate,.18,.14,.18,.95,-.85,0,o.jib);
      P(G.box,MAT.lip,.3,.04,1.8,1.48,.22,-1.2,g);
      o.piles=[pile(g,'lingot',-.35,-.1,24),pile(g,'planche',.45,-.6,24)];o.docks=new Map();return o}
    Object.assign(o,body(g,b));
    if(b.k==='house'||b.k==='school'||b.k==='pole')return o;
    for(let li=0;li<4;li++){const s=(b.d+li)%4;if(li===0&&hasOut(b))o.ports.push(port(g,0,o.hw,'out'));else if((li>0||b.k==='gen')&&takesFrom(b,s))o.ports.push(port(g,li,o.hw,'in'))}
    return o}
  const objs=new Map();
  // ---- navire de la Couronne ----
  const ship=new T.Group();{const h=new T.Group();ship.add(h);
    const hull=mesh(G.box,MAT.hull,0,.15,0);hull.scale.set(2.6,.42,.9);h.add(hull);const bow=mesh(G.cone4,MAT.hull,1.55,.15,0);bow.scale.set(.47,.6,.32);bow.rotation.z=-Math.PI/2;bow.rotation.x=Math.PI/4;h.add(bow);
    P(G.box,MAT.wood,2.5,.04,.8,0,.37,0,h);P(G.box,MAT.lip,2.62,.05,.92,0,.3,0,h);P(G.box,MAT.wood2,.6,.3,.7,-.9,.5,0,h);
    [[-.2,2.1],[.6,1.7]].forEach(([x,hh])=>{P(G.cyl6,MAT.wood2,.04,hh,.04,x,.37+hh/2,0,h);const s=P(G.box,MAT.sail,.03,hh*.55,.75,x+.05,.37+hh*.55,0,h);s.rotation.y=.12});
    P(G.box,MAT.flag,.02,.18,.32,-.2,2.5,.16,h);ship.userData.h=h}
  scene.add(ship);
  // ---- pastilles ----
  function badge(){const c=document.createElement('canvas');c.width=256;c.height=120;const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;
    const sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true}));sp.renderOrder=10;sp.scale.set(2.3,1.08,1);scene.add(sp);return{c,tx,sp,key:''}}
  function drawBadge(bd,b){const mk=MAKES(b),need=NEEDS(b),m=mOut(b),cad=cadence(b);
    const rate=b.k==='gen'?Math.round(20*S.mod.gen)+' kW':b.k==='stock'?b.n+' / '+K.stock.cap:(m===null?'—':Math.round(m))+' / '+Math.round(cad)+' par min';
    const key=[b.k,mk,b.staff,b.cov,need.map(([r])=>b.inv[r]).join(','),rate].join('|');if(key===bd.key)return;bd.key=key;
    const c=bd.c.getContext('2d');c.clearRect(0,0,256,120);const w=Math.max(206,need.length===2?232:0),x0=(256-w)/2;
    c.fillStyle='rgba(16,20,26,.88)';rr(c,x0,8,w,86,18);c.fill();c.beginPath();c.moveTo(118,94);c.lineTo(128,108);c.lineTo(138,94);c.fill();
    let x=x0+16;
    need.forEach(([r,max])=>{const n=b.inv[r]||0;iconRes(c,r,x+20,34,17);
      for(let i=0;i<max;i++){c.fillStyle=i<n?'#8ff0d9':'rgba(255,255,255,.18)';c.fillRect(x+3+i*(36/max),54,36/max-3,5)}
      if(!n){c.strokeStyle='#ff6b5a';c.lineWidth=3;c.beginPath();c.arc(x+20,34,22,0,7);c.stroke()}x+=48});
    c.font='800 28px Outfit,system-ui';c.textAlign='center';c.textBaseline='middle';
    if(mk){if(need.length){c.fillStyle='#ffb24a';c.fillText('→',x+12,36);x+=30}else x=128-20;iconRes(c,mk,x+20,34,19)}
    else if(b.k==='gen'){c.fillStyle='#ffd15c';c.fillText('→ ⚡',x+30,36)}
    c.font='700 23px Outfit,system-ui';c.fillStyle=b.work?'#ffd15c':'#ffb3a8';c.fillText(rate,128,76);
    const warn=!b.staff?'sans colon':!b.cov?'pas d\'électricité':null;
    if(warn){c.fillStyle='rgba(16,20,26,.8)';rr(c,x0,8,w,86,18);c.fill();c.fillStyle='#ffd1c8';c.font='600 21px Outfit,system-ui';c.fillText(warn,128,50)}
    bd.tx.needsUpdate=true}
  // ---- ressources sur les tapis ----
  const IT={};for(const k in RG){IT[k]=new T.InstancedMesh(RG[k],RMAT[k],800);IT[k].castShadow=true;IT[k].frustumCulled=false;scene.add(IT[k])}
  // ---- électricité : fils, zones ----
  const wireM=new T.LineBasicMaterial({color:0x1d2228}),wireOn=new T.LineBasicMaterial({color:0xffcc44});let wires=null,wKey='';
  const zoneG=new T.CircleGeometry(RCOV,48);zoneG.rotateX(-Math.PI/2);const zones=[];
  for(let i=0;i<40;i++){const z=new T.Mesh(zoneG,new T.MeshBasicMaterial({color:0xffd15c,transparent:true,opacity:.2,depthWrite:false,toneMapped:false}));z.visible=false;z.renderOrder=4;scene.add(z);const e=new T.Mesh(new T.RingGeometry(RCOV-.06,RCOV,64),z.material.clone());e.rotation.x=-Math.PI/2;e.position.y=.003;e.material.opacity=.9;z.add(e);zones.push(z)}
  function buildWires(){if(wires)scene.remove(wires);wires=new T.Group();const pts=[],on=[];
    for(const[a,b]of S.links){const A=[a.x+.5+(a.k==='gen'?.22:0),a.k==='gen'?1.7:1.55,a.y+.5+(a.k==='gen'?-.22:0)],B=[b.x+.5+(b.k==='gen'?.22:0),b.k==='gen'?1.7:1.55,b.y+.5+(b.k==='gen'?-.22:0)];const arr=S.on.has(a)?on:pts;
      for(let i=0;i<8;i++){const f0=i/8,f1=(i+1)/8,p=f=>[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f-Math.sin(f*Math.PI)*.25,A[2]+(B[2]-A[2])*f];arr.push(...p(f0),...p(f1))}}
    [[pts,wireM],[on,wireM]].forEach(([a,m])=>{if(!a.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));wires.add(new T.LineSegments(g,m))});scene.add(wires)}
  // ---- fumée, neige, fantôme, sélection, repères ----
  const smoke=[];for(let i=0;i<120;i++){const s=new T.Mesh(new T.IcosahedronGeometry(.12,0),new T.MeshStandardMaterial({color:0xd8d8d8,transparent:true,opacity:0,flatShading:true,depthWrite:false}));s.visible=false;scene.add(s);smoke.push({m:s,a:0,v:.6})}
  const puff=(x,y,z,c,v=.6)=>{const s=smoke.find(s=>s.a<=0);if(!s)return;s.m.position.set(x,y,z);s.a=1;s.v=v;s.m.visible=true;s.m.scale.setScalar(1);s.m.material.color.copy(L(c))};
  const NF=1800,fp=new Float32Array(NF*3);for(let i=0;i<NF;i++){fp[i*3]=Math.random()*32-16;fp[i*3+1]=Math.random()*14;fp[i*3+2]=Math.random()*26-13}
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3));const flakes=new T.Points(fg,new T.PointsMaterial({color:0xffffff,size:3,sizeAttenuation:false,transparent:true,opacity:.9}));flakes.frustumCulled=false;scene.add(flakes);
  const ghost=new T.Group(),gm=new T.MeshBasicMaterial({color:0x7cff9a,transparent:true,opacity:.35,depthWrite:false}),gbox=new T.Mesh(new T.BoxGeometry(.96,.5,.96),gm);gbox.position.y=.25;
  const garr=new T.Mesh(arrowGeo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false}));garr.scale.setScalar(2.4);garr.position.set(.05,.56,0);ghost.add(gbox,garr);scene.add(ghost);
  const gzone=new T.Mesh(new T.RingGeometry(RCOV-.08,RCOV,64),new T.MeshBasicMaterial({color:0xffd15c,transparent:true,opacity:.8,depthWrite:false}));gzone.rotation.x=-Math.PI/2;gzone.position.y=.06;scene.add(gzone);
  const hl=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,.7,1)),new T.LineBasicMaterial({color:0xffd24a}));scene.add(hl);
  const ringG=new T.RingGeometry(.2,.28,28);ringG.rotateX(-Math.PI/2);const marks=[];
  for(let i=0;i<80;i++){const m=new T.Mesh(ringG,new T.MeshBasicMaterial({color:0x5ff0d2,transparent:true,opacity:.8,depthWrite:false}));const a=new T.Mesh(arrowGeo,m.material);a.scale.setScalar(1.3);a.position.y=.001;m.add(a);m.visible=false;m.renderOrder=5;scene.add(m);marks.push({m,a})}
  const tp=[[26.5,12.5],...TUTO.map(([x,y])=>[x+.5,y+.5]),[21.6,12.5]],tpts=[];for(let i=0;i<tp.length-1;i++)for(let f=0;f<1;f+=.34)tpts.push([tp[i][0]+(tp[i+1][0]-tp[i][0])*f,tp[i][1]+(tp[i+1][1]-tp[i][1])*f]);
  const beads=new T.InstancedMesh(new T.CylinderGeometry(.09,.09,.05,10),new T.MeshBasicMaterial({color:0xffa23a}),tpts.length);scene.add(beads);
  // ⚡ au-dessus des machines (vue énergie)
  const boltTex={};const bolt=k=>{if(boltTex[k])return boltTex[k];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=k==='ok'?'#ffd15c':k==='low'?'#ff9a3c':'#ff5a4a';x.beginPath();x.arc(32,32,28,0,7);x.fill();x.fillStyle='#14181e';x.beginPath();x.moveTo(36,8);x.lineTo(18,36);x.lineTo(30,36);x.lineTo(26,56);x.lineTo(46,26);x.lineTo(34,26);x.closePath();x.fill();const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return boltTex[k]=t};
  const bolts=[];for(let i=0;i<60;i++){const s=new T.Sprite(new T.SpriteMaterial({map:bolt('ok'),depthTest:false,transparent:true}));s.scale.set(.56,.56,1);s.renderOrder=11;s.visible=false;scene.add(s);bolts.push(s)}
  const ray=new T.Raycaster(),ndc=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
  let cw=1,ch=1,half=9;
  function resize(){cw=innerWidth;ch=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(cw,ch);half=Math.max(10.5,21/(cw/ch))}
  function pick(cx,cy){ndc.set(cx/cw*2-1,-(cy/ch)*2+1);ray.setFromCamera(ndc,camera);return ray.ray.intersectPlane(plane,hit)?{x:hit.x,y:hit.z}:null}
  const px=()=>ch/(2*half/cam.z);
  const v3=new T.Vector3();
  const portLinked=(b,s,kind)=>{const n=bAt(b.x+D[s][0],b.y+D[s][1]);if(!n)return false;
    if(kind==='in')return(n.k==='belt'||hasOut(n))&&n.d===opp(s);return n.k==='belt'?n.d!==opp(s):takesFrom(n,opp(s))};
  function draw(dt,now){
    if(mapv!==S.mapv){mapv=S.mapv;buildMap();snowK=-1}
    const sk=Math.round(S.snow*30);if(sk!==snowK){snowK=sk;paint()}
    const h=half/cam.z,a=cw/ch,o=OFS();Object.assign(camera,{left:-h*a,right:h*a,top:h,bottom:-h});camera.setViewOffset(cw,ch,-o[0],-o[1],cw,ch);
    camera.position.set(cam.x+OFF.x,OFF.y,cam.y+OFF.z);camera.lookAt(cam.x,0,cam.y);
    const sc=Math.max(1,1/cam.z);Object.assign(sun.shadow.camera,{left:-24*sc,right:24*sc,top:18*sc,bottom:-18*sc});sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(cam.x-12,24,cam.y+8);sun.target.position.set(cam.x,0,cam.y);
    btex.offset.y=-(S.bphase*2%1);const run=!S.paused,sn=clamp(S.snow*1.5-.3),dusk=S.season===3||S.season===2&&S.snow>.1;
    MAT.win.emissiveIntensity=dusk?1.6:.15;
    const seen=new Set(),beltTool=S.tool==='belt',showE=S.ov==='e'||S.tool==='pole'||S.tool==='gen',showR=S.ov==='r';let nm=0,nb=0;
    const mark=(x,z,d,kind)=>{if(nm>=marks.length)return;const k=marks[nm++];k.m.visible=true;k.m.position.set(x,.09,z);k.m.rotation.y=-d*Math.PI/2;const s=.85+.15*Math.sin(now*.008);k.m.scale.setScalar(s);k.m.material.color.set(kind==='in'?0x5ff0d2:0xffa04a)};
    for(const b of S.b){seen.add(b);let ob=objs.get(b);if(!ob){ob=build(b);objs.set(b,ob);scene.add(ob.g)}
      ob.g.position.set(b.x+b.w/2,0,b.y+b.h/2);ob.g.rotation.y=b.w>1?0:-b.d*Math.PI/2;
      const age=(now-ob.born)/1000;const scl=age<.35?1+Math.sin(age/.35*Math.PI)*.18*(1-age/.35)-(1-Math.min(1,age/.12))*.6:1;ob.g.scale.setScalar(scl);
      if(ob.belt){const sh=beltShape(b),key=sh.rel+'|'+sh.start+'|'+sh.end;if(key!==ob.key){ob.key=key;buildBelt(ob.belt,sh)}continue}
      if(ob.roofs)ob.roofs.forEach(r=>{if(!r.userData.m)r.userData.m=r.material;r.material=sn>.35?MAT.snow:r.userData.m});
      if(ob.flag)ob.flag.rotation.y=Math.sin(now*.003)*.3;
      if(b.k==='depot'||b.k==='port'){const src=b.k==='depot'?S.st:S.hold;ob.piles.forEach(p=>{const n=Math.min(p.ms.length,Math.ceil((src[p.r]||0)/(b.k==='depot'?4:1)));p.ms.forEach((m,i)=>m.visible=i<n)});
        if(ob.jib){const dock=S.ship.state==='quai';ob.jib.rotation.y=dock?Math.sin(now*.0007)*1.2:.0;ob.hook.position.y=dock?-.6+Math.sin(now*.0014)*.25:-.85}
        const want=new Set();for(const[s,x,y,off]of rim(b)){const n=bAt(x,y),key=s+','+off;if(n&&(n.k==='belt'||hasOut(n))&&n.d===opp(s))want.add(key);else if(beltTool&&cell(x,y)&&!cell(x,y).lock&&(!n||n.k==='belt')&&cell(x,y).t!=='mer')mark(x+.5,y+.5,opp(s),'in')}
        for(const[k,p]of ob.docks)if(!want.has(k)){ob.g.remove(p.g);ob.docks.delete(k)}
        for(const k of want)if(!ob.docks.has(k)){const[s,off]=k.split(',').map(Number);const p=port(ob.g,s,(s%2?b.h:b.w)/2-.04,'in');p.g.position.x+=s%2?off:0;p.g.position.z+=s%2?0:off;p.hatch.visible=false;p.apron.visible=p.ar2.visible=false;p.slats.forEach(x=>x.visible=false);p.lamp.material.emissive.set(0x3dff7a);ob.docks.set(k,p)}
        continue}
      if(b.k==='house'||b.k==='school'){if(ob.chim&&run&&S.sat.heat&&Math.random()<dt*(S.season>=2?2.2:.8)){v3.set(...ob.chim).applyEuler(ob.g.rotation).add(ob.g.position);puff(v3.x,v3.y,v3.z,0xcfd3d8,.45)}continue}
      if(b.k==='pole')continue;
      const w=b.work&&run;
      if(ob.piston)ob.piston.position.y=.95+(b.work?Math.sin(now*.012)*.14:0);if(ob.wheel&&w)ob.wheel.rotation[b.k==='gen'?'y':'y']+=dt*(b.k==='gen'?6:8);
      if(ob.disc&&w)ob.disc.rotation.y+=dt*16;
      if(ob.glowM)ob.glowM.emissiveIntensity=b.work?1.8+.6*Math.sin(now*.013):.05;
      if(ob.gl)ob.gl.material.opacity=b.work?.55+.2*Math.sin(now*.017):0;
      if(ob.fill){const f=b.n/K.stock.cap;ob.fill.visible=f>0;ob.fill.scale.y=Math.max(.01,f*.62);ob.fill.position.y=.1+f*.31;if(b.res)ob.fill.material.color.copy(L({fer:0xa24e28,charbon:0x2a2d33,bois:0x8a5a32,planche:0xd9a868,poisson:0x6fa3c4,lingot:0xf1c24a}[b.res]));ob.gauge.scale.y=Math.max(.01,f*.6);ob.gauge.position.y=.12+f*.3}
      if(ob.chim&&w&&Math.random()<dt*(b.k==='drill'?2:5)){v3.set(...ob.chim).applyEuler(ob.g.rotation).add(ob.g.position);puff(v3.x,v3.y,v3.z,b.k==='drill'?0x9aa0a6:b.k==='gen'?0x8a8f96:0xd8d8d8)}
      for(const p of ob.ports){const s=(b.d+p.li)%4,lk=portLinked(b,s,p.kind);if(p.kind==='out'){p.apron.visible=p.ar2.visible=!lk;p.lamp.material.emissive.set(lk?(b.work?0x3dff7a:0xffb020):0x000000);if(beltTool&&!lk){const nx=b.x+D[s][0],ny=b.y+D[s][1],c=cell(nx,ny);if(c&&(!c.b||c.b.k==='belt'))mark(nx+.5,ny+.5,s,'out')}continue}p.open+=((lk?1:0)-p.open)*Math.min(1,dt*6);
        p.hatch.position.y=.37+p.open*.22;p.hatch.scale.y=1-p.open*.8;p.slats.forEach((sl,i)=>{sl.position.y=.29+i*.07+p.open*(.25-i*.04);sl.visible=p.open<.7});p.apron.visible=p.ar2.visible=!lk;
        p.lamp.material.emissive.set(lk?(b.work?0x3dff7a:0xffb020):0x000000);p.lamp.material.color.set(lk?0x111111:0x333333);
        if(beltTool&&!lk){const nx=b.x+D[s][0],ny=b.y+D[s][1],c=cell(nx,ny);if(c&&(!c.b||c.b.k==='belt'))mark(nx+.5,ny+.5,opp(s),'in')}}
      const top=b.k==='drill'?2:b.k==='gen'?2.2:1.75;
      const show=showR||S.sel===b||(S.hover&&S.hover.x===b.x&&S.hover.y===b.y)||beltTool||!b.staff||!b.cov||(NEEDS(b).length&&b.k!=='stock'&&NEEDS(b).some(([r])=>!b.inv[r]));
      if(show&&!showE){if(!ob.badge)ob.badge=badge();drawBadge(ob.badge,b);ob.badge.sp.visible=true;ob.badge.sp.position.set(b.x+.5,top,b.y+.5)}else if(ob.badge)ob.badge.sp.visible=false;
      if(showE&&kwOf(b)&&nb<bolts.length){const s=bolts[nb++];s.visible=true;s.position.set(b.x+.5,top-.3,b.y+.5);s.material.map=bolt(!b.cov?'no':S.pw.r<1?'low':'ok')}}
    for(let i=nm;i<marks.length;i++)marks[i].m.visible=false;
    for(let i=nb;i<bolts.length;i++)bolts[i].visible=false;
    for(const[b,ob]of objs)if(!seen.has(b)){scene.remove(ob.g);if(ob.badge)scene.remove(ob.badge.sp);objs.delete(b);for(let i=0;i<6;i++)puff(ob.g.position.x+(Math.random()-.5)*.6,.15,ob.g.position.z+(Math.random()-.5)*.6,0xb59a78,.25)}
    // fils et zones du réseau
    const wk=(S.links||[]).map(([a,b])=>a.id+'-'+b.id+(S.on.has(a)?'+':'')).join(',');if(wk!==wKey){wKey=wk;buildWires()}
    let nz=0;if(showE&&S.nodes)for(const n of S.nodes){if(nz>=zones.length)break;const z=zones[nz++];z.visible=true;z.position.set(n.x+.5,.05,n.y+.5);const on=S.on.has(n);z.material.color.set(on?0xffd15c:0xff6b5a);z.children[0].material.color.set(on?0xffd15c:0xff6b5a)}
    for(let i=nz;i<zones.length;i++)zones[i].visible=false;
    for(const s of smoke)if(s.a>0){s.a-=dt*.45;s.m.position.y+=dt*s.v;s.m.position.x+=dt*.15;s.m.scale.multiplyScalar(1+dt*.6);s.m.material.opacity=Math.max(0,s.a*.6);if(s.a<=0)s.m.visible=false}
    // navire
    ship.visible=S.ship.state!=='away';ship.position.set(S.ship.x,0,2.15);ship.userData.h.position.y=Math.sin(now*.0016)*.04-.12;ship.userData.h.rotation.x=Math.sin(now*.0011)*.04;
    // ressources sur les tapis
    const cnt2={};for(const k in IT)cnt2[k]=0;
    const put=(it,x,z,ang,y)=>{const m=IT[it],i=cnt2[it]++;if(i>=800)return;dm.position.set(x,y,z);dm.rotation.set(0,ang,0);dm.scale.setScalar(1.3);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)};
    for(const b of S.b){if(b.k==='belt'&&b.item){const p=beltItemPos(b);put(b.item,p.x,p.y,p.a,.235)}
      else if(b.out&&b.out.length&&b.w===1)b.out.forEach((it,i)=>{const[x,z]=toWorld(b.d,.5,(i-.5)*.22);put(it,b.x+.5+x,b.y+.5+z,-b.d*Math.PI/2,.235)})}
    for(const k in IT){IT[k].count=cnt2[k];IT[k].instanceMatrix.needsUpdate=true}
    // neige
    const n=Math.floor(NF*clamp((S.snow-.3)/.7*.55));flakes.geometry.setDrawRange(0,n);flakes.position.set(cam.x,0,cam.y);
    if(run){for(let i=0;i<n;i++){fp[i*3+1]-=dt*(1.4+(i%7)*.15);fp[i*3]+=dt*.3;if(fp[i*3+1]<0){fp[i*3+1]=14;fp[i*3]=Math.random()*32-16}}fg.attributes.position.needsUpdate=true}
    beads.visible=S.tuto;if(S.tuto){tpts.forEach(([x,z],i)=>{const s=.8+.5*Math.max(0,Math.sin(now*.006-i*.5));dm.position.set(x,.22,z);dm.rotation.set(0,0,0);dm.scale.set(s,1,s);dm.updateMatrix();beads.setMatrixAt(i,dm.matrix)});beads.instanceMatrix.needsUpdate=true}
    const hv=S.hover;ghost.visible=false;hl.visible=false;gzone.visible=false;
    if(hv){const b=bAt(hv.x,hv.y);
      if(S.tool&&S.tool!=='rm'){ghost.visible=true;ghost.position.set(hv.x+.5,0,hv.y+.5);ghost.rotation.y=-S.rot*Math.PI/2;gm.color.set(canPlace(S.tool,hv.x,hv.y)&&afford(S.tool)?0x7cff9a:0xff5a40);const bl=S.tool==='belt',pl=S.tool==='pole';gbox.scale.set(pl?.2:1,bl?.55:pl?3:1.2,bl?.62:pl?.2:1);garr.visible=hasOut({k:S.tool})||bl;garr.position.y=bl?.3:.62;
        if(S.tool==='pole'||S.tool==='gen'){gzone.visible=true;gzone.position.set(hv.x+.5,.06,hv.y+.5)}}
      else if(b){hl.visible=true;hl.material.color.set(S.tool==='rm'?0xff5a40:0xffd24a);hl.position.set(b.x+b.w/2,.35,b.y+b.h/2);hl.scale.set(b.w,1,b.h)}}
    if(!hl.visible&&S.sel){const b=S.sel;hl.visible=true;hl.material.color.set(0xffd24a);hl.position.set(b.x+b.w/2,.35,b.y+b.h/2);hl.scale.set(b.w,1,b.h)}
    S.ev.length=0;
    ren.render(scene,camera)}
  return{el,resize,pick,draw,px};
}
