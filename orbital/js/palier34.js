/* ======================================================================
   palier34.js (Orbital Corp, lot 4 du 19/12) : les paliers 3 (« Tour d'ancrage ») et 4 (« Le câble »).
   Palier 3, ouvert par la phase 2 de l'ascenseur :
   - Aciérie (6 × 5) : 2 lingots + 1 charbon → 1 acier (10 / min) ; l'assembleuse I en fait des poutres (2 aciers → 1 poutre).
   - Four à arc (5 × 5, gourmand en courant) : 2 sable siliceux + 1 charbon → 1 silicium (10 / min) ; l'assembleuse II
     en fait des semi-conducteurs (1 silicium + 2 fils) et le paquet III (1 semi-conducteur + 1 poutre).
   - Géothermie : quelques sources chaudes sur l'île (S.srcs, 4 × 4, réservées) ; une centrale géothermique (5 × 5)
     posée dessus donne 40 kW sans rien brûler.
   - Phase 3 de l'ascenseur : 600 poutres, 300 semi-conducteurs, 200 moteurs.
   Palier 4, ouvert par la phase 3 :
   - Pompe et conduites (énergie.js) servent au pétrole : le puits (4 × 4, sur une nappe) pousse 40 pétrole / min dans
     les conduites qui le touchent ; la raffinerie (7 × 5) boit 2 pétrole et sort 1 plastique ET 1 résine (20 / min),
     chacun par sa trappe : si l'un des deux n'est pas emporté, elle s'arrête.
   - Fibre de carbone (assembleuse II : 2 charbon + 1 résine), fabricateur (7 × 5, trois entrées) : microcontrôleur
     (1 circuit + 2 semi-conducteurs + 1 plastique) ; paquet IV (assembleuse II : 1 microcontrôleur + 2 fibres).
   - Phase 4 : 1000 fibres, 200 microcontrôleurs, 400 poutres.
   Modèles Blender provisoires (paliers.py, à refaire d'après Nano Banana). Chargé après port.js, avant ui.js.
   ====================================================================== */
const P34={geo:40,puits:40,raff:40};// kW d'une centrale géothermique ; pétrole / min d'un puits et bu par une raffinerie
const OBJ34={acier:['Acier','Acier','#8d98a6'],poutre:['Poutres d\'acier','Poutre','#5d6875'],silicium:['Silicium','Silicium','#5b5f8a'],
  semi:['Semi-conducteurs','Semi-cond.','#3a3f4a'],petrole:['Pétrole','Pétrole','#2a2522'],plastique:['Plastique','Plastique','#e9e4d6'],
  resine:['Résine','Résine','#c98a2a'],fibre:['Fibre de carbone','Fibre','#24272c'],micro:['Microcontrôleurs','Micro','#2e7a6a']};
if(window.FUSEE){
  // ---- les ressources ----
  for(const[k,[n,c]]of Object.entries(OBJ34)){if(!RES.includes(k))RES.push(k);RN[k]=n;RC[k]=c}
  Object.assign(PAQ,{paquet3:{nom:'Paquet de recherche III',court:'Paquet III',col:'#2fa06a',col2:'#aef0c8'},paquet4:{nom:'Paquet de recherche IV',court:'Paquet IV',col:'#8a4fd0',col2:'#d8bcff'}});
  for(const p of['paquet3','paquet4']){if(!RES.includes(p))RES.push(p);RN[p]=PAQ[p].nom;RC[p]=PAQ[p].court}
  if(typeof TLRES!=='undefined')for(const k of['acier','poutre','silicium','semi','plastique','resine','fibre','micro'])if(!TLRES.includes(k))TLRES.push(k);

  // ---- les machines ----
  Object.assign(K,{
    acierie:{nom:'Aciérie',court:'Aciérie',w:6,h:5,cost:{beton:20,plaque:12,moteur:4},kw:8,colon:1,inp:{lingot:2,charbon:1},outR:'acier',n:1,cad:10,tech:'acier',
      in:[[2,1],[2,3]],out:[[0,2]],desc:'Lingots de fer et charbon, par les deux trappes de gauche : 2 lingots + 1 charbon donnent 1 acier (10 / min).'},
    fourarc:{nom:'Four à arc',court:'Four à arc',w:5,h:5,cost:{beton:16,plaque:10,circuit:6},kw:20,colon:1,inp:{silice:2,charbon:1},outR:'silicium',n:1,cad:10,tech:'silicium',
      in:[[2,1],[2,3]],out:[[0,2]],desc:'Sable siliceux et charbon : 2 sable + 1 charbon donnent 1 silicium (10 / min). Trois électrodes, un gros appétit : 20 kW.'},
    geo:{nom:'Centrale géothermique',court:'Géothermie',w:5,h:5,cost:{beton:30,plaque:12,moteur:6},tech:'geo',
      desc:'Se pose sur une source chaude (on les voit fumer sur l\'île) : '+P34.geo+' kW sans rien brûler. Alimente à 9 cases autour.'},
    puits:{nom:'Puits de pétrole',court:'Puits',w:4,h:4,cost:{acier:10,plaque:8,moteur:4},kw:5,tech:'petrole',
      desc:'Se pose sur une nappe de pétrole (au moins la moitié de l\'empreinte) : il pousse '+P34.puits+' pétrole / min dans les conduites qui le touchent.'},
    raff:{nom:'Raffinerie',court:'Raffinerie',w:7,h:5,cost:{acier:20,beton:20,circuit:10},kw:10,colon:1,inp:{petrole:2},outR:'plastique',n:1,cad:20,tech:'petrole',
      out:[[0,1],[0,3]],desc:'Le pétrole arrive par une conduite qui la touche. 2 pétrole donnent 1 plastique (trappe de droite, en haut) ET 1 résine (en bas), 20 / min chacun : si l\'un des deux n\'est pas emporté, elle s\'arrête.'},
    fab:{nom:'Fabricateur',court:'Fabricateur',w:7,h:5,cost:{acier:16,poutre:10,circuit:10},kw:12,colon:1,inp:{circuit:1,semi:2,plastique:1},outR:'micro',n:1,cad:5,tech:'fab',
      in:[[2,0],[2,2],[2,4]],out:[[0,2]],desc:'Trois trappes d\'entrée pour les pièces à trois ingrédients : 1 circuit + 2 semi-conducteurs + 1 plastique donnent 1 microcontrôleur (5 / min).'}});
  MACH.push('acierie','fourarc','raff','fab');
  PROD.geo=b=>P34.geo;PW.geo={cov:RCOV,link:99,top:5};
  Object.assign(HPMAX,{acierie:120,fourarc:100,geo:120,puits:60,raff:140,fab:120});Object.assign(SIGK,{acierie:3,fourarc:3,raff:3,fab:1.5,puits:1});
  {const i=TOOLS.findIndex(t=>t.k==='rm');TOOLS.splice(i,0,{k:'acierie'},{k:'fourarc'},{k:'raff'},{k:'fab'},{k:'puits'},{k:'geo'})}
  {const u=CATS.find(c=>c.id==='usi');if(u)u.ks.push('acierie','fourarc','raff','fab');const e=CATS.find(c=>c.id==='ext');if(e)e.ks.push('puits');const n=CATS.find(c=>c.id==='ene');if(n)n.ks.push('geo')}
  Object.assign(ICON,{acierie:'<path d="M3 21h18M5 21v-8h9v8"/><path d="M14 21V9h5v12"/><path d="M8 13c0-3 2-4 4-4"/><path d="M16 9V4"/>',
    fourarc:'<path d="M4 21h16"/><path d="M6 21v-6a6 6 0 0 1 12 0v6"/><path d="M9 11V3M12 10V3M15 11V3"/>',
    geo:'<path d="M3 21h18"/><path d="M6 21c1-4 1-8 0-12h6c-1 4-1 8 0 12"/><path d="M15 21v-6h5v6"/><path d="M8 6c0-1.5 1.5-2 1.5-3.5M11 6c0-1.5 1.5-2 1.5-3.5"/>',
    puits:'<path d="M3 21h18"/><path d="M7 21l4-12 4 12"/><path d="M3 8l15-3 1 3"/><path d="M18 8v8"/>',
    raff:'<path d="M3 21h18"/><rect x="5" y="4" width="4" height="17" rx="1"/><path d="M5 9h4M5 14h4"/><path d="M12 21v-8h8v8"/><circle cx="16" cy="9" r="2.5"/>',
    fab:'<path d="M3 21h18M4 21V10l8-5 8 5v11"/><path d="M8 21v-6h8v6"/><path d="M9 10h6"/>'});
  Object.assign(LBL,{acierie:'ACIÉRIE',fourarc:'FOUR À ARC',geo:'GÉOTHERMIE',puits:'PUITS',raff:'RAFFINERIE',fab:'FABRICATEUR'});
  if(typeof B3D_K!=='undefined')Object.assign(B3D_K,{acierie:'acierie',fourarc:'fourarc',geo:'geothermie',puits:'puits',raff:'raffinerie',fab:'fabricateur'});

  // ---- les recettes des assembleuses ----
  R1.poutre={nom:'Poutre d\'acier',inp:{acier:2},out:'poutre',n:1,cad:10,tech:'acier',txt:'2 aciers → 1 poutre d\'acier'};
  Object.assign(RASM,{
    semi:{nom:'Semi-conducteur',inp:{silicium:1,fil:2},out:'semi',n:1,cad:10,tech:'silicium'},
    paquet3:{nom:'Paquet de recherche III',inp:{semi:1,poutre:1},out:'paquet3',n:1,cad:10,tech:'silicium'},
    fibre:{nom:'Fibre de carbone',inp:{charbon:2,resine:1},out:'fibre',n:1,cad:10,tech:'fibre'},
    paquet4:{nom:'Paquet de recherche IV',inp:{micro:1,fibre:2},out:'paquet4',n:1,cad:5,tech:'fab'}});
  K.asm.desc+=' Avec les paliers 3 et 4 : semi-conducteurs, paquet III, fibre de carbone, paquet IV.';
  refugeRecs=(f=>function(RECS,SUPPLY,RECETTE_){f(RECS,SUPPLY,RECETTE_);
    RECS.push({r:'acier',by:'acierie',inp:K.acierie.inp,n:1,rate:10,tech:'acier'},{r:'poutre',by:'asm1',inp:R1.poutre.inp,n:1,rate:10,tech:'acier'},
      {r:'silicium',by:'fourarc',inp:K.fourarc.inp,n:1,rate:10,tech:'silicium'},
      {r:'petrole',by:'puits',rate:P34.puits,note:'sur une nappe de pétrole, par les conduites',tech:'petrole'},
      {r:'plastique',by:'raff',inp:{petrole:2},n:1,rate:20,tech:'petrole'},{r:'resine',by:'raff',inp:{petrole:2},n:1,rate:20,tech:'petrole'},
      {r:'micro',by:'fab',inp:K.fab.inp,n:1,rate:5,tech:'fab'});
    for(const k of['semi','paquet3','fibre','paquet4']){const R=RASM[k];if(!RECS.some(x=>x.r===R.out&&x.by==='asm'))RECS.push({r:R.out,by:'asm',inp:R.inp,n:R.n,rate:R.cad,tech:R.tech});SUPPLY[R.out]=['assembleuse II sur '+R.nom.toLowerCase(),R.cad]}
    Object.assign(SUPPLY,{acier:['aciérie',10],poutre:['assembleuse I sur la poutre',10],silicium:['four à arc',10],petrole:['puits de pétrole',P34.puits],plastique:['raffinerie',20],resine:['raffinerie',20],micro:['fabricateur',5]});
    Object.assign(RECETTE_,{acierie:'2 lingots + 1 charbon → 1 acier',fourarc:'2 sable + 1 charbon → 1 silicium',raff:'2 pétrole → plastique + résine',fab:'circuit + 2 semi-conducteurs + plastique → microcontrôleur'})})(refugeRecs);
  setTimeout(()=>{if(typeof PACKOF!=='undefined')Object.assign(PACKOF,{acier:'la recherche « L\'acier et les poutres »',silicium:'la recherche « Le silicium »',geo:'la recherche « La géothermie »',
    petrole:'la recherche « Le pétrole »',fibre:'la recherche « La fibre de carbone »',fab:'la recherche « Le fabricateur »'})},0);

  // ---- les phases 3 et 4 de l'ascenseur ----
  Object.assign(ETAPES[2],{need:{poutre:600,semi:300,moteur:200},don:'la tour d\'ancrage s\'élève ; le palier 4 de la recherche s\'ouvre (pétrole, fibre de carbone, fabricateur)'});
  Object.assign(ETAPES[3],{need:{fibre:1000,micro:200,poutre:400},don:'le câble monte dans le ciel ; le palier 5 de la recherche s\'ouvre (uranium, fission, grimpeurs)'});
  if(typeof PORTIONS!=='undefined'){PORTIONS[4]=PORTIONS[4]||'Après le câble'}

  // ---- l'arbre : paliers 3 et 4 ----
  {const T_=id=>TECHS.find(t=>t.id===id),vrai=(id,o)=>{let t=T_(id);if(!t){t={id};const i=TECHS.findIndex(q=>q.por>o.por);TECHS.splice(i<0?TECHS.length:i,0,t)}delete t.avenir;Object.assign(t,o);TK[id]=t};
    vrai('acier',{por:2,nom:'L\'acier et les poutres',cost:{paquet1:60,paquet2:60},don:'L\'aciérie (2 lingots + 1 charbon → 1 acier) et la poutre d\'acier à l\'assembleuse I',fait(){S.tech.acier=true}});
    vrai('silicium',{por:2,nom:'Le silicium',req:['acier'],cost:{paquet2:100},don:'Le four à arc (sable + charbon → silicium), les semi-conducteurs et le paquet III à l\'assembleuse II',fait(){S.tech.silicium=true}});
    vrai('geo',{por:2,nom:'La géothermie',cost:{paquet1:40,paquet2:80},don:'La centrale géothermique sur les sources chaudes de l\'île : '+P34.geo+' kW chacune',fait(){S.tech.geo=true}});
    vrai('conduites',{por:3,nom:'Pompe et conduites',cost:{paquet2:30,paquet3:30},don:'Tracer des conduites : elles porteront le pétrole des puits aux raffineries'});
    vrai('petrole',{por:3,nom:'Le pétrole',req:['conduites'],cost:{paquet3:50},don:'Le puits sur les nappes de pétrole et la raffinerie : plastique et résine',fait(){S.tech.petrole=true}});
    vrai('fibre',{por:3,nom:'La fibre de carbone',req:['petrole'],cost:{paquet3:60},don:'Assembleuse II : 2 charbon + 1 résine → 1 fibre de carbone',fait(){S.tech.fibre=true}});
    vrai('fab',{por:3,nom:'Le fabricateur',req:['petrole'],cost:{paquet2:40,paquet3:80},don:'La machine à trois entrées : microcontrôleurs, et le paquet IV',fait(){S.tech.fab=true}});
    vrai('fission',{por:4,nom:'La fission',avenir:1,cost:{paquet4:100},don:'Uranium, enrichisseur et centrale à fission (palier 5, prochaine version)'})}
  const T34=['acier','silicium','geo','petrole','fibre','fab'];
  newGame=(f=>function(){f();for(const t of T34)S.tech[t]=false;S.srcs=placerSources()})(newGame);
  {const r0=AH_RCH.rejouer;AH_RCH.rejouer=function(){for(const t of T34)S.tech[t]=false;return r0()}}

  // ---- les sources chaudes : quelques carrés 4 × 4 de prairie, choisis à la création de la carte ----
  function placerSources(){const L=[],C=[[262,196],[338,236],[402,150],[470,206],[160,252],[560,262],[125,170],[300,120]];
    const ok=(x,y)=>{for(let j=-1;j<5;j++)for(let i=-1;i<5;i++){const c=cell(x+i,y+j);if(!c||c.b||c.zone||c.t!=='herbe')return false}return true};
    for(const[cx,cy]of C){let f=null;for(let r=0;r<40&&!f;r+=2)for(let a=0;a<16&&!f;a++){const x=Math.round(cx+r*Math.cos(a*Math.PI/8)),y=Math.round(cy+r*Math.sin(a*Math.PI/8));
        if(ok(x,y)&&!L.some(s=>Math.abs(s.x-x)<12&&Math.abs(s.y-y)<12))f={x,y}}if(f)L.push(f)}
    return L}
  const srcAt=(x,y)=>(S.srcs||[]).find(s=>x>=s.x&&y>=s.y&&x<s.x+4&&y<s.y+4);
  const surSource=(x,y,fw,fh)=>{const n=new Map();for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const s=srcAt(x+i,y+j);if(s)n.set(s,(n.get(s)||0)+1)}return n};
  const nappe=(x,y,fw,fh)=>{let n=0;for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const f=IL&&IL.futAt(x+i+.5,y+j+.5);if(f&&f[0]==='petrole'&&f[1]<.5)n++}return n};
  why=(f=>function(k,x,y,d){const w=f(k,x,y,d);if(w||k==='rm'||!K[k])return w;const[fw,fh]=dims(k,d),src=surSource(x,y,fw,fh);
    if(k==='geo'){if(![...src.values()].some(n=>n>=12))return'à poser sur une source chaude (elles fument, il y en a '+(S.srcs||[]).length+' sur l\'île)';return null}
    // rien d'autre sur une source, tapis et poteaux compris (26/12 : elle a du relief) ; une partie d'avant garde ce qui y était
    if(src.size&&!PASSAGE.libre)return'une source chaude est là : réservée à la centrale géothermique';
    if(k==='puits'&&nappe(x,y,fw,fh)<fw*fh/2)return'il faut au moins la moitié de l\'empreinte sur une nappe de pétrole';
    return null})(why);

  // ---- la raffinerie : le pétrole des conduites remplit sa réserve ; chaque cycle sort aussi une résine, chaque objet par sa trappe ----
  step=(f=>function(dt){if(S.paused)return f(dt);const R=S.b.filter(b=>b.k==='raff'),po=R.map(b=>b.po||0),t0=S.statT;
    for(const b of R){b.inv.petrole=Math.min(8,(b.inv.petrole||0)+P34.raff/60*dt*(b.petR||0))}
    const r=f(dt);const reset=S.statT<t0;
    R.forEach((b,i)=>{const d=reset?((b.hw.length?b.hw[b.hw.length-1].po:0)-po[i]+(b.po||0)):(b.po||0)-po[i];for(let k=0;k<d;k++)b.out.push('resine');if(d>0)cnt(S.fl.p,'resine',d)});
    return r})(step);
  push=(f=>function(src,it){if(src.k!=='raff')return f(src,it);const o=src.P.outs[it==='resine'?1:0];return!!o&&pushTo(src,o.x-D[o.d][0],o.y-D[o.d][1],o.d,it)})(push);

  window.AH_P34={P34,K,why:(...a)=>why(...a),srcAt,nappe,mkB:(...a)=>mkB(...a),W};// pour les essais

  // ---- fiches ----
  RINSP.geo=(b,L)=>{const on=S.on&&S.on.has(b);return L('Puissance',P34.geo+' kW')+`<div class="st ${on?'ok':'bad'}">${on?'Reliée au réseau':'Pas reliée : un poteau à moins de 9 cases'}</div><div class="tip">La vapeur de la source fait tourner la turbine : rien à brûler, peu de place. Les sources sont rares : choisis bien où tirer tes lignes.</div>`};
  RINSP.puits=(b,L)=>{const r=S.eauN&&S.eauN.lien.get(b);return L('Débit',Math.round(b.petD||0)+' / '+P34.puits+' pétrole / min',b.petD>0?'ok':'bad')+L('Conduite',r>=0?'reliée':'aucune',r>=0?'ok':'bad')+
    `<div class="st ${b.work?'ok':'bad'}">${!b.cov?'Pas de courant : poteau à moins de 7 cases':r<0?'Pose une conduite qui touche le puits':!b.work?'Aucune raffinerie au bout de la conduite':'Pompe le pétrole'}</div><div class="tip">Un puits nourrit une raffinerie. Ne mélange pas l'eau et le pétrole dans la même conduite.</div>`};
  RINSP.raff=(b,L)=>{const r=S.eauN&&S.eauN.lien.get(b);return L('Pétrole en réserve',Math.floor(b.inv.petrole||0)+' / 8',(b.inv.petrole||0)>=2?'ok':'bad')+L('Conduite',r>=0?(b.petR>0?'pétrole arrive':'reliée, mais sans puits'):'aucune',b.petR>0?'ok':'bad')+
    L('Sorties','plastique en haut, résine en bas')+(b.stuck?`<div class="st bad">Arrêtée : ${b.out[0]==='resine'?'la résine':'le plastique'} n'est pas emporté</div>`:'')};

  // les conduites du pétrole : energie.js (eauStep) compte les puits et les raffineries reliés

  const VAPS={s0:.35,s1:1.5,vy:.75,life:3.6},VAPG={s0:.4,s1:1.9,vy:1.1,life:3};// vapeur du bassin, du geyser
  // ---- 3D : objets sur les tapis, sources chaudes, balancier du puits ----
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    items(RG,RM,o){if(base.items)base.items(RG,RM,o);const T=o.T,M=(c,x)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:.5},x||{}));
      RG.acier=new T.BoxGeometry(.46,.12,.24);RM.acier=M('#8d98a6',{roughness:.3,metalness:.6});
      RG.poutre=new T.BoxGeometry(.5,.14,.12);RM.poutre=M('#5d6875',{roughness:.35,metalness:.55});
      RG.silicium=new T.OctahedronGeometry(.18);RM.silicium=M('#5b5f8a',{roughness:.2,metalness:.7});
      RG.semi=new T.BoxGeometry(.3,.05,.3);RM.semi=M('#3a3f4a',{roughness:.3,metalness:.4,emissive:new T.Color('#2a6ad8'),emissiveIntensity:.15});
      RG.plastique=new T.CylinderGeometry(.16,.16,.22,10);RM.plastique=M('#e9e4d6',{roughness:.6});
      RG.resine=new T.CylinderGeometry(.15,.13,.26,10);RM.resine=M('#c98a2a',{roughness:.25,transparent:true,opacity:.9});
      RG.fibre=new T.CylinderGeometry(.12,.12,.36,12);RG.fibre.rotateZ(Math.PI/2);RM.fibre=M('#24272c',{roughness:.3,metalness:.3});
      RG.micro=new T.BoxGeometry(.26,.06,.26);RM.micro=M('#2e7a6a',{roughness:.35,metalness:.3,emissive:new T.Color('#2ee0a0'),emissiveIntensity:.2});
      for(const p of['paquet3','paquet4']){RG[p]=new T.BoxGeometry(.3,.3,.3);RM[p]=M(PAQ[p].col,{roughness:.35,metalness:.1,emissive:new T.Color(PAQ[p].col),emissiveIntensity:.25})}},
    draw(dt,t,o){if(base.draw)base.draw(dt,t,o);if(!S||!S.srcs||!window.B3D||!B3D.sc.source)return;
      const Wd=typeof R3!=='undefined'&&R3&&R3.world;if(!Wd)return;
      if(this.srcK!==S.srcs||this.srcW!==Wd){this.srcK=S.srcs;if(this.srcG&&this.srcG.parent)this.srcG.parent.remove(this.srcG);this.srcW=Wd;const g=new THREE.Group();this.srcG=g;Wd.add(g);
        this.srcM=S.srcs.map(s=>{const m=B3DM.copie('source');m.position.set(s.x+2,0,s.y+2);g.add(m);return m});this.srcV=-1;
        this.srcA=SOURCE_ANIM(THREE,this.srcM,(p,fort)=>o.vapeur(p,fort?VAPG:VAPS));g.add(this.srcA.g)}
      // cachée sous la centrale ; aplatie si une partie d'avant le 26/12 y avait posé des tapis ou des poteaux
      if(this.srcV!==S.ver){this.srcV=S.ver;this.srcE=S.srcs.map((s,i)=>{const c=cell(s.x+1,s.y+1),geo=c&&c.b&&c.b.k==='geo';let pris=false;for(let j=0;j<4;j++)for(let k=0;k<4;k++){const q=cell(s.x+k,s.y+j);if(q&&q.b)pris=true}
          const m=this.srcM[i];m.visible=!geo;m.scale.y=pris&&!geo?.12:1;m.updateMatrix();return geo||pris?0:1})}
      const cam=o.cam;this.srcA.anim(Math.min(dt,.1),i=>{if(!this.srcE[i])return 0;const s=S.srcs[i];return cam&&Math.hypot(cam.tx-s.x-2,cam.tz-s.y-2)+cam.dist*.6>70?1:2})
      }});
  // le balancier et les manivelles du puits
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='puits'||!r)return r;
    let bal=null,man=null,bri=null;const BL=[],PM=[],PB=[];g.traverse(n=>{if(n.name==='Balancier'){bal=n;n.userData.dyn=1}if(n.name==='Manivelle'){man=n;n.userData.dyn=1}if(n.name==='Bride')bri=n;
      const m=/^(Bielle|PinM|PinB)(\d)$/.exec(n.name);if(m){({Bielle:BL,PinM:PM,PinB:PB})[m[1]][+m[2]]=n;if(m[1]==='Bielle')n.userData.dyn=1}});
    // la bride reste verticale ; chaque bielle suit le maneton (manivelle) et pointe vers l'égaliseur (balancier)
    g.updateMatrixWorld(true);const D0=BL.map((n,i)=>PM[i]&&PB[i]?n.parent.worldToLocal(PB[i].getWorldPosition(new THREE.Vector3())).sub(n.parent.worldToLocal(PM[i].getWorldPosition(new THREE.Vector3()))).normalize():null);
    const va=new THREE.Vector3(),vb=new THREE.Vector3(),W0=bri?g.worldToLocal(bri.getWorldPosition(new THREE.Vector3())):null,P0=bri?bri.position.clone():null;// la tige coulisse à la verticale de la tête de puits
    const a0=r.anim;let ph=0;return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);if(b.work)ph+=dt*1.6;if(bal)bal.rotation.z=Math.sin(ph)*.26;if(man)man.rotation.z=-ph;if(bri&&bal){bri.rotation.z=-bal.rotation.z;bri.position.copy(P0);bal.updateMatrixWorld(true);g.worldToLocal(bri.parent.localToWorld(va.copy(P0)));va.set(W0.x,va.y,W0.z);bri.position.copy(bri.parent.worldToLocal(g.localToWorld(va)))}
      if(BL.length&&bal&&man){bal.updateMatrixWorld(true);man.updateMatrixWorld(true);BL.forEach((n,i)=>{if(!D0[i])return;PM[i].getWorldPosition(va);PB[i].getWorldPosition(vb);n.parent.worldToLocal(va);n.parent.worldToLocal(vb);
        n.position.copy(va);n.quaternion.setFromUnitVectors(D0[i],vb.sub(va).normalize())})}}})}}

  // four à arc : les électrodes montent et descendent dans la cuve, le chariot porte la lingotière jusqu'au hall de sortie
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='fourarc'||!r)return r;
    let el=null,ch=null;g.traverse(n=>{if(n.name==='Electrodes'){el=n;n.userData.dyn=1}if(n.name==='Chariot'){ch=n;n.userData.dyn=1}});
    const E0=el&&el.position.y,C0=ch&&ch.position.x,a0=r.anim;let te=0,tc=0;
    // navette de 12 s : remplissage sous la rigole, aller (lissé), arrêt dans le hall, retour
    const nav=u=>{const L=1.3,s=x=>x*x*(3-2*x);u%=12;return u<5?0:u<7.5?L*s((u-5)/2.5):u<9?L:L*(1-s((u-9)/3))};
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);if(b.work){te+=dt;tc+=dt}
      if(el)el.position.y=E0+.12*Math.sin(te*.8)*(.7+.3*Math.sin(te*3.1));if(ch)ch.position.x=C0+nav(tc)}})}}

  // aciérie, un cycle de 12 s (2 aciers) : la poche se remplit au four, va au répartiteur, s'y vide et revient ; la lance souffle, la brame coupée part dans le hall
  // centrale géothermique : la turbine prend de la vitesse quand la centrale est reliée au réseau et ralentit doucement sinon ; verrière transparente (une matière partagée)
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);let verre=null;B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='geo'||!r)return r;
    let tu=null;g.traverse(n=>{if(n.name==='Turbine'){tu=n;n.userData.dyn=1}
      if(n.name==='Verriere'){n.userData.dyn=1;n.traverse(q=>{if(!q.isMesh)return;if(!verre){verre=q.material.clone();verre.name='verriere';verre.transparent=true;verre.opacity=.22;verre.depthWrite=false}q.material=verre;q.castShadow=false})}});
    if(!tu)return r;const a0=r.anim;let w=0;
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);w+=((S.on&&S.on.has(b)?7:0)-w)*Math.min(1,dt*.7);tu.rotation.x+=dt*w}})}}

  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='acierie'||!r)return r;
    const V={};g.traverse(n=>{if(/^(Poche|Bain|Lance|JetFour|JetPoche|Brame)$/.test(n.name)){V[n.name]=n;n.userData.dyn=1;n.userData.p0=n.position.clone()}});
    if(!V.Poche)return r;const a0=r.anim;let tc=0;
    const pose=marche=>{const u=tc*14/12%14,s=(d,f)=>{const x=Math.max(0,Math.min(1,(u-d)/(f-d)));return x*x*(3-2*x)},P=n=>V[n].userData.p0;
      V.Poche.position.z=P('Poche').z+1.4*(s(3.4,6)-s(10,12.8));V.Bain.position.y=P('Bain').y-.32*(1-s(.3,3.1)+s(6.4,9.4));
      V.Lance.position.y=P('Lance').y-.55*(s(4,5)-s(11.5,12.5));
      V.JetFour.visible=marche&&u>.2&&u<3.1;V.JetPoche.visible=marche&&u>6.3&&u<9.5;
      V.Brame.visible=u>6.8&&u<13;V.Brame.position.x=P('Brame').x+.34*s(7,10);V.Brame.position.z=P('Brame').z-.6*s(10.4,12.8)};
    pose(false);
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);if(b.work)tc+=dt;pose(!!b.work)}})}}

  // raffinerie, un pas de 3 s (le rythme de la recette) : le carrousel avance d'une place (0 pot vide lâché, 2 remplissage, 4 départ vers le hall, 5 vide), la presse forme une bobine
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='raff'||!r)return r;
    const V={};g.traverse(n=>{if(/^(Agitateur\d|Flamme|Moule|Bobines|Carrousel|PotSortie|Buse|JetResine|Pot\d|Resine\d)$/.test(n.name)){V[n.name]=n;n.userData.dyn=1;n.userData.p0=n.position.clone()}});
    if(!V.Carrousel)return r;const a0=r.anim,P=k=>V[k].userData.p0;let tc=0;
    const pose=marche=>{const n=Math.floor(tc/3),u=tc-3*n,s=(d,f)=>{const x=Math.max(0,Math.min(1,(u-d)/(f-d)));return x*x*(3-2*x)};
      V.Moule.position.y=P('Moule').y-.32*(s(1.2,1.8)-s(2.4,3));V.Bobines.position.x=P('Bobines').x+(u<1.9?.5*s(0,1):0);
      V.Carrousel.rotation.y=-(n%6-1+s(0,1))*Math.PI/3;V.PotSortie.visible=u<1.9;V.PotSortie.position.x=P('PotSortie').x+1.07*s(0,1.8);
      V.Buse.position.y=P('Buse').y-.1*(s(1.1,1.5)-s(2.5,2.9));V.JetResine.visible=marche&&u>1.5&&u<2.5;V.Flamme.visible=marche;
      for(let k=0;k<6;k++){const t=(k+n)%6,p=V['Pot'+k],q=V['Resine'+k];p.visible=t===0?u>1.1:t!==5;p.position.y=P('Pot'+k).y+(t===0?.26*(1-s(1.1,1.6)):0);
        q.visible=t===3||t===4||t===2&&u>1.6;q.position.y=P('Resine'+k).y-(t===2?.14*(1-s(1.6,2.5)):0)}};
    pose(false);
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);if(b.work){tc+=dt;for(const k of['Agitateur0','Agitateur1'])V[k].rotation.y+=dt*3;
        V.Flamme.scale.set(1+.08*Math.sin(t*11),1+.16*Math.sin(t*7)+.1*Math.sin(t*17),1+.08*Math.cos(t*9))}pose(!!b.work)}})}}

  // fabricateur : les cartes avancent sur le convoyeur, les robots vont de la bobine à la carte, la presse descend
  if(typeof B3DM!=='undefined'){const bt=B3DM.batiment.bind(B3DM);B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='fab'||!r)return r;
    let ca=null,pr=null;const RB=[];g.traverse(n=>{if(n.name==='Cartes'){ca=n;n.userData.dyn=1}if(n.name==='Presse'){pr=n;n.userData.dyn=1}const m=/^Robot(\d)$/.exec(n.name);if(m){RB[+m[1]]=n;n.userData.dyn=1}});
    const C0=ca&&ca.position.x,P0=pr&&pr.position.y,a0=r.anim,sm=x=>x*x*(3-2*x);let tt=0;
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);if(b.work)tt+=dt;if(ca)ca.position.x=C0+(tt*.25)%.5;
      RB.forEach((n,i)=>{if(!n)return;const u=(tt*.5+i*.33)%2;n.rotation.y=-Math.PI*(u<1?sm(u):sm(2-u))});
      if(pr)pr.position.y=P0-.1*Math.max(0,Math.sin(((tt*.5)%2)*Math.PI))}})}}

  // ---- icônes (de secours : les photos 3D des ressources n'existent pas encore pour ces objets) ----
  iconRes=(f=>function(c,it,x,y,r){if(!OBJ34[it]&&it!=='paquet3'&&it!=='paquet4')return f(c,it,x,y,r);c.save();c.translate(x,y);const R_=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a*r,b*r,w*r,h*r)};
    if(it==='acier'){c.fillStyle='#8d98a6';c.beginPath();c.moveTo(-r*.9,r*.3);c.lineTo(-r*.5,-r*.4);c.lineTo(r*.9,-r*.4);c.lineTo(r*.5,r*.3);c.closePath();c.fill();R_(-.9,.3,1.4,.3,'#5d6875')}
    else if(it==='poutre'){R_(-.9,-.6,1.8,.25,'#5d6875');R_(-.9,.35,1.8,.25,'#5d6875');R_(-.12,-.4,.24,.8,'#7a8592')}
    else if(it==='silicium'){c.fillStyle='#5b5f8a';c.beginPath();c.moveTo(0,-r*.9);c.lineTo(r*.7,0);c.lineTo(0,r*.9);c.lineTo(-r*.7,0);c.closePath();c.fill();c.fillStyle='#a9aee8';c.beginPath();c.moveTo(0,-r*.9);c.lineTo(r*.7,0);c.lineTo(0,0);c.closePath();c.fill()}
    else if(it==='semi'){R_(-.6,-.6,1.2,1.2,'#3a3f4a');for(let k=0;k<4;k++){R_(-.85,-.5+k*.3,.25,.12,'#c9ced3');R_(.6,-.5+k*.3,.25,.12,'#c9ced3')}R_(-.3,-.3,.6,.6,'#5a8ad8')}
    else if(it==='petrole'){c.fillStyle='#2a2522';c.beginPath();c.moveTo(0,-r*.9);c.quadraticCurveTo(r*.8,r*.1,0,r*.8);c.quadraticCurveTo(-r*.8,r*.1,0,-r*.9);c.fill()}
    else if(it==='plastique'){R_(-.6,-.7,1.2,1.4,'#e9e4d6');R_(-.6,-.2,1.2,.2,'#b9b2a0')}
    else if(it==='resine'){c.fillStyle='#c98a2a';c.beginPath();c.arc(0,r*.15,r*.65,0,7);c.fill();c.fillStyle='#ffd9a0';c.beginPath();c.arc(-r*.2,-r*.05,r*.18,0,7);c.fill()}
    else if(it==='fibre'){c.strokeStyle='#24272c';c.lineWidth=r*.25;for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(-r*.9,k*r*.35);c.lineTo(r*.9,k*r*.35);c.stroke()}}
    else if(it==='micro'){R_(-.6,-.6,1.2,1.2,'#2e7a6a');for(let k=0;k<3;k++){R_(-.45+k*.35,-.85,.15,.25,'#e6c25a');R_(-.45+k*.35,.6,.15,.25,'#e6c25a')}R_(-.25,-.25,.5,.5,'#1d1f22')}
    else{const P=PAQ[it];R_(-.7,-.7,1.4,1.4,P.col);R_(-.7,-.7,1.4,.3,P.col2)}
    c.restore()})(iconRes);
}
