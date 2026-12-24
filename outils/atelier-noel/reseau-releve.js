/* Essai de la relève : téléphones et ordinateurs mélangés, l'hôte disparaît et la partie continue.
   python3 -m http.server 8799 (racine du dépôt), puis : node outils/atelier-noel/reseau-releve.js <part|dort|salon> [hotte|remontes|petit]
   part : l'hôte (un téléphone) ferme la page ; dort : il ne répond plus 14 s puis revient ; salon : il part avant que la partie commence.
   Supabase Realtime est imité, comme dans reseau-essai.js. */
const { chromium } = require('playwright'); const [CAS = 'part', K = 'hotte'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'] }), socs = new Set(), w = ms => new Promise(r => setTimeout(r, ms)); let faux = 0;
  const ok = (t, v, d = '') => { if (!v) faux++; console.log(v ? '  ok' : '  NON', t, d); };
  const page = async (nom, tel) => {
    const c = await b.newContext(tel ? { viewport: { width: 640, height: 300 }, hasTouch: true, isMobile: true } : { viewport: { width: 640, height: 360 } });
    await c.routeWebSocket(/supabase\.co/, s => { socs.add(s); s.onMessage(t => { const m = JSON.parse(t); if (m.event === 'phx_join' || m.event === 'heartbeat') { s.sujet = s.sujet || m.topic; s.send(JSON.stringify({ topic: m.topic, event: 'phx_reply', ref: m.ref, payload: { status: 'ok', response: {} } })); } else if (m.event === 'broadcast') for (const o of socs) if (o !== s && o.sujet === m.topic) o.send(JSON.stringify({ topic: m.topic, event: 'broadcast', ref: null, payload: m.payload })); }); s.onClose(() => socs.delete(s)); });
    const p = await c.newPage(); p.nom = nom; p.on('pageerror', e => { faux++; console.log(nom, 'ERREUR', e.message, (e.stack || '').split('\n')[1]); });
    await p.addInitScript(n => { window.ESSAI = 1; window.SANS_RENDU = 1; localStorage.setItem('atelier.lutin', JSON.stringify({ nom: n, look: {} })); }, nom); await p.goto('http://localhost:8799/atelier-noel/index.html'); await p.waitForFunction('window.Atelier&&Atelier.e.etat=="titre"', null, { timeout: 60000 }); return p;
  };
  const [H, A, B] = await Promise.all([page('Tel1', true), page('Pc', false), page('Tel2', true)]), va = p => p.evaluate(() => document.querySelector('[data-page=accueil] [data-va=multi]').click());
  ok('téléphone reconnu', await H.evaluate('TACTILE&&typeof Tactile=="object"') && await A.evaluate('!TACTILE'));
  await va(H); await H.tap('#b-heberger'); const code = await H.evaluate('Net.code');
  for (const g of [A, B]) { await va(g); await g.fill('#code', code); await g.click('#b-rejoindre'); await g.waitForFunction('Net.hote', null, { timeout: 30000 }); } await w(700);
  const role = p => p.evaluate('Net.role+Net.moi+" "+Atelier.e.etat+" "+[...Net.autres.values()].map(a=>a.nom).sort().join("+")');
  const seul = async p => (await p.evaluate('[...Net.autres.keys()].includes(Net.moi)')) === false;
  if (CAS === 'salon') {
    await H.close(); await A.waitForFunction('Net.role=="hote"', null, { timeout: 25000 }); await B.waitForFunction('Net.hote', null, { timeout: 25000 }); await w(800); ok('salon repris', await A.evaluate('Net.code') === code && await A.evaluate('Menus.p.page') === 'salon' && await B.evaluate('Menus.p.page') === 'salon', await role(A) + ' | ' + await role(B));
    await A.evaluate(k => Atelier.jouer(k, false), K); await B.waitForFunction('Atelier.e.etat=="jeu"', null, { timeout: 25000 }); ok('partie lancée par le nouvel hôte', true);
  } else {
    const bonne = await A.evaluate(() => { localStorage.setItem('atelier.parties', '{}'); return 1; }); await H.evaluate(k => Atelier.jouer(k, false), K); for (const g of [A, B]) await g.waitForFunction('Atelier.e.etat=="jeu"&&Atelier.e.jouets.length', null, { timeout: 30000 }); await w(1500);
    // rangés, tenus en main par chacun, une affaire en poche, un jouet en l'air, puis plus d'hôte
    for (const p of [H, A, B]) await p.evaluate(async () => { const w = ms => new Promise(o => setTimeout(o, ms)); for (let i = 0; i < 4; i++) { const j = Atelier.e.jouets.find(j => j.etat === 'sol' && !j.casse); Atelier.prendre(j); await w(300); if (i < 2) Atelier.ranger(Atelier.e.casiers[j.s]); await w(250); } });
    await A.evaluate(() => Quetes.clic({ h: 0 })); await B.evaluate(() => Quetes.clic({ h: 1 })); await w(900);
    const avant = await H.evaluate('Atelier.e.poses'), pos = await A.evaluate('(Atelier.regarder(S[0].X0+1,S[0].Z0+1.4,1,0),Atelier.e.J.p.x)'); await w(300); const mains = await A.evaluate('Atelier.e.sac.length');
    if (CAS === 'part') await H.close(); else H.evaluate(() => { const t = performance.now(); while (performance.now() - t < 17000); });
    const t0 = Date.now(); await A.waitForFunction('Net.role=="hote"', null, { timeout: 30000 }); console.log('  relève en', ((Date.now() - t0) / 1000).toFixed(1), 's'); await B.waitForFunction('Net.hote&&Atelier.e.etat=="jeu"', null, { timeout: 30000 }); console.log('  tous là en', ((Date.now() - t0) / 1000).toFixed(1), 's'); await w(1500);
    ok('même code', await A.evaluate('Net.code') === code, await role(A) + ' | ' + await role(B)); ok('rien de perdu', await A.evaluate('Atelier.e.poses') === avant && await B.evaluate('Atelier.e.poses') === avant, avant + ' rangés'); ok('sa hotte est gardée', await A.evaluate('Atelier.e.sac.length') === mains && mains > 0, mains); ok('sa place aussi', Math.abs(await A.evaluate('Atelier.e.J.p.x') - pos) < .1);
    ok('affaires', await A.evaluate('Quetes.hab[0].e+","+Quetes.hab[1].e') === '1,0');
    if (CAS === 'dort') { await H.waitForFunction('Net.role=="invite"&&Net.hote&&Atelier.e.etat=="jeu"', null, { timeout: 30000 }); console.log('  l’ancien hôte est revenu en', ((Date.now() - t0) / 1000).toFixed(1), 's'); await w(1500); ok('trois lutins', (await A.evaluate('[...Net.autres.values()].filter(a=>a.pret).length')) === 2, await role(H)); }
    const jouer = p => p.evaluate(async () => { const w = ms => new Promise(o => setTimeout(o, ms)); let n = 0; for (const j of [...Atelier.e.sac]) Atelier.ranger(Atelier.e.casiers[j.s]); await w(400); for (let i = 0; i < 8; i++) { const l = Atelier.e.jouets.filter(j => j.etat === 'sol' && !j.casse), j = l[Math.random() * l.length | 0]; if (Atelier.prendre(j)) { for (let k = 0; k < 40 && j.etat === 'anim'; k++) await w(100); if (Atelier.ranger(Atelier.e.casiers[j.s])) n++; await w(200); } } return n; });
    const P = CAS === 'dort' ? [A, B, H] : [A, B]; console.log('  on continue :', (await Promise.all(P.map(jouer))).join(' ')); await w(3500);
    const etat = p => p.evaluate(() => { const c = {}; for (const j of Atelier.e.jouets) c[j.id] = [j.etat, j.p.x, j.p.y, j.p.z]; return { c, n: Atelier.e.poses, k: Atelier.e.casiers.map(c => c.n + '/' + c.plein).join() }; }), a = await etat(A);
    for (const p of P.slice(1)) { const g = await etat(p); let e = 0, loin = 0, ex = ''; for (const i in a.c) { const x = a.c[i], y = g.c[i]; if (x[0] !== y[0] && !(/sac|autre/.test(x[0]) && /sac|autre/.test(y[0]))) { e++; ex = x[0] + '/' + y[0]; } else if (x[0] === 'sol' && Math.hypot(x[1] - y[1], x[2] - y[2], x[3] - y[3]) > .05) loin++; } ok(p.nom + ' voit le même atelier', !e && a.k === g.k && a.n > avant, `${a.n}/${g.n} rangés, états ${e} ${ex}, loin ${loin}`); }
    for (const p of P) ok(p.nom + ' ne se voit pas en double', await seul(p));
    const sous = await A.evaluate(() => Atelier.e.jouets.filter(j => j.p.y < -.2).length); ok('aucun jouet sous le plancher', !sous, sous);
  }
  await b.close(); console.log(faux ? 'RATÉ ' + faux : CAS + ' ' + K + ' : tout est bon'); process.exit(faux ? 1 : 0);
})().catch(e => { console.log('CASSÉ', e.message.slice(0, 500)); process.exit(1); });
