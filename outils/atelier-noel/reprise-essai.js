/* Le bouton « Reprendre » : node outils/atelier-noel/reprise-essai.js <pause|titre> [hotte|remontes|petit]   (serveur sur le port 8799)
   pause : Chrome refuse la souris pendant 1,3 s après Échap (imité ici) ; elle doit revenir seule, sans clic de plus. Puis au doigt.
   titre : la partie gardée revient telle quelle, par l'accueil et par la carte du mode, dans les deux tailles, après rechargement aussi. */
const { chromium } = require('playwright'), [, , CAS = 'pause', K = 'hotte'] = process.argv; let faux = 0; const w = ms => new Promise(o => setTimeout(o, ms)), ok = (t, v, d = '') => { console.log(v ? '  ok ' : '  NON', t, d); if (!v) faux++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ouvrir = async tel => { const c = await b.newContext(tel ? { viewport: { width: 817, height: 323 }, hasTouch: true, isMobile: true } : { viewport: { width: 640, height: 360 } }), p = await c.newPage(); p.on('pageerror', e => { console.log('  ERREUR', e.message, (e.stack || '').split('\n')[1]); faux++; });
    await p.addInitScript(() => { let el = null, sorti = -1e9; Object.defineProperty(document, 'pointerLockElement', { get: () => el }); const ev = n => document.dispatchEvent(new Event(n)); window.refus = 0;
      Element.prototype.requestPointerLock = function () { return new Promise((o, n) => setTimeout(() => { if (performance.now() - sorti < 1300) { refus++; ev('pointerlockerror'); n(new Error('trop tôt')); } else { el = this; ev('pointerlockchange'); o(); } }, 5)); };
      Document.prototype.exitPointerLock = () => { if (el) setTimeout(() => { el = null; ev('pointerlockchange'); }, 5); }; window.echap = () => { el = null; sorti = performance.now(); ev('pointerlockchange'); }; const r = window.requestAnimationFrame; window.requestAnimationFrame = f => setTimeout(() => r(f), 120); });
    await p.goto('http://localhost:8799/atelier-noel/index.html'); await pret(p); return p; };
  const pret = p => p.waitForFunction("window.Atelier && Atelier.e.etat==='titre'", null, { timeout: 60000 }), etat = p => p.evaluate('Atelier.e.etat');
  if (CAS === 'pause') {
    const p = await ouvrir(false); await p.evaluate(k => Atelier.jouer(k, false), K); await w(400); ok('souris prise', await p.evaluate('!!document.pointerLockElement'));
    for (const [nom, delai, clics] of [['tout de suite', 100, 0], ['en cliquant plusieurs fois', 100, 4], ['après deux secondes', 2000, 0]]) {
      await p.evaluate('echap()'); await w(delai); ok('en pause', await etat(p) === 'pause'); await p.click('#b-reprendre'); for (let i = 0; i < clics; i++) { await w(80); await p.mouse.click(320, 180); }
      await w(2200); ok('reprendre ' + nom, await etat(p) === 'jeu' && await p.evaluate('!!document.pointerLockElement'), await etat(p) + ', souris ' + await p.evaluate('!!document.pointerLockElement')); }
    const t = await ouvrir(true); await t.evaluate(k => Atelier.jouer(k, false), K); await w(400);
    for (let i = 0; i < 3; i++) { await t.evaluate('pause()'); await w(150); await t.tap('#b-reprendre'); await w(300); ok('au doigt', await etat(t) === 'jeu'); }
    await t.evaluate('pause()'); await t.tap('#b-reglages2'); await w(100); await t.evaluate("document.getElementById('reglages').hidden = true"); await t.tap('#b-reprendre'); await w(200); ok('après les paramètres', await etat(t) === 'jeu');
    // le plein écran d'abord, la rotation ensuite : pas de pause entre les deux ; mais un téléphone qui reste debout met en pause
    await t.setViewportSize({ width: 323, height: 817 }); await w(300); await t.setViewportSize({ width: 817, height: 323 }); await w(1200); ok('pendant la rotation', await etat(t) === 'jeu'); await t.setViewportSize({ width: 323, height: 817 }); await w(1500); ok('téléphone debout : pause', await etat(t) === 'pause');
  } else for (const g of [false, true]) {
    const p = await ouvrir(g); await p.evaluate(([k, g]) => Atelier.jouer(k, g), [K, g]); await p.evaluate(async () => { const w = ms => new Promise(o => setTimeout(o, ms)); for (let i = 0; i < 5; i++) { const j = Atelier.e.jouets.find(j => j.etat === 'sol' && !j.casse); if (Atelier.prendre(j)) { for (let k = 0; k < 40 && j.etat === 'anim'; k++) await w(100); if (i < 4) Atelier.ranger(Atelier.e.casiers[j.s]); } } await w(1200); });
    const vue = () => p.evaluate(() => JSON.stringify([Atelier.e.poses, Atelier.e.total, Atelier.e.sac.length, Atelier.e.jouets.filter(j => j.casse).length])), avant = await vue(), nom = g ? 'maison, téléphone' : 'une pièce, PC';
    const essai = async (t, sel) => { await p.waitForFunction(() => !document.getElementById('charge') || document.getElementById('charge').hidden); if (sel !== '#b-reprise') await p.evaluate(s => document.querySelector(s).click(), sel); else await p.click(sel); await p.waitForFunction("Atelier.e.etat==='jeu'", null, { timeout: 15000 }).catch(() => {}); await w(300); const v = await vue(); ok(`${nom}, ${t}`, await etat(p) === 'jeu' && v === avant, `${avant} → ${v}`); };
    await p.evaluate("pause(); document.getElementById('b-menu').click()"); await w(300); await essai('par l’accueil', '#b-reprise');
    await p.evaluate("pause(); document.getElementById('b-menu').click()"); await w(300); await essai('par la carte du mode', '#r-' + K);
    await p.evaluate("pause(); document.getElementById('b-menu').click(); Net.role = 'invite'; Net.quitter()"); await w(400); ok('plus invité après avoir quitté', !await p.evaluate('Net.role')); await essai('après une partie à plusieurs', '#b-reprise');
    await p.reload(); await pret(p); await w(300); await essai('après rechargement', '#b-reprise');
    await p.goto('about:blank'); await p.goto('http://localhost:8799/atelier-noel/index.html'); await pret(p); await w(300); await essai('après avoir quitté en jeu', '#b-reprise'); await p.context().close();
  }
  await b.close(); console.log(`${CAS} ${K} : ${faux ? 'RATÉ ' + faux : 'tout est bon'}`); process.exit(faux ? 1 : 0);
})().catch(e => { console.log('CASSÉ', e.message.slice(0, 400)); process.exit(1); });
