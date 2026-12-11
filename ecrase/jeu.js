/* Écrase ! — papier bulle, bulles de savon, chasse aux bestioles (10 niveaux). Direction « papier découpé ».
   Un seul fichier, scripts classiques. Sauvegarde : localStorage "ecrase.v1". Objet de test : window.Ecrase. */
(() => {
"use strict";
const W = 360, H = 640, INK = "#3b2a1f", PAPER = "#fff8e4";
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const KEY = "ecrase.v1";

/* ---------- sauvegarde ---------- */
const DEF = () => ({niv: {}, rec: {}, tues: {}, vus: {}, bulles: 0, savon: 0, bestes: 0, feuille: 0, son: true, vib: true});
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
const vib = p => { try { if (D.vib && navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
const sPop = () => { noise(.09, 1500 + rand(0, 900), 1.1, 1.3); vib(8); };
const sSoap = () => { noise(.06, 5200, .8, .6); tone(900 + rand(0, 300), 380, .12, "sine", .12); };
const sSplat = () => { noise(.14, 320, .7, 1.6); tone(140, 60, .14, "triangle", .3); vib(15); };
const sHit = () => { noise(.08, 500, .8, 1); tone(200, 120, .08, "triangle", .2); vib(10); };
const sBee = () => { tone(240, 110, .35, "sawtooth", .16); vib([30, 40, 30]); };
const sSplotch = () => { noise(.28, 160, .5, 2.2); tone(260, 55, .26, "sine", .45); setTimeout(() => { noise(.12, 700, .8, 1); tone(120, 40, .18, "triangle", .3); }, 90); vib([30, 20, 50]); };
const sBite = () => noise(.05, 900, 1.5, .5);
const sGros = () => { noise(.2, 520, .8, 2.2); tone(170, 55, .22, "triangle", .45); vib([20, 20, 30]); };
const sOr = () => { noise(.06, 5200, .8, .6); [880, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, f * 1.02, .14, "sine", .14), i * 70)); vib(12); };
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
  {n: "Le gâteau", t: 50, cibles: {cake: 1}, nomCible: "Gâteau", mix: {ant: 7, larva: 1.5, bee: 1.2, lady: .8}, pas: [1.5, 1.0],
   aide: "Les fourmis grignotent le gâteau. Ne les laisse pas faire !"},
  {n: "Le mille-pattes", t: 50, cibles: {crumb: 4}, nomCible: "Miettes", mix: {ant: 4.5, milli: 3, bee: 1.5, lady: 1}, pas: [1.8, 1.2],
   aide: "Le mille-pattes est costaud : trois coups sur n'importe quel anneau."},
  {n: "Le potager", t: 55, cibles: {lettuce: 3}, nomCible: "Salades", mix: {cat: 6, ant: 1, butter: 2, bee: 1}, pas: [1.6, 1.1],
   aide: "Les chenilles dévorent les salades (deux coups). Attention : une chenille bien nourrie devient un papillon !"},
  {n: "Le grand pique-nique", t: 70, cibles: {cake: 1, crumb: 3}, nomCible: "Pique-nique", mix: {ant: 3.5, cat: 1.5, milli: 1.5, larva: 1.5, bee: 1.5, lady: 1, butter: 1}, pas: [1.2, .8],
   aide: "Tout le monde est invité. Protège le gâteau et les miettes !"},
  {n: "Le scarabée", t: 50, cibles: {cake: 1}, nomCible: "Gâteau", deco: "cuisine", mix: {scar: 4, ant: 4, bee: 1, lady: 1}, pas: [1.7, 1.1],
   aide: "Le scarabée est blindé : un coup le retourne sur le dos, un second l'achève. Vite !"},
  {n: "Le cafard", t: 50, cibles: {crumb: 5}, nomCible: "Miettes", deco: "cuisine", mix: {roach: 5, ant: 3, bee: 1, lady: 1}, pas: [1.8, 1.2],
   aide: "Le cafard file comme l'éclair, mais il s'arrête net de temps en temps. Tape à ce moment-là !"},
  {n: "Le moustique", t: 50, cibles: {}, deco: "cuisine", mix: {mosq: 5, ant: 2, bee: 1.5, lady: 1}, pas: [2.0, 1.4],
   aide: "Le moustique se pose pour piquer. Dès qu'un « ! » apparaît, écrase-le avant qu'il pique !"},
  {n: "Les larves", t: 50, cibles: {cake: 1}, nomCible: "Gâteau", deco: "cuisine", mix: {larva: 6, ant: 2, bee: 1, lady: 1}, pas: [1.6, 1.0],
   aide: "Les larves sont lentes mais gloutonnes. Écrase-les… et prépare-toi aux éclaboussures !"},
  {n: "La sauterelle", t: 55, cibles: {lettuce: 3}, nomCible: "Salades", deco: "jardin", mix: {hop: 5, ant: 2, bee: 1.2, lady: 1}, pas: [2.0, 1.4],
   aide: "La sauterelle bondit vers les salades. Son ombre montre où elle va atterrir : tape-la dès qu'elle se pose !"},
  {n: "L'escargot", t: 55, cibles: {lettuce: 3}, nomCible: "Salades", deco: "nuit", mix: {cat: 4.5, snail: 2, hop: 1.5, butter: 1, lady: .8}, pas: [1.7, 1.2],
   aide: "La nuit au potager. L'escargot est un ami : laisse-le passer, même devant les salades !"},
  {n: "La reine des fourmis", t: 75, cibles: {cake: 1, crumb: 3}, nomCible: "Pique-nique", deco: "jardin", boss: true, mix: {ant: 6, larva: 1, bee: 1.2, lady: 1}, pas: [1.7, 1.2],
   aide: "La reine arrive avec son escorte ! Huit coups pour l'écraser (elle se protège un instant après chaque coup), et protège le gâteau."}
];
/* — défi du jour (mêmes bestioles et mêmes cibles pour toute la famille) et chasse sans fin — */
const jourKey = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const NOMJ = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const PLUR = {ant: "fourmis", cat: "chenilles", milli: "mille-pattes", scar: "scarabées", roach: "cafards", larva: "larves", mosq: "moustiques", hop: "sauterelles", bee: "abeilles", lady: "coccinelles", butter: "papillons", snail: "escargots"};
const liste = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " et " + a[a.length - 1];
function lvJour(k){
  let g = (Math.imul(k ^ 0x5bd1e995, 2654435761) >>> 0) % 2147483646 + 1; const r = () => (g = g * 16807 % 2147483647) / 2147483647, pick = a => a.splice(r() * a.length | 0, 1)[0];
  for (let i = 0; i < 5; i++) r();
  const cib = [{cake: 1}, {crumb: 5}, {lettuce: 3}, {cake: 1, crumb: 3}][r() * 4 | 0], decos = [undefined, "cuisine", "jardin", "nuit"];
  const pool = ["cat", "milli", "scar", "roach", "larva", "mosq", "hop"], nuis = ["ant"];
  if (cib.lettuce){ pool.splice(pool.indexOf("cat"), 1); pool.splice(pool.indexOf("hop"), 1); nuis.push(r() < .5 ? "cat" : "hop"); }
  while (nuis.length < 3) nuis.push(pick(pool));
  const gentils = ["bee", "lady", "butter", "snail"], gen = [pick(gentils), pick(gentils)];
  const mix = {}; nuis.forEach((t, i) => mix[t] = i ? 3 : 4); gen.forEach(t => mix[t] = 1.2);
  const nomCible = cib.lettuce ? "Salades" : cib.cake && cib.crumb ? "Pique-nique" : cib.cake ? "Gâteau" : "Miettes";
  const d = new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100, 12);
  return {n: "Défi du " + NOMJ[d.getDay()], t: 60, cibles: cib, nomCible, deco: cib.lettuce ? (r() < .5 ? "jardin" : "nuit") : decos[r() * 4 | 0], mix, pas: [1.5, 1.0], special: "jour", jour: k,
    aide: `Aujourd'hui : ${liste(nuis.map(t => PLUR[t]))}. Épargne ${liste(gen.map(t => PLUR[t]))}. Un maximum de points en 60 s !`};
}
const SANSFIN = {n: "Chasse sans fin", t: 0, cibles: {cake: 1, crumb: 3}, nomCible: "Pique-nique", mix: {ant: 1}, pas: [1.5, 1], special: "sansfin",
  aide: "Tiens le plus longtemps possible : de nouvelles bestioles arrivent toutes les 20 secondes, et la reine passe de temps en temps. Le gâteau se répare doucement."};
const ARRIVEES = [[0, {ant: 5, bee: 1.2}], [20, {lady: 1, larva: 2}], [40, {roach: 2, cat: 1.5}], [60, {scar: 2, milli: 1.5}], [80, {mosq: 2, butter: .8}], [100, {hop: 2, snail: 1}]];
const mixSansFin = age => { const m = {}; for (const [t, x] of ARRIVEES) if (age >= t) Object.assign(m, x); return m; };

const SORTES = {
  ant:    {hp: 1, eats: ["crumb", "cake"], sp: () => rand(55, 85), R: 26, pts: 1, nom: "fourmi"},
  cat:    {hp: 2, eats: ["lettuce", "cake"], sp: () => rand(28, 38), R: 22, pts: 2, chain: 5, nom: "chenille"},
  milli:  {hp: 3, eats: [], sp: () => rand(62, 78), R: 20, pts: 3, chain: 9, nom: "mille-pattes"},
  bee:    {sp: () => rand(85, 125), R: 32, bad: "Pas les abeilles !", nom: "abeille"},
  lady:   {sp: () => rand(32, 48), R: 26, bad: "Pas la coccinelle !", nom: "coccinelle"},
  butter: {sp: () => rand(55, 75), R: 30, bad: "Pas le papillon !", nom: "papillon"},
  scar:   {hp: 2, eats: ["crumb", "cake"], sp: () => rand(32, 44), R: 26, pts: 2, nom: "scarabée"},
  roach:  {hp: 1, eats: ["crumb", "cake"], sp: () => rand(130, 160), R: 28, pts: 2, nom: "cafard"},
  larva:  {hp: 1, eats: ["cake", "lettuce"], sp: () => rand(24, 34), R: 26, pts: 1, nom: "larve"},
  mosq:   {hp: 1, sp: () => rand(75, 95), R: 32, pts: 2, nom: "moustique"},
  hop:    {hp: 1, eats: ["lettuce", "cake"], sp: () => 0, R: 30, pts: 2, nom: "sauterelle"},
  snail:  {sp: () => rand(12, 17), R: 30, bad: "Pas l'escargot !", nom: "escargot"},
  queen:  {hp: 8, eats: ["cake"], sp: () => rand(24, 28), R: 42, pts: 10, nom: "reine"}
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
  if (running && id !== "jeu") save();
  document.querySelectorAll(".ecran").forEach(e => e.classList.toggle("on", e.id === id));
  running = id === "jeu"; if (running){ resize(); last = performance.now(); }
  if (id === "menu") majMenu(); if (id === "niveaux") majNiveaux(); if (id === "bestiaire") majBestiaire();
}
const etoilesTotal = () => Object.values(D.niv).reduce((a, b) => a + b, 0);
function majMenu(){
  $("r-wrap").textContent = D.feuille ? `Meilleure feuille : ${(D.feuille / 1000).toFixed(1)} s` : "Éclate toute la feuille";
  $("r-soap").textContent = D.savon ? `${D.savon} bulles éclatées` : "Souffle et éclate";
  $("r-hunt").textContent = `Étoiles : ${etoilesTotal()} / ${LV.length * 3}`;
  $("b-son").textContent = "Son : " + (D.son ? "oui" : "non");
  $("b-vib").textContent = "Vibreur : " + (D.vib ? "oui" : "non");
}
function majNiveaux(){
  const k = jourKey(), fait = D.jourFait === k, sc = (D.jour || {})[k], sp = $("speciaux");
  sp.innerHTML = `<button class="niv spec" data-n="jour"><b>Défi du jour</b><span>${NOMJ[new Date().getDay()]}</span><span class="st2">${fait ? (sc != null ? sc + " pts" : "joué") : "à jouer !"}</span></button>`
    + `<button class="niv spec" data-n="sansfin"><b>Sans fin</b><span>Tiens bon !</span><span class="st2">${D.sansfin ? "Record " + D.sansfin : "jamais joué"}</span></button>`;
  sp.querySelectorAll("button").forEach(b => b.onclick = () => lancer("hunt", b.dataset.n));
  const l = $("liste"); l.innerHTML = "";
  LV.forEach((v, i) => {
    const ok = i === 0 || (D.niv[i] || 0) > 0, s = D.niv[i + 1] || 0;
    const b = document.createElement("button"); b.className = "niv" + (ok ? "" : " ferme");
    b.innerHTML = `<b>${i + 1}</b><span>${v.n}</span><span class="st">${"★".repeat(s)}${"☆".repeat(3 - s)}</span>` + (D.rec[i + 1] ? `<small>Record ${D.rec[i + 1]}</small>` : "");
    b.onclick = () => { if (ok) lancer("hunt", i); };
    l.appendChild(b);
  });
}
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => {
  audio(); const g = b.dataset.go;
  if (g === "wrap" || g === "soap") lancer(g); else montrer(g);
});
$("b-son").onclick = () => { D.son = !D.son; save(); majMenu(); audio(); };
$("b-vib").onclick = () => { D.vib = !D.vib; save(); majMenu(); vib(30); };

function lancer(m, n){
  mode = m; niveau = n ?? 0; paused = false; fx = []; shake = flash = 0;
  if (m === "wrap") initWrap(); if (m === "soap") initSoap(); if (m === "hunt") initHunt(niveau);
  hudKey = ""; montrer("jeu"); updHud(); overlay();
}

/* ---------- initialisations ---------- */
function initWrap(){
  const cols = 6, rows = 9, cell = 54, x0 = (W - cols * cell) / 2 + cell / 2, y0 = 92 + cell / 2, list = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) list.push({x: x0 + i * cell, y: y0 + j * cell, r: 23, p: 0});
  const g = list[Math.random() * list.length | 0]; g.gros = true; g.r = 26;   // une grosse bulle par feuille, au son grave
  wrap = {list, pops: 0, sheet: wrap ? wrap.sheet : 1, done: 0, t0: 0, msg: ""};
}
function initSoap(){ soap = {list: [], pops: 0}; for (let i = 0; i < 11; i++) addSoap(rand(30, 330), rand(60, 600)); }
function addSoap(x, y, r){
  const b = {x, x0: x, y, r: r || rand(16, 40), vy: rand(18, 42), ph: rand(0, 6), h: rand(0, 360), age: 0};
  if (!r){ const t = Math.random(); if (t < .03){ b.or = true; b.r = 24; b.vy = rand(40, 55); } else if (t < .08){ b.geante = true; b.r = 58; b.vy = rand(14, 20); } }
  soap.list.push(b);
}

function initHunt(n){
  const lv = n === "jour" ? lvJour(jourKey()) : n === "sansfin" ? {...SANSFIN} : LV[n];
  hunt = {n, lv, state: "play", list: [], splats: [], cibles: [], score: 0, pts: 0, lives: 3, time: lv.t, spawn: .4, age: 0, combo: 0, stars: 0, attente: true};
  const pos = [], libre = (x, y, d) => pos.every(p => Math.hypot(p[0] - x, p[1] - y) > d);
  const place = (k, nb, dmin, filtre) => { for (let i = 0; i < nb; i++){ let x, y, tries = 0; do { x = rand(50, 310); y = rand(170, 470); tries++; } while (tries < 80 && (!libre(x, y, dmin) || (filtre && !filtre(x, y)))); pos.push([x, y]); hunt.cibles.push({k, x, y, hp: k === "cake" ? 12 : k === "lettuce" ? 6 : 1, max: k === "cake" ? 12 : k === "lettuce" ? 6 : 1, carried: null, lost: false}); } };
  const C = lv.cibles;
  if (C.cake){ const hp = lv.special === "sansfin" ? 20 : 12; pos.push([180, 320]); hunt.cibles.push({k: "cake", x: 180, y: 320, hp, max: hp}); }
  if (C.lettuce){ [[70, 300], [180, 400], [290, 300]].forEach(([x, y]) => { pos.push([x, y]); hunt.cibles.push({k: "lettuce", x, y, hp: 6, max: 6}); }); }
  if (C.crumb) place("crumb", C.crumb, 60, C.cake ? (x, y) => Math.hypot(x - 180, y - 320) > 90 : null);
}
const integrite = () => { const t = hunt.cibles; if (!t.length) return 1; return t.reduce((a, g) => a + (g.k === "crumb" ? (g.lost ? 0 : 1) : g.hp / g.max), 0) / t.length; };

/* ---------- entrées ---------- */
let down = false;
function pos(e){ const r = cv.getBoundingClientRect(), k = Math.min(r.width / W, r.height / H); return [(e.clientX - r.left - (r.width - W * k) / 2) / k, (e.clientY - r.top - (r.height - H * k) / 2) / k]; }
cv.addEventListener("pointerdown", e => { audio(); down = true; const [x, y] = pos(e); tap(x, y, true); });
cv.addEventListener("pointermove", e => { if (!down) return; const [x, y] = pos(e); tap(x, y, false); });
addEventListener("pointerup", () => down = false);
addEventListener("pointercancel", () => down = false);

function tap(x, y, first){
  if (paused || (mode === "hunt" && hunt.attente)) return;
  if (mode === "wrap"){
    for (const b of wrap.list) if (!b.p && Math.hypot(b.x - x, b.y - y) < b.r + 4){
      if (!wrap.t0) wrap.t0 = T; b.p = T; wrap.pops++; D.bulles++;
      if (b.gros){ sGros(); shake = .2; fx.push({k: "txt", x: b.x, y: b.y - 20, s: "POP !", age: 0, col: INK}); } else sPop();
    }
  }
  if (mode === "soap"){
    let hit = false;
    for (let i = soap.list.length - 1; i >= 0; i--){
      const b = soap.list[i];
      if (b.souffle && b.age < .9) continue;   // une bulle qu'on vient de souffler ne s'éclate pas toute seule
      if (Math.hypot(b.x - x, b.y - y) < b.r + 6){ fx.push({k: "burst", x: b.x, y: b.y, r: b.r, h: b.h, age: 0, dr: Array.from({length: 9}, () => rand(.7, 1.3))}); soap.list.splice(i, 1); soap.pops++; D.savon++; hit = true;
        if (b.or){ soap.pops += 9; D.savon += 9; sOr(); fx.push({k: "txt", x: b.x, y: b.y - 20, s: "+10 !", age: 0, col: "#b07800"}); }
        else if (b.geante){ sGros(); for (let k = 0; k < 5; k++){ const an = k * 1.257 + rand(-.3, .3); addSoap(b.x + Math.cos(an) * 26, b.y + Math.sin(an) * 26, rand(13, 22)); const n = soap.list[soap.list.length - 1]; n.souffle = true; n.h = b.h; } }
        else sSoap();
        if (first) break; }
    }
    if (!hit && first) for (let k = 0; k < 3; k++){ addSoap(x + rand(-12, 12), y + rand(-10, 10), rand(8, 18)); soap.list[soap.list.length - 1].souffle = true; }
  }
  if (mode === "hunt" && hunt.state === "play" && first) tapHunt(x, y);
}
function segs(e){ // positions des anneaux d'une bestiole à corps long
  const n = SORTES[e.type].chain; if (!n || e.cocoon > 0) return [[e.x, e.y]];
  const r = []; for (let i = 0; i < n; i++){ const p = i === 0 ? [e.x, e.y] : e.trail[Math.min(i * 3, e.trail.length - 1)]; r.push(p); } return r;
}
function perdreCoeur(x, y, txt){
  hunt.lives--; hunt.combo = 0; sBee(); shake = .4; flash = .5; fx.push({k: "txt", x, y: y - 14, s: txt, age: 0, col: "#d02a2a"});
  if (hunt.lives <= 0) fin(false);
}
function tapHunt(x, y){
  if (hunt.pantoufle){ pantoufle(x, y); return; }
  for (let i = hunt.list.length - 1; i >= 0; i--){
    const e = hunt.list[i], S = SORTES[e.type];
    if ((e.type === "mosq" && e.st !== "sit") || (e.type === "hop" && e.st !== "sol")) continue;
    const R = S.R * (S.chain && !(e.cocoon > 0) ? .7 : 1);
    if (!segs(e).some(p => Math.hypot(p[0] - x, p[1] - y) < R)) continue;
    if (e.type === "queen" && e.bouclier > 0){ fx.push({k: "txt", x: e.x, y: e.y - 40, s: "Ting !", age: 0, col: INK}); tone(1400, 1300, .08, "square", .06); updHud(); return; }
    if (S.bad){
      hunt.list.splice(i, 1); hunt.splats.push(splat(e.x, e.y, e.type)); D.tues[e.type] = (D.tues[e.type] || 0) + 1; perdreCoeur(e.x, e.y, S.bad);
    } else if (e.type === "scar" && e.hp === 2){
      e.hp = 1; e.flip = 2.4; e.eating = null; sHit(); fx.push({k: "txt", x: e.x, y: e.y - 16, s: "Houps !", age: 0, col: INK});
    } else {
      e.hp--; e.hit = .25;
      if (e.hp > 0 && e.type === "queen"){ sHit(); fx.push({k: "txt", x: e.x, y: e.y - 40, s: ["À l'aide !", "Gardes !", "Insolent !"][e.hp % 3], age: 0, col: "#b07800"}); escorte(e, 1); e.bouclier = 1; }
      else if (e.hp > 0){ sHit(); e.sp *= 1.25; fx.push({k: "txt", x: e.x, y: e.y - 14, s: e.hp === 1 && S.hp === 3 ? "Encore !" : "Aïe !", age: 0, col: INK}); }
      else { hunt.list.splice(i, 1); abattre(e, S); }
    }
    updHud(); return;
  }
  fx.push({k: "ring", x, y, age: 0});
}
function pantoufle(x, y){
  hunt.pantoufle = false; hunt.pantoufleUsed = true; shake = .35; noise(.25, 200, .6, 2); tone(110, 50, .25, "triangle", .35); vib([20, 30, 40]);
  fx.push({k: "slipper", x, y, age: 0});
  const touche = [];
  for (const e of hunt.list){ const S = SORTES[e.type]; if (S.bad || (e.type === "mosq" && e.st !== "sit") || (e.type === "hop" && e.st !== "sol")) continue; if (segs(e).some(p => Math.hypot(p[0] - x, p[1] - y) < 80)) touche.push(e); }
  for (const e of touche){
    if (e.type === "queen" && e.hp > 3){ e.hp -= 3; e.hit = .3; fx.push({k: "txt", x: e.x, y: e.y - 40, s: "Ma couronne !", age: 0, col: "#b07800"}); continue; }
    hunt.list.splice(hunt.list.indexOf(e), 1); abattre(e, SORTES[e.type]);
  }
  hunt.splats.push({x, y, rad: Array.from({length: 11}, () => rand(55, 80)), age: -.21, type: "ant"});   // la tache attend que la pantoufle touche la nappe
  updHud();
}
function abattre(e, S){
  fx.push({k: "squash", e: {...e, trail: e.trail && e.trail.slice()}, x: e.x, y: e.y, age: 0});
  hunt.score += hunt.lv.quota ? (e.type === "ant" ? 1 : 0) : 1; hunt.combo++; hunt.best = Math.max(hunt.best || 0, hunt.combo); D.bestes++;
  const tk = e.cocoon > 0 ? "cat" : e.type; D.tues[tk] = (D.tues[tk] || 0) + 1;
  const gain = S.pts * (hunt.combo >= 10 ? 3 : hunt.combo >= 5 ? 2 : 1); hunt.pts += gain; if (e.type === "larva") sSplotch(); else sSplat();
  segs(e).forEach((p, i) => { if (i % 2 === 0) hunt.splats.push(splat(p[0], p[1], e.type)); });
  if (e.type === "larva"){ // dégoûtant : grosse flaque, jus projeté, cri de dégoût
    for (let i = 0; i < 9; i++){ const an = rand(0, 6.28), d = rand(22, 60); hunt.splats.push({x: e.x + Math.cos(an) * d, y: e.y + Math.sin(an) * d, rad: Array.from({length: 7}, () => rand(2.5, 6)), age: 0, type: "larva", life: 6}); }
    shake = Math.max(shake, .22); fx.push({k: "txt", x: e.x, y: e.y - 34, s: ["Beurk !", "Berk !", "Dégoûtant !", "Splouitch !"][Math.random() * 4 | 0], age: 0, col: "#6a8a1a"});
  }
  if (e.carry){ e.carry.carried = null; e.carry.x = Math.max(30, Math.min(330, e.x)); e.carry.y = Math.max(150, Math.min(520, e.y)); e.carry = null; }
  fx.push({k: "txt", x: e.x, y: e.y - 14, s: "+" + gain + (hunt.combo > 2 ? " · série " + hunt.combo : ""), age: 0, col: INK});
  const cb = hunt.combo;
  if (cb % 5 === 0) fx.push({k: "stamp", s: "SPLOTCH ×" + cb, age: 0});
  if (hunt.lv.special && cb % 8 === 0) hunt.pantoufleUsed = false;   // une pantoufle à chaque série de 8
  if (cb % 8 === 0 && !hunt.pantoufleUsed && !hunt.pantoufle){ hunt.pantoufle = true; fx.push({k: "stamp", s: "PANTOUFLE !", age: 0}); }
  if ((cb === 12 || (hunt.lv.special && cb % 12 === 0)) && hunt.lives < 3){ hunt.lives++; fx.push({k: "txt", x: 180, y: 300, s: "Un cœur revient !", age: 0, col: "#d02a2a"}); }
  if (e.type === "queen"){
    shake = .5; fx.push({k: "stamp", s: "VIVE LE ROI !", age: 0});
    for (let i = 0; i < 3; i++){ const an = i * 2.1 + rand(0, 1); hunt.cibles.push({k: "crumb", x: Math.max(40, Math.min(320, e.x + Math.cos(an) * 40)), y: Math.max(160, Math.min(500, e.y + Math.sin(an) * 40)), hp: 1, max: 1, carried: null, lost: false, bonus: true}); }
    if (hunt.lv.boss) fin(true);
  }
  if (hunt.lv.quota && hunt.score >= hunt.lv.quota) fin(true);
}
function escorte(q, n){ // fourmis qui sortent de derrière la reine
  for (let i = 0; i < n; i++){ spawnBug("ant"); const f = hunt.list[hunt.list.length - 1]; f.x = q.x - Math.cos(q.a) * 30 + rand(-14, 14); f.y = q.y - Math.sin(q.a) * 30 + rand(-14, 14); f.a = q.a + rand(-.8, .8); }
}
function splat(x, y, type){ const rad = []; for (let i = 0; i < 9; i++) rad.push((type === "larva" ? 21 : type === "milli" || type === "bee" ? 13 : 11) * rand(.6, 1.4)); return {x, y, rad, age: 0, type, life: type === "larva" ? 6 : 2.6}; }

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
  for (const f of fx) f.age += dt; fx = fx.filter(f => f.age < (({txt: 1.1, msg: 2, stamp: 1.1, slipper: .7, squash: .16})[f.k] ?? .5));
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
  const h = hunt; for (const s of h.splats) s.age += dt; h.splats = h.splats.filter(s => s.age < (s.life || 2.6));
  if (h.state !== "play"){ for (const e of h.list) stepBug(e, dt * .4); return; }
  h.age += dt; h.time += h.lv.special === "sansfin" ? dt : -dt;
  if (h.lv.special === "sansfin"){
    h.lv.mix = mixSansFin(h.age); const cake = h.cibles.find(g => g.k === "cake");
    if ((h.repare = (h.repare || 0) + dt) > 8){ h.repare = 0; if (cake.hp > 0 && cake.hp < cake.max){ cake.hp++; fx.push({k: "txt", x: cake.x, y: cake.y - 40, s: "+1 gâteau", age: 0, col: "#3a8a2a"}); } }
    const perdue = h.cibles.find(g => g.k === "crumb" && g.lost);
    if (perdue && (h.miette = (h.miette || 0) + dt) > 6){ h.miette = 0; perdue.lost = false; perdue.carried = null; perdue.x = rand(50, 310); perdue.y = rand(170, 470); if (Math.hypot(perdue.x - 180, perdue.y - 320) < 80) perdue.y = 200; }
    if (h.age > (h.prochaineReine || 90) && !h.list.some(e => e.type === "queen")){ h.prochaineReine = h.age + 90; spawnBug("queen"); const q = h.list[h.list.length - 1]; q.x = 180; q.y = -20; q.a = Math.PI / 2; escorte(q, 2); fx.push({k: "stamp", s: "LA REINE !", age: 0}); }
    if (cake.hp <= 0){ h.cause = "cibles"; fin(false); return; }
  }
  const reine = h.list.find(e => e.type === "queen");
  if (h.lv.special !== "sansfin" && h.time <= 0){ h.time = 0; h.cause = reine ? "reine" : "temps"; fin(!h.lv.quota && !reine); return; }
  if (h.lv.boss && !h.reineVenue && h.age > 2){
    h.reineVenue = true; spawnBug("queen"); const q = h.list[h.list.length - 1]; q.x = 180; q.y = -20; q.a = Math.PI / 2; q.age = 0; h.escorte = 3; escorte(q, 2);
    fx.push({k: "stamp", s: "LA REINE !", age: 0});
  }
  if (reine && (h.escorte -= dt) <= 0){ h.escorte = 5; escorte(reine, 2); }
  h.spawn -= dt; if (h.spawn <= 0){ spawnBug(); h.spawn = h.lv.special === "sansfin" ? rand(.8, 1.3) * Math.max(.32, 1.2 - h.age / 160) : rand(h.lv.pas[1], h.lv.pas[0]) * Math.max(.55, 1 - h.age / 100); }
  for (const e of h.list) stepBug(e, dt);
  h.list = h.list.filter(e => { if (e.age > 2.5 && (e.x < -80 || e.x > W + 80 || e.y < -80 || e.y > H + 80)){ if (e.carry) e.carry.lost = true; return false; } return true; });
  if (h.lv.special !== "sansfin" && h.cibles.length && integrite() <= 0){ h.cause = "cibles"; fin(false); }
}
function fin(win){
  if (hunt.state !== "play") return;
  hunt.state = win ? "win" : "lose"; const ig = integrite();
  if (hunt.lv.special){ finSpeciale(win, ig); return; }
  hunt.stars = win ? 1 + (hunt.lives >= 2 ? 1 : 0) + (hunt.lives === 3 && ig >= .7 ? 1 : 0) : 0;
  if (win && hunt.stars > (D.niv[hunt.n + 1] || 0)) D.niv[hunt.n + 1] = hunt.stars;
  hunt.record = win && hunt.score > (D.rec[hunt.n + 1] || 0); if (hunt.record) D.rec[hunt.n + 1] = hunt.score;
  save(); win ? sWin() : sLose(); overlay();
}

function finSpeciale(win, ig){
  const h = hunt, sp = h.lv.special;
  h.bonus = sp === "jour" && win ? h.lives * 10 + Math.round(ig * 30) : 0; h.total = h.pts + h.bonus;
  if (sp === "jour" && h.officiel){ D.jour = D.jour || {}; D.jour[h.lv.jour] = h.total; envoyer("daily:" + h.lv.jour, h.total); }
  if (sp === "sansfin"){ h.record = h.total > (D.sansfin || 0); if (h.record){ D.sansfin = h.total; D.sansfinT = Math.round(h.age); envoyer("sansfin", h.total); } }
  save(); win ? sWin() : sLose(); overlay();
}
function envoyer(board, v){
  h0 = hunt; if (!window.LudoScores) return; const e = () => $("rang");
  Promise.resolve(LudoScores.submit("ecrase", board, v, false)).then(r => { if (hunt === h0 && e()) e().textContent = r ? "Classement : " + LudoScores.rankText(r) : ""; }).catch(() => {});
}
let h0 = null;

/* ---------- bestioles ---------- */
function spawnBug(force){
  const mix = hunt.lv.mix; let tot = 0; for (const k in mix) tot += mix[k];
  let r = Math.random() * tot, type = "ant"; for (const k in mix){ r -= mix[k]; if (r <= 0){ type = k; break; } }
  if (force) type = force;
  const side = Math.random() * 4 | 0, m = 34; let x, y, a;
  if (side === 0){ x = -m; y = rand(100, 540); a = rand(-.5, .5); } else if (side === 1){ x = W + m; y = rand(100, 540); a = Math.PI + rand(-.5, .5); }
  else if (side === 2){ x = rand(40, 320); y = -m; a = Math.PI / 2 + rand(-.5, .5); } else { x = rand(40, 320); y = H + m; a = -Math.PI / 2 + rand(-.5, .5); }
  const S = SORTES[type], e = {type, x, y, a, sp: S.sp() + (type === "ant" ? hunt.age * .5 : 0), ph: rand(0, 6), age: 0, hp: S.hp || 1, hit: 0, carry: null, flee: false, eating: null, bite: 0, meals: 0, flip: 0, cocoon: 0, pause: 0, t3: rand(.6, 1.5)};
  if (S.chain){ e.trail = []; for (let i = 0; i < S.chain * 3 + 3; i++) e.trail.push([x - Math.cos(a) * 3.5 * (i + 1), y - Math.sin(a) * 3.5 * (i + 1)]); }
  hunt.list.push(e); D.vus[type] = 1;
}
const vivante = g => g.k === "crumb" ? !g.lost && !g.carried : g.hp > 0;
function cibleDe(e){
  const eats = SORTES[e.type].eats; let best = null, bd = 1e9;
  for (const g of hunt.cibles){ if (!eats.includes(g.k) || !vivante(g)) continue; const d = Math.hypot(g.x - e.x, g.y - e.y); if (d < bd){ bd = d; best = g; } }
  return best;
}
function stepMosq(e, dt){
  e.age += dt; if (e.hit > 0) e.hit -= dt;
  if (!e.st){ e.st = "air"; e.t = rand(2, 3.5); }
  const dedans = e.x > 30 && e.x < 330 && e.y > 110 && e.y < 530;
  if (e.st === "air"){
    e.a += Math.sin(e.age * 3 + e.ph) * 1.8 * dt; e.x += Math.cos(e.a) * e.sp * dt; e.y += Math.sin(e.a) * e.sp * dt;
    e.t -= dt; if (e.t <= 0 && dedans){ e.st = "land"; e.tx = rand(60, 300); e.ty = rand(170, 500); }
  } else if (e.st === "land"){
    let d = Math.atan2(e.ty - e.y, e.tx - e.x) - e.a; d = Math.atan2(Math.sin(d), Math.cos(d)); e.a += Math.max(-5 * dt, Math.min(5 * dt, d));
    e.x += Math.cos(e.a) * e.sp * 1.1 * dt; e.y += Math.sin(e.a) * e.sp * 1.1 * dt;
    if (Math.hypot(e.tx - e.x, e.ty - e.y) < 10){ e.st = "sit"; e.t = 1.8; }
  } else if (e.st === "sit"){
    e.t -= dt;
    if (e.t <= 0){
      if (hunt.state === "play") perdreCoeur(e.x, e.y, "Aïe, piqué !");
      const dl = [e.x, W - e.x, e.y, H - e.y], m = dl.indexOf(Math.min(...dl)); e.a = [Math.PI, 0, -Math.PI / 2, Math.PI / 2][m]; e.st = "leave";
    }
  } else { e.x += Math.cos(e.a) * e.sp * 1.5 * dt; e.y += Math.sin(e.a) * e.sp * 1.5 * dt; }
}
function stepHop(e, dt){ // sauterelle : posée (touchable), puis saut annoncé par son ombre
  e.age += dt; if (e.hit > 0) e.hit -= dt;
  const sauter = (tx, ty) => { e.st = "air"; e.sx = e.x; e.sy = e.y; e.tx = tx; e.ty = ty; e.j = 0; e.jd = .55 + Math.hypot(tx - e.x, ty - e.y) / 700; e.a = Math.atan2(ty - e.y, tx - e.x); e.eating = null; };
  if (!e.st){ const g = cibleDe(e); g ? sauter(g.x + rand(-40, 40), g.y + rand(-40, 40)) : sauter(rand(60, 300), rand(170, 500)); e.sauts = 0; }
  if (e.st === "air"){
    e.j += dt / e.jd; const k = Math.min(1, e.j); e.x = e.sx + (e.tx - e.sx) * k; e.y = e.sy + (e.ty - e.sy) * k; e.z = Math.sin(k * Math.PI) * 70;
    if (k >= 1){ e.st = "sol"; e.z = 0; e.t = rand(1.5, 2.3); e.bite = 0; e.sauts++; const g = cibleDe(e); if (g && Math.hypot(g.x - e.x, g.y - e.y) < 48) e.eating = g; }
  } else if (e.st === "sol"){
    e.t -= dt;
    if (e.eating && vivante(e.eating) && hunt.state === "play"){ e.bite += dt; if (e.bite > 1.4){ e.bite = 0; e.eating.hp--; sBite(); fx.push({k: "txt", x: e.x, y: e.y - 16, s: "crac", age: .5, col: INK}); } }
    if (e.t <= 0){
      if (e.sauts >= 6) sauter(e.x < W / 2 ? -140 : W + 140, e.y + rand(-80, 80));
      else { const g = cibleDe(e); g ? sauter(g.x + rand(-30, 30), g.y + rand(-30, 30)) : sauter(rand(60, 300), rand(170, 500)); }
    }
  }
}
function stepBug(e, dt){
  const S = SORTES[e.type]; if (e.type === "mosq"){ stepMosq(e, dt); return; } if (e.type === "hop"){ stepHop(e, dt); return; }
  if (e.type === "snail" && hunt.state === "play"){ e.sl = (e.sl || 0) - dt; if (e.sl <= 0){ e.sl = .5; hunt.splats.push({x: e.x - Math.cos(e.a) * 16, y: e.y - Math.sin(e.a) * 16, rad: [6, 7, 6, 7, 6, 7, 6, 7, 6], age: 0, type: "brille", life: 4}); } }
  e.age += dt; if (e.hit > 0) e.hit -= dt;
  if (e.type === "larva" && hunt.state === "play"){ e.sl = (e.sl || 0) - dt; if (e.sl <= 0 && !e.eating){ e.sl = .4; hunt.splats.push({x: e.x - Math.cos(e.a) * 12, y: e.y - Math.sin(e.a) * 12, rad: [5, 6, 5, 6, 5, 6, 5, 6, 5], age: 0, type: "slime", life: 2.4}); } }
  if (e.cocoon > 0){
    e.cocoon -= dt;
    if (e.cocoon <= 0){ e.type = "butter"; delete e.trail; e.sp = SORTES.butter.sp(); e.hp = 1; e.a = rand(0, 6.28); e.age = 0; fx.push({k: "txt", x: e.x, y: e.y - 18, s: "Surprise !", age: 0, col: "#c0307a"}); }
    return;
  }
  if (e.flip > 0){ e.flip -= dt; e.eating = null; if (e.flip <= 0 && e.type === "scar"){ e.hp = 2; fx.push({k: "txt", x: e.x, y: e.y - 16, s: "Il se relève !", age: 0, col: INK}); } return; }
  if (e.eating){
    if (e.eating.hp <= 0){ e.eating = null; } else {
      e.bite += dt; if (e.bite > 1.6){ e.bite = 0; e.eating.hp--; sBite(); fx.push({k: "txt", x: e.x, y: e.y - 16, s: "miam", age: .5, col: INK});
        if (e.type === "cat" && ++e.meals >= 3){ e.cocoon = 3; e.eating = null; fx.push({k: "txt", x: e.x, y: e.y - 30, s: "Il se cocoone…", age: 0, col: "#c0307a"}); } }
      return;
    }
  }
  if (e.type === "roach"){
    if (e.pause > 0){ e.pause -= dt; return; }
    e.t3 -= dt; if (e.t3 <= 0){ e.pause = .45; e.t3 = rand(1.2, 1.8); return; }
  }
  let want = null, tg = null;
  if (!e.carry && !e.flee && S.eats){ tg = cibleDe(e); if (tg) want = Math.atan2(tg.y - e.y, tg.x - e.x); }
  if (want !== null){
    let d = want - e.a; d = Math.atan2(Math.sin(d), Math.cos(d)); const tr = (e.type === "roach" ? 5 : 2.6) * dt; e.a += Math.max(-tr, Math.min(tr, d)); e.a += Math.sin(e.age * 4 + e.ph) * .5 * dt;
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
  if (e.bouclier > 0) e.bouclier -= dt;
  if (e.type === "queen" && e.age > 4 && (e.x < 40 || e.x > 320 || e.y < 140 || e.y > 540)){ const d = Math.atan2(330 - e.y, 180 - e.x) - e.a; e.a += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, 3 * dt); } // la reine reste sur la nappe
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
    const lv = hunt.lv; a = lv.quota ? `Fourmis <b>${hunt.score}/${lv.quota}</b>` : lv.special ? `Points <b>${hunt.pts}</b>` : `Écrasés <b>${hunt.score}</b>`;
    m = lv.special === "sansfin" ? `<b>${Math.floor(hunt.time / 60)}:${String(Math.floor(hunt.time % 60)).padStart(2, "0")}</b>` : `<b>${Math.ceil(hunt.time)}</b> s`; for (let i = 0; i < 3; i++) r += heart(i < hunt.lives);
    if (hunt.cibles.length){ pct = Math.round(integrite() * 100); cible = `${lv.nomCible} ${pct} %`; }
  }
  const chrono = mode === "hunt" && hunt.lv.special !== "sansfin", tp = chrono ? Math.round(hunt.time / hunt.lv.t * 100) : 0, urg = chrono && hunt.time <= 5;
  const key = [a, m, r, cible, pct, tp, urg].join("|"); if (key === hudKey) return; hudKey = key;
  $("pMid").style.background = chrono ? `linear-gradient(90deg, ${urg ? "#ff9a8a" : "#ffe08a"} ${tp}%, var(--paper) ${tp}%)` : "";
  $("pMid").classList.toggle("urgent", urg);
  $("pScore").innerHTML = a; $("pMid").innerHTML = m; $("pMid").style.visibility = m ? "visible" : "hidden"; $("pRight").innerHTML = r;
  const ce = $("pCible"); ce.classList.toggle("on", !!cible); ce.innerHTML = cible ? `<i style="width:${pct}%"></i><span>${cible}</span>` : "";
}
function overlay(){
  const ov = $("ov"), B = $("ovB"); B.innerHTML = ""; $("ovE").textContent = "";
  const btn = (t, f, sec) => { const b = document.createElement("button"); b.textContent = t; if (sec) b.className = "sec"; b.onclick = f; B.appendChild(b); };
  let show = true;
  if (mode === "hunt" && hunt.attente){
    const lv = hunt.lv, dejaJoue = lv.special === "jour" && D.jourFait === lv.jour;
    $("ovT").textContent = lv.special ? lv.n : `${niveau + 1}. ${lv.n}`;
    $("ovP").innerHTML = lv.aide + (lv.special === "jour" ? `<br><i>${dejaJoue ? "Déjà joué aujourd'hui : partie hors classement." : "Une seule tentative classée par jour : elle compte dès que tu touches « Jouer »."}</i>` : lv.special === "sansfin" && D.sansfin ? `<br><i>Record : ${D.sansfin} points.</i>` : "");
    btn("Jouer", () => { if (lv.special === "jour" && !dejaJoue){ D.jourFait = lv.jour; hunt.officiel = true; save(); } hunt.attente = false; overlay(); }); btn("Niveaux", () => montrer("niveaux"), true);
  } else if (paused){
    $("ovT").textContent = "Pause"; $("ovP").textContent = "";
    btn("Reprendre", () => { paused = false; overlay(); });
    if (mode === "hunt") btn("Recommencer", () => lancer("hunt", niveau), true);
    btn("Menu", () => montrer(mode === "hunt" ? "niveaux" : "menu"), true);
  } else if (mode === "hunt" && hunt.state !== "play" && hunt.lv.special){
    const h = hunt, sp = h.lv.special, l = [`${h.pts} points · ${h.score} écrasé${h.score > 1 ? "s" : ""}` + (h.best > 2 ? ` · série ×${h.best}` : "")];
    $("ovT").textContent = sp === "jour" ? (h.state === "win" ? "Défi terminé !" : "Défi perdu…") : "Partie finie !";
    if (h.bonus) l.push(`Bonus : ${h.lives} cœur${h.lives > 1 ? "s" : ""} et ${Math.round(integrite() * 100)} % sauvé, +${h.bonus}`);
    if (sp === "sansfin") l.push(`Tenu ${Math.floor(h.age / 60)} min ${String(Math.floor(h.age % 60)).padStart(2, "0")} s` + (h.record ? " · <b>nouveau record !</b>" : ` · record ${D.sansfin}`));
    if (sp === "jour") l.push(h.officiel ? "Ton score du jour est enregistré." : "Hors classement.");
    $("ovP").innerHTML = l.join("<br>") + '<br><small id="rang"></small>';
    $("ovE").textContent = `${h.total}`;
    btn(sp === "jour" ? "Rejouer (hors classement)" : "Rejouer", () => lancer("hunt", niveau), sp !== "jour");
    btn("Niveaux", () => montrer("niveaux"), true);
  } else if (mode === "hunt" && hunt.state !== "play"){
    const win = hunt.state === "win";
    $("ovT").textContent = win ? "Bravo !" : hunt.lives <= 0 ? "Aïe, plus de cœurs !" : hunt.cause === "temps" ? "Temps écoulé !" : hunt.cause === "reine" ? "La reine s'est échappée…" : `${hunt.lv.nomCible === "Salades" ? "Le potager est dévoré…" : "Le pique-nique est gâché…"}`;
    const pct = Math.round(integrite() * 100), lignes = [];
    lignes.push(`${hunt.score} écrasé${hunt.score > 1 ? "s" : ""}` + (hunt.best > 2 ? ` · série ×${hunt.best}` : ""));
    if (hunt.cibles.length) lignes.push(`${hunt.lv.nomCible} sauvé${hunt.lv.nomCible.endsWith("s") ? "es" : ""} à ${pct} %`);
    if (hunt.record) lignes.push("<b>Nouveau record !</b>");
    if (win && hunt.stars < 3) lignes.push(`<i>${hunt.stars === 1 ? "2e étoile : finis avec au moins 2 cœurs." : hunt.lives < 3 ? "3e étoile : garde tes 3 cœurs." : "3e étoile : sauve au moins 70 % de ce qu'il faut protéger."}</i>`);
    if (!win) lignes.push("Réessaie !");
    $("ovP").innerHTML = lignes.join("<br>");
    $("ovE").textContent = win ? "★".repeat(hunt.stars) + "☆".repeat(3 - hunt.stars) : "";
    if (win && typeof niveau === "number" && niveau < LV.length - 1) btn("Niveau suivant", () => lancer("hunt", niveau + 1));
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
    c.fillStyle = "#d8b886"; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0); c.fillStyle = "rgba(120,80,40,.14)"; for (const d of deco) for (let oy = Math.floor(Y0 / H) * H; oy < Y1; oy += H) c.fillRect(d.x, d.y + oy, 6 + d.r * 14, 1.5);
    c.save(); c.shadowColor = "rgba(0,0,0,.18)"; c.shadowOffsetY = 4; c.shadowBlur = 8; rr(10, 82, 340, 506, 10); c.fillStyle = "rgba(235,246,255,.42)"; c.fill(); c.restore();   // feuille de plastique
    c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2; rr(10, 82, 340, 506, 10); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.5; c.beginPath(); for (const [a, b, d, e] of [[26, 136, 166, 206], [196, 326, 326, 256], [56, 466, 246, 556], [116, 296, 156, 416]]){ c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2 + 20, (b + e) / 2 - 15, d, e); } c.stroke();
    c.fillStyle = "rgba(255,224,120,.85)";
    for (const [x, y, r] of [[18, 86, -.7], [342, 86, .7], [18, 584, .7], [342, 584, -.7]]){ c.save(); c.translate(x, y); c.rotate(r); c.fillRect(-22, -8, 44, 16); c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(-22, -8, 44, 16); c.restore(); }
  }
  if (mode === "soap"){
    c.fillStyle = "#86d6cc"; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0); c.strokeStyle = INK; c.lineWidth = 2.5;
    for (const k of clouds){ const x = (k.x + T * 6 * k.s) % (W + 160) - 80; c.fillStyle = PAPER; c.beginPath(); for (const [dx, dy, r] of [[0, 0, 24], [26, 6, 18], [-24, 8, 16]]){ c.moveTo(x + (dx + r) * k.s, k.y + dy * k.s); c.arc(x + dx * k.s, k.y + dy * k.s, r * k.s, 0, 7); } c.fill(); c.stroke(); }
  }
  if (mode === "hunt" && hunt.lv.deco === "cuisine"){
    const j0 = Math.floor(Y0 / 60), j1 = Math.ceil(Y1 / 60), i0 = Math.floor(X0 / 60), i1 = Math.ceil(X1 / 60);
    c.fillStyle = "#e9f1f4"; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0); c.fillStyle = "#cfe0e8";
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) if (((i + j) % 2 + 2) % 2) c.fillRect(i * 60, j * 60, 60, 60);
    c.strokeStyle = "#a9c0cc"; c.lineWidth = 2; c.beginPath(); for (let x = i0 * 60; x <= X1; x += 60){ c.moveTo(x, Y0); c.lineTo(x, Y1); } for (let y = j0 * 60; y <= Y1; y += 60){ c.moveTo(X0, y); c.lineTo(X1, y); } c.stroke();
  } else if (mode === "hunt" && (hunt.lv.deco === "jardin" || hunt.lv.deco === "nuit")){
    const nuit = hunt.lv.deco === "nuit"; c.fillStyle = nuit ? "#2e4a3c" : "#a6d77e"; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    c.strokeStyle = nuit ? "#3f6450" : "#7fbb58"; c.lineWidth = 2.5; c.lineCap = "round";
    for (let oy = Math.floor(Y0 / H) * H; oy < Y1; oy += H) for (const d of deco){ for (let k = 0; k < 3; k++){ const x = (d.x + k * 120) % W, y = (d.y + k * 213) % H + oy; c.beginPath(); c.moveTo(x - 4, y - 7); c.lineTo(x, y + 3); c.lineTo(x + 5, y - 8); c.stroke(); } }
    for (const d of deco) if (d.k < .25){ c.save(); c.translate((d.x * 1.7) % W, (d.y * 1.3) % H); c.fillStyle = nuit ? "#8fa3b0" : "#fff"; c.strokeStyle = INK; c.lineWidth = 1.5;
      for (let i = 0; i < 5; i++){ c.beginPath(); c.arc(Math.cos(i * 1.257) * 5, Math.sin(i * 1.257) * 5, 3.6, 0, 7); c.fill(); c.stroke(); } c.fillStyle = "#ffc933"; c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill(); c.stroke(); c.restore(); }
    if (nuit) for (let i = 0; i < 9; i++){ const x = (i * 97 + Math.sin(T * .7 + i) * 30 + 400) % W, y = 120 + (i * 151) % 440 + Math.cos(T * .9 + i * 2) * 20, a = .45 + .45 * Math.sin(T * 3 + i * 1.7);
      c.fillStyle = `rgba(255,240,120,${a * .35})`; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = `rgba(255,246,170,${a})`; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
  } else if (mode === "hunt"){
    c.fillStyle = "#fbf6ea"; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0); c.fillStyle = "rgba(110,160,215,.28)";   // vichy bleu doux (direction A)
    for (let x = Math.floor(X0 / 48) * 48; x < X1; x += 48) c.fillRect(x, Y0, 24, Y1 - Y0); for (let y = Math.floor(Y0 / 48) * 48; y < Y1; y += 48) c.fillRect(X0, y, X1 - X0, 24);
    c.strokeStyle = "rgba(80,110,150,.07)"; c.lineWidth = 1; c.beginPath(); for (let y = Math.floor(Y0 / 3) * 3; y < Y1; y += 3){ c.moveTo(X0, y); c.lineTo(X1, y); } c.stroke();
  }
}
function drawWrap(){
  for (const b of wrap.list){
    const age = b.p ? T - b.p : 0, r = b.r;
    if (!b.p){ // bulle de plastique : reflet, bord bleuté, petit éclat blanc
      c.fillStyle = "rgba(0,0,0,.10)"; c.beginPath(); c.arc(b.x + 2, b.y + 3, r, 0, 7); c.fill();
      const g = c.createRadialGradient(b.x - 7, b.y - 8, 2, b.x, b.y, r); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.45, b.gros ? "rgba(200,228,255,.6)" : "rgba(220,240,255,.45)"); g.addColorStop(1, b.gros ? "rgba(140,190,240,.7)" : "rgba(170,205,235,.55)");
      c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, r, 0, 7); c.fill(); c.strokeStyle = b.gros ? "rgba(90,140,200,.85)" : "rgba(120,160,200,.7)"; c.lineWidth = b.gros ? 2 : 1.5; c.stroke();
      c.strokeStyle = "#fff"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.arc(b.x, b.y, r * .66, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
    } else { // bulle éclatée : plastique aplati et froissé
      let sd = (b.x * 31 + b.y * 17) | 0; const rq = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      c.beginPath(); for (let i = 0; i <= 12; i++){ const a = i / 12 * 6.283, k = r * (i % 2 ? .62 + rq() * .2 : .92 + rq() * .12); const px = b.x + Math.cos(a) * k, py = b.y + Math.sin(a) * k; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath();
      c.fillStyle = "rgba(230,240,250,.35)"; c.fill(); c.strokeStyle = "rgba(140,170,200,.8)"; c.lineWidth = 1.3; c.stroke();
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 4; i++){ const a = rq() * 6.283, l = r * (.35 + rq() * .4); c.moveTo(b.x, b.y); c.lineTo(b.x + Math.cos(a) * l, b.y + Math.sin(a) * l); } c.stroke();
      if (age < .18){ const k = age / .18; c.beginPath(); c.arc(b.x, b.y, r * (1 + k * .7), 0, 7); c.strokeStyle = `rgba(90,130,180,${1 - k})`; c.lineWidth = 3 * (1 - k) + 1; c.stroke(); }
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
    const {x, y, h} = b, r = b.souffle ? b.r * Math.min(1, .3 + b.age / .6) : b.r;   // la bulle soufflée gonfle
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = b.or ? "hsla(45,95%,62%,.8)" : `hsla(${h},85%,88%,.5)`; c.fill(); c.strokeStyle = INK; c.lineWidth = b.geante ? 3 : 2.5; c.stroke();
    if (b.or) for (let k = 0; k < 3; k++){ const an = T * 2 + k * 2.1, d = r + 7; c.fillStyle = "#ffd23a"; c.save(); c.translate(x + Math.cos(an) * d, y + Math.sin(an) * d); c.rotate(T * 3); c.fillRect(-3, -3, 6, 6); c.strokeRect(-3, -3, 6, 6); c.restore(); }
    c.beginPath(); c.arc(x, y, r * .66, Math.PI * 1.05, Math.PI * 1.45); c.strokeStyle = "#fff"; c.lineWidth = 3.5; c.lineCap = "round"; c.stroke();
  }
}
function drawBurst(f){
  const k = f.age / .35; if (k > 1) return; const {x, y, r} = f; c.globalAlpha = 1 - k;
  c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r * (1 + k * .45), 0, 7); c.stroke(); c.fillStyle = PAPER;
  for (let i = 0; i < 9; i++){ const a = i * .7 + .2, d = r * (.9 + k * 1.5) * f.dr[i]; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 3.2 * (1 - k) + 1, 0, 7); c.fill(); c.stroke(); }
  c.globalAlpha = 1;
}

/* — bestioles en « découpage » (direction A, 07/12) : liseré de papier blanc et ombre décalée.
   Le liseré = la bestiole redessinée d'une seule couleur avec des traits épaissis (pinceau « teinte ») ;
   les ombres de toutes les bestioles vont sur un calque à demi-résolution posé une seule fois. — */
let STICK = false, DECOUPE = true;
const RIM = 3.4, VOLANT = {bee: 1, butter: 1, mosq: 1};
function teinte(t, col, ep){
  return new Proxy(t, {
    get(o, k){
      if (k === "setLineDash") return () => {};   // le liseré reste plein
      if (k === "fill") return (...a) => { o.fillStyle = col; o.fill(...a); o.strokeStyle = col; const w = o.lineWidth; o.lineWidth = ep * 2; o.stroke(); o.lineWidth = w; };
      const v = o[k]; return typeof v === "function" ? v.bind(o) : v;
    },
    set(o, k, v){
      if (k === "fillStyle" || k === "strokeStyle") o[k] = col; else if (k === "lineWidth") o.lineWidth = v + ep * 2;
      else if (k === "globalAlpha") o.globalAlpha = 1; else if (k === "lineCap" || k === "lineJoin") o[k] = "round"; else o[k] = v; return true;
    }
  });
}
const omb = document.createElement("canvas"), sxO = omb.getContext("2d");
function dessinTeinte(ctx, col, e){ ctx.save(); ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = RIM * 2 + 2; ctx.globalAlpha = 1; STICK = true; try { avec(teinte(ctx, col, RIM), () => drawBug(e)); } finally { STICK = false; ctx.restore(); } }
function bestiolesDecoupees(list){
  if (!DECOUPE){ list.forEach(drawBug); return; }
  for (const e of list) if (e.type === "hop" && e.st === "air") hopMarque(e);
  const w = Math.ceil(cv.width / 2), h = Math.ceil(cv.height / 2); if (omb.width !== w || omb.height !== h){ omb.width = w; omb.height = h; }
  const m = c.getTransform(); sxO.setTransform(1, 0, 0, 1, 0, 0); sxO.clearRect(0, 0, w, h); sxO.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2);
  for (const e of list){
    const z = e.type === "hop" ? (e.z || 0) : 0, vol = VOLANT[e.type] && !(e.type === "mosq" && e.st === "sit");
    sxO.save(); sxO.translate(vol ? 9 : 4 + z * .25, vol ? 15 : 5 + z * .45); dessinTeinte(sxO, "#2a1a10", e); sxO.restore();
  }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .24; c.drawImage(omb, 0, 0, w, h, 0, 0, w * 2, h * 2); c.restore();
  for (const e of list){ dessinTeinte(c, "#fffdf6", e); STICK = true; try { drawBug(e); } finally { STICK = false; } }
}

/* — cibles à protéger — */
const CROCS = [[34, -12], [-34, -12], [34, 8], [-34, 8], [20, -19], [-20, -19], [34, 22], [-34, 22], [4, -20], [-8, 24], [14, 24], [-36, -2]];
function drawCible(g){
  c.save(); c.translate(g.x, g.y);
  if (g.k === "crumb"){
    if (g.lost) { c.restore(); return; }
    c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.ellipse(2, 3, 9, 6, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-8, -3); c.lineTo(-2, -8); c.lineTo(7, -5); c.lineTo(9, 3); c.lineTo(1, 7); c.lineTo(-7, 5); c.closePath(); c.fillStyle = "#e8c27a"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = "round"; c.stroke();
    c.fillStyle = "#b98a3e"; c.fillRect(-3, -2, 2, 2); c.fillRect(2, 1, 2, 2);
  } else if (g.k === "cake"){
    if (g.hp <= 0){ c.fillStyle = "#f6b6cf"; c.strokeStyle = INK; c.lineWidth = 2; for (const [x, y] of [[-12, 10], [6, 16], [16, 4], [-4, -2]]){ c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill(); c.stroke(); } c.restore(); return; }
    c.fillStyle = "rgba(0,0,0,.16)"; c.beginPath(); c.ellipse(4, 22, 40, 12, 0, 0, 7); c.fill();
    const nb = Math.round((g.max - g.hp) * CROCS.length / g.max), crocs = CROCS.slice(0, nb);   // parts croquées
    c.save(); c.beginPath(); c.rect(-60, -50, 120, 90); for (const [x, y] of crocs){ c.moveTo(x + 10, y); c.arc(x, y, 10, 0, 7); } c.clip("evenodd");
    c.fillStyle = "#f6b6cf"; rr(-32, -4, 64, 26, 6); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = "#fff8e4"; rr(-34, -18, 68, 18, 8); c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(-14, 0, 4, 0, 7); c.arc(2, 2, 5, 0, 7); c.arc(18, 0, 4, 0, 7); c.fill();
    c.fillStyle = "#e0443a"; c.beginPath(); c.arc(0, -24, 7, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = INK; c.beginPath(); c.moveTo(0, -30); c.lineTo(4, -38); c.stroke(); c.restore();
    if (crocs.length){ c.save(); rr(-34, -18, 68, 40, 6); c.clip(); c.strokeStyle = INK; c.lineWidth = 2.5; for (const [x, y] of crocs){ c.beginPath(); c.arc(x, y, 10, 0, 7); c.stroke(); } c.restore();
      c.fillStyle = "#f6b6cf"; c.strokeStyle = INK; c.lineWidth = 1.5; for (let i = 0; i < Math.min(6, nb); i++){ const a = i * 2.4, d = 44 + (i % 3) * 5; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d * .5 + 8, 2.6, 0, 7); c.fill(); c.stroke(); } }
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
  if (e.type === "hop"){ hopDraw(e); c.restore(); return; }
  if (!chain){
    const vol = e.type === "bee" || e.type === "butter" || e.type === "mosq"; if (!STICK){ c.fillStyle = "rgba(0,0,0,.16)"; c.beginPath(); c.ellipse(vol ? 6 + e.x : 3 + e.x, vol ? 15 + e.y : 6 + e.y, vol ? 13 : 16, vol ? 7 : 8, e.a, 0, 7); c.fill(); }
    c.translate(e.x, e.y); c.rotate(e.a); c.lineCap = "round"; c.lineJoin = "round";
    if (e.type === "ant") ant(e); else if (e.type === "bee") bee(e); else if (e.type === "lady") lady(e); else if (e.type === "scar") scar(e); else if (e.type === "larva") larva(e);
    else if (e.type === "roach") roach(e); else if (e.type === "mosq") mosq(e); else if (e.type === "snail") snail(e); else if (e.type === "queen") queen(e); else butter(e);
  } else if (e.cocoon > 0) cocon(e); else drawChain(e, chain);
  c.restore();
  if (e.type === "queen"){ // points de vie de la reine
    const w = 64, x0 = e.x - w / 2, y0 = e.y - 56; c.save(); rr(x0, y0, w, 10, 4); c.fillStyle = PAPER; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    rr(x0 + 2, y0 + 2, (w - 4) * e.hp / 8, 6, 3); c.fillStyle = "#e0443a"; c.fill(); c.restore();
  }
  if (e.type === "mosq" && e.st === "sit"){ // alerte « ! » qui clignote
    const k = Math.sin(e.age * 18) > 0 ? 1 : .55; c.save(); c.translate(e.x, e.y - 30); c.scale(k, k);
    c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fillStyle = "#e0443a"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = "#fff"; c.font = "bold 20px 'Patrick Hand', cursive"; c.textAlign = "center"; c.fillText("!", 0, 7); c.restore();
  }
}
function hopDraw(e){ // sauterelle : ombre à l'atterrissage pendant le saut
  const z = e.z || 0, air = e.st === "air";
  if (STICK){} else if (air) hopMarque(e);
  else { c.fillStyle = "rgba(0,0,0,.16)"; c.beginPath(); c.ellipse(e.x + 3, e.y + 6, 18, 8, e.a, 0, 7); c.fill(); }
  hopCorps(e, z, air);
}
function hopMarque(e){
  {
    const k = Math.min(1, e.j); c.save(); c.translate(e.tx, e.ty); c.setLineDash([5, 5]); c.lineDashOffset = -T * 30; c.strokeStyle = "rgba(59,42,31,.7)"; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(0, 0, 22 - k * 6, 12 - k * 3, 0, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = `rgba(0,0,0,${.08 + k * .14})`; c.beginPath(); c.ellipse(0, 0, 16 * (.5 + k * .5), 8 * (.5 + k * .5), 0, 0, 7); c.fill(); c.restore();
  }
}
function hopCorps(e, z, air){
  c.translate(e.x, e.y - z); const sc = 1 + z / 160; c.scale(sc, sc); c.rotate(e.a); c.lineCap = "round"; c.lineJoin = "round";
  const col = e.hit > 0 ? "#b6e07a" : "#86c443"; c.strokeStyle = INK;
  for (const sd of [-1, 1]){ // grandes pattes arrière, repliées au sol, tendues en l'air
    c.lineWidth = 4; c.beginPath(); c.moveTo(-2, sd * 4);
    if (air){ c.lineTo(-16, sd * 12); c.lineTo(-30, sd * 14); } else { c.lineTo(-10, sd * 14); c.lineTo(-22, sd * 7); }
    c.stroke(); c.lineWidth = 2.2; c.beginPath(); c.moveTo(6, sd * 3); c.lineTo(9, sd * 10); c.lineTo(13, sd * 12); c.stroke();
  }
  body(-6, 0, 15, 6.5, col); c.strokeStyle = "#5f9a2e"; c.lineWidth = 1.5; for (const x of [-14, -9, -4]){ c.beginPath(); c.moveTo(x, -5); c.lineTo(x, 5); c.stroke(); }
  body(10, 0, 6.5, 6, col); c.fillStyle = INK; c.beginPath(); c.arc(12, -3.5, 1.7, 0, 7); c.arc(12, 3.5, 1.7, 0, 7); c.fill();
  c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(15, -2); c.quadraticCurveTo(26, -6, 30, -16); c.moveTo(15, 2); c.quadraticCurveTo(26, 6, 30, 16); c.stroke();
}
function snail(e){
  const ph = Math.sin(e.age * 3) * 1.5;
  c.fillStyle = "#d9c3a0"; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(2 + ph * .3, 0, 20 + ph, 7, 0, 0, 7); c.fill(); c.stroke();
  c.lineWidth = 2; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(18, sd * 3); c.lineTo(26, sd * 8); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(26, sd * 8, 2.4, 0, 7); c.fill(); }
  body(-3, 0, 13, 12, "#e0a04a"); c.strokeStyle = "#8a5320"; c.lineWidth = 2; c.beginPath();
  for (let i = 0; i < 26; i++){ const an = i * .45, rd = 1 + i * .38; const x = -3 + Math.cos(an) * rd, y = Math.sin(an) * rd * .95; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2.5; c.beginPath(); c.arc(-3, 0, 9, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
}
function queen(e){
  if (e.bouclier > 0){ c.beginPath(); c.arc(0, 0, 40, 0, 7); c.fillStyle = `rgba(255,220,90,${.18 + .12 * Math.sin(T * 20)})`; c.fill(); c.strokeStyle = "#e0a000"; c.lineWidth = 2.5; c.setLineDash([6, 5]); c.stroke(); c.setLineDash([]); }
  c.save(); c.scale(1.75, 1.75);
  c.fillStyle = "rgba(255,255,255,.55)"; c.strokeStyle = INK; c.lineWidth = 1.2; for (const sd of [-1, 1]){ c.beginPath(); c.ellipse(-8, sd * 9, 9, 4, sd * .4, 0, 7); c.fill(); c.stroke(); }
  ant({...e, hit: e.hit, carry: null, sp: e.sp * 1.4});
  c.restore();
  c.fillStyle = "#ffc933"; c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = "round"; c.beginPath(); // couronne
  c.moveTo(10, -9); c.lineTo(22, -9); c.lineTo(22, 9); c.lineTo(10, 9); c.lineTo(14, 4.5); c.lineTo(10, 0); c.lineTo(14, -4.5); c.closePath(); c.fill(); c.stroke();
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
function larva(e){
  const t = e.age * 5, xs = [-14, -5, 4, 13];
  xs.forEach((x, i) => { const r = 8.5 - Math.abs(i - 1.4) * .9 + Math.sin(t - i * 1.0) * 1.8; c.beginPath(); c.ellipse(x, Math.sin(t - i) * .8, r + 1, r, 0, 0, 7); c.fillStyle = e.hit > 0 ? "#fff" : i % 2 ? "#efe6c2" : "#f6efd2"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.3; c.stroke(); });
  c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.ellipse(-3, -5, 7, 2, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(19, 0, 4.5, 0, 7); c.fillStyle = "#b99a55"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(21, -1.8, 1.2, 0, 7); c.arc(21, 1.8, 1.2, 0, 7); c.fill();
}
function scar(e){
  const fl = e.flip > 0, w = fl ? Math.sin(e.age * 22) : Math.sin(e.age * e.sp * .2); c.strokeStyle = INK; c.lineWidth = 2.5;
  if (fl) c.rotate(Math.sin(e.age * 16) * .18);
  for (let i = 0; i < 3; i++){ const bx = -5 + i * 6; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(bx, sd * 6); if (fl) c.lineTo(bx + w * 3 * sd, sd * 16); else c.lineTo(bx + w * 2 * (i % 2 ? 1 : -1), sd * 15); c.stroke(); } }
  if (fl){ body(0, 0, 14, 11, "#e8d9b0"); c.lineWidth = 1.6; for (let x = -8; x <= 8; x += 5){ c.beginPath(); c.moveTo(x, -7); c.lineTo(x, 7); c.stroke(); } body(13, 0, 5, 4.5, INK); }
  else {
    body(0, 0, 14, 11, e.hit > 0 ? "#7aa88a" : "#3f6b4f"); c.lineWidth = 1.8; c.beginPath(); c.moveTo(-14, 0); c.lineTo(11, 0); c.stroke();
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(-3, -5, 6, 2.5, 0, 0, 7); c.fill();
    body(14, 0, 5.5, 5, INK); c.lineWidth = 2.2; c.beginPath(); c.moveTo(18, -2); c.lineTo(25, -6); c.moveTo(18, 2); c.lineTo(25, 6); c.stroke();
  }
}
function roach(e){
  const ph = e.age * 28 * (e.pause > 0 ? 0 : 1); c.strokeStyle = INK; c.lineWidth = 2.2;
  for (let i = 0; i < 3; i++){ const bx = -6 + i * 7, sw = Math.sin(ph + i * 2) * 4; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(bx, sd * 5); c.lineTo(bx + sw, sd * 12); c.lineTo(bx + sw * 1.5, sd * 17); c.stroke(); } }
  c.lineWidth = 1.8; c.beginPath(); c.moveTo(14, -2); c.quadraticCurveTo(24, -10 + Math.sin(e.age * 9) * 3, 30, -8); c.moveTo(14, 2); c.quadraticCurveTo(24, 10 - Math.sin(e.age * 9) * 3, 30, 8); c.stroke();
  body(0, 0, 15, 8.5, e.hit > 0 ? "#d9a05a" : "#a86a2b"); body(14, 0, 5.5, 5, "#6e4217");
  c.strokeStyle = "rgba(59,42,31,.55)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-14, 0); c.lineTo(8, 0); c.stroke();
  c.fillStyle = "rgba(255,230,170,.55)"; c.beginPath(); c.ellipse(-2, -4, 7, 2, 0, 0, 7); c.fill();
}
function mosq(e){
  const air = e.st !== "sit", fl = Math.sin(e.age * 60); c.strokeStyle = INK; c.lineWidth = 1.8;
  if (air) c.translate(0, -7);
  for (let i = 0; i < 3; i++){ const bx = -4 + i * 4; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(bx, sd * 2); c.lineTo(bx + (air ? -5 : 1), sd * (air ? 10 : 12)); c.lineTo(bx + (air ? -8 : 4), sd * (air ? 16 : 17)); c.stroke(); } }
  c.fillStyle = "rgba(255,255,255,.7)"; if (air || fl > 0) for (const sd of [-1, 1]){ c.beginPath(); c.ellipse(-2, sd * (7 + Math.abs(fl) * (air ? 3 : 0)), 12, 3 + Math.abs(fl) * 2, sd * .25, 0, 7); c.fill(); c.lineWidth = 1.4; c.stroke(); }
  body(-3, 0, 12, 3.8, e.hit > 0 ? "#cfcfd8" : "#8a8a96"); body(10, 0, 4.5, 4, "#6a6a76");
  c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(14, 0); c.lineTo(24, 0); c.stroke();
  if (e.st === "sit"){ c.fillStyle = "#c0392b"; c.beginPath(); c.ellipse(-8, 0, 5, 3, 0, 0, 7); c.fill(); }
}
function cocon(e){
  const w = Math.sin(e.age * 8) * .12; c.save(); c.translate(e.x, e.y); c.rotate(w);
  if (!STICK){ c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.ellipse(4, 20, 12, 5, 0, 0, 7); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -16); c.stroke();
  c.beginPath(); c.ellipse(0, 0, 11, 18, 0, 0, 7); c.fillStyle = "#d8c9a4"; c.fill(); c.lineWidth = 2.5; c.stroke();
  c.lineWidth = 1.5; for (let y = -10; y <= 10; y += 7){ c.beginPath(); c.moveTo(-9, y); c.quadraticCurveTo(0, y + 4, 9, y); c.stroke(); }
  c.restore();
}
function slipperForme(){ // pantoufle vue de dessus (direction « Découpage ») : semelle en forme de pied, dessus festonné, pompon
  c.beginPath(); c.moveTo(-48, 0); c.bezierCurveTo(-50, -16, -30, -19, -10, -16); c.bezierCurveTo(12, -13, 30, -22, 44, -15);
  c.bezierCurveTo(58, -8, 58, 10, 44, 16); c.bezierCurveTo(30, 22, 12, 13, -10, 16); c.bezierCurveTo(-30, 19, -50, 16, -48, 0); c.closePath();
  c.fillStyle = "#c98a5a"; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.save(); c.setLineDash([4, 4]); c.strokeStyle = "#fff3dc"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-42, 0); c.bezierCurveTo(-43, -11, -28, -13, -10, -11); c.bezierCurveTo(12, -8, 30, -16, 42, -10); c.stroke(); c.restore();
  c.beginPath(); c.moveTo(2, -17); for (let i = 0; i <= 6; i++){ const a = -Math.PI / 2 + i / 6 * Math.PI; c.lineTo(24 + Math.cos(a) * 28 + (i % 2 ? 2 : 0), Math.sin(a) * 17 * (i % 2 ? 1.08 : 1)); }
  c.lineTo(2, 17); c.quadraticCurveTo(-4, 0, 2, -17); c.closePath(); c.fillStyle = "#f2a0c8"; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.strokeStyle = "#d9709f"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(8, -10); c.quadraticCurveTo(3, 0, 8, 10); c.stroke();
  for (const [dx, dy, r, col] of [[22, -4, 7, "#fff8e4"], [28, 4, 6.5, "#ffd2e6"], [18, 5, 6, "#fff8e4"], [24, 0, 5, "#fff"]]){ c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
}
function slipper(x, y, sc, haut){ // haut : distance au sol (l'ombre s'éloigne et pâlit quand elle tombe de haut)
  haut = haut || 0;
  c.save(); c.translate(x + 6 + haut * .15, y + 8 + haut); c.scale(sc * (1 - haut / 500), sc * (1 - haut / 500)); c.rotate(-.35); c.globalAlpha = .24 * (1 - haut / 400);
  const o = c; c = teinte(o, "#2a1a10", RIM); try { slipperForme(); } finally { c = o; } c.restore();
  c.save(); c.translate(x, y); c.scale(sc, sc); c.rotate(-.35);
  const o2 = c; c = teinte(o2, "#fffdf6", RIM); try { slipperForme(); } finally { c = o2; }
  slipperForme(); c.restore();
}
function drawChain(e, pts){
  const S = SORTES[e.type], milli = e.type === "milli", n = pts.length, ph = e.age * e.sp * .22;
  for (let i = n - 1; i >= 0; i--){
    const p = pts[i], q = pts[Math.max(0, i - 1)], a = i === 0 ? e.a : Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a);
    const wob = milli ? 0 : Math.sin(e.age * 6 - i * .9) * 2.2, x = p[0] + nx * wob, y = p[1] + ny * wob;
    if (!STICK){ c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.arc(x + 3, y + 5, milli ? 7 : 8, 0, 7); c.fill(); }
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
const FONCE = {ant: "#5e2a1e", cat: "#4f8a22", milli: "#9a5414", bee: "#9b7710", lady: "#8e1f1f", butter: "#a8467a", scar: "#24402e", roach: "#6e4216", mosq: "#6e1414", larva: "#8f9a2a", hop: "#4f8a22", snail: "#8a6a40", queen: "#3a1410"};
function dechire(rad, gros, jag){ // contour de papier déchiré : rayons alternés, un peu dentelés
  c.beginPath(); const n = rad.length * 2;
  for (let i = 0; i <= n; i++){ const a = i / n * 6.283, r = rad[(i >> 1) % rad.length] * (i % 2 ? jag : 1) + gros; const px = Math.cos(a) * r * 1.15, py = Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.closePath();
}
function drawSplat(s){
  if (s.age < 0) return;
  const doux = s.type === "slime" || s.type === "brille";
  const a = doux ? Math.max(0, .5 * (1 - s.age / s.life)) : Math.max(0, Math.min(1, (s.life || 2.6) - s.age) / Math.min(1, s.life || 2.6)), k = Math.min(1, .4 + s.age / .08 * .6);
  const col = ({ant: "#8a4330", cat: "#7cc23f", milli: "#d9822b", bee: "#e8b923", lady: "#d83a3a", butter: "#e07ab0", scar: "#3f6b4f", roach: "#a86a2b", mosq: "#b02a2a", larva: "#d3cf5a", slime: "#dfe8a8", hop: "#86c443", snail: "#c9a77a", queen: "#6a2a20", brille: "#e8f4ff"})[s.type] || "#8a4330";
  c.save(); c.translate(s.x, s.y); c.globalAlpha = a;
  if (doux){ c.scale(k, k); c.fillStyle = col; dechire(s.rad, 0, .9); c.fill(); c.restore(); c.globalAlpha = 1; return; }
  if (!s.conf){ const big = s.rad[0] > 30 ? 2.2 : s.type === "larva" && s.rad.length > 8 ? 1.6 : s.rad.length < 9 ? 0 : 1; s.conf = Array.from({length: Math.round(6 * big)}, () => ({a: rand(0, 6.28), d: rand(1.5, 2.6), r: rand(0, 6.28)})); s.R = s.rad.reduce((x, y) => x + y, 0) / s.rad.length; }
  // confettis de papier qui volent puis se posent
  const t = Math.min(1, s.age / .25), e = 1 - (1 - t) * (1 - t);
  for (const f of s.conf){ c.save(); c.translate(Math.cos(f.a) * s.R * f.d * e, Math.sin(f.a) * s.R * f.d * e * .9); c.rotate(f.r + t * 3); c.fillStyle = "#fffdf6"; c.fillRect(-4.5, -3.5, 9, 7); c.fillStyle = col; c.fillRect(-3, -2, 6, 4); c.restore(); }
  c.scale(k, k);
  c.fillStyle = "rgba(42,26,16,.22)"; c.save(); c.translate(3.5, 4.5); dechire(s.rad, 3.5, .76); c.fill(); c.restore();
  c.fillStyle = "#fffdf6"; dechire(s.rad, 3.5, .76); c.fill();
  c.fillStyle = col; dechire(s.rad, 0, .74); c.fill();
  if (s.rad.length > 7){ c.fillStyle = FONCE[s.type] || "#5e2a1e"; c.save(); c.scale(.5, .5); c.translate(3, 2); dechire(s.rad, 0, .7); c.fill(); c.restore(); }
  if (s.type === "larva" && s.rad.length > 8){ c.fillStyle = "#e9eeb0"; c.beginPath(); c.ellipse(-s.R * .4, -s.R * .3, s.R * .4, s.R * .22, .4, 0, 7); c.fill(); }
  c.restore(); c.globalAlpha = 1;
}
function drawFx(){
  for (const f of fx){
    if (f.k === "squash"){ const k = Math.min(1, f.age / .16); c.save(); c.globalAlpha = 1 - k * k; c.translate(f.x, f.y); c.scale(1 + .45 * k, 1 - .7 * k); c.translate(-f.x, -f.y); drawBug(f.e); c.restore(); c.globalAlpha = 1; }
    if (f.k === "burst") drawBurst(f);
    if (f.k === "ring"){ const k = f.age / .3; if (k < 1){ c.globalAlpha = 1 - k; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(f.x, f.y, 8 + k * 16, 0, 7); c.stroke(); c.globalAlpha = 1; } }
    if (f.k === "stamp"){
      const k = f.age / 1.1, sc = k < .15 ? 1.6 - k / .15 * .6 : 1; c.save(); c.globalAlpha = k > .75 ? 1 - (k - .75) / .25 : 1; c.translate(W / 2, 300); c.rotate(-.12); c.scale(sc, sc);
      c.font = "bold 44px 'Patrick Hand', cursive"; c.textAlign = "center"; const w = c.measureText(f.s).width + 36;
      rr(-w / 2, -34, w, 62, 10); c.fillStyle = "#ffc933"; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fillStyle = INK; c.fillText(f.s, 0, 12); c.restore();
    }
    if (f.k === "slipper"){
      const k = f.age / .7; c.save(); if (k < .3){ const hh = (1 - k / .3) * 140; slipper(f.x, f.y - hh, 1.5 - k / .3 * .3, hh); } else { slipper(f.x, f.y, 1.2); c.globalAlpha = 1 - (k - .3) / .7; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(f.x, f.y, 80 * Math.min(1, (k - .3) / .25 + .2), 0, 7); c.stroke(); } c.restore();
    }
    if (f.k === "txt" && f.dy === undefined){ f.dy = 0; for (const g of fx) if (g !== f && g.k === "txt" && g.dy !== undefined && Math.abs(g.x - f.x) < 70 && Math.abs(g.y + g.dy - f.y - f.dy) < 24) f.dy -= 26; }
    if (f.k === "txt"){ const k = f.age / 1.1, y0 = f.y + f.dy; c.globalAlpha = 1 - k * k; c.font = "bold 26px 'Patrick Hand', cursive"; c.textAlign = "center"; c.lineWidth = 6; c.strokeStyle = PAPER; c.lineJoin = "round"; c.strokeText(f.s, f.x, y0 - k * 34); c.fillStyle = f.col; c.fillText(f.s, f.x, y0 - k * 34); c.globalAlpha = 1; }
  }
}
let X0 = 0, Y0 = 0, X1 = W, Y1 = H, ECH = 2;   // bords visibles en unités du jeu (le décor remplit tout l'écran)
function render(){
  const s = Math.min(cv.width / W, cv.height / H), ox = (cv.width - W * s) / 2, oy = (cv.height - H * s) / 2;
  X0 = -ox / s; Y0 = -oy / s; ECH = Math.min(2, s); X1 = W - X0; Y1 = H - Y0;
  c = ctxMain; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(s, 0, 0, s, ox, oy);
  if (shake > 0) c.translate(rand(-5, 5) * shake * 2, rand(-5, 5) * shake * 2);
  drawBG();
  if (mode === "wrap") drawWrap();
  if (mode === "soap") drawSoap();
  if (mode === "hunt"){
    hunt.splats.forEach(drawSplat); hunt.cibles.forEach(drawCible);
    const ord = {snail: 0, queen: 1, hop: 2, larva: 0, milli: 0, cat: 0, scar: 1, roach: 1, ant: 1, lady: 1, butter: 2, bee: 3, mosq: 3};
    bestiolesDecoupees(hunt.list.slice().sort((a, b) => (a.st === "air" ? 4 : ord[a.type] ?? 1) - (b.st === "air" ? 4 : ord[b.type] ?? 1)));
  }
  drawFx();
  if (mode === "hunt" && hunt.pantoufle){ const p = 1 + Math.sin(T * 8) * .08; slipper(52, 596, .75 * p); c.font = "bold 22px 'Patrick Hand', cursive"; c.textAlign = "left"; c.lineWidth = 5; c.strokeStyle = PAPER; c.lineJoin = "round"; c.strokeText("Tape !", 88, 604); c.fillStyle = INK; c.fillText("Tape !", 88, 604); }
  if (flash > 0){ c.fillStyle = `rgba(255,50,50,${flash * .5})`; c.fillRect(X0 - 20, Y0 - 20, X1 - X0 + 40, Y1 - Y0 + 40); }
}
function resize(){
  const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  if (!r.width) return; cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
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

/* ---------- bestiaire ---------- */
const BESTIAIRE = [["ant", "Toujours en file indienne, jamais sans une miette."], ["cat", "Trois repas et pouf : un papillon !"], ["milli", "Cent pattes, trois coups, zéro manières."],
  ["larva", "Beurk. Juste beurk."], ["scar", "Blindé, mais il déteste être sur le dos."], ["roach", "Il fait la statue. Très mal."], ["mosq", "Il attend que tu regardes ailleurs."],
  ["hop", "Saute d'abord, réfléchit jamais."], ["queen", "Sa Majesté exige le gâteau entier."],
  ["bee", "Elle fait le miel : on ne touche pas !"], ["lady", "Un porte-bonheur à pois."], ["butter", "Joli, fragile… et ancienne chenille."], ["snail", "Lent, brillant et très gentil."]];
function dessinBete(cvb, type, connu){
  const x = cvb.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cvb.width, cvb.height); x.setTransform(cvb.width / 100, 0, 0, cvb.width / 100, 0, 0);
  const e = {type, x: 0, y: 0, a: 0, sp: 40, age: .3, hit: 0, carry: null, ph: 0, hp: 2, flip: 0, st: "sol", z: 0, j: 0, t: 1, cocoon: 0, pause: 0};
  const peint = () => {
    c.lineCap = "round"; c.lineJoin = "round";
    if (SORTES[type].chain){ const n = SORTES[type].chain, sc = type === "milli" ? .95 : 1.15; e.trail = []; for (let i = 0; i < n * 3 + 3; i++) e.trail.push([-3.5 * (i + 1), 0]);
      c.translate(50 + n * 3 * 3.5 * sc / 2 + 6 * sc, 52); c.scale(sc, sc); drawChain(e, segs(e)); }
    else { c.translate(type === "hop" ? 46 : 50, 52); const k = type === "queen" ? 1.15 : type === "hop" ? 1.7 : 2.1; c.scale(k, k);
      if (type === "hop") hopDraw(e); else ({ant, bee, lady, butter, scar, roach, larva, mosq, snail, queen})[type](e); }
  };
  avec(x, () => {
    STICK = true; c.save(); c.lineWidth = RIM * 2 + 2; const o = c; c = teinte(o, "#fffdf6", RIM); try { peint(); } finally { c = o; c.restore(); }
    c.save(); try { peint(); } finally { c.restore(); STICK = false; }
    if (!connu){ c.setTransform(cvb.width / 100, 0, 0, cvb.width / 100, 0, 0); c.globalCompositeOperation = "source-atop"; c.fillStyle = "#5a4636"; c.fillRect(0, 0, 100, 100); c.globalCompositeOperation = "source-over"; }
  });
}
function majBestiaire(){
  const l = $("fiches"); l.innerHTML = ""; let vus = 0;
  for (const [type, phrase] of BESTIAIRE){
    const n = D.tues[type] || 0, connu = n > 0 || !!D.vus[type], S = SORTES[type]; if (connu) vus++;
    const d = document.createElement("div"); d.className = "bete" + (S.bad ? " gentille" : "") + (connu ? "" : " inconnue");
    d.innerHTML = `<canvas width="180" height="180"></canvas><b>${connu ? S.nom[0].toUpperCase() + S.nom.slice(1) : "???"}</b>`
      + `<span>${!connu ? "Pas encore rencontré" : S.bad ? (n ? `Écrasé par erreur : ${n}` : "Jamais touché, bravo !") : `Écrasés : ${n}`}</span>` + (connu ? `<i>${phrase}</i>` : "");
    l.appendChild(d); dessinBete(d.querySelector("canvas"), type, connu);
  }
  $("bestCompte").textContent = `${vus} / ${BESTIAIRE.length} bestioles rencontrées · ${D.bestes} écrasées en tout`;
}

/* ---------- lancement ---------- */
// d) pause automatique et sauvegarde quand on quitte l'appli (appel, notification…)
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return; save();
  if (running && mode === "hunt" && hunt.state === "play" && !hunt.attente && !paused){ paused = true; overlay(); }
});
addEventListener("pagehide", save);

icones(); montrer("menu");
if (location.hash === "#jour" || location.hash === "#sansfin") lancer("hunt", location.hash.slice(1)); requestAnimationFrame(frame);

// Pour les tests et les étiquettes (outils/etiquettes.js)
window.Ecrase = {
  lancer, montrer, lvJour, jouer(){ if (hunt) hunt.attente = false; overlay(); }, etat: () => ({mode, wrap, soap, hunt, D}), LV,
  avancer(s){ const n = Math.round(s / .05); for (let i = 0; i < n; i++) if (!paused) update(.05); render(); },
  taper(x, y){ tap(x, y, true); }, decoupe(v){ DECOUPE = v; }, viderFx(){ fx = []; }, fin, reset(){ D = DEF(); save(); }
};
})();
