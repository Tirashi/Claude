// Planche de contrôle d'un personnage de la page : node planche.cjs <sortie.png> <hash, ex. s=h&v=1&c=1&b=1> [mouvement=Idle_Loop] [instant 0..1=0]
// 12 vues : en pied face, profil, dos, isométrique ; visage face, profil, 3/4 arrière ; mains g. et d. ; pieds côté, face, iso.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..');
const [out, hash, mvt = 'Idle_Loop', inst = '0'] = process.argv.slice(2), mt = { js: 'text/javascript', html: 'text/html', woff2: 'font/woff2' };
// os visé, décalage, demi-hauteur du cadre, angle (0 = face), hauteur du regard
const V = [['', [0, .93, 0], 1.08, 0, .05], ['', [0, .93, 0], 1.08, 1.57, .05], ['', [0, .93, 0], 1.08, 3.14, .05], ['', [0, .9, 0], 1.12, .785, .615],
  ['Head', [0, .07, .03], .20, 0, 0], ['Head', [0, .07, .03], .20, 1.57, 0], ['Head', [0, .07, 0], .24, .785, .615], ['Head', [0, .05, 0], .26, 2.5, .1],
  ['hand_l', [0, -.05, 0], .17, .9, .1], ['hand_r', [0, -.05, 0], .17, -.9, .1], ['foot_l', [0, .06, .03], .22, 1.57, .08], ['foot_r', [.08, .06, .03], .26, .4, .5]];
(async () => { const s = http.createServer((q, r) => { const f = path.join(R, decodeURI(q.url.split('?')[0])); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': mt[f.split('.').pop()] || 'application/octet-stream' }).end(fs.readFileSync(f)); }).listen(0); await new Promise(r => s.on('listening', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 480 } }); p.on('pageerror', e => console.log('ERREUR', e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = f => { window.PAS = f; return 1; }; }); await p.goto(`http://127.0.0.1:${s.address().port}/essais/personnages-3d/index.html#${hash}`); await p.waitForFunction('window.PRET', null, { timeout: 50000, polling: 100 });
  const im = await p.evaluate(async ([V, mvt, inst]) => { await CONTROLE.pose(mvt, +inst); return V.map(v => CONTROLE.vue(...v)); }, [V, mvt, inst]); await p.setViewportSize({ width: 1920, height: 1440 });
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,480px);font-size:0">${im.map(u => `<img width=480 height=480 src="${u}">`).join('')}`); await p.waitForTimeout(300); await p.screenshot({ path: out }); await b.close(); s.close(); })();
