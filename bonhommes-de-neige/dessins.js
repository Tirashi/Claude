/* Bonshommes de neige : dessins des décors, des tenues à gagner, du lutin, de l'écureuil et du chien.
   Rien que du dessin : chaque fonction reçoit le contexte g et c = { T, n (nuit de 0 à 1), t (teinte d'une couleur selon l'heure), halo, … }.
   L'origine est au sol, au milieu de l'objet. */
(() => {
'use strict';
const TAU = Math.PI * 2;
const forme = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const rond = (g, c, x, y, r, ry = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, TAU); g.fill(); };
const rect = (g, c, x, y, l, h, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, l, h, r); g.fill(); };
const trait = (g, c, e, ...p) => { g.strokeStyle = c; g.lineWidth = e; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const etoile = (g, c, x, y, r, a = 0) => forme(g, c, Array.from({ length: 10 }, (_, i) => { const q = a - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; return [x + Math.cos(q) * k, y + Math.sin(q) * k]; }));
const neige = (g, c, x, y, l, h = 4) => { rond(g, c.neige, x, y, l, h); };
const BOULES = ['#ff5a4d', '#ffd14a', '#5fb4ff', '#ff9ad0'];

const decors = {
  porte: { nom: 'Lanterne', l: 13, h: 50, d(g, c, o) { // lanterne
    const a = o.off ? 0 : 1, v = .85 + .15 * Math.sin(c.T * 9) * Math.sin(c.T * 5.3);
    if (a) { c.halo(g, 9, -30, 30 + 70 * c.n * v, '#ffb545' + (c.n > .3 ? '88' : '44')); }
    trait(g, c.t('#4a3b46'), 4, [-9, 2], [-9, -48], [9, -48], [9, -42]); rect(g, c.t('#3a2f3a'), 1, -42, 16, 4, 2); rect(g, c.t('#3a2f3a'), 2, -20, 14, 4, 2);
    rect(g, a ? '#ffd98a' : c.t('#8d92a8'), 3, -38, 12, 18, 2); if (a) { g.fillStyle = '#ff8a3c'; g.beginPath(); g.moveTo(9, -35 - v * 2); g.quadraticCurveTo(14, -26, 9, -23); g.quadraticCurveTo(4, -26, 9, -35 - v * 2); g.fill(); }
    trait(g, c.t('#3a2f3a'), 1.6, [9, -38], [9, -35]); neige(g, c, -9, 0, 9); rond(g, c.neige, 0, -50, 11, 3); } },
  lune: { nom: 'Lune sur pied', l: 20, h: 66, d(g, c, o) {
    trait(g, c.t('#5b4a63'), 4, [0, 2], [0, -26]); c.halo(g, 0, -44, 24 + 46 * c.n, '#fff0b8' + (c.n > .3 ? '99' : '44'));
    g.save(); g.translate(0, -45); g.rotate(-.35 + Math.sin(c.T * 1.1) * .05); g.fillStyle = '#ffe9a3'; g.beginPath(); g.arc(0, 0, 20, Math.PI * .32, Math.PI * 1.68); g.quadraticCurveTo(-9, 0, 20 * Math.cos(Math.PI * .32), 20 * Math.sin(Math.PI * .32)); g.fill();
    g.strokeStyle = '#a8823c'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); if (o.saut > .1) { g.moveTo(-12, -5); g.lineTo(-8, -5); } else g.arc(-10, -6, 2.4, .2, Math.PI - .2); g.stroke(); g.beginPath(); g.arc(-7, 4, 4, .3, 1.7); g.stroke(); g.restore(); neige(g, c, 0, 0, 11); } },
  etoile: { nom: 'Étoile du sapin', l: 15, h: 34, d(g, c, o) {
    if (!o.cime) { trait(g, c.t('#5b4a63'), 3, [0, 2], [0, -14]); neige(g, c, 0, 0, 8, 3); }
    const y = o.cime ? -2 : -22; c.halo(g, 0, y, 26 + 14 * c.n + Math.sin(c.T * 3) * 3, '#ffe39a99'); etoile(g, '#ffc93c', 0, y, 14, Math.sin(c.T * 1.6) * .08); etoile(g, '#ffe59a', 0, y, 8, Math.sin(c.T * 1.6) * .08); } },
  cheminee: { nom: 'Luge', l: 30, h: 26, d(g, c) {
    const b = c.t('#b9743f'), f = c.t('#8a5430'), r = c.t('#c9372f'); g.strokeStyle = r; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-30, 0); g.lineTo(18, 0); g.quadraticCurveTo(36, -1, 30, -16); g.stroke();
    for (const x of [-20, 0, 16]) trait(g, f, 3, [x, 0], [x, -9]); rect(g, b, -29, -13, 52, 5, 2); rect(g, f, -29, -9, 52, 2); g.strokeStyle = c.t('#e8d9c0'); g.lineWidth = 1.6; g.beginPath(); g.moveTo(29, -14); g.quadraticCurveTo(18, -30, 6, -14); g.stroke(); rond(g, c.neige, -8, -14, 15, 3); } },
  sapin: { nom: 'Petit sapin', l: 26, h: 76, d(g, c, o) {
    const v = c.t('#2f7d5c'), s = c.t('#256549'); rect(g, c.t('#6b4632'), -4, -12, 8, 14); for (const [y, l, h] of [[-8, 27, 30], [-28, 21, 27], [-46, 14, 25]]) { forme(g, v, [[0, y - h], [l, y], [-l, y]]); forme(g, s, [[0, y - h], [l, y], [l * .2, y]]); trait(g, c.neige, 3, [-l + 2, y], [-l * .4, y - 2]); }
    const P = [[-15, -12], [12, -14], [0, -20], [-9, -31], [10, -33], [1, -40], [-5, -50], [6, -53]];
    for (let i = 0; i < (o.n || 0); i++) { const [x, y] = P[i], a = .5 + .5 * Math.sin(c.T * 2.3 + i * 2); if (c.n > .3) { g.globalAlpha = a; c.halo(g, x, y, 11, BOULES[i % 4] + 'aa'); g.globalAlpha = 1; } rond(g, BOULES[i % 4], x, y, 3.6); rond(g, 'rgba(255,255,255,.7)', x - 1.1, y - 1.2, 1); }
    neige(g, c, 0, 0, 18); } },
  renard: { nom: 'Niche', l: 32, h: 48, d(g, c, o) {
    rect(g, c.t('#a8623f'), -24, -26, 48, 28); for (const x of [-12, 0, 12]) trait(g, c.t('#8a4d31'), 1.2, [x, -26], [x, 0]); forme(g, c.t('#a8623f'), [[-24, -25], [0, -43], [24, -25]]); g.fillStyle = c.t('#4a2c2c'); g.beginPath(); g.roundRect(-11, -24, 22, 26, [11, 11, 0, 0]); g.fill();
    if (c.dort) { const z = c.t('#e0752f'), y = -6 + Math.sin(c.T * 1.6) * .6; rond(g, z, 0, y, 10, 7); forme(g, z, [[-8, y - 3], [-7, y - 12], [-1, y - 6]]); forme(g, z, [[8, y - 3], [7, y - 12], [1, y - 6]]); rond(g, c.t('#fff3e2'), 0, y + 3, 6, 4); rond(g, c.t('#2a2440'), 0, y + 1, 1.7, 1.3); for (const s of [-1, 1]) trait(g, c.t('#2a2440'), 1.3, [s * 6, y - 1], [s * 3.4, y - .4]); }
    trait(g, c.neige, 7, [-29, -22], [0, -45], [29, -22]); rect(g, c.t('#f0d9a8'), -9, -33, 18, 6, 2); neige(g, c, -20, 1, 12); neige(g, c, 21, 1, 11); } },
  hibou: { nom: 'Nichoir', l: 16, h: 78, d(g, c, o) {
    trait(g, c.t('#6b4632'), 5, [0, 2], [0, -44]); rect(g, c.t('#5a93b8'), -13, -68, 26, 27, 2); trait(g, c.neige, 6, [-17, -65], [0, -80], [17, -65]); rond(g, c.t('#26364f'), 0, -56, 6); trait(g, c.t('#6b4632'), 2.6, [0, -47], [0, -45]);
    const s = Math.max(0, Math.sin(c.T * .45)) > .55 || o.saut > .05 ? 1 : 0; if (s) { const y = -55 + Math.abs(Math.sin(c.T * 5)) * -1.4; rond(g, c.t('#e2653f'), 0, y, 5); forme(g, '#ffc24a', [[4, y - 1.6], [10, y], [4, y + 1.6]]); rond(g, '#241a2e', 1.6, y - 1.6, 1.1); } neige(g, c, 0, 0, 10); } },
  ciel: { nom: 'Horloge', l: 17, h: 84, d(g, c) {
    const f = c.t('#33415e'); rect(g, f, -4, -56, 8, 58, 2); rect(g, f, -10, -6, 20, 8, 3); c.halo(g, 0, -68, 20 + 26 * c.n, '#ffe6a866'); rond(g, f, 0, -68, 18); rond(g, c.n > .4 ? '#ffeec2' : '#fbf7ee', 0, -68, 14.5);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; trait(g, '#5b5570', i % 3 ? 1 : 2, [Math.cos(a) * 12, -68 + Math.sin(a) * 12], [Math.cos(a) * 13, -68 + Math.sin(a) * 13]); }
    const d = c.date, m = d.getMinutes(), h = d.getHours() % 12 + m / 60, ah = h * TAU / 12 - Math.PI / 2, am = m * TAU / 60 - Math.PI / 2; trait(g, '#2a2440', 2.6, [0, -68], [Math.cos(ah) * 7, -68 + Math.sin(ah) * 7]); trait(g, '#2a2440', 1.7, [0, -68], [Math.cos(am) * 11, -68 + Math.sin(am) * 11]); rond(g, '#d8413a', 0, -68, 1.7); rond(g, c.neige, 0, -86, 11, 3.4); neige(g, c, 0, 0, 13); } },
  tempete: { nom: 'Moulin à vent', l: 28, h: 88, d(g, c, o) {
    forme(g, c.t('#e9dccb'), [[-9, -52], [9, -52], [15, 2], [-15, 2]]); forme(g, c.t('#cdbda9'), [[3, -52], [9, -52], [15, 2], [5, 2]]); forme(g, c.t('#b4493c'), [[-12, -51], [0, -68], [12, -51]]); g.fillStyle = c.t('#5a3340'); g.beginPath(); g.roundRect(-5, -14, 10, 16, [5, 5, 0, 0]); g.fill(); rond(g, c.n > .3 ? '#ffcf73' : c.t('#6d86a8'), 0, -32, 3.6);
    g.save(); g.translate(0, -54); g.rotate(o.tour || 0); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); trait(g, c.t('#6b4632'), 2, [0, 0], [0, -30]); rect(g, c.t('#fbf3e6'), 1, -30, 8, 21, 1); for (const y of [-25, -19, -13]) trait(g, c.t('#cdbda9'), .9, [1, y], [9, y]); } rond(g, c.t('#6b4632'), 0, 0, 3.2); g.restore(); neige(g, c, 0, 1, 19); } },
  cinq: { nom: 'Feu de camp', l: 22, h: 34, d(g, c, o) {
    const p = o.saut > .05 ? 1.25 : 1; c.halo(g, 0, -12, (40 + 80 * c.n) * (1 + .06 * Math.sin(c.T * 8)), '#ff9a3c' + (c.n > .3 ? '77' : '44')); for (let i = -2; i <= 2; i++) rond(g, c.t('#8d92a8'), i * 9, 1, 5, 3.6); trait(g, c.t('#6b4632'), 6, [-15, 0], [11, -7]); trait(g, c.t('#7d5439'), 6, [15, 0], [-11, -7]);
    for (const [k, col, w] of [[1, '#ff7a2f', 12], [.72, '#ffb13c', 8.5], [.42, '#ffe59a', 5]]) { const h = 34 * k * p * (1 + .1 * Math.sin(c.T * 11 + k * 7)), s = Math.sin(c.T * 6 + k * 4) * 3; g.fillStyle = col; g.beginPath(); g.moveTo(s, -5 - h); g.quadraticCurveTo(w + s * .4, -5 - h * .35, w * .7, -4); g.quadraticCurveTo(0, 0, -w * .7, -4); g.quadraticCurveTo(-w + s * .4, -5 - h * .4, s, -5 - h); g.fill(); } } },
  geant: { nom: 'Toise', l: 14, h: 120, d(g, c, o) { // à l'échelle des bonshommes ; elle s'allonge avec le plus grand
    const u = c.cm / c.k, n = Math.round((o.cm || 150) / 50), H = n * 50 * u, encre = c.t('#5a3340'); rect(g, c.t('#e9c46a'), -7, -H, 14, H + 4, 2); rect(g, c.t('#d2a94c'), 3, -H, 4, H + 4, 1); g.fillStyle = c.t('#5a3340'); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '600 9px Outfit,system-ui,sans-serif';
    for (let i = 1; i <= n; i++) { const y = -i * 50 * u; g.fillStyle = encre; g.fillRect(-7, y, i % 2 ? 6 : 14, 1.4); if (!(i % 2)) { g.fillStyle = c.n > .4 ? '#e8ecff' : encre; g.fillText(i / 2 + ' m', -10, y); } } forme(g, c.t('#d8413a'), [[0, -H - 20], [20, -H - 14], [0, -H - 7]]); trait(g, c.t('#5a3340'), 2, [0, -H], [0, -H - 20]); neige(g, c, 0, 1, 13); } },
};

/* Chapeaux gagnés : l'origine est au bord du chapeau, r = rayon de la tête */
const chapeaux = {
  couronne(g, c, r) { const p = [[-.72, .06], [-.82, -.62], [-.42, -.28], [0, -.85], [.42, -.28], [.82, -.62], [.72, .06]]; forme(g, '#f5b82e', p.map(([x, y]) => [x * r, y * r])); rect(g, '#d9962a', -r * .74, -r * .08, r * 1.48, r * .18, r * .06); for (const [x, y] of [[-.82, -.66], [0, -.9], [.82, -.66]]) rond(g, '#ffe59a', x * r, y * r, r * .1); for (const x of [-.42, 0, .42]) rond(g, x ? c : '#ffffff', x * r, 0, r * .075); },
  sorcier(g, c, r) { g.save(); g.rotate(.08); g.fillStyle = '#3a2f63'; g.beginPath(); g.moveTo(-r * .62, 0); g.quadraticCurveTo(-r * .28, -r * .8, r * .05, -r * 1.35); g.quadraticCurveTo(r * .3, -r * 1.75, r * .75, -r * 1.45); g.quadraticCurveTo(r * .42, -r * 1.4, r * .42, -r * 1.05); g.quadraticCurveTo(r * .48, -r * .5, r * .62, 0); g.fill(); rond(g, '#4b3d7c', 0, 0, r * 1.12, r * .17); rect(g, c, -r * .6, -r * .27, r * 1.2, r * .2, r * .03); etoile(g, '#ffd14a', r * .1, -r * .68, r * .17, .2); g.restore(); },
  peruvien(g, c, r) { for (const s of [-1, 1]) { g.fillStyle = c; g.beginPath(); g.moveTo(s * r * .95, 0); g.quadraticCurveTo(s * r * 1.12, r * .7, s * r * .8, r * .95); g.quadraticCurveTo(s * r * .62, r * .5, s * r * .6, 0); g.fill(); trait(g, '#ffffff', r * .07, [s * r * .8, r * .92], [s * r * .86, r * 1.4]); rond(g, '#ffd14a', s * r * .86, r * 1.46, r * .12); }
    g.fillStyle = c; g.beginPath(); g.moveTo(-r * .94, r * .1); g.bezierCurveTo(-r * .85, -r * 1.15, r * .85, -r * 1.15, r * .94, r * .1); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = r * .09; g.beginPath(); for (let i = 0; i <= 8; i++) g[i ? 'lineTo' : 'moveTo']((-.8 + i * .2) * r, (i % 2 ? -.32 : -.12) * r); g.stroke(); rond(g, '#ffd14a', 0, -r * .88, r * .19); },
  renne(g, c, r) { for (const s of [-1, 1]) { trait(g, '#8a5a3a', r * .13, [s * r * .4, 0], [s * r * .62, -r * .6], [s * r * .5, -r * 1.12]); trait(g, '#8a5a3a', r * .11, [s * r * .62, -r * .6], [s * r * 1.05, -r * .85]); trait(g, '#8a5a3a', r * .1, [s * r * .57, -r * .86], [s * r * .85, -r * 1.2]); } g.strokeStyle = c; g.lineWidth = r * .15; g.beginPath(); g.arc(0, r * .62, r * .92, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); for (const s of [-1, 1]) rond(g, '#ffd14a', s * r * .4, -r * .06, r * .1); },
};
/* Accessoires : r = tête, R = ventre, y = centre de la tête, f = décalage du regard */
const accessoires = {
  noeud(g, c, r, y) { const Y = y + r * .92; for (const s of [-1, 1]) forme(g, c, [[0, Y], [s * r * .52, Y - r * .28], [s * r * .52, Y + r * .28]]); rond(g, 'rgba(255,255,255,.75)', 0, Y, r * .13); },
  moustache(g, c, r, y, R, f) { g.fillStyle = '#4a2f2a'; const Y = y + r * .3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(f, Y - r * .08); g.quadraticCurveTo(f + s * r * .32, Y - r * .14, f + s * r * .62, Y - r * .1); g.quadraticCurveTo(f + s * r * .5, Y + r * .2, f, Y + r * .1); g.fill(); } },
  pipe(g, c, r, y, R, f, T) { const X = f + r * .3, Y = y + r * .5; trait(g, '#6b4632', r * .09, [X, Y], [X + r * .5, Y + r * .16]); rect(g, '#8a5430', X + r * .4, Y - r * .1, r * .28, r * .34, r * .08); for (let i = 0; i < 3; i++) { const t = (T * .3 + i / 3) % 1; g.globalAlpha = .8 * Math.sin(Math.PI * t); g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.arc(X + r * (.55 + Math.sin(t * 6 + i) * .12 + t * .3), Y - r * (.15 + t * 1.7), r * (.08 + t * .12), 0, TAU); g.stroke(); } g.globalAlpha = 1; },
  balai(g, c, r, y, R) { const X = R * 1.32, Y = y + r * .84 + R * .8; trait(g, '#8a5a3a', R * .075, [X + R * .12, Y + R * .75], [X - R * .1, Y - R * .75]); const a = [X - R * .1, Y - R * .7]; forme(g, '#e0b04a', [[a[0] - R * .09, a[1]], [a[0] - R * .34, a[1] - R * .72], [a[0] + R * .16, a[1] - R * .78], [a[0] + R * .09, a[1]]]); for (const k of [-.18, -.04, .08]) trait(g, '#b98830', R * .03, [a[0] + k * R * .4, a[1] - R * .1], [a[0] + k * R, a[1] - R * .68]); trait(g, c, R * .09, [a[0] - R * .13, a[1] - R * .06], [a[0] + R * .12, a[1] - R * .09]); },
};
const cape = (g, c, r, y, R, by, T) => { const o = Math.sin(T * 1.8) * R * .06; g.fillStyle = c; g.beginPath(); g.moveTo(-r * .72, y + r * .62); g.quadraticCurveTo(-R * 1.25, by - R * .3, -R * 1.3 + o, by + R * .95); g.quadraticCurveTo(0, by + R * 1.2, R * 1.3 + o, by + R * .95); g.quadraticCurveTo(R * 1.25, by - R * .3, r * .72, y + r * .62); g.fill(); g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.moveTo(R * .5, by - R * .4); g.lineTo(R * 1.3 + o, by + R * .95); g.lineTo(R * .7, by + R * 1.05); g.fill(); };

function lutin(g, c, u, t) { // u = échelle, t = âge en secondes ; il sort, râle, rentre
  g.save(); g.scale(u, u); const s = Math.min(1, t * 4) * Math.min(1, Math.max(0, (4.2 - t) * 4)); g.translate(0, (1 - s) * 8); g.globalAlpha = s; const r = Math.sin(c.T * 14) * (t > .6 && t < 2.4 ? 1 : 0);
  forme(g, '#2f9566', [[-8, 0], [-6, -14], [6, -14], [8, 0]]); trait(g, '#2f9566', 3.4, [5, -12], [12, -17 - r * 2]); rond(g, '#f3c9a5', 12.4, -18 - r * 2, 2.2); trait(g, '#2f9566', 3.4, [-5, -12], [-9, -6]); rond(g, '#f3c9a5', 0, -19, 6.4); for (const x of [-1, 1]) forme(g, '#f3c9a5', [[x * 5, -21], [x * 11, -23], [x * 5, -17]]);
  forme(g, '#d8413a', [[-7, -22], [2 + r, -38], [7, -22]]); rond(g, '#ffd14a', 2 + r, -38, 2); rect(g, '#fff3e6', -7.4, -24, 14.8, 3.6, 1.8); for (const x of [-1, 1]) { rond(g, '#2a2440', x * 2.4, -18.6, 1); trait(g, '#7a4a34', 1, [x * 4, -21.4], [x * 1.4, -20.4]); } g.fillStyle = '#7a3a34'; g.beginPath(); g.ellipse(0, -15.4, 1.6, .8 + Math.abs(r), 0, 0, TAU); g.fill(); g.restore();
}
function ecureuil(g, c, t) {
  const s = Math.min(1, t * 3) * Math.min(1, Math.max(0, (4 - t) * 3)), f = c.t('#b5562e'); g.save(); g.scale(s, s); g.translate(0, -Math.abs(Math.sin(t * 5)) * 3); g.fillStyle = f; g.beginPath(); g.moveTo(-6, 0); g.bezierCurveTo(-26, 0, -26, -30, -12, -30); g.bezierCurveTo(-3, -30, -6, -19, -11, -20); g.bezierCurveTo(-12, -10, -4, -10, -2, -2); g.fill();
  rond(g, f, 0, -9, 7, 9.5); rond(g, c.t('#f7dfc4'), 2, -8, 4, 6.5); rond(g, f, 4, -20, 6); forme(g, f, [[1, -24], [2, -31], [6, -25]]); rond(g, '#241a2e', 6, -21, 1.1); rond(g, '#241a2e', 10, -19, 1); rond(g, c.t('#8a5430'), 8, -11, 3, 3.6); g.restore();
}
function chien(g, c, o) { // border collie ; o.s = sens, o.pas = phase de course ou null s'il est assis
  const N = c.t('#2b2a3a'), B = c.t('#fbf7f2'), F = c.t('#c98a5a'); g.save(); g.scale(o.s, 1);
  const q = Math.sin(c.T * (o.pas == null ? 13 : 5)) * .35;
  if (o.pas == null) {
    g.save(); g.translate(-13, -6); g.rotate(q); trait(g, N, 7, [0, 0], [-13, -6]); trait(g, B, 6, [-14, -6.5], [-18, -9]); g.restore();
    g.fillStyle = N; g.beginPath(); g.moveTo(-16, 1); g.quadraticCurveTo(-18, -20, 2, -32); g.lineTo(10, -26); g.quadraticCurveTo(11, -10, 6, 1); g.fill(); g.fillStyle = B; g.beginPath(); g.moveTo(4, -28); g.quadraticCurveTo(14, -20, 9, -8); g.lineTo(4, -8); g.fill(); for (const x of [4, 9]) trait(g, B, 4.4, [x, -12], [x, 0]); g.translate(6, -36);
  } else {
    const p = o.pas, y = Math.abs(Math.sin(p)) * -4; g.translate(0, y); for (const [x, d, w] of [[-14, 0, N], [-9, 2.4, B], [11, 3.3, N], [15, .7, B]]) { const a = Math.sin(p + d) * .85; trait(g, w, 4.4, [x, -15], [x + Math.sin(a) * 8, -8], [x + Math.sin(a) * 13, -1 - Math.max(0, Math.cos(p + d)) * 4]); }
    g.save(); g.translate(-18, -22); g.rotate(.2 + q * .5); trait(g, N, 6.5, [0, 0], [-15, -5]); trait(g, B, 5.5, [-15, -5], [-20, -7]); g.restore(); rond(g, N, -2, -20, 20, 8.5); rond(g, B, 13, -18, 8, 8); g.translate(20, -30);
  }
  rond(g, N, 0, 0, 9.5, 8.5); forme(g, N, [[-7, -4], [-8, -15], [0, -8]]); forme(g, N, [[2, -8], [6, -15], [8, -4]]); g.fillStyle = B; g.beginPath(); g.moveTo(1, -8); g.quadraticCurveTo(5, -2, 17, 1); g.quadraticCurveTo(17, 6, 8, 7); g.quadraticCurveTo(1, 7, 1, -8); g.fill(); rond(g, F, -2, 4, 3.4, 2.6); rond(g, '#241a2e', 17, 1.6, 2.2); rond(g, '#ffffff', 4.6, -2, 2); rond(g, '#241a2e', 5, -2, 1.4);
  if (o.pas == null) { g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(11, 8.5 + Math.abs(q) * 3, 2.4, 4, 0, 0, TAU); g.fill(); } g.restore();
}
/* Boule écrasée sur l'écran : s = graine */
function tache(g, col, r, s) { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, k = r * (.72 + .28 * Math.sin(a * 5 + s) * Math.sin(a * 3 + s * 2.1)); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } g.fill(); for (let i = 0; i < 9; i++) { const a = i * 2.4 + s, d = r * (.95 + .3 * Math.abs(Math.sin(i * 7 + s))); rond(g, col, Math.cos(a) * d, Math.sin(a) * d, r * (.05 + .08 * Math.abs(Math.cos(i * 3 + s)))); } }
function coeur(g, x, y, r) { g.fillStyle = '#ff6b7d'; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y - r * .2, x - r * .7, y - r * 1.3, x, y - r * .4); g.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.7, y - r * .2, x, y + r); g.fill(); }
window.NeigeDessins = { decors, chapeaux, accessoires, cape, lutin, ecureuil, chien, tache, coeur, etoile };
})();
