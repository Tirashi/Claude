/* Maquette « Île en blocs » : une île de cubes à creuser et à bâtir, en première personne (A) ou en diorama (B).
   Un bloc = 1 unité. Le terrain est découpé en morceaux de 8 × 8 colonnes ; chacun ne garde que les faces visibles,
   en modèle détaillé près du joueur et en cube simple au loin. Lumière du ciel et des lampes calculée par case. */
'use strict';
const $ = i => document.getElementById(i), borne = (x, a, b) => Math.min(b, Math.max(a, x)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const octets = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
const TACTILE = matchMedia('(pointer:coarse)').matches;
const IMPACT = .18, CYCLE = .35;   // coup de pioche, en secondes : le moment du choc et la durée entière

/* ---------- les blocs : [clé, nom, modèle, secondes pour le casser, options] ; p : pas un cube plein ; l : lumière ; d : ce qu'on ramasse ; t : tourne au hasard ---------- */
const B = [null, { cle: 'eau', nom: 'Eau' }]; const ID = { air: 0, eau: 1 };
for (const [cle, nom, m, s, o] of [
  ['herbe', 'Herbe', 'dirt_with_grass', .4, { t: 1 }], ['terre', 'Terre', 'dirt', .35, { t: 1 }], ['sable', 'Sable', 'sand_A', .3, { t: 1 }], ['dune', 'Sable herbu', 'sand_with_grass', .35, { t: 1 }],
  ['gravier', 'Gravier', 'gravel', .45, { t: 1 }], ['neige', 'Neige', 'gravel_with_snow', .4, { t: 1 }], ['pierre', 'Pierre', 'stone', .65, { t: 1 }], ['noire', 'Pierre noire', 'stone_dark', .9, { t: 1 }],
  ['cuivre', 'Cuivre', 'stone_with_copper', .8, { t: 1 }], ['argent', 'Argent', 'stone_with_silver', .9, { t: 1 }], ['or', 'Or', 'stone_with_gold', 1, { t: 1 }], ['lave', 'Lave', 'lava', 0, { l: 13, t: 1 }],
  ['tronc', 'Bois', 'wood', .5], ['feuilles', 'Feuillage', 'tree', .2, { t: 1 }], ['givre', 'Feuillage enneigé', 'tree_with_snow', .2, { t: 1 }],
  ['briques', 'Briques', 'bricks_B', .6], ['taille', 'Pierre taillée', 'bricks_A', .6], ['verre', 'Verre', 'glass', .25, { p: 1, v: 1 }], ['caisse', 'Caisse', 'crate', .4], ['coffre', 'Coffre', 'chest', 0, { p: 1 }],
  ['dynamite', 'Dynamite', 'dynamite', .2, { p: 1 }], ['lampe', 'Lampe', 'decorative_block_yellow', .3, { l: 14 }], ['pasteque', 'Pastèque', 'melon', .3, { p: 1 }], ['foin', 'Foin', 'hay_bale', .3, { p: 1 }], ['labour', 'Terre retournée', 'labour', .35], ['mouille', 'Terre humide', 'labour_mouille', .35], ['marmite', 'Marmite', 'marmite', 0, { p: 1, l: 11 }],
  /* meubles (f : on les oriente ; ext : seconde case, 1 au-dessus, 2 derrière, 3 à côté ; passe : on marche à travers) */
  ['porte', 'Porte', 'porte', .2, { p: 1, f: 1, ext: 1, passe: 1 }], ['lit', 'Lit', 'lit', .2, { p: 1, f: 1, ext: 2 }], ['table', 'Table', 'table', .2, { p: 1, f: 1 }], ['chaise', 'Chaise', 'chaise', .2, { p: 1, f: 1 }], ['commode', 'Commode', 'commode', .2, { p: 1, f: 1 }],
  ['biblio', 'Étagère à livres', 'biblio', .2, { p: 1, f: 1, ext: 1 }], ['fauteuil', 'Fauteuil', 'fauteuil', .2, { p: 1, f: 1 }], ['tapis', 'Tapis', 'tapis', .2, { p: 1, f: 1, ext: 2, passe: 1 }], ['lampadaire', 'Lampadaire', 'lampadaire', .2, { p: 1, f: 1, l: 14 }],
  ['torche', 'Torche', 'torche', .2, { p: 1, f: 1, l: 13, passe: 1, mural: 1 }], ['lanterne', 'Lanterne', 'lanterne', .2, { p: 1, f: 1, l: 13 }], ['etabli', 'Établi', 'etabli', 0, { p: 1, f: 1, ext: 3 }], ['pousse', 'Pousse d’arbre', 'pousse', .2, { p: 1, passe: 1 }],
  ['cloture', 'Barrière', 'cloture', .2, { p: 1, lie: 1 }], ['portillon', 'Portillon', 'portillon', .2, { p: 1, f: 1, passe: 1 }], ['auge', 'Auge', 'auge', .2, { p: 1, f: 1 }]]) { ID[cle] = B.length; B.push(Object.assign({ cle, nom, m: KIT.blocs[m], s }, o)); }
for (const [cle, nom, o] of [['houe', 'Houe'], ['graines', 'Graines'], ['seau', 'Seau'], ['seauEau', 'Seau d’eau'], ['seauLait', 'Seau de lait', { plat: { nom: 'Seau de lait', bonus: ['course'], rend: 'seau' } }], ['oeuf', 'Œuf', { legume: { nom: 'œuf', pl: 'œufs' } }], ['champignon', 'Champignon', { legume: { nom: 'champignon', pl: 'champignons' } }], ['laine', 'Laine', { legume: { nom: 'laine', pl: 'laines' } }]]) { ID[cle] = B.length; B.push({ cle, nom, p: 1, outil: 1, ...o }); }   // des outils, jamais posés dans le monde
for (const [cle, passe] of [['suite', 0], ['suiteP', 1]]) { ID[cle] = B.length; B.push({ cle, nom: 'Meuble', p: 1, outil: 1, passe }); }   // seconde case d'un meuble, sans dessin
declarerObjets();
const opaque = Uint8Array.from(B, (b, i) => i > 1 && !b.p ? 1 : 0), passe = Uint8Array.from(B, b => b && b.passe ? 1 : 0), feuille = t => t === ID.feuilles || t === ID.givre || t === ID.tronc;

/* ---------- le monde ---------- */
const L = 88, CX = L / 2, H = 32, C = 8, NC = L / C, MER = 9, COL = L * L, idx = (x, y, z) => x + z * L + y * COL;
const M = new Uint8Array(COL * H), eauN = new Uint8Array(COL * H), ciel = new Uint8Array(COL * H), feu = new Uint8Array(COL * H);
const dedans = (x, y, z) => x >= 0 && z >= 0 && y >= 0 && x < L && z < L && y < H, lire = (x, y, z) => dedans(x, y, z) ? M[idx(x, y, z)] : 0;
let coupe = H, graineIle = 7; const depart = V();   // coupe : hauteur au-dessus de laquelle le diorama ne dessine plus rien
const hasard = n => { let s = n >>> 0; return () => { s = s + 0x6D2B79F5 >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 - 58) + Math.imul(graineIle, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
function bruit(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z), l = (p, q, t) => p + (q - p) * t, g = (i, j) => l(h3(X, Y + i, Z + j), h3(X + 1, Y + i, Z + j), a); return l(l(g(0, 0), g(1, 0), b), l(g(0, 1), g(1, 1), b), c); }
function creer(g, essai = 0) {
  graineIle = g; viderPotager(); viderCases(); viderMeubles(); viderGens(); viderArbres(); viderBetes(); debutJour(); const R = hasard(g), h = new Int8Array(COL); M.fill(0); eauN.fill(0); coupe = H;
  const a0 = R() * 6.28, mx = CX + Math.cos(a0) * 18, mz = CX + Math.sin(a0) * 18, px = Math.round(CX - Math.cos(a0) * 17), pz = Math.round(CX - Math.sin(a0) * 17), PLAINE = MER + 2, creux = (x, y, z) => { if (dedans(x, y, z) && y > 0 && M[idx(x, y, z)] > 1) M[idx(x, y, z)] = 0; };
  for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) {
    const d = Math.hypot(x - CX + .5, z - CX + .5) / 43 + (bruit(x / 7, 3, z / 7) - .5) * .4, terre = borne((1 - d) * 3.2, 0, 1), dm = Math.hypot(x - mx, z - mz) / 13, m = Math.max(0, 1 - dm * dm);
    h[x + z * L] = borne(Math.round(5 + terre * (5.6 + bruit(x / 9, 9, z / 9) * 2.6) + m * terre * (9 + bruit(x / 4, 21, z / 4) * 6)), 4, 25); const q = borne((21 - Math.hypot(x - px, z - pz)) / 5, 0, 1); if (q) h[x + z * L] = Math.round(h[x + z * L] + (PLAINE - h[x + z * L]) * q);   // la plaine, à l'opposé de la montagne
  }
  for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) {
    const s = h[x + z * L], plage = s <= MER;
    for (let y = 0; y < H; y++) {
      let t = 0;
      if (y === 0) t = ID.noire; else if (y <= s) {
        const p = s - y, n = h3(x, y, z), veine = bruit(x / 2.6, y / 2.6 + 50, z / 2.6);
        if (plage) t = p < 3 ? ID.sable : ID.pierre; else if (s > 18) t = p === 0 ? ID.neige : p < 2 ? ID.gravier : ID.pierre; else if (s > 14) t = p === 0 && n < .35 ? ID.herbe : ID.pierre;
        else t = p === 0 ? (s === MER + 1 && n < .5 ? ID.dune : ID.herbe) : p < 3 ? ID.terre : ID.pierre;
        if (t === ID.pierre) { if (veine > .8) t = y < 7 ? ID.or : y < 12 ? ID.argent : ID.cuivre; else if (veine < .15) t = ID.gravier; else if (y < 4 + n * 2) t = ID.noire; }
        if (y > 2 && p > 2 && Math.abs(bruit(x / 8, y / 6, z / 8) - .5) < .07 && Math.abs(bruit(x / 8 + 40, y / 6, z / 8) - .5) < .09) t = 0;
      } else if (y < MER) t = ID.eau;
      M[idx(x, y, z)] = t; if (t === ID.eau) eauN[idx(x, y, z)] = 8;
    }
  }
  /* la grotte : elle s'ouvre au pied de la montagne, du côté du centre, et descend jusqu'à une salle de lave */
  let dx = CX - mx, dz = CX - mz, l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; let r = 6; while (r < 15 && h[Math.round(mx + dx * r) + Math.round(mz + dz * r) * L] > 12) r++;
  let x = mx + dx * r, z = mz + dz * r, y = h[Math.round(x) + Math.round(z) * L] + 1.6, tour = 0; const bas = 5; const y0 = Math.round(y - 1.6);
  const boule = (x, y, z, q, ky = 1) => { for (let i = Math.floor(x - q); i <= x + q; i++) for (let k = Math.floor(z - q); k <= z + q; k++) for (let j = Math.floor(y - q); j <= y + q; j++) if (Math.hypot(i - x, (j - y) * ky, k - z) < q) creux(i, j, k); };
  for (let n = 0; n < 60 && y > bas + .5; n++) { boule(x, y, z, 1.75); if (n > 5 && n % 6 === 0) { const i = Math.round(x), k = Math.round(z), j = Math.floor(y - 1.7); if (dedans(i, j, k) && opaque[M[idx(i, j, k)]]) M[idx(i, j, k)] = ID.lampe; } const u = Math.cos(tour), w = Math.sin(tour); x -= (dx * u - dz * w) * .8; z -= (dz * u + dx * w) * .8; if (n > 3) y -= .36; tour += n > 6 ? .085 : 0; }
  boule(x, bas + .5, z, 5, 1.6); x = Math.round(x); z = Math.round(z);
  for (let i = -5; i <= 5; i++) for (let k = -5; k <= 5; k++) for (let j = 1; j < 4; j++) if (Math.hypot(i, k) < 5.4 && dedans(x + i, j, z + k)) M[idx(x + i, j, z + k)] = j === 3 && Math.hypot(i - 2, k + 1) < 1.9 ? ID.lave : ID.noire;
  if (dedans(x - 2, 4, z + 2)) { for (let j = 4; j < 7; j++) creux(x - 2, j, z + 2); M[idx(x - 2, 4, z + 2)] = ID.coffre; } for (const [i, k] of [[-3, -1], [0, 3], [-1, -3]]) if (dedans(x + i, 3, z + k)) M[idx(x + i, 3, z + k)] = h3(i, 1, k) < .5 ? ID.or : ID.argent;
  /* devant l'entrée : une petite place et le point de départ */
  const e = V(mx + dx * r, 0, mz + dz * r); const D = [Math.round(px + Math.cos(a0) * 7), PLAINE, Math.round(pz + Math.sin(a0) * 7)]; depart.set(D[0] + .5, D[1] + 1, D[2] + .5); depart.yaw = Math.atan2(px - D[0], pz - D[2]);
  for (let q = 1; q < 6; q++) for (let s = -1; s < 2; s++) { const i = Math.round(e.x + dx * q - dz * s), k = Math.round(e.z + dz * q + dx * s); for (let j = Math.max(y0, h[i + k * L]) + 1; j < y0 + 5; j++) creux(i, j, k); }
  /* arbres, puis quelques objets posés dans l'herbe */
  const pris = [[D[0], D[2]], [e.x, e.z], [e.x + dx * 4, e.z + dz * 4]];
  for (let n = 0; n < 1600 && pris.length < 68; n++) {
    const i = 3 + Math.floor(R() * (L - 6)), k = 3 + Math.floor(R() * (L - 6)), s = h[i + k * L], sol = lire(i, s, k); if (sol !== ID.herbe && sol !== ID.neige || Math.hypot(i - px, k - pz) < 15 || Math.hypot(i - D[0], k - D[2]) < 13 || pris.some(p => Math.hypot(p[0] - i, p[1] - k) < 3.6)) continue; pris.push([i, k]);
    if (R() < .13 && s < 15) { M[idx(i, s + 1, k)] = R() < .5 ? ID.pasteque : ID.foin; continue; }
    const f = s > 16 ? ID.givre : ID.feuilles, t = 3 + Math.floor(R() * 2), met = (a, b, c) => { if (dedans(a, b, c) && !M[idx(a, b, c)]) M[idx(a, b, c)] = f; }; for (let j = 1; j <= t; j++) M[idx(i, s + j, k)] = ID.tronc;
    for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (let j = 0; j < 2; j++) if (!(a && c && (j || R() < .3))) met(i + a, s + t + j, k + c); met(i, s + t + 2, k);
  }
  planter(px, PLAINE, pz);
  if (essai < 20 && !atteignable()) return creer(g + 1000, essai + 1);
  garnirCoffres(); placerBetes(); eclairer(); for (const m of morceaux) m.sale = true;
}
/* le coffre se rejoint-il à pied depuis le départ, en montant d'un bloc au plus et sans creuser ? */
function atteignable() {
  const f = [[Math.floor(depart.x), Math.floor(depart.y), Math.floor(depart.z)]], vu = new Set([f[0].join()]), libre = (x, y, z) => M[idx(x, y, z)] < 2 && (y + 1 >= H || M[idx(x, y + 1, z)] < 2);
  while (f.length) { const [x, y, z] = f.pop(); for (const [a, , c] of [DIR[0], DIR[1], DIR[4], DIR[5]]) { const i = x + a, k = z + c; if (!dedans(i, y, k)) continue; if (M[idx(i, y, k)] === ID.coffre) return true; for (let j = Math.min(H - 1, y + 1); j > 0; j--) { if (!libre(i, j, k)) { if (j <= y) break; continue; } const s = M[idx(i, j - 1, k)]; if (s === ID.lave) break; if (s > 1 || M[idx(i, j, k)] === 1) { const q = [i, j, k].join(); if (!vu.has(q)) { vu.add(q); f.push([i, j, k]); } break; } } } }
  return false;
}

/* ---------- la lumière : ciel et lampes, de proche en proche ---------- */
const file = new Int32Array(COL * H * 4), ciel0 = new Uint8Array(COL * H), feu0 = new Uint8Array(COL * H);
function repandre(T, fin) {
  for (let a = 0; a < fin; a++) {
    const i = file[a], l = T[i] - 1; if (l < 1) continue; const x = i % L, z = Math.floor(i / L) % L, y = Math.floor(i / COL);
    for (let f = 0; f < 6; f++) { let j; if (f === 0) { if (x === L - 1) continue; j = i + 1; } else if (f === 1) { if (!x) continue; j = i - 1; } else if (f === 2) { if (y === H - 1) continue; j = i + COL; } else if (f === 3) { if (!y) continue; j = i - COL; } else if (f === 4) { if (z === L - 1) continue; j = i + L; } else { if (!z) continue; j = i - L; }
      const t = M[j]; if (opaque[t]) continue; const q = t === 1 ? l - 1 : l; if (q > T[j]) { T[j] = q; if (fin < file.length) file[fin++] = j; } }
  }
}
/* un changement en (x, z) n'éclaire pas au-delà de 15 cases : on ne refait que ce carré, en repartant de la lumière qui entre par ses bords ; e : étendue du changement */
function eclairer(x, z, e = 0) { if (x === undefined) return toutEclairer(); eclairerZone(Math.max(0, x - 16 - e), Math.max(0, z - 16 - e), Math.min(L, x + 17 + e), Math.min(L, z + 17 + e)); }
function eclairerZone(x0, z0, x1, z1) {
  const w = x1 - x0; let n = 0;
  for (let y = 0; y < H; y++) for (let z = z0; z < z1; z++) { const i = x0 + z * L + y * COL; ciel0.set(ciel.subarray(i, i + w), i); feu0.set(feu.subarray(i, i + w), i); ciel.fill(0, i, i + w); feu.fill(0, i, i + w); }
  const bords = T => { for (let y = 0; y < H; y++) { const b = y * COL; for (let x = x0; x < x1; x++) { if (z0 && T[b + x + (z0 - 1) * L] > 1) file[n++] = b + x + (z0 - 1) * L; if (z1 < L && T[b + x + z1 * L] > 1) file[n++] = b + x + z1 * L; } for (let z = z0; z < z1; z++) { if (x0 && T[b + x0 - 1 + z * L] > 1) file[n++] = b + x0 - 1 + z * L; if (x1 < L && T[b + x1 + z * L] > 1) file[n++] = b + x1 + z * L; } } };
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { let l = 15; for (let y = H - 1; y >= 0 && l > 0; y--) { const i = x + z * L + y * COL; if (opaque[M[i]]) break; if (M[i] === 1) l -= 1; ciel[i] = l; } }
  for (let y = 0; y < H; y++) for (let z = z0; z < z1; z++) for (let x = x0, i = x0 + z * L + y * COL; x < x1; x++, i++) if (ciel[i] > 1) { const l = ciel[i] - 1; if (x < L - 1 && ciel[i + 1] < l || x && ciel[i - 1] < l || z < L - 1 && ciel[i + L] < l || z && ciel[i - L] < l) file[n++] = i; }
  bords(ciel); repandre(ciel, n); n = 0; for (let y = 0; y < H; y++) for (let z = z0; z < z1; z++) for (let x = x0, i = x0 + z * L + y * COL; x < x1; x++, i++) { const b = B[M[i]]; if (b && b.l) { feu[i] = b.l; file[n++] = i; } }
  bords(feu); repandre(feu, n); for (let y = 0; y < H; y++) for (let z = z0; z < z1; z++) for (let x = x0, i = x0 + z * L + y * COL; x < x1; x++, i++) if (ciel[i] !== ciel0[i] || feu[i] !== feu0[i]) salir(x, z);
}
function toutEclairer() {
  ciel0.set(ciel); feu0.set(feu); ciel.fill(0); feu.fill(0); let n = 0;
  for (let c = 0; c < COL; c++) { let l = 15; for (let y = H - 1; y >= 0 && l > 0; y--) { const i = c + y * COL; if (opaque[M[i]]) break; if (M[i] === 1) l -= 1; ciel[i] = l; } }
  for (let i = 0; i < COL * H; i++) if (ciel[i] > 1) { const x = i % L, z = Math.floor(i / L) % L, l = ciel[i] - 1; if (x < L - 1 && ciel[i + 1] < l || x && ciel[i - 1] < l || z < L - 1 && ciel[i + L] < l || z && ciel[i - L] < l) file[n++] = i; }
  repandre(ciel, n); n = 0; for (let i = 0; i < COL * H; i++) { const b = B[M[i]]; if (b && b.l) { feu[i] = b.l; file[n++] = i; } } repandre(feu, n);
  for (let i = 0; i < COL * H; i++) if (ciel[i] !== ciel0[i] || feu[i] !== feu0[i]) salir(i % L, Math.floor(i / L) % L);
}
const morceaux = []; const morceau = (x, z) => x >= 0 && z >= 0 && x < L && z < L ? morceaux[Math.floor(x / C) + Math.floor(z / C) * NC] : null;
function salir(x, z) { morceau(x, z).sale = true; const a = x % C, b = z % C; for (const [i, j] of [[a === 0 ? -1 : a === C - 1 ? 1 : 0, 0], [0, b === 0 ? -1 : b === C - 1 ? 1 : 0]]) if (i || j) { const m = morceau(x + i, z + j); if (m) m.sale = true; } }

/* ---------- des modèles aux gabarits : une liste de triangles par bloc, par quart de tour et par faces visibles ---------- */
const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
for (const b of B) if (b && b.m) {
  const m = b.m, K = m.k || 1, p = new Int16Array(octets(m.p)), n = new Int8Array(octets(m.n)), c = new Uint8Array(octets(m.c)), i = new Uint16Array(octets(m.i)); b.rot = []; if (b.cle === 'labour' || b.cle === 'mouille') for (let k = 1; k < p.length; k += 3) if (p[k] > 22900) p[k] = 20600;   // le rebord des sillons passe sous l'arrondi du bloc voisin (.5 → .44), sinon on voyait au travers
 
  for (let r = 0; r < (b.t || b.f || b.lie ? 4 : 1); r++) { const P = new Float32Array(p.length), N = new Int8Array(n.length); for (let k = 0; k < p.length; k += 3) { let x = p[k] / 32767 * .7 * K, z = p[k + 2] / 32767 * .7 * K, u = n[k], w = n[k + 2]; for (let q = 0; q < r; q++) { [x, z] = [z, -x]; [u, w] = [w, -u]; } P[k] = x; P[k + 1] = p[k + 1] / 32767 * .7 * K; P[k + 2] = z; N[k] = u; N[k + 1] = n[k + 1]; N[k + 2] = w; } b.rot.push({ P, N, masques: [] }); }
  b.c = c; b.i = m.nc === undefined ? i : i.subarray(0, m.nc); b.l4 = m.l;   // une porte n'a rien de fixe : son battant est dessiné à part
  if (b.lie) assembler(b);
}
function gabarit(b, r, masque) {
  const R = b.rot[r]; if (R.masques[masque]) return R.masques[masque]; const { P, N } = R, T = R.T || b.i, K = R.c || b.c, vus = new Map(), ind = [], sur = (v, f) => { const [a, y, c] = DIR[f]; return P[v * 3] * a + P[v * 3 + 1] * y + P[v * 3 + 2] * c; };
  for (let t = 0; t < T.length; t += 3) { let oui = masque === 63, max = -1, fm = 0; for (let f = 0; f < 6 && !oui; f++) { const d = (sur(T[t], f) + sur(T[t + 1], f) + sur(T[t + 2], f)) / 3; if (d > max) { max = d; fm = f; } if (d > .43 && masque >> f & 1) oui = true; } if (!oui && masque >> fm & 1) oui = true; if (oui) for (let k = 0; k < 3; k++) { const v = T[t + k]; if (!vus.has(v)) vus.set(v, vus.size); ind.push(vus.get(v)); } }
  const nb = vus.size, G = { nb, p: new Float32Array(nb * 3), n: new Int8Array(nb * 3), c: new Uint8Array(nb * 3), f: new Uint8Array(nb), u: new Float32Array(nb), v: new Float32Array(nb), i: Uint16Array.from(ind) };
  for (const [v, k] of vus) { for (let q = 0; q < 3; q++) { G.p[k * 3 + q] = P[v * 3 + q]; G.n[k * 3 + q] = N[v * 3 + q]; G.c[k * 3 + q] = K[v * 3 + q]; } let m = -9, face = 0; for (let f = 0; f < 6; f++) if (masque >> f & 1) { const [a, y, c] = DIR[f], s = (N[v * 3] * a + N[v * 3 + 1] * y + N[v * 3 + 2] * c) / 127 + sur(v, f) * 1.2; if (s > m) { m = s; face = f; } } const ax = face >> 1; G.f[k] = face; G.u[k] = borne(P[v * 3 + (ax + 1) % 3] + .5, 0, 1); G.v[k] = borne(P[v * 3 + (ax + 2) % 3] + .5, 0, 1); }
  return R.masques[masque] = G;
}

/* ---------- fabrication d'un morceau ---------- */
const MAXV = 260000, bp = new Int16Array(MAXV * 4), bn = new Int8Array(MAXV * 4), bc = new Uint8Array(MAXV * 4), bl = new Uint8Array(MAXV * 4), bi = new Uint32Array(MAXV * 3); let nv = 0, ni = 0;
const coinS = new Float32Array(24), coinF = new Float32Array(24), UN = [[0, 1, 0], [0, 0, 1], [1, 0, 0]], courbe = a => .1 + .9 * Math.pow(a, .75);
const lumS = (x, y, z) => !dedans(x, y, z) ? (y >= 0 ? 15 : 0) : y >= coupe ? (opaque[M[idx(x, y, z)]] ? 8 : Math.max(8, ciel[idx(x, y, z)])) : ciel[idx(x, y, z)], lumF = (x, y, z) => !dedans(x, y, z) ? 0 : feu[idx(x, y, z)], plein = (x, y, z) => y < coupe && dedans(x, y, z) && opaque[M[idx(x, y, z)]];
function coins(x, y, z, f) {   // lumière aux quatre coins d'une face : la moyenne des cases voisines donne aussi l'ombre des angles
  const d = DIR[f], ax = f >> 1, u = UN[ax], v = UN[(ax + 1) % 3], a = x + d[0], b = y + d[1], c = z + d[2];
  for (let k = 0; k < 4; k++) { const s = k & 1 ? 1 : -1, t = k & 2 ? 1 : -1, p1 = plein(a + u[0] * s, b + u[1] * s, c + u[2] * s), p2 = plein(a + v[0] * t, b + v[1] * t, c + v[2] * t); let S = lumS(a, b, c) + lumS(a + u[0] * s, b + u[1] * s, c + u[2] * s) + lumS(a + v[0] * t, b + v[1] * t, c + v[2] * t), F = lumF(a, b, c) + lumF(a + u[0] * s, b + u[1] * s, c + u[2] * s) + lumF(a + v[0] * t, b + v[1] * t, c + v[2] * t); if (!(p1 && p2)) { const i = a + u[0] * s + v[0] * t, j = b + u[1] * s + v[1] * t, q = c + u[2] * s + v[2] * t; S += lumS(i, j, q); F += lumF(i, j, q); } coinS[f * 4 + k] = courbe(S / 60); coinF[f * 4 + k] = Math.pow(F / 60, 1.4); }
}
const quad = (f, k) => { const ax = f >> 1, p = [0, 0, 0]; p[ax] = f & 1 ? 0 : 1; p[(ax + 1) % 3] = k & 1; p[(ax + 2) % 3] = k >> 1; return p; }, QUADS = DIR.map((_, f) => [0, 1, 2, 3].map(k => quad(f, k)));
function sommet(x, y, z, a, b, c, r, g, h, s, f) { const o = nv * 4; bp[o] = x * 512; bp[o + 1] = y * 512; bp[o + 2] = z * 512; bn[o] = a; bn[o + 1] = b; bn[o + 2] = c; if (TR) { if (vert(r, g, h)) { bc[o] = Math.min(255, r + TR * g / 160); bc[o + 1] = Math.min(255, g * tv); bc[o + 2] = h * tb; } else { bc[o] = r; bc[o + 1] = g; bc[o + 2] = h; } } else { bc[o] = Math.min(255, r * tr); bc[o + 1] = Math.min(255, g * tv); bc[o + 2] = Math.min(255, h * tb); } bc[o + 3] = 255; bl[o] = s * 255; bl[o + 1] = f * 255; nv++; }
let tr = 1, tv = 1, tb = 1;   // teinte du bloc en cours : l'herbe et les arbres varient d'un endroit à l'autre
function teinter(t, x, y, z) { tr = tv = tb = 1; const n = h3(x, y, z) * .1 - .05; if (t === ID.feuilles) { const a = bruit(x / 5, 77, z / 5); tr = 1 + n; tv = 1.02 + n + a * .12; tb = .62 + a * .3; TR = 50 + a * 60; } else if (t === ID.herbe || t === ID.dune) { const a = bruit(x / 7, 33, z / 7); TR = 40 + a * 70; tv = 1.08 + a * .1 + n; tb = .72; } else { TR = 0; tr = tv = tb = 1 + n; } }
let TR = 0; const vert = (r, g, b) => TR && g > r * 1.6;
/* fond sombre en retrait : ferme les joints entre deux blocs. Sur une arête il rentre dans le bloc, ailleurs il passe sous le voisin ; un coin qui dépasserait dans une case vide est découpé */
const FE = .07, FP = new Float32Array(26), FK = new Uint8Array(13);
function fond(f, x, y, z, lx, lz, masque, c) {
  const d = DIR[f], ax = f >> 1, a = (ax + 1) % 3, b = (ax + 2) % 3; let n = 0, trou = false; const pt = (u, v, k) => { FP[n * 2] = u; FP[n * 2 + 1] = v; FK[n++] = k; };
  for (const k of [0, 1, 3, 2]) {
    const p = k & 1, q = k >> 1, v = [x, y, z], va = [x + d[0], y + d[1], z + d[2]], vb = va.slice(), sp = p ? FE : -FE, sq = q ? FE : -FE; v[a] += p ? 1 : -1; v[b] += q ? 1 : -1; va[a] += p ? 1 : -1; vb[b] += q ? 1 : -1;
    const ba = masque >> (a * 2 + 1 - p) & 1 && !plein(va[0], va[1], va[2]), bb = masque >> (b * 2 + 1 - q) & 1 && !plein(vb[0], vb[1], vb[2]), oa = ba ? -sp : masque >> (a * 2 + 1 - p) & 1 || plein(va[0], va[1], va[2]) ? sp : 0, ob = bb ? -sq : masque >> (b * 2 + 1 - q) & 1 || plein(vb[0], vb[1], vb[2]) ? sq : 0;   // oa, ob = 0 : le voisin a sa propre plaque au même niveau, les deux se touchent sans se chevaucher (sinon elles scintillent) ; deux blocs qui ne se touchent que par une arête : la plaque la dépasse aussi
    if (ba || bb || plein(v[0], v[1], v[2]) || plein(v[0] + d[0], v[1] + d[1], v[2] + d[2])) pt(p + oa, q + ob, k);
    else { trou = true; const l = [[p - sp, q + ob], [p - sp, q - sq], [p + oa, q - sq]]; if (k === 0 || k === 3) l.reverse(); for (const [u, w] of l) pt(u, w, k); }
  }
  const T = f === 2 ? .92 : .78, d0 = nv, o = f * 4, pose = (u, v, s, w) => { const p = [0, 0, 0]; p[ax] = f & 1 ? FE : 1 - FE; p[a] = u; p[b] = v; sommet(lx + p[0], y + p[1], lz + p[2], d[0] * 127, d[1] * 127, d[2] * 127, c[0] * T, c[1] * T, c[2] * T, s, w * .6); };
  for (let k = 0; k < n; k++) pose(FP[k * 2], FP[k * 2 + 1], coinS[o + FK[k]], coinF[o + FK[k]]); if (trou) pose(.5, .5, (coinS[o] + coinS[o + 1] + coinS[o + 2] + coinS[o + 3]) / 4, (coinF[o] + coinF[o + 1] + coinF[o + 2] + coinF[o + 3]) / 4);
  for (let k = trou ? 0 : 1; k < (trou ? n : n - 1); k++) { const A = d0 + (trou ? n : 0), P = d0 + k, Q = d0 + (k + 1) % n; bi[ni++] = A; bi[ni++] = f & 1 ? Q : P; bi[ni++] = f & 1 ? P : Q; }
}
/* dans un creux (pied d'une marche, angle de deux murs), les arêtes arrondies des deux blocs laissent un écart : une bande de la couleur du bloc, au ras de la face, va jusqu'au coin */
function combler(f, x, y, z, lx, lz, masque, b) {
  const d = DIR[f], ax = f >> 1, A = [(ax + 1) % 3, (ax + 2) % 3], o = f * 4, R = f === 2 && (b.cle === 'labour' || b.cle === 'mouille') ? .065 : .012, diag = (a, s) => { const v = [x + d[0], y + d[1], z + d[2]]; v[a] += s; return plein(v[0], v[1], v[2]); };
  for (let e = 0; e < 2; e++) for (let p = 0; p < 2; p++) {
    if (!diag(A[e], p ? 1 : -1)) continue; const g = A[1 - e], bout = q => masque >> (g * 2 + 1 - q) & 1 && !diag(g, q ? 1 : -1) ? .035 : 0, B0 = bout(0), B1 = 1 - bout(1), U = p ? [.9, 1 + R] : [-R, .1], haut = f !== 2 && f !== 3 ? [[0, .8, b.l4[3]], [.8, 1, b.l4[2]]] : [[0, 1, f === 2 ? b.l4[0] : b.l4[1] || b.l4[3]]];
    for (const [y0, y1, c] of haut) {
      const u = U.slice(), v = [B0, B1], t = A[e] === 1 ? u : g === 1 ? v : null; if (haut.length > 1) { if (t[0] >= y1 || t[1] <= y0) continue; if (y0) t[0] = Math.max(t[0], y0); if (y1 < 1) t[1] = Math.min(t[1], y1); }
      const d0 = nv; for (let k = 0; k < 4; k++) { const i = e ? k >> 1 : k & 1, j = e ? k & 1 : k >> 1, q = [0, 0, 0]; q[ax] = f & 1 ? R : 1 - R; q[A[e]] = u[i]; q[g] = v[j]; const s = borne(q[A[0]], 0, 1), w = borne(q[A[1]], 0, 1), mix = T => (T[o] * (1 - s) + T[o + 1] * s) * (1 - w) + (T[o + 2] * (1 - s) + T[o + 3] * s) * w; sommet(lx + q[0], y + q[1], lz + q[2], d[0] * 127, d[1] * 127, d[2] * 127, c[0], c[1], c[2], mix(coinS), b.l ? 1 : mix(coinF)); }
      for (const k of f & 1 ? [0, 3, 1, 0, 2, 3] : [0, 1, 3, 0, 3, 2]) bi[ni++] = d0 + k;
    }
  }
}
function fabriquer(m, detail) {
  nv = ni = 0; const X = m.x * C, Z = m.z * C, eau = [], verre = []; let haut = 0;
  for (let y = 0; y < Math.min(H, coupe); y++) for (let z = Z; z < Z + C; z++) for (let x = X; x < X + C; x++) {
    const t = M[idx(x, y, z)]; if (!t) continue; if (t === 1) { eau.push(x, y, z); continue; } const b = B[t]; let masque = 0;
    for (let f = 0; f < 6; f++) { const d = DIR[f], i = x + d[0], j = y + d[1], k = z + d[2]; if (j < 0 || i < 0 || k < 0 || i >= L || k >= L) continue; if (!plein(i, j, k)) masque |= 1 << f; }
    const tranche = y + 1 === coupe && opaque[t] && t !== ID.tronc && y + 1 < H && opaque[M[idx(x, y + 1, z)]]; if (tranche) masque &= ~4;   // roche coupée par la vue en grotte
    if (!masque && !tranche || !b.m) continue; haut = y; const lx = x - X, lz = z - Z, brille = b.l ? 1 : 0;
    if (b.v) { verre.push(x, y, z); continue; }
    if (tranche) { TR = 0; tr = tv = tb = 1; const d0 = nv; for (let k = 0; k < 4; k++) { const p = QUADS[2][k]; sommet(lx + p[0], y + 1, lz + p[2], 0, 127, 0, 44, 55, 63, .8, 0); } for (const k of [0, 1, 3, 0, 3, 2]) bi[ni++] = d0 + k;
      for (const f of [0, 1, 4, 5]) if (masque >> f & 1) { const d = DIR[f], o = nv; for (let k = 0; k < 4; k++) { const p = QUADS[f][k]; sommet(lx + p[0] + d[0] * .004, y + (p[1] ? 1 : .9), lz + p[2] + d[2] * .004, 0, 127, 0, 44, 55, 63, .8, 0); } for (const k of f & 1 ? [0, 3, 1, 0, 2, 3] : [0, 1, 3, 0, 3, 2]) bi[ni++] = o + k; }   // bord de la coupe : ferme l'arrondi du haut des murs
      if (!masque) continue; }
    for (let f = 0; f < 6; f++) if (masque >> f & 1) coins(x, y, z, f);
    teinter(t, x, y, z); let fin = detail === 2 || b.p; if (detail === 1 && !fin) { let c = 0; for (let f = 0; f < 6; f++) if (masque >> f & 1) { const d = DIR[f]; c = Math.max(c, lumS(x + d[0], y + d[1], z + d[2])); } fin = c > 6; }   // les grottes ne sont détaillées que si l'on est dessous
    /* la plaque continue sous les blocs simplifiés qui touchent des blocs détaillés (paroi de grotte, bord de morceau) : sinon un jour s'ouvre à la limite */
    if (!b.p && (fin || detail || lx === 0 || lz === 0 || lx === C - 1 || lz === C - 1)) for (let f = 0; f < 6; f++) if (masque >> f & 1) { fond(f, x, y, z, lx, lz, tranche ? masque | 4 : masque, f === 2 ? b.l4[0] : b.l4[3]); if (fin && t !== ID.lave) combler(f, x, y, z, lx, lz, masque, b); }
    if (fin) {
      const G = gabarit(b, b.lie ? liens(x, y, z) : b.t ? Math.floor(h3(x, y, z) * 4) : b.f ? tours.get(idx(x, y, z)) || 0 : 0, b.p ? 63 : masque), d0 = nv; if (nv + G.nb > MAXV || ni + G.i.length > bi.length) break;
      let fs = 0, ff = 0, nf = 0; if (b.p && masque !== 63) { for (let f = 0; f < 6; f++) if (masque >> f & 1) { fs += coinS[f * 4]; ff += coinF[f * 4]; nf++; } fs /= nf; ff /= nf; }
      for (let k = 0; k < G.nb; k++) { const q = k * 3, f = G.f[k], u = G.u[k], v = G.v[k], o = f * 4; let s, w; if (nf) { s = fs; w = ff; } else { s = (coinS[o] * (1 - u) + coinS[o + 1] * u) * (1 - v) + (coinS[o + 2] * (1 - u) + coinS[o + 3] * u) * v; w = (coinF[o] * (1 - u) + coinF[o + 1] * u) * (1 - v) + (coinF[o + 2] * (1 - u) + coinF[o + 3] * u) * v; }
        sommet(lx + .5 + G.p[q], y + .5 + G.p[q + 1], lz + .5 + G.p[q + 2], G.n[q], G.n[q + 1], G.n[q + 2], G.c[q], G.c[q + 1], G.c[q + 2], s, brille || w); }
      for (let k = 0; k < G.i.length; k++) bi[ni++] = d0 + G.i[k];
    } else for (let f = 0; f < 6; f++) if (masque >> f & 1) {
      const d = DIR[f], Q = QUADS[f], cote = f !== 2 && f !== 3, sens = !(f & 1), face = (y0, y1, c) => { const d0 = nv; for (let k = 0; k < 4; k++) { const p = Q[k], o = f * 4 + k; sommet(lx + p[0], y + (cote ? (p[1] ? y1 : y0) : p[1]), lz + p[2], d[0] * 127, d[1] * 127, d[2] * 127, c[0], c[1], c[2], coinS[o], brille || coinF[o]); } for (const k of sens ? [0, 1, 3, 0, 3, 2] : [0, 3, 1, 0, 2, 3]) bi[ni++] = d0 + k; };
      if (cote) { face(0, .66, b.l4[3]); face(.66, 1, b.l4[2]); } else face(0, 1, b.l4[f - 2] || b.l4[3]);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(bp.slice(0, nv * 4), 4)); g.setAttribute('normal', new THREE.BufferAttribute(bn.slice(0, nv * 4), 4, true)); g.setAttribute('aC', new THREE.BufferAttribute(bc.slice(0, nv * 4), 4, true)); g.setAttribute('aL', new THREE.BufferAttribute(bl.slice(0, nv * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(bi.slice(0, ni), 1)); g.boundingSphere = new THREE.Sphere(V(C / 2 * 512, haut / 2 * 512, C / 2 * 512), Math.hypot(C, haut / 2 + 1, C) * 512);
  if (!m.mesh) { m.mesh = new THREE.Mesh(g, matBloc); m.mesh.scale.setScalar(1 / 512); m.mesh.position.set(X, 0, Z); m.mesh.castShadow = m.mesh.receiveShadow = true; scene.add(m.mesh); } else { m.mesh.geometry.dispose(); m.mesh.geometry = g; } m.mesh.visible = ni > 0;
  /* l'eau (surface en vagues) et le verre (transparent) */
  if (m.eau) { scene.remove(m.eau); m.eau.geometry.dispose(); m.eau = null; } if (eau.length) { const p = []; for (let k = 0; k < eau.length; k += 3) { const [x, y, z] = [eau[k], eau[k + 1], eau[k + 2]], dessus = lire(x, y + 1, z), s = dessus === 1 && y + 1 < coupe ? 1 : .84; for (let f = 0; f < 6; f++) { const d = DIR[f], i = x + d[0], j = y + d[1], q = z + d[2]; if (f === 3 || i < 0 || q < 0 || i >= L || q >= L) continue; const t = j >= coupe ? 0 : lire(i, j, q); if (t === 1 || opaque[t]) continue; const Q = QUADS[f], n = 1; for (let a = 0; a < n; a++) for (let c = 0; c < n; c++) for (const e of f & 1 ? [0, 3, 1, 0, 2, 3] : [0, 1, 3, 0, 3, 2]) { const w = Q[e]; p.push(x + (f === 2 ? (a + w[0]) / n : w[0]), y + (w[1] ? s : 0), z + (f === 2 ? (c + w[2]) / n : w[2])); } } }
    if (p.length) { const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); m.eau = new THREE.Mesh(e, matEau); m.eau.receiveShadow = false; scene.add(m.eau); } }
  if (m.verre) { scene.remove(m.verre); m.verre = null; } if (verre.length) { m.verre = new THREE.InstancedMesh(geoVerre, matVerre, verre.length / 3); const q = new THREE.Matrix4(); for (let k = 0; k < verre.length; k += 3) m.verre.setMatrixAt(k / 3, q.makeTranslation(verre[k] + .5, verre[k + 1] + .5, verre[k + 2] + .5)); m.verre.frustumCulled = false; scene.add(m.verre); }
  m.sale = false; m.detail = detail; ombreSale = true;
}

/* ---------- la scène ---------- */
const rendu = new THREE.WebGLRenderer({ canvas: $('vue'), antialias: true, alpha: true, powerPreference: 'high-performance' }); rendu.outputEncoding = THREE.sRGBEncoding; rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.shadowMap.autoUpdate = false; rendu.autoClear = false; rendu.info.autoReset = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, .06, 420), uJour = { value: 1 }, uT = { value: 0 }; let ombreSale = true, nuit = 0, nuitVoulue = 0;
const lin = h => new THREE.Color(h).convertSRGBToLinear(); scene.fog = new THREE.Fog(0xbfe6f5, 60, 190);
const soleil = new THREE.DirectionalLight(0xfff0d2, 1), voute = new THREE.HemisphereLight(0xdcefff, 0xa89a80, .8); soleil.position.set(CX - 28, 56, CX + 18); soleil.target.position.set(CX, 8, CX); soleil.castShadow = true; Object.assign(soleil.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 5, far: 112 }); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .05; scene.add(soleil, soleil.target, voute);
/* dans une grotte vue de haut : rien au-dessus de la coupe, et la pénombre au-delà de quelques cases du héros ; uG : x, z, force, hauteur de coupe */
const uG = { value: new THREE.Vector4(0, 0, 0, 99) }, grotte = s => { s.uniforms.uG = uG; s.vertexShader = 'varying vec3 vM;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvM = (modelMatrix * vec4(transformed, 1.)).xyz;'); s.fragmentShader = 'varying vec3 vM; uniform vec4 uG;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', 'if (vM.y > uG.w + .06) discard;').replace('#include <dithering_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.045, .07, .085), uG.z * smoothstep(5., 13., distance(vM.xz, uG.xy)));'); };
const lumiere = m => { m.onBeforeCompile = s => { grotte(s); s.uniforms.uJour = uJour; s.vertexShader = s.vertexShader.replace('void main() {', 'attribute vec4 aC; attribute vec4 aL; varying vec3 vC; varying vec2 vL; void main() { vC = pow(aC.rgb, vec3(2.2)); vL = aL.xy;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uJour; varying vec3 vC; varying vec2 vL; void main() {').replace('#include <color_fragment>', 'diffuseColor.rgb *= vC * vL.x; totalEmissiveRadiance += vC * vL.y * vec3(1.0, .76, .46) * mix(1.15, .55, uJour * vL.x);'); }; return m; };
const matBloc = lumiere(new THREE.MeshLambertMaterial());
const matEau = new THREE.MeshPhongMaterial({ color: lin('#2b9fe6'), transparent: true, opacity: .88, flatShading: true, shininess: 40, specular: 0x1c2a33 }); matEau.onBeforeCompile = s => { grotte(s); s.uniforms.uT = uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; if (fract(position.y) > .5) transformed.y += .07 * sin(uT * 1.5 + position.x * 1.9 + position.z * .8) + .05 * sin(uT * 1.1 - position.x * .7 + position.z * 2.3);'); };
const matVerre = new THREE.MeshPhongMaterial({ color: lin('#d6f1ff'), transparent: true, opacity: .32, shininess: 90, depthWrite: false }), geoVerre = new THREE.BoxGeometry(.99, .99, .99);
{ /* la mer autour, le fond, le ciel et des nuages en cubes */
  const p = [], bande = (x0, z0, x1, z1, n, m, y = MER - .16) => { for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, c = z0 + (z1 - z0) * k / m, d = z0 + (z1 - z0) * (k + 1) / m; p.push(a, y, c, a, y, d, b, y, d, a, y, c, b, y, d, b, y, c); } }, E = 30, W = L + 60;
  bande(-E, -E, L + E, 0, W, 30); bande(-E, L, L + E, L + E, W, 30); bande(-E, 0, 0, L, 30, L); bande(L, 0, L + E, L, 30, L); const F = E - 2, P = MER - .55; bande(-400, -400, 448, -F, 1, 1, P); bande(-400, L + F, 448, 448, 1, 1, P); bande(-400, -F, -F, L + F, 1, 1, P); bande(L + F, -F, 448, L + F, 1, 1, P);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.Mesh(g, matEau); m.frustumCulled = false; scene.add(m);
  const sable = new THREE.MeshLambertMaterial({ color: lin('#dcb07e').multiplyScalar(.79) }); sable.onBeforeCompile = grotte; for (const [a, b, c, d] of [[-400, -400, 448, 0], [-400, L, 448, 448], [-400, 0, 0, L], [L, 0, 448, L]]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(c - a, d - b).rotateX(-Math.PI / 2), sable); f.position.set((a + c) / 2, 4.98, (b + d) / 2); scene.add(f); }   // le fond de la mer s'arrête au bord de l'île : les grottes passent dessous
}
uAstre.value = V(0, 1, 0); const uH = { value: lin('#4fb0ea') }, uB = { value: lin('#cdeef8') }, dome = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { h: uH, b: uB, astre: uAstre, uN: uNuit, uD: uDore }, vertexShader: CIEL.v, fragmentShader: CIEL.f })); dome.renderOrder = -5; scene.add(dome);
const matNuage = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8899a5, transparent: true, opacity: .93, fog: false }), nuages = new THREE.Group(); { const R = hasard(4); for (let i = 0; i < 9; i++) { const g = new THREE.Group(), a = i / 9 * 6.28 + R(); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(5 + R() * 6, 2 + R() * 2, 4 + R() * 4), matNuage); m.position.set((k - 2) * 4, R() * 2, R() * 4); g.add(m); } g.position.set(Math.cos(a) * (70 + R() * 50), 38 + R() * 14, Math.sin(a) * (70 + R() * 50)); nuages.add(g); } nuages.position.set(CX, 0, CX); scene.add(nuages); }
for (let z = 0; z < NC; z++) for (let x = 0; x < NC; x++) morceaux.push({ x, z, sale: true, detail: 0 });

/* ---------- repères : contour du bloc visé, fissures, miettes ---------- */
/* le bloc visé : un cadre fin, blanc bordé de sombre, et un voile clair qui respire sur ses faces */
const cadre = (r, e) => { const l = [], a = r - e; for (let x = 0; x < 3; x++) for (const u of [-a, a]) for (const v of [-a, a]) { const t = [e * 2, e * 2, e * 2], p = [0, 0, 0]; t[x] = r * 2; p[(x + 1) % 3] = u; p[(x + 2) % 3] = v; l.push([colore(new THREE.BoxGeometry(...t), '#ffffff'), new THREE.Matrix4().makeTranslation(...p)]); } return fusion(l); };
const contour = new THREE.Mesh(cadre(.565, .018), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, fog: false })), bordure = new THREE.Mesh(cadre(.558, .028), new THREE.MeshBasicMaterial({ color: 0x10202a, transparent: true, opacity: .4, fog: false })), voile = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false }));
contour.visible = false; voile.renderOrder = 5; bordure.renderOrder = 7; contour.renderOrder = 8; contour.add(bordure, voile); scene.add(contour);
function majContour() { if (!contour.visible) return; bordure.material.depthTest = voile.material.depthTest = contour.material.depthTest; const p = .5 + .5 * Math.sin(uT.value * 5); voile.material.opacity = fantome.visible ? 0 : .05 + .06 * p; contour.scale.setScalar(1 + .006 * p); }
/* fissures : des éclats en pointe qui partent du centre et s'allongent, creux sombre et arête claire, à la couleur du bloc */
const fissures = [0, 1, 2, 3, 4].map(n => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = hasard(21), av = (n + 1) / 5, traits = [];
  const branche = (x, y, a, l, e, t0, prof) => { const pts = [[x, y]], k = 4; for (let i = 0; i < k; i++) { const b = a + (R() - .5) * 1.1; x += Math.cos(b) * l / k; y += Math.sin(b) * l / k; pts.push([x, y]); if (prof && (i === 1 || i === 2)) branche(x, y, a + (i === 1 ? 1 : -1) * (.6 + R() * .5), l * .5, e * .6, t0 + (i + 1) / k * .55, 0); } traits.push({ pts, e, t0 }); };
  for (let k = 0; k < 6; k++) branche(128, 128, k / 6 * 6.28 + R() * .6, 92 + R() * 40, 11, k * .06, 1);
  const forme = (o, dx, dy, coul, m) => { const v = borne((av - o.t0) / .6, 0, 1) * (o.pts.length - 1); if (v <= 0) return; const P = [], e = i => o.e * m * (.35 + .65 * av) * Math.max(0, 1 - i / v); for (let i = 0; i <= Math.ceil(v); i++) { const q = Math.min(i, v), a = Math.floor(q), z = Math.min(a + 1, o.pts.length - 1), k = q - a; P.push([o.pts[a][0] + (o.pts[z][0] - o.pts[a][0]) * k, o.pts[a][1] + (o.pts[z][1] - o.pts[a][1]) * k, q]); }
    const G = [], D = []; P.forEach(([x, y, q], i) => { const p = P[Math.max(0, i - 1)], s = P[Math.min(P.length - 1, i + 1)], a = Math.atan2(s[1] - p[1], s[0] - p[0]) + 1.571; G.push([x + Math.cos(a) * e(q) + dx, y + Math.sin(a) * e(q) + dy]); D.unshift([x - Math.cos(a) * e(q) + dx, y - Math.sin(a) * e(q) + dy]); }); g.fillStyle = coul; g.beginPath(); [...G, ...D].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
  for (const o of traits) forme(o, 3, 4, '#ffffffb0', 1); for (const o of traits) forme(o, 0, 0, '#424242', 1); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
});
const fente = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ map: fissures[0], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); { const u = fente.geometry.attributes.uv; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) for (let q = 0; q < f % 4; q++) { const i = f * 4 + k, a = u.getX(i); u.setXY(i, 1 - u.getY(i), a); } } fente.visible = false; scene.add(fente);
const NM = 160, miettes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), NM), mi = Array.from({ length: NM }, () => ({ p: V(), v: V(), t: 0, s: 0 })), mat4 = new THREE.Matrix4(), tc = new THREE.Color(); miettes.frustumCulled = false; for (let i = 0; i < NM; i++) miettes.setColorAt(i, tc.set(0xffffff)); scene.add(miettes); let mk = 0;
function eclats(x, y, z, t, n, f = 1) { const l = B[t].l4; if (!l) return; for (let k = 0; k < n; k++) { const m = mi[mk]; m.p.set(x + Math.random(), y + Math.random(), z + Math.random()); m.v.set((Math.random() - .5) * 4 * f, (1 + Math.random() * 3) * f, (Math.random() - .5) * 4 * f); m.t = .5 + Math.random() * .4; m.s = .08 + Math.random() * .12; const c = l[k % 4] || l[0]; miettes.setColorAt(mk, tc.setRGB(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear()); mk = (mk + 1) % NM; } miettes.instanceColor.needsUpdate = true; }
function majMiettes(dt) { for (let i = 0; i < NM; i++) { const m = mi[i]; if (m.t > 0) { m.t -= dt; m.v.y -= 14 * dt; m.p.addScaledVector(m.v, dt); if (solide(m.p.x, m.p.y, m.p.z)) { m.p.y = Math.floor(m.p.y) + 1.05; m.v.set(m.v.x * .5, 0, m.v.z * .5); } } const s = m.t > 0 ? m.s * Math.min(1, m.t * 4) : 0; miettes.setMatrixAt(i, mat4.makeScale(s, s, s).setPosition(m.p)); } miettes.instanceMatrix.needsUpdate = true; }

const fantome = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .55, depthWrite: false, emissive: 0x222222 })); fantome.visible = false; fantome.renderOrder = 6; const grille = new THREE.GridHelper(9, 9, 0xffffff, 0xffffff); grille.material.transparent = true; grille.material.opacity = .4; grille.visible = false; scene.add(fantome, grille);

/* ---------- le personnage (diorama) et la main (première personne) ---------- */
const heros = new THREE.Group(), matH = new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true }), matX = new THREE.MeshBasicMaterial({ color: 0xffffff, skinning: true, blending: THREE.CustomBlending, opacity: .22, depthFunc: THREE.GreaterDepth, depthWrite: false }); let mixer, gestes = {}, geste = '', tenueH;
function geoKit(m, k = 1, clair = 1) { const q = new Int16Array(octets(m.p)), c = new Uint8Array(octets(m.c)), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(q, v => v / 32767 * .7 * k), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(octets(m.n)), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(c, v => Math.pow(v / 255, 2.2) * clair), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(octets(m.i)), 1)); return g; }
const matP = new THREE.MeshLambertMaterial({ vertexColors: true });
let clipsK = null;
function corps(pieces, mats) {   // un personnage KayKit : ses os, ses morceaux et ses gestes
  const os = KIT.os.map(o => { const b = new THREE.Bone(); b.name = o.n; b.position.fromArray(o.t); b.quaternion.fromArray(o.q); b.scale.fromArray(o.s); return b; }); KIT.os.forEach((o, i) => { if (o.p >= 0) os[o.p].add(os[i]); }); const g = new THREE.Group(); g.add(os[0]); g.updateMatrixWorld(true);
  for (const p of Object.values(pieces)) {
    const q = new Uint16Array(octets(p.p)), n = new Int8Array(octets(p.n)), c = new Uint8Array(octets(p.c)), G = new THREE.BufferGeometry(), nb = q.length / 3, w = Float32Array.from(new Uint8Array(octets(p.jw))); for (let i = 0; i < nb; i++) { const s = w[i * 4] + w[i * 4 + 1] + w[i * 4 + 2] + w[i * 4 + 3] || 1; for (let j = 0; j < 4; j++) w[i * 4 + j] /= s; }
    G.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(q, (v, i) => p.mn[i % 3] + v / 65535 * (p.mx[i % 3] - p.mn[i % 3])), 3)); G.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(n, v => v / 127), 3)); G.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(c, v => Math.pow(v / 255, 2.2)), 3)); G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint8Array(octets(p.ji)), 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); G.setIndex(new THREE.BufferAttribute(new Uint16Array(octets(p.i)), 1));
    const sq = new THREE.Skeleton(os, os.map((b, i) => p.inv[i] ? new THREE.Matrix4().fromArray(p.inv[i]) : new THREE.Matrix4().copy(b.matrixWorld).invert()));
    for (const m of mats) { const s = new THREE.SkinnedMesh(G, m); s.bind(sq, new THREE.Matrix4()); s.frustumCulled = false; s.renderOrder = m === matX ? 3 : 4; g.add(s); }
  }
  g.scale.setScalar(.72); const mixer = new THREE.AnimationMixer(g), actes = {};
  clipsK = clipsK || KIT.clips.map(c => new THREE.AnimationClip(c.n, c.d, c.t.map(([n, t, v]) => { const T = Float32Array.from(new Uint16Array(octets(t)), x => x / 1000), W = Float32Array.from(new Int16Array(octets(v)), x => x / 10000); return /quaternion$/.test(n) ? new THREE.QuaternionKeyframeTrack(n, T, W) : new THREE.VectorKeyframeTrack(n, T, W); }))).map(c => { if (/^(Walking|Running)_A$/.test(c.name)) allonger(c, 1.35); return c; }); for (const c of clipsK) actes[c.name] = mixer.clipAction(c);
  return { g, os, mixer, actes, mats };
}
{
  const h = corps(KIT.pieces, [matX, matH]), os = h.os; heros.add(h.g); mixer = h.mixer; gestes = h.actes;
  /* le coup de pioche : le geste d'origine dure 1,9 s, dont une longue pause outil planté ; on le resserre (lever, frapper à IMPACT, rester planté un instant) */
  const P = gestes.Pickaxing.getClip(), T = [], O = [], pas = [[1.2, 0], [1.87, .11], [2.13, IMPACT], [3.07, CYCLE]]; for (let i = 0; i < 3; i++) for (let k = i ? 1 : 0; k <= 8; k++) { O.push(pas[i][0] + (pas[i + 1][0] - pas[i][0]) * k / 8); T.push(pas[i][1] + (pas[i + 1][1] - pas[i][1]) * k / 8); }
  gestes.Frappe = mixer.clipAction(new THREE.AnimationClip('Frappe', CYCLE, P.tracks.map(t => { const q = t.createInterpolant(), v = []; for (const o of O) v.push(...q.evaluate(o)); return new t.constructor(t.name, T, v); }))); gestes.Frappe.timeScale = 0;
  /* la pelle : la lame s'enfonce à IMPACT, puis soulève la terre */
  { const D = gestes.Digging.getClip(), N = 16, T2 = [], O2 = []; for (let i = 0; i <= N; i++) { const a = i / N, u = a * CYCLE; T2.push(u); O2.push((u < IMPACT ? 1.05 + .7 * u / IMPACT : 1.75 + .7 * (u - IMPACT) / (CYCLE - IMPACT)) % D.duration); }
    gestes.Creuse = mixer.clipAction(new THREE.AnimationClip('Creuse', CYCLE, D.tracks.map(t => { const q = t.createInterpolant(), v = []; for (const o of O2) v.push(...q.evaluate(o)); return new t.constructor(t.name, T2, v); }))); gestes.Creuse.timeScale = 0; }
  const main = os.find(b => b.name === 'handslotr'); tenueH = new THREE.Group(); main.add(tenueH);
  const o = new THREE.Mesh(new THREE.CircleGeometry(.38, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .3, depthWrite: false })); o.name = 'ombre'; o.position.y = .03; heros.add(o); heros.visible = false; scene.add(heros);
}

function jouer(n) { if (geste === n) return; const a = gestes[geste], b = gestes[n]; geste = n; b.reset().play(); if (a) { a.crossFadeTo(b, n === 'Frappe' || n === 'Creuse' ? .06 : .15); } }
/* marcher, trotter, courir : la cadence suit la vitesse réelle, pour que les pieds ne glissent pas ; FOULEES : cases par seconde du geste à son allure d'origine */
const FOULEES = { Walking_A: 1.05, Running_A: 3, Running_B: 3.2 };
function allure(v) { const n = v < .5 ? 'Idle_A' : v < 1.9 ? 'Walking_A' : v < (geste === 'Running_B' ? 4.7 : 5.1) ? 'Running_A' : 'Running_B'; jouer(n); if (FOULEES[n]) gestes[n].timeScale = borne(v / FOULEES[n], .5, 2.4); }
/* des foulées plus longues : les jambes s'écartent davantage de leur position moyenne */
function allonger(clip, k) {
  const q = new THREE.Quaternion(), m = new THREE.Quaternion(), un = new THREE.Vector3(); for (const t of clip.tracks) { if (!/^upperleg.*quaternion$/.test(t.name) || t.values.length < 8) continue; const v = t.values, r = q.fromArray(v, 0).clone(); m.set(0, 0, 0, 0);
    for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i); const s = q.dot(r) < 0 ? -1 : 1; m.set(m.x + q.x * s, m.y + q.y * s, m.z + q.z * s, m.w + q.w * s); } m.normalize(); const inv = m.clone().invert();
    for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i).premultiply(inv); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); const a = 2 * Math.acos(Math.min(1, q.w)); if (a < 1e-4) continue; q.setFromAxisAngle(un.set(q.x, q.y, q.z).normalize(), a * k).premultiply(m).toArray(v, i); } }
}
const sceneM = new THREE.Scene(), camM = new THREE.PerspectiveCamera(50, 1, .01, 10), main = new THREE.Group(), lumM = new THREE.DirectionalLight(0xfff0d2, .9), voutM = new THREE.HemisphereLight(0xdcefff, 0xa89a80, .8); lumM.position.set(-1, 2, 2); sceneM.add(main, lumM, voutM);
const geos = {}, geoBloc = t => geos[t] || (geos[t] = geoKit(B[t].m, B[t].m.k || 1)); const geosPioche = [KIT.pioche, KIT.pioches.cuivre, KIT.pioches.argent, KIT.pioches.or].map(m => geoKit(m, m.k)), geoPioche = geosPioche[0]; geosPioche.forEach(g => g.computeBoundingBox());
function tenir() { const petit = meuble(choix) ? 1 / Math.max(1, B[choix].m.k * .75) : 1; for (const [g, k] of [[main, 1], [tenueH, 0]]) { g.clear(); const o = new THREE.Mesh(choix ? geoBloc(choix) : geoOutil(), matP); if (k) { if (choix && choix !== ID.houe) { o.scale.setScalar(.34 * petit); o.rotation.set(.1, .6, 0); } else if (!choix && enMain === 'pelle') { o.scale.setScalar(.95); o.position.y = .12; } else { o.scale.setScalar(.42); o.rotation.set(-.25, 1.75, .25); o.position.set(0, -.1, 0); } } else if (choix && choix !== ID.houe) { o.scale.setScalar(.45 * petit); o.position.y = .2; } else if (!choix && enMain === 'pelle') o.rotation.y = Math.PI / 2; g.add(o); } }

/* ---------- sac et barre ---------- */
let choix = 0; const sac = new Map(), icones = [];
/* au départ : de quoi commencer, tout le reste se ramasse ou se fabrique (l'établi est donné, il en faut un pour en fabriquer un autre) */
const DEPART = [['houe', 1], ['graines', 1], ['etabli', 1], ['torche', 4]];
const PLEIN = [['houe', 1], ['graines', 1], ['briques', 60], ['taille', 60], ['verre', 12], ['lampe', 10], ['pousse', 3], ['porte', 3], ['caisse', 6], ['lit', 3], ['table', 3], ['chaise', 6], ['commode', 2], ['biblio', 3], ['fauteuil', 2], ['tapis', 2], ['lampadaire', 3], ['torche', 8], ['lanterne', 3], ['marmite', 1], ['coffre', 1], ['etabli', 1], ['cloture', 24], ['portillon', 2], ['auge', 1], ['foin', 12], ['seau', 2]];
function viderSac() { sac.clear(); rang.fill(null); poche.length = POCHES; poche.fill(null); porterSac(0); rang[0] = 0; for (const b in bonus) bonus[b] = 0; hache = pelle = 0; prendrePioche(0); choix = 0; tenir(); barre(); }
function commencerSac() { viderSac(); for (const [k, n] of DEPART) ajouter(ID[k], n); barre(); }
/* pour les essais : complète le sac sans rien enlever */
function remplirSac() { porterSac(2); for (const [k, n] of PLEIN) if (nombre(ID[k]) < n) ajouter(ID[k], n - nombre(ID[k])); barre(); }
function photos() {   // les icônes sont des photos des modèles
  rendu.setPixelRatio(1); rendu.setSize(112, 112, false); const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, .1, 20); c.position.set(2.3, 2, 2.9); c.lookAt(0, 0, 0); s.add(new THREE.HemisphereLight(0xffffff, 0x99a0a8, .75)); const d = new THREE.DirectionalLight(0xffffff, .65); d.position.set(1, 3, 2.5); s.add(d); rendu.setClearColor(0, 0);
  photosPotager(m => { s.add(m); rendu.clear(); rendu.render(s, c); s.remove(m); return $('vue').toDataURL(); });
  photosCuisine(m => { s.add(m); rendu.clear(); rendu.render(s, c); s.remove(m); return $('vue').toDataURL(); });
  const photosBetes0 = m => { s.add(m); rendu.clear(); rendu.render(s, c); s.remove(m); return $('vue').toDataURL(); };
  geosPioche.forEach((geo, n) => { const m = new THREE.Mesh(geo, matP), b = geo.boundingBox, q = b.getSize(V()), k = 1.3 / Math.max(q.x, q.y, q.z), g = new THREE.Group(); m.scale.setScalar(k); b.getCenter(m.position).multiplyScalar(-k); g.add(m); g.rotation.set(0, .7, -.7); s.add(g); rendu.clear(); rendu.render(s, c); iconesPioche[n] = $('vue').toDataURL(); s.remove(g); }); icones[0] = iconesPioche[0]; photosHaches(m => { s.add(m); rendu.clear(); rendu.render(s, c); s.remove(m); return $('vue').toDataURL(); });
  for (let t = 2; t < B.length; t++) { if (outil(t)) continue; const m = new THREE.Mesh(geoBloc(t), B[t].v ? new THREE.MeshLambertMaterial({ color: 0xd6f1ff, transparent: true, opacity: .6 }) : matP); { if (meuble(t) || t === ID.pousse) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, q = b.getSize(V()), k = 1.25 / Math.max(q.x, q.y, q.z); m.scale.setScalar(k); b.getCenter(m.position).multiplyScalar(-k); if (t === ID.lit || t === ID.tapis) m.position.applyAxisAngle(V(0, 1, 0), m.rotation.y = .35); } s.add(m); } rendu.clear(); rendu.render(s, c); icones[t] = $('vue').toDataURL(); s.remove(m); }
  photosBetes(photosBetes0); photoGens(m => { s.add(m); rendu.clear(); rendu.render(s, c); s.remove(m); return $('vue').toDataURL(); }); photosHeros();
}
function barre() { if (choix && !rang.includes(choix)) { choix = 0; tenir(); } const e = $('barre'); e.innerHTML = rang.map((t, i) => t === null ? `<span class="vide">${TACTILE ? '' : `<i>${i + 1}</i>`}</span>` : `<button data-t="${t}" aria-pressed="${t === choix}" aria-label="${t ? B[t].nom : nomOutil()}"><img src="${icones[t]}" alt=""><b>${t && !unique(t) ? sac.get(t) : ''}</b>${!TACTILE ? `<i>${i + 1}</i>` : ''}</button>`).join(''); dessinerSemis(); boutons(); }
function choisir(t) { choix = t; tenir(); barre(); dire(t ? B[t].nom : nomOutil(), 1); const b = $('barre').querySelector('[aria-pressed=true]'); if (b) b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); }
$('semis').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choisirGraine(+b.dataset.k); });
$('barre').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choisir(+b.dataset.t); });
let direT = 0; function dire(t, s = 2.5) { if (fiche) return noter(t, s); $('dire').textContent = t; $('dire').classList.add('on'); clearTimeout(direT); direT = setTimeout(() => $('dire').classList.remove('on'), s * 1000); }

/* ---------- sons : bruits courts fabriqués ici ---------- */
let son; function bruitage(f, d, v = .2, q = 1) { if (!son) return; const n = son.sampleRate * d | 0, b = son.createBuffer(1, n, son.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5); const s = son.createBufferSource(), k = son.createBiquadFilter(), g = son.createGain(); s.buffer = b; k.type = 'bandpass'; k.frequency.value = f * (.9 + Math.random() * .2); k.Q.value = q; g.gain.value = v; s.connect(k).connect(g).connect(son.destination); s.start(); }
const sonner = () => { try { son = son || new (window.AudioContext || webkitAudioContext)(); son.resume(); } catch (e) { /* pas de son */ } }, vibrer = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) { /* pas de vibreur */ } };
const timbre = t => ['pierre', 'noire', 'cuivre', 'argent', 'or', 'briques', 'taille'].includes(B[t].cle) ? 1500 : ['tronc', 'caisse', 'coffre', 'etabli', 'cloture', 'portillon', 'auge'].includes(B[t].cle) ? 600 : B[t].v ? 3800 : 320;

/* ---------- changer un bloc, eau qui coule, dynamite ---------- */
const coule = new Set(), meches = [];
function mettre(x, y, z, t, lum = true) { const i = idx(x, y, z); if (M[i] !== t) quitter(x, y, z); caseChangee(x, y, z); if (t > 1) bati.add(i); else bati.delete(i); M[i] = t; eauN[i] = 0; salir(x, z); arbreChange(x, y, z, t); augeChangee(x, y, z, t); if (!porteur(x, y, z)) decrocher(x, y, z); terreChangee(x, y, z); for (const [a, b, c] of DIR) if (dedans(x + a, y + b, z + c) && M[idx(x + a, y + b, z + c)] === 1) coule.add(idx(x + a, y + b, z + c)); if (lum) { eclairer(x, z); refaire(x, z); } }
function refaire(x, z) { for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = morceau(x + a, z + b); if (m && m.sale) fabriquer(m, proche(m)); } }   // tout de suite ici ; le reste suit image par image
let couleT = 0; function couler(dt) {
  couleT += dt; if (!coule.size || couleT < .22) return; couleT = 0; const l = [...coule]; coule.clear(); let n = 0, zx = L, zz = L, ux = 0, uz = 0;
  for (const i of l) { if (M[i] !== 1) continue; const x = i % L, z = Math.floor(i / L) % L, y = Math.floor(i / COL), v = eauN[i]; const verse = (a, b, c, q) => { if (!dedans(a, b, c) || q < 1) return; const j = idx(a, b, c); if (M[j] === 0 || M[j] === 1 && eauN[j] < q) { M[j] = 1; eauN[j] = q; coule.add(j); salir(a, c); n++; zx = Math.min(zx, a); ux = Math.max(ux, a); zz = Math.min(zz, c); uz = Math.max(uz, c); } }; const dessous = y > 0 ? M[i - COL] : 2; verse(x, y - 1, z, Math.max(v - 1, 5)); if (dessous > 1) for (const [a, , c] of [DIR[0], DIR[1], DIR[4], DIR[5]]) verse(x + a, y, z + c, v - 2); }
  if (n) { eclairerZone(Math.max(0, zx - 16), Math.max(0, zz - 16), Math.min(L, ux + 17), Math.min(L, uz + 17)); bruitage(700, .2, .05); }
}
function sauter(x, y, z) {
  const R = 2.7; bruitage(90, .9, 1.6, .5); bruitage(400, .4, .5); vibrer(60); secousse = .5; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) { const a = x + i, b = y + j, c = z + k; if (Math.hypot(i, j, k) > R || !dedans(a, b, c) || b < 1) continue; const t = M[idx(a, b, c)]; if (t < 2 || t === ID.lave || aPanneau(t) || suites.has(idx(a, b, c))) continue; if (t === ID.dynamite) { mettre(a, b, c, 0, false); if (i || j || k) meches.push({ x: a, y: b, z: c, t: .15 }); continue; } if (Math.random() < .3) { eclats(a, b, c, t, 3, 1.8); ajouter(butin(t)); } mettre(a, b, c, 0, false); }
  eclairer(x, z, 4); barre();
}

/* ---------- le joueur ---------- */
const J = { p: V(), v: V(), yaw: 0, pitch: -.1, sol: false, nage: false, face: 0 }, LARG = .29, HAUT = 1.62, OEIL = 1.48; let vue = 'A', courir = false, pasC = 0, marche = { x: 0, z: 0 }, sautV = false, secousse = 0;
const solide = (x, y, z) => { x = Math.floor(x); y = Math.floor(y); z = Math.floor(z); return x < 0 || z < 0 || x >= L || z >= L || y < 0 || y < H && M[idx(x, y, z)] > 1 && !passe[M[idx(x, y, z)]]; };
function heurte(x, y, z) { for (const a of [-LARG, LARG]) for (const c of [-LARG, LARG]) for (const b of [0, .8, HAUT]) if (solide(x + a, y + b, z + c)) return true; return false; }
function renaitre() { J.p.copy(depart); while (heurte(J.p.x, J.p.y, J.p.z) && J.p.y < H) J.p.y++; J.v.set(0, 0, 0); J.yaw = depart.yaw; J.pitch = -.12; J.face = J.yaw + Math.PI; camB.yaw = J.yaw + .5; camB.cible.copy(J.p); }
function bouger(dt) {
  const cap = vue === 'A' ? J.yaw : camB.yaw, n = Math.min(1, Math.hypot(marche.x, marche.z)), eau = lire(Math.floor(J.p.x), Math.floor(J.p.y + .5), Math.floor(J.p.z)) === 1, v = (eau ? 2.6 : courir && !ligne && !plan ? 6.4 : 4.1) * (bonus.course ? 1.4 : 1) * n; J.nage = eau; let vx = 0, vz = 0;
  let va = J.face; if (n > .05) { va = Math.atan2(marche.x, marche.z) + cap; vx = Math.sin(va) * v; vz = Math.cos(va) * v; J.face = ligne && ligne.face !== null ? ligne.face : va; } const k = 1 - Math.exp(-dt * (J.sol ? 16 : 7)); J.v.x += (vx - J.v.x) * k; J.v.z += (vz - J.v.z) * k;
  J.v.y -= (eau ? 6 : 24) * dt; if (eau) J.v.y = borne(J.v.y, -2.2, 5); J.v.y = Math.max(J.v.y, -30); if (sautV) { if (eau) J.v.y = Math.min(J.v.y + 26 * dt, 4.6); else if (J.sol) { J.v.y = bonus.saut ? 10.6 : 7.9; J.sol = false; } }
  const pas = Math.ceil(Math.max(Math.abs(J.v.x), Math.abs(J.v.y), Math.abs(J.v.z)) * dt / .25) || 1, d = dt / pas; let mur = false; J.sol = false;
  for (let i = 0; i < pas; i++) {
    let x = J.p.x + J.v.x * d; if (heurte(x, J.p.y, J.p.z)) { mur = true; J.v.x = 0; } else J.p.x = x; let z = J.p.z + J.v.z * d; if (heurte(J.p.x, J.p.y, z)) { mur = true; J.v.z = 0; } else J.p.z = z;
    let y = J.p.y + J.v.y * d; if (heurte(J.p.x, y, J.p.z)) { if (J.v.y < 0) { J.sol = true; J.p.y = Math.floor(J.p.y + .001) + .0005; if (heurte(J.p.x, J.p.y, J.p.z)) J.p.y = Math.ceil(J.p.y) + .0005; } J.v.y = 0; } else J.p.y = y;
  }
  if (mur && n > .3 && (J.sol || eau) && !clotureDevant(va) && (TACTILE || vue === 'B' || eau)) { const a = Math.sin(va) * .5, c = Math.cos(va) * .5; if (!heurte(J.p.x, J.p.y + 1.05, J.p.z) && !heurte(J.p.x + a, J.p.y + 1.05, J.p.z + c)) { J.v.y = eau ? 5 : 7.4; J.sol = false; } }   // marche franchie toute seule
  if (J.p.y < -5) renaitre(); if (lire(Math.floor(J.p.x), Math.floor(J.p.y - .1), Math.floor(J.p.z)) === ID.lave) { bruitage(200, .5, .5); vibrer(80); dire('Aïe, la lave ! Retour au départ.'); renaitre(); }
}

/* ---------- viser : on avance de case en case le long du regard ---------- */
const rayon = new THREE.Raycaster(), oeil = V();
function viser(px, py) {
  rayon.setFromCamera({ x: px / innerWidth * 2 - 1, y: 1 - py / innerHeight * 2 }, cam); const o = rayon.ray.origin, d = rayon.ray.direction, max = vue === 'A' ? 5.5 : 140; let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z), f = 2; const s = [Math.sign(d.x), Math.sign(d.y), Math.sign(d.z)], D = [Math.abs(1 / d.x), Math.abs(1 / d.y), Math.abs(1 / d.z)], T = [d.x > 0 ? (x + 1 - o.x) * D[0] : (o.x - x) * D[0], d.y > 0 ? (y + 1 - o.y) * D[1] : (o.y - y) * D[1], d.z > 0 ? (z + 1 - o.z) * D[2] : (o.z - z) * D[2]];
  for (let n = 0; n < 420; n++) {
    if (y < coupe && dedans(x, y, z) && M[idx(x, y, z)] > 1) { oeil.set(J.p.x, J.p.y + 1, J.p.z); return { x, y, z, f, t: M[idx(x, y, z)], loin: vue === 'B' && oeil.distanceTo(V(x + .5, y + .5, z + .5)) > 6 }; }
    const a = T[0] < T[1] ? (T[0] < T[2] ? 0 : 2) : T[1] < T[2] ? 1 : 2; if (T[a] > max) return null; if (a === 0) x += s[0]; else if (a === 1) y += s[1]; else z += s[2]; T[a] += D[a]; f = a * 2 + (s[a] > 0 ? 1 : 0);
  }
  return null;
}
let mine = null, frappe = 0;   // mine : { x, y, z, t, vu } bloc entamé (t : de 0 à 1) ; frappe : temps du dernier bloc posé
let coup = -1, veut = false, but = null;   // coup : temps écoulé dans le coup de pioche, -1 au repos ; veut : on garde appuyé ; but : le bloc visé
const coups = b => Math.ceil(b.s / .28 / OUTILS[outilPour(ID[b.cle])]()[0].force / (bonus.pioche ? 2 : 1));   // 1 à 4 coups selon la dureté et la pioche
function creuser(c, px, py) {
  if (!c || c.loin) { if (c && c.loin && !mine) dire('Trop loin : approche-toi', 1); return finMine(); } if (piocherPlante(c)) return finMine(); c = principal(c); const b = B[c.t]; if (aPanneau(c.t)) { finMine(); return ouvrir(c); } if (!b.s || c.y === 0) { finMine(); dire(c.y === 0 ? 'Le fond de l’île ne se casse pas' : 'La lave est trop chaude', 1.2); return; }
  veut = true; but = { x: c.x, y: c.y, z: c.z, t: c.t }; if (coup < 0) coup = 0; tourner(c); if (mine && (mine.x !== c.x || mine.y !== c.y || mine.z !== c.z)) oublier();
  if (px !== undefined) { const r = $('rond'); r.hidden = false; r.style.left = px + 'px'; r.style.top = py + 'px'; r.style.setProperty('--p', (mine ? mine.t : 0) * 100 + '%'); }
}
/* un coup commencé va toujours au bout ; le bloc ne prend le choc qu'au moment où la pioche le touche */
function frapper(dt) {
  if (mine && (mine.vu -= dt) < 0) oublier(); if (coup < 0) return; const a = coup; coup += dt; if (a < IMPACT && coup >= IMPACT && but) impact(but); if (coup >= CYCLE) { if (veut) coup = Math.min(coup - CYCLE, IMPACT / 2); else { coup = -1; but = null; } }
}
function impact(c) {
  if (lire(c.x, c.y, c.z) !== c.t) return; const b = B[c.t], arbre = c.t === ID.tronc && arbreDe(c); if (!mine || mine.x !== c.x || mine.y !== c.y || mine.z !== c.z) mine = { x: c.x, y: c.y, z: c.z, t: 0 }; mine.t += 1 / (arbre ? coupsArbre() : coups(b)); mine.vu = 2; bruitage(timbre(c.t), .09, .45); eclats(c.x, c.y, c.z, c.t, 5, .8); if (arbre && arbre.f.length) for (let k = 0; k < 3; k++) { const f = arbre.f[Math.floor(Math.random() * arbre.f.length)]; eclats(f[0], f[1] - .6, f[2], f[3], 2, .4); }
  if (arbre && mine.t > .99) { oublier(); but = null; return abattre(arbre); }
  if (mine.t > .99) { oublier(); eclats(c.x, c.y, c.z, c.t, 14); bruitage(timbre(c.t) * .7, .18, .6); vibrer(12); const g = butin(c.t), neuf = !sac.get(g); ajouter(g); mettre(c.x, c.y, c.z, 0); barre(); stats.casses++; but = null; if (neuf) dire('+ ' + B[g].nom + (rang.includes(g) ? '' : ' (dans le sac)'), 1.2); return; }
  vibrer(5); fente.visible = true; fente.position.set(c.x + .5, c.y + .5, c.z + .5); fente.scale.setScalar(/^(herbe|dune|neige|feuilles|givre)$/.test(b.cle) ? 1.09 : /^(terre|sable|gravier|noire)$/.test(b.cle) ? 1.05 : 1.025); fente.material.map = fissures[Math.min(4, Math.round(mine.t * 5))];
  const k = b.l4[3], q = (timbre(c.t) === 1500 ? .8 : 1.15) / 255 * Math.min(1, matH.color.r); fente.material.color.setRGB(k[0] * q, k[1] * q, k[2] * q).convertSRGBToLinear();
}
function oublier() { mine = null; fente.visible = false; }
function finMine() { veut = false; $('rond').hidden = true; }
function poser(c) {
  if (plat(choix) && !(c && !c.loin && aOuvrir(c))) return manger(choix); if (estSeau(choix) && !(c && !c.loin && aOuvrir(principal(c)))) return seauSur(c && !c.loin ? eauVers(c) && choix === ID.seau ? eauVers(c) : solDe(c.x, c.y, c.z) : null); if (!c) return; if (c.loin) return dire('Trop loin : approche-toi', 1); if (aOuvrir(principal(c))) return ouvrir(principal(c)); if (!choix) return dire(TACTILE ? 'Garde le doigt posé pour creuser' : 'Garde le clic gauche pour creuser', 1.5);
  if (outil(choix)) return utiliser(solDe(c.x, c.y, c.z)); const d = DIR[c.f]; poserEn({ x: c.x + d[0], y: c.y + d[1], z: c.z + d[2] });
}
const tourner = c => { const a = c.x + .5 - J.p.x, b = c.z + .5 - J.p.z; if (Math.hypot(a, b) > .55) J.face = Math.atan2(a, b); }, vide = (x, y, z) => dedans(x, y, z) && M[idx(x, y, z)] < 2, plein2 = (x, y, z) => lire(x, y, z) > 1;
const surMoi = (x, y, z) => x + 1 > J.p.x - LARG && x < J.p.x + LARG && z + 1 > J.p.z - LARG && z < J.p.z + LARG && y + 1 > J.p.y + .01 && y < J.p.y + HAUT;
function poserEn(p, muet) {
  if (!p) return false; const { x, y, z } = p, non = t => { if (!muet) dire(t, 1.2); return false; }; if (!choix || !vide(x, y, z)) return non('La case est prise'); if (cultures.has(idx(x, y - 1, z))) return non('Une plante pousse ici'); if (!DIR.some(d => plein2(x + d[0], y + d[1], z + d[2]))) return non('Il faut s’appuyer sur un autre bloc');
  const f = meuble(choix), nf = f ? refusMeuble(choix, p) : choix === ID.pousse ? refusPousse(p) : ''; if (nf) return non(nf);
  if (p.sous) { if (!J.sol || heurte(J.p.x, y + 1.001, J.p.z)) return non('Pas la place de monter'); J.p.y = y + 1.001; J.v.y = 0; } else if (surMoi(x, y, z)) return non('Le héros est sur cette case'); const h = !passe[choix] && surGens(x, y, z); if (h) return non(`${h.nom} est sur cette case`); if (!passe[choix] && surBete(x, y, z)) return non('Une bête est sur cette case');
  const t = choix; if (f) installerMeuble(x, y, z, t, tourDe(t, p)); mettre(x, y, z, t); installer(x, y, z, t); bruitage(timbre(t) * .6, .12, .5); vibrer(8); frappe = .5; tourner(p); stats.poses++; if (t === ID.dynamite) { meches.push({ x, y, z, t: 2.2 }); dire('Recule !', 1.5); } else { poses.push({ x, y, z, t, g: p.g }); if (poses.length > 200) poses.shift(); } retirer(t); barre(); return true;
}
function defaire() { let p; while ((p = poses.pop()) && lire(p.x, p.y, p.z) !== p.t); if (!p) return dire('Rien à annuler', 1); for (let q = p; q; q = p.g && poses.length && poses[poses.length - 1].g === p.g ? poses.pop() : null) if (lire(q.x, q.y, q.z) === q.t) { desinstaller(q.x, q.y, q.z, q.t); mettre(q.x, q.y, q.z, 0); ajouter(q.t); } barre(); bruitage(500, .1, .3); if (plan && TACTILE) Object.assign(plan, { x: p.x, y: p.y, z: p.z }); }

/* ---------- diorama : un bouton agit sur la case devant le héros, ou sur le curseur du mode construction ---------- */
const poses = []; let vise = 0, plan = null, agit = false, agiT = 0, verrou = null, pasT = 0;   // vise : -1 dessous, 0 devant, 1 en haut ; plan : case du curseur ; verrou : bloc désigné du doigt
function devant() { const x = Math.floor(J.p.x), z = Math.floor(J.p.z), a = Math.sin(J.face), c = Math.cos(J.face); for (const d of [.75, 1, 1.25]) { const i = Math.floor(J.p.x + a * d), k = Math.floor(J.p.z + c * d); if (i !== x || k !== z) return [i, k]; } return [x + Math.round(a), z + Math.round(c)]; }
const pieds = () => Math.floor(J.p.y + .05);
function cibleTape() {
  if (plan) return plein2(plan.x, plan.y, plan.z) ? { ...plan, t: lire(plan.x, plan.y, plan.z) } : null; if (verrou) { const t = lire(verrou.x, verrou.y, verrou.z); if (t > 1) return { ...verrou, t }; verrou = null; }
  const [a, c] = devant(), x = Math.floor(J.p.x), z = Math.floor(J.p.z), y = pieds(), l = vise > 0 ? [[x, y + 2, z], [a, y + 2, c], [a, y + 1, c], [a, y + 3, c]] : vise < 0 ? [[x, y - 1, z], [a, y - 1, c]] : [[a, y + 1, c], [a, y, c], [a, y - 1, c]]; for (const [i, j, k] of l) { const t = lire(i, j, k); if (t > 1) return { x: i, y: j, z: k, t }; } return null;
}
function ciblePose() {
  if (plan) return plan; if (verrou) { const d = DIR[verrou.f], p = { x: verrou.x + d[0], y: verrou.y + d[1], z: verrou.z + d[2] }; if (vide(p.x, p.y, p.z)) return p; verrou = null; } const [a, c] = devant(), y = pieds(); if (vise < 0) return { x: Math.floor(J.p.x), y, z: Math.floor(J.p.z), sous: 1 };
  for (const j of vise > 0 ? [y + 2, y + 3] : [y - 1, y, y + 1, y + 2]) if (vide(a, j, c)) return { x: a, y: j, z: c }; return null;
}
const agirPlan = () => outil(choix) ? utiliser(solDe(plan.x, plan.y, plan.z), true) : poserEn(plan, true); let casse = '', ouvrable = 0, pretD = 0;   // ouvrable : coffre ou marmite devant le héros ; pretD : plat cuit à prendre ; casse : dernière case travaillée sans lâcher le bouton
function cibleSol() { if (choix === ID.seau) { const e = eauVers(null); if (e) return e; } if (plan) return solDe(plan.x, plan.y, plan.z); if (verrou) { const c = solDe(verrou.x, verrou.y, verrou.z); if (c) return c; verrou = null; } const [a, c] = devant(), y = pieds(); return solDe(a, plein2(a, y, c) ? y : y - 1, c); }
/* ---------- poser en marchant : tant que le bouton est tenu, la ligne suit le héros, toujours à la même hauteur ----------
   dx, dz : écart entre la case à poser et celle du héros (0, 0 s'il marchait déjà : le mur se monte derrière lui) ; h : 1 ou 2 blocs de haut ;
   face : regard bloqué ; axe : direction de marche, au quart de tour ; file : cases encore occupées par le héros */
let ligne = null, etages = 1, groupe = 0;
const enLigne = t => t && !outil(t) && !plat(t) && !aPanneau(t) && !meuble(t) && t !== ID.dynamite && t !== ID.pousse;
function colonne(p, h, muet) { const g = h > 1 ? ++groupe : 0; let ok = poserEn({ ...p, g }, muet); if (h > 1 && choix === p.t && vide(p.x, p.y + 1, p.z)) ok = poserEn({ x: p.x, y: p.y + 1, z: p.z, g }, true) || ok; return ok; }
function debutLigne() {
  const p = ciblePose(), y = pieds(), x = Math.floor(J.p.x), z = Math.floor(J.p.z); if (!p || p.sous) return; const suit = Math.hypot(marche.x, marche.z) > .35 && p.y >= y && !vise, dx = p.x - x, dz = p.z - z;
  ligne = suit ? { dx: 0, dz: 0, y, face: null } : { dx, dz, y: p.y, face: dx || dz ? Math.atan2(dx, dz) : null }; Object.assign(ligne, { t: choix, h: !vise && p.y >= y ? etages : 1, suit, axe: null, va: false, n: 0, vue: x + ',' + z, file: suit ? [{ x, y, z }] : [] });
  if (!suit) { ligne.n = colonne({ ...p, t: choix }, ligne.h) ? 1 : 0; agiT = .45; }
}
function suivreLigne() {
  const l = ligne; if (choix !== l.t) { ligne = null; touches.KeyF = false; return lacher(); }   // plus de blocs : on lâche, sinon la pioche partirait dans le mur
  if (!agit) { ligne = null; if (l.suit && !l.n) { const p = ciblePose(); if (p) colonne({ ...p, t: choix }, l.h); } return; }   // simple toucher en marchant : un bloc devant, comme à l'arrêt
  const n = Math.min(1, Math.hypot(marche.x, marche.z)), Q = Math.PI / 2; if (n > .35) { const a = Math.atan2(marche.x, marche.z) + camB.yaw, e = l.axe === null ? 9 : Math.abs(Math.atan2(Math.sin(a - l.axe * Q), Math.cos(a - l.axe * Q))); if (e > 1) l.axe = Math.round(a / Q); const b = l.axe * Q - camB.yaw; marche = { x: Math.sin(b) * n * .8, z: Math.cos(b) * n * .8 }; l.va = true; if (l.h > 1 && Math.hypot(J.v.x, J.v.z) < .3 && (l.bute = (l.bute || 0) + 1) === 25) dire('Marche de côté ou recule pour allonger le mur', 2.5); } else marche = { x: 0, z: 0 };
  const x = Math.floor(J.p.x), z = Math.floor(J.p.z), k = x + ',' + z; if (k !== l.vue) { l.vue = k; l.file.push({ x: x + l.dx, y: l.y, z: z + l.dz }); }
  l.file = l.file.filter(p => { if (Math.hypot(p.x + .5 - J.p.x, p.z + .5 - J.p.z) > 8 || choix !== l.t || !vide(p.x, p.y, p.z)) return false; if (surMoi(p.x, p.y, p.z) || l.h > 1 && surMoi(p.x, p.y + 1, p.z)) return true; const f = J.face; if (colonne({ ...p, t: choix }, l.h, true)) l.n++; J.face = f; return false; });
}
function hauteurMur() { etages = 3 - etages; dire(etages > 1 ? 'Murs de deux blocs de haut' : 'Un bloc à la fois', 1.2); boutons(); }
function agirB(dt) {
  if (plan) { const n = Math.hypot(marche.x, marche.z); pasT -= dt; if (n < .35) pasT = 0; else if (pasT <= 0) { pasT = pasT < -.05 || !plan.va ? .24 : .13; plan.va = true; const a = Math.atan2(marche.x, marche.z) + camB.yaw, u = Math.sin(a), v = Math.cos(a), x = plan.x + (Math.abs(u) >= Math.abs(v) ? Math.sign(u) : 0), z = plan.z + (Math.abs(u) < Math.abs(v) ? Math.sign(v) : 0); if (dedans(x, plan.y, z) && Math.hypot(x - J.p.x, z - J.p.z) < 13) { plan.x = x; plan.z = z; bruitage(1200, .03, .08); if (agit && choix) agirPlan(); } else dire('Trop loin du héros', 1); } if (n < .35) plan.va = false; marche = { x: 0, z: 0 }; }
  else if (Math.hypot(marche.x, marche.z) > .2) verrou = null;
  if (!plan && !ligne && gensDevant()) { const n = -1 - PROFILS.findIndex(p => p.nom === gens.nom); if (ouvrable !== n) { ouvrable = n; pretD = 0; boutons(); } fantome.visible = contour.visible = false; if (agit) { lacher(); parler(); } return; }   // l'habitant devant soi : le bouton jaune lui parle
  if (!plan && !ligne && beteDevant()) { const n = actionB(bete); if (ouvrable !== n) { ouvrable = n; pretD = 0; boutons(); } fantome.visible = contour.visible = false; if (agit) { lacher(); soigner(); } return; }   // une bête devant soi : le même bouton s'occupe d'elle
  if (ligne) suivreLigne(); else if (agit && agiT < -9 && !plan && enLigne(choix) && !aOuvrir(cibleTape())) debutLigne();
  const o0 = plan || ligne ? null : cibleTape(), o = o0 && principal(o0), k0 = aOuvrir(o) ? o.t : 0, f0 = k0 ? marmites.get(idx(o.x, o.y, o.z)) : 0, r0 = f0 && f0.r && f0.t >= CUISSON ? f0.r.id : 0; if (k0 !== ouvrable || r0 !== pretD) { ouvrable = k0; pretD = r0; boutons(); } if (k0) { fantome.visible = false; contour.visible = true; contour.position.set(o.x + .5, o.y + .5, o.z + .5); if (agit) ouvrir(o); return; }   // coffre ou marmite devant soi : le bouton jaune l'ouvre
  let c = null; fantome.visible = false; if (plat(choix)) { if (agit && !casse) { casse = 'mange'; return manger(choix); } if (!agit) casse = ''; } else if (outil(choix)) { c = cibleSol(); const k = c ? c.x + ',' + c.z : ''; if (!agit) casse = ''; else if (c && k !== casse) { const premier = !casse; casse = k; utiliser(c, !premier); } } else if (choix) { const p = ligne && ligne.va || ligne && ligne.suit ? null : ciblePose(); if (p) { if (fantome.t !== choix) { fantome.geometry = geoBloc(choix); fantome.t = choix; } const libre2 = vide(p.x, p.y, p.z); fantome.visible = true; fantome.position.set(p.x + .5, p.y + .5, p.z + .5); fantome.material.color.set(libre2 ? 0xffffff : 0xff5a3c); orienterFantome(p); fantome.material.opacity = .5 + .15 * Math.sin(uT.value * 6); c = p; } agiT -= dt; if (agit && agiT <= 0 && !(ligne && (ligne.va || ligne.suit || ligne.h > 1))) { const premier = agiT < -9; agiT = .26; if (premier || !plan && !meuble(choix)) poserEn(p, !premier); } }
  else { c = cibleTape(); if (agit) { if (c) creuser(c); else { but = null; veut = true; if (coup < 0) coup = 0; } } }
  if (!agit) { agiT = -10; ligne = null; } contour.material.depthTest = !plan; if (c) { contour.visible = true; contour.position.set(c.x + .5, c.y + .5, c.z + .5); } else if (plan) { contour.visible = true; contour.position.set(plan.x + .5, plan.y + .5, plan.z + .5); }
  grille.visible = !!plan; if (plan) grille.position.set(plan.x + .5, plan.y + .02, plan.z + .5);
}
/* ---------- diorama sur ordinateur : la souris montre la case ; gauche casse, droit pose, glisser à droite trace une ligne ---------- */
let trace = null;   // trace : pose en cours { h, n, y, x, z } (hauteur du plan suivi par la souris, face de départ, dernière case)
function surPlan(h, n) { rayon.setFromCamera({ x: souris.x / innerWidth * 2 - 1, y: 1 - souris.y / innerHeight * 2 }, cam); const o = rayon.ray.origin, d = rayon.ray.direction; if (d.y > -.02) return null; const t = (h - o.y) / d.y; return t < 0 ? null : { x: Math.floor(o.x + d.x * t + n[0] * .02), z: Math.floor(o.z + d.z * t + n[2] * .02) }; }
function hauteurVue(c) { const o = rayon.ray.origin, d = rayon.ray.direction, a = c.f >> 1, n = DIR[c.f], p = [c.x, c.y, c.z][a] + (n[a] > 0 ? 1 : 0), k = ['x', 'y', 'z'][a]; return o.y + d.y * (p - o[k]) / d[k]; }
const aPortee = p => Math.hypot(p.x - J.p.x, p.z - J.p.z) < (plan ? 13 : 6) && Math.abs(p.y - J.p.y) < (plan ? 13 : 6), appui = p => DIR.some(d => plein2(p.x + d[0], p.y + d[1], p.z + d[2]));
function poserPC(p, muet) { if (outil(choix)) return utiliser(choix === ID.seau && eauVers(p) || solDe(p.x, p.y, p.z), muet); return poserEn(surMoi(p.x, p.y, p.z) && p.y === pieds() ? { ...p, sous: 1 } : p, muet); }
function sourisB() {
  const c = viserS(), n = c && DIR[c.f], etage = plan && plan.etage; let p = null, h = 0;
  if (trace) { const q = surPlan(trace.h, trace.n); if (q) p = { x: q.x, y: trace.y, z: q.z }; } else if (etage != null) { const q = surPlan(etage, [0, 0, 0]); if (q) p = { x: q.x, y: etage, z: q.z }; h = etage; } else if (c) { h = hauteurVue(c); p = { x: c.x + n[0], y: c.y + n[1], z: c.z + n[2] }; }
  if (p && !dedans(p.x, p.y, p.z)) p = null; const loin = p && !aPortee(p);
  let cible = etage != null && p && plein2(p.x, p.y, p.z) ? { ...p, t: lire(p.x, p.y, p.z) } : etage != null ? null : c; if (cible) cible = { ...cible, loin: !aPortee(cible) };
  if (souris.creuse) { if (cible) creuser(cible); else finMine(); }
  if (souris.pose && !trace && plat(choix)) { souris.pose = false; poser(cible); return; }
  if (souris.pose && !trace && p && (choix || c)) { if (!choix || c && aOuvrir(principal(c))) { poser(c); souris.pose = false; } else if (loin) { dire('Trop loin : approche-toi', 1); souris.pose = false; } else { trace = { h, n: etage != null || !n ? [0, 0, 0] : n, y: p.y, x: p.x, z: p.z, h2: etages > 1 && !plan && p.y >= pieds() && !surMoi(p.x, p.y, p.z) && enLigne(choix) ? 2 : 1 }; if (trace.h2 > 1) colonne({ ...p, t: choix }, 2); else poserPC(p); } }
  else if (trace && p && !loin && (p.x !== trace.x || p.z !== trace.z)) { const N = Math.abs(p.x - trace.x) + Math.abs(p.z - trace.z); let { x, z } = trace; for (let i = 0; i < N; i++) { if (Math.abs(p.x - x) >= Math.abs(p.z - z)) x += Math.sign(p.x - x); else z += Math.sign(p.z - z); if (choix) { if (trace.h2 > 1) colonne({ x, y: trace.y, z, t: choix }, 2, true); else poserPC({ x, y: trace.y, z }, true); } } trace.x = p.x; trace.z = p.z; }
  if (!souris.pose) trace = null;
  fantome.visible = !!(choix && !outil(choix) && p && !loin && vide(p.x, p.y, p.z) && !souris.creuse); if (fantome.visible) { if (fantome.t !== choix) { fantome.geometry = geoBloc(choix); fantome.t = choix; } fantome.position.set(p.x + .5, p.y + .5, p.z + .5); fantome.material.color.set(appui(p) ? 0xffffff : 0xff5a3c); orienterFantome(p); fantome.material.opacity = .5 + .15 * Math.sin(uT.value * 6); }
  const m = choix && !souris.creuse && etage != null ? p : cible; contour.material.depthTest = etage == null; contour.visible = !!m && aPortee(m); if (m) contour.position.set(m.x + .5, m.y + .5, m.z + .5);
  grille.visible = !!(plan && p && !loin); if (grille.visible) grille.position.set(p.x + .5, p.y + .02, p.z + .5);
}
/* les touches dessinées (Kenney) : « souris_left », « z », « 1-9 »… plusieurs séparées par une espace */
const NOMS = { souris_left: 'clic gauche', souris_right: 'clic droit', souris_scroll: 'clic molette', souris_scroll_vertical: 'molette', souris_move: 'souris', space_icon: 'Espace', escape: 'Échap', ctrl: 'Ctrl', shift: 'Maj', doigt_tap: 'toucher', doigt_tap_hold: 'doigt posé', doigt_swipe_move: 'glisser', doigt_swipe_horizontal: 'glisser sur les côtés', doigt_zoom_in: 'pincer' };
const touche = k => k === '-' ? '<em>à</em>' : `<svg viewBox="6 6 52 52" role="img" aria-label="${NOMS[k] || k.toUpperCase()}">${TOUCHES[k].map(([a, d]) => `<path${a ? ' class="accent"' : ''} d="${d}"/>`).join('')}</svg>`;
const lignes = l => l.map(([k, t]) => `<span><span class="t">${k.split(' ').map(touche).join('')}</span>${t}</span>`).join('');
const ACTION = () => choix === ID.houe ? 'bêcher' : choix === ID.graines ? 'semer' : choix === ID.seau ? 'puiser' : choix === ID.seauEau ? 'arroser' : choix === ID.seauLait ? 'boire' : plat(choix) ? 'manger' : 'poser';
function aidesTouches() {
  if (fiche && fiche.type === 'pieces') return [['escape', 'fermer']]; if (fiche && fiche.type === 'etabli') return [['souris_left', 'choisir'], ['escape', 'fermer']]; if (fiche) return fiche.type === 'cuisine' ? [['souris_left', 'cuire'], ['escape', 'fermer']] : [['souris_left', 'glisser un objet'], ...(fiche.type === 'coffre' ? [['souris_right', 'glisser la moitié']] : []), ['2 - 9', 'mettre dans la barre'], ['escape', 'fermer']];
  if (TACTILE) return vue === 'A' ? [['doigt_swipe_move', 'à gauche marcher (loin du centre : courir), à droite regarder'], ['doigt_tap_hold', 'creuser un bloc'], ['doigt_tap', 'poser le bloc choisi']] : [['doigt_swipe_move', 'à gauche : marcher ; pousse le pouce au-delà du cercle pour courir'], ['doigt_swipe_horizontal', 'à droite : tourner'], ['doigt_zoom_in', 'zoomer'], ['doigt_tap', 'viser un bloc'], ['doigt_tap_hold', 'bouton jaune : taper ou poser ; tiens-le en marchant pour tracer un mur']];
  if (vue === 'A') return [['souris_left', 'casser'], ['souris_right', ACTION()], ['souris_scroll_vertical', 'choisir'], ['space_icon', 'sauter'], ['shift', 'courir'], ['i', 'sac'], ['p', 'pièces'], ['v', 'diorama'], ['escape', 'pause']];
  if (plan) return [['souris_left', 'casser'], ['souris_right', ACTION() + ', glisser pour tracer'], ['r g', plan.etage == null ? 'choisir un étage' : 'monter, descendre'], ['ctrl z', 'annuler'], ['a e', 'tourner'], ['b', 'quitter']];
  return [['souris_left', 'casser'], ['souris_right', ACTION()], ...(enLigne(choix) ? [['f', 'tenir et marcher : mur'], ['c', etages > 1 ? 'mur : 2 de haut' : 'mur : 1 de haut']] : []), ['1 - 9', 'choisir'], ['souris_scroll_vertical', 'zoom'], ['a e', 'tourner'], ['space_icon', 'sauter'], ['shift', 'courir'], ['b', 'construction'], ['i', 'sac'], ['p', 'pièces'], ['v', '1re personne']];
}
function legende() { if (!TACTILE) $('clavier').innerHTML = (plan && !fiche ? '<b>Construction</b>' : '') + lignes(aidesTouches()); }
function lacher() { if (agit && !choix) finMine(); agit = false; $('agir').classList.remove('on'); }
function boutons() { $('pouces').classList.toggle('prec', vue === 'A'); $('agir').querySelector('img').src = icones[ouvrable && pretD || ouvrable || choix] || ''; $('agir').querySelector('b').textContent = ouvrable ? verbe(ouvrable, pretD) : choix === ID.seauLait ? 'Boire' : choix === ID.seau ? 'Puiser' : choix === ID.seauEau ? 'Arroser' : plat(choix) ? 'Manger' : choix === ID.houe ? 'Bêcher' : choix === ID.graines ? 'Semer' : choix ? 'Poser' : 'Taper'; $('plan').setAttribute('aria-pressed', !!plan); $('haut2').setAttribute('aria-pressed', !plan && vise > 0); $('bas2').setAttribute('aria-pressed', !plan && vise < 0); $('saut').hidden = !!plan || !TACTILE; $('defaire').hidden = !plan; $('mur').hidden = $('defaire2').hidden = !!plan || !enLigne(choix); $('mur').setAttribute('aria-pressed', etages > 1); legende(); }
function basculer(oui) { if (oui) { const c = ciblePose() || cibleTape() || { x: devant()[0], y: pieds(), z: devant()[1] }; plan = { x: c.x, y: c.y, z: c.z, va: false }; if (!choix || plat(choix)) { const t = rang.find(t => t && !outil(t)); choisir(t || 0); } ouvrable = 0; dire(TACTILE ? 'Construction : le pouce gauche déplace le bloc, les flèches le montent ou le descendent' : 'Construction : la portée est plus longue, clic droit et glisser pour tracer', 4); if (!TACTILE) plan.etage = null; trace = null; } else plan = null; verrou = ligne = null; lacher(); boutons(); }
function hauteur(s) { if (plan && !TACTILE) { const y = plan.etage == null ? pieds() + (s > 0 ? 1 : 0) : plan.etage + s; if (y > 0 && y < H - 1 && Math.abs(y - J.p.y) < 13) { plan.etage = y; const n = y - pieds(); dire(n ? `Étage ${n > 0 ? '+' : '−'}${Math.abs(n)}` : 'Étage du héros', 1); } } else if (plan) { const y = plan.y + s; if (y > 0 && y < H - 1 && Math.abs(y - J.p.y) < 13) { plan.y = y; bruitage(1200, .03, .08); if (agit && choix) agirPlan(); } } else { vise = vise === s ? 0 : s; verrou = null; dire(vise > 0 ? 'Vise en haut' : vise < 0 ? 'Vise sous les pieds' : 'Vise devant', 1); } boutons(); }

/* ---------- caméras ---------- */
const camB = { yaw: 0, pitch: .85, zoom: 1, k: 1, d: 19, cible: V() }, ZOOMS = [12, 19, 34]; let toitT = 0, ombre = 0, penche = .85, libreT = 0, bouche = false;   // ombre : 0 dehors, 1 en grotte ; penche : inclinaison réelle ; bouche : le héros reste caché même vu de tout en haut
/* la roche cache-t-elle le héros à cette inclinaison ? (les arbres ne comptent pas : la silhouette suffit) */
function cache(pitch) { const o = camB.cible, h = Math.cos(pitch), x = -Math.sin(camB.yaw) * h, y = Math.sin(pitch), z = -Math.cos(camB.yaw) * h; for (let d = .7; d < camB.d; d += .3) { const j = Math.floor(o.y + y * d); if (j >= coupe) return false; const t = lire(Math.floor(o.x + x * d), j, Math.floor(o.z + z * d)); if (opaque[t] && !feuille(t)) return true; } return false; }
/* l'inclinaison choisie par le joueur, relevée juste ce qu'il faut pour voir le héros ; elle ne redescend qu'après un moment sans obstacle */
function pencher(dt) { let p = Math.max(camB.pitch, coupe < H && sous ? 1.05 : 0); while (p < 1.4 && cache(p)) p += .07; p = Math.min(p, Math.max(1.4, camB.pitch)); bouche = p >= 1.4 && cache(p); libreT = p < penche - .02 ? libreT + dt : 0; if (p > penche || libreT > .45) penche += (p - penche) * (1 - Math.exp(-dt * (p > penche ? 11 : 5))); }
function placerCam(dt) {
  if (etat === 'titre') { const a = performance.now() / 9000; cam.fov = 38; cam.position.set(CX + Math.sin(a) * 98, 60, CX + Math.cos(a) * 98); cam.lookAt(CX, innerWidth > innerHeight ? 9 : 11, CX); return; }
  if (vue === 'A') { cam.fov = innerWidth > innerHeight ? 68 : 82; cam.position.set(J.p.x, J.p.y + OEIL, J.p.z); cam.rotation.set(J.pitch, J.yaw + Math.PI, 0, 'YXZ'); if (secousse > 0) cam.position.y += Math.sin(performance.now() / 18) * secousse * .15; }
  else { cam.fov = 34; camB.cible.lerp(plan && TACTILE ? V(plan.x + .5, plan.y + .5, plan.z + .5) : V(J.p.x, J.p.y + .8, J.p.z), 1 - Math.exp(-dt * 8)); pencher(dt); camB.d += (ZOOMS[camB.zoom] * camB.k * (1 - .25 * ombre) * (innerWidth > innerHeight ? 1 : 1.3) - camB.d) * (1 - Math.exp(-dt * 8)); const c = Math.cos(penche) * camB.d; cam.position.set(camB.cible.x - Math.sin(camB.yaw) * c, camB.cible.y + Math.sin(penche) * camB.d + (secousse > 0 ? Math.sin(performance.now() / 18) * secousse * .3 : 0), camB.cible.z - Math.cos(camB.yaw) * c); cam.lookAt(camB.cible); }
}
/* en diorama, sous un toit ou dans une grotte, on retire tout ce qui dépasse la tête du héros */
/* les ombres portent à 44 cases : elles suivent le héros, par grands pas pour ne pas scintiller */
function suivreSoleil() { const t = etat === 'titre', x = t ? CX : Math.round(J.p.x / 8) * 8, z = t ? CX : Math.round(J.p.z / 8) * 8, o = soleil.target.position; if (o.x === x && o.z === z) return; o.set(x, 8, z); soleil.position.set(x - 28, 56, z + 18); ombreSale = true; }
function couper(dt) {
  ombre += ((vue === 'B' && coupe < H && sous ? 1 : 0) - ombre) * (1 - Math.exp(-dt * 5)); uG.value.set(camB.cible.x, camB.cible.z, ombre, coupe < H ? coupe : 99);
  let v = H; if (vue === 'B' && etat !== 'titre') { const plan0 = TACTILE && plan, x = plan0 ? plan0.x : Math.floor(J.p.x), z = plan0 ? plan0.z : Math.floor(J.p.z), y = plan0 ? plan0.y - 1 : Math.floor(J.p.y + .3); let toit = false; for (let j = y + 2; j < H; j++) { const t = lire(x, j, z); if (t > 1 && !feuille(t)) { toit = true; break; } } if (bouche && !plan0) toit = true; if (toit) v = coupe - y === 3 && !cache(penche) ? coupe : y + 2; }   // une marche d'écart tolérée tant qu'on voit le héros : la coupe ne clignote pas
  if (v === coupe) { toitT = 0; return; } toitT += dt; if (toitT < (v === H ? .3 : v < coupe ? .03 : .2)) return; toitT = 0; const a = Math.min(v, coupe) - 1; coupe = v; for (const m of morceaux) if ((m.max || 0) >= a) m.sale = true;
}

/* ---------- qualité, mise à jour des morceaux, mesures ---------- */
const NIV = { leger: { n: 'légère', r: 1, pres: 5, omb: 1024 }, moyen: { n: 'moyenne', r: 1.4, pres: 9, omb: 2048 }, beau: { n: 'belle', r: 2, pres: 26, omb: 2048 } }; let qual = 'auto', auto = TACTILE ? 'moyen' : 'beau', N = NIV[auto], lents = 0, ech = 1;
let sous = false; const proche = m => { if (etat === 'titre') return 0; const d = Math.hypot(borne(J.p.x, m.x * C, m.x * C + C) - J.p.x, borne(J.p.z, m.z * C, m.z * C + C) - J.p.z); return d < N.pres + (m.detail ? 1.5 : 0) ? (sous ? 2 : 1) : 0; };
function taille() { rendu.setPixelRatio(Math.min(devicePixelRatio, N.r) * ech); rendu.setSize(innerWidth, innerHeight, false); cam.aspect = camM.aspect = innerWidth / innerHeight; camM.updateProjectionMatrix(); if (!croix.d) reposCroix(); }
function regler() { N = NIV[qual === 'auto' ? auto : qual]; if (qual !== 'auto') ech = 1; const s = soleil.shadow; if (s.mapSize.x !== N.omb) { s.mapSize.set(N.omb, N.omb); if (s.map) { s.map.dispose(); s.map = null; } } ombreSale = true; taille(); }
function majMorceaux(budget) { const t0 = performance.now(); let faits = 0; const l = morceaux.filter(m => m.sale || m.detail !== proche(m)); if (!l.length) return 0; for (const m of l) m.d = Math.hypot(m.x * C + 4 - J.p.x, m.z * C + 4 - J.p.z); l.sort((a, b) => a.d - b.d); for (const m of l) { fabriquer(m, proche(m)); m.max = 0; for (let y = H - 1; y > 0 && !m.max; y--) for (let q = 0; q < 64; q++) if (M[idx(m.x * C + q % 8, y, m.z * C + (q >> 3))] > 1) { m.max = y; break; } faits++; if (performance.now() - t0 > budget) break; } return l.length - faits; }
const stats = { casses: 0, poses: 0 }, bilan = { A: { t: 0, n: 0, bas: 0, tri: 0 }, B: { t: 0, n: 0, bas: 0, tri: 0 } }; let mT = 0, mN = 0, chauffe = 0;
function mesurer(ms) {
  if (etat !== 'jeu' || document.hidden || ms > 1000) { mT = mN = chauffe = 0; return; } if ((chauffe += ms) < 1500) return; mT += ms; mN++; if (mT < 1000) return; const ips = 1000 * mN / mT, b = bilan[vue]; b.t += mT; b.n += mN; b.bas = b.bas ? Math.min(b.bas, ips) : ips; b.tri = rendu.info.render.triangles; mT = mN = 0; $('mes').textContent = `${ips.toFixed(0)} images/s · ${(b.tri / 1000).toFixed(0)} k triangles · ${rendu.info.render.calls} objets · image ${N.n}${ech < 1 ? ' réduite' : ''}`;
  if (qual === 'auto') { lents = ips < 45 ? lents + 1 : 0; if (lents >= 3) { lents = 0; if (auto === 'beau') auto = 'moyen'; else if (auto === 'moyen') auto = 'leger'; else if (ech > .6) ech *= .85; regler(); } }
}
function releve() { const l = (n, b) => b.n ? `${n} : ${(1000 * b.n / b.t).toFixed(0)} images/s en moyenne, ${b.bas.toFixed(0)} au plus bas` : `${n} : pas encore essayé`; return `Mesures. ${l('1re personne', bilan.A)}. ${l('Diorama', bilan.B)}. ${stats.casses} blocs cassés, ${stats.poses} posés.`; }

/* ---------- états ---------- */
let etat = 'titre';
function changerVue(v) { vue = v; finMine(); oublier(); coup = -1; but = null; document.body.classList.toggle('pc', !TACTILE); plan = verrou = ligne = null; vise = ouvrable = 0; lacher(); fantome.visible = grille.visible = false; contour.material.depthTest = true; chauffe = mT = mN = 0; if (v === 'B') { camB.yaw = J.yaw; camB.cible.copy(J.p); libre(); } else J.yaw = camB.yaw; heros.visible = v === 'B'; $('v-a').setAttribute('aria-pressed', v === 'A'); $('v-b').setAttribute('aria-pressed', v === 'B'); boutons(); $('mire').hidden = v === 'B' || TACTILE; contour.visible = false; ecrireAide(); }
/* menu Pause : les mêmes touches, plus celles qui ne tiennent pas dans la légende */
function ecrireAide() { $('aide').innerHTML = `<span class="touches">${lignes([...(TACTILE ? [] : [['z q s d', 'marcher']]), ...aidesTouches(), ...(TACTILE || vue === 'A' ? [] : [['f', 'taper devant soi'], ['shift souris_scroll_vertical', 'choisir un bloc'], ['ctrl z', 'annuler']])])}</span>${AIDE_POTAGER}${AIDE_SAC}${AIDE_PIECES}${AIDE_JOUR + AIDE_ETABLI + AIDE_ARBRES + AIDE_BETES}`; }
function plein0() { const d = document.documentElement; if (!TACTILE || document.fullscreenElement || !d.requestFullscreen) return; try { const p = d.requestFullscreen({ navigationUI: 'hide' }); if (p) p.catch(() => {}); } catch (e) { /* refusé ici */ } }
function commencer(v) { sonner(); plein0(); etat = 'jeu'; $('titre').hidden = true; $('jeu').hidden = false; $('croix').hidden = !TACTILE; changerVue(v); regler(); if (v === 'A') capturer(); dire('Coupe un arbre, puis pose ton établi pour fabriquer. Le potager et la marmite sont devant toi', 6); }
function pause(oui) { if (etat === 'titre' || dodo) return; etat = oui ? 'pause' : 'jeu'; $('menu').hidden = !oui; $('menu').firstChild.scrollTop = 0; relacher(); if (oui) { libre(); $('releve').textContent = releve(); ecrireAide(); } else if (vue === 'A') capturer(); }
const capturer = () => { if (!TACTILE) try { const p = $('vue').requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* refusé : on regarde en glissant */ } }, libre = () => { if (document.pointerLockElement) { voulu = true; document.exitPointerLock(); } }; let voulu = false;
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement && vue === 'B') libre(); if (!document.pointerLockElement) { if (!voulu && etat === 'jeu' && vue === 'A') pause(true); voulu = false; } });
$('t-a').onclick = () => commencer('A'); $('t-b').onclick = () => commencer('B'); $('v-a').onclick = () => { changerVue('A'); capturer(); }; $('v-b').onclick = () => changerVue('B'); $('b-menu').onclick = () => pause(true); $('reprendre').onclick = () => pause(false);
$('b-sac').onclick = () => ouvrirFiche('sac'); $('b-pieces').onclick = () => ouvrirFiche('pieces'); $('m-maison').onclick = () => { plan = verrou = null; boutons(); pause(false); maisonEssai(); }; $('m-sac').onclick = () => { remplirSac(); pause(false); dire('Sac rempli : blocs, meubles et lumières', 2); }; brancherFiche(); brancherEtabli(); $('invite').onclick = interagir; $('zoom').onclick = () => { camB.zoom = (camB.zoom + 1) % 3; }; $('m-nuit').onclick = () => { vers = nuitVoulue ? MATIN : .72; pause(false); }; $('m-jour').onchange = e => { rythme = +e.target.value; }; $('m-depart').onclick = () => { plan = null; boutons(); renaitre(); pause(false); }; $('m-qual').onchange = e => { qual = e.target.value; regler(); };
$('m-ile').onclick = () => { plan = verrou = null; oublier(); poses.length = 0; creer(Math.floor(Math.random() * 1e6)); meches.length = 0; coule.clear(); renaitre(); commencerSac(); majMorceaux(1e4); pause(false); dire('Une nouvelle île', 2); };

/* ---------- commandes : doigts, souris, clavier ---------- */
const croix = { d: null }, doigts = new Map(), touches = {}; let souris = { x: 0, y: 0, creuse: false, pose: false, tourne: false };
const boutonsSouris = e => { const p = !!(e.buttons & 2), avant = souris.pose0; souris.creuse = !!(e.buttons & 1); souris.tourne = !!(e.buttons & 4); souris.pose0 = p; if (p && !avant) { if (!plan && (document.pointerLockElement || vue === 'A' ? gensSous(innerWidth / 2, innerHeight / 2) : gensSous(e.clientX, e.clientY))) parler(); else if (!plan && (document.pointerLockElement || vue === 'A' ? beteSous(innerWidth / 2, innerHeight / 2) : beteSous(e.clientX, e.clientY))) soigner(); else if (vue === 'A') poser(viserS()); else souris.pose = true; } if (!p) souris.pose = false; if (!souris.creuse) finMine(); };   // un deuxième bouton n'envoie qu'un « pointermove »
const LOIN = 76;   // au-delà de ce nombre de points, le pouce fait courir
function dessinerCroix(x, y, dx, dy, on) { const c = $('croix'), l = Math.hypot(dx, dy), vite = l > LOIN, k = Math.min(1, (vite ? 62 : 46) / (l || 1)); c.style.left = x + 'px'; c.style.top = y + 'px'; c.className = on ? vite ? 'on vite' : 'on' : ''; c.firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`; } const reposCroix = () => dessinerCroix(82, innerHeight - 146, 0, 0, false);
function relacher() { doigts.clear(); croix.d = null; reposCroix(); sautV = false; ligne = null; lacher(); for (const k in touches) touches[k] = false; souris.creuse = souris.pose = souris.pose0 = souris.tourne = false; trace = null; finMine(); }
const regarder = (mx, my, k) => { if (vue === 'A') { J.yaw -= mx * k; J.pitch = borne(J.pitch - my * k, -1.52, 1.52); } else { camB.yaw -= mx * k; camB.pitch = borne(camB.pitch + my * k, .35, 1.4); if (!cache(camB.pitch) && !(coupe < H && sous)) penche = camB.pitch; } };
const vueE = $('vue');
vueE.addEventListener('pointerdown', e => {
  if (etat !== 'jeu') return; e.preventDefault(); sonner(); try { vueE.setPointerCapture(e.pointerId); } catch (x) { /* simulé */ }
  if (e.pointerType === 'mouse') { souris.x = e.clientX; souris.y = e.clientY; if (vue === 'A' && !document.pointerLockElement) capturer(); boutonsSouris(e); return; }
  const g = e.clientX < innerWidth * .4 && e.clientY > innerHeight * .3 && !croix.d, d = { g, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), bouge: false }; doigts.set(e.pointerId, d); if (g) { croix.d = d; dessinerCroix(d.x0, d.y0, 0, 0, true); }
});
vueE.addEventListener('pointermove', e => {
  if (etat !== 'jeu') return; if (e.pointerType === 'mouse') { if (document.pointerLockElement) regarder(e.movementX, e.movementY, .0024); else if (souris.tourne || vue === 'A' && e.buttons & 1) regarder(e.clientX - souris.x, e.clientY - souris.y, .005); souris.x = e.clientX; souris.y = e.clientY; boutonsSouris(e); return; }
  const d = doigts.get(e.pointerId); if (!d) return; const mx = e.clientX - d.x, my = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; const dx = d.x - d.x0, dy = d.y - d.y0; if (!d.bouge && Math.hypot(dx, dy) > (d.creuse ? 28 : 10)) { d.bouge = true; if (d.creuse) { d.creuse = false; finMine(); } } if (d.g) dessinerCroix(d.x0, d.y0, dx, dy, true); else if (d.bouge) regarder(mx, my, .0058);
});
const lever = e => { if (e.pointerType === 'mouse') return boutonsSouris(e); const d = doigts.get(e.pointerId); if (!d) return; doigts.delete(e.pointerId); if (d.g) { croix.d = null; reposCroix(); if (e.type === 'pointerup' && !d.bouge && performance.now() - d.t < 260) toucher(d.x, d.y); return; } if (d.creuse) finMine(); else if (e.type === 'pointerup' && !d.bouge) toucher(d.x, d.y); };
vueE.addEventListener('pointerup', lever); vueE.addEventListener('pointercancel', lever); addEventListener('contextmenu', e => e.preventDefault()); for (const t of ['touchstart', 'touchmove']) vueE.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
const viserS = () => document.pointerLockElement || vue === 'A' ? viser(innerWidth / 2, innerHeight / 2) : viser(souris.x, souris.y);
$('agir').addEventListener('pointerdown', e => { e.preventDefault(); try { $('agir').setPointerCapture(e.pointerId); } catch (x) { /* simulé */ } agit = true; agiT = -10; $('agir').classList.add('on'); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('agir').addEventListener(t, lacher);
$('haut2').onclick = () => hauteur(1); $('bas2').onclick = () => hauteur(-1); $('plan').onclick = () => basculer(!plan); $('defaire').onclick = $('defaire2').onclick = defaire; $('mur').onclick = hauteurMur;
function toucher(x, y) { if (!plan && gensSous(x, y)) return parler(); if (!plan && beteSous(x, y)) return soigner(); const c = viser(x, y); if (vue === 'A') return poser(c); if (!c) return; if (plan) { const d = choix ? DIR[c.f] : [0, 0, 0], p = { x: c.x + d[0], y: c.y + d[1], z: c.z + d[2] }; if (!dedans(p.x, p.y, p.z) || Math.hypot(p.x - J.p.x, p.z - J.p.z) > 13) return dire('Trop loin du héros', 1); return void Object.assign(plan, p); } if (c.loin) return dire('Trop loin : approche-toi', 1); if (aOuvrir(principal(c))) return ouvrir(principal(c)); verrou = { x: c.x, y: c.y, z: c.z, f: c.f }; tourner(c); vibrer(5); }
$('saut').addEventListener('pointerdown', e => { e.preventDefault(); sautV = true; }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $('saut').addEventListener(t, () => { sautV = false; });
function decaler(s) { const l = rang.filter(t => t !== null); choisir(l[(l.indexOf(choix) + s + l.length) % l.length]); }
addEventListener('wheel', e => { if (etat !== 'jeu' || e.ctrlKey) return; if (vue === 'B' && !e.shiftKey) camB.k = borne(camB.k * Math.exp(borne(e.deltaY, -100, 100) * .0016), .5, 2.2); else decaler((e.deltaY || e.deltaX) > 0 ? 1 : -1); }, { passive: true });
addEventListener('keydown', e => { if (etat === 'titre' || e.target.tagName === 'SELECT') return; if (fiche) { const n = /^Digit([2-9])$/.exec(e.code); if (e.code === 'Escape' || e.code === 'KeyI' || e.code === 'KeyP' && fiche.type === 'pieces') fermerFiche(); else if (n && fiche.type !== 'cuisine') touchePlace(n[1] - 1); return; } if (e.code === 'Escape') return pause(etat === 'jeu'); if (etat !== 'jeu') return; if (e.code === 'KeyI' && !e.repeat) return ouvrirFiche('sac'); if (e.code === 'KeyP' && !e.repeat) return ouvrirFiche('pieces'); if (e.code === 'Space' || /^Arrow/.test(e.code)) e.preventDefault(); if (e.ctrlKey || e.metaKey) { if (e.key.toLowerCase() === 'z') { e.preventDefault(); defaire(); } return; } touches[e.code] = true; if (e.repeat) return; if (e.code === 'KeyF' && vue === 'A') return interagir(); if (e.code === 'KeyV') { changerVue(vue === 'A' ? 'B' : 'A'); if (vue === 'A') capturer(); } if (vue === 'B') { if (e.code === 'KeyR') hauteur(1); if (e.code === 'KeyG') hauteur(-1); if (e.code === 'KeyB') basculer(!plan); if (e.code === 'KeyC' && !plan) hauteurMur(); } if (e.code === 'KeyZ' && vue === 'B') { camB.zoom = (camB.zoom + 1) % 3; camB.k = 1; } const n = /^Digit([1-9])$/.exec(e.code); if (n) { const t = rang[n[1] - 1]; if (t === ID.graines && choix === t) choisirGraine((graine + 1) % LEGUMES.length); else if (t !== null) choisir(t); } });
addEventListener('keyup', e => { touches[e.code] = false; if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur(); }); addEventListener('blur', relacher); addEventListener('resize', taille);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (fiche) fermerFiche(); if (etat === 'jeu') pause(true); } });
function commandes(dt) {
  if (croix.d) { const dx = croix.d.x - croix.d.x0, dy = croix.d.y - croix.d.y0, l = Math.hypot(dx, dy); if (l > LOIN && !courir) vibrer(6); courir = l > LOIN; marche = l < 8 ? { x: 0, z: 0 } : { x: -dx / Math.max(46, l), z: -dy / Math.max(46, l) }; }
  else { const t = touches; courir = !!(t.ShiftLeft || t.ShiftRight); marche = { x: (t.KeyA || t.ArrowLeft ? 1 : 0) - (t.KeyD || t.ArrowRight ? 1 : 0), z: (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0) }; } if (!TACTILE) sautV = !!touches.Space; if (vue === 'B') camB.yaw += ((touches.KeyQ ? 1 : 0) - (touches.KeyE ? 1 : 0)) * dt * 2;
  contour.visible = false; let c = null, px, py; if (vue === 'A') for (const d of doigts.values()) if (!d.g && !d.bouge && performance.now() - d.t > 230) { d.creuse = true; px = d.x; py = d.y; c = viser(px, py); creuser(c, px, py); }
  if (!TACTILE && vue === 'A') { c = viserS(); if (souris.creuse) creuser(c); } if (c && !c.loin) { contour.visible = true; contour.position.set(c.x + .5, c.y + .5, c.z + .5); }
  if (vue === 'B') { if (TACTILE) agirB(dt); else { const f = !!touches.KeyF && !plan; if (f && !agit) { agit = true; agiT = -10; } else if (!f && agit) lacher(); if (agit || ligne) agirB(dt); else sourisB(); } }
}

/* ---------- la boucle ---------- */
let avant = 0, tMain = 0;
function image(t) {
  requestAnimationFrame(image); const ms = t - avant; avant = t; const dt = Math.min(.05, ms / 1000 || .016); mesurer(ms); if (etat === 'pause') return; uT.value += dt; nuages.rotation.y += dt * .004; rendu.info.reset(); ambiance(dt);
  if (etat === 'jeu') {
    cam.updateMatrixWorld(); commandes(dt); for (let n = Math.ceil(dt * 60), i = 0; i < n; i++) bouger(dt / n);   // petits pas réguliers : on saute aussi haut quand l'image ralentit
    couler(dt); for (let i = meches.length - 1; i >= 0; i--) { const m = meches[i]; m.t -= dt; if (Math.random() < .5) eclats(m.x, m.y + .6, m.z, ID.lampe, 1, .7); if (m.t <= 0) { meches.splice(i, 1); if (m.t < 0) sauter(m.x, m.y, m.z); } }
    const c = [Math.floor(J.p.x), Math.floor(J.p.y + 1), Math.floor(J.p.z)], ls = dedans(...c) ? courbe(ciel[idx(...c)] / 15) * (1 - nuit * .7) : 1, lf = dedans(...c) ? Math.pow(feu[idx(...c)] / 15, 1.4) * .8 : 0, li = Math.min(1.1, ls + lf + .06); matH.color.setRGB(li, li * .98, li * (lf > ls ? .8 : 1)); lumM.intensity = .9 * li; voutM.intensity = .8 * li;
    frapper(dt); frappe = Math.max(0, frappe - dt * 3); secousse = Math.max(0, secousse - dt); tMain += dt; const b = Math.hypot(J.v.x, J.v.z);
    if (vue === 'B') { heros.position.copy(J.p); heros.rotation.y += Math.atan2(Math.sin(J.face - heros.rotation.y), Math.cos(J.face - heros.rotation.y)) * (1 - Math.exp(-dt * 14)); if (coup >= 0) jouer(!choix && enMain === 'pelle' ? 'Creuse' : 'Frappe'); else if (!J.sol && Math.abs(J.v.y) > 3) jouer('Jump_Idle'); else allure(b); gestes.Frappe.time = gestes.Creuse.time = Math.max(0, Math.min(coup, CYCLE - .001)); if (b > 5 && J.sol && (pasC -= dt) <= 0) { pasC = .16; const s = lire(Math.floor(J.p.x), Math.floor(J.p.y - .1), Math.floor(J.p.z)); if (s > 1) eclats(J.p.x - .5, J.p.y - .1, J.p.z - .5, s, 1, .35); } mixer.update(dt); heros.getObjectByName('ombre').visible = J.sol; }
    else { const k = coup < 0 ? Math.sin(frappe * Math.PI) : coup < .11 ? -.5 * coup / .11 : coup < IMPACT ? -.5 + 1.6 * (coup - .11) / (IMPACT - .11) : 1.1 * (1 - (coup - IMPACT) / (CYCLE - IMPACT)), h = innerWidth > innerHeight; main.position.set((h ? .62 : .27) - k * .12, (h ? -.38 : -.42) + Math.sin(tMain * 9) * .012 * Math.min(1, b) + k * .06, -1.15 - k * .12); main.rotation.set(-k * .8, 0, k * .15); main.scale.setScalar(h ? 1 : .6); }
    if (dedans(...c)) { const l = ciel[idx(...c)]; if (l < 9) sous = true; else if (l > 12) sous = false; } couper(dt); $('eau').hidden = !(vue === 'A' && lire(Math.floor(J.p.x), Math.floor(J.p.y + OEIL - .1), Math.floor(J.p.z)) === 1);
  }
  placerCam(dt); cam.updateProjectionMatrix(); dome.position.copy(cam.position); majMorceaux(7); suivreSoleil(); majMiettes(dt); { const d = etat === 'titre' ? 0 : dt; majPotager(d); majCuisine(d); majArbres(d); majPieces(d); majGens(d); majBetes(d); majInvite(); if (etat === 'jeu') majBonus(dt); } majContour(); if (ombreSale) { rendu.shadowMap.needsUpdate = true; ombreSale = false; }
  rendu.clear(); rendu.render(scene, cam); if (etat === 'jeu' && vue === 'A') { rendu.clearDepth(); rendu.render(sceneM, camM); }
}
setTimeout(() => { modelesPotager(); modelesCuisine(); modelesArbres(); modelesBetes(); photos(); creer(10); renaitre(); commencerSac(); regler(); majMorceaux(1e4); $('etat').textContent = 'Creuse, bâtis, explore la grotte. Choisis ta vue : tu peux en changer à tout moment.'; $('choix').hidden = false; requestAnimationFrame(image); }, 30);
