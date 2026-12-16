/* ---------- menu.js : le menu Échap (retour du 16/12) ----------
   Plus d'année, de saisons ni de navire de la Couronne dans la barre du haut (le panneau du milieu ne montre que
   l'objectif du site de lancement quand il existe). Échap quand rien n'est en cours ouvre un menu qui met le jeu en pause :
   onglet Paramètres (son, qualité graphique, compteur d'images) et onglet Touches (ce que fait chaque touche, généré
   d'après le menu de construction). Le bouton « Son » et le bouton de qualité quittent la barre des vitesses. */
{
  const st=document.createElement('style');st.textContent=`
.goal>.row,.goal>.seas,.goal>#ctr{display:none!important}
.goal:not(.fz){visibility:hidden}
#spd button[data-i="4"]{display:none!important}
body:not(.ips) #qual{display:none!important}
#qual{pointer-events:none}
#mnB .kk{margin-left:6px}
#modal{z-index:1000}
body.mnuO #tip,body.mnuO #gzt,body.mnuO #gis{display:none!important}
#modal .box.mnu{max-width:760px}
.mnu .tabs{display:flex;gap:6px;margin:10px 0 14px}
.mnu .tabs button{flex:1}
.mnu .lg{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px 18px;padding:10px 0;border-top:1px solid var(--ln)}
.mnu .lg small{display:block;color:var(--mu);font-size:12px;margin-top:2px}
.mnu .seg{display:flex;gap:4px}
.mnu .tch{display:grid;grid-template-columns:repeat(2,1fr);gap:4px 26px}
.mnu .tch h3{grid-column:1/-1;margin:12px 0 2px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--mu)}
.mnu .tch div{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px solid var(--ln);font-size:13px}
.mnu .tch kbd{font:600 12px/1 inherit;background:rgba(255,255,255,.08);border:1px solid var(--ln);border-bottom-width:2px;border-radius:5px;padding:3px 6px;white-space:nowrap}
.mnu .tch div>span:last-child{flex-shrink:0;text-align:right}
.mnu .tch em{font-style:normal;color:var(--mu);font-size:12px}
.mnu .pied{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}`;document.head.appendChild(st);

  // son et compteur gardés d'une partie à l'autre
  if(localStorage.getItem('ah.son')==='0')muted=true;
  if(localStorage.getItem('ah.ips')==='1')document.body.classList.add('ips');

  const bt=document.createElement('button');bt.id='mnB';bt.innerHTML='Menu<span class="kk">Échap</span>';bt.onclick=()=>ouvrir();
  $('#spd').appendChild(bt);
  // le bouton Son de la barre des vitesses a disparu : on garde l'état du menu en mémoire quand il change ailleurs
  let onglet='param',pause0=false;
  const qual=()=>+(localStorage.getItem('ah.qualite')||0)||0;
  const ips=()=>{const q=document.getElementById('qual'),k=q&&q.querySelector('.kk');return k?k.textContent:''};
  const kb=s=>s.split(' + ').map(x=>/clic|glisser|molette/.test(x)?`<em>${x}</em>`:`<kbd>${x}</kbd>`).join(' + ');
  const ligne=(t,k)=>`<div><span>${t}</span><span>${k.split(' / ').map(kb).join(' / ')}</span></div>`;

  function touches(){
    const g=[['Général',[['Ce menu · annuler','Échap'],['Pause','Espace'],['Vue plan (copier-coller)','Tab'],['Recettes','J'],['Débits','F'],['Énergie','N'],...(IL?[['Vents','U']]:[]),['Bilan','B'],
        ['Pipette (reprendre la machine visée)','I'],['Modèles 3D Blender / simples','M'],['Mesures de performance','F9']]],
      ['Caméra',[['Avancer · reculer','Z / S / ↑ / ↓'],['Gauche · droite','Q / D / ← / →'],['Tourner','A / E'],['Tourner · incliner','clic droit + glisser'],
        ['Déplacer la vue','clic gauche + glisser'],['Zoom','molette / + / -']]],
      ['Construction',[['Pivoter (sens inverse avec Maj)','R / Maj + R'],['Poser','clic gauche'],['Poser en ligne','Maj + glisser'],['Tracer tapis et poteaux','glisser'],
        ['Démolir','X'],['Démolir une zone (avec X)','Maj + glisser'],['Supprimer la sélection','Suppr'],['Copier · coller (vue plan)','Ctrl + C / V'],['Lâcher l\'outil','clic droit / Échap']]]];
    const outils=[];for(const c of CATS)for(const k of c.ks){const t=TOOLS.find(t=>t.k===k);if(t&&t.key&&K[k])outils.push([c.nom+' · '+K[k].nom,t.key])}
    if(outils.length)g.push(['Pièces du menu de construction',outils]);
    return`<div class="tch">${g.map(([h,L])=>`<h3>${h}</h3>`+L.map(([t,k])=>ligne(t,k)).join('')).join('')}</div>`}

  function param(){const q=qual();return`
    <div class="lg"><div><b>Son</b><small>Bruits des machines, des tirs et de l'interface.</small></div>
      <div class="seg"><button data-son="1" class="${muted?'':'on'}">Activé</button><button data-son="0" class="${muted?'on':''}">Coupé</button></div></div>
    <div class="lg"><div><b>Qualité graphique</b><small>Ombres et finesse de l'image, distance des arbres et des tapis détaillés. Plus bas va plus vite ; la finesse baisse aussi toute seule sous 28 images par seconde.${q===2?' Sans anticrénelage (bords lissés) en Basse, au prochain chargement.':''}</small></div>
      <div class="seg">${['Haute','Moyenne','Basse'].map((n,i)=>`<button data-q="${i}" class="${q===i?'on':''}">${n}</button>`).join('')}</div></div>
    <div class="lg"><div><b>Images par seconde</b><small>Petit compteur en haut à droite${ips()?' (en ce moment : '+ips()+')':''}.</small></div>
      <div class="seg"><button data-ips="1" class="${document.body.classList.contains('ips')?'on':''}">Afficher</button><button data-ips="0" class="${document.body.classList.contains('ips')?'':'on'}">Masquer</button></div></div>`}

  function dessiner(){
    modal(`<h2>Pause</h2><div class="tabs"><button data-t="param" class="${onglet==='param'?'on':''}">Paramètres</button><button data-t="touches" class="${onglet==='touches'?'on':''}">Touches</button></div>`+
      (onglet==='param'?param():touches())+`<div class="pied"><button id="mnR" class="on">Reprendre</button></div>`);
    const box=$('#mbox');box.classList.add('mnu');
    box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{onglet=b.dataset.t;dessiner()});
    box.querySelectorAll('[data-son]').forEach(b=>b.onclick=()=>{muted=b.dataset.son==='0';localStorage.setItem('ah.son',muted?'0':'1');audioInit();if(!muted)sfx('pose');dessiner()});
    box.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const v=+b.dataset.q,q=document.getElementById('qual');for(let i=0;i<3&&qual()!==v&&q;i++)q.click();dessiner()});
    box.querySelectorAll('[data-ips]').forEach(b=>b.onclick=()=>{const on=b.dataset.ips==='1';document.body.classList.toggle('ips',on);localStorage.setItem('ah.ips',on?'1':'0');dessiner()});
    $('#mnR').onclick=fermer}

  function ouvrir(){if(S.modal)return;pause0=S.paused;S.paused=true;S.modal='menu';document.body.classList.add('mnuO');dessiner()}
  function fermer(){if(S.modal!=='menu')return;$('#mbox').classList.remove('mnu');closeModal();document.body.classList.remove('mnuO');S.paused=pause0}
  window.AH_MENU={ouvrir,fermer};// pour les essais

  // la boîte des fenêtres sert à d'autres messages : la classe du menu s'en va quand une autre fenêtre s'ouvre
  modal=(f=>function(h){if(S.modal!=='menu')$('#mbox').classList.remove('mnu');return f(h)})(modal);
  $('#modal').addEventListener('pointerdown',e=>{if(S.modal==='menu'&&e.target.id==='modal')fermer()});
  // Échap passe avant le raccourci de ui.js (qui mettait en pause) : en capture sur la fenêtre
  addEventListener('keydown',e=>{if(e.key!=='Escape'||typeof S==='undefined'||!S)return;
    if(S.modal==='menu'){e.stopImmediatePropagation();e.preventDefault();fermer();return}
    if(S.modal)return;
    if(!S.tool&&!S.sel&&!S.selR&&!S.paste&&!S.catOpen&&!drag){e.stopImmediatePropagation();e.preventDefault();ouvrir()}},true);
}
