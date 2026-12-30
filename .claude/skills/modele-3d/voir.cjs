// Ce que verra le jeu : charge un .glb dans le Three.js du dépôt (lib/three-r188.js) et en fait une planche.
// NODE_PATH=$(npm root -g) node .claude/skills/modele-3d/voir.cjs modele.glb planche.png [mouvements.glb] [--clip nom]
//   Sans mouvement : quatre vues. Avec : une ligne de 6 moments par clip (8 clips au plus). mouvements.glb : clips à part, comme ceux de KayKit.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '../../..'), a = process.argv.slice(2), k = a.indexOf('--clip'), CLIP = k >= 0 ? a.splice(k, 2)[1] : '', [F, O, X] = a; if (!O) { console.error('usage : voir.cjs modele.glb planche.png [mouvements.glb] [--clip nom]'); process.exit(2); }
const PAGE = `<body style="margin:0"><script type="module">
import * as T from '/three.js'; const W = 230, H = 270, L = new T.GLTFLoader();
try {
  const G = await L.loadAsync('/m.glb'), A = ${X ? "(await L.loadAsync('/x.glb')).animations" : 'G.animations'}, C = A.filter(c => !'${CLIP}' || c.name === '${CLIP}').slice(0, 8), o = G.scene;
  const col = C.length ? 6 : 4, lig = C.length || 1, r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W * col, H * lig); r.toneMapping = T.ACESFilmicToneMapping; r.setScissorTest(true); r.info.autoReset = false; document.body.append(r.domElement);
  const s = new T.Scene(); s.background = new T.Color('#8d97a8'); s.add(o, new T.HemisphereLight('#fff', '#77706a', 2)); const d = new T.DirectionalLight('#fff1dc', 2.6); d.position.set(-3, 5, 4); s.add(d); const mx = new T.AnimationMixer(o);
  let tri = 0, os = 0; const mats = new Set(), tex = new Set(); o.traverse(m => { if (m.isBone) os++; if (m.isMesh) { m.frustumCulled = false; const g = m.geometry; tri += (g.index || g.attributes.position).count / 3; for (const q of [m.material].flat()) { mats.add(q.uuid); if (q.map) tex.add(q.map.image.width); } } });
  const boite = () => { o.updateMatrixWorld(true); const b = new T.Box3(), v = new T.Vector3(); o.traverse(m => { if (m.isMesh) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) b.expandByPoint(m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld)); } }); return b; };
  const b0 = boite(), t = b0.getSize(new T.Vector3()), B = b0.clone(), P = []; for (const c of C) { mx.stopAllAction(); mx.clipAction(c).play(); for (let i = 0; i < 6; i++) { mx.setTime(c.duration * i / 6); B.union(boite()); } }
  const c = B.getCenter(new T.Vector3()), z = B.getSize(new T.Vector3()), ray = Math.max(z.y, z.x, z.z) * .56, cam = new T.OrthographicCamera(-ray * W / H, ray * W / H, ray, -ray, -50, 50), vue = (i, j, v) => { cam.position.copy(c).add(new T.Vector3(...v)); cam.lookAt(c); r.setViewport(i * W, (lig - 1 - j) * H, W, H); r.setScissor(i * W, (lig - 1 - j) * H, W, H); r.info.reset(); r.render(s, cam); P.push(r.info.render.calls); };
  if (C.length) C.forEach((q, j) => { mx.stopAllAction(); mx.clipAction(q).play(); for (let i = 0; i < 6; i++) { mx.setTime(q.duration * i / 6); vue(i, j, [1, .25, .8]); } }); else [[.55, .25, 1], [0, .1, 1], [1, .1, 0], [-.45, .25, -1]].forEach((v, i) => vue(i, 0, v));
  const os_ = new Set(); o.traverse(n => os_.add(n.name)); const perdus = [...new Set(A.flatMap(q => q.tracks.map(t => t.name.split('.')[0])))].filter(n => !os_.has(n));
  window.INFO = { triangles: Math.round(tri), os, matieres: mats.size, textures: [...tex], appels: Math.max(...P), taille: t.toArray().map(x => +x.toFixed(2)), bas: +b0.min.y.toFixed(3), clips: A.map(q => q.name + ' ' + q.duration.toFixed(2) + ' s').slice(0, 40), osPerdus: perdus };
} catch (e) { window.INFO = { erreur: String(e.stack || e) }; }
</script>`;
(async () => {
  const sert = http.createServer((q, r) => { const f = { '/three.js': [path.join(R, 'lib/three-r188.js'), 'text/javascript'], '/m.glb': [F, 'model/gltf-binary'], '/x.glb': [X, 'model/gltf-binary'] }[q.url]; if (q.url === '/') return r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(PAGE); if (!f || !f[0]) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': f[1] }).end(fs.readFileSync(f[0])); }).listen(0, '127.0.0.1'); await new Promise(r => sert.on('listening', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let code = 0;
  try { const p = await b.newPage({ viewport: { width: 1400, height: 1100 } }); p.on('pageerror', e => { code = 1; console.log('ERREUR', e.message); }); await p.goto('http://127.0.0.1:' + sert.address().port + '/'); await p.waitForFunction('window.INFO', null, { timeout: 45000 }); const I = await p.evaluate('INFO'); I.ko = fs.statSync(F).size >> 10; if (I.erreur) code = 1; else fs.writeFileSync(O, Buffer.from((await p.evaluate(() => document.querySelector('canvas').toDataURL())).split(',')[1], 'base64')); console.log(JSON.stringify(I, null, 1)); }
  finally { await b.close(); sert.close(); } process.exit(code);
})();
