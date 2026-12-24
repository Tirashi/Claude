/* Les 96 sortes de jouets (4 pièces x 4 rayons x 6) : modèles Kenney (modeles.js, modeles2.js) et sept jouets construits ici dans le même style. */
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
const PIECES = {
  ours: () => { const b = '#b9743c', c = '#ecc58f', n = '#2b1c18'; return fusion([
    [oval(.5, 1, 1.05, .9), b, 0, .55], [oval(.34, 1, 1, .5), c, 0, .52, .27], [sph(.42), b, 0, 1.28, .04], [sph(.16), b, -.32, 1.62], [sph(.16), b, .32, 1.62], [oval(.1, 1, 1, .5), c, -.32, 1.62, .12], [oval(.1, 1, 1, .5), c, .32, 1.62, .12],
    [oval(.2, 1.1, .85, .9), c, 0, 1.18, .36], [oval(.075, 1.2, .9, .8), n, 0, 1.26, .53], [sph(.055), n, -.16, 1.38, .38], [sph(.055), n, .16, 1.38, .38],
    [oval(.17, 1, 1.7, 1), b, -.52, .7, .12, 0, 0, -.6], [oval(.17, 1, 1.7, 1), b, .52, .7, .12, 0, 0, .6], [oval(.2, 1, 1, 1.5), b, -.3, .18, .36], [oval(.2, 1, 1, 1.5), b, .3, .18, .36], [oval(.13, 1, 1, .4), c, -.3, .18, .63], [oval(.13, 1, 1, .4), c, .3, .18, .63],
    [bte(.2, .16, .08), '#d8402f', 0, .93, .4], [bte(.16, .22, .07), '#d8402f', -.16, .93, .38, 0, 0, .3], [bte(.16, .22, .07), '#d8402f', .16, .93, .38, 0, 0, -.3]]); },
  ballon: () => { const cs = ['#e0412f', '#fff4e0', '#2f7fd0', '#fff4e0', '#f2b233', '#fff4e0'], p = cs.map((c, i) => [new THREE.SphereGeometry(.5, 5, 14, i * Math.PI / 3, Math.PI / 3), c]); return fusion([...p, [oval(.1, 1, .35, 1), '#e0412f', 0, .485], [oval(.1, 1, .35, 1), '#e0412f', 0, -.485]]); },
  cubes: () => { const f = (x, y, c, ry, l) => { const g = [[bte(.5, .5, .5), c, x, y, 0, 0, ry]]; for (let k = 0; k < 4; k++) { const a = ry + k * Math.PI / 2; g.push([bte(.38, .38, .02), '#fff1d6', x + Math.sin(a) * .25, y, Math.cos(a) * .25, 0, a]); for (const [dx, dy, w, h] of l) g.push([bte(w, h, .02), c, x + Math.sin(a) * .262 + Math.cos(a) * dx, y + dy, Math.cos(a) * .262 - Math.sin(a) * dx, 0, a]); } return g; };
    return fusion([...f(-.27, .25, '#d9432f', 0, [[-.08, 0, .06, .26], [.08, 0, .06, .26], [0, .1, .2, .06], [0, -.02, .2, .06]]), ...f(.27, .25, '#2e7fc9', 0, [[-.07, 0, .06, .26], [.02, .1, .2, .06], [.02, 0, .2, .06], [.02, -.1, .2, .06], [.1, 0, .05, .2]]), ...f(0, .75, '#2f9a5c', .2, [[-.07, 0, .06, .26], [.03, .1, .2, .06], [.03, -.1, .2, .06]])]); },
  tambour: () => { const p = [[cyl(.5, .5, .5, 24), '#cf3b2c', 0, .3], [cyl(.54, .54, .09, 24), '#f3b63d', 0, .06], [cyl(.54, .54, .09, 24), '#f3b63d', 0, .54], [cyl(.47, .47, .02, 24), '#fff3dc', 0, .59]]; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.push([bte(.035, .47, .03), '#fff3dc', Math.sin(a) * .51, .3, Math.cos(a) * .51, 0, a, 0]); }
    p.push([cyl(.03, .03, .7, 8), '#b87a45', .05, .65, .1, 1.45, 0, .5], [cyl(.03, .03, .7, 8), '#b87a45', -.05, .65, .05, 1.45, 0, -.5], [sph(.07), '#fff3dc', .22, .69, -.2], [sph(.07), '#fff3dc', -.22, .69, -.25]); return fusion(p); },
  canard: () => fusion([[oval(.5, .85, .7, 1.05), '#f7c52e', 0, .38], [sph(.33), '#f7c52e', 0, .95, .22], [oval(.16, 1.2, .35, 1.1), '#ee7a22', 0, .9, .56], [sph(.055), '#241a1a', -.17, 1.05, .47], [sph(.055), '#241a1a', .17, 1.05, .47], [sph(.018), '#ffffff', -.18, 1.075, .52], [sph(.018), '#ffffff', .16, 1.075, .52], [oval(.26, .35, .7, 1), '#eab21c', -.41, .45, -.05], [oval(.26, .35, .7, 1), '#eab21c', .41, .45, -.05], [new THREE.ConeGeometry(.17, .32, 10), '#f7c52e', 0, .62, -.52, -.8]]),
  toupie: () => fusion([[new THREE.ConeGeometry(.16, .3, 20), '#f3b63d', 0, .12, 0, Math.PI], [cyl(.5, .14, .28, 24), '#2e7fc9', 0, .38], [cyl(.52, .5, .1, 24), '#fff3dc', 0, .57], [cyl(.3, .52, .2, 24), '#d9432f', 0, .72], [cyl(.12, .3, .1, 24), '#f3b63d', 0, .87], [cyl(.04, .04, .3, 10), '#b87a45', 0, 1.05], [sph(.09), '#d9432f', 0, 1.24]]),
  robot: () => { const g = '#7fb4b8', f = '#3e6f78', j = '#f3b63d', r = '#d9432f'; return fusion([[bte(.7, .6, .45), g, 0, .62], [bte(.6, .42, .42), g, 0, 1.18], [bte(.16, .1, .2), f, 0, .95], [bte(.46, .32, .03), '#fff3dc', 0, .66, .235], [cyl(.06, .06, .04, 12), r, -.12, .72, .26, Math.PI / 2], [cyl(.06, .06, .04, 12), j, .1, .72, .26, Math.PI / 2], [bte(.3, .05, .03), f, 0, .57, .25],
    [cyl(.1, .1, .05, 14), j, -.15, 1.22, .22, Math.PI / 2], [cyl(.1, .1, .05, 14), j, .15, 1.22, .22, Math.PI / 2], [cyl(.045, .045, .06, 10), '#26333a', -.15, 1.22, .23, Math.PI / 2], [cyl(.045, .045, .06, 10), '#26333a', .15, 1.22, .23, Math.PI / 2], [bte(.3, .05, .03), f, 0, 1.05, .22],
    [cyl(.02, .02, .2, 6), f, 0, 1.48], [sph(.06), r, 0, 1.6], [bte(.14, .5, .18), f, -.45, .6], [bte(.14, .5, .18), f, .45, .6], [sph(.1), j, -.45, .33], [sph(.1), j, .45, .33], [bte(.22, .32, .3), f, -.18, .16, .03], [bte(.22, .32, .3), f, .18, .16, .03]]); },
};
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
  s.i = i; s.ray = i / 6 | 0; s.salle = i / 24 | 0; const g = s.g = s.m ? modele(s.m).clone() : PIECES[s.id]();
  if (s.r) g.rotateY(s.r); g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z); const k = Math.min(.265 / t.x, .235 / t.z, .42 / t.y); g.scale(k, k, k); g.computeBoundingSphere(); g.computeBoundingBox();
  s.d = t.multiplyScalar(k); s.r3 = Math.max(s.d.x, s.d.y, s.d.z) / 2; const lo = allege(g); s.lo = lo.attributes.position.count < (g.index || g.attributes.position).count * .8 ? lo : g;
});
