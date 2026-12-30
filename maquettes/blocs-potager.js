/* Potager de la maquette « Île en blocs » : terre retournée, graines, plantes en 3D qui poussent, récolte.
   Chargé avant blocs.js, dont il utilise les fonctions (rien n'est lancé ici). Une plante n'est pas un bloc : elle vit dans la
   case vide au-dessus de sa terre, et toutes les plantes d'une même sorte et d'un même âge se dessinent en un seul appel. */
'use strict';
const LEGUMES = [
  { cle: 'carotte', nom: 'carotte', pl: 'carottes', n: 2 }, { cle: 'laitue', nom: 'laitue', pl: 'laitues', n: 1 }, { cle: 'tomate', nom: 'tomate', pl: 'tomates', n: 4 },
  { cle: 'oignon', nom: 'oignon', pl: 'oignons', n: 2 }, { cle: 'patate', nom: 'pomme de terre', pl: 'pommes de terre', n: 3 }, { cle: 'citrouille', nom: 'citrouille', pl: 'citrouilles', n: 1 },
  { cle: 'ble', nom: 'blé', pl: 'blés', n: 3, mur: 'mûr' }];   // le blé ne se cuisine pas : trois font du foin à l'établi
const POUSSE = 45, SEC = 3, EAU = 4, AGES = [.18, .55, 1];   // secondes pour mûrir en terre humide (temps d'essai), ralenti en terre sèche, portée de l'eau en cases, changements d'âge
const cultures = new Map(), labours = new Set(), envols = [], arrosees = new Map(), GOUTTE = 60;   // arrosees : terre arrosée à la main → secondes restantes
   // cultures : case de la terre → { x, y, z, k, t, pop, a }
const AIDE_POTAGER = ` Potager : la houe retourne l’herbe et la terre, puis les graines ; à ${EAU} cases de l’eau au plus, ça pousse ${SEC} fois plus vite. Un coup de pioche récolte ce qui est mûr, et arrache le reste. Le blé donne du foin à l’établi.`;
let graine = 0, pauseC = 0, tHumide = 0, plantes = null;

/* ---------- modèles : feuillages faits ici, légumes du pack ---------- */
function fusion(l) {
  const P = [], N = [], K = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const [g, m] of l) { const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, I = g.index; nm.getNormalMatrix(m); for (let q = 0, f = I ? I.count : p.count; q < f; q++) { const i = I ? I.getX(q) : q; v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); K.push(c.getX(i), c.getY(i), c.getZ(i)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return g;
}
const pose = (x, y, z, k = 1, ry = 0, rx = 0, rz = 0, sy = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(k, k * sy, k));
function colore(g, bas, haut = bas) { const p = g.attributes.position, a = lin(bas), b = lin(haut), c = [], q = new THREE.Color(); g.computeBoundingBox(); const { min, max } = g.boundingBox; for (let i = 0; i < p.count; i++) { q.copy(a).lerp(b, (p.getY(i) - min.y) / (max.y - min.y || 1)); c.push(q.r, q.g, q.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; }
/* une feuille épaisse, courbée vers l'extérieur : sections en losange le long d'un arc ; elle part de l'origine */
function feuilleG(long, large, courbure, bas, haut, dur = .3) {
  const S = 5, A = [], I = []; let y = 0, z = 0; for (let s = 0; s <= S; s++) { const t = s / S, a = courbure * t, w = large * (s === S ? .04 : .35 + .65 * Math.sin(Math.min(1, t * 1.35) * Math.PI * .72)), e = w * dur; A.push([-w, y, z], [0, y + Math.sin(a) * e, z - Math.cos(a) * e], [w, y, z], [0, y - Math.sin(a) * e * .5, z + Math.cos(a) * e * .5]); y += Math.cos(a) * long / S; z += Math.sin(a) * long / S; }
  for (let s = 0; s < S; s++) for (let k = 0; k < 4; k++) { const a = s * 4 + k, b = s * 4 + (k + 1) % 4; I.push(a, a + 4, b, b, a + 4, b + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(I.flatMap(i => A[i]), 3)); g.computeVertexNormals(); return colore(g, bas, haut);
}
const touffe = (n, long, large, courbure, bas, haut, o = {}) => Array.from({ length: n }, (_, i) => { const f = (i * 7 % n) / n; return [feuilleG(long * (1 - f * (o.varie || .2)), large, courbure * (.75 + f * .5), bas, haut, o.dur), pose(o.x || 0, o.y || 0, o.z || 0, 1, i / n * 6.283 + (o.a || 0), o.penche || .15)]; });
const teinte = (g, r, v, b) => { const c = g.clone(), a = c.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * r, a.getY(i) * v, a.getZ(i) * b); return c; };
function modelesPotager() {
  const L = {}; for (const [k, m] of Object.entries(KIT.legumes)) L[k] = geoKit(m, m.k); L.laitue = teinte(L.laitue, .5, 1.25, 1.6);   // celle du pack tire sur le jaune
  const V = '#2f8f3a', C = '#7fd04a', F = '#1f7a45', J = '#a6dc55';
  const verte = teinte(L.tomate, .22, 2.6, .9), jeune = teinte(L.citrouille, .3, 1.25, .5), tuteur = colore(new THREE.CylinderGeometry(.028, .036, .95, 6), '#8a5a35', '#b07a4a').toNonIndexed(), fleur = (x, y, z, c) => [colore(new THREE.DodecahedronGeometry(.055), c), pose(x, y, z)];
  const P = { germe: [...touffe(2, .22, .085, 1.1, V, C, { penche: .2, varie: 0 })] };
  const deux = f => [...f(-.2, -.17), ...f(.2, .17)];
  P.carotte = [deux((x, z) => touffe(4, .24, .035, .6, V, C, { x, z, penche: .25 })), deux((x, z) => touffe(6, .4, .042, .8, F, C, { x, z, penche: .22 })), deux((x, z) => [[L.carotte, pose(x, -.13, z, .62, x * 9, .06)], ...touffe(5, .5, .045, .9, F, C, { x, y: .1, z, penche: .3 })])];
  P.laitue = [touffe(5, .24, .11, 1.1, V, J, { penche: .5 }), touffe(8, .36, .15, 1, V, J, { penche: .55 }), [[L.laitue, pose(0, -.02, .03, .74)], ...touffe(7, .4, .17, .9, F, C, { penche: .95, varie: .1 })]];
  const T = [tuteur, pose(0, .45, 0)], buisson = (n, y, l) => touffe(n, l, .095, 1.2, F, '#4fae48', { y, penche: .8, varie: .3, a: y * 9 });
  P.tomate = [[...touffe(5, .3, .07, .9, F, C, { penche: .3 })], [T, ...buisson(5, .06, .34), ...buisson(5, .32, .3), [verte, pose(.17, .25, .14, .2)], [verte, pose(-.17, .42, .1, .17)]], [T, ...buisson(6, .06, .38), ...buisson(5, .34, .34), ...buisson(4, .6, .26), [L.tomate, pose(.2, .12, .19, .33, 1)], [L.tomate, pose(-.22, .22, .15, .31, 2)], [L.tomate, pose(.13, .46, -.2, .3, 3)], [L.tomate, pose(-.06, .56, .19, .28)]]];
  const tiges = (x, z, n, l, y = 0) => touffe(n, l, .036, .55, '#6fae4a', '#3f9a4a', { x, y, z, penche: .12, dur: .7 });
  P.oignon = [deux((x, z) => tiges(x, z, 3, .28)), deux((x, z) => tiges(x, z, 5, .46)), deux((x, z) => [[L.oignon, pose(x, -.08, z, .5, z * 9)], ...tiges(x, z, 5, .42, .2)])];
  const plant = (n, l, y) => touffe(n, l, .12, 1.15, F, '#58b052', { y, penche: .55, varie: .35, a: y * 7 });
  P.patate = [plant(5, .26, 0), [...plant(7, .4, 0), ...plant(5, .3, .2), fleur(.1, .43, .06, '#ffffff'), fleur(-.13, .4, -.05, '#e9d4ff')], [...plant(7, .4, 0), ...plant(5, .28, .16), [L.patate, pose(.3, .08, .24, .4, 1, 1.4)], [L.patate, pose(-.3, .07, .2, .36, 2, 1.5)], [L.patate, pose(.08, .07, -.33, .36, .4, 1.5)]]];
  const rampe = (n, l, w) => touffe(n, l, w, 1.25, F, '#4fae48', { penche: .85, varie: .25 });
  P.citrouille = [rampe(4, .3, .11), [...rampe(6, .46, .16), [jeune, pose(.1, 0, .12, .34)], fleur(-.2, .2, .1, '#ffc531')], [[L.citrouille, pose(0, -.02, 0, .74, .5)]]];
  /* le blé de Nature Kit : la même touffe à tous les âges (deux croisées par case), verte puis dorée, l'épi plus clair que la tige ; la gerbe récoltée est cette touffe resserrée */
  const ble = (pied, tige, epi) => { const g = geoKit(KIT.ble), a = g.attributes.color, c = [lin(pied), lin(tige), lin(epi)], q = new THREE.Color(); for (let i = 0; i < a.count; i++) { const h = Math.pow(a.getX(i), 1 / 2.2); if (h > .66) q.copy(c[2]); else q.copy(c[0]).lerp(c[1], h / .66); a.setXYZ(i, q.r, q.g, q.b); } return g; }, etire = (x, y, z) => new THREE.Matrix4().makeScale(x, y, z);
  const vert = ble('#2f8f3a', '#5fb548', '#8ed05a'), blond = ble('#3f8f3a', '#7cb646', '#b9cf52'), mur = ble('#b98a3a', '#dcae4c', '#ffd261'); P.ble = [[vert, .85], [blond, 1.3], [mur, 1.6]].map(([g, h]) => [[g, etire(1.7, h, 1.85)], [g, etire(1.5, h * .88, 1.7).premultiply(new THREE.Matrix4().makeRotationY(1.75))]]); L.ble = fusion([[mur, new THREE.Matrix4().makeScale(.62, 1.3, .7).setPosition(0, -.33, 0)]]);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); mat.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position;\n#ifdef USE_INSTANCING\nfloat souffle = .06 * position.y * sin(uT * 1.7 + instanceMatrix[3].x * .9 + instanceMatrix[3].z * 1.3); transformed.x += souffle; transformed.z += souffle * .6;\n#endif'); };   // le vent, plus fort en haut des feuilles
  const inst = l => { const m = new THREE.InstancedMesh(fusion(l), mat, 400); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  plantes = { germe: inst(P.germe), l: LEGUMES.map(k => P[k.cle].map(inst)) }; LEGUMES.forEach(k => { k.geo = L[k.cle]; L[k.cle].computeBoundingBox(); });
  /* la houe, à la taille et dans le sens de la pioche */
  const fer = (x, y, l, h, p, r = 0) => [colore(new THREE.BoxGeometry(l, h, p).toNonIndexed(), '#8b979d', '#c3cdd1'), pose(x, y, 0, 1, 0, 0, r)]; geos[ID.houe] = fusion([[colore(new THREE.CylinderGeometry(.052, .062, 1.4, 8), '#9a4f33', '#bb6a45').toNonIndexed(), pose(0, .16, 0)], fer(0, .8, .22, .17, .19), fer(.24, .81, .36, .09, .12, -.12), fer(.44, .62, .08, .42, .34, .12)]); geos[ID.graines] = L.carotte;
}

/* ---------- la terre ---------- */
const estLabour = t => t === ID.labour || t === ID.mouille, butin = t => estLabour(t) ? ID.terre : t, outil = t => !!(t && B[t].outil);
/* de l'eau à EAU cases ou moins, à la même hauteur ou un bloc plus haut */
function humide(x, y, z) { for (let j = 0; j < 2; j++) for (let k = -EAU; k <= EAU; k++) for (let i = -EAU; i <= EAU; i++) if (lire(x + i, y + j, z + k) === 1) return true; return false; }
/* le dessus du sol à la case (x, y, z) : elle-même si elle est pleine, sinon une ou deux cases plus bas */
function solDe(x, y, z) { for (let j = y; j > y - 3 && j > 0; j--) { const t = lire(x, j, z); if (t > 1 && !plein2(x, j + 1, z)) return { x, y: j, z, t }; if (t > 1) return null; } return null; }
function retourner(c) { const h = humide(c.x, c.y, c.z); mettre(c.x, c.y, c.z, h ? ID.mouille : ID.labour, false); refaire(c.x, c.z); return h; }   // la lumière ne change pas : rien à recalculer
/* la houe ou les graines sur une case ; une plante mûre se récolte avec n'importe quoi en main */
function utiliser(c, muet) {
  if (estSeau(choix)) return seauSur(c, muet); if (!c) return false; const i = idx(c.x, c.y, c.z), p = cultures.get(i), non = t => { if (!muet) dire(t, 1.6); return false; }, geste2 = () => { if (coup < 0) { coup = 0; but = null; } tourner(c); };
  if (p) { if (p.t >= 1) { geste2(); recolter(p); return true; } return non(`${maj(LEGUMES[p.k].nom)} : ${LEGUMES[p.k].mur || 'mûre'} dans ${Math.ceil((1 - p.t) * POUSSE * (lire(c.x, c.y, c.z) === ID.mouille ? 1 : SEC))} s`); }
  if (lire(c.x, c.y + 1, c.z)) return non('Il faut de la place au-dessus');
  if (choix === ID.houe) { if (estLabour(c.t)) return non('Déjà retournée : choisis des graines'); if (![ID.herbe, ID.terre, ID.dune].includes(c.t)) return non('La houe retourne l’herbe et la terre'); geste2(); eclats(c.x, c.y + .5, c.z, ID.terre, 7, .7); bruitage(260, .13, .5); vibrer(8); if (!retourner(c)) non(`Terre sèche : ça pousse mieux à ${EAU} cases de l’eau`); return true; }
  if (!estLabour(c.t)) return non('Retourne d’abord la terre avec la houe'); geste2(); semer(c, graine); bruitage(1500, .06, .25); vibrer(6); return true;
}
const maj = t => t[0].toUpperCase() + t.slice(1);
function semer(c, k, t = 0) { cultures.set(idx(c.x, c.y, c.z), { x: c.x, y: c.y, z: c.z, k, t, pop: 1, a: h3(c.x, 5, c.z) * 6.28, age: -1 }); ombreSale = true; }
function recolter(p) {
  const l = LEGUMES[p.k]; cultures.delete(idx(p.x, p.y, p.z)); ajouter(l.id, l.n); barre(); ombreSale = true; dire(`+ ${l.n} ${l.n > 1 ? l.pl : l.nom}`, 1.3); bruitage(700, .1, .4); vibrer(14); feuillage(p, 8); envoler(p);
}
/* les légumes sautent vers celui qui récolte */
function envoler(p, vers) {
  const l = LEGUMES[p.k]; for (let i = 0; i < l.n; i++) { const m = new THREE.Mesh(l.geo, matP); m.userData = { vers, t: -i * .07, x: p.x + .5 + (i % 2 - .5) * .3, y: p.y + 1.1, z: p.z + .5 + (i > 1 ? .2 : -.1) }; m.visible = false; scene.add(m); envols.push(m); }
}
function arracher(p) { cultures.delete(idx(p.x, p.y, p.z)); feuillage(p, 6); bruitage(500, .1, .3); ombreSale = true; }
const feuillage = (p, n) => eclats(p.x, p.y + 1, p.z, ID.feuilles, n, .7);
/* la pioche sur la terre d'une plante touche d'abord la plante : on récolte, ou on arrache ; vrai si c'est réglé */
function piocherPlante(c) { if (pauseC > 0) return true; const p = cultures.get(idx(c.x, c.y, c.z)); if (!p) return false; pauseC = .4; if (coup < 0) { coup = 0; but = null; } tourner(c); if (p.t >= 1) recolter(p); else { arracher(p); dire('Plant arraché', 1); } return true; }
/* un bloc vient de changer : la terre et la plante qui en dépendent suivent */
function terreChangee(x, y, z) { for (const j of [y, y - 1]) { if (j < 0) continue; const i = idx(x, j, z); if (estLabour(M[i])) { labours.add(i); if (j < H - 1 && M[i + COL]) { const p = cultures.get(i); if (p) arracher(p); if (M[i + COL] > 1) { M[i] = ID.terre; labours.delete(i); } } } else { labours.delete(i); const p = cultures.get(i); if (p) arracher(p); } } }

/* ---------- pousser, dessiner ---------- */
const mP = new THREE.Matrix4(), qP = new THREE.Quaternion(), vP = new THREE.Vector3(), eP = new THREE.Vector3(), hautP = new THREE.Vector3(0, 1, 0);
function majPotager(dt) {
  pauseC -= dt; tHumide -= dt; if (tHumide <= 0) { tHumide = 1; for (const i of labours) { const x = i % L, z = Math.floor(i / L) % L, y = Math.floor(i / COL); terreChangee(x, y, z); if (!estLabour(M[i])) continue; const a = (arrosees.get(i) || 0) - 1; if (a > 0) arrosees.set(i, a); else arrosees.delete(i); const t = a > 0 || humide(x, y, z) ? ID.mouille : ID.labour; if (M[i] !== t) { M[i] = t; salir(x, z); } } }
  const tous = [plantes.germe, ...plantes.l.flat()]; for (const m of tous) m.count = 0;
  for (const [i, p] of cultures) {
    p.t = Math.min(1, p.t + dt / POUSSE / (M[i] === ID.mouille ? 1 : SEC)); p.mur = p.t < 1 ? 0 : (p.mur || 0) + dt; const age = p.t < AGES[0] ? 0 : p.t < AGES[1] ? 1 : p.t < 1 ? 2 : 3; if (age !== p.age) { if (p.age >= 0) p.pop = 1; p.age = age; ombreSale = true; } p.pop = Math.max(0, p.pop - dt * 2.5); if (p.y + 1 >= coupe) continue;
    const m = age ? plantes.l[p.k][age - 1] : plantes.germe; if (m.count >= 400) continue; const a = age ? AGES[age - 1] : 0, k = (age === 3 ? 1 : .72 + .28 * (p.t - a) / (AGES[age] - a)) * (1 + .22 * Math.sin(p.pop * Math.PI)); m.setMatrixAt(m.count++, mP.compose(vP.set(p.x + .5, p.y + .97, p.z + .5), qP.setFromAxisAngle(hautP, age ? Math.round(p.a) * 1.571 + .2 : p.a), eP.set(k, k * (1 + .15 * Math.sin(p.pop * Math.PI)), k)));
  }
  for (const m of tous) { m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = true; }
  for (let i = envols.length - 1; i >= 0; i--) { const m = envols[i], u = m.userData; u.t += dt * 1.7; const t = u.t; if (t >= 1) { scene.remove(m); envols.splice(i, 1); continue; } m.visible = t > 0; const k = t * t * t, v = u.vers || J.p; m.position.set(u.x + (v.x - u.x) * k, u.y + (v.y + .9 - u.y) * k + Math.sin(Math.max(0, t) * Math.PI) * 1.1, u.z + (v.z - u.z) * k); m.rotation.set(0, t * 6, .3); m.scale.setScalar(.5 * (1 - k * .7)); }
}
function viderPotager() { cultures.clear(); labours.clear(); arrosees.clear(); }
/* une petite plaine à côté du départ : une mare et quelques rangs déjà semés, à tous les âges */
function planter(X, Y, Z) {
  for (let x = -1; x < 5; x++) for (let z = 3; z < 5; z++) { const i = idx(X + x, Y, Z + z); M[i] = 1; eauN[i] = 8; for (let j = 1; j < 3; j++) if (M[i - j * COL] < 2) M[i - j * COL] = ID.terre; }
  for (let k = 0; k < 7; k++) for (let r = 0; r < 4; r++) { const c = { x: X + k - 1, y: Y, z: Z + 2 - r }, i = idx(c.x, c.y, c.z); M[i] = ID.mouille; labours.add(i); if (r < 3) semer(c, k, [1, .56, .2][r]); }
  M[idx(X - 3, Y + 1, Z + 1)] = ID.marmite; mettreMarmite(X - 3, Y + 1, Z + 1);
}

/* ---------- barre : le choix des graines ---------- */
function photosPotager(photo) { const sachet = fusion([[colore(new THREE.CylinderGeometry(.34, .46, .62, 12).toNonIndexed(), '#b98a55', '#dcb887'), pose(0, -.32, 0)], [colore(new THREE.TorusGeometry(.35, .06, 6, 14).rotateX(Math.PI / 2).toNonIndexed(), '#e9cda2'), pose(0, 0, 0)]]); LEGUMES.forEach(l => { const q = l.geo.boundingBox.getSize(new THREE.Vector3()), k = 1.25 / Math.max(q.x, q.y, q.z), m = new THREE.Mesh(l.geo, matP); m.scale.setScalar(k); l.geo.boundingBox.getCenter(m.position).multiplyScalar(-k); l.icone = photo(m); const e = new THREE.Group(), p = new THREE.Mesh(sachet, matP), v = new THREE.Mesh(l.geo, matP); v.scale.setScalar(k * .52); l.geo.boundingBox.getCenter(v.position).multiplyScalar(-k * .52); v.position.y += .3; e.add(p, v); l.sachet = photo(e); }); const h = new THREE.Group(), o = new THREE.Mesh(geos[ID.houe], matP); o.scale.setScalar(.95); o.position.y = -.12; h.add(o); h.rotation.set(0, .5, -.7); icones[ID.houe] = photo(h); icones[ID.graines] = LEGUMES[graine].sachet; }
function choisirGraine(k) { graine = k; icones[ID.graines] = LEGUMES[k].sachet; geos[ID.graines] = LEGUMES[k].geo; tenir(); barre(); dire('Graines : ' + LEGUMES[k].nom, 1); }
function dessinerSemis() { const e = $('semis'); e.hidden = choix !== ID.graines; if (!e.hidden) e.innerHTML = LEGUMES.map((l, i) => `<button data-k="${i}" aria-pressed="${i === graine}" aria-label="Graines : ${l.nom}"><img src="${l.icone}" alt=""></button>`).join(''); }
