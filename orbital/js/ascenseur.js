/* ======================================================================
   ascenseur.js (Orbital Corp, lot 1 du 19/12) : le but de la partie, d'après le concept v3 du 18/12.
   - L'ascenseur orbital (bâtiment « site » de fusee.js, 23 × 23 sur le cap est) se bâtit en six phases (ETAPES de fusee.js) ;
     une phase livrée ouvre la suivante et une portion de l'arbre de recherche (S.orb = phases livrées).
   - Le concurrent avance à rythme fixe : facile 9 h, moyen 7 h, difficile 5 h 30 de temps de jeu pour les six phases,
     réparties comme dans la maquette 21. Jauge dans le bandeau, écart à chaque phase livrée, médaille à la fin
     (or : fini avant lui ; argent : moins d'une heure après ; bronze : au-delà). Jamais de défaite.
   - L'engrenage (assembleuse I : 2 lingots → 1 engrenage), demandé par la phase 1. Les munitions ne se fabriquent plus.
   - 3D : le modèle Blender « ascenseur » (hologramme tant que les fondations ne sont pas livrées), le halo à six
     segments (orange : phase en cours ; cyan : livrée), le câble qui part du noyau à la phase 3 et monte dans le ciel.
   Chargé après energie.js, avant ui.js.
   ====================================================================== */
const CONC={dif:{9:'Facile',7:'Moyen',5.5:'Difficile'},part:[.6,.9,1.1,1.3,1.2,1.4]};// heures par phase (6,5 h en tout), mises à l'échelle de la difficulté
const concFin=()=>S.conc.dif*3600;
// temps (s) où le concurrent finit la phase i (0 à 5)
const concAt=i=>{const T=CONC.part.reduce((a,b)=>a+b,0);let c=0;for(let k=0;k<=i;k++)c+=CONC.part[k];return c/T*concFin()};
const concPh=()=>{let n=0;while(n<6&&S.conc.t>=concAt(n))n++;return n};// phases finies par le concurrent
const hm=s=>{s=Math.max(0,Math.round(s/60));return s>=60?Math.floor(s/60)+' h '+String(s%60).padStart(2,'0'):s+' min'};
function concItem(){const C=S.conc,f=Math.min(1,C.t/concFin()),n=concPh();
  return['conc',Math.round(f*100)+' %',n>(S.orb||0)?'warn':'','Le concurrent ('+CONC.dif[C.dif]+') : '+n+' phase'+(n>1?'s':'')+' finie'+(n>1?'s':'')+' sur 6, '+Math.round(f*100)+' % de son ascenseur']}
function concTxt(){const C=S.conc,n=concPh(),o=S.orb||0;
  return`<b>Le concurrent</b> (${CONC.dif[C.dif].toLowerCase()}) : ${n} phase${n>1?'s':''} sur 6. `+(o>n?'Tu as de l\'avance.':o<n?'Il a de l\'avance.':'Vous êtes au coude à coude.')}
function medaille(){const e=concFin()-S.conc.fin;return e>=0?['Or','🥇']:e>-3600?['Argent','🥈']:['Bronze','🥉']}
// une phase livrée (appelé par ascPhaseFinie de fusee.js)
function ascFete(i){const C=S.conc,t=C.t,r=concAt(i),d=r-t;(C.ph||(C.ph=[]))[i]=t;
  if(i>=5){C.fin=t;const[m,ic]=medaille();toast(ic+' L\'ascenseur orbital est fini en '+hm(t)+' ! Médaille '+m.toLowerCase()+(d>=0?' : '+hm(d)+' d\'avance sur le concurrent.':' : le concurrent avait fini '+hm(-d)+' plus tôt.'),'ok')}
  else toast('Phase '+(i+1)+' livrée : '+ETAPES[i].nom.toLowerCase()+' ! '+(d>=0?hm(d)+' d\'avance sur le concurrent.':hm(-d)+' de retard sur le concurrent.')+' Une portion de recherche s\'ouvre.','ok');
  if(typeof sfx==='function')sfx('plan');if(typeof tone==='function'){tone(523,.25,'sine',.06);tone(659,.25,'sine',.06,0,.12);tone(784,.45,'sine',.06,0,.24)}
  S.ascF=performance.now()}

if(window.FUSEE){
  // ---- l'engrenage ----
  RES.push('engrenage');RN.engrenage='Engrenages';RC.engrenage='Engrenage';
  R1.engrenage={nom:'Engrenages',inp:{lingot:2},out:'engrenage',n:1,cad:15,txt:'2 lingots de fer → 1 engrenage'};
  delete R1.obus;
  // RECS (le menu des recettes) est défini plus loin, dans ui.js
  setTimeout(()=>{const i=RECS.findIndex(x=>x.r==='obus'&&x.by==='asm1');if(i>=0)RECS.splice(i,1);
    const j=RECS.findIndex(x=>x.r==='plaque'&&x.by==='asm1');RECS.splice(j+1,0,{r:'engrenage',by:'asm1',inp:R1.engrenage.inp,n:1,rate:R1.engrenage.cad})});
  iconRes=(f=>function(c,it,x,y,r){if(it!=='engrenage')return f(c,it,x,y,r);c.save();c.translate(x,y);
    c.fillStyle='#8f9aa6';c.beginPath();for(let i=0;i<20;i++){const a=i/20*Math.PI*2,q=i%2?r*.72:r*.95;c.lineTo(Math.cos(a-.08)*q,Math.sin(a-.08)*q);c.lineTo(Math.cos(a+.08)*q,Math.sin(a+.08)*q)}c.closePath();c.fill();
    c.fillStyle='#c9d1d8';c.beginPath();c.arc(0,0,r*.55,0,7);c.fill();c.fillStyle='#4a525a';c.beginPath();c.arc(0,0,r*.22,0,7);c.fill();c.restore()})(iconRes);
  if(typeof RESCOL!=='undefined')RESCOL.engrenage='#9aa4ae';

  // ---- le concurrent : son horloge suit le temps de jeu ----
  newGame=(f=>function(){f();S.conc={dif:7,t:0,ph:[]};S.rec1='plaque';S.mini=performance.now()})(newGame);
  step=(f=>function(dt){f(dt);if(S.conc&&!S.over)S.conc.t+=dt})(step);
  // la difficulté se choisit sur la fenêtre d'accueil du tutoriel
  tuLire=(f=>function(i){f(i);if(i!==0)return;const a=document.querySelector('#mbox .acts');if(!a||$('#concDif'))return;
    const d=document.createElement('div');d.id='concDif';d.innerHTML='<span>Le concurrent :</span>'+Object.entries(CONC.dif).sort((p,q)=>q[0]-p[0]).map(([h,n])=>`<button data-h="${h}" title="Il finit son ascenseur en ${hm(h*3600)} de jeu">${n}</button>`).join('');
    a.parentNode.insertBefore(d,a);const maj=()=>d.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.h===S.conc.dif));maj();
    d.onclick=e=>{const b=e.target.closest('button');if(!b)return;S.conc.dif=+b.dataset.h;maj()}})(tuLire);
  {const st=document.createElement('style');st.textContent='#concDif{display:flex;gap:6px;align-items:center;margin:10px 0 4px;font-size:13px}#concDif span{color:var(--mu);margin-right:4px}#concDif button.on{background:#5fd4ff;color:#0d1216}';document.head.appendChild(st)}

  // ---- 3D ----
  const base=window.R3HOOK||{};
  window.R3HOOK=Object.assign({},base,{
    items(RG,RM,o){if(base.items)base.items(RG,RM,o);const T=o.T;
      const g=new T.CylinderGeometry(.24,.24,.09,12);RG.engrenage=g;RM.engrenage=new T.MeshStandardMaterial({color:new T.Color('#9aa4ae').convertSRGBToLinear(),roughness:.35,metalness:.8})}});
  if(typeof B3D_K!=='undefined')B3D_K.site='ascenseur';
  if(typeof B3DM!=='undefined')B3DM.site=function(s,g,b,A){const T=THREE,TOP=5.76,ARC=[];
    const holoM=new T.MeshBasicMaterial({color:0x6fdcff,transparent:true,opacity:.28,depthWrite:false});
    const fant=s.clone(true);fant.traverse(o=>{if(o.isMesh){o.material=holoM;o.castShadow=false;o.receiveShadow=false}});fant.userData.dyn=1;s.userData.dyn=1;s.parent.add(fant);
    // le halo : six segments de lumière, un par phase
    for(let k=0;k<6;k++){const t=new T.Mesh(new T.TorusGeometry(6.45,.2,6,24,Math.PI/3-.14),new T.MeshBasicMaterial({color:0x10151c}));t.rotation.x=-Math.PI/2;t.rotation.z=k*Math.PI/3+Math.PI/12+.07;t.position.y=7.65;t.userData.dyn=1;s.parent.add(t);ARC.push(t)}
    const cable=new T.Mesh(new T.CylinderGeometry(.42,.42,1,12),new T.MeshStandardMaterial({color:0x2a2f36,emissive:0x5ad8ff,emissiveIntensity:.08,roughness:.4,fog:false}));
    cable.position.y=TOP;cable.scale.y=.001;cable.visible=false;cable.userData.dyn=1;cable.frustumCulled=false;s.parent.add(cable);
    const C1=new T.Color(0x5ad8ff),C0=new T.Color(0x10151c),CA=new T.Color(0x6b4a2a),CB=new T.Color(0xf07c2a),LONG=[0,0,0,26,1400,1400,1400];let L=0;
    return{anim(dt,t){B3DM.animer(A,b,dt,t);const st=S.site;if(!st)return;const ph=S.orb||0,fr=st.ph==='fini'?1:siteFrac();
      fant.visible=ph<1;s.visible=ph>=1;
      ARC.forEach((a,k)=>{if(k<ph)a.material.color.copy(C1);else if(k===ph)a.material.color.copy(CA).lerp(CB,.5+.5*Math.sin(t*4));else a.material.color.copy(C0)});
      const cible=LONG[Math.min(6,ph)]+(ph===3?fr*200:0);L+=(cible-L)*Math.min(1,dt*1.5);cable.visible=L>.05;cable.scale.y=Math.max(.001,L);cable.position.y=TOP+L/2}}};
}
