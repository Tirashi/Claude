/* ===== Maquette 17 : les modèles faits dans Blender (vitrine validée le 13/12) remplacent ceux écrits en code =====
   B3D.sc[nom] : scènes glTF préchargées par la page (fichiers modeles/<nom>.json + <nom>.jpg, voir fabriquer-17.js)
   avant le lancement de la partie. Touche M : revenir aux modèles écrits en code pour comparer.
   Repère des modèles : +x devant, y en haut, 1 case = 1 unité, origine au centre de l'emprise (le même que le jeu). */
const B3D_K={drill:'foreuse',saw:'forestiere',smelter:'fonderie',cim:'cimenterie',asm1:'assembleuse1',asm:'assembleuse',wind:'eolienne',gen:'centrale',
  pole:'poteau',hv:'pylone',depot:'hangar',stock:'stockage',canon:'canon',site:'site',merge:'fusionneur',split:'separateur',cross:'passage'};
// les aires des drones sur le toit du hangar Blender (semifutur.hangar : aires à ±1,3, toit à 2,82, aire épaisse de 5 cm)
if(window.B3D&&B3D.ok){PADS.splice(0,3,[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3]);ROOFY=2.87}
const B3DM={
  enCours:null,
  // copie d'un modèle ; matériaux propres pour ce qui clignote ou change de lueur
  copie(nom){const s=B3D.sc[nom].clone(true);s.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;
    if(o.material&&/^(feu|cyan|lumBleu|lumVert|lumOrange)/.test(o.material.name)){o.material=o.material.clone();o.userData.e0=o.material.emissiveIntensity}}});return s},
  pos(n,g){const v=new THREE.Vector3();n.getWorldPosition(v);g.worldToLocal(v);return[v.x,v.y,v.z]},
  // un bâtiment : le modèle Blender et ses pièces animées (mêmes noms que dans la vitrine)
  batiment(k,g,b,H){const s=this.copie(B3D_K[k]);g.add(s);g.updateMatrixWorld(true);this.enCours=g;
    const A=[],em=[],dyn=n=>{n.userData.dyn=1;return n};
    s.traverse(n=>{const nm=n.name;
      if(nm==='DronePose')n.visible=false;
      if(/^N[1-6]$/.test(nm))n.visible=nm==='N'+Math.min(6,b.hno||1);
      if(nm==='Foret')A.push(['spinY',dyn(n),4,true]);if(nm==='Lame')A.push(['spinZ',dyn(n),14,true]);if(nm==='Rotor')A.push(['rotor',dyn(n)]);
      if(nm==='Parabole')A.push(['spinY',dyn(n),.35]);if(nm==='Tourelle')A.push(['tourelle',dyn(n)]);if(/^Bras\d?$/.test(nm))A.push(['bras',dyn(n),n.id]);
      if(/^Helice/.test(nm)&&k!=='depot')A.push(['spinY',dyn(n),30]);if(/^Tete/.test(nm))A.push(['spinY',dyn(n),.5,true]);if(nm==='Grue')A.push(['grue',dyn(n)]);
      if(nm==='Manche')A.push(['manche',dyn(n)]);if(nm==='Coulisse')A.push(['coulisse',dyn(n),n.position.y]);if(/^Anneau\d/.test(nm))A.push(['anneau',dyn(n),+nm.slice(6)]);
      if(/^Fumee/.test(nm))em.push({p:this.pos(n,g),rate:k==='gen'?2:.6,s0:.5,s1:k==='gen'?4:2.2,vy:1.4,life:k==='gen'?6:4,dark:k==='gen'?.25:0});
      if(n.isMesh&&n.userData.e0!==undefined&&/^(feu|cyan)/.test(n.material.name))A.push(['clignote',dyn(n),n.userData.e0])});
    if(k==='site')return this.site(s,g,b,A);
    return{em,anim(dt,t){B3DM.animer(A,b,dt,t)}}},
  animer(A,b,dt,t){const w=b.work!==false&&b.staff!==false;
    for(const[a,n,v,trav]of A){if(trav&&!b.work)continue;
      if(a==='spinY')n.rotation.y+=dt*v;else if(a==='spinZ')n.rotation.z+=dt*v;
      else if(a==='rotor')n.rotation.x+=dt*(b.staff===false?0:.6+2.8*(typeof windF==='function'?windF():.6));
      else if(a==='tourelle'){const ly=-(b.yaw||0)+b.d*Math.PI/2;n.rotation.y+=((ly-n.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*8)}
      else if(a==='bras'){if(b.work)n.rotation.y=Math.sin(t*1.3+v)*.8}
      else if(a==='grue')n.rotation.y=Math.sin(t*.25)*.52;
      else if(a==='manche'){const wf=typeof windF==='function'?windF():.6;n.rotation.y=-.6+.25*Math.sin(t*.7);n.rotation.z=-.5+wf*.42+.05*Math.sin(t*3.1)}
      else if(a==='coulisse'){if(b.work)n.position.y=v-.25*(.5+.5*Math.sin(t*2.2))}
      else if(a==='anneau'){const k=Math.max(0,Math.sin(t*3.2-v*.75));n.scale.setScalar(1+.16*k*k)}
      else if(a==='clignote')n.material.emissiveIntensity=w?v*(.25+.75*((t*1.1+n.id*.13)%1.4<.25)):v*.15}},
  // le site de lancement : les étages de la fusée apparaissent avec le chargement, puis le décollage (comme le site écrit en code)
  site(s,g,b,A){const T=THREE,fu=s.getObjectByName('Fusee');if(!fu)return{anim(dt,t){B3DM.animer(A,b,dt,t)}};fu.userData.dyn=1;
    const parts=[];for(let i=1;i<=6;i++){const e=s.getObjectByName('Etage'+i);if(e){e.userData.s=0;e.visible=false;e.userData.dyn=1;parts.push(e)}}
    const p0=fu.position.clone(),fm1=new T.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),
      fm2=new T.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false});
    const fl=new T.Group();fl.visible=false;fl.userData.dyn=1;fu.add(fl);const f1=new T.Mesh(new T.ConeGeometry(.95,7,20,1,true),fm1);f1.position.y=-4.6;f1.rotation.x=Math.PI;fl.add(f1);
    const f2=new T.Mesh(new T.ConeGeometry(.5,3.6,16,1,true),fm2);f2.position.y=-2.9;f2.rotation.x=Math.PI;fl.add(f2);
    // FZV.site : la caméra du décollage et les fumées de fusee.js suivent la fusée par ces champs
    const V0={g,rk:fu,fl,PY:p0.y,RX:p0.x,RZ:p0.z};FZV.site=V0;
    return{anim(dt,t){FZV.site=V0;B3DM.animer(A,b,dt,t);const st=S.site;if(!st)return;const ph=st.ph,f=ph==='charge'?siteFrac():ph==='fait'?0:1,th=[.001,.17,.34,.52,.7,.88];
      parts.forEach((q,i)=>{const on=f>=th[i];q.userData.s=clamp(q.userData.s+(on?dt*1.8:-dt*3));q.visible=q.userData.s>.01;q.scale.set(1,Math.max(.01,smooth(q.userData.s)),1)});
      const fire=(ph==='compte'&&st.t<1.4)||ph==='vol';fl.visible=fire;if(fire){const k=ph==='vol'?Math.min(1.25,.55+st.t*.25):.45;fl.scale.set(1+.08*Math.sin(t*47),k*(1+.12*Math.sin(t*33)),1+.08*Math.cos(t*41))}
      const y=ph==='vol'?.85*Math.pow(st.t,2.15):0,sh=(ph==='compte'&&st.t<1.4)||(ph==='vol'&&st.t<3)?.035:0;
      fu.position.set(p0.x+(Math.random()-.5)*sh,p0.y+y,p0.z+(Math.random()-.5)*sh);fu.visible=!(ph==='vol'&&y>330)&&ph!=='fait'}}},
  // une unité (drone, saboteur, barge) : le modèle Blender prend la place et la taille des pièces écrites en code, qu'on cache
  unite(nom,root,par,garder){const T=THREE;root.updateMatrixWorld(true);const bx=new T.Box3(),keep=new Set();garder.forEach(o=>o&&o.traverse(x=>keep.add(x)));
    root.traverse(o=>{if(o.isMesh&&!keep.has(o)&&o.visible){o.geometry.computeBoundingBox();bx.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});
    root.traverse(o=>{if(o.isMesh&&!keep.has(o))o.visible=false});
    const s=this.copie(nom);s.updateMatrixWorld(true);const sb=new T.Box3().setFromObject(s),sz=sb.getSize(new T.Vector3()),cz=bx.getSize(new T.Vector3());
    const k=Math.max(cz.x,cz.z)/Math.max(sz.x,sz.z);const inv=new T.Matrix4().copy(par.matrixWorld).invert(),c=bx.getCenter(new T.Vector3()).applyMatrix4(inv),sc=new T.Vector3();par.matrixWorld.decompose(new T.Vector3(),new T.Quaternion(),sc);
    const ks=k/sc.x,sc0=sb.getCenter(new T.Vector3());s.scale.setScalar(ks);s.position.set(c.x-sc0.x*ks,c.y-sc0.y*ks,c.z-sc0.z*ks);par.add(s);return s}};
if(window.B3D&&B3D.ok){
  {const base=window.R3HOOK||{};
    window.R3HOOK=Object.assign({},base,{
      models(M,H){if(base.models)base.models(M,H);for(const k in B3D_K){const orig=M[k],nom=B3D_K[k];if(!B3D.sc[nom])continue;
        M[k]=(g,b)=>B3D.on&&!b.vueCode?B3DM.batiment(k,g,b,H):orig?orig(g,b):{}}},
      // les modèles Blender ont leurs bouches aux places des trappes : on ne dessine plus celles du jeu
      trap(t,out){if(base.trap)base.trap(t,out);if(B3D.on&&B3DM.enCours&&t.parent===B3DM.enCours)t.visible=false}})}
  // unités : on habille les pièces de fusee.js
  {const mkCD=FZHOOK.mkCD,mkSab=FZHOOK.mkSab,mkBarge=FZHOOK.mkBarge,draw=FZHOOK.draw;
    FZHOOK.mkCD=function(){const p=mkCD.call(this);if(!B3D.sc.drone)return p;const s=B3DM.unite('drone',p.g,p.g,[p.cr]);const R=[];s.traverse(n=>{if(/^Helice/.test(n.name))R.push(n)});if(R.length)p.R=R;return p};
    FZHOOK.mkSab=function(){const p=mkSab.call(this);if(!B3D.sc.saboteur)return p;const s=B3DM.unite('saboteur',p.g,p.body,[]);p.pattes=[];s.traverse(n=>{if(/^Patte/.test(n.name))p.pattes.push(n)});
      p.eye={material:{color:new THREE.Color()}};p.saw={rotation:{y:0},material:{emissiveIntensity:0}};return p};
    FZHOOK.mkBarge=function(){const p=mkBarge.call(this);if(!B3D.sc.barge)return p;B3DM.unite('barge',p.g,p.g,[p.ramp,...p.bots,p.wk]);return p};
    FZHOOK.draw=function(dt,t,o){draw.call(this,dt,t,o);for(const p of this.sabP||[])if(p.pattes&&p.g.visible)p.pattes.forEach((n,k)=>n.rotation.z=Math.sin(t*6+k*1.7)*.3)}}
  // touche M : modèles Blender ou écrits en code (tous les bâtiments sont refaits)
  addEventListener('keydown',e=>{if((e.key==='m'||e.key==='M')&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){B3D.on=!B3D.on;
    if(R3&&R3.rebuild)R3.rebuild();toast(B3D.on?'Modèles faits dans Blender':'Modèles écrits en code (les unités gardent les leurs)','ok')}})}
