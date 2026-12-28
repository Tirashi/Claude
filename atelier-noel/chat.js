/* Le chat roux de l'atelier. Il dort, se promène de pièce en pièce, vient voir les lutins, joue avec un jouet, et fait parfois une bêtise :
   il grimpe sur une étagère et pousse un jouet d'un casier pas encore plein. Une caresse le rend sage un bon moment.
   Seul l'hôte (ou le joueur seul) décide : une « file » d'actions { aller, saut, pose, chasse, faire } ; un invité suit la place envoyée avec les joueurs (Chat.etat, Chat.suivre).
   Pendant la fin (Fin.en), c'est fin.js qui le place ; on peut encore le caresser. Rien n'est gardé : il dort devant le feu à la reprise. */
'use strict';
const Chat = (() => {
  const NOMS = ['dort', 'assis', 'marche', 'guette'], ECHC = 1.25, SOL = .02, invite = () => Net.role === 'invite', hasard = (a, b) => a + Math.random() * (b - a), un = l => l[Math.random() * l.length | 0];
  let file = [], tFait = 0, tBetise = 0, tRonron = 0, but = null, corpsC = null, mondeC = null, sage = false, dit1 = false, betise = null, vit = 0, neufs = 0, tMax = 100, jaugeVue = 0;
  const C = () => S[0].chat, tour = a => Math.atan2(Math.sin(a), Math.cos(a)), v1 = V(), v2 = V();

  /* ---------- son corps : il pousse les jouets, et les joueurs passent à travers ---------- */
  function corpsMaj(p, ry) {
    if (mondeC !== monde) { corpsC = monde.chatCorps || null; mondeC = monde; if (!corpsC) { corpsC = monde.chatCorps = monde.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x, p.y + .16, p.z)); monde.createCollider(RAPIER.ColliderDesc.cuboid(.12, .13, .24).setCollisionGroups(GR(G_JOUEUR, G_JOUET)), corpsC); } corpsC.ici = null; }
    const k = `${p.x.toFixed(3)} ${p.y.toFixed(3)} ${p.z.toFixed(3)} ${ry.toFixed(2)}`; if (k === corpsC.ici) return; corpsC.ici = k; corpsC.setNextKinematicTranslation({ x: p.x, y: p.y + .16, z: p.z }); corpsC.setNextKinematicRotation({ x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) });
  }

  /* ---------- par où passer : une grille de la maison, bâtie une fois, qui évite les meubles et contourne les tas ---------- */
  const PASG = .3;
  function grille() {
    if (monde.chatGrille) return monde.chatGrille; const mx = grande ? 2 * LX + EM : LX, mz = grande ? 2 * LZ + EM : LZ, nx = Math.floor(2 * mx / PASG), nz = Math.floor(2 * mz / PASG), libre = new Uint8Array(nx * nz), boule = new RAPIER.Ball(.2), rot = { x: 0, y: 0, z: 0, w: 1 };
    for (let i = 0; i < nx * nz; i++) libre[i] = monde.intersectionWithShape({ x: -mx + (i % nx + .5) * PASG, y: .26, z: -mz + ((i / nx | 0) + .5) * PASG }, rot, boule, undefined, GR(0xffff, G_FIXE)) ? 0 : 1;
    // seulement ce qu'on peut atteindre à pied depuis le milieu de l'atelier
    const G = { mx, mz, nx, nz, libre }, d = caseDe(G, S[0].X0, S[0].Z0 + 2.4), vu = new Uint8Array(nx * nz), pile = [d]; vu[d] = 1; while (pile.length) { const c = pile.pop(); for (const v of [c - 1, c + 1, c - nx, c + nx]) if (v >= 0 && v < nx * nz && Math.abs(v % nx - c % nx) < 2 && !vu[v] && libre[v]) { vu[v] = 1; pile.push(v); } } G.libre = vu; return monde.chatGrille = G;
  }
  const caseDe = (G, x, z) => borne(Math.floor((x + G.mx) / PASG), 0, G.nx - 1) + G.nx * borne(Math.floor((z + G.mz) / PASG), 0, G.nz - 1), centre = (G, c) => V(-G.mx + (c % G.nx + .5) * PASG, SOL, -G.mz + ((c / G.nx | 0) + .5) * PASG);
  /* la place libre la plus proche, dans la même pièce */
  function pres(x, z) { const G = grille(), sa = salleDe({ x, z }); let b = null, bd = 1e9; for (let c = 0; c < G.libre.length; c++) if (G.libre[c]) { const p = v1.set(-G.mx + (c % G.nx + .5) * PASG, SOL, -G.mz + ((c / G.nx | 0) + .5) * PASG), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd && salleDe(p) === sa) { bd = d; b = c; } } return b == null ? null : centre(G, b); }
  function chemin(a, b) {
    const G = grille(), n = G.libre.length, A = pres(a.x, a.z), B = pres(b.x, b.z); if (!A || !B) return []; const de = caseDe(G, A.x, A.z), vers = caseDe(G, B.x, B.z), cout = new Float32Array(n).fill(1e9), par = new Int32Array(n).fill(-1), tas = new Uint8Array(n);
    for (const j of jouets) if (j.etat === 'sol' && j.p.y < 1) { const c = caseDe(G, j.p.x, j.p.z); if (tas[c] < 9) tas[c]++; }
    const F = [[0, de]], met = (f, c) => { let i = F.length; F.push([f, c]); while (i) { const p = i - 1 >> 1; if (F[p][0] <= F[i][0]) break; [F[p], F[i]] = [F[i], F[p]]; i = p; } }, ote = () => { const r = F[0], x = F.pop(); if (F.length) { F[0] = x; let i = 0; for (;;) { let m = i; const g = 2 * i + 1; if (g < F.length && F[g][0] < F[m][0]) m = g; if (g + 1 < F.length && F[g + 1][0] < F[m][0]) m = g + 1; if (m === i) break; [F[m], F[i]] = [F[i], F[m]]; i = m; } } return r; };
    cout[de] = 0; while (F.length) { const [f, c] = ote(); if (c === vers) break; if (f > cout[c] + 1e-4) continue; const x = c % G.nx, z = c / G.nx | 0; for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dz) continue; const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= G.nx || Z >= G.nz) continue; const v = Z * G.nx + X; if (!G.libre[v] || (dx && dz && !(G.libre[z * G.nx + X] && G.libre[Z * G.nx + x]))) continue; const w = f + (dx && dz ? 1.414 : 1) * (1 + tas[v] * .8); if (w < cout[v] - 1e-4) { cout[v] = w; par[v] = c; met(w, v); } } }
    if (cout[vers] > 1e8) return []; const l = []; for (let c = vers; c >= 0; c = par[c]) l.push(c); l.reverse();
    // on coupe les coins tant que la ligne droite est dégagée
    const droit = (p, q) => { const P = centre(G, p), Q2 = centre(G, q), n2 = Math.ceil(P.distanceTo(Q2) / .12); for (let i = 1; i < n2; i++) { const o = v2.lerpVectors(P, Q2, i / n2), c = caseDe(G, o.x, o.z); if (!G.libre[c] || tas[c] > 1) return false; } return true; };
    const r = []; let i = 0; while (i < l.length - 1) { let k = i + 1; for (let m = Math.min(l.length - 1, i + 24); m > k; m--) if (droit(l[i], l[m])) { k = m; break; } r.push(centre(G, l[k])); i = k; } return r;
  }

  /* ---------- ce qu'il a envie de faire ---------- */
  const feu = i => { const D = S[i], cs = grande && i > 1 ? -1 : 1; return i ? pres(D.X0 - .95 * cs, D.Z0 - 2.75 * cs) : V(D.X0 + CHAT[0], SOL, D.Z0 + CHAT[1]); };
  const aller = (p, v = 1.5) => ({ aller: p.clone(), v }), pose = (n, d, x) => ({ pose: n, d, ...x });
  const enBas = () => { const g = C().g.position; if (g.y < .15) return []; const p = pres(g.x, g.z); return p ? [{ saut: p, d: .6 }] : []; };
  const proche = () => { const g = C().g.position; return Net.joueurs().reduce((a, o) => !a || o.p.distanceTo(g) < a.p.distanceTo(g) ? o : a, null); };
  function dormir() { const o = un(Net.joueurs()), i = Math.random() < .7 ? salleDe(o.p) : Math.random() * S.length | 0, p = feu(i); if (!p) return; file = [...enBas(), aller(p), pose('assis', 1.5), pose('dort', hasard(22, 45))]; }
  function visiter(o = un(Net.joueurs())) {   // il vient s'asseoir devant un lutin et réclame
    const g = C().g.position, x = g.x - o.p.x, z = g.z - o.p.z, l = Math.hypot(x, z) || 1, p = pres(o.p.x + x / l * 1.1, o.p.z + z / l * 1.1); if (!p) return; file = [...enBas(), aller(p), pose('assis', hasard(6, 10), { face: 1, f: () => crier('miaou') })]; }
  function jouerAvec() {   // un jouet par terre, de préférence un jouet remonté : essoufflé, il se laisse attraper
    const g = C().g.position, l = jouets.filter(j => j.etat === 'sol' && j.b && j.p.y < .35 && j.sa === salleDe(g) && !S[j.sa].gel && j.p.distanceTo(g) < 6.5), e = l.filter(j => j.eveil); const k = (e.length ? e : l.sort((a, b) => a.p.distanceTo(g) - b.p.distanceTo(g)).slice(0, 25)).filter(j => { const p = pres(j.p.x, j.p.z); return p && Math.hypot(p.x - j.p.x, p.z - j.p.z) < .4; }), j = un(k); if (!j) return visiter();   // pas un jouet coincé sous un meuble
    file = [...enBas(), { chasse: j, d: 9, tt: 0 }]; }
  function percher() { const D = S[salleDe(un(Net.joueurs()).p)], e = un(D.etageres), s = Math.random() < .5 ? -1 : 1, b = bas(e, s); if (!b) return; file = [...enBas(), aller(b), pose('guette', .5), { saut: haut(e, s), d: .75 }, pose('assis', 3), pose('dort', hasard(18, 30)), pose('assis', 1.5), { saut: b, d: .6 }]; }
  const dans = (e, x, y, z) => V(x, y, z).applyMatrix4(e.M), bas = (e, s) => { const p = dans(e, s, 0, 1.65); return pres(p.x, p.z); }, haut = (e, s) => dans(e, s * 1.28, S[0].HE + .015, .5);
  function faireBetise() {
    if (poses > total * .97) return false; const sa = salleDe(un(Net.joueurs()).p), l = casiers.filter(c => c.e.D === S[sa] && c.i < 4 && c.plein > 0 && c.n === c.plein && c.n < c.dus); if (!l.length) return false;
    const c = un(l), s = c.cx < 0 ? -1 : 1, b = bas(c.e, s); if (!b) return false; betise = c; file = [...enBas(), aller(b), pose('guette', .8), { saut: haut(c.e, s), d: .75 }, pose('assis', 1.6, { face: 1, f: () => crier('miaou') }), pose('guette', .6, { regard: c.e.ry }), pose('guette', .5, { f: () => { C().tape = .5; pousser(c); betise = null; } }), pose('assis', 3, { face: 1 }), { saut: b, d: .6 }]; return true;
  }
  function pousser(c) {   // le jouet du dernier créneau, pour ne pas laisser de trou
    const v = creneau(c, c.n - 1), l = jouets.filter(j => j.etat === 'range' && j.c === c); if (!l.length || c.n !== c.plein || c.n >= c.dus) return; const j = l.reduce((a, o) => o.p.distanceTo(v) < a.p.distanceTo(v) ? o : a), o = V(0, 0, 1).applyAxisAngle(HAUT, c.e.ry);
    c.n--; c.plein--; poses--; mouv.delete(j); j.c = null; j.qui = null; j.p.addScaledVector(o, 1.05 - tv.copy(j.p).applyMatrix4(c.e.Mi).z); j.p.y += .05; const b = corps(j, j.p.clone(), j.q.clone()), w = [o.x * 1.1, .8, o.z * 1.1]; placer(j); b.setLinvel({ x: w[0], y: w[1], z: w[2] }, true); b.setAngvel({ x: 3, y: 2, z: 1 }, true);
    if (Net.role) Net.tous({ t: 'evade', i: j.id, o: j.p.toArray(), w }); tombe(c); }
  function tombe(c) { etiquette(c); hudSale = true; entendre('pouf', 9); dire(`Le chat a poussé un jouet du casier des ${c.s.pl}\u00a0!${dit1 ? '' : ' Une caresse et il reste sage.'}`, dit1 ? 2.4 : 4); dit1 = true; }
  function crier(n) { entendre(n, 7); if (Net.role) Net.tous({ t: 'chat', n }); }
  function entendre(n, loin) { const d = C().g.position.distanceTo(J.p); if (d < loin && !Fin.dehors) Sons.jouer(n, 1 - d / loin * .8); }
  function choisir() {
    const r = Math.random(); if (r < .3) dormir(); else if (r < .6) visiter(); else if (r < .88) jouerAvec(); else percher(); if (!file.length) tFait = 3;
  }

  /* ---------- la jauge du pouvoir « Flair » : 0 à 100 avant la prochaine bêtise, 101 quand il la fait, -1 quand il n'en fera plus ---------- */
  const minuter = s => { tBetise = tMax = s; };
  const jauge = () => invite() ? jaugeVue : poses > total * .97 ? -1 : betise ? 101 : Math.round(borne(1 - tBetise / tMax, 0, 1) * 100);

  /* ---------- jouer la file ---------- */
  function agirChat(dt) {
    const c = C(), g = c.g, e = file[0]; vit = 0; tBetise -= dt;
    // l'heure de la bêtise : il laisse là ce qu'il faisait, pour que la jauge dise vrai ; si aucun casier ne s'y prête, il guette une occasion
    if (tBetise <= 0 && !betise && !(e && e.saut)) { if (faireBetise()) { minuter(hasard(85, 140)); return; } tBetise = 2; tMax = 1e3; }
    if (!e) { betise = null; if ((tFait -= dt) < 0) { tFait = hasard(1, 4); choisir(); } return; }
    if (e.faire) { file.shift(); e.faire(); return; }
    if (!e.vu) { e.vu = true; e.t = 0; e.p0 = g.position.clone(); if (e.f) e.f(); if (e.pose) c.pose = e.pose; if (e.aller) e.l = chemin(g.position, e.aller).concat(e.aller); }
    e.t += dt; const vers = (a, k = 9) => { g.rotation.y += tour(a - g.rotation.y) * Math.min(1, dt * k); };
    const marche = (p, v) => { const dx = p.x - g.position.x, dz = p.z - g.position.z, d = Math.hypot(dx, dz), q = Math.min(d, v * dt); if (d > .02) { vers(Math.atan2(dx, dz)); g.position.x += dx / d * q; g.position.z += dz / d * q; } g.position.y = SOL; c.pose = 'marche'; vit = v; return d <= q + .02; };
    if (e.aller) { if (!e.l.length || (marche(e.l[0], e.v) && (e.l.shift(), !e.l.length)) || e.t > 40) file.shift(); return; }
    if (e.saut) { const u = Math.min(1, e.t / e.d), b = e.saut, dx = b.x - e.p0.x, dz = b.z - e.p0.z; if (Math.hypot(dx, dz) > .05) vers(Math.atan2(dx, dz), 14); c.pose = 'marche'; g.position.lerpVectors(e.p0, b, u); g.position.y += Math.sin(u * Math.PI) * .35; if (u >= 1) file.shift(); return; }
    if (e.chasse) { const j = e.chasse; if (j.etat !== 'sol' || !j.b || S[j.sa].gel || e.t > e.d) { file.shift(); return; } const d = Math.hypot(j.p.x - g.position.x, j.p.z - g.position.z);
      if (d < .5) { const a = Math.atan2(j.p.x - g.position.x, j.p.z - g.position.z) + hasard(-.4, .4); g.rotation.y = a; if (j.eveil) { j.eveil.fuite = 0; j.eveil.souffle = j.eveil.t = 5; } else j.b.setLinvel({ x: Math.sin(a) * 1.7, y: 1.3, z: Math.cos(a) * 1.7 }, true); c.tape = .45; entendre('patte', 6); const n = (e.n || 0) + 1; file = [pose('guette', .7), n < 3 && !j.eveil ? { chasse: j, d: 6, n } : pose('assis', 3)]; return; }
      if (d < 1.2 && !e.guet) { e.guet = .6; } if (e.guet > 0) { e.guet -= dt; c.pose = 'guette'; vers(Math.atan2(j.p.x - g.position.x, j.p.z - g.position.z)); if (e.guet <= 0) e.guet = -1; return; }
      if (!e.l || (e.tt -= dt) < 0) { e.tt = .9; e.l = chemin(g.position, j.p); e.l.push(v1.set(j.p.x, SOL, j.p.z).clone()); } if (marche(e.l[0], d < 1.3 || j.eveil ? 2.9 : 1.6) && e.l.length > 1) e.l.shift(); return; }
    if (e.face) { const o = proche(); vers(Math.atan2(o.p.x - g.position.x, o.p.z - g.position.z), 4); } else if (e.regard != null) vers(e.regard, 8); if (e.t >= e.d) file.shift();
  }

  /* ---------- caresses ---------- */
  const COEURS = Array.from({ length: 14 }, () => ({ t: 0 })); let nc = 0, matC = null;
  function coeur(p) {
    if (!matC) { const t = toile(64, 64), g = t.getContext('2d'); g.fillStyle = '#ff6f86'; g.strokeStyle = '#fff2da'; g.lineWidth = 5; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-8, 28, 10, 2, 32, 20); g.bezierCurveTo(54, 2, 72, 28, 32, 56); g.fill(); g.stroke(); matC = new THREE.SpriteMaterial({ map: tex(t), transparent: true, toneMapped: false, depthWrite: false, fog: false }); }
    const e = COEURS[nc = (nc + 1) % COEURS.length]; if (!e.m) e.m = new THREE.Sprite(matC); C().g.parent.add(e.m); e.m.visible = true; e.m.position.copy(p); e.m.scale.setScalar(.001); e.t = e.d = hasard(1, 1.5); e.x = hasard(-.12, .12); e.s = hasard(.07, .12); }
  const coeurs = dt => { for (const e of COEURS) if (e.t > 0) { e.t -= dt; const u = 1 - e.t / e.d; e.m.position.y += dt * .42; e.m.position.x += (e.x + Math.sin(u * 9) * .1) * dt; e.m.scale.setScalar(Math.max(.001, e.s * Math.min(1, u * 6, (1 - u) * 4))); if (e.t <= 0) e.m.visible = false; } };
  function joie() { C().joie = 2.4; neufs = 6; tRonron = 0; stats.caresses = (stats.caresses || 0) + 1; hudSale = true; }
  function caresser() {   // moi
    if (C().joie > 1.6) return; const b = betise; joie(); if (invite()) { Net.versHote({ t: 'caresse' }); dire('Rrrrr…', 1.6); return; } apaiser(0); if (Net.role) Net.tous({ t: 'chat', q: 0 });
    dire(b ? 'Pris sur le fait ! Il oublie sa bêtise.' : sage ? 'Rrrrr…' : 'Il ronronne. Il restera sage un moment.', b || !sage ? 2.4 : 1.6); sage = true; }
  function apaiser(n) {   // chez l'hôte : il oublie ses bêtises ; éveillé, il s'assoit puis suit le lutin
    minuter(Math.max(tBetise, 150)); if (Fin.en) return; const c = C(), O = n ? Net.autres.get(n) : J; betise = null; if (c.pose === 'dort' || (file[0] && file[0].saut)) { if (file[0] && file[0].saut) file.length = 1; return; }
    file = [pose('assis', 3.2, { face: 1 }), ...enBas(), { faire: () => { if (O && O.p && Math.random() < .6) visiter(O); } }]; }
  function deLaPart(A) { if (!Fin.en || Fin.m.phase !== 'photo') { joie(); apaiser(A.n); Net.tous({ t: 'chat', q: A.n }); } }
  function recu(m) { if (m.n) return entendre(m.n, 7); if (m.q !== Net.moi) joie(); }

  /* ---------- viser ---------- */
  function viser(o, d, max) {   // la distance si on le regarde, sinon null
    const c = C(); if (!c || !c.g.visible || !c.g.parent) return null; if (!Fin.dehors && salleDe(c.g.position) !== ici) return null; v1.copy(c.g.position).y += c.pose === 'dort' ? .15 : .26; v1.sub(o); const al = v1.dot(d); if (al < 0 || al > max) return null; const pe = Math.sqrt(Math.max(0, v1.lengthSq() - al * al)); return pe > .32 ? null : al + pe * .5; }
  const texte = () => ['Le chat', betise && !invite() ? 'Il prépare quelque chose… Clic : le caresser' : C().pose === 'dort' ? 'Il dort. Clic : le caresser' : 'Clic : le caresser'];

  /* ---------- chaque image ---------- */
  function image(dt, jeu, fige) {
    const c = C(); if (!c) return; coeurs(dt); if (Fin.dehors) { ronronner(dt); return; }
    if (jeu && !Fin.en && !fige) {
      if (!invite()) agirChat(dt); else if (but) { const g = c.g, k = 1 - Math.exp(-dt * 12); if (g.position.distanceTo(but.p) > 2.5) g.position.copy(but.p); else g.position.lerp(but.p, k); g.rotation.y += tour(but.a - g.rotation.y) * k; c.pose = but.n; vit = but.v; }
      const sa = salleDe(c.g.position), sc = S[sa].scene; if (c.g.parent !== sc) sc.add(c.g); if (vit || (file[0] && file[0].saut) || c.tape > 0) S[sa].bouge = true;
    }
    if (jeu && !fige && !invite() && !Fin.en) corpsMaj(c.g.position, c.g.rotation.y);
    c.vit = vit; if (c.tape > 0) c.tape -= dt; ronronner(dt); if (c.g.parent && (etat === 'titre' || Fin.en || vues[salleDe(c.g.position)])) c.maj(temps, dt); }
  function ronronner(dt) { const c = C(); if (c.joie <= 0) return; if ((tRonron -= dt) < 0) { tRonron = 2.3; Sons.jouer('ronron', Math.max(.15, 1 - (Fin.dehors ? 0 : c.g.position.distanceTo(cam.position)) / 6)); } if (neufs > 0 && Math.random() < dt * 7) { neufs--; coeur(v1.copy(c.g.position).add(v2.set(hasard(-.15, .15), c.pose === 'dort' ? .3 : .5, hasard(-.15, .15)))); } }

  /* ---------- débuts et suites ---------- */
  function coucher() { const c = C(); if (!c) return; file = []; but = null; betise = null; vit = 0; c.joie = 0; c.pose = 'dort'; S[0].scene.add(c.g); c.g.visible = true; c.g.position.copy(feu(0)); c.g.rotation.set(0, .6, 0); S[0].bouge = true; for (const e of COEURS) if (e.m) { e.t = 0; e.m.visible = false; } }
  function nouveau() { coucher(); corpsMaj(C().g.position, .6); tFait = hasard(12, 22); minuter(hasard(75, 110)); sage = dit1 = false; }
  function pourFin() { coucher(); C().pose = 'assis'; }
  function relever() { file = []; betise = null; but = null; tFait = 2; minuter(hasard(85, 140)); tBetise *= 1 - borne(jaugeVue, 0, 90) / 100; if (!Fin.en) file = enBas(); }   // l'hôte est parti : c'est moi qui le mène, d'où qu'il soit
  const r2 = x => Math.round(x * 100) / 100, etatC = () => { const c = C(), p = c.g.position; return [r2(p.x), r2(p.y), r2(p.z), r2(c.g.rotation.y), NOMS.indexOf(c.pose), r2(vit), c.tape > 0 ? 1 : 0, jauge()]; };
  function suivre(l) { if (Fin.en || !Array.isArray(l) || l.length < 6 || !C()) return; const [x, y, z, a, n, v, t, q] = l.map(Number); if (Number.isFinite(q)) jaugeVue = q; if (![x, y, z, a, v].every(Number.isFinite)) return; const neuf = !but; but = { p: V(x, y, z), a, n: NOMS[n] || 'assis', v }; if (neuf) { C().g.position.copy(but.p); C().g.rotation.y = a; } if (t && !(C().tape > 0)) C().tape = .45; }
  return { ECH: ECHC, nouveau, coucher, pourFin, relever, image, viser, texte, caresser, deLaPart, recu, etat: etatC, suivre, tombe, betise: faireBetise, dormir, visiter, jouer: jouerAvec, percher, chemin, pres, jauge, minuter, get file() { return file; }, get prepare() { return !!betise; } };
})();
