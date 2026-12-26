// Équilibrage de la maquette : un robot joue des nuits entières. node outils/derniers-feux/simuler.mjs [parties]
import { partie, foret, rayon, DONS, NUIT } from '../../maquettes/derniers-feux/regles.js';
const N = +process.argv[2] || 24, al = s => () => (s = (s * 16807) % 2147483647) / 2147483647, hyp = Math.hypot;
const STYLES = { rien: () => [0, 0], frileux: { seuil: 32, max: 1, fuite: 0, reflexe: 12 }, moyen: { seuil: 60, max: 2, fuite: .35, reflexe: 7 }, bon: { seuil: 72, max: 4, fuite: .3, brasier: 1, reflexe: 3 } };
for (const nom in STYLES) {
  const S = STYLES[nom], F = {}, T = []; let morts = 0, bois = 0, br = 0;
  for (let i = 0; i < N; i++) {
    const a = al(1234 + i * 77), J = partie(foret(al(5)), a); let q = 60, but = null;
    while (!J.fini) {
      const h = J.h; let v = [0, 0];
      if (S.seuil) {
        const pres = J.sq.filter(s => s.ne <= 0).map(s => [hyp(s.x - h.x, s.z - h.z), s]).sort((x, y) => x[0] - y[0])[0], loin = hyp(h.x, h.z), vers = (x, z) => { const d = hyp(x - h.x, z - h.z) || 1; return [(x - h.x) / d, (z - h.z) / d]; }, bs = J.buches.map(b => [hyp(b.x - h.x, b.z - h.z) + .5 * hyp(b.x, b.z), b]).sort((x, y) => x[0] - y[0])[0];
        const rentre = h.bois >= Math.min(S.max, J.maxBois()) || (h.torche < S.fuite && loin > 5) || (h.bois && J.feu < 25);
        if (rentre) v = vers(0, 0); else if (J.feu < S.seuil && bs && h.torche > S.fuite) v = vers(bs[1].x, bs[1].z); else { const c = J.sq.filter(s => s.ne <= 0 && J.clair(s.x, s.z)).map(s => [hyp(s.x, s.z), s]).sort((x, y) => x[0] - y[0])[0]; v = c ? vers(c[1].x, c[1].z) : loin > 2.6 ? vers(0, 0) : [0, 0]; }
        if (h.bois && pres && pres[0] < 1.6 && J.clair(pres[1].x, pres[1].z) && loin > 4 && nom === 'bon') J.lache();
        if (S.brasier && J.feu > 45 && J.sq.filter(s => hyp(s.x, s.z) < 11).length >= 5 && J.peutBrasier()) { J.brasier(); br++; }
        // contourne les troncs
        v = [v[0] + Math.sin(J.t * 3) * .25, v[1] + Math.cos(J.t * 2.3) * .25];
      }
      if (S.seuil && !J.h.bois) { const c = J.cible(); if (c && J.clair(c.x, c.z) && (c.att = (c.att || 0) + 1) > S.reflexe) J.attaque(); }
      J.pas(1 / 30, ...v); if (J.t > q && !J.fini) { q += 60; J.donne(J.offre()[0]); }
    }
    F[J.fini] = (F[J.fini] || 0) + 1; T.push(J.t); morts += J.morts; bois += J.portees;
  }
  T.sort((x, y) => x - y); console.log(nom.padEnd(8), 'aube', Math.round(100 * (F.aube || 0) / N) + ' %', JSON.stringify(F), 'durée médiane', Math.round(T[N >> 1]) + ' s', 'squelettes', (morts / N).toFixed(0), 'bûches', (bois / N).toFixed(0), 'brasiers', (br / N).toFixed(1));
}
