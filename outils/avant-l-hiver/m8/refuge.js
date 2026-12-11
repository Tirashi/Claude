/* ---------- Avant l'hiver, maquette 11 : le Refuge, l'hiver et les raids (chargé après style.js, avant ui.js) ----------
   Le village est remplacé par un seul bâtiment, le Refuge, chauffé au charbon de l'entrepôt central. L'hiver ralentit
   les foreuses ; à l'automne, des drones viennent voler les réserves (charbon d'abord) ; les canons, nourris de lingots,
   les abattent. Chaleur à zéro = partie perdue ; hiver tenu = des survivants arrivent. */
const HEATR=[.15,.06,.3,.8];// charbon brûlé par habitant et par minute, selon la saison
const CANON={cap:30,per:3,range:26,rate:.8,hit:.75};// obus en réserve, obus par lingot, portée (cases), cadence (s), chance de toucher
const DRONE={v:10,alt:11,low:4.2,loot:8,hp:3};
if(REF){
  K.refuge={nom:'Le Refuge',w:12,h:9,cost:{},desc:'La ville fortifiée des derniers humains. Un seul besoin : la chaleur. Elle brûle le charbon de l\'entrepôt central (conduite enterrée), beaucoup plus l\'hiver. Si la chaleur tombe à zéro, la partie est perdue.'};
  K.canon={nom:'Canon de défense',court:'Canon',w:3,h:3,cost:{bois:6,lingot:6},in:[[2,1]],desc:'Abat les drones à portée (26 cases). Il tire des obus : chaque lingot de fer qui entre par sa trappe en fait 3. Sans lingots, il se tait.'};
  for(const k of['fishery','zone','market']){const i=TOOLS.findIndex(t=>t.k===k);if(i>=0)TOOLS.splice(i,1)}
  TOOLS.splice(TOOLS.findIndex(t=>t.k==='rm'),0,{k:'canon',key:'K'});
  CATS.find(c=>c.id==='ext').ks=['drill','saw'];
  Object.assign(CATS.find(c=>c.id==='vil'),{id:'def',nom:'Défense',ico:'canon',ks:['canon']});
  ICON.canon='<circle cx="9" cy="15" r="5"/><path d="M12 12l9-7M4 21h10"/>';
  ICON.refuge='<path d="M3 21V10l9-6 9 6v11z"/><path d="M9 21v-6h6v6"/>';
  LBL.refuge='REFUGE';LBL.canon='CANON';
}
function refInit(){if(!S.ref){S.ref={pop:40,heat:100,use:0,cold:false,saved:0};S.drones=[];S.fxq=[];S.sig=0;S.raid=null;S.vole={};S.abattus=0;S.over=false}}
const durR=m=>m>=90?'longtemps':m*60<90?Math.round(m*60)+' s':String(+m.toFixed(1)).replace('.',',')+' min';// la saison ne dure que 1 min 30
const sigNiv=v=>v<16?'faible':v<30?'moyenne':v<45?'forte':'très forte';
const raidSize=()=>Math.min(24,3+Math.round(S.sig/6)+3*S.year);
// changement de saison (appelé par step)
function refugeSeason(s,si){refInit();if(S.seasonLast<0)return;
  if(s===0){S.ref.pop+=12;S.ref.saved++;toast('Le printemps ! Un bateau de survivants accoste : +12 habitants ('+S.ref.pop+' au Refuge). Il faudra plus de chaleur l\'hiver prochain.','ok');sfx('plan')}
  else if(s===1)toast('L\'été : tout tourne à fond… mais chaque cheminée fait monter la signature que repèrent les robots.','ok');
  else if(s===2){const n=raidSize();S.raid={t:40,n,ph:'annonce',tot:n,abat:0,vole:{}};
    toast('L\'automne. Radar : '+n+' drones en approche, arrivée dans 40 s. Ils viennent voler les réserves de l\'entrepôt (charbon d\'abord) : un canon (K), nourri de lingots, les abat.','warn');
    if(typeof tone==='function'){tone(880,.18,'square',.05);tone(660,.18,'square',.05,null,.25);tone(880,.18,'square',.05,null,.5)}}
  else if(s===3)toast('L\'hiver : les foreuses tournent 40 % moins vite et le Refuge brûle '+nf(+(S.ref.pop*HEATR[3]).toFixed(1))+' charbon par minute.','warn')}
function refugeStep(dt,s){refInit();const R=S.ref;
  // chauffage : le charbon de l'entrepôt
  R.use=R.pop*HEATR[s];const q=R.use/60*dt,got=Math.min(q,Math.max(0,S.st.charbon));S.st.charbon-=got;cnt(S.fl.c,'charbon',got);
  if(got>=q-1e-9)R.heat=Math.min(100,R.heat+dt*8);else R.heat-=dt*(1-got/q)*Math.max(.6,R.use/32)*100/45;
  if(R.heat<35&&!R.cold){R.cold=true;toast('On a froid au Refuge ! Il faut du charbon à l\'entrepôt central.','warn')}if(R.heat>60)R.cold=false;
  if(R.heat<=0){R.heat=0;S.over=true;S.paused=true;if(typeof refugeLost==='function')refugeLost();return}
  // signature : ce que l'usine trahit (fumées, machines, courant)
  let sg=S.pw.sup/5;for(const b of S.b)if(b.work)sg+={drill:1.5,smelter:2.5,gen:3,saw:1,wire:2,press:2,asm:2}[b.k]||0;S.sig+=(sg-S.sig)*Math.min(1,dt*.5);
  // le raid
  const rd=S.raid;if(rd){if(rd.ph==='annonce'){rd.t-=dt;if(rd.t<=0){rd.ph='vol';for(let i=0;i<rd.n;i++)S.drones.push(newDrone(i))}}
    else if(rd.ph==='vol'){droneStep(dt);if(!S.drones.length)raidFin()}}
  canonStep(dt)}
function newDrone(i){const sx=30*ECH+Math.random()*90*ECH,sz=H+30*ECH+Math.random()*20;
  const cibles=S.b.filter(b=>b.k==='depot'||b.k==='stock'&&b.n>0),c=cibles[Math.random()<.7?0:(Math.random()*cibles.length)|0]||cibles[0],cc=ctr(c);
  return{id:++S.nid,x:sx,z:sz,y:DRONE.alt,sx,sz,hp:DRONE.hp,st:'vol',wait:i*1.5,tgt:c.id,tx:cc.x+(Math.random()-.5)*c.fw*.6,tz:cc.y+(Math.random()-.5)*c.fh*.6,t:0,loot:null,vy:0}}
function droneStep(dt){for(const d of S.drones){if(d.wait>0){d.wait-=dt;continue}d.t+=dt;
    if(d.st==='vol'||d.st==='repart'){const gx=d.st==='vol'?d.tx:d.sx,gz=d.st==='vol'?d.tz:d.sz,dx=gx-d.x,dz=gz-d.z,L=Math.hypot(dx,dz),v=DRONE.v*dt;
      d.y+=(DRONE.alt-d.y)*Math.min(1,dt*1.5);
      if(L<=v){d.x=gx;d.z=gz;if(d.st==='vol'){d.st='descend';d.t=0}else{d.st='parti';if(d.loot)cnt(S.raid.vole,d.loot.r,d.loot.n)}}else{d.x+=dx/L*v;d.z+=dz/L*v}}
    else if(d.st==='descend'){d.y=Math.max(DRONE.low,d.y-dt*6);if(d.y<=DRONE.low){d.st='pille';d.t=0}}
    else if(d.st==='pille'){if(d.t>=3){const b=S.b.find(b=>b.id===d.tgt);d.loot=vol(b);d.st='repart';d.t=0}}
    else if(d.st==='chute'){d.vy-=dt*14;d.y+=d.vy*dt;if(d.y<=.3){d.st='fini';S.fxq.push({k:'boom',x:d.x,y:.5,z:d.z})}}}
  S.drones=S.drones.filter(d=>d.st!=='parti'&&d.st!=='fini')}
// ce qu'un drone emporte : du charbon d'abord (sans chauffage, l'hiver tue), puis des lingots, puis du bois
function vol(b){if(!b)return null;if(b.k==='stock'){if(!b.n)return null;const n=Math.min(DRONE.loot,b.n);b.n-=n;const r=b.res;if(!b.n)b.res=null;return{r,n}}
  for(const r of['charbon','lingot','bois','lcuivre','plaque','fil']){const n=Math.min(DRONE.loot,Math.floor(S.st[r]));if(n>0){S.st[r]-=n;return{r,n}}}return null}
function abattu(d){d.st='chute';d.vy=0;S.raid.abat++;S.abattus++;S.fxq.push({k:'boom',x:d.x,y:d.y,z:d.z});
  if(d.loot){S.st[d.loot.r]+=d.loot.n;d.loot=null}// les caisses retombent : on les récupère
  if(typeof thud==='function'){thud(1.4);tone(110,.35,'sawtooth',.05,40)}}
function raidFin(){const rd=S.raid,v=Object.entries(rd.vole).filter(([,n])=>n>0);
  toast('Raid terminé : '+rd.abat+' drone'+(rd.abat>1?'s':'')+' abattu'+(rd.abat>1?'s':'')+' sur '+rd.tot+'. '+(v.length?'Volé : '+v.map(([r,n])=>n+' '+rn(r)).join(', ')+'.':'Rien n\'a été volé !'),v.length?'warn':'ok');
  for(const[r,n]of v)cnt(S.vole,r,n);S.raid=null}
function canonStep(dt){for(const b of S.b){if(b.k!=='canon')continue;b.cd-=dt;b.work=false;const c=ctr(b);let best=null,bd=CANON.range;
    for(const d of S.drones){if(d.wait>0||d.st==='chute'||d.st==='parti'||d.st==='fini')continue;const L=Math.hypot(d.x-c.x,d.z-c.y);if(L<bd){bd=L;best=d}}
    b.tgt=best?best.id:null;if(!best)continue;b.yaw=Math.atan2(best.z-c.y,best.x-c.x);b.pitch=Math.atan2(best.y-2,bd);
    if(b.ammo<1)continue;b.work=true;if(b.cd>0)continue;b.cd=CANON.rate;b.ammo--;b.fire=performance.now();const hit=Math.random()<CANON.hit;
    S.fxq.push({k:'tir',x0:c.x,z0:c.y,x:best.x+(hit?0:(Math.random()-.5)*4),y:best.y+(hit?0:2),z:best.z+(hit?0:(Math.random()-.5)*4)});if(typeof tone==='function')tone(200,.06,'square',.035,90);
    if(hit&&--best.hp<=0)abattu(best)}}

/* ---- interface ---- */
function refugeHud(s){const R=S.ref;if(!R)return'';const w=R.pop*HEATR[3],tw=S.st.charbon/w,rd=S.raid;
  const raid=rd?rd.ph==='annonce'?`<div class="bad">Raid<b>dans ${Math.ceil(rd.t)} s</b>${rd.n} drones</div>`:`<div class="bad">Raid<b>${S.drones.filter(d=>d.st!=='chute').length} drones</b>${rd.abat} abattus</div>`
    :`<div>Prochain raid<b>${s===2?'—':'automne'}</b>≈ ${raidSize()} drones</div>`;
  return`<i>Refuge<small>chaleur</small></i><div class="${R.heat<35?'bad':R.heat<70?'warn':''}">Chaleur<b>${Math.round(R.heat)} %</b>${R.use?nf(+R.use.toFixed(1))+' charbon / min':''}</div>`+
    `<div class="${s<3&&tw<1.5?'warn':''}" title="Charbon à l'entrepôt central : la réserve qui chauffe le Refuge">Réserve<b>${Math.floor(S.st.charbon)} charbon</b>${s===3?'tient '+durR(S.st.charbon/Math.max(.1,R.use)):'l\'hiver : tient '+durR(tw)}</div>`+
    `<div>Habitants<b>${R.pop}</b>${R.saved?R.saved+' hiver'+(R.saved>1?'s':'')+' tenu'+(R.saved>1?'s':''):'premier hiver'}</div>`+
    `<div class="${S.sig>=30?'warn':''}" title="Ce que l'usine trahit aux robots : fumées, machines, courant. Plus elle est forte, plus les raids sont gros.">Signature<b>${Math.round(S.sig)}</b>${sigNiv(S.sig)}</div>`+raid}
const RINSP={
  refuge(b,L){const R=S.ref;return L('Habitants',R.pop)+L('Chaleur',Math.round(R.heat)+' %',R.heat<35?'bad':'ok')+L('Brûle ('+SAISONS[S.season].toLowerCase()+')',nf(+R.use.toFixed(1))+' charbon / min')+
    L('Brûlera l\'hiver',nf(+(R.pop*HEATR[3]).toFixed(1))+' charbon / min')+L('Réserve (entrepôt)',Math.floor(S.st.charbon)+' charbon',S.st.charbon<1?'bad':'ok')+
    `<div class="tip">Chaque hiver tenu, des survivants arrivent au printemps : la consommation monte. Dans le vrai jeu, ils font tourner les laboratoires.</div>`},
  canon(b,L){const t=b.tgt&&S.drones.find(d=>d.id===b.tgt);return L('Obus',Math.floor(b.ammo)+' / '+CANON.cap,b.ammo<1?'bad':'ok')+L('Portée',CANON.range+' cases')+L('Cadence','1 tir / '+nf(CANON.rate)+' s')+
    `<div class="st ${t?b.ammo>=1?'ok':'bad':''}">${t?b.ammo>=1?'Fait feu !':'Une cible, mais plus d\'obus !':'Veille'}</div><div class="tip">Amène-lui une ligne de lingots de fer (un séparateur sur la sortie de la fonderie, par exemple) : 1 lingot = ${CANON.per} obus.</div>`},
  depot(b,L){return RES.filter(r=>r!=='poisson').map(r=>L(RN[r],Math.floor(S.st[r]))).join('')+`<div class="tip">Le charbon d'ici chauffe le <b>Refuge</b>. C'est la cible des drones à l'automne : place des canons à côté.</div>`}};
function refugeIntro(){S.modal='intro';modal(`<h2>Avant l'hiver · maquette 11 : une année en accéléré</h2>
  <p>Pour sentir le rythme de la boucle retenue. Une saison dure <b>1 min 30</b> (le jeu en aurait 8 à 10) ; les vitesses ×2 et ×4 en haut à droite.</p>
  <p><b>Le Refuge</b> (à gauche de l'entrepôt) remplace le village : un seul besoin, <b>la chaleur</b>. Il brûle le charbon de l'<b>entrepôt central</b>, un peu au printemps, beaucoup en automne, énormément l'hiver. Chaleur à zéro : la partie est perdue. Hiver tenu : des survivants arrivent au printemps… et il faudra plus de charbon.</p>
  <p><b>L'hiver</b> ralentit les foreuses de 40 % : il faut avoir rempli la réserve avant.</p>
  <p><b>À l'automne, un raid</b> : des drones viennent voler les réserves de l'entrepôt, le charbon d'abord. Le <b>canon</b> (touche K, catégorie Défense) les abat s'il a des obus : amène-lui des lingots de fer par tapis. Plus ton usine fume et consomme (la <b>signature</b>), plus le raid est gros. Dans le jeu, il n'y aurait pas de raid la première année.</p>
  <p>Les livraisons au port restent là pour débloquer le cuivre, en attendant les laboratoires. Plus de pêche ni de marché.</p>
  <p>Pour commencer : touche <b>1</b>, puis trace des tapis le long des chevrons jaunes pour amener le charbon de la deuxième foreuse à l'entrepôt.</p>
  <div class="acts"><button class="on" id="go">Commencer</button></div>`);$('#go').onclick=()=>{audioInit();closeModal();S.paused=false}}
function refugeLost(){S.modal='perdu';const v=Object.entries(S.vole).filter(([,n])=>n>0);
  modal(`<h2>Le Refuge a gelé</h2><p>Plus de charbon à l'entrepôt : la chaleur est tombée à zéro en ${SAISONS[S.season].toLowerCase()} de l'an ${S.year+1}.</p>
  <p>${S.ref.saved} hiver${S.ref.saved>1?'s':''} tenu${S.ref.saved>1?'s':''} · ${S.ref.pop} habitants · ${S.abattus} drones abattus${v.length?' · volé en tout : '+v.map(([r,n])=>n+' '+rn(r)).join(', '):''}.</p>
  <div class="acts"><button class="on" id="again">Recommencer</button></div>`);$('#again').onclick=()=>location.reload()}

/* ---- 3D : le Refuge, le canon, les drones, les tirs (s'ajoutent aux crochets du style, d'où le chargement après style.js) ---- */
const REFHOOK={
  models(MODEL,H){const{T,M,mat,add,box,tbox,cyl,beam,lamp,crate,winX,vent,roof2,gable}=H;
    // le Refuge : un mur d'enceinte en béton percé d'une porte, trois longues maisons, une halle et sa chaufferie qui fume
    MODEL.refuge=(g,b)=>{const B=.16,cz=mat('#8d8a82',{roughness:.95}),win=mat('#ffd27a',{emissive:'#ffb347',emissiveIntensity:.9,roughness:.5});
      box(11.9,.16,8.9,0,0,0,mat('#77756d',{roughness:.95}),g);
      const wall=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),m=box(L,1.5,.3,(x0+x1)/2,B,(z0+z1)/2,cz,g);m.rotation.y=-Math.atan2(z1-z0,x1-x0);for(let i=.6;i<L;i+=1.2){const t=i/L;box(.32,.35,.32,x0+(x1-x0)*t,B+1.5,z0+(z1-z0)*t,cz,g)}};
      wall(-5.8,-4.3,5.8,-4.3);wall(-5.8,4.3,-1,4.3);wall(1,4.3,5.8,4.3);wall(-5.8,-4.3,-5.8,4.3);wall(5.8,-4.3,5.8,4.3);
      [[-5.8,-4.3],[5.8,-4.3],[-5.8,4.3],[5.8,4.3]].forEach(([x,z])=>{tbox(1,2.6,1,x,B,z,cz,g,1);box(1.2,.2,1.2,x,B+2.6,z,M.concD,g)});
      box(2,.12,.5,0,B+1.9,4.3,M.steelD,g);[-1,1].forEach(x=>box(.2,2,.2,x,B,4.3,M.steelD,g));
      const W=[];
      [[-3.6,-2.2],[-3.6,.6]].forEach(([x,z])=>{tbox(3.6,1.9,2,x,B,z,M.wood,g,2);roof2(g,x-1.9,x+1.9,z-1.1,z+1.1,B+1.9,B+2.7);gable(g,x-1.9,z-1.1,z+1.1,B+1.9,B+2.7,M.wood);gable(g,x+1.9,z-1.1,z+1.1,B+1.9,B+2.7,M.wood);
        [-1.1,0,1.1].forEach(dx=>W.push(box(.45,.45,.06,x+dx,B+.9,z+1.02,win,g)))});
      // la halle commune et la chaufferie
      tbox(4.2,2.8,3.2,2.4,B,-1.4,M.cladL,g,3);roof2(g,.3,4.5,-3.1,.3,B+2.8,B+3.8);gable(g,.3,-3.1,.3,B+2.8,B+3.8,M.cladL);gable(g,4.5,-3.1,.3,B+2.8,B+3.8,M.cladL);
      [1.4,2.4,3.4].forEach(x=>W.push(box(.55,.7,.06,x,B+1.3,.22,win,g)));box(.9,1.8,.08,2.4,B,.24,M.door,g);
      tbox(1.6,2,1.6,4.6,B,1.9,M.concD,g,1);cyl(.32,4.6,4.6,B+2,1.9,M.steelD,g,12);cyl(.4,.2,4.6,B+6.6,1.9,M.dark,g,12);
      const coal=add(new T.ConeGeometry(.9,.8,10),mat('#25282d',{roughness:.9,flatShading:true}),3.2,B+.35,2.6,g);coal.userData.dyn=1;
      crate(g,-1.3,B,2.8,.8,.6,.8,M.blue);crate(g,-.4,B,3.1,.7,.5,.7);lamp(g,-.2,1.8,3.2);lamp(g,3.6,-3.6,3.2);
      // petit jardin et mât du drapeau
      box(1.6,.1,1.2,-.6,B,-3.1,mat('#5d7a3a',{roughness:1}),g);cyl(.05,4.6,-1.6,B,2.2,M.steelD,g,6);const fl=box(1,.6,.03,-1.1,B+4.1,2.2,mat('#d8c27a',{roughness:.8,side:2}),g);
      return{anim(dt,t){const h=S.ref?S.ref.heat/100:1;win.emissiveIntensity=.15+.9*h;win.color.setRGB(.55+.45*h,.6+.22*h,.75-.27*h);coal.visible=S.st.charbon>=1;fl.rotation.y=Math.sin(t*1.7)*.25},
        em:[{p:[4.6,B+6.8,1.9],rate:.9,s0:.5,s1:2.2,vy:1.2,life:4,heat:1},{p:[-3.6,B+2.9,-2.2],rate:.25,s0:.3,s1:1,vy:.8,life:2.5,heat:1}]}};
    // le canon : sacs de sable en couronne, socle, tourelle qui suit sa cible, caisse d'obus
    MODEL.canon=(g,b)=>{const B=.16,sand=mat('#b9a77f',{roughness:1,flatShading:true});box(2.9,.16,2.9,0,0,0,M.concD,g);
      for(let i=0;i<14;i++){const a=i/14*Math.PI*2;if(Math.abs(Math.cos(a)+1)<.25)continue;const s=box(.62,.34,.36,Math.cos(a)*1.2,B,Math.sin(a)*1.2,sand,g);s.rotation.y=-a+Math.PI/2}
      cyl(.6,.5,0,B,0,M.steelD,g,14);const tur=new T.Group();tur.position.set(0,B+.5,0);tur.userData.dyn=1;g.add(tur);
      box(1,.55,.9,0,0,0,mat('#5c6b52',{roughness:.7,metalness:.3}),tur);box(.6,.5,.06,-.1,.1,.46,M.dark,tur);
      const gun=new T.Group();gun.position.set(.3,.35,0);tur.add(gun);const br=cyl(.11,2,0,0,0,M.dark,gun,10);br.rotation.z=-Math.PI/2;br.position.set(1,0,0);
      const fl=add(new T.SphereGeometry(.32,8,6),new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.9}),2.1,0,0,gun,false);fl.visible=false;
      crate(g,-1.05,B,.0,.6,.4,.5,mat('#6b5a35',{roughness:.8}));const shells=[];for(let i=0;i<5;i++){const sh=cyl(.07,.3,-1.25+i*.1,B+.4,0,M.yellow,g,6);sh.userData.dyn=1;shells.push(sh)}
      return{anim(dt,t){const ly=-(b.yaw||0)-(-b.d*Math.PI/2);tur.rotation.y+=((ly-tur.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*8);
        gun.rotation.z=Math.max(0,Math.min(1.1,b.pitch||.15));const f=(performance.now()-(b.fire||0))/1000;fl.visible=f<.07;gun.position.x=.3-Math.max(0,.18-f)*1.2;
        shells.forEach((s,i)=>s.visible=i<Math.ceil(b.ammo/CANON.cap*5))}}}},
  init(o){this.T=o.T;this.scene=o.scene},
  draw(dt,t,o){const T=this.T,sc=this.scene;if(!S.drones)return;
    if(!this.pool){this.pool=[];this.tr=[];this.bo=[];
      this.dm=new T.MeshStandardMaterial({color:0x16181c,roughness:.45,metalness:.3});this.rm=new T.MeshBasicMaterial({color:0x22262c,transparent:true,opacity:.45});this.em=new T.MeshBasicMaterial({color:0xff2a1f});
      this.cm=new T.MeshStandardMaterial({color:0x8a6a3c,roughness:.8});this.lm=new T.LineBasicMaterial({color:0xffe08a,transparent:true});this.fm=new T.MeshBasicMaterial({color:0xffa040,transparent:true,depthWrite:false})}
    const mk=()=>{const g=new T.Group();const body=new T.Mesh(new T.BoxGeometry(1.4,.45,1.4),this.dm);body.castShadow=true;g.add(body);
      const R=[];[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,c])=>{const arm=new T.Mesh(new T.BoxGeometry(1.5,.1,.14),this.dm);arm.position.set(a*.55,.1,c*.55);arm.rotation.y=Math.atan2(c,a)*-1;g.add(arm);
        const r=new T.Mesh(new T.CylinderGeometry(.62,.62,.03,16),this.rm);r.position.set(a*1.05,.28,c*1.05);g.add(r);R.push(r)});
      const eye=new T.Mesh(new T.SphereGeometry(.22,10,8),this.em);eye.position.set(.72,0,0);g.add(eye);const band=new T.Mesh(new T.BoxGeometry(1.44,.08,1.44),this.em);band.position.y=-.1;g.add(band);
      const box=new T.Mesh(new T.BoxGeometry(.8,.6,.8),this.cm);box.position.y=-.9;box.castShadow=true;g.add(box);g.scale.setScalar(1.5);sc.add(g);return{g,R,box}};
    let i=0;for(const d of S.drones){if(d.wait>0)continue;const p=this.pool[i]||(this.pool[i]=mk());i++;p.g.visible=true;p.g.position.set(d.x,d.y,d.z);
      const tx=d.st==='repart'?d.sx:d.tx,tz=d.st==='repart'?d.sz:d.tz;p.g.rotation.y=-Math.atan2(tz-d.z,tx-d.x);p.g.rotation.z=d.st==='chute'?t*6:d.st==='vol'||d.st==='repart'?-.12:0;
      p.R.forEach((r,k)=>r.rotation.y=t*40+k);p.box.visible=!!d.loot}
    for(;i<this.pool.length;i++)this.pool[i].g.visible=false;
    // tirs (traçantes) et explosions
    for(const f of S.fxq.splice(0)){if(f.k==='tir'){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([f.x0,2.6,f.z0,f.x,f.y,f.z],3));const l=new T.Line(geo,this.lm.clone());sc.add(l);this.tr.push({o:l,a:.18})}
      else{const m=new T.Mesh(new T.SphereGeometry(1,12,8),this.fm.clone());m.position.set(f.x,f.y,f.z);sc.add(m);this.bo.push({o:m,a:0});if(o.burst)for(let k=0;k<5;k++)o.burst(f.x+(Math.random()-.5)*2,f.y,f.z+(Math.random()-.5)*2)}}
    this.tr=this.tr.filter(x=>{x.a-=dt;x.o.material.opacity=Math.max(0,x.a/.18);if(x.a<=0){sc.remove(x.o);x.o.geometry.dispose();return false}return true});
    this.bo=this.bo.filter(x=>{x.a+=dt;const k=x.a/.6;x.o.scale.setScalar(.5+k*3.5);x.o.material.opacity=Math.max(0,1-k);if(k>=1){sc.remove(x.o);x.o.geometry.dispose();return false}return true})}};
if(REF){const base=window.R3HOOK||{},me=REFHOOK;window.AH_REF=me;// window.AH_REF : pour les essais
  window.R3HOOK=Object.assign({},base,{
  models(M,H){if(base.models)base.models(M,H);me.models(M,H)},init(o){if(base.init)base.init(o);me.init(o)},draw(dt,t,o){if(base.draw)base.draw(dt,t,o);me.draw(dt,t,o)}})}
