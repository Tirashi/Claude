// Une unité à l'écran, quelle que soit sa classe : soldat à pied, cavalier ou engin (specs/ages.md). Même langage pour tous : pose(), attaquer(), maj().
import * as T from '../../lib/three-r188.js';
import { G, armes, clip, camp, Fantassin, Cavalier, LANCE } from './unites.js';
import { CLASSES } from './classes.js';
const V = (...a) => new T.Vector3(...a), Q = new T.Quaternion(), Q2 = new T.Quaternion(), HAUT = V(0, 1, 0);
const boite = o => { const b = new T.Box3(); o.updateMatrixWorld(true); const i = o.matrixWorld.clone().invert(); o.traverse(x => { if (x.isMesh) { x.geometry.computeBoundingBox(); b.union(x.geometry.boundingBox.clone().applyMatrix4(i.clone().multiply(x.matrixWorld))); } }); return b; };

class Pied extends Fantassin {
  constructor(k) { const k_ = CLASSES[k]; super(k_.p, k_.d, k_.g, k_.att[0], k_.nom); this.cl = k_; this.corps = this.o; this.o = new T.Group(); this.o.add(this.corps); this.file = [];
    if (k_.proj === 'caillou') { const w = this.arme; w.scale.setScalar(1.5); w.position.set(0, 0, -.1); this.armes[0].p0.copy(w.position); }
    // Arme dans le dos pendant l'escalade : le long du torse, en travers
    this.dos = this.armes.map(a => { const t = boite(a.w).getSize(V()), ax = ['x', 'y', 'z'].sort((p, q) => t[q] - t[p])[0], bouclier = /shield/i.test(a.w.name); return { q: bouclier ? new T.Quaternion().setFromAxisAngle(HAUT, Math.PI) : new T.Quaternion().setFromAxisAngle(V(0, 0, 1), .5).multiply(new T.Quaternion().setFromUnitVectors(V(ax === 'x' ? 1 : 0, ax === 'y' ? 1 : 0, ax === 'z' ? 1 : 0), HAUT)), z: bouclier ? -.62 : -.5, main: a.w.parent, e: a.w.scale.x }; });
    this.pose('repos'); }
  jeu(n, boucle, fondu = .18) { return Cavalier.prototype.jouer.call(this, this.mc, this.ac, n, clip(n), fondu, boucle); }
  pose(p) { if (this.p === p) return; if (this.p === 'grimpe' || p === 'grimpe') this.ranger(p === 'grimpe'); this.p = p; this.file = []; const t = this.cl.tenu;
    this.jeu({ repos: 'Idle_A', marche: 'Walking_A', course: 'Running_A', grimpe: 'Crawling', chute: 'Jump_Idle', mort: 'Death_A', combat: this.cl.vise || 'Idle_A', joie: 'Cheering' }[p], p !== 'mort');
    if (t && (p === 'repos' || p === 'marche' || p === 'course')) this.tenir(t, 'repos'); else this.tenir({}, null); this.corps.rotation.x = p === 'grimpe' ? -Math.PI / 2 : 0; this.corps.position.y = p === 'grimpe' ? 1 : 0; if (this.cl.proj === 'caillou') this.arme.visible = true; }
  attaquer(coup) { this.p = 'attaque'; this.tenir({}, null); this.file = [...this.cl.att]; this.coup = coup; this.suite(); }
  suite() { const n = this.file.shift(); if (!n) { this.te = undefined; this.pose(this.cl.vise ? 'combat' : 'repos'); return; } const a = this.jeu(n, false, .1); this.te = 0; this.fin = clip(n).duration * .97; this.quand = this.file.length ? 1e9 : this.cl.coup ?? this.fin * .45; if (this.cl.proj === 'caillou') this.arme.visible = true; return a; }
  ranger(dos) { const poitrine = this.c.getObjectByName('chest'); this.armes.forEach((a, i) => { const d = this.dos[i]; if (dos) { poitrine.add(a.w); a.w.quaternion.copy(d.q); a.w.position.set(0, .25, d.z); boite(a.w).getCenter(a.centre ??= V()); a.w.position.sub(a.centre.clone().multiplyScalar(d.e).applyQuaternion(d.q)); } else { d.main.add(a.w); a.w.quaternion.copy(a.q0); a.w.position.copy(a.p0); } a.p = 0; }); this.aDos = dos; }
  maj(dt) { if (this.te !== undefined && this.p === 'attaque') { this.te += dt; if (this.te >= this.quand) { this.quand = 1e9; if (this.cl.proj === 'caillou') this.arme.visible = false; this.coup?.(this); } if (this.te >= this.fin) this.suite(); }
    this.rendre(); this.mc.update(dt); if (this.aDos) { const L = this.armes; this.armes = []; this.retoucher(dt); this.armes = L; } else this.retoucher(dt); }
  bouche(v) { return (this.armes[0]?.w || this.c).getWorldPosition(v); }
}
class Monte extends Cavalier { constructor(k) { super(CLASSES[k].cheval); this.cl = CLASSES[k]; this.pose('repos'); }
  pose(p) { if (this.p === p) return; this.p = p; this.geste({ repos: 'attente', marche: 'pas', course: 'galop', combat: 'attente', charge: 'charge', mort: 'chute', joie: 'cabre' }[p] || 'attente'); }
  attaquer(coup) { this.coup = coup; if (this.p !== 'attaque') { this.p = 'attaque'; this.geste('attaque'); } this.boucleCoup = false; this.coupT = 0; this.ta = this.cl.por ? 1e9 : this.t.lance ? LANCE.touche : .35; }
  maj(dt) { super.maj(dt); if (this.ta !== undefined && (this.ta -= dt) <= 0) { this.ta = undefined; this.coup?.(this); } }
  bouche(v) { return (this.armes[0]?.w || this.c).getWorldPosition(v); } }
Cavalier.tirer = c => c.coup?.(c);
class Engin { constructor(k) { this.cl = CLASSES[k]; this.o = new T.Group(); const g = this.g = new T.Group(), e = this.cl.engin; this.o.add(g); this.t = 9; this.roues = [];
    const P = (n, y = 0, z = 0) => { const m = armes[n].clone(); m.position.set(0, y, z); g.add(m); return m; };
    if (e === 'catapulte') { P('catapulte_corps'); this.roues = [P('catapulte_avant', .1204, .2832), P('catapulte_arriere', .1204, -.2833)]; this.bras = P('catapulte_bras', .3984); g.scale.setScalar(5); }
    else if (e === 'canon') { P('cannon_blue_accent'); g.scale.setScalar(4); }
    else { const c = G.castle.scene.children.find(o => o.name === 'siege-' + { belier: 'ram', trebuchet: 'trebuchet' }[e]).clone(); c.rotation.y = -Math.PI / 2; c.position.set(0, 0, 0); g.add(c); g.scale.setScalar(2.65); this.corps = c; } }
  pose(p) { this.p = p; } attaquer(coup) { this.coup = coup; this.t = 0; this.fait = false; }
  maj(dt) { this.t += dt; const t = this.t; if (this.p === 'course' || this.p === 'marche') for (const r of this.roues) r.rotation.x += dt * 4; if (this.p === 'mort') { this.g.rotation.z += (.5 - this.g.rotation.z) * dt * 3; this.g.position.y -= dt * .5; return; }
    if (this.bras) this.bras.rotation.x = t < .18 ? t / .18 * 1.25 : 1.25 * Math.max(0, 1 - (t - .5) / 2.2) ** 1.5 * (t < .5 ? 0 : 1) + (t < .5 ? 1.25 : 0);
    if (this.cl.engin === 'belier') this.g.position.z = t < .5 ? -t * 1.6 : t < .65 ? -.8 + (t - .5) * 9 : Math.max(0, .55 - (t - .65) * .8);
    if (this.cl.engin === 'canon') this.g.position.z = t < .1 ? -t * 9 : Math.min(0, -.9 + (t - .1) * .7);
    if (!this.fait && t > (this.cl.engin === 'belier' ? .62 : .16)) { this.fait = true; this.coup?.(this); } }
  bouche(v) { return this.o.getWorldPosition(v).add(V(0, 3.4, 0)); } }
export const creer = k => CLASSES[k].engin ? new Engin(k) : CLASSES[k].cheval ? new Monte(k) : new Pied(k);
// Couleurs : bleu pour le joueur, rouge en face. Les modèles déjà bleus gardent leur bleu.
export function colorer(o, k, bleu) { const c = CLASSES[k], natifBleu = c.p === 'Ranger' || c.p === 'Paladin_with_Helmet' || c.p === 'Druid' || c.p === 'Cleric' || c.cheval === 'archer' || (c.engin && c.engin !== 'belier' && c.engin !== 'trebuchet'); if (bleu) { if (!natifBleu) camp(o, 215); } else if (natifBleu || c.engin) camp(o, 0, true); }
