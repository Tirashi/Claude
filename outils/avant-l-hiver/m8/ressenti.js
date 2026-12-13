/* ---------- ressenti (maquette 17) : démarrages fêtés, goulots visibles sans menu ----------
   1. Première production d'une machine : éclats dorés, « +1 … » qui monte, carillon ; premier objet d'un type : annonce.
      Machine qui atteint sa pleine cadence : onde verte et « pleine cadence ✓ ».
   2. Goulots : anneau au sol qui pulse sous une machine arrêtée (rouge = sortie bouchée, ambre = attend une matière,
      bleu = courant) ; tapis bouchés qui rougeoient doucement. */
if(window.RESSENTI){
  const RS={scene:null,T:null,mats:[],rings:[],pops:[],sparks:null,sp:[],waves:[],seen:new Set(),fete:new Set(),plein:new Set(),last:new Map(),cad:new Map(),firstT:0};
  window.RS=RS;
  // sons : carillon de démarrage (deux notes), petit déclic de pleine cadence, fanfare du premier objet d'un type
  const son=k=>{if(typeof tone!=='function')return;
    if(k==='demarre'){tone(784,.18,'triangle',.05);tone(1175,.32,'sine',.04,0,.09)}
    else if(k==='plein'){tone(1568,.06,'square',.018);tone(2093,.16,'sine',.03,0,.05)}
    else if(k==='premier')[523,784,1047,1319].forEach((f,i)=>tone(f,.4,'triangle',.045,0,i*.09))};
  const prob=b=>{// genre du problème d'une machine, ou rien
    if(typeof isMach!=='function'||!(isMach(b)||b.k==='canon'))return null;if(b.work&&!(b.pf<1))return null;
    const c=causeOf(b);if(!c)return null;
    if(/bouch|panne/.test(c))return'rouge';if(/courant/.test(c))return'bleu';if(/attend|plus de/.test(c))return'ambre';return null};
  const COL={rouge:0xff4a3a,ambre:0xffb030,bleu:0x4cb8ff};
  function txtTex(T,s,col){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.font='700 54px Titillium Web, system-ui, sans-serif';x.textAlign='center';x.textBaseline='middle';
    x.lineWidth=12;x.strokeStyle='rgba(10,14,20,.85)';x.strokeText(s,256,64);x.fillStyle=col;x.fillText(s,256,64);const t=new T.CanvasTexture(c);t.anisotropy=4;return t}
  function pop(b,s,col,dy){const T=RS.T;let p=RS.pops.find(p=>p.a<=0);if(!p){if(RS.pops.length>=16)return;
      p={s:new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false})),a:0};p.s.renderOrder=20;RS.scene.add(p.s);RS.pops.push(p)}
    if(p.s.material.map)p.s.material.map.dispose();p.s.material.map=txtTex(T,s,col);p.s.material.needsUpdate=true;
    const c=ctr(b);p.x=c.x;p.z=c.y;p.y=haut(b)+(dy||0);p.a=1;p.s.visible=true}
  const haut=b=>3+Math.min(5,(b.fw+b.fh)*.45);
  function eclats(b,n,col){const c=ctr(b),y=haut(b)-.5;for(let i=0;i<n;i++){const q=RS.sp.find(q=>q.a<=0);if(!q)break;const a=Math.random()*Math.PI*2,v=2+Math.random()*3;
      Object.assign(q,{a:1,x:c.x,y,z:c.y,vx:Math.cos(a)*v*1.2,vy:4+Math.random()*4,vz:Math.sin(a)*v*1.2,col})}}
  function onde(b,col){const T=RS.T;let w=RS.waves.find(w=>w.a<=0);if(!w){if(RS.waves.length>=8)return;
      w={m:new T.Mesh(new T.RingGeometry(.86,1,48),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false})),a:0};w.m.rotation.x=-Math.PI/2;w.m.renderOrder=6;RS.scene.add(w.m);RS.waves.push(w)}
    const c=ctr(b);w.m.position.set(c.x,.12,c.y);w.r=Math.max(b.fw,b.fh)*.55;w.a=1;w.m.material.color.set(col);w.m.visible=true}
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    init(o){if(base.init)base.init(o);const T=RS.T=o.T;RS.scene=o.scene;
      // éclats : un nuage de points recyclés
      const N=160,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(N*3),3));
      RS.sparks=new T.Points(g,new T.PointsMaterial({size:1.6,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,fog:false}));RS.sparks.frustumCulled=false;RS.scene.add(RS.sparks);
      for(let i=0;i<N;i++)RS.sp.push({a:0});
      // anneaux des machines en panne
      const rg=new T.RingGeometry(.8,1,40);for(let i=0;i<60;i++){const m=new T.Mesh(rg,new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false}));m.rotation.x=-Math.PI/2;m.renderOrder=5;m.visible=false;
        const f=new T.Mesh(new T.CircleGeometry(.8,40),m.material.clone());f.renderOrder=4;m.add(f);RS.scene.add(m);RS.rings.push(m)}},
    belts(BP,o){const r=base.belts?base.belts(BP,o):null;RS.mats=[...new Set(['topS','ctS1','ctS3'].map(k=>BP[k]&&BP[k][1]).filter(m=>m&&m.emissive))];return r},
    draw(dt,t,o){if(base.draw)base.draw(dt,t,o);if(!RS.scene||typeof S==='undefined'||!S.b)return;
      const p=.5+.5*Math.sin(t*4.2);
      // tapis bouchés : rougeoiement qui pulse
      for(const m of RS.mats)m.emissive.setRGB(.75*p+.15,.08*p,.02);
      // anneaux au sol sous les machines arrêtées
      let i=0;for(const b of S.b){if(i>=RS.rings.length)break;const k=prob(b);if(!k)continue;const m=RS.rings[i++],c=ctr(b),r=Math.max(b.fw,b.fh)*.62+.3;
        m.visible=true;m.position.set(c.x,.1,c.y);m.scale.set(r*(1+.05*p),r*(1+.05*p),1);const fort=k==='rouge'?1:k==='bleu'?.85:.7;
        m.material.color.setHex(COL[k]);m.material.opacity=Math.min(1,(.62+.38*p)*fort+.1);m.children[0].material.color.setHex(COL[k]);m.children[0].material.opacity=(.05+.07*p)*fort}
      for(;i<RS.rings.length;i++)RS.rings[i].visible=false;
      // démarrages et pleine cadence
      if(!S.paused)for(const b of S.b){if(typeof isMach!=='function'||!isMach(b)||b.k==='gen')continue;const po=b.po||0,l=RS.last.has(b.id)?RS.last.get(b.id):po;RS.last.set(b.id,po);
        if(po>l&&!RS.fete.has(b.id)){RS.fete.add(b.id);const it=MAKES(b);eclats(b,40,[1,.82,.35]);pop(b,'+1 '+(it?rn(it):''),'#ffd76a');son('demarre');
          if(it&&!RS.seen.has(it)){RS.seen.add(it);if(t-RS.firstT>.6){RS.firstT=t;setTimeout(()=>son('premier'),260);toast('Premier '+rn(it)+' produit par ta chaîne !','ok')}}}
        if(RS.fete.has(b.id)&&!RS.plein.has(b.id)&&b.hw&&b.hw.length>=3&&b.work){const m=mOut(b),c=cadence(b);if(c>0&&m!==null&&m>=c*.95){RS.plein.add(b.id);onde(b,0x6cff9a);pop(b,'pleine cadence ✓','#8dffb0',1.2);son('plein')}}}
      // le joueur démolit et repose : la machine pourra refêter
      if(S.b.length<RS.last.size){const ids=new Set(S.b.map(b=>b.id));for(const id of[...RS.last.keys()])if(!ids.has(id)){RS.last.delete(id);RS.fete.delete(id);RS.plein.delete(id)}}
      // animation des effets
      const k=Math.min(2.4,o.cam.dist*.022);
      for(const q of RS.pops){if(q.a<=0)continue;q.a-=dt*.55;q.y+=dt*1.6;q.s.position.set(q.x,q.y,q.z);q.s.scale.set(k*5.6,k*1.4,1);q.s.material.opacity=Math.min(1,q.a*2.2);if(q.a<=0)q.s.visible=false}
      for(const w of RS.waves){if(w.a<=0)continue;w.a-=dt*1.1;const s=w.r*(1+(1-w.a)*1.6);w.m.scale.set(s,s,1);w.m.material.opacity=Math.max(0,w.a)*.85;if(w.a<=0)w.m.visible=false}
      const P=RS.sparks.geometry.attributes.position,Cc=RS.sparks.geometry.attributes.color;
      RS.sp.forEach((q,j)=>{if(q.a>0){q.a-=dt*.9;q.vy-=dt*9;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.y<.1){q.y=.1;q.vy*=-.3}
          P.setXYZ(j,q.x,q.y,q.z);Cc.setXYZ(j,q.col[0],q.col[1],q.col[2])}else P.setXYZ(j,0,-50,0)});
      P.needsUpdate=Cc.needsUpdate=true}})}
