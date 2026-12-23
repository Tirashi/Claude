/* Bonshommes de neige : rouler la neige, attraper la boule, la poser sur une plus grosse.
   Un seul canvas plein écran, vu de côté ; cahier des charges : specs/bonhommes-de-neige.md. window.Neige pour les tests. */
(() => {
'use strict';
const cv = document.getElementById('c'), g = cv.getContext('2d'), aide = document.getElementById('aide');
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tactile = matchMedia('(pointer: coarse)').matches;
const PAS = 2, TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.max(a, Math.min(b, v));
let W, H, D, T = 0;

/* Couleurs de la neige : base, ombre, lumière */
const TEINTE = { neige: '#f4eef6', ombre: '#b3aed8', clair: '#fff6ea', flocon: '#fffaf4', bois: '#5b3a35', charbon: '#2a2440' };
/* M : la scène. ents = boules et bonshommes, neige = épaisseur par colonne de 2 px, etape = où en est l'aide */
const M = { st: TEINTE, ents: [], grains: [], flocons: [], neige: null, fond: null, etape: 0 };

/* ---------- Sauvegardes ----------
   neige.v1 = { total, grand } (records, transférés) ; neige.scene = la scène, en proportion de l'écran ; neige.son = false si coupé */
const lire = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const score = Object.assign({ total: 0, grand: 0 }, lire('neige.v1', {}));
const rond = v => Math.round(v * 1e4) / 1e4;
function sauver() {
  const l = M.ents.filter(e => e.etat !== 'fond' && (e.b.length > 1 || e.b[0].r > 9)).map(e => ({ x: rond(e.x / W), tenue: e.tenue, teinte: e.teinte,
    b: e.b.map(b => ({ r: rond(b.r / M.rmax), rot: rond(b.rot), bosses: b.bosses.map(rond), taches: b.taches.map(t => t.map(rond)) })) }));
  ecrire('neige.scene', { etape: M.etape, ents: l });
}
function charger() {
  const s = lire('neige.scene', null); if (!s || !Array.isArray(s.ents)) return;
  M.etape = borne(s.etape | 0, 0, 3);
  for (const o of s.ents) {
    if (!o || !(o.x >= 0 && o.x <= 1) || !Array.isArray(o.b) || !o.b.length || !o.b.every(b => b && b.r > 0 && b.r <= 1.01 && Array.isArray(b.bosses) && b.bosses.length === 40 && Array.isArray(b.taches))) continue;
    const e = creer(M, o.x * W, 10); e.b = o.b.map(b => ({ ...b, r: b.r * M.rmax })); e.tenue = o.tenue; e.teinte = o.teinte; e.n = 1;
    e.y = sol(M, e.x, e.b[0].r) - e.b[0].r * .93;
  }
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
  m.x0 = 0; m.x1 = W; m.y = Math.round(H * .74); m.rmax = Math.min(88, W * .16, H * .15);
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
  const e = { b: [boule(r)], x, y: 0, vx: 0, vy: 0, etat: 'sol', ecrase: 0, age: 0, n: 0, tenue: null, regard: 0 };
  e.y = sol(m, x, r) - r * .93; m.ents.push(e); return e;
}
/* centre de chaque boule, le bas de la pile servant d'origine */
function centres(e) {
  let y = 0; const o = [0];
  for (let i = 1; i < e.b.length; i++) { y -= e.b[i - 1].r * .86 + e.b[i].r * .8; o.push(y); }
  return o;
}
const TENUES = ['haut', 'bonnet', 'echarpe', 'cache', 'seau'], TEINTES = ['#d8413a', '#2f7fc1', '#2f9566', '#e8a321', '#8b4fb0'];
function assembler(m, bas, haut) {
  const o = centres(bas), i = bas.b.length - 1;
  haut.b[0].rot = 0; bas.b.push(haut.b[0]);
  m.ents.splice(m.ents.indexOf(haut), 1);
  m.ents.splice(m.ents.indexOf(bas), 1); m.ents.push(bas);
  if (!bas.tenue) { bas.tenue = TENUES[score.total % TENUES.length]; bas.teinte = TEINTES[(score.total * 2 + 1) % TEINTES.length]; score.total++; }
  bas.n = 0; bas.ecrase = 1; bas.vx = 0;
  poudre(m, bas.x, bas.y + o[i] - bas.b[i].r * .8, 34, haut.b[0].r);
  score.grand = Math.max(score.grand, taille(bas)); ecrire('neige.v1', score); carillon();
  m.etape = 3; dire(); sauver();
}
/* Taille en centimètres : le même rapport à l'écran partout */
const taille = e => { const n = e.b.length; return Math.round((e.b[0].r + e.b[n - 1].r - centres(e)[n - 1]) / M.rmax * 60); };
function poudre(m, x, y, n, f = 20) {
  for (let i = 0; i < n; i++) { const a = rnd(Math.PI, TAU), v = rnd(.5, 3.4) * f; m.grains.push({ x: x + rnd(-f, f) * .6, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, r: rnd(1, 3.4), t: rnd(.5, 1) }); }
}

/* ---------- Pointeur ---------- */
const P = { x: -999, y: -999, bas: false, vx: 0, vy: 0, dedans: false, course: 0, tenu: null, roule: null, attente: null };
function sousPointeur(m, marge) {
  for (let i = m.ents.length - 1; i >= 0; i--) {
    const e = m.ents[i], o = centres(e);
    if (e.b.some((b, k) => Math.hypot(P.x - e.x, P.y - e.y - o[k]) < b.r + marge)) return e;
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
    if (f === e || f.b.length > 2 || f.etat !== 'sol') continue;
    const o = centres(f), t = f.b[f.b.length - 1], ty = f.y + o[o.length - 1];
    const dx = Math.abs(e.x - f.x), dy = ty - t.r - e.y;
    if (dx < t.r * .9 + r * .3 && dy > -t.r - r * .5 && dy < r * 1.6 + 40 && dx < dm) { dm = dx; mieux = { e: f, ok: r < t.r, x: f.x, y: ty - t.r * .86 - r * .8, r }; }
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
  P.x = x; P.y = y; P.t = t;
  if (!P.dedans) { P.dedans = true; P.course = 0; return; }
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
  P.x = ev.clientX; P.y = ev.clientY; P.t = ev.timeStamp; P.bas = true; P.vx = P.vy = 0; P.dedans = true; P.course = 0;
  const e = sousPointeur(M, tactile ? 14 : 5);
  if (e && e.etat !== 'pose' && e.etat !== 'fond') { if (tactile) { P.attente = e; P.sx = P.x; P.sy = P.y; } else attraper(e); }
});
function fin(ev) {
  if (!P.bas || ev.pointerId !== P.id) return;
  P.bas = false;
  if (P.attente) { const e = P.attente; if (e.b.length > 1) { e.n = .2; e.ecrase = 1; } P.attente = null; }
  lacher(); P.roule = null; P.course = 0;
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
  const vent = Math.sin(T * .23) * 14 + Math.sin(T * .71) * 6;
  const debit = (m.x1 - m.x0) * .85; // px² de neige par seconde
  let arrivees = 0;
  for (let i = 0; i < m.flocons.length; i++) {
    const f = m.flocons[i];
    f.x += (vent * (.4 + f.r * .3) + Math.sin(T * 1.3 + f.p) * 9) * dt; f.y += f.v * dt;
    if (f.x < -24) f.x = W + 20; else if (f.x > W + 24) f.x = -20;
    if (dansSol(m, f.x) && f.y > surf(m, f.x) && f.y < m.base(f.x) + 12) { depose(m, f.x, m.depot || 8); arrivees++; m.flocons[i] = flocon(m); }
    else if (f.y > H + 10) m.flocons[i] = flocon(m);
  }
  // le débit reste le même quel que soit le nombre de flocons à l'écran
  m.arr = (m.arr || 10) * (1 - dt) + arrivees; m.depot = borne(debit / Math.max(4, m.arr), 2, 60);
  const n = m.neige;
  for (let k = 1; k < n.length; k++) { // petits éboulis
    const d = n[k] - n[k - 1]; if (Math.abs(d) > 1.5) { const q = (Math.abs(d) - 1.5) * .22 * Math.sign(d); n[k] -= q; n[k - 1] += q; }
  }
  for (let i = m.grains.length - 1; i >= 0; i--) { const p = m.grains[i]; p.t -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t <= 0) m.grains.splice(i, 1); }

  for (const e of [...m.ents]) {
    const b = e.b[0]; e.age += dt; e.n = Math.min(1, e.n + dt * 1.5); e.ecrase *= Math.exp(-5 * dt);
    if (e.etat === 'fond') { e.k += dt * 1.6; if (e.k >= 1) m.ents.splice(m.ents.indexOf(e), 1), sauver(); }
    else if (e.etat === 'main') {
      const k = 1 - Math.exp(-22 * dt), ax = e.x; e.x += (P.x + P.dx - e.x) * k; e.y += (P.y + P.dy - e.y) * k;
      if (dansSol(m, e.x) && e.y < m.base(e.x) + b.r) e.y = Math.min(e.y, sol(m, e.x, b.r) - b.r * .9);
      e.penche = (e.penche || 0) * .85 + borne((e.x - ax) * .02, -.25, .25) * .15 * 3; limites(m, e);
    } else if (e.etat === 'pose') {
      const f = e.vers, t = f.b[f.b.length - 1], o = centres(f); e.k += dt * 7;
      const c = 1 - Math.exp(-20 * dt); e.x += (f.x - e.x) * c; e.y += (f.y + o[o.length - 1] - t.r * .86 - b.r * .8 - e.y) * c;
      if (e.k >= 1) assembler(m, f, e);
    } else if (e.etat === 'air') {
      e.vy += 1500 * dt; e.x += e.vx * dt; e.y += e.vy * dt; b.rot += e.b.length < 2 ? e.vx * dt / b.r : 0; e.penche = (e.penche || 0) * .9; limites(m, e);
      if (e.b.length < 2 && e.vy > 0) for (const f of m.ents) {
        if (f === e || f.etat !== 'sol') continue;
        const o = centres(f), t = f.b[f.b.length - 1], dx = e.x - f.x, dy = f.y + o[o.length - 1] - e.y;
        if (dy > 0 && Math.hypot(dx, dy) < (t.r + b.r) * .95) {
          if (b.r < t.r && f.b.length < 3 && Math.abs(dx) < t.r * .85) { e.etat = 'pose'; e.vers = f; e.k = 0; }
          else { e.vx = (dx < 0 ? -1 : 1) * 190; e.vy = -190; poudre(m, e.x, e.y + b.r, 8, 14); if (b.r >= t.r && f.b.length < 3) dire('Il faut une boule plus grosse en dessous.'); }
          break;
        }
      }
      if (e.etat === 'air' && dansSol(m, e.x) && e.vy > 0) {
        const s = sol(m, e.x, b.r) - b.r * .93;
        if (e.y > s && e.y - s < 60 + b.r) { e.ecrase = borne(e.vy / 900, .15, 1); if (e.vy > 220) pouf(380, borne(e.vy / 2600, .1, .4)), poudre(m, e.x, s + b.r, 14, b.r * .8 + 8); e.y = s; e.vy = 0; e.etat = 'sol'; if (e.b.length > 1) e.vx = 0; }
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
        if (b.r < 9 && P.roule !== e && e.age > 3) { b.r -= dt * 5; if (b.r < 2) { m.ents.splice(m.ents.indexOf(e), 1); continue; } } // les miettes fondent
      }
      const s = sol(m, e.x, b.r) - b.r * .93; e.y += (s - e.y) * (1 - Math.exp(-18 * dt)); limites(m, e);
    }
  }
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
  q.fillStyle = degrade(q, 0, m.y, '#2c3a78', '#7a5fa3', '#f0957f', '#ffd3a1'); q.fillRect(0, 0, W, H);
  const s = W * .72; halo(q, s, m.y * .74, 260, '#ffe9bf99'); q.fillStyle = '#fff0cf'; q.beginPath(); q.arc(s, m.y * .74, 34, 0, TAU); q.fill();
  const mont = (y, a, l, c1, c2, p) => { q.fillStyle = degrade(q, y - a, m.y, c1, c2); q.beginPath(); q.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) q.lineTo(x, y - a * (.5 + .32 * Math.sin(x / l + p) + .18 * Math.sin(x / l * 2.3 + p * 2))); q.lineTo(W, H); q.fill(); };
  mont(m.y * .86, H * .2, 120, '#a884b8', '#eab0a6', 1); mont(m.y * .93, H * .13, 95, '#7f73b4', '#c6a0bd', 3);
  let g0 = 11; const al = () => (g0 = (g0 * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < W / 26; i++) sapin(q, al() * W, m.y * .985 + al() * 6, 46 + al() * 46, '#5a5a9c');
  mont(m.y + 8, 44, 150, '#c9b9de', '#a9a3d4', .4);
  const cx = Math.max(100, W * .24), l = borne(W * .16, 104, 170);
  sapin(q, cx - l * .95, m.y + 8, l * 1.5, '#2f3a6e', '#d9cfe8'); sapin(q, cx + l * 1.02, m.y + 8, l * 1.12, '#37437a', '#d9cfe8');
  chalet(q, cx, m.y + 2, l, { mur: '#8a4b4a', mur2: '#623547', porte: '#3f2740', neige: '#f1e8f4' }); halo(q, cx, m.y - l * .2, l * 1.1, '#ffbf6055');
  for (const [fx, h] of [[.6, 150], [.86, 210], [.93, 150]]) sapin(q, W * fx, m.y + 12, Math.min(h, H * .3), '#2f3a6e', '#d9cfe8');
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
  g.save(); g.translate(e.x, e.y + pied); g.rotate(e.penche || 0); const fonte = e.etat === 'fond' ? e.k : 0; g.globalAlpha = 1 - fonte ** 3; g.scale(1 + q + fonte * .5, (1 - q) * (1 - fonte * .92)); g.translate(0, -pied);
  if (e.b.length < 2) { dessBoule(e.b[0], 0, 0, st); g.restore(); return; }
  const n = e.b.length, tr = e.b[n - 2], tete = e.b[n - 1], ty = o[n - 2], hy = o[n - 1], r = tete.r;
  const k = s => elan(borne((e.n - s) * 3, 0, 1));
  // bras en branches
  const salut = Math.sin(T * 9) * .28 * borne(2.2 - Math.abs(e.age % 9 - 1.2) * 2.2, 0, 1), L = tr.r * .95 * k(.15);
  g.strokeStyle = st.bois; g.lineCap = 'round'; g.lineWidth = Math.max(1.6, tr.r * .075);
  for (const s of [-1, 1]) { g.save(); g.translate(s * tr.r * .8, ty - tr.r * .3); g.scale(s, 1); g.rotate(-.55 + (s > 0 ? -salut - (salut ? .25 : 0) : 0)); g.beginPath(); g.moveTo(-tr.r * .1, 0); g.lineTo(L, 0); if (L > 4) { g.moveTo(L * .62, 0); g.lineTo(L * .9, -L * .24); g.moveTo(L * .7, 0); g.lineTo(L * .95, L * .18); } g.stroke(); g.restore(); }
  for (let i = 0; i < n; i++) dessBoule(e.b[i], 0, o[i], st);
  // boutons
  g.fillStyle = st.charbon; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, ty + tr.r * (-.3 + i * .32), tr.r * .06 * k(.1 + i * .08), 0, TAU); g.fill(); }
  // visage : il regarde le pointeur
  const vise = P.dedans ? borne((P.x - e.x) / 160, -1, 1) : Math.sin(T * .5 + e.x), vy = P.dedans ? borne((P.y - e.y - hy) / 260, -.6, .6) : 0;
  e.regard += (vise - e.regard) * .12; const fx = e.regard * r * .2, fy = hy + vy * r * .12;
  const clin = (T + e.x) % 4.2 < .13 ? .15 : 1;
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * r * .3, fy - r * .2, r * .1 * k(.2), r * .12 * k(.2) * clin, 0, 0, TAU); g.fill(); }
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(fx + i * r * .15, fy + r * (.48 - Math.abs(i) ** 1.6 * .05), r * .048 * k(.35 + (i + 2) * .04), 0, TAU); g.fill(); }
  const nz = k(.25), sn = e.regard < 0 ? -1 : 1, nl = r * (.32 + .38 * Math.abs(e.regard)) * nz * sn;
  g.fillStyle = '#f0762b'; g.beginPath(); g.moveTo(fx, fy - r * .1 * nz); g.quadraticCurveTo(fx + nl * .8, fy - r * .06, fx + nl, fy + r * .1); g.quadraticCurveTo(fx + nl * .4, fy + r * .15, fx, fy + r * .11 * nz); g.arc(fx, fy, r * .105 * nz, Math.PI / 2, Math.PI * 1.5, sn > 0); g.fill();
  tenue(e, r, hy, tr, k(.45)); g.restore();
}
function tenue(e, r, y, tr, k) {
  if (k <= 0) return; const c = e.teinte;
  g.save();
  const echarpe = () => { g.fillStyle = c; g.beginPath(); g.ellipse(0, y + r * .8, r * .78 * k, r * .2 * k, 0, 0, TAU); g.fill(); g.beginPath(); g.roundRect(r * .22, y + r * .82, r * .28 * k, r * .8 * k, r * .06); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(r * .22, y + r * 1.32 * k, r * .28 * k, r * .09); };
  if (e.tenue === 'echarpe' || e.tenue === 'haut') echarpe();
  g.translate(0, y - r * .62 - (1 - k) * r * 1.4); g.globalAlpha = Math.min(1, k * 1.5);
  if (e.tenue === 'haut') { g.rotate(-.1); g.fillStyle = '#25262e'; g.beginPath(); g.roundRect(-r * .52, -r * .95, r * 1.04, r, r * .08); g.fill(); g.fillStyle = '#3b3d49'; g.fillRect(-r * .44, -r * .9, r * .16, r * .66); g.fillStyle = c; g.fillRect(-r * .52, -r * .24, r * 1.04, r * .2); g.fillStyle = '#25262e'; g.beginPath(); g.roundRect(-r * .88, -r * .08, r * 1.76, r * .16, r * .08); g.fill(); }
  else if (e.tenue === 'bonnet') { g.fillStyle = c; g.beginPath(); g.moveTo(-r * .8, r * .02); g.bezierCurveTo(-r * .75, -r * .95, r * .75, -r * .95, r * .8, r * .02); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -r * .78, r * .2, 0, TAU); g.fill(); g.beginPath(); g.roundRect(-r * .88, -r * .1, r * 1.76, r * .26, r * .13); g.fill(); }
  else if (e.tenue === 'cache') { g.strokeStyle = c; g.lineWidth = r * .12; g.beginPath(); g.arc(0, r * .62, r * 1.04, Math.PI * 1.06, Math.PI * 1.94); g.stroke(); g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * .98, r * .6, r * .2, r * .32, 0, 0, TAU); g.fill(); } }
  else if (e.tenue === 'seau') { g.rotate(.12); g.fillStyle = c; g.beginPath(); g.moveTo(-r * .72, r * .06); g.lineTo(-r * .5, -r * .85); g.lineTo(r * .5, -r * .85); g.lineTo(r * .72, r * .06); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-r * .78, -r * .06, r * 1.56, r * .15); }
  g.restore();
}
function traceNeige(m, dy) {
  g.beginPath(); const n = m.neige; g.moveTo(m.x0, m.base(m.x0) + 999);
  for (let k = 0; k < n.length; k++) { const x = m.x0 + k * PAS; g.lineTo(x, m.base(x) - Math.max(0, n[k] - dy)); }
  g.lineTo(m.x1, m.base(m.x1) + 999); g.closePath();
}
function dessiner(m) {
  g.setTransform(D, 0, 0, D, 0, 0);
  g.fillStyle = '#7a5fa3'; g.fillRect(0, 0, W, H); g.drawImage(m.fond, 0, 0, W, H);
  if (m.fumee) { g.fillStyle = '#f3dfe6'; for (let i = 0; i < 6; i++) { const t = (T * .12 + i / 6) % 1; g.globalAlpha = .4 * (1 - t); g.beginPath(); g.arc(m.fumee.x + Math.sin(t * 5 + i) * 7 + t * 34, m.fumee.y - t * 120, 4 + t * 17, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  const st = m.st;
  const flocs = proche => { g.fillStyle = st.flocon; g.globalAlpha = proche ? .95 : .6; g.beginPath(); for (const f of m.flocons) if (f.r > 1.7 === proche) { g.moveTo(f.x + f.r, f.y); g.arc(f.x, f.y, f.r, 0, TAU); } g.fill(); g.globalAlpha = 1; };
  flocs(false);
  // la neige : une crête claire, puis la masse
  traceNeige(m, 0); g.fillStyle = st.clair; g.fill();
  traceNeige(m, 5); g.fillStyle = degrade(g, m.y - 20, H, st.neige, st.ombre); g.fill();
  // ombres portées
  g.fillStyle = st.ombre; g.globalAlpha = .75;
  for (const e of m.ents) { if (!dansSol(m, e.x)) continue; const r = e.b[0].r, y = sol(m, e.x, r), h = Math.max(0, y - e.y - r), f = borne(1 - h / 320, .15, 1); g.beginPath(); g.ellipse(e.x + r * .14, y + 2, r * .95 * f, Math.min(r * .16, 7) * f, 0, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  if (P.tenu) {
    const pret = P.y > H - ZONE; g.fillStyle = pret ? '#8d86c4' : '#c9c3e4'; g.beginPath(); g.roundRect(W / 2 - 130, H - ZONE + 6, 260, ZONE - 18, 22); g.fill();
    g.fillStyle = pret ? '#fff' : '#3b3768'; g.font = '500 15px Outfit,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Lâche ici pour faire fondre', W / 2, H - ZONE / 2 - 3);
    const c = cible(P.tenu); if (c) { g.setLineDash([5, 6]); g.lineWidth = 2.5; g.strokeStyle = c.ok ? '#ff8a3c' : 'rgba(130,135,160,.8)'; g.beginPath(); g.arc(c.x, c.y, c.r, 0, TAU); g.stroke(); g.setLineDash([]); } }
  for (const e of m.ents) dessEnt(m, e);
  g.fillStyle = st.clair; for (const p of m.grains) { g.globalAlpha = Math.min(1, p.t * 2.5); g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } g.globalAlpha = 1;
  flocs(true);
}

/* ---------- Aide, menu, boucle ---------- */
const $ = id => document.getElementById(id);
const pluriel = n => n + (n > 1 ? ' bonshommes de neige' : ' bonhomme de neige');
let minuteur;
function dire(txt) {
  const s = [tactile ? 'Glisse le doigt sur la neige pour rouler une boule.' : 'Passe la souris sur la neige pour rouler une boule.',
    tactile ? 'Elle grossit ! Soulève-la en tirant vers le haut.' : 'Elle grossit ! Clique dessus pour l’attraper.',
    'Pose-la sur une boule plus grosse.', ''][M.etape];
  clearTimeout(minuteur); aide.textContent = txt || s; aide.style.top = M.aideY + 'px';
  if (txt) minuteur = setTimeout(dire, 2600);
}
let sur = false; // « Tout effacer » demande un second appui
function menu(ouvert) {
  if (ouvert) { lacher(); P.roule = P.attente = null; P.bas = P.dedans = false; }
  sur = false; $('b-raz').textContent = 'Tout effacer'; $('b-son').textContent = 'Son : ' + (son ? 'oui' : 'non');
  $('compte').textContent = score.total ? pluriel(score.total) + ', le plus grand mesure ' + score.grand + ' cm.' : 'Roule une boule, puis pose-la sur une plus grosse.';
  $('voile').hidden = !ouvert; $(ouvert ? 'b-jouer' : 'b-menu').focus({ preventScroll: true }); if (!ouvert) $('b-menu').blur();
}
$('b-menu').onclick = () => menu(true); $('b-jouer').onclick = () => menu(false);
$('voile').onclick = ev => { if (ev.target.id === 'voile') menu(false); };
addEventListener('keydown', ev => { if (ev.key === 'Escape') menu($('voile').hidden); });
$('b-son').onclick = () => { son = !son; ecrire('neige.son', son); if (son) { audio(); pouf(500, .3); } else if (ac) ac.suspend(); $('b-son').textContent = 'Son : ' + (son ? 'oui' : 'non'); };
$('b-raz').onclick = () => {
  if (!sur) { sur = true; $('b-raz').textContent = 'Effacer la scène ?'; return; }
  M.ents = []; M.grains = []; M.etape = 0; M.neige = null; disposer(M); sauver(); dire(); menu(false);
};
function ajuster() { W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; disposer(M); dire(); }
addEventListener('resize', ajuster); ajuster(); charger(); dire();
// en arrière-plan, Android peut vider les toiles préparées : on repeint le fond au retour
document.addEventListener('visibilitychange', () => { if (document.hidden) { sauver(); if (ac) ac.suspend(); } else { peindreFond(M); if (son && ac) ac.resume(); } });
addEventListener('pagehide', sauver); cv.addEventListener('contextrestored', () => peindreFond(M));
let avant = performance.now();
function image(t) {
  const dt = Math.min(.033, (t - avant) / 1000); avant = t; T += dt;
  P.vx *= .9; P.vy *= .9;
  avancer(M, dt); dessiner(M);
  souffle *= Math.exp(-9 * dt);
  if (crisse) { const b = P.roule && P.roule.b[0].r; crisse.gain.setTargetAtTime(son ? souffle * .22 : 0, ac.currentTime, .03); if (b) crisseF.frequency.setTargetAtTime(2600 - b * 18, ac.currentTime, .05); }
  const s = !P.tenu && P.dedans && !tactile && sousPointeur(M, 4); cv.style.cursor = P.tenu ? 'grabbing' : s ? 'grab' : 'default';
  requestAnimationFrame(image);
}
requestAnimationFrame(image);
window.Neige = { M, P, score, creer, assembler, sauver, charger, avancer };
})();
