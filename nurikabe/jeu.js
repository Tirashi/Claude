/* Nurikabe : une carte à découvrir (maquette « Nurikabe en carte » validée le 28/11).
   Les chiffres sont des villages ; la terre et la mer se posent d'un toucher. Deux styles (parchemin, atlas colorié) et trois thèmes
   (Auto · Clair · Sombre). Grilles : banque grilles.js (outils/nurikabe-generer.js), une solution unique chacune.
   Niveaux : Initiation 4×4, Facile 5×5, Moyen 7×7, Difficile 9×9. Défi du jour : même grille pour tous (graine = date), taille selon le jour,
   une seule tentative classée (la partie en cours est gardée dans nurikabe.jourRun et reprise au même temps ; réussie, le jour se rejoue hors classement).
   Temps = chrono + 30 s par indice ; un record de niveau ne compte que sans indice.
   Sauvegardes : nurikabe.best {taille: ms}, nurikabe.jour {aaaammjj: ms}, nurikabe.jourRun, nurikabe.style, nurikabe.theme, nurikabe.vu, nurikabe.last {taille: indice}.
   Classements : best:<taille> (temps), daily:<aaaammjj> (temps). */
"use strict";
(function(){
const $ = id => document.getElementById(id);
const load = (k, d) => { try { const v = localStorage.getItem("nurikabe." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem("nurikabe." + k, JSON.stringify(v)); } catch (e) {} };
const vibre = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
const NIVEAUX = {4: ["Initiation", "4×4"], 5: ["Facile", "5×5"], 7: ["Moyen", "7×7"], 9: ["Difficile", "9×9"]};
const JOURS = [9, 5, 5, 7, 7, 7, 9];            // taille du défi selon getDay() (dimanche d'abord)
const NOMJ = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const BANQUE = window.NURI_GRILLES || {};
const cleJour = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const dateDe = k => new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100);
const tailleDuJour = k => JOURS[dateDe(k).getDay()];
const indiceDuJour = (k, n) => (Math.imul(k, 2654435761) >>> 0) % BANQUE[n].length;
const mmss = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const decC = s => [...s].map(ch => ch === "." ? 0 : parseInt(ch, 36));
const decS = (h, N) => { const o = []; for (const ch of h){ const v = parseInt(ch, 16); for (let k = 3; k >= 0; k--) o.push((v >> k) & 1); } return o.slice(0, N); };
const PENALITE = 30000;

/* ---------- réglages : style et thème ---------- */
let style = load("style", "parchemin") === "atlas" ? "atlas" : "parchemin", theme = load("theme", "auto");
const nuitSys = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
const sombre = () => theme === "sombre" || (theme === "auto" && !!(nuitSys && nuitSys.matches));
function appliquerReglages(){
  document.documentElement.dataset.style = style;
  document.documentElement.classList.toggle("sombre", sombre());
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#e7d6ad";
  document.querySelectorAll("#styles button").forEach(b => b.classList.toggle("on", b.dataset.v === style));
  document.querySelectorAll("#themes button").forEach(b => b.classList.toggle("on", b.dataset.v === theme));
  if (F) dessiner();
}
document.querySelectorAll("#styles button").forEach(b => b.onclick = () => { style = b.dataset.v; save("style", style); appliquerReglages(); });
document.querySelectorAll("#themes button").forEach(b => b.onclick = () => { theme = b.dataset.v; save("theme", theme); appliquerReglages(); });
if (nuitSys && nuitSys.addEventListener) nuitSys.addEventListener("change", () => { if (theme === "auto") appliquerReglages(); });

/* ---------- images ---------- */
const IMG = window.NURI_IMG || {json: {}}, AT = IMG.json;
let pret = 0; const atlas = new Image(), parch = new Image();
const charge = () => { if (++pret === 2 && F) dessiner(); };
atlas.onload = charge; parch.onload = charge; atlas.src = IMG.atlas; parch.src = IMG.parch;

/* ---------- partie ---------- */
let F = null;
const voisins = (n, i) => { const r = (i / n) | 0, c = i % n, o = []; if (r > 0) o.push(i - n); if (c > 0) o.push(i - 1); if (c < n - 1) o.push(i + 1); if (r < n - 1) o.push(i + n); return o; };
const temps = () => F.el + (F.t0 ? performance.now() - F.t0 : 0);
function demarrer(){ if (!F.t0 && !F.fini) F.t0 = performance.now(); }
function pause(){ if (F && F.t0){ F.el += performance.now() - F.t0; F.t0 = 0; } }
function erreurs(){ const e = new Set, n = F.n, S = F.S; for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++){ const i = r * n + c; if ([i, i + 1, i + n, i + n + 1].every(k => S[k] === 1)) [i, i + 1, i + n, i + n + 1].forEach(k => e.add(k)); } return e; }
function statuts(){ const st = {}, n = F.n, S = F.S;
  F.clues.forEach((num, k) => { if (!num) return; const vu = new Set([k]), pile = [k]; let mal = false;
    while (pile.length){ const x = pile.pop(); for (const y of voisins(n, x)) if (S[y] === 2 && !vu.has(y)){ vu.add(y); pile.push(y); } }
    vu.forEach(c => { if (c !== k && F.clues[c]) mal = true; });
    st[k] = mal || vu.size > num ? "bad" : vu.size === num ? "ok" : ""; });
  return st; }
const resolu = () => F.S.every((v, i) => (v === 1) === (F.sol[i] === 1));

function nouvelle(o){
  const n = o.n, idx = o.idx != null ? o.idx : choisir(n), g = BANQUE[n][idx];
  F = {n, idx, clues: decC(g.c), sol: decS(g.s, n * n), S: null, hints: 0, el: 0, t0: 0, fini: false, mode: o.jour ? "jour" : "niveau", jour: o.jour || 0, horsClasse: !!o.horsClasse};
  F.S = F.clues.map(k => k ? 2 : 0);
  if (o.run && o.run.s && o.run.s.length === n * n){ F.S = [...o.run.s].map(Number); F.el = o.run.el || 0; F.hints = o.run.hints || 0; }
  if (!o.jour){ const l = load("last", {}) || {}; l[n] = idx; save("last", l); }
  $("menu").hidden = true; $("jeu").hidden = false; $("fin").hidden = true;
  $("titre").textContent = o.jour ? `Défi du ${NOMJ[dateDe(o.jour).getDay()]} · ${NIVEAUX[n][1]}` : `${NIVEAUX[n][0]} · ${NIVEAUX[n][1]}`;
  construire(); $("msg").textContent = o.horsClasse ? "Hors classement" : ""; majInfos(); dessiner();
  if (location.hash) history.replaceState(null, "", location.pathname);
}
function choisir(n){ const l = (load("last", {}) || {})[n]; let i; do { i = (Math.random() * BANQUE[n].length) | 0; } while (i === l && BANQUE[n].length > 1); return i; }
function construire(){
  const g = $("grille"), n = F.n, T = n + 2 * MG; g.innerHTML = "";
  g.style.left = g.style.top = (MG / T * 100) + "%"; g.style.width = g.style.height = (n / T * 100) + "%"; g.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
  for (let i = 0; i < n * n; i++){ const b = document.createElement("button"); b.type = "button"; b.className = "case"; b.setAttribute("aria-label", "case " + (i + 1));
    if (F.clues[i]){ const s = document.createElement("span"); s.className = "bn" + (n >= 9 ? " p9" : ""); s.id = "bn" + i; s.textContent = F.clues[i]; b.appendChild(s); }
    b.onclick = () => taper(i); g.appendChild(b); }
}
function majInfos(){
  const st = statuts(); F.clues.forEach((k, i) => { if (k){ const s = $("bn" + i); if (s) s.className = "bn" + (F.n >= 9 ? " p9" : "") + (st[i] ? " " + st[i] : ""); } });
  const tot = F.sol.filter(v => v === 1).length; $("mer").textContent = `Mer posée : ${F.S.filter(v => v === 1).length} / ${tot}`;
  $("chrono").textContent = mmss(temps() + PENALITE * F.hints);
  $("b-indice").disabled = F.fini;
}
function taper(i){
  if (!F || F.fini || F.clues[i]) return;
  demarrer(); F.S[i] = (F.S[i] + 1) % 3; $("msg").textContent = F.horsClasse ? "Hors classement" : "";
  majInfos(); dessiner(); garderRun(); if (resolu()) gagner();
}
function indice(){
  if (!F || F.fini) return; const m = []; F.S.forEach((v, i) => { if (!F.clues[i] && (v === 1) !== (F.sol[i] === 1)) m.push(i); });
  if (!m.length) return; const i = m[(Math.random() * m.length) | 0];
  demarrer(); F.S[i] = F.sol[i] === 1 ? 1 : 2; F.hints++; $("msg").textContent = "Indice : une case corrigée (+30 s)";
  majInfos(); dessiner(); garderRun(); if (resolu()) gagner();
}
function recommencer(){ if (!F) return; const o = {n: F.n, idx: F.idx, jour: F.jour, horsClasse: F.horsClasse}; if (F.mode === "jour" && !F.horsClasse) save("jourRun", null); nouvelle(o); }
function garderRun(){ if (F && F.mode === "jour" && !F.horsClasse && !F.fini) save("jourRun", {day: F.jour, n: F.n, idx: F.idx, s: F.S.join(""), el: Math.round(temps()), hints: F.hints}); }
function menu(){ if (F){ pause(); garderRun(); } F = null; $("jeu").hidden = true; $("fin").hidden = true; $("menu").hidden = false; majMenu(); }

function gagner(){
  pause(); F.fini = true; vibre([30, 40, 30]); majInfos();
  const ms = Math.max(1000, Math.round(F.el + PENALITE * F.hints));
  let corps = `<big>${mmss(ms)}</big>Carte terminée !`, btns;
  if (F.mode === "jour"){
    if (!F.horsClasse){ const j = load("jour", {}) || {}; j[F.jour] = ms; save("jour", j); save("jourRun", null); corps += '<small id="rang">Envoi au classement…</small>'; envoyer("daily:" + F.jour, ms); }
    else corps += "<small>Hors classement.</small>";
    btns = [["Menu", menu, "accent"]];
  } else {
    let rec = false;
    if (!F.hints){ const b = load("best", {}) || {}; rec = !b[F.n] || ms < b[F.n]; if (rec){ b[F.n] = ms; save("best", b); } }
    corps += `<small id="rang">${F.hints ? "Avec indice : pas de record." : rec ? "Nouveau record !" : ""}</small>`;
    if (rec) envoyer("best:" + F.n, ms);
    btns = [["Menu", menu], ["Rejouer", () => nouvelle({n: F.n}), "accent"]];
  }
  fin(corps, btns);
}
function fin(html, btns){
  $("fin-c").innerHTML = html + '<div class="boutons" id="fin-b"></div>'; const b = $("fin-b");
  btns.forEach(([t, f, c]) => { const x = document.createElement("button"); x.type = "button"; x.className = "gros" + (c ? " " + c : ""); x.textContent = t; x.onclick = f; b.appendChild(x); });
  $("fin").hidden = false;
}
function envoyer(board, v){
  const r = () => $("rang");
  if (!window.LudoScores){ if (r() && /Envoi/.test(r().textContent)) r().textContent = ""; return; }
  Promise.resolve(LudoScores.submit("nurikabe", board, v, true)).then(x => { if (r()) r().textContent = x ? "Classement : " + LudoScores.rankText(x) : ""; })
    .catch(() => { if (r()) r().textContent = ""; });
}

/* ---------- menu ---------- */
function runDuJour(){ const r = load("jourRun", null); return r && r.day === cleJour() ? r : null; }
function lancerJour(){
  const k = cleJour(), n = tailleDuJour(k), fait = (load("jour", {}) || {})[k] > 0, run = runDuJour();
  if (fait) nouvelle({n, idx: indiceDuJour(k, n), jour: k, horsClasse: true});
  else nouvelle({n, idx: indiceDuJour(k, n), jour: k, run: run && run.n === n && run.idx === indiceDuJour(k, n) ? run : null});
}
function majMenu(){
  const b = load("best", {}) || {};
  $("niveaux").innerHTML = Object.keys(NIVEAUX).map(n => `<button type="button" data-n="${n}"><b>${NIVEAUX[n][0]}</b><span>${NIVEAUX[n][1]}</span><em>${b[n] ? mmss(b[n]) : "—"}</em></button>`).join("");
  $("niveaux").querySelectorAll("button").forEach(x => x.onclick = () => nouvelle({n: +x.dataset.n}));
  const k = cleJour(), n = tailleDuJour(k), fait = (load("jour", {}) || {})[k], run = runDuJour();
  const etat = fait ? `Réussi · ${mmss(fait)}` : run ? `En cours · ${mmss(run.el || 0)}` : "Jouer";
  $("b-jour").innerHTML = `<div><b>${NOMJ[dateDe(k).getDay()].replace(/^./, c => c.toUpperCase())}</b><span>${NIVEAUX[n][1]} · ${NIVEAUX[n][0]}</span></div><em>${etat}</em>`;
  appliquerReglages();
}
$("b-jour").onclick = lancerJour;
$("b-menu").onclick = menu; $("b-indice").onclick = indice; $("b-raz").onclick = recommencer;
$("b-aide").onclick = $("b-regles").onclick = () => { $("aide").hidden = false; };
$("b-ok").onclick = () => { $("aide").hidden = true; save("vu", 1); };
document.addEventListener("visibilitychange", () => { if (document.hidden && F){ pause(); garderRun(); } });
(function exemple(){ const sol = "0010001011110001", cl = {3: 2, 5: 4, 12: 3};
  [["ex1", false], ["ex2", true]].forEach(([id, ok]) => { const g = $(id); g.style.gridTemplateColumns = "repeat(4, 1fr)";
    for (let i = 0; i < 16; i++){ const s = document.createElement("span"); s.className = "mc" + (ok ? (sol[i] === "1" ? " mer" : " terre") : ""); if (i in cl){ s.textContent = cl[i]; s.classList.add("terre"); } g.appendChild(s); } }); })();

/* ---------- dessin de la carte (canvas net, icônes Kenney, créatures dessinées par le code) ---------- */
const MG = .3;
const cv = $("cv"), cx = cv.getContext("2d");
const H = (a, b = 0) => { let h = (a * 2654435761 + b * 40503 + 12345) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1274126177) >>> 0; return h; };
const PAL = {
  "parchemin": {
    clair: {k: "p", sea: "rgba(88,128,148,.42)", over: null, land: "rgba(255,250,232,.45)", fog: "rgba(70,52,26,.38)", hatch: "rgba(60,42,18,.35)", shore: "rgba(60,100,125,.28)", coast: "#2b241a", wave: "#2b241a", mount: "#2b241a", tree: "#2b241a", house: "#2b241a", rock: "#2b241a", ship: "#2b241a", cst: "#2b241a", wF: "rgba(236,240,232,.92)", fF: "rgba(236,240,232,.92)", sF: "rgba(236,240,232,.92)", spout: "#2b241a"},
    sombre: {k: "p", sea: "rgba(20,52,104,.55)", over: "rgba(14,16,30,.62)", land: "rgba(14,16,30,.28)", fog: "rgba(0,0,10,.5)", hatch: "rgba(230,215,185,.28)", shore: "rgba(120,170,225,.22)", coast: "#e8dcc0", wave: "#b9d3e8", mount: "#e8dcc0", tree: "#e8dcc0", house: "#e8dcc0", rock: "#e8dcc0", ship: "#e8dcc0", cst: "#e8dcc0", wF: "rgba(30,60,100,.9)", fF: "rgba(30,60,100,.9)", sF: "rgba(30,60,100,.9)", spout: "#e8dcc0"}},
  "atlas": {
    clair: {k: "a", sea: "#7fc1e6", land: "#c8e6a4", fog: "#d3d6e6", hatch: "rgba(60,70,120,.22)", shore: "rgba(255,255,255,.85)", coast: "#4f8a43", wave: "#ffffff", mount: "#6b5b57", tree: "#2e6b34", house: "#9a4b27", rock: "#6b5b57", ship: null, cst: "#1d3b57", wF: "#5f86ad", fF: "#f2a65a", sF: "#58a869", spout: "#ffffff"},
    sombre: {k: "a", sea: "#12304f", land: "#3f6e48", fog: "#2b3552", hatch: "rgba(170,185,240,.2)", shore: "rgba(150,200,255,.25)", coast: "#a8d89a", wave: "#6fa3d8", mount: "#cfc2b8", tree: "#9be08f", house: "#f2b883", rock: "#cfc2b8", ship: null, cst: "#d6e8f8", wF: "#4d78a6", fF: "#e69a4d", sF: "#5fb870", spout: "#cfe3f7"}}
};
const tintCache = {};
function icone(nom, couleur){ const k = nom + couleur; if (!tintCache[k]){ const [sx, sy, w, h] = AT[nom]; const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
  g.drawImage(atlas, sx, sy, w, h, 0, 0, w, h); if (couleur){ g.globalCompositeOperation = "source-in"; g.fillStyle = couleur; g.fillRect(0, 0, w, h); } tintCache[k] = c; } return tintCache[k]; }
function ico(nom, couleur, x, y, sz, flip){ cx.save(); cx.translate(x, y); if (flip) cx.scale(-1, 1); cx.drawImage(icone(nom, couleur), -sz / 2, -sz / 2, sz, sz); cx.restore(); }
const estTerre = (r, c) => { const n = F.n; return r >= 0 && c >= 0 && r < n && c < n && F.S[r * n + c] === 2; };
const estMer = (r, c) => { const n = F.n; return r < 0 || c < 0 || r >= n || c >= n || F.S[r * n + c] === 1; };
function wob(seed, k, c){ return ((H(seed, k) % 100) / 100 - .5) * .045 * c; }
function chemin(p, x, y, w, r, c){
  const L = estTerre(r, c - 1), R = estTerre(r, c + 1), T = estTerre(r - 1, c), B = estTerre(r + 1, c), rr = w * .3;
  const tl = !L && !T ? rr : 0, tr = !R && !T ? rr : 0, br = !R && !B ? rr : 0, bl = !L && !B ? rr : 0;
  p.moveTo(x + tl, y); p.lineTo(x + w - tr, y); if (tr) p.quadraticCurveTo(x + w, y, x + w, y + tr); p.lineTo(x + w, y + w - br); if (br) p.quadraticCurveTo(x + w, y + w, x + w - br, y + w);
  p.lineTo(x + bl, y + w); if (bl) p.quadraticCurveTo(x, y + w, x, y + w - bl); p.lineTo(x, y + tl); if (tl) p.quadraticCurveTo(x, y, x + tl, y); p.closePath();
  return {tl, tr, br, bl};
}
function cote(p, x0, y0, x1, y1, nx, ny, c, seed){ const N = 6; p.moveTo(x0, y0); for (let k = 1; k <= N; k++){ const t = k / N, o = k === N ? 0 : wob(seed, k, c); p.lineTo(x0 + (x1 - x0) * t + nx * o, y0 + (y1 - y0) * t + ny * o); } }
function creature(sorte, x, y, u, t, ph, P){
  const bob = Math.sin(t * 1.6 + ph) * u * .05; cx.save(); cx.translate(x, y + bob); cx.scale(u, u); cx.lineWidth = .07; cx.lineJoin = "round"; cx.lineCap = "round"; cx.strokeStyle = P.cst;
  if (sorte === "baleine"){
    const d = new Path2D("M-1,0.15 C-0.95,-0.45 -0.1,-0.65 0.45,-0.25 C0.6,-0.15 0.7,-0.1 0.75,-0.1 L0.98,-0.5 C1.05,-0.3 1.05,-0.05 0.92,0.08 C1.08,0.2 1.05,0.4 0.98,0.5 L0.72,0.2 C0.3,0.5 -0.8,0.55 -1,0.15 Z");
    cx.fillStyle = P.wF; cx.fill(d); cx.stroke(d); cx.stroke(new Path2D("M-0.85,0.27 C-0.4,0.37 0,0.37 0.3,0.22"));
    cx.fillStyle = cx.strokeStyle; cx.beginPath(); cx.arc(-0.68, 0, .05, 0, 7); cx.fill();
    const sp = Math.sin(t * 2 + ph) * .08; cx.strokeStyle = P.spout; cx.stroke(new Path2D(`M-0.55,-0.5 L-0.55,${-0.85 - sp} M-0.55,${-0.85 - sp} C-0.7,-1 -0.8,-0.95 -0.85,-0.85 M-0.55,${-0.85 - sp} C-0.4,-1 -0.3,-0.95 -0.25,-0.85`));
  } else if (sorte === "poissons"){
    for (const [ox, oy, s, f] of [[-.45, -.25, .5, 1], [.3, .1, .42, -1], [-.15, .5, .34, 1]]){
      cx.save(); cx.translate(ox, oy); cx.scale(s * f, s); cx.lineWidth = .07 / s;
      const d = new Path2D("M-1,0 C-0.6,-0.55 0.1,-0.55 0.5,0 C0.1,0.55 -0.6,0.55 -1,0 Z M0.5,0 L1,-0.45 L0.9,0 L1,0.45 Z"); cx.fillStyle = P.fF; cx.fill(d); cx.stroke(d);
      cx.fillStyle = cx.strokeStyle; cx.beginPath(); cx.arc(-0.65, -0.1, .07, 0, 7); cx.fill(); cx.restore();
    }
  } else if (sorte === "serpent"){
    cx.lineWidth = .1; cx.stroke(new Path2D("M-1,0.5 C-1,-0.55 -0.35,-0.55 -0.35,0.5 M-0.05,0.5 C-0.05,-0.55 0.6,-0.55 0.6,0.5"));
    cx.lineWidth = .07; cx.fillStyle = P.sF; const h = new Path2D("M0.6,0.5 C0.6,0.1 0.7,-0.2 0.95,-0.3 C1.1,-0.25 1.1,-0.05 0.9,0 C0.85,0.1 0.9,0.3 0.9,0.5"); cx.fill(h); cx.stroke(h);
    cx.fillStyle = cx.strokeStyle; cx.beginPath(); cx.arc(0.95, -0.17, .05, 0, 7); cx.fill(); cx.stroke(new Path2D("M-1.15,0.55 L1.1,0.55"));
  }
  cx.restore();
}
function dessiner(){
  if (!F || pret < 2) return;
  const n = F.n, P = PAL[style][sombre() ? "sombre" : "clair"], carte = $("carte"), Wc = carte.clientWidth || 340, R = Math.min(2, window.devicePixelRatio || 1);
  const px = Math.round(Wc * R); if (cv.width !== px){ cv.width = px; cv.height = px; }
  const c = px / (n + 2 * MG), m = MG * c, t = performance.now() / 1000 * 3;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, px, px);
  if (P.k === "p"){ cx.drawImage(parch, 0, 0, px, px); if (P.over){ cx.fillStyle = P.over; cx.fillRect(0, 0, px, px); } cx.fillStyle = P.sea; cx.fillRect(0, 0, px, px); }
  else { cx.fillStyle = P.sea; cx.fillRect(0, 0, px, px); }
  const terre = new Path2D(), bord = new Path2D();
  for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) if (F.S[r * n + q] === 2){
    const x = m + q * c, y = m + r * c, seed = r * n + q + n * 100;
    chemin(terre, x - .4, y - .4, c + .8, r, q); const o = chemin(new Path2D(), x, y, c, r, q);
    const dir = [[0, -1, r - 1, q], [1, 0, r, q + 1], [0, 1, r + 1, q], [-1, 0, r, q - 1]];
    const pts = [[x + o.tl, y, x + c - o.tr, y], [x + c, y + o.tr, x + c, y + c - o.br], [x + c - o.br, y + c, x + o.bl, y + c], [x, y + c - o.bl, x, y + o.tl]];
    dir.forEach(([dx, dy, rr, qq], i) => { if (estMer(rr, qq)){ cote(bord, pts[i][0], pts[i][1], pts[i][2], pts[i][3], dx, dy, c, seed * 7 + i);
      const coin = [o.tr && i === 0, o.br && i === 1, o.bl && i === 2, o.tl && i === 3][i];
      if (coin){ const qx = [[x + c, y], [x + c, y + c], [x, y + c], [x, y]][i], nx = [[x + c, y + o.tr], [x + c - o.br, y + c], [x, y + c - o.bl], [x + o.tl, y]][i]; bord.quadraticCurveTo(qx[0], qx[1], nx[0], nx[1]); } } });
  }
  cx.save(); cx.clip(terre);
  if (P.k === "p"){ cx.drawImage(parch, 0, 0, px, px); if (P.over){ cx.fillStyle = P.over; cx.fillRect(0, 0, px, px); } cx.fillStyle = P.land; cx.fillRect(0, 0, px, px); }
  else { cx.fillStyle = P.land; cx.fillRect(0, 0, px, px); }
  cx.restore();
  cx.lineJoin = "round"; cx.lineCap = "round"; cx.strokeStyle = P.shore; cx.lineWidth = c * .2; cx.stroke(bord); cx.strokeStyle = P.coast; cx.lineWidth = Math.max(2, c * .04); cx.stroke(bord);
  for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) if (F.S[r * n + q] === 0){
    const x = m + q * c, y = m + r * c; cx.save(); cx.beginPath(); cx.rect(x, y, c, c); cx.clip(); cx.fillStyle = P.fog; cx.fillRect(x, y, c, c);
    cx.strokeStyle = P.hatch; cx.lineWidth = 1.3; cx.beginPath(); for (let k = -c; k < c * 2; k += c * .14){ cx.moveTo(x + k, y + c); cx.lineTo(x + k + c, y); } cx.stroke(); cx.restore();
    cx.setLineDash([4, 4]); cx.strokeStyle = P.hatch; cx.lineWidth = 1.5; cx.strokeRect(x + 2, y + 2, c - 4, c - 4); cx.setLineDash([]);
  }
  for (let r = 0; r < n; r++) for (let q = 0; q < n; q++){
    const i = r * n + q, x = m + q * c + c / 2, y = m + r * c + c / 2, seed = i + n * 100, v = F.S[i];
    if (v === 1){
      ico("textureWater", P.wave, x + (H(seed, 1) % 2 ? -1 : 1) * c * .05, y + c * .08, c * .95, H(seed, 2) % 2);
      const k = H(seed, 9) % 100, ph = H(seed, 4) % 7;
      if (k < 14) ico(P.ship === null ? "pship" + (H(seed, 3) % 3) : "ship", P.ship, x, y - c * .02 + Math.sin(t * 1.4 + ph) * c * .02, c * .78, P.ship !== null && H(seed, 3) % 2);
      else if (k < 28) creature("baleine", x, y + c * .04, c * .4, t, ph, P); else if (k < 42) creature("poissons", x, y, c * .34, t, ph, P);
      else if (k < 52) creature("serpent", x, y + c * .02, c * .36, t, ph, P); else if (k < 60) ico("rocks", P.rock, x, y, c * .7);
    } else if (v === 2){
      const k = H(seed, 11) % 100;
      if (F.clues[i]){ const nn = F.clues[i]; ico(nn <= 2 ? "houseSmall" : nn === 3 ? "houses" : "castleWide", P.house, x, y + c * .1, c * (nn <= 2 ? .7 : .82)); }
      else if (k < 6){} else if (k < 40) ico(k % 2 ? "treePines" : "treePinesSmall", P.tree, x, y, c * .82);
      else if (k < 56) ico("rocksB", P.mount, x, y, c * .8); else if (k < 82) ico(["rocksMountain", "rocksA", "rocksTall"][H(seed, 4) % 3], P.mount, x, y, c * .92);
      else if (k < 92) ico("palm", P.tree, x, y, c * .8); else ico("tent", P.house, x, y, c * .7);
    }
  }
  erreurs().forEach(i => { const x = m + (i % n) * c, y = m + ((i / n) | 0) * c; cx.fillStyle = "rgba(220,40,40,.28)"; cx.fillRect(x, y, c, c); cx.strokeStyle = "#d62828"; cx.lineWidth = 3; cx.strokeRect(x + 2, y + 2, c - 4, c - 4); });
}
setInterval(() => { if (F){ if (!F.fini) $("chrono").textContent = mmss(temps() + PENALITE * F.hints); dessiner(); } }, 140);
addEventListener("resize", () => { if (F) dessiner(); });

/* ---------- départ ---------- */
majMenu();
if (!load("vu", 0)) $("aide").hidden = false;
if (location.hash === "#jour") lancerJour();
window.Nurikabe = {nouvelle, taper, indice, recommencer, menu, lancerJour, etat: () => F, BANQUE, NIVEAUX, JOURS, cleJour, tailleDuJour, indiceDuJour, decC, decS,
  resoudre(){ F.S = F.S.map((v, i) => F.clues[i] ? 2 : F.sol[i] === 1 ? 1 : 2); majInfos(); dessiner(); if (resolu()) gagner(); }};
})();
