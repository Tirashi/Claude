/* Les arbres de la maquette « Île en blocs » : la hache, l'arbre qui tombe d'un bloc, les pousses à replanter.
   Chargé avant blocs.js, dont il utilise les fonctions (rien n'est lancé ici).
   La hache et la pelle n'ont pas de place à elles : elles remplacent la pioche en main dès qu'on vise du bois ou de la terre. */
'use strict';
const HACHES = [{ nom: 'Hache', force: 1 }, { nom: 'Hache de cuivre', force: 1.5 }, { nom: 'Hache d’argent', force: 2 }, { nom: 'Hache d’or', force: 4 }], iconesHache = [], geosHache = [];
const PELLES = [{ nom: 'Pelle', force: 1 }, { nom: 'Pelle de cuivre', force: 1.5 }, { nom: 'Pelle d’argent', force: 2 }], iconesPelle = [], geosPelle = [], TERRES = ['herbe', 'terre', 'sable', 'dune', 'gravier', 'neige', 'labour', 'mouille'];
const COUPS_ARBRE = 4, POUSSE_A = 150, SOLS_A = ['herbe', 'terre', 'dune', 'neige'];   // coups pour abattre un arbre avec la première hache ; secondes pour qu'une pousse devienne un arbre (temps d'essai)
const AIDE_ARBRES = ' Arbres : la hache sort toute seule devant un tronc, et l’arbre tombe d’un bloc. Il donne du bois, du feuillage et une pousse : plante-la dans l’herbe ou la terre pour avoir un nouvel arbre.';
let hache = 0, pelle = 0, enMain = 'pioche', outilT = 0; const pousses = new Map(), chutes = [];   // pousses : case → { x, y, z, t, attend } ; chutes : arbres en train de tomber
const estBois = t => t === ID.tronc || t === ID.feuilles || t === ID.givre || t === ID.caisse;
const estTerre = t => !!t && TERRES.includes(B[t].cle), outilPour = t => estBois(t) ? 'hache' : estTerre(t) ? 'pelle' : 'pioche';
/* les trois outils : le meilleur fabriqué, ses images et ses modèles */
const OUTILS = { pioche: () => [PIOCHES[pioche], iconesPioche[pioche], geosPioche[pioche]], hache: () => [HACHES[hache], iconesHache[hache], geosHache[hache]], pelle: () => [PELLES[pelle], iconesPelle[pelle], geosPelle[pelle]] };
const nomOutil = () => OUTILS[enMain]()[0].nom, geoOutil = () => OUTILS[enMain]()[2];
function prendreOutil(quoi) { enMain = quoi; icones[0] = OUTILS[quoi]()[1]; tenir(); const i = document.querySelector('#barre [data-t="0"] img'); if (i) i.src = icones[0]; boutons(); }
function prendreHache(n) { hache = n; prendreOutil('hache'); }
function prendrePelle(n) { pelle = n; prendreOutil('pelle'); }
/* la hache devant le bois, la pelle devant la terre, la pioche devant le reste ; devant le vide on garde ce qu'on a */
function majOutil(dt) {
  if (etat !== 'jeu' || choix || fiche || combat || plan && TACTILE || (outilT -= dt) > 0 && !but) return; outilT = .1;
  const c = but || (vue === 'A' ? TACTILE ? null : viserS() : TACTILE || agit ? cibleTape() : viserS()); if (!c || c.loin || !c.t || c.t < 2) return; const q = outilPour(c.t); if (q !== enMain) prendreOutil(q);
}

/* ---------- abattre ---------- */
/* l'arbre d'un tronc : sa colonne de bois et le feuillage autour du sommet ; rien si le joueur l'a posé, ou si c'est un simple bout de bois */
function arbreDe(c) {
  const { x, y, z } = c, bois = j => lire(x, j, z) === ID.tronc && !bati.has(idx(x, j, z)); if (!bois(y)) return null; let bas = y, haut = y; while (bois(bas - 1)) bas--; while (bois(haut + 1)) haut++;
  const f = []; for (let j = haut; j < haut + 3; j++) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const t = lire(x + a, j, z + b); if ((t === ID.feuilles || t === ID.givre) && !bati.has(idx(x + a, j, z + b))) f.push([x + a, j, z + b, t]); }
  if (['sable', 'dune'].includes((B[lire(x, bas - 1, z)] || {}).cle)) for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (lire(x + a, haut, z + b) === ID.feuilles && !bati.has(idx(x + a, haut, z + b))) f.push([x + a, haut, z + b, ID.feuilles]);   // les palmes, plus longues
  const n = haut - bas + 1; return n > 1 && (f.length || n > 2 && SOLS_A.includes((B[lire(x, bas - 1, z)] || {}).cle)) ? { x, z, bas, n, f } : null;
}
const coupsArbre = () => Math.ceil(COUPS_ARBRE / HACHES[hache].force / (bonus.pioche ? 2 : 1));
/* le feuillage de l'île est teinté selon l'endroit : l'arbre qui tombe garde sa couleur */
function geoFeuillage(t, x, z) {
  const g = geoBloc(t).clone(), k = B[t].c, a = bruit(x / 5, 77, z / 5), C = g.attributes.color = new THREE.BufferAttribute(new Float32Array(k.length), 3), l = v => Math.pow(Math.min(255, v) / 255, 2.2);
  for (let i = 0; i < k.length; i += 3) { const [r, v, b] = [k[i], k[i + 1], k[i + 2]], u = t === ID.feuilles && v > r && v > b; C.setXYZ(i / 3, l(u ? r + (50 + a * 60) * v / 160 : r), l(u ? v * (1.02 + a * .12) : v), l(u ? b * (.62 + a * .3) : b)); } return g;
}
/* il tombe à l'opposé du héros, ou sur le côté le plus dégagé */
function sensChute(a, p) {
  const r = Math.atan2(a.x + .5 - p.x, a.z + .5 - p.z); let mieux = r, moins = 1e9; for (const d of [0, .6, -.6, 1.2, -1.2, 1.8, -1.8]) { let n = Math.abs(d) * .4; for (let q = 1; q <= a.n + 2; q++) if (plein2(Math.floor(a.x + .5 + Math.sin(r + d) * q), a.bas + 1, Math.floor(a.z + .5 + Math.cos(r + d) * q))) n++; if (n < moins) { moins = n; mieux = r + d; } } return mieux;
}
/* qui : l'habitant qui l'abat ; le bois va dans son panier */
function abattre(a, qui = null) {
  const r = sensChute(a, qui ? qui.p : J.p), g = new THREE.Group(), g2 = new THREE.Group(), m4 = new THREE.Matrix4(); g.position.set(a.x + .5 + Math.sin(r) * .45, a.bas, a.z + .5 + Math.cos(r) * .45); g.rotation.y = r; g2.rotation.order = 'XYZ'; g.add(g2); const corps2 = new THREE.Group(); corps2.rotation.y = -r; g2.add(corps2);
  const pose2 = (geo, l) => { const m = new THREE.InstancedMesh(geo, matP, l.length); l.forEach(([x, y, z], i) => m.setMatrixAt(i, m4.makeTranslation(x + .5 - g.position.x, y + .5 - a.bas, z + .5 - g.position.z))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; corps2.add(m); };
  pose2(geoBloc(ID.tronc), Array.from({ length: a.n }, (_, j) => [a.x, a.bas + j, a.z])); for (const t of [ID.feuilles, ID.givre]) { const l = a.f.filter(f => f[3] === t); if (l.length) pose2(geoFeuillage(t, a.x, a.z), l); }
  for (let j = 0; j < a.n; j++) mettre(a.x, a.bas + j, a.z, 0, false); for (const [x, y, z] of a.f) mettre(x, y, z, 0, false); eclairer(a.x, a.z, 1); refaire(a.x, a.z); scene.add(g); chutes.push({ g, g2, a, r, t: 0, v: .22, q: 0, posee: 0, qui }); const fort = qui ? Math.max(0, 1 - loinG() / 18) : 1;
  if (fort) { bruitage(300, .5, .5 * fort, .8); bruitage(900, .25, .3 * fort); } if (!qui) { stats.casses += a.n + a.f.length; vibrer([12, 40, 20]); } eclats(a.x, a.bas, a.z, ID.tronc, 10, 1);
}
function finChute(c) {
  if (c.qui) { const g = gens; gens = c.qui; if (habitants.includes(gens)) { mettreP(ID.tronc, c.a.n + enPlus()); if (Math.random() < .3) mettreP(ID.pousse, 1); } gens = g; return oterChute(c); }
  const { a } = c, neige = a.f.some(f => f[3] === ID.givre), n = 1 + (Math.random() < .4 ? 1 : 0), f = Math.ceil(a.f.length / 3); ajouter(ID.tronc, a.n); if (f) ajouter(neige ? ID.givre : ID.feuilles, f); ajouter(ID.pousse, n); barre(); dire(`+ ${a.n} bois, ${f ? f + (neige ? ' feuillage enneigé, ' : ' feuillage, ') : ''}${n} pousse${n > 1 ? 's' : ''}`, 2.2); bruitage(1100, .07, .3);
  const v = (t, k, q) => { const m = new THREE.Mesh(geoBloc(t), matP); m.userData = { t: -k * .06, x: c.g.position.x + Math.sin(c.r) * q, y: a.bas + .5, z: c.g.position.z + Math.cos(c.r) * q }; m.visible = false; scene.add(m); envols.push(m); }; for (let j = 0; j < a.n; j++) v(ID.tronc, j, j + .5); v(ID.pousse, a.n, a.n + 1); oterChute(c);
}
function oterChute(c) { scene.remove(c.g); c.g.traverse(o => { if (o.isInstancedMesh) { if (o.geometry !== geoBloc(ID.tronc)) o.geometry.dispose(); o.dispose(); } }); chutes.splice(chutes.indexOf(c), 1); ombreSale = true; }
function majChutes(dt) {
  for (const c of [...chutes]) {
    c.t += dt; ombreSale = true; if (!c.posee) { c.v += (.5 + 4.4 * Math.sin(c.q)) * dt; c.q += c.v * dt; if (c.q >= 1.5) { c.q = 1.5; c.posee = c.t; const d = Math.hypot(J.p.x - c.a.x, J.p.z - c.a.z), fort = c.qui ? Math.max(0, 1 - d / 18) : 1; if (d < 7) secousse = Math.max(secousse, .22); if (fort) { bruitage(110, .35, .9 * fort, .7); bruitage(500, .3, .4 * fort); } if (!c.qui) vibrer(35); for (let j = 1; j < c.a.n + 3; j++) eclats(c.g.position.x + Math.sin(c.r) * j - .5, c.a.bas + .1, c.g.position.z + Math.cos(c.r) * j - .5, j < c.a.n ? ID.tronc : ID.feuilles, 6, 1); } c.g2.rotation.x = c.q; }
    else { const u = c.t - c.posee; c.g2.rotation.x = 1.5 - .09 * Math.sin(Math.min(1, u / .22) * Math.PI); if (u > .42) { const k = Math.max(.01, 1 - (u - .42) / .16); c.g2.scale.setScalar(k); if (u > .58) finChute(c); } }
  }
}

/* ---------- replanter ---------- */
let grandes = null; const dummyA = new THREE.Object3D();
/* la pousse : un petit arbre fait avec les blocs de bois et de feuillage du pack */
function modelesArbres() {
  geosHache.push(...['pierre', 'cuivre', 'argent', 'or'].map(k => { const g = geoKit(KIT.haches[k], KIT.haches[k].k); g.computeBoundingBox(); return g; }));
  geosPelle.push(...['pierre', 'cuivre', 'argent'].map(k => { const g = geoKit(KIT.pelles[k], KIT.pelles[k].k); g.computeBoundingBox(); return g; }));
  const T = geoBloc(ID.tronc), F = geoFeuillage(ID.feuilles, 3, 3), g = fusion([[T, pose(0, -.32, 0, .16, 0, 0, 0, 2.3)], [F, pose(0, .06, 0, .46, .3)], [F, pose(.17, -.08, .1, .25, 1.1)], [F, pose(-.16, -.05, -.1, .24, .7)], [F, pose(.02, .33, 0, .27, .9)]]);
  geos[ID.pousse] = g; g.computeBoundingBox(); B[ID.pousse].l4 = B[ID.feuilles].l4; grandes = new THREE.InstancedMesh(g, matP, 200); grandes.count = 0; grandes.frustumCulled = false; grandes.castShadow = grandes.receiveShadow = true; scene.add(grandes);
}
function photosHaches(photo) { for (const [geos2, icones2] of [[geosHache, iconesHache], [geosPelle, iconesPelle]]) geos2.forEach((geo, n) => { const m = new THREE.Mesh(geo, matP), b = geo.boundingBox, q = b.getSize(V()), k = 1.35 / Math.max(q.x, q.y, q.z), g = new THREE.Group(); m.scale.setScalar(k); b.getCenter(m.position).multiplyScalar(-k); const f = new THREE.Group(); f.add(m); if (geos2 === geosPelle) f.rotation.y = Math.PI / 2; g.add(f); g.rotation.set(0, .7, -.7); icones2[n] = photo(g); }); }
function refusPousse({ x, y, z }) {
  if (!SOLS_A.includes((B[lire(x, y - 1, z)] || {}).cle)) return 'Une pousse se plante dans l’herbe, la terre ou la neige'; for (let j = 1; j < 6; j++) if (plein2(x, y + j, z)) return 'Il faut du ciel au-dessus : l’arbre fera six blocs de haut';
  for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) { const i = idx(x + a, y, z + b); if (dedans(x + a, y, z + b) && (pousses.has(i) || M[i] === ID.tronc && !bati.has(i))) return 'Trop près d’un autre arbre : laisse deux cases'; } return '';
}
const planterPousse = (x, y, z) => { pousses.set(idx(x, y, z), { x, y, z, t: 0, attend: 0 }); ombreSale = true; };
/* appelé par « mettre » : la pousse enlevée, ou celle dont on a retiré la terre */
function arbreChange(x, y, z, t) { const i = idx(x, y, z); if (t !== ID.pousse) pousses.delete(i); if (y < H - 1 && M[i + COL] === ID.pousse && !opaque[t]) { ajouter(ID.pousse); mettre(x, y + 1, z, 0, false); } }
function viderArbres() { pousses.clear(); while (chutes.length) oterChute(chutes[0]); }
/* la pousse devient un arbre, s'il a la place et que personne n'est au pied */
function grandir(p) {
  const { x, y, z } = p, n = 3 + (h3(x, y, z) < .5 ? 0 : 1); if (surMoi(x, y, z) || surGens(x, y, z)) return false; for (let j = 1; j <= n; j++) if (!vide(x, y + j, z) || surMoi(x, y + j, z)) return false;
  const f = B[lire(x, y - 1, z)].cle === 'neige' ? ID.givre : ID.feuilles, pl = (a, b, c, t) => { mettre(a, b, c, t, false); bati.delete(idx(a, b, c)); }, met = (a, b, c) => { if (dedans(a, b, c) && !M[idx(a, b, c)] && !surMoi(a, b, c)) pl(a, b, c, f); };
  for (let j = 0; j < n; j++) pl(x, y + j, z, ID.tronc); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (let j = 0; j < 2; j++) if (!(a && c && (j || h3(x + a, j, z + c) < .3))) met(x + a, y + n - 1 + j, z + c); met(x, y + n + 1, z);
  eclairer(x, z, 1); if (Math.hypot(x - J.p.x, z - J.p.z) < 14) { refaire(x, z); for (let k = 0; k < 3; k++) eclats(x, y + n - 1 + k * .6, z, f, 8, 1); bruitage(700, .3, .35); } return true;
}
function vieillirPousses(s) { for (const p of pousses.values()) p.t = Math.min(1, p.t + s / POUSSE_A); }
function majArbres(dt) {
  majOutil(dt); if (chutes.length) majChutes(dt); if (!pousses.size) { if (grandes) grandes.count = 0; return; } let n = 0;
  for (const p of [...pousses.values()]) { p.t = Math.min(1, p.t + dt / POUSSE_A); if (p.t >= 1 && (p.attend -= dt) <= 0 && !(p.attend = 1.5, !grandir(p))) continue; if (n >= 200 || p.y >= coupe) continue; const k = .75 + p.t * .9, s = .05 * Math.sin(uT.value * 1.7 + p.x); dummyA.position.set(p.x + .5, p.y + .5 * k, p.z + .5); dummyA.rotation.set(s, p.x * 1.7 + p.z, s * .6); dummyA.scale.setScalar(k); dummyA.updateMatrix(); grandes.setMatrixAt(n++, dummyA.matrix); }
  if (grandes.count !== n) ombreSale = true; grandes.count = n; grandes.instanceMatrix.needsUpdate = true;
}
