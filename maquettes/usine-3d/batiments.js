// Bâtiments de la maquette 10 assemblés pièce par pièce (modèles Kenney + formes simples dans les mêmes couleurs).
// Repère local d'un bâtiment : +z = l'avant (la sortie). Chaque bâtiment ajoute à anim.vie des fonctions (dt, g, b, p) :
// g = régime de 0 à 1 (production x courant, avec inertie), p = avancement de la recette de 0 à 1.
const CO={gris:0x5b5f78,fonce:0x3d4054,noir:0x23252f,clair:0xe9e9ef,lilas:0x9a9cc4,acier:0xb4b8c6,jaune:0xf0a83a,bleu:0x5f7bc4,rouge:0xd8553f,brun:0x8a5f3c,bois:0xc28d56,beton:0xa8a59e,cuivre:0xc9743c,eau:0x3fa9e0,vert:0x5fd07a};
const _mc={};
function mc(c,lum){const k=c+'/'+(lum||0);return _mc[k]||(_mc[k]=mat3(c,Object.assign({flatShading:true},lum?{emissive:new THREE.Color(c).convertSRGBToLinear(),emissiveIntensity:lum}:{})));}
function mprop(c,x){return mat3(c,Object.assign({flatShading:true},x||{}));}   // matière propre à un exemplaire (quand elle change)
const VERRE=()=>_mc.verre||(_mc.verre=new THREE.MeshStandardMaterial({color:0xcfeaf5,transparent:true,opacity:.26,roughness:.15,depthWrite:false}));
const _om=(o,g,m,x,y,z)=>{const n=new THREE.Mesh(g,m&&m.isMaterial?m:mc(m));n.position.set(x,y,z);n.castShadow=!(m&&m.transparent);n.receiveShadow=true;o.add(n);return n;};
// boîte (y = sa base), cylindre debout (y = sa base), cylindre couché (y = son axe), tuyau coudé, modèle de Kenney, lueur
const bx=(o,w,h,l,x,y,z,m,ry)=>{const n=_om(o,new THREE.BoxGeometry(w,h,l),m,x,y+h/2,z);if(ry)n.rotation.y=ry;return n;};
const cy=(o,r,h,x,y,z,m,r2,seg)=>_om(o,new THREE.CylinderGeometry(r2==null?r:r2,r,h,seg||12),m,x,y+h/2,z);
const hz=(o,r,l,x,y,z,axe,m,r2,seg)=>{const n=_om(o,new THREE.CylinderGeometry(r2==null?r:r2,r,l,seg||12),m,x,y,z);if(axe=='x')n.rotation.z=-Math.PI/2;else n.rotation.x=Math.PI/2;return n;};
const _y=new THREE.Vector3(0,1,0);
function entre(o,a,b,r,m,seg){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();const n=_om(o,new THREE.CylinderGeometry(r,r,L,seg||7),m,0,0,0);n.position.copy(A).addScaledVector(d,.5);n.quaternion.setFromUnitVectors(_y,d.normalize());return n;}
function tuyau(o,pts,r,m){for(let i=0;i<pts.length-1;i++)entre(o,pts[i],pts[i+1],r,m,8);for(let i=1;i<pts.length-1;i++)_om(o,new THREE.IcosahedronGeometry(r*1.25,1),m,...pts[i]);}
const kn=(o,k,w,h,x,y,z,ry)=>{const g=pose(k,w,h,x,y,z,ry);o.add(g);return g;};
function lueur(o,c,t,x,y,z){const m=new THREE.SpriteMaterial({map:TEX_HALO,color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const s=new THREE.Sprite(m);s.scale.set(t,t,1);s.position.set(x,y,z);o.add(s);return s;}
const grp=(o,x,y,z)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);o.add(g);return g;};
const vie=(anim,f)=>(anim.vie=anim.vie||[]).push(f);
function fum(anim,o,x,y,z,col,t,n){const p=grp(o,x,y,z);(anim.fum=anim.fum||[]).push([p,col||'#d9d6d0',t||.5,n||3]);return p;}
const onde=(t,a)=>.5+.5*Math.sin(t*(a||1));
const pli=(p,a,b)=>lisse(Math.max(0,Math.min(1,(p-a)/(b-a))));
function toit(o,w,h,l,x,y,z,m){const s=new THREE.Shape();s.moveTo(-l/2,0);s.lineTo(0,h);s.lineTo(l/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(-w/2,0,0);return _om(o,g,m,x,y,z);}   // faîtage selon x
function ventilo(o,r,x,y,z,m,n){const g=grp(o,x,y,z);for(let i=0;i<(n||4);i++){const q=grp(g);q.rotation.y=i*2*Math.PI/(n||4);const b=bx(q,r*.92,.035,r*.32,r*.5,0,0,m||CO.clair);b.rotation.x=.35;}cy(g,r*.18,.09,0,-.02,0,CO.fonce);return g;}
function roue(o,r,ep,x,y,z,axe,m,rayons){const g=grp(o,x,y,z),q=grp(g);if(axe=='x')q.rotation.y=Math.PI/2;const t=_om(q,new THREE.TorusGeometry(r,ep,6,18),m,0,0,0);for(let i=0;i<(rayons||3);i++){const b=bx(q,r*2,ep*1.1,ep*1.1,0,-ep*.55,0,m);b.rotation.z=i*Math.PI/(rayons||3);}hz(q,ep*2,ep*4,0,0,0,'z',CO.fonce);q.userData.t=t;return q;}   // tourne avec q.rotation.z
function robot(o,x,z,s,ry,y,col){const c=clone('fk:robot-arm-a');if(col)teinte(c,col);c.scale.setScalar(s);const g=grp(o,x,y||0,z);g.rotation.y=ry||0;g.add(c);const n=k=>c.getObjectByName(k),A=n('element-a'),B=n('element-b'),D=n('element-d');return (yaw,b,d)=>{A.rotation.y=yaw;B.rotation.x=b;D.rotation.x=d;};}
// petit tapis de décor (non relié) : longueur l selon z, hauteur h ; il défile avec les vrais tapis
function rouleaux(o,l,x,z,ry,y,larg){const g=grp(o,x,y||0,z);g.rotation.y=ry||0;bx(g,larg||.62,.3,l,0,0,0,CO.gris);for(const s of [-1,1])bx(g,.07,.36,l,s*((larg||.62)/2+.02),0,0,CO.lilas);
  for(let i=0;i<Math.round(l/.24);i++){const r=hz(g,.07,(larg||.62)-.06,0,.3,-l/2+.12+i*.24,'x',CO.acier,null,8);}return g;}
function fenetre(o,w,h,x,y,z,ry,anim){const m=mprop(0xffd68a,{emissive:0xffa030,emissiveIntensity:.15});const n=bx(o,w,h,.04,x,y,z,m,ry);vie(anim,(dt,g)=>m.emissiveIntensity=.12+g*.75);return n;}
// bride boulonnée sur son pied : là où un tuyau arrive ou repart
function bride(o,x,y,z,axe,q,m){q=q||.2;const u=axe=='x'?[1,0]:[0,1];for(const k of [-.05,.05])hz(o,q*1.45,.07,x+u[0]*k,y,z+u[1]*k,axe,m||CO.lilas,null,12);for(let i=0;i<6;i++){const a=i*1.047+.5,c=Math.cos(a)*q*1.2,h=Math.sin(a)*q*1.2;hz(o,.03,.24,x+u[1]*c,y+h,z+u[0]*c,axe,CO.fonce,null,6);}if(y-q*1.4>.08)bx(o,.14,y-q*1.3,.14,x,0,z,CO.gris);}
// groupe turbo-alternateur fermé, le long de x : carter à vapeur (à x+), volant d'accouplement apparent, alternateur (à x-)
function groupe(o,anim,x,y,z,k,c){const g=grp(o,x,y,z);g.scale.setScalar(k||1);bx(g,3.7,.32,1.25,-.75,-.86,0,CO.beton);
  hz(g,.52,1.0,.55,0,0,'x',c||CO.clair,.44,14);hz(g,.44,.3,-.1,0,0,'x',c||CO.clair,.3,14);for(const q of [.12,.98])hz(g,.55,.09,q,0,0,'x',CO.jaune,null,14);hz(g,.2,.12,1.1,0,0,'x',CO.gris);for(const q of [.25,.85])bx(g,.14,.6,.8,q,-.6,0,CO.gris);
  const v=roue(g,.4,.06,-.52,0,0,'x',CO.rouge,2);hz(g,.09,.7,-.5,0,0,'x',CO.acier);bx(g,.4,.1,.14,-.52,.46,0,CO.jaune);for(const s of [-1,1])bx(g,.07,.98,.09,-.52,-.54,s*.5,CO.jaune);bx(g,.07,.07,1.05,-.52,.44,0,CO.jaune);
  bx(g,1.5,.95,.95,-1.62,-.56,0,CO.bleu);for(let i=0;i<5;i++)bx(g,.07,1.02,1.02,-2.16+i*.27,-.57,0,CO.fonce);bx(g,.5,.2,.4,-1.62,.42,0,CO.gris);const vu=mprop(0x5fd07a,{emissive:0x40e070,emissiveIntensity:.1});for(let i=0;i<3;i++)bx(g,.1,.1,.03,-1.75+i*.14,.47,.2,vu);
  vie(anim,(dt,q)=>{v.rotation.z-=dt*q*7;vu.emissiveIntensity=.08+q*.9;});return g;}
// robot de couleur sur son socle
function robotC(o,x,z,s,ry,col){const f=robot(o,x,z,s,ry,.12,col);bx(o,.5,.12,.5,x,0,z,CO.fonce);bx(o,.56,.03,.56,x,0,z,CO.jaune);return f;}
const miroir=o=>{const g=grp(o);g.scale.x=-1;return g;};
// étage de turbine : un moyeu plat et des ailettes larges ; axe x
function etage(o,x,r,m){const q=grp(o,x);hz(q,r*.55,.1,0,0,0,'x',CO.gris,null,12);for(let j=0;j<10;j++){const a=grp(q);a.rotation.x=j*.628;const b=bx(a,.05,r*.62,r*.42,0,r*.42,0,m);b.rotation.y=.5;}return q;}
const BLANC=new THREE.Color(1,1,1),_ca=new THREE.Color(),_cb=new THREE.Color();
const chaud=(m,t)=>{_ca.set(0x6a6f7c).convertSRGBToLinear();_cb.set(0xff8a20).convertSRGBToLinear();m.color.copy(_ca).lerp(_cb,t);m.emissive.set(0xff6a10);m.emissiveIntensity=t*1.1;};   // métal qui refroidit

const BATIMENTS={
  // ------------------------------------------------------------ logistique
  // aire de stockage : un portique roule sur deux rails et range les conteneurs
  stock(o,anim){for(const z of [-1.72,1.72])bx(o,4.8,.07,.12,0,0,z,CO.fonce);
    const X=[-1.75,-.6,.55,1.7],K=['a','b','c'],pile=[[],[],[],[]];[0,1,2,1,0].forEach((k,i)=>{const s=[0,0,1,2,2][i];pile[s].push(kn(o,'wc:cargo-container-'+K[k],.98,1.96,X[s],pile[s].length*.78,0));});
    for(const x of X)for(const s of [-1,1])bx(o,1.04,.015,.05,x,.005,s*1.06,CO.clair);
    const pt=grp(o,X[0],0,0);for(const z of [-1.72,1.72]){for(const x of [-.42,.42])bx(pt,.13,2.75,.13,x,.12,z,CO.jaune);bx(pt,1.1,.16,.2,0,.07,z,CO.fonce);}
    // chaque pied porte une traverse, les deux poutres reposent dessus, goussets et boulons aux angles
    for(const s of [-1,1]){bx(pt,1.12,.18,.2,0,2.82,s*1.72,CO.jaune);for(const x of [-.42,.42]){bx(pt,.24,.1,.26,x,2.74,s*1.72,CO.gris);const g=bx(pt,.09,.62,.09,x,2.28,s*1.5,CO.jaune);g.rotation.x=s*.72;for(const q of [-.06,.06])bx(pt,.05,.05,.03,x+q,2.88,s*1.83,CO.fonce);}}
    for(const x of [-.3,.3]){bx(pt,.16,.24,3.9,x,3.0,0,CO.jaune);for(const s of [-1,1])bx(pt,.24,.05,.3,x,2.98,s*1.72,CO.gris);}bx(pt,.9,.24,.5,0,3.24,0,CO.clair);bx(pt,.4,.45,.45,.72,2.45,1.1,CO.bleu);
    const pince=grp(pt),cable=bx(pt,.05,1,.05,0,0,0,CO.noir);bx(pince,1,.1,1.5,0,0,0,CO.fonce);bx(pince,.4,.14,.5,0,.1,0,CO.jaune);
    const e={t:0,de:0,a:1,porte:null};const H=.78,haut=2.35;
    vie(anim,(dt,g)=>{e.t+=dt*g;const T=e.t;let x=X[e.de],y=haut;const hd=pile[e.de].length*H-(e.porte?0:0);
      // 0-1.2 descend, 1.2-2.4 lève, 2.4-4.4 roule, 4.4-5.6 dépose, 5.6-6.6 remonte, puis attend
      const yp=e.y0||0,yd=e.y1||0;if(T<1.2)y=melange(haut,yp,T/1.2);else if(T<2.4){if(!e.porte&&pile[e.de].length)e.porte=pile[e.de].pop();y=melange(yp,haut,(T-1.2)/1.2);}
      else if(T<4.4)x=melange(X[e.de],X[e.a],(T-2.4)/2);else if(T<5.6){x=X[e.a];y=melange(haut,yd,(T-4.4)/1.2);}
      else{x=X[e.a];if(e.porte){pile[e.a].push(e.porte);e.porte.position.set(X[e.a],(pile[e.a].length-1)*H,0);e.porte=null;}y=melange(yd,haut,(T-5.6));if(T>7.4){const L=[0,1,2,3].filter(i=>pile[i].length),v=[0,1,2,3].filter(i=>pile[i].length<2);
          e.de=L.sort((a,b)=>Math.abs(X[a]-x)-Math.abs(X[b]-x))[e.n=((e.n||0)+1)%Math.min(2,L.length)];e.a=v.filter(i=>i!=e.de)[Math.floor(rnd()*v.filter(i=>i!=e.de).length)];e.t=-2;e.y0=pile[e.de].length*H;e.y1=(pile[e.a].length+1)*H;}}
      if(T<0)x=melange(X[e.de],pt.position.x,-T/2*.999);if(T<0){x=pt.position.x+(X[e.de]-pt.position.x)*Math.min(1,dt*2.5);y=haut;}
      pt.position.x=x;pince.position.y=y;cable.scale.y=Math.max(.05,2.9-y);cable.position.y=y+(2.9-y)/2;if(e.porte)e.porte.position.set(x,y-H,0);});
    e.y0=pile[0].length*H;e.y1=(pile[1].length+1)*H;},

  // ------------------------------------------------------------ extraction
  // scierie : les grumes avancent sous la lame, les planches s'empilent derrière
  foret(o,anim){bx(o,3.7,.12,.7,0,.34,.35,CO.gris);for(const x of [-1.65,-.55,.6,1.65])for(const z of [.08,.62])bx(o,.1,.34,.1,x,0,z,CO.fonce);for(let i=0;i<15;i++)hz(o,.05,.64,-1.72+i*.245,.47,.35,'z',CO.acier,null,6);
    // la scie : bâti, lame, moteur et capot
    const X=.1,Z=.35,l=grp(o,X,.66,Z),dis=_om(l,new THREE.CylinderGeometry(.52,.52,.03,22),CO.acier,0,0,0);dis.rotation.x=Math.PI/2;for(let i=0;i<12;i++){const q=grp(l);q.rotation.z=i*Math.PI/6;bx(q,.1,.1,.035,.51,-.05,0,CO.clair);}hz(l,.13,.1,0,0,0,'z',CO.rouge);
    for(const x of [-.5,.5])bx(o,.14,1.5,.14,X+x,0,Z-.55,CO.jaune);bx(o,1.2,.16,.2,X,1.5,Z-.55,CO.jaune);bx(o,.75,.5,.5,X,.42,Z-.72,CO.bleu);for(let i=0;i<4;i++)bx(o,.05,.54,.54,X-.27+i*.18,.4,Z-.72,CO.fonce);bx(o,.9,.22,.16,X,1.12,Z,CO.jaune);bx(o,.12,.12,.6,X,1.3,Z-.28,CO.jaune);
    // les grumes en attente dans leurs berceaux, un bras rouge les charge
    for(const [x,z] of [[-1.15,-1.3],[1.2,-1.3]]){kn(o,'nk:log_stackLarge',1.35,1.1,x,.08,z,0);for(const s of [-1,1])bx(o,1.5,.08,.1,x,0,z+s*.3,CO.gris);for(const s of [-1,1])bx(o,.09,.75,.09,x+s*.72,0,z,CO.jaune);}
    const br=robotC(o,-1.15,-.42,.4,0,'#d8553f');
    const gr=grp(o,0,.66,Z);hz(gr,.15,1.3,0,0,0,'x',CO.brun);hz(gr,.13,1.32,0,0,0,'x',0xe0b880);const pl=[-.09,.09].map(z=>bx(o,1.2,.07,.14,0,.54,Z+z,0xe0b880));
    // la pile de planches monte, puis part
    bx(o,1.3,.1,.8,1.15,0,1.45,CO.gris);const P=[];for(let i=0;i<12;i++)P.push(bx(o,1.15,.08,.17,1.15,.1+Math.floor(i/4)*.09,1.17+(i%4)*.19,0xe0b880));bx(o,.9,.5,.55,-1.2,0,1.5,CO.gris);const sci=_om(o,new THREE.ConeGeometry(.38,.32,9),0xe6c48e,-1.2,.62,1.5);
    let t=0,n=4;vie(anim,(dt,g)=>{l.rotation.z-=dt*g*9;t+=dt*g*.22;if(t>=1){t-=1;n=n>=12?2:n+2;}P.forEach((q,i)=>q.visible=i<n);sci.scale.setScalar(.6+.4*n/12);const x=-1.9+t*3.6,k=Math.max(0,Math.min(1,(.75-x)/1.3));gr.visible=k>.02;gr.scale.x=k;gr.position.x=x-.65*(1-k);pl.forEach(q=>{q.visible=k<.98;q.scale.x=Math.max(.01,1-k);q.position.x=Math.min(1.35,x+.65*k);});
      const w=t<.25?1-t*4:t>.8?(t-.8)*5:0;br(Math.PI*pli(t,.35,.55)*(1-pli(t,.75,.95)),.5+.35*(1-w)*.4,1.3);if(k>.05&&k<.95&&rnd()<dt*g*7){l.getWorldPosition(_q);emet(_q,'#e6c48e',.16);}});},
  // pompe à balancier : manivelle, bielle, balancier et tête de cheval, reliés pour de vrai
  puits(o,anim){bx(o,3.5,.14,1.1,0,0,0,CO.fonce);const M=CO.jaune,px=.15,py=2.25;for(const z of [-.42,.42]){entre(o,[px-.55,.1,z],[px,py,z*.35],.07,M);entre(o,[px+.55,.1,z],[px,py,z*.35],.07,M);}bx(o,.75,.07,.72,px,1.05,0,M);
    const bal=grp(o,px,py,0);bx(bal,3,.24,.22,-.05,-.02,0,CO.clair);hz(bal,.13,.6,0,.08,0,'z',CO.fonce);hz(bal,.07,.98,1.35,0,0,'z',CO.fonce);
    const tt=new THREE.Shape();tt.moveTo(-.1,.42);tt.quadraticCurveTo(-.5,.1,-.42,-.6);tt.lineTo(-.18,-.62);tt.lineTo(.08,.05);const tg=new THREE.ExtrudeGeometry(tt,{depth:.24,bevelEnabled:false,curveSegments:5});tg.translate(0,0,-.12);_om(bal,tg,CO.rouge,-1.4,.08,0);
    const cx=1.3,cyy=.85,r2=.42,r1=1.35;bx(o,.75,.7,.62,1.3,.14,0,CO.gris);const mani=grp(o,cx,cyy,0);for(const z of [-.42,.42]){bx(mani,.2,1.12,.1,0,-.52,z,CO.fonce);   // le maneton est en bas du bras, le contrepoids boulonné en haut
      const cs=new THREE.Shape();cs.moveTo(-.34,.16);cs.lineTo(.34,.16);cs.lineTo(.4,.4);cs.quadraticCurveTo(0,.86,-.4,.4);const cg=new THREE.ExtrudeGeometry(cs,{depth:.13,bevelEnabled:false,curveSegments:6});cg.translate(0,0,-.065);_om(mani,cg,CO.rouge,0,0,z+Math.sign(z)*.1);for(const q of [-.14,.14])hz(mani,.045,.08,q,.38,z+Math.sign(z)*.18,'z',CO.jaune,null,6);hz(mani,.07,.24,0,-.42,z,'z',CO.acier);}hz(mani,.12,1.05,0,0,0,'z',CO.acier);
    const L=Math.hypot(px+r1-cx,py-cyy)-.02;const biel=[-.42,.42].map(z=>{const b=bx(o,.08,1,.07,0,0,z,CO.clair);b.geometry.translate(0,0,0);return b;});
    hz(o,.27,.62,1.35,.42,.86,'x',CO.bleu);bx(o,.2,.5,.2,1.0,.14,.86,CO.gris);
    cy(o,.2,.55,-1.62,0,0,CO.lilas);cy(o,.3,.08,-1.62,.3,0,CO.fonce);const tige=cy(o,.035,1.5,-1.62,.5,0,CO.acier);tuyau(o,[[-1.62,.36,0],[-1.62,.36,1.35],[.12,.36,1.35]],.1,CO.lilas);bride(o,.02,.36,1.35,'x',.11);tuyau(o,[[-1.62,.36,0],[-1.62,.36,-.5],[-1.75,.36,-.5]],.13,CO.lilas);bride(o,-1.72,.36,-.5,'x');
    tuyau(o,[[1.4,.42,1.35],[1.76,.42,1.35],[1.76,.36,-.5]],.13,CO.lilas);bride(o,1.72,.36,-.5,'x');
    hz(o,.42,1.35,.75,.55,1.35,'x',CO.clair);for(const x of [.4,1.1])hz(o,.435,.1,x,.55,1.35,'x',CO.jaune);for(const x of [.3,1.2])bx(o,.12,.2,.6,x,0,1.35,CO.fonce);
    let a=0;const pos=()=>{const ex=cx+Math.cos(a)*r2,ey=cyy+Math.sin(a)*r2;const dx=ex-px,dy=ey-py,D=Math.hypot(dx,dy);const c=Math.max(-1,Math.min(1,(r1*r1+D*D-L*L)/(2*r1*D)));const f=Math.atan2(dy,dx)+Math.acos(c);bal.rotation.z=f;mani.rotation.z=a+Math.PI/2;
      const bxx=px+Math.cos(f)*r1,by=py+Math.sin(f)*r1;for(const b of biel){b.position.x=(bxx+ex)/2;b.position.y=(by+ey)/2;b.rotation.z=Math.atan2(by-ey,bxx-ex)-Math.PI/2;b.scale.y=Math.hypot(bxx-ex,by-ey);}
      const h=py-Math.sin(f)*1.72-.55;tige.scale.y=Math.max(.2,(h-.5)/1.5);tige.position.y=.5+.75*tige.scale.y;};pos();vie(anim,(dt,g)=>{a-=dt*g*1.7;pos();});},
  // mine d'uranium : chevalement, molettes et benne qui remonte le minerai
  minu(o,anim){const M=CO.gris,top=3.3;for(const x of [-.95,.35])for(const z of [-1.05,.25])entre(o,[x,0,z],[-.3+(x+.3)*.45,top,-.4+(z+.4)*.6],.07,M);
    for(const y of [1.1,2.2]){const k=1-y/top*.5;for(const s of [-1,1]){bx(o,1.3*k,.07,.07,-.3,y,-.4+s*.65*k,M);bx(o,.07,.07,1.3*k,-.3+s*.65*k,y,-.4,M);}}bx(o,1.0,.12,1.15,-.3,top,-.4,CO.jaune);
    const p=cy(o,.55,.02,-.3,.005,-.4,CO.noir);_om(o,new THREE.TorusGeometry(.56,.09,5,14),CO.beton,-.3,.05,-.4).rotation.x=Math.PI/2;
    const rs=[-.2,.2].map(z=>roue(o,.46,.05,-.3,top+.62,-.4+z,'z',CO.rouge,3));for(const s of [-1,1])bx(o,.1,.62,.1,-.3,top+.1,-.4+s*.4,M);
    // le treuil, à l'air libre : châssis, tambour, moteur et frein
    bx(o,1.5,.14,1.3,1.15,0,-.4,CO.beton);const tamb=roue(o,.34,.06,.72,.62,-.4,'z',CO.jaune,3);hz(o,.24,.5,.72,.62,-.4,'z',CO.noir);for(const s of [-1,1])bx(o,.3,.62,.1,.72,.1,-.4+s*.36,CO.gris);bx(o,.7,.5,.55,1.45,.14,-.4,CO.bleu);for(let i=0;i<4;i++)bx(o,.05,.55,.6,1.2+i*.16,.12,-.4,CO.fonce);bx(o,.45,.95,.35,1.6,0,-1.45,CO.gris);bx(o,.3,.25,.03,1.6,.55,-1.26,mc(0x7fe0ff,.6));tuyau(o,[[1.6,.12,-1.25],[1.6,.12,-.7]],.05,CO.noir);
    for(const z of [-.2,.2])entre(o,[.62,.85,-.4+z*.4],[.08,top+.85,-.4+z],.018,CO.noir);
    const uran=mprop(0x86d13a,{emissive:0x4aa010,emissiveIntensity:.55});const ben=grp(o,-.3,0,-.4);bx(ben,.55,.5,.55,0,0,0,CO.jaune);bx(ben,.45,.06,.45,0,.5,0,CO.fonce);const min=grp(ben);for(const [x,z] of [[-.1,-.1],[.12,.02],[-.02,.13]])_om(min,new THREE.DodecahedronGeometry(.15,0),uran,x,.55,z);const cab=bx(o,.03,1,.03,-.3,0,-.4,CO.noir);
    entre(o,[-.3,1.45,.05],[-.3,.75,1.2],.02,CO.gris);const gl=bx(o,.6,.06,1.35,-.3,1.05,.62,CO.lilas);gl.rotation.x=.52;
    const ch=kn(o,'ss:skip-rocks',1,1.15,-.3,0,1.35,Math.PI/2);teinte(ch,'#7f86a8');const chg=[];for(let i=0;i<6;i++)chg.push(_om(o,new THREE.DodecahedronGeometry(.16,0),uran,-.55+(i%3)*.24,.5+Math.floor(i/3)*.1,1.2+Math.floor(i/3)*.26));
    const gll=[0,1,2].map(()=>_om(o,new THREE.DodecahedronGeometry(.13,0),uran,0,0,0));kn(o,'fk:warning-traffic',.32,.32,1.55,0,1.3);lueur(o,0x9aff50,1.6,-.3,.7,1.35).material.opacity=.4;
    let t=0,yv=0;vie(anim,(dt,g)=>{t=(t+dt*g/7)%1;const y=t<.42?-.9+pli(t,0,.42)*2.35:t<.62?1.45:1.45-pli(t,.62,1)*2.35;const v=(y-yv);yv=y;ben.position.y=y;ben.visible=y>-.6;ben.rotation.x=t>.42&&t<.62?Math.sin(Math.min(1,(t-.42)/.05,(.62-t)/.05)*Math.PI/2)*.55:0;min.visible=t<.46;
      cab.position.y=(y+.5+top+.3)/2;cab.scale.y=Math.max(.1,top-.2-y);rs.forEach(r=>r.rotation.z+=v*2.1);tamb.rotation.z+=v*3.4;gll.forEach((m,i)=>{const k=(t-.45-i*.03)/.13;m.visible=k>0&&k<1;m.position.set(-.3+(i-1)*.12,1.5-k*.85,.1+k*1.15);});chg.forEach((m,i)=>m.visible=i<3||t>.6);});},
  // terres rares : une roue à godets gratte le filon de cristaux
  mint(o,anim){for(const s of [-1,1]){const z=-.7+s*.58;bx(o,1.75,.3,.42,-.7,.06,z,CO.noir);for(const x of [-1,1])hz(o,.2,.42,-.7+x*.85,.2,z,'z',CO.noir,null,12);for(let i=0;i<9;i++){bx(o,.09,.05,.46,-1.5+i*.2,.38,z,CO.gris);bx(o,.09,.03,.46,-1.5+i*.2,0,z,CO.gris);}for(let i=0;i<4;i++){hz(o,.13,.46,-1.34+i*.43,.18,z,'z',CO.lilas,null,10);hz(o,.05,.5,-1.34+i*.43,.18,z,'z',CO.jaune,null,6);}bx(o,1.2,.05,.1,-.7,.42,z+s*.18,CO.jaune);}
    bx(o,1.5,.2,1.1,-.7,.42,-.7,CO.gris);cy(o,.52,.12,-.7,.6,-.7,CO.jaune,null,16);for(let i=0;i<12;i++)cy(o,.035,.05,-.7+Math.cos(i*.524)*.46,.71,-.7+Math.sin(i*.524)*.46,CO.fonce,null,6);
    const t=grp(o,-.7,.74,-.7);bx(t,1.35,.5,.95,-.15,0,0,CO.jaune);bx(t,1.4,.1,1.0,-.15,.02,0,CO.fonce);bx(t,1.15,.06,.8,-.2,.5,0,CO.gris);for(let i=0;i<4;i++)bx(t,.05,.2,.02,-.6+i*.14,.18,.485,CO.noir);
    // contrepoids rayé, cabine vitrée, garde-corps, échappement, gyrophare
    bx(t,.5,.5,.9,-1.0,.04,0,CO.fonce);for(let i=0;i<4;i++)bx(t,.02,.42,.1,-1.26,.08,-.33+i*.22,CO.jaune);bx(t,.5,.55,.42,.4,.3,-.44,CO.clair);bx(t,.54,.24,.46,.4,.5,-.44,0x6fc3e6);bx(t,.58,.06,.5,.4,.85,-.44,CO.jaune);
    for(const x of [-.72,-.3,.12])cy(t,.018,.34,x,.54,.4,CO.clair,null,5);bx(t,.86,.025,.025,-.3,.86,.4,CO.clair);bx(t,.86,.025,.025,-.3,.7,.4,CO.clair);cy(t,.06,.42,-.62,.54,-.28,CO.acier);const gy=cy(t,.05,.1,-.05,.54,-.3,mprop(0xff9a30,{emissive:0xff7a10,emissiveIntensity:.6}));
    for(const s of [-1,1])entre(t,[-.1+s*.22,.5,s*.16],[-.1,2.05,0],.045,CO.gris);cy(t,.09,.1,-.1,2.02,0,CO.jaune);bx(t,.3,.05,.24,-.1,1.2,0,CO.gris);
    const fl=grp(t,.45,.45,0);fl.rotation.z=-.1;for(const y of [0,.17])for(const s of [-.13,.13])bx(fl,2.05,.04,.04,1,y,s,CO.clair);for(let i=0;i<7;i++)for(const s of [-.13,.13])entre(fl,[i*.29,i%2?.18:.02,s],[(i+1)*.29,i%2?.02:.18,s],.018,CO.clair);bx(fl,2.0,.04,.2,1,.21,0,CO.noir);for(let i=0;i<6;i++)hz(fl,.03,.28,.15+i*.36,.21,0,'z',CO.lilas,null,6);
    entre(t,[-.1,2.05,0],[2.1,.6,.1],.016,CO.noir);entre(t,[-.1,2.05,0],[2.1,.6,-.1],.016,CO.noir);entre(t,[-.1,2.05,0],[-1.05,.54,.2],.016,CO.noir);entre(t,[-.1,2.05,0],[-1.05,.54,-.2],.016,CO.noir);entre(t,[.45,.2,0],[1.1,.42,0],.06,CO.acier);
    const q0=grp(fl,2.05,-.02,0);bx(q0,.24,.24,.16,0,-.12,.26,CO.bleu);const r=grp(q0);_om(r,new THREE.TorusGeometry(.46,.06,6,20),CO.rouge,0,0,.09);_om(r,new THREE.TorusGeometry(.46,.06,6,20),CO.rouge,0,0,-.09);hz(r,.13,.3,0,0,0,'z',CO.fonce);for(let i=0;i<8;i++){const q=grp(r);q.rotation.z=i*Math.PI/4;bx(q,.22,.19,.3,.56,-.1,0,CO.acier);bx(q,.04,.24,.32,.68,-.12,0,CO.gris);if(i<4)bx(q,.9,.05,.08,0,-.025,0,CO.rouge);}
    const viol=mprop(0xa56be0,{emissive:0x6a30b0,emissiveIntensity:.5});for(const [x,z,h,i] of [[1.5,1.1,.95,.2],[1.15,1.5,.7,-.3],[1.7,1.55,.6,.35],[.75,1.62,.45,-.2],[1.75,.5,.55,.3],[1.4,1.6,1.05,.05]]){const c=_om(o,new THREE.CylinderGeometry(.09,.17,h*.75,6),viol,x,h*.37,z);c.rotation.z=i;c.rotation.x=i*.6;const c2=_om(c,new THREE.ConeGeometry(.09,h*.25,6),viol,0,h*.5,0);_om(o,new THREE.DodecahedronGeometry(.16,0),0x6b5a78,x+.16,.04,z+.1);}
    lueur(o,0xb070ff,1.8,1.4,.6,1.3).material.opacity=.35;const pc=[0,1,2,3].map(()=>_om(fl,new THREE.OctahedronGeometry(.09,0),viol,0,.29,0));
    // benne de chargement à nervures
    bx(o,1.0,.5,.8,-1.3,.12,1.3,CO.gris);bx(o,1.08,.08,.88,-1.3,.6,1.3,CO.jaune);for(let i=0;i<4;i++)bx(o,.06,.46,.86,-1.68+i*.25,.14,1.3,CO.fonce);for(const x of [-1.7,-.9])bx(o,.1,.14,.7,x,0,1.3,CO.noir);bx(o,.84,.06,.64,-1.3,.63,1.3,viol);for(let i=0;i<5;i++)_om(o,new THREE.OctahedronGeometry(.15,0),viol,-1.58+(i%3)*.27,.74,1.15+Math.floor(i/3)*.3);
    let a=0,d=0;vie(anim,(dt,g)=>{a+=dt*g*.45;d=(d+dt*g*.35)%1;t.rotation.y=-.62+Math.sin(a)*.42;fl.rotation.z=-.13+Math.sin(a*2)*.07;r.rotation.z+=dt*g*1.8;gy.material.emissiveIntensity=.2+g*Math.pow(onde(temps,4),4);pc.forEach((m,i)=>{m.position.x=1.75-((d+i/4)%1)*1.75;m.visible=g>.05;});});},
  // ------------------------------------------------------------ usines
  // fonderie : le bâtiment et son creuset, plus le lit où les lingots refroidissent
  fonderie(o,anim){o=miroir(o);rouleaux(o,3.5,1.82,.0,0,0,.62);bx(o,1.05,1.05,.75,1.62,0,-1.95,CO.fonce);bx(o,1.11,.12,.81,1.62,1.05,-1.95,CO.jaune);bx(o,.5,.42,.05,1.82,.36,-1.56,mc(0xff9a30,1));lueur(o,0xff9030,1.3,1.82,.6,-1.48).material.opacity=.7;
    cy(o,.36,1.3,-1.95,0,1.75,CO.clair);cy(o,.38,.12,-1.95,.85,1.75,CO.jaune);_om(o,new THREE.SphereGeometry(.36,10,5,0,6.3,0,1.57),CO.clair,-1.95,1.3,1.75);tuyau(o,[[-1.95,.3,1.4],[-1.95,.3,.9]],.08,CO.jaune);
    const L=[0,1,2,3,4].map(()=>{const m=mprop(0x888888);return {m,n:bx(o,.46,.16,.26,1.82,.38,0,m)};});let t=0;vie(anim,(dt,g)=>{t=(t+dt*g*.13)%1;L.forEach((l,i)=>{const p=(t+i/5)%1;l.n.position.z=-1.55+p*3.15;chaud(l.m,Math.max(0,1-p*1.5));});});},
  // cimenterie : le four rotatif, incliné, tourne sur ses galets ; la flamme est au bout
  cim(o,anim){for(const x of [-1.4,.1,1.6])bx(o,.5,.72-(x+1.5)*.05,1.1,x,0,-.1,CO.beton);
    // le four : un long tube qui tourne sur ses galets, une flamme au bout
    const f=grp(o,.15,1.22,-.1);f.rotation.z=-.05;const r=grp(f);hz(r,.5,4.5,0,0,0,'x',CO.clair,null,14);for(const x of [-1.52,-.05,1.45])hz(r,.57,.22,x,0,0,'x',CO.gris,null,14);
    for(let i=0;i<3;i++){const q=grp(r);q.rotation.x=i*2.094;bx(q,3.9,.05,.13,0,.48,0,CO.jaune);}hz(r,.66,.14,.75,0,0,'x',CO.fonce,null,10);for(let i=0;i<10;i++){const q=grp(r);q.rotation.x=i*.628;bx(q,.14,.12,.14,.75,.62,0,CO.fonce);}bx(o,.55,.42,.5,.75,.0,.85,CO.bleu);const pg=roue(o,.2,.06,.95,.55,.62,'x',CO.jaune,2);
    // à gauche : le calcaire monte par le tapis dans la tête du four, la cheminée est posée dessus
    bx(o,1.0,2.0,1.3,-2.6,0,-.1,CO.gris);bx(o,1.06,.14,1.36,-2.6,2.0,-.1,CO.jaune);cy(o,.42,.35,-2.6,2.14,-.35,CO.gris,.3);cy(o,.3,2.2,-2.6,2.45,-.35,CO.clair,.24);for(const y of [3.2,4.0])cy(o,.31,.2,-2.6,y,-.35,CO.rouge,.29);fum(anim,o,-2.6,4.8,-.35,'#d9d6d0',.6,4);
    const A=[-2.6,.3,2.2],B=[-2.6,2.0,.45],cv=grp(o,-2.6,1.15,1.325),L=Math.hypot(1.7,1.75);cv.rotation.x=Math.atan2(1.7,1.75);bx(cv,.62,.14,L,0,-.08,0,CO.gris);bx(cv,.44,.03,L,0,.07,0,CO.noir);for(const s of [-.3,.3])bx(cv,.06,.24,L,s,-.05,0,CO.jaune);bx(o,.5,.75,.1,-2.6,0,1.55,CO.gris);bx(o,.8,.5,.55,-2.6,2.0,.3,CO.gris);const ca=[0,1,2,3,4].map(()=>_om(cv,new THREE.DodecahedronGeometry(.13,0),0xe6e0cc,0,.17,0));
    // à droite : le brûleur ; le ciment part vers les silos, puis vers l'ensachage
    bx(o,.85,1.55,1.3,2.75,0,-.1,CO.fonce);bx(o,.9,.14,1.35,2.75,1.55,-.1,CO.jaune);bx(o,.5,.45,.05,2.75,.55,.58,mc(0xffa040,1));const h=lueur(o,0xff8020,1.6,2.75,.8,.7);
    for(const x of [1.15,2.35]){cy(o,.5,2.1,x,.35,-1.8,CO.clair,null,12);cy(o,.52,.14,x,1.5,-1.8,CO.jaune);cy(o,.5,.3,x,2.45,-1.8,CO.gris,.1);for(const s of [-1,1])bx(o,.1,.4,.1,x+s*.35,0,-1.8,CO.fonce);}
    tuyau(o,[[3.0,1.65,-.4],[3.0,2.95,-.4],[3.0,2.95,-1.8],[1.15,2.95,-1.8]],.1,CO.lilas);for(const x of [1.15,2.35])cy(o,.09,.3,x,2.68,-1.8,CO.lilas);tuyau(o,[[1.15,2.95,-1.8],[0,2.95,-1.8],[0,2.95,1.3],[0,1.0,1.3]],.1,CO.lilas);
    rouleaux(o,1.1,0,1.85,0,0,.66);bx(o,.95,.95,.6,0,0,1.25,CO.gris);bx(o,1,.1,.65,0,.95,1.25,CO.jaune);const sac=bx(o,.4,.26,.36,0,.38,1.4,CO.beton);
    let t=0;vie(anim,(dt,g,b,p)=>{t=(t+dt*g*.25)%1;ca.forEach((m,i)=>m.position.z=L/2-.15-((t+i/5)%1)*(L-.2));r.rotation.x+=dt*g*1.5;pg.rotation.z-=dt*g*4;h.material.opacity=g*(.6+.25*onde(temps,2));sac.position.z=1.3+pli(p,.0,.45)*.95;sac.visible=g>.05&&p<.6;});},
  // assembleuse I : le hall à tambour, plus une ligne ouverte : la plaque passe sous l'arche et ressort en engrenage
  asm1(o,anim){rouleaux(o,4.5,0,0,0,0,.78);for(const z of [-2.1,2.1])for(const s of [-1,1])bx(o,.12,.5,.12,s*.46,0,z,CO.jaune);
    // quatre robots de couleur, chacun son poste et son bac de pièces
    const C=['#d8553f','#4f86d8','#f0a83a','#47b872'],Zs=[-1.35,-.45,.45,1.35],R=Zs.map((z,i)=>{const s=i%2?1:-1;const f=robotC(o,s*1.12,z,.42,-s*Math.PI/2,C[i]);const c=parseInt(C[i].slice(1),16);bx(o,.7,.42,.62,s*2.0,0,z,CO.gris);bx(o,.76,.07,.68,s*2.0,.42,z,c);bx(o,.6,.05,.52,s*2.0,.44,z,CO.noir);for(let k=0;k<4;k++){const x=s*2.0-.15+(k%2)*.3,y=.52,zz=z-.12+Math.floor(k/2)*.25;if(i==0)bx(o,.24,.07,.2,x,y-.03,zz,CO.acier);else if(i==1)cy(o,.1,.08,x,y-.03,zz,CO.cuivre,null,8);else if(i==2)cy(o,.11,.06,x,y-.03,zz,CO.jaune,null,8);else bx(o,.18,.1,.16,x,y-.03,zz,CO.clair);}return f;});
    // en face de chaque robot, une armoire ou un établi ; au milieu, un portique de contrôle lumineux
    bx(o,.6,1.15,.5,1.55,0,-1.7,CO.clair);bx(o,.64,.12,.54,1.55,1.15,-1.7,CO.fonce);const ec=mprop(0x7fe0ff,{emissive:0x40b0e0,emissiveIntensity:.3});bx(o,.4,.3,.03,1.55,.65,-1.44,ec);bx(o,.03,.3,.36,1.86,.65,-1.7,ec);for(const x of [-.56,.56])bx(o,.12,1.15,.14,x,0,.9,CO.clair);bx(o,1.24,.16,.2,0,1.15,.9,CO.clair);const vt=mprop(0x5fd07a,{emissive:0x40e070,emissiveIntensity:.3});bx(o,.86,.05,.08,0,1.1,.9,vt);
    bx(o,.75,.5,.5,-1.75,0,1.75,CO.bleu);bx(o,.8,.07,.55,-1.75,.5,1.75,CO.gris);cy(o,.05,1.5,-2.45,0,-2.0,CO.gris);[0xd8553f,0xf0a83a,0x5fd07a].forEach((c,i)=>cy(o,.09,.13,-2.45,1.5+i*.14,-2.0,i==2?vt:c));
    const A=[0,1,2,3,4].map(()=>{const g=grp(o,0,.42,0);bx(g,.5,.07,.5,0,0,0,CO.acier);const c=[bx(g,.4,.08,.4,0,.07,0,CO.gris),cy(g,.15,.12,0,.15,0,CO.cuivre,null,10),grp(g,0,.27,0),bx(g,.26,.12,.26,0,.33,0,CO.clair)];const en=piece(clone('fk:cog-a'),.44);en.traverse(m=>{if(m.isMesh)m.material=mc(CO.jaune);});c[2].add(en);return {g,c};});let t=0;
    vie(anim,(dt,g)=>{t=(t+dt*g*.4)%5;const f=t%1,av=Math.floor(t)+pli(f,.62,1),w=f<.62?Math.sin(f/.62*Math.PI):0;   // la ligne avance d'un poste, s'arrête, les quatre robots travaillent
      A.forEach((a,i)=>{const z=-2.25+((av+i)%5)*.9;a.g.position.z=z;a.g.visible=z<2.1;Zs.forEach((q,j)=>a.c[j].visible=z>q+(f<.31?.01:-.01));});
      R.forEach((r,i)=>r(Math.PI*pli(f,.62,.8)*(1-pli(f,.84,1))*(i%2?1:-1),.5+w*.42,1.2+w*.38));ec.emissiveIntensity=.15+g*.7;vt.emissiveIntensity=.1+g*(f>.62?1:.35);
      if(w>.85&&g>.3&&rnd()<dt*9){o.localToWorld(_q.set(0,.75,Zs[1]));etincelle(_q);}});},
  // assembleuse II : deux tambours et une ligne à quatre postes ; la pièce s'étoffe à chaque poste
  asm2(o,anim){bx(o,5.7,1.35,2.2,0,0,-1.65,CO.clair);bx(o,5.76,.5,2.26,0,0,-1.65,CO.fonce);bx(o,5.8,.14,2.3,0,1.35,-1.65,CO.gris);for(let i=0;i<5;i++)fenetre(o,.6,.36,-2.2+i*1.1,.78,-.53,0,anim);
    const T=[-1.4,1.4].map(x=>{const g=grp(o,x,2.12,-1.7);hz(g,.5,2,0,0,0,'x',CO.jaune,null,14);for(const s of [-.72,0,.72])hz(g,.56,.13,s,0,0,'x',CO.gris,null,14);for(let i=0;i<4;i++){const q=grp(g);q.rotation.x=i*Math.PI/2;bx(q,1.9,.07,.12,0,.49,0,CO.fonce);}for(const s of [-1.12,1.12])bx(o,.16,.9,.8,x+s,1.45,-1.7,CO.fonce);return g;});
    bx(o,.4,.35,.5,0,1.49,-1.7,CO.bleu);cy(o,.16,1.6,0,1.49,-2.45,CO.clair);cy(o,.2,.12,0,2.75,-2.45,CO.jaune);fum(anim,o,0,3.2,-2.45,'#e8e6e2',.32,1.6);
    rouleaux(o,5.7,0,1.35,Math.PI/2,0,.7);kn(o,'fk:machine-window',1.05,1.2,-1.95,0,1.35,0);
    const RB=[[-.65,.42,0,'#d8553f'],[.65,.42,0,'#4f86d8'],[-.65,2.3,Math.PI,'#f0a83a'],[.65,2.3,Math.PI,'#47b872']].map(([x,z,ry,c])=>robotC(o,x,z,.42,ry,c));
    for(const [x,c] of [[-2.1,CO.rouge],[-1.5,CO.jaune],[1.5,CO.vert]]){bx(o,.5,.4,.5,x,0,2.45,CO.gris);bx(o,.56,.06,.56,x,.4,2.45,c);for(let k=0;k<4;k++)bx(o,.15,.12,.15,x-.1+(k%2)*.2,.44,2.35+Math.floor(k/2)*.2,k%2?CO.acier:CO.cuivre);}
    const vt=mprop(0x5fd07a,{emissive:0x40e070,emissiveIntensity:.3});bx(o,.5,1.0,.45,2.5,0,2.4,CO.clair);bx(o,.36,.28,.03,2.5,.55,2.64,vt);bx(o,.54,.1,.49,2.5,1.0,2.4,CO.fonce);
    for(const z of [.85,1.85]){bx(o,.14,1.9,.14,2.0,0,z,CO.jaune);}bx(o,.4,.2,1.3,2.0,1.9,1.35,CO.jaune);const pis=grp(o,2.0,1.1,1.35);cy(pis,.1,.85,0,.1,0,CO.acier);bx(pis,.5,.16,.5,0,0,0,CO.fonce);
    const A=[0,1,2,3].map(()=>{const g=grp(o,0,.42,1.35);bx(g,.46,.08,.46,0,0,0,CO.acier);const c=[bx(g,.4,.06,.4,0,.08,0,0x3f9a5a),bx(g,.16,.12,.16,-.1,.14,-.08,CO.noir),bx(g,.12,.16,.12,.12,.14,.1,CO.cuivre),bx(g,.44,.05,.44,0,.3,0,CO.jaune)];return {g,c};});let t=0;
    vie(anim,(dt,g)=>{T[0].rotation.x+=dt*g*2.4;T[1].rotation.x-=dt*g*2.4;t=(t+dt*g*.32)%4;const f=t%1,pas_=Math.floor(t)+pli(f,.55,1);   // la ligne avance d'un poste puis s'arrête : les bras travaillent à l'arrêt
      A.forEach((a,i)=>{const q=(pas_+i)%4,x=-2.6+q*1.3;a.g.position.x=x;a.g.visible=x<2.65;[-1.95,-.65,.65,2.0].forEach((s,j)=>a.c[j].visible=x>s-.01);});
      const w=f<.55?Math.sin(f/.55*Math.PI):0;RB.forEach((q,i)=>q(Math.sin(f*6.28+i)*.3*g,.5+w*.42,1.2+w*.38));vt.emissiveIntensity=.1+g*(f>.55?1:.35);if(w>.85&&g>.3&&rnd()<dt*12){o.localToWorld(_q.set(rnd()<.5?-.65:.65,.75,1.35));etincelle(_q);}pis.position.y=1.1-w*.42;});},
  // laboratoire : l'atome tourne, le liquide des éprouvettes bouillonne et baisse pendant l'étude
  lab(o,anim){kn(o,'sk:hangar_roundA',2.4,2.4,-.5,0,.35);const at=grp(o,-.5,2.55,.35);cy(o,.09,.6,-.5,1.55,.35,CO.gris);const noy=_om(at,new THREE.IcosahedronGeometry(.17,1),mc(0xff6a4a,.8),0,0,0);
    const an=[0,1,2].map(i=>{const g=grp(at);g.rotation.set(1.2,i*2.094,0);_om(g,new THREE.TorusGeometry(.58,.028,5,26),CO.jaune,0,0,0);const e=grp(g);_om(e,new THREE.IcosahedronGeometry(.08,1),mc(0x8fe3ff,.9),.58,0,0);return e;});
    const cu=[0xd8463a,0x47b872,0x4f9be8].map((c,i)=>{const z=-1.35+i*.68;cy(o,.3,.16,1.45,0,z,CO.fonce);const l=cy(o,.2,1,1.45,.16,z,mc(c,.45));l.geometry.translate(0,.5,0);l.position.y=.16;cy(o,.25,1.35,1.45,.16,z,VERRE());cy(o,.3,.14,1.45,1.5,z,CO.lilas);
      return {l,z,b:[0,1,2].map(()=>_om(o,new THREE.IcosahedronGeometry(.05,0),mc(0xffffff,.4),1.45,.3,z))};});
    tuyau(o,[[1.45,1.72,-1.35],[1.45,1.72,.05]],.06,CO.lilas);tuyau(o,[[1.45,1.72,-.67],[.5,1.72,-.67],[.5,1.2,-.4]],.06,CO.lilas);
    const p=kn(o,'sk:satelliteDish_detailed',1.05,1.05,1.35,0,1.3);const ec=mprop(0x7fe0ff,{emissive:0x40b0e0,emissiveIntensity:.3});bx(o,.62,.6,.62,-1.5,0,1.5,CO.clair);bx(o,.68,.1,.68,-1.5,.6,1.5,CO.gris);bx(o,.5,.5,.5,-1.5,.7,1.5,CO.fonce);bx(o,.4,.34,.03,-1.5,.78,1.76,ec);bx(o,.03,.34,.4,-1.76,.78,1.5,ec);for(let i=0;i<3;i++){bx(o,.1,.05,.03,-1.65+i*.15,.42,1.82,[CO.rouge,CO.jaune,CO.vert][i]);bx(o,.03,.05,.1,-1.82,.42,1.35+i*.15,[CO.rouge,CO.jaune,CO.vert][i]);}tuyau(o,[[-1.5,.12,1.2],[-1.1,.12,.9]],.05,CO.noir);
    let t=0;vie(anim,(dt,g,b,q)=>{t+=dt*g;noy.rotation.y+=dt*g;at.rotation.y+=dt*g*.4;an.forEach((e,i)=>e.rotation.z+=dt*g*(2.6+i*.4));p.rotation.y=Math.sin(t*.35)*.9;ec.emissiveIntensity=.15+g*.8;
      cu.forEach((c,i)=>{const n=.95-.6*((q+i*.33)%1);c.l.scale.y=n*1.2;c.b.forEach((m,j)=>{const k=(t*.55+j/3+i*.2)%1;m.position.set(1.45+Math.sin(j*2.4+t)*.08,.2+k*n*1.15,c.z+Math.cos(j*2.4+t)*.08);m.visible=g>.05;});});});},
  // aciérie : le convertisseur souffle, bascule et verse l'acier dans la poche
  acierie(o,anim){const X=1.45,Y=1.95,Z=-.5;   // une seule histoire : le convertisseur verse dans la poche, la coulée sort en barres ; les fumées passent au filtre puis à la cheminée
    for(const s of [-1,1]){bx(o,.38,1.75,.7,X+s*1.12,0,Z,CO.gris);bx(o,.44,.4,.78,X+s*1.12,1.75,Z,CO.jaune);bx(o,.22,1.15,.22,X+s*1.12,2.15,Z,CO.gris);}bx(o,2.5,.2,.3,X,3.25,Z,CO.jaune);
    const c=grp(o,X,Y,Z);const pf=[[0,-.85],[.45,-.85],[.72,-.5],[.76,.15],[.45,.75],[.4,.92],[.32,.92],[.36,.72],[.6,.1],[.55,-.4],[0,-.6]].map(([x,y])=>new THREE.Vector2(x,y));_om(c,new THREE.LatheGeometry(pf,14),mprop(CO.fonce,{side:THREE.DoubleSide}),0,0,0);
    const an=_om(c,new THREE.TorusGeometry(.8,.09,5,16),CO.jaune,0,0,0);an.rotation.x=Math.PI/2;hz(c,.16,2,0,0,0,'x',CO.acier);const ba=mprop(0xff9a30,{emissive:0xff7a10,emissiveIntensity:1});cy(c,.4,.05,0,.6,0,ba);const hl=lueur(c,0xff9040,2.2,0,1.05,0);
    // hotte tenue par la poutre, conduit, filtre, cheminée
    cy(o,.75,.35,X,3.0,Z,CO.lilas,.4,8);cy(o,.26,.75,X,3.3,Z,CO.lilas);tuyau(o,[[X,4.0,Z],[-.75,4.0,Z],[-.75,2.6,Z-.5]],.24,CO.lilas);
    bx(o,1.5,1.9,1.5,-.75,.55,-1.4,CO.clair);bx(o,1.56,.14,1.56,-.75,2.45,-1.4,CO.gris);for(let i=0;i<5;i++)bx(o,.08,1.5,.06,-1.3+i*.27,.75,-.64,CO.gris);bx(o,1.5,.55,1.5,-.75,0,-1.4,CO.fonce);
    kn(o,'ci:chimney-medium',.95,.95,-2.3,0,-1.6);tuyau(o,[[-1.4,1.2,-1.6],[-2.2,1.2,-1.6]],.24,CO.lilas);fum(anim,o,-2.3,4.2,-1.6,'#c9c4bd',.55,3);
    // poche sur son chariot, puis la coulée : lingotière et lit de rouleaux
    for(const s of [-.4,.4])bx(o,.07,.05,1.7,X+s,0,1.1,CO.acier);const po=grp(o,X,0,1.3);bx(po,1,.2,.8,0,.08,0,CO.jaune);for(const x of [-.4,.4])for(const z of [-.3,.3])hz(po,.1,.08,x,.1,z,'x',CO.noir,null,10);cy(po,.36,.62,0,.28,0,CO.fonce,.46);const ac=cy(po,.4,.03,0,.72,0,ba);const jet=cy(o,.07,1,X,0,1.2,ba);
    bx(o,.7,.85,.9,.45,0,1.3,CO.gris);bx(o,.76,.1,.96,.45,.85,1.3,CO.jaune);bx(o,.36,.06,.5,.45,.92,1.3,ba);const go=bx(o,.6,.08,.2,.9,.86,1.3,CO.fonce);bx(o,.6,.03,.12,.9,.93,1.3,ba);bx(o,.04,.34,.5,.09,.36,1.3,ba);rouleaux(o,2.7,-1.25,1.3,Math.PI/2,0,.72);
    const B=[0,1,2,3].map(()=>{const m=mprop(0x888888);return {m,n:bx(o,.5,.14,.3,0,.38,1.3,m)};});let t=0;
    vie(anim,(dt,g,b,p)=>{const a=pli(p,.55,.68)*(1-pli(p,.86,.98))*1.95;c.rotation.x=a;const so=p<.55&&g>.05;hl.material.opacity=g*(so?.55+.35*pli(p,0,.4):.3);ba.emissiveIntensity=.15+g*.9;t=(t+dt*g*.11)%1;B.forEach((l,i)=>{const k=(t+i/4)%1;l.n.position.x=-.05-k*2.3;chaud(l.m,Math.max(0,1-k*1.4));});
      const v=p>.67&&p<.86&&g>.05;jet.visible=v;const yb=Y+Math.cos(a)*.9,zb=Z+Math.sin(a)*.9;jet.position.set(X,(yb+.75)/2,Math.max(zb+.06,1.1));jet.scale.y=Math.max(.1,yb-.75);const n=pli(p,.67,.8)*(1-pli(p,.9,1));ac.scale.setScalar(Math.max(.01,n));ac.visible=n>.02;
      if(so&&rnd()<dt*g*9){c.localToWorld(_q.set(0,1.0,0));etincelle(_q);}});},
  // four à arc : trois électrodes plongent, l'arc brille entre elles
  fourarc(o,anim){const X=-.45,Z=.1;cy(o,1.35,.3,X,0,Z,CO.beton);cy(o,1.18,1.0,X,.3,Z,CO.fonce,1.25,14);cy(o,1.3,.16,X,.85,Z,CO.jaune,null,14);cy(o,1.22,.34,X,1.3,Z,CO.gris,.75,14);const br=mprop(0xffa040,{emissive:0xff7a18,emissiveIntensity:.8});cy(o,.62,.03,X,1.63,Z,br);
    bx(o,.55,.45,.12,X,.42,Z+1.18,CO.gris);bx(o,.4,.3,.05,X,.48,Z+1.25,br);bx(o,.4,.12,.7,X,.34,Z+1.5,CO.lilas).rotation.x=.25;
    const E=[0,1,2].map(i=>{const a=i*2.094+.5,x=X+Math.cos(a)*.34,z=Z+Math.sin(a)*.34;const g=grp(o,x,1.35,z);cy(g,.12,1.75,0,0,0,CO.noir);cy(g,.125,.2,0,0,0,mc(0xffb060,1));bx(g,.32,.18,.32,0,1.25,0,CO.cuivre);const mx=-2.05,mz=-1.05+i*.5;return {g,x,z,b:bx(o,1,.1,.1,0,0,0,CO.clair),mx,mz};});
    for(const z of [-1.05,-.55,-.05])bx(o,.16,3.2,.16,-2.05,0,z,CO.jaune);bx(o,.3,.12,1.3,-2.05,3.2,-.55,CO.jaune);
    bx(o,1.2,1.2,1.5,1.75,0,-1.2,CO.bleu);for(let i=0;i<5;i++)bx(o,.06,.9,1.6,1.3+i*.22,.12,-1.2,CO.fonce);for(let i=0;i<3;i++){cy(o,.07,.34,1.75,1.2,-1.65+i*.45,CO.clair);cy(o,.12,.05,1.75,1.32,-1.65+i*.45,CO.lilas);}
    const h=lueur(o,0xbfa8ff,2.7,X,1.9,Z);bx(o,1.05,1.7,.9,1.75,0,1.5,CO.clair);bx(o,1.1,.4,.95,1.75,0,1.5,CO.fonce);bx(o,1.1,.1,.95,1.75,1.7,1.5,CO.gris);tuyau(o,[[X+.8,1.5,Z+.2],[X+.8,2.3,Z+.6],[1.75,2.3,1.5],[1.75,1.7,1.5]],.17,CO.lilas);fum(anim,o,1.75,2.5,1.5,'#d4d0d8',.4,2);
    vie(anim,(dt,g,b,p)=>{const bas=pli(p,.02,.16)*(1-pli(p,.86,1))*g;E.forEach((e,i)=>{e.g.position.y=1.95-bas*.62-.1*Math.sin(p*18+i*2.1)*bas;const y=e.g.position.y+1.34;e.b.position.set((e.x+e.mx)/2,y,(e.z+e.mz)/2);const dx=e.x-e.mx,dz=e.z-e.mz;e.b.scale.x=Math.hypot(dx,dz);e.b.rotation.y=-Math.atan2(dz,dx);});
      h.material.opacity=bas*(.55+.4*onde(temps,5));br.emissiveIntensity=.1+bas*1.1;if(bas>.8&&rnd()<dt*5){o.localToWorld(_q.set(X,1.75,Z));etincelle(_q);}});},
  // raffinerie : colonnes de distillation, tuyau de verre où passe le pétrole, torchère
  raff(o,anim){const col=(x,z,r,h,c)=>{cy(o,r+.12,.25,x,0,z,CO.beton);cy(o,r,h,x,.25,z,c,null,12);_om(o,new THREE.SphereGeometry(r,12,5,0,6.3,0,1.57),CO.lilas,x,.25+h,z);for(let y=1.1;y<h;y+=1.05){_om(o,new THREE.TorusGeometry(r+.12,.05,4,14),CO.jaune,x,y,z).rotation.x=Math.PI/2;}bx(o,.06,h,.16,x+r+.05,.25,z,CO.gris);};
    col(-2.75,-1.2,.42,3.9,CO.clair);col(-1.55,-1.35,.36,3.0,CO.clair);col(-.5,-1.4,.3,2.2,CO.clair);tuyau(o,[[-2.75,4.5,-1.2],[-2.75,4.75,-1.2],[-1.55,4.75,-1.35],[-1.55,3.5,-1.35]],.09,CO.jaune);tuyau(o,[[-1.55,3.3,-1.35],[-1.55,3.6,-1.35],[-.5,3.6,-1.35],[-.5,2.6,-1.4]],.08,CO.jaune);
    const S1=_om(o,new THREE.IcosahedronGeometry(.78,2),CO.clair,.95,1.15,-1.3);_om(o,new THREE.TorusGeometry(.79,.05,5,20),CO.jaune,.95,1.15,-1.3).rotation.x=Math.PI/2;for(const [x,z] of [[.4,-1.8],[1.5,-1.8],[.4,-.8],[1.5,-.8]])cy(o,.06,1.05,x,0,z,CO.gris);
    // deux bacs, un par produit : chacun est relié au pied de sa colonne
    for(const [x,cx,c] of [[-2.35,-1.55,CO.jaune],[-.5,-.5,CO.bleu]]){cy(o,.74,.95,x,.05,1.6,CO.clair,null,16);cy(o,.76,.14,x,.45,1.6,c,null,16);cy(o,.76,.08,x,1.0,1.6,CO.gris,null,16);cy(o,.74,.16,x,1.08,1.6,CO.clair,.2,16);cy(o,.8,.08,x,0,1.6,CO.beton,null,16);tuyau(o,[[cx,.42,-1.1],[cx,.42,.0],[x+(x==cx?0:.35),.42,.35],[x+(x==cx?0:.35),.42,1.0]],.1,c);bride(o,x+(x==cx?0:.35),.42,.78,'z',.11);bride(o,cx,.42,-.85,'z',.11);}
    // gaz : de la troisième colonne à la sphère, le surplus à la torchère
    tuyau(o,[[-.3,1.5,-1.4],[.35,1.5,-1.35]],.08,CO.lilas);tuyau(o,[[1.65,1.15,-1.3],[2.3,1.15,-1.3],[2.3,1.15,-1.95],[3.0,1.15,-1.95]],.08,CO.lilas);bx(o,.08,1.1,.08,2.3,0,-1.6,CO.gris);
    cy(o,.1,4.1,3.05,0,-1.95,CO.gris,.07);for(const s of [0,2.1,4.2])entre(o,[3.05+Math.cos(s)*.38,0,-1.95+Math.sin(s)*.38],[3.05,2.6,-1.95],.025,CO.gris);cy(o,.14,.2,3.05,4.1,-1.95,CO.rouge);const fl=grp(o,3.05,4.3,-1.95);_om(fl,new THREE.ConeGeometry(.2,.75,7),mc(0xff8a20,1),0,.36,0);_om(fl,new THREE.ConeGeometry(.11,.45,6),mc(0xffe070,1),0,.24,0);const h=lueur(o,0xff9030,1.8,3.05,4.6,-1.95);
    // le brut : bride d'arrivée, pompe, puis le tuyau de verre jusqu'à la première colonne
    bride(o,3.2,.36,1,'x');tuyau(o,[[3.15,.36,1],[2.45,.36,1]],.15,CO.lilas);bx(o,.9,.12,.8,2.0,0,1,CO.beton);cy(o,.36,.5,2.05,.12,1,CO.bleu);cy(o,.3,.55,2.05,.62,1,CO.clair);cy(o,.32,.08,2.05,1.15,1,CO.jaune);const mv=ventilo(o,.26,2.05,1.28,1,CO.rouge,4);tuyau(o,[[1.75,.36,1],[1.0,.36,1],[1.0,.95,1],[1.0,.95,-.15]],.15,CO.lilas);
    for(const x of [-3.0,-1.2,.6])for(const z of [-.4,.1])bx(o,.08,.75,.08,x,0,z,CO.gris);for(const x of [-3.0,-1.2,.6])bx(o,.12,.06,.62,x,.72,-.15,CO.gris);hz(o,.17,3.9,-1.05,.95,-.15,'x',VERRE());for(const x of [-2.95,-1.05,.85])hz(o,.22,.1,x,.95,-.15,'x',CO.lilas);tuyau(o,[[-3.0,.95,-.15],[-3.1,.95,-.15],[-3.1,.95,-1.2],[-2.9,.95,-1.2]],.14,CO.lilas);
    const G=[0,1,2,3,4].map(()=>hz(o,.12,.4,0,.95,-.15,'x',0x17161c));
    let t=0;vie(anim,(dt,g)=>{t+=dt*g;G.forEach((m,i)=>{const k=(t*.22+i/5)%1;m.position.x=.75-k*3.6;m.visible=k>.03&&k<.97;});mv.rotation.y+=dt*g*8;const s=(.55+.45*g)*(1+.12*Math.sin(temps*3.1));fl.visible=g>.05;fl.scale.set(1,s,1);fl.rotation.z=-.16+Math.sin(temps*1.7)*.09;h.material.opacity=g*.75;});},
  // fabricateur : un portique imprime la pièce couche après couche
  fab(o,anim){const X=-1.15;bx(o,4.3,.22,4.2,X,0,0,CO.fonce);bx(o,3.1,.08,2.9,X,.22,0,CO.lilas);for(const x of [-1.9,1.9])for(const z of [-1.85,1.85])bx(o,.24,2.75,.24,X+x,.2,z,CO.clair);for(const z of [-1.85,1.85])bx(o,4.1,.2,.24,X,2.85,z,CO.jaune);for(const x of [-1.9,1.9])bx(o,.24,.2,3.9,X+x,2.85,0,CO.clair);
    const po=grp(o,X,2.9,0);bx(po,.36,.26,3.9,0,.12,0,CO.gris);const te=grp(po);bx(te,.6,.5,.6,0,-.15,0,CO.jaune);cy(te,.06,.4,0,-.5,0,CO.fonce,.17);const las=cy(te,.028,1,0,0,0,new THREE.MeshBasicMaterial({color:0x7fefff,transparent:true,opacity:.85}));const pt=lueur(o,0x70e8ff,.9,X,0,0);
    const co=[];for(let i=0;i<8;i++){const r=i<5?.8:.8-(i-4)*.17;co.push(cy(o,r,.17,X,.3+i*.17,0,i==2||i==5?CO.jaune:CO.clair,null,8));}const NC=co.length;
    bx(o,2.1,.16,2.5,2.3,0,-1.05,CO.fonce);for(const z of [-2.1,0])for(const x of [1.75,2.85])entre(o,[x,.1,z],[2.3,1.25,z],.07,CO.jaune);for(const z of [-2.1,0])bx(o,.3,.24,.14,2.3,1.15,z,CO.jaune);hz(o,.08,2.4,2.3,1.27,-1.05,'z',CO.acier);
    const bo=[[CO.cuivre,-1.72],[CO.clair,-1.05],[CO.bleu,-.38]].map(([c,z])=>{const g=grp(o,2.3,1.27,z);for(const s of [-.24,.24]){hz(g,.92,.05,0,0,s,'z',CO.gris,null,18);for(let i=0;i<5;i++){const q=grp(g);q.rotation.z=i*1.257;bx(q,.3,.16,.07,.6,-.08,s,CO.fonce);}}const f=hz(g,.74,.42,0,0,0,'z',c,null,18);return {g,f};});
    // les trois fils montent dans un peigne puis suivent le portique
    bx(o,.16,2.3,.16,1.1,.2,-1.05,CO.gris);bx(o,.3,.16,1.6,1.1,2.45,-1.05,CO.jaune);[CO.cuivre,CO.clair,CO.bleu].forEach((c,i)=>{const z=[-1.72,-1.05,-.38][i];entre(o,[2.05,1.95,z],[1.1,2.55,-1.05+(i-1)*.4],.025,c);entre(o,[1.1,2.55,-1.05+(i-1)*.4],[.6,3.05,-1.05+(i-1)*.4],.025,c);});
    kn(o,'ss:computer-system',1.1,.8,2.4,0,1.0);cy(o,.34,1.15,1.6,0,1.75,CO.bleu);cy(o,.36,.1,1.6,.6,1.75,CO.clair);cy(o,.34,1.15,2.45,0,1.95,CO.bleu);cy(o,.36,.1,2.45,.6,1.95,CO.clair);
    vie(anim,(dt,g,b,p)=>{const k=Math.min(1,p/.88)*NC,n=Math.floor(k),f=k-n;co.forEach((c,i)=>{c.visible=i<n||i==n&&f>.06&&p<.9||p>=.88;c.scale.y=i==n?Math.max(.05,f):1;c.position.y=.3+i*.17+(c.scale.y*.17)/2;c.position.z=pli(p,.9,1)*0;});
      const a=k*6.283,r=n<5?.62:.62-(n-4)*.15,im=p<.88;const x=im?Math.cos(a)*r:0,z=im?Math.sin(a)*r:-1.2*pli(p,.88,.96);po.position.x=X+x;te.position.z=z;const yb=.32+Math.min(NC,k)*.17,L=2.35-yb;las.visible=pt.visible=im&&g>.05;las.scale.y=L;las.position.y=yb-2.9+L/2;pt.position.set(X+x,yb+.03,z);if(im)bo.forEach((q,i)=>{q.g.rotation.z+=dt*g*(.5+i*.2);q.f.scale.set(1.12-.3*p,1,1.12-.3*p);});});},
  // enrichisseur : douze centrifugeuses en cascade ; la lumière passe de l'une à l'autre
  enrich(o,anim){bx(o,3.5,.14,3.0,-.55,0,-.75,CO.fonce);const C=[];for(let j=0;j<3;j++){for(let i=0;i<4;i++){const x=-1.85+i*.86,z=-1.75+j*.95;cy(o,.3,.2,x,.14,z,CO.jaune);cy(o,.26,1.5,x,.34,z,CO.clair,null,12);const r=grp(o,x,1.84,z);cy(r,.27,.16,0,0,0,CO.gris,null,8);bx(r,.6,.07,.12,0,.16,0,CO.lilas);const m=mprop(0x5fd07a,{emissive:0x40e070,emissiveIntensity:.2});cy(o,.275,.12,x,1.25,z,m,null,12);C.push({r,m});}
      hz(o,.06,3.1,-.55,2.2,-1.75+j*.95,'x',CO.lilas);for(let i=0;i<4;i++)cy(o,.035,.2,-1.85+i*.86,2.0,-1.75+j*.95,CO.lilas);}
    tuyau(o,[[1.0,2.2,-1.75],[1.35,2.2,-1.75],[1.35,2.2,.15],[1.0,2.2,.15]],.08,CO.lilas);tuyau(o,[[1.35,2.2,-.8],[1.85,2.2,-.8],[1.85,1.4,-.8]],.08,CO.lilas);kn(o,'sk:machine_barrelLarge',1.35,1.35,1.75,0,-.9);
    // l'eau d'un côté, le combustible de l'autre
    cy(o,.42,.16,1.75,0,.75,CO.fonce);const eau=cy(o,.34,1,1.75,.16,.75,mc(CO.eau,.25));cy(o,.4,1.25,1.75,.16,.75,VERRE());cy(o,.44,.12,1.75,1.4,.75,CO.lilas);tuyau(o,[[1.75,1.5,.75],[1.75,1.75,.75],[1.35,1.75,.75],[1.35,2.2,.75],[1.35,2.2,.15]],.08,CO.bleu);tuyau(o,[[2.25,.36,.75],[2.0,.36,.75]],.12,CO.bleu);bride(o,2.24,.36,.75,'x',.16);
    bx(o,1.5,.8,1.0,-1.5,0,1.7,CO.bleu);bx(o,1.56,.1,1.06,-1.5,.8,1.7,CO.gris);fenetre(o,.9,.3,-1.5,.38,2.2,0,anim);const cb=mprop(0x8de04a,{emissive:0x5fd020,emissiveIntensity:.4});rouleaux(o,1.1,.1,1.85,0,0,.6);const fu=grp(o,.1,.38,1.6);cy(fu,.18,.42,0,0,0,CO.fonce);cy(fu,.185,.2,0,.11,0,cb);
    let t=0;vie(anim,(dt,g,b,p)=>{t+=dt*g;C.forEach((c,i)=>{c.r.rotation.y+=dt*g*11;const d=((t*3.2-i)%12+12)%12;c.m.emissiveIntensity=.08+g*Math.max(.12,1.1-d*.35);});eau.scale.y=1.15-.8*p;eau.position.y=.16+eau.scale.y/2;fu.position.z=1.45+pli(p,.0,.3)*.75;fu.visible=p<.75&&g>.05;});},

  // ------------------------------------------------------------ énergie
  // centrale à bois : les bûches entrent dans le foyer, la bielle fait tourner le volant
  genb(o,anim){kn(o,'ci:building-n',2.5,3.1,-1.15,0,-.75,Math.PI/2);fum(anim,o,-1.2,3.95,-.75,'#8b8782',.6,5);const X=.95;bx(o,1.35,1.25,1.4,X,0,-1.5,CO.gris);bx(o,1.4,.12,1.45,X,1.25,-1.5,CO.jaune);const br=mprop(0xffa040,{emissive:0xff7010,emissiveIntensity:.8});bx(o,.55,.5,.06,X,.32,-.78,br);const h=lueur(o,0xff8020,1.7,X,.6,-.6);
    rouleaux(o,1.7,X,.15,0,0,.7);const L=[0,1].map(()=>{const g=grp(o,X,.48,0);hz(g,.13,.62,0,0,0,'x',CO.brun,null,8);hz(g,.11,.64,0,0,0,'x',0xe0b880,null,8);return g;});kn(o,'nk:log_stackLarge',1.7,1.1,1.55,0,1.75);kn(o,'nk:log_stackLarge',1.7,1.1,1.55,.62,1.75).scale.setScalar(.8);
    const w=roue(o,.82,.1,-1.6,1.0,1.55,'z',CO.rouge,3);for(const s of [-1,1])bx(o,.16,1.0,.12,-1.6,0,1.55+s*.25,CO.fonce);bx(o,1.0,.5,.55,.05,.0,1.45,CO.gris);hz(o,.24,.8,.05,.95,1.45,'x',CO.jaune);bx(o,.7,.25,.4,.05,.5,1.45,CO.fonce);const tg=hz(o,.05,.7,-.5,.95,1.45,'x',CO.acier),bi=bx(o,1,.09,.07,0,0,1.42,CO.acier);tuyau(o,[[.05,1.2,1.45],[.05,1.75,1.45],[.05,1.75,-1.0],[.6,1.35,-1.4]],.08,CO.cuivre);
    let t=0;vie(anim,(dt,g)=>{t=(t+dt*g*.16)%1;L.forEach((l,i)=>{const k=(t+i/2)%1;l.position.z=.9-k*1.6;l.rotation.x=-k*9;});br.emissiveIntensity=.1+g*(.75+.2*onde(temps,2.2));h.material.opacity=g*.7;w.rotation.z-=dt*g*3;const a=w.rotation.z,mx=-1.6+Math.cos(a)*.42,my=1.0+Math.sin(a)*.42;const px=mx+Math.sqrt(Math.max(.01,1-(my-.95)**2));tg.position.x=px+.3;bi.position.set((mx+px)/2,(my+.95)/2-.045,1.42);bi.rotation.z=Math.atan2(.95-my,px-mx);});},
  // centrale au charbon : le charbon monte par le convoyeur, la turbine tourne sous son capot ouvert
  gen(o,anim){bx(o,3.1,2.5,2.9,-1.1,0,-1.15,CO.clair);bx(o,3.16,.7,2.96,-1.1,0,-1.15,CO.fonce);bx(o,3.2,.16,3.0,-1.1,2.5,-1.15,CO.gris);bx(o,1.5,.7,1.5,-1.5,2.66,-1.4,CO.fonce);bx(o,1.56,.1,1.56,-1.5,3.36,-1.4,CO.jaune);for(let i=0;i<4;i++)fenetre(o,.4,.75,-2.2+i*.72,1.15,.32,0,anim);
    kn(o,'ci:chimney-medium',1.25,1.25,1.35,0,-2.15);fum(anim,o,1.35,5.5,-2.15,'#6d6a68',.85,8);tuyau(o,[[.4,1.7,-1.9],[1.35,1.7,-2.1]],.26,CO.lilas);
    // parc à charbon et convoyeur incliné
    bx(o,1.7,.5,.1,2.0,0,2.75,CO.beton);bx(o,1.7,.5,.1,2.0,0,1.25,CO.beton);bx(o,.1,.5,1.6,2.85,0,2.0,CO.beton);const nr=mprop(0x2a2a31,{roughness:.5});for(let i=0;i<14;i++)_om(o,new THREE.DodecahedronGeometry(.2+(i*7%5)*.03,0),nr,1.4+(i*37%13)/10,.12+(i%3)*.17,1.55+(i*53%9)/10);
    const cv=grp(o,.25,1.5,1.25);const A=[1.5,.35,2.2],B=[-.05,3.2,.0];const ln=new THREE.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]),Lg=ln.length();cv.position.set((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2);cv.lookAt(cv.position.clone().add(ln));bx(cv,.6,.16,Lg,0,-.1,0,CO.gris);bx(cv,.44,.03,Lg,0,.07,0,CO.noir);for(const s of [-.3,.3])bx(cv,.06,.24,Lg,s,-.06,0,CO.jaune);for(const k of [.35,.7])bx(o,.1,A[1]+(B[1]-A[1])*k,.1,A[0]+(B[0]-A[0])*k,0,A[2]+(B[2]-A[2])*k,CO.gris);
    bx(o,.95,.55,.8,-.35,2.66,-.35,CO.gris);bx(o,1.0,.1,.85,-.35,3.21,-.35,CO.jaune);bx(o,.75,.04,.6,-.35,3.28,-.35,nr);
    const cb=[0,1,2,3,4,5].map(()=>_om(cv,new THREE.DodecahedronGeometry(.13,0),nr,0,.17,0));
    // groupe turbo-alternateur fermé ; la vapeur sort du mur et entre dans le carter par une bride
    groupe(o,anim,-.75,.86,1.75,.86);tuyau(o,[[-.28,.95,.2],[-.28,.95,1.3]],.17,CO.rouge);bride(o,-.28,.95,.55,'z',.17);
    let t=0;vie(anim,(dt,g)=>{t=(t+dt*g*.2)%1;cb.forEach((m,i)=>m.position.z=-Lg/2+.1+((t+i/6)%1)*(Lg-.2));});},
  // pompe à eau : crépine dans l'eau, moteur debout, niveau d'eau visible
  pompe(o,anim){bx(o,1.7,.1,1.7,0,0,-.05,CO.beton);cy(o,.62,.35,0,.1,0,CO.bleu,null,14);cy(o,.7,.12,0,.45,0,CO.jaune,null,14);for(let i=0;i<8;i++)cy(o,.05,.07,Math.cos(i*.785+.4)*.6,.57,Math.sin(i*.785+.4)*.6,CO.fonce,null,6);cy(o,.42,1.1,0,.55,0,CO.clair,null,12);for(let i=0;i<8;i++){const a=i*Math.PI/4;bx(o,.06,.8,.1,Math.cos(a)*.43,.68,Math.sin(a)*.43,CO.lilas,-a);}cy(o,.48,.1,0,1.65,0,CO.bleu,null,12);const v=ventilo(o,.42,0,1.85,0,CO.jaune,5);
    // aspiration vers la mer
    hz(o,.24,.7,0,.36,.85,'z',CO.bleu);tuyau(o,[[0,.36,1.15],[0,.36,1.8],[0,-.3,2.0]],.22,CO.bleu);bride(o,0,.36,1.12,'z',.24);cy(o,.36,.3,0,-.42,2.0,CO.gris,null,10);
    // refoulement : un vrai bout de tuyau, sa vanne, puis la bride, bien détachée du corps
    hz(o,.19,.75,0,.36,-.85,'z',CO.bleu);bride(o,0,.36,-1.22,'z',.2);
    const w=roue(o,.2,.04,.0,.82,-.88,'z',CO.rouge,3);w.parent.rotation.x=-Math.PI/2;cy(o,.05,.3,0,.52,-.88,CO.gris);bx(o,.5,.75,.3,-1.05,0,.75,CO.gris);const ec=mprop(0x7fe0ff,{emissive:0x40b0e0,emissiveIntensity:.3});bx(o,.34,.26,.03,-1.05,.38,.91,ec);cy(o,.12,.12,1.0,.72,.7,CO.clair);cy(o,.05,.72,1.0,0,.7,CO.gris);tuyau(o,[[1.0,.2,.7],[.5,.2,.35]],.04,CO.gris);const ai=grp(o,1.0,.85,.7);bx(ai,.09,.02,.02,.04,0,0,CO.rouge);
    vie(anim,(dt,g)=>{v.rotation.y+=dt*g*9;w.rotation.z=.4*Math.sin(temps*.4);ec.emissiveIntensity=.1+g*.8;ai.rotation.y=2.4*g+Math.sin(temps*2)*.12*g;});},
  // centrale à vapeur : l'eau d'un côté, le charbon de l'autre, la chaudière au milieu, la turbine devant
  vapeur(o,anim){cy(o,1.05,.2,-2.5,0,-.35,CO.beton,null,16);const eau=cy(o,.86,1,-2.5,.2,-.35,mc(CO.eau,.22),null,16);cy(o,.95,2.0,-2.5,.2,-.35,VERRE(),null,16);for(const y of [.2,1.15,2.1])_om(o,new THREE.TorusGeometry(.97,.07,5,18),CO.lilas,-2.5,y+.05,-.35).rotation.x=Math.PI/2;tuyau(o,[[-1.65,.4,-.35],[-1.3,.4,-.35]],.15,CO.bleu);
    // l'eau arrive de la conduite par une bride, devant, et file à la cuve
    bride(o,0,.36,3.22,'z');tuyau(o,[[0,.36,3.15],[0,.36,3.0],[-2.9,.36,3.0],[-2.9,.36,.35]],.15,CO.bleu);bride(o,-2.9,.36,.62,'z',.15);
    // charbon
    const nr=mprop(0x2a2a31,{roughness:.5});bx(o,1.5,.55,.1,2.5,0,-3.1,CO.beton);bx(o,.1,.55,1.5,3.25,0,-2.4,CO.beton);bx(o,.1,.55,1.5,1.75,0,-2.4,CO.beton);for(let i=0;i<12;i++)_om(o,new THREE.DodecahedronGeometry(.22,0),nr,2.05+(i*37%10)/11,.14+(i%3)*.17,-2.9+(i*53%9)/9);
    rouleaux(o,1.6,2.5,-.95,0,0,.6);const cb=[0,1,2].map(()=>_om(o,new THREE.DodecahedronGeometry(.16,0),nr,2.5,.46,0));
    // chaudière
    bx(o,3.5,.85,1.9,.35,0,-.55,CO.fonce);const br=mprop(0xffa040,{emissive:0xff7010,emissiveIntensity:.8});for(const x of [-.75,.35,1.45])bx(o,.6,.42,.06,x,.22,.43,br);const hs=[-.75,.35,1.45].map(x=>lueur(o,0xff8020,1.1,x,.45,.55));hz(o,.86,3.7,.35,1.6,-.55,'x',CO.clair,null,16);for(const x of [-1.2,-.15,.9,1.95])hz(o,.9,.14,x,1.6,-.55,'x',CO.jaune,null,16);for(const s of [-1.5,2.2])hz(o,.5,.1,s,1.6,-.55,'x',CO.gris,null,12);cy(o,.36,.5,.35,2.3,-.55,CO.jaune,null,12);
    kn(o,'ci:chimney-medium',.95,.95,.35,0,-2.35);tuyau(o,[[.35,1.0,-1.4],[.35,1.0,-2.2]],.26,CO.lilas);fum(anim,o,.35,4.2,-2.35,'#6d6a68',.7,5);
    // la vapeur sort du dôme, avance et descend dans le carter fermé ; soupapes
    tuyau(o,[[.35,2.75,-.55],[.35,3.05,-.55],[.35,3.05,1.95],[.35,1.4,1.95]],.17,CO.rouge);cy(o,.27,.1,.35,2.72,-.55,CO.lilas);cy(o,.27,.1,.35,1.42,1.95,CO.lilas);bx(o,.12,2.9,.12,.35,0,.85,CO.gris);bx(o,.5,.08,.16,.35,2.84,.85,CO.gris);
    for(const x of [1.2,1.7]){cy(o,.08,.7,x,2.4,-.55,CO.acier);fum(anim,o,x,3.15,-.55,'#ffffff',.42,3.5);}
    groupe(o,anim,-.2,.92,1.95,1);bx(o,1.1,1.15,.95,2.1,0,1.95,CO.clair);bx(o,1.16,.35,1.0,2.1,0,1.95,CO.fonce);bx(o,1.16,.1,1.0,2.1,1.15,1.95,CO.gris);for(let i=0;i<4;i++)bx(o,.1,.4,.03,1.75+i*.22,.55,2.44,CO.lilas);tuyau(o,[[.95,.92,1.95],[1.6,.92,1.95]],.2,CO.lilas);tuyau(o,[[2.1,.4,1.45],[2.1,.4,.3],[1.9,.4,-.1]],.13,CO.bleu);
    let t=0;vie(anim,(dt,g,b,p)=>{t=(t+dt*g*.3)%1;eau.scale.y=1.75-.7*p;eau.position.y=.2+eau.scale.y/2;cb.forEach((m,i)=>{const k=(t+i/3)%1;m.position.set(2.5-Math.max(0,k-.8)*3,.46,-1.7+k*1.3);});br.emissiveIntensity=.1+g*(.75+.2*onde(temps,2.2));hs.forEach(h=>h.material.opacity=g*.6);});},
  // banc de batteries : les barres montrent la charge
  batt(o,anim){const B=[];for(const x of [-.92,0,.92])for(const z of [-.72,.68]){bx(o,.76,1.45,.95,x,.08,z,CO.fonce);bx(o,.8,.1,1.0,x,1.53,z,CO.jaune);bx(o,.7,.08,.9,x,0,z,CO.gris);cy(o,.07,.14,x-.2,1.63,z,CO.cuivre);cy(o,.07,.14,x+.2,1.63,z,CO.clair);const s=z>0?1:-1;const L=[];for(let i=0;i<5;i++){const m=mprop(0x5fd07a,{emissive:0x40e070,emissiveIntensity:.9});L.push(m);bx(o,.44,.17,.03,x,.24+i*.24,z+s*.49,m);}B.push(L);}
    for(const s of [-1,1])tuyau(o,[[-1.12,1.8,s*.7],[1.12,1.8,s*.7]],.035,CO.cuivre);const v=[-.46,.46].map(x=>ventilo(o,.2,x,1.72,-.02,CO.clair));for(const x of [-.46,.46])cy(o,.24,.08,x,1.6,-.02,CO.gris);bx(o,2.6,.06,.3,0,1.53,-.02,CO.gris);
    let ch=.55;vie(anim,(dt,g)=>{const c=.5+.5*Math.sin(temps*.22);const monte=Math.cos(temps*.22)>0;ch=c;B.forEach((L,j)=>L.forEach((m,i)=>{const on=c*5>i+.15*(j%3);const vif=on&&monte&&Math.floor(c*5)==i?.5+.5*onde(temps,5):1;m.emissiveIntensity=on?.9*vif:0;m.color.set(on?(c<.25?0xf0603a:0x5fd07a):0x23252f).convertSRGBToLinear();m.emissive.set(c<.25?0xf04020:0x40e070);}));v.forEach(q=>q.rotation.y+=dt*(1.5+6*Math.abs(Math.cos(temps*.22)))*Math.max(.2,g));});},
  // géothermie : trois puits de vapeur, une turbine et deux grands ventilateurs
  geo(o,anim){const Z=1.05;   // trois puits, un collecteur posé au sol, un séparateur, le groupe fermé, puis les ventilateurs du condenseur
    for(const x of [-1.8,-.7,.4]){cy(o,.32,.12,x,0,1.9,CO.beton);cy(o,.15,.75,x,.1,1.9,CO.rouge);cy(o,.22,.1,x,.32,1.9,CO.jaune);cy(o,.22,.1,x,.72,1.9,CO.jaune);const w=roue(o,.15,.03,x,1.0,1.9,'z',CO.rouge,2);w.parent.rotation.x=-Math.PI/2;cy(o,.04,.16,x,.84,1.9,CO.gris);tuyau(o,[[x,.52,1.9],[x,.52,Z]],.1,CO.acier);}
    hz(o,.19,3.1,-.55,.52,Z,'x',CO.acier,null,10);for(const x of [-2.1,1.0])hz(o,.25,.09,x,.52,Z,'x',CO.lilas);for(const x of [-1.25,-.15])bx(o,.14,.4,.34,x,0,Z,CO.gris);
    cy(o,.42,1.45,1.55,.15,Z,CO.clair,null,14);cy(o,.44,.12,1.55,.9,Z,CO.jaune,null,14);_om(o,new THREE.SphereGeometry(.42,12,5,0,6.3,0,1.57),CO.clair,1.55,1.6,Z);cy(o,.5,.15,1.55,0,Z,CO.beton);tuyau(o,[[1.55,1.95,Z],[1.55,2.2,Z],[1.55,2.2,-.05],[1.55,1.2,-.05]],.13,CO.rouge);cy(o,.2,.08,1.55,1.24,-.05,CO.lilas);
    groupe(o,anim,1.1,.8,-.05,.82);tuyau(o,[[1.55,.7,-.35],[1.55,.7,-1.0]],.2,CO.acier);
    bx(o,3.9,.9,1.4,0,.5,-1.65,CO.clair);bx(o,4.0,.14,1.5,0,1.4,-1.65,CO.gris);for(let i=0;i<9;i++)bx(o,.06,.7,.04,-1.7+i*.42,.6,-.94,CO.lilas);for(const x of [-1.7,1.7])for(const z of [-2.1,-1.2])bx(o,.16,.5,.16,x,0,z,CO.gris);const v=[-1,1].map(x=>{cy(o,.7,.18,x,1.5,-1.65,CO.jaune,null,16);cy(o,.62,.19,x,1.5,-1.65,CO.noir,null,16);fum(anim,o,x,1.85,-1.65,'#f4f6f8',.6,2.6);return ventilo(o,.6,x,1.74,-1.65,CO.clair,5);});
    vie(anim,(dt,g)=>v.forEach((q,i)=>q.rotation.y+=dt*g*(i?-4:4)));},
  // fission : dôme, tours de refroidissement, piscine bleue et ses barres, salle des turbines
  fission(o,anim){const X=-2.7,Z=2.0;cy(o,2.0,.3,X,0,Z,CO.beton,null,20);cy(o,1.75,2.1,X,.3,Z,CO.clair,null,20);cy(o,1.79,.22,X,1.5,Z,CO.jaune,null,20);_om(o,new THREE.SphereGeometry(1.75,20,8,0,6.3,0,1.57),CO.clair,X,2.4,Z);cy(o,.3,.25,X,4.1,Z,CO.gris);const fr=lueur(o,0xff5040,1.3,X,4.5,Z);
    for(const [x,z] of [[-3.1,-2.4],[.1,-2.6]]){kn(o,'ci:chimney-large',3.2,3.2,x,0,z);for(let i=0;i<2;i++)fum(anim,o,x+(i-.5)*.8,5,z,'#fbfcfd',1.7,2.6);}
    // piscine
    const px=3.3,pz=-2.3;bx(o,2.9,.75,.22,px,0,pz-1.4,CO.beton);bx(o,2.9,.75,.22,px,0,pz+1.4,CO.beton);bx(o,.22,.75,2.6,px-1.35,0,pz,CO.beton);bx(o,.22,.75,2.6,px+1.35,0,pz,CO.beton);const bl=mprop(0x2fb8ff,{emissive:0x1890ff,emissiveIntensity:.9,transparent:true,opacity:.9});bx(o,2.6,.5,2.7,px,.05,pz,bl);const hb=lueur(o,0x40a8ff,4.2,px,.9,pz);
    const ba=[];for(let i=0;i<9;i++)ba.push(cy(o,.09,1.3,px-.65+(i%3)*.65,.3,pz-.65+Math.floor(i/3)*.65,i%2?CO.jaune:CO.clair));for(const s of [-1,1]){bx(o,.14,2.1,.14,px+s*1.35,.7,pz-1.4,CO.jaune);bx(o,.14,2.1,.14,px+s*1.35,.7,pz+1.4,CO.jaune);}const pl=grp(o,px,0,pz);bx(pl,2.0,.14,2.0,0,0,0,CO.gris);for(const s of [-1,1])bx(o,.14,.14,2.95,px+s*1.35,2.8,pz,CO.jaune);bx(o,2.8,.14,.3,px,2.8,pz,CO.jaune);const cc=bx(o,.08,1,.08,px,0,pz,CO.noir);
    // la vapeur sort du dôme dans l'axe du groupe fermé ; retour en bleu, puis deux conduites vers les tours
    groupe(miroir(o),anim,-1.25,1.45,2.3,1.42);hz(o,.24,1.5,-.6,1.45,2.3,'x',CO.rouge,null,12);bride(o,-.95,1.45,2.3,'x',.26);bride(o,-.15,1.45,2.3,'x',.26);
    tuyau(o,[[.45,.8,2.9],[.45,.8,3.55],[-1.6,.8,3.55],[-1.75,.8,3.2]],.17,CO.bleu);tuyau(o,[[.6,.62,1.8],[.6,.62,-1.4]],.2,CO.bleu);tuyau(o,[[.2,.4,1.7],[.2,.4,-.35],[-3.1,.4,-.35],[-3.1,.4,-1.2]],.2,CO.bleu);tuyau(o,[[1.4,.4,-2.4],[2.0,.4,-2.4]],.18,CO.bleu);
    vie(anim,(dt,g)=>{const y=1.05-g*.55+.18*Math.sin(temps*.6)*g;ba.forEach((b,i)=>b.position.y=y+.65);pl.position.y=y+1.3;cc.scale.y=Math.max(.05,2.85-y-1.4);cc.position.y=(2.85+y+1.4)/2;bl.emissiveIntensity=.12+g*(.75+.15*onde(temps,1.2));hb.material.opacity=g*.6;fr.material.opacity=Math.pow(Math.max(0,Math.sin(temps*2)),3)*.9;});},
  // fusion : l'anneau de plasma tourne dans ses bobines
  fusionC(o,anim){cy(o,5.0,.28,0,0,0,CO.fonce,null,28);cy(o,4.6,.12,0,.28,0,CO.gris,null,28);const Y=2.0,RT=2.75;const pm=new THREE.MeshBasicMaterial({color:0xff7ad8});const pl=new THREE.Mesh(new THREE.TorusGeometry(RT,.42,10,48),pm);pl.rotation.x=Math.PI/2;pl.position.y=Y;o.add(pl);const g2=new THREE.Mesh(new THREE.TorusGeometry(RT,.92,12,40),VERRE());g2.rotation.x=Math.PI/2;g2.position.y=Y;o.add(g2);
    const B=[];for(let i=0;i<14;i++){const a=i/14*Math.PI*2,q=grp(o,0,Y,0);q.rotation.y=a;const m=mprop(i%2?CO.clair:CO.jaune,{emissive:0x40c8ff,emissiveIntensity:0});const t=_om(q,new THREE.TorusGeometry(1.14,.17,6,14),m,RT,0,0);bx(q,.36,Y-1.25,.34,RT,-Y+.3,0,CO.gris);B.push(m);}
    cy(o,.95,3.6,0,.3,0,CO.lilas,null,16);for(let i=0;i<5;i++)cy(o,1.02,.22,0,.7+i*.68,0,i%2?CO.fonce:CO.jaune,null,16);cy(o,1.15,.2,0,3.9,0,CO.clair,null,16);const hc=lueur(o,0x80d8ff,3.2,0,4.3,0);
    const E=[0,1,2,3,4].map(i=>{const s=lueur(o,i?0xff9ae8:0xffffff,i?1.5:2.2,0,Y,0);return s;});
    for(let i=0;i<4;i++){const q=grp(o);q.rotation.y=i*Math.PI/2+Math.PI/4;bx(q,1.5,1.7,1.3,5.35,0,0,CO.clair);bx(q,1.56,.5,1.36,5.35,0,0,CO.fonce);bx(q,.5,.14,1.36,5.35,1.7,0,CO.jaune);hz(q,.32,1.1,4.2,Y-.6,0,'x',CO.bleu,null,10);}
    tuyau(o,[[0,.5,4.9],[0,.5,5.4]],.2,CO.bleu);tuyau(o,[[-4.9,.5,0],[-5.4,.5,0]],.2,CO.bleu);tuyau(o,[[4.9,.5,0],[5.4,.5,0]],.2,CO.rouge);
    let t=0;vie(anim,(dt,g)=>{t+=dt*g;const c=onde(temps,.9);pm.color.setRGB(.25+.75*g,.12+g*(.25+.2*c),.35+.6*g);const s=.55+.45*g+.05*Math.sin(temps*1.8);pl.scale.set(1,1,s);B.forEach((m,i)=>{const d=((t*9-i)%14+14)%14;m.emissiveIntensity=g*Math.max(0,1-d*.28);});E.forEach((e,i)=>{const a=-t*4.04+i*.2;e.position.set(Math.cos(a)*RT,Y,Math.sin(a)*RT);e.material.opacity=g*(1-i*.17);});hc.material.opacity=g*(.3+.3*c);});},
  // poteau : un seul mât de bois, une traverse, trois isolateurs
  poteau(o){cy(o,.14,.12,0,0,0,CO.beton);cy(o,.085,2.7,0,.05,0,CO.brun,.065,8);bx(o,1.15,.1,.1,0,2.35,0,CO.bois);for(const s of [-1,1])entre(o,[0,1.95,0],[s*.42,2.36,0],.025,CO.gris);for(const x of [-.5,.5])cy(o,.05,.16,x,2.45,0,CO.clair,.035,8);cy(o,.05,.16,0,2.72,0,CO.clair,.035,8);bx(o,.2,.3,.16,.0,1.5,.14,CO.lilas);},
  // pylône haute tension : treillis de sept cases de haut, trois consoles
  pylone(o){const M=CO.acier,h=7;for(const x of [-1,1])for(const z of [-1,1]){bx(o,.34,.14,.34,x*.75,0,z*.75,CO.beton);entre(o,[x*.75,.1,z*.75],[x*.2,4.6,z*.2],.05,M);entre(o,[x*.2,4.6,z*.2],[x*.1,h,z*.1],.045,M);}
    for(let i=0;i<5;i++){const y0=.1+i*.9,y1=y0+.9,a=.75-.55*(y0-.1)/4.5,b=.75-.55*(y1-.1)/4.5;for(const s of [-1,1]){entre(o,[-a,y0,s*a],[b,y1,s*b],.025,M);entre(o,[a,y0,s*a],[-b,y1,s*b],.025,M);entre(o,[s*a,y0,-a],[s*b,y1,b],.025,M);entre(o,[s*a,y0,a],[s*b,y1,-b],.025,M);}}
    for(const [y,l] of [[4.7,1.5],[5.6,1.9],[6.5,1.3]])for(const s of [-1,1]){entre(o,[0,y,0],[s*l,y,0],.05,M);entre(o,[0,y+.45,0],[s*l,y,0],.03,M);cy(o,.07,.34,s*l,y-.36,0,CO.rouge);}},
};
const FILS=[[2.62,-.5],[2.62,.5],[2.89,0]];   // sommets des isolateurs du poteau
const ACCROCHES=[[4.34,1.5],[4.34,-1.5],[5.24,1.9],[5.24,-1.9],[6.14,1.3],[6.14,-1.3]];   // bouts des isolateurs du pylône
const MODS_BAT={stock:'portique assemblé, cargo-container (Watercraft Kit)',foret:'assemblé, log_stackLarge (Nature Kit)',puits:'assemblé pièce par pièce',minu:'assemblé, skip-rocks (Space Station Kit)',mint:'assemblé pièce par pièce',cim:'assemblé pièce par pièce',asm2:'assemblé, machine-window et robot-arm-a (Factory Kit)',lab:'assemblé, hangar_roundA et satelliteDish_detailed (Space Kit)',acierie:'assemblé, chimney-medium (City Kit Industrial)',fourarc:'assemblé pièce par pièce',raff:'assemblé pièce par pièce',fab:'assemblé, computer-system (Space Station Kit)',enrich:'assemblé, machine_barrelLarge (Space Kit)',genb:'assemblé, building-n (City Kit Industrial), log_stackLarge (Nature Kit)',gen:'assemblé, chimney-medium (City Kit Industrial)',pompe:'assemblé pièce par pièce',vapeur:'assemblé, chimney-medium (City Kit Industrial)',batt:'assemblé pièce par pièce',geo:'assemblé pièce par pièce',fission:'assemblé, chimney-large (City Kit Industrial)',fusionC:'assemblé pièce par pièce',pylone:'assemblé pièce par pièce',fonderie:'building-c (City Kit Industrial) et pièces ajoutées',asm1:'assemblé, robot-arm-a en quatre couleurs (Factory Kit)',poteau:'assemblé pièce par pièce',pont:'conveyor-long-stripe-sides-part-middle (Factory Kit), cintré',conduite:'assemblée pièce par pièce'};

// Soudure : un bâtiment fait de cent pièces coûterait cent appels de dessin. On le fait tourner à blanc pour repérer
// ce qui bouge, puis tout ce qui bouge ensemble (et partage la même matière) devient une seule pièce.
let muet=false;
function soude(racine,anim){const N=[],gel=new Set();const marque=v=>{if(!v)return;if(v.isObject3D)gel.add(v);else if(Array.isArray(v))v.forEach(marque);else if(v.constructor===Object)Object.values(v).forEach(marque);};
  for(const k in anim||{})if(k!='vie'&&k!='fum')marque(anim[k]);for(const [o] of (anim&&anim.fum)||[])gel.add(o);
  racine.traverse(o=>{if(o==racine)return;o.updateMatrix();N.push({o,m:o.matrix.clone(),v:o.visible,b:gel.has(o)});});
  if(anim&&anim.vie){muet=true;const t0=temps,g0=graine;for(let i=0;i<70;i++){temps+=.37;for(const f of anim.vie)f(.19,1,null,(i*.0291)%1);for(const n of N)if(!n.b){n.o.updateMatrix();if(n.o.visible!=n.v||!n.o.matrix.equals(n.m))n.b=true;}}temps=t0;graine=g0;muet=false;}
  const M=new Map(N.map(n=>[n.o,n])),L=new Map(),ordre=[];
  racine.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.children.length||gel.has(o)||Array.isArray(o.material))return;const mat=new THREE.Matrix4();let p=o,ok=true;if(M.get(o).b)return;   // une pièce qui bouge seule reste à part
    while(p!=racine&&!M.get(p).b){if(!p.visible)ok=false;p.updateMatrix();mat.premultiply(p.matrix);p=p.parent;}if(!ok)return;const k=p.id+'/'+o.material.id+'/'+o.castShadow;let e=L.get(k);if(!e){L.set(k,e={p,m:o.material,c:o.castShadow,l:[]});ordre.push(e);}e.l.push([o,mat]);});
  for(const e of ordre){if(e.l.length<2)continue;const pos=[],nor=[],uv=[],v=new THREE.Vector3(),nm=new THREE.Matrix3();
    for(const [o,mat] of e.l){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv,inv=mat.determinant()<0;nm.getNormalMatrix(mat);
      for(let i=0;i<P.count;i++){const j=inv?i-i%3+[0,2,1][i%3]:i;v.fromBufferAttribute(P,j).applyMatrix4(mat);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(Q,j).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);uv.push(U?U.getX(j):0,U?U.getY(j):0);}o.parent.remove(o);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));const m=new THREE.Mesh(g,e.m);m.castShadow=e.c;m.receiveShadow=true;e.p.add(m);}
  // les groupes vidés s'en vont aussi (sauf ceux qui bougent ou servent de repère)
  for(const n of N.reverse())if(!n.b&&!n.o.isMesh&&!n.o.isSprite&&!n.o.children.length&&n.o.parent&&!gel.has(n.o))n.o.parent.remove(n.o);}
