/* L'invite de la maquette « Île en blocs » : la touche à employer, au-dessus de ce avec quoi on peut agir (habitant, coffre, marmite, établi, lit la nuit).
   Elle suit la même cible que la touche F et le bouton jaune : si elle se montre, l'action marche. */
'use strict';
let invite = null, inviteHtml = '';   // invite : { h } un habitant, ou { o } une case ; k : la touche
/* ce que fait le bouton : k = la sorte de bloc, ou un nombre négatif pour un habitant */
const verbe = (k, pret) => VERBES_B[k] ? VERBES_B[k] : aTemple(k) ? VERBES_T()[k] : k < 0 ? enDiscussion(gens) ? 'Métier' : 'Parler' : pret ? 'Prendre' : k === ID.lit ? 'Dormir' : k === ID.etabli ? 'Créer' : k === ID.marmite ? 'Cuisiner' : k === ID.auge ? 'Remplir' : k === ID.panneau ? 'Lire' : 'Ouvrir';
function chercherInvite() {
  if (etat !== 'jeu' || plan || ligne || proie) return null; const f = TACTILE ? 'doigt_tap' : 'f', bon = (c, k) => { const o = c && !c.loin && principal(c); return aOuvrir(o) ? { o, k } : null; };
  if (vue === 'A') return gensSous(innerWidth / 2, innerHeight / 2) ? { h: gens, k: f } : beteSous(innerWidth / 2, innerHeight / 2) ? { b: bete, k: f } : bon(viser(innerWidth / 2, innerHeight / 2), f);
  if (gensDevant()) return { h: gens, k: f }; if (beteDevant()) return { b: bete, k: f }; const d = bon(cibleTape(), f); if (d || TACTILE) return d;
  return gensSous(souris.x, souris.y) ? { h: gens, k: 'souris_right' } : beteSous(souris.x, souris.y) ? { b: bete, k: 'souris_right' } : bon(viserS(), 'souris_right');   // sur ordinateur, ce que montre la souris s'ouvre aussi au clic droit
}
function interagir() { const i = invite; if (!i || etat !== 'jeu') return; if (i.h) { gens = i.h; parler(); } else if (i.b) { bete = i.b; soigner(); } else ouvrir(i.o); }
/* le milieu du dessus d'un meuble, deuxième case comprise */
const HAUTS = { auge: .7, etabli: 1.06, lit: .85, marmite: 1.15, panneau: 1.1 };
function dessusDe({ x, y, z, t }) { const s = B[t].ext && tours.has(idx(x, y, z)) ? suiteDe(t, tours.get(idx(x, y, z)), x, y, z) : [x, y, z], m = marmites.get(idx(x, y, z)); return V((x + s[0]) / 2 + .5, y + (m && m.r ? 1.65 : HAUTS[B[t].cle] || 1), (z + s[2]) / 2 + .5); }
function majInvite() {
  invite = chercherInvite(); const e = $('invite'), i = invite; let h = '';
  if (i && !(i.h && i.h.parle > 0 && !i.h.cause)) { if (i.h) gens = i.h; const m = i.o && marmites.get(idx(i.o.x, i.o.y, i.o.z)); h = `${touche(i.k)}<b>${verbe(i.h ? -1 : i.b ? actionB(i.b) : i.o.t, m && m.r && m.t >= CUISSON)}</b>`; }   // pendant qu'il parle, sa bulle suffit ; après sa réponse, la même touche ouvre sa fiche
  if (h !== inviteHtml) { inviteHtml = h; e.innerHTML = h; e.hidden = !h; } if (!h) return;
  cam.updateMatrixWorld(); const bulle = i.h && !i.h.bulle.hidden && i.h.haut, q = (i.b ? i.b.g.position.clone().setY(i.b.g.position.y + i.b.S.haut + (i.b.signe.visible ? .25 : -.1)) : i.h ? i.h.g.position.clone().setY(i.h.g.position.y + (i.h.etat === 'dort' ? .9 : i.h.pose ? 1.45 : 1.72)) : dessusDe(i.o)).project(cam); if (q.z > 1) { e.style.visibility = 'hidden'; return; } e.style.visibility = '';
  const l = e.offsetWidth / 2 + 8, x = borne(bulle ? bulle.x : (q.x + 1) / 2 * innerWidth, l, innerWidth - l), y = Math.max(bulle ? bulle.y - 6 : (1 - q.y) / 2 * innerHeight - 6, e.offsetHeight + (innerHeight > innerWidth ? 128 : 64)); e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;
}
