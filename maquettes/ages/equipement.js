// Prise en main des armes KayKit (specs/ages.md) : partagé par la vitrine et l'essai de cavalerie. Vérifier avec outils/ages/planche*.cjs.
// Repère de la main (handslot) : gestes d'épée, Y = devant, -X = haut ; gestes de tir à deux mains, X = devant, Y = haut. Z = dehors dans les deux cas.
import * as T from '../../lib/three-r188.js';
const base = (x, y, z) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)), v = (x, y, z) => new T.Vector3(x, y, z).normalize();
const FUSIL = base(v(0, 0, -1), v(0, 1, 0), v(1, 0, 0)), Y = new T.Quaternion().setFromAxisAngle(v(0, 1, 0), Math.PI), ZZ = new T.Quaternion().setFromAxisAngle(v(0, 0, 1), Math.PI);
export function prendre(w, nom) {
  w.position.set(0, 0, 0); w.quaternion.identity();
  if (/^(axe|sword|halberd)/.test(nom)) w.quaternion.copy(Y);            // tranchant vers l'ennemi
  else if (/^bow/.test(nom)) w.quaternion.copy(ZZ);                      // corde vers l'archer
  else if (/Rifle|crossbow/.test(nom)) w.quaternion.copy(FUSIL);         // canon devant, hausse en haut (gestes de tir seulement)
  else if (/Trumpet/.test(nom)) w.quaternion.copy(Y);                    // pavillon devant
  else if (/shield/i.test(nom)) w.position.z = .2;                       // la poignée dans la main, le bouclier dehors
  return w;
}
// Tenues dans le repère du corps (x = gauche, y = haut, z = devant) : [orientation, décalage le long de l'arme]
const vers = d => new T.Quaternion().setFromUnitVectors(v(0, 0, 1), v(...d)), O = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), penche = (q, x, z) => new T.Quaternion().setFromEuler(new T.Euler(x, 0, z)).multiply(q);
export const TENUES = {
  lance: { repos: [vers([-.12, .98, .12]), O()], charge: [vers([-.03, .06, 1]), O()] },
  halberd: { repos: [penche(base(v(0, 0, -1), v(0, 1, 0), v(1, 0, 0)), .06, .06), O(0, .2, 0)], charge: [base(v(0, 1, 0), v(0, 0, 1), v(1, 0, 0)), O(0, .1, 0)] },
  ToySoldier_Rifle: { repos: [penche(base(v(-1, 0, 0), v(0, 0, 1), v(0, 1, 0)), .02, .16), O()], charge: [new T.Quaternion(), O()] },
  crossbow_2handed: { repos: [penche(base(v(-1, 0, 0), v(0, 0, 1), v(0, 1, 0)), .02, .16), O()] },
  spear_A: { repos: [penche(new T.Quaternion(), .05, .07), O(0, .2, 0)] }, druid_staff: { repos: [penche(new T.Quaternion(), .04, .06), O(0, .1, 0)] }, pitchfork: { repos: [penche(new T.Quaternion(), .05, .08), O(0, .1, 0)] },
  bow_withString: { repos: [penche(base(v(0, 0, 1), v(1, 0, 0), v(0, 1, 0)), .25, -.12), O()] },
  shield_badge_color: { repos: [base(v(.5, 0, -.87), v(0, 1, 0), v(.87, 0, .5)), O(0, 0, .2)] },
};
// Bras posés à la main : direction de chaque os, x vers l'extérieur du corps
export const BRAS = {
  renes: { upperarm: [.30, -.82, .48], lowerarm: [-.38, -.12, .92] }, porte: { upperarm: [.76, -.60, .24], lowerarm: [.58, .02, .81] },
  lance: { upperarm: [.80, -.55, -.22], lowerarm: [.16, -.22, .96] }, pointe: { upperarm: [.42, -.24, .88], lowerarm: [.02, -.10, 1] }, arme: { upperarm: [.62, -.30, -.72], lowerarm: [.20, -.34, .92] },
  bouclier: { upperarm: [.72, -.66, .20], lowerarm: [.30, .10, .95] }, arc: { upperarm: [.66, -.70, .28], lowerarm: [.40, -.25, .88] },
  hanche: { upperarm: [.55, -.72, -.42], lowerarm: [.05, -.12, .99] }, appui: { upperarm: [-.05, -.62, .78], lowerarm: [-.62, .12, .78] } };
