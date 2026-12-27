/* ---------- bandeau.js : bandeau noir du haut et panneau des hangars (retour du 16/12) ----------
   Façon Captain of Industry : une bande noire sur toute la largeur. À gauche, les ressources de la fusée (étape en cours,
   pastilles, bouton de lancement) ; au centre, la progression de la recherche ; à droite, l'état (électricité, drones,
   chantiers, signature, radar), les vues (débits, énergie, vents, bilan, plan), les recettes, les vitesses et le menu.
   L'ancien en-tête (#top) reste dans la page, caché : ui.js continue de le remplir, les boutons du bandeau cliquent dessus.
   Panneau des hangars à droite : chaque ressource avec son icône, une mini-courbe en bâtons (vert si le stock monte,
   rouge s'il baisse) et la quantité ; replié ou ouvert (gardé dans localStorage, ah.hangars). */
{
  const st=document.createElement('style');st.textContent=`
#top{display:none!important}
#bnd{position:fixed;left:0;right:0;top:0;height:46px;background:#0b0e11;border-bottom:1px solid rgba(255,255,255,.08);display:flex;align-items:center;gap:14px;padding:0 10px;z-index:6;font-size:12px;color:var(--mu)}
#bnd .z{display:flex;align-items:center;gap:8px;min-width:0}
#bnd .fus{flex:0 1 420px}
#bnd .rch{flex:1 1 200px;justify-content:center;overflow:hidden;cursor:pointer;border-radius:6px}#bnd .rch:hover{background:rgba(255,255,255,.06)}
#bnd .dr{flex:0 0 auto;gap:3px}
#bnd .lab{font-size:10.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--ac);white-space:nowrap}
#bnd .lab small{display:block;font-weight:500;letter-spacing:0;text-transform:none;color:var(--mu);font-size:11px}
#bnd .ch{display:flex;align-items:center;gap:3px;padding:2px 6px 2px 3px;border-radius:5px;background:rgba(255,255,255,.06);color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
#bnd .ch.ok{background:rgba(120,200,120,.18)}
#bnd canvas{width:20px;height:20px}#hg canvas{width:28px;height:28px;flex:0 0 28px}
#bnd .bar{width:110px;flex:0 0 110px;height:7px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}
#bnd .bar b{display:block;height:100%;background:var(--ac);border-radius:inherit}
#bnd .rch .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#bnd .sep{width:1px;height:26px;background:rgba(255,255,255,.1);margin:0 6px}
#bnd .stt{display:flex;align-items:center;gap:4px;padding:0 5px;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
#bnd .stt svg{width:17px;height:17px;color:var(--mu)}
#bnd .stt.bad,#bnd .stt.bad svg{color:var(--bad)}#bnd .stt.warn,#bnd .stt.warn svg{color:#ffcf7a}
#bnd .ib{width:32px;height:32px;padding:0;display:grid;place-items:center;border:0;border-radius:5px;background:transparent;color:#d9dee3;position:relative}
#bnd .ib:hover{background:rgba(255,255,255,.08)}
#bnd .ib.on{color:var(--ac);background:rgba(242,180,49,.12)}
#bnd .ib svg{width:19px;height:19px}
#bnd .ib i{position:absolute;right:2px;bottom:1px;font:600 8.5px/1 inherit;font-style:normal;color:var(--mu)}
#bnd #bnFps{display:none;padding:0 4px;color:var(--mu);white-space:nowrap}body.ips #bnd #bnFps{display:block}
#bnd #fzGo{margin-left:4px;padding:4px 10px}
#hg{position:fixed;right:8px;top:54px;width:214px;z-index:5;background:rgba(11,14,17,.92);border:1px solid rgba(255,255,255,.08);border-radius:6px;font-size:12px}
#hg .h{display:flex;align-items:center;justify-content:space-between;width:100%;border:0;background:transparent;padding:7px 10px;color:var(--ac);font-weight:800;font-size:10.5px;letter-spacing:.07em;text-transform:uppercase;cursor:pointer}
#hg .h span{color:var(--mu);font-weight:500;letter-spacing:0;text-transform:none}
#hg .l{display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;padding:0 8px 8px}
#hg.ferme .l{display:none}
#hg .r{display:flex;align-items:center;gap:4px;color:var(--ink);font-variant-numeric:tabular-nums}
#hg .r.vide{opacity:.45}
#hg .sp{display:flex;align-items:flex-end;gap:1px;height:16px;flex:1}
#hg .sp i{flex:1;background:#8a929b;min-height:2px;border-radius:1px}
#hg .sp.up i{background:#5fc46a}#hg .sp.dn i{background:#e0605a}
#hg .r b{font-weight:600;min-width:26px;text-align:right}
#insp{top:54px!important;right:230px!important}
#gzp{right:230px!important;top:104px!important}#mesure{right:230px!important;top:104px!important}
#toast{top:64px!important}
body.surUI #gzt,body.surUI #tip{display:none!important}`;document.head.appendChild(st);

  const sv=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const IC={
    r:sv('<path d="M3 7h13l-3-3M21 17H8l3 3"/>'),e:sv('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),w:sv('<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7"/>'),
    b:sv('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),p:sv('<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'),
    j:sv('<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3"/><path d="M20 4v14h-7"/>'),
    pause:sv('<path d="M8 5v14M16 5v14"/>'),x1:sv('<path d="M7 5l11 7-11 7z" fill="currentColor"/>'),
    x2:sv('<path d="M3 5l9 7-9 7zM12 5l9 7-9 7z" fill="currentColor"/>'),x4:sv('<path d="M1 6l7 6-7 6zM8 6l7 6-7 6zM15 6l7 6-7 6z" fill="currentColor"/>'),
    menu:sv('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    elec:sv('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),drone:sv('<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><rect x="9" y="10" width="6" height="5" rx="1"/><path d="M7 7l3 3M17 7l-3 3"/>'),
    chant:sv('<path d="M3 21h18M6 21V10l6-5 6 5v11"/><path d="M10 21v-5h4v5"/>'),sig:sv('<path d="M2 12h3l3-7 4 14 3-7h7"/>'),
    radar:sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l6-6"/>'),fus:sv('<path d="M12 2v13"/><circle cx="12" cy="17" r="4"/><path d="M5 22h14M7 9h10"/>'),port:sv('<path d="M12 3v14M8 7h8"/><circle cx="12" cy="4" r="1.5"/><path d="M4 13c0 4 3.5 7 8 7s8-3 8-7"/>'),conc:sv('<path d="M4 20V10l4-3v13M10 20V4h4v16M16 20v-8l4 2v6"/><path d="M2 20h20"/>')};

  const bnd=document.createElement('div');bnd.id='bnd';
  bnd.innerHTML=`<div class="z fus"><span class="lab" id="bnFL">Ascenseur<small></small></span><span class="z" id="bnFC"></span></div>
    <div class="z rch"><span class="lab">Recherche<small id="bnRT"></small></span><span class="bar"><b id="bnRB" style="width:0"></b></span></div>
    <div class="z dr"><span id="bnSt" class="z" style="gap:2px"></span><span class="sep"></span>
      ${[['r','Débits','F'],['e','Énergie','N'],['w','Vents','U'],['b','Bilan','B'],['p','Plan · copier-coller','Tab'],['j','Recettes débloquées','J']].map(([v,t,k])=>`<button class="ib" data-v="${v}" title="${t} (${k})">${IC[v]}</button>`).join('')}
      <span class="sep"></span>${[['pause','Pause (Espace)',0],['x1','Vitesse ×1',1],['x2','Vitesse ×2',2],['x4','Vitesse ×4',3]].map(([n,t,i])=>`<button class="ib" data-i="${i}" title="${t}">${IC[n]}</button>`).join('')}
      <span id="bnFps"></span><span class="sep"></span><button class="ib" id="bnM" title="Menu : paramètres et touches (Échap)">${IC.menu}</button></div>`;
  document.body.appendChild(bnd);
  bnd.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{audioInit();const v=b.dataset.v;if(v==='j')return openRecettes();const o=document.querySelector('#views button[data-v="'+v+'"]');if(o)o.click()});
  bnd.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const o=document.querySelector('#spd button[data-i="'+b.dataset.i+'"]');if(o)o.click()});
  $('#bnM').onclick=()=>window.AH_MENU&&AH_MENU.ouvrir();
  if(!IL)bnd.querySelector('[data-v="w"]').remove();

  // panneau des hangars
  const hg=document.createElement('div');hg.id='hg';if(localStorage.getItem('ah.hangars')==='0')hg.classList.add('ferme');
  hg.innerHTML=`<button class="h" title="Replier ou afficher">Hangars <span id="hgT"></span></button><div class="l" id="hgL"></div>`;document.body.appendChild(hg);
  hg.querySelector('.h').onclick=()=>{hg.classList.toggle('ferme');localStorage.setItem('ah.hangars',hg.classList.contains('ferme')?'0':'1');majH(true)};
  // 27/12 : seulement les ressources qu'on a déjà, qu'on sait produire (machine et recherche ouvertes) ou que la phase en cours demande ;
  // une ressource montrée le reste (VUR, par partie). Les munitions sont au tiroir avec la défense
  let VUR=new Set(),vurS=null;
  const LST=()=>{if(vurS!==S){vurS=S;VUR=new Set()}const n=S.site&&typeof siteNeed==='function'?siteNeed():{};
    return RES.filter(r=>{if(r==='poisson'||r==='obus')return false;if(VUR.has(r))return true;
      const ok=(S.st[r]||0)>=1||n[r]||(typeof RECS!=='undefined'&&RECS.some(q=>q.r===r&&(!q.tech||S.tech[q.tech])&&(typeof menuVu!=='function'||menuVu(q.by))));if(ok)VUR.add(r);return ok})};
  const HIST={};let histT=0,hgKey='';
  function majH(force){const fer=hg.classList.contains('ferme');$('#hgT').textContent=fer?'▸ afficher':'▾ replier';if(fer&&!force)return;
    const L=LST(),lk=L.join();if(hgKey!==lk){hgKey=lk;$('#hgL').innerHTML=L.map(r=>`<div class="r" data-r="${r}" title="${RN[r]||r} dans les hangars">${icoHTML(r)}<span class="sp"></span><b></b></div>`).join('');fillIcons($('#hgL'))}
    for(const el of $('#hgL').children){const r=el.dataset.r,n=Math.floor(S.st[r]||0),h=HIST[r]||[],k=n+'|'+h.join(',');if(el.dataset.k===k)continue;el.dataset.k=k;
      el.querySelector('b').textContent=n;el.classList.toggle('vide',!n&&!h.some(v=>v>0));
      const mx=Math.max(1,...h,n),sp=el.querySelector('.sp'),d=h.length>1?h[h.length-1]-h[0]:0;sp.className='sp'+(d>0?' up':d<0?' dn':'');
      sp.innerHTML=h.map(v=>`<i style="height:${Math.round(2+v/mx*14)}px"></i>`).join('')}}

  // le bandeau
  let fKey='',sKey='';
  function majB(){
    // fusée
    const s=S.site;if(s&&typeof ETAPES!=='undefined'){const e=ETAPES[s.stage],n=siteNeed(),f=siteFrac();
      const ph=s.ph==='fini'?'ascenseur fini':Object.keys(n).length?Math.round(f*100)+' % livré':'arrive avec son palier';
      const ch=Object.entries(n).map(([r,q])=>{const h=Math.floor(s.have[r]||0);return`<span class="ch ${h>=q?'ok':''}" title="${RN[r]||r} : ${Math.min(h,q)} / ${q} livrés">${icoHTML(r)}${Math.min(h,q)}/${q}</span>`}).join('');
      const k=s.stage+'|'+ph+'|'+ch;if(k!==fKey){fKey=k;$('#bnFL').innerHTML=s.ph==='fini'?`Ascenseur orbital<small>${ph}</small>`:`Phase ${s.stage+1} · ${e.court}<small>${ph}</small>`;
        $('#bnFC').innerHTML=ch;fillIcons($('#bnFC'))}}
    // recherche : l'arbre n'est pas encore dans la maquette ; chaque satellite en ouvre une portion
    // 17/12 : la recherche en cours (recherche.js) ; un clic ouvre l'arbre
    if(window.AH_RCH){const r=AH_RCH.resume();$('#bnRB').style.width=(r.f*100)+'%';$('#bnRT').textContent=r.txt}
    else{const o=S.orb||0;$('#bnRB').style.width=(o/6*100)+'%';$('#bnRT').textContent=`portion ${o+1} / 6 de l'arbre`}
    // état
    const pw=S.pw||{sup:0,dem:0,r:1},libre=S.cd?S.cd.filter(d=>d.st==='dock').length:0,A=S.atk;
    const it=[['elec',`${pw.dem}/${Math.round(pw.sup)}`,pw.r<1?'bad':'','Électricité : demande / production (kW)'+(pw.r<1?' · manque '+Math.round(100-pw.r*100)+' %':'')],
      ...(S.cd?[['drone',`${libre}/${S.cd.length}`,'','Drones de construction au hangar'],['chant',''+S.gh.length,S.gh.length?'warn':'','Chantiers en attente d\'un drone'],
        ['fus',`${S.orb||0}/6`,'','Phases de l\'ascenseur livrées'],...(typeof concItem==='function'?[concItem()]:[]),...(typeof portItem==='function'&&portItem()?[portItem()]:[])]:[])];
    const k2=it.map(x=>x[1]+x[2]).join('|');if(k2!==sKey){sKey=k2;$('#bnSt').innerHTML=it.map(([i,v,c,t])=>`<span class="stt ${c}" data-k="${i}" title="${t}"${i==='port'?' style="cursor:pointer"':''}>${IC[i]}${v}</span>`).join('')}
    // boutons
    bnd.querySelectorAll('[data-v]').forEach(b=>{const v=b.dataset.v;b.classList.toggle('on',v==='j'?S.modal==='rec':v==='p'?S.view==='p':v==='b'?!$('#bilan').hidden:S.ov===v)});
    bnd.querySelectorAll('[data-i]').forEach(b=>{const i=+b.dataset.i;b.classList.toggle('on',i===0?S.paused:!S.paused&&S.speed===(i===3?4:i))});
    const q=document.querySelector('#qual .kk');$('#bnFps').textContent=q?q.textContent:'';
    // courbes des hangars : un relevé toutes les 4 s, 12 relevés
    const now=performance.now();if(now-histT>4000){histT=now;for(const r of RES){const h=HIST[r]||(HIST[r]=[]);h.push(Math.floor(S.st[r]||0));if(h.length>12)h.shift()}}
    majH()}
  // 16/12 : souris sur le bandeau ou le panneau : pas d'infobulle du terrain caché derrière
  for(const el of[bnd,hg]){el.addEventListener('pointerenter',()=>document.body.classList.add('surUI'));el.addEventListener('pointerleave',()=>document.body.classList.remove('surUI'))}
  updHud=(f=>function(){f();majB()})(updHud);window.AH_MAJB=majB;window.AH_UPD=()=>updHud();// pour les essais
}
