/* ===== Maquette 17 : les modèles faits dans Blender (vitrine validée le 13/12) remplacent ceux écrits en code =====
   B3D.sc[nom] : scènes glTF préchargées par la page (fichiers modeles/<nom>.json + <nom>.jpg, voir fabriquer-17.js)
   avant le lancement de la partie. Touche M : revenir aux modèles écrits en code pour comparer.
   Repère des modèles : +x devant, y en haut, 1 case = 1 unité, origine au centre de l'emprise (le même que le jeu). */
const B3D_K={drill:'foreuse',saw:'forestiere',smelter:'fonderie',cim:'cimenterie',asm1:'assembleuse1',asm:'assembleuse',wind:'eolienne',gen:'centrale',
  pole:'poteau',hv:'pylone',depot:'hangar',stock:'stockage',canon:'canon',nid:'basechasseurs',port:'port',site:'site',merge:'fusionneur',split:'separateur',cross:'passage'};
// les aires des drones sur le toit du hangar Blender (nb6.n_hangar : trois aires sur la terrasse avant)
if(window.B3D&&B3D.ok){PADS.splice(0,3,[-1.85,1.8],[0,1.8],[1.85,1.8]);ROOFY=1.78}
const B3DM={
  enCours:null,
  // copie d'un modèle ; matériaux propres pour ce qui clignote ou change de lueur
  // matériaux de simple couleur mis en commun entre les modèles (chaque fichier avait les siens) : les bâtiments d'une zone se fondent
  // par matériau en bien moins de morceaux, donc moins d'appels de dessin (15/12) ; le corps garde la texture cuite de son modèle
  MU:new Map(),MUS:new Set(),// MUS : les mêmes, pour LOTS.uniOk
  partage(sc){if(sc.userData.partage)return;sc.userData.partage=1;const h=c=>c?c.getHexString():'';
    sc.traverse(o=>{const m=o.material;if(!o.isMesh||!m||Array.isArray(m)||/^(feu|cyan)/.test(m.name))return;
      // le corps (texture cuite) : ses matériaux ne diffèrent que par la brillance ; deux familles suffisent, métal et mat
      const k=m.map?['T',m.map.uuid,m.metalness>=.3,h(m.emissive),m.emissiveIntensity,m.side,m.transparent,m.opacity].join('|'):[m.type,m.name,h(m.color),h(m.emissive),m.emissiveIntensity,m.roughness,m.metalness,m.side,m.transparent,m.opacity,m.vertexColors,m.flatShading].join('|');
      if(!this.MU.has(k)){this.MU.set(k,m);this.MUS.add(m)}o.material=this.MU.get(k)});
    const nom=Object.keys(B3D.sc).find(k=>B3D.sc[k]===sc);for(const g of this.SOUDE[nom]||[]){const n=sc.getObjectByName(g);if(n)this.souder(n)}
    if(nom==='cargo'){const L=[];sc.traverse(o=>{if(!o.isMesh&&o.children.length)L.push(o)});L.forEach(n=>LOTS.fondreNoeud(n))}},
  // 24/12 : les vitres d'une verrière, redessinées une fois au lieu de quinze (les pièces mobiles sont soudées dans bake, r3d.js)
  SOUDE:{geothermie:['Verriere'],fission:['Verriere']},
  souder(n){n.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(n.matrixWorld).invert(),L=[],P=[],N=[],U=[];n.traverse(q=>{if(q.isMesh)L.push(q)});if(L.length<2)return;
    for(const q of L){const g=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,q.matrixWorld));const a=g.attributes,c=a.position.count;
      for(let i=0;i<c;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));N.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));U.push(a.uv?a.uv.getX(i):0,a.uv?a.uv.getY(i):0)}g.dispose()}
    const g=new THREE.BufferGeometry(),F=(k,A,t)=>g.setAttribute(k,new THREE.Float32BufferAttribute(A,t));F('position',P,3);F('normal',N,3);F('uv',U,2);
    const mt=L[0].material;
    L.forEach(q=>q.parent.remove(q));n.add(new THREE.Mesh(g,mt))},
  copie(nom){this.partage(B3D.sc[nom]);const s=B3D.sc[nom].clone(true);s.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;
    if(o.material&&/^(feu|cyan)/.test(o.material.name)){o.userData.mb=o.material;o.material=o.material.clone();o.userData.e0=o.material.emissiveIntensity}}});return s},
  pos(n,g){const v=new THREE.Vector3();n.getWorldPosition(v);g.worldToLocal(v);return[v.x,v.y,v.z]},
  // un bâtiment : le modèle Blender et ses pièces animées (mêmes noms que dans la vitrine)
  batiment(k,g,b,H){const nm=k==='depot'&&(b.niv||1)>=2&&B3D.sc.hangar2?'hangar2':B3D_K[k];const s=this.copie(nm);g.add(s);g.updateMatrixWorld(true);this.enCours=g;
    const A=[],em=[],dyn=n=>{n.userData.dyn=1;return n};
    s.traverse(n=>{const nm=n.name;
      if(nm==='DronePose')n.visible=false;
      if(/^N[1-6]$/.test(nm))n.visible=nm==='N'+Math.min(6,b.hno||1);
      if(nm==='Foret')A.push(['spinY',dyn(n),4,true]);if(nm==='Vis')A.push(['spinY',dyn(n),7,true]);if(nm==='Lame')A.push(['spinZ',dyn(n),14,true]);if(nm==='Rotor')A.push(['rotor',dyn(n)]);
      if(nm==='Parabole')A.push(['spinY',dyn(n),.35]);if(nm==='Tourelle'){A.push(['tourelle',dyn(n)]);// bouches des deux tubes (même place que dans semifutur.py) : les tirs en partent
        const mz=[-.13,.13].map(z=>{const o=new THREE.Object3D();o.position.set(1.9,.23,z);n.add(o);return o});A.push(['bouches',mz])}if(/^Bras\d?$/.test(nm))A.push(['bras',dyn(n),n.id]);
      if(/^Helice/.test(nm)&&k!=='depot')A.push(['spinY',dyn(n),30]);if(/^Tete/.test(nm))A.push(['tete',dyn(n)]);if(nm==='Grue')A.push(['grue',dyn(n)]);
      if(nm==='Manche')A.push(['manche',dyn(n)]);if(nm==='Coulisse')A.push(['coulisse',dyn(n),n.position.y]);if(/^Anneau\d/.test(nm))A.push(['anneau',dyn(n),+nm.slice(6)]);
      if(/^Fumee/.test(nm)){const big=typeof FUEL!=='undefined'&&!!FUEL[k],vap=(k==='vapeur'||k==='fission'||k==='geothermie')&&/^FumeeV/.test(nm);// lot D5 : panache de vapeur blanche sur la tour de refroidissement
        em.push({p:this.pos(n,g),rate:vap?2.6:big?2:.6,s0:vap?1.2:.5,s1:vap?6:big?4:2.2,vy:vap?1.8:1.4,life:vap?5:big?6:4,dark:vap?0:k==='gen'||k==='vapeur'?.25:k==='genb'?.12:0})}
      if(n.isMesh&&n.userData.e0!==undefined&&/^(feu|cyan)/.test(n.material.name))A.push(['clignote',dyn(n),n.userData.e0])});
    if(k==='site')return this.site(s,g,b,A);
    return{em,anim(dt,t){B3DM.animer(A,b,dt,t)}}},
  animer(A,b,dt,t){const w=b.work!==false&&b.staff!==false;
    for(const[a,n,v,trav]of A){if(trav&&!b.work)continue;
      if(a==='spinY')n.rotation.y+=dt*v;else if(a==='spinZ')n.rotation.z+=dt*v;
      else if(a==='rotor')n.rotation.x+=dt*(b.staff===false?0:.6+2.8*(typeof windF==='function'?windF():.6));
      else if(a==='bouches'){if(typeof MUZ!=='undefined'&&MUZ[b.id]!==n)MUZ[b.id]=n}
      else if(a==='tourelle'){const ly=-(b.yaw||0)+b.d*Math.PI/2;n.rotation.y+=((ly-n.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*8)}
      else if(a==='bras'){if(b.work)n.rotation.y=Math.sin(t*1.3+v)*.8}
      // têtes d'éoliennes : toutes face au même vent, qui tourne lentement (retour du 13/12)
      else if(a==='tete'){const W=.9+.7*Math.sin(t*.021)+.25*Math.sin(t*.057),ly=W+(b.k==='wind'?0:b.d*Math.PI/2);n.rotation.y+=((ly-n.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*2)}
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
  // un modèle fondu en une seule géométrie (non indexée) et un matériau : pour les objets répétés en masse (InstancedMesh)
  fusion(nom){const sc=B3D.sc[nom];if(!sc)return null;sc.updateMatrixWorld(true);const P=[],N=[],U=[],E=[];let mat=null,lum=false;
    sc.traverse(o=>{if(!o.isMesh)return;const e=o.material.emissive,i=o.material.emissiveIntensity,eh=e&&e.getHex();if(!mat||!eh&&mat.emissive.getHex())mat=o.material;lum=lum||!!eh;let g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();
      const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv?g.attributes.uv.array:null;
      for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<p.length/3*2;i++)U.push(u?u[i]:0);if(e)for(let k=0;k<p.length;k+=3)E.push(e.r*i,e.g*i,e.b*i)});
    const g=new THREE.BufferGeometry();if(lum&&E.length===P.length){g.setAttribute('aLum',new THREE.Float32BufferAttribute(E,3));mat=LOTS.lumiere(mat.clone())}// paquets de recherche (29/12)
   g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    g.computeBoundingBox();return{g,mat}},
  // marchandises des tapis : les modèles « r-… » remplacent les formes écrites en code, une fois que tous les paliers ont mis les leurs (r3d.js).
  // Taille : celle de l'ancienne forme, sauf TAILLE ; posées sur la bande (leur milieu est à .12 au-dessus d'elle)
  TAILLE:{engrenage:.48,silice:.66,verre:.46,circuit:.46,aimant:.46,batterie:.44,acier:.48,poutre:.5,silicium:.44,semi:.46,plastique:.4,resine:.38,fibre:.46,micro:.44,uranium:.66,terres:.66,combustible:.46,cable:.46,lineaire:.5,grimpeur:.46,supra:.5,processeur:.46,module:.52,coeur:.48,paquet1:.5,paquet2:.5,paquet3:.5,paquet4:.5,paquet5:.5,paquet6:.5},
  marchandises(RG,RM){if(this.icones)this.icones();for(const k in RG){const f=this.fusion('r-'+k);if(!f)continue;RG[k].computeBoundingBox();const sz=RG[k].boundingBox.getSize(new THREE.Vector3());
      // caissettes de minerai plus grandes (14/12, encore agrandies le 15/12)
      RG[k]=this.norme(f.g,this.TAILLE[k]||Math.max(sz.x,sz.y,sz.z)*(['fer','cuivre','charbon','calcaire','obus'].includes(k)?1.65:1.05),'max',true);const b=RG[k].boundingBox;RG[k].translate(0,-.118-b.min.y,0);RM[k]=f.mat}},
  // halo des paquets de recherche (29/12) : un carré tourné vers la caméra par paquet, tous en un seul dessin ; il se voit d'aussi loin que l'usine
  halos(world){const T=THREE,c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),h=x.createRadialGradient(32,32,0,32,32,32);for(const[p,a]of[[0,.12],[.2,.2],[.34,.62],[.62,.22],[1,0]])h.addColorStop(p,'rgba(255,255,255,'+a+')');x.fillStyle=h;x.fillRect(0,0,64,64);
    const mt=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false,opacity:.75}),N=3000,im=new T.InstancedMesh(new T.PlaneGeometry(1,1),mt,N);
    mt.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,.1,0.,1.);float ech=1.05*max(1.,-mvPosition.z/45.);mvPosition.z+=.4;mvPosition.xy+=position.xy*ech;gl_Position=projectionMatrix*mvPosition;')};
    im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*3),3);im.frustumCulled=false;im.count=0;im.renderOrder=4;im.castShadow=im.receiveShadow=false;im.raycast=()=>{};world.add(im);const C={};for(const k in LUEUR)C[k]=new T.Color(LUEUR[k]).convertSRGBToLinear();
    return{maj(...L){let n=0;for(const I of L)for(const k in C){const s=I[k];if(!s||!s.count)continue;const m=Math.min(s.count,N-n);im.instanceMatrix.array.set(s.instanceMatrix.array.subarray(0,m*16),n*16);for(let i=0;i<m;i++)C[k].toArray(im.instanceColor.array,(n+i)*3);n+=m}
      im.count=n;im.visible=n>0;if(n){im.instanceMatrix.needsUpdate=im.instanceColor.needsUpdate=true}}}},
  // miroir en z d'une géométrie non indexée (les faces gardent leur sens)
  miroirZ(g){const h=g.clone();h.scale(1,1,-1);for(const a of['position','normal','uv']){const at=h.attributes[a],k=at.itemSize,A=at.array;
      for(let t=0;t<at.count;t+=3)for(let c=0;c<k;c++){const i1=(t+1)*k+c,i2=(t+2)*k+c,x=A[i1];A[i1]=A[i2];A[i2]=x}}return h},
  // posée au sol, centrée, ramenée à une taille (plus grande dimension horizontale ou hauteur)
  norme(g,taille,axe='h',centrer=false){g.computeBoundingBox();const b=g.boundingBox,sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
    const k=taille/(axe==='y'?sz.y:axe==='max'?Math.max(sz.x,sz.y,sz.z):Math.max(sz.x,sz.z));g.translate(-c.x,centrer?-c.y:-b.min.y,-c.z);g.scale(k,k,k);g.computeBoundingBox();return g},
  // arbres : modèle complet près du centre de la vue, version allégée (« -lod », 140 à 340 triangles au lieu de 900 à 1 600) plus loin
  // (retour du 14/12 : 20 images/s, les arbres faisaient 3,4 des 3,5 millions de triangles) ; rayon du détail : window.AH_ARB (réglage de qualité)
  // des milliers d'objets immobiles répartis en quartiers de 128 cases (80 avant le 29/12), chacun avec sa sphère englobante : hors de l'écran, ou hors de la zone
  // des ombres, un quartier n'est plus dessiné (23/12 : toute la forêt de l'île l'était à chaque image, 5 des 6,4 millions de triangles)
  quartiers(T,world,m){const C=128,Q=new Map();return{raz(){for(const q of Q.values())q.n=0},
    mettre(M4){const e=M4.elements,x=Math.floor(e[12]/C),z=Math.floor(e[14]/C),k=x+','+z;let q=Q.get(k);if(!q)Q.set(k,q={x,z,n:0,a:[],im:null});for(let c=0;c<16;c++)q.a[q.n*16+c]=e[c];q.n++},
    finir(ombre){for(const q of Q.values()){if(!q.n){if(q.im)q.im.visible=false;continue}q.a.length=q.n*16;
      if(!q.im||q.im.instanceMatrix.count<q.n){if(q.im){world.remove(q.im);q.im.dispose()}const g=new T.BufferGeometry();for(const a in m.g.attributes)g.setAttribute(a,m.g.attributes[a]);if(m.g.index)g.setIndex(m.g.index);
        g.boundingSphere=new T.Sphere(new T.Vector3((q.x+.5)*C,2,(q.z+.5)*C),C*.71+6);q.im=new T.InstancedMesh(g,m.mat,Math.ceil(q.n*1.3)+8);q.im.receiveShadow=true;q.im.frustumCulled=true;/* faux par défaut pour un InstancedMesh */world.add(q.im)}
      q.im.instanceMatrix.array.set(q.a);q.im.count=q.n;q.im.visible=true;q.im.castShadow=ombre;q.im.instanceMatrix.needsUpdate=true}}}},
  mkArbres({T,world,TREES,TREEI}){const V=[['pin',.45,1],['pin2',.25,.95],['sapin',.2,.7],['bouleau',.1,.9]].map(([n,p,f])=>({f,p,m:B3DM.fusion(n),l:B3DM.fusion(n+'-lod')})).filter(v=>v.m);
    if(!V.length||!TREEI.length)return null;const CAP=Math.max(2600,TREES.length),o=new T.Object3D();// 16/12 : de quoi poser toute la forêt en modèles Blender (réglage Haute)
    const mkI=m=>{const im=new T.InstancedMesh(m.g,m.mat,CAP);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.count=0;world.add(im);return im};
    V.forEach(v=>{B3DM.norme(v.m.g,4.4,'y');v.im=mkI(v.m);if(v.l){B3DM.norme(v.l.g,4.4,'y');v.l.mat=v.l.mat.clone();v.l.mat.color.multiplyScalar(window.AH_LODC||1);/* 16/12 : plus assombrie (le lointain est maintenant le même arbre simplifié) */v.il=B3DM.quartiers(T,world,v.l)}else v.il=null});
    const deco=[['buisson',1.3],['souche',.9]].map(([n,t])=>{const m=B3DM.fusion(n);if(!m)return null;B3DM.norme(m.g,t);return B3DM.quartiers(T,world,m)}).filter(Boolean);
    const h=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)},vi=TREES.map((t,i)=>{let r=h(i),k=0;while(k<V.length-1&&r>V[k].p){r-=V[k].p;k++}return k});
    const orig=TREEI.map(im=>im.instanceMatrix.array.slice()),pres=new Uint8Array(TREES.length);let cle='';
    return{raz(){cle=''},lod(cam){if(!cam)return;const on=B3D.on,R=window.AH_ARBR?window.AH_ARBR:Math.max(34,Math.min(105,cam.dist*1.15)),Rn=window.AH_ARB===undefined?40:window.AH_ARB,k=window.AH_LODOMB+':'+(on?(Math.round(cam.tx/6)+','+Math.round(cam.tz/6)+','+Math.round(R/8)+','+Rn):'off');if(k===cle)return;cle=k;
      const L=[];if(on)for(let i=0;i<TREES.length;i++){const t=TREES[i];if(t[4])continue;const dx=t[0]-cam.tx,dz=t[2]-cam.tz,d=dx*dx+dz*dz;if(d<R*R)L.push([d,i])}
      if(L.length>CAP*1.6)L.sort((a,b)=>a[0]-b[0]);for(const v of V)if(v.il)v.il.raz();for(const d of deco)d.raz();const n=V.map(()=>0),nl=V.map(()=>0),nd=deco.map(()=>0),nv=new Uint8Array(TREES.length),Rn2=Rn*Rn;
      for(const[d,i]of L){const q=vi[i],v=V[q],pres=d<Rn2||!v.il,cnt=pres?n:nl;if(cnt[q]>=CAP)continue;const[x,y,z,s]=TREES[i];nv[i]=1;
        o.position.set(x,y,z);o.rotation.set(0,h(i+7)*6.28,0);o.scale.setScalar(s*v.f);o.updateMatrix();if(pres)v.im.setMatrixAt(cnt[q],o.matrix);else v.il.mettre(o.matrix);cnt[q]++;
        const r=h(i+3);if(deco.length&&r<.12){const j=r<.035&&deco[1]?1:0;if(nd[j]<1200){o.position.set(x+(h(i+5)-.5)*1.6,y,z+(h(i+9)-.5)*1.6);o.scale.setScalar(.7+h(i+11)*.6);o.updateMatrix();nd[j]++;deco[j].mettre(o.matrix)}}}
      V.forEach((v,k)=>{v.im.count=n[k];v.im.instanceMatrix.needsUpdate=true;if(v.il)v.il.finir(window.AH_LODOMB!==false)});deco.forEach(d=>d.finir(false));
      // les arbres écrits en code s'effacent là où pousse un arbre Blender
      TREEI.forEach((im,q)=>{const A=im.instanceMatrix.array,O=orig[q];for(let i=0;i<TREES.length;i++)if(nv[i]!==pres[i]){if(nv[i]||TREES[i][4])A.fill(0,i*16,i*16+16);else for(let c=0;c<16;c++)A[i*16+c]=O[i*16+c]}im.instanceMatrix.needsUpdate=true});pres.set(nv);
      const reste=TREES.some((t,i)=>!nv[i]&&!t[4]);TREEI.forEach(t=>t.ims.forEach(im=>im.visible=reste))}}},// tous remplacés : on ne les envoie plus à la carte
  rochers({T,world,W,H,hash,ORE,rocks}){if(!B3D.on){if(this.roch)this.roch.forEach(im=>im.count=0);if(this.rq)this.rq.forEach(q=>q.count=0);return false}
    if(!this.roch){const mk=(n,t)=>{const m=B3DM.fusion(n);if(!m)return null;B3DM.norme(m.g,t);const im=new T.InstancedMesh(m.g,m.mat,6000);im.castShadow=false;im.receiveShadow=true;im.frustumCulled=false;im.count=0;world.add(im);return im};
      this.rochT={roche:mk('rochers',1),col:null};this.rochT.col=this.rochT.roche;for(const o of new Set([...ORE,'calcaire'])){const im=this.rochT[o]=mk('gisement-'+(o==='silice'?'calcaire':o),.95);if(im&&o==='silice'){im.material=im.material.clone();im.material.color&&im.material.color.set('#e8d9a2')}if(im){im.material=im.material.clone();if(im.material.color)im.material.color.multiplyScalar(.82);if(im.material.emissive)im.material.emissive.multiplyScalar(.4)}}this.roch=[...new Set(Object.values(this.rochT).filter(Boolean))]}
    const o=new T.Object3D(),n=new Map();this.roch.forEach(im=>n.set(im,0));
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=S.g[y*W+x];if(c.b)continue;const t=c.t,im=this.rochT[t];if(!im)continue;if(t!=='roche'&&t!=='col'&&hash(x,y)>=.3)continue;// gisements discrets (retour du 13/12 : « ça saute trop aux yeux ») : un bloc sur 3 cases environif(t==='col'&&hash(x*3,y)>.5)continue;
      const k=n.get(im);if(k>=6000)continue;const s=t==='roche'?.75+hash(x,y)*.45:t==='col'?1+hash(x,y)*.6:.62+hash(y,x)*.3;
      o.position.set(x+.5+(hash(x,y*3)-.5)*.3,t==='roche'||t==='col'?0:-.05*s,y+.5+(hash(x*5,y)-.5)*.3);o.rotation.set(0,hash(y,x*7)*6.28,0);o.scale.setScalar(s);o.updateMatrix();im.setMatrixAt(k,o.matrix);n.set(im,k+1)}
    for(const[im,k]of n){im.count=k;im.instanceMatrix.needsUpdate=true}rocks.count=0;rocks.instanceMatrix.needsUpdate=true;
    // les rochers ordinaires en quartiers de 160 cases (48 avant le 30/12 : 54 dessins pour 140 000 triangles), chacun sa sphère englobante : hors de l'écran, ils ne sont plus dessinés
    {const R=this.rochT.roche,RQ=160,L=new Map(),M4=new T.Matrix4(),A=R.instanceMatrix.array;
      for(let i=0;i<R.count;i++){M4.fromArray(A,i*16);const k=Math.floor(M4.elements[12]/RQ)+','+Math.floor(M4.elements[14]/RQ);if(!L.has(k))L.set(k,[]);L.get(k).push(i)}
      this.rq=this.rq||new Map();for(const[k,q]of this.rq)if(!L.has(k))q.count=0;
      for(const[k,l]of L){let q=this.rq.get(k);if(!q||q.instanceMatrix.count<l.length){if(q)world.remove(q);const g=new T.BufferGeometry();for(const a in R.geometry.attributes)g.setAttribute(a,R.geometry.attributes[a]);if(R.geometry.index)g.setIndex(R.geometry.index);
          const[cx,cz]=k.split(',').map(Number);g.boundingSphere=new T.Sphere(new T.Vector3((cx+.5)*RQ,1,(cz+.5)*RQ),RQ*.75+3);
          q=new T.InstancedMesh(g,R.material,Math.ceil(l.length*1.3)+16);q.castShadow=false;q.receiveShadow=true;q.frustumCulled=true;world.add(q);this.rq.set(k,q)}
        l.forEach((i,j)=>{for(let c=0;c<16;c++)q.instanceMatrix.array[j*16+c]=A[i*16+c]});q.count=l.length;q.instanceMatrix.needsUpdate=true}
      R.count=0;R.instanceMatrix.needsUpdate=true}
    return true},
  // une unité (drone, saboteur, barge) : le modèle Blender prend la place et la taille des pièces écrites en code, qu'on cache
  unite(nom,root,par,garder){const T=THREE;root.updateMatrixWorld(true);const bx=new T.Box3(),keep=new Set();garder.forEach(o=>o&&o.traverse(x=>keep.add(x)));
    root.traverse(o=>{if(o.isMesh&&!keep.has(o)&&o.visible){o.geometry.computeBoundingBox();bx.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});
    root.traverse(o=>{if(o.isMesh&&!keep.has(o))o.visible=false});
    const s=this.copie(nom);s.updateMatrixWorld(true);const sb=new T.Box3().setFromObject(s),sz=sb.getSize(new T.Vector3()),cz=bx.getSize(new T.Vector3());
    const k=Math.max(cz.x,cz.z)/Math.max(sz.x,sz.z);const inv=new T.Matrix4().copy(par.matrixWorld).invert(),c=bx.getCenter(new T.Vector3()).applyMatrix4(inv),sc=new T.Vector3();par.matrixWorld.decompose(new T.Vector3(),new T.Quaternion(),sc);
    const ks=k/sc.x,sc0=sb.getCenter(new T.Vector3());s.scale.setScalar(ks);s.position.set(c.x-sc0.x*ks,c.y-sc0.y*ks,c.z-sc0.z*ks);par.add(s);return s}};
const LUEUR={paquet1:'#ff2a1c',paquet2:'#1f7dff',paquet3:'#19d060',paquet4:'#8a3cff',paquet5:'#ffa01a',paquet6:'#cfe4ff'};// halo des paquets de recherche
if(window.B3D&&B3D.ok){
  // icônes des ressources (16/12, maquette des icônes : direction A) : photos des modèles 3D, prises une fois au démarrage par un petit
  // moteur de rendu à part ; les minerais en tas, sans leur caisse (modèles « i-… »), pour qu'ils se distinguent en petit
  {const ICO={},NO=['bois','fer','cuivre','charbon','calcaire','lingot','lcuivre','plaque','fil','beton','moteur','obus','engrenage','silice','verre','circuit','aimant','batterie','acier','poutre','silicium','semi','plastique','resine','fibre','micro','uranium','combustible','cable','lineaire','grimpeur','terres','supra','processeur','module','coeur','paquet1','paquet2','paquet3','paquet4','paquet5','paquet6'];let fait=false;
    const prendre=()=>{if(fait||!B3D.sc)return;fait=true;let ren=null;try{const T=THREE;ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setSize(128,128);ren.setPixelRatio(1);
      ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.setClearColor(0,0);
      for(const n of NO){const nm=B3D.sc['i-'+n]?'i-'+n:'r-'+n;if(!B3D.sc[nm])continue;const sc=new T.Scene();sc.add(new T.HemisphereLight(0xdfefff,0x55606a,1.2));
        const d=new T.DirectionalLight(0xfff1dc,2.4);d.position.set(3,6,4);sc.add(d);const d2=new T.DirectionalLight(0x9fc8ff,.6);d2.position.set(-4,2,-3);sc.add(d2);
        const s=B3D.sc[nm].clone(true);sc.add(s);const bx=new T.Box3().setFromObject(s),c=bx.getCenter(new T.Vector3()),sz=bx.getSize(new T.Vector3()),r=Math.max(sz.x,sz.y,sz.z);
        const cam=new T.PerspectiveCamera(28,1,.01,100);cam.position.set(c.x+r*1.55,c.y+r*1.75,c.z+r*1.9);cam.lookAt(c);ren.render(sc,cam);
        const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');
        // un paquet de recherche garde sa lueur en petit (29/12)
        if(LUEUR[n]){const h=x.createRadialGradient(64,64,8,64,64,64);h.addColorStop(0,LUEUR[n]+'e6');h.addColorStop(.55,LUEUR[n]+'73');h.addColorStop(1,LUEUR[n]+'00');x.fillStyle=h;x.fillRect(0,0,128,128)}
        x.drawImage(ren.domElement,0,0);ICO[n]=cv}}
      catch(e){console.warn('icônes 3D',e)}finally{if(ren){ren.dispose();if(ren.forceContextLoss)ren.forceContextLoss()}}};
    // posées en dernier : les paliers ajoutent leurs icônes dessinées après ce fichier (29/12)
    B3DM.icones=()=>{B3DM.icones=null;const ic0=iconRes;iconRes=function(c,it,x,y,r){prendre();const im=ICO[it];if(im){const s=r*2.5;c.drawImage(im,x-s/2,y-s/2,s,s);return}return ic0(c,it,x,y,r)}}}
  {const base=window.R3HOOK||{};
    window.R3HOOK=Object.assign({},base,{
      models(M,H){if(base.models)base.models(M,H);for(const k in B3D_K){const orig=M[k],nom=B3D_K[k];if(!B3D.sc[nom])continue;
        M[k]=(g,b)=>B3D.on&&!b.vueCode?B3DM.batiment(k,g,b,H):orig?orig(g,b):{}}},
      init(o){if(base.init)base.init(o);B3DM.ren=o.ren},
      draw(dt,t,o){if(base.draw)base.draw(dt,t,o);if(B3DM.arbres)B3DM.arbres.lod(o.cam)},
      // tapis (26/12) : rails, pied (une case sur deux et aux deux bouts libres), tambour de départ, tambour et moteur d'arrivée faits dans Blender ;
      // la bande qui défile est au jeu : dessus et retour par-dessous, enroulée autour du tambour aux bouts libres
      belts(BP,{T,BH,arcGeo}){const F=n=>B3DM.fusion(n),a=F('tapis'),v=F('tapis-virage'),pi=F('tapis-pied'),bo=F('tapis-bout'),mo=F('tapis-moteur'),ra=F('tapis-rampe'),ha=F('tapis-haut');if(!a||!v||!pi||!bo||!mo||!ra||!ha)return base.belts?base.belts(BP,{T,BH,arcGeo}):null;
        BP.b3t=[a.g,a.mat];BP.b3p=[pi.g,pi.mat];BP.b3d=[bo.g,bo.mat];BP.b3m=[mo.g,mo.mat];BP.b3r=[ra.g,ra.mat];BP.b3h=[ha.g,ha.mat];
        // le virage du modèle entre par -x et sort par +z ; celui du jeu (rel 3) entre par +z et sort par +x : quart de tour ; rel 1 : son miroir
        const g3=v.g.clone().rotateY(Math.PI/2);BP.b3v3=[g3,v.mat];BP.b3v1=[B3DM.miroirZ(g3),v.mat];
        // ruban : colonnes [x, y, z, demi-largeur en x, en z, u] ; K bandes dans la largeur (4 en virage : le chevron suit la courbe)
        const RY=.1,YB=BH-.005,XT=.385,ruban=(L,K)=>{const P=[],U=[],pt=(c,k)=>{const e=(k/K-.5)*2;P.push(c[0]+c[3]*e,c[1],c[2]+c[4]*e);U.push(c[5],k/K)};
          for(const C of L)for(let i=1;i<C.length;i++)for(let k=0;k<K;k++){pt(C[i-1],k);pt(C[i-1],k+1);pt(C[i],k+1);pt(C[i-1],k);pt(C[i],k+1);pt(C[i],k)}
          const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g};
        // demi-tour autour du tambour (sens 1 : arrivée, -1 : départ), à partir de l'abscisse u de la bande
        const tour=(s,u)=>Array.from({length:7},(_,i)=>{const t=i/6*Math.PI;return[s*(XT+RY*Math.sin(t)),YB-RY+s*RY*Math.cos(t),0,0,.38,u+t*RY]});
        for(const[f,dep,arr]of[['',0,0],['e',0,1],['s',1,0],['d',1,1]]){const x0=dep?-XT:-.5,x1=arr?XT:.5,L=[[[x0,YB,0,0,.38,x0+.5],[x1,YB,0,0,.38,x1+.5]],[[x1,YB-2*RY,0,0,.38,.5-x1],[x0,YB-2*RY,0,0,.38,.5-x0]]];
          if(arr)L.push(tour(1,XT+.5));if(dep)L.push(tour(-1,.115-Math.PI*RY));const g=ruban(L,1);BP['b3b'+f]=[g,BP.top[1]];BP['b3bS'+f]=[g,BP.topS[1]]}
        for(const[r,sg]of[[3,1],[1,-1]])for(const f of['','e']){const C=[];for(let i=0;i<=10;i++){const q=i/10,t=Math.PI+sg*q*Math.PI/2,c=Math.cos(t),s=Math.sin(t);C.push([.5+.5*c,YB,sg*.5+.5*s,-sg*.38*c,-sg*.38*s,q])}
          const g=ruban(f?[C,tour(1,1)]:[C],4);if(f){const A=g.attributes.position;for(let i=0;i<C.length*24-24;i++)if(A.getX(i)>XT)A.setX(i,XT)}/* bout libre : la bande s'arrête au droit du tambour */BP['b3c'+f+r]=[g,BP['ct'+r][1]];BP['b3cS'+f+r]=[g,BP['ctS'+r][1]]}
        // rampes d'un passage : la bande suit la pente ('u' monte, 'v' descend, 'h' reste en haut), avec son retour par-dessous
        for(const f of['u','v','h']){const R=(o,s)=>Array.from({length:f==='h'?2:13},(_,i,n=f==='h'?1:12)=>{const q=s>0?i/n:1-i/n;return[q-.5,YB+hProf(f,q)-o,0,0,.38,s>0?q:1-q]});
          const g=ruban(f==='h'?[R(0,1)]:[R(0,1),R(.1,-1)],1);BP['b3b'+f]=[g,BP.top[1]];BP['b3bS'+f]=[g,BP.topS[1]]}
        // au-delà de window.AH_TAPL cases du centre de la vue, le châssis écrit en code (40 à 120 triangles au lieu de 590 ; retour du 14/12)
        const LC={x:0,z:0,R:0};
        return{key(cam){if(!B3D.on)return'off';const R=window.AH_TAPL===undefined?40:window.AH_TAPL,k=Math.round(cam.tx/8)+','+Math.round(cam.tz/8)+','+R;if(k!==LC.k){LC.k=k;LC.x=Math.round(cam.tx/8)*8;LC.z=Math.round(cam.tz/8)*8;LC.R=R}return k},
          pont(put,b){if(!B3D.on)return;const m=bmS({mk:S.bmkMax||1}),x=b.x+.5,z=b.y+.5;put('b3bh'+m,x,0,z,-b.d*Math.PI/2,1,1,1);put('b3b'+m,x,0,z,-b.du*Math.PI/2,1,1,1)},
          put(put,b,sh,cx,cz,ry){if(!B3D.on)return false;const ram=rampe(b);// les rampes gardent leur modèle à toute distance (il y en a peu)
            if(ram){if(ram==='h')put('b3h',cx,0,cz,ry,1,1,1);else put('b3r',cx,0,cz,ram==='u'?ry:ry+Math.PI,1,1,1);put((b.stuck?'b3bS':'b3b')+ram+bmS(b),cx,0,cz,ry,1,1,1);
              if(ram==='u'&&sh.start)put('b3d',cx,0,cz,ry+Math.PI,1,1,1);if(ram==='v'&&sh.end)put('b3m',cx,0,cz,ry,1,1,1);return true}
            if(LC.R){const dx=cx-LC.x,dz=cz-LC.z;if(dx*dx+dz*dz>(LC.R+6)*(LC.R+6))return false}const vir=sh.rel===1||sh.rel===3,pied=(b.x+b.y)%2===0||sh.start||sh.end;
            if(vir){const sg=sh.rel===3?1:-1;put('b3v'+sh.rel,cx,0,cz,ry,1,1,1);put((b.stuck?'b3cS':'b3c')+(sh.end?'e':'')+sh.rel+bmS(b),cx,0,cz,ry,1,1,1);
              if(sh.end)put('b3d',cx,0,cz,ry,1,1,1);if(pied){const[wx,wz]=toWorld(b.d,.1464,sg*.1464);put('b3p',cx+wx,0,cz+wz,ry+sg*Math.PI/4,1,1,1)}}
            else{put('b3t',cx,0,cz,ry,1,1,1);put((b.stuck?'b3bS':'b3b')+(sh.start?sh.end?'d':'s':sh.end?'e':'')+bmS(b),cx,0,cz,ry,1,1,1);if(pied)put('b3p',cx,0,cz,ry,1,1,1);if(sh.start)put('b3d',cx,0,cz,ry+Math.PI,1,1,1)}
            if(sh.end&&!vir)put('b3m',cx,0,cz,ry,1,1,1);return true}}},
      // arbres : modèles Blender près de la caméra, arbres écrits en code au loin (plus de 12 000 arbres sur la carte)
      trees(o){if(base.trees)base.trees(o);B3DM.arbres=B3DM.mkArbres(o)},
      // rochers et gisements : un amas par case de roche, un gisement par case de minerai (une sur deux)
      rocks(o){if(base.rocks&&base.rocks(o))return true;return B3DM.rochers(o)},
      // les modèles Blender ont leurs bouches aux places des trappes : on ne dessine plus celles du jeu
      trap(t,out){if(base.trap)base.trap(t,out);if(B3D.on&&B3DM.enCours&&t.parent===B3DM.enCours)t.visible=false}})}
  // unités : on habille les pièces de fusee.js (le drone de construction est dessiné par palier56.js)
  {const mkSab=FZHOOK.mkSab,mkBarge=FZHOOK.mkBarge,draw=FZHOOK.draw;
    FZHOOK.mkSab=function(){const p=mkSab.call(this);if(!B3D.sc.saboteur)return p;const s=B3DM.unite('saboteur',p.g,p.body,[]);p.pattes=[];s.traverse(n=>{if(/^Patte/.test(n.name))p.pattes.push(n)});
      p.eye={material:{color:new THREE.Color()}};p.saw={rotation:{y:0},material:{emissiveIntensity:0}};return p};
    FZHOOK.mkBarge=function(){const p=mkBarge.call(this);if(!B3D.sc.barge)return p;const s=B3DM.unite('barge',p.g,p.g,[p.ramp,...p.bots,p.wk]);
      // une seule porte : la rampe du modèle Blender s'abaisse ; celle écrite en code reste là pour le calcul mais invisible
      const R=s.getObjectByName('Rampe');if(R){p.R=R;p.ramp.traverse(o=>{if(o.isMesh)o.visible=false})}return p};
    FZHOOK.draw=function(dt,t,o){draw.call(this,dt,t,o);(this.sabP||[]).forEach((p,i)=>{const r=S.sab[i];if(!p.pattes||!p.g.visible||!r||r.st==='mort')return;// 15/12 : les pattes suivent le chemin parcouru (r.ph), en trépied alterné, plus de glissade
      p.pattes.forEach((n,k)=>n.rotation.z=Math.sin(r.ph*2+(k%2?Math.PI:0))*.42)});for(const p of this.bgP||[])if(p.R)p.R.rotation.z=p.ramp.rotation.z*1.55/1.75}}
  // plus de port : on retire le terminal du départ (la cale de débarquement est dessinée par r3d.js, buildCale)
  if(window.CALE)newGame=(f=>function(){f();const p=S.b.find(b=>b.k==='port');if(p){for(let j=0;j<p.fh;j++)for(let i=0;i<p.fw;i++){const c=cell(p.x+i,p.y+j);if(c)c.b=null}S.b.splice(S.b.indexOf(p),1);S.ver++}})(newGame);
  // 26/12 : la touche M (retour aux anciens modèles écrits en code) est retirée, on la touchait sans le vouloir ; pour déboguer : B3D.on=false;R3.rebuild()
  }

/* fonderie (23/12, n_fonderie de nb6.py) : l'animation suit la vraie production (b.t = avancement du lingot en cours) : coulée, avance de la chaîne
   d'un moule, lingots qui refroidissent ; la benne fait un voyage pour deux lingots ; minerai et lingots prennent la couleur de la recette.
   Les lueurs sont des teintes toutes faites, partagées par toutes les fonderies : aucune matière par bâtiment. */
{const PAS=.32,HB=.98,N=20,RAMPE={},MIN={},lin=c=>new THREE.Color(c).convertSRGBToLinear(),ss=(x,p,q)=>{x=Math.max(0,Math.min(1,(x-p)/(q-p)));return x*x*(3-2*x)};
  const FROID={lingot:'#9aa3ab',lcuivre:'#d98a4a',verre:'#9fe3ef',four:'#4a3028'};
  // teinte d'un métal selon sa chaleur : 1 = liquide, .66 rouge, .33 rouge sombre, 0 froid
  function teinte(quoi,h){const i=Math.max(0,Math.min(N,Math.round(h*N))),L=RAMPE[quoi]||(RAMPE[quoi]=[]);if(L[i])return L[i];
    const E=[[0,FROID[quoi]||FROID.lingot,'#000000',0],[.33,'#8a5a48','#c02404',.6],[.66,'#e0501c','#ff3808',2],[1,'#ff8a2a','#ff5a10',5]],x=i/N;let k=0;while(k<2&&x>E[k+1][0])k++;
    const a=E[k],b=E[k+1],f=(x-a[0])/(b[0]-a[0]);
    return L[i]=new THREE.MeshStandardMaterial({color:lin(a[1]).lerp(lin(b[1]),f),emissive:lin(a[2]).lerp(lin(b[2]),f),emissiveIntensity:a[3]+(b[3]-a[3])*f,roughness:.4,metalness:x<.2&&quoi!=='verre'?.5:.1})}
  const minerai=o=>MIN[o]||(MIN[o]=new THREE.MeshStandardMaterial({color:lin({cuivre:'#b8743e',silice:'#e6d9a8'}[o]||'#7d8fa3'),roughness:.8,flatShading:true}));
  const bt=B3DM.batiment.bind(B3DM);
  B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='smelter'||!r)return r;
    const O={};g.traverse(o=>{if(o.name&&!O[o.name])O[o.name]=o});if(!O.Moules||!O.Benne||!O.Coulee||!O.Creuset)return r;
    const mailles=o=>{const L=[];o.traverse(q=>{if(q.isMesh)L.push(q)});return L},pose=(L,m)=>{for(const q of L)if(q.material!==m)q.material=m};
    for(const n of['Moules','Benne','Coulee','Creuset','MineraiTremie'])O[n].userData.dyn=1;mailles(O.Moules).forEach(q=>q.castShadow=false);
    const L=[1,2,3].map(i=>mailles(O['Lingot'+i])),jet=mailles(O.Coulee),cr=mailles(O.Creuset),mi=[...mailles(O.MineraiBenne),...mailles(O.MineraiTremie)];
    const X0=O.Moules.position.x,Y0=O.Benne.position.y,a0=r.anim;let t0=b.t||0,n=0,ch=0;// n : lingots coulés depuis la pose ; ch : chaleur (le four refroidit lentement à l'arrêt)
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);const w=!!b.work,bt_=b.t||0;if(!dt&&!t){n=ch=0;t0=bt_}/* fin des essais de bake() */if(bt_<t0-.3)n++;t0=bt_;ch+=((w?1:0)-ch)*Math.min(1,dt*(w?.8:.12));
      const it=b.ore==='cuivre'?'lcuivre':b.ore==='silice'?'verre':'lingot',av=ss(bt_,.62,.88),coule=w&&bt_<.53;
      O.Moules.position.x=X0+PAS*av;O.Coulee.visible=coule;if(coule)pose(jet,teinte('lingot',1));
      L.forEach((q,i)=>{O['Lingot'+(i+1)].visible=i===0?bt_>.02:n>=i;pose(q,teinte(it,Math.max(0,1-.33*(i+av))*(.15+.85*ch)))});
      O.Lingot1.scale.y=.08+.92*Math.min(1,bt_/.53);pose(cr,teinte('four',.2+.8*ch));pose(mi,minerai(b.ore));
      // la benne : un voyage pour deux lingots
      const u=(n%2+bt_)*4,h=ss(u,.4,2.8)-ss(u,4.8,7);O.Benne.position.y=Y0+HB*h;O.Benne.rotation.z=-1.95*(ss(u,2.8,3.6)-ss(u,4.1,4.8));O.MineraiBenne.visible=u<3.5}})}}

/* assembleuse I (23/12, n_assembleuse1 de nb6.py) : l'atelier de presse suit la vraie production (b.t = avancement de la pièce en cours) : coup de
   presse, fraisage, puis le transfert avance d'un poste. Les pièces changent avec la recette : le modèle contient les formes de toutes les recettes
   (vides Forme_…, jamais affichés), dont chaque poste reprend la géométrie ; deux maillages par poste au plus, matières partagées. */
{const PAS=.7,COURSE=.45,GEO={},MET={},lin=c=>new THREE.Color(c).convertSRGBToLinear(),ss=(x,p,q)=>{x=Math.max(0,Math.min(1,(x-p)/(q-p)));return x*x*(3-2*x)};
  // recette (ce qui sort) : [ce qui arrive, après la presse, après la fraiseuse]
  const SUITE={engrenage:['lingot','galette','engrenage'],plaque:['lingot','plat','plaque'],fil:['lingot','rond','fil'],poutre:['lingot','bloc','poutre'],aimant:['lingot','galette','aimant'],paquet1:['engrenage','plateau','paquet1']};
  const TEINTE={lcuivre:'#d98a4a',acier:'#56708c'},FINI={poutre:new THREE.MeshStandardMaterial({color:lin('#b5512f'),roughness:.6,metalness:.05})};// la poutre sort peinte du dernier poste
  const metal=r=>{const c=TEINTE[r]||'#a9b2ba';return MET[c]||(MET[c]=new THREE.MeshStandardMaterial({color:lin(c),roughness:.35,metalness:.6}))};
  // géométrie d'une forme, dans le repère de son vide : m = le métal (teinte de la recette), a = l'appoint (sa matière)
  function forme(O,nom){if(GEO[nom])return GEO[nom];const v=O['Forme_'+nom];if(!v)return null;const f={};v.updateMatrixWorld(true);const inv=v.matrixWorld.clone().invert();
    v.traverse(q=>{if(!q.isMesh)return;const g=q.geometry.clone().applyMatrix4(inv.clone().multiply(q.matrixWorld));g.computeBoundingBox();f.h=Math.max(f.h||0,g.boundingBox.max.y);if(/^metalP/.test(q.material.name))f.m=g;else(f.a=f.a||[]).push([g,q.material])});return GEO[nom]=f}
  // une pièce = un seul maillage (24/12) : la forme et ses accessoires soudés, couleurs dans les sommets ; une géométrie par forme et par teinte, gardée
  const PIE=new Map(),MP=[[.55,.05],[.35,.6]].map(([r,m])=>LOTS.lumiere(new THREE.MeshStandardMaterial({name:'piece',vertexColors:true,roughness:r,metalness:m})));
  function piece1(q,f,mt){const k=f+'|'+mt.color.getHexString();if(q.f===k)return;q.f=k;let e=PIE.get(k);
    if(!e){const F=GEO[f],P=[],N=[],C=[],E=[],pq=/^paquet/.test(f);for(const[geo,c,l]of[[F.m,mt.color,pq],...(F.a||[]).map(([q,m])=>[q,m.color,pq&&/^paq/.test(m.name)])]){if(!geo)continue;const lu=l?.75:0,h=geo.index?geo.toNonIndexed():geo,a=h.attributes;
        for(let i=0;i<a.position.count;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));N.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));C.push(c.r,c.g,c.b);E.push(c.r*lu,c.g*lu,c.b*lu)}}
      e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(P,3));e.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));e.setAttribute('color',new THREE.Float32BufferAttribute(C,3));e.setAttribute('aLum',new THREE.Float32BufferAttribute(E,3));PIE.set(k,e)}
    q.m.geometry=e;q.m.material=MP[mt.metalness>.3?1:0]}
  const maille=v=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),MP[1]);m.receiveShadow=true;m.userData.dyn=m.userData.solo=1;v.add(m);return m};
  const bt=B3DM.batiment.bind(B3DM);
  B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='asm1'||!r)return r;
    const O={};g.traverse(o=>{if(o.name&&!O[o.name])O[o.name]=o});if(!O.Coulisseau||!O.Poste3||!O.Forme_lingot)return r;
    for(const n in SUITE)SUITE[n].forEach(f=>forme(O,f));for(const n in O)if(/^Forme_/.test(n)&&O[n].parent)O[n].parent.remove(O[n]);
    const M=['Volant','Poulie','Coulisseau','Fraiseuse','Broche','BarreA','BarreB'],p0={};for(const n of M){O[n].userData.dyn=1;p0[n]=O[n].position.clone()}
    // un poste = un maillage qui change de géométrie
    const P=[0,1,2,3].map(i=>{const v=O['Poste'+i];v.userData.dyn=1;while(v.children.length)v.remove(v.children[0]);const q={v,m:maille(v),x:v.position.x,f:''};piece1(q,'lingot',metal());return q});
    const pose=piece1;
    const a0=r.anim;let t0=b.t||0,n=0,v=0,rec=b.rec;// n : pièces faites depuis la pose ou le changement de recette ; v : élan du volant
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);const w=!!b.work,u=b.t||0;if(!dt&&!t){n=v=0;t0=u}/* fin des essais de bake() */if(b.rec!==rec){rec=b.rec;n=0;t0=u}if(u<t0-.3)n++;t0=u;
      v+=((w?1:0)-v)*Math.min(1,dt*(w?1.2:.35));O.Volant.rotation.z-=dt*3.2*v;O.Poulie.rotation.z-=dt*15.5*v;O.Broche.rotation.y+=dt*(u<.36?22:5)*v;
      const R=R1[b.rec]||R1.engrenage,mt=metal(Object.keys(R.inp)[0]),F=SUITE[R.out]||SUITE.engrenage;
      O.Coulisseau.position.y=p0.Coulisseau.y-COURSE*(ss(u,.03,.13)-ss(u,.17,.32));O.Fraiseuse.position.y=p0.Fraiseuse.y-.36*(ss(u,.02,.1)-ss(u,.28,.36));
      const av=ss(u,.44,.66),pi=ss(u,.36,.42)-ss(u,.68,.74),bx=PAS*(av-ss(u,.76,.98)),tr=u<.7;
      O.BarreA.position.x=p0.BarreA.x+bx;O.BarreB.position.x=p0.BarreB.x+bx;O.BarreA.position.z=p0.BarreA.z-.1*pi;O.BarreB.position.z=p0.BarreB.z+.1*pi;
      // après le pas (tr faux), chaque poste montre déjà la pièce qui vient d'y arriver
      const d=tr?PAS*av:0,k=tr?n:n+1;P[0].v.position.x=P[0].x+(tr?d:-.6+.6*ss(u,.76,.98));P[0].v.visible=(tr?u>0||n>0:u>.76);for(let i=1;i<4;i++){P[i].v.position.x=P[i].x+d;P[i].v.visible=k>=i}
      pose(P[0],F[0],mt);pose(P[1],tr&&u>=.13?F[1]:F[0],mt);pose(P[2],F[1],mt);pose(P[3],tr&&u>=.24?F[2]:F[1],tr&&u>=.24&&FINI[R.out]||mt)}})}

  /* assembleuse II (n_assembleuse de nb6.py) : deux robots prennent chacun une matière sur sa table et les empilent sur la palette, le convoyeur avance
     d'un pas, la tête de montage les assemble. Même principe que l'assembleuse I pour les formes. Un objet = [forme, teinte, métallique]. */
  const OBJ={lingot:['lingot','#a9b2ba',1],lcuivre:['lingot','#d98a4a',1],acier:['lingot','#56708c',1],silicium:['lingot','#66789a',1],plaque:['plaque','#a9b2ba',1],verre:['plaque','#9fe3ef'],
    fil:['fil','#d98a4a',1],fibre:['rouleau','#1d2024'],cable:['corde','#383e47'],supra:['gradins','#e8edf0'],beton:['bloc','#b4b4ac'],poutre:['poutre','#b5512f'],engrenage:['engrenage','#a9b2ba',1],aimant:['aimant','#a9b2ba',1],
    circuit:['carte','#2f9a5a'],semi:['galetteS','#2c3f8f'],micro:['puce','#23877a'],processeur:['capot','#1f3f8a'],charbon:['tas','#3a3e44'],calcaire:['tas','#d8d2c0'],silice:['tas','#e6d9a8'],terres:['tas','#9a62cc'],
    resine:['bidon','#e08a1c'],moteur:['moteur','#a9b2ba',1],lineaire:['chariot','#2f6bb8'],batterie:['batterie','#e0b23a'],paquet2:['paquet2','#1f7df0'],paquet3:['paquet3','#1fa85a'],paquet4:['paquet4','#8a45e0'],paquet5:['paquet5','#f7a81c'],paquet6:['paquet6','#eef4fb']};
  // formes que le modèle n'a pas (31/12), comme sur les tapis : galette de semi-conducteur, rouleau de fibre, câble tressé, supraconducteur, processeur, moteur linéaire
  {const T=THREE,mt=c=>({color:lin(c),name:''}),bt=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z),cy=(r,h)=>new T.CylinderGeometry(r,r,h,16),G=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)G.push([bt(.07,.006,.07,i*.085,.054,j*.085),mt((i+j)%2?'#a86ad8':'#6a7fe0')]);
    GEO.galetteS={h:.057,m:cy(.165,.02).translate(0,.041,0),a:[[bt(.36,.03,.36,0,.015,0),mt('#2b2f35')],...G]};
    GEO.rouleau={h:.23,m:cy(.115,.3).rotateZ(Math.PI/2).translate(0,.115,0),a:[[cy(.045,.36).rotateZ(Math.PI/2).translate(0,.115,0),mt('#c9a26a')],...[-.1,0,.1].map(x=>[cy(.1165,.045).rotateZ(Math.PI/2).translate(x,.115,0),mt('#79838f')])]};
    const to=(R,r,y)=>new T.TorusGeometry(R,r,6,16).rotateX(Math.PI/2).translate(0,y,0),cx=(r,l,x,z=0,y=.105)=>cy(r,l).rotateZ(Math.PI/2).translate(x,y+(z?z[1]:0),z?z[0]:0);
    GEO.corde={h:.21,m:to(.13,.055,.055),a:[[to(.125,.052,.152),mt('#aab5c2')],...[.5,2.6,4.7].map(q=>[bt(.15,.215,.034,.128,.1075,0).rotateY(q),mt('#e0672a')])]};
    GEO.gradins={h:.21,m:cx(.105,.18,-.09),a:[[cx(.108,.025,-.12),mt('#2b2f35')],[cx(.085,.07,.03),mt('#2b2f35')],[cx(.068,.07,.09),mt('#c9793a')],[cx(.05,.08,.15),mt('#3cc4f5')]]};
    GEO.capot={h:.095,m:bt(.36,.03,.36,0,.015,0),a:[[bt(.27,.055,.27,0,.0575,0),mt('#c4ccd4')],[bt(.16,.006,.16,0,.088,0),mt('#ffb020')],[bt(.11,.007,.11,0,.0905,0),mt('#2b2f35')],...[-1,1].flatMap(s=>[-.12,-.04,.04,.12].flatMap(v=>[[bt(.03,.034,.03,v,.016,s*.17),mt('#e0b050')],[bt(.03,.034,.03,s*.17,.016,v),mt('#e0b050')]]))]};
    GEO.chariot={h:.19,m:bt(.2,.1,.24,.05,.14,0),a:[[bt(.4,.04,.2,0,.02,0),mt('#2b2f35')],...[-.14,-.07,0,.07,.14].map(x=>[bt(.05,.05,.18,x,.065,0),mt('#c9793a')])]}}
  const mat=o=>{const c=o[1],k=c+(o[2]?'m':'');return MET[k]||(MET[k]=new THREE.MeshStandardMaterial({color:lin(c),roughness:o[2]?.35:.55,metalness:o[2]?.6:.05}))};
  const bt2=B3DM.batiment.bind(B3DM),L=.95,YE=1,MAIN=.3,PAS2=.9,YT=.945,YP=.98,HAUT=1.62;
  B3DM.batiment=function(k,g,b,H){const r=bt2(k,g,b,H);if(k!=='asm'||!r)return r;
    const O={};g.traverse(o=>{if(o.name&&!O[o.name])O[o.name]=o});if(!O.RobotA||!O.RobotB||!O.Monteur||!O.PieceB3||!O.Forme_carte)return r;
    for(const n in OBJ)forme(O,OBJ[n][0]);for(const n in O)if(/^Forme_/.test(n)&&O[n].parent)O[n].parent.remove(O[n]);
    // les deux robots sont identiques : le second reprend les maillages du premier, le jeu les dessine ensemble
    const B2=O.RobotA.clone(true);B2.position.copy(O.RobotB.position);O.RobotB.parent.add(B2);O.RobotB.parent.remove(O.RobotB);
    const axes=o=>['Robot','Epaule','Coude','Poignet'].map(q=>{let v=null;o.traverse(z=>{if(!v&&z.name===q+'A')v=z});v.userData.dyn=1;return v});
    const RA=axes(O.RobotA),RB=axes(B2),p0={};for(const n of['Palettes','Monteur','Eclair']){O[n].userData.dyn=1;p0[n]=O[n].position.clone()}
    const P={};for(const n of['A','B','A2','B2','A3','B3']){const v=O['Piece'+n];v.userData.dyn=1;while(v.children.length)v.remove(v.children[0]);P[n]={v,m:maille(v),p:v.position.clone(),f:''};piece1(P[n],'plaque',mat(OBJ.plaque))}
    const pose=(q,o)=>piece1(q,o[0],mat(o));
    // un robot : s = côté de sa table (-1 nord, 1 sud), Hp = hauteur de sa pièce, yd = hauteur de dépose ; w = 0 à la table et 1 à la palette ; bas, dep = main descendue. Rend la place de la pièce tenue
    const bras=(R,s,x,z,Hp,yd,w,bas,dep)=>{const c0=Math.atan2(-(1.5*s-z),-1.1-x),c1=s<0?Math.PI*1.5:Math.PI/2,r0=Math.hypot(-1.1-x,1.5*s-z),r1=Math.abs(.5-z),cap=c0+(c1-c0)*w,ray=r0+(r1-r0)*w,
        y=Hp+HAUT-(HAUT-YT)*bas-(HAUT-yd)*dep+MAIN,h=y-YE,d=Math.min(2*L-.01,Math.hypot(ray,h)),f=Math.atan2(ray,h),q=Math.acos(d/(2*L));
      R[0].rotation.set(0,cap,0);R[1].rotation.set(0,0,q-f);R[2].rotation.set(0,0,-2*q);R[3].rotation.set(0,0,f+q);return[x+ray*Math.cos(cap),y-MAIN-Hp,z-ray*Math.sin(cap)]};
    const a0=r.anim;let t0=b.t||0,n=0,rec=b.rec,v=0;// n : pièces faites depuis la pose ou le changement de recette
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);const w=!!b.work,u=b.t||0;if(!dt&&!t){n=v=0;t0=u}/* fin des essais de bake() */if(b.rec!==rec){rec=b.rec;n=0;t0=u}if(u<t0-.3)n++;t0=u;v+=((w?1:0)-v)*Math.min(1,dt*3);
      const R=typeof RASM!=='undefined'&&(RASM[b.rec]||RASM.circuit)||K.asm,E=Object.keys(R.inp).map(i=>OBJ[i]||OBJ.plaque).sort((x,y)=>GEO[x[0]].h-GEO[y[0]].h),eA=E[0],eB=E[1]||E[0],S_=OBJ[R.out||R.outR]||OBJ.circuit,hA=GEO[eA[0]].h,hB=GEO[eB[0]].h;
      const A=bras(RA,-1,.15,-.95,hA,YP,ss(u,.1,.28)-ss(u,.47,.66),Math.max(1-ss(u,.02,.1),ss(u,.88,1)),ss(u,.28,.36)-ss(u,.4,.47)),
        B=bras(RB,1,.15,1.95,hB,YP+hA,ss(u,.37,.55)-ss(u,.74,.92),ss(u,.2,.28)-ss(u,.3,.37),ss(u,.55,.63)-ss(u,.67,.74)),pas=PAS2*ss(u,.77,.95);
      O.Palettes.position.x=p0.Palettes.x+pas;
      const piece=(k,e,M,pris,dep,neuf,h)=>{const p=P[k],q=P[k+'2'];pose(p,e);pose(q,e);q.v.visible=u>=dep;q.v.position.set(q.p.x+pas,YP+h,q.p.z);p.v.visible=u<dep||u>neuf;
        if(u>=pris&&u<dep)p.v.position.set(M[0],M[1],M[2]);else{p.v.position.copy(p.p);if(u>neuf)p.v.position.x-=.75*(1-ss(u,neuf,neuf+.22))}};
      piece('A',eA,A,.02,.38,.6,0);piece('B',eB,B,.29,.65,.72,hA);
      // sous la tête : les deux pièces empilées, puis la pièce finie
      const fait=u>.34,des=(1.5-YP-hA-hB)*(ss(u,.05,.14)-ss(u,.42,.52)),x3=P.A3.p.x+pas;pose(P.A3,fait?S_:eA);pose(P.B3,eB);P.A3.v.visible=n>0;P.B3.v.visible=n>0&&!fait;P.A3.v.position.x=x3;P.B3.v.position.set(x3,YP+hA,P.B3.p.z);
      O.Monteur.position.y=p0.Monteur.y-des;O.Monteur.rotation.y+=dt*v*(u>.13&&u<.42?9:.6);O.Eclair.visible=w&&n>0&&u>.14&&u<.4&&(t*14%1)<.6;O.Eclair.position.y=p0.Eclair.y-des}})}}

/* cimenterie (23/12, n_cimenterie de nb6.py) : un coffrage rempli par bloc produit (b.t), les machines lourdes prennent et perdent leur élan */
{const PAS=.8,ss=(x,p,q)=>{x=Math.max(0,Math.min(1,(x-p)/(q-p)));return x*x*(3-2*x)},bt=B3DM.batiment.bind(B3DM);
  B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='cim'||!r)return r;
    const O={},p0={},NOMS=['Broyeur1','Broyeur2','Pierres','Godets','Tambour','Malaxe1','Malaxe2','Gachee','Coffrages','Dose','Dose2'];g.traverse(o=>{if(o.name&&!O[o.name])O[o.name]=o});
    if(NOMS.some(n=>!O[n]))return r;for(const n of NOMS){O[n].userData.dyn=1;p0[n]=O[n].position.clone()}
    const a0=r.anim;let t0=b.t||0,n=0,v=0,ph=0;// n : blocs faits depuis la pose ; v : élan ; ph : course des godets
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);const w=!!b.work,u=b.t||0;if(!dt&&!t){n=v=ph=0;t0=u}/* fin des essais de bake() */if(u<t0-.3)n++;t0=u;v+=((w?1:0)-v)*Math.min(1,dt*(w?1.2:.5));
      O.Broyeur1.rotation.z-=dt*1.6*v;O.Broyeur2.rotation.z+=dt*1.6*v;O.Tambour.rotation.x+=dt*.7*v;O.Malaxe1.rotation.x+=dt*2.6*v;O.Malaxe2.rotation.x-=dt*2.6*v;
      ph=(ph+dt*.9*v)%1;O.Godets.position.y=p0.Godets.y+.4*ph;
      // les pierres s'enfoncent entre les rouleaux à chaque bloc ; plus de calcaire : le broyeur est vide
      O.Pierres.visible=w||((b.inv&&b.inv.calcaire)||0)>0;O.Pierres.position.y=p0.Pierres.y+.03*v*Math.sin(t*9)-.12*(u*2%1);O.Pierres.rotation.y=.12*v*Math.sin(t*5);
      const pas=PAS*ss(u,.66,.92);O.Gachee.visible=w&&u>.08&&u<.56;O.Dose.visible=u>.1;O.Dose.scale.y=.05+.95*ss(u,.1,.56);O.Dose2.visible=n>0;
      O.Coffrages.position.x=p0.Coffrages.x+pas;O.Dose.position.x=p0.Dose.x+pas;O.Dose2.position.x=p0.Dose2.x+pas}})}}

/* port et navire (24/12, n_port et n_navire de nb6.py) : dix-huit places à bord, remplies au rythme du contrat ; un conteneur toutes les
   9 s, plus vite quand la livraison prend de l'avance. Il roule, la grue le prend, le pose à sa place ; le navire part quand la dernière
   caisse est posée. Les conteneurs prennent la couleur du client. */
{const N=18,CY=9,HT=4.3,ss=(x,p,q)=>{x=Math.max(0,Math.min(1,(x-p)/(q-p)));return x*x*(3-2*x)},bt=B3DM.batiment.bind(B3DM);
  const place=i=>[(i%3-1)*1.95,12.6-2.55*Math.floor(i%9/3),1.065+1.12*Math.floor(i/9)];// dans le repère du terminal
  B3DM.batiment=function(k,g,b,H){const r=bt(k,g,b,H);if(k!=='port'||!r||!B3D.sc.navire)return r;
    const nav=this.copie('navire');nav.position.set(0,SEA,15.9);g.add(nav);const O={},p0={};g.traverse(o=>{if(o.name&&!O[o.name])O[o.name]=o});
    const NOMS=['CaisseQ','PortesQ','PileQ','PontQ','TrolleyQ','SpreaderQ','CablesQ','PoussoirQ','LotsG','LotsD','FretQ','RadarN','AmarresN'];if(NOMS.some(n=>!O[n]))return r;
    nav.userData.dyn=1;for(const n of NOMS){if(n!=='PileQ')O[n].userData.dyn=1;p0[n]=O[n].position.clone()}
    // un seul conteneur ouvert et un seul fermé dans les modèles : les autres en sont des copies
    const vides=new THREE.Group();vides.userData.dyn=1;O.CaisseQ.parent.add(vides);for(const j of[1,2,3]){const c=O.CaisseQ.clone(true);c.name='VideQ';const pt=c.getObjectByName('PortesQ');if(pt)pt.parent.remove(pt);c.position.x-=1.6*j;vides.add(c)}
    const fret=[O.FretQ];for(let i=1;i<N;i++){const f=O.FretQ.clone(true),q=place(i);f.position.set(q[0],q[2]-SEA,q[1]-15.9);O.FretQ.parent.add(f);fret.push(f)}
    // une matière à nous pour la couleur du client
    const mats=new Map();g.traverse(o=>{if(o.isMesh&&/^ctB/.test(o.material.name||'')){if(!mats.has(o.material))mats.set(o.material,o.material.clone());o.material=mats.get(o.material)}});const teintes=[...mats.values()];let col='';
    const a0=r.anim;let i=-1,u=0,act=0,som=0,parti=false;
    return Object.assign(r,{anim(dt,t){if(a0)a0.call(r,dt,t);const P=S.port;if(!P)return;if(!dt&&!t){i=-1;u=act=som=0}// fin des essais de bake()
      const C=P.act>=0&&P.off[P.act],quai=P.nav==='quai',part=P.nav==='part',but=part?N:quai&&C&&!P.choix?Math.min(N,Math.floor(ctrFrac(C)*N+1e-6)):0;
      if(C&&CLK[C.c].col!==col){col=CLK[C.c].col;for(const m of teintes){m.color.set(col);m.color.convertSRGBToLinear()}}
      if(i<0||but<i){i=but;u=0}// reprise d'une partie, contrat abandonné ou navire revenu à vide
      const ATT=6;if(part&&P.t>ATT){i=N;u=0}else if(i<but||u>0){u+=dt*Math.min(7,part?7:1+.6*Math.max(0,but-i-1));if(u>=CY){u=0;i=Math.min(but,i+1)}}
      let s=0;if(C)for(const q in P.have)s+=P.have[q];if(s!==som){if(s>som)act=2.5;som=s}act=Math.max(0,act-dt);
      const q=place(Math.min(i,N-1)),on=i<N,roule=on?ss(u,1.6,3):0,leve=ss(u,3.5,4.6),va=ss(u,4.1,5.7),desc=ss(u,5.4,6.3),pose=on&&u>6.3,prise=on&&u>=3.5;
      const y=.5+(HT-.5)*leve+(q[2]-HT)*desc;O.CaisseQ.position.set(q[0]*va,y,-.4+3.3*roule+(q[1]-2.9)*va);O.CaisseQ.visible=on&&!pose;O.PortesQ.visible=u>1.3;
      const gr=va*(1-ss(u,7,8.8));O.PontQ.position.x=p0.PontQ.x+q[0]*gr;O.TrolleyQ.position.z=p0.TrolleyQ.z+(q[1]-2.9)*gr;
      const yp=!prise?HT+1.1-(HT-.5)*ss(u,2.7,3.4):!pose?y+1.1:q[2]+1.1+(HT-q[2])*ss(u,6.4,7.2),d=yp-1.6;// hauteur du palonnier
      O.SpreaderQ.position.y=p0.SpreaderQ.y+d;O.CablesQ.scale.y=(4.36-d)/4.36;vides.position.x=1.6*ss(u,3.2,4.6);
      O.PoussoirQ.position.z=p0.PoussoirQ.z+(u>0&&u<1.3?.5*Math.sin(Math.PI*u/1.3):0);const l=O.LotsG.position.x-p0.LotsG.x,av=(l+(act>0?dt*.9:0))%.75;O.LotsG.position.x=p0.LotsG.x+av;O.LotsD.position.x=p0.LotsD.x-av;
      fret.forEach((f,j)=>f.visible=j<i||(j===i&&pose));
      let dz=0,vis=true;if(part)dz=150*Math.pow(Math.max(0,Math.min(1,(P.t-ATT)/(PORTK.part-ATT))),2);else if(P.nav==='loin')vis=false;else if(P.nav==='retour')dz=150*Math.pow(1-Math.min(1,P.t/PORTK.retour),2);
      nav.visible=vis;nav.position.z=15.9+dz;nav.position.y=SEA+.03*Math.sin(t*.8);nav.rotation.z=.006*Math.sin(t*.6);O.AmarresN.visible=dz===0;O.RadarN.rotation.y+=dt*1.4}})}}

