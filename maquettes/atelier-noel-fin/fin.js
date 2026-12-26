/* Maquette de la fin : se greffe sur les scripts du jeu (chargé entre jeu.js et reseau.js) sans les modifier.
   Déroulé : jeu -> noir -> danse -> toit -> cadeaux -> depart -> dehors -> photo. Entrée passe à l'étape suivante. */
'use strict';
const M = { facon: 'kay', phase: 'titre', t: 0, L: 1, Lbut: 1, feu: 1, feuBut: 1, vise: null, exterieur: false, cadeaux: [], dans: 0, vue: null, vus: {}, caresses: 0, betises: 0, secousse: 0 };
const alea2 = (a, b) => a + Math.random() * (b - a), lisse = u => u * u * (3 - 2 * u), hud0 = hud, clic0 = clic, viser0 = viser, bouger0 = bouger, dessiner0 = dessiner, image00 = image, ecran0 = ecran, entrer0 = entrer, lancer0 = lancer;
const SOL = 'sol', NB = 12;

/* ---------- petits bruits de plus ---------- */
const Bruit = (() => { let A, B, vent; const ouvrir = () => { if (A) { A.resume(); return A; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; A = new C(); B = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = B.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return A; };
  const env = (t, a, d, v) => { const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * Sons.vs, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + d); g.connect(A.destination); return g; };
  const ton = (f, t, d, v, type, f2, a = .01) => { const o = A.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); o.connect(env(t, a, d, v)); o.start(t); o.stop(t + d); return o; };
  const souffle = (t, d, v, f, q, type = 'bandpass', f2) => { const s = A.createBufferSource(), b = A.createBiquadFilter(); s.buffer = B; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; s.connect(b).connect(env(t, .01, d, v)); s.start(t, Math.random()); s.stop(t + d); };
  const S = { boum: t => { ton(85, t, .35, .5, 'sine', 38); souffle(t, .25, .25, 160, 1); }, suie: t => souffle(t, .8, .35, 900, .7, 'lowpass', 120), grelots: t => { for (let i = 0; i < 14; i++) souffle(t + i * .09 + Math.random() * .03, .08, .16, 6200 + Math.random() * 1800, 9); }, sifflet: t => { for (const d of [0, .28]) for (const f of [587, 698, 880]) ton(f, t + d, d ? .6 : .2, .05, 'triangle'); }, declic: t => { souffle(t, .05, .4, 3200, 2); souffle(t + .09, .05, .3, 2100, 2); }, envol: t => { souffle(t, 2.4, .22, 260, .8, 'bandpass', 1500); S.grelots(t); S.grelots(t + 1.2); }, pouf: t => { souffle(t, .16, .22, 700, 1); ton(420, t, .12, .1, 'sine', 760); },
    ronron: t => { for (let i = 0; i < 46; i++) souffle(t + i * .045, .035, .2 * (Math.sin(i / 11) * .3 + .7), 150, 2); }, miaou: t => { const o = ton(520, t, .55, .1, 'sawtooth', 430, .08); o.frequency.cancelScheduledValues(t); o.frequency.setValueAtTime(480, t); o.frequency.linearRampToValueAtTime(820, t + .18); o.frequency.linearRampToValueAtTime(430, t + .55); },
    ho: t => { [0, .42, .84].forEach((d, i) => { const s = A.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(128 - i * 8, t + d); s.frequency.exponentialRampToValueAtTime(88 - i * 4, t + d + .34); for (const [f, v] of [[430, .55], [820, .28], [2400, .03]]) { const b = A.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 6; s.connect(b).connect(env(t + d, .05, .36, v)); } souffle(t + d, .09, .1, 900, 1); s.start(t + d); s.stop(t + d + .4); }); } };
  return { jouer: n => { if (ouvrir()) S[n](A.currentTime + .02); }, vent: on => { if (!ouvrir()) return; if (!vent) { const s = A.createBufferSource(), b = A.createBiquadFilter(); vent = A.createGain(); s.buffer = B; s.loop = true; b.type = 'lowpass'; b.frequency.value = 340; vent.gain.value = 0; s.connect(b).connect(vent).connect(A.destination); s.start(); } vent.gain.setTargetAtTime(on ? .05 * Sons.vs : 0, A.currentTime, .6); } }; })();

/* ---------- bouffées : suie, étincelles, neige soulevée ---------- */
function bouffees(scene) {
  const n = 420, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), n), o = new THREE.Object3D(), L = Array.from({ length: n }, () => ({ t: 0, p: V(), v: V() })); let k = 0; m.frustumCulled = false; scene.add(m); const c = new THREE.Color(); for (let i = 0; i < n; i++) { m.setMatrixAt(i, ZERO); m.setColorAt(i, c); }
  return { souffler(p, nb, { coul = ['#ffd76a'], v = 1, haut = .6, r = .2, taille = .08, g = 1.5, vie = 1 } = {}) { for (let i = 0; i < nb; i++) { k = (k + 1) % n; const e = L[k]; e.p.set(p.x + alea2(-r, r), p.y + alea2(-r, r) * .6, p.z + alea2(-r, r)); e.v.set(alea2(-v, v), haut * alea2(.3, 1.3), alea2(-v, v)); e.t = e.d = vie * alea2(.6, 1.3); e.s = taille * alea2(.5, 1.4); e.g = g; m.setColorAt(k, c.copy(lin(coul[Math.random() * coul.length | 0]))); } m.instanceColor.needsUpdate = true; },
    maj(dt) { for (let i = 0; i < n; i++) { const e = L[i]; if (e.t <= 0) continue; e.t -= dt; if (e.t <= 0) { m.setMatrixAt(i, ZERO); continue; } e.v.y -= e.g * dt; e.v.multiplyScalar(1 - dt * 1.4); e.p.addScaledVector(e.v, dt); o.position.copy(e.p); o.rotation.set(e.t * 3, i, 0); o.scale.setScalar(e.s * Math.min(1, e.t / e.d * 2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}

/* ---------- préparation ---------- */
entrer = g => { entrer0(g); if (M.D) return; const D = M.D = S[0], solide = (a, b, c, x, y, z) => monde.createCollider(RAPIER.ColliderDesc.cuboid(a, b, c).setTranslation(x, y, z).setCollisionGroups(GR(G_FIXE, 0xffff)));
  Object.assign(M, decorer(D, solide)); M.lum = []; M.lueurs = []; M.flammes = [];
  D.scene.traverse(o => { if (o.isLight && o !== D.lum && o !== M.VI.lum) { if (o.isPointLight && o.color.getHexString() === new THREE.Color('#ff8a3c').getHexString()) M.foyer = o; else M.lum.push({ l: o, b: o.intensity }); } else if (o.isMesh && o.material.isMeshBasicMaterial && o.geometry.type === 'ConeGeometry' && o.position.z < -4.3 && o.position.y < .5) M.flammes.push(o); else if (o.isMesh && o.material.isMeshBasicMaterial && o.geometry.type === 'SphereGeometry' && !o.isInstancedMesh) M.lueurs.push({ m: o.material, c: o.material.color.clone() }); });
  M.poudre = bouffees(D.scene); M.chat = faireChat(matMain); M.chat.g.scale.setScalar(1.25); D.scene.add(M.chat.g);
  { const g = modele('bench'); g.computeBoundingBox(); const y = g.boundingBox.max.y; M.coins = [{ p: [-.95, .02, -2.75], y: .6 }, { p: [-.3, Math.min(.5, y * .5), 4.5], y: 2.6, s: [-.3, 3.6] }, { p: [-2.6, .53, 3.35], y: 2.2, s: [-2.1, 2.7] }, { p: [4.05, .02, 3.5], y: -1.2 }, { p: [.4, 1.5, -LZ + .72], y: 1.5, s: [.4, -3] }]; }
  /* la hotte du père Noël : elle se gonfle à mesure */
  { const p = []; const f = new THREE.LatheGeometry([[0, 0], [.42, 0], [.54, .16], [.56, .42], [.46, .7], [.36, .84], [.42, .95], [.4, .97], [.33, .85], [.3, .6]].map(([x, y]) => new THREE.Vector2(x, y)), 24); p.push([f, '#8a5a34'], [new THREE.TorusGeometry(.37, .03, 8, 24).rotateX(Q), '#f0b233', 0, .84], [new THREE.CircleGeometry(.34, 20).rotateX(-Q), '#2a1710', 0, .7]); const geo = fusion(p); M.sac = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: 2 })); M.sac.castShadow = true; M.sac.visible = false; M.sac2 = new THREE.Mesh(geo, M.sac.material); D.scene.add(M.sac); }
  M.orMat = new THREE.MeshStandardMaterial({ color: lin('#ffc23a'), metalness: .35, roughness: .28, emissive: '#7a4a00', emissiveIntensity: .9 });
  { const s = M.VI.places[0].s, m = M.orMesh = new THREE.Mesh(s.g, M.orMat); m.castShadow = true; m.visible = false; D.scene.add(m); }
  M.mainC = new THREE.Group(); M.mainC.position.set(.3, -.32, -.75); cam.add(M.mainC); habiller(M.facon);
};
const garde = {};
function habiller(f) { const avant = M.P; M.facon = f; if (!garde[f]) garde[f] = { noel: Persos.faire(f, 'noel'), l: [0, 1, 2, 3].map(i => Persos.faire(f, i)) }; const P = M.P = garde[f]; if (avant && avant !== P) { [[avant.noel, P.noel], ...avant.l.map((a, i) => [a, P.l[i]])].forEach(([a, b]) => { b.g.position.copy(a.g.position); b.g.rotation.copy(a.g.rotation); b.g.visible = a.g.visible; b.ani = null; if (a.g.parent) a.g.parent.add(b.g); if (a.g.parent) a.g.parent.remove(a.g); }); avant.l.forEach((a, i) => { P.l[i].ia = a.ia; }); }
  for (const b of document.querySelectorAll('[data-facon]')) b.classList.toggle('sel', b.dataset.facon === f); if (M.phase === 'titre') alignerTitre(); }
function anim(p, n, o) { if (p.ani === n && !(o && o.une)) return; p.ani = n; p.jouer(n, o); }
function alignerTitre() { const P = M.P, sc = M.D.scene; P.noel.g.visible = true; sc.add(P.noel.g); P.noel.g.scale.setScalar(1); P.noel.g.position.set(0, 0, -3.05); P.noel.g.rotation.set(0, 0, 0); anim(P.noel, 'repos'); P.l.forEach((l, i) => { sc.add(l.g); l.g.visible = true; l.g.position.set([-1.75, -.92, .92, 1.75][i], 0, [-2.6, -2.85, -2.85, -2.6][i]); l.g.rotation.set(0, [.3, .12, -.12, -.3][i], 0); anim(l, i === 1 ? 'joie' : 'repos'); }); }

/* ---------- le chat ---------- */
function chatCouche(k, vite) { const c = M.coins[k]; M.chatOu = k; if (vite) { M.chat.g.position.set(...c.p); M.chat.g.rotation.y = c.y; M.chat.pose = 'dort'; M.file = []; } }
function chatBetise() {
  if (M.phase !== 'jeu' || (M.file && M.file.length)) return false; const l = casiers.filter(c => c.i < 2 && c.plein > 0 && c.n === c.plein && c.n < c.dus); if (!l.length) return false; const c = l[Math.random() * l.length | 0], D = M.D, m = (x, y, z) => V(x, y, z).applyMatrix4(c.e.M).toArray(), O = M.coins[M.chatOu], sol = O.s ? [O.s[0], .02, O.s[1]] : O.p, haut = D.HE + .01, bord = c.cx < 0 ? -1.36 : 1.36;
  let q; do q = Math.random() * M.coins.length | 0; while (q === M.chatOu); const N = M.coins[q], ns = N.s ? [N.s[0], .02, N.s[1]] : N.p;
  M.file = [{ pose: 'assis', d: 1.2 }, ...(O.s ? [{ saut: sol }] : []), { pas: m(bord * .7, .02, 1.9) }, { pose: 'assis', d: .7 }, { saut: m(bord, haut, .62), d: .75 }, { pose: 'assis', d: 1.1, f: () => { Bruit.jouer('miaou'); } }, { pose: 'marche', d: .5, f: () => pousse(c) }, { pose: 'assis', d: 2.6, face: 1 }, { saut: m(bord * .6, .02, 1.7), d: .7 }, { pas: ns }, ...(N.s ? [{ saut: N.p }] : []), { pose: 'dort', d: .1, f: () => { M.chatOu = q; M.chat.g.rotation.y = N.y; } }]; M.betises++; return true;
}
function pousse(c) { const v = creneau(c, c.n - 1), l = jouets.filter(j => j.etat === 'range' && j.c === c); if (!l.length || c.n !== c.plein) return; const j = l.reduce((a, o) => o.p.distanceTo(v) < a.p.distanceTo(v) ? o : a), o = V(0, 0, 1).applyAxisAngle(HAUT, c.e.ry); c.n--; c.plein--; poses--; mouv.delete(j); j.c = null; j.p.addScaledVector(o, 1.0 - tv.copy(j.p).applyMatrix4(c.e.Mi).z); j.p.y += .06; const b = corps(j, j.p, j.q); placer(j); b.setLinvel({ x: o.x * 1.1, y: .8, z: o.z * 1.1 }, true); b.setAngvel({ x: 3, y: 2, z: 1 }, true); etiquette(c); hudSale = true; Bruit.jouer('pouf'); dire(`Le chat a poussé un jouet du casier des ${c.s.pl} !`, 2.6); }
function chatMaj(dt) {
  const C = M.chat, g = C.g, e = M.file && M.file[0]; C.vit = 0; if (M.phase === 'jeu' && !e && (M.tChat -= dt) < 0) { M.tChat = 70; chatBetise(); }
  if (e) { if (!e.vu) { e.vu = 1; e.t = 0; e.p0 = g.position.clone(); if (e.f) e.f(); if (e.pose) C.pose = e.pose; } e.t += dt; const vers = e.saut || e.pas;
    if (vers) { const b = V(...vers), dx = b.x - e.p0.x, dz = b.z - e.p0.z, l = Math.hypot(dx, dz); if (l > .02) g.rotation.y += Math.atan2(Math.sin(Math.atan2(dx, dz) - g.rotation.y), Math.cos(Math.atan2(dx, dz) - g.rotation.y)) * Math.min(1, dt * 9); C.pose = 'marche'; const d = e.saut ? e.d || .5 : l / 1.7, u = Math.min(1, e.t / Math.max(.05, d)); C.vit = e.pas ? 1.7 : 0; g.position.lerpVectors(e.p0, b, e.saut ? u : u); if (e.saut) g.position.y += Math.sin(u * Math.PI) * (.35 + Math.max(0, .3 - Math.abs(b.y - e.p0.y) * .1)); if (u >= 1) M.file.shift(); }
    else { if (e.face && J) { const a = Math.atan2(J.p.x - g.position.x, J.p.z - g.position.z); g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * Math.min(1, dt * 4); } if (e.t >= e.d) M.file.shift(); } }
  C.maj(temps, dt); M.D.bouge = true;
}
function caresser() { const C = M.chat; C.joie = 2.4; M.caresses++; Bruit.jouer('ronron'); (M.exterieur ? M.poudreX : M.poudre).souffler(C.g.position.clone().add(V(0, .45, 0)), 9, { coul: ['#ff7a8a', '#ffb0bd'], v: .3, haut: .6, r: .12, taille: .05, g: -.3, vie: 1.2 }); M.tChat = Math.max(M.tChat, 90); dire(M.caresses === 1 ? 'Il ronronne. Il restera sage un moment.' : 'Rrrrr…', 1.8); }

/* ---------- le jouet doré ---------- */
function poserOr() { if (M.orB) { monde.removeRigidBody(M.orB); M.orB = null; } const m = M.orMesh, s = M.VI.places[0].s; m.visible = true; m.scale.setScalar(1); M.orVol = null; M.orTrouve = false; M.VI.places[0].m.visible = true; M.VI.lum.intensity = .5; const a = Math.random() * 6.3; M.orB = monde.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(Math.sin(a) * 1.5, .5, .1 + Math.cos(a) * 1.5).setAngularDamping(.5)); monde.createCollider(RAPIER.ColliderDesc.roundCuboid(s.d.x * .4, s.d.y * .44, s.d.z * .4, .015).setDensity(120).setCollisionGroups(GR(G_JOUET, 0xffff)), M.orB); }
function prendreOr() { monde.removeRigidBody(M.orB); M.orB = null; M.orTrouve = true; const P = M.VI.places[0]; M.orVol = { t: 0, p0: M.orMesh.position.clone(), q0: M.orMesh.quaternion.clone(), p1: P.m.position.clone().setZ(P.m.position.z + .02), e: P.e }; Sons.jouer('rayon'); dire('Le casse-noisette doré ! Il rejoint la vitrine : 1 sur 12', 4); }
function orMaj(dt) { const m = M.orMesh; if (M.orB) { m.position.copy(M.orB.translation()); m.quaternion.copy(M.orB.rotation()); if (Math.random() < dt * 2.2) M.poudre.souffler(m.position, 1, { coul: ['#fff2b0', '#ffd23f'], v: .15, haut: .5, r: .14, taille: .035, g: 0, vie: 1 }); }
  const o = M.orVol; if (!o) return; o.t += dt; const u = Math.min(1, o.t / 1.5), e = lisse(u); m.position.lerpVectors(o.p0, o.p1, e); m.position.y += Math.sin(u * Math.PI) * .7; m.quaternion.copy(o.q0).slerp(tq.setFromAxisAngle(HAUT, u < 1 ? 0 : 0), e); m.rotateY(u < 1 ? e * 12.56 : Math.sin(temps * .8) * .7); m.scale.setScalar(1 + (o.e - 1) * e); if (u < 1) M.poudre.souffler(m.position, 1, { coul: ['#ffe48a', '#ffffff'], v: .2, haut: .1, r: .06, taille: .05, g: .5, vie: .8 }); else M.VI.places[0].m.visible = false; M.VI.lum.intensity = Math.min(1.5, M.VI.lum.intensity + dt); }
const tq = new THREE.Quaternion();

/* ---------- les lutins qui nous accompagnent (dans le jeu, ce seront les autres joueurs) ---------- */
function allerVers(p, x, z, dt, v = 1.25) { const g = p.g, dx = x - g.position.x, dz = z - g.position.z, l = Math.hypot(dx, dz); if (l < .06) { anim(p, 'repos'); return true; } tournerP(p, dx, dz, dt); const k = Math.min(l, v * dt); g.position.x += dx / l * k; g.position.z += dz / l * k; anim(p, v > 2 ? 'course' : 'marche'); return false; }
function tournerP(p, dx, dz, dt, k = 8) { const a = Math.atan2(dx, dz), g = p.g; g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * Math.min(1, dt * k); }
function lutinsMaj(dt) {
  M.P.l.forEach((l, i) => { if (!i || !l.g.visible) return; const A = l.ia = l.ia || { t: i * 1.4, but: null };
    if (M.phase === 'cadeaux') return lutinCadeau(l, A, dt);
    if (['danse', 'depart'].includes(M.phase)) { anim(l, 'joie'); return; } if (['noir', 'toit'].includes(M.phase)) { anim(l, 'repos'); if (M.phase === 'toit') tournerP(l, -l.g.position.x, -4.5 - l.g.position.z, dt, 4); return; }
    if (A.but) { if (allerVers(l, A.but[0], A.but[1], dt)) { A.but = null; A.t = alea2(1.5, 4); A.fait = Math.random(); } } else { A.t -= dt; if (A.fait < .35) anim(l, 'joie'); else anim(l, 'repos'); if (A.t < 0) { const a = Math.random() * 6.3; A.but = [borne(Math.sin(a) * 4.4, -4.2, 4.2), borne(Math.cos(a) * 3.1, -2.7, 2.6)]; A.fait = 1; } } });
}
function lutinCadeau(l, A, dt) {
  const s = M.sac.position; if (A.c && A.c.etat === 'porte') { const c = A.c, d = Math.hypot(s.x - l.g.position.x, s.z - l.g.position.z); if (!A.vise) { if (d > 1.9) allerVers(l, s.x, s.z, dt, 1.6); else { A.vise = 1; A.t = .45; } } if (A.vise) { tournerP(l, s.x - l.g.position.x, s.z - l.g.position.z, dt); anim(l, 'repos'); A.t -= dt; if (A.t < 0) { anim(l, 'lance', { une: true }); l.ani = 'x'; jeter(c, true); c.qui = 1; A.c = null; A.t = alea2(4, 7); return; } } c.m.position.copy(l.g.position).add(V(0, .78, .42).applyAxisAngle(HAUT, l.g.rotation.y)); c.m.rotation.y = l.g.rotation.y; return; }
  if (A.c && A.c.etat !== SOL) A.c = null; if (!A.c) { A.t = (A.t == null ? 2 + 2 * l.role : A.t) - dt; if (A.t < 0) { let b = null, bd = 1e9; for (const c of M.cadeaux) if (c.etat === SOL && !M.P.l.some(o => o.ia && o.ia.c === c)) { const d = c.m.position.distanceTo(l.g.position); if (d < bd) { bd = d; b = c; } } if (b && M.t > 3) { A.c = b; A.vise = 0; } } if (A.t < 0 || l.ani !== 'x') anim(l, A.t > 1 ? 'joie' : 'repos'); tournerP(l, s.x - l.g.position.x, s.z - l.g.position.z, dt); return; }
  const p = A.c.m.position, dx = p.x - l.g.position.x, dz = p.z - l.g.position.z, d = Math.hypot(dx, dz) || 1; if (d < .45 || allerVers(l, p.x - dx / d * .4, p.z - dz / d * .4, dt, 1.9)) { A.c.etat = 'porte'; A.vise = 0; A.t = 0; Sons.jouer('prendre'); }
}

/* ---------- les cadeaux ---------- */
const COLIS = ['present-a-cube', 'present-b-cube', 'present-a-round', 'present-b-rectangle'];
function preparerCadeaux() {
  M.cadeaux.forEach(c => c.m.parent && c.m.parent.remove(c.m)); M.cadeaux = []; M.dans = 0; M.combo = 0;
  for (let i = 0; i < NB; i++) { const g = modele(COLIS[i % 4]), e = M.D.etageres[i % 4], a = i / NB * 6.283 + .3, r = 1.7 + i % 3 * .45, m = new THREE.Mesh(g, matMain); m.castShadow = true; m.scale.setScalar(.01); const d = V((i % 3 - 1) * .9, .5 + (i / 4 | 0) * .7, CD).applyMatrix4(e.M); m.position.copy(d); M.D.scene.add(m); M.cadeaux.push({ m, etat: 'vole', t: -i * .16, p0: d, p1: V(Math.sin(a) * r * 1.25 - .4, 0, Math.cos(a) * r * .8 + .9), v: V(), i }); }
}
function jeter(c, sur) {   // sur : lancer sûr, droit dans la hotte
  const m = c.m, but = M.sac.position.clone().setY(1.02 * M.sac.scale.y); let p;
  if (c.etat === 'main') { cam.getWorldPosition(tv); cam.getWorldDirection(dirV); p = tv.clone().addScaledVector(dirV, .55); p.y -= .15; const d = but.clone().sub(p), h = Math.hypot(d.x, d.z), a = Math.atan2(dirV.x, dirV.z) - Math.atan2(d.x, d.z), da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); sur = da < .32 && dirV.y > -.95 && dirV.y < .75 && h < 6.5; if (!sur) c.v.copy(dirV).multiplyScalar(6.5).add(tv.set(0, 1.6, 0)); M.D.scene.add(m); m.scale.setScalar(1); m.position.copy(p); Sons.jouer('lancer'); } else { p = m.position.clone(); Sons.jouer('lancer'); }
  if (sur) { const d = but.sub(p), T = borne(Math.hypot(d.x, d.z) / 4.6, .45, 1.1); c.v.set(d.x / T, d.y / T + 4.905 * T, d.z / T); } c.etat = 'lance'; c.sur = sur; c.dep = p.clone();
}
function cadeauxMaj(dt) {
  const s = M.sac.position; for (const c of M.cadeaux) { const m = c.m;
    if (c.etat === 'vole') { c.t += dt; if (c.t < 0) continue; if (!c.vu) { c.vu = 1; Bruit.jouer('pouf'); M.poudre.souffler(c.p0, 8, { coul: ['#ffd76a', '#ffffff', '#ff6b55'], v: .8, haut: .8, taille: .05 }); } const u = Math.min(1, c.t / .9); m.position.lerpVectors(c.p0, c.p1, u); m.position.y += Math.sin(u * Math.PI) * 1.1; m.rotation.set(u * 6.283, c.i, 0); m.scale.setScalar(Math.min(1, u * 2)); if (u === 1) { c.etat = SOL; m.rotation.set(0, c.i, 0); Sons.jouer('choc'); } }
    else if (c.etat === 'lance') { c.v.y -= 9.81 * dt; m.position.addScaledVector(c.v, dt); m.rotation.x += dt * 5; m.rotation.z += dt * 3; const p = m.position; if (Math.abs(p.x) > 5.4) { p.x = Math.sign(p.x) * 5.4; c.v.x *= -.4; } if (Math.abs(p.z) > 3.9) { p.z = Math.sign(p.z) * 3.9; c.v.z *= -.4; }
      if (Math.hypot(p.x - s.x, p.z - s.z) < .45 && p.y < 1.12 && p.y > .55 && c.v.y < 0) { c.etat = 'dedans'; m.parent.remove(m); M.dans++; const moi = !c.qui; M.gonfle = 1; Sons.jouer('ranger', M.dans - 1); if (moi) { M.combo++; if (c.dep.distanceTo(p) > 3) dire(`Panier à ${c.dep.distanceTo(p).toFixed(1).replace('.', ',')} m !`, 1.2); } M.poudre.souffler(V(s.x, 1.05, s.z), 14, { coul: ['#ffd76a', '#ffffff', '#ff6b55', '#58d08c'], v: 1, haut: 1.6, taille: .05 }); continue; }
      if (p.y < .02) { p.y = 0; if (c.v.y < -2.2) { c.v.set(c.v.x * .45, -c.v.y * .3, c.v.z * .45); Sons.jouer('choc'); } else { c.etat = SOL; m.rotation.set(0, m.rotation.y, 0); } } }
    else if (c.etat === SOL) m.scale.setScalar(m.scale.x + ((M.vise === c ? 1.16 : 1) - m.scale.x) * Math.min(1, dt * 14)); }
  M.gonfle = Math.max(0, (M.gonfle || 0) - dt * 3); const k = .72 + M.dans / NB * .38, r = 1 + Math.sin(M.gonfle * 6) * .08 * M.gonfle; M.sac.scale.set(k * r, (.86 + M.dans / NB * .18) / r, k * r);
}

/* ---------- la fin, étape par étape ---------- */
finir = () => { if (M.phase === 'jeu') aller('noir'); };
function aller(p) {
  M.phase = p; M.t = 0; M.fait = {}; M.vise = null; $('hud').classList.toggle('epure', p !== 'jeu'); $('passer').hidden = ['jeu', 'titre', 'photo'].includes(p); const D = M.D, P = M.P;
  if (p === 'noir') { M.volume = Sauve.reglages.mus; Sons.volumes(Sauve.reglages.son, 0); M.Lbut = .015; M.feuBut = .28; D.lampes.fill(0); M.file = [{ pose: 'assis', d: 99 }]; D.ampoules.forEach(a => a.material.color.set('#3a2a22')); D.vitesseTrain = 0; if (sac.length) sac = []; }
  if (p === 'danse') { Sons.volumes(Sauve.reglages.son, Sauve.reglages.mus); Sons.niveau(1); M.Lbut = .8; M.feuBut = 1; D.vitesseTrain = 3.2; allumer(9); Bruit.jouer('sifflet'); dire('Les jouets sont de retour chez eux !', 3); jouets.forEach(j => { if (j.etat === 'range') j.d0 = j.d0 || j.p.clone(); }); }
  if (p === 'toit') { allumer(9); D.vitesseTrain = 1; M.Lbut = .5; calmer(); regarderVers(0, -4.5, 1.1, 1.6); }
  if (p === 'cadeaux') { allumer(9); calmer(); M.Lbut = 1; M.feuBut = 0; noelIci(); M.sac.visible = true; M.sac.position.set(1.2, 0, -2.55); preparerCadeaux(); dire('Aide-le à remplir sa hotte : attrape un cadeau, vise la hotte, lance !', 5); }
  if (p === 'depart') { M.cadeaux.forEach(c => { if (c.etat !== 'dedans' && c.m.parent) c.m.parent.remove(c.m); }); anim(P.noel, 'joie'); Bruit.jouer('ho'); dire('Le traîneau est prêt. Tout le monde dehors !', 3); }
  if (p === 'dehors') sortir(); if (p === 'photo') poserPhoto();
}
const quand = (t, k, f) => { if (M.t >= t && !M.fait[k]) { M.fait[k] = 1; f(); } };
function allumer(n) { const D = M.D; D.ampoules.forEach((a, i) => { if (i < n) { a.material.color.set(['#ff9db4', '#8fd0ff', '#ffd76a', '#9df5b5'][i]); D.lampes[i] = 1.05; } }); }
function calmer() { jouets.forEach(j => { if (j.d0) { j.p.copy(j.d0); if (j.c) j.q.setFromAxisAngle(HAUT, j.c.e.ry); placer(j); j.d0 = null; } }); }
function regarderVers(x, z, y, d) { if (!J) return; const dx = x - J.p.x, dz = z - J.p.z, but = Math.atan2(-dx, -dz); M.tourne = { t: 0, d, y0: J.yaw, p0: J.pitch, dy: Math.atan2(Math.sin(but - J.yaw), Math.cos(but - J.yaw)), p: Math.atan2(y - 1.5, Math.hypot(dx, dz)) }; }
function noelIci() { const g = M.P.noel.g; M.D.scene.add(g); g.visible = true; g.scale.setScalar(1); g.position.set(0, 0, -2.95); }
function finMaj(dt) {
  M.t += dt; const P = M.P, D = M.D, N = P.noel, t = M.t;
  if (M.tourne) { const o = M.tourne; o.t += dt; const e = lisse(Math.min(1, o.t / o.d)); J.yaw = o.y0 + o.dy * e; J.pitch = o.p0 + (o.p - o.p0) * e; if (o.t >= o.d) M.tourne = null; }
  if (M.phase === 'noir') { quand(.9, 'm', () => dire('Tout est rangé…', 1.8)); for (let i = 0; i < 4; i++) quand(3 + i * .75, 'g' + i, () => { allumer(i + 1); M.Lbut = .1 + i * .07; Sons.jouer('ranger', [0, 2, 4, 7][i]); }); if (t > 6.6) aller('danse'); }
  else if (M.phase === 'danse') { for (const j of jouets) if (j.d0) { const u = t * 5.2 + j.c.k * .9 + j.c.i * .5 + j.id * .37, h = Math.min(1, t * 1.5) * Math.min(1, Math.max(0, 9.6 - t) * 2), a = Math.sin(u); j.p.copy(j.d0); j.p.y += Math.max(0, a) * .075 * h; j.q.setFromAxisAngle(HAUT, j.c.e.ry + Math.sin(u * .5) * .35 * h); placer(j, 1 + Math.max(0, -a) * .07 * h, 1 - Math.max(0, -a) * .1 * h); } quand(3.4, 's', () => Bruit.jouer('sifflet')); quand(6.4, 's2', () => Bruit.jouer('sifflet')); if (t > 10) aller('toit'); }
  else if (M.phase === 'toit') {
    quand(.2, 'g1', () => { Bruit.jouer('grelots'); dire('Chut… Il y a quelqu’un sur le toit', 2.6); }); for (const [q, x] of [[1.3, -3], [2.0, -1.6], [2.7, -.3]]) quand(q, 'b' + q, () => { Bruit.jouer('boum'); M.secousse = .35; M.poudre.souffler(V(x, 3.4, -2.6), 16, { coul: ['#d9c3a0', '#b89a78'], v: .3, haut: 0, r: .5, taille: .035, g: 2.2, vie: 1.6 }); }); quand(2.2, 'f', () => { M.feuBut = 0; });
    quand(3.7, 'ch', () => { Bruit.jouer('suie'); noelIci(); N.g.position.set(0, 2.4, -4.5); N.g.rotation.y = 0; anim(N, 'repos'); }); if (t > 3.7 && t < 4.2) { const u = (t - 3.7) / .5; N.g.position.y = 2.4 - 2.32 * u * u; N.g.scale.set(1, .62, 1); }
    quand(4.2, 'p', () => { N.g.position.y = .08; Bruit.jouer('boum'); M.secousse = .5; M.poudre.souffler(V(0, .5, -4.0), 90, { coul: ['#2a2422', '#3d3532', '#574c47'], v: 2.2, haut: 1.2, r: .5, taille: .22, g: .5, vie: 1.5 }); });
    if (t > 4.9 && t < 5.5) { const u = (t - 4.9) / .6; N.g.position.set(0, .08 * (1 - u) + Math.sin(u * Math.PI) * .22, -4.5 + 1.55 * u); N.g.scale.set(1 + Math.sin(u * 3.1) * .08, .62 + .38 * lisse(u), 1); } quand(5.5, 'q', () => { N.g.scale.setScalar(1); N.g.position.set(0, 0, -2.95); Bruit.jouer('boum'); }); quand(5.9, 'ho', () => { Bruit.jouer('ho'); anim(N, 'joie'); M.Lbut = 1; dire('Ho ho ho !', 2.2); }); quand(8.2, 'r', () => { anim(N, 'repos'); dire('Vous avez tout rangé ? Alors on emballe !', 2.6); }); if (t > 10.4) aller('cadeaux');
  } else if (M.phase === 'cadeaux') { cadeauxMaj(dt); if (M.dans >= NB && !M.fait.fin) { M.fait.fin = 1; M.tf = t; Sons.jouer('rayon'); } if (M.fait.fin && t > M.tf + 1.1) aller('depart'); if (M.dans && M.gonfle > .9) anim(N, 'joie'); else if (!M.gonfle) anim(N, 'repos'); }
  else if (M.phase === 'depart') { quand(2.3, 'v', () => voile('#eef5ff', 1, .8)); if (t > 3.3) aller('dehors'); }
  else if (M.phase === 'dehors') dehorsMaj(dt); else if (M.phase === 'photo') photoMaj(dt);
  if (['toit', 'cadeaux', 'depart'].includes(M.phase) && N.g.visible && J && t > .1 && (M.phase !== 'toit' || t > 5.6)) tournerP(N, J.p.x - N.g.position.x, J.p.z - N.g.position.z, dt, 3);
}

/* dehors : on garde les commandes, sur la neige */
function sortir() {
  const X = M.X || (M.X = construireDehors()); if (!M.poudreX) M.poudreX = bouffees(X.sc); M.exterieur = true; const P = M.P; Bruit.vent(true); $('mire').hidden = true; J.p.set(-1.2, regle.ht / 2, 3.6); J.yaw = .12; J.pitch = -.05; J.vx = J.vz = 0; J.vy = 0; M.tourne = null;
  const T = X.T; T.scale.setScalar(1); T.position.set(-2.4, 0, -2.4); T.rotation.set(0, 0, 0); P.noel.g.visible = true; T.add(P.noel.g); P.noel.g.position.set(.12, .3, 0); P.noel.g.rotation.set(0, Q, 0); P.noel.g.scale.setScalar(.86); anim(P.noel, 'repos'); M.sac2.scale.set(.85, .8, .85); M.sac2.position.set(-.72, .38, 0); T.add(M.sac2);
  X.voie = new THREE.CatmullRomCurve3([[-2.4, 0, -2.4], [2.5, .05, -2.7], [8, 1.2, -5], [13, 4.5, -13], [13, 9, -26], [4, 14.5, -38], [-7, 19, -44], [-17, 23.5, -48], [-30, 28, -54], [-50, 32, -64]].map(p => V(...p)), false, 'catmullrom', .5); X.lg = X.voie.getLength(); M.s = 0; M.vitS = 0;
  P.l.forEach((l, i) => { X.sc.add(l.g); l.g.visible = i > 0; l.g.position.set([0, 1.0, 2.1, -3.0][i], 0, [0, 2.1, 1.6, 1.8][i]); l.g.rotation.y = Math.PI; anim(l, 'repos'); l.ani = 'repos'; }); X.sc.add(M.chat.g); M.chat.g.position.set(.1, .02, 1.5); M.chat.g.rotation.y = Math.PI; M.chat.pose = 'assis'; M.file = []; voile('#eef5ff', 0, 1.4);
}
const tan = V();
function dehorsMaj(dt) {
  const X = M.X, T = X.T, N = M.P.noel, t = M.t; quand(1.2, 'a', () => { dire('Merci, les lutins !', 2.4); anim(N, 'joie'); Bruit.jouer('grelots'); }); quand(3.6, 'b', () => { M.P.l.forEach(l => anim(l, 'joie')); Bruit.jouer('ho'); dire('Joyeux Noël à tous !', 3); }); quand(4.7, 'c', () => { Bruit.jouer('envol'); anim(N, 'repos'); });
  if (t > 4.7) { const u0 = M.s / X.lg; M.vitS += ((u0 > .52 && u0 < .8 ? 6.2 : 10.5) - M.vitS) * Math.min(1, dt * (u0 > .5 ? 1.2 : .8)); M.s = Math.min(X.lg * .999, M.s + M.vitS * dt); const u = M.s / X.lg; X.voie.getPointAt(u, T.position); X.voie.getTangentAt(u, tan); T.rotation.order = 'YZX'; T.rotation.set(0, Math.atan2(-tan.z, tan.x), Math.atan2(tan.y, Math.hypot(tan.x, tan.z))); const loin = Math.min(1, T.position.length() / 50); for (let i = 0; i < 3; i++) M.poudreX.souffler(tv.set(-1.2, .1, 0).applyQuaternion(T.quaternion).add(T.position), 1, u < .09 ? { coul: ['#ffffff', '#dfeaf8'], v: .9, haut: 1.6, r: .4, taille: .16, g: 3 } : { coul: ['#ffe48a', '#ffffff', '#ffc23a'], v: .4, haut: .2, r: .35, taille: .09 + loin * .16, g: .5, vie: 2.2 }); }
  X.T.rennes.forEach((r, i) => { const v = Math.min(1, M.vitS / 6), a = temps * 9 + i * 1.7; r.position.y = Math.abs(Math.sin(a)) * .16 * v; r.rotation.z = Math.sin(a) * .13 * v + (v < .1 ? Math.sin(temps * 1.3 + i) * .03 : 0); }); { const r = T.rennes[3]; T.nez.position.set(r.position.x + .62, r.position.y + .98, r.position.z); }
  const u = M.s / X.lg; if (u > .28) quand(0, 'd', () => Bruit.jouer('grelots')); if (u > .6) quand(0, 'e', () => { Bruit.jouer('ho'); }); if (u > .86) aller('photo');
}
function marcheDehors(dt) { const T = touches, f = (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0), l = (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0), n = Math.hypot(f, l) || 1, s = Math.sin(J.yaw), c = Math.cos(J.yaw), k = Math.min(1, dt * 9); J.vx += ((-s * f + c * l) / n * 2.6 - J.vx) * k; J.vz += ((-c * f - s * l) / n * 2.6 - J.vz) * k; if (repli) { const m = v => Math.sign(v) * Math.max(0, Math.abs(v) - .16); J.yaw -= m(mouse.x) * 2.6 * souris * dt; J.pitch = borne(J.pitch - m(mouse.y) * 2.6 * souris * dt, -1.5, 1.5); } J.p.x = borne(J.p.x + J.vx * dt, -6, 6); J.p.z = borne(J.p.z + J.vz * dt, -.6, 7.6); J.vit = Math.hypot(J.vx, J.vz); J.bob += J.vit * dt / regle.yeux ** .5; if (J.bob - J.pas > 1.5) { J.pas = J.bob; Sons.jouer('pas'); } }

/* la photo d'équipe */
function poserPhoto() { const P = M.P, X = M.X; etat = 'film'; if (document.pointerLockElement) document.exitPointerLock(); voile('#0b1430', 1, .5); }
function photoMaj(dt) {
  const P = M.P, X = M.X, t = M.t; quand(.7, 'pose', () => { X.sc.add(M.chat.g); P.l.forEach((l, i) => { l.g.visible = true; X.sc.add(l.g); l.g.position.set([-.62, .62, 1.85, -1.85][i], 0, [4.4, 4.4, 4.75, 4.75][i]); l.g.rotation.y = Math.PI + [-.05, .05, .2, -.2][i]; anim(l, i % 2 ? 'joie' : 'repos'); }); M.chat.g.position.set(0, .02, 3.5); M.chat.g.rotation.y = Math.PI; M.chat.pose = 'assis'; if (M.orTrouve) { const m = M.orMesh.clone(); m.scale.setScalar(1.15); m.rotation.set(0, Math.PI - .3, 0); m.position.set(.75, SORTES.find(s => s.id === 'casse').d.y * .58, 3.45); X.sc.add(m); M.orPhoto = m; }
    X.T.position.set(-5.4, 7.0, 13); X.T.rotation.set(0, 0, .16); M.vue = { p: V(0, 1.25, -.75), b: V(0, 1.98, 5), f: 50 }; voile('#0b1430', 0, .6); dire('Photo d’équipe ! Trois…', 1); });
  quand(1.9, '2', () => dire('Deux…', 1)); quand(2.9, '1', () => { dire('Un…', .8); P.l.forEach(l => anim(l, 'joie')); M.chat.joie = 1.2; }); quand(3.9, 'clic', () => { Bruit.jouer('declic'); M.capture = 1; voile('#ffffff', 1, 0); }); quand(4.0, 'apres', () => voile('#ffffff', 0, .9)); quand(4.7, 'fin', montrerFin);
}
function montrerFin() { const L = [`${total} jouets rangés en ${mmss(chrono)}`, M.orTrouve ? 'Le casse-noisette doré est dans la vitrine (1 sur 12)' : 'Le jouet doré est resté caché… la prochaine fois !', M.caresses ? `Le chat a eu ${M.caresses} caresse${M.caresses > 1 ? 's' : ''}` : 'Personne n’a caressé le chat', `${M.combo || 0} cadeau${M.combo > 1 ? 'x' : ''} sur ${NB} lancés par toi`]; $('bilan').innerHTML = ''; L.forEach(t => { const p = document.createElement('li'); p.textContent = t; $('bilan').append(p); }); ecran('fin'); }
function prendrePhoto() { const s = rendu.domElement, c = $('photo'), g = c.getContext('2d'), r = c.width / c.height, w = Math.min(s.width, s.height * r), h = w / r; g.drawImage(s, (s.width - w) / 2, (s.height - h) / 2, w, h, 0, 0, c.width, c.height); }

/* ---------- branchements sur le jeu ---------- */
const V0 = $('voile'); function voile(c, o, d) { V0.style.transition = `opacity ${d}s`; if (o) V0.style.background = c; V0.style.opacity = o; }
const pres = (p, r, max) => { tv.copy(p).sub(cam.position); const l = tv.length(); if (l > max) return 1e9; const al = tv.dot(dirV); return al > 0 && Math.sqrt(Math.max(0, l * l - al * al)) < r ? al : 1e9; };
viser = () => {
  M.vise = null; if (M.phase === 'titre') return null; cam.getWorldDirection(dirV); let b = 1e9; const essai = (v, p, r, max) => { const d = pres(p, r, max); if (d < b) { b = d; M.vise = v; } };
  if (M.phase === 'cadeaux') { if (!M.porte) for (const c of M.cadeaux) if (c.etat === SOL) essai(c, tv2.copy(c.m.position).setY(.17).clone(), .32, 3.2); }
  if (['jeu', 'cadeaux', 'dehors'].includes(M.phase) && !M.porte) essai('chat', M.chat.g.position.clone().add(V(0, .16, 0)), .3, 2.7);
  if (M.phase !== 'jeu') return null; if (M.orB) essai('or', M.orMesh.position, .26, 2.9); const c = viser0(); if (M.vise && c && c.j && cam.position.distanceTo(c.j.p) < b - .25) M.vise = null; if (M.vise) return null; return c;
};
clic = () => {
  Bruit.jouer && Sons.demarrer(); if (M.phase === 'cadeaux') { if (M.porte) return lancerCadeau(); if (M.vise && M.vise.m) { const c = M.porte = M.vise; c.etat = 'main'; M.mainC.add(c.m); c.m.position.set(0, 0, 0); c.m.rotation.set(0, .5, 0); c.m.scale.setScalar(.7); Sons.jouer('prendre'); return; } }
  if (M.vise === 'chat') return caresser(); if (M.vise === 'or') return prendreOr(); if (M.phase === 'jeu') clic0();
};
function lancerCadeau() { const c = M.porte; if (!c) return; M.porte = null; M.mainC.remove(c.m); c.qui = 0; jeter(c); }
lancer = () => { if (M.phase === 'cadeaux') lancerCadeau(); else if (M.phase === 'jeu') lancer0(); };
hud = tout => { hud0(tout); if (M.phase === 'cadeaux') $('compte').textContent = `Dans la hotte : ${M.dans} / ${NB}`; $('compte').hidden = M.phase !== 'cadeaux'; const v = M.vise; let q = null; if (M.porte) q = ['Un cadeau', 'Vise la hotte, clic pour lancer']; else if (v === 'chat') q = ['Le chat', M.chat.pose === 'dort' ? 'Il dort. Clic : le caresser' : 'Clic : le caresser']; else if (v === 'or') q = ['Un casse-noisette… doré ?', 'Clic : le prendre']; else if (v) q = ['Un cadeau', 'Clic : le prendre'];
  if (q) { hCle = '*'; const k = q.join(); if (M.q !== k) { M.q = k; $('quoi').textContent = q[0]; const s = document.createElement('small'); s.textContent = q[1]; $('quoi').append(s); $('mire').className = 'oui'; } } else M.q = null; };
bouger = dt => { if (M.exterieur) marcheDehors(dt); else bouger0(dt); };
ecran = e => { ecran0(e); if (e === 'titre') { attente = 0; nettoyer(); } if (e === 'fin') { $('hud').hidden = true; $('b-revoir').focus(); } };
function nettoyer() { if (!M.D) return; aller('titre'); calmer(); M.exterieur = false; M.vue = null; M.Lbut = M.L = 1; M.feuBut = M.feu = 1; M.porte = null; M.mainC.clear(); M.sac.visible = false; M.cadeaux.forEach(c => c.m.parent && c.m.parent.remove(c.m)); M.cadeaux = []; if (M.orPhoto) { M.orPhoto.parent.remove(M.orPhoto); M.orPhoto = null; } $('mire').hidden = false; Bruit.vent(false); voile('#000', 0, .3); cam.fov = Sauve.reglages.champ; cam.updateProjectionMatrix(); M.D.scene.add(M.chat.g); M.D.lampes.fill(.28); chatCouche(0, true); if (M.P) { M.P.l.forEach(l => { l.ia = null; }); alignerTitre(); } M.vueTitre = { p: V(-1.3, 1.42, .95), b: V(-1.3, 1.02, -3), f: 60 }; if (Sons.vm != null) Sons.volumes(Sauve.reglages.son, Sauve.reglages.mus); }
function partir(fin) {
  Sons.demarrer(); nettoyer(); $('charge').textContent = 'On prépare l’atelier…'; $('charge').hidden = false; setTimeout(() => { jouer('hotte', false); M.phase = 'jeu'; $('hud').classList.remove('epure'); M.caresses = M.betises = 0; M.P.noel.g.visible = false; M.P.l.forEach((l, i) => { l.g.visible = i > 0; l.ia = null; if (i) l.g.position.set([0, -3, 3.2, 3.4][i], 0, [0, 2.2, 1.8, -2][i]); }); chatCouche(Math.random() * M.coins.length | 0, true); M.tChat = 32; avancer(fin ? 1 : .9); poserOr(); progres(); if (fin) { monde.removeRigidBody(M.orB); M.orB = null; M.orMesh.visible = false; } hud(true); aller('jeu'); M.VI.lum.intensity = .5; if (fin) aller('noir'); dire(fin ? '' : 'Plus que quelques jouets ! L’un d’eux brille…', 4); $('charge').hidden = true; }, 60);
}
const SUITE = { noir: 'danse', danse: 'toit', toit: 'cadeaux', cadeaux: 'depart', depart: 'dehors', dehors: 'photo' };
addEventListener('keydown', e => { if (e.repeat || etat !== 'jeu') return; if (e.code === 'Enter' && SUITE[M.phase]) { if (M.porte) { M.mainC.remove(M.porte.m); M.porte = null; } M.P.noel.g.scale.setScalar(1); aller(SUITE[M.phase]); } if (e.code === 'KeyC') { const k = Object.keys(Persos.FACONS); habiller(k[(k.indexOf(M.facon) + 1) % k.length]); dire(Persos.FACONS[M.facon], 1.4); } });

image = dt => {
  if (M.D && etat !== 'pause' && etat !== 'charge') {
    if (M.phase !== 'jeu' && M.phase !== 'titre' && etat !== 'fin') finMaj(dt); if (M.phase === 'jeu' || !M.exterieur) { if (M.phase !== 'titre') lutinsMaj(dt); orMaj(dt); } chatMaj(dt); if (M.exterieur) { M.X.anim.forEach(f => f(temps, dt)); M.poudreX.maj(dt); } else M.poudre.maj(dt);
    M.P.noel.maj(dt); M.P.l.forEach(l => l.maj(dt));
    M.L += (M.Lbut - M.L) * Math.min(1, dt * 1.8); M.feu += (M.feuBut - M.feu) * Math.min(1, dt * 2.2); M.lum.forEach(o => { o.l.intensity = o.b * M.L; }); M.lueurs.forEach(o => o.m.color.copy(o.c).multiplyScalar(Math.max(.12, M.L)));
  }
  image00(dt);
};
dessiner = () => {
  if (!M.D) return dessiner0(); M.foyer.intensity *= M.feu; M.flammes.forEach(m => { m.scale.y *= Math.max(.001, M.feu); m.visible = M.feu > .03; });
  const v = M.phase === 'titre' ? M.vueTitre : M.phase === 'photo' ? M.vue : null; if (v) { cam.position.copy(v.p); if (M.phase === 'titre') cam.position.x += Math.sin(temps * .25) * .12; cam.lookAt(v.b); if (cam.fov !== v.f) { cam.fov = v.f; cam.updateProjectionMatrix(); } if (!M.exterieur) regard(); } else if (cam.fov !== Sauve.reglages.champ) { cam.fov = Sauve.reglages.champ; cam.updateProjectionMatrix(); }
  if (M.secousse > 0) { M.secousse -= 1 / 60; cam.position.x += alea2(-1, 1) * .025 * M.secousse; cam.position.y += alea2(-1, 1) * .04 * M.secousse; }
  if (M.exterieur) { cam.updateMatrixWorld(true); rendu.info.reset(); rendu.setScissorTest(false); rendu.clear(); cam.far = 160; cam.updateProjectionMatrix(); rendu.render(M.X.sc, cam); cam.far = 45; cam.updateProjectionMatrix(); if (M.capture) { M.capture = 0; prendrePhoto(); } } else dessiner0();
};
document.querySelectorAll('[data-facon]').forEach(b => { b.onclick = () => habiller(b.dataset.facon); });
$('b-jouer').onclick = () => partir(false); $('b-voirfin').onclick = $('b-revoir').onclick = $('b-fin2').onclick = () => partir(true); $('b-chat').onclick = () => { reprendre(); if (!chatBetise()) dire('Le chat n’a rien à faire tomber pour le moment', 2); };
