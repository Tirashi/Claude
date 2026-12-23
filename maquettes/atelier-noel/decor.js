/* L'atelier : murs, étagères, cheminée, sapin, train au plafond, fenêtres sur la nuit. */
'use strict';
const LX = 6.5, LZ = 5, HT = 3.8;                       // demi-largeur, demi-profondeur, hauteur
const CW = 1.5, CH = .62, CD = .8, EP = .08, Y0 = .16;   // un casier ; EP = épaisseur des planches
const alea = (g => () => (g = Math.imul(g ^ g >>> 15, 1 | g), g = g + Math.imul(g ^ g >>> 7, 61 | g) ^ g, ((g ^ g >>> 14) >>> 0) / 4294967296))(7);
const nuance = (h, q = .06) => '#' + new THREE.Color(h).offsetHSL(0, 0, (alea() - .5) * q).getHexString();
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };

function construireDecor(scene, solide) {
  const D = { anim: [], etageres: [], lampes: [] };
  const pl = [];                                         // pièces fixes à fusionner
  const boite = (w, h, d, c, x, y, z, ry = 0) => pl.push([bte(w, h, d), c, x, y, z, 0, ry]);
  const mod = (nom, x, y, z, s = 1, ry = 0) => pl.push([modele(nom).clone().scale(s, s, s), null, x, y, z, 0, ry]);
  // sol
  { const c = toile(1024, 1024), g = c.getContext('2d'); for (let i = 0; i < 8; i++) { let y = -alea() * 400; while (y < 1024) { const h = 260 + alea() * 260; g.fillStyle = nuance('#7d5238', .06); g.fillRect(i * 128, y, 128, h); g.strokeStyle = '#5a2f1a30'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { const x = i * 128 + 12 + alea() * 104; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 8, y + h * .3, x - 8, y + h * .6, x + 3, y + h); g.stroke(); } g.fillStyle = '#3f2618'; g.fillRect(i * 128, y + h - 4, 128, 4); y += h; } g.fillRect(i * 128, 0, 4, 1024); }
    const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5.5, 4); const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * LX, 2 * LZ), new THREE.MeshStandardMaterial({ map: t, roughness: .62 })); m.rotation.x = -Q; m.receiveShadow = true; scene.add(m); }
  // tapis rond
  { const c = toile(1024, 1024), g = c.getContext('2d'); g.translate(512, 512); const rond = (r, k) => { g.fillStyle = k; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }; rond(510, '#f4e3c4'); rond(478, '#a92d25'); rond(420, '#f4e3c4'); rond(408, '#1f5f48'); rond(300, '#f4e3c4'); rond(288, '#a92d25');
    g.fillStyle = '#f4e3c4'; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.beginPath(); g.moveTo(0, -250); g.lineTo(46, -90); g.lineTo(0, 0); g.lineTo(-46, -90); g.fill(); g.restore(); } for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * Math.PI / 12); g.beginPath(); g.arc(0, -354, 20, 0, 7); g.fill(); g.restore(); }
    const m = new THREE.Mesh(new THREE.CircleGeometry(2.7, 64), new THREE.MeshStandardMaterial({ map: tex(c), roughness: 1 })); m.rotation.x = -Q; m.position.set(0, .012, .1); m.receiveShadow = true; scene.add(m); }
  // murs en planches, avec des ouvertures [centre, demi-largeur, bas, haut]
  const mur = (long, ouv, pose) => { const n = 10, h = HT / n; for (let r = 0; r < n; r++) { const y0 = r * h, y1 = y0 + h; let morceaux = [[-long, long]]; for (const [c, dw, b, t] of ouv) if (y1 > b + .01 && y0 < t - .01) morceaux = morceaux.flatMap(([a, z]) => [[a, Math.min(z, c - dw)], [Math.max(a, c + dw), z]].filter(([p, q]) => q - p > .01)); for (const [a, z] of morceaux) pose((a + z) / 2, y0 + h / 2, z - a, h - .018, nuance(r < 3 ? '#2c5f4c' : '#94694a', .045)); } };
  const F = [.85, 1.14, 2.66];                           // fenêtre : demi-largeur, bas, haut
  mur(LX, [], (c, y, l, h, k) => boite(l, h, .12, k, c, y, -LZ - .06)); mur(LX, [[-2.6, ...F], [2.2, ...F]], (c, y, l, h, k) => boite(l, h, .12, k, c, y, LZ + .06));
  mur(LZ, [[3, ...F]], (c, y, l, h, k) => boite(.12, h, l, k, -LX - .06, y, c)); mur(LZ, [[3, ...F]], (c, y, l, h, k) => boite(.12, h, l, k, LX + .06, y, c));
  for (const s of [-1, 1]) { boite(2 * LX, .12, .06, '#f1dcb4', 0, 1.2, s * (LZ - .02)); }
  const fond = (() => { const c = toile(512, 384), g = c.getContext('2d'), d = g.createLinearGradient(0, 0, 0, 384); d.addColorStop(0, '#0e1f4a'); d.addColorStop(.7, '#3d5f97'); d.addColorStop(1, '#8fb0d2'); g.fillStyle = d; g.fillRect(0, 0, 512, 384); g.fillStyle = '#fff8e2'; g.beginPath(); g.arc(390, 80, 26, 0, 7); g.fill(); for (let i = 0; i < 60; i++) g.fillRect(alea() * 512, alea() * 210, 2, 2); for (const [y, k, n] of [[290, '#6f92bd', 9], [320, '#33557f', 7]]) { g.fillStyle = k; for (let i = 0; i < n; i++) { const x = alea() * 512, h = 70 + alea() * 70; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * .32, y + 20); g.lineTo(x - h * .32, y + 20); g.fill(); } g.fillRect(0, y + 10, 512, 100); } g.fillStyle = '#e8f2fb'; g.beginPath(); g.ellipse(256, 392, 400, 58, 0, 0, 7); g.fill(); return new THREE.MeshBasicMaterial({ map: tex(c), toneMapped: false }); })();
  const flocons = [];
  const fenetre = (x, z, ry) => { const u = Math.cos(ry), v = Math.sin(ry), at = (a, b) => [x + a * u + b * v, z - a * v + b * u]; const bb = (w, h, d, c, a, y, b) => { const [X, Z] = at(a, b); boite(w, h, d, c, X, y, Z, ry); }; const m = (F[1] + F[2]) / 2, H = F[2] - F[1];
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.1), fond); const [X, Z] = at(0, -.75); p.position.set(X, m, Z); p.rotation.y = ry; scene.add(p);
    for (const a of [-.88, .88]) bb(.12, H + .2, .22, '#f1dcb4', a, m, 0); for (const y of [F[1] - .04, F[2] + .04]) bb(1.95, .12, .26, '#f1dcb4', 0, y, .02); bb(.05, H, .06, '#f1dcb4', 0, m, 0); bb(1.7, .05, .06, '#f1dcb4', 0, m, 0); bb(1.6, .07, .16, '#f4f8ff', 0, F[1] + .04, -.06);
    for (const a of [-1.02, 1.02]) bb(.26, H + .3, .07, '#b5322a', a, m, .14); bb(2.4, .2, .1, '#b5322a', 0, F[2] + .16, .15);
    for (let i = 0; i < 45; i++) { const [a, b] = [(alea() - .5) * 2, -.2 - alea() * .5], [fx, fz] = at(a, b); flocons.push(fx, F[1] + alea() * H, fz); } };
  fenetre(-2.6, LZ, Math.PI); fenetre(2.2, LZ, Math.PI); fenetre(-LX, 3, Q); fenetre(LX, 3, -Q);
  { const g = new THREE.BufferGeometry(), a = new THREE.Float32BufferAttribute(flocons, 3); g.setAttribute('position', a); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: .035, toneMapped: false }))); D.anim.push((t, dt) => { for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (.25 + i % 5 * .05); if (y < F[1]) y = F[2]; a.setY(i, y); } a.needsUpdate = true; }); }
  // plafond et poutres
  for (let i = 0; i < 13; i++) boite(1 - .02, .06, 2 * LZ, nuance('#5f4030', .04), -LX + .5 + i, HT + .03, 0);
  for (const x of [-4.4, 0, 4.4]) boite(.26, .3, 2 * LZ, '#4a2e20', x, HT - .15, 0);
  for (const [x, z] of [[-LX, -LZ], [LX, -LZ], [-LX, LZ], [LX, LZ]]) boite(.34, HT, .34, '#4a2e20', x, HT / 2, z);

  // étagères : repère local, dos au mur en z = 0, face vers +z
  const W = 2 * CW + 3 * EP, HE = Y0 + 3 * (CH + EP);
  const planches = c => [[W, Y0, CD - .06, 0, Y0 / 2, CD / 2 - .02, c.f], [W, .05, .03, 0, Y0 + 1.5 * (CH + EP), .015, c.f], ...[0, 1, 2, 3].map(r => [W, EP, CD, 0, Y0 + r * (CH + EP) - EP / 2 + (r ? 0 : EP / 2 - .001), CD / 2, c.b]), ...[-1, 0, 1].map(k => [EP, HE, CD, k * (CW + EP), HE / 2, CD / 2, c.b])];
  const pose = [[-4.3, -LZ, 0], [4.3, -LZ, 0], [-LX, -1.1, Q], [LX, -1.1, -Q]];
  pose.forEach(([x, z, ry], e) => {
    const M = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), c = { b: '#c98345', f: '#7d4526' }, tmp = new THREE.Vector3();
    for (const [w, h, d, a, b, k, co] of planches(c)) { tmp.set(a, b, k).applyMatrix4(M); boite(w, h, d, co, tmp.x, tmp.y, tmp.z, ry); solide(w / 2, h / 2, d / 2, tmp.x, tmp.y, tmp.z, ry); }
    tmp.set(0, HE / 2, .02).applyMatrix4(M); boite(W, HE, .03, '#5f3320', tmp.x, tmp.y, tmp.z, ry); solide(W / 2, HE / 2, .03, tmp.x, tmp.y, tmp.z, ry);
    // fronton
    const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, .12); s.quadraticCurveTo(W * .3, .16, W * .24, .36); s.quadraticCurveTo(0, .52, -W * .24, .36); s.quadraticCurveTo(-W * .3, .16, -W / 2, .12);
    tmp.set(0, HE - .02, CD - .1).applyMatrix4(M); pl.push([new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), RAYONS[e].c, tmp.x, tmp.y, tmp.z, 0, ry]); solide(W / 2, .2, .05, ...new THREE.Vector3(0, HE + .15, CD - .06).applyMatrix4(M).toArray(), ry);
    const ct = toile(512, 128), g = ct.getContext('2d'); g.fillStyle = '#fff2da'; g.font = "800 92px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(RAYONS[e].n, 256, 70);
    const en = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .35), new THREE.MeshStandardMaterial({ map: tex(ct), transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 })); en.position.set(0, HE + .2, CD + .003).applyMatrix4(M); en.rotation.y = ry; scene.add(en);
    const l = new THREE.PointLight('#ffc27a', .28, 4.5, 1.6); l.position.set(0, HE + .1, CD + .9).applyMatrix4(M); scene.add(l); D.lampes.push(l);
    // étiquettes des six casiers (redessinées quand on range)
    const cp = toile(512, 6 * 72), tp = tex(cp), mp = new THREE.MeshStandardMaterial({ map: tp, roughness: .7 });
    for (let k = 0; k < 6; k++) { const pg = new THREE.PlaneGeometry(.98, .135), uv = pg.attributes.uv; for (let i = 0; i < 4; i++) uv.setY(i, 1 - (k + 1 - uv.getY(i)) / 6); const m = new THREE.Mesh(pg, mp); m.position.set((k % 2 - .5) * (CW + EP), Y0 + (2 - (k / 2 | 0)) * (CH + EP) - .035, CD + .012).applyMatrix4(M); m.rotation.y = ry; scene.add(m); }
    D.etageres.push({ M, Mi: M.clone().invert(), ry, toile: cp, tex: tp });
  });
  // cheminée
  const P = '#6d7480'; solide(1.25, HT / 2, .5, 0, HT / 2, -LZ + .5);
  for (let r = 0; r < 12; r++) for (let k = 0; k < 5; k++) { const y = r * .32 + .16, larg = r < 6 ? 2.5 : 2.5 - (r - 6) * .13, w = larg / 5, x = (k - 2) * w; if (r < 4 && Math.abs(x) < .8) continue; boite(w - .02, .3, r < 6 ? 1 : .8, nuance(P, .12), x, y, -LZ + (r < 6 ? .5 : .4)); }
  boite(1.7, 1.3, .06, '#1b1210', 0, .65, -LZ + .1); boite(2.9, .14, 1.2, '#7d4526', 0, 1.42, -LZ + .58); boite(2.7, .08, 1.5, '#535a66', 0, .04, -LZ + .75);
  for (const [x, r] of [[-.25, .3], [.25, -.3], [0, 0]]) pl.push([cyl(.09, .09, .8, 9), '#6a3b22', x, r ? .18 : .33, -LZ + .5, 0, r, Q]);
  mod('sock-red', -.85, .78, -LZ + 1.12, .95); mod('sock-red', .85, .78, -LZ + 1.12, .95); mod('sock-red', 0, .82, -LZ + 1.13, .85); mod('wreath-decorated', 0, 1.95, -LZ + .85, 1.05); mod('tree-snow-a', -1, 1.49, -LZ + .6, .28); mod('tree-snow-b', 1, 1.49, -LZ + .6, .28); mod('lantern-hanging', .5, 1.49, -LZ + .7, .5);
  const flammes = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(.13 - i % 3 * .025, .6, 7).translate(0, .3, 0), new THREE.MeshBasicMaterial({ color: ['#ff7a1c', '#ffb52e', '#ffe08a'][i % 3], toneMapped: false })); m.position.set((i - 3) * .11, .22, -LZ + .5 + i % 3 * .07); scene.add(m); flammes.push(m); }
  const feu = new THREE.PointLight('#ff8a3c', 1.5, 9, 1.5); feu.position.set(0, .8, -LZ + 1.45); scene.add(feu);
  D.anim.push(t => { flammes.forEach((m, i) => { m.scale.y = .75 + .35 * Math.sin(t * (7 + i) + i * 2); m.rotation.z = .15 * Math.sin(t * 5 + i); }); feu.intensity = 1.45 + .2 * Math.sin(t * 11) + .15 * Math.sin(t * 17.3); });
  // sapin et cadeaux
  mod('tree-decorated-snow', 5.3, 0, 4, 1.32); solide(.6, 1.5, .6, 5.3, 1.5, 4); [['present-a-cube', 4.2, 4.2, .9, .3], ['present-b-cube', 4.6, 3.3, .8, -.4], ['present-b-rectangle', 5.5, 3, .8, .2], ['present-a-round', 3.8, 4.6, .8, 0]].forEach(([n, x, z, s, r]) => { mod(n, x, 0, z, s, r); solide(.2, .17, .2, x, .17, z); });
  const ls = new THREE.PointLight('#ffd27a', .5, 4, 1.6); ls.position.set(4.3, 1.8, 3.2); scene.add(ls);
  // établi
  const et = (x, z, l) => { boite(l, .1, .9, '#c98345', x, .86, z); for (const a of [-1, 1]) for (const b of [-1, 1]) boite(.12, .82, .12, '#7d4526', x + a * (l / 2 - .12), .41, z + b * .34); boite(l - .3, .05, .7, '#7d4526', x, .25, z); solide(l / 2, .46, .45, x, .46, z); };
  et(-3.6, 4.35, 3.4); [['#d9432f', -4.9], ['#f3b63d', -4.7], ['#2e7fc9', -4.5]].forEach(([c, x]) => { pl.push([cyl(.07, .06, .15, 14), '#eef0f0', x, .98, 4.5], [cyl(.06, .06, .02, 14), c, x, 1.055, 4.5]); });
  pl.push([bte(.5, .03, .35), '#fff3dc', -3.2, .93, 4.25, 0, .2], [cyl(.025, .025, .4, 8), '#d9432f', -3.1, .96, 4.2, Q, .8], [bte(.3, .1, .12), '#5a626c', -2.4, .98, 4.3, 0, -.3], [cyl(.03, .03, .4, 8), '#c98345', -2.4, .98, 4.3, Q, -.3]);
  mod('nutcracker', -4, .91, 4.55, .5, 2.8); mod('bench', -.3, 0, 4.55, 1, Math.PI); solide(.55, .3, .3, -.3, .3, 4.55);
  // guirlandes et couronnes ; ampoules qui s'allument quand un rayon est fini
  for (const [x, z, ry] of [[-2.6, LZ - .2, Math.PI], [2.2, LZ - .2, Math.PI]]) for (const a of [-.5, .5]) mod('lights-colored', x + a * 1.05, 2.86, z, 1.05, ry);
  mod('wreath-decorated', -.2, 1.95, LZ - .1, 1.1, Math.PI);
  // petit train sur sa corniche, tout autour de la pièce
  const y = 2.98, cx = LX - .34, cz = LZ - .34; for (const s of [-1, 1]) { boite(2 * LX, .06, .5, '#c98345', 0, y - .03, s * (LZ - .25)); boite(.5, .06, 2 * LZ, '#c98345', s * (LX - .25), y - .03, 0); boite(2 * cx - .7, .02, .03, '#8d97a5', 0, y + .01, s * (cz - .06)); boite(2 * cx - .7, .02, .03, '#8d97a5', 0, y + .01, s * (cz + .06)); boite(.03, .02, 2 * cz - .7, '#8d97a5', s * (cx - .06), y + .01, 0); boite(.03, .02, 2 * cz - .7, '#8d97a5', s * (cx + .06), y + .01, 0); }
  const mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), ch = new THREE.CurvePath(), v = (x, z) => new THREE.Vector3(x, y, z), rc = .35;
  const C = [[cx, cz], [-cx, cz], [-cx, -cz], [cx, -cz]]; C.forEach(([x, z], i) => { const [a, b] = C[(i + 3) % 4], [c, d] = C[(i + 1) % 4], u = (p, q) => v(x + Math.sign(p - x) * rc, z + Math.sign(q - z) * rc); ch.add(new THREE.LineCurve3(u(a, b), u(a, b).clone())); const A = u(a, b), B = u(c, d); ch.curves.pop(); ch.add(new THREE.QuadraticBezierCurve3(A, v(x, z), B)); const [x2, z2] = C[(i + 1) % 4]; ch.add(new THREE.LineCurve3(B, v(x2 + Math.sign(x - x2) * rc, z2 + Math.sign(z - z2) * rc))); });
  const L = ch.getLength(), rame = ['train-locomotive', 'train-tender', 'train-wagon', 'train-wagon'].map(n => { const m = new THREE.Mesh(modele(n), mt); m.scale.setScalar(.75); scene.add(m); return m; });
  D.vitesseTrain = .5; let sT = 0; D.anim.push((t, dt) => { sT += dt * D.vitesseTrain; rame.forEach((m, i) => { const u = (((sT - i * .5) / L) % 1 + 1) % 1, p = ch.getPointAt(u), g = ch.getTangentAt(u); m.position.copy(p).y += .015; m.rotation.y = Math.atan2(g.x, g.z) - Q; }); });
  // ampoules le long des poutres : quatre groupes, un par rayon
  D.ampoules = RAYONS.map((r, k) => { const n = 22, m = new THREE.InstancedMesh(sph(.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#3a2a22', toneMapped: false }), n), o = new THREE.Object3D(), [x, z] = [[-LX + .3, -LZ + .3], [LX - .3, -LZ + .3], [-LX + .3, LZ - .3], [LX - .3, LZ - .3]][k]; for (let i = 0; i < n; i++) { const u = i / (n - 1); o.position.set(x * (1 - u), HT - .12 - Math.sin(u * Math.PI) * .5 - u * .1, z * (1 - u)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } scene.add(m); return m; });
  // lustre
  pl.push([cyl(.02, .02, .5, 6), '#3a3f47', 0, HT - .4, 0], [cyl(.16, .42, .22, 20), '#1f5f48', 0, HT - .7, 0]); const am = new THREE.Mesh(sph(.13), new THREE.MeshBasicMaterial({ color: '#ffe7b0', toneMapped: false })); am.position.set(0, HT - .82, 0); scene.add(am);
  const decor = new THREE.Mesh(fusion(pl), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 })); decor.castShadow = decor.receiveShadow = true; scene.add(decor);
  // murs, sol et plafond pour la physique
  solide(LX + 1, .5, LZ + 1, 0, -.5, 0); solide(LX + 1, .5, LZ + 1, 0, HT + .5, 0); for (const s of [-1, 1]) { solide(LX + 1, HT, .5, 0, HT / 2, s * (LZ + .5)); solide(.5, HT, LZ + 1, s * (LX + .5), HT / 2, 0); }
  // lumières
  scene.add(new THREE.HemisphereLight('#ffeeda', '#5c4234', .7));
  const sp = new THREE.SpotLight('#ffe3ba', 1.3, 16, 1.32, .5, 1); sp.position.set(0, HT - .9, 0); sp.target.position.set(0, 0, 0); sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.camera.near = .3; sp.shadow.camera.far = 10; sp.shadow.bias = -.0006; sp.shadow.normalBias = .02; sp.shadow.radius = 3; scene.add(sp, sp.target);
  D.HE = HE; D.W = W; return D;
}
