/* Bonshommes de neige : rouler la neige, attraper la boule, la poser sur une plus grosse.
   Un seul canvas plein écran, vu de côté ; cahier des charges : specs/bonhommes-de-neige.md. window.Neige pour les tests. */
(() => {
'use strict';
const DES = window.NeigeDessins; // dessins.js
const cv = document.getElementById('c'), aide = document.getElementById('aide');
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tactile = matchMedia('(pointer: coarse)').matches;
const PAS = 2, TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.max(a, Math.min(b, v));
let g = cv.getContext('2d'), W, H, D, T = 0; // g change le temps de dessiner les vignettes de la garde-robe

/* Couleurs de la neige : base, ombre, lumière */
const TEINTE = { neige: '#f4eef6', ombre: '#b3aed8', clair: '#fff6ea', flocon: '#fffaf4', bois: '#5b3a35', charbon: '#2a2440' };
/* M : la scène. ents = boules et bonshommes, neige = épaisseur par colonne de 2 px, etape = où en est l'aide */
const M = { st: TEINTE, ents: [], grains: [], flocons: [], neige: null, fond: null, etape: 0, ech: 1, chutes: [], garde: [], decors: [] };

/* ---------- Sauvegardes ----------
   neige.v1 = { total, grand, tenues, vus, secrets, lune, ciel, noels, lutin, habille } (records, tenues gagnées, souvenirs ; transférés) ; neige.scene = la scène, en proportion de l'écran ; neige.son = false si coupé */
const lire = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const score = Object.assign({ total: 0, grand: 0 }, lire('neige.v1', {}));
if (!Array.isArray(score.tenues)) score.tenues = [];
if (!score.vus || typeof score.vus !== 'object') score.vus = {};
if (!score.secrets || typeof score.secrets !== 'object') score.secrets = {};
const rond = v => Math.round(v * 1e4) / 1e4;
function sauver() {
  const l = M.ents.filter(e => e.etat !== 'fond' && (e.b.length > 1 || e.b[0].r > 9 * M.ech)).map(e => ({ x: rond(e.x / W), tenue: e.tenue, teinte: e.teinte, plus: e.plus,
    b: e.b.map(b => ({ r: rond(b.r / M.rmax), rot: rond(b.rot), bosses: b.bosses.map(rond), taches: b.taches.map(t => t.map(rond)) })) }));
  ecrire('neige.scene', { etape: M.etape, ents: l, garde: M.garde.map(({ tenue, teinte, plus }) => ({ tenue, teinte, plus })), cadeaux: EV.cadeaux.map(c => rond(c.x / W)), decors: M.decors.map(d => ({ id: d.id, x: rond(d.x / W), n: d.n || 0, off: !!d.off })) });
}
function charger() {
  const s = lire('neige.scene', null); if (!s || !Array.isArray(s.ents)) return;
  M.etape = borne(s.etape | 0, 0, 3);
  for (const o of s.ents) {
    if (!o || !(o.x >= 0 && o.x <= 1) || !Array.isArray(o.b) || !o.b.length || !o.b.every(b => b && b.r > 0 && b.r <= 1.01 && Array.isArray(b.bosses) && b.bosses.length === 40 && Array.isArray(b.taches))) continue;
    const e = creer(M, o.x * W, 10); e.b = o.b.slice(0, MAX).map(b => ({ ...b, r: b.r * M.rmax })); e.tenue = o.tenue; e.teinte = o.teinte; e.plus = Array.isArray(o.plus) ? o.plus : []; e.n = 1;
    e.y = sol(M, e.x, e.b[0].r) - e.b[0].r * .93;
  }
  if (Array.isArray(s.garde)) M.garde = s.garde.filter(q => q && q.tenue && Array.isArray(q.plus)).slice(0, 12);
  echelle(M, 1);
  if (Array.isArray(s.decors)) for (const d of s.decors) if (d && SECRETS[d.id] && score.secrets[d.id] && d.x >= 0 && d.x <= 1 && !M.decors.some(q => q.id === d.id)) poser(d.id, d.x * W, null, { n: d.n | 0, off: !!d.off });
  if (Array.isArray(s.cadeaux)) EV.cadeaux = s.cadeaux.slice(0, 3).filter(x => x >= 0 && x <= 1).map(x => ({ x: x * W, y: surf(M, x * W) - 1, p: 0, pose: true }));
}

/* ---------- Sons (synthétisés) ---------- */
let son = lire('neige.son', true) !== false, ac, bruit, crisse, crisseF, souffle = 0;
function audio() {
  if (!son) return null;
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC();
    bruit = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .12 ? 1 : .22); // grain irrégulier : la neige qui crisse
    const s = ac.createBufferSource(); s.buffer = bruit; s.loop = true; crisseF = ac.createBiquadFilter(); crisseF.type = 'bandpass'; crisseF.Q.value = .8;
    crisse = ac.createGain(); crisse.gain.value = 0; s.connect(crisseF).connect(crisse).connect(ac.destination); s.start();
  }
  if (ac.state === 'suspended') ac.resume(); return ac;
}
function pouf(f, vol) { // boule qui se pose
  const a = son && ac; if (!a) return; const t = a.currentTime, s = a.createBufferSource(), q = a.createBiquadFilter(), v = a.createGain();
  s.buffer = bruit; q.type = 'lowpass'; q.frequency.value = f; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + .22); s.connect(q).connect(v).connect(a.destination); s.start(t, Math.random()); s.stop(t + .25);
}
function carillon() {
  const a = son && ac; if (!a) return; const base = [523.25, 587.33, 659.25][score.total % 3];
  [1, 1.25, 1.5, 2].forEach((m, i) => { const t = a.currentTime + .08 + i * .09, o = a.createOscillator(), v = a.createGain(); o.type = 'sine'; o.frequency.value = base * m; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.09, t + .01); v.gain.exponentialRampToValueAtTime(.001, t + .7); o.connect(v).connect(a.destination); o.start(t); o.stop(t + .75); });
}

/* ---------- Mise en place d'un décor ---------- */
function disposer(m) {
  const av = m.x1 && { l: m.x1, rmax: m.rmax };
  m.x0 = 0; m.x1 = W; m.y = Math.round(H * .74); m.rmax = Math.min(88, W * .16, H * .15) * m.ech;
  m.base = x => m.y + Math.sin(x / 170 + 1) * 13 + Math.sin(x / 71) * 4; m.aideY = m.y + (H - m.y) * .42;
  const n = Math.ceil((m.x1 - m.x0) / PAS) + 1, vieux = m.neige;
  m.neige = new Float32Array(n);
  m.pmax = 26;
  for (let k = 0; k < n; k++) m.neige[k] = vieux ? vieux[Math.floor(k / n * vieux.length)] : m.pmax * (.62 + .12 * Math.sin(k / 23) + .07 * Math.sin(k / 7));
  if (av) for (const e of m.ents) { e.x *= W / av.l; for (const b of e.b) b.r *= m.rmax / av.rmax; e.y = sol(m, e.x, e.b[0].r) - e.b[0].r * .93; }
  const nb = borne(Math.round(W * H / 4200), 60, 330) * (calme ? .4 : 1);
  m.flocons = Array.from({ length: nb }, () => flocon(m, true));
  peindreFond(m);
}
function flocon(m, partout) {
  const z = Math.random(), bas = -10;
  return { x: rnd(-20, W + 20), y: partout ? rnd(bas, m.y) : bas - rnd(0, 20), r: .8 + z * z * 2.1, v: 26 + z * 46, p: rnd(0, TAU) };
}
const col = (m, x) => borne(Math.round((x - m.x0) / PAS), 0, m.neige.length - 1);
const surf = (m, x) => m.base(x) - m.neige[col(m, x)];
const dansSol = (m, x) => x >= m.x0 && x <= m.x1;
function sol(m, x, r) { let s = 0; for (let k = -2; k <= 2; k++) s += surf(m, borne(x + k * r * .18, m.x0, m.x1)); return s / 5; }

/* ---------- Boules et bonshommes ---------- */
/* Une entité = une pile de boules, du bas vers le haut ; dès deux boules, c'est un bonhomme. */
function boule(r) {
  const bosses = []; const a = [2, 3, 5, 7].map(f => [f, rnd(0, TAU), rnd(.3, 1) / f]);
  for (let i = 0; i < 40; i++) { const t = i / 40 * TAU; bosses.push(1 + .045 * a.reduce((s, [f, p, c]) => s + c * Math.sin(f * t + p), 0) * 1.6); }
  return { r, rot: rnd(0, TAU), bosses, taches: Array.from({ length: 9 }, () => [rnd(0, TAU), Math.sqrt(Math.random()) * .8, rnd(.06, .15)]) };
}
function creer(m, x, r) {
  const e = { b: [boule(r)], x, y: 0, vx: 0, vy: 0, etat: 'sol', ecrase: 0, age: 0, n: 0, tenue: null, plus: [], regard: 0 };
  e.y = sol(m, x, r) - r * .93; m.ents.push(e); return e;
}
/* centre de chaque boule, le bas de la pile servant d'origine */
function centres(e) {
  let y = 0; const o = [0];
  for (let i = 1; i < e.b.length; i++) { y -= e.b[i - 1].r * .86 + e.b[i].r * .8; o.push(y); }
  return o;
}
const MAX = 6; // boules par bonhomme
/* Au-delà de trois boules la pile se balance : décalage de la boule i */
const penchant = (e, i) => e.b.length < 4 ? 0 : Math.sin(T * 1.7 + e.b[0].bosses[3] * 40 - i * .35) * e.b[0].r * .085 * (e.b.length - 3) * (i / (e.b.length - 1)) ** 1.4;
/* Un géant qui touche le haut de l'écran : toutes les boules rapetissent ensemble, comme si on reculait */
function echelle(m, k) {
  let h = 1; for (const e of m.ents) if (e.b.length > 2 && e.etat !== 'fond') h = Math.max(h, e.b[0].r * 1.93 - centres(e).at(-1) + e.b.at(-1).r * 2.4);
  const but = borne(m.ech * (m.y - 12) / h, .36, 1), v = m.ech + (but - m.ech) * k; if (Math.abs(but - m.ech) < .002) return;
  const f = v / m.ech; m.ech = v; m.rmax *= f; P.dx *= f; for (const c of m.chutes) c.r *= f;
  for (const e of m.ents) { e.y += e.b[0].r * (1 - f) * .93; for (const b of e.b) b.r *= f; }
}
const TENUES = ['haut', 'bonnet', 'echarpe', 'cache', 'seau'], TEINTES = ['#d8413a', '#2f7fc1', '#2f9566', '#e8a321', '#8b4fb0'];
function assembler(m, bas, haut) {
  const o = centres(bas), i = bas.b.length - 1;
  haut.b[0].rot = 0; bas.b.push(haut.b[0]);
  m.ents.splice(m.ents.indexOf(haut), 1);
  m.ents.splice(m.ents.indexOf(bas), 1); m.ents.push(bas);
  bas.eboule = 0; const garde = !bas.tenue && M.garde.shift(); // un bonhomme écroulé qu'on reconstruit retrouve sa tenue
  if (garde) { Object.assign(bas, garde); const c = m.chutes.find(c => c.garde === garde); if (c) { c.garde = null; c.e = bas; bas.nu = true; c.etat = 'retour'; c.k = 0; c.x0 = c.x; c.y0 = c.y; } }
  else if (!bas.tenue) { bas.tenue = TENUES[score.total % TENUES.length]; bas.teinte = TEINTES[(score.total * 2 + 1) % TEINTES.length]; score.total++; }
  bas.n = 0; bas.ecrase = 1; bas.vx = 0;
  poudre(m, bas.x, bas.y + o[i] - bas.b[i].r * .8, 34, haut.b[0].r);
  score.grand = Math.max(score.grand, taille(bas)); ecrire('neige.v1', score); carillon();
  m.etape = 3; dire(bas.b.length === 3 && !score.vus.geant ? 'Il peut grandir jusqu’à six boules !' : ''); if (bas.b.length >= 5) gagnerTenue('couronne'); if (bas.b.length === MAX) { voir('geant'); gagner('geant', bas.x + bas.b[0].r + 24); } sauver();
}
/* Taille en centimètres : le même rapport à l'écran partout */
const taille = e => { const n = e.b.length; return Math.round((e.b[0].r + e.b[n - 1].r - centres(e)[n - 1]) / M.rmax * 60); };
function poudre(m, x, y, n, f = 20) {
  for (let i = 0; i < n; i++) { const a = rnd(Math.PI, TAU), v = rnd(.5, 3.4) * f; m.grains.push({ x: x + rnd(-f, f) * .6, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, r: rnd(1, 3.4), t: rnd(.5, 1) }); }
}

/* ---------- Pointeur ---------- */
let mode = null; // le bonhomme qu'on habille
const P = { x: -999, y: -999, bas: false, vx: 0, vy: 0, dedans: false, course: 0, tenu: null, roule: null, attente: null, decor: null, trace: [] };
/* Vitesse du geste au moment de lâcher : chemin fait pendant le dernier dixième de seconde, quel que soit le nombre d'images */
function elanGeste(t) { const h = P.trace.filter(p => t - p[0] < 100); if (h.length < 2) return [0, 0]; const a = h[0], z = h.at(-1), d = Math.max(16, t - a[0]) / 1000; return [(z[1] - a[1]) / d, (z[2] - a[2]) / d]; }
function sousPointeur(m, marge) {
  for (let i = m.ents.length - 1; i >= 0; i--) {
    const e = m.ents[i], o = centres(e);
    if (e.b.some((b, k) => Math.hypot(P.x - e.x - penchant(e, k), P.y - e.y - o[k]) < b.r + marge)) return e;
  }
}
function attraper(e) {
  P.tenu = e; P.roule = null; P.attente = null; e.etat = 'main'; e.vx = e.vy = 0;
  P.dx = borne(e.x - P.x, -e.b[0].r, e.b[0].r); P.dy = e.y - P.y;
  M.ents.splice(M.ents.indexOf(e), 1); M.ents.push(e);
  if (e.b.length < 2 && M.etape < 2) { M.etape = 2; dire(); }
}
function lacher() {
  const e = P.tenu; P.tenu = null; if (!e) return;
  if (P.y > H - ZONE) { fondre(e); return; }
  const vite = e.b.length < 2 && Math.abs(P.vx) > 300 && Math.hypot(P.vx, P.vy) > 480; // d'un geste vif, la boule est lancée
  if (vite) { e.etat = 'air'; e.lance = true; e.eboule = 0; e.vx = borne(P.vx, -1500, 1500) * 1.05; e.vy = borne(P.vy, -1300, 500) * .85; return; }
  const c = cible(e);
  if (c && c.ok) { e.etat = 'pose'; e.vers = c.e; e.k = 0; return; }
  e.etat = 'air'; e.vx = borne(P.vx, -700, 700) * .7; e.vy = borne(P.vy, -700, 500) * .7;
}
/* Lâcher tout en bas de l'écran fait fondre la boule ou le bonhomme */
const ZONE = 58;
function fondre(e) { e.etat = 'fond'; e.k = 0; pouf(500, .2); }
/* La boule tenue est-elle au-dessus d'une autre ? ok = assez grosse pour la porter */
function cible(e) {
  if (e.b.length > 1) return;
  const r = e.b[0].r; let mieux = null, dm = 1e9;
  for (const f of M.ents) {
    if (f === e || f.b.length >= MAX || f.etat !== 'sol') continue;
    const o = centres(f), t = f.b[f.b.length - 1], ty = f.y + o[o.length - 1];
    const fx = f.x + penchant(f, o.length - 1), dx = Math.abs(e.x - fx), dy = ty - t.r - e.y;
    if (dx < t.r * .9 + r * .3 && dy > -t.r - r * .5 && dy < r * 1.6 + 40 && dx < dm) { dm = dx; mieux = { e: f, ok: r < t.r, x: fx, y: ty - t.r * .86 - r * .8, r }; }
  }
  return mieux;
}
function enNeige(m, haut, bas) {
  if (!dansSol(m, P.x)) return false;
  const s = surf(m, P.x); return P.y > s - haut && P.y < s + bas;
}
function bouge(ev) {
  if (P.bas && ev.pointerId !== P.id) return;
  const x = ev.clientX, y = ev.clientY, dx = x - P.x, dy = y - P.y, t = ev.timeStamp, dt = Math.max(4, t - (P.t || t - 16)) / 1000;
  tactile = ev.pointerType !== 'mouse';
  if (P.dedans && !(tactile && !P.bas)) { P.vx += (dx / dt - P.vx) * .4; P.vy += (dy / dt - P.vy) * .4; }
  P.x = x; P.y = y; P.t = t; P.trace.push([t, x, y]); if (P.trace.length > 40) P.trace.shift();
  if (!P.dedans) { P.dedans = true; P.course = 0; return; }
  if (P.bas && Math.hypot(x - P.sx, y - P.sy) > 9) P.loin = true;
  if (P.decor) { if (P.loin) P.decor.tenu = true; return; }
  if (P.tenu) return;
  if (P.attente) { // doigt posé sur une boule : vers le haut on la soulève, de côté on la roule
    const ax = x - P.sx, ay = y - P.sy;
    if (Math.hypot(ax, ay) > 9) { const e = P.attente; P.attente = null; if (e.b.length > 1 || -ay > Math.abs(ax) * .7) attraper(e); else P.roule = e; }
    return;
  }
  if (P.roule) {
    const r = P.roule.b[0].r;
    if (tactile && P.y < P.roule.y - r - 34) attraper(P.roule);
    else if (!tactile && !enNeige(M, r * 2 + 16, 70)) P.roule = null;
    return;
  }
  if (tactile && !P.bas) return;
  if (!enNeige(M, tactile ? 34 : 16, tactile ? 80 : 34)) { P.course = 0; return; }
  const e = sousPointeur(M, 0);
  if (e) { if (e.b.length < 2 && e.etat === 'sol' && P.y > e.y - e.b[0].r * .1 && Math.abs(dx) > Math.abs(dy)) P.roule = e; P.course = 0; return; }
  P.course += Math.abs(dx);
  if (P.course > 16 && M.neige[col(M, x)] > 3) { P.course = 0; P.roule = creer(M, x, 5); }
}
cv.addEventListener('pointermove', bouge);
cv.addEventListener('pointerdown', ev => {
  if (P.bas) return; cv.setPointerCapture(ev.pointerId); P.id = ev.pointerId; audio(); tactile = ev.pointerType !== 'mouse';
  P.x = ev.clientX; P.y = ev.clientY; P.t = ev.timeStamp; P.bas = true; P.vx = P.vy = 0; P.dedans = true; P.course = 0; P.sx = P.x; P.sy = P.y; P.loin = false; P.trace = [[P.t, P.x, P.y]];
  habiller(null); coffre(false); if (ouvrirCadeau() || ramasser()) { P.bas = false; return; }
  if (fugitif()) { P.bas = false; return; }
  const e = sousPointeur(M, tactile ? 14 : 5);
  if (e && e.etat !== 'pose' && e.etat !== 'fond') { if (tactile) { P.attente = e; P.sx = P.x; P.sy = P.y; } else attraper(e); }
  else if ((P.decor = sousDecor())) { P.dx = P.decor.x - P.x; P.dy = P.decor.y - P.y; }
});
function fin(ev) {
  if (!P.bas || ev.pointerId !== P.id) return;
  P.bas = false; const touche = ev.type === 'pointerup' && !P.loin && (P.attente || P.tenu);
  if (P.attente) { const e = P.attente; if (e.b.length > 1) { e.n = .2; e.ecrase = 1; } P.attente = null; }
  const decor = P.decor; P.decor = null;
  if (decor) { decor.tenu = false; if (ev.type === 'pointerup') { if (!P.loin) toucherDecor(decor); else if (P.y > H - ZONE) { M.decors.splice(M.decors.indexOf(decor), 1); pouf(500, .2); dire('Rangé dans le coffre, à retrouver dans le menu.'); } } }
  else if (ev.type === 'pointerup' && !P.loin && !touche) toquer();
  [P.vx, P.vy] = elanGeste(ev.timeStamp); lacher(); P.roule = null; P.course = 0;
  if (touche && touche.b.length > 1 && touche.etat !== 'fond') habiller(touche);
  if (ev.pointerType !== 'mouse') P.dedans = false;
  sauver();
}
cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
cv.addEventListener('pointerleave', () => { if (!P.bas) { P.dedans = false; P.roule = null; } });

/* ---------- Simulation ---------- */
function rouler(m, e, dx) {
  const b = e.b[0], pas = Math.sign(dx) * PAS;
  let reste = Math.abs(dx), pris = 0;
  while (reste > 0) {
    const d = Math.min(PAS, reste); reste -= d; e.x += Math.sign(pas) * d;
    const k = col(m, e.x);
    for (let j = -1; j <= 1; j++) { const q = k + j; if (q < 0 || q >= m.neige.length) continue; const p = m.neige[q] * .36 * d / PAS; m.neige[q] -= p; pris += p * PAS; }
  }
  b.r = Math.min(m.rmax, Math.sqrt(b.r * b.r + pris * .62 * (1 - b.r / m.rmax * .55) / Math.PI));
  b.rot += dx / b.r; souffle = Math.min(1, souffle + Math.abs(dx) / 60);
  if (pris > 14 && Math.random() < .5) m.grains.push({ x: e.x - Math.sign(dx) * b.r * .5, y: surf(m, e.x) - 2, vx: -dx * rnd(1, 9), vy: rnd(-90, -20), r: rnd(.8, 2.2), t: .5 });
  if (b.r > 15 && m.etape < 1) { m.etape = 1; dire(); }
}
function limites(m, e) { const r = e.b[0].r, x = borne(e.x, r * .7, W - r * .7); if (x !== e.x) { e.x = x; e.vx *= -.3; } }
function avancer(m, dt) {
  const mt = METEO[EV.meteo], vent = mt.vent * (EV.meteo === 2 ? 1 : 0) * 7 + Math.sin(T * .23) * 14 + Math.sin(T * .71) * 6;
  const debit = (m.x1 - m.x0) * .85 * (EV.meteo === 2 ? 5 : mt.nb ? 1 : 0); // px² de neige par seconde
  let arrivees = 0;
  for (let i = 0; i < m.flocons.length; i++) {
    const f = m.flocons[i];
    f.x += (vent * (.4 + f.r * .3) + Math.sin(T * 1.3 + f.p) * 9) * dt; f.y += f.v * mt.v * dt;
    if (f.x < -24) f.x = W + 20; else if (f.x > W + 24) f.x = -20;
    if (dansSol(m, f.x) && f.y > surf(m, f.x) && f.y < m.base(f.x) + 12) { depose(m, f.x, m.depot || 8); arrivees++; m.flocons[i] = flocon(m); }
    else if (f.y > H + 10) m.flocons[i] = flocon(m);
  }
  // le débit reste le même quel que soit le nombre de flocons à l'écran
  m.arr = (m.arr || 10) * (1 - dt) + arrivees; m.depot = borne(debit / Math.max(4, m.arr), 1, 60);
  const n = m.neige;
  for (let k = 1; k < n.length; k++) { // petits éboulis
    const d = n[k] - n[k - 1]; if (Math.abs(d) > 1.5) { const q = (Math.abs(d) - 1.5) * .22 * Math.sign(d); n[k] -= q; n[k - 1] += q; }
  }
  for (let i = m.grains.length - 1; i >= 0; i--) { const p = m.grains[i]; p.t -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t <= 0) m.grains.splice(i, 1); }

  echelle(m, 1 - Math.exp(-2.5 * dt)); tomber(m, dt); poserDecors(m, dt);
  for (const e of [...m.ents]) {
    e.choc = Math.max(0, (e.choc || 0) - dt); if (e.eboule > 0) e.eboule -= dt; if (e.riposte > 0 && (e.riposte -= dt) <= 0 && e.etat === 'sol' && e.b.length > 1) riposter(e);
    const b = e.b[0]; e.age += dt; e.n = Math.min(1, e.n + dt * 1.5); e.ecrase *= Math.exp(-5 * dt);
    if (e.etat === 'fond') { e.k += dt * 1.6; if (e.k >= 1) m.ents.splice(m.ents.indexOf(e), 1), sauver(); }
    else if (e.etat === 'main') {
      const k = 1 - Math.exp(-22 * dt), ax = e.x; e.x += (P.x + P.dx - e.x) * k; e.y += (P.y + P.dy - e.y) * k;
      if (dansSol(m, e.x) && e.y < m.base(e.x) + b.r) e.y = Math.min(e.y, sol(m, e.x, b.r) - b.r * .9);
      e.penche = (e.penche || 0) * .85 + borne((e.x - ax) * .02, -.25, .25) * .15 * 3; limites(m, e);
    } else if (e.etat === 'gueule') { if (!EV.chien || EV.chien.but !== e) { e.etat = 'air'; e.vx = e.vy = 0; }
    } else if (e.etat === 'pose') {
      const f = e.vers, t = f.b[f.b.length - 1], o = centres(f); e.k += dt * 7;
      const c = 1 - Math.exp(-20 * dt); e.x += (f.x + penchant(f, o.length - 1) - e.x) * c; e.y += (f.y + o[o.length - 1] - t.r * .86 - b.r * .8 - e.y) * c;
      if (e.k >= 1) assembler(m, f, e);
    } else if (e.etat === 'air') {
      e.vy += (e.lance ? 1000 : 1500) * dt; e.x += e.vx * dt; e.y += e.vy * dt; b.rot += e.b.length < 2 ? e.vx * dt / b.r : 0; e.penche = (e.penche || 0) * .9; limites(m, e);
      if (e.lance && heurter(m, e)) continue;
      if (e.b.length < 2 && ramoner(m, e)) continue;
      if (e.b.length < 2 && e.vy > 0 && !(e.eboule > 0)) for (const f of m.ents) {
        if (f === e || f.etat !== 'sol') continue;
        const o = centres(f), t = f.b[f.b.length - 1], dx = e.x - f.x - penchant(f, o.length - 1), dy = f.y + o[o.length - 1] - e.y;
        if (dy > 0 && Math.hypot(dx, dy) < (t.r + b.r) * .95) {
          if (b.r < t.r && f.b.length < MAX && Math.abs(dx) < t.r * .85) { e.etat = 'pose'; e.vers = f; e.k = 0; }
          else { e.vx = (dx < 0 ? -1 : 1) * 190; e.vy = -190; poudre(m, e.x, e.y + b.r, 8, 14); if (b.r >= t.r && f.b.length < MAX) dire('Il faut une boule plus grosse en dessous.'); }
          break;
        }
      }
      if (e.etat === 'air' && dansSol(m, e.x) && e.vy > 0) {
        const s = sol(m, e.x, b.r) - b.r * .93;
        if (e.y > s && e.y - s < 60 + b.r) { e.ecrase = borne(e.vy / 900, .15, 1); if (e.vy > 220) pouf(380, borne(e.vy / 2600, .1, .4)), poudre(m, e.x, s + b.r, 14, b.r * .8 + 8); e.y = s; e.vy = 0; e.etat = 'sol'; if (e.lance && b.r < m.rmax * .55) appelerChien(e); e.lance = false; if (e.b.length > 1) e.vx = 0; }
      }
      if (e.y > H + 200) m.ents.splice(m.ents.indexOf(e), 1);
    } else {
      e.penche = (e.penche || 0) * .85;
      if (P.roule === e) {
        const v = borne((P.x - e.x) * 16, -1100, 1100); e.vx = v;
        const x = borne(e.x + v * dt, m.x0 + b.r * .4, m.x1 - b.r * .4); if (Math.abs(x - e.x) > .05) rouler(m, e, x - e.x);
      } else if (e.b.length < 2) {
        e.vx *= Math.exp(-4.5 * dt);
        if (Math.abs(e.vx) > 6) { const x = borne(e.x + e.vx * dt, m.x0 + b.r * .4, m.x1 - b.r * .4); rouler(m, e, x - e.x); }
        for (const f of m.ents) if (f !== e && f.etat === 'sol' && P.roule !== f) { const dx = e.x - f.x, l = (b.r + f.b[0].r) * .97 - Math.abs(dx); if (l > 0) { const p = Math.min(l, 90 * dt) * (dx < 0 ? -1 : 1); e.x = borne(e.x + p, m.x0 + b.r * .4, m.x1 - b.r * .4); b.rot += p / b.r; } }
        if (b.r < 9 * m.ech && P.roule !== e && e.age > 3) { b.r -= dt * 5; if (b.r < 2) { m.ents.splice(m.ents.indexOf(e), 1); continue; } } // les miettes fondent
      }
      const s = sol(m, e.x, b.r) - b.r * .93; e.y += (s - e.y) * (1 - Math.exp(-18 * dt)); limites(m, e);
    }
  }
}
/* ---------- Boules lancées ---------- */
function heurter(m, e) {
  const b = e.b[0];
  for (const f of m.ents) {
    if (f === e || f.b.length < 2 || f.etat !== 'sol') continue;
    const o = centres(f), n = f.b.length, i = f.b.findLastIndex((c, k) => Math.hypot(e.x - f.x - penchant(f, k), e.y - f.y - o[k]) < (c.r + b.r) * .93); if (i < 0) continue;
    const v = Math.hypot(e.vx, e.vy), sens = Math.sign(e.vx) || 1, force = b.r / f.b[0].r * v / 750 * (1 + .12 * (n - 2)) * (i ? 1 : .7);
    e.lance = false; poudre(m, (e.x + f.x) / 2, e.y, 26, b.r + 12); if (calme || !navigator.vibrate) ; else navigator.vibrate(force > 1 ? 45 : 18);
    if (force > 1 && b.r > f.b[0].r * .35) ecrouler(m, f, sens, i); else { f.choc = 1.8; f.sens = sens; f.elan = borne(force, .3, 1); f.ecrase = .5; pouf(620, .4); if (i === n - 1) decoiffer(f, sens); if (!score.vus.bataille || Math.random() < .4) f.riposte = 1.5; }
    if (b.r < m.rmax * .3) { poudre(m, e.x, e.y, 20, b.r + 10); m.ents.splice(m.ents.indexOf(e), 1); } else { e.vx *= -.22; e.vy = -140; e.eboule = .8; }
    setTimeout(sauver, 0); return true;
  }
}
const CHAPEAUX = ['haut', 'bonnet', 'cache', 'seau', 'lutin', ...Object.keys(DES.chapeaux)];
function decoiffer(f, sens, garde) {
  if (f.nu) { const c = M.chutes.find(c => c.e === f); if (c && garde) { c.e = null; c.garde = garde; c.etat = 'sol'; } return; }
  if (!CHAPEAUX.includes(f.tenue)) return; const n = f.b.length - 1, r = f.b[n].r;
  M.chutes.push({ x: f.x + penchant(f, n), y: f.y + centres(f)[n] - r * .62, vx: sens * rnd(130, 230), vy: rnd(-380, -270), a: 0, va: sens * rnd(4, 7), r, tenue: f.tenue, teinte: f.teinte, etat: 'air', t: 0, e: garde ? null : f, garde: garde || null }); f.nu = true;
}
function ecrouler(m, f, sens, touche) {
  if (mode === f) habiller(null);
  const o = centres(f), garde = { tenue: f.tenue, teinte: f.teinte, plus: f.plus }; m.garde.push(garde); decoiffer(f, sens, garde);
  f.b.slice(1).forEach((b, k) => { const i = k + 1, e = creer(m, f.x + penchant(f, i), 5); e.b = [b]; e.y = f.y + o[i]; e.etat = 'air'; e.eboule = 1.4; e.vx = sens * (90 + 75 * i) * rnd(.7, 1.25) * (i < touche ? .6 : 1); e.vy = -rnd(40, 170); });
  f.b.length = 1; f.tenue = null; f.plus = []; f.nu = false; f.choc = 0; f.age = 0; f.vx = sens * 60; f.ecrase = .8;
  poudre(m, f.x, f.y - f.b[0].r, 40, f.b[0].r + 10); pouf(300, .55); note([392, 311, 233], .09, .06); voir('chute'); dire('Patatras ! Empile deux boules et il retrouvera sa tenue.');
}
/* Les chapeaux tombés : ils attendent dans la neige, puis reviennent sur la tête */
function tomber(m, dt) {
  for (const c of [...m.chutes]) {
    if (c.e && !m.ents.includes(c.e)) { m.chutes.splice(m.chutes.indexOf(c), 1); continue; }
    c.t += dt;
    if (c.etat === 'air') { c.vy += 1100 * dt; c.x = borne(c.x + c.vx * dt, 18, W - 18); c.y += c.vy * dt; c.a += c.va * dt; if (c.vy > 0 && c.y > surf(m, c.x) - 2) { c.etat = 'sol'; c.a = Math.sign(c.va) * .22; poudre(m, c.x, c.y, 8, 12); pouf(900, .1); } }
    else if (c.etat === 'sol') { c.x = Math.min(c.x, W - 18); c.y = surf(m, c.x) - 2; if (c.e && c.t > 7) { c.etat = 'retour'; c.k = 0; c.x0 = c.x; c.y0 = c.y; } }
    else { const f = c.e, n = f.b.length - 1, u = c.k = Math.min(1, c.k + dt * 1.7), s = u * u * (3 - 2 * u); c.x = c.x0 + (f.x + penchant(f, n) - c.x0) * s; c.y = c.y0 + (f.y + centres(f)[n] - f.b[n].r * .62 - c.y0) * s - Math.sin(Math.PI * u) * 60; c.r += (f.b[n].r - c.r) * s; c.a *= 1 - s; if (u >= 1) { f.nu = false; f.ecrase = .5; m.chutes.splice(m.chutes.indexOf(c), 1); pouf(900, .1); } }
  }
}
function ramasser() {
  const c = M.chutes.find(c => c.etat === 'sol' && Math.hypot(P.x - c.x, P.y - c.y + c.r * .4) < Math.max(26, c.r)); if (!c) return false;
  if (c.e) { c.etat = 'retour'; c.k = 0; c.x0 = c.x; c.y0 = c.y; } else dire('Son bonhomme est en morceaux : empile deux boules pour le reconstruire.'); return true;
}
function depose(m, x, aire) {
  const k = col(m, x), l = 6; for (let j = -l; j <= l; j++) { const q = k + j; if (q < 0 || q >= m.neige.length) continue; const c = m.pmax; m.neige[q] = m.neige[q] > c ? m.neige[q] : Math.min(c, m.neige[q] + aire / PAS / 13 * (1 + Math.cos(j / l * Math.PI)) * Math.min(1, (c - m.neige[q]) / c * 2.5)); }
}

/* ---------- Fonds (peints une fois) ---------- */
function toile() { const c = document.createElement('canvas'); c.width = W * D; c.height = H * D; const q = c.getContext('2d'); q.scale(D, D); return [c, q]; }
function degrade(q, y0, y1, ...cs) { const d = q.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => d.addColorStop(i / (cs.length - 1), c)); return d; }
function sapin(q, x, y, h, c, neige) {
  q.fillStyle = c; q.fillRect(x - h * .03, y - h * .12, h * .06, h * .14);
  for (let i = 0; i < 3; i++) {
    const b = y - h * (.08 + i * .25), t = b - h * .44, l = h * (.27 - i * .06);
    q.fillStyle = c; q.beginPath(); q.moveTo(x, t); q.quadraticCurveTo(x + l * .35, b - h * .12, x + l, b); q.quadraticCurveTo(x, b + h * .05, x - l, b); q.quadraticCurveTo(x - l * .35, b - h * .12, x, t); q.fill();
    if (neige) { q.fillStyle = neige; q.beginPath(); q.moveTo(x, t); q.quadraticCurveTo(x - l * .35, b - h * .12, x - l, b); q.quadraticCurveTo(x - l * .5, b - h * .02, x - l * .25, b - h * .09); q.quadraticCurveTo(x - l * .1, b - h * .2, x, t); q.fill(); }
  }
}
function chalet(q, x, y, l, st) {
  const h = l * .46;
  q.fillStyle = st.mur; q.fillRect(x - l / 2, y - h, l, h + 12); q.fillStyle = st.mur2; q.fillRect(x + l * .16, y - h, l * .34, h + 12);
  q.fillStyle = st.mur2; q.fillRect(x + l * .2, y - h - l * .44, l * .11, l * .3);
  q.fillStyle = st.mur; q.beginPath(); q.moveTo(x - l / 2, y - h + 1); q.lineTo(x, y - h - l * .4); q.lineTo(x + l / 2, y - h + 1); q.fill();
  q.strokeStyle = st.neige; q.lineWidth = l * .085; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(x - l * .6, y - h + l * .06); q.lineTo(x, y - h - l * .42); q.lineTo(x + l * .6, y - h + l * .06); q.stroke();
  q.fillStyle = st.neige; q.beginPath(); q.ellipse(x + l * .255, y - h - l * .44, l * .075, l * .035, 0, 0, TAU); q.fill();
  for (const fx of [-.33, .18]) { q.fillStyle = '#ffcf73'; q.fillRect(x + l * fx, y - h * .78, l * .17, h * .38); q.fillStyle = st.mur2; q.fillRect(x + l * (fx + .078), y - h * .78, l * .015, h * .38); q.fillRect(x + l * fx, y - h * .6, l * .17, l * .015); }
  q.fillStyle = st.porte; q.beginPath(); q.roundRect(x - l * .08, y - h * .72, l * .17, h * .8, [l * .08, l * .08, 0, 0]); q.fill();
  q.fillStyle = '#ffcf73'; q.beginPath(); q.arc(x, y - h - l * .16, l * .055, 0, TAU); q.fill();
}
function halo(q, x, y, r, c) { const d = q.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, c); d.addColorStop(1, c.slice(0, 7) + '00'); q.fillStyle = d; q.fillRect(x - r, y - r, 2 * r, 2 * r); }
function peindreFond(m) {
  const [c, q] = toile(); m.fond = c;
  if (!J.pal) return; const p = J.pal;
  const mont = (y, a, l, c1, c2, p) => { q.fillStyle = degrade(q, y - a, m.y, c1, c2); q.beginPath(); q.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) q.lineTo(x, y - a * (.5 + .32 * Math.sin(x / l + p) + .18 * Math.sin(x / l * 2.3 + p * 2))); q.lineTo(W, H); q.fill(); };
  mont(m.y * .86, H * .2, 120, ...p.m1, 1); mont(m.y * .93, H * .13, 95, ...p.m2, 3);
  let g0 = 11; const al = () => (g0 = (g0 * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < W / 26; i++) sapin(q, al() * W, m.y * .985 + al() * 6, 46 + al() * 46, p.loin);
  mont(m.y + 8, 44, 150, ...p.col, .4);
  const cx = Math.max(100, W * .24), l = borne(W * .16, 104, 170);
  m.sapins = [[cx - l * .95, 8, l * 1.5], [cx + l * 1.02, 8, l * 1.12], [W * .6, 12, Math.min(150, H * .3)], [W * .86, 12, Math.min(210, H * .3)], [W * .93, 12, Math.min(150, H * .3)]].map(([x, d, h]) => ({ x, y: m.y + d, h }));
  sapin(q, cx - l * .95, m.y + 8, l * 1.5, p.sap, p.sapn); sapin(q, cx + l * 1.02, m.y + 8, l * 1.12, p.sap, p.sapn);
  chalet(q, cx, m.y + 2, l, { mur: p.mur, mur2: p.mur2, porte: p.porte, neige: p.toit }); if (p.nuit > .05) halo(q, cx, m.y - l * .2, l * 1.1, '#ffbf60' + Math.round(40 + p.nuit * 70).toString(16));
  for (const [fx, h] of [[.6, 150], [.86, 210], [.93, 150]]) sapin(q, W * fx, m.y + 12, Math.min(h, H * .3), p.sap, p.sapn);
  m.fumee = { x: cx + l * .255, y: m.y - l * .92, l };
}

/* ---------- Dessin ---------- */
function contour(b, x, y) { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU + b.rot, r = b.r * b.bosses[i % 40]; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); }
function dessBoule(b, x, y, st) {
  g.save(); contour(b, x, y); g.fillStyle = st.ombre; g.fill(); g.clip();
  g.fillStyle = st.neige; g.beginPath(); g.arc(x - b.r * .16, y - b.r * .18, b.r * .95, 0, TAU); g.fill();
  g.fillStyle = st.clair; g.beginPath(); g.arc(x - b.r * .32, y - b.r * .36, b.r * .58, 0, TAU); g.fill();
  g.fillStyle = st.ombre; g.globalAlpha = .55;
  for (const [a, d, r] of b.taches) { g.beginPath(); g.ellipse(x + Math.cos(a + b.rot) * d * b.r, y + Math.sin(a + b.rot) * d * b.r, r * b.r, r * b.r * .55, a + b.rot, 0, TAU); g.fill(); }
  g.restore();
}
const elan = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
function dessEnt(m, e) {
  const st = m.st, o = centres(e), pied = e.b[0].r, q = e.ecrase * Math.cos(e.age * 22) * .13;
  g.save(); g.translate(e.x, e.y + pied); g.rotate((e.penche || 0) + (e.choc ? e.sens * e.elan * .3 * (e.choc / 1.8) ** 2 * Math.cos((1.8 - e.choc) * 11 - .9) : 0) + (EV.meteo === 2 && e.b.length > 1 ? Math.sin(T * 38 + e.x) * .012 : 0)); const fonte = e.etat === 'fond' ? e.k : 0; g.globalAlpha = 1 - fonte ** 3; g.scale(1 + q + fonte * .5, (1 - q) * (1 - fonte * .92)); g.translate(0, -pied);
  if (e.b.length < 2) { dessBoule(e.b[0], 0, 0, st); g.restore(); return; }
  const n = e.b.length, tr = e.b[n - 2], tete = e.b[n - 1], ty = o[n - 2], hy = o[n - 1], r = tete.r;
  const k = s => elan(borne((e.n - s) * 3, 0, 1));
  const dt1 = penchant(e, n - 2), dt2 = penchant(e, n - 1), mal = e.choc > .2;
  if (e.plus && e.plus.includes('cape')) { g.save(); g.translate(dt2, 0); DES.cape(g, e.teinte, r, hy, tr.r, ty, T); g.restore(); }
  // bras en branches
  const salut = Math.sin(T * 9) * .28 * borne(2.2 - Math.abs(e.age % 9 - 1.2) * 2.2, 0, 1), L = tr.r * .95 * k(.15);
  g.strokeStyle = st.bois; g.lineCap = 'round'; g.lineWidth = Math.max(1.6, tr.r * .075);
  for (const s of [-1, 1]) { g.save(); g.translate(dt1 + s * tr.r * .8, ty - tr.r * .3); g.scale(s, 1); g.rotate(-.55 + (s > 0 ? -salut - (salut ? .25 : 0) : 0)); g.beginPath(); g.moveTo(-tr.r * .1, 0); g.lineTo(L, 0); if (L > 4) { g.moveTo(L * .62, 0); g.lineTo(L * .9, -L * .24); g.moveTo(L * .7, 0); g.lineTo(L * .95, L * .18); } g.stroke(); g.restore(); }
  for (let i = 0; i < n; i++) dessBoule(e.b[i], penchant(e, i), o[i], st);
  // boutons
  g.translate(dt1, 0);
  g.fillStyle = st.charbon; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, ty + tr.r * (-.3 + i * .32), tr.r * .06 * k(.1 + i * .08), 0, TAU); g.fill(); }
  g.translate(dt2 - dt1, 0);
  // visage : il regarde le pointeur
  const ami = voisin(e), vise = EV.noel && EV.noel.x != null ? borne((EV.noel.x - e.x) / 160, -1, 1) : P.dedans ? borne((P.x - e.x) / 160, -1, 1) : ami && (T + 3) % 14 < 6 ? Math.sign(ami.x - e.x) : Math.sin(T * .5 + e.x), vy = P.dedans ? borne((P.y - e.y - hy) / 260, -.6, .6) : 0;
  e.regard += (vise - e.regard) * .12; const fx = e.regard * r * .2, fy = hy + vy * r * .12;
  const clin = dort(e) || (T + e.x) % 4.2 < .13 ? .15 : 1;
  if (mal) { g.strokeStyle = st.charbon; g.lineWidth = r * .07; g.lineCap = 'round'; g.beginPath(); for (const s of [-1, 1]) { const X = fx + s * r * .3, Y = fy - r * .2; g.moveTo(X + s * r * .12, Y - r * .11); g.lineTo(X - s * r * .1, Y); g.lineTo(X + s * r * .12, Y + r * .11); } g.stroke(); g.beginPath(); g.ellipse(fx, fy + r * .5, r * .13, r * .16, 0, 0, TAU); g.fill(); }
  else for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * r * .3, fy - r * .2, r * .1 * k(.2), r * .12 * k(.2) * clin, 0, 0, TAU); g.fill(); }
  if (!mal) for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(fx + i * r * .15, fy + r * (.48 - Math.abs(i) ** 1.6 * .05), r * .048 * k(.35 + (i + 2) * .04), 0, TAU); g.fill(); }
  const nz = k(.25), sn = e.regard < 0 ? -1 : 1, nl = r * (.32 + .38 * Math.abs(e.regard)) * nz * sn;
  g.fillStyle = '#f0762b'; g.beginPath(); g.moveTo(fx, fy - r * .1 * nz); g.quadraticCurveTo(fx + nl * .8, fy - r * .06, fx + nl, fy + r * .1); g.quadraticCurveTo(fx + nl * .4, fy + r * .15, fx, fy + r * .11 * nz); g.arc(fx, fy, r * .105 * nz, Math.PI / 2, Math.PI * 1.5, sn > 0); g.fill();
  tenue(e, r, hy, tr, k(.45)); g.restore();
}
function tenue(e, r, y, tr, k) {
  if (k <= 0) return; const c = e.teinte;
  g.save();
  const echarpe = () => { g.fillStyle = c; g.beginPath(); g.ellipse(0, y + r * .8, r * .78 * k, r * .2 * k, 0, 0, TAU); g.fill(); g.beginPath(); g.roundRect(r * .22, y + r * .82, r * .28 * k, r * .8 * k, r * .06); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(r * .22, y + r * 1.32 * k, r * .28 * k, r * .09); };
  if (e.tenue === 'echarpe' || e.tenue === 'haut') echarpe();
  if (e.plus && e.plus.includes('guirlande')) { // en travers du ventre
    const R = tr.r, cy = y + r * .84 + R * .62, C = ['#ff5a4d', '#ffd14a', '#59d98c', '#5fb4ff']; g.strokeStyle = '#2f7a56'; g.lineWidth = R * .05; g.beginPath(); g.moveTo(-R * .93 * k, cy - R * .25); g.quadraticCurveTo(0, cy + R * .75, R * .93 * k, cy - R * .25); g.stroke();
    for (let i = 0; i < 7; i++) { const t = (i + .5) / 7, X = (t * 2 - 1) * R * .93 * k, Y = cy - R * .25 + 2 * t * (1 - t) * R, a = .5 + .5 * Math.sin(T * 2.4 + i * Math.PI); if (J.pal.nuit > .3) halo(g, X, Y, R * .3, C[i % 4] + '66'); g.fillStyle = C[i % 4]; g.globalAlpha = .6 + .4 * a; g.beginPath(); g.arc(X, Y, R * .085, 0, TAU); g.fill(); g.globalAlpha = 1; }
  }
  if (e.plus && e.plus.includes('lunettes')) { const f = e.regard * r * .2, yy = y - r * .2; g.strokeStyle = '#25262e'; g.lineWidth = r * .07; g.fillStyle = 'rgba(255,255,255,.28)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(f + s * r * .31, yy, r * .24 * k, 0, TAU); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(f - r * .07, yy); g.lineTo(f + r * .07, yy); g.moveTo(f - r * .55, yy); g.lineTo(-r * .93, yy - r * .08); g.moveTo(f + r * .55, yy); g.lineTo(r * .93, yy - r * .08); g.stroke(); }
  if (e.plus) for (const p of e.plus) if (DES.accessoires[p]) { g.globalAlpha = Math.min(1, k * 1.5); DES.accessoires[p](g, c, r, y, tr.r, e.regard * r * .2, T); g.globalAlpha = 1; }
  if (!e.nu) { g.translate(0, y - r * .62 - (1 - k) * r * 1.4); g.globalAlpha = Math.min(1, k * 1.5); chapeau(e.tenue, c, r); }
  g.restore();
}
function chapeau(t, c, r) { // l'origine est au bord du chapeau
  if (DES.chapeaux[t]) DES.chapeaux[t](g, c, r);
  if (t === 'haut') { g.rotate(-.1); g.fillStyle = '#25262e'; g.beginPath(); g.roundRect(-r * .52, -r * .95, r * 1.04, r, r * .08); g.fill(); g.fillStyle = '#3b3d49'; g.fillRect(-r * .44, -r * .9, r * .16, r * .66); g.fillStyle = c; g.fillRect(-r * .52, -r * .24, r * 1.04, r * .2); g.fillStyle = '#25262e'; g.beginPath(); g.roundRect(-r * .88, -r * .08, r * 1.76, r * .16, r * .08); g.fill(); }
  else if (t === 'bonnet') { g.fillStyle = c; g.beginPath(); g.moveTo(-r * .8, r * .02); g.bezierCurveTo(-r * .75, -r * .95, r * .75, -r * .95, r * .8, r * .02); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -r * .78, r * .2, 0, TAU); g.fill(); g.beginPath(); g.roundRect(-r * .88, -r * .1, r * 1.76, r * .26, r * .13); g.fill(); }
  else if (t === 'lutin') { g.fillStyle = c; g.beginPath(); g.moveTo(-r * .8, r * .04); g.quadraticCurveTo(-r * .55, -r * .95, r * .15, -r * 1.3); g.quadraticCurveTo(r * .8, -r * 1.5, r * 1.12, -r * .85); g.quadraticCurveTo(r * .75, -r * 1.05, r * .6, -r * .7); g.quadraticCurveTo(r * .78, -r * .3, r * .8, r * .04); g.fill();
    g.fillStyle = '#ffd14a'; g.beginPath(); g.arc(r * 1.12, -r * .76, r * .15, 0, TAU); g.fill(); g.fillStyle = '#fff3e6'; g.beginPath(); for (let i = 0; i < 6; i++) { const x = (-.88 + i * .293) * r; g.moveTo(x, -r * .08); g.lineTo(x + r * .3, -r * .08); g.lineTo(x + r * .147, r * .27); } g.fill(); g.beginPath(); g.roundRect(-r * .88, -r * .14, r * 1.76, r * .16, r * .07); g.fill(); }
  else if (t === 'cache') { g.strokeStyle = c; g.lineWidth = r * .12; g.beginPath(); g.arc(0, r * .62, r * 1.04, Math.PI * 1.06, Math.PI * 1.94); g.stroke(); g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * .98, r * .6, r * .2, r * .32, 0, 0, TAU); g.fill(); } }
  else if (t === 'seau') { g.rotate(.12); g.fillStyle = c; g.beginPath(); g.moveTo(-r * .72, r * .06); g.lineTo(-r * .5, -r * .85); g.lineTo(r * .5, -r * .85); g.lineTo(r * .72, r * .06); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-r * .78, -r * .06, r * 1.56, r * .15); }
}
function traceNeige(m, dy) {
  g.beginPath(); const n = m.neige; g.moveTo(m.x0, m.base(m.x0) + 999);
  for (let k = 0; k < n.length; k++) { const x = m.x0 + k * PAS; g.lineTo(x, m.base(x) - Math.max(0, n[k] - dy)); }
  g.lineTo(m.x1, m.base(m.x1) + 999); g.closePath();
}
function dessiner(m) {
  g.setTransform(D, 0, 0, D, 0, 0);
  ciel(); g.drawImage(m.fond, 0, 0, W, H);
  if (m.fumee) { g.fillStyle = EV.suie > 0 ? '#2a2632' : J.pal.clair; for (let i = 0; i < 6; i++) { const t = (T * .12 + i / 6) % 1; g.globalAlpha = .4 * (1 - t); g.beginPath(); g.arc(m.fumee.x + Math.sin(t * 5 + i) * 7 + t * 34, m.fumee.y - t * 120, 4 + t * 17, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  const st = m.st;
  const flocs = proche => { g.fillStyle = st.flocon; g.globalAlpha = proche ? .95 : .6; g.beginPath(); for (const f of m.flocons) if (f.r > 1.7 === proche) { g.moveTo(f.x + f.r, f.y); g.arc(f.x, f.y, f.r * METEO[EV.meteo].r, 0, TAU); } g.fill(); g.globalAlpha = 1; };
  flocs(false);
  // la neige : une crête claire, puis la masse
  traceNeige(m, 0); g.fillStyle = st.clair; g.fill();
  traceNeige(m, 5); g.fillStyle = degrade(g, m.y - 20, H, st.neige, st.ombre); g.fill();
  lueur(); if (EV.guirlande) guirlandes(); dessLune(); dessVillage();
  // ombres portées
  g.fillStyle = st.ombre; g.globalAlpha = .75;
  for (const e of m.ents) { if (!dansSol(m, e.x)) continue; const r = e.b[0].r, y = sol(m, e.x, r), h = Math.max(0, y - e.y - r), f = borne(1 - h / 320, .15, 1); g.beginPath(); g.ellipse(e.x + r * .14, y + 2, r * .95 * f, Math.min(r * .16, 7) * f, 0, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  dessDecors();
  if (P.tenu || (P.decor && P.decor.tenu)) {
    const pret = P.y > H - ZONE; g.fillStyle = pret ? '#8d86c4' : '#c9c3e4'; g.beginPath(); g.roundRect(W / 2 - 130, H - ZONE + 6, 260, ZONE - 18, 22); g.fill();
    g.fillStyle = pret ? '#fff' : '#3b3768'; g.font = '500 15px Outfit,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(P.tenu ? 'Lâche ici pour faire fondre' : 'Lâche ici pour ranger', W / 2, H - ZONE / 2 - 3);
    const c = P.tenu && cible(P.tenu); if (c) { g.setLineDash([5, 6]); g.lineWidth = 2.5; g.strokeStyle = c.ok ? '#ff8a3c' : 'rgba(130,135,160,.8)'; g.beginPath(); g.arc(c.x, c.y, c.r, 0, TAU); g.stroke(); g.setLineDash([]); } }
  if (EV.renard) dessRenard();
  if (EV.chien) dessChien();
  for (const e of m.ents) dessEnt(m, e);
  for (const e of m.ents) if (e.b.length > 1 && dort(e)) ronfle(e);
  if (mode) { const y = mode.y + centres(mode).at(-1) - mode.b.at(-1).r * 2.6 - 8 + Math.sin(T * 5) * 4; g.fillStyle = '#ff8a3c'; g.beginPath(); g.moveTo(mode.x - 11, y - 13); g.lineTo(mode.x + 11, y - 13); g.lineTo(mode.x, y); g.fill(); }
  for (const c of m.chutes) { g.save(); g.translate(c.x, c.y); g.rotate(c.a); chapeau(c.tenue, c.teinte, c.r); g.restore(); }
  if (EV.hibou) dessHibou(); for (const c of EV.cadeaux) dessCadeau(c);
  for (const p of EV.etincelles) { g.globalAlpha = Math.min(1, p.t * 2); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = st.clair; for (const p of m.grains) { g.globalAlpha = Math.min(1, p.t * 2.5); g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } g.globalAlpha = 1;
  flocs(true); dessTirs();
}

/* ---------- L'heure : palettes et soleil ---------- */
const melange = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((c, i) => melange(c, b[k][i], t)) : typeof a[k] === 'number' ? a[k] * (1 - t) + b[k] * t : melange(a[k], b[k], t); return o; };
const PAL = {
  aube: { ciel: ['#6f8fc9', '#b9a6d3', '#f6b9b4', '#ffe0b8'], m1: ['#a7a9d6', '#eec3c0'], m2: ['#8a93c8', '#d3b4cb'], loin: '#6d79b3', col: ['#dcd3ea', '#bdb9de'], sap: '#3d5285', sapn: '#efe3f0', mur: '#a15a50', mur2: '#75404a', porte: '#4b2f45', toit: '#fbf1f5', neige: '#fbf1f4', ombre: '#c3bfe2', clair: '#fffaf2', flocon: '#ffffff', bois: '#5b3a35', charbon: '#2a2440', encre: '#3b3768', nuit: .12 },
  jour: { ciel: ['#4a8fd0', '#7fb5e2', '#b5d8ee', '#e3f1f4'], m1: ['#8fb0d3', '#cfe0ec'], m2: ['#6f94bf', '#b4cde0'], loin: '#5b83a6', col: ['#e2edf6', '#b9cfe6'], sap: '#27606a', sapn: '#f4fafc', mur: '#b4644c', mur2: '#8a4844', porte: '#5a3340', toit: '#ffffff', neige: '#f7fbfe', ombre: '#b2cbe6', clair: '#ffffff', flocon: '#ffffff', bois: '#66463a', charbon: '#23293c', encre: '#28476b', nuit: 0 },
  soir: { ciel: ['#2c3a78', '#7a5fa3', '#f0957f', '#ffd3a1'], m1: ['#a884b8', '#eab0a6'], m2: ['#7f73b4', '#c6a0bd'], loin: '#5a5a9c', col: ['#c9b9de', '#a9a3d4'], sap: '#2f3a6e', sapn: '#d9cfe8', mur: '#8a4b4a', mur2: '#623547', porte: '#3f2740', toit: '#f1e8f4', neige: '#f4eef6', ombre: '#b3aed8', clair: '#fff6ea', flocon: '#fffaf4', bois: '#5b3a35', charbon: '#2a2440', encre: '#3b3768', nuit: .3 },
};
PAL.nuit = { ciel: ['#0b1636', '#152a5c', '#27477f', '#4d74a8'], m1: ['#27437a', '#3f659a'], m2: ['#1d3568', '#33558a'], loin: '#182c5a', col: ['#7f9bd0', '#5f7dba'], sap: '#10214a', sapn: '#7e98cc', mur: '#4a2f45', mur2: '#33223c', porte: '#1f1630', toit: '#b4c6ea', neige: '#b3c5ea', ombre: '#5a74b4', clair: '#dde8ff', flocon: '#eef4ff', bois: '#3a2a35', charbon: '#101a38', encre: '#14244f', nuit: 1 };
/* Lever et coucher du soleil au centre de la France, d'après la date (aucune position demandée) */
function soleil(d) {
  const r = Math.PI / 180, n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), dec = 23.44 * r * Math.sin(TAU * (284 + n) / 365), b = TAU * (n - 81) / 364;
  const eq = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b), lat = 47 * r;
  const h = Math.acos((Math.sin(-.833 * r) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec))) / r / 15, midi = 12 - 2.4 / 15 - eq / 60 - d.getTimezoneOffset() / 60;
  return { lever: midi - h, coucher: midi + h };
}
let SOL = soleil(new Date());
/* J : l'heure du jeu ; reel = celle du téléphone (les essais mettent reel à false et choisissent h) */
const J = { h: 21, reel: true, pal: null, cle: '' };
function palette(h) {
  const n = PAL.nuit, { lever: l, coucher: c } = SOL, pts = [[l - 1.1, n], [l + .1, PAL.aube], [l + 1.6, PAL.jour], [c - 1.7, PAL.jour], [c - .1, PAL.soir], [c + 1.1, n]];
  if (h <= pts[0][0] || h >= pts[5][0]) return n;
  const i = pts.findIndex(p => h < p[0]), a = pts[i - 1], b = pts[i], t = (h - a[0]) / (b[0] - a[0]); return a[1] === b[1] ? a[1] : mix(a[1], b[1], t);
}
const EV = { noel: null, etoiles: [], aurore: 0, veut: 0, renard: null, hibou: null, feux: null, cadeaux: [], guirlande: false, meteo: 0, etincelles: [], dans: null, coeurs: [], tirs: [], taches: [], chien: null, lutin: null, ecureuil: null, suie: 0, clin: 0 };
function lune() { // elle traverse le ciel entre le coucher et le lever
  const d = 24 - SOL.coucher + SOL.lever, f = ((J.h - SOL.coucher + 24) % 24) / d, R = borne(Math.min(W, H) * .115, 34, 70);
  return { x: W * (.86 - .56 * borne(f, 0, 1)), y: H * (.36 - .15 * Math.sin(Math.PI * borne(f, 0, 1)) * 1.1) - (f > 1 ? 0 : 0), R, a: borne((J.pal.nuit - .35) * 2, 0, 1) };
}
const semis = Array.from({ length: 170 }, () => [Math.random(), Math.random() ** 1.4 * .8, rnd(.5, 1.6), rnd(0, TAU), rnd(.6, 2.4)]);
function majHeure() {
  const d = new Date(), mois = d.getMonth(), jour = d.getDate();
  if (J.reel) J.h = d.getHours() + d.getMinutes() / 60;
  const q = Math.round(J.h * 30) / 30, cle = q + '|' + new Date().getDate(); if (cle === J.cle) return; J.cle = cle; SOL = soleil(new Date());
  J.pal = palette(q); Object.assign(TEINTE, { neige: J.pal.neige, ombre: J.pal.ombre, clair: J.pal.clair, flocon: J.pal.flocon, bois: J.pal.bois, charbon: J.pal.charbon });
  aide.style.color = J.pal.encre; peindreFond(M);
  if (J.reel) { const n = J.pal.nuit > .8 ? 'nuit' : J.h < SOL.lever + 1 ? 'aube' : J.h > SOL.coucher - 1.2 ? 'soir' : 'jour'; score.ciel = Array.isArray(score.ciel) ? score.ciel : []; if (!score.ciel.includes(n)) { score.ciel.push(n); ecrire('neige.v1', score); } }
  EV.guirlande = mois === 11 || (mois === 0 && jour < 7); EV.noelJour = mois === 11 && jour === 24; EV.nouvelAn = (mois === 11 && jour === 31) || (mois === 0 && jour === 1);
}

/* ---------- Le ciel, redessiné à chaque image ---------- */
function ciel() {
  const p = J.pal, n = p.nuit;
  g.fillStyle = degrade(g, 0, M.y, ...p.ciel); g.fillRect(0, 0, W, H);
  if (n > .4) { g.fillStyle = '#ffffff'; const a = borne((n - .4) * 1.8, 0, 1); for (const [x, y, r, ph, v] of semis) { g.globalAlpha = a * (.55 + .45 * Math.sin(T * v + ph)) * (1 - y * .7); g.beginPath(); g.arc(x * W, y * M.y, r, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  if (EV.aurore > .01) aurore(EV.aurore * borne((n - .3) * 1.6, 0, 1));
  const f = (J.h - SOL.lever) / (SOL.coucher - SOL.lever);
  if (f > -.12 && f < 1.12) { const x = W * (.2 + .54 * f), y = M.y * (.8 - .56 * Math.sin(Math.PI * f)); halo(g, x, y, 260, '#ffedc299'); g.fillStyle = melange('#fff3d6', '#ffffff', borne(Math.sin(Math.PI * f), 0, 1)); g.beginPath(); g.arc(x, y, 32, 0, TAU); g.fill(); }
  for (const e of EV.etoiles) { const x = e.x + e.vx * e.t, y = e.y + e.vy * e.t, a = Math.sin(Math.PI * borne(e.t / e.d, 0, 1)), q = g.createLinearGradient(x, y, x - e.vx * .22, y - e.vy * .22); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = q; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - e.vx * .22, y - e.vy * .22); g.stroke(); halo(g, x, y, 12, '#ffffffcc'); }
  const l = lune(); if (l.a > 0) {
    g.globalAlpha = l.a; halo(g, l.x, l.y, l.R * 3.4, '#dfe9ff4d'); g.fillStyle = '#fbf3da'; g.beginPath(); g.arc(l.x, l.y, l.R, 0, TAU); g.fill();
    g.fillStyle = '#e6dcc0'; for (const [a, b, r] of [[-.35, -.25, .2], [.3, .1, .26], [-.15, .42, .14], [.22, -.5, .11], [-.58, .22, .1]]) { g.beginPath(); g.arc(l.x + a * l.R, l.y + b * l.R, r * l.R, 0, TAU); g.fill(); } g.globalAlpha = 1;
  }
  if (EV.feux) feux();
  if (EV.noel) traineau();
}
let voileA; // une colonne d'aurore, étirée à chaque pas : pas de flou ni de filtre
function aurore(a) {
  if (!voileA) { voileA = document.createElement('canvas'); voileA.width = 2; voileA.height = 128; const q = voileA.getContext('2d'), d = q.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, 'rgba(180,110,255,0)'); d.addColorStop(.35, 'rgba(150,120,255,.35)'); d.addColorStop(.75, 'rgba(90,255,190,.75)'); d.addColorStop(1, 'rgba(120,255,210,0)'); q.fillStyle = d; q.fillRect(0, 0, 2, 128); }
  for (let b = 0; b < 3; b++) for (let x = 0; x < W; x += 6) {
    const u = x / 210 + b * 2.1, y = H * (.2 + b * .08) + Math.sin(u + T * .22) * 34 + Math.sin(u * 2.7 - T * .31) * 13, h = H * (.2 + .05 * Math.sin(u * 1.7 + T * .4));
    g.globalAlpha = a * (.34 + .24 * Math.sin(u * 3.1 + T * .9 + b)) * (1 - b * .2); g.drawImage(voileA, x, y - h * .7, 6, h);
  }
  g.globalAlpha = 1;
}

/* ---------- Le Père Noël ---------- */
function appelerNoel() { if (EV.noel) return; voir('noel'); score.noels = (score.noels || 0) + 1; ecrire('neige.v1', score); if (score.noels >= 5) gagnerTenue('renne'); const l = lune(); EV.noel = { t: 0, l, lache: false, tinte: 0, s: l.R / 52, pal: J.pal.nuit }; }
const trajet = (n, x) => n.l.y + (x - n.l.x) * -.1 + Math.sin((x - n.l.x) / 85) * 9;
function renne(s, ph, nez) {
  g.save(); g.scale(s, s); g.lineWidth = 2.1; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.ellipse(0, 0, 10, 4.6, -.08, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(6, -3); g.lineTo(12, -12); g.lineTo(15.5, -10); g.lineTo(10, 1); g.fill(); g.beginPath(); g.ellipse(16, -12, 4.6, 2.5, .35, 0, TAU); g.fill();
  g.lineWidth = 1.3; g.beginPath(); g.moveTo(13, -14); g.quadraticCurveTo(9, -18, 11, -23); g.moveTo(10.6, -18); g.lineTo(7, -20.5); g.moveTo(14, -14); g.quadraticCurveTo(14, -19, 17, -22); g.moveTo(14.6, -18.5); g.lineTo(19, -18.5); g.moveTo(-10, -2); g.lineTo(-13, -5); g.stroke();
  g.lineWidth = 1.9; for (const [x, d] of [[7, 0], [4, 1.1], [-6, Math.PI], [-8.5, 4]]) { const a = Math.sin(ph + d) * .85; g.beginPath(); g.moveTo(x, 2); g.lineTo(x + Math.sin(a) * 6, 8); g.lineTo(x + Math.sin(a) * 9 - Math.cos(ph + d) * 3 - 1, 13); g.stroke(); }
  if (nez) { halo(g, 20.5, -11, 9, '#ff4a3acc'); g.fillStyle = '#ff5a45'; g.beginPath(); g.arc(20.4, -11, 1.7, 0, TAU); g.fill(); } g.restore();
}
function traineau() {
  const n = EV.noel, s = n.s, x = -130 * s + n.t * (W + 330 * s) / n.duree, c = '#0a0f26';
  n.x = x; n.y = trajet(n, x); g.fillStyle = g.strokeStyle = c;
  // harnais et rennes, par paires
  const pos = [62, 92, 122, 152].map(d => { const X = x + d * s; return [X, trajet(n, X) - 3 * s]; });
  g.lineWidth = 1.1 * s; g.beginPath(); g.moveTo(x + 24 * s, n.y - 2 * s); for (const [X, Y] of pos) g.lineTo(X, Y - 4 * s); g.stroke();
  pos.forEach(([X, Y], i) => { for (const d of [1, 0]) { g.save(); g.translate(X - d * 5 * s, Y - d * 3 * s); g.rotate(-.1 + Math.sin(T * 7 + i) * .04); g.fillStyle = g.strokeStyle = c; renne(s * .92, T * 13 + i * 1.3 + d, i === 3 && !d); g.restore(); } });
  g.save(); g.translate(x, n.y); g.rotate(-.1 + Math.sin(T * 5) * .02); g.scale(s, s); g.fillStyle = g.strokeStyle = c; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-26, -16); g.quadraticCurveTo(-31, -4, -20, 5); g.lineTo(14, 5); g.quadraticCurveTo(28, 4, 25, -11); g.quadraticCurveTo(19, -12, 17, -5); g.quadraticCurveTo(4, -2, -6, -5); g.quadraticCurveTo(-18, -7, -26, -16); g.fill();
  g.lineWidth = 2; g.beginPath(); g.moveTo(-25, 11); g.lineTo(22, 11); g.quadraticCurveTo(32, 10, 29, 2); g.moveTo(-14, 5); g.lineTo(-14, 11); g.moveTo(10, 5); g.lineTo(10, 11); g.stroke();
  g.beginPath(); g.ellipse(-14, -14, 11, 13, -.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-18, -24); g.lineTo(-13, -31); g.lineTo(-9, -24); g.fill(); // la hotte
  g.beginPath(); g.ellipse(4, -10, 8, 10, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(5, -23, 5.2, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-.5, -24); g.quadraticCurveTo(1, -34, -7, -31 + Math.sin(T * 9)); g.quadraticCurveTo(4, -37, 10.5, -24.5); g.fill(); g.beginPath(); g.arc(-7.4, -30.5, 2, 0, TAU); g.fill();
  const bras = Math.sin(T * 8) * .25; g.lineWidth = 3.4; g.beginPath(); g.moveTo(6, -14); g.lineTo(14, -20 - bras * 14); g.stroke();
  g.fillStyle = '#8f2430'; g.beginPath(); g.ellipse(4, -9, 5, 6.5, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(1, -26); g.quadraticCurveTo(2, -32, -4, -31); g.quadraticCurveTo(4, -35, 9, -26); g.fill(); g.fillStyle = '#c9cfe6'; g.beginPath(); g.ellipse(7.5, -20, 3.4, 4, 0, 0, TAU); g.fill();
  g.restore();
}

/* ---------- Les autres surprises ---------- */
function etoileFilante() { voir('etoile'); const v = rnd(.8, 1.15) * Math.max(W, 520) * .5, s = Math.random() < .5 ? -1 : 1; EV.etoiles.push({ x: s > 0 ? rnd(.02, .3) * W : rnd(.7, .98) * W, y: rnd(.06, .2) * H, vx: v * s, vy: v * .33, t: 0, d: 1.8 }); note([1568, 2093, 2637], .05, .05); }
function feux() { for (const p of EV.feux.p) { g.globalAlpha = borne(p.t / p.d * 1.6, 0, 1); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } g.globalAlpha = 1; }
function tirerFeux() { voir('feux'); EV.feux = EV.feux || { p: [], t: 0, s: 0 }; EV.feux.t = 9; }
function renard() { if (!EV.renard) { voir('renard'); const s = Math.random() < .5 ? 1 : -1; EV.renard = { x: s > 0 ? -50 : W + 50, s, pause: 0, halte: W * rnd(.4, .65), fait: false }; } }
function dessRenard() {
  const f = EV.renard, y = sol(M, borne(f.x, 0, W), 26), c = melange('#e0752f', J.pal.ombre, J.pal.nuit * .28), b = melange('#fff3e2', J.pal.ombre, J.pal.nuit * .2), o = melange('#5a2c22', J.pal.charbon, .3), marche = f.pause > 0 ? 0 : 1, k = borne(W / 620, .85, 1.15); f.y = y;
  g.save(); g.translate(f.x, y + 2 - Math.abs(Math.sin(f.x / 13)) * 3 * marche); g.scale(f.s * k, k); g.lineCap = 'round';
  g.strokeStyle = o; g.lineWidth = 4; for (const [x, d] of [[-11, 0], [-7, 2.6], [10, 3.4], [14, .8]]) { const a = Math.sin(f.x / 13 + d) * 7 * marche; g.beginPath(); g.moveTo(x, -13); g.lineTo(x + a, -1); g.stroke(); }
  g.save(); g.translate(-16, -19); g.rotate(-.25 + Math.sin(T * 4) * .12); g.fillStyle = c; g.beginPath(); g.moveTo(3, -4); g.quadraticCurveTo(-16, -14, -34, -2); g.quadraticCurveTo(-18, 10, 3, 5); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(-24, -7); g.quadraticCurveTo(-30, -6, -36, -2); g.quadraticCurveTo(-29, 3, -22, 4); g.quadraticCurveTo(-26, -1, -24, -7); g.fill(); g.restore();
  g.fillStyle = c; g.beginPath(); g.ellipse(0, -18, 20, 8.5, 0, 0, TAU); g.fill(); g.fillStyle = b; g.beginPath(); g.ellipse(13, -14, 8, 5, .3, 0, TAU); g.fill();
  const r = f.pause > 0 ? Math.sin(T * 3) * .12 : 0; g.translate(20, -28); g.rotate(r); g.fillStyle = c; g.beginPath(); g.moveTo(-8, -4); g.lineTo(-7, -16); g.lineTo(-1, -9); g.lineTo(5, -16); g.lineTo(7, -5); g.quadraticCurveTo(12, 0, 18, 4); g.quadraticCurveTo(8, 10, -2, 8); g.quadraticCurveTo(-10, 5, -8, -4); g.fill();
  g.fillStyle = b; g.beginPath(); g.moveTo(18, 4); g.quadraticCurveTo(8, 10, -2, 8); g.quadraticCurveTo(5, 5, 7, 2); g.fill(); g.fillStyle = J.pal.charbon; g.beginPath(); g.arc(17.5, 4, 1.9, 0, TAU); g.arc(5, -1, 1.6, 0, TAU); g.fill(); g.restore();
}
function perchoir() { const s = M.ents.filter(e => e.b.length > 1 && e.etat === 'sol').sort((a, b) => a.y + centres(a).at(-1) - b.y - centres(b).at(-1))[0]; if (!s) return { x: M.fumee.x - M.fumee.l * .255, y: M.y - M.fumee.l * .9 }; const r = s.b.at(-1).r; return { x: s.x + penchant(s, s.b.length - 1) + (s.tenue === 'haut' ? r * .1 : 0), y: s.y + centres(s).at(-1) - r * ({ haut: 1.6, couronne: 1.45, sorcier: 1.9, peruvien: 1.6, renne: 1.05, lutin: 1.5, rien: .97, bonnet: 1.58, cache: 1.02, seau: 1.46, echarpe: .97 }[s.tenue] || 1) }; }
function dessHibou() {
  const h = EV.hibou, vol = h.etat !== 'pose', c = melange('#8a6a55', J.pal.ombre, J.pal.nuit * .3), b = melange('#e6d3b8', J.pal.ombre, J.pal.nuit * .25);
  g.save(); g.translate(h.x, h.y); g.fillStyle = c;
  if (vol) { const a = Math.sin(T * 11) * .7; for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.translate(5, -13); g.rotate(-a); g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(14, -13, 27, -2); g.quadraticCurveTo(14, 4, 0, 6); g.fill(); g.restore(); } }
  g.beginPath(); g.ellipse(0, -11, 9, 11.5, 0, 0, TAU); g.fill(); g.fillStyle = b; g.beginPath(); g.ellipse(0, -8, 5.6, 7.5, 0, 0, TAU); g.fill();
  const t = vol ? 0 : Math.sin(T * .9) * 3; g.fillStyle = c; g.beginPath(); g.moveTo(-9, -19); g.lineTo(-8.5, -30); g.lineTo(-3, -26); g.lineTo(3, -26); g.lineTo(8.5, -30); g.lineTo(9, -19); g.quadraticCurveTo(0, -13, -9, -19); g.fill();
  for (const s of [-1, 1]) { g.fillStyle = '#ffd766'; g.beginPath(); g.arc(s * 4 + t * .5, -21, 3.7, 0, TAU); g.fill(); g.fillStyle = '#241a2e'; g.beginPath(); g.ellipse(s * 4 + t * .7, -21, 1.9, (T % 3.4 < .14 ? .2 : 1.9), 0, 0, TAU); g.fill(); }
  g.fillStyle = '#f0762b'; g.beginPath(); g.moveTo(-1.6 + t * .5, -19.4); g.lineTo(1.6 + t * .5, -19.4); g.lineTo(t * .5, -16); g.fill(); g.restore();
}
function dessCadeau(c) {
  const k = 1.1; g.save(); g.translate(c.x, c.y); g.scale(k, k);
  if (!c.pose) { g.rotate(Math.sin(T * 1.8 + c.p) * .13); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; g.beginPath(); for (const x of [-20, -7, 7, 20]) { g.moveTo(0, -18); g.lineTo(x, -46); } g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff3e6' : '#d8413a'; g.beginPath(); g.moveTo(0, -68); g.quadraticCurveTo(-22 + i * 11 - (i < 2 ? 4 : 0), -66, -22 + i * 11, -45); g.quadraticCurveTo(-16.5 + i * 11, -50, -11 + i * 11, -45); g.quadraticCurveTo(-11 + i * 11 + (i > 1 ? 4 : 0), -66, 0, -68); g.fill(); } }
  else { halo(g, 0, -9, 34 + Math.sin(T * 3) * 4, '#ffd98a88'); g.translate(0, -Math.abs(Math.sin(T * 2.4)) * 2); }
  g.fillStyle = '#2f9566'; g.fillRect(-12, -16, 24, 18); g.fillStyle = '#277f56'; g.fillRect(3, -16, 9, 18); g.fillStyle = '#38a873'; g.fillRect(-14, -20, 28, 6); g.fillStyle = '#ffd766'; g.fillRect(-2.5, -20, 5, 22);
  g.strokeStyle = '#ffd766'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(-5, -23.5, 4.6, 2.8, .5, 0, TAU); g.ellipse(5, -23.5, 4.6, 2.8, -.5, 0, TAU); g.stroke(); g.restore();
}
function guirlandes() {
  const l = M.fumee.l, x = M.fumee.x - l * .255, y = M.y + 2 - l * .46, C = ['#ff5a4d', '#ffd14a', '#59d98c', '#5fb4ff'], n = J.pal.nuit; let i = 0;
  for (const s of [-1, 1]) for (let t = .06; t < 1; t += .135) { const X = x + s * l * .6 * t, Y = y - l * .42 + t * l * .48 + l * .075 + Math.sin(t * 23) * 1.5, a = .5 + .5 * Math.sin(T * 2.2 + (i % 2) * Math.PI), c = C[i++ % 4]; if (n > .2) { g.globalAlpha = a * n; halo(g, X, Y, 11, c + 'aa'); } g.globalAlpha = .55 + .45 * a; g.fillStyle = c; g.beginPath(); g.arc(X, Y, 2.5, 0, TAU); g.fill(); } g.globalAlpha = 1;
}
function lueur() { // les fenêtres éclairent la neige
  const n = J.pal.nuit; if (n < .3) return; const l = M.fumee.l, x = M.fumee.x - l * .255, a = Math.round(borne((n - .25) * 150, 0, 110)).toString(16).padStart(2, '0');
  g.save(); traceNeige(M, 0); g.clip(); g.translate(x, M.y - 4); g.scale(1, .34); halo(g, 0, 0, l * 1.25, '#ffb545' + a); g.restore();
}
function dort(e) { return !e.choc && J.pal.nuit > .8 && e.etat === 'sol' && !(P.dedans && Math.hypot(P.x - e.x, P.y - e.y + e.b[0].r) < 150) && !EV.noel && !EV.feux && e !== mode && (T + e.x) % 40 > 6; }
function ronfle(e) { const r = e.b.at(-1).r, y = e.y + centres(e).at(-1); g.fillStyle = J.pal.clair; for (let i = 0; i < 3; i++) { const t = (T * .28 + i / 3) % 1; g.globalAlpha = Math.sin(Math.PI * t) * .9; g.font = `600 ${Math.round(r * (.4 + t * .45))}px Outfit,sans-serif`; g.textAlign = 'center'; g.fillText('z', e.x + r * (1 + t * .9) + Math.sin(t * 7) * 3, y - r * (.5 + t * 1.9)); } g.globalAlpha = 1; }
const voisin = e => M.ents.find(f => f !== e && f.b.length > 1 && f.etat === 'sol' && Math.abs(f.x - e.x) < e.b[0].r + f.b[0].r + 90);
const METEO = [{ nom: 'Neige calme', v: 1, vent: 1, nb: 1, r: 1 }, { nom: 'Gros flocons', v: .75, vent: .7, nb: 1.5, r: 1.9 }, { nom: 'Tempête', v: 2.4, vent: 24, nb: 2.6, r: 1.1 }, { nom: 'Ciel dégagé', v: 1, vent: 1, nb: 0, r: 1 }];
function reglerFlocons() { const nb = Math.min(700, Math.round(borne(W * H / 4200, 60, 330) * METEO[EV.meteo].nb * (calme ? .4 : 1))); M.flocons.length = Math.min(M.flocons.length, nb); while (M.flocons.length < nb) M.flocons.push(flocon(M, EV.meteo < 2)); }
function changerMeteo(i) {
  if (i === 2) EV.brave = M.ents.filter(e => e.b.length > 1); else if (EV.meteo === 2 && EV.brave) { const e = EV.brave.find(e => M.ents.includes(e) && e.b.length > 1); EV.brave = null; if (e) gagner('tempete', e.x + e.b[0].r + 30); }
  EV.meteo = i; reglerFlocons(); if (i === 2) voir('tempete'); }
/* Le hasard : dans combien de secondes arrive chaque surprise. Le temps passe seulement quand le jeu est à l'écran. */
function hasard(dt) {
  const d = EV.dans = EV.dans || { noel: EV.noelJour ? 30 : 140, etoile: rnd(20, 50), autre: rnd(50, 90), meteo: rnd(60, 130), feux: 6 }, nuit = J.pal.nuit > .8;
  if (nuit && (d.noel -= dt) < 0) { appelerNoel(); d.noel = EV.noelJour ? rnd(150, 240) : rnd(480, 720); }
  if (nuit && (d.etoile -= dt) < 0) { if (!EV.noel) etoileFilante(); d.etoile = rnd(45, 120); }
  if (nuit && EV.nouvelAn && (d.feux -= dt) < 0) { tirerFeux(); d.feux = rnd(25, 60); }
  if ((d.autre -= dt) < 0) { d.autre = rnd(80, 170); const c = nuit ? ['aurore', 'renard', 'hibou'] : ['renard'], q = c[Math.random() * c.length | 0]; if (q === 'aurore') { EV.veut = 45; voir('aurore'); } else if (q === 'hibou') hibou(); else renard(); }
  if ((d.meteo -= dt) < 0) { const h = Math.random(); changerMeteo(EV.meteo ? 0 : h < .5 ? 1 : h < .8 ? 2 : 3); d.meteo = EV.meteo === 2 ? 22 : EV.meteo ? rnd(40, 70) : rnd(100, 200); }
}
/* Les souvenirs : la date où chaque surprise a été vue pour la première fois */
const SOUVENIRS = { noel: 'Le Père Noël devant la lune', cadeau: 'Un cadeau tombé du ciel', etoile: 'Une étoile filante', aurore: 'Une aurore boréale', renard: 'Le renard', hibou: 'Le hibou', tempete: 'Une tempête de neige', feux: 'Le feu d’artifice du Nouvel An', geant: 'Un géant de six boules', chute: 'La grande dégringolade', chien: 'Le chien qui rapporte', bataille: 'Un bonhomme qui se venge' };
function voir(id) { if (score.vus[id]) return; const d = new Date(); score.vus[id] = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); ecrire('neige.v1', score); if (id !== 'cadeau') dire('Nouveau souvenir : ' + SOUVENIRS[id] + '.'); }
function note(f, ecart, vol) { const a = son && ac; if (!a) return; f.forEach((h, i) => { const t = a.currentTime + i * ecart, o = a.createOscillator(), v = a.createGain(); o.type = 'sine'; o.frequency.value = h; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .005); v.gain.exponentialRampToValueAtTime(.0008, t + .28); o.connect(v).connect(a.destination); o.start(t); o.stop(t + .3); }); }
function eclat(x, y, n, cs, f) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.2, 1) * f; EV.etincelles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * .3, t: rnd(.5, 1.1), c: cs[i % cs.length], r: rnd(1.2, 2.8) }); } }
function vivre(dt) {
  majHeure(); vieVillage(dt); EV.aurore += ((EV.veut > 0 ? 1 : 0) - EV.aurore) * (1 - Math.exp(-.9 * dt)); if (EV.veut > 0) EV.veut -= dt;
  hasard(dt);
  const n = EV.noel; if (n) {
    n.duree = n.duree || borne(W / 95, 8, 13); n.t += dt; if (n.t > n.duree) EV.noel = null;
    else if (n.x != null) {
      if (Math.random() < .7) EV.etincelles.push({ x: n.x - 26 * n.s, y: n.y + rnd(-4, 9), vx: rnd(-26, 4), vy: rnd(4, 30), t: rnd(.5, 1.5), c: Math.random() < .5 ? '#ffe39a' : '#ffffff', r: rnd(.7, 1.9) });
      if ((n.tinte -= dt) <= 0) { n.tinte = .24; note([2349 + rnd(-40, 40), 2960], .03, .022 * Math.sin(Math.PI * n.t / n.duree)); }
      if (!n.lache && n.x > n.l.x - 10) { n.lache = true; if (EV.cadeaux.length < 3) EV.cadeaux.push({ x: borne(n.x, 40, W - 40), y: n.y + 40, p: rnd(0, 6), pose: false }); }
    }
  }
  for (const c of EV.cadeaux) if (!c.pose) { c.y += 52 * dt; c.x = borne(c.x + Math.sin(T * .9 + c.p) * 14 * dt, 24, W - 24); const s = surf(M, c.x) - 1; if (c.y > s) { c.y = s; c.pose = true; poudre(M, c.x, s, 12, 14); pouf(700, .15); dire('Un cadeau ! Touche-le pour l’ouvrir.'); } }
  EV.etoiles.forEach(e => e.t += dt); EV.etoiles = EV.etoiles.filter(e => e.t < e.d);
  const f = EV.feux; if (f) {
    f.t -= dt; if (f.t > 0 && (f.s -= dt) <= 0) { f.s = rnd(.35, .8); const x = rnd(.12, .88) * W, y = rnd(.1, .34) * H, c = ['#ffd766', '#ff7a6b', '#8fd8ff', '#b8f29a', '#e7a6ff'][Math.random() * 5 | 0], v = rnd(90, 170); for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, u = v * (i % 2 ? 1 : .6); f.p.push({ x, y, vx: Math.cos(a) * u, vy: Math.sin(a) * u, t: 1.5, d: 1.5, c: i % 7 ? c : '#ffffff', r: 2 }); } pouf(260, .22); }
    for (const p of f.p) { p.t -= dt; p.vx *= 1 - 1.5 * dt; p.vy = p.vy * (1 - 1.5 * dt) + 46 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } f.p = f.p.filter(p => p.t > 0); if (f.t <= 0 && !f.p.length) EV.feux = null;
  }
  const r = EV.renard; if (r) { if (r.pause > 0) r.pause -= dt; else { r.x += r.s * 92 * dt; if (!r.fait && (r.x - r.halte) * r.s > 0) { r.fait = true; r.pause = 4; } if (r.x < -70 || r.x > W + 70) EV.renard = null; } }
  const h = EV.hibou; if (h) { const p = perchoir();
    if (h.etat === 'arrive') { h.k += dt / 2.2; const k = Math.min(1, h.k), u = k * k * (3 - 2 * k); h.x = h.x0 + (p.x - h.x0) * u; h.y = h.y0 + (p.y - h.y0) * u + Math.sin(Math.PI * u) * 26; if (k >= 1) { h.etat = 'pose'; h.t = 14; voir('hibou'); note([392, 330], .28, .05); } }
    else if (h.etat === 'pose') { h.x = p.x; h.y = p.y; if ((h.t -= dt) < 0) h.etat = 'part'; } else { h.x += 130 * dt; h.y -= 95 * dt; if (h.y < -40 || h.x > W + 40) EV.hibou = null; } }
  for (const p of EV.etincelles) { p.t -= dt; p.vy += 40 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } EV.etincelles = EV.etincelles.filter(p => p.t > 0);
}
function hibou() { if (!EV.hibou) EV.hibou = { etat: 'arrive', k: 0, x0: -30, y0: H * .22, x: -30, y: H * .22 }; }
/* Chaque cadeau ouvert donne la première tenue qui manque */
const CADEAUX = { lutin: 'Un bonnet de lutin', lunettes: 'Des lunettes', guirlande: 'Une guirlande', noeud: 'Un nœud papillon', moustache: 'Une moustache', peruvien: 'Un bonnet péruvien', pipe: 'Une pipe à bulles', balai: 'Un balai', cape: 'Une cape', sorcier: 'Un chapeau de sorcier' };
const EXPLOITS = { couronne: () => 'La couronne se gagne en bâtissant un géant de cinq boules.', renne: () => `Les bois de renne se gagnent en voyant passer le Père Noël cinq fois (${Math.min(5, score.noels || 0)} / 5).` };
function gagnerTenue(id) { if (score.tenues.includes(id)) return; score.tenues.push(id); ecrire('neige.v1', score); setTimeout(() => { note([784, 988, 1175, 1568], .08, .08); dire({ couronne: 'Cinq boules ! Tu gagnes la couronne.', renne: 'Cinq Pères Noël vus ! Tu gagnes les bois de renne.' }[id]); }, 900); }
function ouvrirCadeau() { const c = EV.cadeaux.find(c => c.pose && Math.hypot(P.x - c.x, P.y - c.y + 10) < 32); if (!c) return false; EV.cadeaux.splice(EV.cadeaux.indexOf(c), 1); eclat(c.x, c.y - 12, 44, ['#ffd766', '#ff7a6b', '#ffffff', '#59d98c'], 170); note([784, 988, 1175, 1568], .08, .08); voir('cadeau');
  const t = Object.keys(CADEAUX).find(k => !score.tenues.includes(k)); if (t) score.tenues.push(t); ecrire('neige.v1', score); sauver();
  dire(t ? CADEAUX[t] + ' ! ' + (tactile ? 'Touche' : 'Clique sur') + ' un bonhomme pour l’habiller.' : 'Des paillettes ! Tu as déjà toutes les tenues.'); return true; }

/* ---------- Le village : secrets et décors ----------
   Chaque secret trouvé donne un décor (dessins.js) ; score.secrets garde la date. M.decors = ceux qui sont posés. */
const SECRETS = {
  porte: { nom: 'La porte du chalet', indice: 'Toc, toc, toc… Quelqu’un habite ici.' },
  lune: { nom: 'L’amie la lune', indice: 'Elle te regarde. Salue-la trois nuits différentes.', compte: () => [(score.lune || []).length, 3] },
  etoile: { nom: 'L’étoile attrapée', indice: 'Elle file très vite. Attrape-la du bout du doigt.' },
  cheminee: { nom: 'Le ramoneur', indice: 'Il fume, ce toit. Et si une boule tombait dedans ?' },
  sapin: { nom: 'L’habitant du sapin', indice: 'Quelqu’un dort dans un grand sapin. Secoue-le bien.' },
  renard: { nom: 'Le renard apprivoisé', indice: 'Il traverse la neige sans bruit et adore les caresses.' },
  hibou: { nom: 'Bonsoir, hibou', indice: 'Il aime les chapeaux et les nuits calmes. Dis-lui bonsoir.' },
  ciel: { nom: 'Une journée entière', indice: 'Viens voir l’aube, le jour, le crépuscule et la nuit.', compte: () => [(score.ciel || []).length, 4] },
  tempete: { nom: 'Debout dans le vent', indice: 'Quand la tempête hurle, un bonhomme doit tenir bon.' },
  cinq: { nom: 'La chorale', indice: 'À cinq, les bonshommes se mettent à chanter.' },
  geant: { nom: 'Toujours plus haut', indice: 'Six boules, pas une de moins.' },
};
const aujourdhui = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const tailleDecor = () => borne(Math.min(W, H * 1.4) / 520, .8, 1.15);
const teinter = col => J.pal.nuit > .05 ? melange(col, J.pal.ombre, J.pal.nuit * .3) : col;
function contexte(k) { return { T, n: J.pal.nuit, t: teinter, halo, neige: J.pal.clair, k, cm: M.rmax / 60, date: new Date(), dort: J.pal.nuit > .5 && !EV.renard }; }
function poser(id, x, y, plus) { const b = 22, d = { id, x: borne(x, b, W - b), y: y ?? surf(M, borne(x, 0, W)), vy: 0, saut: 0, tenu: false, n: 0, ...plus }; M.decors.push(d); return d; }
function placeLibre(x) { // le plus près de x, loin des autres décors
  let mieux = x, s0 = -1e9; for (let i = 0; i < 24; i++) { const q = 30 + (W - 60) * i / 23, d = Math.min(60, ...M.decors.map(d => Math.abs(d.x - q)), ...M.ents.map(e => Math.abs(e.x - q) - e.b[0].r + 20)), s = d * 6 - Math.abs(q - x); if (s > s0) { s0 = s; mieux = q; } } return mieux;
}
function gagner(id, x, y) {
  if (score.secrets[id]) return false; score.secrets[id] = aujourdhui(); ecrire('neige.v1', score);
  const d = poser(id, id === 'etoile' ? x : placeLibre(borne(x, 30, W - 30)), y ?? surf(M, borne(x, 0, W)) - 130); eclat(d.x, d.y - 20, 50, ['#ffd766', '#ffffff', '#8fd8ff', '#ff9ad0'], 180);
  setTimeout(() => { note([523, 659, 784, 1047, 1319], .09, .09); dire('Secret trouvé ! Tu gagnes : ' + DES.decors[id].nom.toLowerCase() + '. Fais glisser ce décor où tu veux.'); sauver(); }, 350); return true;
}
function poserDecors(m, dt) {
  const s = m.decors.find(d => d.id === 'sapin'), k = tailleDecor(), libre = m.decors.find(d => d.id === 'etoile'), haut = Math.max(0, ...m.ents.filter(e => e.b.length > 1 && e.etat === 'sol').map(taille));
  if (libre) libre.cime = !!s && !libre.tenu && (libre.cime || Math.abs(libre.x - s.x) < 30 * k);
  for (const d of m.decors) {
    if (d.id === 'geant') { const v = 50 * Math.max(3, Math.ceil((haut + 15) / 50)); d.cm = (d.cm || 150) + (v - (d.cm || 150)) * (1 - Math.exp(-3 * dt)); }
    d.saut *= Math.exp(-3.4 * dt); d.tour = (d.tour || 0) + dt * (.7 + (EV.meteo === 2 ? 7 : 0) + d.saut * 14);
    if (d.vx) { d.x = borne(d.x + d.vx * dt, 34, W - 34); d.vx *= Math.exp(-1.5 * dt); if (Math.abs(d.vx) < 8) d.vx = 0; else if (Math.random() < .5) m.grains.push({ x: d.x - Math.sign(d.vx) * 24, y: surf(m, d.x) - 2, vx: -d.vx * .3, vy: rnd(-80, -20), r: rnd(.8, 2), t: .5 }); }
    if (d.tenu) { const q = 1 - Math.exp(-22 * dt); d.x += (borne(P.x + P.dx, 18, W - 18) - d.x) * q; d.y += (Math.min(P.y + P.dy, m.base(d.x) + 40) - d.y) * q; d.vy = 0; d.vx = 0; continue; }
    if (d.cime) { d.x = s.x; d.y = s.y - 72 * k; d.vy = 0; continue; }
    const y = surf(m, d.x) + 3; if (d.y < y - 1) { d.vy += 1300 * dt; d.y += d.vy * dt; if (d.y >= y) { d.y = y; if (d.vy > 150) { pouf(480, .22); poudre(m, d.x, y, 12, 16); } d.vy = 0; } } else { d.y += (y - d.y) * (1 - Math.exp(-14 * dt)); d.vy = 0; }
  }
}
function dessDecors() {
  const k = tailleDecor(); for (const d of [...M.decors].sort((a, b) => (a.id === 'etoile') - (b.id === 'etoile') || (b.id === 'geant') - (a.id === 'geant'))) {
    g.save(); g.translate(d.x, d.y - Math.abs(Math.sin(d.saut * 9)) * d.saut * 14); g.scale(k * (d.tenu ? 1.08 : 1), k * (d.tenu ? 1.08 : 1)); DES.decors[d.id].d(g, contexte(k), d); g.restore();
  }
}
function sousDecor() {
  const k = tailleDecor(), marge = tactile ? 6 : 4;
  return [...M.decors].sort((a, b) => (b.id === 'etoile') - (a.id === 'etoile')).find(d => { const q = DES.decors[d.id], h = d.id === 'geant' ? (d.cm || 150) * M.rmax / 60 : (d.cime ? 16 : q.h) * k; return Math.abs(P.x - d.x) < Math.max(16, q.l * k) + marge && P.y > d.y - h - marge && P.y < d.y + (d.cime ? 14 : 8); }) || null;
}
function toucherDecor(d) {
  d.saut = 1; const id = d.id;
  if (id === 'porte') { d.off = !d.off; note([d.off ? 440 : 660], 0, .06); }
  else if (id === 'sapin') { d.n = (d.n + 1) % 9; note([523 + 80 * d.n], 0, .07); }
  else if (id === 'ciel') { const t = new Date(); note([659, 523, 587, 392], .32, .08); dire('Il est ' + t.getHours() + ' h ' + String(t.getMinutes()).padStart(2, '0') + '.'); }
  else if (id === 'cheminee') { d.vx = (d.x > W / 2 ? -1 : 1) * 420; pouf(900, .2); }
  else if (id === 'cinq') eclat(d.x, d.y - 24, 22, ['#ffb13c', '#ffe59a', '#ff7a2f'], 120);
  else if (id === 'hibou') note([2093, 2637, 2349, 2794], .07, .05);
  else if (id === 'geant') { const g = M.ents.filter(e => e.b.length > 1).map(taille); dire(g.length ? 'Le plus grand d’ici mesure ' + Math.max(...g) + ' cm.' : 'Personne à mesurer pour l’instant.'); }
  else if (id === 'renard') { if (J.pal.nuit <= .5 && !EV.renard) renard(); else note([330, 294], .2, .05); }
  else { note([880, 1175, 1568], .07, .06); eclat(d.x, d.y - 40, 14, ['#ffe39a', '#ffffff'], 90); }
}
/* Ce qui bouge et qu'on attrape du bout du doigt : étoile filante, hibou, renard, chien */
function fugitif() {
  const e = EV.etoiles.find(e => e.t < e.d && Math.hypot(P.x - e.x - e.vx * e.t, P.y - e.y - e.vy * e.t) < 75);
  if (e) { const x = e.x + e.vx * e.t, y = e.y + e.vy * e.t; EV.etoiles.splice(EV.etoiles.indexOf(e), 1); eclat(x, y, 40, ['#ffe39a', '#ffffff'], 200); note([2093, 2637, 3136], .06, .07); if (!gagner('etoile', x, y)) dire('Attrapée ! Fais un vœu.'); return true; }
  const h = EV.hibou; if (h && Math.hypot(P.x - h.x, P.y - h.y + 14) < 28) { note([392, 330, 392], .26, .08); EV.coeurs.push({ x: h.x, y: h.y - 34, t: 1.4 }); if (h.etat === 'pose') h.t = Math.max(h.t, 5); gagner('hibou', h.x + 50); return true; }
  const r = EV.renard; if (r && r.y && Math.abs(P.x - r.x) < 40 && Math.abs(P.y - r.y + 18) < 32) { r.pause = Math.max(r.pause, 3); r.fait = true; r.calin = 2.4; note([523, 659], .12, .06); for (let i = 0; i < 3; i++) EV.coeurs.push({ x: r.x + rnd(-18, 18), y: r.y - 44 - i * 6, t: 1.3 + i * .25 }); gagner('renard', r.x); return true; }
  const c = EV.chien; if (c && c.y && Math.abs(P.x - c.x) < 34 && Math.abs(P.y - c.y + 20) < 32) { aboyer(); if (c.etat === 'assis') c.t = Math.max(c.t, 4); EV.coeurs.push({ x: c.x + c.s * 8, y: c.y - 52, t: 1.4 }); return true; }
  return false;
}
/* Un appui bref dans le décor : la lune, la porte, un sapin */
function toquer() {
  const l = lune(); if (l.a > .5 && Math.hypot(P.x - l.x, P.y - l.y) < l.R + 8) {
    EV.clin = 2.2; note([1047, 1319, 1568], .1, .07); const nuit = aujourdhui(new Date(Date.now() - 432e5)); score.lune = Array.isArray(score.lune) ? score.lune : [];
    if (!score.secrets.lune) { if (!score.lune.includes(nuit)) { score.lune.push(nuit); ecrire('neige.v1', score); } if (score.lune.length >= 3) gagner('lune', l.x); else dire('La lune te fait un clin d’œil. Reviens la saluer une autre nuit (' + score.lune.length + ' / 3).'); } return;
  }
  const L = M.fumee.l, cx = M.fumee.x - L * .255;
  if (Math.abs(P.x - cx - L * .005) < L * .085 + 12 && P.y > M.y - L * .4 && P.y < M.y + 12) {
    const t = EV.toc; EV.toc = { n: t && T - t.quand < 2.5 ? t.n + 1 : 1, quand: T }; const a = son && ac; if (a) { pouf(240, .5); note([180], 0, .12); }
    if (EV.toc.n >= 3 && !EV.lutin) { EV.toc = null; EV.lutin = { t: 0, dit: false }; } return;
  }
  const s = (M.sapins || []).findLast(s => P.y > s.y - s.h && P.y < s.y - s.h * .1 && Math.abs(P.x - s.x) < s.h * .27 * Math.max(.25, (P.y - s.y + s.h) / s.h) + 8);
  if (s) {
    const q = EV.secoue; EV.secoue = { i: s.x, n: q && q.i === s.x && T - q.quand < 5 ? q.n + 1 : 1, quand: T }; pouf(1400, .2);
    for (let i = 0; i < 16; i++) { const v = Math.random(); EV.etincelles.push({ x: s.x + rnd(-1, 1) * s.h * .25 * v, y: s.y - s.h * (1 - v * .85), vx: rnd(-20, 20), vy: rnd(10, 50), t: rnd(.6, 1.4), c: J.pal.clair, r: rnd(1.2, 3.2) }); }
    if (EV.secoue.n >= 4 && !EV.ecureuil) { EV.secoue = null; EV.ecureuil = { x: s.x + 18, t: 0 }; note([1319, 1568, 1319], .08, .06); if (!gagner('sapin', s.x)) dire('L’écureuil râle : il dormait !'); }
  }
}
/* Une boule qui tombe dans la cheminée */
function ramoner(m, e) {
  const f = m.fumee, b = e.b[0]; if (!f || e.vy < -250 || Math.abs(e.x - f.x) > f.l * .1 + b.r * .55 || Math.abs(e.y + b.r - f.y) > 22) return false;
  m.ents.splice(m.ents.indexOf(e), 1); poudre(m, f.x, f.y, 22, b.r + 8); pouf(200, .5); note([196, 165], .16, .09); EV.suie = 5; eclat(f.x, f.y - 6, 46, ['#2a2632', '#4a4454', '#171420'], 190); if (!gagner('cheminee', f.x + 70)) dire('Atchoum ! fait la cheminée.'); setTimeout(sauver, 0); return true;
}
/* ---------- Le chien ---------- */
function aboyer() { const a = son && ac; if (!a) return; for (const q of [0, .17]) { const t = a.currentTime + q, o = a.createOscillator(), v = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(260, t + .11); v.gain.setValueAtTime(.16, t); v.gain.exponentialRampToValueAtTime(.001, t + .13); o.connect(v).connect(a.destination); o.start(t); o.stop(t + .14); } }
function appelerChien(e) {
  if (EV.chien || (score.vus.chien && Math.random() < .35)) return; const s = e.vx > 0 ? 1 : -1;
  EV.chien = { x: s > 0 ? -50 : W + 50, s, but: e, chez: borne(P.sx || W / 2, 60, W - 60), etat: 'va', pas: 0, t: 0 }; aboyer();
}
function vieChien(dt) {
  const c = EV.chien; if (!c) return; const b = c.but, la = b && M.ents.includes(b); c.y = surf(M, borne(c.x, 0, W)) + 2;
  const court = (x, v) => { c.s = x > c.x ? 1 : -1; c.x += c.s * Math.min(v * dt, Math.abs(x - c.x)); c.pas += v * dt / 11; return Math.abs(x - c.x) < 3; }, assis = t => { c.etat = 'assis'; c.t = t; c.pas = 0; c.but = null; };
  if (c.etat === 'va') { if (!la || (b.etat !== 'sol' && b.etat !== 'air')) assis(4); else if (court(b.x - Math.sign(b.x - c.x) * Math.min(b.b[0].r + 20, Math.abs(b.x - c.x)), 300) && b.etat === 'sol') { b.etat = 'gueule'; c.etat = 'porte'; voir('chien'); } }
  else if (c.etat === 'porte') { if (!la || b.etat !== 'gueule') { assis(6); aboyer(); } else { const fini = court(c.chez, 190); b.x = borne(c.x + c.s * (26 + b.b[0].r * .7), 12, W - 12); b.y = c.y - 25; if (fini) { b.etat = 'air'; b.vx = c.s * 40; b.vy = -60; b.eboule = 1; assis(6); aboyer(); setTimeout(sauver, 900); } } }
  else if (c.etat === 'assis') { if ((c.t -= dt) < 0) { c.etat = 'part'; c.loin = c.x < W / 2 ? -70 : W + 70; } }
  else if (court(c.loin, 230)) EV.chien = null;
}
function dessChien() { const c = EV.chien; if (!c.y) return; const k = borne(W / 620, .85, 1.1); g.save(); g.translate(c.x, c.y); g.scale(k, k); DES.chien(g, contexte(1), { s: c.s, pas: c.etat === 'assis' ? null : c.pas }); g.restore(); }
/* ---------- La bataille : un bonhomme touché renvoie une boule sur l'écran ---------- */
function riposter(e) { const n = e.b.length - 2; EV.tirs.push({ x: e.x + penchant(e, n) + e.b[n].r, y: e.y + centres(e)[n], t: 0, tx: W * rnd(.25, .75), ty: H * rnd(.22, .5), s: rnd(0, 9) }); e.ecrase = .7; pouf(1100, .2); }
function dessTirs() {
  for (const p of EV.taches) { g.save(); g.globalAlpha = borne(p.t, 0, 1) * .96; g.translate(p.x, p.y + (3.4 - p.t) ** 2 * 7); g.scale(1, 1 + (3.4 - p.t) * .06); DES.tache(g, '#a9b5dc', p.r * 1.05, p.s); DES.tache(g, '#f7f9ff', p.r, p.s); g.restore(); }
  for (const p of EV.tirs) { const u = p.t / .6; g.fillStyle = '#c4cdea'; const x = p.x + (p.tx - p.x) * u, y = p.y + (p.ty - p.y) * u - Math.sin(Math.PI * u) * 60, r = 7 + 52 * u * u; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#f7f9ff'; g.beginPath(); g.arc(x - r * .1, y - r * .1, r * .88, 0, TAU); g.fill(); }
  for (const c of EV.coeurs) { g.globalAlpha = borne(c.t * 1.5, 0, 1); DES.coeur(g, c.x + Math.sin(c.t * 5) * 4, c.y - (1.5 - c.t) * 26, 7); } g.globalAlpha = 1;
}
function vieVillage(dt) {
  if (EV.suie > 0) EV.suie -= dt; if (EV.clin > 0) EV.clin -= dt; vieChien(dt);
  for (const c of EV.coeurs) c.t -= dt; EV.coeurs = EV.coeurs.filter(c => c.t > 0); for (const p of EV.taches) p.t -= dt; EV.taches = EV.taches.filter(p => p.t > 0);
  for (const p of [...EV.tirs]) if ((p.t += dt) >= .6) { EV.tirs.splice(EV.tirs.indexOf(p), 1); EV.taches.push({ x: p.tx, y: p.ty, t: 3.4, r: rnd(.17, .23) * Math.min(W, H), s: p.s }); pouf(520, .6); if (!calme && navigator.vibrate) navigator.vibrate(35); voir('bataille'); }
  const l = EV.lutin; if (l) { l.t += dt; if (!l.dit && l.t > .7) { l.dit = true; note([440, 392, 440, 349], .13, .07); const x = M.fumee.x - M.fumee.l * .255 + M.fumee.l * .3;
    if (!gagner('porte', x + 30)) { if (score.lutin !== aujourdhui()) { score.lutin = aujourdhui(); ecrire('neige.v1', score); const q = borne(x, 30, W - 30); EV.cadeaux.push({ x: q, y: surf(M, q) - 1, p: 0, pose: true }); poudre(M, q, surf(M, q), 14, 16); dire('« Encore toi ? Tiens, un cadeau, et laisse-moi dormir ! »'); } else dire('« Reviens demain ! »'); } } if (l.t > 4.2) EV.lutin = null; }
  if (EV.ecureuil && (EV.ecureuil.t += dt) > 4) EV.ecureuil = null;
  if (!score.secrets.ciel && (score.ciel || []).length >= 4) gagner('ciel', W * .5);
  if (!score.secrets.cinq && !P.tenu) { const c = M.ents.filter(e => e.b.length > 1 && e.etat === 'sol'); if (c.length >= 5 && gagner('cinq', W * .5)) for (const e of c) for (let i = 0; i < 2; i++) EV.coeurs.push({ x: e.x, y: e.y + centres(e).at(-1) - 40, t: 1.5 + i * .5 }); }
}
function dessLune() { if (!(EV.clin > 0)) return; const l = lune(), a = borne(Math.min(EV.clin, 2.2 - EV.clin) * 5, 0, 1), R = l.R; g.globalAlpha = a; g.fillStyle = '#fbf3da'; g.beginPath(); g.arc(l.x, l.y, R * .8, 0, TAU); g.fill(); g.strokeStyle = g.fillStyle = '#8a7444'; g.lineWidth = R * .08; g.lineCap = 'round'; g.beginPath(); g.arc(l.x - R * .3, l.y - R * .12, R * .09, 0, TAU); g.fill(); g.beginPath(); g.moveTo(l.x + R * .16, l.y - R * .12); g.quadraticCurveTo(l.x + R * .3, l.y - R * .22, l.x + R * .44, l.y - R * .12); g.stroke(); g.beginPath(); g.arc(l.x, l.y + R * .08, R * .4, .35, Math.PI - .35); g.stroke(); g.fillStyle = '#f0b9a066'; for (const s of [-1, 1]) { g.beginPath(); g.arc(l.x + s * R * .5, l.y + R * .16, R * .13, 0, TAU); g.fill(); } g.globalAlpha = 1; }
function dessVillage() {
  const L = M.fumee.l, x = M.fumee.x - L * .255, y = M.y + 2, h = L * .46;
  if (EV.lutin) { const a = borne(Math.min(EV.lutin.t * 5, (4.2 - EV.lutin.t) * 5), 0, 1); g.globalAlpha = a; g.fillStyle = '#ffd98a'; g.beginPath(); g.roundRect(x - L * .08, y - h * .72, L * .17, h * .72, [L * .08, L * .08, 0, 0]); g.fill(); halo(g, x, y - h * .35, L * .4, '#ffcf7388'); g.globalAlpha = 1; g.save(); g.translate(x + L * .02, Math.min(y, surf(M, x) + 4)); DES.lutin(g, contexte(1), L / 110, EV.lutin.t); g.restore(); }
  if (EV.ecureuil) { const q = EV.ecureuil, Y = surf(M, q.x) + 2; g.save(); g.translate(q.x, Y); DES.ecureuil(g, contexte(1), q.t); g.restore(); }
}

/* ---------- Aide, menu, boucle ---------- */
const $ = id => document.getElementById(id);
const pluriel = n => n + (n > 1 ? ' bonshommes de neige' : ' bonhomme de neige');
let minuteur;
function dire(txt) {
  const s = [tactile ? 'Glisse le doigt sur la neige pour rouler une boule.' : 'Passe la souris sur la neige pour rouler une boule.',
    tactile ? 'Elle grossit ! Soulève-la en tirant vers le haut.' : 'Elle grossit ! Clique dessus pour l’attraper.',
    'Pose-la sur une boule plus grosse.', score.habille || !M.ents.some(e => e.b.length > 1) ? '' : (tactile ? 'Touche' : 'Clique sur') + ' un bonhomme pour changer sa tenue.'][M.etape];
  clearTimeout(minuteur); aide.textContent = txt || s; aide.style.top = M.aideY + 'px';
  if (txt) minuteur = setTimeout(dire, Math.max(2600, txt.length * 65));
}
/* ---------- La garde-robe : toucher un bonhomme sans le déplacer ---------- */
const ACC = ['lunettes', 'guirlande', 'noeud', 'moustache', 'pipe', 'balai', 'cape']; // se portent en plus du chapeau
const VETEMENTS = [['rien', 'Sans chapeau'], ['haut', 'Haut-de-forme'], ['bonnet', 'Bonnet'], ['echarpe', 'Écharpe'], ['cache', 'Cache-oreilles'], ['seau', 'Seau'], ['lutin', 'Bonnet de lutin'], ['lunettes', 'Lunettes'], ['guirlande', 'Guirlande'], ['noeud', 'Nœud papillon'], ['moustache', 'Moustache'], ['peruvien', 'Bonnet péruvien'], ['pipe', 'Pipe à bulles'], ['balai', 'Balai'], ['cape', 'Cape'], ['sorcier', 'Chapeau de sorcier'], ['couronne', 'Couronne'], ['renne', 'Bois de renne']].sort((a, b) => ACC.includes(a[0]) - ACC.includes(b[0]));
function habiller(e) {
  if (e === mode) return; coffre(false); mode = e; $('note').hidden = true; $('garde-robe').hidden = !e; if (!e) return;
  if (!score.habille) { score.habille = true; ecrire('neige.v1', score); } dire(); vitrine();
}
function vitrine() {
  const e = mode, vrai = g, formes = vitrine.formes = vitrine.formes || [boule(15), boule(10.5)], zone = $('vetements'), garde = zone.scrollLeft; zone.textContent = '';
  for (const [id, nom] of VETEMENTS) {
    const acc = ACC.includes(id), ferme = (CADEAUX[id] || EXPLOITS[id]) && !score.tenues.includes(id), b = document.createElement('button'), c = document.createElement('canvas');
    b.id = 't-' + id; b.setAttribute('aria-label', nom + (ferme ? ', pas encore gagné' : '')); c.width = c.height = 128; g = c.getContext('2d'); g.scale(2.2, 2.2);
    if (ferme) { b.className = 'ferme'; dessCadeau({ x: 29.1, y: 41, pose: true }); }
    else { dessEnt(M, { b: formes, x: 29.1, y: 42, etat: 'vitrine', ecrase: 0, age: 5, n: 1, regard: .4, teinte: e.teinte, tenue: acc ? 'rien' : id, plus: acc ? [id] : [] }); b.setAttribute('aria-pressed', acc ? e.plus.includes(id) : e.tenue === id); }
    b.append(c); b.onclick = () => {
      if (ferme) { $('note').textContent = EXPLOITS[id] ? EXPLOITS[id]() : 'Cette tenue est dans un cadeau : du Père Noël, la nuit, ou du lutin du chalet.'; $('note').hidden = false; return; }
      $('note').hidden = true;
      if (acc) e.plus = e.plus.includes(id) ? e.plus.filter(p => p !== id) : [...e.plus, id]; else e.tenue = id;
      e.ecrase = 1; e.n = .4; pouf(700, .15); vitrine(); sauver(); $('t-' + id).focus({ preventScroll: true });
    }; zone.append(b);
  }
  g = vrai; zone.scrollLeft = garde;
  $('couleurs').textContent = ''; TEINTES.forEach((t, i) => { const b = document.createElement('button'); b.id = 'c-' + i; b.style.setProperty('--c', t); b.setAttribute('aria-label', ['Rouge', 'Bleu', 'Vert', 'Jaune', 'Violet'][i]); b.setAttribute('aria-pressed', e.teinte === t); b.onclick = () => { e.teinte = t; vitrine(); sauver(); $('c-' + i).focus({ preventScroll: true }); }; $('couleurs').append(b); });
}
$('b-habille').onclick = () => habiller(null);
/* ---------- L'album : une vignette par surprise et par secret ---------- */
function vignette(id, secret, vu) {
  const c = document.createElement('canvas'), vrai = g; c.width = c.height = 160; g = c.getContext('2d'); g.scale(2.5, 2.5);
  const nuit = ['noel', 'etoile', 'aurore', 'hibou', 'feux', 'cadeau'].includes(id) && !secret, p = nuit ? PAL.nuit : PAL.soir;
  if (!vu) { g.fillStyle = '#ded7ea'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#8a82ab'; g.font = '600 28px Outfit,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 32, 34); g = vrai; return c; }
  g.fillStyle = degrade(g, 0, 64, ...p.ciel); g.fillRect(0, 0, 64, 64); if (!['noel', 'etoile', 'aurore', 'feux', 'bataille'].includes(id) || secret) { g.fillStyle = p.neige; g.beginPath(); g.ellipse(32, 66, 52, 16, 0, 0, TAU); g.fill(); }
  const pile = (x, y, l) => { let Y = y; l.forEach((r, i) => { Y -= i ? r * .8 : r; g.fillStyle = p.ombre; g.beginPath(); g.arc(x, Y, r, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - r * .13, Y - r * .1, r * .84, 0, TAU); g.fill(); Y -= r * .86; }); return Y; };
  const points = (n, f) => { g.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { const [x, y, r] = f(i); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } };
  if (secret) { const q = DES.decors[id], k = id === 'geant' ? .6 : Math.min(48 / q.h, 27 / q.l, 1.05); g.translate(32, 57); g.scale(k, k); q.d(g, { ...contexte(k), n: .3, t: x => x, neige: '#ffffff', cm: .16 }, { n: 6, cm: 200, saut: 0 }); }
  else if (id === 'noel') { points(12, i => [i * 23 % 64, i * 37 % 60, .7]); g.fillStyle = '#fbf3da'; g.beginPath(); g.arc(34, 30, 21, 0, TAU); g.fill(); g.fillStyle = g.strokeStyle = '#0a0f26'; g.translate(30, 34); renne(1.25, 1, true); }
  else if (id === 'cadeau') dessCadeau({ x: 32, y: 53, pose: true });
  else if (id === 'etoile') { points(14, i => [i * 23 % 64, i * 37 % 60, .7]); const q = g.createLinearGradient(46, 40, 8, 16); q.addColorStop(0, '#ffffff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = q; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(46, 40); g.lineTo(8, 16); g.stroke(); DES.etoile(g, '#ffe59a', 46, 40, 9, .2); }
  else if (id === 'aurore') { points(10, i => [i * 23 % 64, i * 37 % 60, .7]); for (let x = 0; x < 64; x += 2) { const y = 34 + Math.sin(x / 11) * 8, q = g.createLinearGradient(0, y - 26, 0, y + 8); q.addColorStop(0, 'rgba(150,120,255,0)'); q.addColorStop(.7, 'rgba(90,255,190,.7)'); q.addColorStop(1, 'rgba(120,255,210,0)'); g.fillStyle = q; g.fillRect(x, y - 26, 2, 34); } }
  else if (id === 'renard' || id === 'hibou') { const pal = J.pal; J.pal = p; if (id === 'renard') { const v = EV.renard, X = W / 2; EV.renard = { x: X, s: 1, pause: 1 }; g.translate(33, 56); g.scale(.68, .68); g.translate(-X, -sol(M, X, 26)); dessRenard(); EV.renard = v; } else { const v = EV.hibou; EV.hibou = { etat: 'pose', x: 0, y: 0 }; g.translate(32, 54); g.scale(1.45, 1.45); dessHibou(); EV.hibou = v; } J.pal = pal; }
  else if (id === 'tempete') { pile(32, 58, [13, 9]); g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = i * 29 % 70, y = i * 17 % 56; g.lineWidth = 1 + i % 3 * .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 9, y + 4); g.stroke(); } }
  else if (id === 'feux') for (const [x, y, r, col] of [[24, 24, 17, '#ffd766'], [46, 42, 11, '#8fd8ff']]) for (let i = 0; i < 28; i++) { const a = i / 14 * TAU, d = i < 14 ? r : r * .55; g.fillStyle = col; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.3, 0, TAU); g.fill(); }
  else if (id === 'geant') { const y = pile(32, 61, [9, 7.4, 6, 5, 4, 3.3]); g.translate(32, y + 1.2); chapeau('haut', '#d8413a', 3.8); }
  else if (id === 'chute') { pile(17, 60, [10]); pile(36, 61, [8]); pile(50, 57, [6]); g.translate(36, 26); g.rotate(.5); chapeau('haut', '#2f7fc1', 9); }
  else if (id === 'chien') { g.translate(30, 57); DES.chien(g, { T: 1, t: x => x }, { s: 1, pas: null }); }
  else if (id === 'bataille') { g.translate(32, 32); DES.tache(g, '#a9b5dc', 23, 2); DES.tache(g, '#ffffff', 21.5, 2); }
  g = vrai; return c;
}
const jourLong = v => new Date(v + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
function album(ouvert) {
  $('menu').hidden = ouvert; $('photo').hidden = true; $('album').hidden = !ouvert; if (!ouvert) return;
  const zone = $('pages'); zone.textContent = '';
  const page = (titre, l) => { // l = [vignette, titre, texte, vu]
    const h = document.createElement('h3'), u = document.createElement('ul'); h.textContent = titre + ' (' + l.filter(x => x[3]).length + ' / ' + l.length + ')'; zone.append(h, u);
    for (const [v, nom, txt, vu] of l) { const li = document.createElement('li'), d = document.createElement('p'); if (!vu) li.className = 'non'; if (nom) { const b = document.createElement('b'); b.textContent = nom; d.append(b); } if (txt) { const q = document.createElement(nom ? 'span' : 'i'); q.style.fontStyle = 'normal'; q.textContent = txt; d.append(q); } li.append(v, d); u.append(li); }
  };
  page('Secrets', Object.entries(SECRETS).map(([k, q]) => { const v = score.secrets[k], n = !v && q.compte && q.compte(); return [vignette(k, true, v), v ? q.nom : '', v ? DES.decors[k].nom + ', ' + jourLong(v) : q.indice + (n ? ' (' + Math.min(...n) + ' / ' + n[1] + ')' : ''), !!v]; }));
  page('Souvenirs', Object.entries(SOUVENIRS).map(([k, n]) => { const v = score.vus[k]; return [vignette(k, false, v), v ? n : '', v ? jourLong(v) : 'Pas encore vu', !!v]; }));
  zone.scrollTop = 0; $('b-album-fin').focus({ preventScroll: true });
}
$('b-album').onclick = () => album(true); $('b-album-fin').onclick = () => { album(false); $('b-album').focus({ preventScroll: true }); };
/* ---------- Le coffre : poser ou ranger les décors gagnés ---------- */
function coffre(ouvert) {
  if (!ouvert) { $('coffre').hidden = true; return; }
  menu(false); habiller(null); $('coffre').hidden = false; const zone = $('decors'), garde = zone.scrollLeft; zone.textContent = ''; let n = 0;
  for (const id of Object.keys(SECRETS).sort((a, b) => !score.secrets[a] - !score.secrets[b])) {
    const vu = score.secrets[id], la = M.decors.find(d => d.id === id), b = document.createElement('button'); b.id = 'd-' + id; b.append(vignette(id, true, vu)); b.setAttribute('aria-label', vu ? DES.decors[id].nom : 'Décor à trouver'); if (vu) { n++; b.setAttribute('aria-pressed', !!la); } else b.className = 'ferme';
    b.onclick = () => { if (!vu) { $('indice').textContent = SECRETS[id].indice; return; } if (la) M.decors.splice(M.decors.indexOf(la), 1); else poser(id, placeLibre(W * .55), M.y - 90); pouf(700, .15); sauver(); coffre(true); $('d-' + id).focus({ preventScroll: true }); $('indice').textContent = DES.decors[id].nom + (la ? ' : rangé.' : ' : posé. Fais-le glisser où tu veux.'); }; zone.append(b);
  }
  zone.scrollLeft = garde; $('indice').textContent = n ? 'Touche un décor pour le poser ou le ranger.' : 'Le village cache des secrets. Touche un « ? » pour avoir un indice.';
}
$('b-coffre').onclick = () => coffre(true); $('b-coffre-fin').onclick = () => coffre(false);
/* ---------- La photo ---------- */
let cliche = null;
function photo() {
  P.dedans = false; dessiner(M); const c = document.createElement('canvas'), q = c.getContext('2d'), m = Math.round(12 * D), bas = Math.round(46 * D); c.width = cv.width + 2 * m; c.height = cv.height + m + bas;
  q.fillStyle = '#fffdf8'; q.fillRect(0, 0, c.width, c.height); q.drawImage(cv, m, m); q.fillStyle = '#3b3768'; q.font = `500 ${Math.round(17 * D)}px Outfit,system-ui,sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('Mon village, ' + jourLong(aujourdhui()), c.width / 2, c.height - bas / 2);
  $('eclair').className = ''; void $('eclair').offsetWidth; $('eclair').className = 'va'; pouf(2400, .3);
  c.toBlob(b => { if (!b) return; if (cliche) URL.revokeObjectURL($('cliche').src); cliche = new File([b], 'village-de-neige.jpg', { type: 'image/jpeg' }); const u = URL.createObjectURL(b); $('cliche').src = u; $('b-garder').href = u;
    const envoi = !!(navigator.canShare && navigator.canShare({ files: [cliche] })); $('b-envoyer').hidden = !envoi || !!window.ludoArtefact; $('b-garder').hidden = !!window.ludoArtefact; $('mot-photo').textContent = window.ludoArtefact ? 'Appuie longuement sur l’image pour la garder.' : '';
    $('menu').hidden = true; $('photo').hidden = false; $('b-photo-fin').focus({ preventScroll: true }); }, 'image/jpeg', .92);
}
$('b-photo').onclick = photo; $('b-photo-fin').onclick = () => { $('photo').hidden = true; $('menu').hidden = false; menu(false); };
$('b-envoyer').onclick = () => { if (cliche) navigator.share({ files: [cliche] }).catch(() => {}); };
let sur = false; // « Tout effacer » demande un second appui
function menu(ouvert) {
  album(false); if (ouvert) { habiller(null); coffre(false); if (P.decor) { P.decor.tenu = false; P.decor = null; } lacher(); P.roule = P.attente = null; P.bas = P.dedans = false; }
  sur = false; $('b-raz').textContent = 'Tout effacer'; $('b-son').textContent = 'Son : ' + (son ? 'oui' : 'non');
  $('compte').textContent = score.total ? pluriel(score.total) + ', le plus grand mesure ' + score.grand + ' cm.' : 'Roule une boule, puis pose-la sur une plus grosse.';
  $('voile').hidden = !ouvert; $(ouvert ? 'b-jouer' : 'b-menu').focus({ preventScroll: true }); if (!ouvert) $('b-menu').blur();
}
$('b-menu').onclick = () => menu(true); $('b-jouer').onclick = () => menu(false);
$('voile').onclick = ev => { if (ev.target.id === 'voile') menu(false); };
addEventListener('keydown', ev => { if (ev.key === 'Escape') mode || !$('coffre').hidden ? (habiller(null), coffre(false)) : menu($('voile').hidden); });
$('b-son').onclick = () => { son = !son; ecrire('neige.son', son); if (son) { audio(); pouf(500, .3); } else if (ac) ac.suspend(); $('b-son').textContent = 'Son : ' + (son ? 'oui' : 'non'); };
$('b-raz').onclick = () => {
  if (!sur) { sur = true; $('b-raz').textContent = 'Effacer la scène ?'; return; }
  M.ents = []; EV.cadeaux = []; M.chutes = []; M.garde = []; M.grains = []; M.etape = 0; M.neige = null; disposer(M); reglerFlocons(); sauver(); dire(); menu(false);
};
function ajuster() { const av = W; W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; disposer(M); reglerFlocons(); J.cle = ''; majHeure(); if (av) for (const d of M.decors) d.x *= W / av; if (av) for (const c of EV.cadeaux) { c.x *= W / av; if (c.pose) c.y = surf(M, c.x) - 1; } dire(); }
addEventListener('resize', ajuster); ajuster(); charger(); if (score.vus.geant && !score.secrets.geant) gagner('geant', W * .5); dire();
// en arrière-plan, Android peut vider les toiles préparées : on repeint le fond au retour
document.addEventListener('visibilitychange', () => { if (document.hidden) { sauver(); if (ac) ac.suspend(); } else { J.cle = ''; majHeure(); if (son && ac) ac.resume(); } });
addEventListener('pagehide', sauver); cv.addEventListener('contextrestored', () => peindreFond(M));
let avant = performance.now();
function image(t) {
  const dt = Math.min(.033, (t - avant) / 1000); avant = t; T += dt;
  P.vx *= .9; P.vy *= .9;
  vivre(dt); avancer(M, dt); dessiner(M); document.body.classList.toggle('tient', !!P.tenu || !!(P.decor && P.decor.tenu));
  souffle *= Math.exp(-9 * dt);
  if (crisse) { const b = P.roule && P.roule.b[0].r; crisse.gain.setTargetAtTime(son ? souffle * .22 : 0, ac.currentTime, .03); if (b) crisseF.frequency.setTargetAtTime(2600 - b * 18, ac.currentTime, .05); }
  const s = !P.tenu && P.dedans && !tactile && sousPointeur(M, 4); cv.style.cursor = P.tenu ? 'grabbing' : s ? 'grab' : 'default';
  requestAnimationFrame(image);
}
requestAnimationFrame(image);
window.Neige = { J, EV, SOUVENIRS, appelerNoel, etoileFilante, renard, hibou, tirerFeux, changerMeteo, habiller, majHeure, M, P, score, creer, assembler, sauver, charger, avancer, attraper, lacher, SECRETS, gagner, poser, EXPLOITS, photo, album, coffre };
})();
