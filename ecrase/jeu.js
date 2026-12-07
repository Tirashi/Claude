/* Écrase ! — papier bulle, bulles de savon, chasse aux bestioles (6 niveaux). Direction « papier découpé ».
   Un seul fichier, scripts classiques. Sauvegarde : localStorage "ecrase.v1". Objet de test : window.Ecrase. */
(() => {
"use strict";
const W = 360, H = 640, INK = "#3b2a1f", PAPER = "#fff8e4";
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const KEY = "ecrase.v1";

/* ---------- sauvegarde ---------- */
const DEF = () => ({niv: {}, bulles: 0, savon: 0, bestes: 0, feuille: 0, son: true});
let D = (() => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === "object") return Object.assign(DEF(), d); } catch (e) {} return DEF(); })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };

/* ---------- sons ---------- */
let ac;
function audio(){ if (!D.son) return null; if (!ac){ try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === "suspended") ac.resume(); return ac; }
function noise(dur, freq, q, vol){
  const a = audio(); if (!a) return; const n = a.sampleRate * dur | 0, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  const g = a.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(a.destination); s.start();
}
function tone(f0, f1, dur, type, vol){
  const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, a.currentTime); o.frequency.exponentialRampToValueAtTime(f1, a.currentTime + dur);
  g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + dur);
  o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
const vib = p => { try { if (D.son && navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
const sPop = () => { noise(.09, 1500 + rand(0, 900), 1.1, 1.3); vib(8); };
const sSoap = () => { noise(.06, 5200, .8, .6); tone(900 + rand(0, 300), 380, .12, "sine", .12); };
const sSplat = () => { noise(.14, 320, .7, 1.6); tone(140, 60, .14, "triangle", .3); vib(15); };
const sHit = () => { noise(.08, 500, .8, 1); tone(200, 120, .08, "triangle", .2); vib(10); };
const sBee = () => { tone(240, 110, .35, "sawtooth", .16); vib([30, 40, 30]); };
const sBite = () => noise(.05, 900, 1.5, .5);
const sWin = () => { tone(520, 780, .18, "triangle", .2); setTimeout(() => tone(780, 1040, .25, "triangle", .2), 160); };
const sLose = () => { tone(300, 120, .45, "sawtooth", .12); };

/* ---------- niveaux de la chasse ---------- */
// Bestioles : ant (1 coup), cat chenille (2 coups), milli mille-pattes (3 coups) ; à épargner : bee, lady, butter.
// Cibles à protéger : crumb (miettes, volées par les fourmis), cake (gâteau, grignoté), lettuce (salades, dévorées par les chenilles).
const LV = [
  {n: "Les premières fourmis", t: 40, quota: 15, cibles: {}, mix: {ant: 7, bee: 2, lady: 1}, pas: [.8, .45],
   aide: "Écrase 15 fourmis. Épargne les abeilles et les coccinelles !"},
  {n: "Les miettes", t: 45, cibles: {crumb: 5}, nomCible: "Miettes", mix: {ant: 8, bee: 1.5, lady: 1}, pas: [1.7, 1.1],
   aide: "Les fourmis emportent les miettes ! Écrase-les avant qu'elles sortent."},
  {n: "Le gâteau", t: 50, cibles: {cake: 1}, nomCible: "Gâteau", mix: {ant: 8, bee: 1.2, lady: .8}, pas: [1.5, 1.0],
   aide: "Les fourmis grignotent le gâteau. Ne les laisse pas faire !"},
  {n: "Le mille-pattes", t: 50, cibles: {crumb: 4}, nomCible: "Miettes", mix: {ant: 4.5, milli: 3, bee: 1.5, lady: 1}, pas: [1.8, 1.2],
   aide: "Le mille-pattes est costaud : trois coups sur n'importe quel anneau."},
  {n: "Le potager", t: 55, cibles: {lettuce: 3}, nomCible: "Salades", mix: {cat: 6, ant: 1, butter: 2, bee: 1}, pas: [1.6, 1.1],
   aide: "Les chenilles dévorent les salades (deux coups chacune). Épargne les papillons !"},
  {n: "Le grand pique-nique", t: 70, cibles: {cake: 1, crumb: 3}, nomCible: "Pique-nique", mix: {ant: 3.5, cat: 1.5, milli: 1.5, bee: 1.5, lady: 1, butter: 1}, pas: [1.2, .8],
   aide: "Tout le monde est invité. Protège le gâteau et les miettes !"}
];
const SORTES = {
  ant:    {hp: 1, eats: ["crumb", "cake"], sp: () => rand(55, 85), R: 26, pts: 1, nom: "fourmi"},
  cat:    {hp: 2, eats: ["lettuce", "cake"], sp: () => rand(28, 38), R: 22, pts: 2, chain: 5, nom: "chenille"},
  milli:  {hp: 3, eats: [], sp: () => rand(62, 78), R: 20, pts: 3, chain: 9, nom: "mille-pattes"},
  bee:    {sp: () => rand(85, 125), R: 32, bad: "Pas les abeilles !"},
  lady:   {sp: () => rand(32, 48), R: 26, bad: "Pas la coccinelle !"},
  butter: {sp: () => rand(55, 75), R: 30, bad: "Pas le papillon !"}
};

/* ---------- état ---------- */
const cv = $("cv"), ctxMain = cv.getContext("2d");
let c = ctxMain;
const avec = (ctx, fn) => { const o = c; c = ctx; try { fn(); } finally { c = o; } };
let mode = null, T = 0, running = false, paused = false, shake = 0, flash = 0, fx = [];
let wrap, soap, hunt, niveau = 0;
const deco = []; { let s = 7; const sr = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 28; i++) deco.push({x: sr() * W, y: sr() * H, r: sr(), k: sr()}); }
const clouds = [{x: 50, y: 140, s: 1}, {x: 250, y: 260, s: 1.3}, {x: 120, y: 400, s: .9}, {x: 300, y: 520, s: 1.1}];

/* ---------- écrans ---------- */
function montrer(id){
  document.querySelectorAll(".ecran").forEach(e => e.classList.toggle("on", e.id === id));
  running = id === "jeu"; if (running){ resize(); last = performance.now(); }
  if (id === "menu") majMenu(); if (id === "niveaux") majNiveaux();
}
const etoilesTotal = () => Object.values(D.niv).reduce((a, b) => a + b, 0);
function majMenu(){
  $("r-wrap").textContent = D.feuille ? `Meilleure feuille : ${(D.feuille / 1000).toFixed(1)} s` : "Éclate toute la feuille";
  $("r-soap").textContent = D.savon ? `${D.savon} bulles éclatées` : "Souffle et éclate";
  $("r-hunt").textContent = `Étoiles : ${etoilesTotal()} / ${LV.length * 3}`;
  $("b-son").textContent = "Son : " + (D.son ? "oui" : "non");
}
function majNiveaux(){
  const l = $("liste"); l.innerHTML = "";
  LV.forEach((v, i) => {
    const ok = i === 0 || (D.niv[i] || 0) > 0, s = D.niv[i + 1] || 0;
    const b = document.createElement("button"); b.className = "niv" + (ok ? "" : " ferme");
    b.innerHTML = `<b>${i + 1}</b><span>${v.n}</span><span class="st">${"★".repeat(s)}${"☆".repeat(3 - s)}</span>`;
    b.onclick = () => { if (ok) lancer("hunt", i); };
    l.appendChild(b);
  });
}
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => {
  audio(); const g = b.dataset.go;
  if (g === "wrap" || g === "soap") lancer(g); else montrer(g);
});
$("b-son").onclick = () => { D.son = !D.son; save(); majMenu(); audio(); };

function lancer(m, n){
  mode = m; niveau = n || 0; paused = false; fx = []; shake = flash = 0;
  if (m === "wrap") initWrap(); if (m === "soap") initSoap(); if (m === "hunt") initHunt(niveau);
  hudKey = ""; montrer("jeu"); updHud(); overlay();
}

/* ---------- initialisations ---------- */
function initWrap(){
  const cols = 6, rows = 9, cell = 54, x0 = (W - cols * cell) / 2 + cell / 2, y0 = 92 + cell / 2, list = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) list.push({x: x0 + i * cell, y: y0 + j * cell, r: 23, p: 0});
  wrap = {list, pops: 0, sheet: wrap ? wrap.sheet : 1, done: 0, t0: 0, msg: ""};
}
function initSoap(){ soap = {list: [], pops: 0}; for (let i = 0; i < 11; i++) addSoap(rand(30, 330), rand(60, 600)); }
function addSoap(x, y, r){ soap.list.push({x, x0: x, y, r: r || rand(16, 40), vy: rand(18, 42), ph: rand(0, 6), h: rand(0, 360), age: 0}); }

function initHunt(n){
  const lv = LV[n]; hunt = {n, lv, state: "play", list: [], splats: [], cibles: [], score: 0, lives: 3, time: lv.t, spawn: .4, age: 0, combo: 0, stars: 0, attente: true};
  const pos = [], libre = (x, y, d) => pos.every(p => Math.hypot(p[0] - x, p[1] - y) > d);
  const place = (k, nb, dmin, filtre) => { for (let i = 0; i < nb; i++){ let x, y, tries = 0; do { x = rand(50, 310); y = rand(170, 470); tries++; } while (tries < 80 && (!libre(x, y, dmin) || (filtre && !filtre(x, y)))); pos.push([x, y]); hunt.cibles.push({k, x, y, hp: k === "cake" ? 12 : k === "lettuce" ? 6 : 1, max: k === "cake" ? 12 : k === "lettuce" ? 6 : 1, carried: null, lost: false}); } };
  const C = lv.cibles;
  if (C.cake){ pos.push([180, 320]); hunt.cibles.push({k: "cake", x: 180, y: 320, hp: 12, max: 12}); }
  if (C.lettuce){ [[70, 300], [180, 400], [290, 300]].forEach(([x, y]) => { pos.push([x, y]); hunt.cibles.push({k: "lettuce", x, y, hp: 6, max: 6}); }); }
  if (C.crumb) place("crumb", C.crumb, 60, C.cake ? (x, y) => Math.hypot(x - 180, y - 320) > 90 : null);
}
const integrite = () => { const t = hunt.cibles; if (!t.length) return 1; return t.reduce((a, g) => a + (g.k === "crumb" ? (g.lost ? 0 : 1) : g.hp / g.max), 0) / t.length; };

/* ---------- entrées ---------- */
let down = false;
function pos(e){ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
cv.addEventListener("pointerdown", e => { audio(); down = true; const [x, y] = pos(e); tap(x, y, true); });
cv.addEventListener("pointermove", e => { if (!down) return; const [x, y] = pos(e); tap(x, y, false); });
addEventListener("pointerup", () => down = false);
addEventListener("pointercancel", () => down = false);

function tap(x, y, first){
  if (paused || (mode === "hunt" && hunt.attente)) return;
  if (mode === "wrap"){
    for (const b of wrap.list) if (!b.p && Math.hypot(b.x - x, b.y - y) < b.r + 4){
      if (!wrap.t0) wrap.t0 = T; b.p = T; wrap.pops++; D.bulles++; sPop();
    }
  }
  if (mode === "soap"){
    let hit = false;
    for (let i = soap.list.length - 1; i >= 0; i--){
      const b = soap.list[i];
      if (Math.hypot(b.x - x, b.y - y) < b.r + 6){ fx.push({k: "burst", x: b.x, y: b.y, r: b.r, h: b.h, age: 0, dr: Array.from({length: 9}, () => rand(.7, 1.3))}); soap.list.splice(i, 1); soap.pops++; D.savon++; sSoap(); hit = true; if (first) break; }
    }
    if (!hit && first) for (let k = 0; k < 3; k++) addSoap(x + rand(-12, 12), y + rand(-10, 10), rand(8, 18));
  }
  if (mode === "hunt" && hunt.state === "play" && first) tapHunt(x, y);
}
function segs(e){ // positions des anneaux d'une bestiole à corps long
  const n = SORTES[e.type].chain; if (!n) return [[e.x, e.y]];
  const r = []; for (let i = 0; i < n; i++){ const p = i === 0 ? [e.x, e.y] : e.trail[Math.min(i * 3, e.trail.length - 1)]; r.push(p); } return r;
}
function tapHunt(x, y){
  for (let i = hunt.list.length - 1; i >= 0; i--){
    const e = hunt.list[i], S = SORTES[e.type];
    if (!segs(e).some(p => Math.hypot(p[0] - x, p[1] - y) < S.R * (S.chain ? .7 : 1))) continue;
    if (S.bad){
      hunt.list.splice(i, 1); hunt.lives--; hunt.combo = 0; sBee(); shake = .4; flash = .5;
      hunt.splats.push(splat(e.x, e.y, e.type)); fx.push({k: "txt", x: e.x, y: e.y - 14, s: S.bad, age: 0, col: "#d02a2a"});
      if (hunt.lives <= 0) fin(false);
    } else {
      e.hp--; e.hit = .25;
      if (e.hp > 0){ sHit(); e.sp *= 1.25; fx.push({k: "txt", x: e.x, y: e.y - 14, s: e.hp === 1 && S.hp === 3 ? "Encore !" : "Aïe !", age: 0, col: INK}); }
      else { hunt.list.splice(i, 1); abattre(e, S); }
    }
    updHud(); return;
  }
  fx.push({k: "ring", x, y, age: 0});
}
function abattre(e, S){
  hunt.score += hunt.lv.quota ? (e.type === "ant" ? 1 : 0) : 1; hunt.combo++; D.bestes++; sSplat();
  segs(e).forEach((p, i) => { if (i % 2 === 0) hunt.splats.push(splat(p[0], p[1], e.type)); });
  if (e.carry){ e.carry.carried = null; e.carry.x = Math.max(30, Math.min(330, e.x)); e.carry.y = Math.max(150, Math.min(520, e.y)); e.carry = null; }
  fx.push({k: "txt", x: e.x, y: e.y - 14, s: "+" + S.pts + (hunt.combo > 2 ? " x" + hunt.combo : ""), age: 0, col: INK});
  if (hunt.lv.quota && hunt.score >= hunt.lv.quota) fin(true);
}
function splat(x, y, type){ const rad = []; for (let i = 0; i < 9; i++) rad.push((type === "milli" || type === "bee" ? 13 : 11) * rand(.6, 1.4)); return {x, y, rad, age: 0, type}; }

/* ---------- boucle ---------- */
let last = performance.now();
function frame(now){
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (running && !paused){ update(dt); } if (running) render();
  requestAnimationFrame(frame);
}
function update(dt){
  if (mode === "hunt" && hunt.attente) return;
  T += dt; shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt);
  for (const f of fx) f.age += dt; fx = fx.filter(f => f.age < (f.k === "txt" ? 1.1 : f.k === "msg" ? 2 : .5));
  if (mode === "wrap"){
    if (!wrap.list.some(b => !b.p)){
      if (!wrap.done){ const d = T - wrap.t0, rec = !D.feuille || d * 1000 < D.feuille; if (rec) D.feuille = Math.round(d * 1000); wrap.msg = `${d.toFixed(1)} s` + (rec ? " · record !" : ""); save(); sWin(); }
      wrap.done += dt;
      if (wrap.done > 1.6){ const s = wrap.sheet + 1, p = wrap.pops; initWrap(); wrap.sheet = s; wrap.pops = p; }
    }
  }
  if (mode === "soap"){
    for (const b of soap.list){ b.age += dt; b.y -= b.vy * dt; b.x = b.x0 + Math.sin(b.age * .9 + b.ph) * 16; }
    soap.list = soap.list.filter(b => b.y > -60); while (soap.list.length < 10) addSoap(rand(30, 330), H + 50);
  }
  if (mode === "hunt") updateHunt(dt);
  updHud();
}
function updateHunt(dt){
  const h = hunt; for (const s of h.splats) s.age += dt; h.splats = h.splats.filter(s => s.age < 2.6);
  if (h.state !== "play"){ for (const e of h.list) stepBug(e, dt * .4); return; }
  h.age += dt; h.time -= dt;
  if (h.time <= 0){ h.time = 0; fin(!h.lv.quota); return; }
  h.spawn -= dt; if (h.spawn <= 0){ spawnBug(); h.spawn = rand(h.lv.pas[1], h.lv.pas[0]) * Math.max(.55, 1 - h.age / 100); }
  for (const e of h.list) stepBug(e, dt);
  h.list = h.list.filter(e => { if (e.age > 2.5 && (e.x < -80 || e.x > W + 80 || e.y < -80 || e.y > H + 80)){ if (e.carry) e.carry.lost = true; return false; } return true; });
  if (h.cibles.length && integrite() <= 0) fin(false);
}
function fin(win){
  if (hunt.state !== "play") return;
  hunt.state = win ? "win" : "lose"; const ig = integrite();
  hunt.stars = win ? 1 + (hunt.lives >= 2 ? 1 : 0) + (hunt.lives === 3 && ig >= .7 ? 1 : 0) : 0;
  if (win && hunt.stars > (D.niv[hunt.n + 1] || 0)) D.niv[hunt.n + 1] = hunt.stars;
  save(); win ? sWin() : sLose(); overlay();
}

/* ---------- bestioles ---------- */
function spawnBug(){
  const mix = hunt.lv.mix; let tot = 0; for (const k in mix) tot += mix[k];
  let r = Math.random() * tot, type = "ant"; for (const k in mix){ r -= mix[k]; if (r <= 0){ type = k; break; } }
  const side = Math.random() * 4 | 0, m = 34; let x, y, a;
  if (side === 0){ x = -m; y = rand(100, 540); a = rand(-.5, .5); } else if (side === 1){ x = W + m; y = rand(100, 540); a = Math.PI + rand(-.5, .5); }
  else if (side === 2){ x = rand(40, 320); y = -m; a = Math.PI / 2 + rand(-.5, .5); } else { x = rand(40, 320); y = H + m; a = -Math.PI / 2 + rand(-.5, .5); }
  const S = SORTES[type], e = {type, x, y, a, sp: S.sp() + (type === "ant" ? hunt.age * .5 : 0), ph: rand(0, 6), age: 0, hp: S.hp || 1, hit: 0, carry: null, flee: false, eating: null, bite: 0};
  if (S.chain){ e.trail = []; for (let i = 0; i < S.chain * 3 + 3; i++) e.trail.push([x - Math.cos(a) * 3.5 * (i + 1), y - Math.sin(a) * 3.5 * (i + 1)]); }
  hunt.list.push(e);
}
const vivante = g => g.k === "crumb" ? !g.lost && !g.carried : g.hp > 0;
function cibleDe(e){
  const eats = SORTES[e.type].eats; let best = null, bd = 1e9;
  for (const g of hunt.cibles){ if (!eats.includes(g.k) || !vivante(g)) continue; const d = Math.hypot(g.x - e.x, g.y - e.y); if (d < bd){ bd = d; best = g; } }
  return best;
}
function stepBug(e, dt){
  const S = SORTES[e.type]; e.age += dt; if (e.hit > 0) e.hit -= dt;
  if (e.eating){
    if (e.eating.hp <= 0){ e.eating = null; } else {
      e.bite += dt; if (e.bite > 1.6){ e.bite = 0; e.eating.hp--; sBite(); fx.push({k: "txt", x: e.x, y: e.y - 16, s: "miam", age: .5, col: INK}); }
      return;
    }
  }
  let want = null, tg = null;
  if (!e.carry && !e.flee && S.eats){ tg = cibleDe(e); if (tg) want = Math.atan2(tg.y - e.y, tg.x - e.x); }
  if (want !== null){
    let d = want - e.a; d = Math.atan2(Math.sin(d), Math.cos(d)); const tr = 2.6 * dt; e.a += Math.max(-tr, Math.min(tr, d)); e.a += Math.sin(e.age * 4 + e.ph) * .5 * dt;
  } else if (!e.flee){
    const f = e.type === "bee" ? 2.2 : e.type === "butter" ? 4 : 3, am = e.type === "bee" ? 1.7 : e.type === "butter" ? 2.4 : e.type === "milli" ? .5 : .9;
    e.a += Math.sin(e.age * f + e.ph) * am * dt;
  }
  e.x += Math.cos(e.a) * e.sp * dt; e.y += Math.sin(e.a) * e.sp * dt;
  if (e.trail){ const t0 = e.trail[0]; if (Math.hypot(e.x - t0[0], e.y - t0[1]) >= 3.5){ e.trail.unshift([e.x, e.y]); e.trail.length = Math.min(e.trail.length, SORTES[e.type].chain * 3 + 3); } }
  if (tg){
    const d = Math.hypot(tg.x - e.x, tg.y - e.y);
    if (tg.k === "crumb" && d < 14){
      tg.carried = e; e.carry = tg; e.flee = true;
      const dl = [e.x, W - e.x, e.y, H - e.y], m = dl.indexOf(Math.min(...dl)); e.a = [Math.PI, 0, -Math.PI / 2, Math.PI / 2][m];
    } else if (tg.k !== "crumb" && d < (tg.k === "cake" ? 36 : 32)){ e.eating = tg; e.bite = .6; }
  }
  if (e.carry){ e.carry.x = e.x + Math.cos(e.a) * 6; e.carry.y = e.y + Math.sin(e.a) * 6; }
  if (e.type === "milli"){ for (const g of hunt.cibles) if (g.k === "crumb" && vivante(g) && Math.hypot(g.x - e.x, g.y - e.y) < 18){ g.lost = true; fx.push({k: "txt", x: g.x, y: g.y - 10, s: "écrasée", age: .4, col: "#d02a2a"}); } }
}

/* ---------- interface de jeu ---------- */
function heart(full){
  const d = "M12 21C2 14 0 8 5 4C8 2 11 4 12 6C13 4 16 2 19 4C24 8 22 14 12 21Z";
  return `<svg viewBox="-1 0 26 23"><path d="${d}" fill="${full ? "#e0443a" : "#e8dcc0"}" stroke="#3b2a1f" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
let hudKey = "";
function updHud(){
  let a = "", m = "", r = "", cible = "", pct = 0;
  if (mode === "wrap"){ a = `Bulles <b>${wrap.pops}</b>`; r = `Feuille <b>${wrap.sheet}</b>`; }
  if (mode === "soap"){ a = `Bulles <b>${soap.pops}</b>`; r = "Souffle !"; }
  if (mode === "hunt"){
    const lv = hunt.lv; a = lv.quota ? `Fourmis <b>${hunt.score}/${lv.quota}</b>` : `Écrasés <b>${hunt.score}</b>`;
    m = `<b>${Math.ceil(hunt.time)}</b> s`; for (let i = 0; i < 3; i++) r += heart(i < hunt.lives);
    if (hunt.cibles.length){ pct = Math.round(integrite() * 100); cible = `${lv.nomCible} ${pct} %`; }
  }
  const key = [a, m, r, cible, pct].join("|"); if (key === hudKey) return; hudKey = key;
  $("pScore").innerHTML = a; $("pMid").innerHTML = m; $("pMid").style.visibility = m ? "visible" : "hidden"; $("pRight").innerHTML = r;
  const ce = $("pCible"); ce.classList.toggle("on", !!cible); ce.innerHTML = cible ? `<i style="width:${pct}%"></i><span>${cible}</span>` : "";
}
function overlay(){
  const ov = $("ov"), B = $("ovB"); B.innerHTML = ""; $("ovE").textContent = "";
  const btn = (t, f, sec) => { const b = document.createElement("button"); b.textContent = t; if (sec) b.className = "sec"; b.onclick = f; B.appendChild(b); };
  let show = true;
  if (mode === "hunt" && hunt.attente){
    $("ovT").textContent = `${niveau + 1}. ${hunt.lv.n}`; $("ovP").textContent = hunt.lv.aide; btn("Jouer", () => { hunt.attente = false; overlay(); }); btn("Niveaux", () => montrer("niveaux"), true);
  } else if (paused){
    $("ovT").textContent = "Pause"; $("ovP").textContent = "";
    btn("Reprendre", () => { paused = false; overlay(); });
    if (mode === "hunt") btn("Recommencer", () => lancer("hunt", niveau), true);
    btn("Menu", () => montrer(mode === "hunt" ? "niveaux" : "menu"), true);
  } else if (mode === "hunt" && hunt.state !== "play"){
    const win = hunt.state === "win";
    $("ovT").textContent = win ? "Bravo !" : (hunt.lives <= 0 ? "Aïe, trop de piqûres !" : "Le pique-nique est gâché…");
    $("ovP").textContent = win ? `${hunt.score} écrasé${hunt.score > 1 ? "s" : ""}` : "Réessaie !";
    $("ovE").textContent = win ? "★".repeat(hunt.stars) + "☆".repeat(3 - hunt.stars) : "";
    if (win && niveau < LV.length - 1) btn("Niveau suivant", () => lancer("hunt", niveau + 1));
    btn(win ? "Rejouer" : "Réessayer", () => lancer("hunt", niveau), win);
    btn("Niveaux", () => montrer("niveaux"), true);
  } else show = false;
  ov.classList.toggle("show", show);
}
$("b-pause").onclick = () => { if (!running || (mode === "hunt" && (hunt.state !== "play" || hunt.attente))) return; paused = true; overlay(); };

/* ---------- dessin ---------- */
const rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
function body(x, y, rx, ry, col, ol){ c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = ol || 2.5; c.stroke(); }

function drawBG(){
  if (mode === "wrap"){
    c.fillStyle = "#d8b886"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(120,80,40,.14)"; for (const d of deco) c.fillRect(d.x, d.y, 6 + d.r * 14, 1.5);
    rr(10, 82, 340, 506, 10); c.fillStyle = "rgba(255,255,255,.4)"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = "rgba(255,224,120,.85)";
    for (const [x, y, r] of [[18, 86, -.7], [342, 86, .7], [18, 584, .7], [342, 584, -.7]]){ c.save(); c.translate(x, y); c.rotate(r); c.fillRect(-22, -8, 44, 16); c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(-22, -8, 44, 16); c.restore(); }
  }
  if (mode === "soap"){
    c.fillStyle = "#86d6cc"; c.fillRect(0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 2.5;
    for (const k of clouds){ const x = (k.x + T * 6 * k.s) % (W + 160) - 80; c.fillStyle = PAPER; c.beginPath(); for (const [dx, dy, r] of [[0, 0, 24], [26, 6, 18], [-24, 8, 16]]){ c.moveTo(x + (dx + r) * k.s, k.y + dy * k.s); c.arc(x + dx * k.s, k.y + dy * k.s, r * k.s, 0, 7); } c.fill(); c.stroke(); }
  }
  if (mode === "hunt"){
    c.fillStyle = "#fff4ee"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(224,80,80,.5)";
    for (let x = 0; x < W; x += 60) c.fillRect(x, 0, 30, H); for (let y = 0; y < H; y += 60) c.fillRect(0, y, W, 30);
  }
}
function drawWrap(){
  for (const b of wrap.list){
    const age = b.p ? T - b.p : 0;
    if (!b.p){
      c.beginPath(); c.arc(b.x + 2, b.y + 2.5, b.r, 0, 7); c.fillStyle = "rgba(0,0,0,.15)"; c.fill();
      c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fillStyle = "rgba(200,235,255,.9)"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      c.beginPath(); c.arc(b.x, b.y, b.r * .62, Math.PI * 1.1, Math.PI * 1.5); c.strokeStyle = "#fff"; c.lineWidth = 3.5; c.lineCap = "round"; c.stroke();
    } else {
      c.beginPath(); c.arc(b.x, b.y, b.r * .9, 0, 7); c.fillStyle = "#cdb088"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]);
      if (age < .18){ const k = age / .18; c.beginPath(); c.arc(b.x, b.y, b.r * (1 + k * .7), 0, 7); c.strokeStyle = `rgba(59,42,31,${1 - k})`; c.lineWidth = 3 * (1 - k) + 1; c.stroke(); }
    }
  }
  if (wrap.done > 0){
    c.globalAlpha = Math.min(1, wrap.done / .4); c.textAlign = "center"; c.font = "bold 40px 'Patrick Hand', cursive"; c.lineWidth = 7; c.strokeStyle = PAPER; c.lineJoin = "round";
    c.strokeText("Feuille suivante !", W / 2, H / 2 - 8); c.fillStyle = INK; c.fillText("Feuille suivante !", W / 2, H / 2 - 8);
    c.font = "30px 'Patrick Hand', cursive"; c.strokeText(wrap.msg, W / 2, H / 2 + 30); c.fillText(wrap.msg, W / 2, H / 2 + 30); c.globalAlpha = 1;
  }
}
function drawSoap(){
  for (const b of soap.list){
    const {x, y, r, h} = b;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = `hsla(${h},85%,88%,.5)`; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.beginPath(); c.arc(x, y, r * .66, Math.PI * 1.05, Math.PI * 1.45); c.strokeStyle = "#fff"; c.lineWidth = 3.5; c.lineCap = "round"; c.stroke();
  }
}
function drawBurst(f){
  const k = f.age / .35; if (k > 1) return; const {x, y, r} = f; c.globalAlpha = 1 - k;
  c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r * (1 + k * .45), 0, 7); c.stroke(); c.fillStyle = PAPER;
  for (let i = 0; i < 9; i++){ const a = i * .7 + .2, d = r * (.9 + k * 1.5) * f.dr[i]; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 3.2 * (1 - k) + 1, 0, 7); c.fill(); c.stroke(); }
  c.globalAlpha = 1;
}

/* — cibles à protéger — */
function drawCible(g){
  c.save(); c.translate(g.x, g.y);
  if (g.k === "crumb"){
    if (g.lost) { c.restore(); return; }
    c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.ellipse(2, 3, 9, 6, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-8, -3); c.lineTo(-2, -8); c.lineTo(7, -5); c.lineTo(9, 3); c.lineTo(1, 7); c.lineTo(-7, 5); c.closePath(); c.fillStyle = "#e8c27a"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = "round"; c.stroke();
    c.fillStyle = "#b98a3e"; c.fillRect(-3, -2, 2, 2); c.fillRect(2, 1, 2, 2);
  } else if (g.k === "cake"){
    const f = Math.max(.35, g.hp / g.max); if (g.hp <= 0){ c.restore(); return; } c.scale(f * .5 + .5, f * .5 + .5);
    c.fillStyle = "rgba(0,0,0,.16)"; c.beginPath(); c.ellipse(4, 22, 40, 12, 0, 0, 7); c.fill();
    c.fillStyle = "#f6b6cf"; rr(-32, -4, 64, 26, 6); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = "#fff8e4"; rr(-34, -18, 68, 18, 8); c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(-14, 0, 4, 0, 7); c.arc(2, 2, 5, 0, 7); c.arc(18, 0, 4, 0, 7); c.fill();
    c.fillStyle = "#e0443a"; c.beginPath(); c.arc(0, -24, 7, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = INK; c.beginPath(); c.moveTo(0, -30); c.lineTo(4, -38); c.stroke();
  } else if (g.k === "lettuce"){
    if (g.hp <= 0){ c.fillStyle = "#a07a4a"; c.beginPath(); c.ellipse(0, 4, 12, 6, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore(); return; }
    const f = .45 + .55 * g.hp / g.max; c.scale(f, f);
    c.fillStyle = "rgba(0,0,0,.16)"; c.beginPath(); c.ellipse(3, 16, 26, 9, 0, 0, 7); c.fill();
    for (const [dx, dy, r, col] of [[-14, 4, 14, "#6dbb4a"], [14, 4, 14, "#6dbb4a"], [0, -8, 15, "#8fd45a"], [0, 6, 13, "#a7e06b"]]){ c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 14); c.lineTo(0, -4); c.moveTo(-6, 6); c.lineTo(0, 0); c.moveTo(6, 6); c.lineTo(0, 0); c.stroke();
  }
  c.restore();
}

/* — bestioles — */
function drawBug(e){
  const S = SORTES[e.type]; c.save();
  const chain = e.trail ? segs(e) : null;
  if (!chain){
    c.fillStyle = "rgba(0,0,0,.16)"; const vol = e.type === "bee" || e.type === "butter"; c.beginPath(); c.ellipse(vol ? 6 + e.x : 3 + e.x, vol ? 15 + e.y : 6 + e.y, vol ? 13 : 16, vol ? 7 : 8, e.a, 0, 7); c.fill();
    c.translate(e.x, e.y); c.rotate(e.a); c.lineCap = "round"; c.lineJoin = "round";
    if (e.type === "ant") ant(e); else if (e.type === "bee") bee(e); else if (e.type === "lady") lady(e); else butter(e);
  } else drawChain(e, chain);
  c.restore();
}
function ant(e){
  const ph = e.age * e.sp * .17; c.strokeStyle = INK; c.lineWidth = 2.5;
  for (let i = 0; i < 3; i++){ const bx = -3 + (i - 1) * 7, sw = Math.sin(ph + i * 2.1) * 4 * (i % 2 ? 1 : -1); for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx + sw, sd * 8); c.lineTo(bx + sw * 1.6 + (i - 1) * 3, sd * 14); c.stroke(); } }
  c.beginPath(); c.moveTo(14, -2); c.lineTo(21, -8 + Math.sin(ph) * 1.5); c.moveTo(14, 2); c.lineTo(21, 8 - Math.sin(ph) * 1.5); c.stroke();
  const col = e.hit > 0 ? "#c0664a" : "#8a4330"; body(-13, 0, 9, 7, col); body(-1, 0, 5.5, 4.5, col); body(9, 0, 6, 5.2, col);
  if (e.carry){ c.fillStyle = "#e8c27a"; c.beginPath(); c.arc(18, 0, 5, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
}
function bee(e){
  const fl = Math.abs(Math.sin(e.age * 38)); c.fillStyle = "rgba(255,255,255,.75)";
  for (const sd of [-1, 1]){ c.beginPath(); c.ellipse(-1, sd * (9 + fl * 2), 9, 5 * (.45 + fl * .7), sd * .5, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); }
  body(0, 0, 14, 10, "#ffc933");
  c.save(); c.beginPath(); c.ellipse(0, 0, 14, 10, 0, 0, 7); c.clip(); c.fillStyle = INK; c.fillRect(-6, -12, 4.5, 24); c.fillRect(3, -12, 4.5, 24); c.restore();
  c.beginPath(); c.ellipse(0, 0, 14, 10, 0, 0, 7); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
  body(14, 0, 6, 5.5, INK); c.fillStyle = "#fff"; c.beginPath(); c.arc(16, -2.4, 1.4, 0, 7); c.arc(16, 2.4, 1.4, 0, 7); c.fill();
  c.fillStyle = INK; c.beginPath(); c.moveTo(-13, -2.5); c.lineTo(-20, 0); c.lineTo(-13, 2.5); c.fill();
}
function lady(e){
  c.strokeStyle = INK; c.lineWidth = 2.5; const ph = e.age * e.sp * .2;
  for (let i = 0; i < 3; i++){ const bx = (i - 1) * 7, sw = Math.sin(ph + i * 2) * 3; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(bx, sd * 8); c.lineTo(bx + sw, sd * 14); c.stroke(); } }
  body(0, 0, 12, 11, "#e0443a"); body(11, 0, 5, 4.5, INK);
  c.lineWidth = 1.6; c.beginPath(); c.moveTo(-12, 0); c.lineTo(9, 0); c.stroke();
  c.fillStyle = INK; for (const [dx, dy] of [[-4, -5.5], [-4, 5.5], [3, -6], [3, 6]]){ c.beginPath(); c.arc(dx, dy, 2.2, 0, 7); c.fill(); }
}
function butter(e){
  const fl = Math.abs(Math.sin(e.age * 12));
  for (const sd of [-1, 1]){
    c.beginPath(); c.ellipse(3, sd * (4 + fl * 8), 11, 3 + fl * 9, sd * .35, 0, 7); c.fillStyle = "#f08ac0"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
    c.beginPath(); c.ellipse(-6, sd * (3 + fl * 5), 7, 2.5 + fl * 5, sd * -.35, 0, 7); c.fillStyle = "#ffb04a"; c.fill(); c.stroke();
  }
  c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-10, 0); c.lineTo(9, 0); c.stroke();
  c.lineWidth = 1.6; c.beginPath(); c.moveTo(9, 0); c.lineTo(15, -6); c.moveTo(9, 0); c.lineTo(15, 6); c.stroke();
}
function drawChain(e, pts){
  const S = SORTES[e.type], milli = e.type === "milli", n = pts.length, ph = e.age * e.sp * .22;
  for (let i = n - 1; i >= 0; i--){
    const p = pts[i], q = pts[Math.max(0, i - 1)], a = i === 0 ? e.a : Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a);
    const wob = milli ? 0 : Math.sin(e.age * 6 - i * .9) * 2.2, x = p[0] + nx * wob, y = p[1] + ny * wob;
    c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.arc(x + 3, y + 5, milli ? 7 : 8, 0, 7); c.fill();
    if (milli){
      c.strokeStyle = INK; c.lineWidth = 2.2; c.lineCap = "round";
      for (const sd of [-1, 1]){ const sw = Math.sin(ph + i * .8 + (sd > 0 ? 1.6 : 0)) * 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + nx * sd * 13 + Math.cos(a) * sw, y + ny * sd * 13 + Math.sin(a) * sw); c.stroke(); }
    }
    c.beginPath(); c.arc(x, y, i === 0 ? (milli ? 7.5 : 9) : (milli ? 7 : 8 - i * .25), 0, 7);
    c.fillStyle = e.hit > 0 ? "#fff" : i === 0 ? (milli ? "#7a3f1a" : "#ffc933") : milli ? (i % 2 ? "#e8923a" : "#d9822b") : (i % 2 ? "#8fd14f" : "#7cc23f");
    c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
    if (i === 0){
      c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); c.lineTo(x + Math.cos(a) * 14 + nx * 6, y + Math.sin(a) * 14 + ny * 6); c.moveTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); c.lineTo(x + Math.cos(a) * 14 - nx * 6, y + Math.sin(a) * 14 - ny * 6); c.stroke();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(x + Math.cos(a) * 3 + nx * 3, y + Math.sin(a) * 3 + ny * 3, 1.6, 0, 7); c.arc(x + Math.cos(a) * 3 - nx * 3, y + Math.sin(a) * 3 - ny * 3, 1.6, 0, 7); c.fill();
    }
  }
}
function drawSplat(s){
  const a = Math.max(0, 1 - s.age / 2.6), k = Math.min(1, .4 + s.age / .08 * .6);
  const col = ({ant: "#8a4330", cat: "#7cc23f", milli: "#d9822b", bee: "#e8b923", lady: "#d83a3a", butter: "#e07ab0"})[s.type] || "#8a4330";
  c.save(); c.translate(s.x, s.y); c.scale(k, k); c.globalAlpha = a; c.fillStyle = col; c.beginPath();
  s.rad.forEach((r, i) => { const ang = i / s.rad.length * 6.283, px = Math.cos(ang) * r * 1.2, py = Math.sin(ang) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.closePath(); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore(); c.globalAlpha = 1;
}
function drawFx(){
  for (const f of fx){
    if (f.k === "burst") drawBurst(f);
    if (f.k === "ring"){ const k = f.age / .3; if (k < 1){ c.globalAlpha = 1 - k; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(f.x, f.y, 8 + k * 16, 0, 7); c.stroke(); c.globalAlpha = 1; } }
    if (f.k === "txt"){ const k = f.age / 1.1; c.globalAlpha = 1 - k * k; c.font = "bold 26px 'Patrick Hand', cursive"; c.textAlign = "center"; c.lineWidth = 6; c.strokeStyle = PAPER; c.lineJoin = "round"; c.strokeText(f.s, f.x, f.y - k * 34); c.fillStyle = f.col; c.fillText(f.s, f.x, f.y - k * 34); c.globalAlpha = 1; }
  }
}
function render(){
  const s = cv.width / W; c = ctxMain; c.setTransform(s, 0, 0, s, 0, 0);
  if (shake > 0) c.translate(rand(-5, 5) * shake * 2, rand(-5, 5) * shake * 2);
  c.clearRect(-20, -20, W + 40, H + 40); drawBG();
  if (mode === "wrap") drawWrap();
  if (mode === "soap") drawSoap();
  if (mode === "hunt"){
    hunt.splats.forEach(drawSplat); hunt.cibles.forEach(drawCible);
    const ord = {milli: 0, cat: 0, ant: 1, lady: 1, butter: 2, bee: 3};
    hunt.list.slice().sort((a, b) => ord[a.type] - ord[b.type]).forEach(drawBug);
  }
  drawFx();
  if (flash > 0){ c.fillStyle = `rgba(255,50,50,${flash * .5})`; c.fillRect(-20, -20, W + 40, H + 40); }
}
function resize(){
  const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  if (!r.width) return; cv.width = Math.round(r.width * dpr); cv.height = Math.round(cv.width * H / W);
}
addEventListener("resize", resize);

/* ---------- icônes du menu (mêmes dessins que le jeu) ---------- */
function icones(){
  document.querySelectorAll("canvas.ico").forEach(cvi => {
    const x = cvi.getContext("2d"), k = cvi.dataset.ico; x.setTransform(120 / 90, 0, 0, 120 / 90, 0, 0);
    avec(x, () => {
      if (k === "wrap"){ for (const [dx, dy] of [[28, 30], [62, 30], [28, 62], [62, 62]]){ c.beginPath(); c.arc(dx, dy, 14, 0, 7); c.fillStyle = "rgba(200,235,255,.9)"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.arc(dx, dy, 9, Math.PI * 1.1, Math.PI * 1.5); c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke(); } }
      if (k === "soap"){ for (const [dx, dy, r, h] of [[34, 48, 26, 180], [64, 30, 14, 300], [62, 66, 11, 60]]){ c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fillStyle = `hsla(${h},85%,88%,.6)`; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.arc(dx, dy, r * .66, Math.PI * 1.05, Math.PI * 1.45); c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke(); } }
      if (k === "hunt"){ c.save(); c.translate(45, 48); c.scale(1.8, 1.8); c.rotate(-.5); ant({age: 0, sp: 0, hit: 0, carry: null}); c.restore(); }
    });
  });
}

/* ---------- lancement ---------- */
icones(); montrer("menu"); requestAnimationFrame(frame);

// Pour les tests et les étiquettes (outils/etiquettes.js)
window.Ecrase = {
  lancer, jouer(){ if (hunt) hunt.attente = false; overlay(); }, etat: () => ({mode, wrap, soap, hunt, D}), LV,
  avancer(s){ const n = Math.round(s / .05); for (let i = 0; i < n; i++) if (!paused) update(.05); render(); },
  taper(x, y){ tap(x, y, true); }, fin, reset(){ D = DEF(); save(); }
};
})();
