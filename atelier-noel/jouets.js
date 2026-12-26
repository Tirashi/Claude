/* Les 96 sortes de jouets (4 pièces x 4 rayons x 6) : modèles Kenney (modeles.js, modeles2.js) et sept jouets faits maison (modeles-maison.js). */
'use strict';
const lin = h => new THREE.Color(h).convertSRGBToLinear();
/* réunit des pièces [géométrie, couleur, x, y, z, rx, ry, rz] en une seule géométrie colorée */
function fusion(pieces) {
  const P = [], N = [], C = [];
  for (const [g0, coul, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of pieces) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, k = coul == null ? null : lin(coul);
    for (let i = 0; i < p.count; i++) {
      P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i));
      if (k) C.push(k.r, k.g, k.b); else C.push(c.getX(i), c.getY(i), c.getZ(i));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}
const octets = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
const SRGB = Float32Array.from({ length: 256 }, (_, i) => (i /= 255, i <= .04045 ? i / 12.92 : ((i + .055) / 1.055) ** 2.4));
const cacheGeo = {};
function modele(nom) {
  if (cacheGeo[nom]) return cacheGeo[nom];
  const m = MODELES[nom], p = new Uint16Array(octets(m.p)), n = new Int8Array(octets(m.n)), c = new Uint8Array(octets(m.c)), i = new Uint16Array(octets(m.i));
  const P = new Float32Array(p.length), N = new Float32Array(n.length), C = new Float32Array(c.length);
  for (let k = 0; k < p.length; k++) { const a = k % 3; P[k] = m.mn[a] + p[k] / 65535 * (m.mx[a] - m.mn[a]); N[k] = n[k] / 127; C[k] = SRGB[c[k]]; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(i, 1));
  return cacheGeo[nom] = g;
}
const sph = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), cyl = (a, b, h, s = 18) => new THREE.CylinderGeometry(a, b, h, s), bte = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const oval = (r, sx, sy, sz) => sph(r).scale(sx, sy, sz);
/* une pièce : couleurs du soubassement, des murs et du tapis ; déco du coin */
const SALLES = [
  { n: "L'atelier", bas: '#2c5f4c', mur: '#94694a', tapis: ['#a92d25', '#1f5f48'] },
  { n: 'La cuisine', bas: '#a8443a', mur: '#a98a63', tapis: ['#d98a2b', '#8f2f2b'] },
  { n: 'Le port', bas: '#2b4f74', mur: '#7f6a58', tapis: ['#24507d', '#b98a3a'] },
  { n: 'Le garage', bas: '#5b4a78', mur: '#8a6a58', tapis: ['#5d4690', '#2f7a78'] },
];
const RAYONS = [['Peluches', '#c9506b'], ['Roulettes', '#2f74b5'], ['Éveil', '#d98a1f'], ['Noël', '#2c8a57'], ['Fruits', '#d8553f'], ['Légumes', '#4d8f3a'], ['Repas', '#c98a1e'], ['Goûter', '#c2588f'],
  ['Bateaux', '#2b74a8'], ['Château', '#75787f'], ['Pirates', '#8a3a34'], ['Espace', '#5a52a0'], ['Secours et chantier', '#cf4a35'], ['Trains', '#3c7f8c'], ['Figurines', '#7b8a35'], ['Maison de poupée', '#b5628f']].map(([n, c]) => ({ n, c }));
const Q = Math.PI / 2;
/* id, nom, pluriel, modèle, allure quand il est remonté, r (quarts de tour pour se présenter sur l'étagère, face vers +z), av (cap de l'avant après cette rotation) */
const SORTES = [
  ['lapin', 'Lapin', 'lapins', 'animal-bunny', 'saut'], ['chat', 'Chat', 'chats', 'animal-cat', 'saut'], ['elephant', 'Éléphant', 'éléphants', 'animal-elephant', 'saut'], ['lion', 'Lion', 'lions', 'animal-lion', 'saut'], ['cochon', 'Cochon', 'cochons', 'animal-pig', 'saut'], ['ours', 'Ours', 'ours', '', 'saut'],
  ['course', 'Voiture de course', 'voitures de course', 'vehicle-racer', 'roule', 1, -1], ['monstre', 'Gros pneus', 'gros pneus', 'vehicle-monster-truck', 'roule', 1, -1], ['ancienne', 'Bolide ancien', 'bolides anciens', 'vehicle-vintage-racer', 'roule', 1, -1], ['camion', 'Camion', 'camions', 'vehicle-truck', 'roule', 1, -1], ['loco', 'Locomotive de Noël', 'locomotives de Noël', 'train-locomotive', 'roule', 0, 1], ['wagon', 'Wagon', 'wagons', 'train-wagon', 'roule', 0, 1],
  ['ballon', 'Ballon', 'ballons', '', 'boule'], ['cubes', 'Cubes', 'cubes', '', 'marche'], ['tambour', 'Tambour', 'tambours', '', 'marche'], ['canard', 'Canard', 'canards', '', 'marche'], ['toupie', 'Toupie', 'toupies', '', 'tourne'], ['robot', 'Robot', 'robots', '', 'marche'],
  ['casse', 'Casse-noisette', 'casse-noisettes', 'nutcracker', 'marche'], ['epice', "Pain d'épice", "pains d'épice", 'gingerbread-man', 'marche'], ['neige', 'Bonhomme de neige', 'bonshommes de neige', 'snowman-hat', 'marche'], ['renne', 'Renne', 'rennes', 'reindeer', 'saut'], ['sucre', "Sucre d'orge", "sucres d'orge", 'candy-cane-red', 'saut'], ['luge', 'Luge', 'luges', 'sled', 'roule', 1, 1],
  // la cuisine
  ['pomme', 'Pomme', 'pommes', 'apple', 'boule'], ['banane', 'Banane', 'bananes', 'banana', 'saut'], ['fraise', 'Fraise', 'fraises', 'strawberry', 'saut'], ['ananas', 'Ananas', 'ananas', 'pineapple', 'marche'], ['pasteque', 'Pastèque', 'pastèques', 'watermelon', 'saut'], ['raisin', 'Raisin', 'raisins', 'grapes', 'saut'],
  ['carotte', 'Carotte', 'carottes', 'carrot', 'saut'], ['mais', 'Maïs', 'maïs', 'corn', 'saut'], ['aubergine', 'Aubergine', 'aubergines', 'eggplant', 'saut'], ['brocoli', 'Brocoli', 'brocolis', 'broccoli', 'marche'], ['champignon', 'Champignon', 'champignons', 'mushroom', 'marche'], ['tomate', 'Tomate', 'tomates', 'tomato', 'saut'],
  ['burger', 'Hamburger', 'hamburgers', 'burger', 'saut'], ['pizza', 'Pizza', 'pizzas', 'pizza', 'tourne'], ['hotdog', 'Hot-dog', 'hot-dogs', 'hot-dog', 'saut'], ['frites', 'Frites', 'frites', 'fries', 'marche'], ['taco', 'Taco', 'tacos', 'taco', 'saut'], ['dinde', 'Dinde', 'dindes', 'turkey', 'marche'],
  ['gateau', "Gâteau d'anniversaire", "gâteaux d'anniversaire", 'cake-birthday', 'tourne'], ['donut', 'Donut', 'donuts', 'donut-sprinkles', 'tourne'], ['glace', 'Glace', 'glaces', 'ice-cream', 'saut'], ['cupcake', 'Cupcake', 'cupcakes', 'cupcake', 'marche'], ['sucette', 'Sucette', 'sucettes', 'lollypop', 'saut'], ['croissant', 'Croissant', 'croissants', 'croissant', 'saut'],
  // le port
  ['pirate', 'Bateau pirate', 'bateaux pirates', 'ship-pirate-medium', 'roule', 1, 1], ['paquebot', 'Paquebot', 'paquebots', 'ship-ocean-liner-small', 'roule', 1, 1], ['voilier', 'Voilier', 'voiliers', 'boat-sail-a', 'roule', 1, 1], ['remorqueur', 'Remorqueur', 'remorqueurs', 'boat-tug-a', 'roule', 1, 1], ['vedette', 'Vedette', 'vedettes', 'boat-speed-a', 'roule', 1, 1], ['barque', 'Barque', 'barques', 'boat-row-small', 'roule', 1, 1],
  ['catapulte', 'Catapulte', 'catapultes', 'siege-catapult', 'roule', 1, 1], ['baliste', 'Baliste', 'balistes', 'siege-ballista', 'roule', 1, 1], ['belier', 'Bélier', 'béliers', 'siege-ram', 'roule', 1, 1], ['trebuchet', 'Trébuchet', 'trébuchets', 'siege-trebuchet', 'roule', 1, 1], ['tour', 'Tour de siège', 'tours de siège', 'siege-tower', 'roule', 0, 0], ['canon', 'Canon', 'canons', 'cannon-mobile', 'roule', 1, 1],
  ['coffre', 'Coffre au trésor', 'coffres au trésor', 'chest', 'saut'], ['tonneau', 'Tonneau', 'tonneaux', 'barrel', 'saut'], ['drapeau', 'Drapeau pirate', 'drapeaux pirates', 'flag-pirate', 'saut'], ['palmier', 'Palmier', 'palmiers', 'palm-bend', 'saut'], ['pelle', 'Pelle', 'pelles', 'tool-shovel', 'saut'], ['squelette', 'Squelette', 'squelettes', 'character-skeleton', 'marche'],
  ['alien', 'Extraterrestre', 'extraterrestres', 'character-alien', 'marche'], ['meteorite', 'Météorite', 'météorites', 'meteorFull', 'saut'], ['navette', 'Vaisseau', 'vaisseaux', 'spaceCraft1', 'roule', 2, 0], ['chasseur', 'Chasseur spatial', 'chasseurs spatiaux', 'spaceCraft3', 'roule', 2, 0], ['droide', 'Droïde', 'droïdes', 'robot', 'marche', 2, 0], ['antenne', 'Antenne', 'antennes', 'satelliteDish', 'tourne', 2, 0],
  // le garage
  ['ambulance', 'Ambulance', 'ambulances', 'ambulance', 'roule', 1, 1], ['pompiers', 'Camion de pompiers', 'camions de pompiers', 'firetruck', 'roule', 1, 1], ['police', 'Voiture de police', 'voitures de police', 'police', 'roule', 1, 1], ['taxi', 'Taxi', 'taxis', 'taxi', 'roule', 1, 1], ['tracteur', 'Tracteur', 'tracteurs', 'tractor', 'roule', 1, 1], ['poubelles', 'Camion-poubelle', 'camions-poubelles', 'garbage-truck', 'roule', 1, 1],
  ['vapeur', 'Train à vapeur', 'trains à vapeur', 'train-locomotive-a', 'roule', 1, 1], ['rapide', 'Train rapide', 'trains rapides', 'train-electric-bullet-a', 'roule', 1, 1], ['metro', 'Métro', 'métros', 'train-electric-subway-a', 'roule', 1, 1], ['tram', 'Tramway', 'tramways', 'train-tram-classic', 'roule', 1, 1], ['diesel', 'Motrice diesel', 'motrices diesel', 'train-diesel-a', 'roule', 1, 1], ['citerne', 'Wagon-citerne', 'wagons-citernes', 'train-carriage-tank', 'roule', 1, 1],
  ['chevalier', 'Chevalier', 'chevaliers', 'character-knight', 'marche'], ['ouvrier', 'Ouvrier', 'ouvriers', 'character-worker', 'marche'], ['soldat', 'Soldat', 'soldats', 'character-soldier', 'marche'], ['fantome', 'Fantôme', 'fantômes', 'character-ghost', 'saut'], ['vampire', 'Vampire', 'vampires', 'character-vampire', 'marche'], ['flipper', 'Flipper', 'flippers', 'pinball', 'marche'],
  ['lit', 'Lit', 'lits', 'bedSingle', 'saut', 1, 0], ['baignoire', 'Baignoire', 'baignoires', 'bathtub', 'saut', 2, 0], ['canape', 'Canapé', 'canapés', 'loungeSofa', 'saut', 2, 0], ['tele', 'Télévision', 'télévisions', 'televisionVintage', 'saut', 2, 0], ['toilettes', 'Toilettes', 'toilettes', 'toilet', 'saut', 2, 0], ['lampe', 'Lampe', 'lampes', 'lampRoundTable', 'saut'],
].map(([id, n, pl, m, al, r = 0, av = 0]) => ({ id, n, pl, m, al, r: r * Q, av: av * Q, boule: al === 'boule' }));
/* version allégée d'un modèle, pour les jouets éloignés et les ombres : sommets regroupés sur une grille */
function allege(g0, n = 9) {
  const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, c = g.attributes.color, t = new THREE.Vector3(); g0.boundingBox.getSize(t); const pas = Math.max(t.x, t.y, t.z) / n, m = g0.boundingBox.min, T = new Map(), ids = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.round((x - m.x) / pas) * 10000 + Math.round((y - m.y) / pas) * 100 + Math.round((z - m.z) / pas); let e = T.get(k); if (!e) T.set(k, e = [0, 0, 0, 0]); e[0] += x; e[1] += y; e[2] += z; e[3]++; ids.push(e); }
  const P = [], N = [], C = [], vus = new Set(), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(); let nb = 0; for (const e of T.values()) { e[0] /= e[3]; e[1] /= e[3]; e[2] /= e[3]; e.k = nb++; }
  for (let i = 0; i < p.count; i += 3) { const [a, b, d] = [ids[i], ids[i + 1], ids[i + 2]]; if (a === b || b === d || a === d) continue; const k0 = Math.min(a.k, b.k, d.k), kk = [a.k, b.k, d.k], q = kk.indexOf(k0), cle = kk[q] * 1e8 + kk[(q + 1) % 3] * 1e4 + kk[(q + 2) % 3]; if (vus.has(cle)) continue; vus.add(cle);
    A.set(a[0], a[1], a[2]); B.set(b[0], b[1], b[2]).sub(A); D.set(d[0], d[1], d[2]).sub(A); B.cross(D); if (B.lengthSq() < 1e-14) continue; B.normalize(); for (const [e, j] of [[a, i], [b, i + 1], [d, i + 2]]) { P.push(e[0], e[1], e[2]); N.push(B.x, B.y, B.z); C.push(c.getX(j), c.getY(j), c.getZ(j)); } }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); r.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return r;
}
SORTES.forEach((s, i) => {
  s.i = i; s.ray = i / 6 | 0; s.salle = i / 24 | 0; const g = s.g = s.m ? modele(s.m).clone() : Maison.JOUETS[s.id]();
  if (s.r) g.rotateY(s.r); g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z); const k = Math.min(.265 / t.x, .235 / t.z, .42 / t.y); g.scale(k, k, k); g.computeBoundingSphere(); g.computeBoundingBox();
  s.d = t.multiplyScalar(k); s.r3 = Math.max(s.d.x, s.d.y, s.d.z) / 2; const lo = allege(g); s.lo = lo.attributes.position.count < (g.index || g.attributes.position).count * .8 ? lo : g;
});
