// Un paysan à l'écran (specs/ages.md) : jambes et haut du corps animés à part, outil en main, charge portée devant lui.
import * as T from '../../lib/three-r188.js';
import { G, armes, gestes } from './unites.js';
import { prendre } from './equipement.js';
const cache = {}, partie = (n, h) => cache[n + h] ??= (() => { const c = gestes[n].clone(); c.name = n + h; c.tracks = c.tracks.filter(t => /^(spine|chest|head|upperarm|lowerarm|wrist|hand)/.test(t.name) === !!h && !/\.scale$/.test(t.name)); return c; })();
const uni = c => new T.MeshStandardMaterial({ color: c, roughness: .85, flatShading: true }), BOIS = uni(0x9a5b3c), METAL = uni(0x8f9aa3), PAIN = uni(0xc98a45);
const maille = (g, m, x = 0, y = 0, z = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; return o; };
function pioche() { const g = new T.Group(); g.add(maille(new T.CylinderGeometry(.045, .05, 1.35, 6), BOIS, 0, .35)); for (const s of [-1, 1]) g.add(maille(new T.ConeGeometry(.085, .55, 4), METAL, s * .27, .93, 0, -s * 1.85)); g.add(maille(new T.BoxGeometry(.2, .16, .16), METAL, 0, .98)); return g; }
function scie() { const g = new T.Group(); g.add(maille(new T.BoxGeometry(.16, .26, .07), BOIS)); const l = maille(new T.BoxGeometry(.2, 1, .025), METAL, 0, .6); g.add(l); g.rotation.x = Math.PI; return g; }
export function panierPain() { const g = new T.Group(); g.add(armes.Food_Basket_A_Empty.clone()); for (const [x, y, z, r] of [[-.15, .5, .1, .3], [.14, .52, -.1, -.4], [0, .62, .05, 1.2]]) { const p = new T.Mesh(new T.CapsuleGeometry(.13, .3, 3, 7).rotateZ(Math.PI / 2), PAIN); p.position.set(x, y, z); p.rotation.y = r; p.castShadow = true; g.add(p); } return g; }
// Charge portée : [fabrique, échelle, hauteur, rotation]
const pris = (n, e, y, r = 0) => [() => armes[n].clone(), e, y, r];
export const CHARGES = { rondin: pris('Wood_Log_A', .62, 1, Math.PI / 2), planches: pris('Wood_Planks_Stack_Small', .6, .95, Math.PI / 2), ble: pris('haybale', 2.5, .95), farine: pris('Food_Flour', .95, .85), pain: [panierPain, .85, .85, 0], baies: pris('Food_Basket_A_Berries', .8, .85), pierre: pris('Stone_Brick', 1.05, .95, Math.PI / 2), or: pris('Gold_Nugget_Large', 1.3, 1.15) };
const OUTILS = { hache: () => prendre(armes.axe_1handed.clone(), 'axe_1handed'), pioche, fourche: () => armes.pitchfork.clone(), marteau: () => { const o = armes.hammer_A.clone(); o.scale.setScalar(.62); return o; }, scie };
// Travail : [geste, outil]
export const TRAVAUX = { bois: ['Chopping', 'hache'], mine: ['Pickaxing', 'pioche'], ferme: ['Digging', 'fourche'], baies: ['PickUp', null], batir: ['Hammering', 'marteau'], scier: ['Sawing', 'scie'], moudre: ['Working_A', null] };
export class Paysan {
  constructor(femme) { this.o = T.clone(G[femme ? 'p-Farmer_B' : 'p-Farmer_A'].scene); this.m = new T.AnimationMixer(this.o); this.a = {}; this.main = this.o.getObjectByName('handslotr'); this.devant = new T.Group(); this.o.add(this.devant); this.outils = {}; this.jeu('Idle_A'); this.m.update(Math.random() * 2); }
  // haut : geste des bras s'il diffère de celui des jambes
  jeu(bas, hautDuCorps = bas, vite = 1) { const cle = bas + '|' + hautDuCorps; if (this.cle === cle) return; this.cle = cle; for (const [h, n] of [[0, bas], [1, hautDuCorps]]) { const k = n + h, a = this.a[k] ??= this.m.clipAction(partie(n, h)), v = this['en' + h]; if (v === a) continue; a.reset().setEffectiveTimeScale(vite).setEffectiveWeight(1).play(); if (v) { v.crossFadeTo(a, .18); } this['en' + h] = a; } }
  tenir(n) { if (this.outil === n) return; if (this.outil) this.main.remove(this.outils[this.outil]); this.outil = n; if (n) this.main.add(this.outils[n] ??= OUTILS[n]()); }
  porter(c) { if (this.charge === c) return; this.charge = c; this.devant.clear(); if (!c) return; const [f, e, y, r] = CHARGES[c], o = f(); o.scale.setScalar(e); o.position.set(0, y, .62); o.rotation.y = r; this.devant.add(o); }
  marcher() { this.tenir(null); this.jeu('Walking_A', this.charge ? 'Holding_A' : 'Walking_A', 1.25); }
  attendre() { this.tenir(null); this.jeu('Idle_A', this.charge ? 'Holding_A' : 'Idle_A'); }
  travailler(k) { this.tenir(TRAVAUX[k][1]); this.jeu(TRAVAUX[k][0]); }
  maj(dt) { this.m.update(dt); } }
