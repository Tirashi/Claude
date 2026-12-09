/* Mon journal : cahiers à écrire et à dessiner, tampons en pixel art, bibliothèque. Tout est sauvegardé sur l'appareil (localStorage « journal.v1 »).
   Cahier : {id, t, c, x, items:[], pages:[page], mod}. Page : {paper, font, fs, html, md, expert, items:[], strokes:[]}.
   Objet posé (page ou couverture) : tampon {k:'s', sid, x, y, s, r} (x, y en % du support, s = largeur en %, r = rotation en degrés)
   ou zone de texte {k:'t', x, y, t}. Trait : {m:'p'|'m'|'e', c, w, p:[x0,y0,x1,y1…]} en coordonnées de la page (360 × 520). */
(function(){
'use strict';
const KEY = 'journal.v1', PW = 360, PH = 520;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const COLORS = ['#8b3a2f','#c2703a','#d9a441','#4f7a4a','#2f6f73','#2f4f8f','#6a4a8c','#b5476b','#3b3b45','#e8e0cf'];
const TEXS = [['uni','Uni'],['cuir','Cuir'],['toile','Toile'],['rayures','Rayures'],['pois','Pois'],['kraft','Kraft']];
const PAPERS = [['uni','Uni'],['ligne','Ligné'],['marge','Marge'],['carreaux','Carreaux'],['points','Points'],['vieux','Parchemin']];
const PAL = ['#1b1b1f','#ffffff','#e0475b','#8b3a2f','#f2a900','#ffe58a','#4f7a4a','#9fd36b','#2f6f73','#3d5afe','#6a4a8c','#ff8fb1','#c2703a','#e8c9a0','#8a8fa5','#3b2b1e'];
const INKS = ['#2b2540','#c0392b','#2c6bb0','#2f7d4a','#111111'];
const FONTS = [['comic','Comic',"'Comic Sans MS','Comic Neue',cursive"],['script','Script',"'Dancing Script',cursive"],['classique','Classique',"Lora,Georgia,serif"],['machine','Machine',"'Special Elite',monospace"],['main','Écriture',"Caveat,cursive"]];
const SAFE = /^(B|I|U|S|STRIKE|EM|STRONG|DIV|P|BR|SPAN|FONT|H1|H2|H3|UL|OL|LI|BLOCKQUOTE)$/;
function clean(html){   // ne garde que la mise en forme : pas de script, pas d'attribut on…, pas de lien
  const t = document.createElement('template'); t.innerHTML = html || '';
  const walk = n => [...n.childNodes].forEach(c => { if (c.nodeType === 3) return; if (c.nodeType !== 1 || !SAFE.test(c.tagName)){ if (c.nodeType === 1 && !/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|MATH|IMG|LINK|META)$/.test(c.tagName)){ walk(c); c.replaceWith(...c.childNodes); } else c.remove(); return; }
    [...c.attributes].forEach(a => { if (!/^(style|color)$/.test(a.name) || /url|expression/i.test(a.value)) c.removeAttribute(a.name); }); walk(c); });
  walk(t.content); return t.innerHTML;
}
/* papiers à lignes : période des lignes et position d'une ligne (en px de la page), pour poser le texte dessus */
const RULE = {ligne: [28, 13], marge: [28, 13], carreaux: [24, 23]};
const lineH = pg => { const r = RULE[pg.paper]; return r ? r[0] * Math.ceil(pg.fs * 1.05 / r[0]) + 'px' : '1.25'; };
function alignLines(){   // décale le texte pour que le pied des lettres touche les lignes du papier
  const tx = $('.sheet .txt[contenteditable]'), pg = DOMPG; if (!tx || !pg || !RULE[pg.paper]) return;
  const [P, L] = RULE[pg.paper], pr = document.createElement('div');
  pr.className = tx.className; pr.style.cssText = 'padding-top:0;visibility:hidden'; pr.innerHTML = 'x<span style="display:inline-block;width:0;height:0"></span>';
  tx.parentNode.appendChild(pr); const b = pr.lastChild.offsetTop; pr.remove();
  let pad = ((L - 1 - b) % P + P) % P; if (pad < 4) pad += P; tx.style.paddingTop = pad + 'px';
}
const fontCSS = k => (FONTS.find(f => f[0] === k) || FONTS[0])[2];

/* ---------- sauvegarde ---------- */
let D;
function load(){
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && Array.isArray(v.books)) return Object.assign({stamps: [], custom: []}, v); } catch(e){}
  const d = {v: 1, books: [], stamps: [], custom: []};
  d.books.push(newBook('Mon journal', COLORS[0], 'cuir'));
  return d;
}
let saveT = 0;
function save(now){ clearTimeout(saveT); const go = () => { try { const j = JSON.stringify(D); localStorage.setItem(KEY, j); if (j.length > 3.5e6 && !save.warned){ save.warned = true; toast('Le journal devient lourd : pense à supprimer de vieux dessins.'); } } catch(e){ toast("Plus de place sur cet appareil : supprime un cahier ou des dessins."); } };
  if (now) go(); else saveT = setTimeout(go, 500); }
function touch(b){ if (b) b.mod = Date.now(); save(); clearTimeout(H.t); H.t = setTimeout(histCommit, 700); updUndo(); }
/* annuler / refaire : instantanés du cahier ouvert (sans la date de modification ni la page en cours) */
const H = {bid: null, last: '', back: [], fwd: [], t: 0};
const bookJSON = b => JSON.stringify(b, (k, v) => k === 'mod' || k === 'last' ? undefined : v);
function histSync(){ const b = cur(); if (!b){ H.bid = null; return; } if (H.bid !== b.id){ H.bid = b.id; H.last = bookJSON(b); H.back = []; H.fwd = []; } }
function histCommit(){ clearTimeout(H.t); H.t = 0; const b = cur(); if (!b || H.bid !== b.id) return; const j = bookJSON(b); if (j === H.last) return;
  H.back.push(H.last); if (H.back.length > 40) H.back.shift(); H.last = j; H.fwd = []; updUndo(); }
function updUndo(){ $$('[data-undo]').forEach(x => x.disabled = !H.back.length && !H.t); $$('[data-redo]').forEach(x => x.disabled = !H.fwd.length); }
function undo(dir){
  flush(); histCommit(); const from = dir < 0 ? H.back : H.fwd, to = dir < 0 ? H.fwd : H.back; if (!from.length) return;
  const b = cur(), prev = JSON.parse(H.last); to.push(H.last); H.last = from.pop(); const nb = JSON.parse(H.last), keep = {id: b.id, last: b.last};
  let p = nb.pages.findIndex((pg, i) => JSON.stringify(pg) !== JSON.stringify(prev.pages[i])); if (p < 0 && nb.pages.length !== prev.pages.length) p = nb.pages.length - 1;
  Object.keys(b).forEach(k => delete b[k]); Object.assign(b, nb, keep); b.mod = Date.now();
  if (p >= 0) S.pg = p; S.pg = clamp(S.pg, 0, b.pages.length - 1); b.last = S.pg; DOMPG = null; save(); render(); toast(dir < 0 ? 'Annulé' : 'Refait');
}
let DOMPG = null;   // la page dont le texte est à l'écran (S.pg peut déjà viser la page suivante quand on tourne)
function flush(){ const pg = DOMPG; if (!pg) return;
  const ta = $('.mdta'); if (ta) pg.md = ta.value; const tx = $('.txt:not(.mdv)'); if (tx && !pg.expert) pg.html = tx.innerHTML; }
addEventListener('pagehide', () => { flush(); save(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden){ flush(); save(true); } });

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function newPage(paper = 'ligne', like){ return {paper, d: Date.now(), font: like ? like.font : 'comic', fs: like ? like.fs : 22, html: '', md: '', expert: false, items: [], strokes: []}; }
function newBook(t, c, x){ return {id: uid(), t, c, x, items: [], pages: [newPage('ligne')], mod: Date.now()}; }
const cur = () => D.books.find(b => b.id === S.b);
D = load();

/* ---------- état de l'écran ---------- */
const S = {scr: 'lib', b: null, pg: 0, mode: 'pen', sub: null, pc: INKS[0], draft: null, editing: null, from: 'lib', mdview: false,
  tip: 'p', pw: 1, ed: {n: 16, g: [], col: '#e0475b', tool: 'pen', sym: false, id: null, hist: []}};
const TIPS = [['p', 'Stylo', '✒️'], ['c', 'Crayon', '✏️'], ['f', 'Feutre', '🖊️']];
const SIZES = {p: [2, 3.5, 6], c: [2, 3.5, 6], f: [5, 8, 12], m: [10, 16, 24], e: [12, 24, 40]};   // fin, moyen, gros

/* ---------- textures de couverture et papiers (tout est dessiné en CSS) ---------- */
const noise = (f, o) => "url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27" + f + "%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3CfeColorMatrix values=%270 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 " + o + " 0%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E')";
function cover(c, t){
  const L = {uni: '', cuir: `${noise(.9, .8)},radial-gradient(circle at 30% 20%,#fff3,transparent 60%),`,
    toile: 'repeating-linear-gradient(45deg,#ffffff18 0 1px,transparent 1px 3px),repeating-linear-gradient(-45deg,#00000018 0 1px,transparent 1px 3px),',
    rayures: 'repeating-linear-gradient(90deg,#ffffff2e 0 9px,transparent 9px 18px),',
    pois: 'radial-gradient(#ffffff66 2.2px,transparent 2.6px) 0 0/16px 16px,',
    kraft: `${noise('.03 .4', .55)},${noise(.8, .3)},`}[t] || '';
  return `background:${L}${c}`;
}
function paperCSS(m){
  const base = '#fbf3df', ln = '#9db6d6', lines = `repeating-linear-gradient(transparent 0 27px,${ln} 27px 28px)`;
  return {uni: `background:${base}`, ligne: `background:${lines} 0 14px,${base}`,
    marge: `background:linear-gradient(90deg,transparent 52px,#e0746a 52px 54px,transparent 54px),${lines} 0 14px,${base}`,
    carreaux: `background:repeating-linear-gradient(90deg,transparent 0 23px,${ln} 23px 24px),repeating-linear-gradient(transparent 0 23px,${ln} 23px 24px),${base}`,
    points: `background:radial-gradient(${ln} 1.3px,transparent 1.5px) 10px 10px/22px 22px,${base}`,
    vieux: `background:${noise('.03 .06', .5)},radial-gradient(ellipse at center,#f3e3bd 45%,#d8b77a 100%)`}[m] || `background:${base}`;
}
const lum = h => { const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16); return (.299 * r + .587 * g + .114 * b) / 255; };

/* ---------- tampons : grille de pixels, rognée au plus près à l'enregistrement ---------- */
function packStamp(n, cells){   // rogne au plus près des pixels dessinés
  let x0 = n, y0 = n, x1 = -1, y1 = -1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (cells[j * n + i]){ x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  if (x1 < 0) return null;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = [];
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) out.push(cells[j * n + i] || '');
  const pal = [...new Set(out.filter(Boolean))];
  return {w, h, pal, d: out.map(c => c ? pal.indexOf(c).toString(36) : '.').join('')};
}
const unpack = s => [...s.d].map(ch => ch === '.' ? '' : s.pal[parseInt(ch, 36)]);
const gen = (n, f) => { const g = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) g.push(f(i, j) || ''); return g; };
const dist = (x, y, a, b) => Math.hypot(x - a, y - b);
const BUILTIN = [
  ['b-coeur', (x, y) => { const a = (x - 7.5) / 4.2, b = (y - 6) / 4; if (!((Math.abs(a) + Math.abs(b) < 1.9) || dist(x, y, 4.4, 5) < 3.6 || dist(x, y, 11.4, 5) < 3.6)) return; if (dist(x, y, 4.2, 4.2) < 1.2) return '#ffffff'; return dist(x, y, 7.5, 7) > 5.7 || y > 11 ? '#8b1a2f' : '#e0475b'; }],
  ['b-etoile', (x, y) => { const ang = Math.atan2(y - 8.5, x - 7.5), r = dist(x, y, 7.5, 8.5), R = 4.5 + 3.6 * Math.pow(Math.abs(Math.cos(2.5 * ang + Math.PI / 2)), 2); if (r > R) return; return r > R - 1.4 ? '#c27a00' : '#f2a900'; }],
  ['b-fleur', (x, y) => { if (x >= 7 && x <= 8 && y >= 10) return '#4f7a4a'; for (let k = 0; k < 5; k++){ const t = k * 1.2566 + .3; if (dist(x, y, 7.5 + Math.cos(t) * 3.6, 6 + Math.sin(t) * 3.6) < 2.5) return '#ff8fb1'; } if (dist(x, y, 7.5, 6) < 2.2) return '#f2a900'; }],
  ['b-champi', (x, y) => { if (y >= 9 && y <= 14 && x >= 6 && x <= 9) return '#e8c9a0'; if (y <= 9 && dist(x, y, 7.5, 9) <= 7 && y >= 2) return (dist(x, y, 5, 6) < 1.3 || dist(x, y, 10, 5) < 1.1 || dist(x, y, 8, 8) < .9) ? '#ffffff' : '#e0475b'; }],
  ['b-soleil', (x, y) => { const r = dist(x, y, 7.5, 7.5); if (r < 3.6) return r > 2.6 ? '#e08a00' : '#ffd23f'; const a = Math.atan2(y - 7.5, x - 7.5); if (r < 7.2 && r > 4.8 && Math.abs(Math.sin(a * 4)) > .93) return '#ffb300'; }],
  ['b-lune', (x, y) => { if (dist(x, y, 7.5, 7.5) < 6 && dist(x, y, 10.5, 6) > 5) return dist(x, y, 7.5, 7.5) > 4.8 ? '#c9a64b' : '#ffe58a'; }],
  ['b-sourire', (x, y) => { const r = dist(x, y, 7.5, 7.5); if (r > 7) return; if (r > 6) return '#a86b00'; if (dist(x, y, 5.2, 6) < 1.1 || dist(x, y, 9.8, 6) < 1.1) return '#3b2b1e'; if (dist(x, y, 7.5, 7) > 3.6 && dist(x, y, 7.5, 7) < 4.8 && y > 9) return '#3b2b1e'; return '#ffd23f'; }],
  ['b-nuage', (x, y) => { if (y > 11) return; if (dist(x, y, 5, 9) < 3.2 || dist(x, y, 9, 7.5) < 4 || dist(x, y, 11.5, 9.5) < 2.8 || (y > 8 && y < 11.5 && x > 4 && x < 12)) return y > 10.2 ? '#aab7d6' : '#ffffff'; }]
].map(([id, f]) => Object.assign({id, built: true}, packStamp(16, gen(16, f))));
const allStamps = () => D.stamps.concat(BUILTIN);
const stampOf = id => allStamps().find(s => s.id === id);
const urlCache = {};
function stampURL(id){
  if (urlCache[id]) return urlCache[id];
  const s = stampOf(id); if (!s) return ''; const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const x = c.getContext('2d');
  unpack(s).forEach((v, k) => { if (v){ x.fillStyle = v; x.fillRect(k % s.w, (k / s.w) | 0, 1, 1); } });
  return urlCache[id] = c.toDataURL();
}
const defaultSize = id => { const s = stampOf(id); return s ? Math.max(8, Math.min(40, s.w * 2.4)) : 20; };   // largeur en % du support

function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
function ask(text, ok, cb, danger){
  const m = $('#modal'); m.hidden = false;
  m.innerHTML = `<div class="box"><p>${text}</p><div class="bs"><button class="btn" data-mc="0">Annuler</button><button class="btn ${danger ? 'danger' : 'go'}" data-mc="1">${ok}</button></div></div>`;
  m.onclick = e => { const b = e.target.closest('[data-mc]'); if (!b && e.target !== m) return; m.hidden = true; m.innerHTML = ''; if (b && b.dataset.mc === '1') cb(); };
}

/* ---------- Markdown ⇄ texte mis en forme (mode expert) ---------- */
function htmlToMd(html){
  const dv = document.createElement('div'); dv.innerHTML = html;
  const w = n => { if (n.nodeType === 3) return n.textContent; if (n.nodeType !== 1) return ''; let s = [...n.childNodes].map(w).join(''); const t = n.tagName, sa = n.getAttribute('style') || ''; if (t === 'BR') return '\n';
    const bold = t === 'B' || t === 'STRONG' || /font-weight:\s*(bold|[6-9]00)/.test(sa), it = t === 'I' || t === 'EM' || /font-style:\s*italic/.test(sa), un = t === 'U' || /underline/.test(sa), sk = t === 'S' || t === 'STRIKE' || /line-through/.test(sa);
    if (s.trim()){ if (bold) s = '**' + s + '**'; if (it) s = '*' + s + '*'; if (un) s = '__' + s + '__'; if (sk) s = '~~' + s + '~~'; }
    if (t === 'DIV' || t === 'P') s = '\n' + s; return s; };
  return w(dv).replace(/^\n/, '').replace(/\n{3,}/g, '\n\n');
}
function mdToHtml(md){
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<u>$1</u>').replace(/~~(.+?)~~/g, '<s>$1</s>').replace(/\*(.+?)\*/g, '<i>$1</i>');
  return md.split('\n').map(l => { let m;
    if (m = /^(#{1,3})\s+(.*)/.exec(l)) return `<div style="font-size:${[1.6, 1.35, 1.15][m[1].length - 1]}em;font-weight:700">${inl(m[2])}</div>`;
    if (m = /^[-*]\s+(.*)/.exec(l)) return `<div>• ${inl(m[1])}</div>`;
    if (m = /^>\s?(.*)/.exec(l)) return `<div style="border-left:3px solid #8886;padding-left:8px;opacity:.85">${inl(m[1])}</div>`;
    return `<div>${inl(l) || '<br>'}</div>`; }).join('');
}

/* ---------- objets posés : tampons (déplacer, tourner, agrandir) et zones de texte ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let SEL = null;   // {it, items, el, cfg}
function place(el, it){
  el.style.left = it.x + '%'; el.style.top = it.y + '%';
  if (it.k === 's'){ el.style.width = it.s + '%'; el.style.transform = `translate(-50%,-50%) rotate(${it.r || 0}deg)`; }
}
function mountItems(layer, items, cfg){
  layer.innerHTML = ''; SEL = null; hideBar();
  items.forEach(it => layer.appendChild(buildItem(it, items, layer, cfg)));
}
function buildItem(it, items, layer, cfg){
  const isT = it.k === 't', el = document.createElement('div'); el.className = 'it ' + (isT ? 'tb' : 'st'); place(el, it);
  if (isT){
    el.innerHTML = '<div class="hd"><span>✥ déplacer</span><button data-x="1" title="Supprimer">×</button></div><div class="tbe" contenteditable="true"></div>';
    const tbe = el.querySelector('.tbe'); tbe.textContent = it.t; tbe.oninput = () => { it.t = tbe.textContent; cfg.change(); }; tbe.onfocus = () => select(el, it, items, cfg);
    el.querySelector('[data-x]').onclick = () => { items.splice(items.indexOf(it), 1); el.remove(); cfg.change(); };
  } else el.innerHTML = `<img src="${stampURL(it.sid)}" draggable="false" alt=""><span class="rot" title="Tourner et agrandir">↻</span>`;
  el.addEventListener('pointerdown', e => {
    if (e.target.closest('.tbe') || e.target.closest('[data-x]')) return;
    const rot = e.target.classList.contains('rot'); if (isT && !e.target.closest('.hd')) return;
    e.preventDefault(); select(el, it, items, cfg); el.setPointerCapture(e.pointerId);
    const lr = layer.getBoundingClientRect(); let mv;
    if (rot){
      const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, a0 = Math.atan2(e.clientY - cy, e.clientX - cx), d0 = Math.hypot(e.clientX - cx, e.clientY - cy) || 1, r0 = it.r || 0, s0 = it.s;
      mv = ev => { const a = Math.atan2(ev.clientY - cy, ev.clientX - cx), d = Math.hypot(ev.clientX - cx, ev.clientY - cy); let rr = r0 + (a - a0) * 180 / Math.PI; const sn = Math.round(rr / 15) * 15; if (Math.abs(rr - sn) < 4) rr = sn;
        it.r = Math.round(((rr % 360) + 540) % 360 - 180); it.s = Math.round(clamp(s0 * d / d0, 6, 95) * 10) / 10; place(el, it); };
    } else {
      const ox = e.clientX - (lr.left + it.x / 100 * lr.width), oy = e.clientY - (lr.top + it.y / 100 * lr.height);
      mv = ev => { it.x = Math.round(clamp((ev.clientX - ox - lr.left) / lr.width * 100, 0, 100) * 10) / 10; it.y = Math.round(clamp((ev.clientY - oy - lr.top) / lr.height * 100, 0, 100) * 10) / 10; place(el, it); };
    }
    el.onpointermove = mv; el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; cfg.change(); };
  });
  return el;
}
function select(el, it, items, cfg){
  $$('.it.sel').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); SEL = {it, items, el, cfg}; showBar();
}
function hideBar(){ $$('.selbar').forEach(b => b.remove()); }
function showBar(){
  hideBar(); if (!SEL || !SEL.cfg.bar()) return;
  const b = document.createElement('div'); b.className = 'selbar';
  b.innerHTML = SEL.it.k === 's' ? '<button data-sel="l" title="Tourner à gauche">⟲</button><button data-sel="r" title="Tourner à droite">⟳</button><button data-sel="m" title="Plus petit">−</button><button data-sel="p" title="Plus grand">+</button><button data-sel="x" title="Supprimer">🗑</button>' : '<button data-sel="x" title="Supprimer">🗑</button>';
  SEL.cfg.bar().appendChild(b);
}
function selAction(a){
  if (!SEL) return; const {it, items, el, cfg} = SEL;
  if (a === 'x'){ items.splice(items.indexOf(it), 1); el.remove(); SEL = null; hideBar(); }
  else if (a === 'l' || a === 'r'){ it.r = Math.round(((it.r || 0) + (a === 'r' ? 15 : -15)) / 15) * 15; it.r = ((it.r + 540) % 360) - 180; place(el, it); }
  else { it.s = clamp(Math.round((it.s + (a === 'p' ? 4 : -4)) * 10) / 10, 6, 95); place(el, it); }
  cfg.change();
}
document.addEventListener('pointerdown', e => { if (SEL && !e.target.closest('.it,.selbar')){ $$('.it.sel').forEach(x => x.classList.remove('sel')); SEL = null; hideBar(); } });
const staticItems = its => (its || []).filter(i => i.k === 's').map(i => `<img class="cst" src="${stampURL(i.sid)}" alt="" style="left:${i.x}%;top:${i.y}%;width:${i.s}%;transform:translate(-50%,-50%) rotate(${i.r || 0}deg)">`).join('');
function addStamp(items, sid){ const it = {k: 's', sid, x: 50, y: 45, s: defaultSize(sid), r: 0}; items.push(it); return it; }

/* ---------- étagère : le titre de chaque tranche doit tenir et rester lisible ---------- */
const mctx = document.createElement('canvas').getContext('2d');
function fitSpine(title, w, h){
  const avail = h - 40, len = (t, f) => { mctx.font = `700 ${f}px 'Cormorant Garamond',serif`; return mctx.measureText(t).width; };
  let fs = clamp(Math.round(w * .42), 13, 22); while (fs > 12 && len(title, fs) > avail) fs--;
  let t = title; if (len(t, fs) > avail){ while (t.length > 1 && len(t + '…', fs) > avail) t = t.slice(0, -1); t = t.trimEnd() + '…'; }
  return {t, fs, len: Math.min(avail, Math.ceil(len(t, fs)) + 18)};
}
const lblFs = t => { const n = (t || '').length, w = Math.max(...(t || 'x').split(/\s+/).map(m => m.length)); return Math.round(clamp(Math.min(30 - Math.max(0, n - 10) * .45, 200 / Math.max(w, 1)), 16, 30)); };
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function spineDims(b){ return {w: Math.round(clamp(34 + b.pages.length * 2.2, 36, 64)), h: 148 + (hash(b.id) % 5) * 9}; }
function spineHTML(b){
  const {w, h} = spineDims(b), f = fitSpine(b.t, w, h);
  return `<button class="spine" data-open="${b.id}" title="${esc(b.t)}" style="width:${w}px;height:${h}px;${cover(b.c, b.x)}"><span class="lab" style="font-size:${f.fs}px;height:${f.len}px;line-height:${w - 14}px">${esc(f.t)}</span></button>`;
}

/* ---------- écrans ---------- */
function viewLib(){
  const W = Math.min(innerWidth, 560) - 28 - 12, rows = []; let row = [], used = 0;
  D.books.concat([{plus: 1, pages: [], id: '+'}]).forEach(b => { const w = (b.plus ? 40 : spineDims(b).w) + 3; if (used + w > W && row.length){ rows.push(row); row = []; used = 0; } row.push(b); used += w; });
  rows.push(row); while (rows.length < 3) rows.push([]);
  return `<div class="top">${window.ludoArtefact ? '' : '<a class="ludo-retour" href="../index.html">◀ Ludothèque</a>'}<span class="t">Ma bibliothèque</span><button class="ib" data-new="1">+ Nouveau</button></div>
  <div class="shelf">${rows.map((r, i) => `<div class="row">${r.length ? '' : i === rows.length - 1 ? '<span class="deco">🪴</span>' : ''}${r.map(b => b.plus ? '<button class="spine plus" data-new="1" title="Nouveau cahier">+</button>' : spineHTML(b)).join('')}</div>`).join('')}</div>
  <div class="hint">Touche un cahier pour le sortir de l'étagère, ou « + » pour en créer un nouveau.</div>`;
}
function viewCover(){
  const b = cur();
  return `<div class="top"><button class="ib" data-go="lib">‹ Étagère</button><span class="t" style="text-align:center">${esc(b.t)}</span></div>
  <div class="cover-screen"><button class="book cv" data-read="1" style="border:0;padding:0;${cover(b.c, b.x)}"><span class="sp"></span><span class="strap"></span><span class="lbl" style="font-size:${lblFs(b.t)}px">${esc(b.t)}</span>${staticItems(b.items)}</button>
  <div class="acts"><button class="btn go" data-read="1">Ouvrir le journal (${b.pages.length} page${b.pages.length > 1 ? 's' : ''})</button><button class="btn" data-editcover="1">🎨 Modifier la couverture</button><button class="btn danger" data-delbook="1">Supprimer ce cahier</button></div></div>`;
}
const swatch = (c, att, on) => `<button class="sw ${on ? 'on' : ''}" ${att}="${c}" style="background:${c}"></button>`;
const trayHTML = () => `<div class="strip" style="max-width:none;justify-content:flex-start">${allStamps().map(s => `<button class="stp" data-addst="${s.id}" title="Poser ce tampon"><img src="${stampURL(s.id)}" alt=""></button>`).join('')}<button class="mk" data-mkst="1">+ créer</button></div>`;
function viewEdit(){
  const e = S.draft;
  return `<div class="top"><button class="ib" data-go="${S.editing ? 'cover' : 'lib'}">‹ Retour</button><span class="t" style="text-align:center">${S.editing ? 'Modifier la couverture' : 'Nouveau cahier'}</span></div>
  <div class="edit"><div class="stage2" style="position:relative;display:flex;justify-content:center;width:100%"><div class="book cv" id="prev" style="${cover(e.c, e.x)}"><span class="sp"></span><span class="strap"></span><span class="lbl" id="plbl" style="font-size:${lblFs(e.t)}px">${esc(e.t || '…')}</span><div class="items"></div></div></div>
   <div class="panel"><label class="l">Titre</label><input type="text" id="ttl" value="${esc(e.t)}" maxlength="30" autocomplete="off">
    <label class="l">Couleur</label><div class="swrow">${COLORS.concat(D.custom).map(c => swatch(c, 'data-col', c === e.c)).join('')}<label class="cp" title="Choisir une couleur"><input type="color" id="cpcov" value="${e.c}"></label></div>
    <label class="l">Texture</label><div class="txrow">${TEXS.map(([k, l]) => `<button class="tx ${k === e.x ? 'on' : ''}" data-tex="${k}" style="${cover(e.c, k)}">${l}</button>`).join('')}</div>
    <label class="l">Tampons — touche pour poser, glisse pour placer, ↻ pour tourner</label>${trayHTML()}</div>
   <button class="btn go" style="width:100%;max-width:420px" data-ranger="1">${S.editing ? 'Enregistrer' : 'Ranger dans la bibliothèque'}</button></div>`;
}
function viewPage(){
  const b = cur(), n = b.pages.length, pg = b.pages[S.pg];
  const write = S.mode === 'write', stampM = S.mode === 'stamp';
  const sizes = m => SIZES[m].map((w, i) => `<button class="sz ${S.pw === i ? 'on' : ''}" data-pw="${i}" title="${['Fin', 'Moyen', 'Gros'][i]}"><i style="width:${Math.min(22, w + 2)}px;height:${Math.min(22, w + 2)}px"></i></button>`).join('');
  const tips = S.mode === 'pen' ? TIPS.map(([k, l]) => `<button class="tip ${S.tip === k ? 'on' : ''}" data-tip="${k}">${l}</button>`).join('') + '<span class="sep"></span>' : '';
  const colRow = (att, id) => (att === 'data-pc' ? `<div class="sub">${tips}${sizes(S.mode === 'marker' ? 'm' : S.tip)}</div>` : '') + `<div class="sub">${INKS.concat(D.custom).map(c => `<button class="sw ${c === S.pc && att === 'data-pc' ? 'on' : ''}" ${att}="${c}" style="background:${c}"></button>`).join('')}<label class="cp" title="Choisir une couleur"><input type="color" id="${id}" value="${/^#[0-9a-f]{6}$/i.test(S.pc) ? S.pc : '#000000'}"></label></div>`;
  const fmt = `<div class="sub fmt"><button data-fmt="bold" title="Gras"><b>G</b></button><button data-fmt="italic" title="Italique"><i>I</i></button><button data-fmt="underline" title="Souligné"><u>S</u></button><button data-fmt="strikeThrough" title="Barré"><s>B</s></button><button data-fs="-1" title="Plus petit">A−</button><button data-fs="1" title="Plus grand">A+</button><button data-subfont="1" title="Police">Aa</button><button data-addtxt="1" title="Zone de texte déplaçable">T＋</button><button data-expert="1" class="${pg.expert ? 'on' : ''}" title="Mode expert (Markdown)">&lt;/&gt;</button></div>`;
  let sub;
  if (S.sub === 'paper') sub = `<div class="sub"><button class="mk" data-today="1">📅 Date du jour</button><button class="mk" data-png="1">🖼 Enregistrer en image</button></div><div class="sub">${PAPERS.map(([k, l]) => `<button class="pp ${pg.paper === k ? 'on' : ''}" data-paper="${k}" style="${paperCSS(k)}">${l}</button>`).join('')}<button class="mk" data-delpage="1">🗑 Page</button></div>`;
  else if (S.sub === 'font') sub = `<div class="sub">${FONTS.map(f => `<button class="fch ${pg.font === f[0] ? 'on' : ''}" data-font="${f[0]}" style="font-family:${f[2]}">${f[1]}</button>`).join('')}</div>`;
  else if (stampM) sub = trayHTML();
  else if (write) sub = pg.expert ? `<div class="sub fmt"><button data-fs="-1">A−</button><button data-fs="1">A+</button><button data-subfont="1">Aa</button><button data-mdview="1" style="width:auto;padding:0 12px">${S.mdview ? '✎ Source' : '👁 Aperçu'}</button><button data-expert="1" class="on" title="Quitter le mode expert">&lt;/&gt;</button></div><div class="mdhelp"># Titre &nbsp; **gras** &nbsp; *italique* &nbsp; __souligné__ &nbsp; ~~barré~~ &nbsp; - liste &nbsp; &gt; citation</div>` : fmt + colRow('data-tc', 'cpkt');
  else if (S.mode === 'eraser') sub = `<div class="sub">${sizes('e')}</div><div class="sub" style="font-size:13px;opacity:.7">La gomme efface le dessin, pas le texte.</div>`;
  else sub = colRow('data-pc', 'cpk');
  const txtEl = pg.expert ? (S.mdview ? `<div class="txt mdv">${mdToHtml(pg.md)}</div>` : `<textarea class="mdta" spellcheck="false">${esc(pg.md)}</textarea>`) : `<div class="txt ${pg.paper}" contenteditable="true" spellcheck="false">${clean(pg.html)}</div>`;
  return `<div class="top"><button class="ib" data-go="cover">‹</button><span class="t">${esc(b.t)}</span><button class="ib" data-editcover="1">🎨</button></div>
  <div class="stage"><div class="sheetbox"><div class="sheet ${write || stampM ? 'nodraw' : 'drawing'}${stampM ? ' stampm' : ''}" style="${paperCSS(pg.paper)};--pf:${fontCSS(pg.font)};--fs:${pg.fs}px;--lh:${lineH(pg)}">${txtEl}<div class="items"></div><div class="folio">${pg.d ? new Date(pg.d).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long'}) + ' · ' : ''}${S.pg + 1}</div></div><div class="edge"></div><div class="swz l"></div><div class="swz r"></div></div></div>
  <div class="pg"><button data-pg="-1" title="Page précédente">‹</button><button class="pgn" data-toc="1" title="Sommaire">▦ ${S.pg + 1} / ${n}</button><button data-pg="1" title="Page suivante">›</button><button data-add="1" title="Ajouter une page">＋ page</button><button data-subpaper="1" class="${S.sub === 'paper' ? 'on' : ''}" title="Papier, date, image, supprimer">📄</button><button data-undo="1" title="Annuler" ${H.back.length || H.t ? '' : 'disabled'}>↶</button><button data-redo="1" title="Refaire" ${H.fwd.length ? '' : 'disabled'}>↷</button></div>
  <div class="bar"><div class="tools">${[['write', '⌨', 'Écrire'], ['pen', (TIPS.find(t => t[0] === S.tip) || TIPS[0])[2], (TIPS.find(t => t[0] === S.tip) || TIPS[0])[1]], ['marker', '🖍️', 'Surligner'], ['eraser', '🧽', 'Gomme'], ['stamp', '🔖', 'Tampons']].map(([k, i, l]) => `<button class="${k === S.mode && !S.sub ? 'on' : ''}" data-mode="${k}"><span class="ic">${i}${k === 'pen' || k === 'marker' ? `<i class="dot" style="background:${esc(S.pc)}"></i>` : ''}</span>${l}</button>`).join('')}</div>${sub}</div>`;
}
function fit(){
  const st = $('.stage'), box = $('.sheetbox'); if (!st || !box) return;
  const s = Math.min((st.clientWidth - 24) / PW, (st.clientHeight - 8) / PH); S.scale = s;
  box.style.width = PW * s + 'px'; box.style.height = PH * s + 'px'; $('.sheet').style.transform = `scale(${s})`;
}
let rzT = 0, rzW = innerWidth;
addEventListener('resize', () => { if (S.scr === 'page') fit(); else if (S.scr === 'lib' && innerWidth !== rzW){ clearTimeout(rzT); rzT = setTimeout(() => { rzW = innerWidth; render(); }, 150); } });

/* ---------- dessin à main levée (traits vectoriels : petits à sauvegarder, nets à toutes les tailles) ---------- */
let CV = null;
const grain = {};
function pencil(g, c){   // motif granuleux de la couleur du crayon
  if (!grain[c]){ const t = document.createElement('canvas'); t.width = t.height = 48; const x = t.getContext('2d'); let r = 7;
    for (let i = 0; i < 48 * 48; i++){ r = (r * 16807) % 2147483647; const a = (r % 1000) / 1000; if (a < .72){ x.globalAlpha = .35 + a * .85; x.fillStyle = c; x.fillRect(i % 48, (i / 48) | 0, 1, 1); } }
    grain[c] = t; }
  return g.createPattern(grain[c], 'repeat');
}
function drawStroke(g, s){
  const p = s.p; g.globalCompositeOperation = s.m === 'e' ? 'destination-out' : 'source-over'; g.globalAlpha = s.m === 'm' ? .35 : s.m === 'c' ? .9 : 1;
  g.strokeStyle = g.fillStyle = s.m === 'c' ? pencil(g, s.c || '#000') : s.c || '#000'; g.lineWidth = s.w; g.lineCap = g.lineJoin = 'round';
  g.shadowBlur = s.m === 'f' ? s.w * .35 : 0; g.shadowColor = s.m === 'f' ? s.c : 'transparent';
  if (p.length < 4){ g.beginPath(); g.arc(p[0], p[1], s.w / 2, 0, 7); g.fill(); return; }
  g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length - 2; i += 2) g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
  g.lineTo(p[p.length - 2], p[p.length - 1]); g.stroke(); g.shadowBlur = 0;
}
function replay(){ const {g, cv} = CV; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.restore(); cur().pages[S.pg].strokes.forEach(s => drawStroke(g, s)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
function setupCanvas(){
  const sheet = $('.sheet'), pg = cur().pages[S.pg], cv = document.createElement('canvas'), k = clamp((devicePixelRatio || 1) * (S.scale || 1), 1, 3);
  cv.width = Math.round(PW * k); cv.height = Math.round(PH * k); sheet.insertBefore(cv, $('.items'));
  const g = cv.getContext('2d'); g.scale(k, k); CV = {cv, g}; replay();
  let st = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * PW * 10) / 10, Math.round((e.clientY - r.top) / r.height * PH * 10) / 10]; };
  cv.onpointerdown = e => { if (e.button || !e.isPrimary || st) return; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e), m = S.mode === 'marker' ? 'm' : S.mode === 'eraser' ? 'e' : S.tip;
    st = {m, c: m === 'e' ? '#000' : S.pc, w: SIZES[m][S.pw], p: [x, y]}; drawStroke(g, st); };
  cv.onpointermove = e => { if (!st || !e.isPrimary) return; const [x, y] = pos(e), n = st.p.length; if (Math.hypot(x - st.p[n - 2], y - st.p[n - 1]) < 1.5) return;
    st.p.push(x, y); const seg = {m: st.m, c: st.c, w: st.w, p: st.p.slice(-4)}; if (seg.p.length === 4) drawStroke(g, seg); };
  cv.onpointerup = cv.onpointercancel = e => { if (!st || !e.isPrimary) return; pg.strokes.push(st); const wasM = /[mcf]/.test(st.m); st = null; if (wasM) replay(); touch(cur()); histCommit(); };
}

/* ---------- atelier de tampons ---------- */
function viewStamp(){
  const e = S.ed, own = e.id && !stampOf(e.id).built;
  return `<div class="top"><button class="ib" data-back="1">‹ Retour</button><span class="t" style="text-align:center">Atelier de tampons</span><button class="ib" data-edundo="1" title="Annuler">↶</button></div>
  <div class="sedwrap"><canvas id="sed" width="640" height="640"></canvas>
   <div class="edrow">${[['pen', '✏ Crayon'], ['eraser', '⌫ Gomme'], ['fill', '🪣 Pot']].map(([k, l]) => `<button class="${e.tool === k ? 'on' : ''}" data-edtool="${k}">${l}</button>`).join('')}<button class="${e.sym ? 'on' : ''}" data-edsym="1">⟷ Miroir</button></div>
   <div class="pal">${PAL.concat(D.custom).map(c => `<button class="sw ${c === e.col && e.tool !== 'eraser' ? 'on' : ''}" data-edcol="${c}" style="background:${c}"></button>`).join('')}<label class="cp" style="width:100%;aspect-ratio:1;height:auto;border-radius:8px"><input type="color" id="cped" value="${e.col}"></label></div>
   <div class="edrow"><button class="${e.n === 16 ? 'on' : ''}" data-edsize="16">16 × 16</button><button class="${e.n === 32 ? 'on' : ''}" data-edsize="32">32 × 32</button><button data-edclear="1">Effacer</button><div class="prevs"><img id="pv" alt="Aperçu rogné"></div></div>
   <button class="btn go" data-edsave="1" style="width:100%;max-width:340px">${own ? 'Enregistrer les changements' : 'Terminer le tampon'}</button>
   <div class="edrow" style="font-size:12px;opacity:.7;justify-content:center">Le tampon est rogné au plus près de ton dessin.</div>
   <div class="strip">${allStamps().map(s => `<button class="stp" data-edload="${s.id}" style="${s.id === e.id ? 'border-color:#3d5afe' : ''}"><img src="${stampURL(s.id)}" alt=""></button>`).join('')}<button class="mk" data-ednew="1">+ nouveau</button></div>
   ${own ? '<button class="btn danger" data-eddel="1" style="max-width:340px;width:100%">Supprimer ce tampon</button>' : ''}</div>`;
}
function newEd(n = 16, keep){ S.ed = Object.assign({n, g: gen(n, () => ''), col: '#e0475b', tool: 'pen', sym: false, id: null, hist: []}, keep || {}); S.ed.n = n; }
function setupEd(){
  const e = S.ed, cv = $('#sed'), x = cv.getContext('2d');
  const paint = () => { const c = 640 / e.n; x.clearRect(0, 0, 640, 640);
    for (let j = 0; j < e.n; j++) for (let i = 0; i < e.n; i++){ x.fillStyle = (i + j) % 2 ? '#e9e9ef' : '#fff'; x.fillRect(i * c, j * c, c, c); const v = e.g[j * e.n + i]; if (v){ x.fillStyle = v; x.fillRect(i * c, j * c, c, c); } }
    [[1, '#0000001c', 1], [4, '#00000033', 1], [e.n / 2, '#3d5afe66', 2]].forEach(([q, col, lw]) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); for (let k = 0; k <= e.n; k += q){ x.moveTo(k * c, 0); x.lineTo(k * c, 640); x.moveTo(0, k * c); x.lineTo(640, k * c); } x.stroke(); });
    const p = packStamp(e.n, e.g), pv = $('#pv'); if (p){ const c2 = document.createElement('canvas'); c2.width = p.w; c2.height = p.h; const y = c2.getContext('2d'); unpack(p).forEach((v, k) => { if (v){ y.fillStyle = v; y.fillRect(k % p.w, (k / p.w) | 0, 1, 1); } }); pv.src = c2.toDataURL(); pv.style.width = Math.min(64, p.w * 3) + 'px'; pv.style.height = 'auto'; pv.hidden = false; } else pv.hidden = true; };
  const set = (i, j) => { if (i < 0 || j < 0 || i >= e.n || j >= e.n) return; const v = e.tool === 'eraser' ? '' : e.col; e.g[j * e.n + i] = v; if (e.sym) e.g[j * e.n + (e.n - 1 - i)] = v; };
  const fill = (i, j) => { const t = e.g[j * e.n + i]; if (t === e.col) return; const st = [[i, j]]; while (st.length){ const [a, b] = st.pop(); if (a < 0 || b < 0 || a >= e.n || b >= e.n || e.g[b * e.n + a] !== t) continue; e.g[b * e.n + a] = e.col; st.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } };
  const cell = ev => { const q = cv.getBoundingClientRect(); return [Math.floor((ev.clientX - q.left) / q.width * e.n), Math.floor((ev.clientY - q.top) / q.height * e.n)]; };
  let down = false, last;
  cv.onpointerdown = ev => { down = true; cv.setPointerCapture(ev.pointerId); e.hist.push(e.g.slice()); if (e.hist.length > 40) e.hist.shift(); const [i, j] = cell(ev); last = [i, j]; if (e.tool === 'fill') fill(i, j); else set(i, j); paint(); };
  cv.onpointermove = ev => { if (!down || e.tool === 'fill') return; const [i, j] = cell(ev); const [a, b] = last, s = Math.max(Math.abs(i - a), Math.abs(j - b), 1); for (let k = 1; k <= s; k++) set(Math.round(a + (i - a) * k / s), Math.round(b + (j - b) * k / s)); last = [i, j]; paint(); };
  cv.onpointerup = cv.onpointercancel = () => { down = false; };
  S.edPaint = paint; paint();
}

/* ---------- affichage ---------- */
function viewToc(){
  const b = cur(), day = t => new Date(t).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'});
  const tbs = its => its.filter(i => i.k === 't').map(i => `<div class="cst ctb" style="left:${i.x}%;top:${i.y}%">${esc(i.t)}</div>`).join('');
  return `<div class="top"><button class="ib" data-go="page">‹</button><span class="t">Sommaire · ${esc(b.t)}</span></div>
  <div class="toc">${b.pages.map((p, i) => `<button class="th ${i === S.pg ? 'on' : ''}" data-goto="${i}"><div class="wrap"><div class="sheet" style="${paperCSS(p.paper)};--pf:${fontCSS(p.font)};--fs:${p.fs}px;--lh:${lineH(p)}"><div class="txt ${p.paper}">${p.expert ? mdToHtml(p.md) : clean(p.html)}</div><canvas data-i="${i}" width="240" height="347"></canvas>${staticItems(p.items)}${tbs(p.items)}</div></div><span>${i + 1}${p.d ? ' · ' + day(p.d) : ''}</span></button>`).join('')}
  <button class="th plus" data-add="1"><div class="wrap">+</div><span>Nouvelle page</span></button></div>`;
}
function drawThumbs(){
  const b = cur(); $$('.th .wrap').forEach(w => w.style.setProperty('--k', w.clientWidth / PW));
  $$('.th canvas').forEach(cv => { const g = cv.getContext('2d'); g.scale(cv.width / PW, cv.height / PH); b.pages[+cv.dataset.i].strokes.forEach(s => drawStroke(g, s)); });
  const on = $('.th.on'); if (on) on.scrollIntoView({block: 'center'});
}

/* ---------- page enregistrée en image (PNG) : papier, texte, dessin et tampons redessinés sur un canvas ---------- */
function drawPaper(g, m){
  const ln = '#9db6d6'; g.fillStyle = '#fbf3df'; g.fillRect(0, 0, PW, PH);
  if (m === 'vieux'){ g.save(); g.translate(PW / 2, PH / 2); g.scale(1, PH / PW); const gr = g.createRadialGradient(0, 0, 0, 0, 0, PW / 2 * Math.SQRT2); gr.addColorStop(.45, '#f3e3bd'); gr.addColorStop(1, '#d8b77a'); g.fillStyle = gr; g.fillRect(-PW / 2, -PW / 2, PW, PW); g.restore();
    let r = 3; g.fillStyle = '#7a5a2a'; for (let i = 0; i < 900; i++){ r = (r * 16807) % 2147483647; const x = r % PW; r = (r * 16807) % 2147483647; g.globalAlpha = .05 + (r % 7) / 100; g.fillRect(x, r % PH, 1.4, 1.4); } g.globalAlpha = 1; }
  g.fillStyle = ln;
  if (m === 'ligne' || m === 'marge') for (let y = 13; y < PH; y += 28) g.fillRect(0, y, PW, 1);
  if (m === 'marge'){ g.fillStyle = '#e0746a'; g.fillRect(52, 0, 2, PH); }
  if (m === 'carreaux'){ for (let k = 23; k < PH; k += 24){ g.fillRect(0, k, PW, 1); if (k < PW) g.fillRect(k, 0, 1, PH); } }
  if (m === 'points') for (let y = -1; y < PH; y += 22) for (let x = -1; x < PW; x += 22){ g.beginPath(); g.arc(x, y, 1.4, 0, 7); g.fill(); }
}
function drawTexts(g, root, sr, sc){
  const rg = document.createRange(), wk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = wk.nextNode())){
    const el = n.parentElement, cs = getComputedStyle(el), fs = parseFloat(cs.fontSize); let deco = '';
    for (let e = el; e; e = e.parentElement){ deco += getComputedStyle(e).textDecorationLine; if (e === root) break; }
    g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.fillStyle = cs.color; g.textBaseline = 'alphabetic';
    const mt = g.measureText('Hg'), asc = mt.fontBoundingBoxAscent || fs * .8;
    const piece = (t, r) => { const x = (r.left - sr.left) / sc, base = (r.top - sr.top) / sc + asc, w = r.width / sc; g.fillText(t, x, base);
      if (deco.includes('underline')) g.fillRect(x, base + fs * .12, w, Math.max(1, fs / 15)); if (deco.includes('line-through')) g.fillRect(x, base - fs * .28, w, Math.max(1, fs / 15)); };
    const re = /\S+/g, txt = n.textContent; let m;
    while ((m = re.exec(txt))){ rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const rs = rg.getClientRects();
      if (rs.length === 1) piece(m[0], rs[0]);
      else for (let i = 0; i < m[0].length; i++){ rg.setStart(n, m.index + i); rg.setEnd(n, m.index + i + 1); const r = rg.getClientRects()[0]; if (r) piece(m[0][i], r); } }
  }
}
async function exportPNG(){
  flush(); const b = cur(), pg = b.pages[S.pg], sheet = $('.sheet'); if (!sheet) return;
  const K = 3, c = document.createElement('canvas'); c.width = PW * K; c.height = PH * K; const g = c.getContext('2d'); g.scale(K, K);
  drawPaper(g, pg.paper);
  const sr = sheet.getBoundingClientRect(), sc = sr.width / PW; let tx = sheet.querySelector('.txt'), tmp = null;
  if (!tx){ tmp = document.createElement('div'); tmp.className = 'txt mdv'; tmp.innerHTML = mdToHtml(pg.md); sheet.appendChild(tmp); tx = tmp; }
  drawTexts(g, tx, sr, sc); if (tmp) tmp.remove();
  const L = document.createElement('canvas'); L.width = c.width; L.height = c.height; const lg = L.getContext('2d'); lg.scale(K, K); pg.strokes.forEach(s => drawStroke(lg, s)); g.drawImage(L, 0, 0, PW, PH);
  g.imageSmoothingEnabled = false;
  for (const it of pg.items.filter(i => i.k === 's')){ const im = new Image(); im.src = stampURL(it.sid); try { await im.decode(); } catch(e){ continue; }
    const w = it.s / 100 * PW, h = w * im.height / im.width; g.save(); g.translate(it.x / 100 * PW, it.y / 100 * PH); g.rotate((it.r || 0) * Math.PI / 180); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
  $$('.sheet .tbe').forEach(t => drawTexts(g, t, sr, sc));
  g.font = '500 11px Outfit'; g.fillStyle = '#2b254088'; g.textAlign = 'right'; g.fillText((pg.d ? new Date(pg.d).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long'}) + ' · ' : '') + (S.pg + 1), PW - 14, PH - 10);
  const name = `${(b.t || 'Journal').replace(/[\\/:*?"<>|]/g, '')} - page ${S.pg + 1}.png`;
  c.toBlob(async bl => {
    if (!bl){ toast("L'image n'a pas pu être faite."); return; }
    const f = new File([bl], name, {type: 'image/png'});
    if (navigator.canShare && navigator.canShare({files: [f]})){ try { await navigator.share({files: [f], title: b.t}); return; } catch(e){ if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); toast('Image enregistrée');
  }, 'image/png');
}
const VIEWS = {lib: viewLib, cover: viewCover, edit: viewEdit, page: viewPage, stamp: viewStamp, toc: viewToc};
const pageCfg = () => ({bar: () => $('.stage'), change: () => touch(cur())});
const coverCfg = () => ({bar: () => $('.edit .stage2'), change: () => {}});
function snapshot(){
  const box = $('.sheetbox'); if (!box) return null; const c = box.cloneNode(true), cv = box.querySelector('canvas'), cc = c.querySelector('canvas');
  if (cc){ cc.width = cv.width; cc.height = cv.height; cc.getContext('2d').drawImage(cv, 0, 0); }
  c.querySelectorAll('[contenteditable]').forEach(e => e.removeAttribute('contenteditable')); c.querySelectorAll('.selbar,.rot,.hd,.swz').forEach(e => e.remove());
  return {el: c, left: box.offsetLeft, top: box.offsetTop};
}
function render(flip){
  flush(); histCommit(); histSync(); const snap = flip ? snapshot() : null; SEL = null;
  DOMPG = S.scr === 'page' ? cur().pages[S.pg] : null;
  $('#app').innerHTML = VIEWS[S.scr]();
  if (S.scr === 'page'){ fit(); alignLines(); setupCanvas(); mountItems($('.sheet .items'), cur().pages[S.pg].items, pageCfg()); }
  else if (S.scr === 'edit') mountItems($('#prev .items'), S.draft.items, coverCfg());
  else if (S.scr === 'stamp') setupEd();
  else if (S.scr === 'toc') drawThumbs();
  if (S.pending){ const id = S.pending; S.pending = null; putStamp(id); }
  if (snap){ const st = $('.stage'); snap.el.classList.add('flipov', flip); snap.el.style.position = 'absolute'; snap.el.style.left = snap.left + 'px'; snap.el.style.top = snap.top + 'px'; st.appendChild(snap.el); snap.el.onanimationend = ev => { if (ev.target === snap.el) snap.el.remove(); }; }
}
function putStamp(id){   // pose un tampon sur la page ou la couverture en cours, et le sélectionne
  const page = S.scr === 'page', items = page ? cur().pages[S.pg].items : S.draft.items, layer = page ? $('.sheet .items') : $('#prev .items'), cfg = page ? pageCfg() : coverCfg();
  addStamp(items, id); mountItems(layer, items, cfg); const el = layer.lastChild; select(el, items[items.length - 1], items, cfg); cfg.change();
}
function turn(dir){ const b = cur(), np = clamp(S.pg + dir, 0, b.pages.length - 1); if (np === S.pg) return; S.pg = np; b.last = np; render(dir > 0 ? 'F' : 'B'); }
document.addEventListener('pointerdown', e => { const z = e.target.closest && e.target.closest('.swz'); if (!z) return; e.preventDefault(); const x0 = e.clientX; z.setPointerCapture(e.pointerId);
  z.onpointerup = ev => { z.onpointerup = null; const dx = ev.clientX - x0; if (Math.abs(dx) > 30) turn(dx < 0 ? 1 : -1); }; });
const go = scr => { S.scr = scr; S.sub = null; render(); arm(); };
/* bouton « retour » du téléphone : on remonte d'un écran au lieu de quitter le journal */
let armed = false;
function arm(){ if (S.scr !== 'lib' && !armed){ history.pushState({journal: 1}, ''); armed = true; } }
addEventListener('popstate', () => { armed = false; if (!$('#modal').hidden){ $('#modal').hidden = true; arm(); return; }
  const up = {page: 'cover', toc: 'page', cover: 'lib', edit: S.editing ? 'cover' : 'lib'}[S.scr];
  if (S.scr === 'stamp'){ S.pending = null; S.stampDone = null; go(S.from || 'lib'); } else if (up){ keepTitle(); go(up); } else history.back(); });
function keepTitle(){ const i = $('#ttl'); if (i) S.draft.t = i.value; }
function addCustom(v){ if (!PAL.includes(v) && !COLORS.includes(v) && !INKS.includes(v) && !D.custom.includes(v)){ D.custom.unshift(v); D.custom = D.custom.slice(0, 4); save(); } }

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, b = cur();
  if (d.sel){ selAction(d.sel); return; }
  if (d.go){ go(d.go); return; }
  if (d.open){ S.b = d.open; S.pg = 0; go('cover'); return; }
  if (d.new){ S.editing = false; S.draft = {t: 'Nouveau cahier', c: COLORS[(D.books.length * 3 + 1) % 10], x: 'cuir', items: []}; go('edit'); return; }
  if (d.read){ S.pg = clamp(b.last || 0, 0, b.pages.length - 1); go('page'); return; }
  if (d.editcover){ flush(); S.editing = true; S.draft = {t: b.t, c: b.c, x: b.x, items: JSON.parse(JSON.stringify(b.items))}; go('edit'); return; }
  if (d.delbook){ ask(`Supprimer « ${esc(b.t)} » et toutes ses pages ? Ça ne peut pas s'annuler.`, 'Supprimer', () => { D.books = D.books.filter(x => x !== b); save(true); S.b = null; go('lib'); }, true); return; }
  if (d.col){ keepTitle(); S.draft.c = d.col; render(); return; }
  if (d.tex){ keepTitle(); S.draft.x = d.tex; render(); return; }
  if (d.ranger){ keepTitle(); const q = S.draft, o = {t: (q.t || '').trim() || 'Sans titre', c: q.c, x: q.x, items: q.items};
    if (S.editing){ Object.assign(b, o); touch(b); toast('Couverture enregistrée'); go('cover'); }
    else { const nb = newBook(o.t, o.c, o.x); nb.items = o.items; D.books.push(nb); save(true); toast('Cahier rangé sur l\'étagère'); go('lib'); }
    return; }
  if (d.mode){ flush(); S.mode = d.mode; S.sub = null; render(); return; }
  if (d.pc){ S.pc = d.pc; render(); return; }
  if (d.subpaper){ S.sub = S.sub === 'paper' ? null : 'paper'; render(); return; }
  if (d.paper){ b.pages[S.pg].paper = d.paper; touch(b); render(); return; }
  if (d.pg){ turn(+d.pg); return; }
  if (d.add){ flush(); const like = b.pages[S.pg] || b.pages[b.pages.length - 1], fromPage = S.scr === 'page'; b.pages.push(newPage(like.paper, like)); touch(b); histCommit(); S.pg = b.pages.length - 1; b.last = S.pg; S.scr = 'page'; S.sub = null; render(fromPage ? 'F' : undefined); toast('Page ajoutée'); return; }
  if (d.toc){ go('toc'); return; }
  if (d.goto){ S.pg = +d.goto; b.last = S.pg; go('page'); return; }
  if (d.redo){ undo(1); return; }
  if (d.tip){ S.tip = d.tip; render(); return; }
  if (d.pw){ S.pw = +d.pw; render(); return; }
  if (d.png){ exportPNG(); return; }
  if (d.today){ flush(); DOMPG = null; const p = b.pages[S.pg], t = new Date().toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'}), T = t[0].toUpperCase() + t.slice(1);
    if (p.expert) p.md = '## ' + T + '\n' + p.md; else p.html = `<div><b>${T}</b></div>` + p.html; S.sub = null; touch(b); histCommit(); render(); return; }
  if (d.delpage){ ask(b.pages.length > 1 ? 'Supprimer cette page ?' : 'C\'est la seule page : on la vide ?', 'Supprimer', () => { if (b.pages.length > 1){ b.pages.splice(S.pg, 1); S.pg = Math.min(S.pg, b.pages.length - 1); } else b.pages[0] = newPage(b.pages[0].paper); b.last = S.pg; S.sub = null; touch(b); render(); }, true); return; }
  if (d.undo){ undo(-1); return; }
  if (d.addst){ if (S.scr === 'page' || S.scr === 'edit'){ putStamp(d.addst); } return; }
  if (d.addtxt){ const it = {k: 't', x: 25, y: 30, t: 'Mon texte'}; b.pages[S.pg].items.push(it); touch(b); mountItems($('.sheet .items'), b.pages[S.pg].items, pageCfg()); const l = $('.sheet .items'); select(l.lastChild, it, b.pages[S.pg].items, pageCfg()); l.lastChild.querySelector('.tbe').focus(); return; }
  if (d.mkst){ keepTitle(); S.from = S.scr; newEd(16); go('stamp'); return; }
  if (d.back){ S.pending = S.stampDone || null; S.stampDone = null; go(S.from || 'lib'); return; }
  if (d.fmt){ document.execCommand('styleWithCSS', false, false); document.execCommand(d.fmt); fmtSave(); return; }
  if (d.tc){ S.pc = d.tc; document.execCommand('styleWithCSS', false, true); document.execCommand('foreColor', false, d.tc); fmtSave(); return; }
  if (d.fs){ const p = b.pages[S.pg]; p.fs = clamp(p.fs + 2 * +d.fs, 14, 40); touch(b); render(); return; }
  if (d.subfont){ S.sub = S.sub === 'font' ? null : 'font'; render(); return; }
  if (d.font){ b.pages[S.pg].font = d.font; S.sub = null; touch(b); render(); return; }
  if (d.expert){ flush(); const p = b.pages[S.pg]; if (!p.expert){ p.md = htmlToMd(p.html); p.expert = true; S.mdview = false; toast('Mode expert : écris en Markdown'); } else { p.html = mdToHtml(p.md); p.expert = false; } touch(b); render(); return; }
  if (d.mdview){ flush(); S.mdview = !S.mdview; render(); return; }
  const ed = S.ed;
  if (d.edtool){ ed.tool = d.edtool; render(); return; }
  if (d.edsym){ ed.sym = !ed.sym; render(); return; }
  if (d.edcol){ ed.col = d.edcol; if (ed.tool === 'eraser') ed.tool = 'pen'; render(); return; }
  if (d.edsize){ newEd(+d.edsize, {col: ed.col, sym: ed.sym}); render(); return; }
  if (d.edclear){ ed.hist.push(ed.g.slice()); ed.g = gen(ed.n, () => ''); render(); return; }
  if (d.edundo){ if (ed.hist.length){ ed.g = ed.hist.pop(); S.edPaint(); } return; }
  if (d.ednew){ newEd(16, {col: ed.col, sym: ed.sym}); render(); return; }
  if (d.edload){ const s = stampOf(d.edload), n = s.w > 16 || s.h > 16 ? 32 : 16, g = gen(n, () => ''), px = unpack(s), ox = (n - s.w) >> 1, oy = (n - s.h) >> 1;
    px.forEach((v, k) => { g[(oy + ((k / s.w) | 0)) * n + ox + (k % s.w)] = v; }); newEd(n, {col: ed.col, sym: false, id: s.built ? null : s.id}); S.ed.g = g; render(); return; }
  if (d.edsave){ const p = packStamp(ed.n, ed.g); if (!p){ toast('Dessine quelque chose avant de terminer !'); return; }
    if (ed.id && stampOf(ed.id) && !stampOf(ed.id).built){ Object.assign(stampOf(ed.id), p); delete urlCache[ed.id]; S.stampDone = ed.id; toast('Tampon mis à jour'); }
    else { const s = Object.assign({id: 'u' + uid()}, p); D.stamps.unshift(s); S.stampDone = s.id; toast('Tampon ajouté à tes tampons'); }
    save(true); S.pending = S.from && S.from !== 'lib' ? S.stampDone : null; S.stampDone = null; go(S.from || 'lib'); return; }
  if (d.eddel){ ask('Supprimer ce tampon de ta collection ? (Les tampons déjà posés disparaîtront.)', 'Supprimer', () => { D.stamps = D.stamps.filter(s => s.id !== ed.id); D.books.forEach(bk => { bk.items = bk.items.filter(i => i.sid !== ed.id); bk.pages.forEach(p => p.items = p.items.filter(i => i.sid !== ed.id)); }); save(true); newEd(16); render(); }, true); return; }
});
document.addEventListener('paste', e => { if (!e.target.closest || !e.target.closest('.txt,.tbe')) return; e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });
document.addEventListener('pointerdown', e => { if (e.target.closest('[data-fmt],[data-tc],[data-fs]')) e.preventDefault(); });
let TSEL = null;
document.addEventListener('selectionchange', () => { const q = getSelection(), t = $('.txt'); if (t && q.rangeCount && t.contains(q.anchorNode)) TSEL = q.getRangeAt(0).cloneRange(); });
function fmtSave(){ flush(); touch(cur()); }
document.addEventListener('input', e => {
  const id = e.target.id, v = e.target.value;
  if (id === 'ttl'){ S.draft.t = v; const l = $('#plbl'); if (l){ l.textContent = v || '…'; l.style.fontSize = lblFs(v) + 'px'; } }
  else if (id === 'cpk') S.pc = v;
  else if (id === 'cpkt'){ const tx = $('.txt'); if (tx){ tx.focus(); if (TSEL){ const q = getSelection(); q.removeAllRanges(); q.addRange(TSEL); } document.execCommand('styleWithCSS', false, true); document.execCommand('foreColor', false, v); fmtSave(); } }
  else if (id === 'cped') S.ed.col = v;
  else if (id === 'cpcov') S.draft.c = v;
  else if (e.target.classList && (e.target.classList.contains('txt') || e.target.classList.contains('mdta'))){ fmtSave(); }
});
document.addEventListener('change', e => { const id = e.target.id, v = e.target.value;
  if (['cpk', 'cpkt', 'cped', 'cpcov'].includes(id)){ addCustom(v); if (id === 'cpk') S.pc = v; if (id === 'cped' && S.ed.tool === 'eraser') S.ed.tool = 'pen'; if (id === 'cpcov'){ keepTitle(); S.draft.c = v; } render(); } });

render();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (S.scr === 'lib') render(); else alignLines(); });
if (document.fonts) document.fonts.addEventListener('loadingdone', () => alignLines());
window.Journal = {D: () => D, S, render};
})();
