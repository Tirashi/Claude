/* L'atelier en pagaille : maquette de gameplay. Trois règles sur la même pièce. */
'use strict';
const $ = i => document.getElementById(i), V = (x, y, z) => new THREE.Vector3(x, y, z), borne = (v, a, b) => Math.max(a, Math.min(b, v));
/* n : jouets par sorte ; y : hauteur des yeux ; hotte : places selon la part rangée */
const REGLES = {
  hotte: { n: 15, rangs: 3, yeux: 1.5, ht: 1.6, ray: .28, v: 3.1, court: 5, saut: 3.4, portee: 2.9, hotte: [10, 16, 24, 32], maj: 'courir', t: 'La hotte', d: "360 jouets en montagne. On remplit sa hotte, on vide casier par casier, et les coups de main magiques accélèrent tout.", k: 'Le plus reposant' },
  remontes: { n: 10, rangs: 2, yeux: 1.5, ht: 1.6, ray: .28, v: 3.1, court: 1.35, saut: 3.4, portee: 2.7, hotte: [8, 12, 18, 24], maj: 'marcher sans bruit', t: 'Les jouets remontés', d: "Quelqu'un a remonté les clés : les jouets se réveillent et filent quand on court. Il faut les attraper et finir leur casier pour qu'ils s'endorment.", k: 'Le plus surprenant' },
  petit: { n: 5, rangs: 1, yeux: .46, ht: .54, ray: .13, v: 1.9, court: 3, saut: 3.3, portee: 1.25, hotte: [2, 3, 4, 5], maj: 'courir', t: 'Haut comme un jouet', d: "On est un lutin de 50 cm : on escalade les étagères, on porte deux jouets, et on lance le reste vers le bon casier.", k: 'Le plus physique' },
};
const POUV = [{ n: 'Grelot', d: 'montre les mêmes jouets', a: .06, r: 8 }, { n: 'Aimant', d: 'attire les mêmes jouets', a: .2, r: 14 }, { n: 'À vos places', d: 'la hotte se range seule', a: .4, r: 25 }];
let scene, cam, rendu, monde, D, maillages = [], jouets = [], casiers = [], J, regle, cle = '', etat = 'charge', temps = 0, chrono = 0, sac = [], sel = -1, cible = null, poses = 0, total = 0, suite = 0, tSuite = 0, etoiles, cles, icones = [], eclats, surligne, cadre, enMain, souris = 1, capture = false, repli = false, appui = null, tAppui = 0, reveilT = 0, recharge = [0, 0, 0], grelot = 0, grelotG = -1, stats, msgT = 0, planTitre = 0;
const touches = {}, mouse = { x: 0, y: 0 };
const m4 = new THREE.Matrix4(), o3 = new THREE.Object3D(), HAUT = V(0, 1, 0), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), dirV = V(), tv = V(), tv2 = V();
const GR = (m, f) => (m << 16) | f, G_FIXE = 1, G_JOUET = 2, G_JOUEUR = 4;

async function charger() {
  await RAPIER.init(); try { await document.fonts.load("800 40px 'Baloo 2'"); } catch (e) { }
  rendu = new THREE.WebGLRenderer({ canvas: $('vue'), antialias: true, alpha: true, powerPreference: 'high-performance' }); rendu.outputEncoding = THREE.sRGBEncoding; rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.12;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 });
  // photos des jouets, pour les casiers et la hotte
  { const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, .1, 10); s.add(new THREE.HemisphereLight('#ffffff', '#b99a80', .9)); const l = new THREE.DirectionalLight('#fff1da', 1.3); l.position.set(-1, 2, 2.5); s.add(l); rendu.setPixelRatio(1); rendu.setSize(160, 160, false);
    for (const g of SORTES) { const m = new THREE.Mesh(g.g, mat), r = g.g.boundingSphere.radius; s.add(m); c.position.set(r * 1.7, r * 1.5, r * 4.2); c.lookAt(0, 0, 0); rendu.render(s, c); const k = toile(160, 160); k.getContext('2d').drawImage(rendu.domElement, 0, 0); icones.push(k); s.remove(m); } }
  scene = new THREE.Scene(); scene.background = new THREE.Color('#1a100c'); cam = new THREE.PerspectiveCamera(72, 1, .04, 40); cam.rotation.order = 'YXZ'; scene.add(cam);
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  monde = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  const solide = (a, b, c, x, y, z, ry = 0) => monde.createCollider(RAPIER.ColliderDesc.cuboid(a, b, c).setTranslation(x, y, z).setRotation({ x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) }).setFriction(.7).setCollisionGroups(GR(G_FIXE, 0xffff)));
  D = construireDecor(scene, solide);
  // casiers, avec la photo du jouet au fond
  const at = toile(6 * 160, 4 * 160), g = at.getContext('2d'); SORTES.forEach((s, i) => { const x = i % 6 * 160, y = (i / 6 | 0) * 160; g.fillStyle = '#fff2da'; g.beginPath(); g.roundRect ? g.roundRect(x + 5, y + 5, 150, 150, 26) : g.rect(x + 5, y + 5, 150, 150); g.fill(); g.drawImage(icones[i], x + 14, y + 14, 132, 132); });
  const mPh = new THREE.MeshStandardMaterial({ map: tex(at), transparent: true, roughness: .9 });
  D.etageres.forEach((e, k) => { for (let i = 0; i < 6; i++) { const s = SORTES[k * 6 + i], cx = (i % 2 - .5) * (CW + EP), by = Y0 + (2 - (i / 2 | 0)) * (CH + EP) + (i > 3 ? EP / 2 : 0); casiers.push({ s, e, k, i, cx, by, n: 0, dus: 0 });
    const pg = new THREE.PlaneGeometry(.52, .52), uv = pg.attributes.uv; for (let q = 0; q < 4; q++) uv.setXY(q, (s.i % 6 + uv.getX(q)) / 6, 1 - ((s.i / 6 | 0) + 1 - uv.getY(q)) / 4); const m = new THREE.Mesh(pg, mPh); m.position.set(cx, by + .3, .05).applyMatrix4(e.M); m.rotation.y = e.ry; scene.add(m); } });
  for (const s of SORTES) { const m = new THREE.InstancedMesh(s.g, mat, 15); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; maillages.push(m); scene.add(m); }
  surligne = new THREE.Mesh(SORTES[0].g, new THREE.MeshBasicMaterial({ color: '#ffe9b8', side: THREE.BackSide, toneMapped: false })); surligne.visible = false; scene.add(surligne);
  cadre = new THREE.LineSegments(new THREE.EdgesGeometry(bte(CW, CH, .02)), new THREE.LineBasicMaterial({ color: '#ffd76a', toneMapped: false })); cadre.visible = false; scene.add(cadre);
  enMain = new THREE.Group(); cam.add(enMain); enMain.position.set(.34, -.3, -.62);
  // étoiles du grelot, clés des jouets remontés, éclats
  { const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .04 : .09, a = i * Math.PI / 5; f[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } etoiles = new THREE.InstancedMesh(new THREE.ShapeGeometry(f), new THREE.MeshBasicMaterial({ color: '#ffd64a', depthTest: false, transparent: true, side: 2, toneMapped: false }), 20); etoiles.renderOrder = 9; etoiles.count = 0; etoiles.frustumCulled = false; scene.add(etoiles);
    const or = '#f0b233'; cles = new THREE.InstancedMesh(fusion([[cyl(.012, .012, .1, 8), or, 0, .05], [new THREE.TorusGeometry(.035, .013, 8, 14), or, -.04, .12], [new THREE.TorusGeometry(.035, .013, 8, 14), or, .04, .12]]), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .3, roughness: .3, emissive: '#6b4300' }), 80); cles.count = 0; cles.frustumCulled = false; cles.castShadow = true; scene.add(cles);
    const n = 260, eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-9), 3)); eg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); eclats = new THREE.Points(eg, new THREE.PointsMaterial({ size: .045, vertexColors: true, toneMapped: false })); eclats.frustumCulled = false; eclats.l = Array.from({ length: n }, () => ({ v: V(), t: 0 })); eclats.k = 0; scene.add(eclats); }
  rendu.setPixelRatio(Math.min(devicePixelRatio, 1.75)); taille(); addEventListener('resize', taille);
  $('choix').innerHTML = Object.entries(REGLES).map(([k, r]) => `<button id="r-${k}"><b>${r.t}</b><span>${r.d}</span><i>${r.k}</i></button>`).join(''); for (const k in REGLES) $('r-' + k).onclick = () => { Sons.demarrer(); jouer(k); };
  repandre('hotte'); $('charge').hidden = true; ecran('titre'); let av = performance.now(); const boucle = t => { requestAnimationFrame(boucle); const dt = Math.min(.05, (t - av) / 1000); av = t; image(dt); }; requestAnimationFrame(boucle);
}
function taille() { const w = innerWidth, h = innerHeight; rendu.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function ecran(e) { etat = e; for (const i of ['titre', 'pause', 'fin']) $(i).hidden = i !== e; $('hud').hidden = !(e === 'jeu' || e === 'pause'); }

/* ---------- mise en place ---------- */
function corps(j, p, q) {
  const s = SORTES[j.s], b = monde.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setRotation(q || { x: 0, y: 0, z: 0, w: 1 }).setLinearDamping(.15).setAngularDamping(.5).setCcdEnabled(true));
  const c = s.boule ? RAPIER.ColliderDesc.ball(s.d.x / 2) : RAPIER.ColliderDesc.roundCuboid(Math.max(.01, s.d.x * .46 - .015), Math.max(.01, s.d.y * .47 - .015), Math.max(.01, s.d.z * .46 - .015), .015);
  monde.createCollider(c.setDensity(120).setFriction(.65).setRestitution(s.boule ? .6 : .12).setCollisionGroups(GR(G_JOUET, 0xffff)), b); j.b = b; j.etat = 'sol'; j.dort = false; j.eveil = null; return b;
}
function libere(j) { if (j.b) { monde.removeRigidBody(j.b); j.b = null; } j.eveil = null; }
function repandre(k) {
  cle = k; regle = REGLES[k]; jouets.forEach(libere); jouets = []; sac = []; sel = -1; poses = 0; chrono = 0; suite = 0; recharge = [0, 0, 0]; grelot = 0; reveilT = 6; etoiles.count = 0; cles.count = 0; stats = { lancers: 0, loin: 0, attrapes: 0, enfuis: 0 };
  const file = []; SORTES.forEach((s, i) => { maillages[i].count = regle.n; for (let n = 0; n < regle.n; n++) file.push({ s: i, n, p: V(), q: new THREE.Quaternion(), etat: 'attente' }); });
  for (let i = file.length - 1; i > 0; i--) { const r = Math.random() * (i + 1) | 0;[file[i], file[r]] = [file[r], file[i]]; }
  file.forEach((j, i) => { j.t0 = i * 2.6 / file.length; jouets.push(j); maillages[j.s].setMatrixAt(j.n, ZERO); }); total = jouets.length; planTitre = 0;
  casiers.forEach(c => { c.n = 0; c.dus = regle.n; }); D.lampes.forEach(l => l.intensity = .28); D.ampoules.forEach(a => a.material.color.set('#3a2a22')); D.vitesseTrain = .5; Sons.niveau(0); for (let e = 0; e < 4; e++) etiquettes(e);
}
function deverser(dt) { planTitre += dt; for (const j of jouets) if (j.etat === 'attente' && planTitre > j.t0) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * .95, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)); const b = corps(j, V(Math.sin(a) * r, 1.7 + Math.random() * 1, .1 + Math.cos(a) * r), q); b.setLinvel({ x: Math.sin(a) * .8 * Math.random(), y: -2, z: Math.cos(a) * .8 * Math.random() }, true); } }
function jouer(k) {
  repandre(k); while (jouets.some(j => j.etat === 'attente')) deverser(1 / 60), monde.step(); for (let i = 0; i < 90; i++) monde.step();   // la montagne se pose avant qu'on entre
  if (J) { monde.removeRigidBody(J.b); monde.removeCharacterController(J.c); }
  const r = regle, petit = k === 'petit', b = monde.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, r.ht / 2 + .03, 3.7));
  const col = monde.createCollider(RAPIER.ColliderDesc.capsule(r.ht / 2 - r.ray, r.ray).setCollisionGroups(GR(G_JOUEUR, petit ? 0 : G_JOUET)), b), c = monde.createCharacterController(.015);
  c.enableAutostep(petit ? .16 : .3, .05, petit); c.enableSnapToGround(petit ? .06 : .2); c.setApplyImpulsesToDynamicBodies(petit); if (petit) c.setCharacterMass(12); c.setMaxSlopeClimbAngle(1.1);
  J = { b, col, c, p: V(0, r.ht / 2 + .03, 3.7), vy: 0, sol: true, yaw: 0, pitch: -.12, pas: 0, vit: 0, bob: 0, groupe: GR(0xffff, petit ? G_FIXE | G_JOUET : G_FIXE) };
  if (k === 'remontes') for (let i = 0; i < 26; i++) reveiller(false);
  for (const t in touches) touches[t] = false; appui = null; ecran('jeu'); hud(true); capturer();
  dire({ hotte: 'Attrape les jouets, trouve leur casier !', remontes: 'Doucement… ils détalent quand on court', petit: 'Espace contre une étagère : on grimpe !' }[k], 3.5);
}

/* ---------- jouets remontés ---------- */
function reveiller(bruit = true) {
  const libres = jouets.filter(j => j.etat === 'sol' && !j.eveil), h = libres.filter(j => !libres.some(o => o !== j && o.p.y > j.p.y + .1 && Math.hypot(o.p.x - j.p.x, o.p.z - j.p.z) < .22)); if (!h.length) return;
  const j = h[Math.random() * h.length | 0]; eveille(j); if (bruit) Sons.jouer('reveil');
}
function eveille(j) { j.eveil = { cap: Math.random() * 6.3, t: 0, fuite: 0, souffle: 0, saut: 0, x: 0, z: 0, tb: 0 }; j.b.lockRotations(true, true); }
function vieJouet(j, dt) {
  const e = j.eveil, s = SORTES[j.s], b = j.b, p = b.translation(), v = b.linvel(), dx = p.x - J.p.x, dz = p.z - J.p.z, d = Math.hypot(dx, dz), peur = J.vit > 1.8 ? 2.5 : J.vit > .2 ? .95 : .7;
  e.t -= dt; e.saut -= dt; e.souffle -= dt; e.tb -= dt;
  if (e.fuite > 0) { e.fuite -= dt; if (e.fuite <= 0) { e.souffle = 2.6; e.t = 2.6; } }
  else if (d < peur && e.souffle <= 0) { e.fuite = 1.5 + Math.random(); stats.enfuis++; Sons.jouer('peur'); e.cap = Math.atan2(dx, dz) + (Math.random() - .5); }
  if (e.tb <= 0) { e.tb = .7; if (Math.hypot(p.x - e.x, p.z - e.z) < .12 && e.souffle <= 0) e.cap += 1.2 + Math.random() * 2; e.x = p.x; e.z = p.z; }   // coincé : on tourne
  if (e.t <= 0 && e.fuite <= 0) { e.t = 1 + Math.random() * 3; e.cap += (Math.random() - .5) * 2.4; }
  if (Math.abs(p.x) > LX - 1.1 || Math.abs(p.z) > LZ - 1.1) { const c = Math.atan2(-p.x, -p.z), k = Math.atan2(Math.sin(c - e.cap), Math.cos(c - e.cap)); e.cap += k * dt * 3; }
  const roule = s.al === 'roule' || s.al === 'boule', vit = e.souffle > 0 ? 0 : (e.fuite > 0 ? (roule ? 3.3 : 2.5) : (roule ? 1.1 : .6)), k = Math.min(1, dt * 7);
  const vol = Math.abs(v.y) > .25; let vy = v.y; if (s.al === 'saut' && !vol && e.saut <= 0 && vit) { vy = e.fuite > 0 ? 2 : 1.5; e.saut = .42; }
  b.setLinvel({ x: v.x + (Math.sin(e.cap) * vit - v.x) * k, y: vy, z: v.z + (Math.cos(e.cap) * vit - v.z) * k }, true);
  e.yaw = e.yaw == null ? e.cap : e.yaw + Math.atan2(Math.sin(e.cap - e.yaw), Math.cos(e.cap - e.yaw)) * k; if (s.al === 'tourne') e.yaw += dt * 9;
  o3.rotation.set(e.souffle > 0 ? 0 : s.al === 'marche' ? 0 : 0, e.yaw - s.av, s.al === 'marche' && vit ? Math.sin(temps * (e.fuite > 0 ? 22 : 11)) * .13 : 0, 'YXZ'); b.setRotation(o3.quaternion, true);
}

/* ---------- viser, prendre, ranger, lancer ---------- */
function rayonCasier(o, d, max) {
  let best = null, bd = max; for (const e of D.etageres) { tv.copy(o).applyMatrix4(e.Mi); tv2.copy(d).transformDirection(e.Mi); if (tv2.z > -.05) continue; const t = (CD - tv.z) / tv2.z, dans = t < 0 && tv.z < CD && tv.z > 0, tt = dans ? 0 : t; if (tt < 0 || tt > bd) continue; const x = tv.x + tv2.x * tt, y = tv.y + tv2.y * tt;
    for (const c of casiers) if (c.e === e && Math.abs(x - c.cx) < CW / 2 + EP / 2 && y > c.by - .08 && y < c.by + CH + .02) { best = c; bd = tt; } }
  return best && { c: best, d: bd };
}
const enSac = i => sac.reduce((a, j) => a + (j.s === i), 0);
const places = () => regle.hotte[poses >= total * .55 ? 3 : poses >= total * .3 ? 2 : poses >= total * .1 ? 1 : 0];
function viser() {
  cam.getWorldDirection(dirV); const o = cam.position; let b = null, bs = 1e9;
  for (const j of jouets) { if (j.etat !== 'sol') continue; const x = j.p.x - o.x, y = j.p.y - o.y, z = j.p.z - o.z, al = x * dirV.x + y * dirV.y + z * dirV.z; if (al < 0 || al > (j.eveil ? regle.portee * .85 : regle.portee)) continue; const pe = Math.sqrt(Math.max(0, x * x + y * y + z * z - al * al)), r = SORTES[j.s].r3 * (j.eveil ? 1.5 : 1.02); if (pe > r) continue; const sc = al + pe * 1.4; if (sc < bs) { bs = sc; b = j; } }
  const c = rayonCasier(o, dirV, regle.portee + .4); if (b && (!c || bs < c.d + .75)) return { j: b }; return c ? { c: c.c } : null;
}
function vol(j, p, q, dur, fin, { arc = .3, delai = 0, main = false } = {}) { j.etat = 'anim'; j.a = { p0: j.p.clone(), q0: j.q.clone(), p1: p, q1: q, t: -delai, dur, fin, arc, main }; }
function prendre(j, delai = 0) {
  if (sac.length >= places()) { if (!delai) refus('La hotte est pleine'); return false; }
  if (j.eveil) stats.attrapes++; libere(j); sac.push(j); sel = j.s; vol(j, null, null, .16, () => { j.etat = 'sac'; }, { arc: .05, delai, main: true }); setTimeout(() => Sons.jouer('prendre'), delai * 1000); hudSale = true; return true;
}
function creneau(c, n) { const co = [2, 1, 3, 0, 4][n % 5], r = n / 5 | 0; return V(c.cx + (co - 2) * .29, c.by + SORTES[c.s.i].d.y / 2 + .002, regle.rangs === 1 ? .5 : .17 + r * .25 + (regle.rangs === 2 ? .15 : 0)).applyMatrix4(c.e.M); }
function versCasier(j, c, delai = 0, lance = false) {
  const n = c.n++; if (c.n > c.dus) { c.n = c.dus; return false; } const i = sac.indexOf(j); if (i >= 0) { sac.splice(i, 1); j.p.copy(main()); } libere(j);
  vol(j, creneau(c, n), new THREE.Quaternion().setFromAxisAngle(HAUT, c.e.ry), lance ? .16 : .28, () => pose(j, c, lance), { arc: lance ? .02 : .22, delai }); if (!sac.some(o => o.s === sel)) sel = sac.length ? sac[sac.length - 1].s : -1; hudSale = true; return true;
}
function pose(j, c, lance) {
  j.etat = 'range'; j.c = c; j.rebond = .25; poses++; suite = temps - tSuite < 2.2 ? suite + 1 : 0; tSuite = temps; Sons.jouer('ranger', suite % 11); Sons.niveau(poses / total); c.vus = (c.vus || 0); etiquettes(c.k); hudSale = true;
  const range = jouets.reduce((a, o) => a + (o.c === c && o.etat === 'range'), 0); if (range < c.dus) return; tv.set(c.cx, c.by + .3, CD).applyMatrix4(c.e.M); jaillir(tv, 26); Sons.jouer('casier'); const tous = jouets.every(o => SORTES[o.s].ray !== c.k || o.etat === 'range');
  if (!tous) dire(`Les ${c.s.pl} sont au complet`, 1.6); else { D.lampes[c.k].intensity = 1.05; D.ampoules[c.k].material.color.set(['#ff9db4', '#8fd0ff', '#ffd76a', '#9df5b5'][c.k]); D.vitesseTrain += .5; Sons.jouer('rayon'); dire(`Rayon ${RAYONS[c.k].n} terminé !`, 3); for (let i = 0; i < 4; i++) { tv.set((i - 1.5) * .8, D.HE, CD).applyMatrix4(c.e.M); jaillir(tv, 26); } }
  if (poses >= total) setTimeout(finir, 1600);
}
const main = () => enMain.getWorldPosition(V());
function ranger(c) { const j = sac.find(o => o.s === c.s.i && o.etat === 'sac'); if (!j) return false; return versCasier(j, c); }
function lancer() {
  const j = sac.find(o => o.s === sel && o.etat === 'sac'); if (!j) return; sac.splice(sac.indexOf(j), 1); if (!sac.some(o => o.s === sel)) sel = sac.length ? sac[sac.length - 1].s : -1; hudSale = true;
  cam.getWorldDirection(dirV); const o = cam.position.clone().addScaledVector(dirV, regle.ray + .12); o.y -= .06; const h = rayonCasier(cam.position, dirV, 14), ray = new RAPIER.Ray(cam.position, dirV), t = monde.castRay(ray, 14, true, undefined, GR(0xffff, G_FIXE)), dist = Math.max(.6, h ? h.d + .1 : t ? (t.timeOfImpact ?? t.toi ?? 6) : 8), but = cam.position.clone().addScaledVector(dirV, dist).sub(o), T = borne(but.length() / 8.5, .1, .95);
  j.p.copy(o); const b = corps(j, o, new THREE.Quaternion().setFromAxisAngle(HAUT, J.yaw)); b.setLinvel({ x: but.x / T, y: but.y / T + 4.905 * T, z: but.z / T }, true); b.setAngvel({ x: Math.random() * 6 - 3, y: 4, z: Math.random() * 6 - 3 }, true); j.lance = { t: 1.5, x: o.x, y: o.y, z: o.z }; Sons.jouer('lancer');
}
function suivreLance(j, dt) {
  j.lance.t -= dt; for (const c of casiers) { if (c.s.i !== j.s || c.n >= c.dus) continue; tv.copy(j.p).applyMatrix4(c.e.Mi); if (Math.abs(tv.x - c.cx) < CW / 2 + .08 && tv.y > c.by - .1 && tv.y < c.by + CH + .1 && tv.z < CD + .14 && tv.z > -.2) { const d = Math.hypot(j.p.x - j.lance.x, j.p.z - j.lance.z); stats.lancers++; stats.loin = Math.max(stats.loin, d); if (d > 2) dire(`Panier à ${d.toFixed(1).replace('.', ',')} m !`, 1.2); Sons.jouer('panier'); j.lance = null; versCasier(j, c, 0, true); return; } }
  if (j.lance.t <= 0) j.lance = null;
}
function pouvoir(i) {
  const P = POUV[i]; if (poses < total * P.a) return refus(`${P.n} : encore ${Math.ceil(total * P.a) - poses} jouets à ranger`); if (recharge[i] > 0) return refus(`${P.n} se recharge`);
  const g = cible && cible.j ? cible.j.s : cible && cible.c ? cible.c.s.i : sel;
  if (i < 2 && g < 0) return refus('Vise un jouet ou un casier');
  if (i === 0) { grelot = 7; grelotG = g; Sons.jouer('grelot'); }
  if (i === 1) { const l = jouets.filter(j => j.s === g && j.etat === 'sol').sort((a, b) => a.p.distanceTo(cam.position) - b.p.distanceTo(cam.position)).slice(0, places() - sac.length); if (!l.length) return refus(sac.length >= places() ? 'La hotte est pleine' : `Plus de ${SORTES[g].pl} par terre`); l.forEach((j, k) => prendre(j, k * .07 + .01)); }
  if (i === 2) { const l = sac.filter(j => j.etat === 'sac'); if (!l.length) return refus('La hotte est vide'); l.forEach((j, k) => versCasier(j, casiers[j.s], k * .09)); }
  recharge[i] = P.r; hudSale = true;
}
function refus(t) { Sons.jouer('refus'); dire(t, 1.3); }
function jaillir(p, n) { const P = eclats.geometry.attributes.position, C = eclats.geometry.attributes.color; for (let i = 0; i < n; i++) { const k = eclats.k = (eclats.k + 1) % eclats.l.length, e = eclats.l[k]; P.setXYZ(k, p.x + (Math.random() - .5) * .8, p.y + (Math.random() - .5) * .3, p.z + (Math.random() - .5) * .3); const c = lin(['#ffd64a', '#ff6b55', '#fff6e0', '#58d08c'][k % 4]); C.setXYZ(k, c.r, c.g, c.b); e.v.set(Math.random() - .5, 1 + Math.random(), Math.random() - .5).multiplyScalar(1.4); e.t = 1.1; } C.needsUpdate = true; }

/* ---------- joueur ---------- */
function bouger(dt) {
  const T = touches, f = (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0), l = (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0), maj = T.ShiftLeft || T.ShiftRight, n = Math.hypot(f, l) || 1, vit = maj ? regle.court : regle.v;
  if (repli) { const k = 2.6 * souris * dt, m = v => Math.sign(v) * Math.max(0, Math.abs(v) - .16); J.yaw -= m(mouse.x) * k; J.pitch = borne(J.pitch - m(mouse.y) * k, -1.5, 1.5); }
  const s = Math.sin(J.yaw), c = Math.cos(J.yaw), k = Math.min(1, dt * 12); J.vx = (J.vx || 0) + ((-s * f + c * l) / n * vit - (J.vx || 0)) * k; J.vz = (J.vz || 0) + ((-c * f - s * l) / n * vit - (J.vz || 0)) * k;
  let grimpe = false; if (cle === 'petit' && T.Space) for (const e of D.etageres) { tv.copy(J.p).applyMatrix4(e.Mi); if (Math.abs(tv.x) < D.W / 2 + .1 && tv.z > CD - .05 && tv.z < CD + .42 && tv.y < D.HE + .7) grimpe = true; }
  if (grimpe) J.vy = 1.7; else { if (J.sol && T.Space) { J.vy = regle.saut; J.sol = false; } J.vy = Math.max(-9, J.vy - 9.81 * dt); if (J.sol && J.vy < 0) J.vy = Math.max(J.vy, -1); }
  J.c.computeColliderMovement(J.col, { x: J.vx * dt, y: J.vy * dt, z: J.vz * dt }, undefined, J.groupe, q => q.handle !== J.col.handle); const m = J.c.computedMovement(), avant = J.vy; J.sol = J.c.computedGrounded(); if (J.sol && J.vy < 0) J.vy = 0; if (avant > 0 && m.y < avant * dt * .3 && !grimpe) J.vy = 0;
  J.p.x = borne(J.p.x + m.x, -LX + .1, LX - .1); J.p.y = Math.max(regle.ht / 2, J.p.y + m.y); J.p.z = borne(J.p.z + m.z, -LZ + .1, LZ - .1); J.b.setNextKinematicTranslation(J.p); J.vit = Math.hypot(m.x, m.z) / dt;
  if (J.sol && J.vit > .4) { J.bob += J.vit * dt / regle.yeux ** .5; if (J.bob - J.pas > 1.5) { J.pas = J.bob; if (!(cle === 'remontes' && maj)) Sons.jouer('pas'); } }
}
let hudSale = true, dtC = 0;
function image(dt) {
  temps += dt; const jeu = etat === 'jeu';
  if (etat !== 'pause') {
    dtC = Math.min(.1, dtC + dt); if (!jeu) deverser(dt);
    while (dtC >= 1 / 60) { dtC -= 1 / 60; const h = 1 / 60; if (jeu) bouger(h); monde.step(); for (const j of jouets) if (j.b) { const p = j.b.translation(); if (jeu && j.eveil) vieJouet(j, h); if (p.y < -1 || Math.abs(p.x) > LX + .4 || Math.abs(p.z) > LZ + .4) { j.b.setTranslation({ x: 0, y: 1.5, z: 1 }, true); j.b.setLinvel({ x: 0, y: 0, z: 0 }, true); } } }
  }
  for (const f of D.anim) f(temps, dt);
  if (jeu) {
    chrono += dt; cam.position.set(J.p.x, J.p.y - regle.ht / 2 + regle.yeux + Math.sin(J.bob * 4.2) * .012 * regle.yeux, J.p.z); cam.rotation.set(J.pitch, J.yaw, 0); cam.updateMatrixWorld();
    if (cle === 'remontes') { reveilT -= dt; if (reveilT <= 0) { reveilT = 5 + Math.random() * 6; if (jouets.reduce((a, j) => a + !!j.eveil, 0) < 26) { if (Math.random() < .3) evasion(); else reveiller(); } } }
    recharge = recharge.map(r => Math.max(0, r - dt)); grelot = Math.max(0, grelot - dt); cible = viser(); agir(dt);
  } else if (etat === 'titre') { const a = temps * .07 + .3; cam.position.set(Math.sin(a) * 4.6, 2.3, Math.cos(a) * 3.4); cam.lookAt(0, .75, -.4); }
  // jouets
  let nc = 0; for (const j of jouets) {
    const M = maillages[j.s];
    if (j.b) { if (j.b.isSleeping() && j.dort) { continue; } j.dort = j.b.isSleeping(); j.p.copy(j.b.translation()); j.q.copy(j.b.rotation()); if (j.lance && jeu) { suivreLance(j, dt); if (j.etat === 'anim') continue; } m4.compose(j.p, j.q, tv.set(1, 1, 1)); M.setMatrixAt(j.n, m4); M.instanceMatrix.needsUpdate = true;
      if (j.eveil && nc < 80) { tv.set(0, SORTES[j.s].d.y / 2 - .01, 0).applyQuaternion(j.q).add(j.p); o3.position.copy(tv); o3.rotation.set(0, temps * (j.eveil.fuite > 0 ? 12 : j.eveil.souffle > 0 ? 1 : 4) + j.n, 0); o3.scale.setScalar(1.25); o3.updateMatrix(); cles.setMatrixAt(nc++, o3.matrix); } }
    else if (j.etat === 'anim') { const a = j.a; a.t += dt; const u = borne(a.t / a.dur, 0, 1), e = u * u * (3 - 2 * u); if (a.main) a.p1 = main(); j.p.lerpVectors(a.p0, a.p1, e); j.p.y += Math.sin(u * Math.PI) * a.arc; if (a.q1) j.q.copy(a.q0).slerp(a.q1, e); m4.compose(j.p, j.q, tv.setScalar(a.main ? 1 - e * .5 : 1)); M.setMatrixAt(j.n, u >= 1 && a.main ? ZERO : m4); M.instanceMatrix.needsUpdate = true; if (u >= 1) { const f = a.fin; if (!a.main) { j.p.copy(a.p1); j.q.copy(a.q1); } f(); hudSale = true; } }
    else if (j.etat === 'range' && j.rebond > 0) { j.rebond -= dt; const k = Math.max(0, j.rebond) / .25, e = Math.sin(k * Math.PI * 2) * .22 * k; m4.compose(tv2.copy(j.p).setY(j.p.y - SORTES[j.s].d.y / 2 * e), j.q, tv.set(1 + e * .5, 1 - e, 1 + e * .5)); M.setMatrixAt(j.n, m4); M.instanceMatrix.needsUpdate = true; }
    else if (j.etat === 'attente') { M.setMatrixAt(j.n, ZERO); M.instanceMatrix.needsUpdate = true; }
  }
  cles.count = nc; cles.instanceMatrix.needsUpdate = true;
  if (jeu) reperes();
  { const P = eclats.geometry.attributes.position; eclats.l.forEach((e, i) => { if (e.t <= 0) return; e.t -= dt; e.v.y -= 3 * dt; if (e.t <= 0) P.setY(i, -9); else P.setXYZ(i, P.getX(i) + e.v.x * dt, P.getY(i) + e.v.y * dt, P.getZ(i) + e.v.z * dt); }); P.needsUpdate = true; }
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').className = '';
  if (!window.SANS_RENDU) rendu.render(scene, cam); if (etat === 'jeu') hud();
}
function evasion() { const l = jouets.filter(j => j.etat === 'range' && j.c.n < j.c.dus && j.c.n > 0 && !jouets.some(o => o.etat === 'anim' && o.s === j.s)); if (!l.length) return reveiller(); const j = l[Math.random() * l.length | 0], c = j.c, der = l.filter(o => o.c === c).sort((a, b) => b.p.distanceTo(creneau(c, 0)) - a.p.distanceTo(creneau(c, 0)));
  // c'est le jouet du dernier créneau qui saute, pour ne pas laisser de trou
  const v = creneau(c, c.n - 1), q = der.reduce((a, o) => o.p.distanceTo(v) < a.p.distanceTo(v) ? o : a); c.n--; poses--; q.c = null; const o = V(0, 0, 1).applyAxisAngle(HAUT, c.e.ry), p = q.p.clone().addScaledVector(o, 1.05 - tv.copy(q.p).applyMatrix4(c.e.Mi).z); p.y += .05; q.p.copy(p); corps(q, p, q.q); eveille(q); q.eveil.cap = Math.atan2(o.x, o.z); q.eveil.t = 1.5; Sons.jouer('reveil'); etiquettes(c.k); hudSale = true; dire(`Un jouet s'échappe du casier des ${c.s.pl}`, 1.8); }
function agir(dt) {
  if (!appui) return; tAppui -= dt; if (tAppui > 0) return;
  if (appui === 'prendre' && cible && cible.j) { tAppui = .1; if (!prendre(cible.j)) appui = null; }
  else if (appui === 'ranger' && cible && cible.c) { tAppui = .085; ranger(cible.c); }
}
function clic() { Sons.demarrer(); tAppui = 0; if (!cible) return; if (cible.j) appui = 'prendre'; else if (enSac(cible.c.s.i)) appui = 'ranger'; else if (cible.c.n >= cible.c.dus) refus('Ce casier est plein'); else refus(`Ici, on range les ${cible.c.s.pl}`); }
function reperes() {
  const j = cible && cible.j; surligne.visible = !!j; if (j) { surligne.geometry = SORTES[j.s].g; surligne.position.copy(j.p); surligne.quaternion.copy(j.q); surligne.scale.setScalar(1.08); }
  const c = cible && cible.c; cadre.visible = !!c; if (c) { cadre.position.set(c.cx, c.by + CH / 2, CD + .01).applyMatrix4(c.e.M); cadre.rotation.y = c.e.ry; cadre.material.color.set(enSac(c.s.i) ? '#ffd76a' : '#8d7a6a'); }
  let n = 0; if (grelot > 0) { for (const o of jouets) if (o.s === grelotG && o.etat === 'sol' && n < 20) { o3.position.copy(o.p).y += .32 + Math.sin(temps * 5 + n) * .04; o3.quaternion.copy(cam.quaternion); o3.scale.setScalar(1.1); o3.updateMatrix(); etoiles.setMatrixAt(n++, o3.matrix); } } etoiles.count = n; etoiles.instanceMatrix.needsUpdate = true;
  if (enMain.s !== sel) { enMain.clear(); enMain.s = sel; if (sel >= 0) { const m = new THREE.Mesh(SORTES[sel].g, maillages[0].material); m.scale.setScalar(.75); m.rotation.y = -.5; enMain.add(m); } } enMain.position.y = -.3 + Math.sin(J.bob * 4.2 + 1) * .008;
}

/* ---------- affichage ---------- */
function etiquettes(e) { const E = D.etageres[e], g = E.toile.getContext('2d'); casiers.filter(c => c.k === e).forEach(c => { const y = c.i * 72, plein = jouets.reduce((a, o) => a + (o.s === c.s.i && o.etat === 'range'), 0), fini = plein >= c.dus && c.dus; g.fillStyle = fini ? '#f6bd4b' : '#fff2da'; g.fillRect(0, y, 512, 72); g.fillStyle = '#7d4526'; g.fillRect(0, y, 512, 4); g.fillRect(0, y + 68, 512, 4); g.fillStyle = '#2a1610'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = "700 42px 'Baloo 2',sans-serif"; g.fillText(c.s.pl[0].toUpperCase() + c.s.pl.slice(1), 18, y + 40, 360); g.textAlign = 'right'; g.fillText(`${plein}/${c.dus}`, 494, y + 40); }); E.tex.needsUpdate = true; }
const mmss = t => `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, '0')}`;
let hCle = '', hSec = -1, hPouv = '';
function hud(tout) {
  const q = cible && (cible.j ? [SORTES[cible.j.s].n, cible.j.eveil ? 'Remonté ! Clic : l’attraper' : ''] : [`Casier des ${cible.c.s.pl}`, cible.c.n >= cible.c.dus ? 'Complet' : enSac(cible.c.s.i) ? `Maintiens le clic : en ranger ${enSac(cible.c.s.i)}` : 'Aucun dans la hotte']), k = q ? q.join('|') : ''; if (k !== hCle) { hCle = k; $('quoi').textContent = q ? q[0] : ''; if (q && q[1]) { const s = document.createElement('small'); s.textContent = q[1]; $('quoi').append(s); } $('mire').className = q && (cible.j || enSac(cible.c.s.i)) ? 'oui' : ''; }
  const pv = POUV.map((p, i) => poses < total * p.a ? 'x' + (Math.ceil(total * p.a) - poses) : Math.ceil(recharge[i])).join(); if (pv !== hPouv || tout) { hPouv = pv; $('pouv').innerHTML = POUV.map((p, i) => { const m = Math.ceil(total * p.a) - poses, r = Math.ceil(recharge[i]); return `<div class="${m <= 0 && !r ? 'ok' : ''}"><kbd>${i + 1}</kbd>${p.n}<span>${m > 0 ? `dans ${m} jouets` : r ? `${r} s` : p.d}</span></div>`; }).join(''); }
  if ((chrono | 0) !== hSec || hudSale || tout) { hSec = chrono | 0; $('total').innerHTML = `${poses}/${total}<small>${mmss(chrono)}</small>`; }
  $('aide').style.opacity = chrono > 45 ? 0 : 1; if (!hudSale && !tout) return; hudSale = false;
  $('rayons').innerHTML = RAYONS.map((r, i) => { const n = jouets.reduce((a, o) => a + (SORTES[o.s].ray === i && o.etat === 'range'), 0), t = regle.n * 6; return `<div><span>${r.n}</span><span>${n}/${t}</span><u><i style="width:${n / t * 100}%"></i></u></div>`; }).join('');
  const l = [...new Set(sac.map(j => j.s))]; $('hotte').innerHTML = l.map(i => `<div class="${i === sel ? 'sel' : ''}"><b>${enSac(i)}</b></div>`).join('');[...$('hotte').children].forEach((d, i) => { const c = toile(160, 160); c.getContext('2d').drawImage(icones[l[i]], 0, 0); d.prepend(c); });
  $('place').textContent = `Hotte ${sac.length}/${places()}`;
  if (tout) $('aide').innerHTML = [['Z Q S D', 'se déplacer'], ['Clic', 'prendre, ranger'], ['Clic droit', 'lancer'], ['Molette', 'choisir le jouet'], ['Maj', regle.maj], ['Espace', cle === 'petit' ? 'sauter, grimper' : 'sauter'], ['Échap', 'pause']].map(([a, b]) => `<div>${b} <kbd>${a}</kbd></div>`).join('');
}
function dire(t, s) { const m = $('msg'); m.textContent = t; m.className = 'vu'; msgT = s; }
function finir() { ecran('fin'); if (document.pointerLockElement) document.exitPointerLock(); const L = [`${total} jouets rangés en ${mmss(chrono)}.`]; if (stats.lancers) L.push(`${stats.lancers} lancers réussis, le plus long à ${stats.loin.toFixed(1).replace('.', ',')} m.`); if (cle === 'remontes') L.push(`${stats.attrapes} jouets attrapés en pleine balade.`); $('bilan').textContent = L.join(' '); }

/* ---------- commandes ---------- */
function capturer() { repli = false; const v = $('vue'); if (!v.requestPointerLock) { repli = true; return; } try { const p = v.requestPointerLock(); if (p && p.catch) p.catch(() => setTimeout(sansCapture, 250)); } catch (e) { sansCapture(); } }
function sansCapture() { if (etat !== 'jeu' || document.pointerLockElement) return; repli = true; dire('Approche la souris des bords pour tourner la tête', 4); }
document.addEventListener('pointerlockerror', () => setTimeout(sansCapture, 250));
document.addEventListener('pointerlockchange', () => { const c = document.pointerLockElement === $('vue'); if (capture && !c && etat === 'jeu') pause(); capture = c; if (c) repli = false; });
function pause() { appui = null; ecran('pause'); if (document.pointerLockElement) document.exitPointerLock(); }
addEventListener('mousemove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; if (etat === 'jeu' && capture) { J.yaw -= e.movementX * .0022 * souris; J.pitch = borne(J.pitch - e.movementY * .0022 * souris, -1.5, 1.5); } });
addEventListener('mousedown', e => { if (etat !== 'jeu') return; if (e.button === 0) clic(); else if (e.button === 2) lancer(); });
addEventListener('mouseup', e => { if (e.button === 0) appui = null; }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { if (etat !== 'jeu' || !sac.length) return; const l = [...new Set(sac.map(j => j.s))]; sel = l[(l.indexOf(sel) + (e.deltaY > 0 ? 1 : -1) + l.length) % l.length]; hudSale = true; }, { passive: true });
addEventListener('keydown', e => { if (etat === 'pause' && e.code === 'Escape' && !e.repeat) return reprendre(); if (etat !== 'jeu') return; touches[e.code] = true; if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (e.repeat) return; const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (n >= 0) pouvoir(n); if (e.code === 'Escape' || e.code === 'KeyP') pause(); });
addEventListener('keyup', e => { touches[e.code] = false; }); addEventListener('blur', () => { for (const t in touches) touches[t] = false; appui = null; if (etat === 'jeu' && !window.ESSAI) pause(); });
function reprendre() { ecran('jeu'); capturer(); }
$('b-reprendre').onclick = reprendre; const menu = () => { repandre('hotte'); ecran('titre'); }; $('b-menu').onclick = menu; $('b-fin').onclick = menu;
$('b-avance').onclick = () => { avancer(.9); reprendre(); };
$('v-son').oninput = $('v-mus').oninput = () => Sons.volumes(+$('v-son').value, +$('v-mus').value); $('v-sou').oninput = e => souris = +e.target.value;
function avancer(part) { for (const j of jouets) { if (poses >= total * part) break; if (j.etat !== 'sol') continue; const c = casiers[j.s]; if (c.n >= c.dus) continue; const n = c.n++; libere(j); j.p.copy(creneau(c, n)); j.q.setFromAxisAngle(HAUT, c.e.ry); j.a = null; m4.compose(j.p, j.q, V(1, 1, 1)); maillages[j.s].setMatrixAt(j.n, m4); maillages[j.s].instanceMatrix.needsUpdate = true; pose(j, c, false); } }
window.Atelier = { pas: n => { window.SANS_RENDU = 1; for (let i = 0; i < n; i++) image(1 / 60); window.SANS_RENDU = 0; }, get e() { return { etat, poses, total, sac, jouets, casiers, J, cible, sel, stats, rendu, repli }; }, jouer, avancer, prendre, ranger, lancer, pouvoir, viser, evasion, touches, regarder: (x, z, yaw, p = 0, y) => { J.p.set(x, y ?? regle.ht / 2 + .03, z); J.b.setTranslation(J.p, true); J.yaw = yaw; J.pitch = p; } };
charger().catch(e => { $('charge').textContent = 'Impossible d’ouvrir l’atelier : ' + e.message; console.error(e); });
