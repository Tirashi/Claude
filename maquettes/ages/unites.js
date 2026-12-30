// Personnages, cavaliers et armes KayKit animés (specs/ages.md) : partagé par l'essai de cavalerie et la maquette des remparts.
import * as T from '../../lib/three-r188.js';
import { prendre, TENUES, BRAS } from './equipement.js';
const L = new T.GLTFLoader(), V = (...a) => new T.Vector3(...a);

// --- Modèles : G = fichiers chargés, armes = toutes les pièces des fichiers d'armes, gestes = clips par nom
export const G = {}, armes = {}, gestes = {};
export async function charger(fichiers, avance) { let fait = 0;
  await Promise.all(fichiers.map(async n => { G[n] = await L.loadAsync('modeles/' + n + '.glb'); avance?.(++fait, fichiers.length); G[n].scene.traverse(x => { if (!x.isMesh) return; x.castShadow = x.receiveShadow = true; x.frustumCulled = !x.isSkinnedMesh; [].concat(x.material).forEach(m => { m.metalness = 0; m.roughness = .85; }); }); }));
  for (const n of fichiers) { if (/^(armes|remparts)/.test(n)) for (const o of [...G[n].scene.children]) armes[o.name] = o; if (n === 'lance') armes.lance = G.lance.scene; if (/^gestes/.test(n)) for (const a of G[n].animations) gestes[a.name] = a; } }

// --- Couleur du camp : seuls les rouges vifs des textures changent (ou les bleus, avec « bleu »)
const teintes = new Map();
function teinter(m, h, bleu) {
  if (!m.map) { if (m.name !== 'camp') return m; const n = m.clone(); n.color.setHSL(h / 360, .75, .32); return n; }
  const cle = m.map.uuid + h + (bleu ? 'b' : ''); if (teintes.has(cle)) return teintes.get(cle);
  const i = m.map.image, c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data, k = new T.Color(), s = {}, E = T.LinearSRGBColorSpace;
  for (let j = 0; j < a.length; j += 4) { k.setRGB(a[j] / 255, a[j + 1] / 255, a[j + 2] / 255, E).getHSL(s, E); if ((bleu ? s.h > .5 && s.h < .72 : s.h < .035 || s.h > .94) && s.s > (bleu ? .35 : .5) && (s.l < (bleu ? .68 : .57) || !bleu && s.l < .72 && s.s > .7 && (s.h > .96 || s.h < .012)) && s.l > .12) { k.setHSL(h / 360, s.s * .85, s.l * .95, E); a[j] = k.r * 255; a[j + 1] = k.g * 255; a[j + 2] = k.b * 255; } }
  x.putImageData(d, 0, 0); const n = m.clone(); n.map = new T.CanvasTexture(c); n.map.flipY = m.map.flipY; n.map.colorSpace = m.map.colorSpace; n.map.generateMipmaps = true; teintes.set(cle, n); return n;
}
export function camp(o, h, bleu = false) { o.traverse(x => { if (!x.isMesh) return; x.userData.m ??= x.material; x.material = h === null ? x.userData.m : teinter(x.userData.m, h, bleu); }); }

// --- Pose de selle : direction de chaque os (Y local) dans le repère du personnage, z = avant
const JAMBE = { upperleg: [.74, -.50, .45], lowerleg: [.10, -.98, -.17], foot: [.10, -.22, .97] };
function poser(rig, cotes) { // rend [os, quaternion local] ; rig en pose de repos
  const out = []; rig.updateMatrixWorld(true); const q0 = rig.getWorldQuaternion(new T.Quaternion()).invert();
  for (const [membre, dirs] of cotes) for (const [nom, d] of Object.entries(dirs)) {
    const c = membre, os = rig.getObjectByName(nom + c), s = c === 'l' ? 1 : -1, but = V(d[0] * s, d[1], d[2]).normalize();
    const mq = q0.clone().multiply(os.getWorldQuaternion(new T.Quaternion())), y = V(0, 1, 0).applyQuaternion(mq), n = new T.Quaternion().setFromUnitVectors(y, but).multiply(mq), pq = q0.clone().multiply(os.parent.getWorldQuaternion(new T.Quaternion())).invert();
    os.quaternion.copy(pq.multiply(n)); os.updateMatrixWorld(true); out.push([os, os.quaternion.clone()]);
  }
  return out;
}
// Clips réduits au haut du corps
export const clip = n => gestes[n];
const caches = {};
export const haut = n => caches[n] ??= (() => { const c = clip(n).clone(); c.name = n + ' haut'; c.tracks = c.tracks.filter(t => /^(spine|chest|head|upperarm|lowerarm|wrist|hand)/.test(t.name) && !/\.(position|scale)$/.test(t.name));
  const h = clip(n).tracks.find(t => t.name === 'hips.quaternion'), s = c.tracks.find(t => t.name === 'spine.quaternion'); // le bassin est tenu par la selle : sa rotation passe dans le buste
  if (h && s) { const N = Math.max(2, Math.ceil(c.duration * 30) + 1), ih = h.createInterpolant(), is = s.createInterpolant(), te = [], va = [], q = new T.Quaternion(), r = new T.Quaternion(); for (let i = 0; i < N; i++) { const x = c.duration * i / (N - 1); q.fromArray(ih.evaluate(x)).multiply(r.fromArray(is.evaluate(x))); te.push(x); va.push(q.x, q.y, q.z, q.w); } c.tracks[c.tracks.indexOf(s)] = new T.QuaternionKeyframeTrack('spine.quaternion', te, va); }
  return c; })();
// Bras et armes tenus à la main, mêlés aux gestes. Le mixeur n'écrit que ce qui change : on lui rend sa valeur avant chaque image.
export class Porteur {
  porter(c, p) { this.c = c; this.poses = {}; this.membres = {}; this.armes = [];
    const os = ['upperarm', 'lowerarm']; for (const s of 'lr') { const L_ = os.map(o => c.getObjectByName(o + s)), rep = L_.map(o => o.quaternion.clone()); this.poses[s] = {}; for (const n in BRAS) { this.poses[s][n] = poser(c, [[s, BRAS[n]]]).map(x => x[1]); L_.forEach((o, i) => o.quaternion.copy(rep[i])); } c.updateMatrixWorld(true); this.membres[s] = { os: L_, p: 0, q: rep.map(q => q.clone()) }; }
    this.spine = c.getObjectByName('spine'); this.avant = [this.spine, ...this.membres.l.os, ...this.membres.r.os].map(o => [o, o.quaternion.clone()]);
    for (const [s, a] of [['r', p.d], ['l', p.g]]) if (a) { const w = prendre(armes[a].clone(), a); c.getObjectByName('handslot' + s).add(w); this.armes.push({ w, t: TENUES[a] || {}, q0: w.quaternion.clone(), p0: w.position.clone(), p: 0, q: new T.Quaternion(), o: V() }); if (s === 'r') this.arme = w; } }
  tenir(bras, tenue) { this.bras = bras; this.tenue = tenue; } // { l: pose, r: pose }, 'repos' | 'charge' | null = selon le geste
  rendre() { for (const [o, q] of this.avant) o.quaternion.copy(q); }
  retoucher(dt, pique = 0) { for (const [o, q] of this.avant) q.copy(o.quaternion); const k = 1 - Math.exp(-dt * 9);
    for (const s of 'lr') { const m = this.membres[s], n = this.bras[s]; if (n) this.poses[s][n].forEach((q, i) => m.p < .02 ? m.q[i].copy(q) : m.q[i].slerp(q, k)); m.p += ((n ? 1 : 0) - m.p) * k; m.os.forEach((o, i) => { Q.copy(m.q[i]); if (pique && s === 'r') Q.slerp(this.poses.r[pique > 0 ? 'pointe' : 'arme'][i], Math.abs(pique)); o.quaternion.slerp(Q, m.p); }); }
    for (const a of this.armes) { const t = a.t[this.tenue] || (this.tenue && a.t.repos && !a.t.charge ? a.t.repos : null); if (t) { if (a.p < .02) { a.q.copy(t[0]); a.o.copy(t[1]); } else { a.q.slerp(t[0], k); a.o.lerp(t[1], k); } } a.p += ((t ? 1 : 0) - a.p) * k; if (a.p < .01) { a.w.quaternion.copy(a.q0); a.w.position.copy(a.p0); continue; }
      a.w.parent.updateWorldMatrix(true, false); this.c.getWorldQuaternion(Q); a.w.parent.getWorldQuaternion(Q2).invert(); Q2.multiply(Q).multiply(a.q); a.w.quaternion.copy(a.q0).slerp(Q2, a.p); P2.copy(a.o); if (pique && a.w === this.arme) { P2.z += pique * .62; Q2.multiply(Q.setFromAxisAngle(X, .16 * Math.min(1, 1 - Math.abs(1 - pique) * .6))); } P2.applyQuaternion(Q2); a.w.position.copy(a.p0).lerp(P2, a.p); } }
}
const X = V(1, 0, 0), Q = new T.Quaternion(), Q2 = new T.Quaternion(), P2 = V();

// --- Coup de lance : -1 = bras ramené derrière, 1 = lance jetée en avant. Le cheval et le buste suivent, une traînée marque la pointe.
export const LANCE = { touche: .46, duree: 1.3 };
const doux = x => x * x * (3 - 2 * x), COUP = [[0, 0], [.34, -1], [.46, 1], [.66, 1], [1.15, 0]];
function coupLance(t) { if (t <= 0) return 0; for (let i = 1; i < COUP.length; i++) if (t < COUP[i][0]) { const [a, x] = COUP[i - 1], [b, y] = COUP[i]; return x + (y - x) * doux((t - a) / (b - a)); } return 0; }
const gTr = new T.CylinderGeometry(.03, .17, 1, 8, 1, true).rotateX(Math.PI / 2).translate(0, 0, -.5);

// --- Cavaliers
export const TYPES = { // repos et combat : bras posés à la main ; un bras absent suit le geste
  eclaireur: { nom: 'Éclaireur', p: 'Rogue_Hooded', ch: 'cheval-leger', d: 'sword_1handed', att: ['Melee_1H_Attack_Slice_Diagonal'], repos: { l: 'renes' }, combat: { l: 'renes' } },
  chevalier: { nom: 'Chevalier', p: 'Knight', ch: 'cheval-caparacon', d: 'lance', g: 'shield_badge_color', lance: 1, repos: { l: 'bouclier', r: 'porte' }, combat: { l: 'bouclier', r: 'lance' } },
  archer: { nom: 'Archère montée', p: 'Ranger', ch: 'cheval-leger', g: 'bow_withString', att: ['Ranged_Bow_Draw', 'Ranged_Bow_Aiming_Idle', 'Ranged_Bow_Release'], repos: { r: 'renes', l: 'arc' }, combat: {} },
  dragon: { nom: 'Dragon', p: 'ToySoldier', ch: 'cheval-guerre', d: 'ToySoldier_Rifle', att: ['Ranged_2H_Aiming', 'Ranged_2H_Shoot'], repos: { l: 'renes', r: 'porte' }, combat: {} } };
export class Cavalier extends Porteur {
  constructor(type) {
    super(); const t = this.t = TYPES[type], h = this.h = T.clone(G[t.ch].scene), c = T.clone(G['p-' + t.p].scene); this.o = new T.Group(); this.o.add(h);
    const hanche = c.getObjectByName('hips'); for (const s of 'lr') { c.getObjectByName('lowerleg' + s).position.y = .31; c.getObjectByName('foot' + s).position.y = .30; } this.porter(c, t); this.jambes = poser(c, [['l', JAMBE], ['r', JAMBE]]); this.siege = V(0, .19, -.12); c.position.copy(this.siege); h.getObjectByName('corps').add(c); hanche.position.set(0, .406, 0);
    this.mh = new T.AnimationMixer(h); this.mc = new T.AnimationMixer(c); this.ah = {}; this.ac = {}; this.decal = Math.random(); this.k = 0; this.pique = 0; this.coupT = 9;
    if (t.lance) { const b = new T.Box3().setFromObject(armes.lance); this.trainee = new T.Mesh(gTr, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); this.trainee.position.z = b.max.z; this.trainee.visible = false; this.arme.add(this.trainee); }
  }
  jouer(m, act, nom, cl, fondu, boucle = true) { let a = act[nom]; if (!a) { a = act[nom] = m.clipAction(cl); } if (act.en === a && boucle) return a; a.reset(); a.setLoop(boucle ? T.LoopRepeat : T.LoopOnce); a.clampWhenFinished = !boucle; if (act.en && act.en !== a) act.en.crossFadeTo(a.play(), fondu); else a.play(); act.en = a; return a; }
  geste(g, sync) { // allure du cheval et haut du corps
    this.g = g; const t = this.t, al = { attente: 'Attente', pas: 'Pas', galop: 'Galop', attaque: 'Attente', charge: 'Galop', cabre: 'Cabre', chute: 'Chute' }[g], A = this.jouer(this.mh, this.ah, al, G[t.ch].animations.find(a => a.name === al), .25, g !== 'chute');
    if (g !== 'chute' && sync !== false) A.time = this.decal * A.getClip().duration * (g === 'cabre' ? .12 : 1); this.boucleCoup = true; if (g === 'attaque') this.coupT = -this.decal; this.combat = g === 'attaque' || g === 'charge'; this.i = 0; this.suite();
  }
  suite() { const t = this.t, seul = this.combat && !t.lance, n = seul ? t.att[this.i % t.att.length] : 'Idle_A'; this.tenir(this.combat ? t.combat : t.repos, this.combat ? (t.lance ? 'charge' : null) : 'repos');
    this.fin = seul ? (n.includes('Aiming') ? .7 : clip(n).duration) : 1e9; this.jouer(this.mc, this.ac, n, haut(n), .15, !seul); this.te = 0; if (seul && /Shoot$|Release/.test(n)) this.tir = n.includes('Shoot') ? .06 : .12; }
  maj(dt) {
    this.rendre(); this.mh.update(dt); this.mc.update(dt); this.te += dt; if (this.te > this.fin) { this.i++; this.suite(); }
    for (const [o, q] of this.jambes) o.quaternion.copy(q);
    if (this.t.lance) { this.coupT += dt; if (this.g !== 'attaque') this.coupT = 9; else if (this.boucleCoup && this.coupT > LANCE.duree + .25) this.coupT = 0; const p0 = this.pique, but = coupLance(this.coupT); this.pique += (but - p0) * (1 - Math.exp(-dt * 45)); if (Math.abs(this.pique) < .002) this.pique = 0; const v = Math.max(0, (this.pique - p0) / Math.max(dt, .001)); this.lueur = Math.max((this.lueur || 0) - dt * 5, Math.min(1, v / 9)); this.trainee.visible = this.lueur > .02; this.trainee.material.opacity = this.lueur * .75; this.trainee.scale.set(1, 1, 1.9);
      this.h.position.z = this.pique > 0 ? this.pique * .55 : this.pique * .3; this.h.rotation.x = this.pique < 0 ? this.pique * .1 : this.pique * .045; }
    this.retoucher(dt, this.pique);
    const vite = this.g === 'galop' || this.g === 'charge'; this.k += ((vite ? 1 : 0) - this.k) * Math.min(1, dt * 6); this.spine.rotateX(.24 * this.k + (this.g === 'cabre' ? .3 : 0) + (this.pique > 0 ? .34 : .2) * this.pique); if (this.pique) this.spine.rotateY(.55 * this.pique);
    if (this.tir !== undefined && this.te > this.tir) { this.tir = undefined; Cavalier.tirer?.(this); }
  }
}
export class Fantassin extends Porteur { constructor(p, d, g, att, nom, long) { super(); this.nom = nom; this.att = att; this.long = long; this.o = T.clone(G['p-' + p].scene); this.porter(this.o, { d, g }); this.mc = new T.AnimationMixer(this.c); this.ac = {}; this.tenir({}, null); }
  geste(g) { const n = { attente: 'Idle_A', cabre: 'Idle_A', pas: 'Walking_A', galop: 'Running_A', charge: 'Running_A', attaque: this.att, chute: 'Death_A' }[g]; Cavalier.prototype.jouer.call(this, this.mc, this.ac, n, clip(n), .2, g !== 'chute');
    if (this.long && g !== 'attaque' && g !== 'chute') g === 'charge' ? this.tenir({ l: 'appui', r: 'hanche' }, 'charge') : this.tenir({ r: 'porte' }, 'repos'); else this.tenir({}, null); }
  maj(dt) { this.rendre(); this.mc.update(dt); this.retoucher(dt); } }
