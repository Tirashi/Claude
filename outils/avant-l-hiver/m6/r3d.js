/* ---------- rendu 3D fait main (maquette 6) : deux directions, « industriel moderne » (a) et « low poly » façon Amiral ! (b) ---------- */
// Repères : le côté « sortie » d'une machine est son +x local (direction b.d). Index de côté local : 0 +x, 1 +z, 2 -x, 3 -z.
const LV=[[1,0],[0,1],[-1,0],[0,-1]];
const NEEDS=b=>{const i=recipe(b).inp;return i?Object.entries(i).map(([r,n])=>[r,n*4]):[]};
// petites icônes 2D des ressources (pastilles, panneaux)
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
// deux directions : palettes, lumières, caméra, résolution
const STY={
  a:{nom:'Industriel moderne',persp:false,aa:true,expo:1.12,hemi:[0xe9eef3,0x5b554c,.95],sun:[0xfff3e2,1.35],sunOff:[-12,24,8],fog:null,wave:.025,seg:14,
    grass:['#7d9d63','#8aa86d'],sand:'#d2c39a',water:'#3b6f8e',sea:'#2f6386',rock:'#7a7670',
    c:{conc:0xb9b7b1,concD:0x8f8d87,steel:0x8e99a4,steelD:0x434c56,clad:0x6d8295,clad2:0xcfd3d0,acc:0xf2b431,acc2:0xd8532c,roof:0x59646e,brick:0x9a4b3a,glass:0x2e4d6b,wood:0x9a6a40,hull:0x26384c,hull2:0xb33a2c,white:0xeef1f2}},
  b:{nom:'Low poly',persp:true,aa:false,expo:1.02,hemi:[0xffe0d0,0x2a4060,1.1],sun:[0xffc890,2.0],sunOff:[-16,14,-6],fog:0xe8a084,wave:.11,seg:7,
    grass:['#79ad55','#91c262'],sand:'#ecd49a',water:'#2a8aa8',sea:'#1a6a8c',rock:'#6a6378',
    c:{conc:0xd9cbb4,concD:0xb3a48c,steel:0xa8b4c0,steelD:0x3a4150,clad:0x3f86c8,clad2:0xf1e4c4,acc:0xffd23f,acc2:0xe04a3c,roof:0x3a4150,brick:0xc06a48,glass:0x2a5f9a,wood:0x8a5a32,hull:0x2a3a5a,hull2:0xe04a3c,white:0xf4f4f0}},
};
function groundCol(g,st){
  const sn=clamp(S.snow*1.6-.3-g.v*.5)*.9;
  if(g.t==='mer')return mixA(st.sea,'#bcd0dc',clamp(S.snow*1.3-.6));
  if(g.t==='eau')return mixA(st.water,'#d6e6ef',clamp(S.snow*1.4-.4));
  const gr=mix(st.grass[0],st.grass[1],g.v);
  const base=g.t==='fer'?'#9a7656':g.t==='charbon'?'#6d6a62':g.t==='cuivre'?'#8f7a5c':g.t==='sable'?st.sand:g.t==='mont'?st.rock:g.t==='col'?'#9c9478':g.t==='foret'?mix(st.grass[0],'#5f8c48',.5):gr;
  return mixA(base[0]==='#'?base:rgb2hex(base),'#eef2f5',g.t==='mont'?Math.max(sn,.15):sn)}

function R3D(sk){
  const T=THREE,st=STY[sk],C=st.c,LP=st.persp;
  const ren=new T.WebGLRenderer({antialias:st.aa,alpha:true});ren.setClearColor(0,0);ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=st.expo;ren.shadowMap.enabled=true;ren.shadowMap.type=LP?T.PCFShadowMap:T.PCFSoftShadowMap;
  const el=ren.domElement;if(LP)el.style.imageRendering='pixelated';$('#scene').appendChild(el);
  const L=h=>new T.Color(h).convertSRGBToLinear();
  const scene=new T.Scene(),OFF=new T.Vector3(6,16,13);
  const camera=LP?new T.PerspectiveCamera(30,1,.5,400):new T.OrthographicCamera(-1,1,1,-1,.1,200);
  if(st.fog)scene.fog=new T.Fog(L(st.fog),40,90);
  const hemi=new T.HemisphereLight(L(st.hemi[0]),L(st.hemi[1]),st.hemi[2]);scene.add(hemi);
  const sun=new T.DirectionalLight(L(st.sun[0]),st.sun[1]);sun.castShadow=true;sun.shadow.mapSize.set(LP?2048:4096,LP?2048:4096);Object.assign(sun.shadow.camera,{left:-26,right:26,top:20,bottom:-20,near:1,far:120});sun.shadow.bias=LP?-.002:-.0004;sun.shadow.normalBias=.02;
  scene.add(sun,sun.target);
  const MM={};const M=(c,o)=>{const k=c+JSON.stringify(o||{});return MM[k]||(MM[k]=new T.MeshStandardMaterial(Object.assign({color:L(c),roughness:.75,metalness:0,flatShading:true},o||{})))};
  const mesh=(g,m,x,y,z,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;return o};
  const sg=st.seg;
  const G={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,sg),cyl6:new T.CylinderGeometry(1,1,1,6),cone:new T.ConeGeometry(1,1,LP?6:8),cone4:new T.ConeGeometry(1,1,4),cone6:new T.ConeGeometry(1,1,6),sph:new T.SphereGeometry(1,LP?6:14,LP?4:10),dode:new T.DodecahedronGeometry(1,0),ico:new T.IcosahedronGeometry(1,0)};
  const MAT={conc:M(C.conc,{roughness:.9}),concD:M(C.concD,{roughness:.9}),steel:M(C.steel,{metalness:LP?.1:.55,roughness:.4}),steelD:M(C.steelD,{metalness:LP?.1:.4,roughness:.55}),clad:M(C.clad,{roughness:.6,metalness:LP?0:.2}),clad2:M(C.clad2,{roughness:.7}),
    acc:M(C.acc,{roughness:.5}),acc2:M(C.acc2,{roughness:.55}),roof:M(C.roof,{roughness:.65,metalness:LP?0:.2}),brick:M(C.brick),glass:M(C.glass,{roughness:.2,metalness:.3}),wood:M(C.wood),hull:M(C.hull,{roughness:.6}),hull2:M(C.hull2),white:M(C.white),
    copper:M(0xc8692e,{metalness:LP?.1:.6,roughness:.35}),dark:M(0x24282e),snow:M(0xf4f7fa),plaster:M(0xe6dcc6),
    black:new T.MeshBasicMaterial({color:0x07080a}),inF:M(0x2f9a8f,{roughness:.45,metalness:.25}),outF:M(0xe57a26,{roughness:.45,metalness:.25}),hatch:M(0x9fd2c8,{roughness:.6}),
    win:new T.MeshStandardMaterial({color:L(0x2a3440),emissive:L(0xffb34a),emissiveIntensity:0,roughness:.3,flatShading:true}),
    glow:new T.MeshStandardMaterial({color:L(0x2a0a00),emissive:L(0xff7a1a),emissiveIntensity:0})};
  const P=(g,m,sx,sy,sz,x,y,z,par)=>{const o=mesh(g,m,x,y,z);o.scale.set(sx,sy,sz);par.add(o);return o};
  const up=new T.Vector3(0,1,0);
  const beam=(a,b,r,m,par)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=mesh(G.cyl6,m,0,0,0);o.scale.set(r,d.length(),r);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(up,d.normalize());par.add(o);return o};
  const roofGeo=(()=>{const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(0,1);s.lineTo(.5,0);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.rotateY(Math.PI/2);return g})();
  const roof=(par,m,w,d,h,x,y,z)=>{const o=mesh(roofGeo,m,x,y,z);o.scale.set(w,h,d);par.add(o);return o};
  // toit en dents de scie (usines) : n dents le long de z, vitrage sur la face raide
  const sawGeo=(()=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(1,0);s.lineTo(1,1);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(-.5,0,-.5);return g})();
  function sawRoof(par,w,d,h,n,x,y,z){const out=[];for(let i=0;i<n;i++){const o=mesh(sawGeo,MAT.roof,x,y,z-d/2+d/n*(i+.5));o.rotation.y=Math.PI/2;o.scale.set(d/n,h,w);par.add(o);out.push(o);P(G.box,MAT.glass,w*.9,h*.8,.02,x,y+h*.45,z-d/2+d/n*(i+1)-.012,par)}return out}
  function merge(parts){let n=0;const gs=parts.map(([g,c])=>{const q=g.index?g.toNonIndexed():g;n+=q.attributes.position.count;return[q,c]});
    const pos=new Float32Array(n*3),nor=new Float32Array(n*3),cl=new Float32Array(n*3);let o=0;
    for(const[q,c]of gs){q.computeVertexNormals();pos.set(q.attributes.position.array,o*3);nor.set(q.attributes.normal.array,o*3);const cc=L(c);for(let i=0;i<q.attributes.position.count;i++){cl[(o+i)*3]=cc.r;cl[(o+i)*3+1]=cc.g;cl[(o+i)*3+2]=cc.b}o+=q.attributes.position.count}
    const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(pos,3));r.setAttribute('normal',new T.BufferAttribute(nor,3));r.setAttribute('color',new T.BufferAttribute(cl,3));return r}
  const tf=(g,sx,sy,sz,x,y,z,ry=0,rx=0)=>{g=g.clone();g.scale(sx,sy,sz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);return g};

  // ---- ressources ----
  const VC=o=>new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.75,flatShading:true},o||{}));
  const cy10=new T.CylinderGeometry(1,1,1,LP?6:10);
  const ingotG=c=>{const g=new T.BoxGeometry(.28,.09,.14).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*.78);p.setZ(i,p.getZ(i)*.7)}g.translate(0,.045,0);return merge([[g,c]])};
  const ore=(a,b,c)=>merge([[tf(G.dode,.1,.08,.09,-.04,.05,.02,.4),a],[tf(G.dode,.08,.07,.08,.06,.05,-.04,1.2),b],[tf(G.dode,.035,.03,.035,-.02,.11,-.03),c],[tf(G.dode,.03,.03,.03,.08,.09,.03),c]]);
  const RG={fer:ore(0xa24e28,0xc4683a,0xf2a463),cuivre:ore(0x8a4a2a,0xc8763c,0x5fd0a8),
    charbon:merge([[tf(G.dode,.1,.08,.09,-.04,.05,.02,.4),0x1a1c20],[tf(G.dode,.085,.07,.08,.06,.05,-.04,1.2),0x2c3037],[tf(G.dode,.05,.045,.05,0,.1,.05,2),0x3b414b]]),
    bois:merge([[tf(cy10,.075,.3,.075,0,0,-.04,0,Math.PI/2),0x6b4628],[tf(cy10,.065,.28,.065,0,0,.07,0,Math.PI/2),0x7d5230]]),
    lingot:ingotG(0xb4bec8),lcuivre:ingotG(0xd9733a),
    plaque:merge([[tf(G.box,.3,.025,.22,0,.015,0),0x7d8892],[tf(G.box,.3,.025,.22,.01,.045,-.01,.06),0xaab4be]]),
    fil:merge([[tf(cy10,.08,.18,.08,0,.09,0,0,Math.PI/2),0xc8692e],[tf(cy10,.11,.025,.11,0,.09,-.1,0,Math.PI/2),0x3a3f46],[tf(cy10,.11,.025,.11,0,.09,.1,0,Math.PI/2),0x3a3f46]]),
    poisson:(()=>{const b=tf(G.sph,.13,.055,.06,0,.06,0),t=tf(G.cone4,.06,.09,.02,.15,.06,0);t.rotateZ(Math.PI/2);t.translate(.02,0,0);return merge([[b,0x6fa3c4],[t,0x5a88a8],[tf(G.sph,.09,.03,.045,-.01,.045,0),0xdcecf4]])})()};
  {const g=RG.bois,n=g.attributes.normal,c=g.attributes.color,k=L(0xe6bd7f);for(let i=0;i<n.count;i++)if(Math.abs(n.getZ(i))>.7)c.setXYZ(i,k.r,k.g,k.b)}
  const RMAT={fer:VC({roughness:.85}),cuivre:VC({roughness:.7,metalness:.2}),charbon:VC({roughness:.32,metalness:.25}),bois:VC({roughness:.85}),lingot:VC({roughness:.3,metalness:.7}),lcuivre:VC({roughness:.3,metalness:.7,emissive:L(0x2a0e00),emissiveIntensity:.5}),
    plaque:VC({roughness:.35,metalness:.6}),fil:VC({roughness:.4,metalness:.5}),poisson:VC({roughness:.3,metalness:.2})};

  // ---- terrain ----
  let mapv=-1,snowK=-1;const deco=[];let snowCaps=null,folMats=[],terr=null,tiles=null;
  const base=mesh(new T.BoxGeometry(W+.5,1.4,H+.5),M(LP?0x8a6a4a:0x5e4632),W/2,-1.45,H/2,false);scene.add(base);
  // la mer, à facettes et qui ondule, tout autour de la carte
  const SX0=-40,SX1=W+40,SZ0=-40,SZ1=H+40;
  const seaG=new T.PlaneGeometry(SX1-SX0,SZ1-SZ0,LP?90:40,LP?78:34).toNonIndexed();seaG.rotateX(-Math.PI/2);seaG.translate((SX0+SX1)/2,-.14,(SZ0+SZ1)/2);
  const spos=seaG.attributes.position,sbase=Float32Array.from(spos.array);seaG.computeVertexNormals();
  const seaM=new T.MeshStandardMaterial({color:L(st.sea),roughness:LP?.62:.25,metalness:LP?.05:.25,flatShading:LP});const sea=mesh(seaG,seaM,0,0,0,false);scene.add(sea);
  const water=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({color:L(st.water),roughness:.2,metalness:.2,flatShading:true}),W*H);scene.add(water);
  const dm=new T.Object3D(),col=new T.Color();
  const height=(x,y)=>{const c=cell(x,y);return!c?0:c.t==='mer'?-.6:c.t==='eau'?-.3:c.t==='mont'?.16:c.t==='sable'?.0:.02+hsh(x,y,11)*(LP?.16:.03)};
  function cornerH(x,y){let lo=9;for(const[dx,dy]of[[0,0],[-1,0],[0,-1],[-1,-1]]){const c=cell(x+dx,y+dy);if(c)lo=Math.min(lo,height(x+dx,y+dy))}return lo===9?0:lo+(lo>0?hsh(x,y,5)*(LP?.12:.0):0)}
  function buildTerrain(){if(terr)scene.remove(terr);if(tiles)scene.remove(tiles);
    if(LP){// relief à facettes : deux triangles par case, une couleur par case
      const pos=[],cl=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const h00=cornerH(x,y),h10=cornerH(x+1,y),h01=cornerH(x,y+1),h11=cornerH(x+1,y+1);
        pos.push(x,h00,y, x,h01,y+1, x+1,h10,y, x+1,h10,y, x,h01,y+1, x+1,h11,y+1)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(pos.length),3));g.computeVertexNormals();
      terr=mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}),0,0,0,false);terr.receiveShadow=true;scene.add(terr)}
    else{tiles=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true}),W*H);tiles.receiveShadow=true;
      S.g.forEach((g,i)=>{const x=i%W,y=(i/W)|0,top=g.t==='mer'?-.42:g.t==='eau'?-.24:g.t==='herbe'?g.v*.05:g.t==='mont'?.14:.03,h=top+.6;dm.position.set(x+.5,top-h/2,y+.5);dm.rotation.set(0,0,0);dm.scale.set(1,h,1);dm.updateMatrix();tiles.setMatrixAt(i,dm.matrix)});scene.add(tiles)}}
  function inst(geo,mat,list,shadow=true){const m=new T.InstancedMesh(geo,mat,Math.max(1,list.length));list.forEach((t,i)=>{dm.position.set(t[0],t[1],t[2]);dm.rotation.set(t[6]||0,t[3]||0,0);dm.scale.set(t[4],t[5]??t[4],t[7]??t[4]);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)});m.count=list.length;m.castShadow=shadow;m.receiveShadow=true;scene.add(m);deco.push(m);return m}
  const fogM=(()=>{const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');for(let i=0;i<260;i++){const px=Math.random()*256,py=Math.random()*256,r=14+Math.random()*30,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(240,245,250,.5)');g.addColorStop(1,'rgba(240,245,250,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}
    const m=x.getImageData(0,0,256,256);for(let py=0;py<256;py++)for(let px=0;px<256;px++){const k=(py*256+px)*4,e=Math.min(1,px/40,(256-py)/20,py/20);m.data[k+3]=Math.min(255,(m.data[k+3]*.6+150)*e)}x.putImageData(m,0,0);
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.85,fog:false})})();
  function buildMap(){deco.forEach(m=>scene.remove(m));deco.length=0;buildTerrain();let nw=0;
    S.g.forEach((g,i)=>{if(g.t==='eau'){const x=i%W,y=(i/W)|0;dm.position.set(x+.5,-.1,y+.5);dm.rotation.set(-Math.PI/2,0,0);dm.scale.set(1,1,1);dm.updateMatrix();water.setMatrixAt(nw++,dm.matrix)}});water.count=nw;water.instanceMatrix.needsUpdate=true;
    const F=[],FE=[],DF=[],DC=[],DU=[],RK=[],MR=[],MS=[];
    S.g.forEach((g,i)=>{const x=i%W,y=(i/W)|0;
      if(g.t==='foret')for(let k=0;k<2;k++)F.push([x+.25+hsh(x,y,k)*.5,y+.25+hsh(x,y,k+2)*.5,hsh(x,y,k+8)*6,.8+hsh(x,y,k+4)*.5]);
      if(g.t==='fer'||g.t==='charbon'||g.t==='cuivre')for(let k=0;k<4;k++)({fer:DF,charbon:DC,cuivre:DU})[g.t].push([x+.2+hsh(x,y,k)*.6,0,y+.2+hsh(x,y,k+3)*.6,hsh(x,y,k+1)*6,.95+hsh(x,y,k+6)*.5]);
      if(g.t==='roche')RK.push([x+.5,.1,y+.5,hsh(x,y,2)*6,.3,.22]);
      if(g.t==='mont'){const far=Math.min(...[-2,-1,1,2].map(d=>{const c=cell(x+d,y);return c&&c.t!=='mont'?Math.abs(d):3})),hh=.9+(far-1)*.55+hsh(x,y,9)*.9,r=.62+hsh(x,y,4)*.25,px=x+.5+(hsh(x,y,1)-.5)*.35,pz=y+.5+(hsh(x,y,2)-.5)*.35,ro=hsh(x,y,3)*6;
        MR.push([px,.14+hh/2,pz,ro,r,hh]);if(hh>1.3)MS.push([px,.14+hh*.83,pz,ro,r*.36,hh*.34])}
      if(g.t==='herbe'&&g.v>.86)FE.push([x+.3+hsh(x,y,5)*.4,.06,y+.3+hsh(x,y,6)*.4,hsh(x,y,7)*6,.07,.14])});
    folMats=LP?[M(0x3f7a3c),M(0x4e9447),M(0x6aab57)]:[M(0x356f40),M(0x41804a),M(0x4f9152)];
    inst(G.cyl6,M(0x6b4a2f),F.map(t=>[t[0],.12*t[3],t[1],t[2],.05*t[3],.24*t[3]]));
    [[.32,.5,.42],[.25,.42,.7],[.16,.34,.95]].forEach(([r,h,y],k)=>inst(G.cone,folMats[k],F.map(t=>[t[0],y*t[3],t[1],t[2],r*t[3],h*t[3]])));
    snowCaps=inst(G.cone,MAT.snow,F.map(t=>[t[0],1.06*t[3],t[1],t[2],.1*t[3],.16*t[3]]));
    inst(RG.fer,RMAT.fer,DF);inst(RG.charbon,RMAT.charbon,DC);inst(RG.cuivre,RMAT.cuivre,DU);inst(G.dode,M(0x8f959b),RK);
    inst(G.cone6,M(LP?0x7a6f80:0x7d7468),MR);inst(G.cone6,MAT.snow,MS,false);inst(G.cone,folMats[2],FE,false);
    if(!S.col){const hy=3,f=mesh(new T.PlaneGeometry(W-48+2,H+3),fogM,0,0,0,false);f.rotation.x=-Math.PI/2;f.position.set((48+W+2)/2+6/16*hy,hy,H/2+13/16*hy);f.renderOrder=3;scene.add(f);deco.push(f);
      const cs=S.g.map((g,i)=>g.t==='col'?i%W:99),x0=Math.min(...cs),g=new T.Group();
      for(let y=18;y<=20;y++){P(G.box,MAT.acc2,.12,.6,.12,x0+.2,.3,y+.15,g);P(G.box,MAT.acc2,.12,.6,.12,x0+.2,.3,y+.85,g)}[.25,.5].forEach(h=>P(G.box,MAT.acc,.08,.1,3,x0+.2,h,19.5,g));scene.add(g);deco.push(g)}}
  function paint(){
    if(terr){const c=terr.geometry.attributes.color;let k=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g=S.g[y*W+x],v=groundCol(g,st),f=g.lock?.78:1;col.setRGB(v[0]/255*.9*f,v[1]/255*.88*f,v[2]/255*.84*f).convertSRGBToLinear();for(let i=0;i<6;i++){c.setXYZ(k++,col.r,col.g,col.b)}}c.needsUpdate=true}
    if(tiles){S.g.forEach((g,i)=>{const c=groundCol(g,st);col.setRGB(c[0]/255*.8,c[1]/255*.78,c[2]/255*.74).convertSRGBToLinear();if(g.lock)col.multiplyScalar(.8);tiles.setColorAt(i,col)});tiles.instanceColor.needsUpdate=true}
    const sn=clamp(S.snow*1.5-.3);seaM.color.copy(L(mix(st.sea,'#9fb8c8',sn*.35)));water.material.color.copy(L(mix(st.water,'#dfeaf0',clamp(S.snow*1.4-.5))));
    const fc=LP?['#3f7a3c','#4e9447','#6aab57']:['#356f40','#41804a','#4f9152'];fc.forEach((c,k)=>folMats[k]&&folMats[k].color.copy(L(mix(c,'#e9eef1',sn*(.2+k*.2)))));if(snowCaps)snowCaps.visible=sn>.15;
    sun.color.copy(L(mix(rgb2hex('rgb('+new T.Color(st.sun[0]).toArray().map(v=>v*255|0).join(',')+')'),'#dfe9ff',S.snow*.7)));if(scene.fog)scene.fog.color.copy(L(mix('#e8a084','#c8b8c8',S.snow*.6)))}

  // ---- tapis ----
  const bt=document.createElement('canvas');bt.width=64;bt.height=64;{const c=bt.getContext('2d');c.fillStyle=LP?'#2a2e36':'#24272c';c.fillRect(0,0,64,64);c.fillStyle='#30343a';for(let i=0;i<64;i+=4)c.fillRect(0,i,64,1);c.fillStyle='#4a5058';c.fillRect(0,0,64,6);
    c.strokeStyle='rgba(240,190,80,.55)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(18,44);c.lineTo(32,28);c.lineTo(46,44);c.stroke()}
  const btex=new T.CanvasTexture(bt);btex.wrapS=btex.wrapT=T.RepeatWrapping;btex.encoding=T.sRGBEncoding;btex.anisotropy=4;if(LP){btex.magFilter=T.NearestFilter}
  const BMAT={top:new T.MeshStandardMaterial({map:btex,roughness:.85}),rail:M(LP?0x5e6878:0x37404c,{metalness:LP?.1:.5,roughness:.45,side:T.DoubleSide}),lip:M(C.acc,{roughness:.45,side:T.DoubleSide}),bed:M(0x1d2024,{side:T.DoubleSide})};
  function ribbon(pts,a,b,y,uv){const pos=[],nor=[],uvs=[],idx=[];pts.forEach((p,i)=>{const nx=-p.tz,nz=p.tx;pos.push(p.x+nx*a,y,p.z+nz*a,p.x+nx*b,y,p.z+nz*b);nor.push(0,1,0,0,1,0);uvs.push(0,p.s*uv,1,p.s*uv);if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(idx);return g}
  function wall(pts,o,y0,y1){const pos=[],idx=[];pts.forEach((p,i)=>{const nx=-p.tz,nz=p.tx;pos.push(p.x+nx*o,y0,p.z+nz*o,p.x+nx*o,y1,p.z+nz*o);if(i){const k=i*2;idx.push(k-2,k,k-1,k-1,k,k+1)}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
  const BG={};
  function beltGeo(rel){if(BG[rel])return BG[rel];const pts=beltPts(rel,rel?(LP?6:16):1),r={};r.top=ribbon(pts,-.27,.27,.225,2);r.bed=ribbon(pts,-.31,.31,.13,1);
    r.rail=[wall(pts,-.37,.12,.27),wall(pts,-.31,.12,.27),wall(pts,.31,.12,.27),wall(pts,.37,.12,.27)];r.lip=[ribbon(pts,-.38,-.3,.275,1),ribbon(pts,.3,.38,.275,1)];r.mid=pts[Math.floor(pts.length/2)];return BG[rel]=r}
  function buildBelt(g,sh){while(g.children.length)g.remove(g.children[0]);const r=beltGeo(sh.rel);
    const add=(geo,m,cs=true)=>{const o=new T.Mesh(geo,m);o.castShadow=cs;o.receiveShadow=true;g.add(o);return o};
    add(r.top,BMAT.top,false);add(r.bed,BMAT.bed,false);r.rail.forEach(w=>add(w,BMAT.rail));r.lip.forEach(w=>add(w,BMAT.lip,false));
    const m=r.mid,nx=-m.tz,nz=m.tx;[-1,1].forEach(s=>P(G.box,MAT.steelD,.05,.13,.05,m.x+nx*.33*s,.065,m.z+nz*.33*s,g));
    const cap=(x,z,tx,tz,stop)=>{const ro=P(G.cyl,MAT.steel,.075,.66,.075,x,.19,z,g);ro.quaternion.setFromUnitVectors(up,new T.Vector3(-tz,0,tx));
      if(stop){const b=P(G.box,MAT.acc,.05,.12,.7,x+tx*.04,.27,z+tz*.04,g);b.rotation.y=-Math.atan2(tz,tx)}};
    const pts=beltPts(sh.rel,1);if(sh.rel)pts[0]={x:0,z:sh.rel===3?.5:-.5,tx:0,tz:sh.rel===3?-1:1};
    if(sh.start)cap(pts[0].x+pts[0].tx*.06,pts[0].z+pts[0].tz*.06,pts[0].tx,pts[0].tz,false);if(sh.end)cap(.44,0,1,0,true)}

  // ---- bouches ----
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,190,90,1)');gr.addColorStop(.4,'rgba(255,120,30,.5)');gr.addColorStop(1,'rgba(255,90,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
  function glowSprite(g,x,y,z,s){const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));sp.position.set(x,y,z);sp.scale.set(s,s,s);g.add(sp);return sp}
  const arrowGeo=(()=>{const s=new T.Shape();s.moveTo(-.07,-.08);s.lineTo(.07,0);s.lineTo(-.07,.08);s.lineTo(-.03,0);s.closePath();const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g})();
  function port(par,li,hw,kind){const g=new T.Group();g.position.set(LV[li][0]*hw,0,LV[li][1]*hw);g.rotation.y=-li*Math.PI/2;par.add(g);const F=kind==='in'?MAT.inF:MAT.outF;
    P(G.box,MAT.black,.02,.27,.5,.006,.37,0,g);P(G.box,F,.1,.46,.1,.04,.33,-.3,g);P(G.box,F,.1,.46,.1,.04,.33,.3,g);P(G.box,F,.12,.1,.72,.045,.58,0,g);P(G.box,MAT.acc,.125,.025,.72,.045,.64,0,g);P(G.box,F,.22,.05,.62,.09,.205,0,g);
    const apron=P(G.box,F,.36,.02,.7,.22,.012,0,g);apron.material=apron.material.clone();apron.material.transparent=true;apron.material.opacity=.55;
    const ar=new T.Mesh(arrowGeo,new T.MeshBasicMaterial({color:kind==='in'?0xbff5ec:0xffe0b0}));ar.scale.setScalar(1.4);ar.position.set(.11,.233,0);ar.rotation.y=kind==='in'?Math.PI:0;g.add(ar);
    const ar2=new T.Mesh(arrowGeo,ar.material);ar2.scale.setScalar(1.8);ar2.position.set(.3,.025,0);ar2.rotation.y=ar.rotation.y;g.add(ar2);
    const hatch=P(G.box,kind==='in'?MAT.hatch:MAT.outF,.025,.26,.5,.02,.37,0,g);const slats=[];for(let i=0;i<3;i++)slats.push(P(G.box,MAT.steelD,.03,.015,.5,.034,.29+i*.07,0,g));
    const lamp=P(G.sph,new T.MeshStandardMaterial({color:0x222222,emissive:0x000000}),.05,.05,.05,.07,.7,0,g);if(kind==='out'){hatch.visible=false;slats.forEach(x=>x.visible=false)}
    return{g,hatch,lamp,kind,li,open:0,apron,ar2,slats}}

  // ---- bâtiments industriels ----
  const stack=(g,x,z,h,r)=>{for(let i=0;i<4;i++)P(G.cyl,i%2?MAT.white:MAT.acc2,r,h/4,r,x,h/8+i*h/4,z,g);P(G.cyl,MAT.steelD,r*1.15,.05,r*1.15,x,h+.02,z,g);return[x,h+.08,z]};
  function body(g,b){const k=b.k,v=(b.x*7+b.y*13)%4;
    if(k==='drill'){P(G.box,MAT.conc,.92,.08,.92,0,.04,0,g);P(G.box,MAT.clad,.7,.42,.62,-.05,.29,0,g);P(G.box,MAT.roof,.74,.04,.66,-.05,.52,0,g);
      [[-.3,-.33],[-.3,.33]].forEach(([x,z])=>{beam([x,.5,z],[.05,1.5,0],.03,MAT.steelD,g);beam([.32,.08,z],[.05,1.5,0],.03,MAT.steelD,g)});beam([-.3,.95,-.25],[-.3,.95,.25],.02,MAT.steelD,g);
      const o={hw:.4};o.wheel=P(G.cyl,MAT.acc,.2,.05,.2,.05,1.5,0,g);o.wheel.rotation.x=Math.PI/2;o.piston=P(G.cyl,MAT.steel,.05,.6,.05,.2,.6,0,g);
      P(G.box,MAT.acc,.3,.06,.06,.2,.92,0,g);o.chim=[-.25,.7,.2];return o}
    if(k==='smelter'){P(G.box,MAT.conc,.94,.12,.94,0,.06,0,g);const f=P(G.cyl,MAT.steelD,.3,.7,.3,-.05,.47,0,g);P(G.cyl,MAT.acc2,.31,.05,.31,-.05,.3,0,g);P(G.cyl,MAT.acc2,.31,.05,.31,-.05,.66,0,g);
      const t=mesh(G.cone,MAT.steelD,-.05,.95,0);t.scale.set(.3,.26,.3);g.add(t);beam([-.05,1.05,0],[-.3,.75,-.3],.04,MAT.steel,g);
      const o={hw:.42,chim:stack(g,-.3,-.3,1.5,.07)};P(G.box,MAT.clad2,.3,.3,.4,.25,.21,.2,g);o.glowM=MAT.glow.clone();P(G.box,o.glowM,.12,.1,.04,.12,.2,.0,g);o.gl=glowSprite(g,.15,.25,0,.6);return o}
    if(k==='wire'){P(G.box,MAT.conc,.94,.08,.94,0,.04,0,g);P(G.box,MAT.clad,.82,.42,.76,0,.29,0,g);const o={hw:.42,roofs:sawRoof(g,.82,.76,.2,3,0,.5,0)};
      o.spools=[0,1].map(i=>{const s=P(G.cyl,MAT.copper,.1,.14,.1,.18,.65+i*.0,-.2+i*.4,g);s.rotation.z=Math.PI/2;return s});P(G.box,MAT.steelD,.04,.12,.5,.18,.58,0,g);return o}
    if(k==='press'){P(G.box,MAT.conc,.94,.08,.94,0,.04,0,g);P(G.box,MAT.clad2,.8,.34,.74,0,.25,0,g);P(G.box,MAT.roof,.84,.04,.78,0,.43,0,g);
      [-.22,.22].forEach(z=>P(G.box,MAT.acc,.14,.6,.1,0,.74,z,g));P(G.box,MAT.acc,.18,.16,.56,0,1.1,0,g);const o={hw:.42};o.ram=P(G.box,MAT.steel,.16,.3,.26,0,.75,0,g);
      for(let i=0;i<3;i++)P(G.box,MAT.steel,.3,.03,.22,-.25,.48+i*.035,.22,g);return o}
    if(k==='saw'){P(G.box,MAT.concD,.9,.06,.9,0,.03,0,g);P(G.box,MAT.clad2,.4,.3,.36,-.2,.2,-.2,g);const o={hw:.4,roofs:[roof(g,MAT.roof,.46,.42,.16,-.2,.35,-.2)]};
      for(let i=0;i<6;i++){const l=P(G.cyl,MAT.wood,.06,.55,.06,.15,.1+Math.floor(i/3)*.11,-.1+(i%3)*.13+Math.floor(i/3)*.06,g);l.rotation.x=Math.PI/2}
      P(G.box,MAT.acc,.22,.16,.3,-.2,.14,.28,g);const arm=beam([-.2,.25,.28],[.1,.75,.2],.03,MAT.acc,g);beam([.1,.75,.2],[.18,.45,.05],.025,MAT.acc,g);o.disc=null;return o}
    if(k==='fishery'){P(G.box,MAT.wood,.9,.06,.9,0,.2,0,g);[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]].forEach(([x,z])=>P(G.box,MAT.steelD,.06,.25,.06,x,.1,z,g));
      P(G.box,MAT.clad,.5,.34,.46,-.12,.4,-.14,g);const o={hw:.42,roofs:[roof(g,MAT.roof,.6,.56,.18,-.12,.57,-.14)]};
      const bt=new T.Group();bt.position.set(.0,.0,.62);g.add(bt);P(G.box,MAT.hull2,.6,.14,.22,0,.02,0,bt);P(G.box,MAT.white,.18,.14,.16,-.12,.16,0,bt);beam([.12,.08,0],[.24,.45,0],.015,MAT.steelD,bt);o.boat=bt;return o}
    if(k==='gen'){P(G.box,MAT.conc,.96,.1,.96,0,.05,0,g);P(G.box,MAT.clad,.84,.5,.6,0,.35,.12,g);P(G.box,MAT.roof,.88,.04,.64,0,.62,.12,g);
      const o={hw:.44,chim:stack(g,.25,-.3,1.7,.08)};o.chim2=stack(g,-.05,-.3,1.4,.07);P(G.box,MAT.steelD,.3,.3,.26,-.28,.55,-.28,g);P(G.box,MAT.dark,.26,.04,.22,-.28,.71,-.28,g);
      o.wheel=P(G.cyl,MAT.steel,.16,.05,.16,-.2,.32,.43,g);o.wheel.rotation.x=Math.PI/2;o.glowM=MAT.glow.clone();P(G.box,o.glowM,.24,.1,.02,.15,.22,.425,g);o.gl=glowSprite(g,.15,.25,.48,.5);return o}
    if(k==='pole'){const h=1.7;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>beam([a*.2,0,c*.2],[a*.05,h,c*.05],.022,MAT.steel,g));
      [.5,1.0].forEach(y=>{const s=.2-.15*y/h;[[-s,-s,s,-s],[s,-s,s,s],[s,s,-s,s],[-s,s,-s,-s]].forEach(([a,b2,c,d])=>beam([a,y,b2],[c,y,d],.012,MAT.steel,g))});
      P(G.box,MAT.steelD,.7,.04,.05,0,h-.1,0,g);P(G.box,MAT.steelD,.5,.04,.05,0,h-.35,0,g);[-.3,0,.3].forEach(x=>P(G.cyl,MAT.white,.025,.1,.025,x,h-.04,0,g));P(G.box,MAT.conc,.5,.04,.5,0,.02,0,g);return{hw:0}}
    if(k==='stock'){P(G.box,MAT.conc,.9,.08,.9,0,.04,0,g);[[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]].forEach(([x,z])=>P(G.box,MAT.steelD,.05,.3,.05,x,.22,z,g));
      P(G.cyl,MAT.steel,.36,.66,.36,0,.7,0,g);const t=mesh(G.cone,MAT.steel,0,1.15,0);t.scale.set(.36,.24,.36);g.add(t);const fu=mesh(G.cone,MAT.steel,0,.3,0);fu.scale.set(.36,.2,.36);fu.rotation.x=Math.PI;g.add(fu);
      P(G.box,MAT.dark,.06,.6,.02,0,.7,.37,g);const o={hw:.4};o.fill=P(G.box,M(0xffffff),.05,1,.03,0,.4,.375,g);o.fill.material=o.fill.material.clone();o.gauge=o.fill;for(let i=0;i<6;i++)P(G.box,MAT.acc,.02,.02,.08,.34,.42+i*.1,.1,g);return o}
    if(k==='house'){const o={hw:.4,roofs:[],win:[]};[-.22,.22].forEach((x,i)=>{const w=i?MAT.brick:(v%2?MAT.brick:MAT.plaster);P(G.box,MAT.concD,.42,.06,.64,x,.03,0,g);P(G.box,w,.38,.46,.58,x,.29,0,g);o.roofs.push(roof(g,MAT.roof,.42,.64,.2,x,.52,0));
      P(G.box,MAT.wood,.1,.2,.02,x,.16,.295,g);o.win.push(P(G.box,MAT.win,.1,.08,.02,x,.38,.295,g));P(G.box,MAT.brick,.07,.2,.07,x+.1,.66,-.12,g)});o.chim=[.32,.8,-.12];return o}}
  function rim(b){const r=[];for(let i=0;i<b.w;i++){r.push([3,b.x+i,b.y-1,i-(b.w-1)/2],[1,b.x+i,b.y+b.h,i-(b.w-1)/2])}for(let j=0;j<b.h;j++){r.push([2,b.x-1,b.y+j,j-(b.h-1)/2],[0,b.x+b.w,b.y+j,j-(b.h-1)/2])}return r}
  const PILE={lingot:[.3,.1,.16],lcuivre:[.3,.1,.16],plaque:[.32,.05,.24],fil:[.26,.2,.26],bois:[.34,.08,.1],charbon:[.16,.12,.16],poisson:[.24,.07,.1],fer:[.16,.12,.16],cuivre:[.16,.12,.16]};
  function pile(g,r,x,z,max){const p={r,ms:[]};const[sx,sy,sz]=PILE[r];P(G.box,MAT.wood,sx*3.1,.03,sz*2.8,x,.015,z,g);for(let i=0;i<max;i++){const m=new T.Mesh(RG[r],RMAT[r]);const lay=Math.floor(i/6),k=i%6;m.position.set(x+(k%3-1)*sx*.95,.03+lay*sy*1.1,z+(Math.floor(k/3)-.5)*sz*1.3);m.castShadow=true;m.visible=false;g.add(m);p.ms.push(m)}return p}
  // ---- port : quatre niveaux qui apparaissent avec les livraisons ----
  const CONT=[0xc0392b,0x2e86c1,0xf2b431,0x27ae60,0xe67e22,0x8e44ad,0xd0d3d4];
  function container(par,x,y,z,c,ry=0){const o=P(G.box,M(c,{roughness:.6}),.5,.22,.22,x,y,z,par);o.rotation.y=ry;return o}
  function jibCrane(par,x,z){const c=new T.Group();c.position.set(x,0,z);par.add(c);P(G.box,MAT.steelD,.5,.08,.5,0,.24,0,c);[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]].forEach(([a,b2])=>P(G.box,MAT.acc,.06,1.1,.06,a,.8,b2,c));
    P(G.box,MAT.acc,.5,.3,.5,0,1.45,0,c);const jib=new T.Group();jib.position.y=1.6;c.add(jib);P(G.box,MAT.acc,2,.1,.1,.7,0,0,jib);P(G.box,MAT.steelD,.35,.25,.3,-.4,.05,0,jib);const rope=P(G.box,MAT.dark,.015,1,.015,1.5,-.5,0,jib);const hook=P(G.box,MAT.acc2,.12,.08,.12,1.5,-1,0,jib);return{c,jib,rope,hook}}
  function buildPort(g,b){const o={tiers:[[],[],[],[]],cranes:[]};const T1=o.tiers[0],T2=o.tiers[1],T3=o.tiers[2],T4=o.tiers[3];
    const add=(arr,m)=>{arr.push(m);return m};
    // quai de béton qui avance dans la mer
    P(G.box,MAT.concD,4,.9,2.4,0,-.33,-1.9,g);P(G.box,MAT.conc,4.04,.06,4.4,0,.12,-.9,g);P(G.box,MAT.acc,4.04,.02,.08,0,.16,-3.05,g);
    for(let i=0;i<5;i++)P(G.cyl,MAT.steelD,.06,.12,.06,-1.6+i*.8,.2,-2.95,g);
    const off=new T.Group();g.add(off);P(G.box,MAT.clad2,.7,.5,.5,1.45,.4,.55,off);P(G.box,MAT.glass,.6,.1,.02,1.45,.5,.81,off);P(G.box,MAT.roof,.74,.04,.54,1.45,.67,.55,off);T1.push(off);
    // niveau 2 : rails et grue ; niveau 3 : hangar et deuxième grue ; niveau 4 : portique et conteneurs
    [-2.55,-2.2].forEach(z=>T2.push(P(G.box,MAT.steelD,3.9,.03,.05,0,.17,z,g)));
    const c1=jibCrane(g,-1.2,-2.4);T2.push(c1.c);o.cranes.push(c1);const c2=jibCrane(g,.8,-2.4);T3.push(c2.c);o.cranes.push(c2);
    const sh=new T.Group();g.add(sh);P(G.box,MAT.clad,1.5,.6,.8,-1.1,.45,.4,sh);sawRoof(sh,1.5,.8,.22,3,-1.1,.75,.4);T3.push(sh);
    const gan=new T.Group();g.add(gan);[[-.9],[.9]].forEach(([x])=>{[-2.3,-.6].forEach(z=>P(G.box,MAT.acc2,.12,2.6,.12,x,1.45,z,gan));P(G.box,MAT.acc2,.14,.14,1.8,x,2.8,-1.45,gan)});
    P(G.box,MAT.acc2,2,.2,.2,0,2.8,-2.3,gan);P(G.box,MAT.acc2,.2,.18,4.4,0,2.95,-2.3,gan);const trol=P(G.box,MAT.steelD,.4,.2,.4,0,2.75,-3,gan);const spr=P(G.box,MAT.acc,.55,.05,.26,0,2.1,-3,gan);T4.push(gan);o.trol=trol;o.spr=spr;
    const ys=new T.Group();g.add(ys);for(let i=0;i<14;i++)container(ys,-1.6+(i%4)*.55,.27+Math.floor(i/8)*.23,.05+Math.floor(i/4)%2*.26,CONT[i%7]);T4.push(ys);
    o.piles=[pile(g,'lingot',-1.3,-.1,18),pile(g,'lcuivre',-.3,-.1,18),pile(g,'plaque',.6,-.1,18),pile(g,'fil',.6,-1.0,18)];o.docks=new Map();
    return o}
  // ---- navires : un par niveau ----
  function hullGeo(len,wid,h,bow){const s=new T.Shape(),Lh=len/2,Wh=wid/2;s.moveTo(-Lh,-Wh*.85);s.lineTo(-Lh+.15,-Wh);s.lineTo(Lh-bow,-Wh);s.quadraticCurveTo(Lh,-Wh*.6,Lh+.05,0);s.quadraticCurveTo(Lh,Wh*.6,Lh-bow,Wh);s.lineTo(-Lh+.15,Wh);s.lineTo(-Lh,Wh*.85);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:LP?2:6});g.rotateX(-Math.PI/2);return g}
  function ship(tier){const g=new T.Group(),h=new T.Group();g.add(h);const len=[3,4.2,5.2,6.6][tier-1],wid=[.8,1,1.15,1.35][tier-1];
    const hl=mesh(hullGeo(len,wid,.5,len*.22),MAT.hull,0,-.3,0);h.add(hl);const red=mesh(hullGeo(len*.995,wid*1.01,.14,len*.22),MAT.hull2,0,-.32,0);h.add(red);
    P(G.box,MAT.steel,len*.9,.03,wid*.86,-.05,.21,0,h);
    // château à l'arrière, cheminée
    const bx=-len/2+.45;P(G.box,MAT.white,.55,.5+tier*.08,wid*.8,bx,.45+tier*.04,0,h);P(G.box,MAT.glass,.56,.08,wid*.82,bx,.62+tier*.08,0,h);P(G.box,MAT.white,.3,.08,wid*.95,bx+.1,.72+tier*.08,0,h);
    P(G.cyl,MAT.acc2,.09,.35,.09,bx-.12,.9+tier*.08,0,h);P(G.cyl,MAT.dark,.1,.05,.1,bx-.12,1.08+tier*.08,0,h);
    const slots=[];const fwd=len-1.2;
    if(tier<4){const nh=tier+1;for(let i=0;i<nh;i++){const x=bx+.6+(i+.5)*fwd/nh;P(G.box,MAT.steelD,fwd/nh*.7,.06,wid*.6,x,.25,0,h);for(let k=0;k<4;k++)slots.push([x+(k%2-.5)*.25,.33,(Math.floor(k/2)-.5)*.25]);
        if(i<nh-1&&tier>1){beam([x+fwd/nh/2,.2,0],[x+fwd/nh/2,1.1,0],.03,MAT.acc,h);beam([x+fwd/nh/2,1.0,0],[x+fwd/nh/2+.5,.5,0],.02,MAT.acc,h)}}
      if(tier===1)beam([bx+1.1,.2,0],[bx+1.1,1,0],.025,MAT.acc,h)}
    else{const nx=Math.floor(fwd/.52);for(let l=0;l<3;l++)for(let i=0;i<nx;i++)for(let j=0;j<4;j++)slots.push([bx+.62+i*.52,.36+l*.23,(j-1.5)*.24])}
    P(G.box,MAT.white,.05,.4,.05,len/2-.3,.5,0,h);
    const cargo=slots.map(([x,y,z],i)=>{const m=tier<4?P(G.box,M(CONT[i%7]),.22,.14,.22,x,y,z,h):container(h,x,y,z,CONT[(i*5)%7]);m.visible=false;return m});
    g.userData={h,cargo,len};g.traverse(o=>{if(o.isMesh){o.castShadow=true}});return g}
  const ships=[1,2,3,4].map(t=>{const s=ship(t);s.visible=false;scene.add(s);return s});
  const wake=[];for(let i=0;i<16;i++){const w=new T.Mesh(new T.BoxGeometry(.14,.02,.14),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,fog:false}));scene.add(w);wake.push(w)}

  function build(b){const g=new T.Group(),o={g,born:performance.now(),ports:[]};
    if(b.k==='belt'){o.belt=new T.Group();g.add(o.belt);return o}
    if(b.k==='depot'){P(G.box,MAT.conc,1.96,.1,1.96,0,.05,0,g);P(G.box,MAT.clad,1.6,.6,1.1,-.1,.4,-.35,g);o.roofs=sawRoof(g,1.6,1.1,.24,4,-.1,.7,-.35);
      [-.6,-.1,.4].forEach(x=>P(G.box,MAT.acc,.36,.42,.02,x,.31,.205,g));o.piles=['bois','lingot','charbon','poisson','plaque'].map((r,i)=>pile(g,r,-.72+i*.36,.62,12));o.docks=new Map();return o}
    if(b.k==='port'){Object.assign(o,buildPort(g,b));return o}
    Object.assign(o,body(g,b));
    if(b.k==='house'||b.k==='pole')return o;
    for(let li=0;li<4;li++){const s=(b.d+li)%4;if(li===0&&hasOut(b))o.ports.push(port(g,0,o.hw,'out'));else if((li>0||b.k==='gen')&&takesFrom(b,s))o.ports.push(port(g,li,o.hw,'in'))}
    return o}
  const objs=new Map();
  // ---- pastilles ----
  function badge(){const c=document.createElement('canvas');c.width=256;c.height=120;const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;
    const sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true,fog:false}));sp.renderOrder=10;sp.scale.set(2.3,1.08,1);scene.add(sp);return{c,tx,sp,key:''}}
  function drawBadge(bd,b){const mk=MAKES(b),need=NEEDS(b),m=mOut(b),cad=cadence(b);
    const rate=b.k==='gen'?'20 kW':b.k==='stock'?b.n+' / '+K.stock.cap:(m===null?'—':Math.round(m))+' / '+Math.round(cad)+' par min';
    const key=[b.k,mk,b.staff,b.cov,need.map(([r])=>r+b.inv[r]).join(','),rate].join('|');if(key===bd.key)return;bd.key=key;
    const c=bd.c.getContext('2d');c.clearRect(0,0,256,120);const w=Math.max(206,need.length===2?232:0),x0=(256-w)/2;
    c.fillStyle='rgba(16,20,26,.9)';rr(c,x0,8,w,86,18);c.fill();c.beginPath();c.moveTo(118,94);c.lineTo(128,108);c.lineTo(138,94);c.fill();
    let x=x0+16;need.forEach(([r,max])=>{const n=b.inv[r]||0;iconRes(c,r,x+20,34,17);for(let i=0;i<max;i++){c.fillStyle=i<n?'#8ff0d9':'rgba(255,255,255,.18)';c.fillRect(x+3+i*(36/max),54,36/max-3,5)}
      if(!n){c.strokeStyle='#ff6b5a';c.lineWidth=3;c.beginPath();c.arc(x+20,34,22,0,7);c.stroke()}x+=48});
    c.font='800 28px Outfit,system-ui';c.textAlign='center';c.textBaseline='middle';
    if(mk){if(need.length){c.fillStyle='#ffb24a';c.fillText('→',x+12,36);x+=30}else x=128-20;iconRes(c,mk,x+20,34,19)}else if(b.k==='gen'){c.fillStyle='#ffd15c';c.fillText('→ ⚡',x+30,36)}
    c.font='700 23px Outfit,system-ui';c.fillStyle=b.work?'#ffd15c':'#ffb3a8';c.fillText(rate,128,76);
    const warn=!b.staff?'sans ouvrier':!b.cov?'pas d\'électricité':null;if(warn){c.fillStyle='rgba(16,20,26,.8)';rr(c,x0,8,w,86,18);c.fill();c.fillStyle='#ffd1c8';c.font='600 21px Outfit,system-ui';c.fillText(warn,128,50)}
    bd.tx.needsUpdate=true}
  const IT={};for(const k in RG){IT[k]=new T.InstancedMesh(RG[k],RMAT[k],800);IT[k].castShadow=true;IT[k].frustumCulled=false;scene.add(IT[k])}
  // ---- électricité ----
  const wireM=new T.LineBasicMaterial({color:LP?0x2a2430:0x1d2228});let wires=null,wKey='';
  const zoneG=new T.CircleGeometry(RCOV,LP?20:48);zoneG.rotateX(-Math.PI/2);const zones=[];
  for(let i=0;i<40;i++){const z=new T.Mesh(zoneG,new T.MeshBasicMaterial({color:0xffd15c,transparent:true,opacity:.2,depthWrite:false,toneMapped:false,fog:false}));z.visible=false;z.renderOrder=4;scene.add(z);const e=new T.Mesh(new T.RingGeometry(RCOV-.06,RCOV,LP?24:64),z.material.clone());e.rotation.x=-Math.PI/2;e.position.y=.003;e.material.opacity=.9;z.add(e);zones.push(z)}
  const top=n=>n.k==='gen'?[n.x+.5+.25,1.55,n.y+.5-.3]:[n.x+.5,1.62,n.y+.5];
  function buildWires(){if(wires)scene.remove(wires);wires=new T.Group();const pts=[];
    for(const[a,b]of S.links){const A=top(a),B=top(b);for(const off of[-.3,.3]){const ox=a.k==='pole'&&b.k==='pole'?off:0;for(let i=0;i<8;i++){const p=f=>[A[0]+(B[0]-A[0])*f+ox*.0,A[1]+(B[1]-A[1])*f-Math.sin(f*Math.PI)*.3,A[2]+(B[2]-A[2])*f+ox];pts.push(...p(i/8),...p((i+1)/8))}if(!ox)break}}
    if(pts.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));wires.add(new T.LineSegments(g,wireM))}scene.add(wires)}
  // ---- fumée, neige, fantôme, sélection, repères ----
  const smoke=[];for(let i=0;i<140;i++){const s=new T.Mesh(LP?G.ico:new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xd8d8d8,transparent:true,opacity:0,flatShading:true,depthWrite:false}));s.visible=false;scene.add(s);smoke.push({m:s,a:0,v:.6})}
  const puff=(x,y,z,c,v=.6)=>{const s=smoke.find(s=>s.a<=0);if(!s)return;s.m.position.set(x,y,z);s.a=1;s.v=v;s.m.visible=true;s.m.scale.setScalar(.12);s.m.material.color.copy(L(c))};
  const NF=1800,fp=new Float32Array(NF*3);for(let i=0;i<NF;i++){fp[i*3]=Math.random()*40-20;fp[i*3+1]=Math.random()*14;fp[i*3+2]=Math.random()*30-15}
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3));const flakes=new T.Points(fg,new T.PointsMaterial({color:0xffffff,size:LP?2:3,sizeAttenuation:false,transparent:true,opacity:.9,fog:false}));flakes.frustumCulled=false;scene.add(flakes);
  const ghost=new T.Group(),gm=new T.MeshBasicMaterial({color:0x7cff9a,transparent:true,opacity:.35,depthWrite:false}),gbox=new T.Mesh(new T.BoxGeometry(.96,.5,.96),gm);gbox.position.y=.25;
  const garr=new T.Mesh(arrowGeo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false}));garr.scale.setScalar(2.4);garr.position.set(.05,.56,0);ghost.add(gbox,garr);scene.add(ghost);
  const gzone=new T.Mesh(new T.RingGeometry(RCOV-.08,RCOV,64),new T.MeshBasicMaterial({color:0xffd15c,transparent:true,opacity:.8,depthWrite:false}));gzone.rotation.x=-Math.PI/2;gzone.position.y=.06;scene.add(gzone);
  const hl=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,.7,1)),new T.LineBasicMaterial({color:0xffd24a}));scene.add(hl);
  const ringG=new T.RingGeometry(.2,.28,28);ringG.rotateX(-Math.PI/2);const marks=[];
  for(let i=0;i<80;i++){const m=new T.Mesh(ringG,new T.MeshBasicMaterial({color:0x5ff0d2,transparent:true,opacity:.8,depthWrite:false,fog:false}));const a=new T.Mesh(arrowGeo,m.material);a.scale.setScalar(1.3);a.position.y=.001;m.add(a);m.visible=false;m.renderOrder=5;scene.add(m);marks.push({m,a})}
  const tp=[[31.5,13.5],...TUTO.map(([x,y])=>[x+.5,y+.5]),[26.6,13.5]],tpts=[];for(let i=0;i<tp.length-1;i++)for(let f=0;f<1;f+=.34)tpts.push([tp[i][0]+(tp[i+1][0]-tp[i][0])*f,tp[i][1]+(tp[i+1][1]-tp[i][1])*f]);
  const beads=new T.InstancedMesh(new T.CylinderGeometry(.09,.09,.05,10),new T.MeshBasicMaterial({color:0xffa23a,fog:false}),tpts.length);scene.add(beads);
  const boltTex={};const bolt=k=>{if(boltTex[k])return boltTex[k];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=k==='ok'?'#ffd15c':k==='low'?'#ff9a3c':'#ff5a4a';x.beginPath();x.arc(32,32,28,0,7);x.fill();x.fillStyle='#14181e';x.beginPath();x.moveTo(36,8);x.lineTo(18,36);x.lineTo(30,36);x.lineTo(26,56);x.lineTo(46,26);x.lineTo(34,26);x.closePath();x.fill();const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return boltTex[k]=t};
  const bolts=[];for(let i=0;i<60;i++){const s=new T.Sprite(new T.SpriteMaterial({map:bolt('ok'),depthTest:false,transparent:true,fog:false}));s.scale.set(.56,.56,1);s.renderOrder=11;s.visible=false;scene.add(s);bolts.push(s)}
  const ray=new T.Raycaster(),ndc=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
  let cw=1,ch=1,half=9;const DIST=()=>36/cam.z;
  function resize(){cw=innerWidth;ch=innerHeight;const dpr=devicePixelRatio||1;ren.setPixelRatio(LP?Math.max(.6,Math.min(1,dpr/1.6)):Math.min(dpr,2));ren.setSize(cw,ch);half=Math.max(10.5,21/(cw/ch));if(LP){camera.aspect=cw/ch;camera.updateProjectionMatrix()}}
  function pick(cx,cy){ndc.set(cx/cw*2-1,-(cy/ch)*2+1);ray.setFromCamera(ndc,camera);return ray.ray.intersectPlane(plane,hit)?{x:hit.x,y:hit.z}:null}
  const px=()=>LP?ch/(2*DIST()*Math.tan(camera.fov*Math.PI/360)):ch/(2*half/cam.z);
  const v3=new T.Vector3();
  const portLinked=(b,s,kind)=>{const n=bAt(b.x+D[s][0],b.y+D[s][1]);if(!n)return false;if(kind==='in')return(n.k==='belt'||hasOut(n))&&n.d===opp(s);return n.k==='belt'?n.d!==opp(s):takesFrom(n,opp(s))};
  let lastHold=0,craneT=0;
  function draw(dt,now){
    if(mapv!==S.mapv){mapv=S.mapv;buildMap();snowK=-1}
    const sk=Math.round(S.snow*30);if(sk!==snowK){snowK=sk;paint()}
    const o=OFS();
    if(LP){const d=DIST(),dir=OFF.clone().normalize();camera.position.set(cam.x+dir.x*d,dir.y*d,cam.y+dir.z*d);camera.lookAt(cam.x,0,cam.y);camera.setViewOffset(cw,ch,-o[0],-o[1],cw,ch);scene.fog.near=d*.95;scene.fog.far=d*2.1}
    else{const h=half/cam.z,a=cw/ch;Object.assign(camera,{left:-h*a,right:h*a,top:h,bottom:-h});camera.setViewOffset(cw,ch,-o[0],-o[1],cw,ch);camera.position.set(cam.x+OFF.x,OFF.y,cam.y+OFF.z);camera.lookAt(cam.x,0,cam.y)}
    const scl=Math.max(1,1/cam.z);Object.assign(sun.shadow.camera,{left:-26*scl,right:26*scl,top:20*scl,bottom:-20*scl});sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(cam.x+st.sunOff[0],st.sunOff[1],cam.y+st.sunOff[2]);sun.target.position.set(cam.x,0,cam.y);
    // vagues
    const tt=now/1000,A=st.wave;for(let i=0;i<spos.count;i++){const x=sbase[i*3],z=sbase[i*3+2];spos.array[i*3+1]=-.14+(Math.sin(x*.7+tt*1.2)*A+Math.sin(z*.9-tt*1.5)*A*.9+Math.sin((x+z)*1.6+tt*2)*A*.35)}spos.needsUpdate=true;if(LP)seaG.computeVertexNormals();
    btex.offset.y=-(S.bphase*2%1);const run=!S.paused,sn=clamp(S.snow*1.5-.3),dusk=S.season===3||S.season===2&&S.snow>.1||LP;
    MAT.win.emissiveIntensity=dusk?1.6:.15;
    const seen=new Set(),beltTool=S.tool==='belt',showE=S.ov==='e'||S.tool==='pole'||S.tool==='gen',showR=S.ov==='r';let nm=0,nb=0;
    const mark=(x,z,d,kind)=>{if(nm>=marks.length)return;const k=marks[nm++];k.m.visible=true;k.m.position.set(x,.09,z);k.m.rotation.y=-d*Math.PI/2;k.m.scale.setScalar(.85+.15*Math.sin(now*.008));k.m.material.color.set(kind==='in'?0x5ff0d2:0xffa04a)};
    const hsum=Object.values(S.hold).reduce((a,b)=>a+b,0);if(hsum>lastHold)craneT=2.5;lastHold=hsum;craneT-=dt;
    for(const b of S.b){seen.add(b);let ob=objs.get(b);if(!ob){ob=build(b);objs.set(b,ob);scene.add(ob.g)}
      ob.g.position.set(b.x+b.w/2,0,b.y+b.h/2);ob.g.rotation.y=b.w>1?0:-b.d*Math.PI/2;
      const age=(now-ob.born)/1000;ob.g.scale.setScalar(age<.35?1+Math.sin(age/.35*Math.PI)*.18*(1-age/.35)-(1-Math.min(1,age/.12))*.6:1);
      if(ob.belt){const sh=beltShape(b),key=sh.rel+'|'+sh.start+'|'+sh.end;if(key!==ob.key){ob.key=key;buildBelt(ob.belt,sh)}continue}
      if(ob.roofs)ob.roofs.forEach(r=>{if(!r.userData.m)r.userData.m=r.material;r.material=sn>.35?MAT.snow:r.userData.m});
      if(b.k==='depot'||b.k==='port'){const src=b.k==='depot'?S.st:S.hold;ob.piles.forEach(p=>{const n=Math.min(p.ms.length,Math.ceil((src[p.r]||0)/(b.k==='depot'?4:2)));p.ms.forEach((m,i)=>m.visible=i<n)});
        if(ob.tiers){ob.tiers.forEach((arr,i)=>arr.forEach(m=>m.visible=S.tier>=i+1));const busy=craneT>0||S.ship.state==='charge';
          ob.cranes.forEach((c,i)=>{c.jib.rotation.y=busy?-Math.PI/2+Math.sin(now*.0012+i*2)*.9:-Math.PI/2+.2;c.hook.position.y=busy?-.6+Math.sin(now*.0024+i)*.3:-.9;c.rope.scale.y=-c.hook.position.y;c.rope.position.y=c.hook.position.y/2});
          if(ob.trol){const q=busy?(Math.sin(now*.0015)+1)/2:.5;ob.trol.position.z=-3.6+q*2.4;ob.spr.position.z=ob.trol.position.z;ob.spr.position.y=busy?2.1-Math.abs(Math.sin(now*.003))*.9:2.3}}
        const want=new Set();for(const[s,x,y,off]of rim(b)){const n=bAt(x,y),key=s+','+off;if(n&&(n.k==='belt'||hasOut(n))&&n.d===opp(s))want.add(key);else if(beltTool&&cell(x,y)&&!cell(x,y).lock&&(!n||n.k==='belt')&&cell(x,y).t!=='mer')mark(x+.5,y+.5,opp(s),'in')}
        for(const[k,p]of ob.docks)if(!want.has(k)){ob.g.remove(p.g);ob.docks.delete(k)}
        for(const k of want)if(!ob.docks.has(k)){const[s,off]=k.split(',').map(Number);const p=port(ob.g,s,(s%2?b.h:b.w)/2-.04,'in');p.g.position.x+=s%2?off:0;p.g.position.z+=s%2?0:off;p.hatch.visible=false;p.apron.visible=p.ar2.visible=false;p.slats.forEach(x=>x.visible=false);p.lamp.material.emissive.set(0x3dff7a);ob.docks.set(k,p)}
        continue}
      if(b.k==='house'){if(ob.chim&&run&&S.sat.heat&&Math.random()<dt*(S.season>=2?2.2:.8)){v3.set(...ob.chim).applyEuler(ob.g.rotation).add(ob.g.position);puff(v3.x,v3.y,v3.z,0xcfd3d8,.45)}continue}
      if(b.k==='pole')continue;
      const w=b.work&&run;
      if(ob.piston)ob.piston.position.y=.6+(b.work?Math.sin(now*.012)*.12:0);if(ob.wheel&&w)ob.wheel.rotation.y+=dt*6;
      if(ob.ram)ob.ram.position.y=.75+(b.work?Math.abs(Math.sin(now*.006))*.18:.18);if(ob.spools&&w)ob.spools.forEach(s=>s.rotation.x+=dt*5);if(ob.boat)ob.boat.position.y=Math.sin(now*.002)*.02;
      if(ob.glowM)ob.glowM.emissiveIntensity=b.work?1.8+.6*Math.sin(now*.013):.05;if(ob.gl)ob.gl.material.opacity=b.work?.55+.2*Math.sin(now*.017):0;
      if(ob.fill){const f=b.n/K.stock.cap;ob.fill.visible=f>0;ob.fill.scale.y=Math.max(.01,f*.58);ob.fill.position.y=.41+f*.29;if(b.res)ob.fill.material.color.copy(L({fer:0xa24e28,cuivre:0xc8763c,charbon:0x2a2d33,bois:0x8a5a32,lingot:0xb4bec8,lcuivre:0xd9733a,plaque:0x8a949e,fil:0xc8692e,poisson:0x6fa3c4}[b.res]))}
      if(ob.chim&&w&&Math.random()<dt*5){v3.set(...ob.chim).applyEuler(ob.g.rotation).add(ob.g.position);puff(v3.x,v3.y,v3.z,b.k==='gen'?0x8a8f96:0xd8d8d8)}
      if(ob.chim2&&w&&Math.random()<dt*3){v3.set(...ob.chim2).applyEuler(ob.g.rotation).add(ob.g.position);puff(v3.x,v3.y,v3.z,0xb8bcc2)}
      for(const p of ob.ports){const s=(b.d+p.li)%4,lk=portLinked(b,s,p.kind);if(p.kind==='out'){p.apron.visible=p.ar2.visible=!lk;p.lamp.material.emissive.set(lk?(b.work?0x3dff7a:0xffb020):0x000000);if(beltTool&&!lk){const nx=b.x+D[s][0],ny=b.y+D[s][1],c=cell(nx,ny);if(c&&(!c.b||c.b.k==='belt'))mark(nx+.5,ny+.5,s,'out')}continue}p.open+=((lk?1:0)-p.open)*Math.min(1,dt*6);
        p.hatch.position.y=.37+p.open*.22;p.hatch.scale.y=1-p.open*.8;p.slats.forEach((sl,i)=>{sl.position.y=.29+i*.07+p.open*(.25-i*.04);sl.visible=p.open<.7});p.apron.visible=p.ar2.visible=!lk;
        p.lamp.material.emissive.set(lk?(b.work?0x3dff7a:0xffb020):0x000000);if(beltTool&&!lk){const nx=b.x+D[s][0],ny=b.y+D[s][1],c=cell(nx,ny);if(c&&(!c.b||c.b.k==='belt'))mark(nx+.5,ny+.5,opp(s),'in')}}
      const tp2=b.k==='drill'?2.05:b.k==='gen'?2.2:b.k==='smelter'?2:1.75;
      const show=showR||S.sel===b||(S.hover&&S.hover.x===b.x&&S.hover.y===b.y)||beltTool||!b.staff||!b.cov||(b.k!=='stock'&&NEEDS(b).some(([r])=>!b.inv[r]));
      if(show&&!showE){if(!ob.badge)ob.badge=badge();drawBadge(ob.badge,b);ob.badge.sp.visible=true;ob.badge.sp.position.set(b.x+.5,tp2,b.y+.5)}else if(ob.badge)ob.badge.sp.visible=false;
      if(showE&&kwOf(b)&&nb<bolts.length){const s=bolts[nb++];s.visible=true;s.position.set(b.x+.5,tp2-.3,b.y+.5);s.material.map=bolt(!b.cov?'no':S.pw.r<1?'low':'ok')}}
    for(let i=nm;i<marks.length;i++)marks[i].m.visible=false;for(let i=nb;i<bolts.length;i++)bolts[i].visible=false;
    for(const[b,ob]of objs)if(!seen.has(b)){scene.remove(ob.g);if(ob.badge)scene.remove(ob.badge.sp);objs.delete(b);for(let i=0;i<6;i++)puff(ob.g.position.x+(Math.random()-.5)*.6,.15,ob.g.position.z+(Math.random()-.5)*.6,0xb59a78,.25)}
    const wk=(S.links||[]).map(([a,b])=>a.id+'-'+b.id).join(',');if(wk!==wKey){wKey=wk;buildWires()}
    let nz=0;if(showE&&S.nodes)for(const n of S.nodes){if(nz>=zones.length)break;const z=zones[nz++];z.visible=true;z.position.set(n.x+.5,.07,n.y+.5);const on=S.on.has(n);z.material.color.set(on?0xffd15c:0xff6b5a);z.children[0].material.color.set(on?0xffd15c:0xff6b5a)}
    for(let i=nz;i<zones.length;i++)zones[i].visible=false;
    for(const s of smoke)if(s.a>0){s.a-=dt*.45;s.m.position.y+=dt*s.v;s.m.position.x+=dt*.15;s.m.scale.multiplyScalar(1+dt*.6);s.m.material.opacity=Math.max(0,s.a*.6);if(s.a<=0)s.m.visible=false}
    // navire du niveau en cours, chargé au fur et à mesure
    const sh=S.ship,tierShip=sh.state==='part'||sh.state==='charge'?Math.min(4,S.tier):Math.min(4,S.tier);ships.forEach((s,i)=>s.visible=i===tierShip-1&&sh.state!=='attente');
    const cur=ships[tierShip-1];if(cur.visible){cur.position.set(sh.x,0,1.87-[.8,1,1.15,1.35][tierShip-1]/2);const u=cur.userData;u.h.position.y=Math.sin(now*.0016)*.04;u.h.rotation.x=Math.sin(now*.0011)*.03;
      const need=LIVRAISONS[S.liv]?LIVRAISONS[S.liv].need:{};let tot=0,got=0;for(const r in need){tot+=need[r];got+=Math.min(need[r],S.hold[r]||0)}const f=sh.state==='part'||sh.state==='charge'?1:tot?got/tot:0;
      u.cargo.forEach((m,i)=>m.visible=i<Math.round(f*u.cargo.length));
      const mv=sh.state==='arrive'||sh.state==='part';wake.forEach((w,k)=>{w.position.set(sh.x-u.len/2-k*.3,-.05,cur.position.z+(k%2?.15:-.15)*(1+k*.1));w.material.opacity=mv?(1-k/wake.length)*.7:0;w.scale.setScalar(1+k*.1)})}
    else wake.forEach(w=>w.material.opacity=0);
    const cnt2={};for(const k in IT)cnt2[k]=0;
    const put=(it,x,z,ang,y)=>{const m=IT[it],i=cnt2[it]++;if(i>=800)return;dm.position.set(x,y,z);dm.rotation.set(0,ang,0);dm.scale.setScalar(1.3);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)};
    for(const b of S.b){if(b.k==='belt'&&b.item){const p=beltItemPos(b);put(b.item,p.x,p.y,p.a,.235)}else if(b.out&&b.out.length&&b.w===1)b.out.slice(0,2).forEach((it,i)=>{const[x,z]=toWorld(b.d,.5,(i-.5)*.22);put(it,b.x+.5+x,b.y+.5+z,-b.d*Math.PI/2,.235)})}
    for(const k in IT){IT[k].count=cnt2[k];IT[k].instanceMatrix.needsUpdate=true}
    const n=Math.floor(NF*clamp((S.snow-.3)/.7*.55));flakes.geometry.setDrawRange(0,n);flakes.position.set(cam.x,0,cam.y);
    if(run){for(let i=0;i<n;i++){fp[i*3+1]-=dt*(1.4+(i%7)*.15);fp[i*3]+=dt*.3;if(fp[i*3+1]<0){fp[i*3+1]=14;fp[i*3]=Math.random()*40-20}}fg.attributes.position.needsUpdate=true}
    beads.visible=S.tuto;if(S.tuto){tpts.forEach(([x,z],i)=>{const s=.8+.5*Math.max(0,Math.sin(now*.006-i*.5));dm.position.set(x,.22,z);dm.rotation.set(0,0,0);dm.scale.set(s,1,s);dm.updateMatrix();beads.setMatrixAt(i,dm.matrix)});beads.instanceMatrix.needsUpdate=true}
    const hv=S.hover;ghost.visible=false;hl.visible=false;gzone.visible=false;
    if(hv){const b=bAt(hv.x,hv.y);
      if(S.tool&&S.tool!=='rm'){ghost.visible=true;ghost.position.set(hv.x+.5,0,hv.y+.5);ghost.rotation.y=-S.rot*Math.PI/2;gm.color.set(canPlace(S.tool,hv.x,hv.y)&&afford(S.tool)?0x7cff9a:0xff5a40);const bl=S.tool==='belt',pl=S.tool==='pole';gbox.scale.set(pl?.3:1,bl?.55:pl?3.4:1.2,bl?.62:pl?.3:1);garr.visible=hasOut({k:S.tool})||bl;garr.position.y=bl?.3:.62;
        if(S.tool==='pole'||S.tool==='gen'){gzone.visible=true;gzone.position.set(hv.x+.5,.06,hv.y+.5)}}
      else if(b){hl.visible=true;hl.material.color.set(S.tool==='rm'?0xff5a40:0xffd24a);hl.position.set(b.x+b.w/2,.35,b.y+b.h/2);hl.scale.set(b.w,1,b.h)}}
    if(!hl.visible&&S.sel){const b=S.sel;hl.visible=true;hl.material.color.set(0xffd24a);hl.position.set(b.x+b.w/2,.35,b.y+b.h/2);hl.scale.set(b.w,1,b.h)}
    S.ev.length=0;ren.render(scene,camera)}
  return{el,resize,pick,draw,px};
}
