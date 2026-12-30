/* Vitrine des modèles faits à la main de « Île en blocs » : ouvre la maquette, relève ses modèles et les range dans maquettes/blocs-vitrine/modeles.json.
   Lancer : servir le dépôt (python3 -m http.server 8765), puis node outils/blocs-maquette/vitrine.js [adresse] ; les nouveaux modèles proposés sont dessinés ici, pas dans le jeu, tant qu'ils ne sont pas validés. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.goto(process.argv[2] || 'http://localhost:8765/maquettes/blocs.html'); await p.waitForSelector('#choix:not([hidden])', { timeout: 40000 });
  const l = await p.evaluate(moutons => {
    window.requestAnimationFrame = () => 0;
    const bete = m => fusion([[geoKit(m.corps, m.corps.k), pose(0, 0, 0)], ...m.pattes.map(([x, y, z]) => [geoKit(m.patte, m.patte.k), pose(x, y, z)])]);   // les moutons sont fabriqués par mouton.py
    const v = geosB.vache, vache = fusion([[v.corps, pose(0, 0, 0)], ...(v.ou || []).map(([x, y, z]) => [v.patte, pose(x, y, z)])]);
    const mur = k => LEGUMES.findIndex(l => l.cle === k), plante = (k, n = 2) => fusion([[geoBloc(ID.labour), pose(0, .375, 0, 1, 0, 0, 0, .25)], [plantes.l[mur(k)][n].geometry, pose(0, .5, 0)]]);
    const l = [];
    const ajoute = (cle, groupe, nom, dit, g, o = {}) => l.push({ cle, groupe, nom, dit, g, ...o });
    ajoute('mouton-a', 'Mouton', 'Mouton A : gros flocons', 'Corps, yeux, museau, oreilles et pieds viennent de la vache de Kenney, repeints ; seule la laine est à moi.', bete(moutons.flocons), { neuf: 1 });
    ajoute('mouton-b', 'Mouton', 'Mouton B : bourrelets', 'La laine en trois gros bourrelets, comme les crêtes du sanglier du même pack.', bete(moutons.bourrelets), { neuf: 1 });
    ajoute('mouton-c', 'Mouton', 'Mouton C : visage clair', 'La laine du A, avec un visage pêche, la couleur du museau de la vache.', bete(moutons.peche), { neuf: 1 });
    ajoute('mouton-tondu', 'Mouton', 'Mouton tondu', 'Après la tonte : le corps nu du pack, avec un petit toupet. Son visage suivra le mouton choisi.', bete(moutons.tondu), { neuf: 1 });
    ajoute('trio', 'Mouton', 'Côte à côte', 'Vache et cochon de Kenney, avec le mouton A entre eux, à la même échelle que dans le jeu. Rien à valider ici.', fusion([[vache, pose(-1.12, 0, 0)], [bete(moutons.flocons), pose(0, 0, 0)], [bete({ ...KIT.betes.cochon }), pose(1.08, 0, 0)]]), { repere: 1 });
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
  }, JSON.parse(fs.readFileSync(path.join(__dirname, '../../maquettes/blocs-vitrine/moutons.json'))));
  const f = path.join(__dirname, '../../maquettes/blocs-vitrine/modeles.json'); fs.writeFileSync(f, '[\n' + l.map(o => JSON.stringify(o)).join(',\n') + '\n]\n'); console.log(l.length + ' modèles, ' + Math.round(fs.statSync(f).size / 1024) + ' Ko'); console.log(l.map(o => o.cle + ' ' + o.n).join(', ')); await b.close();
})();
