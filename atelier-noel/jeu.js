/* L'atelier en pagaille : le jeu. Trois modes, dans une pièce ou dans une maison de quatre. */
'use strict';
const $ = i => document.getElementById(i), V = (x, y, z) => new THREE.Vector3(x, y, z), borne = (v, a, b) => Math.max(a, Math.min(b, v));
/* n : jouets par sorte ; y : hauteur des yeux ; hotte : places au départ, puis à chaque palier (un jouet = une place, même identique) */
const REGLES = {
  hotte: { n: 15, rangs: 3, yeux: 1.5, ht: 1.6, ray: .28, v: 3.5, court: 5, saut: 3.4, portee: 2.9, hotte: [5, 8, 12, 16], t: 'La hotte', d: "Une montagne de jouets par pièce. On remplit sa hotte, on vide casier par casier, et les coups de main magiques accélèrent tout.", k: 'Le plus reposant' },
  remontes: { n: 10, rangs: 2, yeux: 1.5, ht: 1.6, ray: .28, v: 3.5, court: 1.35, saut: 3.4, portee: 2.7, hotte: [4, 6, 9, 12], t: 'Les jouets remontés', d: "Quelqu'un a remonté les clés : les jouets se réveillent et filent quand on court. Il faut les attraper et finir leur casier pour qu'ils s'endorment.", k: 'Le plus surprenant' },
  petit: { n: 5, rangs: 1, yeux: .46, ht: .54, ray: .13, v: 2.15, court: 3, saut: 3.3, portee: 1.25, hotte: [2, 3, 4, 5], t: 'Haut comme un jouet', d: "On est un lutin de 50 cm : on escalade les étagères, on porte peu de jouets, et on lance le reste vers le bon casier.", k: 'Le plus physique' },
};
const FLAIR = { n: 'Flair', a: [.15] };   // toujours actif : la jauge des bêtises du chat (Chat.jauge)
const HOTTE = { a: [.07, .28, .5] }; // parts rangées où la hotte s'agrandit
/* a : part rangée où le pouvoir arrive, puis où sa recharge raccourcit ; r : recharge à chaque niveau (s) */
const POUV = [{ n: 'Grelot', d: 'montre les mêmes jouets', a: [.04, .16, .38, .62], r: [20, 16, 12, 8] }, { n: 'Aimant', d: 'attire les mêmes jouets', a: [.1, .24, .46, .72], r: [36, 27, 19, 12] }, { n: 'À vos places', d: 'la hotte se range seule', a: [.2, .31, .54, .82], r: [60, 45, 32, 20] }];
let suit, cam, rendu, monde, S = [], groupes = [], etageres = [], grande = true, NS = 96, base = 1, jouets = [], casiers = [], J, regle, cle = '', etat = 'charge', temps = 0, chrono = 0, sac = [], sel = -1, cible = null, poses = 0, total = 0, suite = 0, tSuite = 0, etoiles, cles, icones = [], eclats, surligne, cadre, enMain, souris = 1, capture = false, repli = false, appui = null, tAppui = 0, reveilT = 0, recharge = [0, 0, 0], niv = [0, 0, 0, 0, 0], tenu = null, grelot = 0, grelotG = -1, stats, msgT = 0, planTitre = 0;
const touches = {}, mouse = { x: 0, y: 0 };
const m4 = new THREE.Matrix4(), o3 = new THREE.Object3D(), HAUT = V(0, 1, 0), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), dirV = V(), tv = V(), tv2 = V();
const GR = (m, f) => (m << 16) | f, G_FIXE = 1, G_JOUET = 2, G_JOUEUR = 4;

async function charger() {
  await RAPIER.init(); try { await document.fonts.load("800 40px 'Baloo 2'"); } catch (e) { }
  rendu = new THREE.WebGLRenderer({ canvas: $('vue'), antialias: true, alpha: true, powerPreference: 'high-performance' }); rendu.outputEncoding = THREE.sRGBEncoding; rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.12;
  const mat = matMain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 });
  // photos des jouets, pour les casiers et la hotte
  { const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, .1, 10); s.add(new THREE.HemisphereLight('#ffffff', '#b99a80', .9)); const l = new THREE.DirectionalLight('#fff1da', 1.3); l.position.set(-1, 2, 2.5); s.add(l); rendu.setPixelRatio(1); rendu.setSize(160, 160, false);
    for (const g of SORTES) { const m = new THREE.Mesh(g.g, mat), r = g.g.boundingSphere.radius; s.add(m); c.position.set(r * 1.7, r * 1.5, r * 4.2); c.lookAt(0, 0, 0); rendu.render(s, c); const k = toile(160, 160); k.getContext('2d').drawImage(rendu.domElement, 0, 0); icones.push(k); s.remove(m); } }
  suit = new THREE.Group(); cam = new THREE.PerspectiveCamera(72, 1, .06, 45); cam.rotation.order = 'YXZ'; suit.add(cam);   // ce qui suit le joueur de pièce en pièce
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap; rendu.autoClear = false; rendu.info.autoReset = false; rendu.setClearColor('#1a100c', 1);
  surligne = new THREE.Mesh(SORTES[0].g, new THREE.MeshBasicMaterial({ color: '#ffe9b8', side: THREE.BackSide, toneMapped: false })); surligne.visible = false; suit.add(surligne);
  cadre = new THREE.LineSegments(new THREE.EdgesGeometry(bte(CW, CH, .02)), new THREE.LineBasicMaterial({ color: '#ffd76a', toneMapped: false })); cadre.visible = false; suit.add(cadre);
  enMain = new THREE.Group(); cam.add(enMain); enMain.position.set(.34, -.3, -.62);
  // étoiles du grelot, clés des jouets remontés, éclats
  { const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .04 : .09, a = i * Math.PI / 5; f[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } etoiles = new THREE.InstancedMesh(new THREE.ShapeGeometry(f), new THREE.MeshBasicMaterial({ color: '#ffd64a', depthTest: false, transparent: true, side: 2, toneMapped: false }), 20); etoiles.renderOrder = 9; etoiles.count = 0; etoiles.frustumCulled = false; suit.add(etoiles);
    const or = '#f0b233'; cles = new THREE.InstancedMesh(fusion([[cyl(.012, .012, .1, 8), or, 0, .05], [new THREE.TorusGeometry(.035, .013, 8, 14), or, -.04, .12], [new THREE.TorusGeometry(.035, .013, 8, 14), or, .04, .12]]), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .3, roughness: .3, emissive: '#6b4300' }), 80); cles.count = 0; cles.frustumCulled = false; cles.castShadow = true; suit.add(cles);
    const n = 260, eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-9), 3)); eg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); eclats = new THREE.Points(eg, new THREE.PointsMaterial({ size: .045, vertexColors: true, toneMapped: false })); eclats.frustumCulled = false; eclats.l = Array.from({ length: n }, () => ({ v: V(), t: 0 })); eclats.k = 0; suit.add(eclats); }
  addEventListener('resize', taille);
  $('choix').innerHTML = Object.entries(REGLES).map(([k, r]) => `<div class="mode" id="m-${k}"><b>${r.t}</b><span>${r.d}</span><i></i><div><button id="r-${k}"></button><button id="n-${k}" class="neuf"></button></div></div>`).join('');
  for (const k in REGLES) { $('r-' + k).onclick = () => lancerPartie(k, !!Sauve.partie(k)); $('n-' + k).onclick = e => { const b = e.currentTarget; if (b.classList.contains('sur')) return lancerPartie(k, false); b.classList.add('sur'); b.textContent = 'Sûr ? Elle sera perdue'; clearTimeout(b.t); b.t = setTimeout(cartes, 4000); }; }
  const tailles = () => { $('t-1').className = choix ? '' : 'sel'; $('t-4').className = choix ? 'sel' : ''; }; $('t-1').onclick = () => { choix = false; tailles(); }; $('t-4').onclick = () => { choix = true; tailles(); }; tailles();
  entrer(false); Menus.preparer(); appliquer(); repandre('hotte'); $('charge').hidden = true; ecran('titre'); let av = performance.now(); window.imageJeu = image; const boucle = t => { requestAnimationFrame(boucle); const ms = t - av, dt = Math.max(0, Math.min(.05, ms / 1000)), t0 = performance.now(); av = t; image(dt); mesurer(ms, performance.now() - t0); }; requestAnimationFrame(boucle);
}
let choix = true, matMain;
/* les trois modes de l'écran titre : reprendre la partie gardée, ou en commencer une */
function cartes() {
  Menus.reprise();
  for (const k in REGLES) { const p = Sauve.partie(k), n = $('n-' + k), m = $('m-' + k); let u = m.querySelector('u'); if (!u) { u = document.createElement('u'); u.append(document.createElement('s')); m.querySelector('i').after(u); const c = toile(160, 160); c.getContext('2d').drawImage(icones[Math.max(0, SORTES.findIndex(s => s.id === { hotte: 'ours', remontes: 'robot', petit: 'canard' }[k]))], 0, 0); m.prepend(c); }
    u.style.visibility = p ? '' : 'hidden'; u.firstChild.style.width = p ? p.poses / p.total * 100 + '%' : 0; m.querySelector('i').textContent = p ? `${p.g ? 'La maison' : 'Une pièce'}, ${p.poses} jouets sur ${p.total}, ${mmss(p.ch)}` : REGLES[k].k; $('r-' + k).textContent = p ? 'Reprendre' : 'Jouer'; n.hidden = !p; n.classList.remove('sur'); n.textContent = 'Recommencer'; }
}
function lancerPartie(k, reprise) {
  if (Net.role === 'invite') return; if (!reprise && !Net.role && !Tuto.connu()) return Tuto.lancer(() => lancerPartie(k, false)); Net.chargement(); Sons.demarrer(); $('charge').textContent = reprise ? 'On rouvre l’atelier…' : 'On renverse les jouets…'; $('charge').hidden = false;
  setTimeout(() => { if (reprise && Sauve.reprendre(k)) { commencer(); Net.nouvellePartie(); } else { jouer(k, choix); Sauve.garder(); } $('charge').hidden = true; }, 60);
}
function taille() { const w = innerWidth, h = innerHeight; rendu.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function ecran(e) { etat = e; document.body.dataset.etat = e; for (const i of ['titre', 'pause', 'fin']) $(i).hidden = i !== e; $('reglages').hidden = $('commandes').hidden = true; if (e === 'titre') cartes(); $('hud').hidden = !(e === 'jeu' || e === 'pause'); Menus.ecran(e); }

/* ---------- la maison ---------- */
/* On garde la petite et la grande maison une fois bâties. */
const maisons = {}, CHAT = [-.95, -2.75];
function entrer(g) {
  jouets.forEach(libere); jouets = []; if (J) { monde.removeRigidBody(J.b); monde.removeCharacterController(J.c); J = null; }
  grande = g; NS = g ? 96 : 24; let m = maisons[g];
  if (!m) {
    monde = new RAPIER.World({ x: 0, y: -9.81, z: 0 }); monde.integrationParameters.numSolverIterations = 2;
    const solide = (a, b, c, x, y, z, ry = 0) => monde.createCollider(RAPIER.ColliderDesc.cuboid(a, b, c).setTranslation(x, y, z).setRotation({ x: 0, y: Math.sin(ry / 2), z: 0, w: Math.cos(ry / 2) }).setFriction(.7).setCollisionGroups(GR(G_FIXE, 0xffff)));
    m = maisons[g] = { monde, S: [], casiers: [], etageres: [], groupes: [] };
    for (let i = 0; i < NS / 24; i++) { const D = construireSalle(i, g, solide); m.S.push(D); m.etageres.push(...D.etageres); D.mat = matMain.clone(); D.bouge = true; D.lumC = null;
      // photo du jouet au fond de chaque casier : une seule image par pièce
      const at = toile(6 * 160, 4 * 160), c = at.getContext('2d'); for (let k = 0; k < 24; k++) { const x = k % 6 * 160, y = (k / 6 | 0) * 160; c.fillStyle = '#fff2da'; c.beginPath(); c.roundRect ? c.roundRect(x + 5, y + 5, 150, 150, 26) : c.rect(x + 5, y + 5, 150, 150); c.fill(); c.drawImage(icones[i * 24 + k], x + 14, y + 14, 132, 132); }
      const mPh = affiche(tex(at), true); D.etageres.forEach((e, q) => { for (let k = 0; k < 6; k++) { const s = SORTES[i * 24 + q * 6 + k], cx = (k % 2 - .5) * (CW + EP), by = Y0 + (2 - (k / 2 | 0)) * (CH + EP) + (k > 3 ? EP / 2 : 0); m.casiers.push({ s, e, k: e.k, i: k, cx, by, n: 0, dus: 0, plein: 0 });
        const pg = new THREE.PlaneGeometry(.52, .52), uv = pg.attributes.uv; for (let v = 0; v < 4; v++) uv.setXY(v, (k + uv.getX(v)) / 6, 1 - (q + 1 - uv.getY(v)) / 4); e.pose(new THREE.Mesh(pg, mPh), cx, by + .3, .06); } }); }
    // la pièce seule a son décor en plus ; le chat dort devant le feu de l'atelier
    const D0 = m.S[0]; if (!g) decorer(D0); D0.chat = faireChat(matMain); D0.chat.g.scale.setScalar(Chat.ECH); D0.scene.add(D0.chat.g);
    m.S.forEach(D => D.scene.updateMatrixWorld(true));
  }
  ({ monde, S, casiers, etageres, groupes } = m); S[0].scene.add(suit); ombres();
}
const salleDe = p => grande ? (p.x > 0 ? 1 : 0) + (p.z > 0 ? 2 : 0) : 0;
/* Les jouets d'une sorte dans une pièce : un maillage détaillé (près) et un allégé (loin), refaits seulement quand un des leurs a bougé. */
const sales = new Set();
function groupe(sa, s) {
  let g = groupes[sa * 96 + s]; if (g) return g; const f = geo => { const m = new THREE.InstancedMesh(geo, S[sa].mat, 15); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.matrixAutoUpdate = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); S[sa].scene.add(m); return m; };
  g = groupes[sa * 96 + s] = { js: [], pres: f(SORTES[s].g), loin: SORTES[s].lo === SORTES[s].g ? null : f(SORTES[s].lo) }; return g;
}
function retirer(j) { if (j.sa < 0) return; const g = groupe(j.sa, j.s), k = g.js.indexOf(j); if (k >= 0) g.js.splice(k, 1); sales.add(g); S[j.sa].bouge = true; j.sa = -1; }
function placer(j, ex = 1, ey = ex) { j.M.compose(j.p, j.q, eV.set(ex, ey, ex)); const sa = salleDe(j.p); if (sa !== j.sa) { retirer(j); j.sa = sa; groupe(sa, j.s).js.push(j); j.loin = j.p.distanceToSquared(cam.position) > LOIN; } sales.add(groupe(sa, j.s)); S[sa].bouge = true; }
const eV = V(), LOIN = 5 * 5; let tour = 0;
function instances() {
  tour = (tour + 1) % 10; for (let i = tour; i < jouets.length; i += 10) { const j = jouets[i]; if (j.sa < 0) continue; const d = j.p.distanceToSquared(cam.position), l = j.loin ? d > LOIN * .85 : d > LOIN; if (l !== j.loin) { j.loin = l; sales.add(groupe(j.sa, j.s)); } }
  for (const g of sales) { let a = 0, b = 0; for (const j of g.js) if (j.loin && g.loin) g.loin.setMatrixAt(b++, j.M); else g.pres.setMatrixAt(a++, j.M); g.pres.count = a; g.pres.visible = a > 0; g.pres.instanceMatrix.needsUpdate = true; if (g.loin) { g.loin.count = b; g.loin.visible = b > 0; g.loin.instanceMatrix.needsUpdate = true; } } sales.clear();
}
/* Ce qu'on voit par une porte : rectangle à l'écran [x0, y0, x1, y1] entre -1 et 1, ou null. */
const TOUT = [-1, -1, 1, 1], coin = [V(), V(), V(), V()];
function parPorte(po) {
  const [a, b, c] = po.coins, o = cam.position, dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), u = ((o.x - a.x) * dx + (o.z - a.z) * dz) / l, d = Math.abs((o.x - a.x) * dz - (o.z - a.z) * dx) / l; if (d < .4 && u > -.2 && u < l + .2 && o.y < c.y + .2) return TOUT;
  po.coins.forEach((p, i) => coin[i].copy(p).applyMatrix4(cam.matrixWorldInverse)); let x0 = 1, y0 = 1, x1 = -1, y1 = -1, n = 0; const P = cam.projectionMatrix.elements, N = -cam.near, met = (x, y, z) => { n++; const X = -x * P[0] / z, Y = -y * P[5] / z; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); };
  for (let i = 0; i < 4; i++) { const p = coin[i], q = coin[(i + 1) % 4]; if (p.z <= N) met(p.x, p.y, p.z); if ((p.z <= N) !== (q.z <= N)) { const t = (N - p.z) / (q.z - p.z); met(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, N); } }
  return n ? [Math.max(-1, x0), Math.max(-1, y0), Math.min(1, x1), Math.min(1, y1)] : null;
}
let vues = [TOUT], image0 = 0, ici = 0;
function regard() {
  if (Fin.dehors) { vues = []; return; }
  cam.updateMatrixWorld(); const sa = salleDe(cam.position); if (sa !== ici || suit.parent !== S[sa].scene) { ici = sa; S[sa].scene.add(suit); hudSale = true; } vues = []; vues[sa] = TOUT;
  const voir = (i, R, de, n) => { for (const po of S[i].portes) { if (po.autre === de) continue; const q = parPorte(po); if (!q) continue; const t = [Math.max(R[0], q[0]), Math.max(R[1], q[1]), Math.min(R[2], q[2]), Math.min(R[3], q[3])]; if (t[0] >= t[2] || t[1] >= t[3]) continue; const v = vues[po.autre]; vues[po.autre] = v ? [Math.min(v[0], t[0]), Math.min(v[1], t[1]), Math.max(v[2], t[2]), Math.max(v[3], t[3])] : t; if (n) voir(po.autre, t, i, n - 1); } }; voir(sa, TOUT, sa, 1);
}
function dessiner() {
  if (Menus.dessiner()) return; if (Fin.dehors) return Fin.dessiner(); image0++; const w = innerWidth, h = innerHeight; rendu.info.reset(); rendu.setScissorTest(false); rendu.clear();
  const une = (i, v) => { const D = S[i], sh = D.spot.shadow; if (D.bouge && image0 % (i === ici ? 2 : 4) === 0) { sh.needsUpdate = true; D.bouge = false; } if (v !== TOUT) { rendu.setScissorTest(true); rendu.setScissor(Math.floor((v[0] + 1) / 2 * w), Math.floor((v[1] + 1) / 2 * h), Math.ceil((v[2] - v[0]) / 2 * w) + 2, Math.ceil((v[3] - v[1]) / 2 * h) + 2); } else rendu.setScissorTest(false); rendu.render(D.scene, cam); };
  vues.forEach((v, i) => { if (v && i !== ici) une(i, v); }); une(ici, TOUT);
}
/* une lampe par pièce, qui passe d'une étagère à l'autre selon celle dont on est le plus près */
function lampes(dt) { vues.forEach((v, i) => { if (!v) return; const D = S[i]; let b = 0, bd = 1e9; D.etageres.forEach((e, k) => { const d = e.lampe.distanceToSquared(cam.position) - (k === D.lumC ? 1 : 0); if (d < bd) { bd = d; b = k; } }); const L = D.lum; if (D.lumC !== b) { L.intensity -= dt * 4; if (L.intensity <= 0 || D.lumC == null) { L.intensity = 0; D.lumC = b; L.position.copy(D.etageres[b].lampe); } } else L.intensity += (D.lampes[b] - L.intensity) * Math.min(1, dt * 5); }); }

/* ---------- mise en place ---------- */
function corps(j, p, q) {
  const s = SORTES[j.s], b = monde.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setRotation(q || { x: 0, y: 0, z: 0, w: 1 }).setLinearDamping(.15).setAngularDamping(.5)); b.userData = j;
  const c = s.boule ? RAPIER.ColliderDesc.ball(s.d.x / 2) : RAPIER.ColliderDesc.roundCuboid(Math.max(.01, s.d.x * .46 - .015), Math.max(.01, s.d.y * .47 - .015), Math.max(.01, s.d.z * .46 - .015), .015);
  monde.createCollider(c.setDensity(120).setFriction(.65).setRestitution(s.boule ? .6 : .12).setCollisionGroups(GR(G_JOUET, 0xffff)), b); j.b = b; j.etat = 'sol'; j.eveil = null; return b;
}
function libere(j) { if (j.b) { monde.removeRigidBody(j.b); j.b = null; } if (j.eveil) eveilles.delete(j); j.eveil = null; }
let parId = [];   // les jouets par numéro, le même chez tous les joueurs
const eveilles = new Set(), mouv = new Set();   // jouets remontés ; jouets en train de voler ou de rebondir
function repandre(k) {
  Fin.nettoyer(); Tuto.nettoyer();
  cle = k; regle = REGLES[k]; jouets.forEach(j => { libere(j); retirer(j); }); jouets = []; mouv.clear(); sac = []; sel = -1; cible = null; poses = 0; chrono = 0; suite = 0; recharge = [0, 0, 0]; niv = [0, 0, 0, 0, 0]; tenu = null; grelot = 0; reveilT = 6; etoiles.count = 0; cles.count = 0; stats = { lancers: 0, loin: 0, attrapes: 0, enfuis: 0, repares: 0 }; Quetes.vider(); Or.vider();
  // un jouet sur cinq est tombé dans une autre pièce que la sienne (toujours la même pour une sorte)
  const file = []; for (let i = 0; i < NS; i++) for (let n = 0; n < regle.n; n++) file.push({ s: i, n, id: i * regle.n + n, p: V(), q: new THREE.Quaternion(), M: new THREE.Matrix4(), sa: -1, loin: false, etat: 'attente', dep: grande ? (SORTES[i].salle + (n % 5 === 4 ? 1 + i % 3 : 0)) % 4 : 0 });
  parId = file.slice();
  for (let i = file.length - 1; i > 0; i--) { const r = Math.random() * (i + 1) | 0;[file[i], file[r]] = [file[r], file[i]]; }
  file.forEach((j, i) => { j.t0 = i * 2.6 / file.length; jouets.push(j); }); total = jouets.length; base = regle.n * 24 * (grande ? 1.5 : 1); planTitre = 0; attente = total;
  casiers.forEach(c => { c.n = c.plein = 0; c.dus = regle.n; }); S.forEach(D => { D.gel = false; D.vuT = 0; D.lampes.fill(.28); D.ampoules.forEach(a => a.material.color.set('#3a2a22')); D.vitesseTrain = .5; }); Sons.niveau(0); casiers.forEach(etiquette); Chat.nouveau();
}
let attente = 0;
function deverser(dt) { if (!attente) return; planTitre += dt; for (const j of jouets) if (j.etat === 'attente' && planTitre > j.t0) { attente--; const D = S[j.dep], a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * .95, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)); const b = corps(j, V(D.X0 + Math.sin(a) * r, 1.7 + Math.random() * 1, D.Z0 + .1 + Math.cos(a) * r), q); b.setLinvel({ x: Math.sin(a) * .8 * Math.random(), y: -2, z: Math.cos(a) * .8 * Math.random() }, true); } }
/* Un tas qui ne bouge presque plus est arrêté net : le moteur l'endort alors tout seul (un tas éveillé coûte des millisecondes).
   Ne jamais appeler sleep() : Rapier perd parfois le contact avec le plancher et le tas passe au travers. */
let tRepos = 0;
function repos(actifs, dt) {
  if ((tRepos -= dt) > 0) return; tRepos = .3; const vm = S.map(() => 0), z = { x: 0, y: 0, z: 0 };
  for (const j of actifs) if (j.b && !j.eveil && j.sa >= 0) { const v = j.b.linvel(), q = v.x * v.x + v.y * v.y + v.z * v.z; vm[j.sa] = Math.max(vm[j.sa], j.lance && j.lance.t > 0 ? 99 : q); }
  for (const j of actifs) if (j.b && !j.eveil && j.sa >= 0 && vm[j.sa] < .04) { j.b.setLinvel(z, false); j.b.setAngvel(z, false); }
}
/* Une pièce hors de vue depuis un moment sort de la simulation ; elle y revient dès qu'on l'aperçoit. */
function geler(dt) {
  S.forEach((D, i) => { D.vuT = vues[i] || Net.vuParAutre(i) ? 0 : (D.vuT || 0) + dt; const g = D.vuT > 1.5; if (g === !!D.gel) return; if (g && jouets.some(j => j.sa === i && j.lance && j.lance.t > 0)) return; D.gel = g; for (const j of jouets) if (j.b && j.sa === i) j.b.setEnabled(!g); });
}
function suivre(j) { j.p.copy(j.b.translation()); j.q.copy(j.b.rotation()); placer(j); if (S[j.sa].gel) j.b.setEnabled(false); }
function jouer(k, g = grande) {
  if (g !== grande) entrer(g); repandre(k); while (attente) { deverser(1 / 60); if (attente < total * .55) Or.cacher(); monde.step(); } for (let i = 0; i < 90; i++) monde.step();   // la montagne se pose avant qu'on entre
  installer(k, S[0].X0); jouets.forEach(suivre); Or.suivre(); Quetes.melanger();
  { const z = { x: 0, y: 0, z: 0 }; jouets.forEach(j => { j.b.setLinvel(z, false); j.b.setAngvel(z, false); }); monde.step(); jouets.forEach(suivre); }
  S.forEach(D => { D.vuT = 1.4; });
  if (k === 'remontes') for (let i = 0; i < S.length * (grande ? 12 : 26); i++) reveiller(false, i % S.length);
  commencer(); Net.nouvellePartie();
}
function commencer() {
  for (const t in touches) touches[t] = false; appui = null; geste = 0; recul = 0; ecran('jeu'); regard(); hud(true); capturer();
  dire({ hotte: 'Attrape les jouets, trouve leur casier !', remontes: window.TACTILE ? 'Doucement… ils détalent quand on court' : 'Ils détalent quand on court : Maj pour marcher sans bruit', petit: 'Espace contre une étagère : on grimpe !' }[cle], 3.5); if (!Tuto.connu() && !Tuto.en) setTimeout(() => { if (etat === 'jeu') dire('Les commandes sont dans Pause, puis Paramètres', 3.5); }, 3800);
}
/* chez un invité : la même maison, sans physique pour les jouets, qui suivent ceux de l'hôte */
function ouvrirPartie(k, g) { if (g !== grande) entrer(g); repandre(k); attente = 0; S.forEach(D => { D.vuT = 0; }); installer(k, S[0].X0 + (Net.moi % 2 ? 1 : -1) * (.6 + Net.moi * .2)); }
function installer(k, x0) {
  if (J) { monde.removeRigidBody(J.b); monde.removeCharacterController(J.c); }
  const z0 = S[0].Z0 + 3.7; cam.position.set(x0, 1.5, z0);
  const r = regle, petit = k === 'petit', b = monde.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(x0, r.ht / 2 + .03, z0));
  const col = monde.createCollider(RAPIER.ColliderDesc.capsule(r.ht / 2 - r.ray, r.ray).setCollisionGroups(GR(G_JOUEUR, petit ? 0 : G_JOUET)), b), c = monde.createCharacterController(.015);
  c.enableAutostep(petit ? .16 : .3, .05, petit); c.enableSnapToGround(petit ? .06 : .2); c.setApplyImpulsesToDynamicBodies(petit); if (petit) c.setCharacterMass(12); c.setMaxSlopeClimbAngle(1.1);
  J = { b, col, c, p: V(x0, r.ht / 2 + .03, z0), vy: 0, sol: true, yaw: 0, pitch: -.12, pas: 0, vit: 0, bob: 0, groupe: GR(0xffff, petit ? G_FIXE | G_JOUET : G_FIXE) };
}

/* ---------- gestes ---------- */
/* 1 coucou (en marchant, on ne voit que sa main) ; 2 assis, 3 couché, 4 pompes : la caméra recule et on se voit de face. Les autres joueurs voient tout. */
const TOUCHES_GESTES = { KeyC: 1, KeyX: 2, KeyV: 3, KeyB: 4 }, POSES = ['', '', 'assis', 'couche', 'pompes'], ECH = .88;   // ECH : taille d'un lutin par rapport à la hauteur du joueur
let geste = 0, tGeste = 0, recul = 0, capGeste = 0, mainCoucou = null; const tv3 = V();
function faireGeste(n) {
  if (n === 1) { if (geste > 1) return; geste = 1; tGeste = 2; if (mainCoucou) cam.remove(mainCoucou); const L = Moi.look; mainCoucou = new THREE.Mesh(fusion([[cyl(.05, .062, .3, 14), L.tunique, 0, -.2], [new THREE.TorusGeometry(.055, .02, 8, 18).rotateX(Q), '#fff4e2', 0, -.05], [oval(.055, 1, 1.15, .7), L.peau, 0, .02], [oval(.022, 1, 1.5, 1), L.peau, -.052, .03, 0, 0, 0, .7]]), matMain); cam.add(mainCoucou); return; }
  if (geste === n) return seLever(); if (!J.sol) return; if (geste <= 1) capGeste = J.yaw + Math.PI - .5; geste = n; appui = null; if (recul < .01) { Moi.l.jouer('repos'); Moi.l.maj(0); } dire('Bouge pour te relever', 2);
}
function seLever() { geste = 0; }
/* comment un lutin bouge : le tien quand tu te vois, et celui des autres */
function animer(l, { geste: g = 0, air = false, vit = 0, arriere = false, porte = false }) {
  const e = regle.ht / 1.6, bras = g === 1 ? 'coucou' : porte ? 'porte' : null;
  if (g > 1) l.jouer(POSES[g]); else if (air) l.jouer('saut', { bras }); else if (vit < .3 * e) l.jouer('repos', { bras }); else if (arriere) l.jouer('recule', { bras, allure: borne(vit / (1.7 * e), .6, 2.2) }); else if (vit < 2 * e) l.jouer('marche', { bras, allure: borne(vit / (1.3 * e), .6, 1.7) }); else l.jouer('course', { bras, allure: borne(vit / (3.8 * e), .75, 1.5) });
}
function camera(dt) {
  if (Fin.film) return;   // la photo d’équipe pose elle-même ton lutin
  if (geste === 1 && (tGeste -= dt) <= 0) geste = 0; if (mainCoucou) { mainCoucou.visible = geste === 1; const u = Math.min(1, (2 - tGeste) * 5, tGeste * 5); mainCoucou.position.set(-.27, -.52 + .32 * u, -.6); mainCoucou.rotation.z = .1 + Math.sin(temps * 13) * .28; }
  recul += ((geste > 1 ? 1 : 0) - recul) * Math.min(1, dt * 5); if (recul < .01) recul = 0; const g = Moi.l.g; g.visible = recul > .4; enMain.visible = !recul; if (!recul) return;
  const h = regle.ht, sa = salleDe(J.p), sc = Fin.dehors ? Fin.dehors.sc : S[sa].scene; if (g.parent !== sc) sc.add(g); g.scale.setScalar(h * ECH); g.position.set(J.p.x, J.p.y - h / 2 - .01, J.p.z); g.rotation.set(0, capGeste + Math.PI, 0); animer(Moi.l, { geste }); Moi.l.maj(dt); S[sa].bouge = true;
  cam.updateMatrixWorld(); cam.getWorldDirection(dirV); tv3.set(J.p.x, J.p.y - h / 2 + h * .42, J.p.z); const max = h * 1.75, t = !Fin.dehors && monde.castRay(new RAPIER.Ray(tv3, { x: -dirV.x, y: -dirV.y, z: -dirV.z }), max, true, undefined, GR(0xffff, G_FIXE)), d = Math.max(.3, (t ? t.timeOfImpact ?? t.toi ?? max : max) - .12); tv3.addScaledVector(dirV, -d); tv3.y = Math.max(tv3.y, .12); cam.position.lerp(tv3, recul);
}

/* ---------- jouets remontés ---------- */
function reveiller(bruit = true, sa = ici) {
  for (let k = 0; k < 60; k++) { const j = jouets[Math.random() * jouets.length | 0]; if (j.etat !== 'sol' || j.casse || j.eveil || j.sa !== sa) continue; if (jouets.some(o => o !== j && o.sa === sa && o.etat === 'sol' && o.p.y > j.p.y + .1 && Math.hypot(o.p.x - j.p.x, o.p.z - j.p.z) < .22)) continue; eveille(j); if (bruit) Sons.jouer('reveil'); return; }
}
function eveille(j) { j.eveil = { cap: Math.random() * 6.3, t: 0, fuite: 0, souffle: 0, saut: 0, x: 0, z: 0, tb: 0 }; j.b.lockRotations(true, true); eveilles.add(j); }
function vieJouet(j, dt) {
  const e = j.eveil, s = SORTES[j.s], b = j.b, p = b.translation(), v = b.linvel(); let dx = 0, dz = 0, d = 1e9, peur = 0; for (const o of Net.joueurs()) { const x = p.x - o.p.x, z = p.z - o.p.z, l = Math.hypot(x, z); if (l < d) { d = l; dx = x; dz = z; peur = o.vit > 1.8 ? 2.5 : o.vit > .2 ? .95 : .7; } }
  e.t -= dt; e.saut -= dt; e.souffle -= dt; e.tb -= dt;
  if (e.fuite > 0) { e.fuite -= dt; if (e.fuite <= 0) { e.souffle = 2.6; e.t = 2.6; } }
  else if (d < peur && e.souffle <= 0) { e.fuite = 1.5 + Math.random(); stats.enfuis++; Sons.jouer('peur'); e.cap = Math.atan2(dx, dz) + (Math.random() - .5); }
  if (e.tb <= 0) { e.tb = .7; if (Math.hypot(p.x - e.x, p.z - e.z) < .12 && e.souffle <= 0) e.cap += 1.2 + Math.random() * 2; e.x = p.x; e.z = p.z; }   // coincé : on tourne
  if (e.t <= 0 && e.fuite <= 0) { e.t = 1 + Math.random() * 3; e.cap += (Math.random() - .5) * 2.4; }
  const D = S[salleDe(p)], lx = p.x - D.X0, lz = p.z - D.Z0; if (Math.abs(lx) > LX - 1.1 || Math.abs(lz) > LZ - 1.1) { const c = Math.atan2(-lx, -lz), k = Math.atan2(Math.sin(c - e.cap), Math.cos(c - e.cap)); e.cap += k * dt * 3; }
  const roule = s.al === 'roule' || s.al === 'boule', vit = e.souffle > 0 ? 0 : (e.fuite > 0 ? (roule ? 3.3 : 2.5) : (roule ? 1.1 : .6)), k = Math.min(1, dt * 7);
  const vol = Math.abs(v.y) > .25; let vy = v.y; if (s.al === 'saut' && !vol && e.saut <= 0 && vit) { vy = e.fuite > 0 ? 2 : 1.5; e.saut = .42; }
  b.setLinvel({ x: v.x + (Math.sin(e.cap) * vit - v.x) * k, y: vy, z: v.z + (Math.cos(e.cap) * vit - v.z) * k }, true);
  e.yaw = e.yaw == null ? e.cap : e.yaw + Math.atan2(Math.sin(e.cap - e.yaw), Math.cos(e.cap - e.yaw)) * k; if (s.al === 'tourne') e.yaw += dt * 9;
  o3.rotation.set(e.souffle > 0 ? 0 : s.al === 'marche' ? 0 : 0, e.yaw - s.av, s.al === 'marche' && vit ? Math.sin(temps * (e.fuite > 0 ? 22 : 11)) * .13 : 0, 'YXZ'); b.setRotation(o3.quaternion, true);
}

/* ---------- viser, prendre, ranger, lancer ---------- */
function rayonCasier(o, d, max) {
  let best = null, bd = max; for (const e of S[ici].etageres) { tv.copy(o).applyMatrix4(e.Mi); tv2.copy(d).transformDirection(e.Mi); if (tv2.z > -.05) continue; const t = (CD - tv.z) / tv2.z, dans = t < 0 && tv.z < CD && tv.z > 0, tt = dans ? 0 : t; if (tt < 0 || tt > bd) continue; const x = tv.x + tv2.x * tt, y = tv.y + tv2.y * tt;
    for (let q = 0; q < 6; q++) { const c = casiers[e.k * 6 + q]; if (Math.abs(x - c.cx) < CW / 2 + EP / 2 && y > c.by - .08 && y < c.by + CH + .02) { best = c; bd = tt; } } }
  return best && { c: best, d: bd };
}
const enSac = i => sac.reduce((a, j) => a + (j.s === i && !j.casse), 0);   // les jouets d'une sorte qu'on peut ranger
const places = () => regle.hotte[niv[3]];
const tenir = j => { tenu = j || null; sel = j ? j.s : -1; };
// jouets à ranger pour le niveau k d'un pouvoir ou de la hotte ; dans la maison, il arrive aussi tôt que dans la pièce seule
const seuil = (P, k) => Math.ceil((k ? total : base) * P.a[k] - 1e-6);
// un niveau gagné ne se perd pas, même si un jouet s'échappe d'un casier
function progres() {
  [...POUV, HOTTE, FLAIR].forEach((P, i) => { const av = niv[i]; while (niv[i] < P.a.length && poses >= seuil(P, niv[i])) niv[i]++; if (niv[i] === av) return; hudSale = true; if (P === HOTTE) { Sons.jouer('grelot'); return dire(`La hotte s'agrandit : ${places()} places`, 3.5); } if (P === FLAIR) { Sons.jouer('grelot'); return dire('Nouveau pouvoir : Flair, tu sens venir les bêtises du chat', 4); } const r = P.r[niv[i] - 1]; recharge[i] = Math.min(recharge[i], r); Sons.jouer('grelot'); dire(av ? `${P.n} se recharge plus vite : ${r} s` : `Nouveau pouvoir, touche ${i + 1} : ${P.n}`, 3.5); });
}
const mur = (o, p) => { const d = tv.copy(p).sub(o), l = d.length(); return !!monde.castRay(new RAPIER.Ray(o, d.multiplyScalar(1 / l)), l, true, undefined, GR(0xffff, G_FIXE)); };   // un mur entre les deux ?
function viser() {
  if (Fin.en) return Fin.viser();
  cam.getWorldDirection(dirV); const o = cam.position; let b = null, bs = 1e9;
  for (const j of jouets) { if (j.etat !== 'sol') continue; const x = j.p.x - o.x, z = j.p.z - o.z; if (x > 3 || x < -3 || z > 3 || z < -3) continue; const y = j.p.y - o.y, al = x * dirV.x + y * dirV.y + z * dirV.z; if (al < 0 || al > (j.eveil ? regle.portee * .85 : regle.portee)) continue; const pe = Math.sqrt(Math.max(0, x * x + y * y + z * z - al * al)), r = SORTES[j.s].r3 * (j.eveil ? 1.5 : 1.02); if (pe > r) continue; const sc = al + pe * 1.4; if (sc < bs && (j.sa === ici || !mur(o, j.p))) { bs = sc; b = j; } }
  const c = rayonCasier(o, dirV, regle.portee + .4), q = Quetes.viser(o, dirV, regle.portee, bs, c ? c.d : 1e9), k = Chat.viser(o, dirV, regle.portee + .3); if (k != null && k < bs + .1 && (!c || k < c.d + .5)) return { chat: 1 }; if (q) return q; const or = Or.viser(o, dirV, regle.portee, bs, c ? c.d : 1e9); if (or) return or; if (b && (!c || bs < c.d + .75)) return { j: b }; return c ? { c: c.c } : null;
}
function vol(j, p, q, dur, fin, { arc = .3, delai = 0, main = false } = {}) { j.etat = 'anim'; j.a = { p0: j.p.clone(), q0: j.q.clone(), p1: p, q1: q, t: -delai, dur, fin, arc, main }; mouv.add(j); }
function prendre(j, delai = 0) {
  if (sac.length >= places()) { if (!delai) refus('La hotte est pleine'); return false; }
  if (Net.role === 'invite') Net.versHote({ t: 'prendre', i: j.id }); else if (Net.role) Net.tous({ t: 'pris', i: j.id, q: 0 });
  if (j.casse) setTimeout(() => dire('Il est cassé ! Porte-le aux lutins, dans l’atelier', 2.6), delai * 1000 + 30); j.qui = Net.moi; if (j.eveil) { stats.attrapes++; Sauve.carnet.attrapes++; } libere(j); sac.push(j); tenir(j); vol(j, null, null, .16, () => { j.etat = 'sac'; retirer(j); }, { arc: .05, delai, main: true }); setTimeout(() => Sons.jouer('prendre'), delai * 1000); hudSale = true; return true;
}
function creneau(c, n) { const co = [2, 1, 3, 0, 4][n % 5], r = n / 5 | 0; return V(c.cx + (co - 2) * .29, c.by + SORTES[c.s.i].d.y / 2 + .002, regle.rangs === 1 ? .5 : .17 + r * .25 + (regle.rangs === 2 ? .15 : 0)).applyMatrix4(c.e.M); }
function versCasier(j, c, delai = 0, lance = false, m = 0) {
  if (Net.role === 'invite') { sac.splice(sac.indexOf(j), 1); j.etat = 'attend'; if (!sac.includes(tenu)) tenir(sac.find(o => o.s === sel) || sac[sac.length - 1]); hudSale = true; Net.versHote({ t: 'ranger', i: j.id, d: delai }); return true; }   // l'hôte donne la place dans le casier
  const n = c.n++; if (c.n > c.dus) { c.n = c.dus; return false; } const i = sac.indexOf(j); if (i >= 0) { sac.splice(i, 1); j.p.copy(main()); } libere(j);
  if (Net.role) Net.tous({ t: 'range', i: j.id, n, d: delai, l: lance, m, q: j.qui }); volCasier(j, c, n, delai, lance); if (!sac.includes(tenu)) tenir(sac.find(o => o.s === sel) || sac[sac.length - 1]); hudSale = true; return true;
}
function volCasier(j, c, n, delai, lance) { vol(j, creneau(c, n), new THREE.Quaternion().setFromAxisAngle(HAUT, c.e.ry), lance ? .16 : .28, () => pose(j, c, lance), { arc: lance ? .02 : .22, delai }); j.a.c = c; }
function pose(j, c, lance, muet) {
  j.etat = 'range'; j.c = c; j.rebond = .25; mouv.add(j); poses++; c.plein++; hudSale = true; if (!muet) { Sauve.carnet.ranges++; suite = temps - tSuite < 2.2 ? suite + 1 : 0; tSuite = temps; Sons.jouer('ranger', suite % 11); Sons.niveau(poses / total); etiquette(c); }
  if (c.plein < c.dus) return; const D = c.e.D, q = c.k % 4, tous = [0, 1, 2, 3, 4, 5].every(i => { const o = casiers[c.k * 6 + i]; return o.plein >= o.dus; }); if (!muet) { tv.set(c.cx, c.by + .3, CD).applyMatrix4(c.e.M); jaillir(tv, 26); Sons.jouer('casier'); }
  if (tous) { D.lampes[q] = 1.05; D.ampoules[q].material.color.set(['#ff9db4', '#8fd0ff', '#ffd76a', '#9df5b5'][q]); D.vitesseTrain += .5; Quetes.etagere(D, c.e, muet); if (!muet) { const salle = D.etageres.every(e => [0, 1, 2, 3, 4, 5].every(i => { const o = casiers[e.k * 6 + i]; return o.plein >= o.dus; })); Sons.jouer('rayon'); dire(grande && salle ? `${SALLES[D.i].n} : tout est rangé !` : `Rayon ${RAYONS[c.k].n} terminé !`, 3); } } else if (!muet) dire(`Les ${c.s.pl} sont au complet`, 1.6);
}
const main = () => enMain.getWorldPosition(V());
function ranger(c) { const j = sac.find(o => o.s === c.s.i && !o.casse && o.etat === 'sac'); if (!j) return false; return versCasier(j, c); }
function lancer() {
  if (Fin.en) return Fin.lancer();
  const j = tenu; if (recul || !j || j.etat !== 'sac') return; sac.splice(sac.indexOf(j), 1); if (!sac.includes(tenu)) tenir(sac.find(o => o.s === sel) || sac[sac.length - 1]); hudSale = true;
  cam.getWorldDirection(dirV); const o = cam.position.clone().addScaledVector(dirV, regle.ray + .12); o.y -= .06; const h = rayonCasier(cam.position, dirV, 14), ray = new RAPIER.Ray(cam.position, dirV), t = monde.castRay(ray, 14, true, undefined, GR(0xffff, G_FIXE)), dist = Math.max(.6, h ? h.d + .1 : t ? (t.timeOfImpact ?? t.toi ?? 6) : 8), but = cam.position.clone().addScaledVector(dirV, dist).sub(o), T = borne(but.length() / 8.5, .1, .95);
  const v = { x: but.x / T, y: but.y / T + 4.905 * T, z: but.z / T }; Sons.jouer('lancer'); Tuto.jete();
  if (Net.role === 'invite') { Net.versHote({ t: 'lancer', i: j.id, o: o.toArray(), v: [v.x, v.y, v.z], y: J.yaw }); Net.auSol(j, o, [v.x, v.y, v.z]); return; }
  lacherJouet(j, o, v, J.yaw, 0);
}
function lacherJouet(j, o, v, yaw, q) {
  j.p.copy(o); const b = corps(j, o, new THREE.Quaternion().setFromAxisAngle(HAUT, yaw)); b.enableCcd(true); placer(j); b.setLinvel(v, true); b.setAngvel({ x: Math.random() * 6 - 3, y: 4, z: Math.random() * 6 - 3 }, true); j.lance = { t: 1.5, x: o.x, y: o.y, z: o.z }; j.qui = q;
  if (Net.role) Net.tous({ t: 'lance', i: j.id, q, o: [o.x, o.y, o.z], v: [v.x, v.y, v.z] });
}
function panier(d) { stats.lancers++; stats.loin = Math.max(stats.loin, d); Sauve.carnet.panier = Math.max(Sauve.carnet.panier, Math.round(d * 10) / 10); if (d > 2) dire(`Panier à ${d.toFixed(1).replace('.', ',')} m !`, 1.2); Sons.jouer('panier'); }
function suivreLance(j, dt) {
  j.lance.t -= dt; const c = casiers[j.s]; if (j.casse) { if (j.sa === 0 && Quetes.presCaisse(j.p)) { j.lance = null; Quetes.deposer(j); return; } } else if (c.n < c.dus) { tv.copy(j.p).applyMatrix4(c.e.Mi); if (Math.abs(tv.x - c.cx) < CW / 2 + .08 && tv.y > c.by - .1 && tv.y < c.by + CH + .1 && tv.z < CD + .14 && tv.z > -.2) { const d = Math.hypot(j.p.x - j.lance.x, j.p.z - j.lance.z); if (!j.qui) panier(d); j.lance = null; versCasier(j, c, 0, true, d); return; } }
  if (j.lance.t <= 0) j.lance = null;
}
function pouvoir(i) {
  if (Fin.en) return;
  const P = POUV[i]; if (!niv[i]) return refus(`${P.n} : encore ${seuil(P, 0) - poses} jouets à ranger`); if (recharge[i] > 0) return refus(`${P.n} se recharge`);
  const g = cible && cible.j ? cible.j.s : cible && cible.c ? cible.c.s.i : sel;
  if (i < 2 && g < 0) return refus('Vise un jouet ou un casier');
  if (i === 0) { grelot = 7; grelotG = g; Sons.jouer('grelot'); }
  if (i === 1) { const l = jouets.filter(j => j.s === g && j.etat === 'sol').sort((a, b) => a.p.distanceTo(cam.position) - b.p.distanceTo(cam.position)).slice(0, places() - sac.length); if (!l.length) return refus(sac.length >= places() ? 'La hotte est pleine' : `Plus de ${SORTES[g].pl} par terre`); l.forEach((j, k) => prendre(j, k * .07 + .01)); }
  if (i === 2) { const l = sac.filter(j => j.etat === 'sac' && !j.casse); if (!l.length) return refus(sac.length ? 'Il n’y a que des jouets cassés' : 'La hotte est vide'); l.forEach((j, k) => versCasier(j, casiers[j.s], k * .09)); }
  recharge[i] = P.r[niv[i] - 1]; hudSale = true;
}
function refus(t) { Sons.jouer('refus'); dire(t, 1.3); }
function jaillir(p, n) { const P = eclats.geometry.attributes.position, C = eclats.geometry.attributes.color; for (let i = 0; i < n; i++) { const k = eclats.k = (eclats.k + 1) % eclats.l.length, e = eclats.l[k]; P.setXYZ(k, p.x + (Math.random() - .5) * .8, p.y + (Math.random() - .5) * .3, p.z + (Math.random() - .5) * .3); const c = lin(['#ffd64a', '#ff6b55', '#fff6e0', '#58d08c'][k % 4]); C.setXYZ(k, c.r, c.g, c.b); e.v.set(Math.random() - .5, 1 + Math.random(), Math.random() - .5).multiplyScalar(1.4); e.t = 1.1; } C.needsUpdate = true; }

/* ---------- joueur ---------- */
function bouger(dt) {
  if (Fin.dehors) return Fin.bouger(dt);
  if (geste > 1 && ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].some(t => touches[t])) seLever();
  const T = touches, f = (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0), l = (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0), maj = T.ShiftLeft || T.ShiftRight, n = Math.hypot(f, l) || 1, vit = maj ? regle.court : regle.v;
  if (repli) { const k = 2.6 * souris * dt, m = v => Math.sign(v) * Math.max(0, Math.abs(v) - .16); J.yaw -= m(mouse.x) * k; J.pitch = borne(J.pitch - m(mouse.y) * k, -1.5, 1.5); }
  const s = Math.sin(J.yaw), c = Math.cos(J.yaw), k = Math.min(1, dt * 12); J.vx = (J.vx || 0) + ((-s * f + c * l) / n * vit - (J.vx || 0)) * k; J.vz = (J.vz || 0) + ((-c * f - s * l) / n * vit - (J.vz || 0)) * k;
  let grimpe = false; if (cle === 'petit' && T.Space) for (const e of S[ici].etageres) { tv.copy(J.p).applyMatrix4(e.Mi); if (Math.abs(tv.x) < S[0].W / 2 + .1 && tv.z > CD - .05 && tv.z < CD + .42 && tv.y < S[0].HE + .7) grimpe = true; }
  if (grimpe) J.vy = 1.7; else { if (J.sol && T.Space) { J.vy = regle.saut; J.sol = false; } J.vy = Math.max(-9, J.vy - 9.81 * dt); if (J.sol && J.vy < 0) J.vy = Math.max(J.vy, -1); }
  const bX = (grande ? 2 * LX + EM / 2 : LX) - .1, bZ = (grande ? 2 * LZ + EM / 2 : LZ) - .1; J.c.computeColliderMovement(J.col, { x: J.vx * dt, y: J.vy * dt, z: J.vz * dt }, undefined, J.groupe, q => q.handle !== J.col.handle); const m = J.c.computedMovement(), avant = J.vy; J.sol = J.c.computedGrounded(); if (J.sol && J.vy < 0) J.vy = 0; if (avant > 0 && m.y < avant * dt * .3 && !grimpe) J.vy = 0;
  J.p.x = borne(J.p.x + m.x, -bX, bX); J.p.y = Math.max(regle.ht / 2, J.p.y + m.y); J.p.z = borne(J.p.z + m.z, -bZ, bZ); J.b.setNextKinematicTranslation(J.p); J.vit = Math.hypot(m.x, m.z) / dt;
  if (J.sol && J.vit > .4) { J.bob += J.vit * dt / regle.yeux ** .5; if (J.bob - J.pas > 1.5) { J.pas = J.bob; if (!(cle === 'remontes' && maj)) Sons.jouer('pas'); } }
}
let hudSale = true, dtC = 0, tGarde = 15;
function image(dt) {
  temps += dt; const jeu = etat === 'jeu' || (etat === 'pause' && !!Net.role), fige = etat === 'pause' && !Net.role;   // à plusieurs, la pause d'un joueur n'arrête pas les autres
  if (!fige) {
    dtC = Math.min(.1, dtC + dt); if (!jeu) deverser(dt);
    if (jeu) geler(dt); while (dtC >= 1 / 60) { dtC -= 1 / 60; const h = 1 / 60; if (jeu) { bouger(h); Net.avantPhysique(); } monde.step(); if (jeu && Net.role !== 'invite') for (const j of eveilles) if (!S[j.sa].gel) vieJouet(j, h); }
  }
  vues.forEach((v, i) => { if (v && S[i]) for (const f of S[i].anim) f(temps, dt); });
  if (jeu) {
    if (!Fin.en) chrono += dt; if ((tGarde -= dt) < 0) { tGarde = 15; Sauve.garder(); } cam.position.set(J.p.x, J.p.y - regle.ht / 2 + regle.yeux + (Sauve.reglages.balance ? Math.sin(J.bob * 4.2) * .012 * regle.yeux : 0), J.p.z); cam.rotation.set(J.pitch, J.yaw, 0); camera(dt); Fin.maj(dt); Fin.camera(); Tuto.maj(dt); regard();
    if (cle === 'remontes' && Net.role !== 'invite') { reveilT -= dt; if (reveilT <= 0) { reveilT = 5 + Math.random() * 6; if (eveilles.size < (grande ? 60 : 26)) { if (Math.random() < .3) evasion(); else reveiller(); } } }
    progres(); recharge = recharge.map(r => Math.max(0, r - dt)); grelot = Math.max(0, grelot - dt); cible = recul ? null : viser(); agir(dt);
  } else if (etat === 'titre') Menus.image(dt); else if (etat === 'fin' && Fin.en) { Fin.maj(dt); Fin.camera(); }
  Net.image(dt); Chat.image(dt, jeu, fige); if (!fige) Quetes.image(dt, jeu); Or.image(dt, jeu, fige);
  // jouets
  if (!fige) {
    const actifs = []; monde.forEachActiveRigidBody(b => { if (b.userData) actifs.push(b.userData); });   // seuls les jouets qui bougent coûtent quelque chose
    const mx = (grande ? 2 * LX + EM / 2 : LX) + .4, mz = (grande ? 2 * LZ + EM / 2 : LZ) + .4;
    for (const j of actifs) { if (!j.b) continue; const p = j.b.translation(); if (p.y < -1 || Math.abs(p.x) > mx || Math.abs(p.z) > mz) { const D = S[Math.max(0, j.sa)]; j.b.setTranslation({ x: D.X0, y: 1.5, z: D.Z0 + 1 }, true); j.b.setLinvel({ x: 0, y: 0, z: 0 }, true); } suivre(j); if (j.lance && jeu) suivreLance(j, dt); }
    repos(actifs, dt);
    for (const j of mouv) {
      if (j.etat === 'anim') { const a = j.a; a.t += dt; const u = borne(a.t / a.dur, 0, 1), e = u * u * (3 - 2 * u); if (a.main) a.p1 = main(); j.p.lerpVectors(a.p0, a.p1, e); j.p.y += Math.sin(u * Math.PI) * a.arc; if (a.q1) j.q.copy(a.q0).slerp(a.q1, e); if (u < 1) placer(j, a.main ? 1 - e * .5 : 1); else { mouv.delete(j); if (!a.main) { j.p.copy(a.p1); j.q.copy(a.q1); placer(j); } a.fin(); hudSale = true; } }
      else if (j.etat === 'range' && j.rebond > 0) { j.rebond -= dt; const k = Math.max(0, j.rebond) / .25, e = Math.sin(k * Math.PI * 2) * .22 * k, y = j.p.y; j.p.y -= SORTES[j.s].d.y / 2 * e; placer(j, 1 + e * .5, 1 - e); j.p.y = y; if (!k) mouv.delete(j); }
      else mouv.delete(j);
    }
  }
  let nc = 0; for (const j of eveilles) if (nc < 80) { tv.set(0, SORTES[j.s].d.y / 2 - .01, 0).applyQuaternion(j.q).add(j.p); o3.position.copy(tv); o3.rotation.set(0, temps * (j.eveil.fuite > 0 ? 12 : j.eveil.souffle > 0 ? 1 : 4) + j.n, 0); o3.scale.setScalar(1.25); o3.updateMatrix(); cles.setMatrixAt(nc++, o3.matrix); }
  cles.count = nc; cles.instanceMatrix.needsUpdate = true;
  if (jeu) reperes();
  { const P = eclats.geometry.attributes.position; eclats.l.forEach((e, i) => { if (e.t <= 0) return; e.t -= dt; e.v.y -= 3 * dt; if (e.t <= 0) P.setY(i, -9); else P.setXYZ(i, P.getX(i) + e.v.x * dt, P.getY(i) + e.v.y * dt, P.getZ(i) + e.v.z * dt); }); P.needsUpdate = true; }
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').className = '';
  if (!window.SANS_RENDU) { instances(); lampes(dt); dessiner(); } if (etat === 'jeu') hud();
}
function evasion() { const l = jouets.filter(j => j.etat === 'range' && j.c.n < j.c.dus && j.c.n > 0 && !jouets.some(o => o.etat === 'anim' && o.s === j.s)); if (!l.length) return reveiller(); const j = l[Math.random() * l.length | 0], c = j.c, der = l.filter(o => o.c === c).sort((a, b) => b.p.distanceTo(creneau(c, 0)) - a.p.distanceTo(creneau(c, 0)));
  // c'est le jouet du dernier créneau qui saute, pour ne pas laisser de trou
  const v = creneau(c, c.n - 1), q = der.reduce((a, o) => o.p.distanceTo(v) < a.p.distanceTo(v) ? o : a); c.n--; c.plein--; poses--; mouv.delete(q); q.c = null; const o = V(0, 0, 1).applyAxisAngle(HAUT, c.e.ry), p = q.p.clone().addScaledVector(o, 1.05 - tv.copy(q.p).applyMatrix4(c.e.Mi).z); p.y += .05; q.p.copy(p); corps(q, p, q.q); placer(q); eveille(q); q.qui = null; if (Net.role) Net.tous({ t: 'evade', i: q.id, o: q.p.toArray() }); q.eveil.cap = Math.atan2(o.x, o.z); q.eveil.t = 1.5; Sons.jouer('reveil'); etiquette(c); hudSale = true; dire(`Un jouet s'échappe du casier des ${c.s.pl}`, 1.8); }
function agir(dt) {
  if (!appui) return; tAppui -= dt; if (tAppui > 0) return;
  if (appui === 'prendre' && cible && cible.j) { tAppui = .1; if (!prendre(cible.j)) appui = null; }
  else if (appui === 'reparer' && cible && cible.a) { tAppui = .16; if (!Quetes.apporter()) appui = null; }
  else if (appui === 'ranger' && cible && cible.c) { tAppui = .085; ranger(cible.c); }
}
function clic() { Sons.demarrer(); tAppui = 0; if (!cible || recul) return; if (cible.chat) Chat.caresser(); else if (cible.j) appui = 'prendre'; else if (cible.f) Fin.clic(cible); else if (cible.o || cible.v) Or.clic(cible); else if (!cible.c) Quetes.clic(cible); else if (enSac(cible.c.s.i)) appui = 'ranger'; else if (sac.some(j => j.casse && j.s === cible.c.s.i)) refus('Il est cassé : les lutins de l’atelier vont le réparer'); else if (cible.c.n >= cible.c.dus) refus('Ce casier est plein'); else refus(`Ici, on range les ${cible.c.s.pl}`); }
let ressortMain = null;
function reperes() {
  const j = cible && cible.j; surligne.visible = !!j; if (j) { surligne.geometry = SORTES[j.s].g; surligne.position.copy(j.p); surligne.quaternion.copy(j.q); surligne.scale.setScalar(1.08); } else if (cible && cible.f && !Fin.porte) { const m = cible.f.m; surligne.visible = true; surligne.geometry = m.geometry; surligne.position.copy(m.position); surligne.quaternion.copy(m.quaternion); surligne.scale.setScalar(1.07 * m.scale.x); } else if (cible && cible.h != null) { const m = Quetes.mesh(cible.h); surligne.visible = true; surligne.geometry = m.geometry; surligne.position.copy(m.position); surligne.quaternion.copy(m.quaternion); surligne.scale.setScalar(1.07); } else if (cible && cible.o) { const m = Or.o.m; surligne.visible = true; surligne.geometry = m.geometry; surligne.position.copy(m.position); surligne.quaternion.copy(m.quaternion); surligne.scale.setScalar(1.08); }
  const c = cible && cible.c; cadre.visible = !!c; if (c) { cadre.position.set(c.cx, c.by + CH / 2, CD + .01).applyMatrix4(c.e.M); cadre.rotation.y = c.e.ry; cadre.material.color.set(enSac(c.s.i) ? '#ffd76a' : '#8d7a6a'); }
  let n = 0; if (grelot > 0) { for (const o of jouets) if (o.s === grelotG && o.etat === 'sol' && n < 20) { o3.position.copy(o.p).y += .32 + Math.sin(temps * 5 + n) * .04; o3.quaternion.copy(cam.quaternion); o3.scale.setScalar(1.1); o3.updateMatrix(); etoiles.setMatrixAt(n++, o3.matrix); } }
  for (const p of Tuto.en ? Tuto.reperes() : Quetes.reperes()) if (n < 20) { o3.position.copy(p).y += .45 + Math.sin(temps * 5 + n) * .06; o3.quaternion.copy(cam.quaternion); o3.scale.setScalar(1.6); o3.updateMatrix(); etoiles.setMatrixAt(n++, o3.matrix); }
  etoiles.count = n; etoiles.instanceMatrix.needsUpdate = true;
  const k = sel + (tenu && tenu.casse ? 1000 : 0); if (enMain.s !== k) { enMain.clear(); enMain.s = k; if (sel >= 0) { const m = new THREE.Mesh(SORTES[sel].g, matMain); m.scale.setScalar(.75); m.rotation.y = -.5; enMain.add(m); if (k >= 1000) { ressortMain = ressortMain || new THREE.Mesh(Quetes.geoRessort(), matMain); ressortMain.position.y = SORTES[sel].d.y * .28; ressortMain.scale.setScalar(.8); enMain.add(ressortMain); } } } enMain.position.y = -.3 + Math.sin(J.bob * 4.2 + 1) * .008;
}

/* ---------- affichage ---------- */
function etiquette(c) { const E = c.e, g = E.toile.getContext('2d'), y = c.i * 72, plein = c.plein, fini = plein >= c.dus && c.dus; g.fillStyle = fini ? '#f6bd4b' : '#fff2da'; g.fillRect(0, y, 512, 72); g.fillStyle = '#7d4526'; g.fillRect(0, y, 512, 4); g.fillRect(0, y + 68, 512, 4); g.fillStyle = '#2a1610'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = "700 42px 'Baloo 2',sans-serif"; g.fillText(c.s.pl[0].toUpperCase() + c.s.pl.slice(1), 18, y + 40, 360); g.textAlign = 'right'; g.fillText(`${plein}/${c.dus}`, 494, y + 40); E.tex.needsUpdate = true; }
const mmss = t => `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, '0')}`;
/* le pouvoir Flair : une jauge qui se remplit jusqu'à la prochaine bêtise du chat */
let hFlair = '';
function flair(tout) {
  const q = Chat.jauge(), m = niv[4] ? 0 : Math.max(1, seuil(FLAIR, 0) - poses), e = m ? 'loin' : q < 0 ? 'sage' : q > 100 ? 'la' : q >= 80 ? 'chaud' : '', t = m ? `dans ${m} jouets` : q < 0 ? 'il restera sage' : q > 100 ? 'Bêtise !' : q >= 100 ? 'il guette…' : '', k = e + t + q; if (k === hFlair && !tout) return; hFlair = k;
  const f = $('flair'); f.className = e; f.querySelector('span').textContent = t; f.querySelector('s').style.width = borne(q, 0, 100) + '%';
}
let hCle = '', hSec = -1, hPouv = '';
function hud(tout) {
  const q = cible && (cible.chat ? Chat.texte() : cible.f ? Fin.texte() : cible.o || cible.v ? Or.texte(cible) : !cible.j && !cible.c ? Quetes.texte(cible) : cible.j ? [SORTES[cible.j.s].n, cible.j.casse ? 'Cassé ! À porter aux lutins de l’atelier' : cible.j.eveil ? 'Remonté ! Clic : l’attraper' : grande && SORTES[cible.j.s].salle !== ici ? 'À ranger ailleurs : ' + SALLES[SORTES[cible.j.s].salle].n.toLowerCase() : ''] : [`Casier des ${cible.c.s.pl}`, cible.c.n >= cible.c.dus ? 'Complet' : enSac(cible.c.s.i) ? `Maintiens le clic : en ranger ${enSac(cible.c.s.i)}` : 'Aucun dans la hotte']), k = q ? q.join('|') : ''; if (k !== hCle) { hCle = k; $('quoi').textContent = q ? q[0] : ''; if (q && q[1]) { const s = document.createElement('small'); s.textContent = q[1]; $('quoi').append(s); } $('mire').className = q && (!cible.c || enSac(cible.c.s.i)) ? 'oui' : ''; }
  if (Fin.en) { Fin.compte(); return; }
  const pv = POUV.map((p, i) => niv[i] + (niv[i] ? 'r' + Math.ceil(recharge[i]) : 'x' + poses)).join(); if (pv !== hPouv || tout) { hPouv = pv; $('pouv').innerHTML = POUV.map((p, i) => { const m = niv[i] ? 0 : seuil(p, 0) - poses, r = Math.ceil(recharge[i]); return `<div class="${m <= 0 && !r ? 'ok' : ''}"><kbd>${i + 1}</kbd>${p.n}${m > 0 ? '' : `<i>${p.a.map((_, k) => `<u class="${k < niv[i] ? 'on' : ''}"></u>`).join('')}</i>`}<span>${m > 0 ? `dans ${m} jouets` : r ? `${r} s` : p.d}</span></div>`; }).join(''); }
  flair(tout);
  if ((chrono | 0) !== hSec || hudSale || tout) { hSec = chrono | 0; $('total').innerHTML = `${poses}/${total}<small>${mmss(chrono)}</small>`; }
  if (!hudSale && !tout) return; hudSale = false;
  const ligne = (n, a, t, cl = '') => `<div class="${cl}"><span>${n}</span><span>${a}/${t}</span><u><i style="width:${a / t * 100}%"></i></u></div>`, som = (a, b) => { let n = 0; for (let i = a; i < b; i++) n += casiers[i].plein; return n; };
  $('rayons').innerHTML = [0, 1, 2, 3].map(q => ligne(RAYONS[ici * 4 + q].n, som((ici * 4 + q) * 6, (ici * 4 + q + 1) * 6), regle.n * 6)).join('') + (grande ? S.map((D, i) => i === ici ? '' : ligne(SALLES[i].n, som(i * 24, i * 24 + 24), regle.n * 24, 'autre')).join('') : '') + Quetes.lignes() + Or.ligne();
  // une case par place, vide ou non : deux jouets identiques prennent deux cases
  const np = places(), h = $('hotte'); h.innerHTML = Array.from({ length: np }, (_, i) => `<div class="${!sac[i] ? 'vide' : sac[i] === tenu ? 'sel' : ''}${sac[i] && sac[i].casse ? ' casse' : ''}"></div>`).join(''); h.className = np > 9 ? 'serre' : ''; $('place').className = np > 9 ? 'haut' : ''; sac.forEach((j, i) => { const c = toile(160, 160); c.getContext('2d').drawImage(icones[j.s], 0, 0); h.children[i].append(c); });
  $('place').textContent = `Hotte ${sac.length}/${np}` + (niv[3] < HOTTE.a.length ? ` · ${regle.hotte[niv[3] + 1]} places dans ${Math.max(1, seuil(HOTTE, niv[3]) - poses)} jouets` : '');
}
function dire(t, s) { const m = $('msg'); m.textContent = t; m.className = 'vu'; msgT = s; }
function finir() { const mieux = Sauve.finie(); Fin.bilan(mieux); ecran('fin'); if (document.pointerLockElement) document.exitPointerLock(); }

/* ---------- commandes ---------- */
let echecs = 0;   // la souris refusée trois fois de suite : on n'insiste plus
/* Chrome refuse la souris pendant plus d'une seconde après Échap : on la redemande tout seul, le clic sur « Reprendre » compte encore */
let essaisSouris = 0, minSouris = 0;
function capturer() { repli = false; essaisSouris = echecs ? 1 : 9; clearTimeout(minSouris); minSouris = 0; demanderSouris(); }
function demanderSouris() { const v = $('vue'); if (!v.requestPointerLock) { repli = true; return; } try { const p = v.requestPointerLock(); if (p && p.catch) p.catch(sourisRefusee); } catch (e) { sourisRefusee(); } }
function sourisRefusee() { if (minSouris) return; minSouris = setTimeout(() => { minSouris = 0; if (etat !== 'jeu' || document.pointerLockElement) return; if (--essaisSouris > 0) demanderSouris(); else sansCapture(); }, 250); }
function sansCapture() { if (repli) return; repli = true; if (++echecs === 1 || echecs === 3) dire('Approche la souris des bords pour tourner la tête', 4); }
document.addEventListener('pointerlockerror', sourisRefusee);
document.addEventListener('pointerlockchange', () => { const c = document.pointerLockElement === $('vue'); if (c && etat !== 'jeu') return document.exitPointerLock(); if (capture && !c && etat === 'jeu') pause(); capture = c; if (c) { repli = false; echecs = 0; } });
function pause() { Sauve.garder(); appui = null; for (const t in touches) touches[t] = false; ecran('pause'); if (document.pointerLockElement) document.exitPointerLock(); }
addEventListener('mousemove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; if (etat === 'jeu' && capture) { J.yaw -= e.movementX * .0022 * souris; J.pitch = borne(J.pitch - e.movementY * .0022 * souris, -1.5, 1.5); } });
addEventListener('mousedown', e => { if (etat !== 'jeu') return; if (!capture && !minSouris && echecs < 3 && !window.ESSAI) capturer(); if (e.button === 0) clic(); else if (e.button === 2) lancer(); });
addEventListener('mouseup', e => { if (e.button === 0) appui = null; }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { if (etat !== 'jeu' || !sac.length) return; tenir(sac[(sac.indexOf(tenu) + (e.deltaY > 0 ? 1 : -1) + sac.length) % sac.length]); hudSale = true; }, { passive: true });
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('commandes').hidden) { $('b-cmd-ok').click(); e.preventDefault(); return; } if (e.code === 'Escape' && !$('reglages').hidden) { $('reglages').hidden = true; e.preventDefault(); return; } if (etat === 'pause' && e.code === 'Escape' && !e.repeat) return reprendre(); if (etat !== 'jeu') return; touches[e.code] = true; if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (e.repeat) return; const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (n >= 0) pouvoir(n); if (TOUCHES_GESTES[e.code]) faireGeste(TOUCHES_GESTES[e.code]); if (e.code === 'Escape' || e.code === 'KeyP') pause(); });
addEventListener('keyup', e => { touches[e.code] = false; }); addEventListener('blur', () => { for (const t in touches) touches[t] = false; appui = null; if (etat === 'jeu' && !window.ESSAI) pause(); });
function reprendre() { ecran('jeu'); capturer(); }
$('b-reprendre').onclick = reprendre; const menu = () => { if (Net.role === 'invite') return Net.quitter(); Sauve.garder(); Net.titre(); retourTitre(); }; $('b-menu').onclick = menu; $('b-fin').onclick = menu;
function retourTitre() { Net.autres.forEach(A => { Net.oter(A); A.but = null; if (A.b) { monde.removeRigidBody(A.b); A.b = null; } }); if (grande) entrer(false); repandre('hotte'); ecran('titre'); }
addEventListener('pagehide', () => Sauve.garder()); document.addEventListener('visibilitychange', () => { if (document.hidden) Sauve.garder(); });

/* ---------- réglages ---------- */
function ombres() { S.forEach(D => { D.spot.castShadow = Sauve.reglages.qual !== 'basse'; D.bouge = true; }); }
function appliquer() {
  const R = Sauve.reglages; Sons.volumes(R.son, R.mus); souris = R.sou; cam.fov = R.champ; rendu.setPixelRatio(R.qual === 'basse' ? .75 : Math.min(devicePixelRatio, 1.75)); taille(); ombres(); lents = 0;
}
{ const R = Sauve.reglages, C = { 'v-son': 'son', 'v-mus': 'mus', 'v-sou': 'sou', 'v-champ': 'champ', 'v-qual': 'qual', 'v-bal': 'balance' };
  for (const i in C) { const e = $(i), k = C[i], b = e.type === 'checkbox'; if (b) e.checked = R[k]; else e.value = R[k]; e.addEventListener('input', () => { R[k] = b ? e.checked : e.type === 'range' ? +e.value : e.value; Sauve.regler(); appliquer(); if (k === 'son') { Sons.demarrer(); Sons.jouer('ranger', 4); } }); }
  $('b-param').onclick = $('b-reglages2').onclick = () => { $('reglages').hidden = false; $('v-son').focus(); }; $('b-ok').onclick = () => { $('reglages').hidden = true; }; $('b-cmd').onclick = () => { $('commandes').hidden = false; $('b-cmd-ok').focus(); }; $('b-cmd-ok').onclick = () => { $('commandes').hidden = true; $('b-cmd').focus(); };
  $('b-plein').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }; }
function avancer(part) { if (part >= 1) { Quetes.tout(); Or.oublier(); } for (const j of jouets) { if (poses >= total * part) break; if (j.etat !== 'sol' || (j.casse && part < 1)) continue; j.casse = false; const c = casiers[j.s]; if (c.n >= c.dus) continue; const n = c.n++; libere(j); j.p.copy(creneau(c, n)); j.q.setFromAxisAngle(HAUT, c.e.ry); placer(j); pose(j, c, false, true); } casiers.forEach(etiquette); Sons.niveau(poses / total); }
/* F : mesures ; résolution baissée toute seule si l'ordinateur ne suit pas */
let mesT = 0, mesN = 0, mesP = 0, lents = 0, voirMes = false;
function mesurer(ms, cout) { if (etat !== 'jeu' || document.hidden) { mesT = mesN = mesP = 0; return; } mesT += ms; mesN++; mesP = Math.max(mesP, cout); if (mesT < 1000) return; const ips = 1000 * mesN / mesT, I = rendu.info.render; lents = ips < 48 && Sauve.reglages.qual === 'auto' ? lents + 1 : 0; const pr = rendu.getPixelRatio(); if (lents >= 3 && pr > .75) { lents = 0; rendu.setPixelRatio(Math.max(.75, pr * .85)); taille(); }
  if (voirMes) $('mesure').textContent = `${ips.toFixed(0)} images/s · calcul au pire ${mesP.toFixed(1)} ms · ${(I.triangles / 1000).toFixed(0)} k triangles · ${I.calls} appels · résolution ×${pr.toFixed(2)} · ${total} jouets · pièces vues ${vues.filter(Boolean).length}`; mesT = mesN = mesP = 0; }
addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.repeat && etat === 'jeu') { voirMes = !voirMes; $('mesure').hidden = !voirMes; $('mesure').textContent = 'Mesure…'; } });
window.Atelier = { faireGeste, get geste() { return { geste, recul, capGeste }; }, pas: n => { window.SANS_RENDU = 1; for (let i = 0; i < n; i++) image(1 / 60); window.SANS_RENDU = 0; }, get e() { return { niv, recharge, places: places(), etat, poses, total, sac, jouets, casiers, J, cible, sel, stats, rendu, repli }; }, jouer, avancer, prendre, ranger, lancer, pouvoir, viser, evasion, touches, get S() { return S; }, get vues() { return vues; }, get groupes() { return groupes; }, cam: () => cam, regard, instances, dessiner, lampes, regarder: (x, z, yaw, p = 0, y) => { J.p.set(x, y ?? regle.ht / 2 + .03, z); J.b.setTranslation(J.p, true); J.yaw = yaw; J.pitch = p; } };
