/* Les cœurs de la maquette « Île en blocs » : trois au départ, comptés par demi-cœurs.
   On en perd en tombant de haut, sous l'eau sans air, dans la lave ou trop près d'une dynamite ; un plat ou une nuit au lit les rend.
   À zéro, le héros s'évanouit et se réveille à son lit (ou au départ) : rien n'est jamais perdu.
   Un cœur de plus : quatre fragments dans les coffres des lieux secrets, et un au premier festin.
   Chargé avant blocs.js, dont il utilise les fonctions (rien n'est lancé ici). */
'use strict';
const VIE = 6, CHUTE = 5, AIR = 12, FRAGMENTS = 4;   // demi-cœurs au départ ; blocs de chute qui font mal ; secondes d'air ; fragments pour un cœur
let vie = VIE, vieMax = VIE, air = AIR, sauf = 0, evanoui = 0, festin = false, hautV = 0, yAvant = 0, vieVue = ''; const fragments = new Set(), surV = { x: 0, y: -1, z: 0 };   // sauf : secondes sans pouvoir être blessé ; surV : le dernier sol sûr, loin de la lave
const AIDE_COEURS = ' Cœurs : une chute de cinq blocs ou plus, la lave, la dynamite et le manque d’air en font perdre. Une botte de foin ou de l’eau amortit la chute. Les plats en rendent, dormir les rend tous. À zéro, tu te réveilles à ton lit sans rien perdre. Quatre fragments cachés dans les lieux secrets font un cœur de plus, et ton premier festin aussi.';
const demis = n => n % 2 ? `${n > 1 ? (n - 1) / 2 + ' cœur' + (n > 3 ? 's' : '') + ' et demi' : 'un demi-cœur'}` : `${n / 2} cœur${n > 2 ? 's' : ''}`;
const COEUR = 'M12 21C5 15.5 2 12 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 4-3 7.5-10 13z', MOITIE = 'M12 21C5 15.5 2 12 2 8a5.5 5.5 0 0 1 10-3z';
const dessinCoeurs = (n, max = n + n % 2) => Array.from({ length: max / 2 }, (_, i) => `<svg viewBox="0 0 24 24"><path class="vide" d="${COEUR}"/>${n > i * 2 ? `<path d="${n > i * 2 + 1 ? COEUR : MOITIE}"/>` : ''}</svg>`).join('');
function debutVie() { vie = vieMax = VIE; air = AIR; sauf = evanoui = 0; festin = false; fragments.clear(); surV.y = -1; }
/* perdre n demi-cœurs */
function blesser(n, texte) {
  if (sauf > 0 || evanoui || etat !== 'jeu' || n < 1) return false; vie = Math.max(0, vie - n); sauf = 1; secousse = Math.max(secousse, .25); bruitage(160, .22, .7, .6); bruitage(420, .1, .4); vibrer([40, 40, 30]);
  const e = $('mal'); e.classList.remove('va'); void e.offsetWidth; e.classList.add('va'); if (vie) dire(texte, 2.2); else defaillir(); return true;
}
function guerir(n) { const a = vie; vie = Math.min(vieMax, vie + n); if (vie > a) { const e = $('vies'); e.classList.remove('mieux'); void e.offsetWidth; e.classList.add('mieux'); } return vie - a; }
function coeurDePlus(petit) { vieMax += 2; vie = vieMax; banniereCoeur(petit, 'Un cœur de plus !', 2); [523, 659, 784, 1047, 1319].forEach((f, i) => tinter(f, i * .11, .4)); vibrer([20, 50, 20, 50, 60]); }
function banniereCoeur(petit, grand, n) { const e = $('fete'); e.innerHTML = `<span class="coeurs">${dessinCoeurs(n, 2)}</span><span><small>${petit}</small><strong>${grand}</strong></span>`; e.hidden = false; e.classList.remove('va'); void e.offsetWidth; e.classList.add('va'); clearTimeout(feteT); feteT = setTimeout(() => { e.hidden = true; }, 3200); }
/* à l'ouverture d'un coffre de lieu secret, une seule fois */
function fragmentDe(i) {
  if (!tresors.has(i) || fragments.has(i)) return; fragments.add(i); const n = fragments.size; if (n === FRAGMENTS) return coeurDePlus('Les quatre fragments réunis'); banniereCoeur('Tu trouves', `Fragment de cœur ${n} / ${FRAGMENTS}`, 1); [659, 784, 1047].forEach((f, k) => tinter(f, k * .11, .35));
}

/* ---------- les dangers ---------- */
const presLave = (x, y, z) => { for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (let b = -1; b < 1; b++) if (lire(x + a, y + b, z + c) === ID.lave) return true; return false; };
/* à chaque petit pas : la hauteur d'où l'on tombe ; un déplacement d'un coup (lit, départ) ne compte pas */
function suivreChute(dt) {
  if (Math.abs(J.p.y - yAvant) > Math.abs(J.v.y) * dt + 1.1) hautV = J.p.y; yAvant = J.p.y; const x = Math.floor(J.p.x), y = Math.floor(J.p.y + .1), z = Math.floor(J.p.z), eau = J.nage || lire(x, y, z) === 1;
  if (!J.sol && !eau) { hautV = Math.max(hautV, J.p.y); return; } const h = Math.round(hautV - J.p.y); hautV = J.p.y;
  if (J.sol && !eau) { if (h >= CHUTE) { if (lire(x, y - 1, z) === ID.foin) { bruitage(500, .25, .5); eclats(x, y - .3, z, ID.foin, 10, 1); dire('Le foin a amorti la chute', 1.6); } else blesser(h - CHUTE + 1, `Aïe ! ${h} blocs de chute`); } if (!presLave(x, y, z)) { surV.x = J.p.x; surV.y = J.p.y; surV.z = J.p.z; } }
}
function brulerLave() {
  bruitage(200, .5, .5); if (sauf > 0) sauf = 0; blesser(2, 'Aïe, la lave !'); if (evanoui) return; if (surV.y < 0 || heurte(surV.x, surV.y, surV.z)) return renaitre(); J.p.set(surV.x, surV.y, surV.z); J.v.set(0, 0, 0);
}
/* la dynamite : d'autant plus fort qu'on est près */
function souffler(x, y, z) { const d = Math.hypot(J.p.x - x - .5, J.p.y + .8 - y - .5, J.p.z - z - .5); if (d < 4.5) blesser(d < 2 ? 3 : d < 3.2 ? 2 : 1, 'Aïe, trop près de la dynamite !'); }
function defaillir() { evanoui = .001; plan = verrou = ligne = null; oublier(); relacher(); coup = -1; but = null; etat = 'dodo'; $('noir').className = 'on'; }
/* devant son lit s'il existe encore, sinon au départ */
function reveiller() {
  const i = litJoueur, [x, y, z] = i > -1 ? caseG(i) : [0, 0, 0], v = i > -1 && M[i] === ID.lit && [DIR[0], DIR[1], DIR[4], DIR[5]].map(([a, , c]) => [x + a, y, z + c]).find(c => debout(...c)); if (v) { J.p.set(v[0] + .5, v[1] + .0005, v[2] + .5); J.v.set(0, 0, 0); camB.cible.copy(J.p); } else renaitre(); renvoyerEnnemis(); vie = vieMax; air = AIR; sauf = 2; yAvant = hautV = J.p.y; return v;
}
function majVie(dt) {
  if (evanoui) { const a = evanoui; evanoui += dt; if (a < 1.1 && evanoui >= 1.1) { const v = reveiller(); $('noir').className = ''; dire(v ? 'Tu te réveilles près de ton lit. Rien n’est perdu !' : 'Tu te réveilles au départ. Rien n’est perdu !', 3.5); } if (evanoui > 1.7) { evanoui = 0; if (etat === 'dodo') etat = 'jeu'; boutons(); } }
  else if (etat === 'jeu') { sauf = Math.max(0, sauf - dt); if (lire(Math.floor(J.p.x), Math.floor(J.p.y + OEIL - .1), Math.floor(J.p.z)) === 1) { air -= dt; if (air <= 0) { air = 2; if (!blesser(1, 'Remonte, tu manques d’air !')) air = .3; airBas = true; } } else { airBas = false; air = Math.min(AIR, air + dt * 6); } }
  const b = air >= AIR ? 0 : airBas ? 1 : Math.max(1, Math.ceil(air / AIR * 6)), s = `${vie}/${vieMax}/${b}`; if (s === vieVue) return; vieVue = s; const e = $('vies'); e.classList.toggle('bas', vie <= 2); e.setAttribute('aria-label', `${vie / 2} cœurs sur ${vieMax / 2}`.replace('.', ',')); e.innerHTML = `<span>${dessinCoeurs(vie, vieMax)}</span>${b ? `<span class="air">${'<i></i>'.repeat(b)}</span>` : ''}`;
}
let airBas = false;   // plus d'air : la dernière bulle reste affichée
