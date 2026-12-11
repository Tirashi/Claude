/* ---------- Avant l'hiver, maquette 12 : calcaire, cimenterie et béton (window.BETON, après refuge.js, avant ui.js) ----------
   Deux gisements de calcaire près du départ (dans BLOBS1 de sim.js). La foreuse les exploite comme les autres (30 / min).
   La cimenterie cuit 3 calcaire + 1 charbon → 2 béton (10 béton / min) : une foreuse de calcaire en nourrit deux, et le
   charbon devient disputé entre le chauffage du Refuge, la centrale et le four. Le béton remplace le bois dans le prix des
   bâtiments du milieu de partie ; le bois reste pour les tapis, les poteaux, les foreuses et la forestière. */
const BETON=!!window.BETON;
var HUDRES;// ressources de l'entrepôt affichées en haut à droite (ui.js)
if(BETON){
  RES.push('calcaire','beton');ORE.push('calcaire');FLAT.push('calcaire');VRAC.push('calcaire');MACH.push('cim');
  Object.assign(RN,{calcaire:'Calcaire',beton:'Béton'});Object.assign(RC,{calcaire:'Calcaire',beton:'Béton'});
  HUDRES=['bois','beton','lingot','lcuivre','plaque','fil'];
  K.cim={nom:'Cimenterie',w:7,h:5,cost:{bois:12,lingot:8},kw:4,colon:1,inp:{calcaire:3,charbon:1},outR:'beton',n:2,cad:10,in:[[2,1],[2,3]],out:[[0,2]],
    desc:'Un four rotatif : 3 calcaire et 1 charbon donnent 2 béton (10 / min). Deux trappes d\'entrée à l\'arrière, une pour chacun. Le béton sert à construire.'};
  // le béton remplace le bois dans les bâtiments du milieu de partie
  K.smelter.cost={beton:6,lingot:6};K.gen.cost={beton:10,lingot:8};K.asm1.cost={beton:6,lingot:8};K.asm.cost={beton:8,lingot:10,plaque:8};
  K.canon.cost={beton:8,lingot:6};K.stock.cost={beton:4,lingot:2};K.hv.cost={beton:2,lingot:3};
  K.drill.desc='Se pose sur un gisement (au moins la moitié de l\'empreinte) : fer, charbon, calcaire, puis cuivre avec le pack Cuivre. 30 minerais / min.';
  TOOLS.splice(TOOLS.findIndex(t=>t.k==='asm'),0,{k:'cim',key:'8'});
  CATS.find(c=>c.id==='usi').ks=['smelter','cim','asm1','asm'];
  ICON.cim='<path d="M2 16l17-4"/><path d="M4 19l1-4M17 15.5l1-4"/><path d="M19 12V4h2v8M6 13V8h4v4"/>';LBL.cim='CIMENTERIE';
  newGame=(f=>function(){f();S.st.beton=30;S.st.calcaire=0})(newGame);
  refugeRecs=(f=>function(RECS,SUPPLY,RECETTE){f(RECS,SUPPLY,RECETTE);
    RECS.splice(RECS.findIndex(x=>x.by==='smelter'),0,{r:'calcaire',by:'drill',rate:K.drill.cad,note:'sur un gisement de calcaire'},{r:'beton',by:'cim',inp:K.cim.inp,n:2,rate:10});
    SUPPLY.calcaire=['foreuse sur le calcaire',K.drill.cad];SUPPLY.beton=['cimenterie',10];RECETTE.cim='3 calcaire + 1 charbon → 2 béton'})(refugeRecs);
  refugeIntro=(f=>function(){f();const h=$('#mbox h2');if(h)h.textContent='Avant l\'hiver · maquette 12 : le calcaire et le béton';
    const p=$('#mbox p');if(p)p.insertAdjacentHTML('beforebegin','<p><b>Nouveau</b> : deux gisements de <b>calcaire</b> (blanc cassé) près du départ. Une foreuse dessus, puis une <b>cimenterie</b> (touche 8, menu Usines) : 3 calcaire + 1 charbon → 2 <b>béton</b>. Le béton remplace le bois dans le prix des fonderies, centrales, assembleuses, canons et aires de stockage ; il y en a 30 au départ. Attention : le four mange aussi du charbon, celui qui chauffe le Refuge.</p>')})(refugeIntro);
}
// la cimenterie : four rotatif incliné sur ses piles, tour de préchauffage à cyclones, cheminée, silos à ciment
const BETHOOK={models(MODEL,H){const{T,M,mat,add,box,tbox,cyl,beam}=H;
  MODEL.cim=(g,b)=>{const B=.16,conc=mat('#c9c4b6',{roughness:.95}),kilnM=mat('#a35f37',{roughness:.6,metalness:.4}),stl=M.steelD;
    box(6.9,.16,4.9,0,0,0,M.concD,g);
    // piles et four
    [-1.6,0,1.6].forEach((x,i)=>{tbox(.5,.9+i*.07,1.1,x,B,.9,conc,g,1)});
    const kiln=new T.Group();kiln.position.set(.2,B+1.55,.9);kiln.rotation.z=-.05;kiln.userData.dyn=1;g.add(kiln);
    const k=cyl(.55,4.6,0,0,0,kilnM,kiln,20);k.rotation.z=Math.PI/2;k.position.y=0;
    [-1.6,0,1.6].forEach(x=>{const r=cyl(.62,.16,0,0,0,stl,kiln,20);r.rotation.z=Math.PI/2;r.position.set(x,0,0)});
    for(let i=0;i<6;i++){const s=box(4.4,.05,.06,0,0,0,mat('#7d4528',{roughness:.7}),kiln);s.position.set(0,Math.cos(i)*.55,Math.sin(i)*.55);s.rotation.x=i}
    const glow=add(new T.CircleGeometry(.45,16),mat('#ff8a2a',{emissive:'#ff6a10',emissiveIntensity:1.4,roughness:.5}),2.55,B+1.45,.9,g);glow.rotation.y=Math.PI/2;glow.userData.dyn=1;
    // capot du brûleur et refroidisseur à l'avant
    tbox(.8,1.5,1.4,2.75,B,.9,M.cladL,g,1);box(.9,.1,1.5,2.75,B+1.5,.9,stl,g);
    // tour de préchauffage : charpente, quatre cyclones, conduite vers le four
    const tx=-1.7,tz=-1.4;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,c])=>box(.1,4.4,.1,tx+a*.55,B,tz+c*.55,stl,g));
    for(let y=1.1;y<4.5;y+=1.1)box(1.25,.08,1.25,tx,B+y,tz,stl,g);
    [[.0,3.6],[.0,2.5],[.0,1.4]].forEach(([dx,y],i)=>{const cx=tx+dx,cz=tz+(i%2?.2:-.2);cyl(.32,.55,cx,B+y,cz,conc,g,14);const cn=add(new T.ConeGeometry(.32,.5,14),conc,cx,B+y-.25,cz,g);cn.rotation.x=Math.PI});
    beam([tx+.4,B+1.2,tz+.5],[-1.9,B+1.7,.9],.16,kilnM,g,8);
    // cheminée et silos
    cyl(.24,6.2,-.6,B,-1.9,conc,g,12);cyl(.27,.2,-.6,B+6.2,-1.9,M.dark,g,12);
    [1.3,2.6].forEach(x=>{cyl(.55,3.1,x,B+.6,-1.45,conc,g,16);const cn=add(new T.ConeGeometry(.55,.6,16),conc,x,B+.3,-1.45,g);cn.rotation.x=Math.PI;cyl(.57,.08,x,B+3.7,-1.45,stl,g,16);
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,c])=>box(.06,.6,.06,x+a*.35,B,-1.45+c*.35,stl,g))});
    beam([1.3,B+3.75,-1.45],[2.6,B+3.75,-1.45],.06,stl,g,4);
    return{anim(dt,t){if(b.work)kiln.rotation.x+=dt*.9;glow.material.emissiveIntensity=b.work?1.2+.3*Math.sin(t*9):.15},
      em:[{p:[-.6,B+6.4,-1.9],rate:.8,s0:.5,s1:2,vy:1.2,life:3.5,heat:1},{p:[tx,B+4.6,tz],rate:.35,s0:.3,s1:1.2,vy:.7,life:2.2,dust:1}]}};
}};
if(BETON){const base=window.R3HOOK||{};window.R3HOOK=Object.assign({},base,{models(M,H){if(base.models)base.models(M,H);BETHOOK.models(M,H)}})}
