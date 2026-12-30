/* L'élevage de la maquette « Île en blocs » : vaches, cochons (Cube Pets de Kenney) et poules (KayKit), barrières, auge, seau, et les objets posés par terre.
   Chargé avant blocs.js, dont il utilise les fonctions (rien n'est lancé ici).
   Une bête sauvage s'apprivoise avec du foin. Nourrie (à la main ou à l'auge), elle donne : du lait à traire, un œuf, un champignon déterré ; deux adultes bien nourris font un petit.
   Barrières et portillons arrêtent les bêtes ; le portillon s'ouvre tout seul devant le héros et les habitants. */
'use strict';
/* v : cases par seconde ; tous : secondes pour donner quelque chose ; haut : où flotte sa bulle ; pas : longueur d'une foulée */
const BETES = {
  vache: { nom: 'Vache', il: 'elle', e: 'e', v: .95, tous: 90, haut: 1.35, rond: 1.25, cri: [150, 118], combien: 2 },
  cochon: { nom: 'Cochon', il: 'il', e: '', v: 1.15, tous: 75, haut: 1.1, rond: 1, donne: 'champignon', cri: [330, 260], combien: 2 },
  poule: { nom: 'Poule', il: 'elle', e: 'e', v: 1.05, tous: 60, haut: .9, rond: .7, donne: 'oeuf', cri: [760, 900], combien: 3 },
  mouton: { nom: 'Mouton', il: 'il', e: '', v: 1, tous: 150, haut: 1.15, rond: 1.1, cri: [310, 265], combien: 3 } };   // sa laine repousse en « tous » secondes
const FAIM_B = 200, GRANDIR = 150, AMOUR = 40, REPOS_B = 200, TROUPEAU = 6, AUGE = 12, ARROSE = 180, FOIN = 4;   // secondes pour avoir faim, grandir, faire un petit, recommencer ; bêtes d'une sorte au plus ; portions d'une auge ; secondes de terre humide après un seau ; portions d'une botte de foin
const betes = [], auges = new Map(), trouvailles = [], signes = {}, geosB = {}; let bete = null, amourT = 2, geoBattant = null, pleinT = 0;   // bete : celle dont on s'occupe ; auges : case → { n, m } ; trouvailles : objets par terre { t, n, p, m, age }
const CARESSER = -11, NOURRIR = -12, TRAIRE = -13, TONDRE = -14, LAINES = 3, VERBES_B = { [TONDRE]: 'Tondre', [CARESSER]: 'Caresser', [NOURRIR]: 'Nourrir', [TRAIRE]: 'Traire' };
const AIDE_BETES = ' Bêtes : approche une vache, un cochon, une poule ou un mouton avec du foin pour l’apprivoiser. Tiens le foin en main et elle te suit jusqu’à l’enclos (barrières et portillon, à l’établi). Remplis l’auge de foin, de blé ou de légumes : nourries, elles donnent du lait (avec un seau vide), des œufs, des champignons et de la laine (à tondre, elle repousse), et font des petits. Le seau se remplit au bord de l’eau et arrose neuf cases du potager. Vidé dans un trou, il en fait un point d’eau : la terre retournée reste humide à quatre cases autour.';

/* ---------- barrières : chaque demi-longueur se tourne vers une voisine ---------- */
/* bit 0 : +z, 1 : +x, 2 : −z, 3 : −x (l'ordre des quarts de tour) */
const VERS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const accroche = (x, y, z, enX) => { const t = lire(x, y, z); return t === ID.cloture || t === ID.verre || !!opaque[t] || t === ID.portillon && (tours.get(idx(x, y, z)) || 0) % 2 === (enX ? 0 : 1); };
function liens(x, y, z) { let m = 0; VERS.forEach(([a, c], r) => { if (accroche(x + a, y, z + c, a)) m |= 1 << r; }); if (!m) return 10; if ([1, 2, 4, 8].includes(m)) m |= m << 2 & 15 | m >> 2; return m; }
/* les seize assemblages d'une barrière, pour « gabarit » */
function assembler(b) {
  const nb = b.rot[0].P.length, P = new Float32Array(nb * 4), N = new Int8Array(nb * 4), c = new Uint8Array(nb * 4), l = []; b.rot.forEach((R, r) => { P.set(R.P, nb * r); N.set(R.N, nb * r); c.set(b.c, nb * r); });
  for (let m = 0; m < 16; m++) { const T = []; for (let r = 0; r < 4; r++) if (m >> r & 1) for (const i of b.i) T.push(i + nb / 3 * r); l.push({ P, N, c, T, masques: [] }); } b.rot = l;
}
const clotureDevant = va => { const y = Math.floor(J.p.y + .1), x = J.p.x + Math.sin(va) * .55, z = J.p.z + Math.cos(va) * .55; return [[x, z], [x, J.p.z], [J.p.x, z]].some(([a, c]) => lire(Math.floor(a), y, Math.floor(c)) === ID.cloture); };

/* ---------- modèles et icônes ---------- */
/* les couleurs de Kenney sont plates : un liseré de lumière arrondit les formes */
const matiereB = () => { const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => {
  s.vertexShader = 'varying vec3 vNB; varying vec3 vVB;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvNB = normalMatrix * normal; vVB = -mvPosition.xyz;');
  s.fragmentShader = 'varying vec3 vNB; varying vec3 vVB;\n' + s.fragmentShader.replace('#include <dithering_fragment>', 'float lis = 1. - max(0., dot(normalize(vNB), normalize(vVB))); gl_FragColor.rgb += gl_FragColor.rgb * vec3(1., .9, .7) * .5 * smoothstep(.4, 1., lis);'); }; return m; };
function modelesBetes() {
  for (const k in BETES) { const m = KIT.betes[k]; geosB[k] = { corps: geoKit(m.corps, m.corps.k), patte: m.patte && geoKit(m.patte, m.patte.k), ou: m.pattes, nu: m.nu && geoKit(m.nu, m.nu.k) }; }
  for (const [t, m] of [['seau', 'seau'], ['seauEau', 'seauEau'], ['seauLait', 'lait'], ['oeuf', 'oeuf'], ['champignon', 'champignon'], ['laine', 'laine']]) geos[ID[t]] = geoKit(KIT.ferme[m], KIT.ferme[m].k);
  const d = geoKit(B[ID.cloture].m, B[ID.cloture].m.k); geos[ID.cloture] = fusion([[d, pose(0, 0, 0, 1, Math.PI / 2)], [d, pose(0, 0, 0, 1, -Math.PI / 2)]]); geoBattant = geoKit(KIT.ferme.battant, KIT.ferme.battant.k);
}
function photosBetes(photo) {
  for (const k of ['seau', 'seauEau', 'seauLait', 'oeuf', 'champignon', 'laine']) { const g = geos[ID[k]]; g.computeBoundingBox(); const b = g.boundingBox, q = b.getSize(V()), m = new THREE.Mesh(g, matP), s = 1.2 / Math.max(q.x, q.y, q.z); m.scale.setScalar(s); b.getCenter(m.position).multiplyScalar(-s); icones[ID[k]] = photo(m); }
  const c = document.createElement('canvas'); c.width = c.height = 112; const x = c.getContext('2d'); x.fillStyle = '#e8506a'; x.strokeStyle = '#8f2036'; x.lineWidth = 6; x.lineJoin = 'round'; x.beginPath(); x.moveTo(56, 96); x.bezierCurveTo(4, 62, 10, 18, 36, 18); x.bezierCurveTo(48, 18, 56, 28, 56, 36); x.bezierCurveTo(56, 28, 64, 18, 76, 18); x.bezierCurveTo(102, 18, 108, 62, 56, 96); x.fill(); x.stroke();
  icones[CARESSER] = c.toDataURL(); icones[NOURRIR] = icones[ID.foin]; icones[TRAIRE] = icones[ID.seauLait]; icones[TONDRE] = icones[ID.laine];
  for (const [k, src] of [['coeur', icones[CARESSER]], ['foin', icones[ID.foin]], ['lait', icones[ID.seauLait]], ['laine', icones[ID.laine]]]) {
    const d = document.createElement('canvas'); d.width = d.height = 96; const q = d.getContext('2d'), t = new THREE.CanvasTexture(d), i = new Image(); q.beginPath(); q.arc(48, 48, 43, 0, 7); q.fillStyle = '#fff8e4'; q.fill(); q.lineWidth = 6; q.strokeStyle = '#8a4a3a'; q.stroke(); i.onload = () => { q.drawImage(i, 16, 16, 64, 64); t.needsUpdate = true; }; i.src = src; t.encoding = THREE.sRGBEncoding; signes[k] = new THREE.SpriteMaterial({ map: t, fog: false });
  }
}

/* ---------- où elles peuvent aller ---------- */
const libreB = (x, y, z) => { if (!dedans(x, y, z)) return false; const t = M[idx(x, y, z)]; return !t || !!passe[t] && t !== ID.portillon && t !== ID.porte && t !== ID.suiteP; };
const deboutB = (x, y, z) => libreB(x, y, z) && libreB(x, y + 1, z) && porteur(x, y - 1, z) && lire(x, y - 1, z) !== ID.lave && !plante(x, y, z), caseB = b => [Math.floor(b.p.x), Math.floor(b.p.y + .3), Math.floor(b.p.z)];
/* de proche en proche : le chemin vers la première case qui convient, ou toutes les cases atteintes si « test » est vide */
function cheminB(b, test, max) {
  const o = [caseB(b)], de = new Map([[idx(...o[0]), -1]]);
  for (let k = 0; k < o.length && k < max; k++) {
    const [x, y, z] = o[k]; if (test && test(x, y, z)) { const c = []; for (let j = k; j > 0; j = de.get(idx(...o[j]))) c.push(o[j]); return c.reverse(); }
    for (const [a, c] of VERS) for (const h of [0, 1, -1]) { const u = x + a, v = y + h, w = z + c; if (!deboutB(u, v, w) || h > 0 && !libreB(x, y + 2, z) || h < 0 && !libreB(u, y + 1, w)) continue; const j = idx(u, v, w); if (!de.has(j)) { de.set(j, k); o.push([u, v, w]); } break; }
  }
  return test ? null : o;
}

/* ---------- naître, partir ---------- */
function creerBete(sorte, x, y, z, o = {}) {
  const S = BETES[sorte], G = geosB[sorte], g = new THREE.Group(), corps = new THREE.Group(), mat = matiereB(), m = new THREE.Mesh(G.corps, mat); corps.add(m); g.add(corps);
  const pattes = G.ou.map(([a, h, c]) => { const q = new THREE.Mesh(G.patte, mat); q.position.set(a, h, c); g.add(q); return q; }), ombreB = heros.getObjectByName('ombre').clone(), signe = new THREE.Sprite(signes.coeur); ombreB.scale.setScalar(S.rond); g.add(ombreB); signe.scale.setScalar(.42); signe.visible = false; g.add(signe); scene.add(g);
  const b = { sorte, S, g, corps, m, mat, pattes, signe, p: V(x + .5, y, z + .5), face: Math.random() * 6.28, chemin: [], k: 0, de: null, pas: 0, t: 1 + Math.random() * 4, ami: false, ventre: 1, prod: 0, age: 1, repos: 0, amour: 0, mange: 0, coeur: 0, saut: 0, arret: 0, phase: Math.random() * 9, nu: false, ...(sorte === 'mouton' ? { prod: 1 } : {}), ...o }; betes.push(b); if (b.nu) m.geometry = G.nu; g.position.copy(b.p); return b;
}
function oterBete(b) { scene.remove(b.g); b.mat.dispose(); betes.splice(betes.indexOf(b), 1); if (bete === b) bete = null; }
function viderBetes() { while (betes.length) oterBete(betes[0]); while (trouvailles.length) oterTrouvaille(trouvailles[0]); for (const a of auges.values()) scene.remove(a.m); auges.clear(); bete = null; }
/* quelques bêtes sauvages par petits groupes, dans l'herbe, à l'écart du départ */
function placerBetes() {
  const R = hasard(graineIle + 5); for (const tour of [0, 1]) for (const sorte in BETES) for (let essai = 0, n = 0; essai < 400 && !n; essai++) {
    const a = R() * 6.28, d = tour ? 40 + R() * 45 : 9 + R() * (essai < 200 ? 14 : 30), x = Math.floor(depart.x + Math.cos(a) * d), z = Math.floor(depart.z + Math.sin(a) * d); if (!dedans(x, 1, z)) continue; let y = H - 2; while (y > 0 && !lire(x, y, z)) y--; if (lire(x, y, z) !== ID.herbe || !deboutB(x, y + 1, z) || betes.some(b => Math.hypot(b.p.x - x, b.p.z - z) < 7)) continue;
    const l = cheminB({ p: V(x + .5, y + 1, z + .5) }, null, 40).filter(([u, v, w]) => lire(u, v - 1, w) === ID.herbe); if (l.length < 12) continue; for (; n < (tour ? 2 : BETES[sorte].combien); n++) { const [c] = l.splice(Math.floor(R() * l.length), 1); creerBete(sorte, ...c, { ventre: .4 }); }
  }
}

/* ---------- vivre ---------- */
const loinB = b => Math.hypot(J.p.x - b.p.x, J.p.z - b.p.z) + Math.max(0, Math.abs(J.p.y - b.p.y) - 1), adulte = b => b.age >= 1, pretLait = b => b.sorte === 'vache' && b.ami && b.prod >= 1, pretLaine = b => b.sorte === 'mouton' && b.ami && adulte(b) && !b.nu;
const tondre = (b, nu) => { b.nu = nu; b.m.geometry = nu ? geosB.mouton.nu : geosB.mouton.corps; };
const aCoteAuge = (x, y, z) => VERS.map(([a, c]) => [x + a, y, z + c]).find(([u, v, w]) => { const a = auges.get(idx(u, v, w)); return a && a.n > 0; });
function crier(b, fort = .12) { if (loinB(b) > 12) return; const [a, c] = b.S.cri, k = adulte(b) ? 1 : 1.6; tinter(a * k, 0, .22, fort); tinter(c * k, .12, .28, fort); }
function nourrir(b) { const neuf = !b.ami; b.ami = true; b.ventre = 1; b.mange = 1.6; b.coeur = 2.6; crier(b); return neuf; }
function decider(b) {
  const suit = choix === ID.foin && etat === 'jeu' && loinB(b) < 7; if (nuitVoulue && !suit) { b.t = 3; return; }
  if (suit) { const c = loinB(b) > 1.7 && cheminB(b, (x, y, z) => Math.abs(y - J.p.y) < 1.6 && Math.hypot(x + .5 - J.p.x, z + .5 - J.p.z) < 1.5, 260); b.chemin = c ? c.slice(0, 2) : []; b.vite = 2; b.t = c ? 0 : .5; b.face = Math.atan2(J.p.x - b.p.x, J.p.z - b.p.z); return; } b.vite = 1;
  if (b.ventre < .6 && [...auges.values()].some(a => a.n > 0)) {
    const ici2 = aCoteAuge(...caseB(b)); if (ici2) { const a = auges.get(idx(...ici2)); a.n--; montrerAuge(...ici2); b.face = Math.atan2(ici2[0] + .5 - b.p.x, ici2[2] + .5 - b.p.z); if (nourrir(b) && loinB(b) < 16) dire(`${b.S.nom} apprivoisé${b.S.e} !`, 2.2); eclats(ici2[0], ici2[1] + .3, ici2[2], ID.foin, 4, .4); b.t = 2.2; return; }
    const c = cheminB(b, (x, y, z) => !!aCoteAuge(x, y, z), 420); if (c) { b.chemin = c; b.t = 0; return; }
  }
  const l = cheminB(b, null, 26), c = l[Math.floor(Math.random() * l.length)]; b.t = 1.5 + Math.random() * 5; if (c && Math.random() < .75) b.chemin = cheminB(b, (x, y, z) => x === c[0] && y === c[1] && z === c[2], 60) || [];
}
function replacerB(b) { const [x, y, z] = caseB(b); let c = null, bd = 1e9; for (let j = -6; j <= 4; j++) for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) { const d = Math.hypot(i, j * .6, k); if (d < bd && deboutB(x + i, y + j, z + k)) { bd = d; c = [x + i, y + j, z + k]; } } if (!c) { oterBete(b); return false; } b.p.set(c[0] + .5, c[1], c[2] + .5); b.chemin = []; b.k = 0; return true; }
function avancerB(b, dt) {
  const w = b.chemin[0]; if (b.k === 0) { if (!deboutB(...w)) { b.chemin = []; b.t = .4; return 0; } b.de = b.p.clone(); } const d = b.de, n = Math.hypot(w[0] + .5 - d.x, w[2] + .5 - d.z) || 1, pas = dt * b.S.v * (b.vite || 1); b.k = Math.min(1, b.k + pas / n); const k = b.k, h = w[1] - d.y, q = h > 0 ? borne(k / .55, 0, 1) : borne((k - .45) / .4, 0, 1);
  b.p.set(d.x + (w[0] + .5 - d.x) * k, d.y + h * q * (2 - q) + (h > .5 ? Math.sin(q * Math.PI) * .12 : 0), d.z + (w[2] + .5 - d.z) * k); b.face = Math.atan2(w[0] + .5 - d.x, w[2] + .5 - d.z); if (k >= 1) { b.chemin.shift(); b.k = 0; } return pas;
}
function vieillirB(b, s, faim = 1) {
  const mange = b.ventre > 0; b.ventre = Math.max(0, b.ventre - s / FAIM_B * faim); b.repos = Math.max(0, b.repos - s); if (!b.ami || !mange) return; if (!adulte(b)) { b.age = Math.min(1, b.age + s / GRANDIR); return; }
  b.prod += s / b.S.tous; if (b.prod < 1) return; b.prod = 1; if (b.nu) { tondre(b, false); b.saut = 1; } const t = b.S.donne && ID[b.S.donne]; if (t && trouvailles.filter(q => q.t === t && !q.sauvage && q.p.distanceTo(b.p) < 14).reduce((n, q) => n + q.n, 0) < 6) { b.prod = 0; poserParTerre(t, 1, b.p); if (loinB(b) < 12) { crier(b, .08); bruitage(1300, .06, .2); } }
}
function vieillirBetes(s) { for (const b of betes) vieillirB(b, s, .3); }   // la nuit au lit : elles dorment aussi, et ont moins faim
/* deux adultes bien nourris, côte à côte assez longtemps */
function amours(dt) {
  if ((amourT -= dt) > 0) return; amourT = 2; for (const a of betes) { const ok = b => b.ami && adulte(b) && b.ventre > .35 && !b.repos, c = ok(a) && betes.filter(b => b.ami && b.sorte === a.sorte).length < TROUPEAU && betes.find(b => b !== a && b.sorte === a.sorte && ok(b) && b.p.distanceTo(a.p) < 6); if (!c) { a.amour = 0; continue; }
    if ((a.amour += 2) < AMOUR) { if (a.amour > AMOUR - 8) a.coeur = c.coeur = 2.2; continue; } a.amour = c.amour = 0; a.repos = c.repos = REPOS_B; const [x, y, z] = caseB(a), n = creerBete(a.sorte, x, y, z, { ami: true, age: 0, coeur: 3, saut: 1 }); a.coeur = c.coeur = 3; crier(n); if (loinB(n) < 25) { dire(`Un${a.S.e} petit${a.S.e} ${a.S.nom.toLowerCase()} est né${a.S.e} !`, 3); [659, 784, 988].forEach((f, i) => tinter(f, i * .1, .3)); } return; }
}
function majBete(b, dt) {
  if (!b.ami && !b.k && loinB(b) > 45) { b.g.visible = false; return; }   // une bête sauvage loin du héros attend
  vieillirB(b, dt); b.coeur = Math.max(0, b.coeur - dt); b.mange = Math.max(0, b.mange - dt); b.saut = Math.max(0, b.saut - dt * 2.4); b.arret = Math.max(0, b.arret - dt); b.pas += dt; let fait = 0;
  if (!b.k && !deboutB(...caseB(b)) && !replacerB(b)) return;
  if (b.k || b.chemin.length && !b.arret) fait = avancerB(b, dt); else if (b.arret) b.face = Math.atan2(J.p.x - b.p.x, J.p.z - b.p.z); else if ((b.t -= dt) <= 0) decider(b);
  /* les pattes avancent de la distance parcourue : elles ne glissent pas */
  const G = geosB[b.sorte], t = uT.value, k = .52 + .48 * b.age, l = G.ou.length ? G.ou[0][1] * k : .16 * k; b.phase += fait / (2 * l * Math.sin(.55)) * Math.PI; b.elan = (b.elan || 0) + ((fait ? 1 : 0) - (b.elan || 0)) * (1 - Math.exp(-dt * 10)); b.pattes.forEach((q, i) => { q.rotation.x = Math.sin(b.phase + (G.ou[i][0] * G.ou[i][2] > 0 ? 0 : Math.PI)) * .55 * b.elan; });
  const dort = nuitVoulue && !fait && !b.arret && choix !== ID.foin; b.couche = (b.couche || 0) + ((dort ? 1 : 0) - (b.couche || 0)) * (1 - Math.exp(-dt * 3)); const bas = G.ou.length ? G.ou[0][1] * .62 * b.couche : .05 * b.couche; b.pattes.forEach((q, i) => { q.position.y = G.ou[i][1] - bas; q.scale.y = 1 - .62 * b.couche; });
  const poule = !G.ou.length, broute = b.mange > 0 ? .5 + .5 * Math.sin(t * 13) : 0; b.corps.position.y = -bas + Math.abs(Math.sin(b.phase)) * (poule ? .07 : .025) * b.elan; b.corps.rotation.set(b.mange > 0 ? .16 + .12 * broute : poule && !fait && Math.sin(t * .8 + b.phase) > .75 ? .35 * Math.abs(Math.sin(t * 7)) : 0, 0, Math.sin(b.phase) * (poule ? .1 : .035) * b.elan); b.corps.scale.set(1, 1 + .018 * Math.sin(t * 2.2 + b.phase), 1);
  b.g.position.copy(b.p); b.g.position.y += Math.sin(b.saut * Math.PI) * .28; b.g.scale.setScalar(k); b.g.rotation.y += Math.atan2(Math.sin(b.face - b.g.rotation.y), Math.cos(b.face - b.g.rotation.y)) * (1 - Math.exp(-dt * 8)); const d = loinB(b); b.g.visible = etat !== 'titre' && b.p.y < coupe && d < 60;
  const c = [Math.floor(b.p.x), Math.floor(b.p.y + .5), Math.floor(b.p.z)]; if (dedans(...c)) { const i = idx(...c), n = Math.min(1.1, courbe(ciel[i] / 15) * (1 - nuit * .7) + Math.pow(feu[i] / 15, 1.4) * .8 + .06); b.mat.color.setRGB(n, n * .98, n * .96); }
  const s = plan || d > 13 ? null : b.coeur ? 'coeur' : pretLait(b) ? 'lait' : pretLaine(b) ? 'laine' : b.ami && b.ventre < .2 && !dort ? 'foin' : null; b.signe.visible = !!s; if (s) { b.signe.material = signes[s]; b.signe.position.y = (b.S.haut + .05 * Math.sin(t * 3)) ; b.signe.scale.setScalar(.42 / k); }
}
function majBetes(dt) { for (const b of [...betes]) majBete(b, dt); if (dt) { amours(dt); majTrouvailles(dt); } for (const [i, a] of auges) a.m.visible = a.n > 0 && Math.floor(i / COL) < coupe; }

/* ---------- s'occuper d'elles : la même touche que pour parler ---------- */
const choisirB = f => { let c = null, bd = 1e9; for (const b of betes) { const d = loinB(b); if (d < bd && d < 5 && b.g.visible && f(b, d)) { c = b; bd = d; } } bete = c; return !!c; };
const beteDevant = () => choisirB((b, d) => { const a = Math.atan2(b.p.x - J.p.x, b.p.z - J.p.z) - J.face, e = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); return choix && choix !== ID.foin && choix !== ID.seau ? d < 1.3 && e < .45 : d < 1.9 && e < .8; });
const beteSous = (sx, sy) => choisirB(b => {
  const c = V(b.p.x, b.p.y + b.S.haut * .42, b.p.z), q = c.clone().project(cam), h = V(b.p.x, b.p.y + b.S.haut * .85, b.p.z).project(cam); if (q.z > 1 || Math.hypot((q.x + 1) / 2 * innerWidth - sx, (1 - q.y) / 2 * innerHeight - sy) > Math.max(16, Math.abs(h.y - q.y) / 2 * innerHeight * 1.15)) return false;
  const o = cam.position, n = Math.ceil(o.distanceTo(c) / .2); for (let i = 1; i < n - 2; i++) { const u = o.clone().lerp(c, i / n); if (solide(u.x, u.y, u.z)) return false; } return true; });
const actionB = b => pretLait(b) && nombre(ID.seau) ? TRAIRE : pretLaine(b) ? TONDRE : nombre(ID.foin) && (!b.ami || b.ventre < .5) ? NOURRIR : CARESSER;
/* ce qu'elle a : une phrase quand on la caresse */
function etatB(b) {
  const Il = maj(b.S.il); if (!b.ami) return `${b.S.nom} sauvage : offre-lui du foin pour l’apprivoiser`; if (pretLait(b)) return 'Elle a du lait : il te faut un seau vide'; if (!b.ventre || b.ventre < .2) return `${Il} a faim : remplis l’auge de foin, de blé ou de légumes`;
  if (!adulte(b)) return `${Il} sera grand${b.S.e} dans ${Math.ceil((1 - b.age) * GRANDIR)} s`; return `${Il} est content${b.S.e}. ${{ vache: 'Du lait', cochon: 'Un champignon', poule: 'Un œuf', mouton: 'Sa laine repousse' }[b.sorte]} dans ${Math.ceil((1 - b.prod) * b.S.tous)} s`;
}
function soigner() {
  const b = bete; if (!b) return; const a = actionB(b); b.arret = 2; b.saut = 1; J.face = Math.atan2(b.p.x - J.p.x, b.p.z - J.p.z); if (frappe <= 0) frappe = .5; vibrer(10);
  if (a === TRAIRE) { const p = ou(ID.seau); b.prod = 0; retirer(ID.seau); ajouter(ID.seauLait, 1, p); if (choix === ID.seau && !nombre(ID.seau)) choix = ID.seauLait; b.coeur = 2; tenir(); barre(); [0, .16, .32].forEach(s => setTimeout(() => bruitage(1900, .1, .25), s * 1000)); return dire('+ 1 seau de lait', 1.8); }
  if (a === TONDRE) { tondre(b, true); b.prod = 0; b.coeur = 2; crier(b); ajouter(ID.laine, LAINES); barre(); [0, .13, .26].forEach(s => setTimeout(() => bruitage(3200, .06, .22), s * 1000)); for (let i = 0; i < 3; i++) eclats(b.p.x - .5, b.p.y + .3 + i * .2, b.p.z - .5, ID.neige, 5, .8); return dire(`+ ${LAINES} laines`, 1.8); }
  if (a === NOURRIR) { retirer(ID.foin); const neuf = nourrir(b); barre(); eclats(b.p.x - .5, b.p.y + .4, b.p.z - .5, ID.foin, 6, .5); if (neuf) [659, 784, 988].forEach((f, i) => tinter(f, i * .1, .3)); return dire(neuf ? `${b.S.nom} apprivoisé${b.S.e} ! Tiens du foin en main pour l’emmener` : 'Miam !', neuf ? 3 : 1.2); }
  if (b.ami) b.coeur = 1.8; crier(b); dire(etatB(b), 2.6);
}
const surBete = (x, y, z) => betes.find(({ p }) => Math.abs(p.x - x - .5) < .75 && Math.abs(p.z - z - .5) < .75 && y + 1 > p.y + .1 && y < p.y + .9);

/* ---------- l'auge ---------- */
const vivres = () => nombre(ID.foin) ? ID.foin : nombre(ID.ble) ? ID.ble : LEGUMES.map(l => l.id).filter(nombre).sort((a, b) => nombre(b) - nombre(a))[0] || 0, augeA = c => auges.get(idx(c.x, c.y, c.z)) || { n: 0 };
const augePrete = c => c.t === ID.auge && augeA(c).n < AUGE && !!vivres();
function montrerAuge(x, y, z) { const i = idx(x, y, z), a = auges.get(i); if (!a) return; if (!a.m) { a.m = new THREE.Mesh(geoBloc(ID.foin), matP); a.m.rotation.y = (tours.get(i) || 0) * QUART; scene.add(a.m); } a.m.scale.set(.74, .12 + .3 * a.n / AUGE, .36); a.m.position.set(x + .5, y + .24 + a.m.scale.y * .5, z + .5); }
function remplirAuge(c) {
  const i = idx(c.x, c.y, c.z), t = vivres(); if (!auges.has(i)) auges.set(i, { n: 0 }); const a = auges.get(i), n = t === ID.foin ? 1 : Math.min(nombre(t), 4, AUGE - a.n); retirer(t, n); a.n = Math.min(AUGE, a.n + (t === ID.foin ? FOIN : n)); montrerAuge(c.x, c.y, c.z); tourner(c); if (choix && !nombre(choix)) choix = 0; tenir(); barre();
  bruitage(500, .15, .4); vibrer(12); eclats(c.x, c.y + .3, c.z, ID.foin, 6, .5); dire(`Auge : ${a.n} repas sur ${AUGE}`, 1.6);
}
/* appelé par « mettre » : l'auge enlevée rend son foin */
function augeChangee(x, y, z, t) { const i = idx(x, y, z), a = auges.get(i); if (!a || t === ID.auge) return; scene.remove(a.m); auges.delete(i); if (a.n >= FOIN) ajouter(ID.foin, Math.floor(a.n / FOIN)); }

/* ---------- le seau : puiser, arroser ---------- */
const estSeau = t => t === ID.seau || t === ID.seauEau;
/* la case d'eau la plus proche devant le héros, ou au-dessus du fond visé */
function eauVers(c) { if (c) for (let j = c.y + 1; j >= c.y - 1; j--) if (lire(c.x, j, c.z) === 1) return { x: c.x, y: j, z: c.z, t: 1 }; const [a, z] = devant(); for (let j = pieds(); j > pieds() - 4; j--) { const t = lire(a, j, z); if (t === 1) return { x: a, y: j, z, t: 1 }; if (t > 1) return null; } return null; }
function changerSeau(de, vers) { const p = ou(de); retirer(de); ajouter(vers, 1, p); const q = ou(vers); if (q && q.z === 'poche' && p.z === 'rang') { poche[q.i] = rang[p.i]; rang[p.i] = vers; } choix = vers; tenir(); barre(); }
/* un seau remplit un trou de TROU cases au plus : les cases vides qui se touchent, avec un fond, entourées de blocs pleins ou d'eau ; null si ça s'échapperait */
const TROU = 12;
function trouSur(x, y, z) {
  if (!dedans(x, y, z) || lire(x, y, z)) return null; const l = [[x, z]], vus = new Set([idx(x, y, z)]);
  for (let q = 0; q < l.length; q++) { const [a, b] = l[q], f = lire(a, y - 1, b); if (!opaque[f] && f !== 1 || estLabour(f)) return null;
    for (const [u, v] of VERS) { const i = a + u, k = b + v; if (!dedans(i, y, k)) return null; const j = idx(i, y, k), t = M[j]; if (vus.has(j) || t === 1 || opaque[t]) continue; if (t || l.length >= TROU) return null; vus.add(j); l.push([i, k]); } }
  return l;
}
function remplirTrou(l, c) {
  const y = c.y + 1; for (const [x, z] of l) { mettre(x, y, z, 1, false); eauN[idx(x, y, z)] = 8; coule.add(idx(x, y, z)); eclats(x, y + .6, z, ID.fauteuil, 4, .6); } for (const [x, z] of l) { eclairer(x, z); refaire(x, z); }
  tHumide = 0; tourner({ ...c, y }); changerSeau(ID.seauEau, ID.seau); [520, 420, 330].forEach((f, i) => setTimeout(() => bruitage(f, .2, .35), i * 90)); vibrer(16); dire(`Trou rempli : la terre retournée reste humide à ${EAU} cases autour`, 2.4); return true;
}
function seauSur(c, muet) {
  if (c && sacree(c.x, c.y, c.z)) { if (!muet) dire('Pas dans le temple', 1.4); return false; }
  const non = t => { if (!muet) dire(t, 1.8); return false; }, eau = c && c.t === 1 ? c : eauVers(c);
  if (choix === ID.seau) { if (!eau) return non('Va au bord de l’eau pour le remplir, ou vers une vache qui a du lait'); tourner(eau); changerSeau(ID.seau, ID.seauEau); eclats(eau.x, eau.y + .7, eau.z, ID.fauteuil, 8, .6); bruitage(800, .3, .4); vibrer(12); dire('Seau rempli : arrose le potager, ou vide-le dans un trou', 2.2); return true; }
  if (c && c.t > 1 && !estLabour(c.t)) { let y = c.y + 1; while (lire(c.x, y, c.z) === 1) y++; const t = trouSur(c.x, y, c.z); if (t) return remplirTrou(t, { ...c, y: y - 1 }); }   // un trou profond se remplit étage par étage
  const l = []; if (c && c.t !== 1) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (estLabour(lire(c.x + a, c.y, c.z + b))) l.push([c.x + a, c.z + b]); if (!l.length) return non(c && lire(c.x, c.y + 1, c.z) === 1 ? 'Il y a déjà de l’eau ici' : 'Creuse un trou et vide le seau dedans, ou arrose la terre retournée');
  for (const [x, z] of l) { const i = idx(x, c.y, z); arrosees.set(i, ARROSE); M[i] = ID.mouille; salir(x, z); eclats(x, c.y + 1, z, ID.fauteuil, 3, .5); } tourner(c); changerSeau(ID.seauEau, ID.seau); bruitage(1100, .4, .35); vibrer(12); dire(`${l.length} case${l.length > 1 ? 's' : ''} arrosée${l.length > 1 ? 's' : ''}`, 1.5); return true;
}

/* ---------- les objets par terre : œufs, champignons, et ce qui ne tient plus dans le sac ---------- */
function poserParTerre(t, n, p) {
  const q = trouvailles.find(q => q.t === t && q.p.distanceTo(p) < 1.2); if (q) { q.n += n; return; } const g = geos[t] || geoBloc(t); if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox.getSize(V()), m = new THREE.Mesh(g, matP), k = (t === ID.oeuf ? .22 : .34) / Math.max(b.x, b.y, b.z); m.scale.setScalar(k); scene.add(m); trouvailles.push({ t, n, m, age: 0, p: V(p.x + (Math.random() - .5) * .4, p.y, p.z + (Math.random() - .5) * .4) });
}
function oterTrouvaille(q) { scene.remove(q.m); trouvailles.splice(trouvailles.indexOf(q), 1); }
function majTrouvailles(dt) {
  pleinT -= dt; for (const q of [...trouvailles]) {
    q.age += dt; if (q.p.y > 1 && !solide(q.p.x, q.p.y - .05, q.p.z)) q.p.y = Math.max(q.p.y - dt * 5, 1); q.m.position.set(q.p.x, q.p.y + .24 + .05 * Math.sin(uT.value * 2.5 + q.p.x), q.p.z); q.m.rotation.y = uT.value * 1.2; q.m.visible = q.p.y < coupe && Math.hypot(J.p.x - q.p.x, J.p.z - q.p.z) < 45;
    if (etat !== 'jeu' || q.age < 1.2 || Math.hypot(J.p.x - q.p.x, J.p.z - q.p.z) > .95 || Math.abs(J.p.y - q.p.y) > 1.4) continue; if (!aPlace(q.t)) { if (pleinT <= 0) { pleinT = 4; dire('Sac plein : range dans un coffre, ou fabrique un plus grand sac', 2.5); } continue; }
    oterTrouvaille(q); ajouter(q.t, q.n); barre(); bruitage(1300, .07, .3); vibrer(8); dire(`+ ${q.n} ${B[q.t].nom.toLowerCase()}`, 1.3);
  }
}
