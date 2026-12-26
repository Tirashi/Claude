/* La maison : une ou quatre pièces (murs, étagères, cheminée, sapin, train au plafond, fenêtres sur la nuit).
   Chaque pièce a sa scène et ses lumières : on ne dessine que celles qu'on voit, et ses ombres ne sont refaites que si un jouet y bouge. */
'use strict';
const LX = 6.5, LZ = 5, HT = 3.8;                       // demi-largeur, demi-profondeur, hauteur
const CW = 1.5, CH = .62, CD = .8, EP = .08, Y0 = .16;   // un casier ; EP = épaisseur des planches
const EM = .3;                                           // épaisseur des murs entre deux pièces
const alea = (g => () => (g = Math.imul(g ^ g >>> 15, 1 | g), g = g + Math.imul(g ^ g >>> 7, 61 | g) ^ g, ((g ^ g >>> 14) >>> 0) / 4294967296))(7);
const nuance = (h, q = .06) => '#' + new THREE.Color(h).offsetHSL(0, 0, (alea() - .5) * q).getHexString();
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* papier collé sur une planche : décalé dans la profondeur pour ne jamais se battre avec ce qu'il y a derrière */
const affiche = (map, decoupe) => new THREE.MeshStandardMaterial({ map, roughness: .85, alphaTest: decoupe ? .5 : 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
const tex = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };

/* i : numéro de la pièce ; grande : maison de quatre pièces ; solideMonde pose une boîte fixe dans la physique */
function construireSalle(i, grande, solideMonde) {
  const TH = SALLES[i], ix = i % 2, iz = i / 2 | 0, rot = grande && iz ? Math.PI : 0, cs = rot ? -1 : 1, X0 = grande ? (ix ? 1 : -1) * (LX + EM / 2) : 0, Z0 = grande ? (iz ? 1 : -1) * (LZ + EM / 2) : 0;
  const s0 = !grande ? 1 : (ix ? 1 : -1) * cs;           // côté du mur extérieur (dans le repère de la pièce)
  const racine = new THREE.Scene(), scene = new THREE.Group(); racine.add(scene); scene.position.set(X0, 0, Z0); scene.rotation.y = rot; scene.updateMatrixWorld(true);
  const solide = (a, b, c, x, y, z, ry = 0) => solideMonde(a, b, c, X0 + cs * x, y, Z0 + cs * z, ry + rot);
  const D = { i, scene: racine, X0, Z0, anim: [], etageres: [], lampes: [0, 0, 0, 0], portes: [], ombres: true, grande };
  const pl = [];                                      // pièces fixes à fusionner
  const K = { fenetres: [], portes: [], etageres: [] };   // ce que coque.js habille dans le nouveau décor
  const boite = (w, h, d, c, x, y, z, ry = 0) => pl.push([bte(w, h, d), c, x, y, z, 0, ry]);
  const mod = (nom, x, y, z, s = 1, ry = 0) => pl.push([modele(nom).clone().scale(s, s, s), null, x, y, z, 0, ry]);
  // tapis rond
  { const c = toile(1024, 1024), g = c.getContext('2d'); g.translate(512, 512); const rond = (r, k) => { g.fillStyle = k; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }; rond(510, '#f4e3c4'); rond(478, TH.tapis[0]); rond(420, '#f4e3c4'); rond(408, TH.tapis[1]); rond(300, '#f4e3c4'); rond(288, TH.tapis[0]);
    g.fillStyle = '#f4e3c4'; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.beginPath(); g.moveTo(0, -250); g.lineTo(46, -90); g.lineTo(0, 0); g.lineTo(-46, -90); g.fill(); g.restore(); } for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * Math.PI / 12); g.beginPath(); g.arc(0, -354, 20, 0, 7); g.fill(); g.restore(); }
    const m = new THREE.Mesh(new THREE.CircleGeometry(2.7, 64), new THREE.MeshStandardMaterial({ map: tex(c), roughness: 1 })); m.rotation.x = -Q; m.position.set(0, .012, .1); m.receiveShadow = true; scene.add(m); }
  // murs en planches, avec des ouvertures [centre, demi-largeur, bas, haut]
  const F = [.85, 1.14, 2.66], PO = [.85, 0, 2.5];         // fenêtre et porte : demi-largeur, bas, haut
  const mur = (long, ouv, pose, colle) => {
    const couche = (n, fente, dessine) => { const h = HT / n; for (let r = 0; r < n; r++) { const y0 = r * h, y1 = y0 + h, ys = [y0, ...ouv.flatMap(o => [o[2], o[3]]).filter(v => v > y0 + .005 && v < y1 - .005), y1].sort((a, b) => a - b);
      for (let q = 0; q < ys.length - 1; q++) { const a0 = ys[q], a1 = ys[q + 1], ym = (a0 + a1) / 2; let mo = [[-long, long]]; for (const [c, dw, b, t] of ouv) if (ym > b && ym < t) mo = mo.flatMap(([a, z]) => [[a, Math.min(z, c - dw)], [Math.max(a, c + dw), z]].filter(([p, q]) => q - p > .01)); for (const [a, z] of mo) dessine((a + z) / 2, a0, a1 - (a1 === y1 ? fente : 0), z - a, r); } } };
    couche(10, .016, (c, b, t, l, r) => pose(c, (b + t) / 2, l, t - b, nuance(r < 3 ? TH.bas : TH.mur, .05), .05, .1));   // lattes
    couche(1, 0, (c, b, t, l) => { pose(c, (b + t) / 2, l, t - b, '#2b1a12', .125, .05); colle(c, (b + t) / 2, l / 2, (t - b) / 2); });   // doublage : plus de jour entre les lattes
  };
  const long = (z, dir) => (c, y, l, h, k, e, ep) => boite(l + (e > .1 ? .3 : 0) * (l > 2 * LX - .1), h, ep, k, c, y, dir * (z + e)), cote = (x, dir) => (c, y, l, h, k, e, ep) => boite(ep, h, l, k, dir * (x + e), y, c);
  const cL = dir => (c, y, l, h) => solide(l, h, .075, c, y, dir * (LZ + .075)), cC = dir => (c, y, l, h) => solide(.075, h, l, dir * (LX + .075), y, c);
  mur(LX, [], long(LZ, -1), cL(-1)); mur(LX, grande ? [[0, ...PO]] : [[-2.6, ...F], [2.2, ...F]], long(LZ, 1), cL(1));
  for (const s of [-1, 1]) mur(LZ, grande && s !== s0 ? [[3, ...PO]] : [[3, ...F]], cote(LX, s), cC(s));
  const porte = (x, z, ry, autre) => { const u = Math.cos(ry), v = Math.sin(ry), bb = (w, h, d, c, a, y, b) => boite(w, h, d, c, x + a * u + b * v, y, z - a * v + b * u, ry);
    K.portes.push([x, z, ry]);
    const P = (a, y) => new THREE.Vector3(x + a * u - .15 * v, y, z - a * v - .15 * u).applyMatrix4(scene.matrixWorld); D.portes.push({ autre, coins: [P(-PO[0], 0), P(PO[0], 0), P(PO[0], PO[2]), P(-PO[0], PO[2])] });
    const ct = toile(512, 112), g = ct.getContext('2d'); g.fillStyle = RAYONS[autre * 4].c; g.fillRect(0, 0, 512, 112); g.fillStyle = '#fff2da'; g.font = "800 74px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SALLES[autre].n, 256, 62);
    bb(1.06, .27, .04, '#4a2e20', 0, PO[2] + .115, .18);   /* clouée sur le linteau, dont la face est à .165 */
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, .22), affiche(tex(ct))); m.position.set(x + .21 * v, PO[2] + .115, z + .21 * u); m.rotation.y = ry; scene.add(m); };
  if (grande) { porte(0, LZ, Math.PI, (1 - iz) * 2 + ix); porte(-s0 * LX, 3, s0 * Q, iz * 2 + 1 - ix); }
  /* moulure, interrompue derrière les étagères : elle traversait leur fond, au même plan que les photos */
  for (const [z, tr] of [[-LZ + .02, [[-5.93, -2.67], [2.67, 5.93]]], [LZ - .02, grande ? [1] : [[-3.7, -1.5], [1.1, 3.3]]]]) { let mo = [[-LX, LX]]; if (tr[0] === 1) mo = [[-LX, -1], [1, LX]]; else for (const [a, b] of tr) mo = mo.flatMap(([p, q]) => [[p, Math.min(q, a)], [Math.max(p, b), q]].filter(([u, v]) => v - u > .01)); for (const [a, b] of mo) boite(b - a, .1, .06, '#f1dcb4', (a + b) / 2, 1.2, z); }
  const fond = (() => { const c = toile(512, 384), g = c.getContext('2d'), d = g.createLinearGradient(0, 0, 0, 384); d.addColorStop(0, '#0e1f4a'); d.addColorStop(.7, '#3d5f97'); d.addColorStop(1, '#8fb0d2'); g.fillStyle = d; g.fillRect(0, 0, 512, 384); g.fillStyle = '#fff8e2'; g.beginPath(); g.arc(390, 80, 26, 0, 7); g.fill(); for (let i = 0; i < 60; i++) g.fillRect(alea() * 512, alea() * 210, 2, 2); for (const [y, k, n] of [[290, '#6f92bd', 9], [320, '#33557f', 7]]) { g.fillStyle = k; for (let i = 0; i < n; i++) { const x = alea() * 512, h = 70 + alea() * 70; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * .32, y + 20); g.lineTo(x - h * .32, y + 20); g.fill(); } g.fillRect(0, y + 10, 512, 100); } g.fillStyle = '#e8f2fb'; g.beginPath(); g.ellipse(256, 392, 400, 58, 0, 0, 7); g.fill(); return new THREE.MeshBasicMaterial({ map: tex(c), toneMapped: false }); })();
  const flocons = [];
  const fenetre = (x, z, ry) => { const u = Math.cos(ry), v = Math.sin(ry), at = (a, b) => [x + a * u + b * v, z - a * v + b * u]; const bb = (w, h, d, c, a, y, b) => { const [X, Z] = at(a, b); boite(w, h, d, c, X, y, Z, ry); }; const m = (F[1] + F[2]) / 2, H = F[2] - F[1];
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.1), fond); const [X, Z] = at(0, -.75); p.position.set(X, m, Z); p.rotation.y = ry; scene.add(p);
    K.fenetres.push([x, z, ry]);
    for (let i = 0; i < 45; i++) { const [a, b] = [(alea() - .5) * 2, -.2 - alea() * .5], [fx, fz] = at(a, b); flocons.push(fx, F[1] + alea() * H, fz); } };
  if (!grande) { fenetre(-2.6, LZ, Math.PI); fenetre(2.2, LZ, Math.PI); } for (const s of [-1, 1]) if (!grande || s === s0) fenetre(s * LX, 3, -s * Q);
  { const g = new THREE.BufferGeometry(), a = new THREE.Float32BufferAttribute(flocons, 3); g.setAttribute('position', a); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: .035, toneMapped: false }))); D.anim.push((t, dt) => { for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (.25 + i % 5 * .05); if (y < F[1]) y = F[2]; a.setY(i, y); } a.needsUpdate = true; }); }
  // plafond et poutres
  boite(2 * LX + EM, .05, 2 * LZ + EM, '#2b1a12', 0, HT + .085, 0); for (let i = 0; i < 13; i++) boite(1 - .02, .06, 2 * LZ, nuance('#5f4030', .04), -LX + .5 + i, HT + .03, 0);

  // étagères : repère local, dos au mur en z = 0, face vers +z
  const W = 2 * CW + 3 * EP, HE = Y0 + 3 * (CH + EP);
  const planches = c => [[W - .03, Y0, CD - .06, 0, Y0 / 2, CD / 2 - .02, c.f], [W - .03, .05, .03, 0, Y0 + 1.5 * (CH + EP), .015, c.f], ...[0, 1, 2, 3].map(r => [W, EP, CD, 0, Y0 + r * (CH + EP) - EP / 2 + (r ? 0 : EP / 2 - .001), CD / 2, c.b]), ...[-1, 0, 1].map(k => [EP, HE, CD, k * (CW + EP), HE / 2, CD / 2, c.b])];
  const pose = [[-4.3, -LZ, 0], [4.3, -LZ, 0], [-LX, -1.1, Q], [LX, -1.1, -Q]];
  pose.forEach(([x, z, ry], e) => {
    const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), MM = scene.matrixWorld.clone().multiply(M), c = { b: '#c98345', f: '#7d4526' }, tmp = new THREE.Vector3();
    for (const [w, h, d, a, b, k, co] of planches(c)) { tmp.set(a, b, k).applyMatrix4(M); solide(w / 2, h / 2, d / 2, tmp.x, tmp.y, tmp.z, ry); }
    tmp.set(0, HE / 2, .02).applyMatrix4(M); K.etageres.push([x, z, ry]); solide(W / 2, HE / 2, .03, tmp.x, tmp.y, tmp.z, ry);
    // fronton
    const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, .12); s.quadraticCurveTo(W * .3, .16, W * .24, .36); s.quadraticCurveTo(0, .52, -W * .24, .36); s.quadraticCurveTo(-W * .3, .16, -W / 2, .12);
    tmp.set(0, HE - .02, CD - .1).applyMatrix4(M); pl.push([new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), RAYONS[i * 4 + e].c, tmp.x, tmp.y, tmp.z, 0, ry]); solide(W / 2, .2, .05, ...new THREE.Vector3(0, HE + .15, CD - .06).applyMatrix4(M).toArray(), ry);
    const ct = toile(512, 128), g = ct.getContext('2d'); g.fillStyle = '#fff2da'; g.font = "800 92px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(RAYONS[i * 4 + e].n, 256, 70, 490);
    const en = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .35), affiche(tex(ct), true)); en.position.set(0, HE + .2, CD + .012).applyMatrix4(M); en.rotation.y = ry; scene.add(en);
    tmp.set(0, HE + .1, CD + .9).applyMatrix4(MM); const lampe = tmp.clone();
    // étiquettes des six casiers (redessinées quand on range)
    const cp = toile(512, 6 * 72), tp = tex(cp), mp = affiche(tp);
    for (let k = 0; k < 6; k++) { const pg = new THREE.PlaneGeometry(.98, .135), uv = pg.attributes.uv; for (let i = 0; i < 4; i++) uv.setY(i, 1 - (k + 1 - uv.getY(i)) / 6); const px = (k % 2 - .5) * (CW + EP), py = Y0 + (2 - (k / 2 | 0)) * (CH + EP) - .035; tmp.set(px, py, CD + .004).applyMatrix4(M); boite(1.02, .165, .036, '#5f3320', tmp.x, tmp.y, tmp.z, ry); const m = new THREE.Mesh(pg, mp); m.position.set(px, py, CD + .034).applyMatrix4(M); m.rotation.y = ry; scene.add(m); }
    D.etageres.push({ M: MM, Mi: MM.clone().invert(), ry: ry + rot, toile: cp, tex: tp, D, lampe, k: i * 4 + e, pose: (m, x, y, z) => { m.position.set(x, y, z).applyMatrix4(M); m.rotation.y = ry; scene.add(m); } });
  });
  // cheminée
  const P = '#6d7480'; solide(1.25, HT / 2, .5, 0, HT / 2, -LZ + .5);
  const feu = new THREE.PointLight('#ff8a3c', 1.5, 9, 1.5); feu.position.set(0, .8, -LZ + 1.45); scene.add(feu); D.feu = feu;
  D.anim.push(t => { feu.intensity = (1.45 + .2 * Math.sin(t * 11) + .15 * Math.sin(t * 17.3)) * (D.braise ?? 1); });
  // lumière dorée du sapin
  const ls = new THREE.PointLight('#ffd27a', .5, 4, 1.6); ls.position.set((grande ? s0 : -1) * 4.3, 1.8, 3.2); scene.add(ls);
  // guirlandes et couronnes ; ampoules qui s'allument quand un rayon est fini
  if (i !== 1) {
  for (const x of grande ? [-3.4, 3.4] : [-2.6, 2.2]) for (const a of [-.5, .5]) mod('lights-colored', x + a * 1.05, 2.6, LZ - .54, 1.05, Math.PI);   // accrochées au bord de la corniche, hors du passage du train
  mod('wreath-decorated', grande ? s0 * 2.2 : -.2, 1.85, LZ - .1, 1.1, Math.PI);
  }
  // petit train sur sa corniche, tout autour de la pièce
  // il contourne le conduit de la cheminée
  const y = 2.98, cx = LX - .34, cz = LZ - .34, za = 3.86, xa = 1.78, rc = .35, mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), ch = new THREE.CurvePath(), v = (x, z) => new THREE.Vector3(x, y, z);
  const C = [[cx, cz], [-cx, cz], [-cx, -cz], [-xa, -cz], [-xa, -za], [xa, -za], [xa, -cz], [cx, -cz]];
  C.forEach(([x, z], k) => { const [a, b] = C[(k + 7) % 8], [c, d] = C[(k + 1) % 8], u = (p, q) => v(x + Math.sign(p - x) * rc, z + Math.sign(q - z) * rc), B = u(c, d), f = v(c + Math.sign(x - c) * rc, d + Math.sign(z - d) * rc); ch.add(new THREE.QuadraticBezierCurve3(u(a, b), v(x, z), B)); ch.add(new THREE.LineCurve3(B, f)); });
  const corniche = (pc, pb) => { for (const s of [-1, 1]) { boite(.5, .06, 2 * LZ, pc, s * (LX - .25), y - .03, 0); boite(LX - .5 - xa + .24, .06, .5, pc, s * (LX - .5 + xa - .24) / 2, y - .03, -(LZ - .25)); boite(.48, .06, LZ - .5 - za + .24, pc, s * xa, y - .03, -(LZ - .5 + za - .24) / 2); boite(.08, .3, .08, pb, s * 1.35, y - .2, -LZ + .84); } boite(2 * LX - 1, .06, .5, pc, 0, y - .03, LZ - .25); boite(2 * xa - .48, .06, .5, pc, 0, y - .03, -za); }; corniche('#9d5c44', '#7f4532');
  ch.curves.forEach((c, k) => { const n = k % 2 ? 1 : 6; for (let q = 0; q < n; q++) { const A = c.getPoint(q / n), B = c.getPoint((q + 1) / n), dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz); if (l < .01) continue; for (const e of [-.06, .06]) boite(l + .01, .02, .025, '#8d97a5', (A.x + B.x) / 2 - dz / l * e, y + .01, (A.z + B.z) / 2 + dx / l * e, -Math.atan2(dz, dx)); } });
  const L = ch.getLength(); D.voie = { ch, L, y }; const rame = ['train_locomotive', 'train_tender_coal', 'train_wagon', 'train_tender_presents_A', 'train_tender_presents_B'].map(n => { const m = new THREE.Mesh(modele('k:' + n), mt); m.scale.setScalar(.62); scene.add(m); return m; });
  D.vitesseTrain = .5; let sT = 0; D.anim.push((t, dt) => { sT += dt * D.vitesseTrain; rame.forEach((m, i) => { const u = (((sT - i * .56) / L) % 1 + 1) % 1, p = ch.getPointAt(u), g = ch.getTangentAt(u); m.position.copy(p).y += .015; m.rotation.y = Math.atan2(g.x, g.z); }); });
  // ampoules le long des poutres : quatre groupes, un par rayon
  D.ampoules = [0, 1, 2, 3].map(k => { const n = 22, m = new THREE.InstancedMesh(sph(.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#3a2a22', toneMapped: false }), n), o = new THREE.Object3D(), [x, z] = [[-LX + .3, -LZ + .3], [LX - .3, -LZ + .3], [-LX + .3, LZ - .3], [LX - .3, LZ - .3]][k]; for (let i = 0; i < n; i++) { const u = i / (n - 1); o.position.set(x * (1 - u), HT - .12 - Math.sin(u * Math.PI) * .5 - u * .1, z * (1 - u)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } scene.add(m); return m; });
  // lustre
  pl.push([cyl(.02, .02, .5, 6), '#3a3f47', 0, HT - .4, 0], [cyl(.16, .42, .22, 20), '#1f5f48', 0, HT - .7, 0]); const am = new THREE.Mesh(sph(.13), new THREE.MeshBasicMaterial({ color: '#ffe7b0', toneMapped: false })); am.position.set(0, HT - .82, 0); scene.add(am);
  // le bâti, les meubles et le feu KayKit
  { D.mante = 1.66; coque(D, i, K, { boite, pousser: x => pl.push(x), scene, W, HE }); meubler(D, i, { grande, boite, solide, scene, pousser: x => pl.push(x) }); foyer(D, 0, .28, -LZ + .54, { scene, pousser: x => pl.push(x) }); }
  const decor = new THREE.Mesh(fusion(pl), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 })); decor.castShadow = decor.receiveShadow = true; scene.add(decor);
  solide(LX + 1, .5, LZ + 1, 0, -.5, 0); solide(LX + 1, .5, LZ + 1, 0, HT + .5, 0); for (const s of [-1, 1]) { if (!grande || s < 0) solide(LX + 1, HT, .4, 0, HT / 2, s * (LZ + .55)); if (!grande || s === s0) solide(.4, HT, LZ + 1, s * (LX + .55), HT / 2, 0); }
  // lumières
  scene.add(new THREE.HemisphereLight('#ffeeda', '#5c4234', .7));
  const sp = new THREE.SpotLight('#ffe3ba', 1.3, 16, 1.32, .5, 1); sp.position.set(0, HT - .9, 0); sp.target.position.set(0, 0, 0); sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.camera.near = .3; sp.shadow.camera.far = 10; sp.shadow.bias = -.0006; sp.shadow.normalBias = .02; sp.shadow.radius = 3; sp.shadow.autoUpdate = false; sp.shadow.needsUpdate = true; D.spot = sp; scene.add(sp, sp.target);
  D.lum = new THREE.PointLight('#ffc27a', 0, 4.5, 1.6); racine.add(D.lum);   // une seule lampe d'étagère par pièce : elle éclaire la plus proche du joueur
  scene.updateMatrixWorld(true); D.decor = decor; D.HE = HE; D.W = W; return D;
}
