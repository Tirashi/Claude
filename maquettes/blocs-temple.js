/* Le temple de la maquette « Île en blocs », à la Zelda : sous terre, des murs en pierre sacrée que rien ne casse, quatre salles et un trésor.
   A : des squelettes à vaincre ; B : deux blocs bleus à pousser sur deux dalles ; C : la lave à franchir, une clé ; D : le gardien ; puis le trésor.
   Dans le temple on ne casse ni ne pose rien : sinon les énigmes ne serviraient à rien.
   Repère du temple : u (0 à 25) et w (l'escalier descend vers 0, puis les salles) ; il est posé sur l'île tourné d'un quart de tour au choix.
   Chargé avant blocs-ile.js, dont il utilise les fonctions (rien n'est lancé ici). */
'use strict';
const SOL_T = 3, HAUT_T = 5, FACES_T = [[1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1], [0, -1, 1, 0]];   // hauteur du sol ; du sol au plafond
const SALLES = { A: [1, 1, 9, 9], B: [1, 11, 9, 19], C: [11, 11, 19, 19], D: [11, 1, 19, 9], T: [21, 3, 24, 7] };
const PILIERS_B = [[6, 14], [3, 13], [3, 17], [5, 18], [3, 14], [4, 15], [3, 16], [4, 17]], BLOCS_B = [[5, 14], [6, 17]], DALLES_B = [[2, 13], [5, 15]], REMISE_B = [1, 11];
const PORTES = { AB: [[5, 10]], BC: [[10, 15]], CD: [[15, 10]], DT: [[20, 5]], DA: [[10, 5]] };   // CD : la serrure ; les autres : des sceaux rouges ; DA : le raccourci du retour
/* la salle de lave, vue du haut (w de 19 à 11) : # le sol, . la lave */
const LAVE_C = ['......###', '......###', '.........', '##....#..', '##.##.#..', '##....#..', '.........', '...######', '...######'];
let temple = null; const glisses = [];   // temple : { x, z, f, s, cle, ouvert, dalles } ; glisses : blocs en train de glisser
const AIDE_TEMPLE = ' Temple : la pierre sacrée ne se casse pas, et on ne bâtit pas à l’intérieur. Pousse les blocs bleus sur les dalles, bats les squelettes, trouve la clé. Le bloc vert remet les blocs bleus à leur place.';
const enT = (u, w) => { const f = FACES_T[temple.f]; return [temple.x + u * f[0] + w * f[2], temple.z + u * f[1] + w * f[3]]; };
const deT = (x, z) => { const f = FACES_T[temple.f], a = x - temple.x, b = z - temple.z; return [a * f[0] + b * f[1], a * f[2] + b * f[3]]; };
const dansSalle = (k, x, z) => { if (!temple) return false; const [u, w] = deT(x, z), s = SALLES[k]; return u >= s[0] && u <= s[2] && w >= s[1] && w <= s[3]; };
/* tout ce qui appartient au temple : les salles et leurs murs, l'escalier, le pavillon */
function sacree(x, y, z) {
  if (!temple || !temple.pret) return false; const [u, w] = deT(x, z), P = temple.s - SOL_T; if (y <= SOL_T + HAUT_T) return w >= 0 && w <= 20 && u >= 0 && u <= 20 || u >= 20 && u <= 25 && w >= 2 && w <= 8 || w < 0 && w >= -P - 2 && u >= 3 && u <= 7;
  return w <= 0 && w >= -P - 2 && u >= 2 && u <= 8 && y <= temple.s + 8;
}
const dansTemple = (x, y, z) => sacree(Math.floor(x), Math.floor(y), Math.floor(z));

/* ---------- le chercher et le bâtir ---------- */
/* un terrain assez haut, plat devant l'entrée, loin des autres secrets ; les galeries qu'il coupe butent sur ses murs, et creer() vérifie ensuite que tout reste accessible */
function prevoirTemple(R, haut, pris, px, pz) {
  temple = null; let mieux = null, bd = 9;
  for (let n = 0; n < 5000; n++) {
    const t = { x: 6 + Math.floor(R() * (L - 12)), z: 6 + Math.floor(R() * (L - 12)), f: Math.floor(R() * 4) }; temple = t; const h = (u, w) => { const [x, z] = enT(u, w); return x < 3 || z < 3 || x > L - 4 || z > L - 4 ? -1 : haut(x, z); }; let ok = [[0, 0], [20, 0], [0, 20], [20, 20], [10, 10], [25, 5], [10, 0], [0, 10], [20, 10], [10, 20], [5, -10]].every(q => h(...q) > MER); if (!ok) continue;
    let s = h(5, -9); if (s < MER + 1 || s > 14) continue; const w0 = SOL_T - s; s = h(5, w0); if (s < MER + 1 || s > 14 || Math.abs(SOL_T - s - w0) > 1) continue; const wE = SOL_T - s; let e = 0; for (let u = 1; u < 10 && e < bd; u += 2) for (let w = wE - 5; w <= wE + 6; w += 2) e = Math.max(e, Math.abs(h(u, w) - s)); if (e >= bd || e > 2) continue;
    const [ex, ez] = enT(5, wE - 2), d = Math.hypot(ex - px, ez - pz); if (d < 26 || d > 78 || lieux.some(q => { if (!q.secret) return false; const [u, w] = deT(q.x, q.z); return u > -8 && u < 33 && w > wE - 12 && w < 28; })) continue;
    for (let u = -1; u <= 26 && ok; u++) for (let w = wE - 3; w <= 21 && ok; w++) { if (w < 0 && (u < 0 || u > 10) || u > 21 && w > 9) continue; const [x, z] = enT(u, w); if (haut(x, z) <= MER) ok = false; if (w < 2 && u > 0 && u < 10) for (let y = haut(x, z) + 1; y < haut(x, z) + 6 && ok; y++) if (lire(x, y, z)) ok = false; }
    if (!ok) continue; bd = e; mieux = { ...t, s }; if (e < 1) break;
  }
  temple = mieux; if (!temple) return; const P = temple.s - SOL_T; for (let w = 2; w >= -P - 7; w -= 2) for (const u of [2, 5, 8]) pris.push([...enT(u, w), 3.6]); const [x, z] = enT(5, -P - 1); temple.entree = [...enT(5, -P - 2), temple.s + 1]; lieux.push({ nom: 'Le temple oublié', img: 'sacre', x, y: temple.s + 1, z, r: 6, secret: 1, vu: false });
}
function batirTemple(h) {
  if (!temple) return; const { s } = temple, P = s - SOL_T, F = SOL_T, S = ID.sacre, met = (u, y, w, t) => { const [x, z] = enT(u, w); if (dedans(x, y, z)) { M[idx(x, y, z)] = t; eauN[idx(x, y, z)] = 0; } }, lit = (u, y, w) => lire(...(([x, z]) => [x, y, z])(enT(u, w)));
  /* devant l'entrée, un sol plat */
  for (let u = 1; u < 10; u++) for (let w = -P - 5; w <= -P + 6; w++) { for (let y = s + 1; y < s + 9; y++) met(u, y, w, 0); for (let y = s - 3; y < s; y++) if (lit(u, y, w) < 2) met(u, y, w, ID.terre); met(u, s, w, ID.herbe); const [x, z] = enT(u, w); h[x + z * L] = s; }
  /* les salles : murs, sol en damier, plafond */
  const boite = (a, b, c, d) => { for (let u = a - 1; u <= c + 1; u++) for (let w = b - 1; w <= d + 1; w++) { const mur = u < a || u > c || w < b || w > d; for (let y = F; y <= F + HAUT_T; y++) met(u, y, w, mur || y === F + HAUT_T ? S : y > F ? 0 : (u + w) % 2 ? ID.taille : S); } };
  for (const k in SALLES) boite(...SALLES[k]);
  /* des lampes dans les murs */
  for (const [u, w] of [[0, 3], [0, 7], [0, 13], [0, 17], [3, 20], [7, 20], [13, 20], [17, 20], [20, 13], [20, 17], [13, 0], [17, 0], [20, 2], [20, 8], [2, 0], [8, 0], [22, 2], [22, 8], [10, 2], [10, 8], [10, 12], [10, 18], [2, 10], [8, 10], [12, 10], [18, 10]]) met(u, F + 3, w, ID.lampe);
  for (const k of ['AB', 'BC', 'CD', 'DT', 'DA']) for (const [u, w] of PORTES[k]) for (const y of [1, 2]) met(u, F + y, w, k === 'CD' ? y === 1 ? ID.serrure : ID.sceau : ID.sceau);
  for (const [u, w] of [[3, 3], [7, 3], [3, 7], [7, 7]]) { met(u, F + 1, w, S); met(u, F + 2, w, ID.lanterne); } for (const [u, w] of PILIERS_B) for (const y of [1, 2]) met(u, F + y, w, S); met(...[REMISE_B[0], F + 1, REMISE_B[1]], ID.remise);
  LAVE_C.forEach((l, j) => { for (let i = 0; i < 9; i++) if (l[i] === '.') met(11 + i, F, 19 - j, ID.lave); }); for (const [u, w] of [[11, 1], [19, 1], [11, 9], [19, 9]]) for (const y of [1, 2]) met(u, F + y, w, y > 1 ? ID.lanterne : S);
  met(18, F + 1, 19, ID.coffre); met(23, F + 1, 5, ID.coffre); for (const w of [3, 7]) met(24, F + 1, w, ID.lanterne);
  /* l'escalier : une marche par case, de la salle A jusqu'au jour */
  for (let k = 0; k <= P; k++) for (let u = 3; u <= 7; u++) { const w = -k, m = F + k, bord = u < 4 || u > 6; for (let y = F; y <= Math.min(s, m + 4); y++) met(u, y, w, bord || y <= m ? S : y === m + 4 && y < s ? S : 0); if (bord && k && k < P - 1 && m + 4 >= s) met(u, s + 1, w, S); if (k % 3 === 1 && bord && m + 2 <= s) met(u, m + 2, w, ID.lampe); }
  for (const u of [4, 5, 6]) for (const y of [1, 2, 3]) met(u, F + y, 0, 0);
  /* le pavillon : colonnes, toit à deux étages */
  const w1 = -P - 2, w2 = -P + 4; for (const u of [2, 8]) for (const w of [w1, w1 + 3, w2]) for (let y = 1; y < 5; y++) met(u, s + y, w, S); for (let u = 2; u < 9; u++) for (let w = w1; w <= w2; w++) { met(u, s + 5, w, u === 2 || u === 8 || w === w1 || w === w2 ? ID.briques : S); if (u > 2 && u < 8 && w > w1 && w < w2) met(u, s + 6, w, u > 3 && u < 7 && w > w1 + 1 && w < w2 - 1 ? S : ID.briques); if (w < -P) met(u, s, w, ID.taille); } for (const u of [3, 7]) met(u, s + 1, w1, ID.lanterne);
  Object.assign(temple, { pret: true, cle: false, ouvert: {}, dalles: DALLES_B.map(q => { const [x, z] = enT(...q); return idx(x, F + 1, z); }), dit: {} }); const poser2 = (sorte, salle, u, w) => { const [x, z] = enT(u, w); nids.push({ sorte, salle, x, y: F + 1, z, mort: false, e: null }); };
  poserBlocs(met); poser2('squelette', 'A', 2, 5); poser2('squelette', 'A', 8, 6); poser2('squelette', 'A', 5, 8); poser2('gardien', 'D', 15, 3);
  const coffreT = (u, w) => { const [x, z] = enT(u, w); return idx(x, F + 1, z); }; temple.coffreCle = coffreT(18, 19); temple.coffreFin = coffreT(23, 5);
}
function poserBlocs(met) { for (const [u, w] of DALLES_B) met(u, SOL_T + 1, w, ID.dalle); for (const [u, w] of BLOCS_B) met(u, SOL_T + 1, w, ID.poussoir); }
function garnirTemple() { if (!temple) return; coffres.set(temple.coffreCle, garnir([{ t: ID.argent, n: 6 }])); coffres.set(temple.coffreFin, garnir([{ t: ID.or, n: 14 }, { t: ID.cristal, n: 6 }, { t: ID.lanterne, n: 4 }])); }
function viderTemple() { temple = null; for (const g of glisses) scene.remove(g.m); glisses.length = 0; }

/* ---------- s'en servir ---------- */
const aTemple = t => t === ID.poussoir || t === ID.remise || t === ID.serrure, VERBES_T = () => ({ [ID.poussoir]: 'Pousser', [ID.remise]: 'Remettre', [ID.serrure]: 'Ouvrir' });
function toucherTemple(c) {
  lacher(); souris.pose = souris.creuse = false; if (etat !== 'jeu') return; tourner(c);
  if (c.t === ID.poussoir) return pousser(c);
  if (c.t === ID.remise) { if (temple.ouvert.BC) return dire('L’énigme est déjà résolue', 1.6); if (glisses.length) return; const [x0, z0] = enT(SALLES.B[0], SALLES.B[1]), [x1, z1] = enT(SALLES.B[2], SALLES.B[3]); for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) if (lire(x, SOL_T + 1, z) === ID.poussoir) mettre(x, SOL_T + 1, z, 0); poserBlocs((u, y, w, t) => { const [x, z] = enT(u, w); mettre(x, y, z, t); }); bruitage(300, .3, .5); [523, 392].forEach((f, i) => tinter(f, i * .1, .2)); return dire('Les blocs sont revenus à leur place', 1.8); }
  if (!temple.cle) { bruitage(1900, .08, .3); return dire('Fermé : il faut la clé du temple', 2); } temple.cle = false; vibrer([20, 40, 20]); bruitage(2200, .12, .4); ouvrirPorte('CD', 'La serrure s’ouvre'); }
/* un bloc bleu avance d'une case, du côté opposé au héros */
function pousser(c) {
  if (glisses.length) return; const a = c.x + .5 - J.p.x, b = c.z + .5 - J.p.z, dx = Math.abs(a) >= Math.abs(b) ? Math.sign(a) : 0, dz = dx ? 0 : Math.sign(b), x = c.x + dx, z = c.z + dz, t = lire(x, c.y, z); if (t && t !== ID.dalle || !opaque[lire(x, c.y - 1, z)] || lire(x, c.y - 1, z) === ID.lave || !dansSalle('B', x, z)) { bruitage(200, .1, .4); vibrer(8); return dire('Il ne va pas plus loin de ce côté', 1.4); }
  const i = idx(c.x, c.y, c.z), m = new THREE.Mesh(geoBloc(ID.poussoir), matP); m.position.set(c.x + .5, c.y + .5, c.z + .5); scene.add(m); mettre(c.x, c.y, c.z, temple.dalles.includes(i) ? ID.dalle : 0); glisses.push({ m, x: c.x, y: c.y, z: c.z, dx, dz, t: 0 }); frappe = .4; bruitage(180, .3, .6); vibrer(16);
}
function ouvrirPorte(k, texte) { if (temple.ouvert[k]) return; temple.ouvert[k] = true; for (const [u, w] of PORTES[k]) { const [x, z] = enT(u, w); for (const y of [2, 1]) { eclats(x, SOL_T + y, z, ID.sceau, 14); mettre(x, SOL_T + y, z, 0); } } bruitage(140, .6, .8, .6); [392, 523, 659, 784].forEach((f, i) => tinter(f, i * .1, .3)); vibrer([30, 40, 30]); if (texte) dire(texte, 2.6); }
function coffreTemple(i) {
  if (!temple || !temple.pret) return; if (i === temple.coffreCle && !temple.dit.cle) { temple.dit.cle = true; temple.cle = true; feteTemple(icones[-21], 'Tu trouves', 'La clé du temple'); }
  if (i === temple.coffreFin && !temple.dit.fin) { temple.dit.fin = true; coeurDePlus('Le trésor du temple'); if (epee < 3) { prendreEpee(3); setTimeout(() => feteTemple(iconesEpee[3], 'Et tu gagnes', 'L’épée du temple'), 3300); } }
}
function feteTemple(img, petit, grand) { const e = $('fete'); e.innerHTML = `<img src="${img}" alt=""><span><small>${petit}</small><strong>${grand}</strong></span>`; e.hidden = false; e.classList.remove('va'); void e.offsetWidth; e.classList.add('va'); clearTimeout(feteT); feteT = setTimeout(() => { e.hidden = true; }, 3200); [659, 784, 1047].forEach((f, i) => tinter(f, i * .11, .35)); }
let templeT = 0;
function majTemple(dt) {
  if (!dt || !temple || !temple.pret) return;
  for (let i = glisses.length - 1; i >= 0; i--) { const g = glisses[i]; g.t += dt / .24; const k = Math.min(1, g.t); g.m.position.set(g.x + .5 + g.dx * k, g.y + .5, g.z + .5 + g.dz * k); if (k < 1) continue; scene.remove(g.m); glisses.splice(i, 1); const j = idx(g.x + g.dx, g.y, g.z + g.dz); mettre(g.x + g.dx, g.y, g.z + g.dz, ID.poussoir); if (temple.dalles.includes(j)) { tinter(784, 0, .3); vibrer(20); } }
  if ((templeT -= dt) > 0) return; templeT = .25; const vaincus = k => !ennemisOui || nids.every(n => n.salle !== k || n.mort), x = Math.floor(J.p.x), z = Math.floor(J.p.z), dans = J.p.y < SOL_T + HAUT_T && Object.keys(SALLES).find(k => dansSalle(k, x, z));
  if (dans && !temple.dit[dans]) { temple.dit[dans] = true; const t = { A: vaincus('A') ? '' : 'La porte rouge est scellée : bats les squelettes', B: 'Pousse les deux blocs bleus sur les dalles', C: 'Saute de pierre en pierre jusqu’à la clé' }[dans]; if (t) dire(t, 3.5); }
  if (dans === 'A' && vaincus('A')) ouvrirPorte('AB', 'La porte rouge s’ouvre'); if (dans === 'D' && vaincus('D')) { if (!temple.ouvert.DT) { ouvrirPorte('DA'); ouvrirPorte('DT', 'Le trésor est ouvert, et un raccourci mène à la sortie'); } }
  if (dans === 'B' && !glisses.length && temple.dalles.every(i => M[i] === ID.poussoir)) ouvrirPorte('BC', 'Les dalles s’enfoncent : la porte s’ouvre');
}
