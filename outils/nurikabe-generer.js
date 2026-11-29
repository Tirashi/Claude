/* Nurikabe : solveur (compte les solutions, 2 au plus) et générateur de la banque de grilles nurikabe/grilles.js.
   Usage : node outils/nurikabe-generer.js          (écrit nurikabe/grilles.js)
           node outils/nurikabe-generer.js verifier (relit la banque et vérifie que chaque grille a une seule solution)
   Une grille = {n, c: "chiffres par case, . = vide, 1-9 puis a-z pour 10 et plus", s: solution en hexadécimal (1 = mer)}. */
"use strict";
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "nurikabe", "grilles.js");
const voisins = n => { const v = []; for (let i = 0; i < n * n; i++){ const r = (i / n) | 0, c = i % n, o = []; if (r > 0) o.push(i - n); if (c > 0) o.push(i - 1); if (c < n - 1) o.push(i + 1); if (r < n - 1) o.push(i + n); v.push(o); } return v; };
const VOIS = {}; const V = n => VOIS[n] || (VOIS[n] = voisins(n));
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---- solveur : g[i] = -1 inconnu, 0 terre, 1 mer ; clues[i] = chiffre ou 0 ---- */
function solutions(n, clues, limite = 2, noeuds = 400000){
  const N = n * n, vo = V(n), g = new Array(N).fill(-1); let total = 0; clues.forEach(k => total += k);
  clues.forEach((k, i) => { if (k) g[i] = 0; });
  let sols = [], vus = 0, abandon = false;
  function ok(){ // contrôles de cohérence sur l'état partiel
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++){ const i = r * n + c; if (g[i] === 1 && g[i + 1] === 1 && g[i + n] === 1 && g[i + n + 1] === 1) return false; }
    const vu = new Uint8Array(N); let terre = 0, inconnu = 0;
    for (let i = 0; i < N; i++){ if (g[i] === 0) terre++; else if (g[i] < 0) inconnu++; }
    if (terre > total || terre + inconnu < total) return false;
    for (let i = 0; i < N; i++){
      if (g[i] !== 0 || vu[i]) continue;
      const pile = [i]; vu[i] = 1; let taille = 0, num = 0, ouvert = false, nb = 0;
      while (pile.length){ const x = pile.pop(); taille++; if (clues[x]){ num = clues[x]; nb++; } for (const y of vo[x]){ if (g[y] === 0 && !vu[y]){ vu[y] = 1; pile.push(y); } else if (g[y] < 0) ouvert = true; } }
      if (nb > 1) return false; if (nb === 1 && taille > num) return false;
      if (!ouvert){ if (nb === 0 || taille !== num) return false; }
    }
    return true;
  }
  function merConnexe(){ let d = -1, nm = 0; for (let i = 0; i < N; i++) if (g[i] === 1){ nm++; if (d < 0) d = i; } if (d < 0) return false;
    const vu = new Uint8Array(N); const pile = [d]; vu[d] = 1; let k = 0; while (pile.length){ const x = pile.pop(); k++; for (const y of vo[x]) if (g[y] === 1 && !vu[y]){ vu[y] = 1; pile.push(y); } } return k === nm; }
  function dfs(p){
    if (abandon || sols.length >= limite) return;
    if (++vus > noeuds){ abandon = true; return; }
    while (p < N && g[p] >= 0) p++;
    if (p === N){ if (merConnexe()) sols.push(g.map(v => v)); return; }
    for (const v of [1, 0]){ g[p] = v; if (ok()) dfs(p + 1); g[p] = -1; if (abandon || sols.length >= limite) return; }
  }
  if (ok()) dfs(0);
  return {sols, abandon};
}

/* ---- générateur d'une solution : de la mer partout, des îles pour casser les carrés 2 × 2 ---- */
function solutionAleatoire(n, R){
  const N = n * n, vo = V(n), g = new Array(N).fill(1), ile = new Array(N).fill(-1); let nile = 0;
  const merConnexe = () => { let d = -1, nm = 0; for (let i = 0; i < N; i++) if (g[i] === 1){ nm++; if (d < 0) d = i; } if (d < 0) return false; const vu = new Uint8Array(N); const p = [d]; vu[d] = 1; let k = 0; while (p.length){ const x = p.pop(); k++; for (const y of vo[x]) if (g[y] === 1 && !vu[y]){ vu[y] = 1; p.push(y); } } return k === nm; };
  const taille = new Array(N).fill(0);
  const touche = (i, id) => vo[i].some(y => ile[y] >= 0 && ile[y] !== id);
  for (let essai = 0; essai < 400; essai++){
    let bloc = null; const bl = [];
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++){ const i = r * n + c; if (g[i] && g[i + 1] && g[i + n] && g[i + n + 1]) bl.push([i, i + 1, i + n, i + n + 1]); }
    if (!bl.length) return {g, ile, nile};
    bloc = bl[(R() * bl.length) | 0]; const cand = bloc.slice().sort(() => R() - .5);
    let fait = false;
    for (const i of cand){
      // rattacher à une île voisine (taille max 9) ou en créer une
      const iles = [...new Set(vo[i].filter(y => ile[y] >= 0).map(y => ile[y]))];
      if (iles.length > 1) continue;
      const id = iles.length ? iles[0] : nile; if (touche(i, id)) continue;
      if (iles.length && taille[id] >= 9 + ((R() * 2) | 0)) continue;
      g[i] = 0; ile[i] = id; if (!merConnexe()){ g[i] = 1; ile[i] = -1; continue; }
      if (!iles.length){ nile++; taille[id] = 0; } taille[id]++; fait = true; break;
    }
    if (!fait) return null;
  }
  return null;
}
function grille(n, R){
  const s = solutionAleatoire(n, R); if (!s) return null;
  const clues = new Array(n * n).fill(0), tailles = new Array(s.nile).fill(0); s.ile.forEach(id => { if (id >= 0) tailles[id]++; });
  for (let id = 0; id < s.nile; id++){ const cs = []; s.ile.forEach((x, i) => { if (x === id) cs.push(i); }); clues[cs[(R() * cs.length) | 0]] = tailles[id]; }
  const terre = s.g.filter(v => v === 0).length; if (terre < n * n * .25 || terre > n * n * .5) return null;
  return {clues, sol: s.g};
}
const enc = clues => clues.map(k => k ? (k < 10 ? String(k) : String.fromCharCode(87 + k)) : ".").join("");
const dec = s => [...s].map(ch => ch === "." ? 0 : parseInt(ch, 36));
const encSol = g => { let h = ""; for (let i = 0; i < g.length; i += 4){ let v = 0; for (let k = 0; k < 4; k++) v = v * 2 + (g[i + k] === 1 ? 1 : 0); h += v.toString(16); } return h; };
module.exports = {solutions, dec, enc};

if (require.main === module){
  const mode = process.argv[2];
  if (mode === "verifier"){
    const src = fs.readFileSync(OUT, "utf8"); const B = new Function(src.replace(/^[\s\S]*?window\.NURI_GRILLES\s*=/, "return ").replace(/;\s*$/, ""))();
    let mal = 0, tot = 0; for (const n of Object.keys(B)) for (const p of B[n]){ tot++; const r = solutions(+n, dec(p.c)); if (r.sols.length !== 1 || r.abandon){ mal++; console.log("KO", n, p.c); } }
    console.log(tot + " grilles, " + mal + " fautive(s)"); process.exit(mal ? 1 : 0);
  }
  const VISE = {4: 24, 5: 60, 7: 60, 9: 40}; const banque = {};
  for (const n of Object.keys(VISE).map(Number)){
    const R = rng(1000 + n), vu = new Set(), liste = []; const t0 = Date.now(); let essais = 0;
    while (liste.length < VISE[n] && essais < 60000 && Date.now() - t0 < 110000){
      essais++; const g = grille(n, R); if (!g) continue; const cle = enc(g.clues); if (vu.has(cle)) continue;
      const r = solutions(n, g.clues, 2, n >= 9 ? 150000 : 400000); if (r.abandon || r.sols.length !== 1) continue;
      vu.add(cle); liste.push({n, c: cle, s: encSol(g.sol)});
    }
    banque[n] = liste.map(({c, s}) => ({c, s})); console.log(n + "×" + n + " : " + liste.length + " grilles en " + essais + " essais, " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
  }
  fs.writeFileSync(OUT, "/* Banque de grilles de Nurikabe à solution unique, fabriquée par outils/nurikabe-generer.js (ne pas modifier à la main).\n   c = chiffres de chaque case (. = vide, 1-9, a = 10, b = 11…), s = solution en hexadécimal (1 = mer, 4 cases par caractère). */\nwindow.NURI_GRILLES = " + JSON.stringify(banque) + ";\n");
  console.log("écrit : " + OUT);
}
