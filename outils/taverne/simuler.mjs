// Équilibrage de la taverne : des robots tiennent la taverne 5 jours. node outils/taverne/simuler.mjs [parties]
import { partie, TRAVAUX, MEUBLES, ING } from '../../maquettes/taverne/regles.js';
const N = +process.argv[2] || 12, al = s => () => (s = (s * 16807) % 2147483647) / 2147483647, moy = L => (L.reduce((a, b) => a + b, 0) / L.length);
const PLANS = { économe: [], salle: ['table', 'deco', 'grande', 'aile', 'grande', 'grande'], auberge: ['parcelle', 'chambre', 'table', 'chambre', 'aile', 'chambre'], cuisine: ['marmite', 'table', 'four', 'deco', 'grande'] };
for (const [qui, n, lent] of [['un débutant', 1, 2.2], ['seul', 1, .5], ['à deux', 2, .5]]) for (const nom in PLANS) {
  const R = [];
  for (let k = 0; k < N; k++) {
    const J = partie(al(99 + k * 71), ['a', 'b', 'c'].slice(0, n)); J.joueurs.forEach(j => j.bot = true); const plan = [...PLANS[nom]], S = [];
    for (let d = 0; d < 5; d++) {
      J.potager.forEach((p, i) => { if (p.quoi && p.reste <= 0) J.ordre(0, 'p:' + i); }); for (let t = 0; t < 12; t += .05) J.pas(.05); J.potager.forEach((p, i) => J.plante(i, 'carotte'));
      const cible = { cidre: 6 + J.rep * 2, carotte: 6 + J.rep * 1.5, viande: J.jour > 1 ? 4 + J.rep : 0, pate: J.four ? 4 : 0, tomate: J.four ? 4 : 0 }; for (const i in cible) while (J.stock[i] < cible[i] && J.achete(i));
      while (plan.length) { const q = plan[0]; if (TRAVAUX[q] ? J.or > TRAVAUX[q].prix + 6 && J.travaux(q) : J.or > MEUBLES[q].prix + 6 && (p => p && J.pose(q, ...p))(J.placeLibre(q))) plan.shift(); else break; }
      J.ouvrir(); let g = 0; while (J.phase === 'soir' && g++ < 9000) { const av = J.joueurs.map(j => j.pense); J.pas(.05); J.joueurs.forEach((j, i) => { if (j.pense > av[i]) j.pense = lent * .5; }); J.ev.length = 0; } if (J.phase === 'soir') throw 'soirée sans fin ' + JSON.stringify(J.clients.map(c => [c.etat, c.x, c.z]));
      S.push([J.bilan.servis, J.bilan.partis]); J.lendemain();
    } R.push({ S, or: J.or, rep: J.rep, l: J.lits().length, reste: plan.length });
  }
  console.log((qui + ' / ' + nom).padEnd(24), 'servis-perdus', [0, 1, 2, 3, 4].map(d => moy(R.map(r => r.S[d][0])).toFixed(0) + '-' + moy(R.map(r => r.S[d][1])).toFixed(0)).join(' '), '| or', moy(R.map(r => r.or)).toFixed(0), 'étoiles', moy(R.map(r => r.rep)).toFixed(1), 'achats restants', moy(R.map(r => r.reste)).toFixed(1));
}
