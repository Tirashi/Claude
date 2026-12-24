/* L'atelier en pagaille sur téléphone : commandes tactiles, écran étroit en paysage et image allégée.
   Chargé en dernier par index.html, seulement sur un écran tactile (window.TACTILE) : il remplace quelques fonctions du jeu
   (viser, bouger, agir, hud, placer, instances…). Rien de tout cela n'existe sur ordinateur. Styles : tactile.css. */
'use strict';
const Tactile = (() => {
  /* ---------- image : trois niveaux ---------- */
  // r : résolution ; pres : distance (m) où les jouets passent en version légère ; omb : taille des ombres (0 = aucune) ; pas : une mise à jour des ombres toutes les n images
  const NIV = { leger: { n: 'Légère', r: 1, pres: .9, omb: 0, pas: 0 }, moyen: { n: 'Moyenne', r: 1.35, pres: 1.7, omb: 1024, pas: 8 }, beau: { n: 'Belle', r: 1.75, pres: 5, omb: 2048, pas: 2 } };
  const R = Sauve.reglages; if (!NIV[R.tel]) { if (!R.tel) R.champ = 58; R.tel = 'auto'; }   // R.tel : qualité choisie au doigt, à part de celle de l'ordinateur (R.qual)
  let auto = 'moyen', loin2 = 1, N = NIV.moyen;
  { const v = $('v-qual'), n = v.cloneNode(false); v.replaceWith(n); n.onchange = () => { R.tel = n.value; auto = 'moyen'; Sauve.regler(); appliquer(); }; }
  $('v-qual').innerHTML = '<option value="auto">Automatique</option>' + Object.entries(NIV).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join(''); $('v-qual').value = R.tel; $('v-champ').min = 45; $('v-champ').value = R.champ;
  ombres = () => { S.forEach(D => { const s = D.spot.shadow; D.spot.castShadow = N.omb > 0; if (N.omb && s.mapSize.x !== N.omb) { s.mapSize.set(N.omb, N.omb); if (s.map) { s.map.dispose(); s.map = null; } } s.needsUpdate = true; D.bouge = true; }); };
  const appliquer0 = appliquer;
  appliquer = () => { N = NIV[R.tel] || NIV[auto]; loin2 = N.pres * N.pres; appliquer0(); rendu.shadowMap.type = N === NIV.beau ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap; rendu.setPixelRatio(Math.min(devicePixelRatio, N.r)); taille(); lents = 0; };
  placer = (j, ex = 1, ey = ex) => { j.M.compose(j.p, j.q, eV.set(ex, ey, ex)); const sa = salleDe(j.p); if (sa !== j.sa) { retirer(j); j.sa = sa; groupe(sa, j.s).js.push(j); j.loin = j.p.distanceToSquared(cam.position) > loin2; } sales.add(groupe(sa, j.s)); S[sa].bouge = true; };
  instances = () => { for (let i = (tour + 1) % 10; i < jouets.length; i += 10) { const j = jouets[i]; if (j.sa < 0) continue; const d = j.p.distanceToSquared(cam.position), l = j.loin ? d > loin2 * .8 : d > loin2; if (l !== j.loin) { j.loin = l; sales.add(groupe(j.sa, j.s)); } }
    tour = (tour + 1) % 10; for (const g of sales) { let a = 0, b = 0; for (const j of g.js) if (j.loin && g.loin) g.loin.setMatrixAt(b++, j.M); else g.pres.setMatrixAt(a++, j.M); g.pres.count = a; g.pres.visible = a > 0; g.pres.instanceMatrix.needsUpdate = true; if (g.loin) { g.loin.count = b; g.loin.visible = b > 0; g.loin.instanceMatrix.needsUpdate = true; } } sales.clear(); };
  const dessiner0 = dessiner;
  dessiner = () => { if (etat !== 'titre' && N.pas) { const tour8 = (image0 + 1) % N.pas === 0; for (const D of S) if (!tour8) { D.garde = D.garde || D.bouge; D.bouge = false; } else if (D.garde) { D.bouge = true; D.garde = false; } } dessiner0(); };

  /* en automatique, l'image s'allège si le téléphone peine ; les mesures s'affichent à la demande (Paramètres) */
  let mT = 0, mN = 0, mP = 0, long = 0; const bilan = { t: 0, n: 0, bas: 999, longues: 0 };
  mesurer = ms => {
    if (etat !== 'jeu' || document.hidden || chrono < 1) { mT = mN = mP = long = 0; return; } mT += ms; mN++; mP = Math.max(mP, ms); if (ms > 50) long++; if (mT < 1000) return;
    const ips = 1000 * mN / mT, pr = rendu.getPixelRatio(); bilan.t += mT; bilan.n += mN; bilan.bas = Math.min(bilan.bas, ips); bilan.longues += long;
    lents = ips < 42 && R.tel === 'auto' ? lents + 1 : 0; if (lents >= 3) { lents = 0; if (auto === 'moyen') { auto = 'leger'; appliquer(); } else if (pr > .7) { rendu.setPixelRatio(Math.max(.7, pr * .85)); taille(); } }
    $('t-ips').textContent = `${ips.toFixed(0)} images/s · ${N.n.toLowerCase()} ×${rendu.getPixelRatio().toFixed(2)}`; mT = mN = mP = long = 0;
  };
  function releve() {
    let gpu = ''; try { const gl = rendu.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); gpu = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { /* nom caché */ }
    return bilan.n ? `Moyenne ${(1000 * bilan.n / bilan.t).toFixed(0)} images/s, au plus bas ${bilan.bas.toFixed(0)}, ${bilan.longues} à-coups en ${mmss(bilan.t / 1000)}. Image ${N.n.toLowerCase()} ×${rendu.getPixelRatio().toFixed(2)}, ${(rendu.info.render.triangles / 1000).toFixed(0)} 000 triangles, ${total} jouets, écran ${innerWidth} × ${innerHeight} (×${devicePixelRatio.toFixed(1)}). ${gpu}` : 'Joue un peu pour avoir des mesures.';
  }

  /* ---------- viser là où est le doigt ---------- */
  let doigt = null; const viser0 = viser, q0 = new THREE.Quaternion(), AV = V(0, 0, -1), dv = V();
  const utile = c => c && (!c.c || enSac(c.c.s.i));
  function viserEn(x, y) {
    q0.copy(cam.quaternion); cam.updateMatrixWorld(); dv.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(cam).sub(cam.position).normalize(); cam.quaternion.setFromUnitVectors(AV, dv); const c = viser0(); cam.quaternion.copy(q0); cam.updateMatrixWorld(); return c;
  }
  // un doigt est moins précis qu'une souris : on regarde aussi juste autour
  const AUTOUR = [[0, 0], [0, -14], [14, 0], [-14, 0], [0, 14], [22, -22], [-22, -22], [22, 22], [-22, 22]];
  function viserDoigt(x, y) { let r = null; for (const [a, b] of AUTOUR) { const c = viserEn(x + a, y + b); if (utile(c)) return c; r = r || c; } return r; }
  viser = () => doigt ? viserDoigt(doigt.x, doigt.y) : viser0();
  const vibrer = n => { try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) { /* pas de vibreur */ } };
  function toucher(x, y) {
    if (geste > 1) return seLever(); if (recul) return; const h = [...$('hotte').children].findIndex(e => { const r = e.getBoundingClientRect(); return x > r.left - 3 && x < r.right + 3 && y > r.top - 6 && y < r.bottom + 10; });
    if (h >= 0) { if (sac[h]) { tenir(sac[h]); hudSale = true; vibrer(6); } return; }
    cible = viserDoigt(x, y); rond(x, y, utile(cible));
    if (Fin.en) { if (cible) { if (cible.chat) Chat.caresser(); else Fin.clic(cible); vibrer(8); } return; }
    if (!cible) { const p = regle.portee; regle.portee = p * 2.4; const l = viserDoigt(x, y); regle.portee = p; if (utile(l)) dire('Trop loin : approche-toi', .9); return; }
    const n = sac.length; clic(); agir(0); appui = null; if (sac.length !== n) vibrer(8);
  }
  function rond(x, y, oui) { const e = $('t-rond'); e.style.left = x + 'px'; e.style.top = y + 'px'; e.className = ''; void e.offsetWidth; e.className = oui ? 'oui' : 'non'; }

  /* ---------- marcher ---------- */
  const RAY = 52; let croix = null, saute = false; const bouger0 = bouger;
  bouger = dt => {
    repli = false; touches.Space = saute; if (!croix || !croix.m) { touches.KeyW = touches.ShiftLeft = false; return bouger0(dt); }
    const m = croix.m, silence = cle === 'remontes', yaw = J.yaw, v = regle.v; touches.KeyW = true; touches.ShiftLeft = silence ? m < .6 : m > 1.45; if (!touches.ShiftLeft && !silence) regle.v = v * Math.min(1, .25 + m * .75);
    J.yaw = yaw + croix.a; bouger0(dt); J.yaw = yaw; regle.v = v;
  };

  /* ---------- les doigts ---------- */
  document.body.insertAdjacentHTML('beforeend', `<div id="tact" hidden><div id="t-croix"><i></i></div><div id="t-rond"></div><div id="t-ips">Mesure…</div>
    <div id="t-aide"><p><b>Pouce gauche</b>Fais-le glisser pour marcher, plus loin pour courir</p><p><b>Pouce droit</b>Fais-le glisser pour regarder<br>Touche un jouet : le prendre<br>Touche son casier : le ranger<br>Garde le doigt posé : en prendre plusieurs</p></div>
    <button id="t-pause" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg></button>
    <div id="t-pouv">${POUV.map((p, i) => `<button data-i="${i}" hidden><svg viewBox="0 0 24 24"><path d="${['M12 3a6 6 0 0 0-6 6v5l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM9.500 18.500a2.500 2.500 0 0 0 5 0z', 'M5 3h5v9a2 2 0 0 0 4 0V3h5v9a7 7 0 0 1-14 0zM5 5.500h5v2H5zM14 5.500h5v2h-5z', 'M4 13h4v4h8v-4h4v8H4zM10.500 3h3v6H17l-5 5.500L7 9h3.500z'][i]}"/></svg><span>${p.n}</span><b></b></button>`).join('')}</div>
    <button id="t-lancer"><svg viewBox="0 0 24 24"><path d="M3 20C4 11 9 6 15 6V2.500L22 8l-7 5.500V10C10 10 6 13 3 20z"/></svg><span>Lancer</span></button><button id="t-saut"><svg viewBox="0 0 24 24"><path d="M12 3l8 9h-5v8H9v-8H4z"/></svg><span>Sauter</span></button></div>
    <div id="t-tourne"><svg viewBox="0 0 24 24"><path d="M8 2h8a2 2 0 0 1 2 2v7h-2V5H8v14h4v3H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM14 14h6a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-6z"/></svg>Tourne ton téléphone</div>`);
  { const a = document.querySelector('#titre .ludo-retour').cloneNode(true); $('t-tourne').append(a);
    $('v-qual').closest('label').insertAdjacentHTML('afterend', '<label for="v-mes">Images par seconde<input id="v-mes" type="checkbox"></label>'); $('v-sou').closest('label').firstChild.textContent = 'Vitesse du regard';
    const m = $('v-mes'), voir = () => { $('t-ips').hidden = $('t-releve').hidden = !R.mes; }; m.checked = !!R.mes; m.onchange = () => { R.mes = m.checked; Sauve.regler(); voir(); }; document.querySelector('#pause .boite').insertAdjacentHTML('beforeend', '<p id="t-releve"></p>'); voir(); }
  const T = $('tact'), doigts = new Map();
  function poserCroix(x, y, dx = 0, dy = 0, on = true) { const c = $('t-croix'), l = Math.hypot(dx, dy), k = Math.min(1, RAY / (l || 1)); c.style.left = x + 'px'; c.style.top = y + 'px'; c.className = (on ? 'on' : '') + (croix && touches.ShiftLeft && cle !== 'remontes' ? ' court' : ''); c.firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`; }
  const reposCroix = () => poserCroix(84, innerHeight - 76, 0, 0, false);
  T.addEventListener('pointerdown', e => {
    e.preventDefault(); if (etat !== 'jeu') return; Sons.demarrer(); const b = e.target.closest('button');
    if (b) { b.classList.add('app'); setTimeout(() => b.classList.remove('app'), 140); if (b.id === 't-pause') return void pause(); if (b.id === 't-lancer') { if (tenu || Fin.porte) vibrer(10); lancer(); } else if (b.id === 't-saut') { saute = true; doigts.set(e.pointerId, { saut: true }); if (geste > 1) seLever(); } else { cible = recul ? null : viser0(); pouvoir(+b.dataset.i); vibrer(12); } return; }
    try { T.setPointerCapture(e.pointerId); } catch (x) { /* doigt simulé */ }
    const gauche = e.clientX < innerWidth * .42 && !croix; const d = { gauche, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), bouge: false }; doigts.set(e.pointerId, d); if (gauche) croix = { d, a: 0, m: 0 };
  });
  T.addEventListener('pointermove', e => {
    const d = doigts.get(e.pointerId); if (!d || d.saut || etat !== 'jeu') return; const mx = e.clientX - d.x, my = e.clientY - d.y, dx = e.clientX - d.x0, dy = e.clientY - d.y0; d.x = e.clientX; d.y = e.clientY; if (!d.bouge && Math.hypot(dx, dy) > 9) { d.bouge = true; $('t-aide').classList.add(d.gauche ? 'g' : 'd'); }
    if (d.prend) { doigt = { x: d.x, y: d.y }; return; }   // doigt posé puis promené : on ramasse en balayant
    if (d.gauche) { const l = Math.hypot(dx, dy); if (d.bouge) { croix.a = Math.atan2(-dx, -dy); croix.m = l < 7 ? 0 : Math.min(2, l / RAY); poserCroix(d.x0, d.y0, dx, dy); if (l > RAY * 2.2) { const k = 1 - RAY * 2.2 / l; d.x0 += dx * k; d.y0 += dy * k; } } }
    else if (d.bouge) { const k = .0056 * souris; J.yaw -= mx * k; J.pitch = borne(J.pitch - my * k, -1.5, 1.5); }
  });
  const lever = e => {
    const d = doigts.get(e.pointerId); if (!d) return; doigts.delete(e.pointerId); if (d.saut) { saute = false; return; } if (d.gauche) { croix = null; reposCroix(); } if (d.prend) { doigt = null; appui = null; return; }
    if (e.type === 'pointerup' && !d.bouge && etat === 'jeu' && performance.now() - d.t < 450) toucher(d.x, d.y);
  };
  T.addEventListener('pointerup', lever); T.addEventListener('pointercancel', lever); T.addEventListener('lostpointercapture', lever);
  for (const t of ['touchstart', 'touchmove']) T.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  function relacher() { doigts.clear(); doigt = croix = null; saute = false; appui = null; reposCroix(); }
  /* doigt posé sans bouger sur un jouet ou un casier : on continue tant qu'il reste là */
  const agir0 = agir;
  agir = dt => {
    if (dt) for (const d of doigts.values()) if (!d.gauche && !d.saut && !d.bouge && !d.prend && performance.now() - d.t > 280) { const c = viserDoigt(d.x, d.y); if (utile(c) && (c.j || c.c || c.a)) { d.prend = true; doigt = { x: d.x, y: d.y }; cible = c; clic(); vibrer(8); } else d.bouge = true; }
    if (doigt && !appui && cible) { if (cible.j && sac.length < places()) appui = 'prendre'; else if (cible.c && enSac(cible.c.s.i)) appui = 'ranger'; }
    agir0(dt);
  };

  /* ---------- affichage ---------- */
  const hud0 = hud, dire0 = dire; let pCle = '';
  const mots = t => t.replace('Maintiens le clic', 'Garde le doigt dessus').replace('Clic :', 'Touche :').replace('Espace contre une étagère : on grimpe !', 'Sauter contre une étagère : on grimpe !');
  dire = (t, s) => dire0(mots(t), s);
  hud = tout => {
    hud0(tout); const s = $('quoi').querySelector('small'); if (s && /clic/i.test(s.textContent)) s.textContent = mots(s.textContent);
    const k = POUV.map((p, i) => niv[i] ? Math.ceil(recharge[i]) : 'x').join() + !!(tenu || Fin.porte) + Fin.en; if (k === pCle && !tout) return; pCle = k; $('t-lancer').disabled = !tenu && !Fin.porte;
    [...$('t-pouv').children].forEach((b, i) => { const r = Math.ceil(recharge[i]); b.hidden = !niv[i]; b.className = r ? 'att' : ''; b.lastChild.textContent = r || ''; });
  };
  const ecran0 = ecran; let vu = false;
  ecran = e => {
    ecran0(e); T.hidden = e !== 'jeu'; relacher(); if (e === 'pause') $('t-releve').textContent = releve();
    if (e === 'titre' && !vu) { vu = true; $('t-1').click(); $('t-4').textContent = 'La maison : 4 pièces (lourd)'; }
  };
  capturer = () => { repli = false; };
  const lancer0 = lancerPartie;
  lancerPartie = (k, r) => { plein(); lancer0(k, r); $('t-aide').className = ''; $('t-aide').hidden = r; Object.assign(bilan, { t: 0, n: 0, bas: 999, longues: 0 }); };
  function plein() { const d = document.documentElement; if (window.ESSAI || document.fullscreenElement || !d.requestFullscreen) return; try { d.requestFullscreen({ navigationUI: 'hide' }).then(() => { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); }).catch(() => {}); } catch (e) { /* refusé ici */ } }
  for (const [i, e] of [['b-heberger', 'click'], ['f-code', 'submit']]) $(i).addEventListener(e, plein);   // un invité ne passe pas par lancerPartie
  let debout = 0; addEventListener('resize', () => { clearTimeout(debout); if (innerHeight > innerWidth) debout = setTimeout(() => { if (etat === 'jeu' && innerHeight > innerWidth) pause(); }, 900); else reposCroix(); });   // le passage en plein écran précède la rotation : on lui laisse le temps
  return { toucher, viserDoigt, releve, get niveau() { return N.n; } };
})();
