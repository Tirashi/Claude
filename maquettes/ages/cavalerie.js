// Essai de cavalerie (specs/ages.md) : la monture de outils/ages/cheval.py et les personnages KayKit en selle.
import * as T from '../../lib/three-r188.js';
const $ = i => document.getElementById(i), cv = $('c'), R = new T.WebGLRenderer({ canvas: cv, antialias: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
const L = new T.GLTFLoader(), calme = matchMedia('(prefers-reduced-motion:reduce)').matches, V = (...a) => new T.Vector3(...a);

// --- Modèles
const PERSOS = ['Rogue_Hooded', 'Knight', 'Ranger', 'ToySoldier', 'Barbarian'], CHEVAUX = ['cheval-leger', 'cheval-guerre', 'cheval-caparacon'], G = {}; let fait = 0;
const fichiers = [...PERSOS.map(n => 'p-' + n), ...CHEVAUX, 'gestes-cavalerie', 'armes-cavalerie', 'lance'];
await Promise.all(fichiers.map(async n => { G[n] = await L.loadAsync('modeles/' + n + '.glb'); $('att').textContent = `Chargement ${++fait} / ${fichiers.length}`; G[n].scene.traverse(x => { if (!x.isMesh) return; x.castShadow = x.receiveShadow = true; x.frustumCulled = !x.isSkinnedMesh; [].concat(x.material).forEach(m => { m.metalness = 0; m.roughness = .85; }); }); }));
const armes = {}; [...G['armes-cavalerie'].scene.children].forEach(o => armes[o.name] = o); armes.lance = G.lance.scene;

// --- Couleur du camp : seuls les rouges vifs des textures changent
const teintes = new Map();
function teinter(m, h) {
  if (!m.map) { if (m.name !== 'camp') return m; const n = m.clone(); n.color.setHSL(h / 360, .75, .32); return n; }
  const cle = m.map.uuid + h; if (teintes.has(cle)) return teintes.get(cle);
  const i = m.map.image, c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data, k = new T.Color(), s = {}, E = T.LinearSRGBColorSpace;
  for (let j = 0; j < a.length; j += 4) { k.setRGB(a[j] / 255, a[j + 1] / 255, a[j + 2] / 255, E).getHSL(s, E); if ((s.h < .035 || s.h > .94) && s.s > .5 && s.l < .57 && s.l > .12) { k.setHSL(h / 360, s.s * .85, s.l * .95, E); a[j] = k.r * 255; a[j + 1] = k.g * 255; a[j + 2] = k.b * 255; } }
  x.putImageData(d, 0, 0); const n = m.clone(); n.map = new T.CanvasTexture(c); n.map.flipY = m.map.flipY; n.map.colorSpace = m.map.colorSpace; n.map.generateMipmaps = true; teintes.set(cle, n); return n;
}
function camp(o, h) { o.traverse(x => { if (!x.isMesh) return; x.userData.m ??= x.material; x.material = h === null ? x.userData.m : teinter(x.userData.m, h); }); }

// --- Pose de selle : direction de chaque os (Y local) dans le repère du personnage, z = avant
const JAMBE = { upperleg: [.74, -.50, .45], lowerleg: [.10, -.98, -.17], foot: [.10, -.22, .97] };
const BRAS = { renes: { upperarm: [.30, -.82, .48], lowerarm: [-.38, -.12, .92] }, lance: { upperarm: [.42, -.86, -.28], lowerarm: [-.05, -.10, .99] }, haute: { upperarm: [.50, -.80, .32], lowerarm: [.10, .30, .95] } };
function poser(rig, cotes) { // rend [os, quaternion local] ; rig en pose de repos
  const out = []; rig.updateMatrixWorld(true); const q0 = rig.getWorldQuaternion(new T.Quaternion()).invert();
  for (const [membre, dirs] of cotes) for (const [nom, d] of Object.entries(dirs)) {
    const c = membre, os = rig.getObjectByName(nom + c), s = c === 'l' ? 1 : -1, but = V(d[0] * s, d[1], d[2]).normalize();
    const mq = q0.clone().multiply(os.getWorldQuaternion(new T.Quaternion())), y = V(0, 1, 0).applyQuaternion(mq), n = new T.Quaternion().setFromUnitVectors(y, but).multiply(mq), pq = q0.clone().multiply(os.parent.getWorldQuaternion(new T.Quaternion())).invert();
    os.quaternion.copy(pq.multiply(n)); os.updateMatrixWorld(true); out.push([os, os.quaternion.clone()]);
  }
  return out;
}
// Clips réduits au haut du corps ; sans les bras posés à la main
const clip = n => G['gestes-cavalerie'].animations.find(a => a.name === n), caches = {};
function haut(n, sans) { const k = n + sans; return caches[k] ??= (() => { const c = clip(n).clone(); c.name = k; c.tracks = c.tracks.filter(t => /^(spine|chest|head|upperarm|lowerarm|wrist|hand)/.test(t.name) && !/\.(position|scale)$/.test(t.name) && !(sans && new RegExp('^(upperarm|lowerarm|wrist|hand)' + sans + '\\.').test(t.name))); return c; })(); }

// --- Cavaliers
const TYPES = {
  eclaireur: { nom: 'Éclaireur', p: 'Rogue_Hooded', ch: 'cheval-leger', d: 'sword_1handed', att: ['Melee_1H_Attack_Slice_Diagonal'], garde: 'Idle_A', main: 'l' },
  chevalier: { nom: 'Chevalier', p: 'Knight', ch: 'cheval-caparacon', d: 'lance', g: 'shield_badge_color', att: ['Melee_1H_Attack_Stab'], garde: 'Idle_A', lance: 1 },
  archer: { nom: 'Archère montée', p: 'Ranger', ch: 'cheval-leger', g: 'bow_withString', att: ['Ranged_Bow_Draw', 'Ranged_Bow_Aiming_Idle', 'Ranged_Bow_Release'], garde: 'Idle_A', main: 'r', deux: 1 },
  dragon: { nom: 'Dragon', p: 'ToySoldier', ch: 'cheval-guerre', d: 'ToySoldier_Rifle', att: ['Ranged_2H_Aiming', 'Ranged_2H_Shoot'], garde: 'Idle_A', main: 'l', deux: 1 } };
const attache = (c, os, a) => { if (!a) return null; const w = armes[a].clone(); w.position.set(0, 0, 0); if (/^sword/.test(a)) w.rotation.y = Math.PI; if (/^bow/.test(a)) w.rotation.z = Math.PI; c.getObjectByName(os).add(w); return w; };
class Cavalier {
  constructor(type) {
    const t = this.t = TYPES[type], h = this.h = T.clone(G[t.ch].scene), c = this.c = T.clone(G['p-' + t.p].scene); this.o = new T.Group(); this.o.add(h);
    const hanche = c.getObjectByName('hips'); for (const s of 'lr') { c.getObjectByName('lowerleg' + s).position.y = .31; c.getObjectByName('foot' + s).position.y = .30; } this.jambes = poser(c, [['l', JAMBE], ['r', JAMBE]]); this.renes = t.main ? poser(c, [[t.main, BRAS.renes]]) : []; this.arme = attache(c, 'handslotr', t.d); attache(c, 'handslotl', t.g);
    if (t.lance) { this.bas = poser(c, [['r', BRAS.lance]]); this.levee = poser(c, [['r', BRAS.haute]]); }
    this.spine = c.getObjectByName('spine'); this.avant = [this.spine, ...this.renes.map(x => x[0])].map(o => [o, o.quaternion.clone()]); this.siege = V(0, .19, -.12); c.position.copy(this.siege); h.getObjectByName('corps').add(c); hanche.position.set(0, .406, 0);
    this.mh = new T.AnimationMixer(h); this.mc = new T.AnimationMixer(c); this.ah = {}; this.ac = {}; this.decal = Math.random(); this.k = 0;
  }
  jouer(m, act, nom, cl, fondu, boucle = true) { let a = act[nom]; if (!a) { a = act[nom] = m.clipAction(cl); } if (act.en === a && boucle) return a; a.reset(); a.setLoop(boucle ? T.LoopRepeat : T.LoopOnce); a.clampWhenFinished = !boucle; if (act.en && act.en !== a) act.en.crossFadeTo(a.play(), fondu); else a.play(); act.en = a; return a; }
  geste(g, sync) { // allure du cheval et haut du corps
    this.g = g; const t = this.t, al = { attente: 'Attente', pas: 'Pas', galop: 'Galop', attaque: 'Attente', charge: 'Galop', cabre: 'Cabre', chute: 'Chute' }[g], A = this.jouer(this.mh, this.ah, al, G[t.ch].animations.find(a => a.name === al), .25, g !== 'chute');
    if (g !== 'chute' && sync !== false) A.time = this.decal * A.getClip().duration * (g === 'cabre' ? .12 : 1); this.combat = g === 'attaque' || g === 'charge'; this.i = 0; this.suite();
  }
  suite() { const t = this.t, sans = t.lance ? 'r' : this.combat && t.deux ? '' : t.main; this.sans = sans; const n = this.combat && !t.lance ? t.att[this.i % t.att.length] : t.garde, seul = this.combat && !t.lance; this.fin = seul ? (n.includes('Aiming') ? .7 : clip(n).duration) : 1e9; this.jouer(this.mc, this.ac, n + sans, haut(n, sans), .15, !seul); this.te = 0; if (seul && /Shoot$|Release/.test(n)) this.tir = n.includes('Shoot') ? .06 : .12; }
  maj(dt) {
    for (const [o, q] of this.avant) o.quaternion.copy(q); // le mixeur n'écrit que ce qui change : sans cela, nos retouches s'accumulent
    this.mh.update(dt); this.mc.update(dt); this.te += dt; if (this.te > this.fin) { this.i++; this.suite(); }
    if (this.tir !== undefined && this.te > this.tir) { this.tir = undefined; tirer(this); }
    for (const [o, q] of this.avant) q.copy(o.quaternion);
    for (const [o, q] of this.jambes) o.quaternion.copy(q); if (this.sans === this.t.main) for (const [o, q] of this.renes) o.quaternion.copy(q);
    const vite = this.g === 'galop' || this.g === 'charge'; this.k += ((vite ? 1 : 0) - this.k) * Math.min(1, dt * 6); this.spine.rotateX(.24 * this.k + (this.g === 'cabre' ? .3 : 0));
    if (this.t.lance) { const b = this.combat ? 1 : 0; this.l = (this.l ?? b) + (b - (this.l ?? b)) * Math.min(1, dt * 7); const pique = this.g === 'attaque' ? Math.max(0, Math.sin((this.te * 1.4 + this.decal) * 6.28)) ** 3 : 0; this.bas.forEach(([o, q], i) => o.quaternion.copy(this.levee[i][1]).slerp(q, this.l * (1 - pique * .8)));
      const w = this.arme; w.parent.updateWorldMatrix(true, false); const c = this.c; Q.copy(c.getWorldQuaternion(Q2)); w.parent.getWorldQuaternion(Q2).invert(); D3.set(-.34, .93, .12).lerp(D4, this.l).normalize(); w.quaternion.setFromUnitVectors(Z1, D3).premultiply(Q).premultiply(Q2); }
  }
}
const Q = new T.Quaternion(), Q2 = new T.Quaternion(), D3 = V(), D4 = V(.05, -.07, 1), Z1 = V(0, 0, 1);
class Fantassin { constructor(p, d, g, att, nom) { this.nom = nom; this.att = att; this.o = this.c = T.clone(G['p-' + p].scene); attache(this.c, 'handslotr', d); attache(this.c, 'handslotl', g); this.mc = new T.AnimationMixer(this.c); this.ac = {}; }
  geste(g) { const n = { attente: 'Idle_A', cabre: 'Idle_A', pas: 'Walking_A', galop: 'Running_A', charge: 'Running_A', attaque: this.att, chute: 'Death_A' }[g]; Cavalier.prototype.jouer.call(this, this.mc, this.ac, n, clip(n), .2, g !== 'chute'); }
  maj(dt) { this.mc.update(dt); } }

// --- Décor : une prairie qui défile sous les sabots
const S = new T.Scene(); S.background = new T.Color(0xb9dcea); S.fog = new T.Fog(0xb9dcea, 45, 120);
S.add(new T.HemisphereLight(0xe9f4ff, 0x8d9a6a, 2.1)); const soleil = new T.DirectionalLight(0xfff0d6, 2.9); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -.0005; soleil.shadow.normalBias = .03; S.add(soleil, soleil.target);
const sol = new T.Mesh(new T.CircleGeometry(150, 40), new T.MeshStandardMaterial({ color: 0x8fb35c, roughness: 1 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; S.add(sol);
const NB = 900, touffes = new T.InstancedMesh(new T.ConeGeometry(.09, .34, 4), new T.MeshStandardMaterial({ color: 0x74994a, roughness: 1 }), NB), terre = new T.InstancedMesh(new T.CircleGeometry(.6, 7).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xa3bf6a, roughness: 1 }), 160), LZ = 80, hasard = n => Array.from({ length: n }, () => [(Math.random() - .5) * 70, Math.random() * LZ, .6 + Math.random()]), PT = hasard(NB), PP = hasard(160), MM = new T.Matrix4(); touffes.frustumCulled = terre.frustumCulled = false; terre.receiveShadow = true; S.add(touffes, terre); let avance = 0;
function defiler() { PT.forEach(([x, z, s], i) => touffes.setMatrixAt(i, MM.makeScale(s, s, s).setPosition(x, .1 * s, LZ / 2 - (z + avance) % LZ))); PP.forEach(([x, z, s], i) => terre.setMatrixAt(i, MM.makeScale(s, 1, s).setPosition(x, .012, LZ / 2 - (z + avance) % LZ))); touffes.instanceMatrix.needsUpdate = terre.instanceMatrix.needsUpdate = true; }

// --- Poussière, fumée et flèches
const bouffees = [], fleches = [], gB = new T.IcosahedronGeometry(1, 0), mP = new T.MeshLambertMaterial({ color: 0xd8cfa4, transparent: true, opacity: .4 }), mF = new T.MeshLambertMaterial({ color: 0xf6f3ec, transparent: true, opacity: .85 }), mE = new T.MeshBasicMaterial({ color: 0xffd35a }), gFl = new T.CylinderGeometry(.018, .018, .9, 5).rotateX(Math.PI / 2), mFl = new T.MeshLambertMaterial({ color: 0x7a4a2c });
function bouffee(p, v, m, r, vie) { if (bouffees.length > 160) return; const b = new T.Mesh(gB, m); b.position.copy(p); S.add(b); bouffees.push({ b, v, r, t: 0, vie }); }
const P1 = V();
function tirer(c) { c.o.updateMatrixWorld(true); if (c.t.p === 'Ranger') { const f = new T.Mesh(gFl, mFl); c.c.getObjectByName('handslotl').getWorldPosition(f.position); S.add(f); fleches.push({ f, t: 0, v: 26 }); }
  else { c.arme.localToWorld(P1.copy(c.bouche ??= bout(c.arme))); bouffee(P1.clone(), V(0, 0, 1), mE, .2, .07); for (let i = 0; i < 5; i++) bouffee(P1.clone().add(V((Math.random() - .5) * .15, 0, i * .12)), V((Math.random() - .5) * .5, .5, 1.6 - i * .2), mF, .13 + i * .03, .8); } }
function bout(a) { const b = new T.Box3(), i = a.matrixWorld.clone().invert(); a.traverse(x => { if (x.isMesh) { x.geometry.computeBoundingBox(); b.union(x.geometry.boundingBox.clone().applyMatrix4(i.clone().multiply(x.matrixWorld))); } }); const c = b.getCenter(V()), t = b.getSize(V()), ax = ['x', 'y', 'z'].sort((p, q) => t[q] - t[p])[0]; const A = c.clone(), B = c.clone(); A[ax] = b.min[ax]; B[ax] = b.max[ax]; return a.localToWorld(A.clone()).z > a.localToWorld(B.clone()).z ? A : B; }
function effets(dt, vit) { for (let i = bouffees.length; i--;) { const e = bouffees[i]; e.t += dt / e.vie; if (e.t >= 1) { S.remove(e.b); bouffees.splice(i, 1); continue; } e.b.position.addScaledVector(e.v, dt); e.b.position.z -= vit * dt; e.b.scale.setScalar(e.r * (e.b.material === mE ? 1 : Math.sin(Math.PI * (.25 + .75 * e.t)) * 1.3)); }
  for (let i = fleches.length; i--;) { const e = fleches[i]; e.t += dt; e.f.position.z += e.v * dt; e.f.position.y -= e.t * 4 * dt; e.f.rotation.x = e.t * .15; if (e.t > 1.2) { S.remove(e.f); fleches.splice(i, 1); } } }

// --- Groupes
const cavaliers = Object.keys(TYPES).map((k, i) => { const c = new Cavalier(k); c.o.position.set(-6 + i * 3.1, 0, 0); return c; }), pietons = [['Barbarian', 0, 0, 'Melee_1H_Attack_Chop', 'Guerrier'], ['Knight', 'halberd', 0, 'Melee_2H_Attack_Stab', 'Hallebardier'], ['ToySoldier', 'ToySoldier_Rifle', 0, 'Ranged_2H_Shoot', 'Fusilier']].map((a, i) => { const f = new Fantassin(...a); f.o.position.set(5.9 + i * 1.6, 0, .5); return f; });
pietons[0].c.getObjectByName('handslotr').add(armes.sword_1handed.clone()); pietons[0].c.getObjectByName('handslotr').children.at(-1).rotation.y = Math.PI; pietons[0].c.getObjectByName('handslotr').children.at(-1).position.set(0, 0, 0);
const parade = new T.Group(); parade.add(...cavaliers.map(c => c.o), ...pietons.map(f => f.o)); S.add(parade); let escadron = null, E40 = [];
function creerEscadron() { escadron = new T.Group(); const O = ['chevalier', 'chevalier', 'eclaireur', 'dragon', 'archer']; for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) { const c = new Cavalier(O[r]); c.o.position.set((i - 3.5) * 2.7 + (r % 2) * .8, 0, 9 - r * 4.6 + (Math.random() - .5)); E40.push(c); escadron.add(c.o); } S.add(escadron); }

// --- Caméra et boutons
const cam = new T.PerspectiveCamera(34, 1, .1, 300), vue = { c: V(0, 1.6, 0), a: .6, h: .28, r: 21 }, but = { c: V(0, 1.6, 0), a: .6, h: .28, r: 21 }; let mode = 'groupe', geste = 'galop', teinte = null, suivi = null; const VIT = { pas: 1.9, galop: 9, charge: 10.5 }; let vit = 0;
const actifs = () => mode === 'escadron' ? E40 : suivi ? [suivi] : [...cavaliers, ...pietons], large = () => Math.max(1, 1.5 / cam.aspect);
function agir(g) { geste = g; actifs().forEach(c => c.geste(g)); marquer(); }
function voir(m) { mode = m; if (m === 'escadron' && !escadron) { creerEscadron(); if (teinte !== null) camp(escadron, teinte); } if (escadron) escadron.visible = m === 'escadron'; parade.visible = m !== 'escadron'; suivi = TYPES[m] ? cavaliers[Object.keys(TYPES).indexOf(m)] : null;
  parade.children.forEach(o => o.visible = !suivi || o === suivi.o);
  if (suivi) { but.c.copy(suivi.o.position).setY(1.75); but.a = .75; but.h = .16; but.r = 9 * Math.min(large(), 1.5); } else if (m === 'escadron') { but.c.set(0, 0, 0); but.a = .5; but.h = .72; but.r = 44 * Math.min(large(), 1.7); } else { but.c.set(1.7, 1.05, 0); but.a = .5; but.h = .17; but.r = 18 * large(); }
  const q = m === 'escadron' ? 21 : 13; Object.assign(soleil.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 80 }); soleil.shadow.camera.updateProjectionMatrix(); soleil.position.set(12, 26, 14); agir(geste); }
const groupe = (id, L_, f) => L_.forEach(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.dataset.k = k; b.onclick = () => f(k); $(id).append(b); });
groupe('gestes', [['attente', 'Attente'], ['pas', 'Pas'], ['galop', 'Galop'], ['charge', 'Charge'], ['attaque', 'Attaque'], ['cabre', 'Cabré'], ['chute', 'Chute']], agir);
groupe('vues', [['groupe', 'Ensemble'], ...Object.entries(TYPES).map(([k, t]) => [k, t.nom]), ['escadron', 'Escadron']], voir);
groupe('camps', [['rouge', 'Rouge'], ['bleu', 'Bleu'], ['vert', 'Vert']], k => { teinte = { rouge: null, bleu: 215, vert: 135 }[k]; camp(parade, teinte); if (escadron) camp(escadron, teinte); marquer(); });
function marquer() { const e = { gestes: geste, vues: mode, camps: teinte === null ? 'rouge' : teinte === 215 ? 'bleu' : 'vert' }; for (const i in e) for (const b of $(i).querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.k === e[i]); }
const noms = [...cavaliers.map(c => [c.t.nom, c.o, 4.35]), ...pietons.map(f => [f.nom, f.o, 2.9])].map(([n, o, y]) => { const x = document.createElement('span'); x.textContent = n; $('noms').append(x); return { x, o, y }; });
function taille() { const w = cv.clientWidth, h = cv.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
const D = new Map(); let ecart = 0; cv.onpointerdown = e => { D.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = e => { D.delete(e.pointerId); ecart = 0; };
cv.onpointermove = e => { const a = D.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; D.set(e.pointerId, [e.clientX, e.clientY]); if (D.size > 1) { const [p, q] = [...D.values()], n = Math.hypot(p[0] - q[0], p[1] - q[1]); if (ecart) zoom(ecart / n); ecart = n; } else { but.a -= dx * .006; but.h = Math.min(1.45, Math.max(.03, but.h + dy * .005)); } };
const zoom = k => but.r = Math.min(80, Math.max(3.5, but.r * k)); cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
let t0 = performance.now(), nI = 0, tI = t0; const v = V();
function boucle(t) { const brut = Math.max(0, t - t0), dt = Math.min(.05, brut / 1000) * (calme ? .35 : 1); t0 = t; pas(dt); R.render(S, cam); nI++; if (t - tI > 1000) { $('ips').hidden = mode !== 'escadron'; $('ips').textContent = `${Math.round(nI * 1000 / (t - tI))} images / s · 40 cavaliers`; nI = 0; tI = t; } requestAnimationFrame(boucle); }
function pas(dt) { vit += ((VIT[geste] || 0) - vit) * Math.min(1, dt * 5); avance += vit * dt; defiler(); for (const c of actifs()) { c.maj(dt); if (vit > 5 && c.h && Math.random() < dt * 5) bouffee(v.copy(c.o.position).add(V((Math.random() - .5) * .8, .1, -1)).clone(), V((Math.random() - .5) * .6, .7, 0), mP, .16 + Math.random() * .12, .7); } effets(dt, vit);
  const k = 1 - Math.exp(-dt * 6); vue.c.lerp(but.c, k); for (const q of ['a', 'h', 'r']) vue[q] += (but[q] - vue[q]) * k; cam.position.set(Math.sin(vue.a) * Math.cos(vue.h), Math.sin(vue.h), Math.cos(vue.a) * Math.cos(vue.h)).multiplyScalar(vue.r).add(vue.c); cam.position.y = Math.max(.25, cam.position.y); cam.lookAt(vue.c);
  const w = cv.clientWidth, h = cv.clientHeight; for (const { x, o, y } of noms) { v.copy(o.position).setY(y).project(cam); const on = mode === 'groupe' && w > 700 && geste !== 'chute' && Math.abs(v.x) < 1 && Math.abs(v.y) < 1; x.style.display = on ? '' : 'none'; if (on) x.style.transform = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px) translate(-50%,-50%)`; } }
new ResizeObserver(taille).observe($('scene')); taille(); voir('groupe'); Object.assign(vue, { a: but.a, h: but.h, r: but.r }); vue.c.copy(but.c); $('att').remove(); window.cavalerie = { agir, voir, pas, rendre: () => R.render(S, cam), but, vue, cavaliers, S, R }; requestAnimationFrame(boucle);
