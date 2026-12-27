// Équilibrage de la taverne : des robots tiennent la taverne 5 jours. node outils/taverne/simuler.mjs [parties] [calme|anime]
import { partie, TRAVAUX, MEUBLES, ING } from '../../taverne/regles.js';
const N = +process.argv[2] || 12, al = s => () => (s = (s * 16807) % 2147483647) / 2147483647, moy = L => (L.reduce((a, b) => a + b, 0) / L.length);
const PLANS = { économe: [], salle: ['table', 'deco', 'grande', 'aile', 'grande', 'grande'], auberge: ['parcelle', 'chambre', 'table', 'chambre', 'aile', 'chambre'], cuisine: ['marmite', 'table', 'four', 'deco', 'grande'] };
for (const [qui, n, lent] of [['un débutant', 1, 2.2], ['seul', 1, .5], ['à deux', 2, .5], ['à quatre', 4, .5]]) for (const nom in PLANS) {
  const R = [];
  for (let k = 0; k < N; k++) {
    const J = partie(al(99 + k * 71), process.argv[3] || 'anime'); for (let i = 0; i < n; i++) J.entre(i, 'r' + i, 'farmer-a', true); const plan = [...PLANS[nom]], S = [];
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
// des joueurs humains qui suivent la flèche ne doivent jamais se bloquer ; et une partie décrite puis remise en place reste la même
const pareil = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < .011 : a && b && typeof a === 'object' && typeof b === 'object' ? Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => pareil(a[k], b[k])) : a === b;   // à un arrondi près
for (const n of [1, 2, 3, 4]) { const J = partie(al(7 + n)); for (let i = 0; i < n; i++) J.entre(i, 'h' + i, 'farmer-a'); let t = 0; const S = []; for (let d = 0; d < 3; d++) { for (const k of ['cidre', 'carotte']) while (J.stock[k] < 12 && J.fais(0, 'achete', [k, 1])); for (let i = 0; i < n; i++) J.fais(i, 'pret'); if (J.phase !== 'soir') throw 'la taverne n’ouvre pas'; let g = 0; while (J.phase === 'soir' && g++ < 9000) { J.pas(.05); J.ev.length = 0; if (g % 8 === 0) for (const j of J.joueurs) if (!j.file.length && j.faire <= 0) { const id = J.conseil(j.i); if (id) J.fais(j.i, 'ordre', [id]); } if (g % 300 === 0) { const K = partie(al(3)); K.lireFond(JSON.parse(JSON.stringify(J.fond()))); K.lireVite(JSON.parse(JSON.stringify(J.vite()))); for (const f of ['fond', 'vite']) for (const k in J[f]()) if (!pareil(K[f]()[k], J[f]()[k])) throw `état mal transmis : ${k} ${JSON.stringify(J[f]()[k]).slice(0, 400)} devient ${JSON.stringify(K[f]()[k]).slice(0, 400)}`; } } S.push(J.bilan.servis + '-' + J.bilan.partis); if (J.phase === 'soir') throw 'soirée bloquée'; if (J.bilan.servis < 4) throw 'joueurs bloqués à ' + n; for (let i = 0; i < n; i++) J.fais(i, 'pret'); } console.log(`${n} humain(s) qui suivent la flèche : servis-perdus`, S.join(' ')); }
