/* ---------- raccourcis.js : favoris, recherche par nom, annuler / refaire (retours du 16/12, lot B) ----------
   1. Barre des favoris en bas à gauche (8 places, gardées dans localStorage ah.fav) : clic droit sur une pièce du menu de
      construction pour l'y mettre ou l'enlever ; clic sur un favori pour le prendre en main ; clic droit pour l'enlever.
   2. Recherche par nom à côté (Ctrl+F) : on tape, la liste se filtre (sans tenir compte des accents), Entrée prend la première.
   3. Ctrl+Z annule le dernier geste (une pose, un tracé de tapis, une démolition par zone, un pivotement…), Ctrl+Y ou
      Ctrl+Maj+Z le refait. Annuler une pose rend le prix (plan annulé, ou bâtiment démoli s'il est déjà bâti) ; annuler une
      démolition repose un plan au même endroit, même sens, même recette (le prix est repris). 60 gestes gardés. */
{
  const st=document.createElement('style');st.textContent=`
#fav{position:fixed;left:12px;bottom:10px;width:170px;display:flex;flex-direction:column;gap:3px;padding:7px;z-index:5}
#fav .tf{font-size:10px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--ac);margin:0 2px 2px}
#fav .sl{width:100%;height:30px;padding:2px 7px;display:flex;align-items:center;gap:7px;font-size:12px;text-align:left;border-radius:5px;white-space:nowrap;overflow:hidden}
#fav .sl svg{width:19px;height:19px;flex:0 0 19px;fill:none;stroke:currentColor;stroke-width:1.6}
#fav .sl.vide{border:1px dashed rgba(255,255,255,.14);background:transparent;color:var(--mu);cursor:default}
#fav .sl.on{color:var(--ac);background:rgba(242,180,49,.14);border-color:rgba(242,180,49,.5)}
#fav .rch{position:relative;display:flex;flex-direction:column;gap:3px;margin-top:5px}
#fav .rch small{font-size:10px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--ac)}
#fav input{width:100%;box-sizing:border-box;padding:6px 8px;border-radius:5px;border:1px solid var(--ln);background:rgba(0,0,0,.35);color:var(--ink);font:inherit;font-size:12.5px}
#fav input:focus{outline:none;border-color:var(--ac)}
#favL{position:absolute;left:0;bottom:calc(100% + 6px);width:230px;max-height:300px;overflow:auto;padding:4px}
#favL[hidden]{display:none}
#favL button{display:flex;align-items:center;gap:8px;width:100%;padding:5px 7px;border:0;background:transparent;text-align:left;font-size:12.5px;border-radius:4px}
#favL button svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;flex:0 0 18px}
#favL button small{margin-left:auto;color:var(--mu)}
#favL button.on,#favL button:hover{background:rgba(242,180,49,.14);color:var(--ac)}
#favL .vide{padding:6px 8px;color:var(--mu);font-size:12px}`;document.head.appendChild(st);

  /* ---- 1. favoris ---- */
  const ALL=()=>CATS.flatMap(c=>c.ks).filter(k=>K[k]&&(typeof menuVu!=='function'||menuVu(k)));// seulement les pièces débloquées (lot D3)
  let FAV=[];try{FAV=JSON.parse(localStorage.getItem('ah.fav')||'[]').filter(k=>K[k])}catch(e){FAV=[]}
  const sauver=()=>localStorage.setItem('ah.fav',JSON.stringify(FAV));
  const bar=document.createElement('div');bar.id='fav';bar.className='pn';document.body.appendChild(bar);
  bar.innerHTML=`<div class="tf">Favoris</div><div id="favS" style="display:flex;flex-direction:column;gap:3px"></div><div class="rch"><small>Chercher</small><input id="favI" placeholder="Nom… (Ctrl+F)" autocomplete="off" spellcheck="false"><div id="favL" class="pn" hidden></div></div>`;
  function dessinerFav(){$('#favS').innerHTML=Array.from({length:Math.min(8,FAV.length+1)},(_,i)=>{const k=FAV[i];
      return k?`<button class="sl" data-f="${k}" title="${K[k].nom} · clic droit : retirer des favoris"><svg viewBox="0 0 24 24">${ICON[k]||''}</svg>${K[k].court||K[k].nom}</button>`
        :`<button class="sl vide" title="Clic droit sur une pièce du menu de construction pour la mettre ici">${i===0&&!FAV.length?'★ clic droit sur une pièce':'★'}</button>`}).join('');
    $('#favS').querySelectorAll('[data-f]').forEach(b=>{b.onclick=()=>{audioInit();pickTool(b.dataset.f)};
      b.oncontextmenu=e=>{e.preventDefault();FAV=FAV.filter(k=>k!==b.dataset.f);sauver();dessinerFav()}});majOn()}
  function majOn(){bar.querySelectorAll('[data-f]').forEach(b=>b.classList.toggle('on',S&&S.tool===b.dataset.f))}
  function basculer(k){if(!K[k]||k==='rm')return;if(FAV.includes(k)){FAV=FAV.filter(x=>x!==k);toast(K[k].nom+' retiré des favoris.')}
    else{if(FAV.length>=8){toast('Les 8 favoris sont pris : clic droit sur l\'un d\'eux pour faire de la place.','warn');return}FAV.push(k);toast(K[k].nom+' ajouté aux favoris (en bas à gauche).','ok')}sauver();dessinerFav()}
  // clic droit sur une tuile du menu de construction
  $('#tools').addEventListener('contextmenu',e=>{const b=e.target.closest&&e.target.closest('button[data-k]');if(!b)return;e.preventDefault();basculer(b.dataset.k)});
  setInterval(majOn,250);dessinerFav();

  /* ---- 2. recherche par nom ---- */
  const inp=$('#favI'),lst=$('#favL');let res=[],ix=0;
  const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function chercher(){const q=norm(inp.value.trim());res=q?ALL().filter(k=>norm(K[k].nom+' '+(K[k].court||'')).includes(q)):[];ix=0;afficher()}
  function afficher(){if(!inp.value.trim()){lst.hidden=true;return}lst.hidden=false;
    lst.innerHTML=res.length?res.map((k,i)=>`<button data-k="${k}" class="${i===ix?'on':''}"><svg viewBox="0 0 24 24">${ICON[k]||''}</svg>${K[k].nom}<small>${keyOf(k)||''}${locked(k)?' · verrouillé':''}</small></button>`).join('')
      :'<div class="vide">Aucun bâtiment de ce nom.</div>';
    lst.querySelectorAll('button[data-k]').forEach(b=>b.onmousedown=e=>{e.preventDefault();prendre(b.dataset.k)})}
  function prendre(k){inp.value='';lst.hidden=true;inp.blur();audioInit();if(S.tool!==k)pickTool(k)}
  inp.addEventListener('input',chercher);
  inp.addEventListener('blur',()=>setTimeout(()=>lst.hidden=true,120));
  inp.addEventListener('focus',()=>{if(inp.value.trim())afficher()});
  // les touches tapées dans le champ ne doivent pas déclencher les raccourcis du jeu (ui.js écoute sur la fenêtre)
  inp.addEventListener('keydown',e=>{e.stopPropagation();
    if(e.key==='Escape'){inp.value='';lst.hidden=true;inp.blur()}
    else if(e.key==='ArrowDown'){e.preventDefault();ix=Math.min(res.length-1,ix+1);afficher()}else if(e.key==='ArrowUp'){e.preventDefault();ix=Math.max(0,ix-1);afficher()}
    else if(e.key==='Enter'&&res[ix])prendre(res[ix])});
  inp.addEventListener('keyup',e=>e.stopPropagation());

  /* ---- 3. annuler / refaire ---- */
  const U=[],R=[];let dernier=-1,capt=null;// GESTE (sim.js) : numéro du geste en cours et s'il vient du joueur
  function noter(e){if(capt){capt.push(e);return}if(!GESTE.actif)return;if(dernier!==GESTE.n){dernier=GESTE.n;U.push([]);if(U.length>60)U.shift()}U[U.length-1].push(e);R.length=0}
  const fiche=o=>({k:o.k,x:o.x,y:o.y,d:o.d,du:o.du,rec:o.rec});
  place=(f=>function(k,x,y,d,free,quiet,du){const n0=S.nid,o=f(k,x,y,d,free,quiet,du);if(o&&!free&&o.id>n0&&k!=='zone')noter({t:'pose',o,...fiche(o)});return o})(place);
  removeB=(f=>function(b,q){const avant=b&&S.b.includes(b);const r=f(b,q);if(avant&&!S.b.includes(b))noter({t:'demolir',...fiche(b)});return r})(removeB);
  if(typeof ghostCancel==='function')ghostCancel=(f=>function(g){const avant=S.gh.includes(g);const r=f(g);if(avant)noter({t:'demolir',...fiche(g)});return r})(ghostCancel);
  function defaire(e){
    if(e.t==='pose'){const o=e.o;if(o.gh&&!o.gone&&S.gh.includes(o)){ghostCancel(o);return true}
      const b=S.b.includes(o)?o:(()=>{const c=cell(e.x,e.y),x=c&&c.b;return x&&x.k===e.k&&x.x===e.x&&x.y===e.y?x:null})();if(b){if(b.k==='cross'&&b.sous)PASSAGE.retirer(b);else removeB(b,true);return true}return false}
    const o=place(e.k,e.x,e.y,e.d,false,true,e.du);if(o&&e.rec!==undefined)o.rec=e.rec;return!!o}
  function inverser(g){capt=[];let ok=0;try{PASSAGE.lot(()=>{for(let i=g.length-1;i>=0;i--)if(defaire(g[i]))ok++})}finally{const r=capt;capt=null;S.ver++;if(S.ghv!==undefined)S.ghv++;return{r,ok}}}
  function annuler(){const g=U.pop();if(!g){toast('Rien à annuler.');return}const{r,ok}=inverser(g);if(r.length)R.push(r);
    toast(ok?'Annulé ('+ok+' élément'+(ok>1?'s':'')+'). Ctrl+Y pour refaire.':'Impossible d\'annuler : la place a changé ou il manque de quoi payer.',ok?'ok':'warn');sfx(ok?'rm':'non')}
  function refaire(){const g=R.pop();if(!g){toast('Rien à refaire.');return}const{r,ok}=inverser(g);if(r.length)U.push(r);
    toast(ok?'Refait ('+ok+' élément'+(ok>1?'s':'')+').':'Impossible de refaire.',ok?'ok':'warn');sfx(ok?'pose':'non')}
  window.AH_ANNUL={annuler,refaire,U,R};// pour les essais

  addEventListener('keydown',e=>{if(typeof S==='undefined'||!S||S.modal||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
    const k=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&k==='f'){e.preventDefault();e.stopImmediatePropagation();inp.focus();inp.select();return}
    if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();e.stopImmediatePropagation();if(k==='y'||e.shiftKey)refaire();else annuler()}},true);
}
