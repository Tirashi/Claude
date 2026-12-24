/* Le décor en plus de la pièce seule (« L'atelier ») : l'horloge, les étoiles, l'avion et la marionnette pendus aux poutres ; et le chat. */
'use strict';
const plume = (w, h, f) => { const c = toile(w, h), g = c.getContext('2d'); f(g, w, h); return tex(c); };
function decorer(D) {
  const sc = D.scene, pl = [], anim = [], C = (a, b, h, c, x, y, z, rx = 0, ry = 0, rz = 0, s = 14) => pl.push([cyl(a, b, h, s), c, x, y, z, rx, ry, rz]);
  const colle = (map, w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), affiche(map)); m.position.set(x, y, z); m.rotation.y = ry; sc.add(m); return m; };
  const SOMBRE = '#7d4526', ROUGE = '#c93a2b', JAUNE = '#f0b233', CREME = '#fff2da';

  /* l'horloge */
  { const m = colle(plume(256, 256, g => { g.fillStyle = CREME; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#4a2c1c'; g.font = "800 40px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i < 13; i++) g.fillText(i, 128 + Math.sin(i * Math.PI / 6) * 98, 134 - Math.cos(i * Math.PI / 6) * 98); }), .52, .52, LX - .09, 2.3, 1.2, -Q); m.material.alphaTest = .5; C(.31, .31, .07, ROUGE, LX - .05, 2.3, 1.2, 0, 0, Q, 28);
    const ai = [.16, .21].map((l, i) => { const a = new THREE.Mesh(bte(.012, l, .022 - i * .008).translate(0, l / 2 - .02, 0), new THREE.MeshBasicMaterial({ color: '#4a2c1c' })); a.position.set(LX - .1 - i * .006, 2.3, 1.2); sc.add(a); return a; }); anim.push(t => { ai[1].rotation.x = -t * .02 + .7; ai[0].rotation.x = -t * .02 / 12 + .06; }); }
  /* suspendus aux poutres : étoiles, avion et marionnette qui se balancent */
  const pend = (x, z, l, pieces) => { const g = new THREE.Group(), m = new THREE.Mesh(fusion([[cyl(.004, .004, l, 5), '#d8c8a8', 0, -l / 2], ...pieces.map(([g, c, a = 0, b = 0, d = 0, ...r]) => [g, c, a, b - l, d, ...r])]), matMain); m.castShadow = true; g.add(m); g.position.set(x, HT - .3, z); sc.add(g); const ph = alea() * 6; anim.push(t => { g.rotation.set(Math.sin(t * .8 + ph) * .05, Math.sin(t * .23 + ph) * 1.2, Math.cos(t * .7 + ph) * .05); }); };
  const etoile = (r, c) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? r * .45 : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } return [new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .01, bevelThickness: .02, bevelSegments: 1 }), c]; };
  pend(-4.4, 1.6, .5, [etoile(.2, JAUNE)]); pend(-4.4, 2.4, .8, [etoile(.15, CREME)]); pend(4.4, -2.4, .6, [etoile(.18, JAUNE)]); pend(4.4, .6, .75, [etoile(.15, ROUGE)]); pend(-4.4, -2.6, .7, [etoile(.16, CREME)]);
  pend(4.4, 1.7, .55, [[oval(.12, 1, 1, 2.6), ROUGE], [bte(1.0, .025, .24), JAUNE, 0, .1, .1], [bte(1.0, .025, .24), JAUNE, 0, -.1, .1], [cyl(.01, .01, .2, 5), SOMBRE, -.35, 0, .1], [cyl(.01, .01, .2, 5), SOMBRE, .35, 0, .1], [bte(.36, .02, .12), JAUNE, 0, .03, -.28], [bte(.02, .18, .14), JAUNE, 0, .1, -.28], [bte(.44, .05, .02), SOMBRE, 0, 0, .32], [sph(.03), CREME, 0, 0, .33]]);
  { const T = '#2f74b5'; pend(0, 2.6, .5, [[bte(.4, .02, .03), SOMBRE, 0, .22], [bte(.03, .02, .3), SOMBRE, 0, .22], [cyl(.003, .003, .22, 4), CREME, -.15, .1], [cyl(.003, .003, .22, 4), CREME, .15, .1], [sph(.08), '#f3c49c', 0, 0], [new THREE.ConeGeometry(.08, .15, 12), ROUGE, 0, .12], [cyl(.05, .09, .2, 10), T, 0, -.18], [cyl(.018, .018, .2, 6), T, -.12, -.1, 0, 0, 0, -.9], [cyl(.018, .018, .2, 6), T, .12, -.1, 0, 0, 0, .9], [cyl(.02, .02, .2, 6), SOMBRE, -.04, -.36], [cyl(.02, .02, .2, 6), SOMBRE, .04, -.36], [bte(.05, .04, .1), ROUGE, -.04, -.46, .02], [bte(.05, .04, .1), ROUGE, .04, -.46, .02]]); }

  const m = new THREE.Mesh(fusion(pl), matMain); m.castShadow = true; sc.add(m); D.anim.push(...anim);
}

function faireChat(mat) {
  const R = '#d9823a', F = '#b8621f', B = '#fff0dc', N = '#2b1c18', g = new THREE.Group(), q = new THREE.Group(); g.add(q);
  const m = (pieces, parent = q) => { const o = new THREE.Mesh(fusion(pieces), mat); o.castShadow = true; parent.add(o); return o; };
  const corps = m([[oval(.13, .95, .95, 1.75), R], [oval(.1, .9, .7, 1.7), B, 0, -.045, .03], ...[-.1, 0, .1].map(z => [new THREE.TorusGeometry(.115 - Math.abs(z) * .12, .014, 5, 14, Math.PI), F, 0, .012, z])]);
  const tete = new THREE.Group(); q.add(tete); m([[oval(.105, 1.08, .95, .95), R], [oval(.055, 1.25, .8, .8), B, 0, -.035, .075], [sph(.014, 8, 6), '#e58f84', 0, -.012, .122], ...[-1, 1].flatMap(s => [[new THREE.ConeGeometry(.043, .09, 4), R, s * .065, .1, -.01, 0, .78, -s * .2], [new THREE.ConeGeometry(.024, .055, 4), '#e8a69a', s * .063, .095, .012, 0, .78, -s * .2]]), ...[-.03, 0, .03].map(x => [bte(.012, .05, .02), F, x, .085, .055, -.6])], tete);
  const ouverts = m([-1, 1].flatMap(s => [[oval(.022, .9, 1.1, .5), '#7fc25a', s * .045, .02, .085], [oval(.012, .7, 1.5, .5), N, s * .045, .02, .094]]), tete), fermes = m([-1, 1].map(s => [new THREE.TorusGeometry(.018, .004, 4, 8, Math.PI), N, s * .045, .015, .094, 0, 0, Math.PI]), tete);
  const pattes = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x * .065, 0, z * .13); m([[cyl(.03, .026, .16, 8), R, 0, -.07], [oval(.034, 1, .7, 1.3), B, 0, -.15, .012]], p); q.add(p); return p; });
  const queue = []; let par = new THREE.Group(); q.add(par); const racine = par; for (let i = 0; i < 6; i++) { m([[cyl(.022, .024, .085, 8), i === 5 ? B : i % 2 ? F : R, 0, .04]], par); const n = new THREE.Group(); n.position.y = .075; par.add(n); queue.push(par); par = n; }
  const POSES = { marche: { y: .24, p: 0, tx: 0, ty: .13, tz: .25, tr: 0, ro: 0, pat: 1, qx: -.9, qc: .28, qz: 0, sy: 1 }, assis: { y: .2, p: -.75, tx: 0, ty: .24, tz: .13, tr: 0, ro: 0, pat: .8, qx: -1.5, qc: .02, qz: .45, sy: 1 }, dort: { y: .1, p: 0, tx: .1, ty: -.01, tz: .2, tr: .5, ro: .35, pat: .12, qx: -1.57, qc: 0, qz: -.5, sy: .82 } }, e = { ...POSES.dort };
  const C = { g, pose: 'dort', vit: 0, joie: 0, maj(t, dt) { const c = POSES[C.pose], k = 1 - Math.exp(-dt * 7); for (const i in e) e[i] += (c[i] - e[i]) * k; const d = C.pose === 'dort', s = d ? Math.sin(t * 1.7) * .025 : 0;
    corps.position.set(0, e.y, 0); corps.rotation.set(e.p, 0, 0); corps.scale.set(1 + s * .6 + (1 - e.sy) * .8, e.sy + s, 1); tete.position.set(e.tx, e.y + e.ty, e.tz); tete.rotation.set(C.joie > 0 ? -.35 + Math.sin(t * 5) * .08 : 0, e.tr + (C.pose === 'assis' ? Math.sin(t * .6) * .35 : 0), e.ro + (C.joie > 0 ? Math.sin(t * 3) * .15 : 0));
    pattes.forEach((p, i) => { p.position.y = e.y - .04; p.scale.y = Math.max(.1, e.pat * (e.y - .03) / .17); p.visible = !d || e.pat > .3; p.rotation.x = C.vit > .1 ? Math.sin(t * 13 + (i === 0 || i === 3 ? 0 : Math.PI)) * .6 : C.pose === 'assis' && i > 1 ? -.6 : 0; });
    racine.position.set(0, e.y - (C.pose === 'assis' ? .12 : 0), C.pose === 'assis' ? -.16 : -.21); racine.rotation.set(e.qx, 0, 0); queue.forEach((o, i) => { if (i) o.rotation.set(e.qc, 0, e.qz + Math.sin(t * (C.joie > 0 ? 6 : 1.6) - i * .7) * .1); else o.rotation.z = d ? .3 : Math.sin(t * 1.6) * .15; });
    ouverts.visible = !(d || C.joie > 0) && t % 4.3 > .13; fermes.visible = !ouverts.visible; C.joie = Math.max(0, C.joie - dt); } }; return C;
}
