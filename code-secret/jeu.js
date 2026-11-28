/* Code secret : un Mastermind en deux niveaux (maquette « Quatre maquettes de jeux » validée le 28/11).
   4 gemmes parmi 6 couleurs (les répétitions sont permises), 8 essais.
   Niveau Normal (N) : chaque gemme posée reçoit son indice (✓ bien placée, ~ ailleurs, ✕ absente). Niveau Difficile (D) : pastilles classiques (nombre de bien placées / mal placées).
   Code du jour : même code pour toute la famille (graine = date), une seule tentative classée par jour et par niveau ; la tentative en cours est gardée dans
   codesecret.jourRun et reprise au même temps. Score = essais × 1000 + secondes (999 au plus) : moins c'est mieux.
   Sauvegardes : codesecret.best {N, D: score}, codesecret.jour {"N" ou "D" + aaaammjj: score}, codesecret.jourRun, codesecret.style, codesecret.theme, codesecret.vu.
   Classements : best:N, best:D, dailyN:<aaaammjj>, dailyD:<aaaammjj> (jeu codesecret). */
"use strict";
(function(){
const $ = id => document.getElementById(id);
const load = (k, d) => { try { const v = localStorage.getItem("codesecret." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem("codesecret." + k, JSON.stringify(v)); } catch (e) {} };
const vibre = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
const NIV = {N: ["Normal", "Indices sur les gemmes"], D: ["Difficile", "Pastilles classiques"]};
const COULEURS = ["rouge", "orange", "vert", "bleu", "violet", "turquoise"];
const ESSAIS = 8, LONG = 4, NB = 6;
const NOMJ = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const cleJour = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const dateDe = k => new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const secretDuJour = k => { const r = mulberry(k * 7919 + 13); return Array.from({length: LONG}, () => (r() * NB) | 0); };
const mmss = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const fmtScore = v => `${Math.floor(v / 1000)} essai${v >= 2000 ? "s" : ""} · ${mmss((v % 1000) * 1000)}`;

/* ---------- style et thème ---------- */
let style = load("style", "atelier") === "taverne" ? "taverne" : "atelier", theme = load("theme", "auto");
const nuitSys = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
const sombre = () => theme === "sombre" || (theme === "auto" && !!(nuitSys && nuitSys.matches));
function appliquerReglages(){
  document.documentElement.dataset.style = style; document.documentElement.classList.toggle("sombre", sombre());
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#e9edf2";
  document.querySelectorAll("#styles button").forEach(b => b.classList.toggle("on", b.dataset.v === style));
  document.querySelectorAll("#themes button").forEach(b => b.classList.toggle("on", b.dataset.v === theme));
}
document.querySelectorAll("#styles button").forEach(b => b.onclick = () => { style = b.dataset.v; save("style", style); appliquerReglages(); });
document.querySelectorAll("#themes button").forEach(b => b.onclick = () => { theme = b.dataset.v; save("theme", theme); appliquerReglages(); });
if (nuitSys && nuitSys.addEventListener) nuitSys.addEventListener("change", () => { if (theme === "auto") appliquerReglages(); });

/* ---------- règles ---------- */
function retour(g, s){ // indice de chaque position : x = bonne place, w = ailleurs, n = absente
  const pos = Array(LONG).fill("n"), reste = {};
  g.forEach((v, i) => { if (v === s[i]) pos[i] = "x"; else reste[s[i]] = (reste[s[i]] || 0) + 1; });
  g.forEach((v, i) => { if (pos[i] === "n" && reste[v] > 0){ pos[i] = "w"; reste[v]--; } });
  return pos;
}

/* ---------- partie ---------- */
let G = null;
const temps = () => G.el + (G.t0 ? performance.now() - G.t0 : 0);
function nouvelle(o){
  const secret = o.secret || (o.jour ? secretDuJour(o.jour) : Array.from({length: LONG}, () => (Math.random() * NB) | 0));
  G = {niv: o.niv, secret, rows: [], cur: Array(LONG).fill(null), fini: false, mode: o.jour ? "jour" : "niveau", jour: o.jour || 0, horsClasse: !!o.horsClasse, el: 0, t0: 0};
  if (o.run && Array.isArray(o.run.rows)){ G.rows = o.run.rows.map(g => ({g, f: retour(g, secret)})); G.el = o.run.el || 0; }
  $("menu").hidden = true; $("jeu").hidden = false; $("fin").hidden = true;
  $("titre").textContent = o.jour ? `Code du ${NOMJ[dateDe(o.jour).getDay()]} · ${NIV[o.niv][0]}` : `Code secret · ${NIV[o.niv][0]}`;
  $("msg").textContent = o.horsClasse ? "Hors classement" : ""; dessiner();
  if (location.hash) history.replaceState(null, "", location.pathname);
}
const gemmeStyle = i => `--gc:var(--g${i + 1})`;
function dessiner(){
  const p = $("plateau"); p.innerHTML = "";
  for (let r = 0; r < ESSAIS; r++){
    const fait = G.rows[r], cur = !fait && r === G.rows.length && !G.fini;
    const row = document.createElement("div"); row.className = "rang" + (cur ? " cur" : ""); p.appendChild(row);
    const n = document.createElement("span"); n.className = "rn"; n.textContent = r + 1; row.appendChild(n);
    const gs = document.createElement("div"); gs.className = "gemmes"; row.appendChild(gs);
    const g = fait ? fait.g : cur ? G.cur : Array(LONG).fill(null);
    g.forEach((v, i) => {
      const w = document.createElement("div"); w.className = "sw"; gs.appendChild(w);
      const b = document.createElement("button"); b.type = "button"; b.className = "gemme" + (v !== null ? " pleine" : ""); b.setAttribute("aria-label", "emplacement " + (i + 1));
      if (v !== null) b.style.cssText = gemmeStyle(v); w.appendChild(b);
      if (fait && G.niv === "N"){ const t = fait.f[i]; b.classList.add("k" + t); const d = document.createElement("span"); d.className = "bd " + t; d.textContent = t === "x" ? "✓" : t === "w" ? "~" : "✕"; w.appendChild(d); }
      if (cur) b.onclick = () => { G.cur[i] = null; dessiner(); };
    });
    if (fait){
      const nx = fait.f.filter(t => t === "x").length, nw = fait.f.filter(t => t === "w").length;
      if (G.niv === "D"){
        const pa = document.createElement("div"); pa.className = "pastilles"; row.appendChild(pa);
        for (let k = 0; k < LONG; k++){ const i = document.createElement("i"); i.className = k < nx ? "x" : k < nx + nw ? "w" : "n"; pa.appendChild(i); }
        const c = document.createElement("span"); c.className = "cnt"; c.textContent = `${nx} bien · ${nw} mal`; row.appendChild(c);
      } else { const c = document.createElement("span"); c.className = "cnt"; c.textContent = `${nx} ✓  ${nw} ~`; row.appendChild(c); }
    }
  }
  $("b-valider").disabled = G.fini || G.cur.includes(null);
  $("b-effacer").disabled = G.fini || G.cur.every(v => v === null);
}
function poser(couleur){
  if (!G || G.fini) return; const j = G.cur.indexOf(null); if (j < 0) return;
  if (!G.t0) G.t0 = performance.now(); G.cur[j] = couleur; dessiner();
}
function effacer(){ if (G && !G.fini){ G.cur = Array(LONG).fill(null); dessiner(); } }
function valider(){
  if (!G || G.fini || G.cur.includes(null)) return;
  const g = G.cur.slice(), f = retour(g, G.secret); G.rows.push({g, f}); G.cur = Array(LONG).fill(null);
  const gagne = f.every(t => t === "x");
  if (gagne || G.rows.length === ESSAIS) return terminer(gagne);
  if (G.mode === "jour" && !G.horsClasse) save("jourRun", {day: G.jour, niv: G.niv, rows: G.rows.map(r => r.g), el: Math.round(temps())});
  $("msg").textContent = `Essai ${G.rows.length} sur ${ESSAIS}`; dessiner();
}
function terminer(gagne){
  if (G.t0){ G.el += performance.now() - G.t0; G.t0 = 0; } G.fini = true; dessiner(); vibre(gagne ? [30, 40, 30] : 80);
  const essais = G.rows.length, score = essais * 1000 + Math.min(999, Math.round(G.el / 1000));
  const code = `<div class="codefinal">${G.secret.map(v => `<span class="gemme pleine" style="${gemmeStyle(v)}"></span>`).join("")}</div>`;
  let corps, btns;
  if (G.mode === "jour" && !G.horsClasse) save("jourRun", null);
  if (gagne){
    corps = `<big>${essais} essai${essais > 1 ? "s" : ""}</big>Code trouvé en ${mmss(G.el)} !`;
    if (G.mode === "jour"){
      if (!G.horsClasse){ const j = load("jour", {}) || {}; j[G.niv + G.jour] = score; save("jour", j); corps += '<small id="rang">Envoi au classement…</small>'; envoyer("daily" + G.niv + ":" + G.jour, score); }
      else corps += "<small>Hors classement.</small>";
    } else {
      const b = load("best", {}) || {}, rec = !b[G.niv] || score < b[G.niv]; if (rec){ b[G.niv] = score; save("best", b); }
      corps += `<small id="rang">${rec ? "Nouveau record !" : "Record : " + fmtScore(b[G.niv])}</small>`; if (rec) envoyer("best:" + G.niv, score);
    }
  } else { corps = "<big>Perdu</big>Le code était :" + code; if (G.mode === "jour" && !G.horsClasse){ const j = load("jour", {}) || {}; j[G.niv + G.jour] = -1; save("jour", j); corps += "<small>Plus de tentative classée aujourd'hui. Demain, un nouveau code !</small>"; } }
  if (gagne) corps += code;
  btns = G.mode === "jour" ? [["Menu", menu, "accent"]] : [["Menu", menu], ["Rejouer", () => nouvelle({niv: G.niv}), "accent"]];
  $("fin-c").innerHTML = corps + '<div class="boutons" id="fin-b"></div>';
  btns.forEach(([t, f, c]) => { const x = document.createElement("button"); x.type = "button"; x.className = "gros" + (c ? " " + c : ""); x.textContent = t; x.onclick = f; $("fin-b").appendChild(x); });
  setTimeout(() => { if (G && G.fini) $("fin").hidden = false; }, 350);
}
function envoyer(board, v){
  const r = () => $("rang");
  if (!window.LudoScores){ if (r() && /Envoi/.test(r().textContent)) r().textContent = ""; return; }
  Promise.resolve(LudoScores.submit("codesecret", board, v, true)).then(x => { if (r()) r().textContent = x ? "Classement : " + LudoScores.rankText(x) : ""; })
    .catch(() => { if (r()) r().textContent = ""; });
}
function menu(){ if (G && !G.fini && G.t0){ G.el += performance.now() - G.t0; G.t0 = 0; } if (G && G.mode === "jour" && !G.horsClasse && !G.fini && G.rows.length) save("jourRun", {day: G.jour, niv: G.niv, rows: G.rows.map(r => r.g), el: Math.round(G.el)});
  G = null; $("jeu").hidden = true; $("fin").hidden = true; $("menu").hidden = false; majMenu(); }

/* ---------- menu ---------- */
function runDuJour(niv){ const r = load("jourRun", null); return r && r.day === cleJour() && r.niv === niv ? r : null; }
function lancerJour(niv){
  const k = cleJour(), fait = (load("jour", {}) || {})[niv + k];
  if (fait) nouvelle({niv, jour: k, horsClasse: true}); else nouvelle({niv, jour: k, run: runDuJour(niv)});
}
function majMenu(){
  const b = load("best", {}) || {}, j = load("jour", {}) || {}, k = cleJour();
  $("niveaux").innerHTML = Object.keys(NIV).map(n => `<button type="button" data-n="${n}"><b>${NIV[n][0]}</b><span>${NIV[n][1]}</span><em>${b[n] ? fmtScore(b[n]) : "—"}</em></button>`).join("");
  $("niveaux").querySelectorAll("button").forEach(x => x.onclick = () => nouvelle({niv: x.dataset.n}));
  $("jours").innerHTML = Object.keys(NIV).map(n => { const f = j[n + k], run = runDuJour(n);
    const e = f > 0 ? "Réussi · " + fmtScore(f) : f < 0 ? "Raté" : run ? `En cours · ${run.rows.length}/${ESSAIS}` : "Jouer";
    return `<button type="button" data-n="${n}"><b>${NIV[n][0]}</b><span>${NOMJ[dateDe(k).getDay()]}</span><em>${e}</em></button>`; }).join("");
  $("jours").querySelectorAll("button").forEach(x => x.onclick = () => lancerJour(x.dataset.n));
  appliquerReglages();
}
const pal = $("palette");
for (let i = 0; i < NB; i++){ const b = document.createElement("button"); b.type = "button"; b.style.cssText = gemmeStyle(i); b.setAttribute("aria-label", "gemme " + COULEURS[i]); b.onclick = () => poser(i); pal.appendChild(b); }
$("b-valider").onclick = valider; $("b-effacer").onclick = effacer; $("b-menu").onclick = menu;
$("b-aide").onclick = $("b-regles").onclick = () => { $("aide").hidden = false; };
$("b-ok").onclick = () => { $("aide").hidden = true; save("vu", 1); };
document.addEventListener("visibilitychange", () => { if (document.hidden && G && !G.fini && G.t0){ G.el += performance.now() - G.t0; G.t0 = 0; } });
majMenu();
if (!load("vu", 0)) $("aide").hidden = false;
if (/^#jour-?([ND])?$/.test(location.hash)) lancerJour((location.hash.match(/([ND])$/) || [0, "N"])[1]);
window.CodeSecret = {nouvelle, poser, valider, effacer, menu, lancerJour, retour, secretDuJour, cleJour, etat: () => G, NIV, ESSAIS, fmtScore};
})();
