/* ---------- Avant l'hiver, maquette 11 : le Refuge, l'hiver et les raids (chargé après style.js, avant ui.js) ----------
   Le village est remplacé par un seul bâtiment, le Refuge, chauffé au charbon de l'entrepôt central. L'hiver ralentit
   les foreuses ; à l'automne, des drones viennent voler les réserves (charbon d'abord) ; les canons, nourris de munitions fabriqués par l'assembleuse I,
   les abattent. Chaleur à zéro = partie perdue ; hiver tenu = des survivants arrivent. */
const HEATR=[.22,.1,.45,1.2];// charbon brûlé par habitant et par minute, selon la saison
const CANON={cap:20,range:26,rate:.8,hit:.75};// munitions en réserve, portée (cases), cadence (s), chance de toucher
const DRONE={v:10,alt:11,low:4.2,loot:8,hp:3};
// l'assembleuse I : une entrée, une sortie, une recette au choix (cad = objets sortis par minute)
const R1={obus:{nom:'Munitions',inp:{lingot:1},out:'obus',n:2,cad:20,txt:'1 lingot de fer → 2 munitions'},
  fil:{nom:'Fil de cuivre',inp:{lcuivre:1},out:'fil',n:2,cad:30,tech:'cuivre',txt:'1 lingot de cuivre → 2 fils'},
  plaque:{nom:'Plaques de fer',inp:{lingot:3},out:'plaque',n:2,cad:10,tech:'usinage',txt:'3 lingots de fer → 2 plaques'}};
if(REF){
  RES.push('obus');RN.obus='Munitions';RC.obus='Munitions';
  // premier équilibrage, façon Satisfactory : une foreuse (30 / min) nourrit deux fonderies (15 / min)
  K.drill.cad=30;K.drill.desc='Se pose sur un gisement (au moins la moitié de l\'empreinte) : 30 minerais / min, de quoi nourrir deux fonderies. Fer, charbon, puis cuivre avec le pack Cuivre.';
  K.refuge={nom:'Le Refuge',w:12,h:9,cost:{},desc:'La ville fortifiée des derniers humains. Un seul besoin : la chaleur. Elle brûle le charbon de l\'entrepôt central (conduite enterrée), beaucoup plus l\'hiver. Si la chaleur tombe à zéro, la partie est perdue.'};
  K.canon={nom:'Canon de défense',court:'Canon',w:3,h:3,cost:{bois:6,lingot:6},in:[[2,1]],out:[[0,1]],desc:'Abat les drones à portée (26 cases). Il tire des munitions, qu\'une assembleuse I fabrique et qu\'un tapis lui amène. Plein, il laisse passer les munitions par sa sortie : on enchaîne plusieurs canons sur une même ligne.'};
  K.asm1={nom:'Assembleuse I',court:'Assembleuse I',w:6,h:5,cost:{bois:6,lingot:8},kw:3,colon:1,in:[[2,2]],out:[[0,2]],desc:'Une entrée, une sortie, une recette au choix (dans sa fiche) : munitions, fil de cuivre (pack Cuivre) ou plaques de fer (pack Usinage). Remplace la tréfilerie et la presse.'};
  K.asm.nom='Assembleuse II';K.asm.court='Assembleuse II';
  for(const k of['fishery','zone','market','wire','press']){const i=TOOLS.findIndex(t=>t.k===k);if(i>=0)TOOLS.splice(i,1)}
  TOOLS.splice(TOOLS.findIndex(t=>t.k==='asm'),0,{k:'asm1',key:'7'});
  TOOLS.splice(TOOLS.findIndex(t=>t.k==='rm'),0,{k:'canon',key:'K'});
  CATS.find(c=>c.id==='ext').ks=['drill','saw'];CATS.find(c=>c.id==='usi').ks=['smelter','asm1','asm'];
  Object.assign(CATS.find(c=>c.id==='vil'),{id:'def',nom:'Défense',ico:'canon',ks:['canon']});
  ICON.canon='<circle cx="9" cy="15" r="5"/><path d="M12 12l9-7M4 21h10"/>';
  ICON.refuge='<path d="M3 21V10l9-6 9 6v11z"/><path d="M9 21v-6h6v6"/>';ICON.asm1=ICON.press;
  LBL.refuge='REFUGE';LBL.canon='CANON';LBL.asm1='ASSEMBLEUSE I';LBL.asm='ASSEMBLEUSE II';
  // choisir la recette d'une assembleuse I, dans sa fiche
  addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('[data-rec]');if(!t||!S.sel||S.sel.k!=='asm1')return;const r=t.dataset.rec,R=R1[r];
    if(R.tech&&!S.tech[R.tech]){toast('Cette recette se débloque avec le pack '+(R.tech==='cuivre'?'Cuivre':'Usinage')+'.','warn');return}
    const b=S.sel;if(b.rec===r)return;for(const q in b.inv)S.st[q]=(S.st[q]||0)+Math.floor(b.inv[q]);b.inv={};b.out=[];b.t=0;b.rec=r;S.rec1=r;S.ver++;sfx('pose')});
}
// tables de l'interface (recettes, approvisionnement) à l'heure de la maquette 11
function refugeRecs(RECS,SUPPLY,RECETTE){
  for(const x of RECS)if(x.by==='drill')x.rate=K.drill.cad;
  for(let i=RECS.length-1;i>=0;i--)if(['fishery','wire','press'].includes(RECS[i].by))RECS.splice(i,1);
  const j=RECS.findIndex(x=>x.by==='asm');
  RECS.splice(j,0,...['obus','fil','plaque'].map(r=>({r:R1[r].out,by:'asm1',inp:R1[r].inp,n:R1[r].n,rate:R1[r].cad,tech:R1[r].tech})));
  for(const r of['fer','cuivre','charbon'])SUPPLY[r][1]=K.drill.cad;SUPPLY.fil=['assembleuse I sur le fil',30];SUPPLY.plaque=['assembleuse I sur les plaques',10];SUPPLY.obus=['assembleuse I sur les munitions',20];
  RECETTE.asm1='selon la recette choisie'}
function refInit(){if(!S.ref){S.ref={pop:40,heat:100,use:0,cold:false,saved:0};S.drones=[];S.fxq=[];S.sig=0;S.raid=null;S.vole={};S.abattus=0;S.over=false}}
const durR=m=>m>=90?'longtemps':m*60<90?Math.round(m*60)+' s':String(+m.toFixed(1)).replace('.',',')+' min';// la saison ne dure que 1 min 30
const sigNiv=v=>v<16?'faible':v<30?'moyenne':v<45?'forte':'très forte';
const raidSize=()=>Math.min(24,3+Math.round(S.sig/6)+3*S.year);
// changement de saison (appelé par step)
function refugeSeason(s,si){refInit();if(S.seasonLast<0)return;
  if(s===0){S.ref.pop+=12;S.ref.saved++;toast('Le printemps ! Un bateau de survivants accoste : +12 habitants ('+S.ref.pop+' au Refuge). Il faudra plus de chaleur l\'hiver prochain.','ok');sfx('plan')}
  else if(s===1)toast('L\'été : tout tourne à fond… mais chaque cheminée fait monter la signature que repèrent les robots.','ok');
  else if(s===2){const n=raidSize();S.raid={t:40,n,ph:'annonce',tot:n,abat:0,vole:{}};
    toast('L\'automne. Radar : '+n+' drones en approche, arrivée dans 40 s. Ils viennent voler les réserves de l\'entrepôt (charbon d\'abord) : un canon (K), nourri de munitions par tapis, les abat. Les munitions sortent d\'une assembleuse I (touche 7).','warn');
    if(typeof tone==='function'){tone(880,.18,'square',.05);tone(660,.18,'square',.05,null,.25);tone(880,.18,'square',.05,null,.5)}}
  else if(s===3)toast('L\'hiver : les foreuses tournent 40 % moins vite et le Refuge brûle '+nf(+(S.ref.pop*HEATR[3]).toFixed(1))+' charbon par minute.','warn')}
function refugeStep(dt,s){refInit();const R=S.ref;
  // chauffage : le charbon de l'entrepôt
  R.use=R.pop*HEATR[s];const q=R.use/60*dt,got=Math.min(q,Math.max(0,S.st.charbon));S.st.charbon-=got;cnt(S.fl.c,'charbon',got);
  if(got>=q-1e-9)R.heat=Math.min(100,R.heat+dt*8);else R.heat-=dt*(1-got/q)*Math.max(.6,R.use/32)*100/45;
  if(R.heat<35&&!R.cold){R.cold=true;toast('On a froid au Refuge ! Il faut du charbon à l\'entrepôt central.','warn')}if(R.heat>60)R.cold=false;
  if(R.heat<=0){R.heat=0;S.over=true;S.paused=true;if(typeof refugeLost==='function')refugeLost();return}
  // signature : ce que l'usine trahit (fumées, machines, courant)
  let sg=S.pw.sup/5;for(const b of S.b)if(b.work)sg+={drill:1.5,smelter:2.5,gen:3,saw:1,wire:2,press:2,asm:2,asm1:1.5,cim:3}[b.k]||0;S.sig+=(sg-S.sig)*Math.min(1,dt*.5);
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
    S.fxq.push({k:'tir',id:b.id,alt:b.ammo%2,x0:c.x,z0:c.y,x:best.x+(hit?0:(Math.random()-.5)*4),y:best.y+(hit?0:2),z:best.z+(hit?0:(Math.random()-.5)*4)});if(typeof tone==='function')tone(200,.06,'square',.035,90);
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
  canon(b,L){const t=b.tgt&&S.drones.find(d=>d.id===b.tgt);return L('Munitions',Math.floor(b.ammo)+' / '+CANON.cap,b.ammo<1?'bad':'ok')+L('Portée',CANON.range+' cases')+L('Cadence','1 tir / '+nf(CANON.rate)+' s')+
    `<div class="st ${t?b.ammo>=1?'ok':'bad':''}">${t?b.ammo>=1?'Fait feu !':'Une cible, mais plus de munitions !':'Veille'}</div><div class="tip">Une <b>assembleuse I</b> réglée sur les munitions (1 lingot de fer → 2 munitions) et un tapis jusqu\'à sa trappe d\'entrée. Plein, le canon laisse passer les munitions par sa sortie : enchaîne plusieurs canons sur la même ligne.</div>`},
  depot(b,L){return RES.filter(r=>r!=='poisson').map(r=>L(RN[r],Math.floor(S.st[r]))).join('')+`<div class="tip">Le charbon d'ici chauffe le <b>Refuge</b>. C'est la cible des drones à l'automne : place des canons à côté.</div>`}};
// choix de la recette : une tuile par recette, ce qui entre et ce qui sort en icônes, le débit ; cadenas si le pack manque
function recChooser(b){return`<div class="recs">${Object.entries(R1).map(([k,R])=>{const lk=R.tech&&!S.tech[R.tech],[r,n]=Object.entries(R.inp)[0];
  return`<button data-rec="${k}" class="${b.rec===k?'on':''}" ${lk?'disabled':''}><span class="big">${icoHTML(R.out)}</span><span class="nm">${R.nom}</span>
    <span class="eq">${n}${icoHTML(r)}→${R.n}${icoHTML(R.out)}</span><small>${lk?'🔒 pack '+(R.tech==='cuivre'?'Cuivre':'Usinage'):R.cad+' / min'}</small></button>`}).join('')}</div>`}
function refugeIntro(){S.modal='intro';modal(`<h2>Avant l'hiver · maquette 11 : une année en accéléré</h2>
  <p>Pour sentir le rythme de la boucle retenue. <b>Nouveau</b> : une foreuse sort 30 minerais / min (de quoi nourrir deux fonderies), l'assembleuse I a des recettes, Maj + glisser pose une rangée de bâtiments. Une saison dure <b>1 min 30</b> (le jeu en aurait 8 à 10) ; les vitesses ×2 et ×4 en haut à droite.</p>
  <p><b>Le Refuge</b> (à gauche de l'entrepôt) remplace le village : un seul besoin, <b>la chaleur</b>. Il brûle le charbon de l'<b>entrepôt central</b>, un peu au printemps, beaucoup en automne, énormément l'hiver. Chaleur à zéro : la partie est perdue. Hiver tenu : des survivants arrivent au printemps… et il faudra plus de charbon.</p>
  <p><b>L'hiver</b> ralentit les foreuses de 40 % : il faut avoir rempli la réserve avant.</p>
  <p><b>À l'automne, un raid</b> : des drones viennent voler les réserves de l'entrepôt, le charbon d'abord. Le <b>canon</b> (touche K, catégorie Défense) les abat s'il a des munitions : amène-lui des <b>munitions</b> par tapis. Ils sortent d'une <b>assembleuse I</b> (touche 7) réglée sur les munitions : 1 lingot de fer → 2 munitions. Plein, un canon laisse passer les munitions vers le suivant. Plus ton usine fume et consomme (la <b>signature</b>), plus le raid est gros. Dans le jeu, il n'y aurait pas de raid la première année.</p>
  <p>Les livraisons au port restent là pour débloquer le cuivre, en attendant les laboratoires. Plus de pêche ni de marché.</p>
  <p>Pour commencer : touche <b>1</b>, puis trace des tapis le long des chevrons jaunes pour amener le charbon de la deuxième foreuse à l'entrepôt.</p>
  <div class="acts"><button class="on" id="go">Commencer</button></div>`);$('#go').onclick=()=>{audioInit();closeModal();S.paused=false}}
function refugeLost(){S.modal='perdu';const v=Object.entries(S.vole).filter(([,n])=>n>0);
  modal(`<h2>Le Refuge a gelé</h2><p>Plus de charbon à l'entrepôt : la chaleur est tombée à zéro en ${SAISONS[S.season].toLowerCase()} de l'an ${S.year+1}.</p>
  <p>${S.ref.saved} hiver${S.ref.saved>1?'s':''} tenu${S.ref.saved>1?'s':''} · ${S.ref.pop} habitants · ${S.abattus} drones abattus${v.length?' · volé en tout : '+v.map(([r,n])=>n+' '+rn(r)).join(', '):''}.</p>
  <div class="acts"><button class="on" id="again">Recommencer</button></div>`);$('#again').onclick=()=>location.reload()}

/* ---- 3D : le Refuge, le canon, les drones, les tirs (s'ajoutent aux crochets du style, d'où le chargement après style.js) ---- */
const MUZ={};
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
    MODEL.asm1=(g,b)=>MODEL.press(g,b);// l'assembleuse I reprend la presse (même empreinte)
    // le canon antiaérien : fosse octogonale en béton (ouverte côté trappes), coffres à munitions, plateforme tournante,
    // affût blindé à bouclier incliné, deux tubes à frein de bouche qui reculent au tir
    MODEL.canon=(g,b)=>{const B=.16,gm=mat('#5a6650',{roughness:.6,metalness:.35}),gmD=mat('#3d463a',{roughness:.55,metalness:.45}),cz=mat('#8f8b82',{roughness:.95}),
        brass=mat('#c9952e',{roughness:.35,metalness:.75}),hz=mat('#d9a520',{roughness:.6});
      box(2.9,.16,2.9,0,0,0,M.concD,g);
      for(let i=0;i<8;i++){if(i===0||i===4)continue;const a=i/8*Math.PI*2,x=Math.cos(a)*1.22,z=Math.sin(a)*1.22,s=box(1.02,.62,.26,x,B,z,cz,g);s.rotation.y=-a+Math.PI/2;
        const c=box(1.06,.08,.32,x,B+.62,z,i%2?hz:M.concD,g);c.rotation.y=s.rotation.y}
      const lock=[];[-1,1].forEach(sd=>{const c=box(.62,.42,.3,-.55,B,sd*.88,M.steelD,g);box(.64,.05,.32,-.55,B+.42,sd*.88,gmD,g);
        for(let i=0;i<4;i++){const s=cyl(.055,.22,-.76+i*.14,B+.47,sd*.88,brass,g,8);s.userData.dyn=1;const tip=add(new T.ConeGeometry(.055,.1,8),M.dark,-.76+i*.14,B+.63,sd*.88,g);tip.userData.dyn=1;lock.push([s,tip])}});
      cyl(.78,.16,0,B,0,M.steelD,g,24);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;box(.1,.05,.06,Math.cos(a)*.8,B+.12,Math.sin(a)*.8,gmD,g).rotation.y=-a}
      const tur=new T.Group();tur.position.set(0,B+.16,0);tur.userData.dyn=1;g.add(tur);
      cyl(.7,.1,0,0,0,gmD,tur,22);box(.9,.32,.86,-.1,.1,0,gm,tur);
      [-.36,.36].forEach(z=>{const ch=box(.55,.62,.1,.05,.3,z,gm,tur);cyl(.12,.14,.1,.72,z,gmD,tur,10).rotation.x=Math.PI/2});
      const sh=box(.1,.78,1.12,.52,.24,0,gm,tur);sh.rotation.z=.42;box(.1,.12,1.16,.36,.98,0,gmD,tur);
      box(.26,.06,.24,-.42,.5,.52,M.dark,tur);box(.06,.34,.06,-.42,.5,.52,M.steelD,tur);box(.18,.16,.12,-.2,.92,.46,M.dark,tur);
      const gun=new T.Group();gun.position.set(.1,.72,0);tur.add(gun);
      box(1.0,.26,.46,.05,-.13,0,gmD,gun);box(.38,.34,.5,-.55,-.17,0,gm,gun);
      const tubes=[];[-.12,.12].forEach(z=>{const t=new T.Group();t.position.z=z;gun.add(t);tubes.push(t);
        const s=cyl(.085,.6,0,0,0,gmD,t,12);s.rotation.z=-Math.PI/2;s.position.set(.6,0,0);
        const br=cyl(.055,1.9,0,0,0,M.dark,t,10);br.rotation.z=-Math.PI/2;br.position.set(1.4,0,0);
        const mb=cyl(.085,.22,0,0,0,M.dark,t,10);mb.rotation.z=-Math.PI/2;mb.position.set(2.32,0,0);
        [.16,.24].forEach(dx=>{const r=cyl(.095,.03,0,0,0,gmD,t,10);r.rotation.z=-Math.PI/2;r.position.set(2.3-.08+dx,0,0)})});
      const fm=new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.9}),fl=[];
      tubes.forEach(t=>{const f=add(new T.SphereGeometry(.26,8,6),fm,2.6,0,0,t,false);f.scale.set(1.8,1,1);f.visible=false;fl.push(f)});MUZ[b.id]=fl;// bouches des tubes : départ des traînées
      return{anim(dt,t){const ly=-(b.yaw||0)-(-b.d*Math.PI/2);tur.rotation.y+=((ly-tur.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*8);
        gun.rotation.z=Math.max(0,Math.min(1.1,b.pitch||.15));const f=(performance.now()-(b.fire||0))/1000,alt=(b.ammo||0)%2;
        tubes.forEach((tb,i)=>{const on=i===alt;fl[i].visible=on&&f<.07;tb.position.x=on?-Math.max(0,.18-f)*1.4:0});
        const n=Math.ceil((b.ammo||0)/CANON.cap*lock.length);lock.forEach(([s,tip],i)=>{s.visible=tip.visible=i<n})}}};
  },
  init(o){this.T=o.T;this.scene=o.scene},
  draw(dt,t,o){const T=this.T,sc=this.scene;if(!S.drones)return;
    if(!this.pool){this.pool=[];this.tr=[];this.bo=[];
      this.dm=new T.MeshStandardMaterial({color:0x1b1e23,roughness:.35,metalness:.7,flatShading:true});this.dk=new T.MeshStandardMaterial({color:0x121417,roughness:.5,metalness:.4});
      this.rm=new T.MeshBasicMaterial({color:0x0c0d0f,transparent:true,opacity:.35,side:2});this.em=new T.MeshBasicMaterial({color:0xff2a1f});
      this.cm=new T.MeshStandardMaterial({color:0x8a6a3c,roughness:.8});this.lm=new T.MeshBasicMaterial({color:0xffe9a8,transparent:true,depthWrite:false});this.fm=new T.MeshBasicMaterial({color:0xffa040,transparent:true,depthWrite:false});
      const G=this.G={hull:new T.SphereGeometry(.75,8,4),plate:new T.BoxGeometry(.8,.14,.62),visor:new T.BoxGeometry(.1,.09,.62),arm:new T.BoxGeometry(1,.09,.16),
        duct:new T.CylinderGeometry(.56,.5,.26,18,1,true),lip:new T.TorusGeometry(.53,.05,5,18),led:new T.SphereGeometry(.07,6,4),hub:new T.CylinderGeometry(.1,.1,.18,8),blade:new T.BoxGeometry(.9,.02,.12),disc:new T.CircleGeometry(.46,16),
        fing:new T.BoxGeometry(.08,.5,.1),tip:new T.BoxGeometry(.08,.3,.1),ant:new T.CylinderGeometry(.015,.015,.5,4),eye:new T.SphereGeometry(.09,8,6),crate:new T.BoxGeometry(.7,.5,.7)};
      G.hull.scale(1.25,.5,1);G.lip.rotateX(Math.PI/2);this.dm2=new T.MeshStandardMaterial({color:0x2b1012,roughness:.5,metalness:.5,side:2});G.disc.rotateX(-Math.PI/2);G.fing.translate(0,-.25,0);G.tip.translate(0,-.15,0)}
    const mk=()=>{const G=this.G,g=new T.Group(),M_=(geo,m,x,y,z,par=g)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);par.add(o);return o};
      M_(G.hull,this.dm,0,0,0).castShadow=true;M_(G.plate,this.dk,-.1,.32,0);M_(G.visor,this.em,.9,.02,0);M_(G.eye,this.em,0,-.36,0);
      const ant=M_(G.ant,this.dk,-.45,.6,.18);ant.rotation.z=.5;
      const R=[];[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,c])=>{const ang=Math.atan2(c,a),arm=M_(G.arm,this.dm,a*.6,.12,c*.6);arm.rotation.y=-ang;arm.rotation.z=.12*a;
        const px=a*1.1,pz=c*1.1;M_(G.duct,this.dm2,px,.26,pz);M_(G.lip,this.em,px,.14,pz);M_(G.led,this.em,a*1.62,.26,c*1.62);M_(G.hub,this.dk,px,.24,pz);M_(G.disc,this.rm,px,.27,pz);
        const rot=new T.Group();rot.position.set(px,.3,pz);g.add(rot);M_(G.blade,this.dk,0,0,0,rot);M_(G.blade,this.dk,0,0,0,rot).rotation.y=Math.PI/2;R.push(rot)});
      const claw=[];for(let k=0;k<3;k++){const a=k/3*Math.PI*2,f=new T.Group();f.position.set(Math.cos(a)*.22,-.3,Math.sin(a)*.22);f.rotation.y=-a;g.add(f);
        const up=M_(G.fing,this.dm,0,0,0,f),lo=new T.Group();lo.position.y=-.5;f.add(lo);M_(G.tip,this.dk,0,0,0,lo);lo.rotation.z=-.6;claw.push(f)}
      const box=M_(G.crate,this.cm,0,-1.05,0);box.castShadow=true;g.scale.setScalar(1.5);sc.add(g);return{g,R,box,claw}};
    let i=0;for(const d of S.drones){if(d.wait>0)continue;const p=this.pool[i]||(this.pool[i]=mk());i++;p.g.visible=true;p.g.position.set(d.x,d.y+Math.sin(t*3+i)*.12,d.z);
      const tx=d.st==='repart'?d.sx:d.tx,tz=d.st==='repart'?d.sz:d.tz;p.g.rotation.y=-Math.atan2(tz-d.z,tx-d.x);p.g.rotation.z=d.st==='chute'?t*6:d.st==='vol'||d.st==='repart'?-.15:0;
      p.R.forEach((r,k)=>r.rotation.y=t*40+k);p.box.visible=!!d.loot;const op=d.loot?-.15:d.st==='pille'||d.st==='descend'?.55+.25*Math.sin(t*6):.35;p.claw.forEach(f=>f.rotation.z=op)}
    for(;i<this.pool.length;i++)this.pool[i].g.visible=false;
    // tirs (traçantes) et explosions
    for(const f of S.fxq.splice(0)){if(f.k==='tir'){const m=MUZ[f.id],a=new T.Vector3(f.x0,2.6,f.z0);if(m&&m[f.alt||0])m[f.alt||0].getWorldPosition(a);const b=new T.Vector3(f.x,f.y,f.z),L=a.distanceTo(b);
        const l=new T.Mesh(this.trG||(this.trG=new T.CylinderGeometry(1,1,1,5,1,true).translate(0,.5,0).rotateX(Math.PI/2)),this.lm.clone());l.position.copy(a);l.lookAt(b);l.scale.set(.07,.07,L);sc.add(l);this.tr.push({o:l,a:.16})}
      else{const m=new T.Mesh(new T.SphereGeometry(1,12,8),this.fm.clone());m.position.set(f.x,f.y,f.z);sc.add(m);this.bo.push({o:m,a:0});if(o.burst)for(let k=0;k<5;k++)o.burst(f.x+(Math.random()-.5)*2,f.y,f.z+(Math.random()-.5)*2)}}
    this.tr=this.tr.filter(x=>{x.a-=dt;x.o.material.opacity=Math.max(0,x.a/.16);if(x.a<=0){sc.remove(x.o);x.o.material.dispose();return false}return true});
    this.bo=this.bo.filter(x=>{x.a+=dt;const k=x.a/.6;x.o.scale.setScalar(.5+k*3.5);x.o.material.opacity=Math.max(0,1-k);if(k>=1){sc.remove(x.o);x.o.geometry.dispose();return false}return true})}};
if(REF){const base=window.R3HOOK||{},me=REFHOOK;window.AH_REF=me;// window.AH_REF : pour les essais
  window.R3HOOK=Object.assign({},base,{
  models(M,H){if(base.models)base.models(M,H);me.models(M,H)},init(o){if(base.init)base.init(o);me.init(o)},draw(dt,t,o){if(base.draw)base.draw(dt,t,o);me.draw(dt,t,o)}})}
