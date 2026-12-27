/* Vitrine des modèles faits à la main de « Île en blocs » : ouvre la maquette, relève ses modèles et les range dans maquettes/blocs-vitrine/modeles.json.
   Lancer : servir le dépôt (python3 -m http.server 8765), puis node outils/blocs-maquette/vitrine.js [adresse] ; les nouveaux modèles proposés sont dessinés ici, pas dans le jeu, tant qu'ils ne sont pas validés. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.goto(process.argv[2] || 'http://localhost:8765/maquettes/blocs.html'); await p.waitForSelector('#choix:not([hidden])', { timeout: 40000 });
  const l = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    /* le mouton : même gabarit cubique que la vache et le cochon de Cube Pets */
    const boule = (r, c, c2 = c) => { let g = new THREE.IcosahedronGeometry(r, 1); if (g.index) g = g.toNonIndexed(); return colore(g, c, c2); };
    const cube = (l, h, p, c, c2 = c, e = 5) => { let g = new THREE.SphereGeometry(1, 20, 14); g = g.toNonIndexed(); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), n = (Math.abs(x) ** e + Math.abs(y) ** e + Math.abs(z) ** e) ** (1 / e); a.setXYZ(i, x / n * l / 2, y / n * h / 2, z / n * p / 2); } g.computeVertexNormals(); return colore(g, c, c2); };
    const mouton = laine => {
      const N = '#4a3f49', N2 = '#5f525d', m = [], [L, H, P] = laine ? [.68, .62, .74] : [.6, .56, .68], y0 = .6;
      m.push([cube(L, H, P, laine ? '#e6dccb' : '#f3cdb8', laine ? '#fffaf0' : '#fbe3d4'), pose(0, y0, -.04)]);
      if (laine) { const n = 74, e = 5; for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - v * v), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r, q = (Math.abs(x) ** e + Math.abs(v) ** e + Math.abs(z) ** e) ** (1 / e), X = x / q * L / 2, Y = v / q * H / 2, Z = z / q * P / 2; if (z > .35 && Math.abs(X) < .23 && Y < .2) continue; const k = .115 + (i * 7 % 5) * .008; m.push([boule(k, Y < -.1 ? '#e2d7c4' : '#f4ecdf', '#fffaf0'), pose(X, y0 + Y, Z - .04, 1, i)]); } }
      const zf = P / 2 - .04; m.push([cube(.4, .42, .3, N, N2), pose(0, y0 + .02, zf + .06)], [cube(.25, .17, .12, '#7a6873', '#8d7a85', 4), pose(0, y0 - .1, zf + .2)]);
      for (const s of [-1, 1]) m.push([cube(.12, .14, .05, '#ffffff', '#ffffff', 3), pose(s * .115, y0 + .08, zf + .2)], [cube(.07, .09, .04, '#1d1820', '#1d1820', 3), pose(s * .1, y0 + .075, zf + .222)], [cube(.03, .03, .03, '#2a2229'), pose(s * .05, y0 - .07, zf + .262)], [cube(.22, .1, .07, N, N2, 3), pose(s * .29, y0 + .12, zf + .03, 1, 0, 0, s * -.35)]);
      if (laine) for (const [x, y, z, r] of [[0, .27, .05, .13], [-.13, .24, .03, .11], [.13, .24, .03, .11], [0, .24, .14, .1]]) m.push([boule(r, '#f4ecdf', '#fffaf0'), pose(x, y0 + y, zf + z)]); else m.push([boule(.09, '#f4ecdf', '#fffaf0'), pose(0, y0 + .24, zf + .08)]);
      m.push([boule(laine ? .12 : .08, '#f4ecdf', '#fffaf0'), pose(0, y0 + .08, -P / 2 - .08)]);
      for (const x of [-.18, .18]) for (const z of [-.24, .2]) m.push([cube(.16, .4, .17, '#3a3139', N), pose(x, .2, z)]);
      return fusion(m);
    };
    const v = geosB.vache, vache = fusion([[v.corps, pose(0, 0, 0)], ...(v.ou || []).map(([x, y, z]) => [v.patte, pose(x, y, z)])]);
    const mur = k => LEGUMES.findIndex(l => l.cle === k), plante = (k, n = 2) => fusion([[geoBloc(ID.labour), pose(0, .375, 0, 1, 0, 0, 0, .25)], [plantes.l[mur(k)][n].geometry, pose(0, .5, 0)]]);
    const l = [];
    const ajoute = (cle, groupe, nom, dit, g, o = {}) => l.push({ cle, groupe, nom, dit, g, ...o });
    ajoute('mouton', 'Propositions', 'Mouton', 'Pas encore dans le jeu. Aucun mouton dans les packs : dessiné au gabarit de la vache de Kenney. Il donnerait de la laine.', mouton(true), { neuf: 1 });
    ajoute('tondu', 'Propositions', 'Mouton tondu', 'Pas encore dans le jeu. Après la tonte, le temps que la laine repousse.', mouton(false), { neuf: 1 });
    ajoute('vache', 'Propositions', 'Vache (repère)', 'Celle du pack Cube Pets de Kenney, pour comparer la taille et le style. Rien à valider ici.', vache, { repere: 1 });
    ajoute('houe', 'Ferme', 'Houe', 'Aucune houe dans les packs de KayKit.', geos[ID.houe]);
    ajoute('labour', 'Ferme', 'Terre retournée', 'Le bloc sec du potager, avec ses sillons.', geoBloc(ID.labour));
    ajoute('auge', 'Ferme', 'Foin dans l’auge', 'L’auge et la botte viennent de KayKit ; c’est leur assemblage qui est à moi.', fusion([[geoBloc(ID.auge), pose(0, 0, 0)], [geoBloc(ID.foin), new THREE.Matrix4().compose(V(0, -.05, 0), new THREE.Quaternion(), V(.74, .42, .36))]]));
    ajoute('pousse', 'Ferme', 'Pousse d’arbre', 'À replanter : elle devient un arbre.', geoBloc(ID.pousse));
    const F = 'Le légume vient du Restaurant Bits de KayKit ; ses feuilles sont à moi.';
    ajoute('carotte', 'Potager', 'Carottes', F, plante('carotte')); ajoute('laitue', 'Potager', 'Laitue', F, plante('laitue')); ajoute('tomate', 'Potager', 'Tomates', 'Les tomates viennent de KayKit ; le tuteur et les feuilles sont à moi.', plante('tomate')); ajoute('oignon', 'Potager', 'Oignons', F, plante('oignon')); ajoute('patate', 'Potager', 'Pommes de terre', F, plante('patate'));
    ajoute('citrouille', 'Potager', 'Potiron en train de pousser', 'Mûr, il n’a plus de feuilles du tout : c’étaient elles, les triangles verts.', plante('citrouille', 1));
    for (const r of PLATS) ajoute('plat-' + r.cle, 'Plats', r.nom, 'Vaisselle et aliments de KayKit, assemblés et colorés par moi.', geoBloc(ID[r.cle]));
    ajoute('graines', 'Ferme', 'Sachet de graines', 'Le petit sac affiché dans la barre, sous le légume choisi.', fusion([[colore(new THREE.CylinderGeometry(.34, .46, .62, 12).toNonIndexed(), '#b98a55', '#dcb887'), pose(0, -.32, 0)], [colore(new THREE.TorusGeometry(.35, .06, 6, 14).rotateX(Math.PI / 2).toNonIndexed(), '#e9cda2'), pose(0, 0, 0)]]));
    const b64 = a => { const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
    return l.map(({ g, ...o }) => { if (g.index) g = g.toNonIndexed(); g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()), t = g.boundingBox.getSize(V()), k = Math.max(t.x, t.y, t.z) / 2, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, n = P.count, p = new Int16Array(n * 3), q = new Int8Array(n * 3), r = new Uint8Array(n * 3), un = N.array instanceof Int8Array ? 127 : 1;
      for (let i = 0; i < n; i++) { [[P.getX(i), c.x], [P.getY(i), c.y], [P.getZ(i), c.z]].forEach(([v, m], a) => { p[i * 3 + a] = Math.round((v - m) / k * 32767); }); [N.getX(i), N.getY(i), N.getZ(i)].forEach((v, a) => { q[i * 3 + a] = Math.max(-127, Math.min(127, Math.round((Math.abs(v) > 1.01 ? v / 127 : v) * 127))); }); [C.getX(i), C.getY(i), C.getZ(i)].forEach((v, a) => { r[i * 3 + a] = Math.round(Math.sqrt(Math.max(0, Math.min(1, v))) * 255); }); }
      return { ...o, haut: +(t.y / k).toFixed(3), taille: +Math.max(t.x, t.y, t.z).toFixed(2), n: n / 3, p: b64(p), q: b64(q), c: b64(r) }; });
  });
  const f = path.join(__dirname, '../../maquettes/blocs-vitrine/modeles.json'); fs.writeFileSync(f, '[\n' + l.map(o => JSON.stringify(o)).join(',\n') + '\n]\n'); console.log(l.length + ' modèles, ' + Math.round(fs.statSync(f).size / 1024) + ' Ko'); console.log(l.map(o => o.cle + ' ' + o.n).join(', ')); await b.close();
})();
