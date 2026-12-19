/* ======================================================================
   deblocage.js (lot D3, 17/12) : le menu de construction ne montre que les pièces débloquées.
   - Pendant le tutoriel, chaque étape ouvre ses pièces (champ `ouvre` des étapes de fusee.js, cumulé jusqu'à l'étape en
     cours ; '*' = tout). Tutoriel passé ou fini : tout est ouvert.
   - Une pièce verrouillée par la recherche (K[k].tech) reste cachée jusqu'à la fin de la recherche, puis apparaît (même
     pendant le tutoriel).
   - Cachée, pas grisée : une catégorie sans pièce visible disparaît aussi. Chaque nouvelle pièce est annoncée (message et
     pastille « nouveau » sur la pièce et sa catégorie, jusqu'à ce qu'on la survole ou la prenne).
   Chargé après recherche.js, avant ui.js.
   ====================================================================== */
let OUV_C={i:-1,off:null,set:null};
function menuVu(k){if(k==='rm'||!K[k])return k==='rm';if(typeof locked==='function'&&locked(k))return false;
  if(K[k].tech)return true;// débloquée par la recherche : visible même pendant le tutoriel
  if(typeof S==='undefined'||!S||!S.tu||S.tu.off||typeof TUS==='undefined'||!TUS.length)return true;
  const T=S.tu;if(OUV_C.i!==T.i||OUV_C.n!==TUS.length){const set=new Set();let tout=false;
    for(let j=0;j<=Math.min(T.i,TUS.length-1);j++){const o=TUS[j].ouvre;if(o==='*')tout=true;else if(o)o.forEach(x=>set.add(x))}
    OUV_C={i:T.i,n:TUS.length,set:tout?null:set}}
  return!OUV_C.set||OUV_C.set.has(k)}
if(window.FUSEE){
  const st=document.createElement('style');st.textContent=`
#tools button[data-k].nv,#tools button[data-cat].nv{position:relative}
#tools button[data-k].nv::after{content:'nouveau';position:absolute;top:-7px;right:-3px;background:#f2b431;color:#141414;font-size:8.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:1px 4px;border-radius:6px;pointer-events:none}
#tools button[data-cat].nv::after{content:'';position:absolute;top:3px;right:5px;width:7px;height:7px;border-radius:50%;background:#f2b431;box-shadow:0 0 0 2px rgba(0,0,0,.4);pointer-events:none}`;
  document.head.appendChild(st);
  const visibles=()=>CATS.flatMap(c=>c.ks).filter(menuVu);
  // le menu : on construit avec les seules pièces visibles (les catégories vides disparaissent), puis on pose les pastilles
  buildTools=(f=>function(){if(typeof S==='undefined'||!S)return f();const sauf=CATS.map(c=>c.ks);
    const vis=CATS.map(c=>c.ks.filter(menuVu));
    if(!vis[CATS.findIndex(c=>c.id===S.cat)]||!vis[CATS.findIndex(c=>c.id===S.cat)].length){const j=vis.findIndex(v=>v.length);if(j>=0)S.cat=CATS[j].id;S.catOpen=false}
    const cats=CATS.slice();CATS.length=0;cats.forEach((c,i)=>{c.ks=vis[i];if(vis[i].length)CATS.push(c)});
    try{f()}finally{CATS.length=0;cats.forEach((c,i)=>{c.ks=sauf[i];CATS.push(c)})}
    pastilles()})(buildTools);
  function pastilles(){const N=S.nouv||{};document.querySelectorAll('#tools button[data-k]').forEach(b=>b.classList.toggle('nv',!!N[b.dataset.k]));
    document.querySelectorAll('#tools button[data-cat]').forEach(b=>{const c=CATS.find(c=>c.id===b.dataset.cat);b.classList.toggle('nv',!!c&&c.ks.some(k=>N[k]&&menuVu(k)))})}
  const vuPiece=k=>{if(S&&S.nouv&&S.nouv[k]){delete S.nouv[k];pastilles()}};
  // une pièce cachée ne se prend pas (raccourci clavier, pipette, favori)
  pickTool=(f=>function(k){if(k&&k!=='rm'&&K[k]&&!menuVu(k)){
      toast(K[k].nom+' : '+(locked(k)?'se débloque avec '+(PACKOF[K[k].tech]||'la recherche'):'pas encore, le tutoriel y vient')+'.','warn');sfx('non');return}
    vuPiece(k);return f(k)})(pickTool);
  addEventListener('pointerover',e=>{const b=e.target.closest&&e.target.closest('#tools button[data-k].nv');if(b)vuPiece(b.dataset.k)});
  // l'annonce : on compare la liste des pièces visibles à la précédente (la première fois, et après un chargement, sans rien dire)
  function guetter(){if(typeof S==='undefined'||!S||!S.st)return;const v=visibles(),sig=v.join();if(S._ouv===sig)return;
    const av=S._ouv,off=!!(S.tu&&S.tu.off),passe=off&&S._ouvOff===false;S._ouv=sig;S._ouvOff=off;if(av===undefined||av===null||passe){try{buildTools();updTools()}catch(e){}return}
    const avS=new Set(av.split(',')),nv=v.filter(k=>!avS.has(k));
    if(nv.length){S.nouv=S.nouv||{};nv.forEach(k=>S.nouv[k]=1);
      const nom=k=>K[k].court||K[k].nom;
      toast(nv.length<=4?'Nouveau dans le menu : '+nv.map(k=>nom(k)+' ('+(CATS.find(c=>c.ks.includes(k))||{nom:'?'}).nom+')').join(', ')+'.':'Le menu de construction s\'agrandit : '+nv.length+' nouvelles pièces.','ok');sfx('ding')}
    try{buildTools();updTools()}catch(e){}}
  setInterval(guetter,300);// indépendant de l'affichage, comme le tutoriel
  window.AH_OUV={menuVu,visibles,guetter,lire:i=>tuLire(i),TUS:()=>TUS,passer:()=>tuPasser(),place:(...a)=>place(...a)};// pour les essais
}
