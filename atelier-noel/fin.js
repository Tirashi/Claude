/* La fin du jeu, une fois tout rangé et le père Noël habillé :
   noir -> danse -> toit -> cadeaux -> depart -> dehors -> photo -> bilan. Entrée (ou « Passer ») saute une étape.
   L'hôte (ou le joueur seul) mène : il annonce les étapes et l'état des cadeaux ; un invité suit (Fin.suivre, Fin.recu).
   Positions : W(x, y, z) part du milieu de l'atelier, la pièce 0. Rien n'est gardé en cours de route : une partie quittée reprend au début de la fin. */
'use strict';
const Fin = (() => {
  const ETAPES = ['noir', 'danse', 'toit', 'cadeaux', 'depart', 'dehors', 'photo'], M = { phase: '', t: 0, L: 1, Lbut: 1, feu: 1, feuBut: 1, secousse: 0, fait: {}, cadeaux: [], nb: 12, mes: 0, vue: null };
  const alea2 = (a, b) => a + Math.random() * (b - a), lisse = u => u * u * (3 - 2 * u), invite = () => Net.role === 'invite', W = (x, y, z) => V(M.D.X0 + x, y, M.D.Z0 + z), NOEL = [.2, -2.7], SAC = [1.35, -2.05], COLIS = ['present-a-cube', 'present-b-cube', 'present-a-round', 'present-b-rectangle'];
  let decors = new Map(), X = null, poudreX = null, voie, lg = 0, emprunts = [], porte = null, dirVise = V(), sac3, sac3X, mainC, photo = false;
  const son = (n, x) => { if (!M.saut) Sons.jouer(n, x); }, dis = (t, s) => { if (!M.saut) dire(t, s); };

  /* ---------- bouffées : suie, étincelles, neige soulevée ---------- */
  function bouffees(scene) {
    const n = 300, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), n), o = new THREE.Object3D(), c = new THREE.Color(), l = Array.from({ length: n }, () => ({ t: 0, p: V(), v: V() })); let k = 0;
    m.frustumCulled = false; m.visible = false; scene.add(m); for (let i = 0; i < n; i++) { m.setMatrixAt(i, ZERO); m.setColorAt(i, c); }
    return { souffler(p, nb, { coul = ['#ffd76a'], v = 1, haut = .6, r = .2, taille = .08, g = 1.5, vie = 1 } = {}) { m.visible = true; for (let i = 0; i < nb; i++) { k = (k + 1) % n; const e = l[k]; e.p.set(p.x + alea2(-r, r), p.y + alea2(-r, r) * .6, p.z + alea2(-r, r)); e.v.set(alea2(-v, v), haut * alea2(.3, 1.3), alea2(-v, v)); e.t = e.d = vie * alea2(.6, 1.3); e.s = taille * alea2(.5, 1.4); e.g = g; m.setColorAt(k, c.copy(lin(coul[Math.random() * coul.length | 0]))); } m.instanceColor.needsUpdate = true; },
      maj(dt) { if (!m.visible) return; let vif = 0; for (let i = 0; i < n; i++) { const e = l[i]; if (e.t <= 0) continue; e.t -= dt; if (e.t <= 0) { m.setMatrixAt(i, ZERO); continue; } vif++; e.v.y -= e.g * dt; e.v.multiplyScalar(1 - dt * 1.4); e.p.addScaledVector(e.v, dt); o.position.copy(e.p); o.rotation.set(e.t * 3, i, 0); o.scale.setScalar(e.s * Math.min(1, e.t / e.d * 2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; if (!vif) m.visible = false; },
      vider() { for (let i = 0; i < n; i++) { l[i].t = 0; m.setMatrixAt(i, ZERO); } m.instanceMatrix.needsUpdate = true; m.visible = false; } };
  }

  /* ---------- la pièce : lumières qu'on baisse, hotte ouverte ---------- */
  function preparer() {
    const D = M.D = S[0]; M.S = S; if (decors.has(D)) { Object.assign(M, decors.get(D)); return; }
    const lum = [], lueurs = []; for (const P of S) P.scene.traverse(o => { if (o.isLight && o !== P.lum && o !== P.feu) lum.push({ l: o, b: o.intensity }); else if (o.isMesh && o.material.isMeshBasicMaterial && o.geometry.type === 'SphereGeometry' && !o.isInstancedMesh) lueurs.push({ m: o.material, c: o.material.color.clone() }); });
    if (!sac3) { const f = new THREE.LatheGeometry([[0, 0], [.42, 0], [.54, .16], [.56, .42], [.46, .7], [.36, .84], [.42, .95], [.4, .97], [.33, .85], [.3, .6]].map(([x, y]) => new THREE.Vector2(x, y)), 24), g = fusion([[f, '#8a5a34'], [new THREE.TorusGeometry(.37, .03, 8, 24).rotateX(Q), '#f0b233', 0, .84], [new THREE.CircleGeometry(.34, 20).rotateX(-Q), '#2a1710', 0, .7]]), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: 2 }); sac3 = new THREE.Mesh(g, m); sac3.castShadow = true; sac3X = new THREE.Mesh(g, m); sac3X.castShadow = true; mainC = new THREE.Group(); mainC.position.set(.3, -.32, -.75); }
    const l = { lum, lueurs, poudre: bouffees(D.scene) }; decors.set(D, l); Object.assign(M, l);
  }
  const V0 = $('voile'); function voile(c, o, d) { V0.style.transition = `opacity ${d}s`; if (o) V0.style.background = c; V0.style.opacity = o; }
  /* on emprunte les personnages de la pièce pour la scène de dehors, et on les remet à leur place */
  function emprunter(o, x, y, z, ry, e) { if (!emprunts.some(q => q.o === o)) emprunts.push({ o, parent: o.parent, p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone(), v: o.visible }); X.sc.add(o); o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); if (e) o.scale.setScalar(e); }
  function rendre() { for (const q of emprunts) { if (q.parent) q.parent.add(q.o); else if (q.o.parent) q.o.parent.remove(q.o); q.o.position.copy(q.p); q.o.rotation.copy(q.r); q.o.scale.copy(q.s); q.o.visible = q.v; } emprunts = []; }

  /* ---------- d'une étape à l'autre ---------- */
  function commencer() { if (M.phase || invite()) return; Sauve.garder(); M.nb = 9 + 3 * Math.min(4, Net.joueurs().length); aller('noir'); }
  function aller(p, t = 0) {
    if (!M.phase || !M.D) { preparer(); M.mes = 0; M.L = M.feu = 1; Quetes.presser(); Chat.pourFin(); if (sac.length) { sac = []; tenir(); } if (grande && salleDe(J.p)) { const [x, z] = place(); poser(x, z); } geste = 0; }
    M.phase = p; M.t = t; M.fait = {}; M.saut = t > .5; document.body.dataset.fin = p; $('hud').classList.add('epure'); $('passer').hidden = invite() || p === 'photo'; const D = M.D, N = D.noel;
    if (Net.role === 'hote') Net.tous(etat_());
    const jour = L => { calmer(); allumer(9); M.Lbut = L; Sons.volumes(Sauve.reglages.son, Sauve.reglages.mus); Sons.niveau(1); M.S.forEach(P => { P.vitesseTrain = 1; }); };
    if (p === 'noir') { Sons.volumes(Sauve.reglages.son, 0); M.Lbut = .015; M.feuBut = .3; M.S.forEach(P => { P.lampes.fill(0); P.ampoules.forEach(a => a.material.color.set('#3a2a22')); P.vitesseTrain = 0; });}
    if (p === 'danse') { jour(.8); M.feuBut = 1; M.S.forEach(P => { P.vitesseTrain = 3.2; }); son('sifflet'); N.jouer('Cheering'); dis('Les jouets sont de retour chez eux !', 3); for (const j of jouets) if (j.etat === 'range') j.d0 = j.p.clone(); }
    if (p === 'toit') { jour(.55); N.jouer('Idle_A'); regarderVers(0, -4.5, 1.3, 1.5); }
    if (p === 'cadeaux') { jour(1); M.feuBut = 0; noelEn(NOEL); sacEn(); if (N.hotte) N.hotte.visible = false; N.jouer('Idle_A'); if (!M.cadeaux.length) preparerCadeaux(); dis(window.TACTILE ? 'Aide-le à remplir sa hotte : touche un cadeau, puis touche la hotte !' : 'Aide-le à remplir sa hotte : attrape un cadeau, vise la hotte, lance !', 5); }
    if (p === 'depart') { jour(1); M.feu = Math.min(M.feu, .3); M.feuBut = 0; noelEn(NOEL); sacEn(); if (N.hotte) N.hotte.visible = false; lacher(); M.cadeaux.forEach(c => { if (c.m.parent) c.m.parent.remove(c.m); if (c.etat !== 'dedans') c.etat = 'parti'; }); gonfler(M.nb); N.jouer('Cheering'); son('hoho'); dis('Ho ho ho ! Ma hotte est pleine, merci !', 2.4); }
    if (p === 'dehors') sortir(); if (p === 'photo') { if (!photo && !Fin.dehors) sortir(); photo = true; voile('#0b1430', 1, .5); if (M.saut) M.t = 0; }
    hudSale = true; hCle = '*';
  }
  const etat_ = () => ({ t: 'fin', np: Net.partie, e: M.phase, v: M.t, nb: M.nb, l: M.cadeaux.map(dite) });
  const quand = (t, k, f) => { if (M.t >= t && !M.fait[k]) { M.fait[k] = 1; f(); } };
  const suite = () => { if (!invite()) aller(ETAPES[ETAPES.indexOf(M.phase) + 1]); };
  function passer() { if (!M.phase || invite() || etat !== 'jeu' || photo) return; suite(); }
  const place = () => [[0, 1.6], [-1.3, 1.7], [1.3, 1.7], [0, 2.7]][Net.moi % 4];
  function poser(x, z) { J.p.copy(W(x, regle.ht / 2 + .03, z)); J.b.setTranslation(J.p, true); J.vx = J.vz = J.vy = 0; J.yaw = 0; J.pitch = 0; }
  function allumer(n) { M.S.forEach(P => P.ampoules.forEach((a, i) => { if (i < n) { a.material.color.set(['#ff9db4', '#8fd0ff', '#ffd76a', '#9df5b5'][i]); P.lampes[i] = 1.05; } })); }
  function calmer() { for (const j of jouets) if (j.d0) { j.p.copy(j.d0); if (j.c) j.q.setFromAxisAngle(HAUT, j.c.e.ry); placer(j); j.d0 = null; } }
  function regarderVers(x, z, y, d) { const p = W(x, y, z), dx = p.x - J.p.x, dz = p.z - J.p.z, but = Math.atan2(-dx, -dz); M.tourne = { t: 0, d, y0: J.yaw, p0: J.pitch, dy: Math.atan2(Math.sin(but - J.yaw), Math.cos(but - J.yaw)), p: Math.atan2(y - regle.yeux, Math.hypot(dx, dz)) }; }
  function noelEn([x, z]) { const N = M.D.noel; N.g.position.set(x, 0, z); N.g.scale.set(.88, .8, .88); N.g.visible = true; }
  function sacEn() { M.D.scene.add(sac3); sac3.visible = true; sac3.position.copy(W(SAC[0], 0, SAC[1])); sac3.rotation.set(0, 0, 0); gonfler(dans()); }
  const gonfler = n => { M.gonfle = M.gonfle || 0; const u = n / M.nb, k = .72 + u * .38, r = 1 + Math.sin(M.gonfle * 6) * .08 * M.gonfle; sac3.scale.set(k * r, (.86 + u * .18) / r, k * r); };
  function tourner(g, dx, dz, dt, k = 6) { const a = Math.atan2(dx, dz); g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * Math.min(1, dt * k); }
  function marcher(x, z, dt, v = 1.15) { const N = M.D.noel, p = N.g.position, dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz); if (l < .05) { N.jouer('Idle_A'); return true; } tourner(N.g, dx, dz, dt, 8); const k = Math.min(l, v * dt); p.x += dx / l * k; p.z += dz / l * k; N.jouer('Walking_A'); return false; }

  /* ---------- à chaque image ---------- */
  function maj(dt) {
    if (!M.phase) return; M.t += dt; const D = M.D, N = D.noel, t = M.t;
    if (M.tourne) { const o = M.tourne; o.t += dt; const e = lisse(Math.min(1, o.t / o.d)); J.yaw = o.y0 + o.dy * e; J.pitch = o.p0 + (o.p - o.p0) * e; if (o.t >= o.d) M.tourne = null; }
    if (M.phase === 'noir') { quand(.9, 'm', () => dis('Tout est rangé…', 1.8)); for (let i = 0; i < 4; i++) quand(3 + i * .75, 'g' + i, () => { allumer(i + 1); M.Lbut = .1 + i * .07; son('ranger', [0, 2, 4, 7][i]); }); if (t > 6.6) suite(); }
    else if (M.phase === 'danse') {
      const h = Math.min(1, t * 1.5) * borne((9.6 - t) * 2, 0, 1); for (const j of jouets) if (j.d0 && vues[j.sa]) { const u = t * 5.2 + j.c.k * .9 + j.c.i * .5 + j.id * .37, a = Math.sin(u); j.p.copy(j.d0); j.p.y += Math.max(0, a) * .075 * h; j.q.setFromAxisAngle(HAUT, j.c.e.ry + Math.sin(u * .5) * .35 * h); placer(j, 1 + Math.max(0, -a) * .07 * h, 1 - Math.max(0, -a) * .1 * h); }
      quand(3.4, 's', () => son('sifflet')); quand(6.4, 's2', () => son('sifflet')); if (t > 10) { calmer(); suite(); } }
    else if (M.phase === 'toit') {
      quand(.2, 'g', () => { son('grelots'); dis('Chut… Il y a du bruit sur le toit', 2.4); });
      for (const [q, x] of [[1.3, -3], [2, -1.6], [2.7, -.3]]) quand(q, 'b' + q, () => { son('boum'); M.secousse = .35; M.poudre.souffler(W(x, 3.4, -2.6), 14, { coul: ['#d9c3a0', '#b89a78'], v: .3, haut: 0, r: .5, taille: .035, g: 2.2, vie: 1.6 }); });
      quand(3.4, 'n', () => { dis('Mon traîneau est arrivé !', 2.6); son('hoho'); N.jouer('Cheering'); }); quand(4.4, 'f', () => { M.feuBut = 0; M.Lbut = .85; son('suie'); });
      if (t > 5.6) quand(0, 'v', () => { if (!marcher(-1.6, -1.95, dt)) M.fait.v = 0; }); if (M.fait.v) quand(0, 'w', () => { if (!marcher(...NOEL, dt)) M.fait.w = 0; });
      quand(7.4, 'e', () => dis('Vite, les cadeaux ! Qui m’aide à les emballer ?', 2.6)); if (t > 9.6) suite(); }
    else if (M.phase === 'cadeaux') { cadeauxMaj(dt); const n = dans(); if (n >= M.nb) { if (!M.fait.fin) { M.fait.fin = 1; M.tf = t; son('rayon'); } if (t > M.tf + 1.3) suite(); } N.jouer(t < (M.joie || 0) ? 'Cheering' : 'Idle_A'); }
    else if (M.phase === 'depart') {
      quand(2.3, 's', () => son('envol')); if (t > 2.3) { const u = Math.min(1, (t - 2.3) / .8); sac3.position.copy(W(SAC[0] * (1 - u), Math.sin(u * Math.PI) * 1.1 + u * .2, SAC[1] + (-4.45 - SAC[1]) * u)); sac3.rotation.y = u * 5; if (u > .75) sac3.scale.multiplyScalar(1 - Math.min(1, dt * 9)); sac3.visible = u < 1; }
      if (t > 3.1 && t < 4.3) marcher(0, -3.6, dt); quand(4.3, 'x', () => { N.g.position.set(0, 0, -3.6); N.jouer('Idle_A'); son('lancer'); });
      if (t > 4.3 && t < 4.85) { const u = (t - 4.3) / .55; N.g.position.set(0, Math.sin(u * Math.PI) * .2 + u * .1, -3.6 - .85 * u); N.g.scale.y = .8 * (1 - .4 * lisse(u)); tourner(N.g, 0, 1, dt, 10); }
      quand(5.3, 'z', () => { son('suie'); son('boum'); M.secousse = .5; M.poudre.souffler(W(0, .5, -4), 90, { coul: ['#2a2422', '#3d3532', '#574c47'], v: 2, haut: 1.3, r: .45, taille: .2, g: .6, vie: 1.5 }); }); if (t > 5.3) { const u = Math.min(1, (t - 5.3) / .35); N.g.position.set(0, .1 + u * u * 3.4, -4.45); N.g.visible = u < 1; }
      quand(6.1, 'd', () => { son('grelots'); dis('Vite, tout le monde dehors !', 2.2); }); quand(7.4, 'o', () => voile('#eef5ff', 1, .8)); if (t > 8.4) suite(); }
    else if (M.phase === 'dehors') dehorsMaj(dt); else photoMaj(dt);
    if (['danse', 'cadeaux'].includes(M.phase) || (M.phase === 'toit' && (t < 5.6 || M.fait.w)) || (M.phase === 'depart' && t < 3.1)) { const g = N.g; tourner(g, J.p.x - D.X0 - g.position.x, J.p.z - D.Z0 - g.position.z, dt, 3); }
    if (!Fin.dehors) { M.poudre.maj(dt); D.bouge = true; if (D.lutinsAtelier) D.lutinsAtelier.forEach((f, i) => f.jouer(M.phase === 'noir' ? 'Idle_B' : M.lance === i && t < M.tLance ? 'Throw' : ['danse', 'depart'].includes(M.phase) ? 'Cheering' : 'Idle_B')); }
    M.L += (M.Lbut - M.L) * Math.min(1, dt * 1.8); M.feu += (M.feuBut - M.feu) * Math.min(1, dt * 2.2); lumieres(); M.saut = false;
  }
  function lumieres() { for (const o of M.lum) o.l.intensity = o.b * M.L; for (const o of M.lueurs) o.m.color.copy(o.c).multiplyScalar(Math.max(.12, M.L)); M.S.forEach((P, i) => { if (!P.foyer || i) return; P.braise = M.feu; P.foyer.scale.y = Math.max(.001, M.feu); P.foyer.visible = M.feu > .03; }); }
  /* après la caméra du joueur : la secousse, ou l'appareil photo */
  function camera() {
    if (M.vue) { cam.position.copy(M.vue.p); cam.lookAt(M.vue.b); if (cam.fov !== M.vue.f) { cam.fov = M.vue.f; cam.updateProjectionMatrix(); } }
    if (M.secousse > 0) { M.secousse -= .016; cam.position.x += alea2(-1, 1) * .025 * M.secousse; cam.position.y += alea2(-1, 1) * .04 * M.secousse; }
  }

  /* ---------- les cadeaux : attente (sur l'établi), sol, porte (q le tient), lance, dedans ---------- */
  const dans = () => M.cadeaux.reduce((a, c) => a + (c.etat === 'dedans'), 0), sol = c => { const p = c.m.position; p.y = 0; c.m.rotation.set(0, c.i, 0); };
  function preparerCadeaux() {
    M.cadeaux = []; M.dernier = 0; const n = M.nb, D = M.D, aides = D.etabli != null && D.lutinsAtelier ? 3 : 0;
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(modele(COLIS[i % 4]), matMain), c = { i, m, etat: 'vole', q: -1, t: -i * .16, v: V() }; m.castShadow = true; m.scale.setScalar(.01); D.scene.add(m); M.cadeaux.push(c);
      if (i < aides) { c.etat = 'attente'; m.position.copy(W(D.etabli + (i - 1) * .5, .82, 4.15)); m.scale.setScalar(.8); m.rotation.y = i; continue; }
      const e = D.etageres[i % 4], a = i / n * 6.283 + .3, r = .75 + i % 3 * .25; c.p0 = V((i % 3 - 1) * .9, .5 + (i >> 2) % 3 * .7, CD).applyMatrix4(e.M); c.p1 = W(Math.sin(a) * r * 2.4 - .3, 0, .7 + Math.cos(a) * r * 1.6); m.position.copy(c.p0); }
  }
  /* un lancer bien visé tombe toujours dans la hotte */
  function lancer() {
    const c = porte; if (!c || M.phase !== 'cadeaux') return; const but = sac3.position.clone().setY(1.02 * sac3.scale.y), d0 = dirVise.lengthSq() ? dirVise : cam.getWorldDirection(dirV), p = cam.getWorldPosition(V()).addScaledVector(d0, .5); p.y = Math.max(.12, p.y - .15); const d = but.clone().sub(p), h = Math.hypot(d.x, d.z), a = Math.atan2(d0.x, d0.z) - Math.atan2(d.x, d.z), v = V();
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .34 && d0.y > -.95 && d0.y < .8 && h < 12) versSac(p, v); else v.copy(d0).multiplyScalar(6.5).add(tv.set(0, 1.6, 0));
    M.mes++; if (invite()) Net.versHote({ t: 'cad', i: c.i, e: 'lance', p: p.toArray(), v: v.toArray() }); changer(c, 'lance', Net.moi, p, v);
  }
  function versSac(p, v) { const d = tv2.copy(sac3.position).setY(1.02 * sac3.scale.y).sub(p), T = borne(Math.hypot(d.x, d.z) / 4.6, .45, 1.15); return v.set(d.x / T, d.y / T + 4.905 * T, d.z / T); }
  function prendreCadeau(c) { if (porte || c.etat !== 'sol') return; if (invite()) Net.versHote({ t: 'cad', i: c.i, e: 'porte' }); changer(c, 'porte', Net.moi); }
  /* le seul endroit où un cadeau change d'état ; l'hôte l'annonce */
  function changer(c, e, q, p, v, muet) {
    const m = c.m, avant = c.etat; if (porte === c && !(e === 'porte' && q === Net.moi)) porte = null; if (e !== avant || e === 'porte') { if (m.parent) m.parent.remove(m); if (e !== 'dedans' && e !== 'parti') M.D.scene.add(m); }
    c.etat = e; c.q = q; c.depuis = M.t; m.scale.setScalar(1); if (p) m.position.copy(p); if (v) c.v.copy(v);
    if (e === 'porte') { if (q === Net.moi) { porte = c; mainC.add(m); cam.add(mainC); m.position.set(0, 0, 0); m.rotation.set(0, .5, 0); m.scale.setScalar(.7); if (!muet) son('prendre'); } else mime(q, 'prend'); }
    if (e === 'lance') { c.dep = m.position.clone(); M.dernier = M.t; if (!muet) son('lancer'); if (q >= 0) { M.seul = false; mime(q, 'lance'); } }
    if (e === 'sol') { sol(c); if (!muet) son('choc'); }
    if (e === 'dedans' && !muet) { const s = sac3.position, d = c.dep ? Math.hypot(c.dep.x - s.x, c.dep.z - s.z) : 0; M.gonfle = 1; M.joie = M.t + 1.6; son('ranger', Math.min(10, dans() - 1)); if (q === Net.moi && d > 3) dis(`Panier à ${d.toFixed(1).replace('.', ',')} m !`, 1.2); M.poudre.souffler(V(s.x, 1.05, s.z), 14, { coul: ['#ffd76a', '#ffffff', '#ff6b55', '#58d08c'], v: 1, haut: 1.6, taille: .05 }); }
    hudSale = true; if (Net.role === 'hote' && !muet) Net.tous(dite(c));
  }
  const dite = c => ({ t: 'cad', np: Net.partie, i: c.i, e: c.etat === 'vole' ? 'sol' : c.etat, q: c.q, p: (c.etat === 'vole' ? c.p1 : c.m.position).toArray(), v: c.v.toArray() });
  const mime = (q, n) => { const A = Net.autres.get(q); if (A && A.l) A.l.mimer(n); };
  function cadeauxMaj(dt) {
    const s = sac3.position, D = M.D, ox = D.X0, oz = D.Z0; M.gonfle = Math.max(0, (M.gonfle || 0) - dt * 3); gonfler(dans());
    for (const c of M.cadeaux) { const m = c.m, p = m.position;
      if (c.etat === 'vole') { c.t += dt; if (c.t < 0) continue; if (!c.vu) { c.vu = 1; son('pouf'); M.poudre.souffler(c.p0, 8, { coul: ['#ffd76a', '#ffffff', '#ff6b55'], v: .8, haut: .8, taille: .05 }); } const u = Math.min(1, c.t / .9); p.lerpVectors(c.p0, c.p1, u); p.y += Math.sin(u * Math.PI) * 1.1; m.rotation.set(u * 6.283, c.i, 0); m.scale.setScalar(Math.min(1, u * 2)); if (u === 1) { c.etat = 'sol'; m.scale.setScalar(1); sol(c); son('choc'); } }
      else if (c.etat === 'lance') { c.v.y -= 9.81 * dt; p.addScaledVector(c.v, dt); m.rotation.x += dt * 5; m.rotation.z += dt * 3; if (Math.abs(p.x - ox) > 5.4 && c.v.x * (p.x - ox) > 0) { p.x = ox + Math.sign(p.x - ox) * 5.4; c.v.x *= -.4; } if (Math.abs(p.z - oz) > 3.9 && c.v.z * (p.z - oz) > 0) { p.z = oz + Math.sign(p.z - oz) * 3.9; c.v.z *= -.4; }
        if (Math.hypot(p.x - s.x, p.z - s.z) < .5 && p.y < 1.2 && p.y > .5 && c.v.y < 0) { changer(c, 'dedans', c.q); continue; }
        if (p.y < .02) { p.y = 0; const x = p.x - ox, z = p.z - oz; if (c.v.y < -2.2) { c.v.set(c.v.x * .45, -c.v.y * .3, c.v.z * .45); son('choc'); } else if (Math.abs(x) > 3.6 || z > 2.5 || z < -2) c.v.set(-Math.sign(x) * (Math.abs(x) > 3.6 ? 1.4 : 0), 2.4, z > 2.5 ? -1.4 : z < -2 ? 1.4 : 0); else if (!invite()) changer(c, 'sol', -1); else sol(c); } }   // un cadeau égaré revient en sautillant au milieu de la pièce
      else if (c.etat === 'porte' && c.q !== Net.moi) { const A = Net.autres.get(c.q); if (A && A.p) { p.copy(Net.mainDe(A)); m.rotation.y = A.y2 || 0; } }
      else if (c.etat === 'sol') m.scale.setScalar(m.scale.x + ((cible && cible.f === c ? 1.16 : 1) - m.scale.x) * Math.min(1, dt * 14)); }
    if (invite()) return;
    // les deux lutins de l'atelier lancent les leurs ; et si plus personne ne lance, un cadeau s'envole tout seul : on n'est jamais bloqué
    M.cadeaux.forEach(c => { if (c.etat === 'attente' && M.t > 5 + c.i * 6) { M.lance = c.i % 2; M.tLance = M.t + .9; const p = c.m.position.clone(); p.y += .25; changer(c, 'lance', -1, p, versSac(p, V())); } });
    if (M.t - M.dernier > (M.seul ? 4 : 16)) { M.seul = true; const c = M.cadeaux.find(c => c.etat === 'sol') || M.cadeaux.find(c => c.etat === 'porte' && M.t - c.depuis > 16); if (c) { const p = c.etat === 'porte' && c.q === Net.moi ? cam.position.clone() : c.m.position.clone(); p.y = Math.max(.3, p.y); changer(c, 'lance', -1, p, versSac(p, V())); } else M.dernier = M.t; }
  }
  function lacher() { if (porte) { mainC.remove(porte.m); porte = null; } }

  /* ---------- à plusieurs ---------- */
  function demande(A, m) {   // l'hôte : un invité prend ou lance
    const c = M.cadeaux[m.i]; if (M.phase !== 'cadeaux' || !c) return; const n3 = l => Array.isArray(l) && l.length === 3 && l.every(Number.isFinite);
    if (m.e === 'porte' && c.etat === 'sol' && !M.cadeaux.some(o => o.etat === 'porte' && o.q === A.n)) return changer(c, 'porte', A.n); if (m.e === 'lance' && c.etat === 'porte' && c.q === A.n && n3(m.p) && n3(m.v)) return changer(c, 'lance', A.n, V(...m.p), V(...m.v)); A.lien.dire(dite(c));
  }
  function recu(m) { const c = M.cadeaux[m.i]; if (!c) return; if (c.etat === m.e && c.q === m.q) { if (m.e === 'sol') c.m.position.fromArray(m.p); return; } if (m.e === 'sol' && c.etat === 'vole') return; if (m.e === 'dedans' && c.etat === 'dedans') return; changer(c, m.e, m.q, V(...m.p), V(...m.v)); }
  function suivre(m) {   // l'invité suit l'étape de l'hôte, même en arrivant au milieu
    if (!ETAPES.includes(m.e) || m.np !== Net.partie || !J) return; M.nb = borne(m.nb | 0, 1, 30); if (M.phase !== m.e) aller(m.e, m.v); if (m.e !== 'cadeaux') return;
    if (m.v > .5) (m.l || []).forEach(o => { const c = M.cadeaux[o.i]; if (c) changer(c, o.e, o.q, V(...o.p), V(...o.v), true); });
  }
  function parti(n) { M.cadeaux.forEach(c => { if (c.etat === 'porte' && c.q === n) changer(c, 'sol', -1); }); }
  /* l'hôte a disparu : je mène la suite ; les autres vont revenir avec un nouveau numéro */
  function relever(moi) { M.cadeaux.forEach(c => { if (c.etat !== 'porte') { if (c.q === moi) c.q = 0; } else if (c.q === moi) c.q = 0; else changer(c, 'sol', -1, null, null, true); }); if (M.phase) $('passer').hidden = photo; M.dernier = M.t; }

  /* ---------- dehors ---------- */
  const tan = V(), aides = () => M.D.lutinsAtelier || [], DEPART = [[-1.2, 3.6], [.3, 3.8], [1.6, 3.7], [-2.6, 3.9]];
  function sortir() {
    if (!X) { X = construireDehors(); poudreX = bouffees(X.sc); voie = new THREE.CatmullRomCurve3([[-2.4, 0, -2.4], [2.5, .05, -2.7], [8, 1.2, -5], [13, 4.5, -13], [13, 9, -26], [4, 14.5, -38], [-7, 19, -44], [-17, 23.5, -48], [-30, 28, -54], [-50, 32, -64]].map(p => V(...p)), false, 'catmullrom', .5); lg = voie.getLength(); }
    X.sc.traverse(o => { if (o.isDirectionalLight) o.castShadow = Sauve.reglages.qual !== 'basse'; });
    M.L = M.Lbut = M.feu = M.feuBut = 1; lumieres(); lacher(); calmer(); allumer(9); Fin.dehors = X; vues = []; X.sc.add(suit); cam.far = 160; cam.updateProjectionMatrix(); $('mire').hidden = true; Sons.vent(true); Sons.volumes(Sauve.reglages.son, Sauve.reglages.mus); const [x, z] = DEPART[Net.moi % 4]; J.p.set(x, regle.ht / 2, z); J.yaw = .12; J.pitch = .02; J.vx = J.vz = J.vy = 0; J.sol = true; M.tourne = null; geste = 0; recul = 0;
    const T = X.T, N = M.D.noel, C = M.D.chat; T.position.set(-2.4, 0, -2.4); T.rotation.set(0, 0, 0); emprunter(N.g, 0, 0, 0, 0); T.add(N.g); N.g.position.set(.12, .3, 0); N.g.rotation.set(0, Q, 0); N.g.scale.set(.72, .66, .72); if (N.hotte) N.hotte.visible = false; N.jouer('Idle_A'); sac3X.scale.set(.85, .8, .85); sac3X.position.set(-.72, .38, 0); T.add(sac3X); M.s = M.vS = 0;
    aides().forEach((f, i) => { emprunter(f.g, i ? 4 : -4.6, 0, i ? .9 : .5, Math.PI); f.jouer('Idle_B'); }); if (C) { emprunter(C.g, .9, .02, 1.6, Math.PI); C.pose = 'assis'; } voile('#eef5ff', 0, 1.4);
  }
  function dehorsMaj(dt) {
    const T = X.T, N = M.D.noel, t = M.t; quand(1.2, 'a', () => { dis('Merci, les lutins !', 2.4); N.jouer('Cheering'); son('grelots'); }); quand(3.6, 'b', () => { aides().forEach(f => f.jouer('Cheering')); son('hoho'); dis('Joyeux Noël à tous !', 3); }); quand(4.7, 'c', () => { son('envol'); N.jouer('Idle_A'); });
    if (t > 4.7) { const u0 = M.s / lg; M.vS += ((u0 > .52 && u0 < .8 ? 6.2 : 10.5) - M.vS) * Math.min(1, dt * (u0 > .5 ? 1.2 : .8)); M.s = Math.min(lg * .999, M.s + M.vS * dt); const u = M.s / lg; voie.getPointAt(u, T.position); voie.getTangentAt(u, tan); T.rotation.order = 'YZX'; T.rotation.set(0, Math.atan2(-tan.z, tan.x), Math.atan2(tan.y, Math.hypot(tan.x, tan.z))); const loin = Math.min(1, T.position.length() / 50);
      for (let i = 0; i < 2; i++) poudreX.souffler(tv.set(-1.2, .1, 0).applyQuaternion(T.quaternion).add(T.position), 1, u < .09 ? { coul: ['#ffffff', '#dfeaf8'], v: .9, haut: 1.6, r: .4, taille: .16, g: 3 } : { coul: ['#ffe48a', '#ffffff', '#ffc23a'], v: .4, haut: .2, r: .35, taille: .1 + loin * .2, g: .5, vie: 2.2 }); }
    const u = M.s / lg; if (u > .28) quand(0, 'd', () => son('grelots')); if (u > .6) quand(0, 'e', () => son('hoho')); if (u > .86) suite(); dehorsVit(dt);
  }
  function dehorsVit(dt) {   // les rennes, la neige, les personnages empruntés
    const T = X.T; T.rennes.forEach((r, i) => { const v = Math.min(1, (M.vS || 0) / 6), a = temps * 9 + i * 1.7; r.position.y = Math.abs(Math.sin(a)) * .16 * v; r.rotation.z = Math.sin(a) * .13 * v + (v < .1 ? Math.sin(temps * 1.3 + i) * .03 : 0); }); { const r = T.rennes[3]; T.nez.position.set(r.position.x + .62, r.position.y + .98, r.position.z); }
    X.anim.forEach(f => f(temps, dt)); poudreX.maj(dt); M.D.noel.maj(dt); aides().forEach(f => f.maj(dt)); if (M.D.chat) M.D.chat.maj(temps, dt);
  }
  function marcher2(dt) {   // les mêmes commandes, sur la neige
    if (photo) return; const T = touches, f = (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0), l = (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0), n = Math.hypot(f, l) || 1, k = Math.min(1, dt * 9), v = Math.min(3, regle.v); if (geste > 1 && (f || l || T.Space)) seLever();
    if (repli) { const m = v => Math.sign(v) * Math.max(0, Math.abs(v) - .16); J.yaw -= m(mouse.x) * 2.6 * souris * dt; J.pitch = borne(J.pitch - m(mouse.y) * 2.6 * souris * dt, -1.5, 1.5); } const s = Math.sin(J.yaw), c = Math.cos(J.yaw); J.vx += ((-s * f + c * l) / n * v - J.vx) * k; J.vz += ((-c * f - s * l) / n * v - J.vz) * k;
    if (J.sol && T.Space) { J.vy = regle.saut; J.sol = false; } J.vy -= 9.81 * dt; J.p.y += J.vy * dt; if (J.p.y <= regle.ht / 2) { J.p.y = regle.ht / 2; J.vy = 0; J.sol = true; }
    J.p.x = borne(J.p.x + J.vx * dt, -6, 6); J.p.z = borne(J.p.z + J.vz * dt, -.6, 7.6); J.vit = Math.hypot(J.vx, J.vz); J.bob += J.vit * dt / regle.yeux ** .5; if (J.sol && J.bob - J.pas > 1.5) { J.pas = J.bob; Sons.jouer('neige'); }
  }

  /* ---------- la photo d'équipe et le bilan ---------- */
  function photoMaj(dt) {
    const T = X.T, t = M.t; dehorsVit(dt); if (M.eq) M.eq.forEach(l => l.maj(dt));
    quand(.7, 'pose', () => {
      const l = [{ n: Net.moi, l: Moi.l, g: Moi.l.g }, ...[...Net.autres.values()].filter(A => A.look).map(A => { Net.batir(A); A.obj.visible = A.plaque.visible = false; A.l.g.rotation.y = 0; return { n: A.n, l: A.l, g: A.g }; })].sort((a, b) => a.n - b.n), n = l.length; M.eq = l.map(o => o.l);
      l.forEach((o, i) => { emprunter(o.g, (i - (n - 1) / 2) * .92, 0, n === 1 ? 4.1 : 4.2 + Math.abs(i - (n - 1) / 2) * .15, Math.PI + (i - (n - 1) / 2) * .06, 1.25); o.l.jouer(i % 2 ? 'joie' : 'repos'); }); aides().forEach((f, i) => { emprunter(f.g, (i ? 1 : -1) * (.75 + n * .46), 0, 4.6, Math.PI + (i ? .18 : -.18)); f.jouer('Idle_B'); }); if (M.D.chat) { const C = M.D.chat; emprunter(C.g, n === 1 ? .62 : 0, .02, 3.3, Math.PI); C.pose = 'assis'; }
      M.vS = 6; T.position.set(-9.5, 10.6, 24); T.rotation.order = 'YZX'; T.rotation.set(0, 0, .16); T.updateMatrixWorld(true); M.vue = { p: V(0, 1.2, -.6), b: V(0, 1.95, 5), f: 50 }; cam.aspect = innerWidth / innerHeight; voile('#0b1430', 0, .6); dis('Photo d’équipe ! Trois…', 1); });
    quand(1.9, '2', () => dis('Deux…', 1)); quand(2.9, '1', () => { dis('Un…', .8); M.eq.forEach(l => l.jouer('joie')); aides().forEach(f => f.jouer('Cheering')); if (M.D.chat) M.D.chat.joie = 1.2; }); quand(3.9, 'clic', () => { son('declic'); capturerPhoto(); voile('#ffffff', 1, 0); }); quand(4, 'apres', () => voile('#ffffff', 0, .9)); quand(4.8, 'fin', finir);
  }
  function dessinerX() { cam.updateMatrixWorld(true); image0++; rendu.info.reset(); rendu.setScissorTest(false); rendu.clear(); rendu.render(X.sc, cam); }
  function capturerPhoto() {   // un tirage à bord blanc
    camera(); dessinerX(); const s = rendu.domElement, c = $('photo'), g = c.getContext('2d'), w = c.width - 40, h = c.height - 100, k = Math.max(w / s.width, h / s.height); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, c.width, c.height); g.drawImage(s, (s.width - w / k) / 2, (s.height - h / k) / 2, w / k, h / k, 20, 20, w, h);
    g.fillStyle = '#5a3520'; g.font = "700 34px 'Baloo 2',sans-serif"; g.textBaseline = 'middle'; g.fillText('L’atelier en pagaille', 26, c.height - 38); g.textAlign = 'right'; g.font = "600 26px 'Baloo 2',sans-serif"; g.fillText(new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), c.width - 26, c.height - 38); g.textAlign = 'left';
  }
  function bilan(mieux) {
    const s = (n, u, p) => `${n} ${n > 1 ? p : u}`, L = [`${total} jouets rangés en ${mmss(chrono)}${mieux ? ', ton meilleur temps !' : ''}`]; if (stats.lancers) L.push(`${s(stats.lancers, 'lancer réussi', 'lancers réussis')}, le plus long à ${stats.loin.toFixed(1).replace('.', ',')} m`); if (stats.repares) L.push(`${s(stats.repares, 'jouet réparé', 'jouets réparés')} par les lutins`); if (cle === 'remontes' && stats.attrapes) L.push(`${s(stats.attrapes, 'jouet attrapé', 'jouets attrapés')} en pleine balade`); L.push('Les 8 affaires du père Noël retrouvées'); { const b = Or.bilan(); if (b) L.push(b); } if (stats.caresses) L.push(`${s(stats.caresses, 'caresse', 'caresses')} au chat`);
    const n = M.cadeaux.filter(c => c.etat === 'dedans' && c.q === Net.moi).length; if (n) L.push(`${s(n, 'cadeau lancé', 'cadeaux lancés')} dans la hotte${Net.role ? ' par toi' : ''}`); $('bilan').textContent = ''; for (const t of L) { const e = document.createElement('li'); e.textContent = t; $('bilan').append(e); }
  }
  $('b-photo').onclick = () => { const a = document.createElement('a'); a.download = 'atelier-en-pagaille.png'; a.href = $('photo').toDataURL('image/png'); a.click(); }; $('b-photo').hidden = !!window.ludoArtefact;

  /* ---------- viser et cliquer pendant la fin ---------- */
  function viser() {
    if (M.phase !== 'cadeaux' && M.phase !== 'dehors') return null; cam.getWorldDirection(dirV); const minou = () => Chat.viser(cam.position, dirV, regle.portee + .3) != null ? { chat: 1 } : null; if (M.phase === 'dehors') return minou(); dirVise.copy(dirV); if (porte) return { f: porte }; let b = null, bd = 1e9; const o = cam.position, max = Math.max(1.9, regle.portee) + .5;
    for (const c of M.cadeaux) { if (c.etat !== 'sol') continue; const p = tv.copy(c.m.position).sub(o); p.y += .17; const al = p.dot(dirV), pe = Math.sqrt(Math.max(0, p.lengthSq() - al * al)); if (al < 0 || al > max || pe > .34) continue; if (al + pe < bd) { bd = al + pe; b = c; } } return b ? { f: b } : minou();
  }
  const clic = c => { if (porte) lancer(); else if (c && c.f) prendreCadeau(c.f); }, texte = () => porte ? ['Un cadeau', window.TACTILE ? 'Touche la hotte pour le lancer' : 'Vise la hotte, clic pour lancer'] : ['Un cadeau', 'Clic : le prendre'];
  const compte = () => { const e = $('compte'), n = M.phase === 'cadeaux'; e.hidden = !n; if (n) e.textContent = `Dans la hotte : ${dans()} / ${M.nb}`; };
  $('passer').onclick = e => { e.stopPropagation(); passer(); }; for (const t of ['pointerdown', 'mousedown']) $('passer').addEventListener(t, e => e.stopPropagation()); addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat && M.phase && etat === 'jeu') { e.preventDefault(); passer(); } });

  /* tout remettre en place : appelé avant chaque partie et au retour au titre */
  function nettoyer() {
    if (!M.phase) return; if (X && Fin.dehors) { rendre(); X.T.remove(sac3X); poudreX.vider(); Fin.dehors = null; Moi.l.g.visible = false; M.S[0].scene.add(suit); } lacher(); for (const c of M.cadeaux) if (c.m.parent) c.m.parent.remove(c.m); M.cadeaux = []; M.L = M.Lbut = M.feu = M.feuBut = 1; lumieres(); M.poudre.vider(); if (sac3.parent) sac3.parent.remove(sac3); if (mainC.parent) mainC.parent.remove(mainC);
    const N = M.D.noel; N.g.visible = true; N.g.scale.set(.88, .8, .88); if (N.hotte) N.hotte.visible = !!(N.masque & 128); N.leve = null; if (M.D.chat) M.D.chat.pose = 'dort'; jouets.forEach(j => { j.d0 = null; }); Object.assign(M, { phase: '', t: 0, vue: null, tourne: null, secousse: 0, eq: null, gonfle: 0, joie: 0, D: null }); photo = false; delete document.body.dataset.fin; $('hud').classList.remove('epure'); $('passer').hidden = $('compte').hidden = true; $('mire').hidden = false; Sons.vent(false); Sons.volumes(Sauve.reglages.son, Sauve.reglages.mus);
    V0.style.opacity = 0; V0.style.transition = V0.style.background = ''; cam.far = 45; cam.fov = Sauve.reglages.champ; cam.updateProjectionMatrix();
  }
  return { dehors: null, commencer, maj, camera, dessiner: dessinerX, bouger: marcher2, viser, clic, texte, compte, lancer, passer, bilan, nettoyer, demande, recu, suivre, parti, relever, etat: etat_, place: () => { const [x, z] = place(); return { x: S[0].X0 + x, y: regle.ht / 2 + .03, z: S[0].Z0 + z }; }, tient: n => M.phase === 'cadeaux' && M.cadeaux.some(c => c.etat === 'porte' && c.q === n), get en() { return !!M.phase; }, get film() { return photo; }, get porte() { return porte; }, get m() { return M; } };
})();
