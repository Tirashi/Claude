/* Allées et Venues : jeu de routes où les maisons ont des besoins.
   Scripts classiques, canvas 2D. Objet de test : window.Allees. */
(function(){
"use strict";
const W = 37, H = 21;          // grande grille horizontale ; la partie commence sur 14 × 8 cases et s'agrandit chaque jour jusqu'à tout couvrir (une demi-heure environ)
const DEP_W = 14, DEP_H = 8;
const DAY = 16;            // secondes de jeu par jour
const PATIENCE = 45;       // secondes avant qu'un habitant se fâche
const CAR_SPEED = 2.6;     // cases par seconde
const SERVICE = 2;         // secondes passées dans un commerce
const DEMI_M = .425;
// parking en épi (repère du commerce, +ly vers la porte) : places espacées de .6 case, la voiture entre de biais depuis le bord
const BAIE_PAS = .3, BAIE = [0, 1.0], APPROCHE = [.22, 1.42];
const baieX = (b, n) => (n - (b.cap - 1) / 2) * BAIE_PAS;
const angPorte = b => Math.atan2(-b.dx, b.dy);
// repère du commerce -> carte : (lx, ly) en cases, +ly tourné vers la porte
function loc2carte(b, lx, ly){ const t = angPorte(b), c = Math.cos(t), s = Math.sin(t); return [b.x + lx * c - ly * s, b.y + lx * s + ly * c]; }   // demi-côté du terrain d'une maison et d'un commerce (en cases)
const ACCEL = 4, DECEL = 7;           // cases par seconde et par seconde : les voitures accélèrent et freinent
const FILE_MAX = 4;        // voitures qui peuvent faire la queue devant un commerce (en plus de ses 2 places)
const NOMS_JOURS = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];

/* ---------- commerces ---------- */
const TYPES = {
  bread:  {n: "Pain",   c: ["#ff9f4a", "#c9692a"]},
  book:   {n: "Livres", c: ["#5aa9e6", "#2f6fae"]},
  flower: {n: "Fleurs", c: ["#ff7fb0", "#c24a7e"]},
  cafe:   {n: "Café",   c: ["#a9744f", "#6f4a30"]},
  panier: {n: "Marché", c: ["#7ccf74", "#3f9a47"]},
  soin:   {n: "Soins",  c: ["#ff6b6b", "#b83a3a"]}
};
const COMM = {bread: ["Une boulangerie", "Une boulangerie de plus"], book: ["Une librairie", "Une librairie de plus"], flower: ["Un fleuriste", "Un fleuriste de plus"],
  cafe: ["Un café", "Un café de plus"], panier: ["Un marché", "Un marché de plus"], soin: ["Un cabinet de soins", "Un cabinet de plus"]};
const ORDRE = ["bread", "book", "flower", "cafe", "panier", "soin"];

/* ---------- cartes ---------- */
// La Rivière : une petite rivière d'une case, à gauche du départ : elle n'apparaît qu'après plusieurs agrandissements
function genRiviere(){
  const e = new Uint8Array(W * H); let prev = null;
  for (let y = 0; y < H; y++){
    const x = Math.round(7.5 + 1.3 * Math.sin(y / 4.2 + .6));
    if (prev !== null && prev !== x) for (let k = Math.min(prev, x); k <= Math.max(prev, x); k++) e[y * W + k] = 1;
    e[y * W + x] = 1; prev = x;
  }
  return e;
}
// Le Lac : un grand lac à l'est, un étang au nord-ouest et une mare au sud
function genLac(){
  const e = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (((x - 29.5) / 4.6) ** 2 + ((y - 9) / 3.8) ** 2 < 1 || ((x - 6) / 2.6) ** 2 + ((y - 4) / 2.2) ** 2 < 1 || ((x - 16) / 3.2) ** 2 + ((y - 18.2) / 1.7) ** 2 < 1) e[y * W + x] = 1;
  return e;
}
// Les Îles : deux rivières qui se croisent, quatre rives à relier
function genIles(){
  const e = new Uint8Array(W * H);
  for (let y = 0; y < H; y++){ const x = Math.round(24 + 1.2 * Math.sin(y / 3)); e[y * W + x] = 1; e[y * W + x + 1] = 1; }
  for (let x = 0; x < W; x++){ const y = Math.round(15 + .9 * Math.sin(x / 4)); e[y * W + x] = 1; }
  return e;
}
const CARTES = [
  {id: "riviere", nom: "La Rivière", sous: "Une petite rivière attend plus loin.", graine: 11, gen: genRiviere, depart: {x0: 12, y0: 6}},
  {id: "lac", nom: "Le Lac", sous: "Un grand lac au milieu.", graine: 23, gen: genLac},
  {id: "iles", nom: "Les Îles", sous: "Quatre rives à relier.", graine: 37, gen: genIles}
];
function retourner(e, h, v){
  const o = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o[y * W + x] = e[(v ? H - 1 - y : y) * W + (h ? W - 1 - x : x)];
  return o;
}
const SEUILS_ETOILES = [3, 6, 10];             // semaines terminées pour 1, 2, 3 étoiles
const DEBLOCAGE = {riviere: 0, lac: 2, iles: 5}; // étoiles totales demandées

/* ---------- utilitaires ---------- */
const $ = id => document.getElementById(id);
const idx = (x, y) => y * W + x;
function rng(seed){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const dayNum = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function lire(k, def){ try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch(e){ return def; } }
function ecrire(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
const etoilesPour = sem => SEUILS_ETOILES.filter(s => sem >= s).length;

/* ---------- état ---------- */
let S = null;            // partie en cours
let outil = "route";
let aideVue = lire("allees.aide", false);
let cs = 40, ox = 0, oy = 0, dpr = 1, TH = null;
const cv = $("cv");
let ctx = cv.getContext("2d");   // let : la surface des routes se dessine parfois sur un calque (surfaceRoutes)

/* ---------- thèmes ---------- */
const THEMES = {
  clair: {ground: "#fbf3e4", blob: "#e6f0d2", water: "#bfe6ee", bank: "#e9f6f8", road: "#ffffff", edge: "#e9dfc8", bld: "#b39a70", zone: "#d9cbb0", sh: "#f0e6d0", ink: "#6b4a2f",
    shadow: "rgba(107,74,47,.14)", house: ["#fff8ea", "#dcc79c"], bubble: "#ffffff", ring: "#6b4a2f", pont: "#8a6a4a", arbre: ["#8fbb77", "#b0d391"]},
  sombre: {ground: "#1f2433", blob: "#262c40", water: "#2c6f8f", bank: "#2a3550", road: "#eef1f8", edge: "#3d4768", bld: "#10131f", zone: "#4d5a7c", sh: "#cfd5e6", ink: "#e9eefb",
    shadow: "rgba(0,0,0,.28)", house: ["#f4ead8", "#b9a47c"], bubble: "#ffffff", ring: "#e9eefb", pont: "#9db4d8", arbre: ["#2f4d40", "#3f6352"]}
};
function appliquerTheme(){ TH = document.documentElement.classList.contains("sombre") ? THEMES.sombre : THEMES.clair;
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = TH.ground; }
function reglerTheme(t){
  ecrire("allees.theme", t);
  const sombre = t === "sombre" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("sombre", sombre);
  document.querySelectorAll("#seg-theme button").forEach(b => b.classList.toggle("on", b.dataset.t === t));
  appliquerTheme();
}

/* ---------- icônes (canvas, aussi servies au DOM en images) ---------- */
function rr(c, x, y, w, h, r){ const [a, b, d, e] = Array.isArray(r) ? r : [r, r, r, r];   // r : un rayon, ou [haut gauche, haut droite, bas droite, bas gauche]
  c.beginPath(); c.moveTo(x + a, y); c.arcTo(x + w, y, x + w, y + h, b); c.arcTo(x + w, y + h, x, y + h, d); c.arcTo(x, y + h, x, y, e); c.arcTo(x, y, x + w, y, a); c.closePath(); }
function dessinerIcone(c, type, x, y, s, fg, bg){
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = fg; c.strokeStyle = fg; c.lineCap = "round"; c.lineJoin = "round";
  if (type === "bread"){
    c.save(); c.rotate(-35 * Math.PI / 180); rr(c, -11, -4.5, 22, 9, 4.5); c.fill();
    c.strokeStyle = bg; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-4, -2); c.lineTo(0, 3); c.moveTo(1, -2); c.lineTo(5, 3); c.moveTo(-6, 2); c.lineTo(-3, 4.5); c.stroke(); c.restore();
  } else if (type === "book"){
    c.beginPath(); c.moveTo(-11, -7); c.lineTo(-2, -7); c.arcTo(0, -7, 0, -5, 2); c.lineTo(0, 7); c.arcTo(0, 7, -2, 5, 2); c.lineTo(-11, 5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(11, -7); c.lineTo(2, -7); c.arcTo(0, -7, 0, -5, 2); c.lineTo(0, 7); c.arcTo(0, 7, 2, 5, 2); c.lineTo(11, 5); c.closePath(); c.fill();
  } else if (type === "flower"){
    for (let a = 0; a < 5; a++){ const an = a * 72 * Math.PI / 180; c.beginPath(); c.arc(6 * Math.cos(an), 6 * Math.sin(an), 4.4, 0, 7); c.fill(); }
    c.fillStyle = bg; c.beginPath(); c.arc(0, 0, 3.2, 0, 7); c.fill();
  } else if (type === "cafe"){
    c.beginPath(); c.moveTo(-9, -5); c.lineTo(4, -5); c.lineTo(4, 3); c.arc(-1, 3, 5, 0, Math.PI); c.lineTo(-6, 8); c.arc(-6, 3, 3, Math.PI / 2, Math.PI); c.lineTo(-9, 3); c.closePath(); c.fill();
    c.lineWidth = 2.2; c.beginPath(); c.moveTo(4, -2); c.lineTo(6.5, -2); c.arc(6.5, 1, 3, -Math.PI / 2, Math.PI / 2); c.lineTo(4, 4); c.stroke();
  } else if (type === "panier"){
    c.beginPath(); c.moveTo(-10, -2); c.lineTo(10, -2); c.lineTo(8, 9); c.lineTo(-8, 9); c.closePath(); c.fill();
    c.lineWidth = 2.2; c.beginPath(); c.moveTo(-6, -2); c.lineTo(-2, -9); c.moveTo(6, -2); c.lineTo(2, -9); c.stroke();
  } else if (type === "soin"){
    c.beginPath(); c.moveTo(-3.5, -10); c.lineTo(3.5, -10); c.lineTo(3.5, -3.5); c.lineTo(10, -3.5); c.lineTo(10, 3.5); c.lineTo(3.5, 3.5); c.lineTo(3.5, 10); c.lineTo(-3.5, 10); c.lineTo(-3.5, 3.5); c.lineTo(-10, 3.5); c.lineTo(-10, -3.5); c.lineTo(-3.5, -3.5); c.closePath(); c.fill();
  } else if (type === "ok"){
    c.lineWidth = 3.4; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-2, 4); c.lineTo(6, -5); c.stroke();
  }
  c.restore();
}
const cacheIcones = {};
function urlIcone(type, taille, fg){
  const k = type + taille + fg; if (cacheIcones[k]) return cacheIcones[k];
  const c = document.createElement("canvas"); c.width = c.height = taille * 2; const g = c.getContext("2d");
  dessinerIcone(g, type, taille, taille, taille / 14, fg, TYPES[type] ? TYPES[type].c[0] : "#fff");
  return cacheIcones[k] = c.toDataURL();
}

/* ---------- création d'une partie ---------- */
function modeleAleatoire(r){
  const gen = [genRiviere, genLac, genIles][Math.floor(r() * 3)];
  return retourner(gen(), r() < .5, r() < .5);
}
const DEPART = {x0: 12, y0: 6, x1: 12 + DEP_W, y1: 6 + DEP_H};   // le morceau ouvert au début : 14 × 8 cases (déplacé selon la carte)
// terre d'un seul tenant : étiquette de chaque case de terre, taille de sa composante (sur toute la grille ou dans une zone)
function composantes(eau, z){
  const comp = new Int16Array(W * H).fill(-1), tailles = [];
  const dedans = (x, y) => x >= 0 && y >= 0 && x < W && y < H && (!z || (x >= z.x0 && x < z.x1 && y >= z.y0 && y < z.y1));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const i = y * W + x; if (!dedans(x, y) || eau[i] || comp[i] >= 0) continue;
    const id = tailles.length, q = [i]; comp[i] = id;
    for (let h = 0; h < q.length; h++){ const c = q[h], cx0 = c % W, cy0 = (c / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = cx0 + dx, ny = cy0 + dy, j = ny * W + nx; if (dedans(nx, ny) && !eau[j] && comp[j] < 0){ comp[j] = id; q.push(j); } } }
    tailles.push(q.length);
  }
  return {comp, tailles};
}
// le morceau de départ : beaucoup de terre d'un seul tenant (de quoi poser six bâtiments sans pont), un peu d'eau pour le décor, près du centre
function choisirDepart(eau){
  const cands = [];
  for (let y0 = 0; y0 + DEP_H <= H; y0++) for (let x0 = 0; x0 + DEP_W <= W; x0++){
    const z = {x0, y0, x1: x0 + DEP_W, y1: y0 + DEP_H}, c = composantes(eau, z);
    const grand = Math.max(0, ...c.tailles); let eaux = 0;
    for (let y = z.y0; y < z.y1; y++) for (let x = z.x0; x < z.x1; x++) if (eau[y * W + x]) eaux++;
    if (grand < 72) continue;
    cands.push({z, eaux, sc: grand - (Math.abs(x0 + DEP_W / 2 - W / 2) + Math.abs(y0 + DEP_H / 2 - H / 2)) * .6});
  }
  const avecEau = cands.filter(c => c.eaux >= 5 && c.eaux <= 24), liste = avecEau.length ? avecEau : cands;
  liste.sort((p, q) => q.sc - p.sc);
  return liste.length ? liste[0].z : Object.assign({}, DEPART);
}
const ouvert = (x, y) => !!S && x >= S.ouv.x0 && x < S.ouv.x1 && y >= S.ouv.y0 && y < S.ouv.y1;
function nouvellePartie(carteId, jour, graineAlea){
  const alea = carteId === "alea", carte = (carteId === "jour" || alea) ? null : CARTES.find(c => c.id === carteId);
  const graine = alea ? (graineAlea || (Date.now() % 1000000007) || 1) : jour ? jour : carte.graine;
  const rSpawn = rng(graine * 7 + 1), rMisc = rng(graine * 13 + 5), rCartes = rng(graine * 17 + 9);
  const eau = (jour || alea) ? modeleAleatoire(rng(graine)) : carte.gen();
  const blobs = []; const rb = rng(graine * 3 + 2);
  for (let i = 0; i < 34; i++) blobs.push([rb() * W, rb() * H, 1.6 + rb() * 2.8]);
  // bosquets : des arbres en grappes sur la terre ; une route ou un bâtiment posé dessus les efface
  const arbres = [];
  for (let g = 0; g < 16; g++){ const gx = rb() * W, gy = rb() * H, gr = .9 + rb() * 1.4, n = 8 + Math.floor(rb() * 10);
    for (let i = 0; i < n; i++){ const a = rb() * 6.283, d = Math.sqrt(rb()) * gr, x = gx + Math.cos(a) * d, y = gy + Math.sin(a) * d * .8;
      const cx0 = Math.floor(x), cy0 = Math.floor(y); if (!dans(cx0, cy0) || eau[idx(cx0, cy0)]) continue;
      arbres.push({x, y, r: .17 + rb() * .1, i: idx(cx0, cy0), s: 1}); } }
  arbres.sort((a, b) => a.y - b.y);
  const depart = carte && carte.depart ? {x0: carte.depart.x0, y0: carte.depart.y0, x1: carte.depart.x0 + DEP_W, y1: carte.depart.y0 + DEP_H} : choisirDepart(eau), cg = composantes(eau);
  S = {carteId, jour: jour || 0, alea, graine, nom: alea ? "Carte aléatoire" : jour ? "Carte du jour" : carte.nom, eau, blobs, arbres, route: new Uint8Array(W * H), lien: new Uint8Array(W * H), zones: [], slots: [], fx: [], equip: new Uint8Array(W * H), feux: 0, ronds: 0, typeEquip: 1, viaduc: new Map(), viaducs: [], autoroutes: 0, grilleA: 0, touchees: new Set(), nPose: 0, bat: new Array(W * H).fill(null),
    maisons: [], commerces: [], voitures: [], t: 0, jourT: 0, nJour: 0, semaine: 1, bonheur: 100, contents: 0, routes: 50, ponts: 6, ouv: Object.assign({}, depart), cam: Object.assign({}, depart), compTaille: cg.comp.map(c => c < 0 ? 0 : cg.tailles[c]), initial: true,
    debloques: ["bread", "book", "flower"], vitesse: 1, fini: false, pause: false, attente: false, rSpawn, rMisc, rCartes, premiereRoute: false, flashes: [], occ: new Uint8Array(W * H), chaud: new Float32Array(W * H), alerteTrafic: false, enAttente: [], ouvAt: new Float64Array(W * H).fill(-1e9), reserve: new Uint8Array(W * H), libreAt: new Float64Array(W * H), occD: new Uint8Array(W * H * 4)};
  // les premiers bâtiments sont tous sur la plus grande terre du morceau de départ : jouable sans pont
  const cz = composantes(eau, S.ouv); let gid = 0; cz.tailles.forEach((t, i) => { if (t > cz.tailles[gid]) gid = i; });
  S.terreDepart = new Set(); cz.comp.forEach((c, i) => { if (c === gid) S.terreDepart.add(i); });
  for (const t of ["bread", "book", "flower"]) ajouterCommerce(t, 3);
  for (let i = 0; i < 3; i++) ajouterMaison(3);
  S.initial = false;
  if (jour) ecrire("allees.jourRun", {day: jour, semaines: 0, contents: 0, fini: false});
  return S;
}

/* ---------- placement des bâtiments ---------- */
// rectangle occupé par un bâtiment (une case pour une maison, 3 × 2 pour un commerce) et écarts entre rectangles
const rectDe = b => b.r || {x0: b.x, y0: b.y, x1: b.x, y1: b.y};
const ecart = (a, b) => Math.max(a.x0 - b.x1, b.x0 - a.x1, a.y0 - b.y1, b.y0 - a.y1);                       // 1 = côte à côte
const ecartM = (a, b) => Math.max(0, a.x0 - b.x1, b.x0 - a.x1) + Math.max(0, a.y0 - b.y1, b.y0 - a.y1);       // distance « à pied »
function voisinsLibres(x, y, sauf){
  let n = 0;
  for (const [dx, dy] of VOIS){ const a = x + dx, b = y + dy; if (!dans(a, b) || S.bat[idx(a, b)]) continue;
    if (sauf && (sauf instanceof Set ? sauf.has(idx(a, b)) : sauf[0] === a && sauf[1] === b)) continue; n++; }
  return n;
}
// une maison garde au moins deux cases voisines sans bâtiment (pour y poser des routes), et ne bouche pas celles des maisons voisines
function emplacementOk(x, y){
  if (voisinsLibres(x, y) < 2) return false;
  for (const [dx, dy] of VOIS){ const a = x + dx, b = y + dy; if (!dans(a, b)) continue; const o = S.bat[idx(a, b)]; if (o && o.k === "maison" && voisinsLibres(a, b, [x, y]) < 2) return false; }
  return true;
}
// chaque bâtiment a UNE porte (une case voisine) : seule une route sur cette case le relie
const porteLibre = (a, b) => dans(a, b) && ouvert(a, b) && !S.eau[idx(a, b)] && !S.bat[idx(a, b)] && !S.reserve[idx(a, b)];
function portesPossibles(x, y){
  const l = [];
  for (const [dx, dy] of VOIS) if (porteLibre(x + dx, y + dy)) l.push([dx, dy]);
  return l;
}
function poserPorte(b, choix){
  const l = portesPossibles(b.x, b.y), c = choix || l[Math.floor(S.rSpawn() * l.length)] || [0, 1];
  b.dx = c[0]; b.dy = c[1]; b.px = b.x + b.dx; b.py = b.y + b.dy; S.reserve[idx(b.px, b.py)] = 1;
}
// une case où l'on peut bâtir
function caseLibre(x, y){
  if (!dans(x, y) || !ouvert(x, y)) return false;
  const i = idx(x, y);
  if (S.eau[i] || S.bat[i] || S.route[i] || S.reserve[i] || S.libreAt[i] > S.t) return false;
  return S.initial ? S.terreDepart.has(i) : S.compTaille[i] >= 8;   // au début sur la grande terre ; ensuite jamais sur un îlot minuscule
}
// la place d'un bâtiment est assez loin des autres (ecart >= minD), et assez près d'au moins un (maxD, distance à pied)
function espaceOk(r, minD, maxD, sauf){
  let proche = !maxD || !(S.maisons.length + S.commerces.length);
  for (const o of S.maisons.concat(S.commerces, S.slots)){
    if (o === sauf) continue;
    const ro = rectDe(o), e = ecart(r, ro), min = (o.k === "maison" && r.x0 === r.x1 && r.y0 === r.y1) ? minD : minD - 1;   // un commerce peut être un peu plus près
    if (e < min) return false;
    if (!proche && ecartM(r, ro) <= maxD) proche = true;
  }
  return proche;
}
// accès : une porte doit toucher la grande zone libre (cases ouvertes sans bâtiment ni porte, l'eau comprise : ponts) ;
// un nouveau bâtiment ne doit enfermer aucune porte (ni la sienne) : sinon on ne pourrait l'atteindre qu'en roulant sur la porte d'un autre
function portesDe(){ const l = []; for (const b of S.maisons.concat(S.commerces)) l.push(idx(b.px, b.py)); for (const s of S.slots) l.push(idx(s.porte[0], s.porte[1])); return l; }
function portesEnfermees(bloc, portes){
  const ban = new Set(bloc.map(([x, y]) => idx(x, y))); for (const [x, y] of portes) ban.add(idx(x, y));
  const comp = new Int32Array(W * H).fill(-1); let best = -1, bestN = 0, nc = 0;
  for (let s = 0; s < W * H; s++){
    if (comp[s] >= 0 || ban.has(s) || S.bat[s] || S.reserve[s] || !ouvert(s % W, (s / W) | 0)) continue;
    const q = [s]; comp[s] = nc;
    for (let h = 0; h < q.length; h++){ const i = q[h], x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of VOIS){ const a = x + dx, b = y + dy; if (!dans(a, b) || !ouvert(a, b)) continue; const n = idx(a, b); if (comp[n] >= 0 || ban.has(n) || S.bat[n] || S.reserve[n]) continue; comp[n] = nc; q.push(n); } }
    if (q.length > bestN){ bestN = q.length; best = nc; } nc++;
  }
  const res = new Set();
  for (const i of portesDe().concat(portes.map(([x, y]) => idx(x, y)))){ const x = i % W, y = (i / W) | 0;
    if (!VOIS.some(([dx, dy]) => dans(x + dx, y + dy) && comp[idx(x + dx, y + dy)] === best)) res.add(i); }
  return res;
}
// vrai si le bâtiment (cases bloc, portes) n'enferme aucune porte de plus qu'avant
function accesOk(bloc, portes, avant){ for (const i of portesEnfermees(bloc, portes)) if (!avant.has(i)) return false; return true; }
const melanger = l => { for (let i = l.length - 1; i > 0; i--){ const k = Math.floor(S.rSpawn() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
function cellulesLibres(minD, maxD){
  const res = [];
  for (let y = S.ouv.y0; y < S.ouv.y1; y++) for (let x = S.ouv.x0; x < S.ouv.x1; x++){
    if (!caseLibre(x, y) || !emplacementOk(x, y) || !portesPossibles(x, y).length) continue;
    if (!espaceOk({x0: x, y0: y, x1: x, y1: y}, minD, maxD)) continue;
    res.push([x, y]);
  }
  return res;
}
// une case et sa porte, choisies au hasard parmi celles qui n'enferment personne
function choisirCellule(minD, maxD){
  const avant = portesEnfermees([], []);
  for (const [a, b] of [[minD, maxD], [minD, 0], [2, 0]]){
    let essais = 0;
    for (const [x, y] of melanger(cellulesLibres(a, b))){
      for (const [dx, dy] of melanger(portesPossibles(x, y))) if (accesOk([[x, y]], [[x + dx, y + dy]], avant)) return [x, y, dx, dy];
      if (++essais > 80) break;
    }
  }
  return null;
}
/* ---------- commerces de 3 × 2 cases : bâtiment de 2 × 2, parking de 2 × 1 du côté de la porte ---------- */
const DIRS_PORTE = [[0, 1], [0, -1], [1, 0], [-1, 0]];
// l'empreinte d'un commerce dont le coin haut-gauche est (x0, y0) et la porte du côté (dx, dy)
function empreinte(x0, y0, dx, dy){
  const vert = dy !== 0, r = vert ? {x0, y0, x1: x0 + 1, y1: y0 + 2} : {x0, y0, x1: x0 + 2, y1: y0 + 1};
  const cells = []; for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) cells.push([x, y]);
  const portes = vert ? [[x0, dy > 0 ? y0 + 3 : y0 - 1], [x0 + 1, dy > 0 ? y0 + 3 : y0 - 1]] : [[dx > 0 ? x0 + 3 : x0 - 1, y0], [dx > 0 ? x0 + 3 : x0 - 1, y0 + 1]];
  return {r, cells, dx, dy, cx: (r.x0 + r.x1) / 2, cy: (r.y0 + r.y1) / 2, portes};
}
function empreinteOk(e, minD, maxD){
  const dedans = new Set(e.cells.map(([x, y]) => idx(x, y)));
  for (const [x, y] of e.cells){
    if (!caseLibre(x, y)) return false;
    for (const [dx, dy] of VOIS){ const a = x + dx, b = y + dy; if (!dans(a, b)) continue; const o = S.bat[idx(a, b)]; if (o && o.k === "maison" && voisinsLibres(o.x, o.y, dedans) < 2) return false; }
  }
  if (!e.portes.some(([a, b]) => porteLibre(a, b))) return false;
  return espaceOk(e.r, minD, maxD);
}
function empreintesLibres(minD, maxD){
  const res = [];
  for (let y = S.ouv.y0; y < S.ouv.y1; y++) for (let x = S.ouv.x0; x < S.ouv.x1; x++) for (const [dx, dy] of DIRS_PORTE){
    const e = empreinte(x, y, dx, dy); if (empreinteOk(e, minD, maxD)) res.push(e);
  }
  return res;
}
function choisirEmpreinte(minD, maxD){
  const avant = portesEnfermees([], []);
  for (const [a, b] of [[minD, maxD], [minD, 0], [2, 0]]){
    let essais = 0;
    for (const e of melanger(empreintesLibres(a, b))){
      for (const p of melanger(e.portes.filter(([x, y]) => porteLibre(x, y)))) if (accesOk(e.cells, [p], avant)){ e.porte = p; return e; }
      if (++essais > 60) break;
    }
  }
  return null;
}
function fabriquerCommerce(type, e, porte){
  const ps = e.portes.filter(([a, b]) => porteLibre(a, b)), p = porte || ps[Math.floor(S.rSpawn() * ps.length)] || e.portes[0];
  const b = {k: "commerce", type, x: e.cx, y: e.cy, r: e.r, cells: e.cells, dx: e.dx, dy: e.dy, px: p[0], py: p[1], cap: 2, enService: 0, baies: [null, null], charge: 0, servis: 0, ne: S.t};
  const t = angPorte(b); b.pl = Math.round(((b.px - b.x) * Math.cos(t) + (b.py - b.y) * Math.sin(t)) * 2) / 2;   // la porte est en face d'une des deux places : à gauche ou à droite
  for (const [x, y] of e.cells) S.bat[idx(x, y)] = b;
  S.reserve[idx(b.px, b.py)] = 1; S.commerces.push(b); return b;
}
// le bord du terrain d'un commerce, juste devant sa porte : là où les voitures entrent et sortent
const bordCommerce = c => loc2carte(c, c.pl, 1.5);
function ajouterCommerce(type, minD){
  const e = choisirEmpreinte(minD || 3, 7); if (!e) return null;
  const b = fabriquerCommerce(type, e, e.porte);
  if (!S.initial){ nuage(b.x, b.y); Fx.apparition(); } return b;
}
// un besoin à l'apparition ; des maisons à deux besoins viennent à partir de la semaine 2, rarement trois dès la semaine 5
/* ---------- zone de commerce double : deux commerces différents côte à côte, le second arrive un ou deux jours après ---------- */
function ajouterZoneDouble(typeA, typeB){
  const l = [];
  for (let y = S.ouv.y0; y < S.ouv.y1; y++) for (let x = S.ouv.x0; x < S.ouv.x1; x++) for (const [dx, dy] of DIRS_PORTE){
    const ea = empreinte(x, y, dx, dy), eb = dy !== 0 ? empreinte(x + 2, y, dx, dy) : empreinte(x, y + 2, dx, dy);
    if (!empreinteOk(ea, 3, 8) || !empreinteOk(eb, 3, 8)) continue;
    l.push([ea, eb]);
  }
  const avant = portesEnfermees([], []); let ch = null, essais = 0;
  for (const [ea, eb] of melanger(l)){
    for (const pa of ea.portes.filter(([x, y]) => porteLibre(x, y))) for (const pb of eb.portes.filter(([x, y]) => porteLibre(x, y)))
      if (!ch && (pa[0] !== pb[0] || pa[1] !== pb[1]) && accesOk(ea.cells.concat(eb.cells), [pa, pb], avant)) ch = [ea, eb, pa, pb];
    if (ch || ++essais > 40) break;
  }
  if (!ch) return null;
  const [ea, eb, pa, porteB] = ch;
  const a = fabriquerCommerce(typeA, ea, pa);
  const slot = {k: "slot", x: eb.cx, y: eb.cy, r: eb.r, cells: eb.cells, emp: eb, porte: porteB, px: -9, py: -9};
  S.slots.push(slot); for (const [x, y] of eb.cells) S.bat[idx(x, y)] = slot; S.reserve[idx(porteB[0], porteB[1])] = 1;
  const z = {a, slot, typeB, jour: S.nJour + 1 + Math.floor(S.rSpawn() * 2), b: null}; a.zone = z; S.zones.push(z);
  nuage(a.x, a.y); Fx.apparition(); return z;
}
// le second commerce de la zone arrive un ou deux jours après le premier
function arriveeSecond(z){
  const s = z.slot; S.slots.splice(S.slots.indexOf(s), 1);
  for (const [x, y] of s.cells) S.bat[idx(x, y)] = null; S.reserve[idx(s.porte[0], s.porte[1])] = 0;
  const b = fabriquerCommerce(z.typeB, s.emp, s.porte); b.zone = z; z.b = b; nuage(b.x, b.y); Fx.apparition(); toast("Le second commerce arrive : " + TYPES[z.typeB].n);
}
/* ---------- fin de partie : quand il n'y a plus de place, le village se densifie ---------- */
// un commerce de plus quand il n'y a plus de place : le plus chargé du type gagne une place de parking (3 au plus, hors zones doubles)
function agrandirCommerce(type){
  const l = S.commerces.filter(c => c.type === type && c.cap < 3 && !c.zone).sort((a, b) => (b.charge + b.servis * .01) - (a.charge + a.servis * .01));
  if (!l.length) return false;
  const c = l[0]; c.cap++; c.baies.push(null); c.ne = S.t; nuage(c.x, c.y); Fx.apparition();
  toast(TYPES[type].n + " : le commerce s'agrandit (" + c.cap + " places)"); return true;
}
// un nouveau type de commerce sans place : un commerce en double et inoccupé se reconvertit
function reconvertir(type){
  const l = S.commerces.filter(c => !c.zone && c.charge === 0 && c.enService === 0 && S.commerces.filter(d => d.type === c.type).length >= 2).sort((a, b) => a.servis - b.servis);
  if (!l.length) return false;
  const c = l[0], avant = c.type; c.type = type; c.servis = 0; c.ne = S.t; nuage(c.x, c.y); Fx.apparition();
  toast(TYPES[avant].n + " devient " + TYPES[type].n.toLowerCase() + " : plus de place pour un nouveau commerce"); return true;
}
// une maison de plus quand il n'y a plus de place : une maison existante a un nouveau besoin (4 au plus)
function densifier(){
  const types = S.debloques.filter(t => S.commerces.some(c => c.type === t));
  const cands = S.maisons.filter(m => m.besoins.length < 4 && types.some(t => !m.besoins.some(b => b.type === t))).sort((a, b) => a.besoins.length - b.besoins.length);
  if (!cands.length) return false;
  const m = cands[Math.floor(S.rMisc() * Math.min(cands.length, 4))], libres = types.filter(t => !m.besoins.some(b => b.type === t));
  const t = libres[Math.floor(S.rMisc() * libres.length)];
  m.besoins.push({type: t, etat: "attend", cd: 0, attente: 0, essai: 0, ok: 0, libre: true}); m.ne = S.t;
  fxAjouter({k: "ring", x: m.x, y: m.y, r: .9, col: "#f2b134", dur: .6}); Fx.apparition();
  toast("Le quartier se densifie : une maison veut aussi " + TYPES[t].n.toLowerCase()); return true;
}
function nbBesoins(){ const w = S.semaine, r = S.rSpawn(); return w < 2 ? 1 : w < 5 ? (r < .3 + .05 * w ? 2 : 1) : (r < .15 ? 3 : r < .5 ? 2 : 1); }
function ajouterMaison(minD){
  const c = choisirCellule(minD || 3, 6); if (!c) return null;
  const n = nbBesoins(), types = S.debloques.filter(t => S.commerces.some(c => c.type === t)), besoins = [];
  if (!types.length) types.push("bread");
  while (besoins.length < n && types.length){ const t = types.splice(Math.floor(S.rSpawn() * types.length), 1)[0]; const premier = besoins.length === 0; besoins.push({type: t, etat: premier ? "attend" : "repos", cd: 4 + S.rMisc() * 8, attente: 0, essai: 0, ok: 0, libre: true}); }   // le premier besoin est visible dès l'arrivée
  const b = {k: "maison", x: c[0], y: c[1], besoins, ne: S.t};
  S.maisons.push(b); S.bat[idx(b.x, b.y)] = b; poserPorte(b, [c[2], c[3]]); if (!S.initial){ nuage(b.x, b.y); Fx.apparition(); } return b;
}

/* ---------- routes ---------- */
const VOIS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// huit directions : les quatre premières sont les côtés, les quatre suivantes les diagonales (k ^ 1 = la direction opposée)
const DIRS = VOIS.concat([[1, 1], [-1, -1], [-1, 1], [1, -1]]);
const VIT_AUTO = 2.2;
const TAILLE_M = [1, 1, 1.1, 1.18, 1.24];   // une maison à plusieurs besoins est plus grande
const FEU_T = 4;   // secondes de vert par axe
// état du feu pour un axe : "v" vert, "o" orange (on passe encore), "r" rouge ; 0,6 s de rouge partout au changement
function etatFeu(axeH){
  const t = S.t % (2 * FEU_T), actif = (t < FEU_T) === axeH, tp = t % FEU_T;
  if (!actif || tp < .6) return "r";
  return tp >= FEU_T - .8 ? "o" : "v";
}   // vitesse relative des voitures sur une autoroute
const kDir = (dx, dy) => DIRS.findIndex(d => d[0] === dx && d[1] === dy);
const dans = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
function poser(x, y){
  if (!dans(x, y) || !ouvert(x, y)) return true;
  const i = idx(x, y);
  if (S.bat[i] || S.route[i]) return true;
  if (S.eau[i]){ if (S.ponts <= 0){ toast("Plus de ponts !"); return false; } S.ponts--; }
  else { if (S.routes <= 0){ toast("Plus de routes !"); return false; } S.routes--; }
  S.route[i] = 1; S.premiereRoute = true; S.nPose++;
  fxAjouter({k: "ring", x, y, r: .42, dur: .35}); if (S.reserve[i]) S.touchees.add(i);
  return true;
}
function effacer(x, y){
  if (!dans(x, y) || !ouvert(x, y)) return;
  const i = idx(x, y);
  if (!S.route[i]) return;
  S.route[i] = 0; S.libreAt[i] = S.t + DAY * 1.5; if (S.eau[i]) S.ponts++; else S.routes++;   // pas de commerce sur la case qu'on vient de libérer
  if (S.equip[i]){ if (S.equip[i] === 1) S.feux++; else S.ronds++; S.equip[i] = 0; }
  fxAjouter({k: "ring", x, y, r: .3, dur: .3, col: "#ef6f6c"});
  // ses liens disparaissent avec elle
  S.lien[i] = 0; DIRS.forEach(([dx, dy], k) => { const a = x + dx, b = y + dy; if (dans(a, b)) S.lien[idx(a, b)] &= ~(1 << (k ^ 1)); });
  retirerViaducs(i);
}
// une autoroute disparaît avec l'une de ses deux extrémités, et se rend
function retirerViaducs(i){
  const reste = S.viaducs.filter(v => v.i !== i && v.j !== i);
  if (reste.length === S.viaducs.length) return;
  S.autoroutes += S.viaducs.length - reste.length; S.viaducs = reste; S.viaduc = new Map();
  for (const v of reste){ S.viaduc.set(v.i, (S.viaduc.get(v.i) || []).concat([{to: v.j, len: v.len}])); S.viaduc.set(v.j, (S.viaduc.get(v.j) || []).concat([{to: v.i, len: v.len}])); }
}
const viaducExiste = (i, j) => (S.viaduc.get(i) || []).some(e => e.to === j);
// deux cases de route ne sont reliées que si on a tracé de l'une à l'autre (deux routes parallèles côte à côte restent séparées)
const liee = (i, k) => (S.lien[i] & (1 << k)) !== 0;
function lier(x0, y0, x1, y1){
  if (!dans(x0, y0) || !dans(x1, y1) || !S.route[idx(x0, y0)] || !S.route[idx(x1, y1)]) return;
  const k = kDir(x1 - x0, y1 - y0); if (k < 0) return;
  S.lien[idx(x0, y0)] |= 1 << k; S.lien[idx(x1, y1)] |= 1 << (k ^ 1);
}
// une diagonale ne longe pas un bâtiment (ses coins) et ne croise pas une autre diagonale sans carrefour
function diagonalePossible(x, y, sx, sy){
  const a = x + sx, b = y + sy; if (!dans(a, b)) return false;
  if (S.bat[idx(a, y)] || S.bat[idx(x, b)]) return false;
  const k = kDir(-sx, sy); if (liee(idx(a, y), k)) return false;
  return true;
}
function tracer(x0, y0, x1, y1, fn, lie){
  let x = x0, y = y0;
  if (fn(x, y) === false) return false;
  while (x !== x1 || y !== y1){
    const px = x, py = y, ax = Math.abs(x1 - x), ay = Math.abs(y1 - y);
    if (ax && ay && Math.min(ax, ay) * 2 >= Math.max(ax, ay) && diagonalePossible(x, y, Math.sign(x1 - x), Math.sign(y1 - y))){ x += Math.sign(x1 - x); y += Math.sign(y1 - y); }   // le doigt va en biais : route en diagonale
    else if (ax >= ay) x += Math.sign(x1 - x); else y += Math.sign(y1 - y);
    if (fn(x, y) === false) return false;
    if (lie) lier(px, py, x, y);
  }
  return true;
}

/* ---------- effets visuels (le hasard visuel n'utilise pas les flux de la partie) ---------- */
function fxAjouter(o){ if (S.fx.length < 90) S.fx.push(Object.assign({t: 0, dur: .6}, o)); }
function etincelles(x, y, col, n){ for (let i = 0; i < n; i++) fxAjouter({k: "etin", x, y, a: Math.random() * 6.28, v: .5 + Math.random() * .6, col, dur: .55 + Math.random() * .25}); }
function nuage(x, y){   // trois ondes qui s'élargissent l'une après l'autre, puis un peu de poussière
  [0, .18, .36].forEach((d, i) => fxAjouter({k: "ring", x, y, r: 1.5 + i * .5, col: "#f2b134", t: -d, dur: .9}));
  for (let i = 0; i < 7; i++) fxAjouter({k: "nuage", x, y, a: Math.random() * 6.28, v: .25 + Math.random() * .3, dur: .6 + Math.random() * .3}); }
// après un tracé : une maison qui peut désormais atteindre un commerce du bon type s'illumine ; sinon une porte touchée fait « clic »
function verifierRelies(){
  let relie = false;
  for (const m of S.maisons){
    const ok = m.besoins.some(b => chercher(m, b.type, b.cible && S.commerces.includes(b.cible) ? b.cible : null).atteint);
    if (ok && !m.relieVu){ m.relieVu = true; relie = true; fxAjouter({k: "ring", x: m.x, y: m.y, r: 1.1, col: "#4fae63", dur: .7}); fxAjouter({k: "ring", x: m.x, y: m.y, r: .7, col: "#4fae63", dur: .5}); etincelles(m.x, m.y, "#4fae63", 10); }
    else if (!ok) m.relieVu = false;
  }
  if (relie) Fx.relie();
  else if (S.touchees.size){ for (const i of S.touchees) etincelles(i % W, (i / W) | 0, "#f2b134", 5); Fx.connecte(); }
  S.touchees.clear();
}

/* ---------- trajets ---------- */
const gene = i => .6 * Math.max(S.occ[i], S.chaud[i]);   // coût d'une case : 1 + la gêne des voitures qui s'y trouvent
function chercher(maison, type, cible){
  // plus court chemin en temps (pas en nombre de cases) sur les cases de route, depuis la porte de la maison jusqu'à la porte
  // d'un commerce du bon type : une route chargée coûte plus cher, donc les voitures contournent quand un autre chemin existe
  const cout = new Float32Array(W * H).fill(Infinity), pere = new Int16Array(W * H).fill(-1), dedans = new Uint8Array(W * H), file = [];
  const dep = idx(maison.px, maison.py);
  if (S.route[dep]){ cout[dep] = 1 + gene(dep); file.push(dep); dedans[dep] = 1; }
  for (let h = 0; h < file.length; h++){
    const i = file[h], x = i % W, y = (i / W) | 0; dedans[i] = 0;
    for (const [k, [dx, dy]] of DIRS.entries()){
      const nx = x + dx, ny = y + dy; if (!dans(nx, ny)) continue;
      const j = idx(nx, ny); if (!S.route[j] || !liee(i, k)) continue;
      const c = cout[i] + (k >= 4 ? 1.414 : 1) * (1 + gene(j)) + (S.equip[j] === 1 ? 1.2 : S.equip[j] === 2 ? .3 : 0);
      if (c < cout[j]){ cout[j] = c; pere[j] = i; if (!dedans[j]){ dedans[j] = 1; file.push(j); } }
    }
    for (const e of (S.viaduc.get(i) || [])){   // une autoroute : tout droit, au-dessus du reste, bien plus vite
      const c = cout[i] + 1 + e.len / VIT_AUTO;
      if (c < cout[e.to]){ cout[e.to] = c; pere[e.to] = i; if (!dedans[e.to]){ dedans[e.to] = 1; file.push(e.to); } }
    }
  }
  let meilleur = null, atteint = false;
  for (const b of S.commerces){
    if (b.type !== type || (cible && b !== cible)) continue;
    const i = idx(b.px, b.py); if (cout[i] === Infinity) continue;
    atteint = true; if (b.charge < b.cap + FILE_MAX && (!meilleur || cout[i] < meilleur.d)) meilleur = {b, d: cout[i], depuis: i};
  }
  if (!meilleur) return {atteint, chemin: null};
  const cases = []; for (let i = meilleur.depuis; i >= 0; i = pere[i]) cases.push([i % W, (i / W) | 0]);
  cases.reverse();
  // la voiture part du bord du terrain de la maison et s'arrête au bord de celui du commerce : jamais à travers un bâtiment
  const c = meilleur.b;
  return {atteint, chemin: [[maison.x + maison.dx * DEMI_M, maison.y + maison.dy * DEMI_M]].concat(cases, [bordCommerce(c)]), commerce: c};
}
// feu tricolore ou rond-point : se pose sur un croisement (3 routes ou plus), en quantité limitée
function placerEquip(x, y){
  const i = idx(x, y), t = S.typeEquip, nom = t === 1 ? "feu" : "rond-point";
  if (!dans(x, y) || !S.route[i]){ toast("Pose le " + nom + " sur un croisement"); return; }
  if (S.equip[i]){ toast("Il y a déjà un équipement ici"); return; }
  if (nbVoies(x, y) < 3){ toast("Il faut un croisement : 3 routes ou plus"); Fx.bloque(); return; }
  if ((t === 1 ? S.feux : S.ronds) <= 0){ toast("Plus de " + (t === 1 ? "feux" : "ronds-points") + " : une carte de fin de semaine en donne"); return; }
  if (t === 1) S.feux--; else S.ronds--;
  S.equip[i] = t; fxAjouter({k: "ring", x, y, r: .7, col: "#4a7fb5", dur: .5}); etincelles(x, y, "#4a7fb5", 7); Fx.connecte();
}
// pourquoi on ne peut pas poser une autoroute entre a et b (chaîne vide : on peut)
function autoroutePossible(a, b){
  if (S.autoroutes <= 0) return "Plus d'autoroute : la prochaine vient avec une carte de fin de semaine";
  if (!dans(b[0], b[1]) || !S.route[idx(b[0], b[1])]) return "Une autoroute finit sur une route";
  if (a[0] === b[0] && a[1] === b[1]) return "";
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 3) return "Trop courte : au moins 3 cases";
  if (len > 11) return "Trop longue : 11 cases au plus";
  if (S.viaduc.has(idx(a[0], a[1])) || S.viaduc.has(idx(b[0], b[1]))) return "Une seule autoroute par extrémité";
  return "";
}
function poserAutoroute(a, b){
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), i = idx(a[0], a[1]), j = idx(b[0], b[1]);
  S.autoroutes--; S.viaducs.push({a, b, i, j, len});
  S.viaduc.set(i, [{to: j, len}]); S.viaduc.set(j, [{to: i, len}]);
  fxAjouter({k: "ring", x: a[0], y: a[1], r: .8, col: "#4fae63", dur: .6}); fxAjouter({k: "ring", x: b[0], y: b[1], r: .8, col: "#4fae63", dur: .6});
  etincelles(a[0], a[1], "#4fae63", 8); etincelles(b[0], b[1], "#4fae63", 8); Fx.relie(); verifierRelies();  if (S.autoroutes <= 0 && outil === "auto") choisirOutil("route");
}
// chaque habitant vise un commerce précis du bon type : le moins visé et le plus proche (les demandes se répartissent)
function choisirCible(m, b){
  let meilleur = null, sc = 1e9;
  for (const c of S.commerces){
    if (c.type !== b.type) continue;
    let n = 0; for (const h of S.maisons) for (const d of h.besoins) if (d !== b && d.cible === c && (d.etat === "attend" || d.etat === "trajet")) n++;
    const s = n * 1.3 + c.charge * .4 + (Math.abs(c.x - m.x) + Math.abs(c.y - m.y)) * .12 + S.rMisc() * .05;
    if (s < sc){ sc = s; meilleur = c; }
  }
  return meilleur;
}
function envoyer(maison, besoin){
  const r = chercher(maison, besoin.type, besoin.cible);
  besoin.pasRelie = !r.atteint; besoin.pleine = r.atteint && !r.chemin;
  if (!r.chemin) return false;
  r.commerce.charge++;
  besoin.etat = "trajet";
  const dem = {type: besoin.type, t0: S.t, t1: null}; r.commerce.dem = (r.commerce.dem || []).concat([dem]);
  const avecAuto = r.chemin.some((c, i) => i > 0 && i < r.chemin.length - 1 && Math.hypot(c[0] - r.chemin[i - 1][0], c[1] - r.chemin[i - 1][1]) > 1.6);
  S.voitures.push({dem, avecAuto, x: r.chemin[0][0], y: r.chemin[0][1], vit: .8, chemin: r.chemin, i: 0, phase: "aller", type: besoin.type, maison, besoin, commerce: r.commerce, t: 0, ang: 0});
  return true;
}

/* ---------- simulation ---------- */
function etape(dt){
  if (S.fini) return;
  S.t += dt; S.jourT += dt;
  if (S.jourT >= DAY){ S.jourT -= DAY; nouveauJour(); if (S.attente || S.fini) return; }
  for (const m of S.maisons) for (const b of m.besoins){
    if (b.ok > 0) b.ok -= dt;
    if (b.etat === "repos"){ b.cd -= dt; if (b.cd <= 0){ if (S.commerces.some(c => c.type === b.type)){ b.etat = "attend"; b.attente = 0; b.essai = 0; } else b.cd = 2; } }   // pas de commerce de ce type : le besoin patiente sans fâcher personne
    if (b.etat === "attend"){
      if (!b.cible || !S.commerces.includes(b.cible) || b.cible.type !== b.type) b.cible = choisirCible(m, b);
      b.attente += dt; b.essai -= dt;
      if (b.essai <= 0){ b.essai = .4; envoyer(m, b); }
      if (b.etat === "attend" && b.pleine && b.attente > PATIENCE * .35 && !b.reciblee){ b.reciblee = true; b.cible = choisirCible(m, b); }   // file pleine : on vise plutôt un autre commerce du même type
      if (b.etat === "attend" && !b.alerte && b.attente >= PATIENCE * .75){ b.alerte = true; Fx.klaxon(); }
      if (b.etat === "attend" && b.attente >= PATIENCE){
        b.alerte = false; b.cible = null; b.reciblee = false; Fx.rate(); b.etat = "repos"; b.cd = 8 + S.rMisc() * 12; S.bonheur = Math.max(0, S.bonheur - 10); S.flashes.push({x: m.x, y: m.y, t: 0, mal: true});
        if (S.bonheur <= 0){ finPartie(); return; }
      }
    }
  }
  gererFiles();
  for (const f of S.fx) f.t += dt;
  S.fx = S.fx.filter(f => f.t < f.dur);
  for (let k = S.voitures.length - 1; k >= 0; k--){
    const v = S.voitures[k], ch = v.chemin;
    if (v.angAff === undefined) v.angAff = v.ang || 0;
    { const da = ((v.ang || 0) - v.angAff + 3 * Math.PI) % (2 * Math.PI) - Math.PI; v.angAff += Math.max(-9 * dt, Math.min(9 * dt, da)); }
    if (v.phase === "gare" || v.phase === "sortie"){ suivreWp(v, dt); continue; }
    if (v.phase === "service"){ v.t += dt; if (v.t >= SERVICE){ servi(v); v.phase = "sortie"; v.tSortie = S.t; v.legs = v.sortieL; v.li = 0; v.lt = 0; } continue; }
    if (v.phase === "file"){ v.vit = 0; if (!S.route[idx(Math.round(v.x), Math.round(v.y))]) coupe(v, k); continue; }   // elle attend sur la route
    const ced = doitCeder(v);
    if (ced === "feu"){ v.cede = true; v.attCroise = 0; } else if (ced === "rond"){ v.attCroise = 0; v.cede = true; if ((v.vit || 0) < .3) v.attRond = (v.attRond || 0) + dt; } else if (ced){ v.attCroise = (v.attCroise || 0) + dt; v.cede = v.attCroise < 1.6; } else { v.attCroise = 0; v.cede = false; v.attRond = 0; }   // après 1,6 s d'attente elle passe quand même (évite le blocage à quatre)
    v.gap = voitureDevant(v, dt);
    v.vit = (v.vit || 0) + Math.max(-DECEL * dt, Math.min(ACCEL * dt, vitesseCible(v) - (v.vit || 0)));
    v.boost = v.boost || 1; v.boost += ((surViaduc(v) ? VIT_AUTO : 1) - v.boost) * Math.min(1, dt * 4);   // on prend de la vitesse en montant sur l'autoroute
    let reste = v.vit * dt * facteurTrafic(v) * v.boost;
    while (reste > 0 && v.i < v.chemin.length - 1){
      const a = v.chemin[v.i + 1];
      if (v.i + 1 < v.chemin.length - 1 && !S.route[idx(a[0], a[1])]){ coupe(v, k); break; }
      if (v.avecAuto && Math.hypot(a[0] - ch[v.i][0], a[1] - ch[v.i][1]) > 1.6 && !viaducExiste(idx(ch[v.i][0], ch[v.i][1]), idx(a[0], a[1]))){ coupe(v, k); break; }   // l'autoroute a été retirée
      const dx = a[0] - v.x, dy = a[1] - v.y, d = Math.hypot(dx, dy);
      if (d > 0.001) v.ang = Math.atan2(dy, dx);
      if (d <= reste){
        v.x = a[0]; v.y = a[1]; v.i++; reste -= d;
        // commerce complet : elle s'arrête sur la route, derrière celles qui attendent déjà
        if (v.phase === "aller" && v.i < v.chemin.length - 1 && v.commerce.enService >= v.commerce.cap && v.i >= v.chemin.length - 2 - longueurFile(v.commerce)){ v.phase = "file"; v.tf = S.t; break; }
      } else { v.x += dx / d * reste; v.y += dy / d * reste; reste = 0; }
    }
    if (v.removed || v.phase === "file") continue;
    if (v.i >= v.chemin.length - 1){
      if (v.phase === "aller"){
        if (v.commerce.enService < v.commerce.cap){ entrerBaie(v); }
        else { v.i = Math.max(0, v.chemin.length - 2); v.x = ch[v.i][0]; v.y = ch[v.i][1]; v.phase = "file"; v.tf = S.t; }
      } else { S.voitures.splice(k, 1); }
    }
  }
  S.flashes = S.flashes.filter(f => (f.t += dt) < 1.2);
  majTrafic(dt);
}
const longueurFile = b => S.voitures.reduce((n, v) => n + (v.phase === "file" && v.commerce === b ? 1 : 0), 0);
// les voitures en file avancent quand une place se libère, la première entre dans le commerce
function gererFiles(){
  const par = new Map();
  for (const v of S.voitures) if (v.phase === "file"){ if (!par.has(v.commerce)) par.set(v.commerce, []); par.get(v.commerce).push(v); }
  for (const [b, l] of par){
    l.sort((p, q) => p.tf - q.tf);
    l.forEach((v, r) => { const lim = Math.max(1, v.chemin.length - 2 - r); if (v.i < lim || (r === 0 && b.enService < b.cap)) v.phase = "aller"; });
  }
}
/* ---------- trafic : les voitures ralentissent à plusieurs sur la même case, la route rougit, les trajets contournent ---------- */
// vitesse voulue : pleine vitesse en ligne droite, on freine avant un virage et à l'arrivée
// position et cap d'une voiture au rendu : dans un virage elle suit un arc (courbe de Bézier) et le sprite tourne progressivement
const LR = .4, VOIE = LR / 4, VOITURE = .3, ANNEAU = .42;   // proportions (03/12) : largeur des routes, voie de droite, longueur d'une voiture, anneau dessiné du rond-point
const RAYON_ROND = .38, VIT_ANNEAU = CAR_SPEED * .55;   // rayon de l'anneau, vitesse sur l'anneau (cases par seconde, mesurée sur le dessin)
// courbe de Bézier cubique de P0 (cap T0) à P3 (cap T3) : position et tangente en s
function cubique(P0, T0, P3, T3, s){
  const h = Math.hypot(P3[0] - P0[0], P3[1] - P0[1]) / 3, P1 = [P0[0] + T0[0] * h, P0[1] + T0[1] * h], P2 = [P3[0] - T3[0] * h, P3[1] - T3[1] * h], u = 1 - s;
  const f = i => u * u * u * P0[i] + 3 * u * u * s * P1[i] + 3 * u * s * s * P2[i] + s * s * s * P3[i];
  const d = i => 3 * u * u * (P1[i] - P0[i]) + 6 * u * s * (P2[i] - P1[i]) + 3 * s * s * (P3[i] - P2[i]);
  return [[f(0), f(1)], [d(0), d(1)]];
}
function poseVoiture(v){
  const ch = v.chemin; let x = v.x, y = v.y, ang = v.angAff !== undefined ? v.angAff : (v.ang || 0);
  if ((v.phase === "aller" || v.phase === "retour") && ch && v.i + 1 < ch.length){
    const r = .4, a = ch[v.i + 1], p = ch[v.i], l1 = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, din = [(a[0] - p[0]) / l1, (a[1] - p[1]) / l1];
    let coin = null;
    const dNext = Math.hypot(a[0] - v.x, a[1] - v.y);
    if (v.i + 2 < ch.length && dNext < r){
      const b = ch[v.i + 2], l2 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dout = [(b[0] - a[0]) / l2, (b[1] - a[1]) / l2];
      if (din[0] * dout[0] + din[1] * dout[1] < .9) coin = {C: a, din, dout, t: (r - dNext) / (2 * r)};
    }
    if (!coin && v.i >= 1){
      const dPrev = Math.hypot(v.x - p[0], v.y - p[1]);
      if (dPrev < r){ const q = ch[v.i - 1], l0 = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, d0 = [(p[0] - q[0]) / l0, (p[1] - q[1]) / l0];
        if (d0[0] * din[0] + d0[1] * din[1] < .9) coin = {C: p, din: d0, dout: din, t: .5 + dPrev / (2 * r)}; }
    }
    if (coin && S.equip[idx(Math.round(coin.C[0]), Math.round(coin.C[1]))] === 2) coin.rond = true;
    else if (!coin){   // en ligne droite à travers un rond-point : on fait quand même le tour de l'anneau
      const dp = Math.hypot(v.x - p[0], v.y - p[1]);
      if (dNext < r && S.equip[idx(Math.round(a[0]), Math.round(a[1]))] === 2 && v.i + 2 < ch.length){ const b2 = ch[v.i + 2], l2 = Math.hypot(b2[0] - a[0], b2[1] - a[1]) || 1; coin = {C: a, din, dout: [(b2[0] - a[0]) / l2, (b2[1] - a[1]) / l2], t: (r - dNext) / (2 * r), rond: true}; }
      else if (v.i >= 1 && dp < r && S.equip[idx(Math.round(p[0]), Math.round(p[1]))] === 2){ const q2 = ch[v.i - 1], l0 = Math.hypot(p[0] - q2[0], p[1] - q2[1]) || 1; coin = {C: p, din: [(p[0] - q2[0]) / l0, (p[1] - q2[1]) / l0], dout: din, t: .5 + dp / (2 * r), rond: true}; }
    }
    if (coin && coin.rond){   // rond-point : arc de l'anneau, dans le sens inverse des aiguilles d'une montre (on roule à droite)
      const th0 = Math.atan2(-coin.din[1], -coin.din[0]), th1 = Math.atan2(coin.dout[1], coin.dout[0]);
      let dl = ((th1 - th0) % (2 * Math.PI) - 2 * Math.PI) % (2 * Math.PI); if (dl > -.05) dl = -2 * Math.PI;
      const th = th0 + dl * coin.t, R = RAYON_ROND, C = coin.C, Rv = R - .02;   // on roule au milieu de l'anneau : les voies des branches restent à l'extérieur du cercle, l'entrée et la sortie se raccordent en douceur
      // dessin (voie comprise) : l'anneau, raccordé aux branches par deux courbes douces (même position et même cap des deux côtés)
      const Q = t => [C[0] + Rv * Math.cos(t), C[1] + Rv * Math.sin(t)], T = t => [Math.sin(t), -Math.cos(t)], nR = d => [-d[1] * VOIE, d[0] * VOIE];
      const ad = -dl, ae = Math.min(.9, ad * .3), te = ae / ad;
      let P, D;
      if (coin.t < te){ const di = coin.din, n = nR(di), S0 = [C[0] - di[0] * r + n[0], C[1] - di[1] * r + n[1]], t1 = th0 - ae; [P, D] = cubique(S0, di, Q(t1), T(t1), coin.t / te); }
      else if (coin.t > 1 - te){ const d2 = coin.dout, n = nR(d2), E1 = [C[0] + d2[0] * r + n[0], C[1] + d2[1] * r + n[1]], t0 = th0 + dl + ae; [P, D] = cubique(Q(t0), T(t0), E1, d2, (coin.t - (1 - te)) / te); }
      else { P = Q(th); D = T(th); }
      return {x: P[0], y: P[1], ang: Math.atan2(D[1], D[0]), voie: true, rond: {C, th, th0, fin: th0 + dl, arc: -dl * R}};   // sur l'anneau : angle actuel, d'entrée et de sortie
    } else
    if (coin){
      const {C, din: di, dout: dOut, t} = coin, A = [C[0] - di[0] * r, C[1] - di[1] * r], B = [C[0] + dOut[0] * r, C[1] + dOut[1] * r], u = 1 - t;
      x = u * u * A[0] + 2 * u * t * C[0] + t * t * B[0]; y = u * u * A[1] + 2 * u * t * C[1] + t * t * B[1];
      ang = Math.atan2(u * di[1] + t * dOut[1], u * di[0] + t * dOut[0]);
    } else ang = Math.atan2(din[1], din[0]);
  }
  return {x, y, ang};
}
function vitesseCible(v){
  const ch = v.chemin, n = ch.length; if (v.i >= n - 1) return CAR_SPEED * .35;
  const a = ch[v.i + 1], d = Math.hypot(a[0] - v.x, a[1] - v.y); let cible = CAR_SPEED;
  if (v.i + 2 < n){
    const b = ch[v.i + 2], p = ch[v.i], d1 = [a[0] - p[0], a[1] - p[1]], d2 = [b[0] - a[0], b[1] - a[1]];
    const cosA = (d1[0] * d2[0] + d1[1] * d2[1]) / ((Math.hypot(d1[0], d1[1]) || 1) * (Math.hypot(d2[0], d2[1]) || 1));
    if (cosA < .5){ const vt = CAR_SPEED * .4; cible = vt + (CAR_SPEED - vt) * Math.min(1, d / 1.2); }
  } else { const vt = CAR_SPEED * .35; cible = vt + (CAR_SPEED - vt) * Math.min(1, d / .9); }
  // rond-point : vitesse régulière sur l'anneau (le trajet dessiné est plus long ou plus court que le trajet logique de 0,8 case) ; on ralentit en approchant
  const po = poseVoiture(v);
  if (po.rond) cible = VIT_ANNEAU * .8 / Math.max(.3, po.rond.arc);
  else if (v.i + 2 < n && S.equip[idx(a[0], a[1])] === 2) cible = Math.min(cible, VIT_ANNEAU + (CAR_SPEED - VIT_ANNEAU) * Math.max(0, Math.min(1, (d - .4) / .8)));
  if (v.gap < 9) cible = Math.min(cible, CAR_SPEED * Math.max(0, Math.min(1, (v.gap - GAP_MIN) / .5)) * (po.rond ? .8 / Math.max(.3, po.rond.arc) : 1));   // on garde ses distances : en file derrière celle de devant
  if (v.cede) cible = Math.min(cible, CAR_SPEED * Math.max(0, Math.min(1, (d - .45) / .7)));   // on s'arrête avant le carrefour
  return cible;
}
const GAP_MIN = .42;   // voitures longues de 0,3 case
// distance à la voiture qui roule juste devant, dans la même voie (9 s'il n'y en a pas) ; bloquée trop longtemps, on ne la regarde plus (évite les nœuds)
function voitureDevant(v, dt){
  if (surViaduc(v)){ v.attSuit = 0; return 9; }
  const a = v.ang || 0, hx = Math.cos(a), hy = Math.sin(a); let g = 9;
  const pv = (v.phase === "aller" || v.phase === "retour") ? poseVoiture(v).rond : null;
  if (pv){   // sur l'anneau : distance mesurée le long de l'anneau, aux seules voitures de l'anneau qui roulent devant
    for (const u of S.voitures){
      if (u === v || (u.phase !== "aller" && u.phase !== "retour")) continue;
      const pu = poseVoiture(u).rond; if (!pu || pu.C[0] !== pv.C[0] || pu.C[1] !== pv.C[1]) continue;
      const dth = ((pv.th - pu.th) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (dth < 1e-3 || dth > Math.PI) continue;   // on tourne vers les angles décroissants
      g = Math.min(g, dth * RAYON_ROND);
    }
    v.attSuit = 0; return g;
  }
  for (const u of S.voitures){
    if (u === v || (u.phase !== "aller" && u.phase !== "retour") || surViaduc(u)) continue;
    if (poseVoiture(u).rond) continue;   // celles de l'anneau : c'est la priorité à l'entrée qui compte (doitCeder)
    const dx = u.x - v.x, dy = u.y - v.y, d = dx * hx + dy * hy; if (d <= 0 || d > 1.2) continue;
    if (Math.abs(-dx * hy + dy * hx) > .22) continue;
    const ua = u.ang || 0; if (Math.cos(ua) * hx + Math.sin(ua) * hy < .6) continue;
    g = Math.min(g, d);
  }
  if (g < GAP_MIN + .12 && (v.vit || 0) < .05){ v.attSuit = (v.attSuit || 0) + dt; if (v.attSuit > 8) return 9; } else if (g >= 9) v.attSuit = 0;
  return g;
}
const TOITS = [["#dc9a74", "#bb7352"], ["#98a4c0", "#727f9e"], ["#dcbd74", "#bc9a52"], ["#9bb592", "#76946f"]];   // terre cuite, ardoise, ocre, mousse
function dessinerMaison(x, y, k, m){
  const [tl, td] = TOITS[(m.x * 7 + m.y * 3) % TOITS.length], mur = TH.house;
  // ombre portée
  ctx.fillStyle = TH.shadow; ctx.beginPath();
  ctx.moveTo(x + 12 * k, y - 13 * k); ctx.lineTo(x + 20 * k, y - 5 * k); ctx.lineTo(x + 20 * k, y + 21 * k); ctx.lineTo(x - 4 * k, y + 21 * k); ctx.lineTo(x - 12 * k, y + 13 * k); ctx.lineTo(x + 12 * k, y + 13 * k); ctx.closePath(); ctx.fill();
  // mur (bande visible sous le toit) et porte
  ctx.fillStyle = mur[1]; rr(ctx, x - 10 * k, y + 6 * k, 20 * k, 7 * k, 2 * k); ctx.fill();
  ctx.fillStyle = td; rr(ctx, x - 2.4 * k, y + 8.4 * k, 4.8 * k, 4.6 * k, 1.4 * k); ctx.fill();
  // les deux pans du toit : le pan haut reçoit la lumière, le pan bas est plus sombre ; faîtage clair entre les deux
  ctx.fillStyle = tl; rr(ctx, x - 12 * k, y - 13 * k, 24 * k, 12.4 * k, 3 * k); ctx.fill();
  ctx.fillStyle = td; rr(ctx, x - 12 * k, y - 1.2 * k, 24 * k, 12.4 * k, 3 * k); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.6 * k; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - 10.5 * k, y - 1 * k); ctx.lineTo(x + 10.5 * k, y - 1 * k); ctx.stroke();
  ctx.fillStyle = "#8c6d5c"; rr(ctx, x + 5 * k, y - 11.5 * k, 4.2 * k, 5.2 * k, 1 * k); ctx.fill();   // cheminée
  ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 1 * k; ctx.beginPath(); ctx.moveTo(x - 10 * k, y - 7 * k); ctx.lineTo(x + 10 * k, y - 7 * k); ctx.moveTo(x - 10 * k, y + 5 * k); ctx.lineTo(x + 10 * k, y + 5 * k); ctx.stroke();
}
// ---------- priorité à droite : au carrefour, on cède à celui qui arrive de sa droite ----------
function nbVoies(x, y){
  let n = 0;
  if (S.viaduc.has(idx(x, y))) n++;
  for (const [k, [dx, dy]] of DIRS.entries()){ const a = x + dx, b = y + dy; if (!dans(a, b)) continue; if (S.route[idx(a, b)]){ if (liee(idx(x, y), k)) n++; } else if (k < 4) { const bt = S.bat[idx(a, b)]; if (bt && bt.px === x && bt.py === y) n++; } }
  return n;
}
// la voiture roule sur une autoroute quand son tronçon n'est pas un pas de la grille
function surViaduc(v){ const ch = v.chemin; if (!ch || v.i + 1 >= ch.length || v.phase === "gare" || v.phase === "sortie" || v.phase === "service") return false; return viaducExiste(idx(ch[v.i][0], ch[v.i][1]), idx(ch[v.i + 1][0], ch[v.i + 1][1])); }
function doitCeder(v){
  const ch = v.chemin; if (!ch || v.i + 1 >= ch.length - 1) return false;
  const N = ch[v.i + 1]; if (nbVoies(N[0], N[1]) < 3) return false;
  const dN = Math.hypot(N[0] - v.x, N[1] - v.y); if (dN > 1) return false;
  const P = ch[v.i], hl = Math.hypot(N[0] - P[0], N[1] - P[1]) || 1, h = [(N[0] - P[0]) / hl, (N[1] - P[1]) / hl], r = [-h[1], h[0]];   // r = ma droite
  const eq = S.equip[idx(N[0], N[1])];
  if (eq === 1) return (dN > .3 && etatFeu(Math.abs(h[0]) >= Math.abs(h[1])) === "r") ? "feu" : false;   // feu rouge : on s'arrête avant le croisement
  if (eq === 2){   // rond-point : déjà sur l'anneau, on ne s'arrête plus ; à l'entrée, on cède aux voitures de l'anneau qui vont passer devant soi
    if (dN < .42 || poseVoiture(v).rond) return false;
    const thE = Math.atan2(-h[1], -h[0]);   // point de l'anneau où l'on entre
    for (const u of S.voitures){
      if (u === v || (u.phase !== "aller" && u.phase !== "retour")) continue;
      const pu = poseVoiture(u).rond; if (!pu || pu.C[0] !== N[0] || pu.C[1] !== N[1]) continue;
      const dth = ((pu.th - thE) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), reste = pu.th - pu.fin;
      if (dth < reste + .05 && dth * RAYON_ROND < 1.1) return "rond";       // elle va passer devant mon entrée
      if ((2 * Math.PI - dth) * RAYON_ROND < GAP_MIN) return "rond";       // elle vient juste de passer : on la laisse s'éloigner
    }
    // chacun son tour : on laisse entrer celle qui attend depuis plus longtemps à une entrée que l'on va croiser sur l'anneau
    if (v.i + 2 < ch.length){
      const B = ch[v.i + 2], thX = Math.atan2(B[1] - N[1], B[0] - N[0]);
      let dl = ((thX - thE) % (2 * Math.PI) - 2 * Math.PI) % (2 * Math.PI); if (dl > -.05) dl = -2 * Math.PI;
      for (const u of S.voitures){
        if (u === v || !u.cede || (u.attRond || 0) < 2 || (u.attRond || 0) <= (v.attRond || 0) || u.i + 1 >= u.chemin.length) continue;
        const un = u.chemin[u.i + 1], up = u.chemin[u.i]; if (un[0] !== N[0] || un[1] !== N[1]) continue;
        const thU = Math.atan2(up[1] - N[1], up[0] - N[0]), d = ((thE - thU) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
        if (d > .05 && d < -dl && d * RAYON_ROND < 1.2) return "rond";
      }
    }
    return false;
  }
  for (const u of S.voitures){
    if (u === v || u.phase !== "aller" && u.phase !== "retour" || u.i + 1 >= u.chemin.length || surViaduc(u)) continue;
    if (Math.hypot(N[0] - u.x, N[1] - u.y) > 1.3) continue;
    const un = u.chemin[u.i + 1], up = u.chemin[u.i], ul = Math.hypot(un[0] - up[0], un[1] - up[1]) || 1, uh = [(un[0] - up[0]) / ul, (un[1] - up[1]) / ul];
    const versN = Math.abs(un[0] - N[0]) < .01 && Math.abs(un[1] - N[1]) < .01;
    if (versN){ if (uh[0] * r[0] + uh[1] * r[1] < -.5) return true; }                                  // elle arrive de ma droite
    else if (Math.hypot(N[0] - u.x, N[1] - u.y) < .45 && uh[0] * h[0] + uh[1] * h[1] < .5) return true;   // elle est dans le carrefour
  }
  return false;
}
const dirDe = ang => ((Math.round(ang / (Math.PI / 2)) % 4) + 4) % 4;
function majTrafic(dt){
  S.occ.fill(0); S.occD.fill(0);
  for (const v of S.voitures){ if (v.phase === "service" || v.phase === "gare" || v.phase === "sortie" || surViaduc(v)) continue; const x = Math.round(v.x), y = Math.round(v.y); if (dans(x, y) && S.route[idx(x, y)]){ const i = idx(x, y), d = i * 4 + dirDe(v.ang || 0); S.occD[d]++; S.occ[i] = Math.max(S.occ[i], S.occD[d]); } }
  const f = Math.min(1, dt * 2); let chaud = 0;
  for (let i = 0; i < W * H; i++){ S.chaud[i] += (S.occ[i] - S.chaud[i]) * f; if (S.chaud[i] > 2.6) chaud++; }
  if (chaud && !S.alerteTrafic){ S.alerteTrafic = true; toast("Embouteillage ! Ajoute un autre chemin"); }
}
function facteurTrafic(v){
  const x = Math.round(v.x), y = Math.round(v.y); if (!dans(x, y) || surViaduc(v)) return 1;
  return 1 / (1 + .55 * Math.max(0, S.occD[idx(x, y) * 4 + dirDe(v.ang || 0)] - 1));   // seules les voitures qui roulent dans le même sens gênent
}
function coupe(v, k){
  // la route a été effacée sous la voiture : elle s'arrête, le besoin retourne en attente
  v.removed = true; if (v.dem && v.dem.t1 === null) v.dem.t1 = S.t;
  if (v.phase === "aller" || v.phase === "file"){ v.commerce.charge = Math.max(0, v.commerce.charge - 1); v.besoin.etat = "attend"; v.besoin.essai = 0; }
  S.voitures.splice(k, 1);
}
// la voiture entre dans une place du parking : du bord du terrain vers la place, le nez en avant
function entrerBaie(v){
  const b = v.commerce; let i = 0, meilleur = -9;
  // on se gare sur la place libre la plus proche de son côté droit (on roule à droite, le nez vers le bâtiment)
  for (let n = 0; n < b.baies.length; n++){
    if (b.baies[n]) continue;
    const p = loc2carte(b, baieX(b, n), BAIE[1]), sc = (p[0] - b.x) * b.dy - (p[1] - b.y) * b.dx;
    if (sc > meilleur){ meilleur = sc; i = n; }
  }
  const bi = baieX(b, i);
  b.baies[i] = v; b.enService++; v.baie = i;
  // repère local : la place B, l'axe de la place (le nez vers le bâtiment), le recul ; les manœuvres sont des courbes de Bézier
  const E = [v.chemin[v.chemin.length - 1][0], v.chemin[v.chemin.length - 1][1]];
  const ax = APPROCHE[0] - BAIE[0], ay = APPROCHE[1] - BAIE[1], al = Math.hypot(ax, ay), ux = ax / al, uy = ay / al;   // vers l'arrière de la voiture garée
  const L = (lx, ly) => loc2carte(b, lx, ly), Bl = [bi + BAIE[0], BAIE[1]];
  const P1 = [Bl[0] + ux * .3, Bl[1] + uy * .3], cote = b.pl > P1[0] ? -1 : 1;   // en reculant, l'arrière part du côté opposé à la sortie
  const R = [P1[0] + cote * .32, P1[1]];
  v.wpE = E;
  // raccords sans à-coup : on part de la voie de droite (là où la voiture est dessinée) dans son cap, et on y revient dans le cap du retour
  const ch = v.chemin, n = ch.length, Q = ch[Math.max(0, n - 2)], hl = Math.hypot(E[0] - Q[0], E[1] - Q[1]) || 1, h = [(E[0] - Q[0]) / hl, (E[1] - Q[1]) / hl];
  const Ein = [E[0] - h[1] * VOIE, E[1] + h[0] * VOIE], Eout = [E[0] + h[1] * VOIE, E[1] - h[0] * VOIE];   // à l'aller et au retour, la voie de droite
  const milieu = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const c1 = [Ein[0] + h[0] * .22, Ein[1] + h[1] * .22], c2 = L(Bl[0] + ux * .42, Bl[1] + uy * .42), M1 = milieu(c1, c2);
  v.entree = [{p0: Ein, p1: c1, p2: M1, rev: false}, {p0: M1, p1: c2, p2: L(Bl[0], Bl[1]), rev: false}];
  const c3 = L(R[0] - cote * .3, R[1]), c4 = [Eout[0] + h[0] * .22, Eout[1] + h[1] * .22], M2 = milieu(c3, c4);
  v.sortieL = [{p0: L(Bl[0], Bl[1]), p1: L(P1[0], P1[1]), p2: L(R[0], R[1]), rev: true},      // marche arrière en braquant
               {p0: L(R[0], R[1]), p1: c3, p2: M2, rev: false}, {p0: M2, p1: c4, p2: Eout, rev: false}];   // puis en avant vers la sortie
  v.x = Ein[0]; v.y = Ein[1]; v.ang = v.angAff = Math.atan2(h[1], h[0]);
  v.legs = v.entree; v.li = 0; v.lt = 0; v.phase = "gare"; v.vit = 0;
}
// manœuvres dans le parking : on suit des courbes ; le cap suit la tangente (inversée en marche arrière), on ne glisse jamais de côté
const bez = (g, t) => { const u = 1 - t; return [u * u * g.p0[0] + 2 * u * t * g.p1[0] + t * t * g.p2[0], u * u * g.p0[1] + 2 * u * t * g.p1[1] + t * t * g.p2[1]]; };
const bezT = (g, t) => [2 * (1 - t) * (g.p1[0] - g.p0[0]) + 2 * t * (g.p2[0] - g.p1[0]), 2 * (1 - t) * (g.p1[1] - g.p0[1]) + 2 * t * (g.p2[1] - g.p1[1])];
function suivreWp(v, dt){
  const g = v.legs[v.li], d = bezT(g, v.lt), l = Math.hypot(d[0], d[1]) || 1, vit = g.rev ? .6 : 1.1;
  v.lt = Math.min(1, v.lt + vit * dt / l);
  const p = bez(g, v.lt), dd = bezT(g, Math.min(.999, v.lt)); v.x = p[0]; v.y = p[1];
  if (Math.hypot(dd[0], dd[1]) > 1e-4){ v.ang = Math.atan2(dd[1], dd[0]) + (g.rev ? Math.PI : 0); v.angAff = v.ang; }
  if (v.lt < 1) return;
  v.li++; v.lt = 0;
  if (v.li < v.legs.length) return;
  if (v.phase === "gare"){ v.phase = "service"; v.t = 0; if (v.dem && v.dem.t1 === null) v.dem.t1 = S.t; }
  else { v.phase = "retour"; v.tRetour = S.t; v.chemin = v.chemin.slice().reverse(); v.i = 0; v.vit = .5; v.x = v.chemin[0][0]; v.y = v.chemin[0][1]; }
}
function servi(v){
  if (v.commerce.baies[v.baie] === v) v.commerce.baies[v.baie] = null;
  v.commerce.charge = Math.max(0, v.commerce.charge - 1); v.commerce.enService = Math.max(0, v.commerce.enService - 1); v.commerce.servis++;
  v.besoin.etat = "repos"; v.besoin.cible = null; v.besoin.reciblee = false; v.besoin.cd = 7 + S.rMisc() * 11; v.besoin.ok = 1.3;
  S.contents++; S.bonheur = Math.min(100, S.bonheur + 1.5); v.besoin.alerte = false;
  const m = v.maison; if (m){ fxAjouter({k: "plus", x: m.x, y: m.y, dur: 1.1}); etincelles(m.x, m.y, TYPES[v.type].c[0], 8); Fx.servi(); }
}
const placerTypeSilencieux = t => ajouterCommerce(t, 3) || ajouterCommerce(t, 2) || (!S.commerces.some(c => c.type === t) && reconvertir(t));
const plafondMaisons = () => 4 + 3 * S.semaine;   // 7 maisons la première semaine, 3 de plus chaque semaine
function nouveauJour(){
  S.nJour++;
  for (const z of S.zones) if (!z.b && S.nJour >= z.jour) arriveeSecond(z);
  for (const t of S.enAttente.slice()) if (placerTypeSilencieux(t)) S.enAttente.splice(S.enAttente.indexOf(t), 1);
  const j = S.nJour % 7;
  if (j === 0){ finSemaine(); return; }
  if (S.semaine >= 2) agrandir();
  if (j % 3 === 2 && S.nJour > 2 && ajouterBesoinCommerce()){} else if (S.maisons.length < plafondMaisons()){ if (!ajouterMaison(3)) densifier(); }
  if (S.semaine >= 2 && j === 1) toast("Le village s'agrandit");
}
// pose un commerce du type demandé : si la carte est pleine, on assouplit l'espacement ; sinon il sera posé dès qu'il y aura de la place
function placerType(type){
  const b = ajouterCommerce(type, 3) || ajouterCommerce(type, 2);
  if (!b && (S.commerces.some(c => c.type === type) ? agrandirCommerce(type) : reconvertir(type))) return;
  if (!b && S.commerces.some(c => c.type === type)){ S.routes += 10; toast("Plus de place : 10 routes de plus à la place"); return; }
  if (!b){ S.enAttente.push(type); toast("Un commerce arrive dès qu'il y a de la place"); }
  return b;
}
function ajouterBesoinCommerce(){
  // le commerce qui manque le plus : type avec le plus de demandeurs par commerce
  let pire = null, score = -1;
  for (const t of S.debloques){
    const dem = S.maisons.reduce((n, m) => n + m.besoins.filter(b => b.type === t).length, 0), com = S.commerces.filter(c => c.type === t).length;
    const s = dem / (com + .5); if (s > score){ score = s; pire = t; }
  }
  if (score < 2.2 && S.nJour > 6) return false;   // assez de commerces pour la demande : une maison viendra à la place
  // dès que la carte a assez dézoomé : une zone double (grand parking, deux commerces) quand il y a la place
  const aire = (S.ouv.x1 - S.ouv.x0) * (S.ouv.y1 - S.ouv.y0);
  if (pire && S.semaine >= 2 && aire >= 100 && S.zones.length < (S.semaine >= 5 ? 2 : 1) && S.debloques.length >= 2){
    const autres = S.debloques.filter(t => t !== pire);
    const second = autres.slice().sort((p, q) => scoreType(q) - scoreType(p))[0];
    if (second && ajouterZoneDouble(pire, second)){ toast("Une zone double : " + TYPES[pire].n + " et bientôt " + TYPES[second].n); return; }
  }
  if (pire){ const b = ajouterCommerce(pire, 3); if (b) toast("Nouveau commerce : " + TYPES[pire].n); else agrandirCommerce(pire); }
  return true;
}
const scoreType = t => S.maisons.reduce((n, m) => n + m.besoins.filter(b => b.type === t).length, 0) / (S.commerces.filter(c => c.type === t).length + .5);

/* ---------- fin de semaine et cartes ---------- */
// les chiffres de fin de semaine montent en cinq cents millisecondes
function compter(id, val, suf){ const el = $(id), t0 = performance.now(); const f = t => { const a = Math.min(1, (t - t0) / 700); el.textContent = Math.round(val * (1 - (1 - a) * (1 - a))) + suf; if (a < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function finSemaine(){
  S.attente = true;
  sauverProgres();
  $("s-titre").textContent = "Semaine " + S.semaine + " terminée";
  Fx.semaine(); compter("s-bonheur", Math.round(S.bonheur), " %"); compter("s-contents", S.contents, ""); compter("s-record", S.semaine, "");
  // le joueur ne choisit plus un commerce : ils arrivent seuls ; il choisit un lot d'équipements parmi deux
  const pool = [];
  pool.push({id: "chantier", ico: "routes", titre: "Chantier", desc: "+25 routes et 3 ponts.", tag: "Matériel"});
  if (S.semaine < 2) pool.push({id: "reseau", ico: "routes", titre: "Grand réseau", desc: "+45 routes.", tag: "Matériel"});
  if (S.semaine >= 2){
    pool.push({id: "voie", ico: "auto", titre: "Voie rapide", desc: "Une autoroute et 15 routes.", tag: "Matériel"});
    pool.push({id: "feux", ico: "feu", titre: "Carrefours à feux", desc: "3 feux tricolores et 10 routes.", tag: "Matériel"});
    pool.push({id: "ronds", ico: "rond", titre: "Ronds-points", desc: "3 ronds-points et 10 routes.", tag: "Matériel"});
    pool.push({id: "mixte", ico: "feu", titre: "Carrefours variés", desc: "2 feux, 2 ronds-points et une autoroute.", tag: "Matériel"});
  }
  if (S.bonheur < 85) pool.push({id: "fete", ico: "fete", titre: "Fête du village", desc: "Le bonheur remonte de 20 % et 15 routes.", tag: "Bonheur"});
  const choix = [];
  if (S.bonheur < 70 && pool.some(c => c.id === "fete")) choix.push(pool.splice(pool.findIndex(c => c.id === "fete"), 1)[0]);
  while (choix.length < 2 && pool.length){ choix.push(pool.splice(Math.floor(S.rCartes() * pool.length), 1)[0]); }
  const box = $("s-cartes"); box.innerHTML = "";
  for (const c of choix){
    const b = document.createElement("button"); b.className = "cc";
    let vis = "";
    vis = `<div class="big" style="background:${c.ico === "fete" ? "#ef6f6c" : c.ico === "auto" || c.ico === "feu" || c.ico === "rond" ? "#4a7fb5" : "#5a8f4a"}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${c.ico === "auto" ? '<path d="M4 18L20 6M4 14L16 5M8 19L20 10"/>' : c.ico === "feu" ? '<rect x="8" y="3" width="8" height="18" rx="3"/><circle cx="12" cy="8" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="16" r="1.2"/>' : c.ico === "rond" ? '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/>' : c.ico === "routes" ? '<rect x="5" y="12" width="14" height="6" rx="2"/><rect x="5" y="7" width="14" height="6" rx="2" opacity=".5"/>' : c.ico === "ponts" ? '<path d="M3 16h18M5 16c0-6 14-6 14 0M8.5 11.5V16M12 10.2V16M15.5 11.5V16"/>' : '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>'}</svg></div>`;
    b.innerHTML = `${vis}<b>${c.titre}</b><span>${c.desc}</span><div class="tagn">${c.tag}</div>`;
    b.onclick = () => choisirCarte(c);
    box.appendChild(b);
  }
  $("semaine").hidden = false;
}
// les nouveaux commerces arrivent seuls à la fin de la semaine : un nouveau type (jusqu'à la 4e semaine), puis le type le plus demandé
function arriveesAuto(){
  const suivant = ORDRE.find(t => !S.debloques.includes(t));
  if (suivant && S.semaine <= 4){ S.debloques.push(suivant); placerType(suivant); toast("Nouveau commerce : " + COMM[suivant][0]); }
  let pire = null, sc = 0;
  for (const t of S.debloques){ const dem = S.maisons.reduce((n, m) => n + m.besoins.filter(b => b.type === t).length, 0), com = S.commerces.filter(c => c.type === t).length; if (dem / (com + .5) > sc){ sc = dem / (com + .5); pire = t; } }
  if (pire && sc > 1.2 && pire !== suivant) placerType(pire);
}
function choisirCarte(c){
  arriveesAuto();
  if (c.id === "chantier"){ S.routes += 25; S.ponts += 3; }
  else if (c.id === "reseau") S.routes += 45;
  else if (c.id === "voie"){ S.autoroutes++; S.routes += 15; }
  else if (c.id === "feux"){ S.feux += 3; S.routes += 10; }
  else if (c.id === "ronds"){ S.ronds += 3; S.routes += 10; }
  else if (c.id === "mixte"){ S.feux += 2; S.ronds += 2; S.autoroutes++; }
  else if (c.id === "fete"){ S.bonheur = Math.min(100, S.bonheur + 20); S.routes += 15; }
  S.routes += 10; S.semaine++;
  if (S.semaine === 2){ S.feux += 1; S.ronds += 1; toast("Nouveau : un feu et un rond-point pour les croisements"); }
  S.attente = false; $("semaine").hidden = true;
  ajouterMaison(3);
}
// le village s'ouvre petit à petit : chaque jour dès la 2e semaine, vers une taille qui suit le temps (toute la carte vers la 17e semaine) ;
// on gagne une colonne ou une rangée du côté où il reste le plus de place, la caméra recule en continu
const JOURS_CROISSANCE = 110;
function agrandir(){
  const f = Math.min(1, Math.max(0, (S.nJour - 7) / JOURS_CROISSANCE));
  const tw = Math.round(DEP_W + (W - DEP_W) * f), th = Math.round(DEP_H + (H - DEP_H) * f);
  const o = S.ouv, av = Object.assign({}, o);
  while (o.x1 - o.x0 < tw && (o.x0 > 0 || o.x1 < W)){ if (o.x1 >= W || (o.x0 > 0 && o.x0 >= W - o.x1)) o.x0--; else o.x1++; }
  while (o.y1 - o.y0 < th && (o.y0 > 0 || o.y1 < H)){ if (o.y1 >= H || (o.y0 > 0 && o.y0 >= H - o.y1)) o.y0--; else o.y1++; }
  const now = performance.now();
  for (let y = o.y0; y < o.y1; y++) for (let x = o.x0; x < o.x1; x++) if (x < av.x0 || x >= av.x1 || y < av.y0 || y >= av.y1) S.ouvAt[idx(x, y)] = now;
}

/* ---------- progression ---------- */
function semainesTerminees(){ return S.semaine - 1; }
function sauverProgres(){
  if (!S) return;
  const sem = S.attente ? S.semaine : semainesTerminees();
  if (S.jour){ ecrire("allees.jourRun", {day: S.jour, semaines: sem, contents: S.contents, fini: S.fini});
    const j = lire("allees.jour", {}); const old = j[S.jour]; if (!old || sem > old.semaines || (sem === old.semaines && S.contents > old.contents)){ j[S.jour] = {semaines: sem, contents: S.contents}; ecrire("allees.jour", j); } return; }
  if (S.alea){ const o = lire("allees.alea", {semaines: 0, contents: 0}); if (sem > o.semaines || (sem === o.semaines && S.contents > o.contents)) ecrire("allees.alea", {semaines: sem, contents: S.contents}); return; }
  const c = lire("allees.cartes", {}); const old = c[S.carteId] || {semaines: 0, contents: 0};
  if (sem > old.semaines || (sem === old.semaines && S.contents > old.contents)){ c[S.carteId] = {semaines: sem, contents: S.contents}; ecrire("allees.cartes", c); }
}
function finPartie(){
  S.fini = true; sauverProgres(); Fx.fin();
  const sem = semainesTerminees(), n = etoilesPour(sem);
  $("f-carte").textContent = S.nom;
  $("f-titre").textContent = n >= 3 ? "Un village parfait !" : "Le village est à bout";
  $("f-texte").textContent = `${sem} semaine${sem > 1 ? "s" : ""} tenue${sem > 1 ? "s" : ""} · ${S.contents} habitants contents`;
  $("f-etoiles").innerHTML = [1, 2, 3].map(i => `<span class="${i <= n ? "" : "vide"}">★</span>`).join("");
  $("b-rejouer").hidden = !!S.jour; $("b-rejouer").textContent = S.alea ? "Une autre carte aléatoire" : "Rejouer cette carte";
  $("fin").hidden = false;
}

/* ---------- affichage ---------- */
let aw = 390, ah = 600, hautY = 72, gauche = 0, paysage = false;
const ZOOM_DEPART = .8;   // la partie commence un peu dézoomée : on voit la ville et ses abords
const vz = {z: ZOOM_DEPART, px: 0, py: 0};   // zoom et décalage choisis à la main (molette, clic milieu ou espace + glisser)
function redim(){
  paysage = window.innerWidth > window.innerHeight * 1.15;   // en paysage : outils en colonne à gauche, carte sur toute la hauteur
  document.documentElement.classList.toggle("paysage", paysage);
  const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  hautY = paysage ? 54 : 72; gauche = paysage ? 96 : 0; aw = r.width - gauche; ah = r.height - hautY - (paysage ? 10 : 122);
  vue(); majOrientation();
}
// la caméra montre la zone ouverte (elle recule en douceur quand le village s'agrandit)
function vue(){
  const c = S ? S.cam : DEPART, cw = c.x1 - c.x0, ch = c.y1 - c.y0;
  let fit = Math.min((aw - 24) / cw, ah / ch);
  fit = Math.max(fit, paysage ? 34 : 24);   // des cases assez grandes pour tracer au doigt : la grande carte défile (glisser à deux doigts, bord de l'écran)
  cs = fit * vz.z;
  // le décalage choisi reste raisonnable : on ne perd pas la carte de vue
  const ex = Math.max(40, cs * 3), exX = Math.max(0, (cw * cs - aw) / 2) + ex, exY = Math.max(0, (ch * cs - ah) / 2) + ex;
  vz.px = Math.max(-exX, Math.min(exX, vz.px)); vz.py = Math.max(-exY, Math.min(exY, vz.py));
  ox = gauche + (aw - cw * cs) / 2 - c.x0 * cs + vz.px; oy = hautY + (ah - ch * cs) / 2 - c.y0 * cs + vz.py;
}
// molette : on zoome autour du curseur
function zoomerAutour(mx, my, f){
  const mondeX = (mx - ox) / cs, mondeY = (my - oy) / cs;
  vz.z = Math.max(.55, Math.min(2.6, vz.z * f)); vue();
  vz.px += mx - (ox + mondeX * cs); vz.py += my - (oy + mondeY * cs); vue();
}
// en paysage sur téléphone : une invite à tourner l'appareil (on peut jouer en portrait quand même)
let ignorePortrait = false;
function majOrientation(){
  const tel = matchMedia("(pointer: coarse)").matches && Math.min(window.innerWidth, window.innerHeight) < 600, portrait = window.innerHeight > window.innerWidth;
  const montrer = !!S && !S.fini && tel && portrait && !ignorePortrait;
  if (montrer === !$("tourne").hidden) return;
  $("tourne").hidden = !montrer;
  if (montrer){ S.pause = true; $("pause").hidden = false; }
}
const cx = x => ox + (x + .5) * cs, cy = y => oy + (y + .5) * cs;
// un volume (carré, rond ou hexagone) : la forme répétée vers le bas pour l'épaisseur, une ombre longue vers la droite
const FORMES = {bread: "round", book: "square", flower: "hex", cafe: "round", panier: "hex", soin: "square"};
function chemin(f, x, y, r){
  ctx.beginPath();
  if (f === "round") ctx.arc(x, y, r, 0, 7);
  else if (f === "hex"){ for (let i = 0; i < 6; i++){ const a = Math.PI / 6 + i * Math.PI / 3, px = x + Math.cos(a) * r * 1.06, py = y + Math.sin(a) * r * 1.06; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.closePath(); }
  else rr(ctx, x - r, y - r, 2 * r, 2 * r, r * .28);
}
function volume(f, x, y, r, d, pal, k, terrain){
  if (terrain){ ctx.save(); rr(ctx, terrain[0] + 2 * k, terrain[1] + 2 * k, terrain[2] - 4 * k, terrain[2] - 4 * k, 11 * k); ctx.clip(); }   // tout reste dans le terrain du commerce
  ctx.fillStyle = TH.sh; for (let i = 0; i <= d * 1.1; i += 1.4){ chemin(f, x + i * .6 + 1, y + i * .45 + 1, r); ctx.fill(); }
  ctx.fillStyle = pal[1]; for (let i = d; i > 0; i -= 1.2){ chemin(f, x - i * .3, y + i * .9, r); ctx.fill(); }
  ctx.fillStyle = pal[0]; chemin(f, x, y, r); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.6 * k; chemin(f, x, y, r - 3 * k); ctx.stroke();
  if (terrain) ctx.restore();
}
function cube(x, y, w, L, pal, k){
  ctx.fillStyle = TH.shadow; ctx.beginPath();
  ctx.moveTo(x + w, y); ctx.lineTo(x + w + L, y + L); ctx.lineTo(x + w + L, y + w + L); ctx.lineTo(x + L, y + w + L); ctx.lineTo(x, y + w); ctx.lineTo(x + w, y + w); ctx.closePath(); ctx.fill();
  ctx.fillStyle = pal[1]; rr(ctx, x + 3 * k, y + 5 * k, w, w, 4 * k); ctx.fill();
  ctx.fillStyle = pal[0]; rr(ctx, x, y, w, w, 4 * k); ctx.fill();
}
const easeOutBack = a => 1 + 2.70158 * Math.pow(a - 1, 3) + 1.70158 * Math.pow(a - 1, 2);
const easeInBack = a => 2.70158 * a * a * a - 1.70158 * a * a;
// petite bulle ronde avec l'icône d'un type, qui rebondit à l'apparition et à la disparition
// marqueur de position : goutte blanche dont la pointe (X, Y) désigne le lieu
function marqueur(X, Y, type, r, urg, k, plein, sansOmbre){
  const yc = Y - r * 1.85;
  if (!sansOmbre){ ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(X, Y + 1 * k, r * .6, r * .22, 0, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.arc(X, yc, r, .2 * Math.PI, .8 * Math.PI, true); ctx.lineTo(X, Y); ctx.closePath();
  ctx.fillStyle = plein ? TYPES[type].c[0] : TH.bubble; ctx.fill(); ctx.lineWidth = (urg ? 3 : 2.2) * k; ctx.strokeStyle = urg ? "#ef6f6c" : plein ? TH.bubble : TYPES[type].c[0]; ctx.stroke();
  dessinerIcone(ctx, type, X, yc, r / 16, plein ? "#fff" : TYPES[type].c[0], plein ? TYPES[type].c[0] : "#fff");
}
function bulleIcone(X, Y, type, sc, k){   // icône d'une voiture en route ou d'un client : le marqueur grandit depuis sa pointe
  ctx.save(); ctx.translate(X, Y + 12 * k); ctx.scale(sc, sc); marqueur(0, 0, type, 11 * k, false, k, false, true); ctx.restore();   // sans ombre au sol : elle tomberait sur la voiture
}
// les autoroutes passent au-dessus de tout : ombre portée sur ce qu'elles survolent, bord foncé, piliers, voie claire
// feux tricolores (un signal par axe, qui montre l'état) et ronds-points (anneau et îlot vert)
function pastilleFeu(x, y, etat, k){
  const col = etat === "v" ? "#4fae63" : etat === "o" ? "#f2a33a" : "#ef5350";
  ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.arc(x + 1 * k, y + 2 * k, 6.4 * k, 0, 7); ctx.fill();
  ctx.fillStyle = col; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.arc(x, y, 5.6 * k, 0, 7); ctx.stroke(); ctx.fill();
}
function dessinerEquip(k){
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const e = S.equip[idx(x, y)]; if (!e) continue;
    const X = cx(x), Y = cy(y);
    if (e === 1){   // une pastille dans chaque coin, du côté droit de ceux qui arrivent : SO et NE pour l'axe horizontal, NO et SE pour le vertical
      const d = .43 * cs, eh = etatFeu(true), ev = etatFeu(false);
      pastilleFeu(X - d, Y + d, eh, k); pastilleFeu(X + d, Y - d, eh, k); pastilleFeu(X - d, Y - d, ev, k); pastilleFeu(X + d, Y + d, ev, k);
    }
    else {
      const ri = cs * (ANNEAU - LR / 2); ctx.fillStyle = TH.edge; ctx.beginPath(); ctx.arc(X, Y, ri, 0, 7); ctx.fill(); ctx.fillStyle = "#7fb069"; ctx.beginPath(); ctx.arc(X, Y, ri - 3.5 * k, 0, 7); ctx.fill();   // îlot vert ; l'anneau est dessiné avec les routes
    }
  }
}
// extrémités en pixels ; sur un rond-point, la rampe s'arrête au bord de l'anneau et s'y raccorde
function boutsViaduc(v){
  let ax = cx(v.a[0]), ay = cy(v.a[1]), bx = cx(v.b[0]), by = cy(v.b[1]);
  const L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L, c = cs * ANNEAU;
  const ra = S.equip[idx(v.a[0], v.a[1])] === 2, rb = S.equip[idx(v.b[0], v.b[1])] === 2;
  if (ra){ ax += ux * c; ay += uy * c; } if (rb){ bx -= ux * c; by -= uy * c; }
  return [ax, ay, bx, by, ra, rb];
}
// autoroutes : un tablier en partie transparent (on voit la carte dessous), opaque aux deux bouts où il descend en rampe et s'élargit jusqu'à la largeur de la route
let calque = null;
function dessinerViaducs(k){
  if (!S.viaducs.length) return;
  if (!calque) calque = document.createElement("canvas");
  if (calque.width !== cv.width || calque.height !== cv.height){ calque.width = cv.width; calque.height = cv.height; }
  const c = calque.getContext("2d"), lr = cs * LR, rampe = cs * .8, dt = cs * .22, db = cs * .3;
  ctx.lineCap = "round";
  for (const v of S.viaducs){
    const [ax, ay, bx, by, ra, rb] = boutsViaduc(v), L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux;
    // ombre portée et piles, sur la carte (seulement la partie en l'air)
    const f = Math.min(.45, rampe / L), sx = ax + (bx - ax) * f, sy = ay + (by - ay) * f, tx = bx - (bx - ax) * f, ty = by - (by - ay) * f;
    ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = cs * .2; ctx.beginPath(); ctx.moveTo(sx + 3 * k, sy + 5 * k); ctx.lineTo(tx + 3 * k, ty + 5 * k); ctx.stroke();
    const n = Math.max(1, Math.round(v.len)); ctx.fillStyle = "rgba(0,0,0,.16)";
    for (let i = 1; i < n; i++){ const t = i / n; if (t < f || t > 1 - f) continue; ctx.beginPath(); ctx.arc(ax + (bx - ax) * t + 3 * k, ay + (by - ay) * t + 5 * k, 2.2 * k, 0, 7); ctx.fill(); }
    // le tablier dessiné à part, puis posé avec une transparence qui croît vers le milieu
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, calque.width, calque.height); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = "round";
    const bout = (px, py, sgn, rondPt) => {   // rampe : trapèze de la largeur de la route au bout, de la largeur du tablier plus loin
      const qx = px + ux * sgn * rampe, qy = py + uy * sgn * rampe, w0 = rondPt ? db : lr + 7 * k;
      c.beginPath(); c.moveTo(px + nx * w0 / 2, py + ny * w0 / 2); c.lineTo(qx + nx * db / 2, qy + ny * db / 2); c.lineTo(qx - nx * db / 2, qy - ny * db / 2); c.lineTo(px - nx * w0 / 2, py - ny * w0 / 2); c.closePath(); c.fill();
    };
    const trace = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); };
    // bord : couleur des routes sur les rampes, bord plus foncé de l'autoroute sur la partie en l'air
    c.strokeStyle = TH.ring; c.lineWidth = db; c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke();
    c.fillStyle = TH.edge; bout(ax, ay, 1, ra); bout(bx, by, -1, rb);
    if (!ra){ c.beginPath(); c.arc(ax, ay, (lr + 7 * k) / 2, 0, 7); c.fill(); } if (!rb){ c.beginPath(); c.arc(bx, by, (lr + 7 * k) / 2, 0, 7); c.fill(); }
    trace(dt, TH.road); c.fillStyle = TH.road;
    const bout2 = (px, py, sgn, rondPt) => { const qx = px + ux * sgn * rampe, qy = py + uy * sgn * rampe, w0 = (rondPt ? db : lr) - (db - dt);
      c.beginPath(); c.moveTo(px + nx * w0 / 2, py + ny * w0 / 2); c.lineTo(qx + nx * dt / 2, qy + ny * dt / 2); c.lineTo(qx - nx * dt / 2, qy - ny * dt / 2); c.lineTo(px - nx * w0 / 2, py - ny * w0 / 2); c.closePath(); c.fill(); };
    bout2(ax, ay, 1, ra); bout2(bx, by, -1, rb);
    if (!ra){ c.beginPath(); c.arc(ax, ay, lr / 2, 0, 7); c.fill(); } if (!rb){ c.beginPath(); c.arc(bx, by, lr / 2, 0, 7); c.fill(); }
    c.strokeStyle = TH.zone; c.lineWidth = 1.3 * k; c.setLineDash([6 * k, 6 * k]); c.beginPath(); c.moveTo(sx, sy); c.lineTo(tx, ty); c.stroke(); c.setLineDash([]);
    // masque : opaque sur les rampes, transparent au milieu
    const g = c.createLinearGradient(ax, ay, bx, by), f2 = Math.min(.5, f + .12);
    g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(f, "rgba(0,0,0,1)"); g.addColorStop(f2, "rgba(0,0,0,.6)"); g.addColorStop(1 - f2, "rgba(0,0,0,.6)"); g.addColorStop(1 - f, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,1)");
    c.globalCompositeOperation = "destination-in"; c.fillStyle = g; c.fillRect(-1e4, -1e4, 2e4, 2e4); c.globalCompositeOperation = "source-over";
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(calque, 0, 0); ctx.restore();
  }
}
// pendant le tracé d'une autoroute : la ligne qui suit le doigt, verte si on peut la poser
function apercuAutoroute(k){
  if (!doigt || !doigt.auto || !doigt.cur) return;
  const a = doigt.auto.a, b = doigt.cur, ok = autoroutePossible(a, b) === "";
  ctx.strokeStyle = ok ? "#4fae63" : "#ef6f6c"; ctx.lineWidth = cs * .22; ctx.lineCap = "round"; ctx.setLineDash([9 * k, 8 * k]);
  ctx.beginPath(); ctx.moveTo(cx(a[0]), cy(a[1])); ctx.lineTo(cx(b[0]), cy(b[1])); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(cx(a[0]), cy(a[1]), cs * .3, 0, 7); ctx.stroke();
  if (ok){ ctx.beginPath(); ctx.arc(cx(b[0]), cy(b[1]), cs * .3, 0, 7); ctx.stroke(); }
}
function pop(b){ const a = Math.min(1, (S.t - b.ne) / .45); return a >= 1 ? 1 : 1 + Math.sin(a * Math.PI) * .18 - (1 - a) * (1 - a); }
// surface des routes adoucie : le liseré et la voie claire sont dessinés chacun sur un calque, puis flou + seuil (filtre SVG fabriqué ici) ;
// tous les raccords (diagonales, entrées des terrains, croisements) deviennent des courbes sans cran, quoi qu'il arrive.
// Les calques sont gardés tant que rien ne change (cle), et couvrent l'écran plus une marge : un déplacement de la carte ne refait rien.
// garde la partie d'un polygone où (P - C)·n <= lim (découpe de Sutherland-Hodgman par un demi-plan)
function couperPoly(poly, nx, ny, Cx, Cy, lim){
  const f = P => (P[0] - Cx) * nx + (P[1] - Cy) * ny - lim, out = [];
  for (let i = 0; i < poly.length; i++){
    const A = poly[i], B = poly[(i + 1) % poly.length], fa = f(A), fb = f(B);
    if (fa <= 0) out.push(A);
    if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)){ const t = fa / (fa - fb); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
  }
  return out;
}
const surf = {cle: "", vu: "", t: 0, cout: 0, ox: 0, oy: 0, ok: null, brut: null, l: null, v: null};
function filtreGoo(nom, sd, pente){
  const id = "goo-" + nom + "-" + sd + "-" + pente; if (document.getElementById(id)) return id;
  let svg = document.getElementById("goo-defs");
  if (!svg){ svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.id = "goo-defs"; svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute"; document.body.appendChild(svg); }
  const f = document.createElementNS("http://www.w3.org/2000/svg", "filter"); f.id = id; f.setAttribute("x", "-5%"); f.setAttribute("y", "-5%"); f.setAttribute("width", "110%"); f.setAttribute("height", "110%"); f.setAttribute("color-interpolation-filters", "sRGB");
  f.innerHTML = '<feGaussianBlur stdDeviation="' + sd + '"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ' + pente + ' ' + (-.5 * pente + .5) + '"/>';
  svg.appendChild(f); return id;
}
function surfaceRoutes(cle, lisere, voie){
  if (surf.ok === null){ try { const t = document.createElement("canvas").getContext("2d"); t.filter = "blur(1px)"; surf.ok = t.filter === "blur(1px)"; } catch (e){ surf.ok = false; } }
  if (!surf.ok){ lisere(); voie(); return; }
  const M = 120, Wc = cv.width + Math.round(2 * M * dpr), Hc = cv.height + Math.round(2 * M * dpr), now = performance.now();
  if (!surf.brut){ surf.brut = document.createElement("canvas"); surf.l = document.createElement("canvas"); surf.v = document.createElement("canvas"); }
  const perime = cle !== surf.cle || Math.abs(ox - surf.ox) > M * .9 || Math.abs(oy - surf.oy) > M * .9 || surf.l.width !== Wc || surf.l.height !== Hc;
  if (perime){
    // le flou coûte cher : pendant qu'on trace, zoome, déplace la carte ou qu'un bâtiment apparaît, dessin direct ; on adoucit une fois l'image posée (150 ms)
    const vu = cle + "|" + Math.round(ox / M) + "," + Math.round(oy / M) + "|" + Wc + "x" + Hc;
    if (vu !== surf.vu){ surf.vu = vu; surf.t = now; }
    // appareil rapide (adoucissement en moins de 25 ms) : tout de suite ; sinon on attend que l'image soit posée (et que le doigt soit levé)
    if (surf.cout > 25 && (now - surf.t < 150 || doigt)){ lisere(); voie(); return; }
    for (const c of [surf.brut, surf.l, surf.v]) if (c.width !== Wc || c.height !== Hc){ c.width = Wc; c.height = Hc; }
    const b = surf.brut.getContext("2d"), garde = ctx, sd = Math.max(1, Math.round(cs * dpr * .07 * 2) / 2);
    for (const [nom, fn, s] of [["l", lisere, sd * 1.25], ["v", voie, sd]]){
      b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, Wc, Hc); b.setTransform(dpr, 0, 0, dpr, M * dpr, M * dpr);
      ctx = b; try { fn(); } finally { ctx = garde; }
      const o = surf[nom].getContext("2d"); o.clearRect(0, 0, Wc, Hc); o.filter = "url(#" + filtreGoo(nom, s, 10) + ")"; o.drawImage(surf.brut, 0, 0); o.filter = "none";
    }
    surf.cle = cle; surf.ox = ox; surf.oy = oy;
    const c = performance.now() - now; surf.cout = surf.cout ? surf.cout * .7 + c * .3 : c;
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const X = Math.round((ox - surf.ox - M) * dpr), Y = Math.round((oy - surf.oy - M) * dpr);
  ctx.drawImage(surf.l, X, Y); ctx.drawImage(surf.v, X, Y); ctx.restore();
}
function dessiner(){
  if (!S){ ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = TH.ground; ctx.fillRect(0, 0, cv.width, cv.height); return; }
  const k = cs / 40;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = cv.width / dpr, h = cv.height / dpr;
  ctx.fillStyle = TH.ground; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = TH.blob;
  for (const [bx, by, br] of S.blobs){ ctx.beginPath(); ctx.arc(ox + bx * cs, oy + by * cs, br * cs, 0, 7); ctx.fill(); }
  // eau : rive puis eau, en traits arrondis d'une case à l'autre (une rivière d'une case reste fine, un lac garde ses rives douces)
  const tracerEau = () => { ctx.beginPath();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (!S.eau[idx(x, y)]) continue; const X = cx(x), Y = cy(y); ctx.moveTo(X, Y); ctx.lineTo(X, Y);
      if (x + 1 < W && S.eau[idx(x + 1, y)]){ ctx.moveTo(X, Y); ctx.lineTo(X + cs, Y); } if (y + 1 < H && S.eau[idx(x, y + 1)]){ ctx.moveTo(X, Y); ctx.lineTo(X, Y + cs); }
      for (const sx of [-1, 1]) if (y + 1 < H && dans(x + sx, y + 1) && S.eau[idx(x + sx, y + 1)]){ ctx.moveTo(X, Y); ctx.lineTo(X + sx * cs, Y + cs); } }
    ctx.stroke(); };
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = TH.bank; ctx.lineWidth = cs * 1.3; tracerEau();
  ctx.strokeStyle = TH.water; ctx.lineWidth = cs * 1.02; tracerEau();
  // arbres : ils rapetissent puis disparaissent quand une route, un bâtiment ou un équipement prend leur case
  for (const a of S.arbres || []){
    const pris = S.route[a.i] || S.bat[a.i] || S.reserve[a.i]; a.s += ((pris ? 0 : 1) - a.s) * .18; if (a.s < .03) continue;
    const X = ox + a.x * cs, Y = oy + a.y * cs, r = a.r * cs * a.s;
    ctx.fillStyle = TH.shadow; ctx.beginPath(); ctx.arc(X + r * .2, Y + r * .35, r, 0, 7); ctx.fill();
    ctx.fillStyle = TH.arbre[0]; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill();
    ctx.fillStyle = TH.arbre[1]; ctx.beginPath(); ctx.arc(X - r * .28, Y - r * .3, r * .55, 0, 7); ctx.fill();
  }
  // terrain pas encore ouvert : voilé ; le terrain qui vient de s'ouvrir se dévoile peu à peu
  const tNow = performance.now();
  ctx.fillStyle = TH.ground;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const al = ouvert(x, y) ? .62 * (1 - Math.min(1, (tNow - S.ouvAt[idx(x, y)]) / 3500)) : .62;
    if (al > .01){ ctx.globalAlpha = al; ctx.fillRect(ox + x * cs - .5, oy + y * cs - .5, cs + 1, cs + 1); }
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = TH.zone; ctx.lineWidth = 2.5 * k; ctx.setLineDash([8 * k, 7 * k]); ctx.lineCap = "butt";
  ctx.strokeRect(ox + S.ouv.x0 * cs, oy + S.ouv.y0 * cs, (S.ouv.x1 - S.ouv.x0) * cs, (S.ouv.y1 - S.ouv.y0) * cs);
  ctx.setLineDash([]);
  // pendant le tracé : une grille discrète sous le doigt, et les portes qui attendent une route respirent
  if (S.grilleA > .02){
    ctx.globalAlpha = S.grilleA * .5; ctx.strokeStyle = TH.zone; ctx.lineWidth = 1.2 * k; ctx.lineCap = "butt"; ctx.beginPath();
    for (let gx = S.ouv.x0; gx <= S.ouv.x1; gx++){ ctx.moveTo(ox + gx * cs, oy + S.ouv.y0 * cs); ctx.lineTo(ox + gx * cs, oy + S.ouv.y1 * cs); }
    for (let gy = S.ouv.y0; gy <= S.ouv.y1; gy++){ ctx.moveTo(ox + S.ouv.x0 * cs, oy + gy * cs); ctx.lineTo(ox + S.ouv.x1 * cs, oy + gy * cs); }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  // routes : fines, coins arrondis ; vers un bâtiment la route s'arrête au bord de son terrain (seulement par sa porte)
  const segs = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    if (!S.route[idx(x, y)]) continue;
    const eauC = S.eau[idx(x, y)];
    segs.push([x, y, x, y, cx(x), cy(y), eauC]);
    for (const [k, [dx, dy]] of DIRS.entries()){
      const nx = x + dx, ny = y + dy; if (!dans(nx, ny)) continue;
      const nb = S.bat[idx(nx, ny)];
      if (nb){ if (k < 4 && nb.px === x && nb.py === y){ const l = cs * (nb.k === "commerce" ? .6 : 1 - DEMI_M + .1); segs.push([x, y, nx, ny, cx(x) + dx * l, cy(y) + dy * l, eauC]); } }
      else if (k % 2 === 0 && S.route[idx(nx, ny)] && liee(idx(x, y), k)) segs.push([x, y, nx, ny, cx(nx), cy(ny), eauC || S.eau[idx(nx, ny)]]);
    }
  }
  // portes pas encore reliées : un petit bout de route pâle montre où brancher la route
  const portes = [];
  for (const b of S.maisons.concat(S.commerces)) if (!S.route[idx(b.px, b.py)]){
    if (b.k === "commerce"){ const p0 = loc2carte(b, b.pl, 1.46), p1 = loc2carte(b, b.pl, 1.88); portes.push([cx(p0[0]), cy(p0[1]), cx(p1[0]), cy(p1[1])]); continue; }
    portes.push([cx(b.x) + b.dx * cs * (DEMI_M - .04), cy(b.y) + b.dy * cs * (DEMI_M - .04), cx(b.x) + b.dx * cs * .86, cy(b.y) + b.dy * cs * .86]);
  }
  // le réseau, case par case : chaque case dessine sa moitié de chaque branche (jusqu'au milieu du bord), un virage devient une courbe, un rond-point est un anneau dont les branches partent du bord
  // congé : un coin arrondi entre deux bords de route qui se croisent à angle droit (E = coin, a et b = directions des deux bords)
  // (les côtés droits débordent d'un pixel dans la route : pas de fine ligne due à l'anticrénelage)
  const conge = (Ex, Ey, ax, ay, bx, by, rf) => { if (rf <= .5) return; const o = 1;
    ctx.moveTo(Ex - (ax + bx) * o, Ey - (ay + by) * o); ctx.lineTo(Ex + ax * rf - bx * o, Ey + ay * rf - by * o); ctx.lineTo(Ex + ax * rf, Ey + ay * rf);
    ctx.arcTo(Ex, Ey, Ex + bx * rf, Ey + by * rf, rf); ctx.lineTo(Ex + bx * rf - ax * o, Ey + by * rf - ay * o); ctx.closePath(); };
  const RF = cs * .26;   // rayon des coins arrondis des croisements (sur le bord de la voie claire)
  // devant une porte : écart entre le bord de la route et le terrain, rayon du coin du terrain ; le coin du croisement prend le reste (les deux arcs se rejoignent)
  // entrée d'un terrain (route sur la porte) : d = de la route vers le terrain, E0 = milieu du bord du terrain face à la route ;
  // de chaque côté (p = ±1), l'arc d'entrée rT et le coin arrondi du terrain se partagent la place jusqu'au bout du bord (une courbe en S)
  const entree = b => {
    if (!S.route[idx(b.px, b.py)] || pop(b) < 1) return null;
    let dx, dy, E0x, E0y, t, X0, X1, Y0, Y1, cr, ecart;
    const Cx = cx(b.px), Cy = cy(b.py);
    if (b.k === "commerce"){
      const r = b.zone ? null : b.r; if (!r) return null;
      dx = Math.max(r.x0, Math.min(r.x1, b.px)) - b.px; dy = Math.max(r.y0, Math.min(r.y1, b.py)) - b.py; if (Math.abs(dx) + Math.abs(dy) !== 1) return null;
      E0x = Cx + dx * (cs / 2 + 3 * k); E0y = Cy + dy * (cs / 2 + 3 * k);
      X0 = cx(r.x0) - cs / 2 + 3 * k; X1 = cx(r.x1) + cs / 2 - 3 * k; Y0 = cy(r.y0) - cs / 2 + 3 * k; Y1 = cy(r.y1) + cs / 2 - 3 * k; cr = 12 * k; ecart = cs / 2 + 3 * k - lr / 2;
    } else {
      dx = -b.dx; dy = -b.dy; t = 17 * k * TAILLE_M[Math.min(4, b.besoins.length)];
      E0x = cx(b.x) - dx * t; E0y = cy(b.y) - dy * t;
      X0 = cx(b.x) - t; X1 = cx(b.x) + t; Y0 = cy(b.y) - t; Y1 = cy(b.y) + t; cr = 8 * k; ecart = cs - t - lr / 2;
    }
    const rayons = [cr, cr, cr, cr], rT = {}, ext = [], hw = lr / 2, i0 = idx(b.px, b.py);
    const bras = (ux, uy) => dans(b.px + ux, b.py + uy) && S.route[idx(b.px + ux, b.py + uy)] && liee(i0, kDir(ux, uy));
    // commerce dont la route part seulement en diagonale de la case de la porte : un raccord d'un seul tenant, le terrain prolongé
    // jusqu'aux deux bords de la route en biais (les bords de la route filent droit jusqu'au terrain, sans marche ni creux)
    if (b.k === "commerce"){
      const diags = [[1, 1], [1, -1], [-1, 1], [-1, -1]].filter(([ux, uy]) => bras(ux, uy));
      if (diags.length === 1 && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ux, uy]) => (ux !== dx || uy !== dy) && bras(ux, uy))){
        const [ux, uy] = diags[0].map(v => v / Math.SQRT2), px = -dy, py = dx, D = cs / 2 + 3 * k;
        const vs = (px ? [X0 - Cx, X1 - Cx].map(v => v * px) : [Y0 - Cy, Y1 - Cy].map(v => v * py)).sort((a, c) => a - c);
        const Q = (sA, v) => [Cx + dx * sA + px * v, Cy + dy * sA + py * v];
        // un bout de route droit jusqu'au milieu de la case de la porte, puis le virage à 45° ; du côté opposé au virage, si le bord du terrain est proche,
        // le bout de route s'élargit jusqu'à lui : le bord du terrain descend tout droit et devient le bord de la route
        const lat = Math.sign(diags[0][0] * px + diags[0][1] * py), vO = lat > 0 ? (-vs[0] - hw < RF + cr ? vs[0] : -hw) : (vs[1] - hw < RF + cr ? vs[1] : hw), vI = lat > 0 ? hw : -hw;
        // un seul contour : bord du terrain (ou du bout droit) jusqu'à sa rencontre avec le bord de la route en biais, puis ce bord, sans marche ni creux
        const nA = [-uy, ux], nB = [uy, -ux], nO = (nA[0] * px + nA[1] * py) * vO > 0 ? nA : nB, nI = nO === nA ? nB : nA;
        const coupe = (n, v) => Q((hw - v * (n[0] * px + n[1] * py)) / (n[0] * dx + n[1] * dy), v);   // le côté v = cte rencontre le bord de la route (n·(P - C) = hw)
        const F = n => [Cx + ux * cs * .5 + n[0] * hw, Cy + uy * cs * .5 + n[1] * hw];
        const poly = [Q(D + cr + 2, vO), coupe(nO, vO), F(nO), F(nI), coupe(nI, vI), Q(D + cr + 2, vI)];
        for (const sg of [1, -1]) rT[(-dy * sg) + "," + (dx * sg)] = {rT: 0, rN: RF};
        return {dx, dy, E0x, E0y, rayons, rT, ext, raccord: [poly]};
      }
    }
    const coin = (sx, sy) => sy < 0 ? (sx < 0 ? 0 : 1) : (sx > 0 ? 2 : 3);
    const D = b.k === "commerce" ? cs / 2 + 3 * k : cs - t;   // du bord du terrain au milieu de la case devant la porte
    for (const sgn of [1, -1]){
      const px = -dy * sgn, py = dx * sgn, L = px > 0 ? X1 - Cx : px < 0 ? Cx - X0 : py > 0 ? Y1 - Cy : Cy - Y0, place = L - hw;
      const sx = px || -dx, sy = py || -dy;
      // commerce dont la porte est au bout du bord : le terrain s'étend jusqu'au bord extérieur de la route (bord droit, coin arrondi), comme un parking qui longe la rue
      if (b.k === "commerce" && place > 0 && place < RF + cr){
        const versP = bras(px, py), droit = bras(-dx, -dy), n1 = dans(b.px - dx, b.py - dy) ? idx(b.px - dx, b.py - dy) : -1;
        // la route file tout droit puis tourne de l'autre côté à la case suivante : le terrain va jusqu'à ce virage (bords alignés)
        const virage = droit && n1 >= 0 && liee(n1, kDir(-px, -py)) && !liee(n1, kDir(-dx, -dy)) && !liee(n1, kDir(px, py)) && !S.bat[n1];
        // seule une diagonale part de la porte : le terrain s'arrête au milieu de la case de la porte, la route en biais part de là
        // ou la route file tout droit puis repart en diagonale au-dessus du terrain : pas de marche en S, le terrain s'arrête aussi au milieu de la case
        const diag = (!versP && !droit && !bras(px, py) && [[-dx + px, -dy + py], [-dx - px, -dy - py]].some(([ux, uy]) => bras(ux, uy)))
          || (droit && n1 >= 0 && !virage && liee(n1, kDir(-dx + px, -dy + py)));
        const U = versP ? D - hw : virage ? D + cs + hw : diag ? D : D + hw, demi = Math.max(0, (L - hw) / 2);
        const P = (u, v) => [E0x - dx * u + px * v, E0y - dy * u + py * v], A = P(-cr, 0), B = P(U, L);
        const x0 = Math.min(A[0], B[0]), y0 = Math.min(A[1], B[1]), rx = [0, 0, 0, 0];
        // coin extérieur arrondi ; si la route repart tout droit, le coin et l'arc vers la route se partagent la marche
        if (!versP) rx[coin(px !== 0 ? px : -dx, py !== 0 ? py : -dy)] = droit && !virage && !diag ? Math.min(cr, demi) : cr;
        ext.push({x: x0, y: y0, w: Math.abs(A[0] - B[0]), h: Math.abs(A[1] - B[1]), r: rx,
          conge: versP ? [...P(U, L), px, py, dx, dy] : droit && !virage && !diag ? [...P(D + hw, hw), -dx, -dy, px, py] : null, rc: versP ? null : demi});
        if (virage){   // la case du virage : une bande le long de la route, du bord de la case jusqu'au coin arrondi (le coin du virage ne dépasse pas)
          const A2 = P(D + cs - hw, -cs / 2), B2 = P(U, L), r2 = [0, 0, 0, 0]; r2[coin(px !== 0 ? px : -dx, py !== 0 ? py : -dy)] = cr;
          ext.push({x: Math.min(A2[0], B2[0]), y: Math.min(A2[1], B2[1]), w: Math.abs(A2[0] - B2[0]), h: Math.abs(A2[1] - B2[1]), r: r2, conge: null, rc: null});
        }
        rayons[coin(sx, sy)] = 0; rT[px + "," + py] = {rT: 0, rN: RF};
        continue;
      }
      // arc d'entrée : au plus la moitié de l'écart (la poche entre terrain et route se termine en U) ; bord court : arc et coin du terrain se le partagent
      const aMax = Math.min(RF, ecart / 2); let c = cr, a = Math.min(aMax, place - cr);
      if (place < 2 * cr){ c = Math.max(0, Math.min(cr, place / 2)); a = Math.max(0, Math.min(aMax, place - c)); }
      rayons[coin(sx, sy)] = c;
      rT[px + "," + py] = {rT: a, rN: Math.max(0, Math.min(RF, ecart - a))};
    }
    return {dx, dy, E0x, E0y, rayons, rT, ext};
  };
  const ecartTerrain = b => b.k === "commerce" ? cs / 2 + 3 * k - lr / 2 : cs - 17 * k * TAILLE_M[Math.min(4, b.besoins.length)] - lr / 2;   // de la route d'à côté au bord du terrain
  const rNPorte = (a, b) => { if (!a.porte) return RF; const q = a.ent && a.ent.rT[b.dx + "," + b.dy]; return q ? q.rN : RF; };
  const tracerSegs = pont => {
    const h = ctx.lineWidth / 2, conges = [];
    ctx.beginPath();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const i0 = idx(x, y); if (!S.route[i0]) continue;
      const X = cx(x), Y = cy(y), eauC = !!S.eau[i0], rond = S.equip[i0] === 2, arms = [];
      for (const [kk, [dx, dy]] of DIRS.entries()){
        const nx = x + dx, ny = y + dy; if (!dans(nx, ny)) continue;
        const nb = S.bat[idx(nx, ny)];
        if (nb){ if (kk < 4 && nb.px === x && nb.py === y){ const l = cs * (nb.k === "commerce" ? .6 : 1 - DEMI_M + .1); const ent = entree(nb); if (!(ent && ent.raccord)) arms.push({kk, dx, dy, ex: X + dx * l, ey: Y + dy * l, p: eauC, porte: true, ent}); } }
        else if (S.route[idx(nx, ny)] && liee(i0, kk)){
          const p = eauC || !!S.eau[idx(nx, ny)];
          if (kk < 4) arms.push({kk, dx, dy, ex: X + dx * cs * .5, ey: Y + dy * cs * .5, p});
          else if (kk % 2 === 0) arms.push({kk, dx, dy, ex: cx(nx), ey: cy(ny), p, diag: true});
          else arms.push({kk, dx, dy, p, diag: true, saute: true});   // l'autre case dessine cette diagonale, mais elle compte pour savoir si on est dans un virage
        }
      }
      const ok = a => pont === undefined || !!a.p === pont;
      const r = rond ? cs * ANNEAU : 0;
      if (rond && ok({p: eauC})){ ctx.moveTo(X + r, Y); ctx.arc(X, Y, r, 0, 7); }
      if (!rond && arms.length === 2 && arms.every(a => !a.diag && !a.porte) && (arms[0].kk ^ 1) !== arms[1].kk){
        if (ok({p: eauC || arms[0].p || arms[1].p})){ ctx.moveTo(arms[0].ex, arms[0].ey); ctx.quadraticCurveTo(X, Y, arms[1].ex, arms[1].ey); }
        continue;
      }
      if (!arms.length && ok({p: eauC})){ ctx.moveTo(X, Y); ctx.lineTo(X, Y); }
      for (const a of arms){
        if (a.saute || !ok(a)) continue;
        const L = Math.hypot(a.dx, a.dy) || 1;
        ctx.moveTo(X + a.dx / L * r, Y + a.dy / L * r); ctx.lineTo(a.ex, a.ey);
      }
      // coins arrondis entre deux branches à angle droit (croisement, T, virage vers une porte)
      if (!rond) for (const a of arms) for (const b of arms){
        if (a.diag || b.diag || a.kk >= b.kk || a.dx * b.dx + a.dy * b.dy !== 0 || !ok(a) || !ok(b)) continue;
        // un terrain dans le coin (case en diagonale) : poche étroite entre la route et le terrain, l'arc n'en prend que la moitié
        const nd = dans(x + a.dx + b.dx, y + a.dy + b.dy) && S.bat[idx(x + a.dx + b.dx, y + a.dy + b.dy)], rDiag = nd ? ecartTerrain(nd) / 2 : RF;
        conges.push([X + (a.dx + b.dx) * h, Y + (a.dy + b.dy) * h, a.dx, a.dy, b.dx, b.dy, Math.min(rNPorte(a, b), rNPorte(b, a), rDiag)]);
      }
      // une route droite qui part en diagonale (angle de 135°) : le coin intérieur est arrondi aussi, pas de cran
      if (!rond) for (const a of arms) for (const b of arms){
        if (a.diag || !b.diag || !ok(a) || !ok(b) || a.dx * b.dx + a.dy * b.dy !== -1) continue;
        const bx = b.dx / Math.SQRT2, by = b.dy / Math.SQRT2, mx = a.dx + bx, my = a.dy + by, ml = Math.hypot(mx, my), e = h / Math.sin(Math.PI * 3 / 8) / ml;
        conges.push([X + mx * e, Y + my * e, a.dx, a.dy, bx, by, RF * 3]);
      }
    }
    ctx.stroke();
    if (conges.length){ ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); for (const c of conges) conge(c[0], c[1], c[2], c[3], c[4], c[5], c[6] - (h - lr / 2)); ctx.fill(); }
  };
  // coins arrondis là où une route entre sur le terrain d'un bâtiment (e = épaisseur du liseré, 0 pour la voie claire)
  const congesTerrains = e => {
    ctx.beginPath();
    for (const b of S.maisons.concat(S.commerces)){
      const en = entree(b); if (!en) continue;
      const {dx, dy, E0x, E0y} = en, hw = lr / 2 + e;
      for (const sgn of [1, -1]){ const px = -dy * sgn, py = dx * sgn; conge(E0x - dx * e + px * hw, E0y - dy * e + py * hw, px, py, -dx, -dy, en.rT[px + "," + py].rT - e); }
      for (const x of en.ext) if (x.conge){ const [Ex, Ey, ax, ay, bx, by] = x.conge; conge(Ex + (ax + bx) * e, Ey + (ay + by) * e, ax, ay, bx, by, (x.rc !== null ? Math.min(RF, x.rc) : Math.min(RF, ecartTerrain(b) / 2)) - e); }
    }
    ctx.fill();
  };
  const tracerPortes = () => { ctx.beginPath(); for (const [a0, b0, a1, b1] of portes){ ctx.moveTo(a0, b0); ctx.lineTo(a1, b1); } ctx.stroke(); };
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  const lr = cs * LR;   // routes larges : deux voies où les voitures se croisent
  ctx.globalAlpha = .55; ctx.strokeStyle = TH.edge; ctx.lineWidth = lr + 7 * k; tracerPortes(); ctx.globalAlpha = 1;
  // les terrains des bâtiments (parking des commerces, petit terrain des maisons) : même liseré que les routes, le terrain et la route qui y entre se fondent
  const plotRect = (r, sc, rayons) => { const x0 = cx(r.x0) - cs / 2, y0 = cy(r.y0) - cs / 2, w = (r.x1 - r.x0 + 1) * cs, h = (r.y1 - r.y0 + 1) * cs, m = 3 * k, gx = x0 + w / 2, gy = y0 + h / 2;
    rr(ctx, gx - (w / 2 - m) * sc, gy - (h / 2 - m) * sc, (w - 2 * m) * sc, (h - 2 * m) * sc, rayons || 12 * k); };
  const terrains = trait => { const f = () => { if (trait) ctx.stroke(); ctx.fill(); };
    for (const z of S.zones){ const ra = z.a.r, rb = z.b ? z.b.r : z.slot.r; plotRect({x0: Math.min(ra.x0, rb.x0), y0: Math.min(ra.y0, rb.y0), x1: Math.max(ra.x1, rb.x1), y1: Math.max(ra.y1, rb.y1)}, 1); f(); }
    for (const b of S.commerces){ if (b.zone) continue; const en = entree(b);
      if (en) for (const x of en.ext){ rr(ctx, x.x, x.y, x.w, x.h, x.r); f(); }
      if (en && en.raccord) en.raccord.forEach((pl, j) => { if (pl.length < 3) return; ctx.beginPath(); pl.forEach(([X, Y], i) => i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y)); ctx.closePath(); f(); });
      plotRect(b.r, pop(b), en && en.rayons); f(); }
    for (const m of S.maisons){ const x = cx(m.x), y = cy(m.y), sc = pop(m) * TAILLE_M[Math.min(4, m.besoins.length)], en = entree(m); rr(ctx, x - 17 * k * sc, y - 17 * k * sc, 34 * k * sc, 34 * k * sc, en ? en.rayons : 8 * k); f(); }
  };
  // deux passes : tout le liseré (routes, ponts, terrains), puis toute la voie claire
  const lisere = () => { ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = TH.edge; ctx.lineWidth = lr + 7 * k; tracerSegs(false);
    ctx.strokeStyle = TH.pont; ctx.lineWidth = lr + 9 * k; tracerSegs(true);   // un pont : la route garde son tracé, avec un contour sombre
    ctx.fillStyle = ctx.strokeStyle = TH.edge; ctx.lineWidth = 7 * k; terrains(true); congesTerrains(3.5 * k); };
  const voie = () => { ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.fillStyle = TH.road; terrains(false);
    ctx.strokeStyle = TH.road; ctx.lineWidth = lr; tracerSegs();
    ctx.fillStyle = TH.road; congesTerrains(0); };
  let cle = cs.toFixed(2) + "|" + dpr + "|" + cv.width + "x" + cv.height + "|" + TH.road + TH.edge + TH.pont + "|" + S.zones.map(z => z.b ? 2 : 1).join("");
  { let hh = 0; for (let i = 0; i < S.route.length; i++) hh = (Math.imul(hh, 31) + S.route[i] + S.lien[i] * 3 + S.equip[i] * 1031) | 0; cle += "|" + hh; }
  for (const b of S.maisons.concat(S.commerces)) cle += "|" + b.x + "," + b.y + "," + b.px + "," + b.py + "," + Math.round(pop(b) * 200) + "," + (b.besoins ? b.besoins.length : 0) + "," + (b.r ? b.r.x0 + "," + b.r.y0 + "," + b.r.x1 + "," + b.r.y1 : "");
  surfaceRoutes(cle, lisere, voie);
  ctx.globalAlpha = .55; ctx.fillStyle = ctx.strokeStyle = TH.road; ctx.lineWidth = lr; tracerPortes(); ctx.globalAlpha = 1;
  // trafic : un tronçon chargé passe à l'orange, puis au rouge
  const idr = (x, y) => S.route[idx(x, y)] ? S.chaud[idx(x, y)] : 0;
  for (const [col, lo, hi] of [["#ffb347", 1.7, 2.6], ["#ef6f6c", 2.6, 99]]){
    ctx.strokeStyle = col; ctx.lineWidth = cs * LR * .65; ctx.beginPath(); let n = 0;
    for (const [x0, y0, x1, y1] of segs){ if (!S.route[idx(x0, y0)] || (S.bat[idx(x1, y1)])) continue; const hh = Math.max(idr(x0, y0), (x1 !== x0 || y1 !== y0) ? idr(x1, y1) : 0); if (hh >= lo && hh < hi){ ctx.moveTo(cx(x0), cy(y0)); ctx.lineTo(cx(x1), cy(y1)); n++; } }
    if (n) ctx.stroke();
  }
  // l'emplacement du second commerce d'une zone double, en pointillé tant qu'il n'est pas arrivé
  for (const z of S.zones) if (!z.b){ const s = z.slot, r = s.r, X = cx(s.x), Y = cy(s.y), w = (r.x1 - r.x0 + 1) * cs * .7, h = (r.y1 - r.y0 + 1) * cs * .7; ctx.strokeStyle = TH.zone; ctx.lineWidth = 2.2 * k; ctx.setLineDash([6 * k, 5 * k]); rr(ctx, X - w / 2, Y - h / 2, w, h, 10 * k); ctx.stroke(); ctx.setLineDash([]); }
  // commerces : le bâtiment à l'opposé de la porte, les places de parking du côté de la porte (tournés selon la porte)
  for (const b of S.commerces.slice().sort((a, c) => a.y - c.y)){
    const x = cx(b.x), y = cy(b.y), sc = pop(b), pal = TYPES[b.type].c, th = angPorte(b);
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
    // parking en épi : traits de séparation inclinés, du côté de la porte
    ctx.save(); ctx.translate(x, y); ctx.rotate(th);
    ctx.strokeStyle = TH.edge; ctx.lineWidth = 1.1 * k; ctx.lineCap = "round"; ctx.globalAlpha = .7; ctx.beginPath();
    { const ax = APPROCHE[0] - BAIE[0], ay = APPROCHE[1] - BAIE[1], al = Math.hypot(ax, ay), hx = ax / al * .17, hy = ay / al * .17;   // dans l'axe des voitures garées, un peu plus longs qu'elles
      for (let n = 0; n <= b.cap; n++){ const s = (n - b.cap / 2) * BAIE_PAS; ctx.moveTo((s + hx) * cs, (BAIE[1] + hy) * cs); ctx.lineTo((s - hx) * cs, (BAIE[1] - hy) * cs); } }
    ctx.stroke(); ctx.globalAlpha = 1;
    // le bâtiment (2 × 2) : un volume plus petit que son terrain, gardé dans le terrain
    rr(ctx, -cs + 3 * k, -1.5 * cs + 3 * k, 2 * cs - 6 * k, 2 * cs - 3 * k, 12 * k); ctx.clip();
    ctx.rotate(-th); ctx.translate(-x, -y);
    const pb = loc2carte(b, 0, -.5), bx0 = cx(pb[0]), by0 = cy(pb[1]), rB = cs * .66;
    volume(FORMES[b.type], bx0, by0 - 3 * k, rB, 9 * k, pal, k, null);
    dessinerIcone(ctx, b.type, bx0, by0 - 3 * k, cs / 40 * 1.75, "#fff", pal[0]);
    ctx.restore();
    const tete = by0 - rB - 6 * k;   // marqueurs et compteurs au-dessus du bâtiment
    {   // une goutte par maison qui veut ce commerce, jusqu'à ce que sa voiture se gare : cerclée tant qu'elle attend (rouge si pas reliée ou si l'attente s'éternise),
        // pleine quand la voiture est en route ; elle s'efface quand la voiture arrive au parking
      if (b.dem) b.dem = b.dem.filter(d => d.t1 === null || S.t - d.t1 < .4);
      const l = (b.dem || []).map(d => ({d, route: true}));
      for (const h of S.maisons) for (const d of h.besoins) if (d.etat === "attend" && d.cible === b) l.push({d, route: false});
      const nb = Math.min(l.length, 5);
      l.slice(0, nb).forEach(({d, route}, i) => {
        const X = bx0 + (i - (nb - 1) / 2) * 19 * k;
        if (route){ const out = d.t1 === null ? 0 : (S.t - d.t1) / .35, sB = out > 0 ? Math.max(0, 1 - easeInBack(Math.min(1, out))) : 1; if (sB <= .02) return;
          ctx.save(); ctx.translate(X, tete - 6 * k); ctx.scale(sB, sB); marqueur(0, 0, d.type, 9 * k, false, k, true); ctx.restore(); return; }
        const urg = d.pasRelie || d.attente > PATIENCE * .66, Y = tete - 6 * k - (urg ? Math.abs(Math.sin(S.t * 8 + i)) * 2.5 * k : 0);
        marqueur(X, Y, d.type, 9 * k, urg, k);
      });
      if (l.length > 5){ ctx.fillStyle = "#ef6f6c"; ctx.font = `800 ${11 * k}px Outfit, sans-serif`; ctx.textAlign = "left"; ctx.fillText("+" + (l.length - 5), bx0 + 2.5 * 19 * k + 4 * k, tete - 18 * k); }
    }
    const fl = longueurFile(b);
    if (fl > 0){ const fx0 = bx0 + rB, fy0 = by0 - rB; ctx.fillStyle = "#ef6f6c"; ctx.beginPath(); ctx.arc(fx0, fy0, 8.5 * k, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * k; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${11 * k}px Outfit, sans-serif`; ctx.textAlign = "center"; ctx.fillText(fl, fx0, fy0 + 3.8 * k); }
    ctx.restore();
  }
  // maisons
  for (const m of S.maisons.slice().sort((a, c) => a.y - c.y)){
    const x = cx(m.x), y = cy(m.y), sc = pop(m) * TAILLE_M[Math.min(4, m.besoins.length)];
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
    dessinerMaison(x, y, k, m);
    const att = m.besoins.filter(b => b.etat === "attend"), oks = m.besoins.filter(b => b.ok > 0);
    if (att.length){
      const f = Math.max(...att.map(b => b.attente / PATIENCE));
      const urg = f > .75, pu = urg ? 1 + .08 * Math.sin(S.t * 14) : 1, sh = urg ? Math.sin(S.t * 32) * 1.6 * k : 0;
      ctx.strokeStyle = TH.zone; ctx.lineWidth = 4 * k; ctx.beginPath(); ctx.arc(x, y, 17 * k * pu, 0, 7); ctx.stroke();
      ctx.strokeStyle = f > .66 ? "#ef6f6c" : TH.ring; ctx.beginPath(); ctx.arc(x, y, 17 * k * pu, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke();
      ctx.save(); ctx.translate(sh, 0);
      const n = att.length, bw = (10 + n * 20) * k, by = y - 40 * k;
      ctx.fillStyle = TH.bubble; ctx.beginPath(); ctx.moveTo(x - 6 * k, by + 17 * k); ctx.lineTo(x + 6 * k, by + 17 * k); ctx.lineTo(x, by + 25 * k); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = att.some(b => b.pasRelie) ? "#ef6f6c" : TH.zone; ctx.lineWidth = 2.4 * k; rr(ctx, x - bw / 2, by - 8 * k, bw, 26 * k, 13 * k); ctx.fill(); ctx.stroke();
      att.forEach((b, i) => dessinerIcone(ctx, b.type, x + (i - (n - 1) / 2) * 20 * k, by + 5 * k, .72 * k, TYPES[b.type].c[0], "#fff"));
      ctx.restore();
    } else if (oks.length){
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#8fcf9a"; ctx.lineWidth = 2.5 * k; ctx.beginPath(); ctx.arc(x + 13 * k, y - 22 * k, 10 * k, 0, 7); ctx.fill(); ctx.stroke();
      dessinerIcone(ctx, "ok", x + 13 * k, y - 22 * k, .8 * k, "#4fae63", "#fff");
    }
    ctx.restore();
  }
  // voitures : petites, sur la voie de droite (routes à double sens), sans liseré blanc
  dessinerEquip(k);
  const dessinerV = v => {
    const pal = TYPES[v.type].c, po = poseVoiture(v), ang = po.ang, voie = !po.voie && (v.phase === "aller" || v.phase === "retour" || v.phase === "file") ? cs * VOIE : 0;
    const x = cx(po.x) - Math.sin(ang) * voie, y = cy(po.y) + Math.cos(ang) * voie, sc = cs * VOITURE / 22;
    // le dessin tourne au plus à 7 rad/s : pas de coup de volant brusque à l'entrée d'un rond-point (la position, elle, est déjà continue)
    { const t = performance.now(), dtv = v.tV ? Math.min(.1, (t - v.tV) / 1000) : 1; v.tV = t;
      if (v.angV === undefined || dtv >= 1) v.angV = ang; else { const da = (ang - v.angV + 3 * Math.PI) % (2 * Math.PI) - Math.PI; v.angV += Math.max(-7 * dtv, Math.min(7 * dtv, da)); } }
    const angS = v.angV;
    // ombre portée toujours vers le bas de l'écran, quel que soit le cap (elle ne tourne pas autour de la voiture en manœuvre)
    ctx.save(); ctx.translate(x + .6 * sc, y + 1.8 * sc); ctx.rotate(angS); ctx.scale(sc, sc);
    if (v.phase === "retour") ctx.globalAlpha = .8;
    ctx.fillStyle = "rgba(0,0,0,.18)"; rr(ctx, -11, -6, 22, 12, 5); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(angS); ctx.scale(sc, sc);
    if (v.phase === "retour") ctx.globalAlpha = .8;
    // petite gélule : caisse aux coins ronds, toit clair, pare-brise et lunette en traits fins
    ctx.fillStyle = pal[0]; rr(ctx, -11, -6, 22, 12, 5); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.42)"; rr(ctx, -5, -4.4, 9.5, 8.8, 2.6); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.22)"; rr(ctx, 5.2, -4.4, 1.8, 8.8, .9); ctx.fill(); rr(ctx, -7.4, -4, 1.5, 8, .7); ctx.fill();
    ctx.restore();
    if (v.tSortie !== undefined){   // l'article acheté apparaît sur la voiture qui repart, puis disparaît
      const a = S.t - v.tSortie, sortie = v.tRetour === undefined ? 0 : S.t - v.tRetour, sB = a < 0 ? 0 : sortie > 0 ? Math.max(0, 1 - easeInBack(Math.min(1, sortie / .35))) : easeOutBack(Math.min(1, a / .4));
      if (sB > .02 && sortie < .4) bulleIcone(x, y - 17 * k, v.type, sB * .85, k);
    }
  };
  S.voitures.filter(v => !surViaduc(v)).forEach(dessinerV);
  dessinerViaducs(k);
  S.voitures.filter(surViaduc).forEach(dessinerV);
  apercuAutoroute(k);
  // PC : la case sous la souris
  if (survol && !doigt && dans(survol[0], survol[1]) && (outil === "route" || outil === "gomme" || outil === "equip")){
    ctx.strokeStyle = outil === "gomme" ? "#ef6f6c" : TH.ring; ctx.globalAlpha = .5; ctx.lineWidth = 2 * k;
    rr(ctx, ox + survol[0] * cs + 3 * k, oy + survol[1] * cs + 3 * k, cs - 6 * k, cs - 6 * k, 7 * k); ctx.stroke(); ctx.globalAlpha = 1;
  }
  // tracé en cours : la case visée (rouge si on ne peut pas y poser) et les portes encore libres
  if (S.grilleA > .02 && doigt && outil === "route"){
    ctx.globalAlpha = S.grilleA;
    const pulse = 1 + .12 * Math.sin(S.t * 7);
    for (const b of S.maisons.concat(S.commerces)) if (!S.route[idx(b.px, b.py)]){ ctx.strokeStyle = "#f2b134"; ctx.lineWidth = 2.4 * k; ctx.beginPath(); ctx.arc(cx(b.px), cy(b.py), cs * .2 * pulse, 0, 7); ctx.stroke(); }
    const c = doigt.cur;
    if (c && dans(c[0], c[1])){
      const mal = doigt.stop || S.bat[idx(c[0], c[1])] || !ouvert(c[0], c[1]) || (S.eau[idx(c[0], c[1])] ? S.ponts <= 0 : S.routes <= 0);
      ctx.strokeStyle = mal ? "#ef6f6c" : TH.ring; ctx.fillStyle = mal ? "rgba(239,111,108,.18)" : "rgba(255,255,255,.14)"; ctx.lineWidth = 2.6 * k;
      rr(ctx, ox + c[0] * cs + 2 * k, oy + c[1] * cs + 2 * k, cs - 4 * k, cs - 4 * k, 7 * k); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // étincelles, anneaux, nuages de poussière, sourires
  for (const f of S.fx){
    if (f.t < 0) continue;
    const a = f.t / f.dur, X = cx(f.x), Y = cy(f.y);
    if (f.k === "ring"){ ctx.globalAlpha = (1 - a) * .85; ctx.strokeStyle = f.col || TH.ring; ctx.lineWidth = (f.r > 1.2 ? 5 : 3) * k * (1 - a) + 1; ctx.beginPath(); ctx.arc(X, Y, (f.r || .5) * cs * (.35 + a * .9), 0, 7); ctx.stroke(); }
    else if (f.k === "etin"){ const d = f.v * (1 - (1 - a) * (1 - a)) * cs; ctx.globalAlpha = 1 - a; ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(X + Math.cos(f.a) * d, Y + Math.sin(f.a) * d, (1 - a) * 3.6 * k + .6, 0, 7); ctx.fill(); }
    else if (f.k === "nuage"){ const d = f.v * a * cs; ctx.globalAlpha = (1 - a) * .45; ctx.fillStyle = TH.zone; ctx.beginPath(); ctx.arc(X + Math.cos(f.a) * d, Y + Math.sin(f.a) * d * .7 + cs * .15, (4 + a * 7) * k, 0, 7); ctx.fill(); }
    else if (f.k === "plus"){ const yy = Y - cs * .55 - a * cs * .5, r = 9 * k * Math.min(1, a * 6 + .4); ctx.globalAlpha = a > .7 ? (1 - a) / .3 : 1; ctx.fillStyle = "#ffd25e"; ctx.beginPath(); ctx.arc(X, yy, r, 0, 7); ctx.fill(); ctx.strokeStyle = "#8a5a00"; ctx.lineWidth = 1.6 * k; ctx.stroke();
      ctx.beginPath(); ctx.arc(X, yy + r * .1, r * .55, .2, Math.PI - .2); ctx.stroke(); ctx.fillStyle = "#8a5a00"; ctx.beginPath(); ctx.arc(X - r * .35, yy - r * .25, r * .11 + .5, 0, 7); ctx.arc(X + r * .35, yy - r * .25, r * .11 + .5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  // éclairs d'humeur
  for (const f of S.flashes) if (f.mal){ ctx.globalAlpha = 1 - f.t / 1.2; ctx.fillStyle = "#ef6f6c"; ctx.font = `800 ${16 * k}px Outfit, sans-serif`; ctx.textAlign = "center"; ctx.fillText("−10", cx(f.x), cy(f.y) - 48 * k - f.t * 18 * k); ctx.globalAlpha = 1; }
}

/* ---------- interface ---------- */
let toastT = 0;
function toast(msg){ const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 1800); }
let cache = {};
function maj(id, v, fn){ if (cache[id] !== v){ cache[id] = v; fn(v); } }
function majHud(){
  if (!S) return;
  const bon = Math.round(S.bonheur);
  maj("bon", bon, v => { $("v-bonheur").textContent = v; $("b-bonheur").style.width = v + "%"; });
  maj("con", S.contents, v => $("v-contents").textContent = v);
  maj("jr", S.nJour % 7, v => $("v-jour").textContent = NOMS_JOURS[v]);
  maj("pr", Math.round(S.jourT / DAY * 100), v => $("b-pause").style.setProperty("--p", v + "%"));
  maj("pz", !!S.pause, v => $("b-pause").classList.toggle("arret", v));
  const bump = el => { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); };
  maj("ro", S.routes, v => { $("n-routes").textContent = v; bump($("n-routes")); });
  maj("rob", S.routes <= 6, v => $("n-routes").classList.toggle("bas", v));
  maj("au", S.autoroutes, v => { $("n-auto").textContent = v; bump($("n-auto")); document.querySelector('#bas .t[data-o="auto"]').classList.toggle("off", v <= 0); });
  maj("eq", S.feux * 100 + S.ronds, () => majEquip());
  maj("po", S.ponts, v => { $("n-ponts").textContent = v; bump($("n-ponts")); });
  maj("vi", S.vitesse, v => $("n-vitesse").textContent = "×" + v);
  $("aide-bandeau").hidden = S.premiereRoute || S.fini;
}
function majEquip(){
  if (!S) return;
  for (const [o, n] of [["feu", S.feux], ["rond", S.ronds]]){
    const t = document.querySelector('#bas .t[data-o="' + o + '"]'); t.classList.toggle("off", n <= 0); $("n-" + o).textContent = n;
  }
}
function choisirOutil(o){
  if (o === "auto" && S && S.autoroutes <= 0){ toast("Pas d'autoroute pour l'instant : une carte de fin de semaine en donne"); return; }
  if (o === "pont"){ toast("Les ponts se posent tout seuls sur l'eau"); return; }
  if (o === "vitesse"){ S.vitesse = S.vitesse % 3 + 1; return; }
  const bouton = o;
  if (o === "feu" || o === "rond"){ if (S) S.typeEquip = o === "feu" ? 1 : 2; o = "equip"; }   // les deux boutons règlent le même outil
  outil = o;
  document.querySelectorAll("#bas .t").forEach(t => t.classList.toggle("on", t.dataset.o === bouton));
}
function ouvrirFiche(m){
  const f = $("fiche");
  let html = `<h3>Maison des ${["Martin", "Dupuis", "Bernard", "Moreau", "Girard", "Roche", "Lambert"][(m.x * 3 + m.y) % 7]}</h3><div class="sub">${m.besoins.length} besoin${m.besoins.length > 1 ? "s" : ""}</div>`;
  for (const b of m.besoins){
    const t = TYPES[b.type];
    let etat = ["ok", "Content"], sub = "Tout va bien pour l'instant";
    if (b.etat === "attend"){ etat = ["wait", b.pasRelie ? "Pas relié" : b.pleine ? "File pleine" : "En attente"]; sub = b.pasRelie ? "Aucun commerce de ce type relié" : b.pleine ? "Le commerce est occupé" : "Un trajet va partir"; }
    else if (b.etat === "trajet"){ etat = ["ok", "En route"]; sub = "Une voiture est partie"; }
    html += `<div class="need"><div class="chip" style="background:${t.c[0]}"><img src="${urlIcone(b.type, 13, "#fff")}" alt=""></div><div class="tx">${t.n}<small>${sub}</small>${b.etat === "attend" ? `<div class="meter"><i style="width:${Math.min(100, b.attente / PATIENCE * 100)}%"></i></div>` : ""}</div><span class="st ${etat[0]}">${etat[1]}</span></div>`;
  }
  html += `<button class="gros second" id="b-fiche-ok">Fermer</button>`;
  f.innerHTML = html; f.hidden = false; $("b-fiche-ok").onclick = () => f.hidden = true;
}

/* ---------- saisie ---------- */
let doigt = null;
function celluleDe(e){ const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left - ox) / cs), Math.floor((e.clientY - r.top - oy) / cs)]; }
cv.addEventListener("pointerdown", e => {
  if (!S || S.attente || S.fini) return;   // en pause on peut quand même tracer et effacer
  ptrs.set(e.pointerId, pos(e));
  if (ptrs.size >= 2){   // un deuxième doigt : c'est un geste, pas un tracé ; une case posée par le premier doigt est reprise
    if (doigt && !doigt.bouge && !doigt.pan && doigt.outil === "route" && S.route[idx(doigt.x0, doigt.y0)] && S.nPose) effacer(doigt.x0, doigt.y0);
    doigt = null; demarrerGeste(); return;
  }
  cv.setPointerCapture(e.pointerId);
  $("fiche").hidden = true;
  const [x, y] = celluleDe(e);
  // bouton du milieu, espace, ou un doigt posé hors de la zone constructible : on déplace la carte
  if (e.button === 1 || (e.button === 0 && espace) || (e.button !== 2 && (!dans(x, y) || !ouvert(x, y)))){ doigt = {pan: true, sx: e.clientX, sy: e.clientY, px0: vz.px, py0: vz.py}; cv.style.cursor = "grabbing"; e.preventDefault(); return; }
  const o = e.button === 2 ? "gomme" : outil;   // clic droit : gomme
  doigt = {x, y, x0: x, y0: y, bouge: false, cur: [x, y], chaine: 0, outil: o};
  if (o === "equip"){ placerEquip(x, y); doigt = null; return; }
  if (o === "auto"){
    if (S.route[idx(x, y)] && !S.viaduc.has(idx(x, y))) doigt.auto = {a: [x, y]};
    else { toast(S.route[idx(x, y)] ? "Une seule autoroute par extrémité" : "Pars d'une route"); doigt = null; }
    return;
  }
  const n0 = S.nPose, r0 = S.routes + S.ponts;
  if (o === "gomme") effacer(x, y); else poser(x, y);
  if (o === "gomme"){ if (S.routes + S.ponts > r0){ Fx.gomme(); verifierRelies(); } }
  else if (S.nPose > n0){ Fx.pose(doigt.chaine++); verifierRelies(); }
});
const ptrs = new Map(); let geste = null;
const pos = e => { const r = cv.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
function demarrerGeste(){
  const p = [...ptrs.values()]; if (p.length < 2) return;
  geste = {d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, mx: (p[0].x + p[1].x) / 2, my: (p[0].y + p[1].y) / 2};
}
// deux doigts : pincer pour zoomer, glisser pour déplacer la carte
function majGeste(){
  const p = [...ptrs.values()]; if (p.length < 2 || !geste) return;
  const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
  zoomerAutour(mx, my, d / geste.d); vz.px += mx - geste.mx; vz.py += my - geste.my; vue();
  geste = {d, mx, my};
}
cv.addEventListener("pointermove", e => {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, pos(e));
  if (geste && ptrs.size >= 2){ majGeste(); return; }
  deplacer(e);
});
function deplacer(e){
  if (!S) return;
  if (!doigt){ if (e.pointerType === "mouse") survol = celluleDe(e); return; }
  if (doigt.pan){ vz.px = doigt.px0 + e.clientX - doigt.sx; vz.py = doigt.py0 + e.clientY - doigt.sy; vue(); return; }
  survol = null; doigt.ex = e.clientX; doigt.ey = e.clientY;
  const [x, y] = celluleDe(e); doigt.cur = [x, y];
  if (doigt.auto){ doigt.bouge = true; doigt.cur = [Math.max(0, Math.min(W - 1, x)), Math.max(0, Math.min(H - 1, y))]; return; }
  if (doigt.stop || (x === doigt.x && y === doigt.y)) return;
  // on n'avance que quand le doigt approche du centre de la case : en passant par un coin, il ne prend pas la case d'à côté,
  // et le tracé part en diagonale vers la case d'après (sauf si le doigt est déjà loin, geste rapide)
  if (doigt.outil !== "gomme" && Math.max(Math.abs(x - doigt.x), Math.abs(y - doigt.y)) < 2){
    const r = cv.getBoundingClientRect(), fx = (e.clientX - r.left - ox) / cs - .5, fy = (e.clientY - r.top - oy) / cs - .5;
    if (Math.hypot(fx - x, fy - y) > .42) return;
  }
  doigt.bouge = true;
  const xx = Math.max(0, Math.min(W - 1, x)), yy = Math.max(0, Math.min(H - 1, y));
  if (doigt.outil === "gomme"){ const r0 = S.routes + S.ponts; tracer(doigt.x, doigt.y, xx, yy, (a, b) => { effacer(a, b); }); doigt.x = xx; doigt.y = yy; if (S.routes + S.ponts > r0){ Fx.gomme(); verifierRelies(); } return; }
  const n0 = S.nPose;
  // une route ne traverse pas un bâtiment : le tracé s'arrête contre lui (il faut repartir de l'autre côté)
  let dernier = [doigt.x, doigt.y];
  const ok = tracer(doigt.x, doigt.y, xx, yy, (a, b) => {
    if (S.bat[idx(a, b)] && !(a === doigt.x0 && b === doigt.y0)){ doigt.stop = true; return false; }
    const r = poser(a, b); if (r !== false) dernier = [a, b]; return r;
  }, true);
  doigt.x = dernier[0]; doigt.y = dernier[1];
  if (!ok && !doigt.stop) doigt.stop = true;
  if (S.nPose > n0){ doigt.chaine += S.nPose - n0; Fx.pose(doigt.chaine); verifierRelies(); }
  if (doigt.stop){ Fx.bloque(); fxAjouter({k: "ring", x: Math.max(0, Math.min(W - 1, xx)), y: Math.max(0, Math.min(H - 1, yy)), r: .45, dur: .4, col: "#ef6f6c"}); }
}
function leve(){
  if (doigt && doigt.pan){ doigt = null; cv.style.cursor = ""; return; }
  if (doigt && doigt.auto && S){
    const a = doigt.auto.a, b = doigt.cur;
    if (doigt.bouge && !(a[0] === b[0] && a[1] === b[1])){ const m = autoroutePossible(a, b); if (m) { toast(m); Fx.bloque(); } else poserAutoroute(a, b); }
    doigt = null; return;
  }
  if (doigt && !doigt.bouge && S){ const b = S.bat[idx(doigt.x0, doigt.y0)] || null; if (b && b.k === "maison") ouvrirFiche(b); else if (b && b.k === "commerce") toast(TYPES[b.type].n + " · " + b.charge + " client" + (b.charge > 1 ? "s" : "") + " (" + b.cap + " places)"); }
  doigt = null;
}
let survol = null, espace = false;
cv.addEventListener("contextmenu", e => e.preventDefault());
cv.addEventListener("pointerleave", () => survol = null);
cv.addEventListener("wheel", e => { if (!S) return; e.preventDefault(); const r = cv.getBoundingClientRect(); zoomerAutour(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.12 : 1 / 1.12); }, {passive: false});
const finPtr = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) geste = null; };
cv.addEventListener("pointerup", e => { finPtr(e); if (ptrs.size === 0) leve(); }); cv.addEventListener("pointercancel", e => { finPtr(e); doigt = null; });

/* ---------- menus ---------- */
function etoilesTotal(){ const c = lire("allees.cartes", {}); return CARTES.reduce((n, k) => n + etoilesPour((c[k.id] || {semaines: 0}).semaines), 0); }
function majMenu(){
  const c = lire("allees.cartes", {}), tot = etoilesTotal(), box = $("liste-cartes"); box.innerHTML = "";
  const couleurs = {riviere: "#bfe6ee", lac: "#9fd3e8", iles: "#b9dcc4"};
  CARTES.forEach(k => {
    const need = DEBLOCAGE[k.id], ouv = tot >= need, rec = c[k.id], n = etoilesPour(rec ? rec.semaines : 0);
    const b = document.createElement("button"); b.className = "carte" + (ouv ? "" : " verrou");
    b.innerHTML = `<span class="mini" style="background:${couleurs[k.id]}"></span><span><b>${k.nom}</b><small>${ouv ? (rec ? rec.semaines + " semaine" + (rec.semaines > 1 ? "s" : "") + " · " + rec.contents + " contents" : k.sous) : "Débloquée avec " + need + " ★ (tu en as " + tot + ")"}</small></span><span class="etoiles">${ouv ? "★".repeat(n) + "☆".repeat(3 - n) : "🔒"}</span>`;
    if (ouv) b.onclick = () => demarrer(k.id);
    box.appendChild(b);
  });
  const jr = lire("allees.jourRun", null), joue = jr && jr.day === dayNum(), bj = $("b-jour");
  bj.innerHTML = joue ? `Carte du jour<small>Déjà jouée : ${jr.semaines} semaine${jr.semaines > 1 ? "s" : ""} · ${jr.contents} contents</small>` : `Carte du jour<small>Une seule tentative par jour</small>`;
  bj.disabled = !!joue;
  const ra = lire("allees.alea", null); $("b-alea").innerHTML = ra ? `Carte aléatoire<small>Record : ${ra.semaines} semaine${ra.semaines > 1 ? "s" : ""} · ${ra.contents} contents</small>` : `Carte aléatoire<small>Un nouveau village à chaque partie</small>`;
}
function montrer(menu){
  $("menu").hidden = !menu; $("haut").hidden = menu; $("bas").hidden = menu; $("aide-bandeau").hidden = true;
  ["pause", "semaine", "fin", "fiche"].forEach(i => $(i).hidden = true);
  if (menu){ S = null; majMenu(); Fx.stopMusique(); }
}
function demarrer(carteId, sansAide, graine){
  if (!aideVue && !sansAide && !$("aide").dataset.vu){ $("aide").dataset.vu = 1; $("aide").hidden = false; $("b-aide-ok").onclick = () => { $("aide").hidden = true; aideVue = true; ecrire("allees.aide", true); demarrer(carteId); }; return; }
  cache = {}; outil = "route"; vz.z = ZOOM_DEPART; vz.px = 0; vz.py = 0;
  if (carteId === "jour") nouvellePartie("jour", dayNum()); else if (carteId === "alea") nouvellePartie("alea", 0, graine); else nouvellePartie(carteId);
  montrer(false); choisirOutil("route"); redim(); Fx.musique();
}
function quitter(){ if (S && !S.fini) sauverProgres(); montrer(true); }
$("b-vit").onclick = () => choisirOutil("vitesse");
// pause = le temps s'arrête, on peut encore tracer ; le menu est un bouton à part
const basculerPause = () => { if (S && !S.attente && !S.fini) S.pause = !S.pause; };
const ouvrirMenu = () => { if (S && !S.attente && !S.fini){ S.pause = true; S.pauseMenu = true; $("p-sous").textContent = S.nom + " · semaine " + S.semaine; $("pause").hidden = false; } };
$("b-pause").onclick = basculerPause;
$("b-options").onclick = ouvrirMenu;
$("b-reprendre").onclick = () => { S.pause = false; S.pauseMenu = false; $("pause").hidden = true; };
$("b-recommencer").onclick = () => { const id = S.jour ? null : S.carteId, g = S.graine; $("pause").hidden = true; if (id) demarrer(id, false, g); else quitter(); };
$("b-menu").onclick = quitter;
$("pause").addEventListener("click", e => { if (e.target === $("pause") && S && S.pauseMenu) $("b-reprendre").onclick(); });   // toucher le voile = continuer
$("b-rejouer").onclick = () => { const id = S.carteId; $("fin").hidden = true; demarrer(id); };   // une carte aléatoire : une nouvelle à chaque fois
$("b-fin-menu").onclick = quitter;
$("b-jour").onclick = () => demarrer("jour");
$("b-alea").onclick = () => demarrer("alea");
$("b-aide").onclick = () => { $("aide").hidden = false; $("b-aide-ok").onclick = () => { $("aide").hidden = true; aideVue = true; ecrire("allees.aide", true); }; };
document.querySelectorAll("#bas .t").forEach(t => t.addEventListener("click", () => { Fx.clic(); choisirOutil(t.dataset.o); }));
document.querySelectorAll("#seg-theme button").forEach(b => b.onclick = () => reglerTheme(b.dataset.t));
document.querySelectorAll("[data-fx] button").forEach(b => { const r = b.dataset.r; b.classList.toggle("on", !!Fx.reg[r]); b.onclick = () => { Fx.regler(r, !Fx.reg[r]); document.querySelectorAll("[data-fx] button[data-r=" + r + "]").forEach(c => c.classList.toggle("on", !!Fx.reg[r])); }; });

/* ---------- boucle ---------- */
let dernier = 0;
function boucle(ts){
  const dt = Math.min(.05, (ts - dernier) / 1000 || 0); dernier = ts;
  if (S && !S.pause && !S.attente && !S.fini) etape(dt * S.vitesse);
  else if (S && S.pause){ for (const f of S.fx) f.t += dt; S.fx = S.fx.filter(f => f.t < f.dur); }   // les effets vivent même en pause
  if (S){ const f = Math.min(1, dt * .5); for (const k of ["x0", "y0", "x1", "y1"]) S.cam[k] += (S.ouv[k] - S.cam[k]) * f; vue(); }
  if (S){ S.grilleA += ((doigt && outil === "route" ? 1 : 0) - S.grilleA) * Math.min(1, dt * 10); Fx.calme(S.pause || S.attente || S.fini);
    Fx.intensite(S.maisons.length ? S.maisons.filter(m => m.besoins.some(b => b.etat === "attend")).length / S.maisons.length : 0); }
  if (S && doigt && !doigt.pan && doigt.ex !== undefined){   // le doigt près du bord de la carte la fait défiler (tracé de longues routes)
    const r = cv.getBoundingClientRect(), fx = doigt.ex - r.left, fy = doigt.ey - r.top, m = 56, v = 340 * dt;
    let dx = 0, dy = 0;
    const c = S.cam, grandH = (c.y1 - c.y0) * cs > ah + 2, grandL = (c.x1 - c.x0) * cs > aw - 20;
    if (grandH){ if (fy < hautY + m) dy = v; else if (fy > hautY + ah - m) dy = -v; }
    if (grandL){ if (fx < gauche + m) dx = v; else if (fx > gauche + aw - m) dx = -v; }
    if (dx || dy){ const a = vz.px, b = vz.py; vz.px += dx; vz.py += dy; vue(); if (vz.px !== a || vz.py !== b) deplacer({clientX: doigt.ex, clientY: doigt.ey, pointerType: "touch"}); }
  }
  majHud(); dessiner();
  requestAnimationFrame(boucle);
}
function ajuster(){ document.documentElement.style.setProperty("--h", window.innerHeight + "px"); redim(); }
window.addEventListener("resize", ajuster); window.addEventListener("orientationchange", () => setTimeout(ajuster, 200));
if (window.visualViewport) window.visualViewport.addEventListener("resize", ajuster);
document.addEventListener("keydown", e => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === " "){ espace = true; if (S) e.preventDefault(); cv.style.cursor = "grab"; return; }
  if (!S || S.fini || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === "p") basculerPause(); else if (k === "escape"){ if (!$("pause").hidden) $("b-reprendre").onclick(); else ouvrirMenu(); }
  else if (k === "1") choisirOutil("route");
  else if (k === "2" || k === "e") choisirOutil("gomme");
  else if (k === "3") choisirOutil("auto");
  else if (k === "4") choisirOutil("feu");
  else if (k === "5") choisirOutil("rond");
  else if (k === "v") choisirOutil("vitesse");
  else if (k === "0" || k === "home"){ vz.z = ZOOM_DEPART; vz.px = 0; vz.py = 0; vue(); }
});
document.addEventListener("keyup", e => { if (e.key === " "){ espace = false; cv.style.cursor = ""; } });
$("b-portrait").onclick = () => { ignorePortrait = true; majOrientation(); };
document.addEventListener("visibilitychange", () => { if (document.hidden && S && !S.pause && !S.attente && !S.fini) S.pause = true; });
reglerTheme(lire("allees.theme", "auto"));
matchMedia("(prefers-color-scheme: dark)").addEventListener && matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (lire("allees.theme", "auto") === "auto") reglerTheme("auto"); });
ajuster(); montrer(true);
requestAnimationFrame(boucle);
if (location.hash === "#jour") setTimeout(() => { if (!$("b-jour").disabled) demarrer("jour"); }, 0);

/* ---------- objet de test ---------- */
window.Allees = { surf, dessiner,
  etat: () => S, demarrer, etape, poser, effacer, tracer, chercher, envoyer, finSemaine, choisirOutil, nouvellePartie,
  relier(x0, y0, x1, y1){ return tracer(x0, y0, x1, y1, poser, true); },
  // relie chaque maison à un commerce de son premier besoin (chemin en L) : démo et étiquettes
  // relie chaque maison à un commerce de son premier besoin par le plus court chemin libre (tests et étiquette)
  demo(){ for (const m of S.maisons){ const c = S.commerces.find(c => c.type === m.besoins[0].type); if (!c) continue;
      const dep = idx(m.px, m.py), arr = idx(c.px, c.py), pere = new Int32Array(W * H).fill(-2), q = [dep]; pere[dep] = -1;
      for (let h = 0; h < q.length && pere[arr] === -2; h++){ const i = q[h], x = i % W, y = (i / W) | 0;
        for (const [dx, dy] of VOIS){ const a = x + dx, b = y + dy; if (!dans(a, b) || !ouvert(a, b)) continue; const n = idx(a, b); if (pere[n] !== -2 || S.bat[n] || (S.reserve[n] && n !== arr)) continue; pere[n] = i; q.push(n); } }
      if (pere[arr] === -2) continue;
      const ch = []; for (let i = arr; i >= 0; i = pere[i]) ch.push(i);
      for (let k = 0; k < ch.length; k++){ const i = ch[k]; poser(i % W, (i / W) | 0); if (k) lier(ch[k - 1] % W, (ch[k - 1] / W) | 0, i % W, (i / W) | 0); } } },
  geom: () => ({cs, ox, oy}), agrandir, portesEnfermees, W, H, verifierRelies, ajouterZoneDouble, arriveeSecond, placerEquip, etatFeu, poserAutoroute, autoroutePossible, surViaduc,  majTrafic, facteurTrafic, poseVoiture, doitCeder, placerType, CARTES, DAY, PATIENCE
};
})();
