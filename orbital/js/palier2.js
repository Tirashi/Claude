/* ======================================================================
   palier2.js (Orbital Corp, lot 2 du 19/12) : la recherche à paquets I et II et le palier 2 (« Ancrage »).
   - Paquet I : 2 engrenages (assembleuse I, 10 / min). Paquet II : 1 circuit + 1 aimant (assembleuse II, 10 / min).
   - Le sable siliceux (gisements « silice » de l'île, à l'ouest) : foreuse après la recherche « Le verre », puis la
     fonderie fond 2 sable → 1 verre (15 / min ; une foreuse en nourrit une).
   - L'assembleuse II, au choix dans sa fiche : circuit (1 plaque + 3 fils), aimant (1 lingot + 2 fils), moteur électrique
     (2 engrenages + 1 aimant), batterie (2 lingots de cuivre + 1 plaque), paquet II (1 circuit + 1 aimant).
   - Le banc de batteries (3 × 3, recherche « Batteries ») : il garde le courant en trop et le rend quand le vent tombe
     (5 kW au plus, 20 kW·min de réserve).
   - L'arbre de recherche recalé sur les phases : « Dès le départ » (paquet I seul), « Après les fondations » (le palier 2),
     puis les paliers suivants, annoncés.
   - Phase 2 de l'ascenseur (dans fusee.js) : 300 circuits, 200 aimants, 300 verres, 100 moteurs.
   Chargé après ascenseur.js, avant ui.js.
   ====================================================================== */
const BANC={kw:5,cap:20*60};// débit (kW) et réserve (kW·s) d'un banc de batteries
const OBJ2={silice:['Sable siliceux','Sable','#e6d9a8'],verre:['Verre','Verre','#9fe3ef'],circuit:['Circuits imprimés','Circuit','#2f9a5a'],
  aimant:['Aimants','Aimant','#c8423a'],batterie:['Batteries','Batterie','#e0b23a']};
if(window.FUSEE){
  // ---- les ressources ----
  for(const[k,[n,c]]of Object.entries(OBJ2)){if(!RES.includes(k))RES.push(k);RN[k]=n;RC[k]=c}
  RN.moteur='Moteurs électriques';RC.moteur='Moteur';
  ORE.push('silice');FLAT.push('silice');VRAC.push('silice');
  if(typeof TLRES!=='undefined')for(const k of['silice','verre','circuit','aimant','batterie','engrenage'])if(!TLRES.includes(k))TLRES.push(k);
  setTimeout(()=>{Object.assign(TERR,{silice:'Gisement de sable siliceux'});Object.assign(TD,{silice:'foreuse (recherche « Le verre ») ou tapis.'})},0);// TERR et TD : ui.js
  K.drill.desc='Se pose sur un gisement (au moins la moitié de l\'empreinte) : fer, charbon, calcaire, puis cuivre et sable siliceux avec la recherche. 30 minerais / min.';
  K.smelter.desc=(K.smelter.desc||'')+' Elle fond aussi le cuivre (recherche « Le cuivre ») et le sable siliceux : 2 sable → 1 verre (recherche « Le verre »).';

  // ---- les recettes ----
  R1.paquet1=Object.assign(R1.paquet1||{},{nom:'Paquet de recherche I',inp:{engrenage:2},out:'paquet1',n:1,cad:10,txt:'2 engrenages → 1 paquet de recherche I'});
  for(const k of Object.keys(RASM))delete RASM[k];
  Object.assign(RASM,{
    circuit:{nom:'Circuit imprimé',inp:{plaque:1,fil:3},out:'circuit',n:1,cad:10,tech:'asm2'},
    aimant:{nom:'Aimant',inp:{lingot:1,fil:2},out:'aimant',n:1,cad:10,tech:'asm2'},
    paquet2:{nom:'Paquet de recherche II',inp:{circuit:1,aimant:1},out:'paquet2',n:1,cad:10,tech:'asm2'},
    moteur:{nom:'Moteur électrique',inp:{engrenage:2,aimant:1},out:'moteur',n:1,cad:5,tech:'moteur'},
    batterie:{nom:'Batterie',inp:{lcuivre:2,plaque:1},out:'batterie',n:1,cad:5,tech:'batterie'}});
  // une assembleuse II sans recette choisie fait des circuits
  Object.assign(K.asm,{inp:{plaque:1,fil:3},outR:'circuit',cad:10,
    desc:'Deux trappes d\'entrée à l\'arrière, une recette au choix dans sa fiche : circuits imprimés, aimants, paquet de recherche II, puis moteurs électriques et batteries avec la recherche.'});
  K.asm1.desc='Une entrée, une sortie, une recette au choix (dans sa fiche) : plaques de fer, engrenages, paquet de recherche I, ou fil de cuivre (recherche « Le cuivre »).';
  // le menu des recettes (ui.js) : on refait les lignes des assembleuses II et on ajoute le verre et le sable
  refugeRecs=(f=>function(RECS,SUPPLY,RECETTE){f(RECS,SUPPLY,RECETTE);
    for(let i=RECS.length-1;i>=0;i--)if(RECS[i].by==='asm')RECS.splice(i,1);
    {const p=RECS.find(x=>x.r==='paquet1');if(p){p.inp=R1.paquet1.inp;p.rate=R1.paquet1.cad}}
    const j=RECS.findIndex(x=>x.r==='lcuivre');
    RECS.splice(j+1,0,{r:'silice',by:'drill',rate:K.drill.cad,note:'sur un gisement de sable siliceux',tech:'verre'},{r:'verre',by:'smelter',inp:{silice:2},n:1,rate:15,tech:'verre'});
    for(const[k,R]of Object.entries(RASM))RECS.push({r:R.out,by:'asm',inp:R.inp,n:R.n,rate:R.cad,tech:R.tech});
    SUPPLY.silice=['foreuse sur le sable siliceux',K.drill.cad];SUPPLY.verre=['fonderie sur le sable siliceux',15];SUPPLY.paquet1=['assembleuse I sur le paquet I',R1.paquet1.cad];
    for(const R of Object.values(RASM))SUPPLY[R.out]=['assembleuse II sur '+R.nom.toLowerCase(),R.cad];
    RECETTE.asm='selon la recette choisie'})(refugeRecs);
  setTimeout(()=>{if(typeof PACKOF!=='undefined')Object.assign(PACKOF,{cuivre:'la recherche « Le cuivre »',verre:'la recherche « Le verre »',asm2:'la recherche « Assembleuse II »',
    moteur:'la recherche « Moteurs électriques »',batterie:'la recherche « Batteries »'})},0);

  // ---- le banc de batteries ----
  K.bat={nom:'Banc de batteries',court:'Batteries',w:3,h:3,cost:{batterie:10,beton:6,plaque:4},tech:'batterie',
    desc:'Garde le courant en trop et le rend quand il en manque (vent qui tombe) : '+BANC.kw+' kW au plus, '+BANC.cap/60+' kW·min de réserve. Relie-le au réseau par un poteau à moins de 12 cases.'};
  PROD.bat=b=>b.dis||0;PW.bat={cov:0,link:12,top:2.5};HPMAX.bat=60;
  {const i=TOOLS.findIndex(t=>t.k==='rm');TOOLS.splice(i,0,{k:'bat'})}
  {const c=CATS.find(c=>c.id==='ene');if(c&&!c.ks.includes('bat'))c.ks.push('bat')}
  ICON.bat='<rect x="4" y="7" width="16" height="12" rx="1.5"/><path d="M8 7V5h3v2M13 7V5h3v2M8 13h3M14.5 11.5v3M13 13h3"/>';LBL.bat='BATTERIES';
  // le partage : après le calcul du réseau, les bancs comblent le manque ou prennent le surplus (b.flux en kW : + charge, − décharge)
  power=(f=>function(){f();const B=S.b.filter(b=>b.k==='bat'&&S.on&&S.on.has(b));if(!B.length)return;
    let sup=S.pw.sup-B.reduce((a,b)=>a+(b.kwP||0),0);const dem=S.pw.dem;let manque=dem-sup;
    for(const b of B){b.e=b.e||0;b.flux=0;b.dis=0;b.kwP=0;
      if(manque>0&&b.e>0){const d=Math.min(BANC.kw,manque);b.dis=b.kwP=d;b.flux=-d;manque-=d;sup+=d}}
    if(manque<0)for(const b of B){if(b.e>=BANC.cap)continue;const c=Math.min(BANC.kw,-manque);b.flux=c;manque+=c;if(manque>=0)break}
    S.pw={sup,dem,r:dem?Math.min(1,sup/dem):1,load:sup?Math.min(1,dem/sup):0}})(power);
  step=(f=>function(dt){f(dt);for(const b of S.b)if(b.k==='bat'&&b.flux){b.e=Math.max(0,Math.min(BANC.cap,(b.e||0)+b.flux*dt));if(b.e<=0){b.dis=0}}})(step);
  RINSP.bat=(b,L)=>{const p=Math.round((b.e||0)/BANC.cap*100),f=b.flux||0;
    return L('Charge',p+' %')+L('Débit',f>0?'se charge · '+f.toFixed(1)+' kW':f<0?'rend '+(-f).toFixed(1)+' kW':'au repos')+
      `<div class="st ${S.on&&S.on.has(b)?'ok':'bad'}">${S.on&&S.on.has(b)?'Relié au réseau':'Pas relié : un poteau à moins de 12 cases'}</div><div class="tip">Il se charge quand les éoliennes donnent plus que l'usine ne prend, et se vide quand le vent tombe.</div>`};
  if(typeof SIGK!=='undefined')SIGK.bat=1;

  // ---- l'arbre de recherche, recalé sur les phases de l'ascenseur ----
  {const T_=id=>TECHS.find(t=>t.id===id),garde={};for(const t of TECHS)garde[t.id]=t;
    const P=(id,o)=>{const t=garde[id]||{id};delete t.avenir;delete t.req;return Object.assign(t,o)};
    const L=[
      P('drones1',{por:0,cost:{paquet1:20}}),
      P('profil',{por:0,cost:{paquet1:30}}),
      P('solaire',{por:0,cost:{paquet1:40},don:'Un champ de panneaux tracé en glissant, 1 kW par panneau (plaques et béton)'}),
      P('labo5',{por:0,cost:{paquet1:40}}),
      P('hangar2',{por:0,req:['drones1'],cost:{paquet1:40}}),
      P('portee',{por:0,cost:{paquet1:50}}),
      P('cuivre',{por:1,cost:{paquet1:30},don:'Foreuse sur le cuivre, la fonderie fond le cuivre, fil de cuivre (assembleuse I), pylône haute tension'}),
      P('verre',{por:1,nom:'Le verre',cost:{paquet1:30},don:'Foreuse sur le sable siliceux (gisements de l\'ouest), la fonderie fait le verre : 2 sable → 1 verre',fait(){S.tech.verre=true}}),
      P('asm2',{por:1,req:['cuivre'],cost:{paquet1:50},don:'L\'assembleuse II : circuits imprimés, aimants et paquet de recherche II'}),
      P('moteur',{por:1,nom:'Moteurs électriques',req:['asm2'],cost:{paquet1:40,paquet2:20},don:'Assembleuse II : 2 engrenages + 1 aimant → 1 moteur électrique',fait(){S.tech.moteur=true}}),
      P('batterie',{por:1,nom:'Batteries',req:['asm2'],cost:{paquet1:40,paquet2:30},don:'Assembleuse II : batteries ; le banc de batteries garde le courant du vent',fait(){S.tech.batterie=true}}),
      P('tours',{por:1,req:['cuivre'],cost:{paquet1:40,paquet2:10}}),
      P('tapis2',{por:1,req:['asm2'],cost:{paquet1:60,paquet2:30}}),
      P('labo8',{por:1,req:['labo5','asm2'],cost:{paquet1:60,paquet2:40}}),
      P('tapis3',{por:2,req:['tapis2'],cost:{paquet1:100,paquet2:80}}),
      P('acier',{por:2,nom:'L\'acier et les poutres',avenir:1,cost:{paquet2:100},don:'L\'aciérie : fer et charbon donnent l\'acier'}),
      P('silicium',{por:2,nom:'Le silicium',avenir:1,cost:{paquet2:120},don:'Le four à arc : sable et charbon donnent le silicium, puis les semi-conducteurs'}),
      P('geo',{por:2,nom:'La géothermie',avenir:1,cost:{paquet2:120},don:'Les sources chaudes de l\'île : beaucoup de courant sur peu de place'}),
      P('conduites',{por:3,avenir:1,cost:{paquet2:100},don:'Pomper l\'eau et le pétrole, et les conduire'}),
      P('petrole',{por:3,nom:'Le pétrole',avenir:1,req:['conduites'],cost:{paquet2:150},don:'Puits et raffinerie : plastique et résine, puis la fibre de carbone'})];
    TECHS.length=0;TECHS.push(...L);for(const k in TK)delete TK[k];for(const t of TECHS)TK[t.id]=t}
  EN.sol.cost={plaque:2,beton:1};// les panneaux solaires du palier 1, sans cuivre
  newGame=(f=>function(){f();for(const t of['verre','moteur','batterie'])S.tech[t]=false})(newGame);
  {const r0=AH_RCH.rejouer;AH_RCH.rejouer=function(){for(const t of['verre','moteur','batterie'])S.tech[t]=false;return r0()}}
  if(typeof grandeUsine==='function')grandeUsine=(f=>function(){const n=f();S.rch.done.verre=S.rch.done.asm2=true;AH_RCH.rejouer();return n})(grandeUsine);

  // ---- 3D : les objets sur les tapis, et le banc de batteries écrit en code ----
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    items(RG,RM,o){if(base.items)base.items(RG,RM,o);const T=o.T,M=(c,x)=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:.5},x||{}));
      RG.silice=new T.DodecahedronGeometry(.2);RM.silice=M('#e6d9a8',{roughness:.95});
      RG.verre=new T.BoxGeometry(.44,.06,.32);RM.verre=M('#9fe3ef',{roughness:.08,metalness:.1,transparent:true,opacity:.75,emissive:new T.Color('#3aa6c8'),emissiveIntensity:.25});
      RG.circuit=new T.BoxGeometry(.42,.05,.3);RM.circuit=M('#2f9a5a',{roughness:.4,metalness:.2,emissive:new T.Color('#1a6a3a'),emissiveIntensity:.2});
      RG.aimant=new T.TorusGeometry(.15,.065,6,12,Math.PI);RM.aimant=M('#c8423a',{roughness:.35,metalness:.5});
      RG.batterie=new T.CylinderGeometry(.13,.13,.36,12);RM.batterie=M('#e0b23a',{roughness:.35,metalness:.4})},
    models(Mo,H){if(base.models)base.models(Mo,H);const{mat,box,cyl,slab,glow}=H;
      const conc=mat('#9a9890',{roughness:.95}),corps=mat('#e7e9e6',{roughness:.45,metalness:.15}),dark=mat('#2a2e33',{roughness:.6}),jaune=mat('#e2ad2b',{roughness:.5}),
        led=mat('#7cff9a',{roughness:.3,emissive:'#3ad86a',emissiveIntensity:1});
      const code=(g,b)=>{const B=.16;slab(g,3,3,conc);const N=[];
        for(const x of[-.75,.75]){box(1.2,1.5,2.5,x,B,0,corps,g);box(1.24,.12,2.54,x,B+1.5,0,dark,g);box(1.22,.18,2.52,x,B+.25,0,jaune,g);
          for(let k=0;k<4;k++)N.push(box(.18,.1,.04,x-.3+k*.2,B+1.1,1.27,led,g))}
        cyl(.06,.5,0,B+1.6,0,dark,g,6);
        return{anim(dt,t){const p=(b.e||0)/BANC.cap;N.forEach((n,k)=>{n.visible=p>(k%4)/4+.01;if(n.material)n.material.emissiveIntensity=b.flux?.8+.4*Math.sin(t*6):.8})}}};
      const bl=()=>window.B3D&&B3D.on&&B3D.sc&&B3D.sc.batteries&&typeof B3DM!=='undefined';
      PW.bat.mat=n=>bl()&&!n.vueCode?[n.x+1.5,2.53,n.y+1.5]:null;// le câble du réseau arrive en haut du mât
      Mo.bat=(g,b)=>bl()&&!b.vueCode?banc(B3DM.batiment('bat',g,b,H),g,b):code(g,b)}});
  if(typeof B3D_K!=='undefined')B3D_K.bat='batteries';
  // banc de batteries fait dans Blender (24/12) : huit segments de jauge, impulsions sur les barres de cuivre (vers les baies quand il se
  // charge, dans l'autre sens quand il rend le courant), ventilateurs qui tournent avec le débit
  const TEINTE={};
  function banc(r,g,b){const N={},HE=[];g.traverse(n=>{N[n.name]=N[n.name]||n;if(/^Helice/.test(n.name))HE.push(n)});const a0=r&&r.anim;if(!N.NiveauB0||!N.FluxB0)return r;
    const cop=(o,n)=>{const L=[o];for(let i=1;i<n;i++){const c=o.clone(true);o.parent.add(c);L.push(c)}L.forEach(c=>c.userData.dyn=1);return L};
    // couleurs franches : la lumière cuite dans l'image paraissait blanche
    const teinte=(o,c)=>o.traverse(m=>{if(m.isMesh)m.material=TEINTE[c]=TEINTE[c]||new THREE.MeshStandardMaterial({color:0x05080a,emissive:new THREE.Color(c).convertSRGBToLinear(),emissiveIntensity:1,roughness:.5})});teinte(N.NiveauB0,'#2fd45c');teinte(N.FluxB0,'#35b4ff');
    const J=cop(N.NiveauB0,8),F=cop(N.FluxB0,4),y0=N.NiveauB0.position.y,z0=N.NiveauB0.position.z;J.forEach((c,i)=>c.position.set(i%2?.235:-.235,y0+(i>>1)*.327,z0));
    const P=[-1,1].map(d=>[[-.72,1.365,-.6],[-.72,1.365,-.17],[-.72,1.965,-.17],[d*.78,1.965,-.17],[d*.78,1.965,.24]]),L=P.map(Q=>Q.slice(1).map((q,i)=>Math.hypot(q[0]-Q[i][0],q[1]-Q[i][1],q[2]-Q[i][2]))),TT=L.map(l=>l.reduce((a,c)=>a+c,0));let ph=((b.x||0)*7+(b.y||0)*3)%10/10,v=0;
    const met=()=>{const p=(b.e||0)/BANC.cap;J.forEach((c,i)=>c.visible=p>i/8+.01);
      F.forEach((f,i)=>{f.visible=!!b.flux;if(!b.flux)return;const k=i%2,Q=P[k];let s=(((ph*TT[1]/TT[k]+(i>>1)*.5)%1+1)%1)*TT[k],j=0;while(j<3&&s>L[k][j])s-=L[k][j++];const u=Math.min(1,s/L[k][j]),A=Q[j],B=Q[j+1];f.position.set(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,A[2]+(B[2]-A[2])*u)})};
    met();return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);const f=b.flux||0;v+=((f?1:0)-v)*Math.min(1,dt*1.2);HE.forEach(n=>n.rotation.y+=dt*v*14);if(f)ph=(ph+Math.sign(f)*dt*.7/TT[1])%1000;met()}})}
  if(typeof RESCOL!=='undefined')for(const[k,[, ,c]]of Object.entries(OBJ2))RESCOL[k]=c;

  // ---- icônes ----
  iconRes=(f=>function(c,it,x,y,r){if(!OBJ2[it])return f(c,it,x,y,r);c.save();c.translate(x,y);
    if(it==='silice'){for(const[a,b,s,col]of[[-.35,.25,.42,'#cdbb86'],[.35,.3,.38,'#e8d9a6'],[0,-.2,.46,'#f5ecc8']]){c.fillStyle=col;c.beginPath();c.arc(a*r,b*r,s*r,0,7);c.fill()}
      c.fillStyle='#fff';for(const[a,b]of[[-.2,-.3],[.3,.1],[-.4,.3]])c.fillRect(a*r,b*r,r*.1,r*.1)}
    else if(it==='verre'){c.fillStyle='rgba(159,227,239,.85)';c.beginPath();c.moveTo(-r*.9,r*.3);c.lineTo(-r*.4,-r*.6);c.lineTo(r*.9,-r*.6);c.lineTo(r*.4,r*.3);c.closePath();c.fill();
      c.strokeStyle='#e8fbff';c.lineWidth=r*.12;c.beginPath();c.moveTo(-r*.3,-r*.3);c.lineTo(r*.1,-r*.3);c.stroke()}
    else if(it==='circuit'){c.fillStyle='#2f9a5a';c.fillRect(-r*.85,-r*.65,r*1.7,r*1.3);c.strokeStyle='#e6c25a';c.lineWidth=r*.1;c.beginPath();
      c.moveTo(-r*.6,-r*.3);c.lineTo(-r*.1,-r*.3);c.lineTo(r*.1,0);c.lineTo(r*.6,0);c.moveTo(-r*.6,r*.35);c.lineTo(r*.6,r*.35);c.stroke();c.fillStyle='#1d1f22';c.fillRect(-r*.15,-r*.55,r*.5,r*.4)}
    else if(it==='aimant'){c.lineWidth=r*.42;c.lineCap='butt';c.strokeStyle='#c8423a';c.beginPath();c.arc(0,-r*.05,r*.5,Math.PI,0,true);c.stroke();
      c.fillStyle='#d9dde2';c.fillRect(-r*.71,-r*.15,r*.42,r*.5);c.fillRect(r*.29,-r*.15,r*.42,r*.5)}
    else if(it==='batterie'){c.fillStyle='#e0b23a';c.fillRect(-r*.45,-r*.7,r*.9,r*1.5);c.fillStyle='#2a2e33';c.fillRect(-r*.45,-r*.1,r*.9,r*.9);c.fillStyle='#c9ced3';c.fillRect(-r*.18,-r*.9,r*.36,r*.2);
      c.fillStyle='#e0b23a';c.font='700 '+Math.round(r*.7)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('+',0,r*.38)}
    c.restore()})(iconRes);
}
