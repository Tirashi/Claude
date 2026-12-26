/* ======================================================================
   palier56.js (Orbital Corp, lot 5 du 19/12) : les paliers 5 (« Les grimpeurs ») et 6 (« La station »).
   Palier 5, ouvert par la phase 4 (le câble) :
   - Uranium : deux gisements dans les cols des montagnes du nord ; la mine d'uranium s'y pose
     (au moins la moitié de l'empreinte sur le gisement peint) et sort 10 uranium / min.
   - Enrichisseur (5 × 5) : 2 uranium + 4 eau (par une conduite qui le touche) → 1 combustible, 5 / min.
   - Centrale à fission (7 × 7) : 1 combustible toutes les 12 s et de l'eau (120 / min, une pompe) : 300 kW.
   - Câble tressé (assembleuse II : 4 fibres + 1 acier), moteur linéaire (fabricateur : 2 moteurs + 4 aimants + 1 micro),
     grimpeur (fabricateur : 2 moteurs linéaires + 4 batteries + 4 poutres), paquet V (assembleuse II : 1 moteur linéaire
     + 1 câble tressé). Le fabricateur a maintenant une recette au choix dans sa fiche (RFAB).
   - Phase 5 : 50 grimpeurs, 800 câbles tressés, 300 batteries.
   Palier 6, ouvert par la phase 5 :
   - Terres rares : seulement sur l'île au large ; l'extracteur sort 10 terres rares / min.
   - Supraconducteur (assembleuse II : 1 terres rares + 2 lingots de cuivre), processeur (assembleuse II : 2 micros + 1
     supraconducteur), paquet VI (1 processeur + 1 supraconducteur), module de station (fabricateur : 6 poutres + 4 verres
     + 2 processeurs), cœur de fusion (fabricateur : 6 supraconducteurs + 4 processeurs + 8 aciers).
   - Centrale à fusion (8 × 8) : de l'eau seulement (240 / min, deux pompes) : 1500 kW.
   - Phase 6 : 100 modules, 10 cœurs de fusion, 300 processeurs, 1000 câbles tressés ; puis l'ascenseur est fini.
   Modèles Blender provisoires (paliers56.py). Chargé après palier34.js, avant ui.js.
   ====================================================================== */
const P56={fis:300,fus:1500,eauEnr:30,eauFis:120,eauFus:240,mine:10};
const OBJ56={uranium:['Uranium','Uranium','#7fbf3a'],combustible:['Combustible de fission','Combustible','#c8e85a'],cable:['Câble tressé','Câble','#2b2f35'],
  lineaire:['Moteurs linéaires','Mot. linéaire','#3b6fb0'],grimpeur:['Grimpeurs','Grimpeur','#e2ad2b'],terres:['Terres rares','Terres rares','#b07ad8'],
  supra:['Supraconducteurs','Supracond.','#7fd8f0'],processeur:['Processeurs','Processeur','#1f2a36'],module:['Modules de station','Module','#e7e5df'],coeur:['Cœurs de fusion','Cœur','#ff7a2a']};
window.RFAB={};// recettes du fabricateur (sim.js, R2B)
if(window.FUSEE){
  for(const[k,[n,c]]of Object.entries(OBJ56)){if(!RES.includes(k))RES.push(k);RN[k]=n;RC[k]=c}
  if(!RN.eau){RN.eau='Eau';RC.eau='Eau'}
  Object.assign(PAQ,{paquet5:{nom:'Paquet de recherche V',court:'Paquet V',col:'#d8682a',col2:'#ffd0a8'},paquet6:{nom:'Paquet de recherche VI',court:'Paquet VI',col:'#d0d4da',col2:'#ffffff'}});
  for(const p of['paquet5','paquet6']){if(!RES.includes(p))RES.push(p);RN[p]=PAQ[p].nom;RC[p]=PAQ[p].court}
  if(typeof TLRES!=='undefined')for(const k of['uranium','combustible','cable','lineaire','grimpeur','terres','supra','processeur','module','coeur'])if(!TLRES.includes(k))TLRES.push(k);

  // ---- les machines ----
  Object.assign(K,{
    minu:{nom:'Mine d\'uranium',court:'Mine U',w:4,h:4,cost:{acier:12,plaque:10,moteur:4},kw:12,colon:1,inp:{},outR:'uranium',n:1,cad:P56.mine,tech:'uranium',out:[[0,2]],
      desc:'Se pose sur un gisement d\'uranium (dans les deux cols des montagnes du nord, au moins la moitié de l\'empreinte) : '+P56.mine+' uranium / min.'},
    enrich:{nom:'Enrichisseur',court:'Enrichisseur',w:5,h:5,cost:{acier:20,beton:30,micro:6},kw:25,colon:1,inp:{uranium:2,eau:4},outR:'combustible',n:1,cad:5,tech:'uranium',
      in:[[2,2]],out:[[0,2]],desc:'Uranium par la trappe de gauche, eau par une conduite qui le touche : 2 uranium + 4 eau donnent 1 combustible de fission (5 / min).'},
    fission:{nom:'Centrale à fission',court:'Fission',w:7,h:7,cost:{acier:60,beton:80,micro:10,poutre:20},inp:{combustible:1},tech:'fission',in:[[2,3]],
      desc:'Combustible par la trappe de gauche (1 toutes les 12 s) et eau par une conduite ('+P56.eauFis+' / min, une pompe) : '+P56.fis+' kW. Alimente à 9 cases autour.'},
    mint:{nom:'Extracteur de terres rares',court:'Terres rares',w:4,h:4,cost:{acier:16,micro:4,moteur:6},kw:15,colon:1,inp:{},outR:'terres',n:1,cad:P56.mine,tech:'terres',out:[[0,2]],
      desc:'Se pose sur le gisement de terres rares de l\'île au large (au moins la moitié de l\'empreinte) : '+P56.mine+' terres rares / min.'},
    fusion:{nom:'Centrale à fusion',court:'Fusion',w:8,h:8,cost:{coeur:4,supra:20,acier:60,beton:100},tech:'fusion',
      desc:'Ne boit que de l\'eau ('+P56.eauFus+' / min, deux pompes, par une conduite qui la touche) : '+P56.fus+' kW. Alimente à 9 cases autour.'}});
  MACH.push('minu','enrich','mint','fission');
  FUEL.fission={r:'combustible',f:12,kw:P56.fis,eau:P56.eauFis};PROD.fission=fuelKW;PW.fission={cov:RCOV,link:99,top:5};
  PROD.fusion=b=>P56.fus*(b.eauR||0);PW.fusion={cov:RCOV,link:99,top:5};
  Object.assign(HPMAX,{minu:80,enrich:120,fission:200,mint:80,fusion:240});Object.assign(SIGK,{minu:1.5,enrich:2,mint:1.5});
  {const i=TOOLS.findIndex(t=>t.k==='rm');TOOLS.splice(i,0,{k:'minu'},{k:'mint'},{k:'enrich'},{k:'fission'},{k:'fusion'})}
  {const u=CATS.find(c=>c.id==='usi');if(u)u.ks.push('enrich');const e=CATS.find(c=>c.id==='ext');if(e)e.ks.push('minu','mint');const n=CATS.find(c=>c.id==='ene');if(n)n.ks.push('fission','fusion')}
  Object.assign(ICON,{minu:'<path d="M4 21h16"/><path d="M8 21V9h8v12"/><path d="M12 9V3"/><circle cx="12" cy="15" r="2.5"/>',
    mint:'<path d="M4 21h16"/><path d="M8 21V9h8v12"/><path d="M12 9V3"/><path d="M10 14l2-2 2 2-2 2z"/>',
    enrich:'<path d="M3 21h18"/><rect x="5" y="8" width="3" height="13" rx="1.5"/><rect x="10.5" y="5" width="3" height="16" rx="1.5"/><rect x="16" y="8" width="3" height="13" rx="1.5"/>',
    fission:'<path d="M3 21h18"/><path d="M5 21v-7a4 4 0 0 1 8 0v7"/><path d="M15 21c1-3 1-7 0-10h5c-1 3-1 7 0 10"/>',
    fusion:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'});
  Object.assign(LBL,{minu:'MINE D\'URANIUM',mint:'TERRES RARES',enrich:'ENRICHISSEUR',fission:'FISSION',fusion:'FUSION'});
  if(typeof B3D_K!=='undefined')Object.assign(B3D_K,{minu:'mineuranium',mint:'extracteurterres',enrich:'enrichisseur',fission:'fission',fusion:'fusion'});

  // ---- recettes : assembleuse II et fabricateur ----
  Object.assign(RASM,{
    cable:{nom:'Câble tressé',inp:{fibre:4,acier:1},out:'cable',n:1,cad:10,tech:'grimpeurs'},
    paquet5:{nom:'Paquet de recherche V',inp:{lineaire:1,cable:1},out:'paquet5',n:1,cad:5,tech:'grimpeurs'},
    supra:{nom:'Supraconducteur',inp:{terres:1,lcuivre:2},out:'supra',n:1,cad:10,tech:'terres'},
    processeur:{nom:'Processeur',inp:{micro:2,supra:1},out:'processeur',n:1,cad:5,tech:'processeur'},
    paquet6:{nom:'Paquet de recherche VI',inp:{processeur:1,supra:1},out:'paquet6',n:1,cad:5,tech:'processeur'}});
  Object.assign(RFAB,{
    micro:{nom:'Microcontrôleur',inp:{circuit:1,semi:2,plastique:1},out:'micro',n:1,cad:5},
    lineaire:{nom:'Moteur linéaire',inp:{moteur:2,aimant:4,micro:1},out:'lineaire',n:1,cad:4,tech:'grimpeurs'},
    grimpeur:{nom:'Grimpeur',inp:{lineaire:2,batterie:4,poutre:4},out:'grimpeur',n:1,cad:2,tech:'grimpeurs'},
    module:{nom:'Module de station',inp:{poutre:6,verre:4,processeur:2},out:'module',n:1,cad:2,tech:'station'},
    coeur:{nom:'Cœur de fusion',inp:{supra:6,processeur:4,acier:8},out:'coeur',n:1,cad:1,tech:'fusion'}});
  K.fab.desc='Trois trappes d\'entrée pour les pièces à trois ingrédients ; recette au choix dans sa fiche : microcontrôleur, puis moteur linéaire, grimpeur, module de station, cœur de fusion.';
  // la fiche du fabricateur : les recettes en tuiles, comme l'assembleuse II
  {const r2=window.recChooser2;window.recChooser2=b=>b.k!=='fab'?r2(b):`<div class="recs">${Object.entries(RFAB).map(([k,R])=>{const lk=R.tech&&!S.tech[R.tech],cur=(b.rec||'micro')===k;
    return`<button data-recf="${k}" class="${cur?'on':''}" ${lk?'disabled':''}><span class="big">${icoHTML(R.out)}</span><span class="nm">${R.nom}</span>
      <span class="eq">${Object.entries(R.inp).map(([r,n])=>n+icoHTML(r)).join('+')}→${R.n}${icoHTML(R.out)}</span><small>${lk?'🔒 recherche':R.cad+' / min'}</small></button>`}).join('')}</div>`}
  addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('[data-recf]');if(!t||!S.sel||S.sel.k!=='fab')return;const r=t.dataset.recf,R=RFAB[r];
    if(R.tech&&!S.tech[R.tech])return;const b=S.sel;if((b.rec||'micro')===r)return;for(const q in b.inv)S.st[q]=(S.st[q]||0)+Math.floor(b.inv[q]);b.inv={};b.out=[];b.t=0;b.rec=r;S.ver++;sfx('pose')});
  refugeRecs=(f=>function(RECS,SUPPLY,RECETTE_){f(RECS,SUPPLY,RECETTE_);
    RECS.push({r:'uranium',by:'minu',rate:P56.mine,note:'sur un gisement d\'uranium (cols du nord)',tech:'uranium'},{r:'combustible',by:'enrich',inp:{uranium:2,eau:4},n:1,rate:5,tech:'uranium'},
      {r:'terres',by:'mint',rate:P56.mine,note:'sur l\'île au large',tech:'terres'});
    for(const k of['cable','paquet5','supra','processeur','paquet6']){const R=RASM[k];RECS.push({r:R.out,by:'asm',inp:R.inp,n:R.n,rate:R.cad,tech:R.tech});SUPPLY[R.out]=['assembleuse II sur '+R.nom.toLowerCase(),R.cad]}
    for(const k of['lineaire','grimpeur','module','coeur']){const R=RFAB[k];RECS.push({r:R.out,by:'fab',inp:R.inp,n:R.n,rate:R.cad,tech:R.tech});SUPPLY[R.out]=['fabricateur sur '+R.nom.toLowerCase(),R.cad]}
    Object.assign(SUPPLY,{uranium:['mine d\'uranium',P56.mine],combustible:['enrichisseur',5],terres:['extracteur de terres rares',P56.mine]});
    Object.assign(RECETTE_,{enrich:'2 uranium + 4 eau → 1 combustible',minu:'gisement d\'uranium → uranium',mint:'gisement de terres rares → terres rares'})})(refugeRecs);
  setTimeout(()=>{if(typeof PACKOF!=='undefined')Object.assign(PACKOF,{uranium:'la recherche « L\'uranium »',fission:'la recherche « La fission »',grimpeurs:'la recherche « Les grimpeurs »',
    terres:'la recherche « Les terres rares »',processeur:'la recherche « Les processeurs »',fusion:'la recherche « La fusion »',station:'la recherche « La station »'})},0);

  // ---- les phases 5 et 6 ----
  Object.assign(ETAPES[4],{need:{grimpeur:40,cable:500,batterie:300},don:'les grimpeurs montent le long du câble ; le palier 6 de la recherche s\'ouvre (terres rares, supraconducteurs, fusion)'});
  Object.assign(ETAPES[5],{need:{module:60,coeur:10,processeur:200,cable:500},don:'la station est en orbite : l\'ascenseur orbital est fini'});
  if(typeof PORTIONS!=='undefined')PORTIONS[5]=PORTIONS[5]||'Après les grimpeurs';

  // ---- l'arbre : paliers 5 et 6 ----
  {const T_=id=>TECHS.find(t=>t.id===id),vrai=(id,o)=>{let t=T_(id);if(!t){t={id};const i=TECHS.findIndex(q=>q.por>o.por);TECHS.splice(i<0?TECHS.length:i,0,t)}delete t.avenir;Object.assign(t,o);TK[id]=t};
    vrai('uranium',{por:4,nom:'L\'uranium',cost:{paquet4:60},don:'La mine d\'uranium (cols du nord) et l\'enrichisseur : uranium + eau → combustible',fait(){S.tech.uranium=true}});
    vrai('fission',{por:4,nom:'La fission',req:['uranium'],cost:{paquet4:100},don:'La centrale à fission : combustible et eau, '+P56.fis+' kW',fait(){S.tech.fission=true}});
    vrai('grimpeurs',{por:4,nom:'Les grimpeurs',cost:{paquet3:60,paquet4:80},don:'Câble tressé et paquet V (assembleuse II), moteur linéaire et grimpeur (fabricateur)',fait(){S.tech.grimpeurs=true}});
    vrai('terres',{por:5,nom:'Les terres rares',cost:{paquet5:40},don:'L\'extracteur sur l\'île au large ; le supraconducteur (terres rares + lingots de cuivre)',fait(){S.tech.terres=true}});
    vrai('processeur',{por:5,nom:'Les processeurs',req:['terres'],cost:{paquet5:50},don:'Processeur et paquet VI à l\'assembleuse II',fait(){S.tech.processeur=true}});
    vrai('station',{por:5,nom:'La station',req:['processeur'],cost:{paquet6:50},don:'Le module de station au fabricateur',fait(){S.tech.station=true}});
    vrai('fusion',{por:5,nom:'La fusion',req:['processeur'],cost:{paquet5:60,paquet6:40},don:'Le cœur de fusion (fabricateur) et la centrale à fusion : de l\'eau seulement, '+P56.fus+' kW',fait(){S.tech.fusion=true}})}
  const T56=['uranium','fission','grimpeurs','terres','processeur','station','fusion'];
  newGame=(f=>function(){f();for(const t of T56)S.tech[t]=false})(newGame);
  {const r0=AH_RCH.rejouer;AH_RCH.rejouer=function(){for(const t of T56)S.tech[t]=false;return r0()}}

  // ---- placement : les mines sur leur gisement ----
  const surGis=(t,x,y,fw,fh)=>{let n=0;for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const f=IL&&IL.futAt(x+i+.5,y+j+.5);if(f&&f[0]===t&&f[1]<.5)n++}return n};
  why=(f=>function(k,x,y,d){const w=f(k,x,y,d);if(w||(k!=='minu'&&k!=='mint'))return w;const[fw,fh]=dims(k,d);
    if(surGis(k==='minu'?'uranium':'terres',x,y,fw,fh)<fw*fh/2)return k==='minu'?'il faut au moins la moitié de l\'empreinte sur un gisement d\'uranium (cols du nord)':'il faut au moins la moitié de l\'empreinte sur le gisement de terres rares (île au large)';
    return null})(why);

  // ---- l'enrichisseur boit l'eau des conduites (energie.js compte sa demande et celles des centrales) ----
  step=(f=>function(dt){if(!S.paused)for(const b of S.b)if(b.k==='enrich')b.inv.eau=Math.min(8,(b.inv.eau||0)+P56.eauEnr/60*dt*(b.eauR||0));return f(dt)})(step);
  window.AH_P56={P56,RFAB,surGis,why:(...a)=>why(...a)};// pour les essais
  // toutes les recettes, lues par outils/orbital-simulateur.js
  window.AH_RECETTES=()=>({R1,RASM,RFAB,K,ETAPES,TECHS:TECHS.map(t=>({id:t.id,por:t.por,nom:t.nom,cost:t.cost,req:t.req,avenir:t.avenir})),RECS,drill:K.drill.cad,labPar:RCH.par,conc:CONC,FUEL,PROD:Object.fromEntries(Object.keys(PROD).map(k=>[k,typeof PROD[k]==='number'?PROD[k]:'f']))});

  // ---- fiches ----
  const eauL=(b,L,besoin)=>{const r=S.eauN&&S.eauN.lien.get(b);return L('Eau',r>=0?Math.round((b.eauR||0)*100)+' % de '+besoin+' / min':'aucune conduite',r>=0&&b.eauR>.99?'ok':'bad')};
  RINSP.enrich=(b,L)=>L('Uranium',Math.floor(b.inv.uranium||0),(b.inv.uranium||0)>=2?'ok':'bad')+L('Eau en réserve',Math.floor(b.inv.eau||0)+' / 8',(b.inv.eau||0)>=4?'ok':'bad')+eauL(b,L,P56.eauEnr)+L('Recette','2 uranium + 4 eau → 1 combustible, 5 / min');
  RINSP.fission=(b,L)=>{const on=S.on&&S.on.has(b);return L('Puissance',Math.round(b.kwP||0)+' / '+P56.fis+' kW',b.kwP>0?'ok':'bad')+L('Combustible',Math.floor(b.inv.combustible||0)+(b.fuel>0?' (en cours)':''),(b.inv.combustible||0)>0||b.fuel>0?'ok':'bad')+eauL(b,L,P56.eauFis)+
    `<div class="st ${on?'ok':'bad'}">${on?'Reliée au réseau':'Pas reliée : un poteau à moins de 9 cases'}</div><div class="tip">Un enrichisseur suffit à une centrale (5 combustibles / min).</div>`};
  RINSP.fusion=(b,L)=>{const on=S.on&&S.on.has(b);return L('Puissance',Math.round(b.kwP||0)+' / '+P56.fus+' kW',b.kwP>0?'ok':'bad')+eauL(b,L,P56.eauFus)+
    `<div class="st ${on?'ok':'bad'}">${on?'Reliée au réseau':'Pas reliée : un poteau à moins de 9 cases'}</div><div class="tip">Deux pompes par centrale. Elle ne brûle rien : de quoi finir la station sans compter.</div>`};

  // ---- 3D : objets sur les tapis, plasma du tokamak ----
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    items(RG,RM,o){if(base.items)base.items(RG,RM,o);const T=o.T,M=(c,x)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:.5},x||{}));
      RG.uranium=new T.DodecahedronGeometry(.19);RM.uranium=M('#6f9a3a',{roughness:.7,emissive:new T.Color('#7fe03a'),emissiveIntensity:.35});
      RG.combustible=new T.CylinderGeometry(.09,.09,.42,10);RG.combustible.rotateZ(Math.PI/2);RM.combustible=M('#c8e85a',{roughness:.3,metalness:.5,emissive:new T.Color('#a0e040'),emissiveIntensity:.3});
      RG.cable=new T.TorusGeometry(.16,.07,8,16);RG.cable.rotateX(Math.PI/2);RM.cable=M('#2b2f35',{roughness:.4,metalness:.3});
      RG.lineaire=new T.BoxGeometry(.48,.14,.18);RM.lineaire=M('#3b6fb0',{roughness:.35,metalness:.5});
      RG.grimpeur=new T.BoxGeometry(.36,.36,.36);RM.grimpeur=M('#e2ad2b',{roughness:.4,metalness:.3});
      RG.terres=new T.DodecahedronGeometry(.18);RM.terres=M('#9a64c8',{roughness:.5,metalness:.2});
      RG.supra=new T.CylinderGeometry(.16,.16,.12,16);RM.supra=M('#7fd8f0',{roughness:.15,metalness:.8});
      RG.processeur=new T.BoxGeometry(.3,.05,.3);RM.processeur=M('#1f2a36',{roughness:.3,metalness:.5,emissive:new T.Color('#c8a040'),emissiveIntensity:.25});
      RG.module=new T.BoxGeometry(.42,.32,.32);RM.module=M('#e7e5df',{roughness:.4,metalness:.2});
      RG.coeur=new T.SphereGeometry(.18,14,10);RM.coeur=M('#ff7a2a',{roughness:.2,metalness:.4,emissive:new T.Color('#ff5a10'),emissiveIntensity:.6});
      for(const p of['paquet5','paquet6']){RG[p]=new T.BoxGeometry(.3,.3,.3);RM[p]=M(PAQ[p].col,{roughness:.35,metalness:.1,emissive:new T.Color(PAQ[p].col),emissiveIntensity:.25})}}});
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='fusion'||!r)return r;
    let pl=null;g.traverse(n=>{if(n.name==='Lueur'||n.name==='Plasma'){pl=n;n.userData.dyn=1}});const a0=r.anim;   // les hublots ne luisent qu'en marche et palpitent
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);if(pl){pl.visible=(b.kwP||0)>0;if(pl.visible)pl.scale.y=1+.04*Math.sin(t*7)+.03*Math.sin(t*17.3)}}})}}

  // centrale à fission : les barres de contrôle montent, le cœur luit et la turbine accélère avec la puissance produite ; tranche vitrée transparente (matière partagée)
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);let verre=null,halo=null;B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='fission'||!r)return r;
    let tu=null,ba=null,lu=null;g.traverse(n=>{if(n.name==='Turbine'){tu=n;n.userData.dyn=1}if(n.name==='Barres'){ba=n;n.userData.dyn=1}if(n.name==='LueurCoeur')lu=n;
      if(n.name==='Verriere'){n.userData.dyn=1;n.traverse(q=>{if(!q.isMesh)return;if(!verre){verre=q.material.clone();verre.name='verriereF';verre.transparent=true;verre.opacity=.13;verre.depthWrite=false}q.material=verre;q.castShadow=false})}});
    if(!tu||!ba)return r;let sp=null;
    if(lu){if(!halo){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),d=x.createRadialGradient(32,32,2,32,32,30);d.addColorStop(0,'rgba(255,255,255,.9)');d.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=d;x.fillRect(0,0,64,64);halo=new THREE.CanvasTexture(c)}
      lu.userData.dyn=1;sp=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:0x3fa4ff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.set(2.3,1.9,1);sp.raycast=()=>{};lu.add(sp)}
    const Y0=ba.position.y,a0=r.anim;let p=0;
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);p+=(Math.min(1,(b.kwP||0)/P56.fis)-p)*Math.min(1,dt*.6);
      ba.position.y=Y0-.34*(1-p);tu.rotation.x+=dt*7*p;if(sp){sp.material.opacity=p*(.85+.05*Math.sin(t*2.3));sp.visible=p>.02}}})}}

  // enrichisseur : les têtes des rotors tournent vite, le piston de la presse frappe
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='enrich'||!r)return r;
    const TP=[];let pi=null;g.traverse(n=>{if(/^Toupie\d+$/.test(n.name)){TP.push(n);n.userData.dyn=1}if(n.name==='Piston'){pi=n;n.userData.dyn=1}});
    const P0=pi&&pi.position.y,a0=r.anim;let tt=0,w=0;
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);w+=((b.work?9:0)-w)*Math.min(1,dt*.8);tt+=dt*w/9;   // les rotors ralentissent doucement à l'arrêt
      TP.forEach((n,i)=>{n.rotation.y+=dt*w*(1+i%3*.07)});if(pi){const u=(tt*.8)%1;pi.position.y=P0-.12*(u<.25?u/.25:u<.5?1:Math.max(0,1-(u-.5)/.5))}}})}}

  // foreuse : la tête descend en 6 s et remonte en 2, les mottes glissent sur le tapis ;
  // le minerai (matière minFer des vides « Minerai… ») prend la couleur du gisement ; une matière par ressource, partagée entre les foreuses
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM),TEINTE={fer:'#6c7f94',charbon:'#26292e',cuivre:'#c0703a',calcaire:'#d8d0bc',silice:'#e6d196'},MT={},CRAN=1.3/5,PENTE=.4/1.3;
    B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(!r||k!=='drill')return r;
      const V={},res=b.res;
      g.traverse(n=>{if(/^(Forage|MineraiTapis|MineraiBac)$/.test(n.name)){V[n.name]=n;n.userData.dyn=1;n.userData.p0=n.position.clone()}
        if(/^Minerai/.test(n.name)&&TEINTE[res])n.traverse(q=>{if(q.isMesh){if(!MT[res]){MT[res]=q.material.clone();MT[res].name='minerai-'+res;MT[res].color.set(TEINTE[res]).convertSRGBToLinear();if(res!=='fer'&&res!=='cuivre')MT[res].metalness=0}q.material=MT[res]}})});
      if(!V.Forage)return r;const a0=r.anim;let tc=(b.x*7+b.y*13)%8;// chaque foreuse a son propre temps
      const pose=()=>{const u=tc%8,l=x=>x*x*(3-2*x),d=tc/2%1*CRAN;V.Forage.position.y=V.Forage.userData.p0.y-.5*(u<6?u/6:1-l((u-6)/2));
        const m=V.MineraiTapis;if(m){m.position.x=m.userData.p0.x+d;m.position.y=m.userData.p0.y-d*PENTE}if(V.MineraiBac)V.MineraiBac.rotation.y=tc*1.2};
      pose();
      return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);if(b.work){tc+=dt;pose()}}})}}

  // centrale à vapeur : le charbon traverse le foyer en 30 s sur la grille mobile (noir, braise, cendre), puis tombe dans la benne ;
  // sans combustible, les flammes tombent, la grille et la turbine s'arrêtent et les braises redeviennent noires.
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM),VX=2.8/30,FG=new Map();let verre=null,flamme=null,braise=null;
    // flamme : dégradé du jaune (pied) au rouge éteint (pointe), en lumière ajoutée
    const degrade=g=>{if(FG.has(g))return FG.get(g);const q=g.clone(),P=q.attributes.position,C=[];q.computeBoundingBox();const y0=q.boundingBox.min.y,h=q.boundingBox.max.y-y0||1;
      for(let i=0;i<P.count;i++){const u=(P.getY(i)-y0)/h;C.push(1-.75*u*u,.62*(1-u)*(1-u)+.05,.16*(1-u)**3)}q.setAttribute('color',new THREE.Float32BufferAttribute(C,3));FG.set(g,q);return q};
    B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(!r||k!=='vapeur')return r;
      const V={};g.traverse(n=>{if(/^(GrainF|GrilleF|FlammeF\d|Turbine|Verriere)$/.test(n.name)&&!V[n.name]){V[n.name]=n;n.userData.dyn=1}});if(!V.GrainF||!V.GrilleF)return r;
      if(V.Verriere)V.Verriere.traverse(q=>{if(!q.isMesh)return;if(!verre){verre=q.material.clone();verre.name='verriereV';verre.transparent=true;verre.opacity=.1;verre.depthWrite=false}q.material=verre;q.castShadow=false});
      const FL=[0,1,2,3,4].map(i=>V['FlammeF'+i]).filter(Boolean);
      FL.forEach(f=>f.traverse(q=>{if(!q.isMesh)return;flamme=flamme||new THREE.MeshBasicMaterial({name:'flammeV',vertexColors:true,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending});q.geometry=degrade(q.geometry);q.material=flamme;q.castShadow=q.receiveShadow=false}));
      V.GrainF.traverse(n=>{if(n.name==='BraiseF')n.traverse(q=>{if(!q.isMesh)return;braise=braise||new THREE.MeshStandardMaterial({name:'braiseV',color:0x1c0502,roughness:1,emissive:0xd81a02,emissiveIntensity:.75,flatShading:true});q.material=braise;q.castShadow=false})});
      const G=[V.GrainF];for(let i=1;i<30;i++){const c=V.GrainF.clone(true);V.GrainF.parent.add(c);c.userData.dyn=1;c.rotation.y=i*1.3;G.push(c)}
      const N=G.map(c=>['NoirF','BraiseF','CendreF'].map(q=>c.getObjectByName(q))),a0=r.anim,ph=(b.x*7+b.y*13)%30||0;let tc=ph,p=0;
      const pose=t=>{V.GrilleF.position.x=(tc*VX)%.2;G.forEach((c,i)=>{const u=(tc+i)%31.6,l=i%3,q=Math.max(0,u-30);c.position.set(-1.78+Math.min(u,30)*VX+q*.42,.79-q*.07-Math.max(0,q-1.3)*1.2,[.02,-.5,-1.02][l]+(i%5-2)*.04);
          const e=u<6.5+l?0:u<23.5+l*1.3?(p>.08?1:0):2;N[i].forEach((o,j)=>{if(o)o.visible=j===e})});
        FL.forEach((f,i)=>{f.visible=p>.08;f.scale.set(1+.1*Math.sin(t*5+i*2),p*(.95+.25*Math.sin(t*7.3+i*1.7)+.14*Math.sin(t*13+i)),1)})};pose(0);
      return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);const v=b.work!==false&&b.staff!==false?Math.min(1,(b.kwP||0)/EN.vapeur.kw):0;p+=(v-p)*Math.min(1,dt*.6);if(p<.004&&v===0){if(p===0)return;p=0}
        tc+=dt*p;if(V.Turbine)V.Turbine.rotation.x+=dt*7*p;pose(t)}})}}

  // mine d'uranium : une benne toutes les 6 s (10 / min) ; elle monte, bascule dans la trémie, redescend. h = hauteur au-dessus de la
  // pose du fichier ; une fois par tour, un minerai pauvre passe sous le portique et il est poussé dans le bac de rebut.
  // extracteur de terres rares : la roue, le tapis montant et le tambour magnétique ralentissent doucement à l'arrêt.
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM),NOMS=/^(SkipU|EtrierU|ChargeU|CableU|MoletteU|TreuilU|MineraiU|PoussoirU|RebutU|RoueT|TambourM|MotteT|GrainT)$/;
    const ss=(u,p,q)=>{const x=Math.max(0,Math.min(1,(u-p)/(q-p)));return x*x*(3-2*x)};
    // trajets des minerais [secondes, x, y, z] : chaque morceau suit le sien du début à la fin, puis disparaît caché (caisson, bac, fosse)
    const TRAJ=(o,P,t)=>{const n=P.length;o.visible=t>=0&&t<P[n-1][0];if(!o.visible)return;let i=1;while(t>P[i][0])i++;const a=P[i-1],b=P[i],f=(t-a[0])/(b[0]-a[0]);o.position.set(a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f)},
      ARC=(t0,a0,a1,v,z)=>{const L=[],n=Math.ceil(Math.abs(a1-a0)/15);for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;L.push([t0+Math.abs(a1-a0)*i/n*Math.PI/180/v,.64+.36*Math.cos(a),1.56+.36*Math.sin(a),z])}return L},
      TU=[[0,-.08,1.46,.5],[.22,-.08,1.08,.5],[3.76,1.16,1.08,.5]],
      TR=[[0,-.08,1.46,.5],[.22,-.08,1.08,.5],[2.79,.82,1.08,.5],[3.15,.82,1.08,.73],[3.3,.82,1.02,.8],[3.75,.82,.82,1.2],[4,.82,.68,1.4]],
      TM=[[0,-.95,1.7,.76],[.35,-.95,1.6,.44],[.5,-.93,1.59,.32],[3.6,.32,2.16,.32]],
      TG=[...TM,...ARC(3.85,105,-35,1.1,.38),[6.38,1.16,1.24,.45]],TS=[...TM,...ARC(3.85,125,185,2.1,.36),[4.6,.28,1.15,.34],[5.4,-.24,.58,.4],[5.6,-.42,.32,.54]],
      COPIES=(o,n)=>{const L=[o];for(let i=1;i<n;i++){const c=o.clone(true);o.parent.add(c);c.userData.dyn=1;c.rotation.y=i*1.3;L.push(c)}return L};
    B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(!r||k!=='minu'&&k!=='mint')return r;
      const V={};g.traverse(n=>{if(NOMS.test(n.name)&&!V[n.name]){V[n.name]=n;n.userData.dyn=1;n.userData.p0=n.position.clone()}});
      if(!(k==='minu'?V.SkipU:V.RoueT))return r;const a0=r.anim,p=(n,a)=>V[n].userData.p0[a];let tc=(b.x*7+b.y*13)%6,w=0;
      const MU=V.MineraiU?COPIES(V.MineraiU,5):0,GT=V.GrainT?COPIES(V.GrainT,4):0,ST=V.MotteT?COPIES(V.MotteT,4):0;
      const pose=k==='minu'?()=>{const u=tc%6,h=-.95+3.2*(ss(u,0,2.2)-ss(u,3.4,5.4)),bas=ss(u,2.2,2.7)-ss(u,3,3.4);
          for(const n of['SkipU','EtrierU'])V[n].position.y=p(n,'y')+h;V.SkipU.rotation.z=-1.95*bas;V.ChargeU.visible=u<2.6||u>5.6;
          V.CableU.scale.y=(4.25-1.2-h)/3.05;V.MoletteU.rotation.x=-h/.42;V.TreuilU.rotation.x=-h/.26;MU.forEach((o,i)=>TRAJ(o,TU,(tc+i+1)%6));
          TRAJ(V.RebutU,TR,u);V.PoussoirU.position.z=p('PoussoirU','z')+.3*(ss(u,2.79,3.15)-ss(u,3.25,3.8))}
        :()=>{V.RoueT.rotation.z=tc*.7;V.TambourM.rotation.z=-tc*1.1;GT.forEach((o,i)=>TRAJ(o,TG,(tc+i*1.6)%6.4));ST.forEach((o,i)=>TRAJ(o,TS,(tc+i*1.6+.8)%6.4))};
      pose();
      return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);w+=((b.work?1:0)-w)*Math.min(1,dt*1.5);if(w>.004){tc+=dt*w;pose()}}})}}

  // exploitation forestière (25/12) : un tour de 9,6 s, même mouvement que dans la vitrine (FORET). La grue prend une grume sur le tas et la
  // pose sur les rouleaux ; la scie la coupe en trois billots, qui passent le rideau du sas. Tout ralentit doucement à l'arrêt.
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);
    const poseF=(V,t)=>{const u=((t%9.6)+9.6)%9.6,s=(a,b)=>{const x=Math.max(0,Math.min(1,(u-a)/(b-a)));return x*x*(3-2*x)},R=.95,
        f=Math.PI*(s(1,3.2)-s(5.6,8)),h=1.25*(s(.3,1)-s(3.2,4.1)+s(4.5,5.5)-s(8,9.3))+.085*(s(3.2,4.1)-s(4.5,5.5)),o=.6*(s(0,.3)-s(4.1,4.4));
      V.GrueF.rotation.y=f;V.GrappinF.rotation.y=-f;V.GrappinF.position.y=V.GrappinF.userData.p0.y+h;V.MachF0.rotation.x=o;V.MachF1.rotation.x=-o;
      V.BrasS.rotation.x=-.373*(s(1.2,1.55)-s(1.6,1.9)+s(2.4,2.75)-s(2.8,3.1));
      const a=.95*s(.5,1.15),b=.4*s(2,2.4),D=[a+1.025*s(1.9,2.7),a+b+1.025*s(3.1,3.9),a+b+.4*s(3.3,3.7)+1.025*s(3.6,4.35)];
      for(let i=0;i<3;i++){const q=V['Billot'+i],p=q.userData.p0;if(u<4.4)q.position.set(p.x+D[i],p.y,p.z);else q.position.set(p.x+R*Math.sin(f),p.y+h,p.z-R+R*Math.cos(f))}};
    B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(!r||k!=='saw')return r;const V={};
      g.traverse(n=>{if(/^(GrueF|GrappinF|MachF[01]|BrasS|LameF|Billot[012])$/.test(n.name)&&!V[n.name]){V[n.name]=n;n.userData.dyn=1;n.userData.p0=n.position.clone()}});
      if(!V.GrueF||!V.Billot2)return r;const a0=r.anim;let tc=((b.x||0)*7+(b.y||0)*13)%9.6,w=0;poseF(V,tc);
      return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);w+=((b.work?1:0)-w)*Math.min(1,dt*1.5);if(w>.004){tc+=dt*w;poseF(V,tc);V.LameF.rotation.x-=dt*14*w}}})}}

  // hangars (25/12) : les casiers se remplissent selon le stock commun, partagé entre les hangars ; le transtockeur fait un tour (9 s, même mouvement
  // que HANGAR dans la vitrine) quand une pièce entre ou quand un drone part (b.mv, compté dans sim.js, fusee.js et drones.js), puis revient au sas
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM),SEUIL=[40,300,800,2000];
    const poseH=(V,t)=>{const N=((Math.floor(t/9)%3)+3)%3,u=((t%9)+9)%9,s=(a,b)=>{const x=Math.max(0,Math.min(1,(u-a)/(b-a)));return x*x*(3-2*x)},C=[0,1,2].map(i=>V['CaisseM'+i]),A=C[N].userData.p0,B=C[(N+1)%3].userData.p0,xi=1.75,xo=-1.65,ya=.95,z=.02;
      const x=xi+(A.x-xi)*s(.7,2.1)+(B.x-A.x)*s(3.5,4.6)+(xo-B.x)*s(5.8,7)+(xi-xo)*s(7.6,8.9),y=ya+(A.y-ya)*s(.7,2.1)+(B.y-A.y)*s(3.5,4.6)+(ya-B.y)*s(5.8,7)+.03*s(.7,2.1)-.06*s(2.8,3)+.06*s(5.1,5.3)-.03*s(5.8,7),f=(A.z-z)*(s(2.2,2.8)-s(3,3.5)+s(4.6,5.1)-s(5.3,5.8));
      V.TranslH.position.x=V.TranslH.userData.p0.x+x-xi;V.NacelleH.position.y=V.NacelleH.userData.p0.y+y-ya;V.FourcheH.position.z=V.FourcheH.userData.p0.z+f;for(const c of C)c.position.copy(c.userData.p0);
      if(u<3)C[N].position.set(x+.7*(1-s(0,.7)),u>2.2?Math.max(y,A.y):y,z+f);const c=C[(N+1)%3];if(u>7.55)c.position.set(xo-.75,ya,z);else if(u>5.1)c.position.set(x-.75*s(7,7.5),u<5.8?Math.max(y,B.y):y,z+f)};
    B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(!r||k!=='depot')return r;const V={};
      g.traverse(n=>{if(/^(TranslH|NacelleH|FourcheH|CaisseM[012]|StockH[1-4])$/.test(n.name)&&!V[n.name]){V[n.name]=n;n.userData.dyn=1;n.userData.p0=n.position.clone()}});
      if(!V.TranslH||!V.CaisseM2)return r;const a0=r.anim;let tc=0,on=false,vu=b.mv||0,ts=0,nv=-1;
      const range=()=>{let s=0,h=0;for(const q in S.st)s+=S.st[q]||0;for(const q of S.b)if(q.k==='depot')h++;s/=h||1;
        let n=SEUIL.filter(q=>s>=q).length;if(nv>n&&s>SEUIL[nv-1]*.9)n=nv;/* pas de va-et-vient autour d'un seuil */if(n===nv)return;nv=n;for(let i=1;i<5;i++)if(V['StockH'+i])V['StockH'+i].visible=i<=n};
      poseH(V,0);range();
      return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);if((ts+=dt)>.5){ts=0;range()}if(!dt)return;
        if(!on){if((b.mv||0)===vu)return;on=true;vu=b.mv}
        const n=Math.floor(tc/9);tc+=dt;if(Math.floor(tc/9)>n){if((b.mv||0)===vu){on=false;tc=(n+1)*9%27}else vu=b.mv}poseH(V,tc)}})}}

  // tour logistique (26/12) : élévateurs et volets suivent les cargos (b.el, tenu par drones.js), la jauge du mât montre ce que la tour contient (0 à 200).
  // Les conteneurs du modèle sont retirés : le jeu dessine les siens, à la couleur de la ressource
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);
    B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(!r||k!=='tour')return r;const V={},X=[];
      g.traverse(n=>{if(/^ContT[01]$/.test(n.name))X.push(n);else if(/^(Elev[01]|VoletT[0-3]|JaugeT)$/.test(n.name)&&!V[n.name]){V[n.name]=n;n.userData.dyn=1;n.userData.p0=n.position.clone()}});
      X.forEach(n=>n.parent.remove(n));if(!V.Elev1||!V.JaugeT)return r;const a0=r.anim;let j=-1;
      const pose=dt=>{const q=Math.max(.004,Math.min(1,(b.n||0)/200));j=j<0?q:j+(q-j)*Math.min(1,dt*3);V.JaugeT.scale.y=j;
        for(let i=0;i<2;i++){const e=b.el&&b.el[i]||{h:0,o:0},o=e.o*e.o*(3-2*e.o)*.66;V['Elev'+i].position.y=V['Elev'+i].userData.p0.y+e.h;
          V['VoletT'+2*i].position.x=V['VoletT'+2*i].userData.p0.x-o;V['VoletT'+(2*i+1)].position.x=V['VoletT'+(2*i+1)].userData.p0.x+o}};
      pose(0);return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);pose(dt)}})}}

  // aire de stockage (26/12) : l'écran du toit montre l'icône de ce qu'elle contient, les deux jauges avancent avec le remplissage. L'icône était dessinée par le
  // fichier des chasseurs, pas repris quand la défense a été mise de côté (19/12). Aires posées en nombre : un seul dessin par ressource, un seul pour toutes les jauges
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM),base=window.R3HOOK||{},EY=2.03,JX=-1.15,JY=1.985;// mesures de nb6.SK6
    B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k==='stock'){const X=[];g.traverse(n=>{if(n.name==='JaugeS')X.push(n)});X.forEach(n=>n.parent.remove(n))}return r};
    const E={sc:null,ecr:new Map(),jau:null,vu:new Map()};window.AH_STK=E;
    window.R3HOOK=Object.assign({},base,{init(o){if(base.init)base.init(o);E.sc=o.scene;E.ecr.clear();E.jau=null;E.vu.clear()},
      draw(dt,t,o){if(base.draw)base.draw(dt,t,o);const T=THREE;if(!E.sc||typeof R3==='undefined'||!R3||!R3.BR)return;
        const lot=(m,n,geo,mat)=>{if(m&&m.instanceMatrix.count>=n)return m;if(m)E.sc.remove(m);const q=new T.InstancedMesh(m?m.geometry:geo(),m?m.material:mat(),Math.max(16,n*2));q.frustumCulled=false;q.count=0;E.sc.add(q);return q};
        const L=[],par={};if(window.B3D&&B3D.on&&B3D.sc&&B3D.sc.stockage)for(const b of S.b){if(b.k!=='stock'||b.vueCode)continue;const q=R3.BR.get(b.id);if(!q||q.rise<1||!b.res||!(b.n>0))continue;L.push([b,q.g]);par[b.res]=(par[b.res]||0)+1}
        const O=E.o||(E.o=new T.Object3D()),yc=o.cam.yaw,Q=Math.PI/2,ids=new Set();
        for(const r in par)E.ecr.set(r,lot(E.ecr.get(r),par[r],()=>new T.PlaneGeometry(1.5,1.5).rotateX(-Q),()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
          x.fillStyle='#1d2228';x.fillRect(0,0,128,128);x.strokeStyle='#5fd4ff';x.lineWidth=4;x.strokeRect(4,4,120,120);
          // l'icône est recadrée au plus près : les photos des objets n'ont pas toutes les mêmes marges
          const k=document.createElement('canvas');k.width=k.height=256;const y=k.getContext('2d');iconRes(y,r,128,128,80);const D=y.getImageData(0,0,256,256).data;let x0=256,y0=256,x1=0,y1=0;
          for(let j=0;j<256;j++)for(let i=0;i<256;i++)if(D[(j*256+i)*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
          if(x1>x0&&y1>y0){const w=x1-x0+1,h=y1-y0+1,z=104/Math.max(w,h);x.imageSmoothingQuality='high';x.drawImage(k,x0,y0,w,h,64-w*z/2,64-h*z/2,w*z,h*z)}const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;return new T.MeshBasicMaterial({map:tx,toneMapped:false})}));
        if(L.length)E.jau=lot(E.jau,L.length,()=>{let m=null;const n=B3D.sc.stockage.getObjectByName('JaugeS');n.updateMatrixWorld(true);n.traverse(q=>{if(q.isMesh)m=q});E.jm=m.material;
          return m.geometry.clone().applyMatrix4(new T.Matrix4().copy(n.matrixWorld).invert().multiply(m.matrixWorld))},()=>E.jm);
        const nb={};let j=0;for(const[b,g]of L){ids.add(b.id);let v=E.vu.get(b.id);const f=Math.min(1,b.n/SCAP);if(!v)E.vu.set(b.id,v={f,a:null});v.f+=(f-v.f)*Math.min(1,dt*3);
          // l'icône reste à l'endroit pour la caméra : quart de tour le plus proche, changé seulement passé 52° d'écart
          const e=v.a===null?9:Math.abs(Math.atan2(Math.sin(yc-v.a),Math.cos(yc-v.a)));if(e>.91)v.a=Math.round(yc/Q)*Q;
          O.scale.set(1,1,1);O.position.set(g.position.x,g.position.y+EY,g.position.z);O.rotation.set(0,v.a,0);O.updateMatrix();const im=E.ecr.get(b.res),i=nb[b.res]=(nb[b.res]||0)+1;im.setMatrixAt(i-1,O.matrix);
          const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);O.position.set(g.position.x+JX*c,g.position.y+JY,g.position.z-JX*s);O.rotation.set(0,g.rotation.y,0);O.scale.x=Math.max(.004,v.f);O.updateMatrix();E.jau.setMatrixAt(j++,O.matrix)}
        for(const[r,im]of E.ecr){im.count=nb[r]||0;im.visible=im.count>0;im.instanceMatrix.needsUpdate=true}if(E.jau){E.jau.count=j;E.jau.visible=j>0;E.jau.instanceMatrix.needsUpdate=true}
        for(const id of E.vu.keys())if(!ids.has(id))E.vu.delete(id)}})}

  // poteaux et pylônes (26/12) : posés par centaines, dessinés en une fois chacun, tournés selon la ligne (R3.AXE, calculé avec les câbles). L'anneau du transformateur
  // est bleu quand le courant arrive, orange s'il est faible, éteint sinon. Seuls ceux qui sont à l'écran (ombre comprise) sont dessinés
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM),base=window.R3HOOK||{},NOM={pole:'poteau',hv:'pylone'},E={sc:null,L:{}};window.AH_POT=E;let inv=null;
    const pieces=k=>{if(E.L[k])return E.L[k];const T=THREE,sc=B3D.sc[NOM[k]].clone(true),P={},lum=(n,c)=>{const o=sc.getObjectByName(n);if(!o)return;o.updateMatrixWorld(true);let m=null;o.traverse(q=>{if(q.isMesh)m=q});P[n]={g:m.geometry.clone().applyMatrix4(m.matrixWorld),mt:new T.MeshBasicMaterial({color:c})};o.parent.remove(o)};
        sc.updateMatrixWorld(true);lum('LueurE',0xffffff);lum('BaliseE',0xff4a3a);const M=new Map();sc.traverse(q=>{if(!q.isMesh)return;if(!M.has(q.material))M.set(q.material,[]);M.get(q.material).push(q)});let i=0;
        for(const[mt,L]of M)for(const q of L)P['c'+i++]={g:q.geometry.clone().applyMatrix4(q.matrixWorld),mt,ombre:true};return E.L[k]={P,im:{},cap:0}};
    // le bâtiment lui-même ne garde que des formes invisibles, pour le viser à la souris et l'encadrer
    B3DM.batiment=function(k,g,b,H){if(!NOM[k]||!B3D.sc[NOM[k]])return bt(k,g,b,H);if(!inv)inv=new THREE.MeshBasicMaterial({transparent:true,opacity:0});const vis=new THREE.Group();vis.name='ViseE';g.add(vis);
      const P=pieces(k).P;for(const n in P){const m=new THREE.Mesh(P[n].g,inv);m.visible=false;m.userData.solo=1;m.userData.dyn=1;vis.add(m)}g.userData.vis=vis;return{}};
    const BL=[new THREE.Color(0x3aa8ff),new THREE.Color(0xff9a2e),new THREE.Color(0x2a3440)].map(c=>c.convertSRGBToLinear()),O=new THREE.Object3D(),F=new THREE.Frustum(),FM=new THREE.Matrix4(),SP=new THREE.Sphere();
    window.R3HOOK=Object.assign({},base,{init(o){if(base.init)base.init(o);E.sc=o.scene;E.L={}},
      draw(dt,t,o){if(base.draw)base.draw(dt,t,o);if(!E.sc||typeof R3==='undefined'||!R3||!R3.BR)return;const T=THREE,on=window.B3D&&B3D.on;
        o.camera.updateMatrixWorld();FM.multiplyMatrices(o.camera.projectionMatrix,o.camera.matrixWorldInverse);F.setFromProjectionMatrix(FM);const V={pole:[],hv:[]};
        if(on)for(const b of S.b){if(!NOM[b.k])continue;const q=R3.BR.get(b.id);if(!q||!q.g.userData.vis)continue;SP.center.set(q.g.position.x,3.5,q.g.position.z);SP.radius=b.k==='hv'?11:7;if(F.intersectsSphere(SP))V[b.k].push([b,q.g])}
        const etat=b=>!S.on||!S.on.has(b)||!S.pw||!(S.pw.sup>0)?2:S.pw.r<.999?1:0;E.nb={};
        for(const k in V){const L=V[k],n=L.length;E.nb[k]=n;if(!n&&!E.L[k])continue;const D=pieces(k);
          if(D.cap<n){D.cap=Math.max(32,n*2);for(const p in D.P){if(D.im[p]){E.sc.remove(D.im[p]);if(D.im[p].dispose)D.im[p].dispose()}const im=D.im[p]=new T.InstancedMesh(D.P[p].g,D.P[p].mt,D.cap);im.frustumCulled=false;im.castShadow=im.receiveShadow=!!D.P[p].ombre;if(p==='LueurE')im.setColorAt(0,BL[0]);E.sc.add(im)}}
          for(let i=0;i<n;i++){const[b,g]=L[i],a=R3.AXE.has(b.id)?R3.AXE.get(b.id):g.rotation.y;const v=g.userData.vis;if(v.rotation.y!==a-g.rotation.y)v.rotation.y=a-g.rotation.y;
            O.position.copy(g.position);O.rotation.set(0,a,0);O.scale.copy(g.scale);O.updateMatrix();for(const p in D.im)D.im[p].setMatrixAt(i,O.matrix);D.im.LueurE.setColorAt(i,BL[etat(b)])}
          for(const p in D.im){const im=D.im[p];im.count=n;im.visible=n>0;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}}}})}

  // plateaux des séparateurs (26/12) : dessinés en une fois. Tapis d'arrivée de niveau I ou II : le plateau pivote avec chaque marchandise (il est symétrique, un demi-tour
  // vaut zéro) ; niveau III : il tourne sans s'arrêter tant que ça passe, et ralentit quand c'est bouché ou vide
  if(typeof FZHOOK!=='undefined'){const dessin=FZHOOK.draw,P={sc:null,im:null,cap:0,f:null,m:new WeakMap(),L:[],v:-1,o:null};window.AH_PLA=P;
    FZHOOK.draw=function(dt,t,o){dessin.call(this,dt,t,o);if(!this.T||!window.B3D||!B3D.sc||!B3D.sc['separateur-plateau'])return;const T=THREE;if(P.sc!==this.scene){P.sc=this.scene;P.cap=0;P.im=null}
      if(P.v!==S.ver||P.S!==S){P.v=S.ver;P.S=S;P.L=S.b.filter(b=>b.k==='split')}const n=P.L.length;if(!n||!B3D.on){if(P.im)P.im.count=0;return}
      P.f=P.f||B3DM.fusion('separateur-plateau');P.o=P.o||new T.Object3D();
      if(P.cap<n){P.cap=Math.max(32,n*2);if(P.im){P.sc.remove(P.im);if(P.im.dispose)P.im.dispose()}P.im=new T.InstancedMesh(P.f.g,P.f.mat,P.cap);P.im.frustumCulled=false;P.im.receiveShadow=true;P.sc.add(P.im)}
      const PI=Math.PI;let k=0;for(const b of P.L){let m=P.m.get(b);if(!m)P.m.set(b,m={a:0,w:0});const e=bAt(b.x-D[b.d][0],b.y-D[b.d][1]),mk=e&&e.k==='belt'?e.mk||1:e&&isNode(e)?S.bmkMax||1:1,va=b.item&&!b.stuck;
        if(!S.paused){const d=dt*(S.speed||1);m.w+=((mk>2&&va?BELTV[3]*PI*2/3:0)-m.w)*Math.min(1,d*(va?6:2.5));
          if(m.w>.4)m.a-=m.w*d;else{const s=b.item&&b.p>=.35?splitOut(b):-1,r=s<0?0:(s-b.d+4)%4,q=r===1?-PI/2:r===3?PI/2:0;let g=(((q-m.a+PI/2)%PI)+PI)%PI-PI/2;const vx=8*BELTV[mk]/1.5*d;m.a+=Math.max(-vx,Math.min(vx,g))}}
        const br=typeof R3!=='undefined'&&R3&&R3.BR&&R3.BR.get(b.id);if(br&&br.rise<1)continue;P.o.position.set(b.x+.5,0,b.y+.5);P.o.rotation.y=-b.d*PI/2+m.a;P.o.updateMatrix();P.im.setMatrixAt(k++,P.o.matrix)}
      P.im.count=k;P.im.instanceMatrix.needsUpdate=true}}
  // drones de construction (26/12) : dessinés en une fois par pièce, quel que soit leur nombre. La caisse voyage dans la pince jusqu'à la fin du chantier, les rondins d'un arbre
  // abattu au retour ; le rayon part de la tête, sous le nez, qui se tourne vers le chantier. Sans le modèle : le drone écrit en code (fusee.js)
  if(typeof FZHOOK!=='undefined'){const dessin=FZHOOK.draw,D={sc:null,P:null,cap:0,m:new WeakMap()};window.AH_DRC=D;const NOMS=['Helice0','Helice1','Helice2','Helice3','DoigtD0','DoigtD1','TeteD','CaisseD','RondinsD'],OMBRE=/^(corps|Helice|CaisseD|RondinsD)/;
    const prep=()=>{const T=THREE,sc=B3D.sc.drone.clone(true),P=[],piece=(nom,m,inv)=>P.push({nom,g:m.geometry.clone().applyMatrix4(inv?inv.clone().multiply(m.matrixWorld):m.matrixWorld),mt:m.material,im:null});sc.updateMatrixWorld(true);D.p0={};
      for(const n of NOMS){const o=sc.getObjectByName(n);if(!o)continue;o.updateMatrixWorld(true);D.p0[n]=new T.Vector3().setFromMatrixPosition(o.matrixWorld);const inv=new T.Matrix4().makeTranslation(-D.p0[n].x,-D.p0[n].y,-D.p0[n].z);o.traverse(q=>{if(q.isMesh)piece(n,q,inv)});o.parent.remove(o)}
      sc.traverse(q=>{if(q.isMesh)piece('corps',q)});P.push({nom:'jauge',g:new T.BoxGeometry(.18,.006,.034).translate(.09,0,0),mt:new T.MeshBasicMaterial({color:new T.Color(0x35b4ff).convertSRGBToLinear()}),im:null});D.p0.jauge=new T.Vector3(-.18,.74,0);return P};
    let A=null;
    FZHOOK.draw=function(dt,t,o){dessin.call(this,dt,t,o);if(!this.T||!window.B3D||!B3D.sc||!B3D.sc.drone)return;const T=THREE,n=S.cd.length;
      if(D.sc!==this.scene){D.sc=this.scene;D.cap=0;if(D.P)for(const p of D.P)p.im=null}if(!D.P)D.P=prep();
      if(!A)A={M:new T.Matrix4(),L:new T.Matrix4(),W:new T.Matrix4(),q:new T.Quaternion(),q1:new T.Quaternion(),e:new T.Euler(0,0,0,'YXZ'),v:new T.Vector3(),b:new T.Vector3(),u:new T.Vector3(1,1,1),bas:new T.Vector3(0,-1,0)};
      if(!D.cap||D.cap<n){D.cap=Math.max(16,n*2);for(const p of D.P){if(p.im){D.sc.remove(p.im);if(p.im.dispose)p.im.dispose()}p.im=new T.InstancedMesh(p.g,p.mt,D.cap);p.im.frustumCulled=false;p.im.castShadow=OMBRE.test(p.nom);p.im.receiveShadow=p.nom!=='jauge';D.sc.add(p.im)}}
      const N={},par={};for(const p of D.P){N[p.nom]=0;(par[p.nom]=par[p.nom]||[]).push(p)}
      const met=(nom,W)=>{const L=par[nom];if(!L)return;for(const p of L)p.im.setMatrixAt(N[nom],W);N[nom]++};
      for(let i=0;i<n;i++){const d=S.cd[i],h=this.cdP[i];if(!h)continue;h.g.visible=false;let m=D.m.get(d);if(!m)D.m.set(d,m={r:0,a:i*1.7,p:1,b:.4+.6*((i*.37)%1),inc:0,ta:new T.Quaternion()});
        const g=d.task&&d.task[d.ti],vol=d.st!=='dock',bois=d.load>0,caisse=!bois&&(d.st==='go'||d.st==='work')&&!!g&&!!g.gh,k=Math.min(1,dt*5);
        m.r+=((vol?1:0)-m.r)*Math.min(1,dt*3);m.a+=dt*42*m.r;m.p+=((caisse||bois?0:.5)-m.p)*k;m.b=Math.max(.12,Math.min(1,m.b+dt*(vol?-.012:.09)));m.inc+=(h.g.rotation.z-m.inc)*k;
        // l'origine du modèle est au sol, celle du jeu au ventre du drone (0,24 au-dessus de l'aire)
        A.v.copy(h.g.position);A.v.y-=.24;A.e.set(0,h.g.rotation.y,m.inc);A.q.setFromEuler(A.e);A.M.compose(A.v,A.q,A.u);met('corps',A.M);
        const mob=(nom,q,s)=>{const c=D.p0[nom];if(!c)return;A.L.compose(c,q,s||A.u);A.W.multiplyMatrices(A.M,A.L);met(nom,A.W)};
        for(let r=0;r<4;r++)mob('Helice'+r,A.q1.setFromAxisAngle(A.v.set(0,1,0),(r===0||r===3?1:-1)*(m.a+r)));
        mob('DoigtD0',A.q1.setFromAxisAngle(A.v.set(1,0,0),-m.p));mob('DoigtD1',A.q1.setFromAxisAngle(A.v,m.p));A.q1.identity();if(caisse)mob('CaisseD',A.q1);if(bois)mob('RondinsD',A.q1);mob('jauge',A.q1,A.v.set(m.b,1,1));
        // la tête vise le bout du rayon, et le rayon part de la buse
        const R=h.beam,vis=D.p0.TeteD;if(R.visible&&vis){A.b.set(0,0,R.scale.z).applyQuaternion(R.quaternion).add(R.position);A.L.copy(A.M).invert();A.v.copy(A.b).applyMatrix4(A.L).sub(vis).normalize();A.q1.setFromUnitVectors(A.bas,A.v);m.ta.slerp(A.q1,Math.min(1,dt*10));
          A.v.set(0,-.13,0).applyQuaternion(m.ta).add(vis).applyMatrix4(A.M);R.position.copy(A.v);R.lookAt(A.b);R.scale.z=A.v.distanceTo(A.b)}else m.ta.slerp(A.q1.identity(),Math.min(1,dt*4));
        mob('TeteD',m.ta)}
      for(const p of D.P){p.im.count=N[p.nom];p.im.visible=N[p.nom]>0;p.im.instanceMatrix.needsUpdate=true}D.nb=N}}

  // ---- icônes de secours ----
  iconRes=(f=>function(c,it,x,y,r){if(!OBJ56[it]&&it!=='paquet5'&&it!=='paquet6')return f(c,it,x,y,r);c.save();c.translate(x,y);const R_=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a*r,b*r,w*r,h*r)},O=(a,b,s,col)=>{c.fillStyle=col;c.beginPath();c.arc(a*r,b*r,s*r,0,7);c.fill()};
    if(it==='uranium'){O(0,0,.7,'#5f8a2a');O(-.2,-.2,.3,'#a8f05a')}
    else if(it==='combustible'){R_(-.85,-.25,1.7,.5,'#9aa654');R_(-.85,-.25,.3,.5,'#c8e85a');R_(.55,-.25,.3,.5,'#c8e85a')}
    else if(it==='cable'){c.strokeStyle='#2b2f35';c.lineWidth=r*.3;c.beginPath();c.arc(0,0,r*.55,0,7);c.stroke()}
    else if(it==='lineaire'){R_(-.9,-.3,1.8,.6,'#3b6fb0');for(let k=0;k<4;k++)R_(-.7+k*.4,-.3,.15,.6,'#9cc4ef')}
    else if(it==='grimpeur'){R_(-.6,-.6,1.2,1.2,'#e2ad2b');R_(-.12,-.9,.24,1.8,'#2b2f35')}
    else if(it==='terres'){O(0,0,.7,'#8a54b8');O(.2,-.2,.25,'#e0c0ff')}
    else if(it==='supra'){O(0,0,.75,'#7fd8f0');O(0,0,.35,'#1f2a36')}
    else if(it==='processeur'){R_(-.7,-.7,1.4,1.4,'#1f2a36');R_(-.35,-.35,.7,.7,'#c8a040')}
    else if(it==='module'){R_(-.8,-.5,1.6,1,'#e7e5df');R_(-.8,-.1,1.6,.2,'#2f7fc8')}
    else if(it==='coeur'){O(0,0,.75,'#ff7a2a');O(0,0,.35,'#fff0c0')}
    else{const P=PAQ[it];R_(-.7,-.7,1.4,1.4,P.col);R_(-.7,-.7,1.4,.3,P.col2);c.fillStyle='#fff';c.font='700 '+Math.round(r*.8)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(it==='paquet5'?'V':'VI',0,r*.25)}
    c.restore()})(iconRes);
}
