/* Le tutoriel (Tuto) : cinq gestes à faire dans une pièce presque vide (marcher, regarder, ramasser, lancer, ranger).
   Lancé une seule fois, avant la toute première partie solo (atelier.tuto), et à la demande depuis l'accueil. Rien de ce qu'on y fait n'est gardé (Sauve.garder s'arrête sur Tuto.en). */
'use strict';
const Tuto = (() => {
  const T = window.TACTILE, k = t => `<kbd>${t}</kbd>`, M = { en: false, i: 0, v: 0, n0: 0, fait: 0, jete: false, apres: null, carnet: null, sec: 0, yaw: 0, x: 0, z: 0 };
  const TITRES = ['Marcher', 'Regarder', 'Ramasser', 'Lancer', 'Ranger'], TEXTES = T ? [
    'Pose le pouce à gauche de l’écran et fais-le glisser. Plus loin : tu cours.',
    'Fais glisser l’autre pouce à droite de l’écran pour tourner la tête.',
    'Approche-toi d’un jouet étoilé et touche-le.',
    'Touche le bouton <b>Lancer</b> : le jouet part droit devant toi.',
    'Chaque jouet a son casier, avec sa photo. Reprends un jouet, puis touche le casier étoilé.'] : [
    `${k('Z')} ${k('Q')} ${k('S')} ${k('D')} pour te déplacer.`,
    'Bouge la souris pour tourner la tête.',
    `Approche-toi d’un jouet étoilé, vise-le avec le point du milieu, puis ${k('Clic')}.`,
    `${k('Clic droit')} : le jouet part droit devant toi.`,
    `Chaque jouet a son casier, avec sa photo. Reprends un jouet, vise le casier étoilé, puis ${k('Clic')}.`];
  const JOUETS = ['ours', 'canard', 'cubes'], POSES = [[-.7, .9], [.7, .9], [0, .4]];

  function lancer(apres) {
    Sons.demarrer(); $('charge').textContent = 'On prépare l’atelier…'; $('charge').hidden = false;
    setTimeout(() => {
      if (grande) entrer(false); repandre('hotte'); attente = 0; Object.assign(M, { en: true, i: 0, v: 0, fait: 0, jete: false, apres: apres || null, carnet: { ...Sauve.carnet }, sec: 0 });
      installer('hotte', S[0].X0); JOUETS.forEach((s, n) => deposer(s, ...POSES[n])); for (let i = 0; i < 60; i++) monde.step(); for (const j of jouets) if (j.b) suivre(j);
      document.body.dataset.tuto = 1; $('passer').hidden = false; $('b-menu').textContent = 'Revenir au menu'; commencer(); $('msg').className = ''; etape(0); $('charge').hidden = true;
    }, 60);
  }
  /* un jouet de la réserve, posé devant le joueur */
  function deposer(sorte, x, z) { const j = jouets.find(o => o.etat === 'attente' && SORTES[o.s].id === sorte); if (!j) return; corps(j, V(S[0].X0 + x, .4, S[0].Z0 + z), new THREE.Quaternion()); placer(j); }
  function etape(i) {
    Object.assign(M, { i, v: 0, fait: 0, n0: poses, jete: false, yaw: J.yaw, x: J.p.x, z: J.p.z, t: 0 }); const fin = i >= TITRES.length;
    $('tuto').innerHTML = `<div>${TITRES.map((_, n) => `<i class="${n < i ? 'ok' : n === i ? 'la' : ''}"></i>`).join('')}</div><b>${fin ? 'Bravo, tu sais tout faire !' : `${i + 1}. ${TITRES[i]}`}</b><p>${fin ? M.apres ? 'La partie commence…' : 'Retour au menu…' : TEXTES[i]}</p><u><s></s></u>`; $('tuto').className = fin ? 'fait' : '';
  }
  function maj(dt) {
    if (!M.en) return; M.t += dt; if (M.i >= TITRES.length) { if (M.t > 1.8) finir(); return; }
    // il reste toujours un jouet à prendre, même si on les a tous rangés trop tôt
    if (!jouets.some(j => j.etat === 'sol' || j.etat === 'sac' || j.etat === 'anim') && (M.sec += dt) > .6) { M.sec = 0; deposer(JOUETS[poses % 3], 0, .6); }
    if (M.i === 0) { M.v += Math.hypot(J.p.x - M.x, J.p.z - M.z) / 2.2; M.x = J.p.x; M.z = J.p.z; } else if (M.i === 1) { M.v += Math.abs(J.yaw - M.yaw) / 1.6; M.yaw = J.yaw; }
    else if (M.i === 2) M.v = sac.length ? 1 : 0; else if (M.i === 3) M.v = M.jete ? 1 : 0; else M.v = poses > M.n0 ? 1 : 0;
    if (M.fait) { if ((M.fait -= dt) <= 0) etape(M.i + 1); return; }
    const s = $('tuto').querySelector('s'); s.style.width = Math.min(1, M.v) * 100 + '%'; if (M.v >= 1 && M.t > .5) { M.fait = .8; $('tuto').className = 'fait'; Sons.jouer('casier'); }
  }
  /* les étoiles : sur les jouets à prendre, puis sur le casier du jouet tenu */
  function reperes() {
    if (!M.en || M.fait || M.i < 2 || M.i > 4 || (M.i === 3 && sac.length)) return []; if (M.i === 4 && tenu) { const c = casiers[tenu.s]; return [V(c.cx, c.by + CH / 2 - .45, CD).applyMatrix4(c.e.M)]; }
    return jouets.filter(j => j.etat === 'sol').map(j => V(j.p.x, j.p.y - .1, j.p.z));
  }
  function finir() { if (!M.en) return; const f = M.apres; Sauve.tuto(true); nettoyer(); if (f) return f(); retourTitre(); if (document.pointerLockElement) document.exitPointerLock(); }
  function nettoyer() { if (!M.en) return; M.en = false; M.apres = null; Object.assign(Sauve.carnet, M.carnet); delete document.body.dataset.tuto; $('passer').hidden = true; $('b-menu').textContent = 'Garder et revenir au menu'; }
  const passer = () => { if (M.en && etat === 'jeu') finir(); };
  $('passer').addEventListener('click', passer); addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat && M.en && etat === 'jeu') { e.preventDefault(); passer(); } }); $('b-tuto').onclick = () => Tuto.lancer();
  return { lancer, maj, reperes, nettoyer, passer, jete: () => { M.jete = true; }, connu: () => Sauve.tuto() || Sauve.carnet.ranges > 0, get en() { return M.en; }, get etape() { return M.i; } };
})();
