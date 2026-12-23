/* ======================================================================
   Maquette 20 (retour du 15/12) : la base de chasseurs, première défense mobile.
   Deux petits chasseurs à soufflantes, posés sur la base. On la nourrit par tapis
   de munitions (1 munition = 3 tirs) et de charbon (le carburant : 1 charbon = 20 s de vol).
   Dès qu'un robot entre dans son rayon de patrouille, un chasseur plein décolle,
   tourne autour de lui en tirant, et rentre se ravitailler quand il n'a plus
   de munitions ou juste assez de carburant pour revenir. Peu puissants : 6 tirs,
   une chance sur deux et demie de rater, un robot a 4 points de vie.
   ====================================================================== */
const CH={n:2,patrol:70,v:19,vz:7,vire:2.4,alt:9,altTir:3.5,degage:1.1,rafale0:4,rafale:4,cadRafale:.09,range:11,rate:1.6,hit:.6,dmg:1,tirs:6,parObus:3,fuel:40,parCharbon:20,stock:6};
if(window.CHASSE){
  K.nid={nom:'Base de chasseurs',court:'Chasseurs',w:7,h:7,cost:{bois:10,lingot:10},in:[[2,1],[2,5]],
    desc:'Deux petits chasseurs volants. Ils décollent dès qu\'un robot entre dans leur rayon de patrouille ('+CH.patrol+' cases), tirent, puis rentrent se ravitailler. Amène-leur par tapis des munitions et du charbon (carburant).'};
  TOOLS.splice(TOOLS.findIndex(t=>t.k==='rm'),0,{k:'nid',key:'Y'});
  {const c=CATS.find(c=>c.id==='def');if(c&&!c.ks.includes('nid'))c.ks.push('nid')}
  ICON.nid='<path d="M4 13l8-3 8 3-8 2z"/><path d="M12 10V6M9 18h6"/>';LBL.nid='CHASSEURS';
  accept=(f=>function(t,it,m){if(t.k!=='nid')return f(t,it,m);
    if(it==='obus'&&(t.ob||0)<CH.stock){t.ob=(t.ob||0)+1;cnt(S.fl.c,'obus');return true}
    if(it==='charbon'&&(t.chb||0)<CH.stock){t.chb=(t.chb||0)+1;cnt(S.fl.c,'charbon');return true}
    return false})(accept);
  causeOf=(f=>function(b){if(b.k!=='nid')return f(b);const P=chOf(b);if(P.some(c=>c.fuel<8&&!(b.chb>0)))return'plus de charbon : les chasseurs ne peuvent pas décoller';
    if(P.some(c=>c.ammo<1&&!(b.ob>0)))return'plus de munitions : les chasseurs n\'ont rien à tirer';return null})(causeOf);
  RINSP.nid=(b,L)=>{const P=chOf(b),et={dock:'au sol',decol:'décolle',vol:'en chasse',retour:'rentre'};
    return L('Munitions en réserve',(b.ob||0)+' / '+CH.stock,(b.ob||0)<1?'bad':'ok')+L('Charbon en réserve',(b.chb||0)+' / '+CH.stock,(b.chb||0)<1?'bad':'ok')+L('Patrouille',CH.patrol+' cases')+
      P.map((c,i)=>L('Chasseur '+(i+1),et[c.st]+' · '+Math.floor(c.fuel)+' s · '+c.ammo+' tirs',c.st==='dock'&&(c.fuel<8||c.ammo<1)?'bad':'')).join('')+
      `<div class="tip">Une munition donne ${CH.parObus} tirs, un charbon ${CH.parCharbon} s de vol. Un chasseur emporte ${CH.tirs} tirs et ${CH.fuel} s de carburant. Ils ne sont pas très puissants : à soutenir par des canons.</div>`};
}
function chOf(b){return(S.ch||[]).filter(c=>c.b===b.id)}
// les aires du modèle Blender (semifutur.basechasseurs : x = 1,4, z = ±1,65, dessus à 0,27)
function chPad(b,i){const c=ctr(b),a=-b.d*Math.PI/2,lx=1.4,lz=i?1.65:-1.65;return{x:c.x+lx*Math.cos(a)+lz*Math.sin(a),z:c.y-lx*Math.sin(a)+lz*Math.cos(a),y:.48}}
function chStep(dt){if(!window.CHASSE)return;const L=S.ch||(S.ch=[]);
  for(const b of S.b)if(b.k==='nid'&&!b.chn){b.chn=1;for(let i=0;i<CH.n;i++){const p=chPad(b,i);L.push({id:++S.nid,b:b.id,pad:i,x:p.x,y:p.y,z:p.z,yaw:-b.d*Math.PI/2,st:'dock',fuel:0,ammo:0,cd:0,tgt:null,ref:0,a:i*Math.PI})}}
  const vivants=S.sab?S.sab.filter(r=>r.st!=='mort'&&r.st!=='parti'):[];
  for(const c of L){const b=S.b.find(q=>q.id===c.b);if(!b){c.gone=1;continue}const bc=ctr(b),pad=chPad(b,c.pad);
    const près=r=>Math.hypot(r.x-bc.x,r.z-bc.y)<=CH.patrol+(c.st==='dock'?0:10);
    c.py=pad.y;if(c.st==='dock'){c.x=pad.x;c.y=pad.y;c.z=pad.z;c.ref-=dt;c.bank=(c.bank||0)*Math.max(0,1-dt*6);
      if(c.ref<=0){c.ref=1;if(c.fuel<=CH.fuel-CH.parCharbon&&b.chb>0){b.chb--;c.fuel+=CH.parCharbon}else if(c.ammo<=CH.tirs-CH.parObus&&b.ob>0){b.ob--;c.ammo+=CH.parObus}}
      if(c.fuel>=8&&c.ammo>=1&&vivants.some(près)){c.st='decol';try{tone(260,.5,'sawtooth',.018,520)}catch(e){}}continue}
    c.fuel=Math.max(0,c.fuel-dt);c.cd-=dt;
    // décollage : à la verticale, vite, puis il part en avant
    if(c.st==='decol'){c.y=Math.min(CH.alt,c.y+dt*CH.vz);c.sp=0;c.climb=1;if(c.y>=CH.alt-.3){c.st='vol';c.ph='approche'}continue}
    const dB=Math.hypot(c.x-bc.x,c.z-bc.y);
    if(c.st==='vol'){let r=c.tgt&&vivants.find(q=>q.id===c.tgt);if(!r||!près(r)){r=null;let bd=1e9;for(const q of vivants){if(!près(q))continue;const d=Math.hypot(q.x-c.x,q.z-c.z);if(d<bd){bd=d;r=q}}c.tgt=r&&r.id}
      if(!r||(c.ammo<1&&!c.rafale)||c.fuel<=dB/CH.v+3){c.st='retour';c.tgt=null}
      else{const d=Math.hypot(r.x-c.x,r.z-c.z),cap=Math.atan2(r.z-c.z,r.x-c.x),ecart=Math.abs((cap-c.yaw+Math.PI*3)%(Math.PI*2)-Math.PI);
        // passe de mitraillage : il fonce sur la cible en piquant, tire une rafale quand il l'a dans le nez, la dépasse
        // en remontant, s'éloigne un peu, puis fait demi-tour pour la passe suivante
        if(c.ph==='approche'){chVol(c,r.x,r.z,d<16?CH.altTir:CH.alt,CH.v,dt);
          if(d<=CH.range&&ecart<.45&&c.cd<=0&&c.ammo>=1&&!c.rafale){c.rafale=CH.rafale;c.cd=CH.rate;c.ammo--}
          if(d<2.5||(c.rafale===0&&d<CH.range*.6)){c.ph='degage';c.tph=CH.degage}}
        else{chVol(c,c.x+Math.cos(c.yaw)*10,c.z+Math.sin(c.yaw)*10,CH.alt,CH.v*1.1,dt);c.tph-=dt;if(c.tph<=0)c.ph='approche'}
        // la rafale : quelques balles à la suite, en traçantes, depuis les deux canons
        if(c.rafale>0){c.tr=(c.tr||0)-dt;if(c.tr<=0){c.tr=CH.cadRafale;c.rafale--;const ok=ecart<.6&&d<=CH.range+2&&Math.random()<CH.hit;
          const sd=c.rafale%2?1:-1,ox=-Math.sin(c.yaw)*.12*sd,oz=Math.cos(c.yaw)*.12*sd;
          (S.chfx||(S.chfx=[])).push({x0:c.x+Math.cos(c.yaw)*.4+ox,y0:c.y-.15,z0:c.z+Math.sin(c.yaw)*.4+oz,x1:r.x+(ok?(Math.random()-.5)*.4:(Math.random()-.5)*3),z1:r.z+(ok?(Math.random()-.5)*.4:(Math.random()-.5)*3),t:.09});
          try{tone(1500+Math.random()*200,.03,'square',.01,800)}catch(e){}
          if(ok){r.hp-=CH.dmg/CH.rafale0;r.hit=.25;if(r.hp<=0&&r.st!=='mort')sabMort(r)}}}}}
    if(c.st==='retour'){c.rafale=0;const dp=Math.hypot(c.x-pad.x,c.z-pad.z);
      // de loin : il revient à pleine vitesse ; à l'approche, il freine et se met en stationnaire au-dessus de l'aire, puis descend franchement
      if(dp>7)chVol(c,pad.x,pad.z,CH.alt,CH.v,dt);
      else{const v=Math.max(2,Math.min(CH.v,dp*2.2)),k=Math.min(1,v*dt/Math.max(dp,1e-3));c.x+=(pad.x-c.x)*k;c.z+=(pad.z-c.z)*k;c.sp=v;c.bank*=.9;
        const ya=-b.d*Math.PI/2;c.yaw+=((ya-c.yaw+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*3);
        const ty=dp<.8?pad.y:Math.max(pad.y+2,CH.alt*Math.min(1,dp/7));c.climb=Math.sign(ty-c.y);c.y+=Math.sign(ty-c.y)*Math.min(Math.abs(ty-c.y),dt*CH.vz)}
      if(dp<.08&&c.y<=pad.y+.02){c.st='dock';c.x=pad.x;c.z=pad.z;c.y=pad.y;c.yaw=-b.d*Math.PI/2;c.ref=.5;c.sp=0;c.climb=0}}}
  S.ch=L.filter(c=>!c.gone)}
// vol d'avion : virage au taux maximal (il trace des courbes, ne pivote pas sur place), vitesse qui monte et descend, altitude qui suit,
// roulis tiré du taux de virage (pour l'affichage)
function chVol(c,x,z,ty,v,dt){const cap=Math.atan2(z-c.z,x-c.x),dif=(cap-c.yaw+Math.PI*3)%(Math.PI*2)-Math.PI,tr=Math.max(-CH.vire*dt,Math.min(CH.vire*dt,dif));
  c.yaw+=tr;c.bank=(c.bank||0)+(Math.max(-.9,Math.min(.9,tr/dt*.45))-(c.bank||0))*Math.min(1,dt*5);
  const vv=Math.abs(dif)>1.6?v*.75:v;c.sp=(c.sp||0)+(vv-(c.sp||0))*Math.min(1,dt*2.5);c.x+=Math.cos(c.yaw)*c.sp*dt;c.z+=Math.sin(c.yaw)*c.sp*dt;
  const dy=ty-c.y;c.climb=Math.sign(dy)*Math.min(1,Math.abs(dy)/2);c.y+=Math.sign(dy)*Math.min(Math.abs(dy),dt*CH.vz)}
if(window.CHASSE){
  refugeStep=(f=>function(dt){f(dt);if(S.gh)chStep(dt)})(refugeStep);// fusee.js a déjà mis fuseeStep à la place de refugeStep
  newGame=(f=>function(){f();S.ch=[];S.chfx=[]})(newGame);
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    models(M,H){if(base.models)base.models(M,H);const{T,mat,box,cyl,slab,glow}=H;
      const conc=mat('#9a9890',{roughness:.95}),dark=mat('#2a2e33',{roughness:.6}),yel=mat('#e2ad2b',{roughness:.5}),wall=mat('#d3d6d4',{roughness:.6,metalness:.12}),
        blue=mat('#2f5f86',{roughness:.5,metalness:.3}),stl=mat('#8a939b',{roughness:.42,metalness:.6}),org=mat('#d8682a',{roughness:.55});
      // la base : dalle, deux aires rondes marquées, abri bas à l'arrière, cuve de carburant et caisses de munitions aux entrées
      const bl=M.nid;// déjà branché sur le modèle Blender par modeles3d.js (chargé avant) : on garde le code pour la touche M
      const code=(g,b)=>{const B=.16;slab(g,4,4,conc);
        for(const x of[-.95,.95]){cyl(.82,.05,x,B,.45,dark,g,28);cyl(.86,.03,x,B,.45,yel,g,28);cyl(.74,.06,x,B,.45,dark,g,28);box(.5,.065,.08,x,B,.45,yel,g);box(.08,.065,.42,x-.2,B,.45,yel,g);box(.08,.065,.42,x+.2,B,.45,yel,g)}
        box(3.4,1.0,.9,0,B,-1.35,wall,g);box(3.5,.14,1.0,0,B+1.0,-1.35,blue,g);box(.9,.75,.05,-.9,B+.05,-.88,dark,g);box(.9,.75,.05,.9,B+.05,-.88,dark,g);
        cyl(.32,.9,1.55,B,1.5,org,g,16);cyl(.34,.06,1.55,B+.9,1.5,stl,g,16);for(let i=0;i<2;i++)box(.45,.3,.35,-1.5+i*.5,B,1.55,mat('#5a6650',{roughness:.6}),g);
        cyl(.05,1.6,-1.6,B+1.1,-1.35,stl,g,6);glow(g,-1.6,B+2.75,-1.35,.5,0xff5040);return{}};
      M.nid=bl?(g,b)=>B3D.on&&!b.vueCode?bl(g,b):code(g,b):code;
      this.mkCh=()=>{const g=new T.Group(),wh=mat('#e8e6df',{roughness:.45,metalness:.1});
        box(1.3,.26,.36,0,-.13,0,wh,g);box(.38,.16,.28,.28,.1,0,mat('#3a6f95',{roughness:.2,metalness:.5}),g);box(.42,.05,1.7,-.12,-.02,0,wh,g);
        box(.26,.32,.05,-.55,.1,0,org,g);box(.22,.04,.7,-.55,.0,0,wh,g);box(.12,.06,1.72,-.12,.03,0,org,g);
        const R=[];for(const z of[-.92,.92]){cyl(.3,.14,-.12,-.08,z,dark,g,18);const r=box(.5,.02,.06,-.12,0,z,stl,g);R.push(r)}
        const lg=glow(g,-.68,-.02,0,.45,0x9ae6ff);g.traverse(o=>{if(o.isMesh)o.castShadow=true});
        // le modèle Blender (semifutur.chasseur) prend la place et la taille des pièces écrites en code ; ses soufflantes tournent
        if(window.B3D&&B3D.sc&&B3D.sc.chasseur&&typeof B3DM!=='undefined'){const sc=B3DM.unite('chasseur',g,g,[lg]);const H=[];sc.traverse(n=>{if(/^Helice/.test(n.name))H.push(n)});if(H.length)return{g,R:H,lg,b3:1}}
        return{g,R,lg}}},
    init(o){if(base.init)base.init(o);this.T=o.T;this.sc=o.scene;this.P=[];this.tr=[];this.stk=new Map();this.stkTx={}},
    draw(dt,t,o){if(base.draw)base.draw(dt,t,o);if(!window.CHASSE||!this.mkCh)return;const T=this.T;let i=0;
      for(const c of S.ch||[]){const p=this.P[i]||(this.P[i]=(()=>{const q=this.mkCh();this.sc.add(q.g);return q})());i++;p.g.visible=true;
        const vol=c.st!=='dock';/* 16/12 : flottement et tangage s'estompent près du sol (avant, ils revenaient d'un coup à zéro au contact : petit recul) */const hs=Math.max(0,Math.min(1,(c.y-(c.py||0))/1.2)),tp=vol?((c.climb||0)*.18*Math.min(1,(c.sp||0)/6)-Math.min(1,(c.sp||0)/CH.v)*.1)*hs:0;c.vp=(c.vp||0)+(tp-(c.vp||0))*Math.min(1,dt*5);p.g.position.set(c.x,c.y+(vol&&(c.sp||0)<4?Math.sin(t*2+i)*.08*hs:0),c.z);p.g.rotation.order='YZX';p.g.rotation.y=-c.yaw;p.g.rotation.x=c.bank||0;// virage à droite (yaw qui croît) : l'aile droite (+z) s'abaisse, vers le centre du cercle
        p.g.rotation.z=c.vp;
        p.R.forEach((r,k)=>r.rotation.y=vol?t*40+k:k*.6);p.lg.visible=vol;p.lg.material.opacity=.5+.3*Math.sin(t*30)}
      for(;i<this.P.length;i++)this.P[i].g.visible=false;
      // 15/12 : sur la trappe du toit de l'aire de stockage (modèle Blender : 1,6 × 1,2 à 1,53 de haut, décalée de 0,3 vers -x), l'image de ce qu'elle contient
      {const tex=r=>this.stkTx[r]||(this.stkTx[r]=(()=>{const c=document.createElement('canvas');c.width=160;c.height=120;const x=c.getContext('2d');
          x.fillStyle='#1d2228';x.fillRect(0,0,160,120);x.strokeStyle='#5fd4ff';x.lineWidth=5;x.strokeRect(5,5,150,110);iconRes(x,r,80,60,38);
          const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t})());
        const vus=new Set();
        for(const b of S.b){if(b.k!=='stock')continue;vus.add(b.id);let q=this.stk.get(b.id);
          if(!q){const g=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(1.5,1.1),new T.MeshBasicMaterial({toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.set(-.3,1.545,0);g.add(m);this.sc.add(g);q={g,m,r:null};this.stk.set(b.id,q)}
          const on=!!(window.B3D&&B3D.on&&b.res&&b.n>0);q.g.visible=on;if(!on)continue;
          const c=ctr(b);q.g.position.set(c.x,0,c.y);q.g.rotation.y=-b.d*Math.PI/2;if(q.r!==b.res){q.r=b.res;q.m.material.map=tex(b.res);q.m.material.needsUpdate=true}}
        for(const[id,q]of this.stk)if(!vus.has(id)){this.sc.remove(q.g);this.stk.delete(id)}}
      // rayon de patrouille (cercle bleu ciel) : celui de la base qu'on va poser suit le curseur ; ceux des bases posées, au survol ou à la sélection
      if(!this.rRG){this.rRG=new T.RingGeometry(CH.patrol-.6,CH.patrol,160).rotateX(-Math.PI/2);this.rDG=new T.CircleGeometry(CH.patrol,120).rotateX(-Math.PI/2);
        this.rRM=new T.MeshBasicMaterial({color:0x7fd8ff,transparent:true,opacity:.8,depthWrite:false,fog:false,toneMapped:false});this.rDM=new T.MeshBasicMaterial({color:0x7fd8ff,transparent:true,opacity:.05,depthWrite:false,fog:false,toneMapped:false});this.rP=[]}
      {const nid=q=>q&&q.k==='nid',show=S.view==='3d'&&(S.tool==='nid'||nid(S.hovB)||nid(S.sel)),pts=[];
        if(show){for(const b of S.b)if(b.k==='nid'){const c=ctr(b);pts.push([c.x,c.y])}if(S.tool==='nid'&&S.hover){const[fw,fh]=dims('nid',S.rot||0);pts.push([S.hover.x+fw/2,S.hover.y+fh/2])}}
        let ri=0;for(const[x,y]of pts){const p=this.rP[ri]||(this.rP[ri]=(()=>{const a=new T.Mesh(this.rRG,this.rRM),b=new T.Mesh(this.rDG,this.rDM);a.renderOrder=3;b.renderOrder=2;this.sc.add(a,b);return{a,b}})());ri++;
          p.a.visible=p.b.visible=true;p.a.position.set(x,.2,y);p.b.position.set(x,.14,y)}
        for(;ri<this.rP.length;ri++)this.rP[ri].a.visible=this.rP[ri].b.visible=false;this.rRM.opacity=.6+.2*Math.sin(t*3)}
      // traçantes : un trait jaune très bref
      let j=0;for(const f of S.chfx||[]){f.t-=dt;if(f.t<=0)continue;const m=this.tr[j]||(this.tr[j]=(()=>{const l=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xffe27a,transparent:true,fog:false,toneMapped:false}));this.sc.add(l);return l})());j++;
        const a=m.geometry.attributes.position;a.setXYZ(0,f.x0,f.y0,f.z0);a.setXYZ(1,f.x1,hAt(f.x1,f.z1)+.6,f.z1);a.needsUpdate=true;m.visible=true;m.material.opacity=Math.min(1,f.t*9)}
      for(;j<this.tr.length;j++)this.tr[j].visible=false;if(S.chfx)S.chfx=S.chfx.filter(f=>f.t>0)}})}
