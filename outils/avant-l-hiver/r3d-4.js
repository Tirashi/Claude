/* ---------- rendu 3D fait main (maquette 4) ---------- */
// Repères : le côté « sortie » d'une machine est son +x local (direction b.d). Index de côté local : 0 +x, 1 +z, 2 -x, 3 -z.
const LV=[[1,0],[0,1],[-1,0],[0,-1]];
// ce qui se déverse dans la case (x,y) : un tapis ou une machine (sauf le comptoir) dont la sortie pointe vers elle
const feedsInto=(n,x,y)=>!!n&&n.k!=='depot'&&n.x+D[n.d][0]===x&&n.y+D[n.d][1]===y;
// forme d'un tapis : rel = virage (0 droit, 1 venu par le côté -z local, 3 venu par +z), têtes de début et de fin
function beltShape(b){const bx=b.x-D[b.d][0],by=b.y-D[b.d][1],behind=bAt(bx,by);let rel=0,fed=feedsInto(behind,b.x,b.y);
  if(!fed){const f=[1,3].filter(s=>{const sd=(b.d+s)%4;return feedsInto(bAt(b.x+D[sd][0],b.y+D[sd][1]),b.x,b.y)});if(f.length===1){const sd=(b.d+f[0])%4;rel=(opp(sd)-b.d+4)%4;fed=true}}
  const n=bAt(b.x+D[b.d][0],b.y+D[b.d][1]);
  const goes=!!n&&(n.k==='belt'?n.d!==opp(b.d):n.k==='depot'?true:(n.k==='smelter'||n.k==='kiln')&&b.d!==opp(n.d));
  return{rel,start:!fed,end:!goes}}
// points d'un tapis en coordonnées locales (sortie vers +x) : droit, ou quart de cercle de rayon 0,5
function beltPts(rel,n){const out=[];
  if(!rel){for(let i=0;i<=n;i++){const t=i/n;out.push({x:-.5+t,z:0,tx:1,tz:0,s:t})}return out}
  const E=rel===3?[0,.5]:[0,-.5],C=[.5,E[1]],a0=Math.PI,sg=rel===3?1:-1,L=Math.PI/4;
  for(let i=0;i<=n;i++){const t=i/n,a=a0+sg*t*Math.PI/2;out.push({x:C[0]+.5*Math.cos(a),z:C[1]+.5*Math.sin(a),tx:-sg*Math.sin(a),tz:sg*Math.cos(a),s:t*L})}return out}
function beltLocal(rel,p){if(!rel)return{x:-.5+p,z:0,tx:1,tz:0};
  const E=rel===3?[0,.5]:[0,-.5],C=[.5,E[1]],sg=rel===3?1:-1,a=Math.PI+sg*p*Math.PI/2;return{x:C[0]+.5*Math.cos(a),z:C[1]+.5*Math.sin(a),tx:-sg*Math.sin(a),tz:sg*Math.cos(a)}}
const toWorld=(d,x,z)=>{const t=-d*Math.PI/2,c=Math.cos(t),s=Math.sin(t);return[x*c+z*s,-x*s+z*c]};
// une machine a-t-elle une entrée par ce côté (monde) ?
const hasInput=(b,s)=>(b.k==='smelter'||b.k==='kiln')&&s!==b.d;
const NEEDS={smelter:[['fer',4],['charbon',4]],kiln:[['bois',6]]};
const MAKES=b=>b.k==='drill'?b.res:b.k==='saw'?'bois':b.k==='smelter'?'lingot':b.k==='kiln'?'charbon':null;
// petites icônes 2D des ressources (pastilles au-dessus des machines)
function iconRes(c,it,x,y,r){c.save();c.translate(x,y);
  if(it==='fer'||it==='charbon'){const A=it==='fer'?['#8e4526','#c4683a','#f0a066']:['#16181c','#30343b','#8a95a6'];
    const poly=(ox,oy,rr,k)=>{c.beginPath();for(let i=0;i<7;i++){const a=i/7*Math.PI*2+k,q=rr*(.78+.22*Math.sin(i*2.3+k*5));c[i?'lineTo':'moveTo'](ox+Math.cos(a)*q,oy+Math.sin(a)*q)}c.closePath()};
    poly(-r*.25,r*.15,r*.62,.3);c.fillStyle=A[0];c.fill();poly(r*.3,r*.2,r*.5,1.1);c.fillStyle=A[1];c.fill();poly(0,-r*.25,r*.5,2);c.fillStyle=A[1];c.fill();
    c.fillStyle=A[2];c.beginPath();c.arc(-r*.12,-r*.38,r*.14,0,7);c.fill();c.beginPath();c.arc(r*.42,r*.05,r*.1,0,7);c.fill()}
  else if(it==='bois'){c.rotate(-.35);c.fillStyle='#6b4628';c.fillRect(-r*.9,-r*.42,r*1.3,r*.84);c.fillStyle='#e2b878';c.beginPath();c.ellipse(r*.4,0,r*.34,r*.44,0,0,7);c.fill();
    c.strokeStyle='#a87a44';c.lineWidth=r*.08;c.beginPath();c.ellipse(r*.4,0,r*.18,r*.24,0,0,7);c.stroke()}
  else if(it==='lingot'){c.fillStyle='#b8841f';c.beginPath();c.moveTo(-r*.95,r*.45);c.lineTo(r*.95,r*.45);c.lineTo(r*.65,-r*.35);c.lineTo(-r*.65,-r*.35);c.closePath();c.fill();
    c.fillStyle='#ffd863';c.beginPath();c.moveTo(-r*.65,-r*.35);c.lineTo(r*.65,-r*.35);c.lineTo(r*.5,-r*.05);c.lineTo(-r*.5,-r*.05);c.closePath();c.fill();
    c.fillStyle='#fff3c4';c.fillRect(-r*.4,-r*.28,r*.5,r*.08)}
  c.restore()}

function R3D(){
  const T=THREE;
  const ren=new T.WebGLRenderer({antialias:true,alpha:true});ren.setClearColor(0,0);ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.25;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
  const el=ren.domElement;$('#scene').appendChild(el);
  const L=h=>new T.Color(h).convertSRGBToLinear();
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,200),OFF=new T.Vector3(6,16,13);
  const hemi=new T.HemisphereLight(L(0xe4eef8),L(0x6a5a44),.85);scene.add(hemi);
  const sun=new T.DirectionalLight(L(0xffe2b5),1.25);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-20,right:20,top:14,bottom:-14,near:1,far:80});sun.shadow.bias=-.0004;sun.shadow.normalBias=.015;
  sun.position.set(W/2-12,24,H/2+8);sun.target.position.set(W/2,0,H/2);scene.add(sun,sun.target);
  const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:L(c),roughness:.8,metalness:0,flatShading:true},o||{}));
  const mesh=(g,m,x,y,z,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;return o};
  scene.add(mesh(new T.BoxGeometry(W+.5,1.4,H+.5),M(0x5e4632),W/2,-.86,H/2,false));
  scene.add(mesh(new T.BoxGeometry(W+.9,.25,H+.9),M(0x3e2e22),W/2,-1.5,H/2,false));
  const dm=new T.Object3D(),col=new T.Color();
  const tiles=new T.InstancedMesh(new T.BoxGeometry(1,.3,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true}),W*H);tiles.receiveShadow=true;scene.add(tiles);
  const water=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({color:L(0x5a9ccc),roughness:.12,metalness:.25,transparent:true,opacity:.85}),W*H);scene.add(water);
  const G={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,16),cyl6:new T.CylinderGeometry(1,1,1,6),cone:new T.ConeGeometry(1,1,8),sph:new T.SphereGeometry(1,14,10),dome:new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2),dode:new T.DodecahedronGeometry(1,0)};
  const MAT={steel:M(0x9aa3ad,{metalness:.6,roughness:.38,flatShading:false}),dark:M(0x2a2e34),frame:M(0x3a4350,{metalness:.45,roughness:.5}),lip:M(0xe8b13a,{roughness:.5}),orange:M(0xe0802c),plate:M(0x5a616b,{metalness:.3,roughness:.6}),
    wood:M(0xb57d47),wood2:M(0x8a5a32),plank:M(0x6e4426),brick:M(0xa9563f),stoneb:M(0x8d877e),clay:M(0x9a6040),roof:M(0xa8452f),walls:M(0xcfa36a),crate:M(0x9a6a38),flag:M(0x2b6cb0,{side:T.DoubleSide}),snow:M(0xf4f7fa),skin:M(0xf0c4a0),
    black:new T.MeshBasicMaterial({color:0x07080a}),inF:M(0x2f9a8f,{roughness:.45,metalness:.25}),outF:M(0xe57a26,{roughness:.45,metalness:.25}),hatch:M(0x9fd2c8,{roughness:.6}),
    glow:new T.MeshStandardMaterial({color:L(0x2a0a00),emissive:L(0xff7a1a),emissiveIntensity:0})};
  const P=(g,m,sx,sy,sz,x,y,z,par)=>{const o=mesh(g,m,x,y,z);o.scale.set(sx,sy,sz);par.add(o);return o};
  const up=new T.Vector3(0,1,0);
  const beam=(a,b,r,m,par)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=mesh(G.cyl6,m,0,0,0);o.scale.set(r,d.length(),r);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(up,d.normalize());par.add(o);return o};
  // fusion simple de géométries (non indexées), avec une couleur par morceau
  function merge(parts){let n=0;const gs=parts.map(([g,c])=>{const q=g.index?g.toNonIndexed():g;n+=q.attributes.position.count;return[q,c]});
    const pos=new Float32Array(n*3),nor=new Float32Array(n*3),cl=new Float32Array(n*3);let o=0;
    for(const[q,c]of gs){q.computeVertexNormals();pos.set(q.attributes.position.array,o*3);nor.set(q.attributes.normal.array,o*3);const cc=typeof c==='function'?null:L(c);
      for(let i=0;i<q.attributes.position.count;i++){const k=c&&typeof c==='function'?L(c(q.attributes.normal.getY(i))):cc;cl[(o+i)*3]=k.r;cl[(o+i)*3+1]=k.g;cl[(o+i)*3+2]=k.b}o+=q.attributes.position.count}
    const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(pos,3));r.setAttribute('normal',new T.BufferAttribute(nor,3));r.setAttribute('color',new T.BufferAttribute(cl,3));return r}
  const tf=(g,sx,sy,sz,x,y,z,ry=0,rx=0)=>{g=g.clone();g.scale(sx,sy,sz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);return g};

  // ---- décor ----
  let mapv=-1,snowK=-1;const deco=[];let snowCaps=null,folMats=[];
  function inst(geo,mat,list,shadow=true){const m=new T.InstancedMesh(geo,mat,Math.max(1,list.length));list.forEach((t,i)=>{dm.position.set(t[0],t[1],t[2]);dm.rotation.set(t[6]||0,t[3]||0,0);dm.scale.set(t[4],t[5]??t[4],t[4]);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)});m.count=list.length;m.castShadow=shadow;m.receiveShadow=true;scene.add(m);deco.push(m);return m}
  const VC=o=>new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.75,flatShading:true},o||{}));
  // ressources : formes et couleurs franches, les mêmes sur les gisements, les tapis et les pastilles
  const RG={
    fer:merge([[tf(G.dode,.1,.08,.09,-.04,.05,.02,.4),0xa24e28],[tf(G.dode,.08,.07,.08,.06,.05,-.04,1.2),0xc4683a],[tf(G.dode,.035,.03,.035,-.02,.11,-.03),0xf2a463],[tf(G.dode,.03,.03,.03,.08,.09,.03),0xf2a463]]),
    charbon:merge([[tf(G.dode,.1,.08,.09,-.04,.05,.02,.4),0x1a1c20],[tf(G.dode,.085,.07,.08,.06,.05,-.04,1.2),0x2c3037],[tf(G.dode,.05,.045,.05,0,.1,.05,2),0x3b414b]]),
    bois:merge([[tf(new T.CylinderGeometry(1,1,1,10),.075,.3,.075,0,0,-.04,0,Math.PI/2),ny=>Math.abs(ny)>.5?0x6b4628:0x6b4628],[tf(new T.CylinderGeometry(1,1,1,10),.065,.28,.065,0,0,.07,0,Math.PI/2),0x7d5230]]),
    lingot:(()=>{const g=new T.BoxGeometry(.28,.09,.14).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*.78);p.setZ(i,p.getZ(i)*.7)}g.translate(0,.045,0);return merge([[g,0xf1c24a]])})()};
  // bois : faces des bouts plus claires (cernes)
  {const g=RG.bois,n=g.attributes.normal,c=g.attributes.color,k=L(0xe6bd7f);for(let i=0;i<n.count;i++)if(Math.abs(n.getZ(i))>.7){c.setXYZ(i,k.r,k.g,k.b)}}
  const RMAT={fer:VC({roughness:.85}),charbon:VC({roughness:.32,metalness:.25}),bois:VC({roughness:.85}),lingot:VC({roughness:.28,metalness:.75,emissive:L(0x3a2400),emissiveIntensity:.6})};
  function buildMap(){deco.forEach(m=>scene.remove(m));deco.length=0;let nw=0;
    S.g.forEach((g,i)=>{const x=i%W,y=(i/W)|0;const h=g.t==='eau'?-.22:g.t==='herbe'?g.v*.05:.03;dm.position.set(x+.5,h-.15,y+.5);dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.updateMatrix();tiles.setMatrixAt(i,dm.matrix);
      if(g.t==='eau'){dm.position.set(x+.5,-.08,y+.5);dm.rotation.set(-Math.PI/2,0,0);dm.updateMatrix();water.setMatrixAt(nw++,dm.matrix)}});
    water.count=nw;tiles.instanceMatrix.needsUpdate=water.instanceMatrix.needsUpdate=true;
    const F=[],FE=[],DF=[],DC=[],RK=[];
    S.g.forEach((g,i)=>{const x=i%W,y=(i/W)|0;
      if(g.t==='foret')for(let k=0;k<2;k++)F.push([x+.25+hsh(x,y,k)*.5,y+.25+hsh(x,y,k+2)*.5,hsh(x,y,k+8)*6,.8+hsh(x,y,k+4)*.5,hsh(x,y,k+3)]);
      if(g.t==='fer'||g.t==='charbon')for(let k=0;k<4;k++)(g.t==='fer'?DF:DC).push([x+.2+hsh(x,y,k)*.6,0,y+.2+hsh(x,y,k+3)*.6,hsh(x,y,k+1)*6,.95+hsh(x,y,k+6)*.5]);
      if(g.t==='roche')RK.push([x+.5,y+.5,hsh(x,y,2)*6,1.4]);
      if(g.t==='herbe'&&g.v>.86)FE.push([x+.3+hsh(x,y,5)*.4,y+.3+hsh(x,y,6)*.4,hsh(x,y,7)*6,.5])});
    const trunk=M(0x6b4a2f);folMats=[M(0x356f40),M(0x41804a),M(0x4f9152)];
    inst(G.cyl6,trunk,F.map(t=>[t[0],.12*t[3],t[1],t[2],.05*t[3],.24*t[3]]));
    [[.32,.5,.42],[.25,.42,.7],[.16,.34,.95]].forEach(([r,h,y],k)=>inst(G.cone,folMats[k],F.map(t=>[t[0],y*t[3],t[1],t[2],r*t[3],h*t[3]])));
    snowCaps=inst(G.cone,MAT.snow,F.map(t=>[t[0],1.06*t[3],t[1],t[2],.1*t[3],.16*t[3]]));
    inst(RG.fer,RMAT.fer,DF);inst(RG.charbon,RMAT.charbon,DC);inst(G.dode,M(0x8f959b),RK.map(t=>[t[0],.1,t[1],t[2],.3,.22]));
    inst(G.cone,M(0x5e9a48),FE.map(t=>[t[0],.06,t[1],t[2],.07,.14]),false)}
  function paint(){S.g.forEach((g,i)=>{const c=groundCol(g);col.setRGB(c[0]/255*.8,c[1]/255*.78,c[2]/255*.74).convertSRGBToLinear();tiles.setColorAt(i,col)});tiles.instanceColor.needsUpdate=true;
    const sn=clamp(S.snow*1.5-.3);
    ['#356f40','#41804a','#4f9152'].forEach((c,k)=>folMats[k]&&folMats[k].color.copy(L(mix(c,'#e9eef1',sn*(.2+k*.2)))));if(snowCaps)snowCaps.visible=sn>.15;
    sun.color.copy(L(mix('#ffe2b5','#dfe9ff',S.snow)));sun.intensity=1.25-.25*S.snow;hemi.intensity=.85+.1*S.snow}

  // ---- tapis : bande en caoutchouc qui défile, rebords jaunes, vrais virages ----
  const bt=document.createElement('canvas');bt.width=64;bt.height=64;{const c=bt.getContext('2d');c.fillStyle='#24272c';c.fillRect(0,0,64,64);
    c.fillStyle='#30343a';for(let i=0;i<64;i+=4)c.fillRect(0,i,64,1);
    c.fillStyle='#4a5058';c.fillRect(0,0,64,6);
    c.strokeStyle='rgba(240,190,80,.55)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(18,44);c.lineTo(32,28);c.lineTo(46,44);c.stroke()}
  const btex=new T.CanvasTexture(bt);btex.wrapS=btex.wrapT=T.RepeatWrapping;btex.encoding=T.sRGBEncoding;btex.anisotropy=4;
  const BMAT={top:new T.MeshStandardMaterial({map:btex,roughness:.85}),rail:M(0x37404c,{metalness:.5,roughness:.45,flatShading:false,side:T.DoubleSide}),lip:M(0xe8b13a,{roughness:.45,flatShading:false,side:T.DoubleSide}),bed:M(0x1d2024,{side:T.DoubleSide})};
  // bande plate entre deux décalages a et b (perpendiculaires au trajet), à la hauteur y
  function ribbon(pts,a,b,y,uv){const pos=[],nor=[],uvs=[],idx=[];
    pts.forEach((p,i)=>{const nx=-p.tz,nz=p.tx;pos.push(p.x+nx*a,y,p.z+nz*a,p.x+nx*b,y,p.z+nz*b);nor.push(0,1,0,0,1,0);uvs.push(0,p.s*uv,1,p.s*uv);if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(idx);return g}
  // paroi verticale au décalage o, de y0 à y1
  function wall(pts,o,y0,y1){const pos=[],idx=[];pts.forEach((p,i)=>{const nx=-p.tz,nz=p.tx;pos.push(p.x+nx*o,y0,p.z+nz*o,p.x+nx*o,y1,p.z+nz*o);if(i){const k=i*2;idx.push(k-2,k,k-1,k-1,k,k+1)}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
  const BG={};
  function beltGeo(rel){if(BG[rel])return BG[rel];const pts=beltPts(rel,rel?16:1),r={};
    r.top=ribbon(pts,-.27,.27,.225,2);r.bed=ribbon(pts,-.31,.31,.13,1);
    r.rail=[wall(pts,-.37,.12,.27),wall(pts,-.31,.12,.27),wall(pts,.31,.12,.27),wall(pts,.37,.12,.27)];
    r.lip=[ribbon(pts,-.38,-.3,.275,1),ribbon(pts,.3,.38,.275,1)];
    const m=pts[Math.floor(pts.length/2)];r.mid=m;return BG[rel]=r}
  function buildBelt(g,sh){while(g.children.length)g.remove(g.children[0]);const r=beltGeo(sh.rel);
    const add=(geo,m,cs=true)=>{const o=new T.Mesh(geo,m);o.castShadow=cs;o.receiveShadow=true;g.add(o);return o};
    add(r.top,BMAT.top,false);add(r.bed,BMAT.bed,false);r.rail.forEach(w=>add(w,BMAT.rail));r.lip.forEach(w=>add(w,BMAT.lip,false));
    // pieds sous le milieu du trajet
    const m=r.mid,nx=-m.tz,nz=m.tx;[-1,1].forEach(s=>{P(G.box,MAT.dark,.05,.13,.05,m.x+nx*.33*s,.065,m.z+nz*.33*s,g);P(G.box,MAT.plate,.1,.02,.1,m.x+nx*.33*s,.01,m.z+nz*.33*s,g)});
    // têtes : tambour et butée jaune et noire
    const cap=(x,z,tx,tz,stop)=>{const ro=P(G.cyl,MAT.steel,.075,.66,.075,x,.19,z,g);ro.quaternion.setFromUnitVectors(up,new T.Vector3(-tz,0,tx));
      if(stop){const b=P(G.box,MAT.lip,.05,.12,.7,x+tx*.04,.27,z+tz*.04,g);b.rotation.y=-Math.atan2(tz,tx);const k=P(G.box,MAT.dark,.052,.04,.7,x+tx*.04,.27,z+tz*.04,g);k.rotation.y=b.rotation.y}};
    const pts=beltPts(sh.rel,1);if(sh.rel)pts[0]={x:0,z:sh.rel===3?.5:-.5,tx:0,tz:sh.rel===3?-1:1};
    if(sh.start)cap(pts[0].x+pts[0].tx*.06,pts[0].z+pts[0].tz*.06,pts[0].tx,pts[0].tz,false);
    if(sh.end)cap(.44,0,1,0,true)}

  // ---- machines, avec des entrées (vert-bleu) et une sortie (orange) bien visibles ----
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,190,90,1)');gr.addColorStop(.4,'rgba(255,120,30,.5)');gr.addColorStop(1,'rgba(255,90,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
  function glowSprite(g,x,y,z,s){const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));sp.position.set(x,y,z);sp.scale.set(s,s,s);g.add(sp);return sp}
  const arrowGeo=(()=>{const s=new T.Shape();s.moveTo(-.07,-.08);s.lineTo(.07,0);s.lineTo(-.07,.08);s.lineTo(-.03,0);s.closePath();const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g})();
  // une bouche sur une paroi : cadre, ouverture sombre, seuil au niveau du tapis, flèche, voyant, volet qui se lève
  function port(par,li,hw,kind){const g=new T.Group();g.position.set(LV[li][0]*hw,0,LV[li][1]*hw);g.rotation.y=-li*Math.PI/2;par.add(g);
    const F=kind==='in'?MAT.inF:MAT.outF;
    P(G.box,MAT.black,.02,.27,.5,.006,.37,0,g);
    P(G.box,F,.1,.46,.1,.04,.33,-.3,g);P(G.box,F,.1,.46,.1,.04,.33,.3,g);P(G.box,F,.12,.1,.72,.045,.58,0,g);
    P(G.box,MAT.lip,.125,.025,.72,.045,.64,0,g);
    const sill=P(G.box,F,.22,.05,.62,.09,.205,0,g);
    const apron=P(G.box,F,.36,.02,.7,.22,.012,0,g);apron.material=apron.material.clone();apron.material.transparent=true;apron.material.opacity=.55;
    const ar=new T.Mesh(arrowGeo,new T.MeshBasicMaterial({color:kind==='in'?0xbff5ec:0xffe0b0}));ar.scale.setScalar(1.4);ar.position.set(.11,.233,0);ar.rotation.y=kind==='in'?Math.PI:0;g.add(ar);
    const ar2=new T.Mesh(arrowGeo,ar.material);ar2.scale.setScalar(1.8);ar2.position.set(.3,.025,0);ar2.rotation.y=ar.rotation.y;g.add(ar2);
    const hatch=P(G.box,kind==='in'?MAT.hatch:MAT.orange,.025,.26,.5,.02,.37,0,g);
    for(let i=0;i<3;i++)P(G.box,MAT.frame,.03,.015,.5,.034,.29+i*.07,0,g).userData.slat=1;
    const lamp=P(G.sph,new T.MeshStandardMaterial({color:0x222222,emissive:0x000000}),.05,.05,.05,.07,.7,0,g);
    const slats=g.children.filter(c=>c.userData.slat);if(kind==='out'){hatch.visible=false;slats.forEach(x=>x.visible=false)}
    return{g,hatch,lamp,kind,li,open:0,apron,ar2,slats}}
  function body(g,k){// le corps de chaque machine ; renvoie la demi-largeur des parois portant les bouches
    if(k==='drill'){P(G.box,MAT.plate,.9,.08,.9,0,.04,0,g);P(G.box,MAT.plate,.76,.56,.76,0,.36,0,g);P(G.box,MAT.orange,.8,.06,.8,0,.66,0,g);P(G.box,MAT.lip,.78,.05,.78,0,.12,0,g);
      [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach(([x,z])=>{beam([x,.58,z],[0,1.45,0],.028,MAT.frame,g)});
      beam([-.2,.95,-.2],[.2,.95,-.2],.02,MAT.frame,g);beam([-.2,.95,.2],[.2,.95,.2],.02,MAT.frame,g);beam([-.2,.95,-.2],[-.2,.95,.2],.02,MAT.frame,g);beam([.2,.95,-.2],[.2,.95,.2],.02,MAT.frame,g);
      const o={hw:.38};o.piston=P(G.cyl,MAT.steel,.06,.75,.06,0,.95,0,g);o.wheel=P(G.cyl,MAT.orange,.15,.05,.15,0,1.42,0,g);o.wheel.rotation.x=Math.PI/2;
      P(G.box,MAT.dark,.24,.2,.24,-.22,.68,.2,g);P(G.cyl,MAT.dark,.04,.3,.04,-.28,.9,.28,g);o.chim=[-.28,1.06,.28];
      for(let i=0;i<5;i++)P(G.box,MAT.dark,.77,.04,.04,0,.12+i*.09,-.38,g);return o}
    if(k==='saw'){P(G.box,MAT.stoneb,.9,.1,.9,0,.05,0,g);P(G.box,MAT.walls,.78,.5,.78,0,.35,0,g);[[-.39,-.39],[.39,-.39],[-.39,.39],[.39,.39]].forEach(([x,z])=>P(G.box,MAT.plank,.07,.56,.07,x,.38,z,g));
      const r1=P(G.box,MAT.wood,.96,.05,.56,0,.8,-.22,g);r1.rotation.x=.55;const r2=P(G.box,MAT.wood,.96,.05,.56,0,.8,.22,g);r2.rotation.x=-.55;
      const o={hw:.4,roofs:[r1,r2]};o.disc=P(G.cyl,MAT.steel,.17,.02,.17,-.05,.95,0,g);o.disc.rotation.z=Math.PI/2;P(G.box,MAT.dark,.2,.12,.08,-.05,.88,0,g);
      for(let i=0;i<3;i++){const l=P(G.cyl,MAT.wood2,.06,.42,.06,-.46,.12+i%2*.11,-.14+i*.12,g);l.rotation.x=Math.PI/2}return o}
    if(k==='smelter'){P(G.box,MAT.stoneb,.92,.14,.92,0,.07,0,g);P(G.box,MAT.brick,.8,.5,.8,0,.39,0,g);P(G.box,MAT.stoneb,.86,.07,.86,0,.67,0,g);
      P(G.box,MAT.brick,.5,.2,.5,0,.8,0,g);P(G.cyl,MAT.brick,.13,.9,.13,-.24,1.1,-.24,g);P(G.cyl,MAT.dark,.16,.06,.16,-.24,1.57,-.24,g);
      const o={hw:.4,chim:[-.24,1.62,-.24]};o.glowM=MAT.glow.clone();P(G.box,o.glowM,.3,.1,.3,0,.92,0,g);o.gl=glowSprite(g,0,1,0,.7);return o}
    if(k==='kiln'){P(G.box,MAT.stoneb,.86,.5,.86,0,.25,0,g);const d=new T.Mesh(G.dome,MAT.clay);d.scale.set(.38,.42,.38);d.position.y=.5;d.castShadow=true;g.add(d);
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2;P(G.dode,MAT.stoneb,.06,.05,.06,Math.cos(a)*.38,.52,Math.sin(a)*.38,g)}P(G.cyl,MAT.dark,.05,.2,.05,0,.98,0,g);
      const o={hw:.43,chim:[0,1.1,0]};o.gl=glowSprite(g,0,.75,0,.45);return o}}
  function build(b){const g=new T.Group(),o={g,born:performance.now(),ports:[]};
    if(b.k==='belt'){o.belt=new T.Group();g.add(o.belt);return o}
    if(b.k==='depot'){P(G.box,MAT.stoneb,1.9,.12,1.9,0,.06,0,g);P(G.box,MAT.walls,1.74,.72,1.74,0,.48,0,g);[[-.87,-.87],[.87,-.87],[-.87,.87],[.87,.87]].forEach(([x,z])=>P(G.box,MAT.plank,.09,.8,.09,x,.48,z,g));
      const r1=P(G.box,MAT.roof,1.94,.08,1.06,0,1.12,-.44,g);r1.rotation.x=.55;const r2=P(G.box,MAT.roof,1.94,.08,1.06,0,1.12,.44,g);r2.rotation.x=-.55;o.roofs=[r1,r2];
      P(G.cyl,MAT.dark,.025,1.5,.025,.75,1.3,-.75,g);o.flag=P(G.box,MAT.flag,.44,.26,.02,.97,1.9,-.75,g);
      o.depotPorts=new Map();return o}
    Object.assign(o,body(g,b.k));
    for(let li=0;li<4;li++){const s=(b.d+li)%4;if(li===0)o.ports.push(port(g,0,o.hw,'out'));else if(hasInput(b,s))o.ports.push(port(g,li,o.hw,'in'))}
    return o}
  const objs=new Map();
  // ---- pastilles : ce que la machine prend et donne ----
  function badge(){const c=document.createElement('canvas');c.width=256;c.height=96;const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;
    const sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true}));sp.renderOrder=10;sp.scale.set(1.7,.64,1);scene.add(sp);return{c,tx,sp,key:''}}
  function drawBadge(bd,b){const k=b.k,mk=MAKES(b),need=NEEDS[k]||[];const key=[k,mk,b.staff,need.map(([r])=>b.inv[r]).join(',')].join('|');if(key===bd.key)return;bd.key=key;
    const c=bd.c.getContext('2d');c.clearRect(0,0,256,96);const w=need.length?(need.length===2?232:176):116,x0=(256-w)/2;
    c.fillStyle='rgba(16,20,26,.88)';rr(c,x0,14,w,62,18);c.fill();c.beginPath();c.moveTo(118,76);c.lineTo(128,90);c.lineTo(138,76);c.fill();
    let x=x0+16;
    need.forEach(([r,max])=>{const n=b.inv[r]||0;iconRes(c,r,x+20,40,17);
      for(let i=0;i<max;i++){c.fillStyle=i<n?'#8ff0d9':'rgba(255,255,255,.18)';c.fillRect(x+3+i*(36/max),62,36/max-3,5)}
      if(!n){c.strokeStyle='#ff6b5a';c.lineWidth=3;c.beginPath();c.arc(x+20,40,22,0,7);c.stroke()}x+=48});
    c.fillStyle='#ffb24a';c.font='800 30px Outfit,system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('→',x+12,42);x+=30;
    iconRes(c,mk,x+20,40,19);
    if(!b.staff){c.fillStyle='rgba(16,20,26,.75)';rr(c,x0,14,w,62,18);c.fill();c.fillStyle='#ffd1c8';c.font='600 20px Outfit,system-ui';c.fillText('sans colon',128,45)}
    bd.tx.needsUpdate=true}
  // ---- ressources sur les tapis ----
  const IT={};for(const k in RG){IT[k]=new T.InstancedMesh(RG[k],RMAT[k],600);IT[k].castShadow=true;IT[k].frustumCulled=false;scene.add(IT[k])}
  // ---- colons ----
  const COATS=[0x3f6fb5,0xb5473f,0x4f8a4a,0x8a5ab5,0xc98a2a,0x3f9aa5,0x7a6a5a,0xa54f7a,0x5a7a3f,0x2f4f7a,0xb57a3f,0x6a4fa5];
  const folks=[];
  function folk(i){const g=new T.Group(),c=M(COATS[i%COATS.length]);
    const lg=[-1,1].map(s=>{const p=new T.Group();p.position.set(0,.17,s*.045);P(G.box,MAT.dark,.05,.16,.05,0,-.08,0,p);g.add(p);return p});
    P(G.cyl,c,.085,.22,.085,0,.29,0,g);P(G.sph,MAT.skin,.065,.065,.065,0,.46,0,g);P(G.cone,c,.075,.1,.075,0,.54,0,g);
    g.position.set(4+i%3*.3,0,9.3+Math.floor(i/3)*.3);scene.add(g);return{g,lg,ph:Math.random()*6}}
  // ---- fumée, neige, fantôme, sélection, repères de branchement ----
  const smoke=[];for(let i=0;i<90;i++){const s=new T.Mesh(new T.IcosahedronGeometry(.12,0),new T.MeshStandardMaterial({color:0xd8d8d8,transparent:true,opacity:0,flatShading:true,depthWrite:false}));s.visible=false;scene.add(s);smoke.push({m:s,a:0,v:.6})}
  const puff=(x,y,z,c,v=.6)=>{const s=smoke.find(s=>s.a<=0);if(!s)return;s.m.position.set(x,y,z);s.a=1;s.v=v;s.m.visible=true;s.m.scale.setScalar(1);s.m.material.color.copy(L(c))};
  const NF=1400,fp=new Float32Array(NF*3);for(let i=0;i<NF;i++){fp[i*3]=Math.random()*(W+8)-4;fp[i*3+1]=Math.random()*14;fp[i*3+2]=Math.random()*(H+8)-4}
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3));const flakes=new T.Points(fg,new T.PointsMaterial({color:0xffffff,size:3,sizeAttenuation:false,transparent:true,opacity:.9}));scene.add(flakes);
  const ghost=new T.Group(),gm=new T.MeshBasicMaterial({color:0x7cff9a,transparent:true,opacity:.35,depthWrite:false}),gbox=new T.Mesh(new T.BoxGeometry(.96,.5,.96),gm);gbox.position.y=.25;
  const garr=new T.Mesh(arrowGeo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false}));garr.scale.setScalar(2.4);garr.position.set(.05,.56,0);ghost.add(gbox,garr);scene.add(ghost);
  const hl=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,.7,1)),new T.LineBasicMaterial({color:0xffd24a}));scene.add(hl);
  const ringG=new T.RingGeometry(.2,.28,28);ringG.rotateX(-Math.PI/2);const marks=[];
  for(let i=0;i<80;i++){const m=new T.Mesh(ringG,new T.MeshBasicMaterial({color:0x5ff0d2,transparent:true,opacity:.8,depthWrite:false}));const a=new T.Mesh(arrowGeo,m.material);a.scale.setScalar(1.3);a.position.y=.001;m.add(a);m.visible=false;m.renderOrder=5;scene.add(m);marks.push({m,a})}
  const tp=[[17.5,10.5],...TUTO.map(([x,y])=>[x+.5,y+.5]),[10.5,7.6]],tpts=[];for(let i=0;i<tp.length-1;i++)for(let f=0;f<1;f+=.34)tpts.push([tp[i][0]+(tp[i+1][0]-tp[i][0])*f,tp[i][1]+(tp[i+1][1]-tp[i][1])*f]);
  const beads=new T.InstancedMesh(new T.CylinderGeometry(.09,.09,.05,10),new T.MeshBasicMaterial({color:0xffa23a}),tpts.length);scene.add(beads);
  const ray=new T.Raycaster(),ndc=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
  let cw=1,ch=1,half=9;
  function resize(){cw=innerWidth;ch=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(cw,ch);half=Math.max(10.5,21/(cw/ch))}
  function pick(cx,cy){ndc.set(cx/cw*2-1,-(cy/ch)*2+1);ray.setFromCamera(ndc,camera);return ray.ray.intersectPlane(plane,hit)?{x:hit.x,y:hit.z}:null}
  const px=()=>ch/(2*half/cam.z);
  const v3=new T.Vector3();
  // bouche reliée ? entrée : un tapis pointe vers la machine ; sortie : la case devant reçoit
  const portLinked=(b,s,kind)=>{const n=bAt(b.x+D[s][0],b.y+D[s][1]);if(!n)return false;
    if(kind==='in')return n.k==='belt'&&n.d===opp(s);return n.k==='belt'?n.d!==opp(s):n.k==='depot'||((n.k==='smelter'||n.k==='kiln')&&s!==opp(n.d))};
  function draw(dt,now){
    if(mapv!==S.mapv){mapv=S.mapv;buildMap();snowK=-1}
    const sk=Math.round(S.snow*30);if(sk!==snowK){snowK=sk;paint()}
    const h=half/cam.z,a=cw/ch,o=OFS();Object.assign(camera,{left:-h*a,right:h*a,top:h,bottom:-h});camera.setViewOffset(cw,ch,-o[0],-o[1],cw,ch);
    camera.position.set(cam.x+OFF.x,OFF.y,cam.y+OFF.z);camera.lookAt(cam.x,0,cam.y);
    btex.offset.y=-(S.bphase*2%1);const run=!S.paused,sn=clamp(S.snow*1.5-.3);
    const seen=new Set(),beltTool=S.tool==='belt';let nm=0;
    const mark=(x,z,d,kind)=>{if(nm>=marks.length)return;const k=marks[nm++];k.m.visible=true;k.m.position.set(x,.09,z);k.m.rotation.y=-d*Math.PI/2;const s=.85+.15*Math.sin(now*.008);k.m.scale.setScalar(s);k.m.material.color.set(kind==='in'?0x5ff0d2:0xffa04a)};
    for(const b of S.b){seen.add(b);let ob=objs.get(b);if(!ob){ob=build(b);objs.set(b,ob);scene.add(ob.g)}
      ob.g.position.set(b.x+b.w/2,0,b.y+b.h/2);ob.g.rotation.y=b.k==='depot'?0:-b.d*Math.PI/2;
      const age=(now-ob.born)/1000;const sc=age<.35?1+Math.sin(age/.35*Math.PI)*.18*(1-age/.35)-(1-Math.min(1,age/.12))*.6:1;ob.g.scale.setScalar(sc);
      if(ob.belt){const sh=beltShape(b),key=sh.rel+'|'+sh.start+'|'+sh.end;if(key!==ob.key){ob.key=key;buildBelt(ob.belt,sh)}continue}
      if(b.k==='depot'){if(ob.flag)ob.flag.rotation.y=Math.sin(now*.003)*.3;if(ob.roofs)ob.roofs.forEach(r=>r.material=sn>.35?MAT.snow:MAT.roof);continue}
      const w=b.work&&run;
      if(ob.piston)ob.piston.position.y=.95+(b.work?Math.sin(now*.012)*.14:0);if(ob.wheel&&w)ob.wheel.rotation.y+=dt*8;
      if(ob.disc&&w)ob.disc.rotation.x+=dt*16;
      if(ob.glowM)ob.glowM.emissiveIntensity=b.work?1.8+.6*Math.sin(now*.013):.05;
      if(ob.gl)ob.gl.material.opacity=b.work?.55+.2*Math.sin(now*.017):0;
      if(ob.flag)ob.flag.rotation.y=Math.sin(now*.003)*.3;
      if(ob.roofs)ob.roofs.forEach(r=>r.material=sn>.35?MAT.snow:(b.k==='depot'?MAT.roof:MAT.wood));
      if(ob.chim&&w&&Math.random()<dt*(b.k==='drill'?2:5)){v3.set(...ob.chim).applyEuler(ob.g.rotation).add(ob.g.position);puff(v3.x,v3.y,v3.z,b.k==='drill'?0x9aa0a6:0xd8d8d8)}
      // bouches : volet levé et voyant allumé quand un tapis y est branché
      for(const p of ob.ports){const s=(b.d+p.li)%4,lk=portLinked(b,s,p.kind);if(p.kind==='out'){p.apron.visible=p.ar2.visible=!lk;p.lamp.material.emissive.set(lk?(b.work?0x3dff7a:0xffb020):0x000000);if(beltTool&&!lk){const nx=b.x+D[s][0],ny=b.y+D[s][1],c=cell(nx,ny);if(c&&(!c.b||c.b.k==='belt'))mark(nx+.5,ny+.5,s,'out')}continue}p.open+=((lk?1:0)-p.open)*Math.min(1,dt*6);
        p.hatch.position.y=.37+p.open*.22;p.hatch.scale.y=1-p.open*.8;p.slats.forEach((sl,i)=>{sl.position.y=.29+i*.07+p.open*(.25-i*.04);sl.visible=p.open<.7});p.apron.visible=p.ar2.visible=!lk;
        p.lamp.material.emissive.set(lk?(b.work?0x3dff7a:0xffb020):0x000000);p.lamp.material.color.set(lk?0x111111:0x333333);
        if(beltTool&&!lk){const nx=b.x+D[s][0],ny=b.y+D[s][1],c=cell(nx,ny);if(c&&(!c.b||c.b.k==='belt'))mark(nx+.5,ny+.5,p.kind==='in'?opp(s):s,p.kind)}}
      // pastille
      const show=S.sel===b||(S.hover&&S.hover.x===b.x&&S.hover.y===b.y)||beltTool||!b.staff||(NEEDS[b.k]&&NEEDS[b.k].some(([r])=>!b.inv[r]));
      if(show){if(!ob.badge)ob.badge=badge();drawBadge(ob.badge,b);ob.badge.sp.visible=true;ob.badge.sp.position.set(b.x+.5,b.k==='drill'?2:1.75,b.y+.5)}else if(ob.badge)ob.badge.sp.visible=false}
    // comptoir : un quai de chargement apparaît là où un tapis arrive
    const dep=S.b.find(b=>b.k==='depot');if(dep){const ob=objs.get(dep),want=new Set();
      for(let i=0;i<2;i++)for(const[s,x,y]of[[3,dep.x+i,dep.y-1],[1,dep.x+i,dep.y+2],[2,dep.x-1,dep.y+i],[0,dep.x+2,dep.y+i]]){const n=bAt(x,y);const key=s+','+i;
        if(n&&n.k==='belt'&&n.d===opp(s))want.add(key);else if(beltTool&&cell(x,y)&&(!n||n.k==='belt'))mark(x+.5,y+.5,opp(s),'in')}
      for(const[k,p]of ob.depotPorts)if(!want.has(k)){ob.g.remove(p.g);ob.depotPorts.delete(k)}
      for(const k of want)if(!ob.depotPorts.has(k)){const[s,i]=k.split(',').map(Number),off=i-.5;const p=port(ob.g,s,.87,'in');p.g.position.x+=s%2?off:0;p.g.position.z+=s%2?0:off;p.open=1;p.hatch.visible=false;p.apron.visible=p.ar2.visible=false;p.slats.forEach(x=>x.visible=false);p.lamp.material.emissive.set(0x3dff7a);ob.depotPorts.set(k,p)}}
    for(let i=nm;i<marks.length;i++)marks[i].m.visible=false;
    for(const[b,ob]of objs)if(!seen.has(b)){scene.remove(ob.g);if(ob.badge)scene.remove(ob.badge.sp);objs.delete(b);for(let i=0;i<6;i++)puff(ob.g.position.x+(Math.random()-.5)*.6,.15,ob.g.position.z+(Math.random()-.5)*.6,0xb59a78,.25)}
    for(const s of smoke)if(s.a>0){s.a-=dt*.45;s.m.position.y+=dt*s.v;s.m.position.x+=dt*.15;s.m.scale.multiplyScalar(1+dt*.6);s.m.material.opacity=Math.max(0,s.a*.6);if(s.a<=0)s.m.visible=false}
    // ressources : elles suivent la courbe du tapis
    const cnt={fer:0,charbon:0,bois:0,lingot:0};
    const put=(it,x,z,ang,y)=>{const m=IT[it],i=cnt[it]++;if(i>=600)return;dm.position.set(x,y,z);dm.rotation.set(0,ang,0);dm.scale.setScalar(1.3);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)};
    for(const b of S.b){if(b.k==='belt'&&b.item){const rel=(b.from-b.d+4)%4;const q=beltLocal(rel===2?0:rel,b.p),[wx,wz]=toWorld(b.d,q.x,q.z),[tx,tz]=toWorld(b.d,q.tx,q.tz);put(b.item,b.x+.5+wx,b.y+.5+wz,-Math.atan2(tz,tx),.235)}
      else if(b.out&&b.out.length&&b.k!=='belt')b.out.forEach((it,i)=>{const[x,z]=toWorld(b.d,.5,(i-.5)*.22);put(it,b.x+.5+x,b.y+.5+z,-b.d*Math.PI/2,.235)})}
    for(const k in IT){IT[k].count=cnt[k];IT[k].instanceMatrix.needsUpdate=true}
    // colons : un par machine qui tourne, les autres au comptoir
    while(folks.length<S.colons)folks.push(folk(folks.length));
    const staffed=S.b.filter(b=>needsColon(b)&&b.staff);
    folks.forEach((f,i)=>{const b=staffed[i];let tx,tz;
      if(b){const bd=D[b.d],sd=D[(b.d+1)%4];tx=b.x+.5-bd[0]*.15+sd[0]*.62;tz=b.y+.5-bd[1]*.15+sd[1]*.62;if(hasInput(b,(b.d+1)%4)){tx=b.x+.5-bd[0]*.62+sd[0]*.3;tz=b.y+.5-bd[1]*.62+sd[1]*.3}}else{tx=5.4+(i%3)*.32;tz=9.4+Math.floor(i/3)*.32}
      const dx=tx-f.g.position.x,dz=tz-f.g.position.z,dist=Math.hypot(dx,dz);
      if(dist>.05&&run){const st=Math.min(dist,dt*1.8*S.speed);f.g.position.x+=dx/dist*st;f.g.position.z+=dz/dist*st;f.g.rotation.y=Math.atan2(dx,dz)-Math.PI/2;f.ph+=dt*12*S.speed;f.lg[0].rotation.z=Math.sin(f.ph)*.6;f.lg[1].rotation.z=-Math.sin(f.ph)*.6;f.g.position.y=Math.abs(Math.sin(f.ph))*.03}
      else{f.lg[0].rotation.z=f.lg[1].rotation.z=0;f.g.position.y=b&&b.work&&run?Math.abs(Math.sin(now*.008+i))*.03:0;if(b)f.g.rotation.y=Math.atan2(b.x+.5-f.g.position.x,b.y+.5-f.g.position.z)-Math.PI/2;if(S.cold&&run)f.g.position.x+=Math.sin(now*.08+i)*.004}});
    // neige
    const n=Math.floor(NF*clamp((S.snow-.3)/.7*.5+(S.blizzard>0?.7:0)));flakes.geometry.setDrawRange(0,n);
    if(run){const wind=S.blizzard>0?2.5:.3;for(let i=0;i<n;i++){fp[i*3+1]-=dt*(1.4+(i%7)*.15);fp[i*3]+=dt*wind;if(fp[i*3+1]<0){fp[i*3+1]=14;fp[i*3]=Math.random()*(W+8)-4}}fg.attributes.position.needsUpdate=true}
    beads.visible=S.tuto;if(S.tuto){tpts.forEach(([x,z],i)=>{const s=.8+.5*Math.max(0,Math.sin(now*.006-i*.5));dm.position.set(x,.22,z);dm.rotation.set(0,0,0);dm.scale.set(s,1,s);dm.updateMatrix();beads.setMatrixAt(i,dm.matrix)});beads.instanceMatrix.needsUpdate=true}
    const hv=S.hover;ghost.visible=false;hl.visible=false;
    if(hv){const b=bAt(hv.x,hv.y);
      if(S.tool&&S.tool!=='rm'){ghost.visible=true;ghost.position.set(hv.x+.5,0,hv.y+.5);ghost.rotation.y=-S.rot*Math.PI/2;gm.color.set(canPlace(S.tool,hv.x,hv.y)&&afford(S.tool)?0x7cff9a:0xff5a40);gbox.scale.set(S.tool==='belt'?1:1,S.tool==='belt'?.55:1.2,S.tool==='belt'?.62:1);garr.position.y=S.tool==='belt'?.3:.62}
      else if(b){hl.visible=true;hl.material.color.set(S.tool==='rm'?0xff5a40:0xffd24a);hl.position.set(b.x+b.w/2,.35,b.y+b.h/2);hl.scale.set(b.w,1,b.h)}}
    if(!hl.visible&&S.sel){const b=S.sel;hl.visible=true;hl.material.color.set(0xffd24a);hl.position.set(b.x+b.w/2,.35,b.y+b.h/2);hl.scale.set(b.w,1,b.h)}
    S.ev.length=0;
    ren.render(scene,camera)}
  return{el,resize,pick,draw,px};
}

