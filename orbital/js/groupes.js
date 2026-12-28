/* ===== Mise en commun des dessins (27/12) =====
   Sur une vue large de la « Grande usine », le processeur lançait plus de 2000 dessins par image (49 images/s sur une RX 9060 XT qui attendait) :
   chaque bâtiment dessinait ses pièces mobiles pour lui seul, chaque bouffée de fumée et chaque pastille aussi. Ici :
   - pieces(o), puis poser(...) à chaque image : les pièces mobiles de même forme et de même matière, tous bâtiments confondus, en un seul
     InstancedMesh ; les pièces d'origine restent dans leur bâtiment, sur la couche 31 (invisible), et l'animation les pilote comme avant ;
   - sprite(s), puis sprites(camera) : les sprites sont gardés hors de la scène comme fiches (position, taille, couleur, opacité, image) et
     dessinés ensemble, un dessin par image et par réglage, du plus loin au plus proche.
   À charger AVANT r3d.js. */
const LOTS={T:null,sc:null,monde:null,P:new Map(),FEU:new Map(),SP:[],G:new Map(),im:0,
  init(T,sc,monde){this.T=T;this.sc=sc;this.monde=monde;
    // pendant le dessin, les positions de la scène sont tenues par suivre() (Three.js r128 refait toujours tout) ; ailleurs, comme d'habitude
    const f=T.Object3D.prototype.updateMatrixWorld;sc.updateMatrixWorld=function(force){if(LOTS.rendu)LOTS.suivre(this,false);else f.call(this,force)}},
  rendu:false,
  // n a-t-il bougé depuis la dernière fois ? refait sa matrice si oui
  bouge(n){if(!n.matrixAutoUpdate)return true;const p=n.position,q=n.quaternion,s=n.scale,c=n._ma;
    if(c&&n._par===n.parent&&!n.matrixWorldNeedsUpdate&&c[0]===p.x&&c[1]===p.y&&c[2]===p.z&&c[3]===q.x&&c[4]===q.y&&c[5]===q.z&&c[6]===q.w&&c[7]===s.x&&c[8]===s.y&&c[9]===s.z)return false;
    n._par=n.parent;const d=c||(n._ma=new Float64Array(10));d[0]=p.x;d[1]=p.y;d[2]=p.z;d[3]=q.x;d[4]=q.y;d[5]=q.z;d[6]=q.w;d[7]=s.x;d[8]=s.y;d[9]=s.z;n.updateMatrix();return true},
  monde1(n){if(n.parent)n.matrixWorld.multiplyMatrices(n.parent.matrixWorld,n.matrix);else n.matrixWorld.copy(n.matrix);n.matrixWorldNeedsUpdate=false},
  // toute la scène, sauf les bâtiments mis en commun (maj s'en charge) et ce qui est masqué (rattrapé quand il reparaît)
  suivre(n,sale){if(n._lot)return;if(!n.visible){if(sale)n._retard=true;return}if(n._retard){n._retard=false;sale=true}
    if(n.isCamera){n.updateMatrixWorld(true);return}if(this.bouge(n))sale=true;if(sale)this.monde1(n);const C=n.children;for(let i=0;i<C.length;i++)this.suivre(C[i],sale)},
  // ---- pièces des bâtiments ----
  SEULS:new Set(['site','port']),// uniques sur la carte : rien à partager
  pieces(o){const T=this.T;if(this.SEULS.has(o.b.k))return;const L=[],dansIG=new Set(),reste=[];
    for(const e of o.IG){if(e.im.material.transparent||e.im.renderOrder){reste.push(e);e.list.forEach(m=>dansIG.add(m));continue}o.g.remove(e.im);e.im.dispose();e.list.forEach(m=>{dansIG.add(m);L.push(m)})}
    o.IG=reste;o.g.updateMatrixWorld(true);
    o.g.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||dansIG.has(m)||m.userData.solo||Array.isArray(m.material)||!m.material||m.material.transparent||m.renderOrder||m.layers.mask!==1||
      Object.prototype.hasOwnProperty.call(m,'onBeforeRender')||m.matrixWorld.determinant()<0)return;m.layers.set(31);L.push(m)});
    o.L=L.map(m=>({m,ma:null,ei:-1,q:null}));
    o.g._lot=true},// ses positions ne sont plus tenues que par maj(), quand il est à l'écran et que son animation a tourné
  // les matrices d'un bâtiment, sans refaire celles des pièces qui n'ont pas bougé depuis la dernière fois ; rend vrai s'il reste
  // dedans quelque chose à dessiner à part (verre, pastille, lumière) : sinon le bâtiment est masqué, le moteur ne le parcourt plus
  maj(n,sale){let reste=(n.isMesh||n.isSprite||n.isLine||n.isPoints||n.isLight)&&(n.layers.mask&1)!==0;
    if(this.bouge(n))sale=true;if(sale)this.monde1(n);
    const C=n.children;for(let i=0;i<C.length;i++)if(this.maj(C[i],sale))reste=true;return reste},
  lot(m,ma){const k=m.geometry.uuid+ma.uuid+(m.castShadow?'s':'')+(m.receiveShadow?'r':'');let q=this.P.get(k);if(!q){q={g:m.geometry,ma,cs:m.castShadow,rs:m.receiveShadow,n:0,cap:0,im:null,vu:0};this.P.set(k,q)}return q},
  // lampes qui clignotent : chaque bâtiment a sa matière, mais seulement quelques niveaux de lumière ; une matière partagée par niveau
  feu(m){const b=m.userData.mb,ma=m.material,v=Math.round(ma.emissiveIntensity*20)/20,k=b.uuid+'|'+ma.color.getHex()+'|'+ma.emissive.getHex()+'|'+v;let f=this.FEU.get(k);
    if(!f){f=ma.clone();f.emissiveIntensity=v;this.FEU.set(k,f)}return f},
  place(q){const T=this.T,cap=Math.max(8,q.cap*2),im=new T.InstancedMesh(q.g,q.ma,cap);im.castShadow=q.cs;im.receiveShadow=q.rs;im.frustumCulled=false;im.raycast=()=>{};im.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if(q.im){im.instanceMatrix.array.set(q.im.instanceMatrix.array);this.monde.remove(q.im);q.im.dispose()}q.im=im;q.cap=cap;this.monde.add(im)},
  ajoute(o){const g=o.g;for(const e of o.L){const m=e.m;let v=true;for(let a=m;a&&a!==g;a=a.parent)if(!a.visible){v=false;break}if(!v)continue;
      const ma=m.material;if(e.ma!==ma||(m.userData.mb&&e.ei!==ma.emissiveIntensity)){e.ma=ma;e.ei=ma.emissiveIntensity;e.q=null}
      const q=e.q&&e.q.im?e.q:(e.q=this.lot(m,m.userData.mb&&ma.emissive?this.feu(m):ma));
      if(q.n>=q.cap)this.place(q);const A=q.im.instanceMatrix.array,E=m.matrixWorld.elements,d=q.n++*16;for(let i=0;i<16;i++)A[d+i]=E[i]}},
  debut(){this.im++;for(const q of this.P.values())q.n=0},
  fin(){for(const[k,q]of this.P){const im=q.im;if(!im){this.P.delete(k);continue}im.count=q.n;im.visible=q.n>0;if(q.n){q.vu=this.im;im.instanceMatrix.updateRange.count=q.n*16;im.instanceMatrix.needsUpdate=true}
      else if(this.im-q.vu>1200){this.monde.remove(im);im.dispose();q.im=null;this.P.delete(k)}}},
  // ---- sprites ----
  sprite(s){this.SP.push(s);return s},
  groupe(s){const T=this.T,m=s.material,k=m.map.uuid+'|'+m.blending+'|'+m.depthTest+'|'+m.fog+'|'+m.toneMapped+'|'+s.renderOrder;let G=this.G.get(k);if(G)return G;
    const ma=new T.MeshBasicMaterial({map:m.map,transparent:true,depthWrite:false,depthTest:m.depthTest,blending:m.blending,fog:m.fog,toneMapped:m.toneMapped});
    ma.onBeforeCompile=q=>{q.vertexShader='attribute vec3 iP;attribute vec3 iS;attribute vec4 iC;varying vec4 vLot;\n'+q.vertexShader.replace('#include <project_vertex>',
        'vLot=iC;vec4 mvPosition=viewMatrix*vec4(iP,1.);{vec2 a=position.xy*iS.xy;float c=cos(iS.z),s=sin(iS.z);mvPosition.xy+=vec2(c*a.x-s*a.y,s*a.x+c*a.y);}gl_Position=projectionMatrix*mvPosition;');
      q.fragmentShader='varying vec4 vLot;\n'+q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor*=vLot;')};
    ma.customProgramCacheKey=()=>'lotsprites';
    G={ma,L:[],cap:0,me:null,ro:s.renderOrder||(m.depthTest?1:0)};this.G.set(k,G);return G},
  sprites(cam){const E=cam.matrixWorldInverse.elements;for(const G of this.G.values())G.L.length=0;
    for(const s of this.SP){if(!s.visible||!s.material.map||s.material.opacity<=0)continue;const p=s.position;s.lz=E[2]*p.x+E[6]*p.y+E[10]*p.z+E[14];if(s.lz>=0)continue;this.groupe(s).L.push(s)}
    const T=this.T;for(const G of this.G.values()){const n=G.L.length;if(!n){if(G.me)G.me.visible=false;continue}
      if(n>G.cap){G.cap=Math.max(32,n*2);if(G.me){this.sc.remove(G.me);G.me.geometry.dispose()}const g=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1);g.setIndex(b.index);g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);g.setAttribute('normal',b.attributes.normal);
        for(const[a,t]of[['iP',3],['iS',3],['iC',4]]){const q=new T.InstancedBufferAttribute(new Float32Array(G.cap*t),t);q.setUsage(T.DynamicDrawUsage);g.setAttribute(a,q)}
        G.me=new T.Mesh(g,G.ma);G.me.frustumCulled=false;G.me.renderOrder=G.ro;G.me.raycast=()=>{};this.sc.add(G.me)}
      G.L.sort((a,b)=>a.lz-b.lz);const g=G.me.geometry,P=g.attributes.iP,Z=g.attributes.iS,C=g.attributes.iC;
      for(let i=0;i<n;i++){const s=G.L[i],m=s.material;P.setXYZ(i,s.position.x,s.position.y,s.position.z);Z.setXYZ(i,s.scale.x,s.scale.y,m.rotation);C.setXYZW(i,m.color.r,m.color.g,m.color.b,m.opacity)}
      P.needsUpdate=Z.needsUpdate=C.needsUpdate=true;g.instanceCount=n;G.me.visible=true}}};
