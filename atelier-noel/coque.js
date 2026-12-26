/* Le bâti KayKit : étagères de rangement, fenêtres, portes, poutres, cheminée et sol, faits avec des morceaux des packs mis aux mesures du jeu (les casiers gardent exactement les leurs). */
'use strict';
function coque(D, i, K, { boite, pousser, scene, W, HE }) {
  const F = LZ, PI = Math.PI;
  /* pose un modèle étiré dans une boîte : centre x, z, bas y, largeur, hauteur, profondeur */
  const E = (n, x, y, z, w, h, d, ry = 0, rx = 0) => { const g = modele('k:' + n).clone(); g.computeBoundingBox(); const b = g.boundingBox, s = b.getSize(new THREE.Vector3()); g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(w / s.x, h / s.y, d / s.z); pousser([g, null, x, y, z, rx, ry, 0]); };
  const repere = (x, z, ry) => { const u = Math.cos(ry), v = Math.sin(ry); return (n, a, y, b, w, h, d, t = 0) => E(n, x + a * u + b * v, y, z - a * v + b * u, w, h, d, ry + t); };

  // sol : parquet dans l'atelier et le port, tomettes dans la cuisine, dalles dans le garage
  if (i !== 1) for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) { const w = (2 * LX + EM) / 4, d = (2 * LZ + EM) / 3; E(['floor_wood_large_dark', '', 'floor_wood_large', 'floor_tile_large'][i], (a - 1.5) * w, -.1, (b - 1) * d, w, .1, d); }
  else for (let a = 0; a < 8; a++) for (let b = 0; b < 6; b++) { const w = (2 * LX + EM) / 8, d = (2 * LZ + EM) / 6; E('floor_kitchen_styleB', (a - 3.5) * w, -.1, (b - 2.5) * d, w, .1, d); }

  // étagères : la bibliothèque du pack, étages déplacés à la hauteur des casiers
  for (const [x, z, ry] of K.etageres) { const P = repere(x, z, ry); P('bib_socle', 0, .015, CD / 2, W + .02, .184, CD + .03); for (const r of [1, 2]) P('bib_planche', 0, Y0 + r * (CH + EP) - EP, CD / 2, W - .06, EP, CD - .02); P('bib_dessus', 0, HE - .09, CD / 2, W + .08, .095, CD + .05); for (const k of [-1, 0, 1]) P('bib_montant', k * (CW + EP), 0, CD / 2, .115, HE - .05, CD + .008);
    const u = Math.sin(ry), v = Math.cos(ry); boite(W - .06, HE - .04, .03, '#6f3f30', x + .02 * u, HE / 2, z + .02 * v, ry); }

  // fenêtres à rideaux et encadrements de porte
  for (const [x, z, ry] of K.fenetres) repere(x, z, ry)(['fenetre_rouge', 'fenetre_verte', 'fenetre_bleue', 'fenetre_rouge'][i], 0, .97, .03, 2.06, 1.7, .62);
  for (const [x, z, ry] of K.portes) { const P = repere(x, z, ry); for (const a of [-1, 1]) P('post', a * .95, 0, .02, .2, 2.6, .24); P('scaffold_beam_wall', 0, 2.47, .0075, 2.34, .23, .315);
    // le bout du mur est habillé d'une planche qui dépasse de 2 cm (et le linteau descend de 3) : au même plan que le mur, ils clignotaient
    const u = Math.cos(ry), v = Math.sin(ry); for (const a of [-1, 1]) boite(.05, 2.5, .16, '#7d4030', x + a * .855 * u - .07 * v, 1.25, z - a * .855 * v - .07 * u, ry); }

  // charpente : poteaux, poutres au plafond, consoles sous la corniche du train
  for (const a of [-1, 1]) for (const b of [-1, 1]) E('post', a * (LX - .1), 0, b * (LZ - .1), .44, HT, .44);
  for (const x of [-4.4, 0, 4.4]) E('scaffold_beam_wall', x, HT - .3, 0, 2 * LZ, .3, .28, Q);
  const equerre = (x, z, ry) => { const u = Math.cos(ry), v = Math.sin(ry); E('jambe', x + .2 * v, 2.44, z + .2 * u, .42, .5, .13, ry + Q); };   // le bas contre le mur, le haut sous la corniche
  for (const x of [-5.6, -4.3, -3, 3, 4.3, 5.6]) equerre(x, -LZ, 0); for (const x of [-4.4, -1.35, 1.35, 4.4]) equerre(x, LZ, PI);
  for (const s of [-1, 1]) for (const z of [-3.6, -1.1, 1.72]) equerre(s * LX, z, -s * Q);
  for (const s of [-1, 1]) E('post', s * (LX - .06), 0, 1.72, .2, 2.95, .2);

  // cheminée de pierre : l'alcôve du donjon, un manteau de bois et le conduit
  const m = D.mante - .12; { // l'âtre est noirci par la suie
    const g = modele('k:wall_inset').clone(); g.computeBoundingBox(); const b = g.boundingBox, s = b.getSize(new THREE.Vector3()); g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(2.6 / s.x, m / s.y, 1.02 / s.z);
    const p = g.attributes.position, c = g.attributes.color = g.attributes.color.clone(), n = g.attributes.normal; for (let v = 0; v < p.count; v++) { const X = Math.abs(p.getX(v)), Y = p.getY(v), Z = p.getZ(v) + .51; if (X < .73 && Y > .27 && Y < 1.19 && Z > .24 && Z < .77 && n.getZ(v) > -.9 && !(Z > .74 && n.getZ(v) > .8)) { const k = Z > .6 ? .2 : .07; c.setXYZ(v, c.getX(v) * k, c.getY(v) * k * .88, c.getZ(v) * k * .8); } }
    pousser([g, null, 0, 0, -F + .5, 0, 0, 0]); }
  E('pillar', 0, m, -F + .4, 1.7, HT - m, .82);
  E('bib_dessus', 0, m, -F + .55, 2.95, .12, 1.14);
  boite(2.7, .08, .9, '#5d646c', 0, .04, -F + 1.2);
}
