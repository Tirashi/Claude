/* ---------- maquette 18 : trois façons de montrer les gisements (comparatif) ----------
   Actuel : les blocs Blender posés sur la tache de couleur.
   A « Sol minéralisé » (façon Factorio) : rien ne dépasse ; le minerai est peint dans le sol, case par case, avec de petits
     cailloux plats ; on reconnaît la ressource à sa couleur et à son motif.
   B « Affleurements » (façon Satisfactory, Dyson Sphere Program) : peu de roches, plus grandes, à moitié enterrées, le minerai
     en veines sur leurs faces ; le sol minéralisé de A autour, plus léger.
   C « Filons » (dans l'esprit semi-futuriste) : le sol de A, et des fissures qui luisent faiblement de la couleur du minerai.
   Commun : une fiche au survol d'une case de gisement (ressource, taille, ce qu'on en fait). */
if(window.GIS_MAQ||window.GIS_A){   // GIS_A : la direction A retenue le 14/12, sans le panneau du comparatif
  const GZ={dir:'A',ims:[],mats:[],tex:{},peb:null};window.GZ=GZ;
  const ORES=()=>[...new Set([...ORE,'calcaire'])];
  // palettes : [fond, éclats foncés, éclats clairs, reflets] ; la couleur de la lueur (C)
  const PAL={fer:{f:'#4e5864',c:['#38404a','#56636f','#7a8ea2','#c2d6ea'],lu:'#9fdcff',peb:[0x58636f,0x73849a,0x434b56]}/* 16/12 : fer gris bleuté (le rouille se confondait avec le cuivre) */,
    cuivre:{f:'#6a5440',c:['#6e4628','#9c6a3e','#3a9c80','#8fd8c0'],lu:'#38e0b0',peb:[0xa8683a,0x3c9c80,0x8a5530]},
    charbon:{f:'#38373a',c:['#141518','#24262b','#3a3e46','#9aa4b4'],lu:'#ffb040',peb:[0x1b1c20,0x2c2f35,0x15161a]},
    calcaire:{f:'#a49c88',c:['#bfb7a2','#d2cab4','#8e8775','#ece4cc'],lu:'#fff0c0',peb:[0xe6e0cc,0xcfc8b2,0xf2ecda]},
    silice:{f:'#cbb98a',c:['#b8a472','#e0d0a0','#f2e8c4','#ffffff'],lu:'#fff6d0',peb:[0xeadcae,0xd6c592,0xf6eed2]}};
  const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
  // texture d'une case de gisement : fond tacheté puis éclats anguleux ombrés ; bord fondu (alpha)
  function texCase(T,o,lueur){const c=document.createElement('canvas'),N=256;c.width=c.height=N;const x=c.getContext('2d'),P=PAL[o],R=rnd(o.length*977+(lueur?5:1));
    const g=x.createRadialGradient(N/2,N/2,N*.18,N/2,N/2,N*.5);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');
    x.fillStyle=P.f;x.fillRect(0,0,N,N);
    for(let i=0;i<260;i++){x.fillStyle=P.c[(R()*3)|0];x.globalAlpha=.25+R()*.3;x.beginPath();x.arc(R()*N,R()*N,2+R()*7,0,7);x.fill()}
    const n=o==='calcaire'?26:o==='charbon'?70:58;x.globalAlpha=1;
    for(let i=0;i<n;i++){const cx=R()*N,cy=R()*N,r=(o==='calcaire'?10:5)+R()*(o==='calcaire'?16:9),k=5+(R()*3|0),a0=R()*7,pts=[];
      for(let j=0;j<k;j++){const a=a0+j/k*6.28,rr=r*(.6+R()*.5);pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*(o==='calcaire'?.6:1)])}
      const poly=(dx,dy)=>{x.beginPath();pts.forEach(([px,py],j)=>j?x.lineTo(px+dx,py+dy):x.moveTo(px+dx,py+dy));x.closePath()};
      x.fillStyle='rgba(0,0,0,.35)';poly(2,3);x.fill();
      x.fillStyle=P.c[1+(R()*2|0)];if(o==='cuivre'&&R()<.3)x.fillStyle=P.c[2];poly(0,0);x.fill();
      x.fillStyle=P.c[3];x.globalAlpha=o==='charbon'?.55:.35;x.beginPath();x.moveTo(pts[0][0],pts[0][1]);x.lineTo(pts[1][0],pts[1][1]);x.lineTo(cx,cy);x.closePath();x.fill();x.globalAlpha=1}
    if(o==='calcaire'){x.strokeStyle='rgba(120,110,90,.45)';x.lineWidth=1.5;for(let i=0;i<9;i++){x.beginPath();let px=R()*N,py=R()*N;x.moveTo(px,py);for(let j=0;j<4;j++){px+=(R()-.5)*40;py+=(R()-.5)*20;x.lineTo(px,py)}x.stroke()}}
    let em=null;
    if(lueur){em=document.createElement('canvas');em.width=em.height=N;const e=em.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,N,N);
      const L=[];for(let i=0;i<3;i++){let px=N*.25+R()*N*.5,py=N*.25+R()*N*.5;const P=[[px,py]];for(let j=0;j<5;j++){px+=(R()-.5)*55;py+=(R()-.5)*55;P.push([px,py])}L.push([P,1.6+R()*1.4])}
      const tr=(cx,st,w)=>{cx.strokeStyle=st;cx.lineCap=cx.lineJoin='round';for(const[P,lw]of L){cx.lineWidth=lw+w;cx.beginPath();P.forEach(([px,py],j)=>j?cx.lineTo(px,py):cx.moveTo(px,py));cx.stroke()}};
      tr(x,'rgba(18,10,6,.75)',3);tr(x,P.lu,0);tr(e,P.lu,0);e.globalCompositeOperation='destination-in';e.fillStyle=g;e.fillRect(0,0,N,N)}
    // masque irrégulier : une grappe de taches floues, plus dense au centre (pas de cercle net, pas de damier)
    const mk=document.createElement('canvas');mk.width=mk.height=N;const q=mk.getContext('2d');
    {const gg=q.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);gg.addColorStop(0,'rgba(0,0,0,.7)');gg.addColorStop(.45,'rgba(0,0,0,.55)');gg.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gg;q.fillRect(0,0,N,N);
      q.globalCompositeOperation='destination-out';for(let i=0;i<10;i++){const a=R()*6.28,d=N*(.28+R()*.18),cx=N/2+Math.cos(a)*d,cy=N/2+Math.sin(a)*d,r=N*(.06+R()*.08),h=q.createRadialGradient(cx,cy,0,cx,cy,r);
        h.addColorStop(0,'rgba(0,0,0,.8)');h.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=h;q.fillRect(0,0,N,N)}q.globalCompositeOperation='source-over'}
    q.globalCompositeOperation='destination-in';q.fillStyle=g;q.fillRect(0,0,N,N);
    x.globalCompositeOperation='destination-in';x.drawImage(mk,0,0);
    const t=new T.CanvasTexture(c);t.anisotropy=8;t.encoding=T.sRGBEncoding;const te=em?new T.CanvasTexture(em):null;if(te)te.encoding=T.sRGBEncoding;return{t,te}}
  // dessin : remplace les rochers et gisements (crochet rocks), selon la direction choisie
  function dessiner({T,world,W,H,hash,rocks}){
    // rochers ordinaires : placés par modeles3d (crochet de base) ; on retire seulement les blocs de gisement
    if(B3DM.rochT)for(const o of ORES())if(B3DM.rochT[o]){B3DM.rochT[o].count=0;B3DM.rochT[o].instanceMatrix.needsUpdate=true}
    // on ne refait le sol que si une case de gisement a changé (bâtie ou libérée) : chaque pose relançait tout (lags)
    let sig=GZ.dir+':';for(let i=0;i<W*H;i++){const c=S.g[i];if(c.b&&USAGE[c.t])sig+=i+','}
    if(sig===GZ.sig&&GZ.ims.length){rocks.count=0;rocks.instanceMatrix.needsUpdate=true;return true}GZ.sig=sig;
    const vus=new Set();GZ.ims.forEach(im=>{world.remove(im);if(!vus.has(im.geometry)){vus.add(im.geometry);im.geometry.dispose()}if(!vus.has(im.material)){vus.add(im.material);im.material.dispose()}});GZ.ims=[];GZ.mats=[];
    if(GZ.dir==='actuel')return false;
    const pl=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),o=new T.Object3D(),col=new T.Color();
    const peb=new T.IcosahedronGeometry(.1,0);peb.scale(1,.38,1);
    for(const ore of ORES()){const key=ore+(GZ.dir==='C'?'L':'');if(!GZ.tex[key])GZ.tex[key]=texCase(T,ore,GZ.dir==='C');const{t,te}=GZ.tex[key];
      const m=new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.92,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
      if(te){m.emissiveMap=te;m.emissive=new T.Color(1,1,1);m.emissiveIntensity=.8;GZ.mats.push(m)}
      const cells=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=S.g[y*W+x];if(c.t===ore&&!c.b)cells.push([x,y])}
      const dec=new T.InstancedMesh(pl,m,cells.length);dec.receiveShadow=true;dec.renderOrder=1;
      const pm=new T.MeshStandardMaterial({roughness:ore==='charbon'?.35:.8,metalness:ore==='fer'?.25:0,flatShading:true});
      const pk=GZ.dir==='B'?1:3,pe=new T.InstancedMesh(peb,pm,cells.length*pk);pe.castShadow=false;pe.receiveShadow=true;let np=0;
      cells.forEach(([x,y],i)=>{let nv=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const c=cell(x+i,y+j);if(c&&c.t===ore)nv++}const s=1.1+nv/9*1.3+hash(x,y)*.4,a=GZ.dir==='B'?.8:1,jx=x+.5+(hash(x*3,y*7)-.5)*.8,jz=y+.5+(hash(x*5,y*3)-.5)*.8;o.position.set(jx,hAt(jx,jz)+.02+hash(x,y*9)*.004,jz);o.rotation.set(0,hash(y,x)*6.28,0);o.scale.set(s*a+.1,1,s*a+.1);o.updateMatrix();dec.setMatrixAt(i,o.matrix);
        for(let k=0;k<pk;k++){if(hash(x*7+k,y*3)>.7)continue;const px=x+.15+hash(x+k,y*5)*.7,pz=y+.15+hash(x*3,y+k)*.7,ss=.5+hash(x+k*3,y)*.9;
          o.position.set(px,hAt(px,pz)+.015,pz);o.rotation.set(0,hash(k,x+y)*6.28,0);o.scale.set(ss,ss*(ore==='calcaire'?.7:1),ss);o.updateMatrix();pe.setMatrixAt(np,o.matrix);pe.setColorAt(np,col.setHex(PAL[ore].peb[(hash(x,y+k)*3)|0]));np++}});
      pe.count=np;if(pe.instanceColor)pe.instanceColor.needsUpdate=true;
      // sphère englobante du gisement (15/12) : sans elle, la plaque et les cailloux se rangeaient sur le coin (0,0) de la carte
      if(cells.length){const bx=new T.Box3();cells.forEach(([x,y])=>{bx.expandByPoint(new T.Vector3(x-1,-1,y-1));bx.expandByPoint(new T.Vector3(x+2,2,y+2))});const sp=bx.getBoundingSphere(new T.Sphere());
        dec.geometry=pl.clone();dec.geometry.boundingSphere=sp.clone();pe.geometry=peb.clone();pe.geometry.boundingSphere=sp.clone();dec.frustumCulled=pe.frustumCulled=true/* 23/12 : faux par défaut pour un InstancedMesh, tout était dessiné */}
      world.add(dec,pe);GZ.ims.push(dec,pe)}
    // B : grandes roches veinées (modèles Blender « affleurement-… »), une toutes les 6 à 7 cases, sur les cases du milieu des gisements
    if(GZ.dir==='B')for(const ore of ORES()){const f=B3DM.fusion('affleurement-'+ore);if(!f)continue;B3DM.norme(f.g,2.2);
      const L=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const c=S.g[y*W+x];if(c.t!==ore||c.b)continue;let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(S.g[(y+j)*W+x+i].t===ore)n++;if(n===9&&hash(x*11,y*13)<.05)L.push([x,y])}
      const im=new T.InstancedMesh(f.g,f.mat,L.length);im.castShadow=im.receiveShadow=true;
      L.forEach(([x,y],i)=>{const s=.6+hash(x,y)*.35;o.position.set(x+.5,hAt(x+.5,y+.5)-.15*s,y+.5);o.rotation.set(0,hash(y,x*7)*6.28,0);o.scale.setScalar(s);o.updateMatrix();im.setMatrixAt(i,o.matrix)});world.add(im);GZ.ims.push(im)}
    rocks.count=0;rocks.instanceMatrix.needsUpdate=true;return true}
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    rocks(o){const r=base.rocks?base.rocks(o):false;if(GZ.dir==='actuel'){GZ.ims.forEach(im=>o.world.remove(im));GZ.ims=[];return r}dessiner(o);return true},
    draw(dt,t,o){if(base.draw)base.draw(dt,t,o);for(const m of GZ.mats)m.emissiveIntensity=.8+.5*Math.sin(t*1.3)}});
  // panneau du comparatif
  const pn=document.createElement('div');pn.id='gzp';pn.className='pn';
  pn.innerHTML='<b>Gisements</b><div class="r">'+[['actuel','Actuel'],['A','A · Sol minéralisé'],['B','B · Affleurements'],['C','C · Filons']].map(([k,t])=>`<button data-d="${k}">${t}</button>`).join('')+'</div>'+
    '<div class="r">'+['fer','cuivre','charbon','calcaire','silice'].map(o=>`<button data-o="${o}">${o==='calcaire'?'Calcaire':o==='silice'?'Sable siliceux':RN[o]||o}</button>`).join('')+'</div><p>Survole une case de gisement : sa fiche s\'affiche.</p>';
  if(window.GIS_MAQ)document.body.appendChild(pn);
  const st=document.createElement('style');st.textContent=`#gzp{position:fixed;right:12px;top:165px;width:300px;padding:10px 12px;font-size:12.5px;z-index:6}#gzp b{font-size:14px;color:var(--ac)}
#gzp .r{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}#gzp button{padding:4px 7px;font-size:12px}#gzp button.on{background:#f2b431;color:#1b1d20;border-color:#f2b431}#gzp p{margin:6px 0 0;color:var(--mu);font-size:11.5px}
#gzt{position:fixed;pointer-events:none;z-index:8;width:270px;padding:8px 11px;font-size:12.5px;border-radius:6px;background:rgba(20,24,30,.92);color:#fff;border-left:4px solid #888}#gzt[hidden]{display:none}
#gzt b{display:block;font-size:13.5px;margin-bottom:2px}#gzt .l{color:#c3cad2}#gzt .k{color:#ffd76a}`;document.head.appendChild(st);
  function choisir(d){GZ.dir=d;pn.querySelectorAll('[data-d]').forEach(b=>b.classList.toggle('on',b.dataset.d===d));if(S)S.ver++}
  pn.addEventListener('click',e=>{const d=e.target.dataset.d,o=e.target.dataset.o;if(d)choisir(d);if(o)aller(o)});
  // aller voir un gisement : le plus proche du centre de la zone de départ
  function aller(ore){const W_=W,cs=[];for(let y=0;y<H;y++)for(let x=0;x<W_;x++)if(S.g[y*W_+x].t===ore)cs.push([x,y]);if(!cs.length)return;
    const cx=W_*.3,cy=H*.6;cs.sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy));const p=cs[0];
    // centre de la tache (remplissage depuis la case la plus proche)
    const vu=new Set([p+'']),q=[p];let sx=0,sy=0;for(let i=0;i<q.length&&i<3000;i++){const[x,y]=q[i];sx+=x;sy+=y;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[x+dx,y+dy],c=cell(n[0],n[1]);if(c&&c.t===ore&&!vu.has(n+'')){vu.add(n+'');q.push(n)}}}
    const k=Math.min(q.length,3000),C=R3.cam;C.tx=sx/k+.5;C.tz=sy/k+.5;C.dist=26;C.pitch=.62}
  // fiche au survol d'une case de gisement (sans outil)
  const tip=document.createElement('div');tip.id='gzt';tip.hidden=true;document.body.appendChild(tip);
  const USAGE={fer:['Minerai de fer','Foreuse (touche 4), puis fonderie → lingots de fer'],cuivre:['Minerai de cuivre','Foreuse (touche 4), puis fonderie → lingots de cuivre (recherche « Le cuivre »)'],
    charbon:['Charbon','Foreuse (touche 4) ; brûlé par la centrale'],calcaire:['Calcaire','Foreuse (touche 4), puis cimenterie → béton'],silice:['Sable siliceux','Foreuse (recherche « Le verre »), puis fonderie → verre']};
  const TAILLE=new Map();
  function taille(x0,y0,ore){const k=x0+','+y0;for(const[s,n]of TAILLE)if(s.has(k))return n;const seen=new Set([k]),q=[[x0,y0]];
    while(q.length&&seen.size<4000){const[x,y]=q.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,kk=nx+','+ny;const c=cell(nx,ny);if(c&&c.t===ore&&!seen.has(kk)){seen.add(kk);q.push([nx,ny])}}}
    TAILLE.set(seen,seen.size);return seen.size}
  let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},true);
  // hangar en main : les gisements que couvriront ses drones
  let pk='',pt='';function portee(h){const[fw,fh]=dims('depot',S.rot||0),cx=h.x+fw/2,cy=h.y+fh/2,R=DRN.range,k=cx+','+cy;if(k===pk)return pt;pk=k;const vu={};
    for(let y=Math.floor(cy-R);y<=cy+R;y+=2)for(let x=Math.floor(cx-R);x<=cx+R;x+=2){if(Math.hypot(x+.5-cx,y+.5-cy)>R)continue;const c=cell(x,y);if(c&&USAGE[c.t])vu[c.t]=1}
    const L=Object.keys(USAGE),oui=L.filter(o=>vu[o]),non=L.filter(o=>!vu[o]&&(o!=='calcaire'||ORES().includes('calcaire')));
    return pt=`<b>Portée des drones · ${R} cases</b><div class="l">${oui.length?'Couvre : '+oui.map(o=>USAGE[o][0]).join(', '):'Aucun gisement dans la portée'}</div>${non.length?`<div class="k">Hors de portée : ${non.map(o=>USAGE[o][0]).join(', ')}</div>`:''}`}
  setInterval(()=>{if(typeof S==='undefined'||!S)return;const h=S.hover,c=h&&cell(h.x,h.y);
    if(S.tool==='depot'&&h&&typeof DRN!=='undefined'){tip.innerHTML=portee(h);tip.style.borderLeftColor='#5fd4ff';tip.hidden=false;tip.style.left=Math.min(innerWidth-290,mx+18)+'px';tip.style.top=(my+16)+'px';return}
    // maquette 20 : les gisements des paliers suivants (peints au sol, pas encore exploitables) et les collines
    if(IL&&!S.tool&&c&&!c.b&&!USAGE[c.t]){const f=c.t==='mer'||c.t==='herbe'||c.t==='sable'||c.t==='greve'?IL.futAt(h.x+.5,h.y+.5):null,col=c.t==='greve'&&IL.colline(h.x+.5,h.y+.5)<0;
      if(f&&f[1]<0||col){tip.innerHTML=f&&f[1]<0?`<b>Gisement · ${IL.FUTN[f[0]]}</b><div class="l">Palier ${IL.FUTP[f[0]]}</div><div class="k">${{silice:'Silicium, puis ordinateurs',uranium:'Mine d\'uranium → enrichisseur → centrale à fission',terres:'Extracteur de terres rares → supraconducteurs (seulement sur l\'île au large)',petrole:'Plateformes en mer : plastique, carburant'}[f[0]]} : pas encore exploitable</div>`
        :`<b>Colline</b><div class="l">Terrain bosselé : on n'y construit pas</div><div class="k">Les drones pourront l'aplanir (outil à venir)</div>`;
        tip.style.borderLeftColor=f&&f[1]<0?{silice:'#efe2b0',uranium:'#8be04e',terres:'#c77dff',petrole:'#555'}[f[0]]:'#b9a77e';tip.hidden=false;tip.style.left=Math.min(innerWidth-290,mx+18)+'px';tip.style.top=(my+16)+'px';return}}
    if(S.tool||!c||!USAGE[c.t]||c.b||S.view==='p'&&false){tip.hidden=true;return}
    const u=USAGE[c.t],n=taille(h.x,h.y,c.t);tip.style.borderLeftColor=PAL[c.t].c[2];
    tip.innerHTML=`<b>Gisement · ${u[0]}</b><div class="l">${n} cases · une foreuse en couvre 16</div><div class="k">${u[1]}</div>`;
    tip.hidden=false;tip.style.left=Math.min(innerWidth-290,mx+18)+'px';tip.style.top=(my+16)+'px'},90);
  GZ.choisir=choisir;GZ.aller=aller;setTimeout(()=>choisir('A'),0);
}
