/* Les 24 sortes de jouets : modèles Kenney (modeles.js) et sept jouets construits ici dans le même style. */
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
/* r : rotation pour présenter le jouet sur l'étagère (face vers +z) ; av : cap de l'avant après cette rotation ; al : allure quand il est remonté */
const RAYONS = [{ n: 'Peluches', c: '#c9506b' }, { n: 'Roulettes', c: '#2f74b5' }, { n: 'Éveil', c: '#d98a1f' }, { n: 'Noël', c: '#2c8a57' }];
const Q = Math.PI / 2;
const SORTES = [
  { id: 'lapin', n: 'Lapin', pl: 'lapins', m: 'animal-bunny', al: 'saut' }, { id: 'chat', n: 'Chat', pl: 'chats', m: 'animal-cat', al: 'saut' }, { id: 'elephant', n: 'Éléphant', pl: 'éléphants', m: 'animal-elephant', al: 'saut' },
  { id: 'lion', n: 'Lion', pl: 'lions', m: 'animal-lion', al: 'saut' }, { id: 'cochon', n: 'Cochon', pl: 'cochons', m: 'animal-pig', al: 'saut' }, { id: 'ours', n: 'Ours', pl: 'ours', al: 'saut' },
  { id: 'course', n: 'Voiture de course', pl: 'voitures de course', m: 'vehicle-racer', r: Q, av: -Q, al: 'roule' }, { id: 'monstre', n: 'Gros pneus', pl: 'gros pneus', m: 'vehicle-monster-truck', r: Q, av: -Q, al: 'roule' }, { id: 'ancienne', n: 'Bolide ancien', pl: 'bolides anciens', m: 'vehicle-vintage-racer', r: Q, av: -Q, al: 'roule' },
  { id: 'camion', n: 'Camion', pl: 'camions', m: 'vehicle-truck', r: Q, av: -Q, al: 'roule' }, { id: 'loco', n: 'Locomotive', pl: 'locomotives', m: 'train-locomotive', av: Q, al: 'roule' }, { id: 'wagon', n: 'Wagon', pl: 'wagons', m: 'train-wagon', av: Q, al: 'roule' },
  { id: 'ballon', n: 'Ballon', pl: 'ballons', al: 'boule', boule: 1 }, { id: 'cubes', n: 'Cubes', pl: 'cubes', al: 'marche' }, { id: 'tambour', n: 'Tambour', pl: 'tambours', al: 'marche' },
  { id: 'canard', n: 'Canard', pl: 'canards', al: 'marche' }, { id: 'toupie', n: 'Toupie', pl: 'toupies', al: 'tourne' }, { id: 'robot', n: 'Robot', pl: 'robots', al: 'marche' },
  { id: 'casse', n: 'Casse-noisette', pl: 'casse-noisettes', m: 'nutcracker', al: 'marche' }, { id: 'epice', n: "Pain d'épice", pl: "pains d'épice", m: 'gingerbread-man', al: 'marche' }, { id: 'neige', n: 'Bonhomme de neige', pl: 'bonshommes de neige', m: 'snowman-hat', al: 'marche' },
  { id: 'renne', n: 'Renne', pl: 'rennes', m: 'reindeer', al: 'saut' }, { id: 'sucre', n: "Sucre d'orge", pl: "sucres d'orge", m: 'candy-cane-red', al: 'saut' }, { id: 'luge', n: 'Luge', pl: 'luges', m: 'sled', r: Q, av: Q, al: 'roule' },
];
SORTES.forEach((s, i) => {
  s.i = i; s.ray = i / 6 | 0; const g = s.g = s.m ? modele(s.m).clone() : PIECES[s.id]();
  if (s.r) g.rotateY(s.r); g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z); const k = Math.min(.265 / t.x, .25 / t.z, .42 / t.y); g.scale(k, k, k); g.computeBoundingSphere();
  s.d = t.multiplyScalar(k); s.r3 = Math.max(s.d.x, s.d.y, s.d.z) / 2; s.av = s.av || 0;
});
