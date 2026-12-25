/* Chapeaux et accessoires faits maison, à la manière de KayKit : volumes épais et arrondis, facettes douces, dégradé du clair (en haut) au foncé (en bas).
   Accessoires.TETE[clé](L) : pièces pour fusion(), posées sur la tête. Accessoires.CORPS[clé](L, corps) : pièces qui épousent le vêtement porté (corps.r(angle, hauteur) = rayon du torse).
   Accessoires.rayures(geo, …) : découpe un modèle du pack en bandes de couleur. Repère du personnage : tête entre 1,1 et 2,1, yeux à 1,6, devant = +z. */
'use strict';
const Accessoires = (() => {
  const CREME = '#fff4e2', OR = '#f2b63a', V3 = (x, y, z) => new THREE.Vector3(x, y, z), c1 = new THREE.Color();
  /* peint une géométrie en dégradé vertical ; ombre(x, y, z, i) assombrit en plus (creux, plis) */
  function peindre(g, hex, o = {}) {
    const p = g.attributes.position, C = new Float32Array(p.count * 3); g.computeBoundingBox(); const { min, max } = g.boundingBox, h = max.y - min.y || 1, bas = o.bas == null ? .72 : o.bas; c1.set(hex); const { r, g: v, b } = c1, clair = Math.min(r, v, b);
    for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - min.y) / h, k = (bas + (1.1 - bas) * t) * (o.ombre ? o.ombre(p.getX(i), p.getY(i), p.getZ(i), i) : 1); const q = Math.min(1, k), e = Math.max(0, k - 1) * .9, f = (1 - q) * clair * .1; c1.setRGB(r * q + (1 - r) * e, v * q + (1 - v) * e, Math.min(1, b * q + (1 - b) * e + f)).convertSRGBToLinear().toArray(C, i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
  }
  const pc = (g, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o) => { g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)); return [peindre(g, hex, o), null]; };
  /* volume tendu sur une suite de points ; r : rayons [large, épais] ou nombre ; o.haut : direction de l'épaisseur ; o.clos : anneau ; o.forme(a) : profil */
  function boudin(pts, r, o = {}) {
    const n = pts.length, m = o.seg || 8, P = [], I = [], t = V3(), u = V3(), w = V3(), h = o.haut || V3(0, 0, 1);
    pts.forEach((p, i) => {
      t.copy(pts[o.clos ? (i + 1) % n : Math.min(n - 1, i + 1)]).sub(pts[o.clos ? (i + n - 1) % n : Math.max(0, i - 1)]).normalize(); const hh = typeof h === 'function' ? h(i) : h; u.crossVectors(hh, t).normalize(); w.crossVectors(t, u); const R = r[i] == null ? r[r.length - 1] : r[i], a = R.length ? R[0] : R, b = R.length ? R[1] : R;
      for (let k = 0; k < m; k++) { const q = (k + (o.tour || 0)) / m * 6.2832, f = o.forme ? o.forme(q, i) : 1; P.push(p.x + (u.x * Math.cos(q) * a + w.x * Math.sin(q) * b) * f, p.y + (u.y * Math.cos(q) * a + w.y * Math.sin(q) * b) * f, p.z + (u.z * Math.cos(q) * a + w.z * Math.sin(q) * b) * f); }
    });
    for (let i = 0; i < (o.clos ? n : n - 1); i++) for (let k = 0; k < m; k++) { const a = i * m + k, b = i * m + (k + 1) % m, c = (i + 1) % n * m + k, d = (i + 1) % n * m + (k + 1) % m; I.push(a, b, c, b, d, c); }
    if (!o.clos) for (const [s, e] of [[0, 1], [(n - 1) * m, 0]]) for (let k = 1; k < m - 1; k++) e ? I.push(s, s + k + 1, s + k) : I.push(s, s + k, s + k + 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  const courbe = (l, n) => new THREE.CatmullRomCurve3(l.map(p => V3(...p))).getPoints(n);
  const fuseau = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const galet = (x, y, z, b) => { const s = new THREE.Shape(), a = x / 2 - b, c = y / 2 - b; s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(a, c); s.lineTo(-a, c); return new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, z - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }).translate(0, 0, -z / 2 + b); };
  const boule = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz);
  /* serre-tête large et plat, posé sur les cheveux */
  const serre = (r, c, l = .075, fin = .0) => pc(boudin(fuseau(18, t => { const a = Math.PI * (fin + t * (1 - 2 * fin)); return V3(Math.cos(a) * r * 1.03, 1.6 + Math.sin(a) * r, 0); }), [[l, .035]], { seg: 6, haut: i => { const a = Math.PI * (fin + i / 18 * (1 - 2 * fin)); return V3(Math.cos(a), Math.sin(a), 0); } }), c, 0, 0, 0, 0, 0, 0, { bas: .8 });
  const etoile = (r, e, creux) => { const P = [], n = 5; for (let i = 0; i < n * 2; i++) { const p = k => { const a = k * Math.PI / n, q = k % 2 ? r * creux : r; return [Math.sin(a) * q, Math.cos(a) * q, 0]; }; const a = p(i), b = p(i + 1); P.push(...a, 0, 0, e, ...b, ...a, ...b, 0, 0, -e); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.map((v, i) => v), 3)); const ix = []; for (let i = 0; i < P.length / 3; i += 6) ix.push(i, i + 1, i + 2, i + 3, i + 4, i + 5); g.setIndex(ix.map((v, i) => i % 3 === 1 ? ix[i + 1] : i % 3 === 2 ? ix[i - 1] : v)); const f = g.toNonIndexed(); f.computeVertexNormals(); return f; };
  /* feuille de houx pliée, à pointes */
  const feuille = (l, w) => { const B = [[0, 0], [.55, .2], [.3, .33], [.95, .5], [.42, .64], [.6, .82], [0, 1.08]], P = [], tri = (a, b, c) => P.push(...a, ...b, ...c), q = (s, i, z) => [s * B[i][0] * w, B[i][1] * l, z - B[i][0] * .05], nerf = (i, z) => [0, B[i][1] * l, z + .035 * Math.sin(B[i][1] * 3)]; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (const [z, f] of [[.02, s], [-.02, -s]]) { const a = q(s, i, z), b = q(s, i + 1, z), c = nerf(i, z), d = nerf(i + 1, z); f > 0 ? (tri(c, a, b), tri(c, b, d)) : (tri(c, b, a), tri(c, d, b)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };

  const TETE = {
    bois: () => {
      const l = [serre(.56, '#5d3a22', .075, .2)], bois = (pts, r0) => pc(boudin(courbe(pts, 9), fuseau(9, t => r0 * (t > .92 ? .45 : 1 - .42 * t)), { seg: 7 }), '#b07d49', 0, 0, 0, 0, 0, 0, { bas: .62 });
      for (const s of [-1, 1]) {
        l.push(bois([[s * .2, 2.06, 0], [s * .34, 2.26, .02], [s * .5, 2.46, 0], [s * .5, 2.78, .04]], .078), bois([[s * .4, 2.33, .01], [s * .56, 2.36, .03], [s * .72, 2.5, .07]], .06), bois([[s * .5, 2.5, .01], [s * .4, 2.62, .05], [s * .32, 2.76, .1]], .055));
        l.push(pc(boudin(courbe([[s * .4, 2.0, 0], [s * .6, 2.04, .02], [s * .82, 1.96, .02]], 8), fuseau(8, t => [.02 + .125 * Math.sin(Math.PI * Math.min(1, .12 + t * .86)), .05 * (1 - .6 * t)]), { seg: 8, haut: V3(0, .25, 1) }), '#b98352'), pc(boudin(courbe([[s * .46, 2.01, .045], [s * .62, 2.035, .055], [s * .77, 1.965, .045]], 6), fuseau(6, t => [.012 + .066 * Math.sin(Math.PI * Math.min(1, .1 + t * .88)), .02]), { seg: 6, haut: V3(0, .25, 1) }), '#f2c9a8'));
      }
      return l;
    },
    houx: () => {
      const l = [pc(boudin(fuseau(23, t => V3(Math.sin(t * 6.02) * .555, 1.93 + Math.cos(t * 6.02) * -.05, Math.cos(t * 6.02) * .555)), [.055], { seg: 6, clos: 1, haut: V3(0, 1, 0) }), '#5a4427')], N = 15;
      for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.283, haut = i % 2, y = 1.93 - Math.cos(a) * .05; l.push(pc(feuille(.25, .16), haut ? '#3f9a5f' : '#2c7a4b', Math.sin(a) * .575, y + (haut ? .02 : .0), Math.cos(a) * .575, 0, a, (haut ? .9 : 1.75), { bas: .66 })); }
      for (const [a, n] of [[0, 3], [2.1, 2], [4.18, 2]]) for (let k = 0; k < n; k++) { const b = a + (k - (n - 1) / 2) * .15; l.push(pc(boule(.068), '#dd3a2c', Math.sin(b) * .66, 1.95 - Math.cos(a) * .05 + (k === 1 && n === 3 ? .085 : 0), Math.cos(b) * .66, 0, 0, 0, { bas: .55 })); }
      return l;
    },
    oreilles: L => {
      const poil = c => { const g = new THREE.IcosahedronGeometry(.215, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .075 * Math.sin(x * 31 + y * 17) * Math.cos(z * 29 - y * 13); p.setXYZ(i, x * k * .62, y * k, z * k); } g.computeVertexNormals(); return g; };
      return [serre(.575, L.tunique, .06), ...[-1, 1].flatMap(s => [pc(poil(), L.accent, s * .6, 1.57, 0), pc(new THREE.CylinderGeometry(.105, .13, .07, 12).rotateZ(-s * Math.PI / 2), L.tunique, s * .745, 1.57, 0, 0, 0, 0, { bas: .7 })])];
    },
    etoile: () => {
      const l = [serre(.56, '#2f7d50', .075, .2)], res = fuseau(40, t => V3(Math.sin(t * 25) * .055, 2.13 + t * .24, Math.cos(t * 25) * .055)); l.push(pc(boudin(res, [.014], { seg: 5, haut: V3(0, 1, 0) }), '#cfd5dc'), pc(etoile(.33, .11, .5), '#ffc83d', .0, 2.64, 0, 0, 0, .12, { bas: .74 })); return l;
    },
    nez: () => [pc(boule(.115, 1, .95, 1), '#e2382c', 0, 1.47, .575, 0, 0, 0, { bas: .55 }), pc(boule(.03, 1.3, .8, .5), '#ffb9a8', -.035, 1.525, .672, 0, 0, .4)],
    barbe: () => {
      const l = [], meche = (x, y, z, x2, y2, z2, r, c) => l.push(pc(boudin(courbe([[x, y, z], [(x * .6 + x2 * .4) * 1.12, y * .55 + y2 * .45, Math.max(z, z2) + .035], [x2, y2, z2]], 7), fuseau(7, t => [r * Math.sqrt(Math.sin(Math.PI * Math.min(.985, .3 + t * .69))) * (1 - .25 * t), r * .75 * Math.sqrt(Math.sin(Math.PI * Math.min(.985, .3 + t * .69)))]), { seg: 7 }), c, 0, 0, 0, 0, 0, 0, { bas: .78 }));
      for (const s of [-1, 1]) { meche(s * .4, 1.42, .3, s * .3, 1.0, .4, .15, '#ece6de'); meche(s * .27, 1.33, .42, s * .17, .84, .47, .16, '#f7f2ea'); }
      meche(0, 1.31, .46, .0, .72, .5, .18, '#fffaf2'); for (const s of [-1, 1]) l.push(pc(boudin(courbe([[0, 1.385, .56], [s * .13, 1.4, .575], [s * .27, 1.33, .52], [s * .37, 1.39, .44]], 9), fuseau(9, t => .02 + .078 * Math.sqrt(Math.sin(Math.PI * Math.min(.99, .24 + t * .75)))), { seg: 7 }), '#ffffff', 0, 0, 0, 0, 0, 0, { bas: .86 })); return l;
    },
  };
  TETE.oreillesPointues = (L, bas) => [-1, 1].flatMap(s => [   // les oreilles de lutin, creusées ; bas : couchées sous un grand chapeau
    pc(boudin(courbe([[s * .44, 1.58, 0], [s * .6, 1.63, -.01], [s * .75, bas ? 1.6 : 1.73, -.04], [s * .86, bas ? 1.55 : 1.86, -.08]], 8), fuseau(8, t => [t > .97 ? .012 : .13 * (1 - t) ** .7 + .012, .055 * (1 - .75 * t)]), { seg: 8, haut: V3(0, .1, 1) }), L.peau, 0, 0, 0, 0, 0, 0, { bas: .88 }),
    pc(boudin(courbe([[s * .5, 1.595, .05], [s * .61, 1.635, .045], [s * .75, bas ? 1.605 : 1.735, 0]], 6), fuseau(6, t => [.068 * (1.001 - t) ** .6 + .008, .014]), { seg: 7, haut: V3(0, .1, 1) }), L.peau, 0, 0, 0, 0, 0, 0, { bas: .74, ombre: () => .87 })]);

  /* rayon arrondi du torse : le tissu passe par-dessus les poches et les boucles sans en prendre la forme */
  const lisse = (B, a, y) => { let s = 0; for (const d of [-.14, 0, .14]) s += Math.max(B.r(a + d - .1, y), B.r(a + d, y), B.r(a + d + .1, y), B.r(a + d, y + .04), B.r(a + d, y - .04)); return s / 3; };
  /* bande de tissu qui suit le torse : a0..a1 angles (0 = devant) selon la hauteur, e = décollement */
  function nappe(corps, y0, y1, bord, coul, e = .03, nx = 12, ny = 9, o = {}) {
    const P = [], I = [], R = []; for (let j = 0; j <= ny; j++) { const y = y0 + (y1 - y0) * j / ny, [a0, a1] = bord(j / ny); for (let i = 0; i <= nx; i++) { const a = a0 + (a1 - a0) * i / nx; let r = lisse(corps, a, y); if (o.tombe && j) r = Math.max(r, R[(j - 1) * (nx + 1) + i]); R.push(r); P.push(Math.sin(a) * (r + e), y, Math.cos(a) * (r + e)); } }
    const n = P.length / 3, w = nx + 1; for (let i = 0; i < n; i++) { const y = P[i * 3 + 1], r = Math.hypot(P[i * 3], P[i * 3 + 2]), k = (r - e - .02) / r; P.push(P[i * 3] * k, y, P[i * 3 + 2] * k); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    const cote = (a, b) => I.push(a, b, a + n, b, b + n, a + n); for (let i = 0; i < nx; i++) { cote(i, i + 1); cote(ny * w + i + 1, ny * w + i); } for (let j = 0; j < ny; j++) { cote((j + 1) * w, j * w); cote(j * w + nx, (j + 1) * w + nx); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return pc(g, coul, 0, 0, 0, 0, 0, 0, o);
  }
  const CORPS = {
    echarpe: L => null,
    tablier: (L, B) => {
      const l = [], T = .74, sombre = '#' + new THREE.Color(L.accent).multiplyScalar(.82).getHexString(), arr = t => t > .8 ? 1 - (t - .8) * .7 : 1;
      l.push(nappe(B, T + .02, .4, t => [-.86 * arr(t), .86 * arr(t)], L.accent, .045, 14, 8, { tombe: 1, bas: .8 }), nappe(B, 1.1, T - .02, t => [-.62 + .12 * t * t, .62 - .12 * t * t], L.accent, .035, 10, 7, { bas: .9 }));
      l.push(nappe(B, T + .045, T - .045, () => [-Math.PI, Math.PI], sombre, .055, 32, 2, { bas: .85 }), nappe(B, .665, .53, t => [-.33 + .04 * t, .33 - .04 * t], sombre, .075, 8, 3, { tombe: 1, bas: .85 }));
      for (const s of [-1, 1]) { const a = Math.PI + s * .2, r = B.r(a, T) + .1; l.push(pc(boudin(courbe([[0, T, -r], [s * .14, T + .08, -r - .03], [s * .22, T, -r - .02], [s * .12, T - .06, -r - .02], [0, T, -r]], 10), [[.035, .018]], { seg: 6 }), L.accent), pc(boudin(courbe([[0, T, -r], [s * .06, T - .12, -r - .03], [s * .1, T - .24, -r - .03]], 5), [[.04, .015]], { seg: 6 }), L.accent)); }
      const p = B.r(.12, .66) + .1, x = Math.sin(.12) * p, z = Math.cos(.12) * p; l.push(pc(boudin([V3(x, .57, z), V3(x + .012, .76, z + .005)], [.022], { seg: 6 }), '#c98a4e'), pc(galet(.085, .085, .035, .012), '#e2382c', x + .015, .79, z + .005, 0, 0, -.08)); return l;
    },
    grelots: (L, B) => {
      const Y = 1.03, l = [pc(boudin(fuseau(27, t => { const a = t * 6.283 * 27 / 28, r = B.r(a, Y) + .025; return V3(Math.sin(a) * r, Y + .015 * Math.cos(a) * -1, Math.cos(a) * r); }), [[.042, .026]], { seg: 6, clos: 1, haut: i => V3(Math.sin(i / 28 * 6.283), 0, Math.cos(i / 28 * 6.283)) }), '#8a2b22')];
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, r = B.r(a, Y) + .075, x = Math.sin(a) * r, z = Math.cos(a) * r, y = Y - .045, R = i ? .072 : .088; l.push(pc(boule(R), OR, x, y, z, 0, 0, 0, { bas: .55 }), pc(new THREE.TorusGeometry(R * 1.0, R * .13, 5, 14).rotateX(Math.PI / 2), '#d8942a', x, y, z), pc(boule(R * .3), '#5b3a14', x + Math.sin(a) * R * .8, y - R * .52, z + Math.cos(a) * R * .8)); } return l;
    },
  };
  CORPS.echarpe = (L, B) => {
    const deux = L.tunique === L.accent ? CREME : L.tunique, l = [], anneau = (Y, r1, dec, pench) => pc(boudin(fuseau(21, t => { const a = t * 6.283 * 21 / 22, r = Math.max(.31, Math.min(.42, B.r(a, 1.1))) + r1; return V3(Math.sin(a) * r, Y - Math.cos(a) * pench, Math.cos(a) * r); }), [[.105, .085]], { seg: 8, clos: 1, haut: i => V3(Math.sin(i / 22 * 6.283), 0, Math.cos(i / 22 * 6.283)), forme: (q, i) => 1 + .07 * Math.sin(i * 1.7 + dec + q) }), L.accent, 0, 0, 0, 0, 0, 0, { bas: .74 });
    l.push(anneau(1.07, .04, 0, .03), anneau(1.17, .0, 2, .035));
    const pan = (a, y0, n, inc) => { const d = .088; for (let i = 0; i < n; i++) { const y = y0 - i * d, at = a + inc * i, r = lisse(B, at, y) + .055, g = galet(.2 + .006 * i, d + .012, .06, .02); l.push(pc(g, i % 2 ? deux : L.accent, Math.sin(at) * r, y, Math.cos(at) * r, 0, at, 0, { bas: .9 })); if (i === n - 1) for (let k = -1.5; k < 2; k++) l.push(pc(boudin([V3(0, 0, 0), V3(0, -.05, .004), V3(0, -.075, 0)], [.024, .021, .008], { seg: 5 }), i % 2 ? deux : L.accent, Math.sin(at) * r + Math.cos(at) * k * .05, y - .04, Math.cos(at) * r - Math.sin(at) * k * .05)); } };
    pan(.2, .98, 5, .0); pan(.62, .98, 3, .03); { const r = B.r(.4, 1.03) + .1; l.push(pc(boule(.11, 1.05, .95, .75), L.accent, Math.sin(.4) * r, 1.04, Math.cos(.4) * r, 0, .4, .2, { bas: .74 })); } return l;
  };

  /* Bandes de couleur sur un modèle du pack : chaque triangle est coupé aux limites des bandes. d(x, y, z) = rang le long du chapeau ; coul(rang, couleur d'origine) */
  function rayures(g0, d, coul) {
    const g = g0.toNonIndexed(), A = ['position', 'normal', 'color'].map(k => g.attributes[k]), O = [[], [], []], lire = i => { const v = A.map(a => [a.getX(i), a.getY(i), a.getZ(i)]); v.d = d(...v[0]); return v; }, mel = (a, b, t) => { const v = a.map((x, k) => x.map((y, j) => y + (b[k][j] - y) * t)); v.d = a.d + (b.d - a.d) * t; return v; };
    const poser = (p, r) => { for (let i = 1; i < p.length - 1; i++) for (const v of [p[0], p[i], p[i + 1]]) { O[0].push(...v[0]); O[1].push(...v[1]); O[2].push(...coul(r, v[2])); } };
    const couper = (p, s, sup) => { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], da = (a.d - s) * sup, db = (b.d - s) * sup; if (da >= 0) o.push(a); if (da * db < 0) o.push(mel(a, b, da / (da - db))); }); return o; };
    for (let i = 0; i < A[0].count; i += 3) { const p = [lire(i), lire(i + 1), lire(i + 2)], a = Math.floor(Math.min(p[0].d, p[1].d, p[2].d)), b = Math.floor(Math.max(p[0].d, p[1].d, p[2].d)); for (let r = a; r <= b; r++) { let q = r > a ? couper(p, r, 1) : p; if (r < b) q = couper(q, r + 1, -1); if (q.length > 2) poser(q, r); } }
    const s = new THREE.BufferGeometry();['position', 'normal', 'color'].forEach((k, i) => s.setAttribute(k, new THREE.Float32BufferAttribute(O[i], 3))); return s;
  }
  return { TETE, CORPS, rayures, peindre };
})();
