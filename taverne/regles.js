/* La taverne : les règles, sans affichage ni réseau (elles tournent aussi sous Node : outils/taverne/simuler.mjs).
   Ici : le matin (aménager, acheter, cultiver), les jours qui passent, la sauvegarde. La soirée à la première personne est dans soir.js.
   - Tout ce que fait un joueur passe par J.fais(i, quoi, [arguments]), vérifié : chez l'hôte, les ordres des invités arrivent par la même porte.
   - J.fond() (aménagement, bourse, réserves…) et J.vite() (positions, clients, cuissons) décrivent toute la partie ; J.lireFond et J.lireVite la remettent
     en place chez un invité, dans une sauvegarde, ou chez celui qui reprend la partie quand l'hôte s'en va (J.reprendre).
   - Joueurs : 0 l'hôte, 1 à 3 les invités, 9 Lise (la coéquipière jouée par l'ordinateur). */
import { H, L0, L1, PORTE, ZMAX, ZS, FIN } from './plan.js';
import { soir } from './soir.js';
export const ING = { carotte: ['Carottes', 2], viande: ['Viande', 5], pate: ['Pâte', 3], tomate: ['Tomates', 3], biere: ['Bière', 1] };
export const PLATS = { biere: { n: 'Bière', prix: 5 }, soupe: { n: 'Soupe', prix: 8, ing: ['carotte', 'carotte'], t: 9 }, ragout: { n: 'Ragoût', prix: 14, ing: ['viande', 'carotte'], t: 12, jour: 2 }, tarte: { n: 'Tarte', prix: 18, ing: ['pate', 'tomate'], t: 14, four: 1 } };
export const MEUBLES = { table: { n: 'Petite table', d: '2 places', l: 3, p: 2, places: 2, prix: 40 }, grande: { n: 'Grande table', d: '4 places', l: 3, p: 3, places: 4, prix: 75 }, plan: { n: 'Plan de travail', d: 'pour poser les plats', l: 3, p: 1, pose: 1, prix: 25 }, deco: { n: 'Tonneau à bougies', d: 'clients plus patients', l: 1, p: 1, prix: 14 },
  // mobilier de chambre : « conf » = confort ; un tapis (plat) se glisse sous les autres meubles
  lit: { n: 'Paillasse', d: 'un lit simple', l: 1, p: 2, prix: 28, ch: 1, lit: 1, conf: 1 }, bonlit: { n: 'Bon lit', d: 'un lit moelleux', l: 1, p: 2, prix: 60, ch: 1, lit: 1, conf: 3 }, grandlit: { n: 'Grand lit', d: 'un lit de seigneur', l: 2, p: 2, prix: 110, ch: 1, lit: 1, conf: 5 },
  chaise: { n: 'Chaise', d: 'le minimum', l: 1, p: 1, prix: 8, ch: 1, conf: 1 }, coffre: { n: 'Coffre', d: 'pour les bagages', l: 1, p: 1, prix: 16, ch: 1, conf: 2 }, tapis: { n: 'Tapis', d: 'sous les meubles', l: 2, p: 1, prix: 18, ch: 1, plat: 1, conf: 2 }, chevet: { n: 'Table de nuit', d: 'un tiroir, un cadre', l: 1, p: 1, prix: 24, ch: 1, conf: 2 }, fauteuil: { n: 'Fauteuil', d: 'pour lire', l: 1, p: 1, prix: 36, ch: 1, conf: 3 }, commode: { n: 'Commode', d: 'et sa plante', l: 2, p: 1, prix: 42, ch: 1, conf: 3 }, livres: { n: 'Bibliothèque', d: 'le grand luxe', l: 1, p: 1, prix: 65, ch: 1, conf: 4 } };
// une chambre = une pièce fermée par des cloisons, avec une porte, un lit et un autre meuble. Son niveau vient de sa taille et de son confort.
export const MUR = 3, PORTEC = 10, NIVEAUX = [0, 6, 10, 15, 21], NUITS = [12, 18, 26, 36, 48], CASE = .3;
export const TRAVAUX = { plateau: { n: 'Plateau de service', d: 'porter 4 choses à la fois', prix: 40 }, vaisselle: { n: 'Plus de vaisselle', d: '4 chopes et 4 bols de plus', prix: 35 }, marmite: { n: 'Deuxième marmite', d: 'deux plats à la fois', prix: 60 }, four: { n: 'Four à pain', d: 'recette : la tarte', prix: 105 }, parcelle: { n: 'Parcelle de potager', d: 'de la matière gratuite', prix: 12 }, aile: { n: 'Agrandir la salle', d: '5 cases de plus en largeur', prix: 150 } };
export const POUSSE = { carotte: [1, 3, 'demain'], tomate: [2, 5, 'dans 2 jours'] };
export const RYTHMES = { calme: { n: 'Tranquille', pat: 1.7, venue: 1.2, perte: .05, duree: 1.2, garde: 1.6, bagarre: .25 }, anime: { n: 'Animé', pat: 1, venue: 1, perte: .13, duree: 1, garde: 1, bagarre: .5 } };
export const PERSOS = ['farmer-a', 'farmer-b'], LISE = 9;
const BILAN = ['recettes', 'pourboires', 'servis', 'partis', 'rep', 'nuitees', 'nuit', 'parfaites', 'vols', 'casse', 'brule', 'deborde', 'dehors', 'bagarres', 'chutes', 'glissades', 'balaye', 'sol'];
export const propre = (t, n = 12) => String(t ?? '').replace(/[^\p{L}\p{N} '’.!-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);
export { H, L0, L1, PORTE, ZS, FIN };
const posable = (x, z) => z >= ZS || (x >= L0 && z >= 1);
const hyp = Math.hypot;
const a = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), ent = (x, m) => Number.isInteger(x) && x >= 0 && x < m, num = x => Number(x) || 0, r2 = x => Math.round(x * 100) / 100;
export function partie(alea = Math.random, rythme = 'anime', nomTaverne = 'La taverne') {
  const J = { id: Array.from({ length: 8 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[alea() * 32 | 0]).join(''), nom: nomTaverne, rythme, prets: [], joueurs: [], jour: 1, phase: 'matin', t: 0, or: 45, rep: 1.5, large: L0, stock: { carotte: 6, viande: 0, pate: 0, tomate: 0, biere: 12 }, meubles: [], feux: 1, four: false, plateau: false, vaisselle: false, potager: [{}, {}], murs: {}, ev: [], n: 1, servis: 0, nuitees: 0, bilan: null, t0: 0 };
  const dit = (e, o) => J.ev.push([e, o]);
  const qui = i => J.joueurs.find(j => j.i === i), RY = () => RYTHMES[J.rythme] || RYTHMES.anime; J.qui = qui;
  // ---- arriver, partir ----
  const neuf = (i, nom, perso, bot) => ({ i, nom, perso, bot: !!bot, x: PORTE + .5, z: H - 1.5, yaw: 0, vise: 0, mains: [], outil: null, porte: 0, plan: [], but: '' });
  J.entre = (i, nom, perso, bot) => { let j = qui(i); if (!j) { J.joueurs.push(j = neuf(i, nom, perso, bot)); J.joueurs.sort((a, b) => a.i - b.i); const k = J.joueurs.indexOf(j); j.x = [7.4, 5, 9.4, 3.6, 6.2][k % 5]; j.z = 2.35; j.yaw = Math.PI; if (J.phase === 'soir') { J.vais.chope += 2; J.vais.bol += 2; } dit('arrive', { i, nom }); } j.nom = nom; j.perso = perso; return j; };
  J.sort = i => { const j = qui(i); if (!j) return; J.vide(j); J.joueurs.splice(J.joueurs.indexOf(j), 1); J.prets = J.prets.filter(p => p !== i); dit('sorti', { i, nom: j.nom }); if (J.prets.length) voter(); };
  // ---- la grille ----
  const fixes = () => { const F = [['c:carotte', 0, 0, J.four ? 2 : 1, 1], ['c:viande', 1, 0, 1, 1], ['m:0', 2, 0, 2, 1], ['e:bol', 6, 0, 1, 1], ['tonneau', 8, 0, 1, 1], ['e:chope', 9, 0, 2, 1], ['plonge', 11, 0, 1, 1], ['bar', 3, 3, 7, 2]]; if (J.feux > 1) F.push(['m:1', 4, 0, 2, 1]); if (J.four) F.push(['four', 0, 1, 1, 2], ['c:pate', 0, 3, 1, 1], ['c:tomate', 0, 4, 1, 1]); return F; };
  J.parc = k => [9 + k, H + 1]; J.taille = m => m.r % 2 ? [MEUBLES[m.type].p, MEUBLES[m.type].l] : [MEUBLES[m.type].l, MEUBLES[m.type].p];
  J.cibles = () => [...fixes(), ...J.meubles.filter(m => MEUBLES[m.type].places).map(m => ['t:' + m.id, m.x, m.z, ...J.taille(m)]), ...J.meubles.filter(m => MEUBLES[m.type].pose).map(m => ['d:' + m.id, m.x, m.z, ...J.taille(m)]), ...J.potager.map((p, k) => ['p:' + k, ...J.parc(k), 1, 1])];
  let G = null; const cle = (x, z) => z * 20 + x;
  const grille = () => { if (G) return G; G = new Uint8Array(20 * ZMAX).fill(1); for (let z = 0; z < ZMAX; z++) for (let x = 0; x < (z < H ? J.large : L1); x++) G[cle(x, z)] = z === H && x !== PORTE ? 1 : 0; const b = (x, z, l, p) => { for (let i = 0; i < l; i++) for (let k = 0; k < p; k++) G[cle(x + i, z + k)] = 1; }; for (let x = 0; x < L0; x++) G[cle(x, 0)] = 1; for (const [, ...r] of fixes()) b(...r); J.potager.forEach((p, k) => b(...J.parc(k), 1, 1)); for (const m of J.meubles) if (!MEUBLES[m.type].plat) b(m.x, m.z, ...J.taille(m)); return G; };
  J.change = () => { G = PI = AC = null; J.vue = (J.vue || 0) + 1; }; const libre = (x, z) => x >= 0 && z >= 0 && x < L1 && z < ZMAX && !grille()[cle(x, z)];
  // ---- les cloisons : sur le bord des cases. J.murs[numéro] = 1 cloison, 2 porte ; numéro = v * 300 + z * 20 + x (v = 1 : à gauche de la case, 0 : au-dessus) ----
  const mur = (v, x, z) => J.murs[v * 300 + cle(x, z)] || 0, casse = k => k < 300 ? [0, k % 20, k / 20 | 0] : [1, (k - 300) % 20, (k - 300) / 20 | 0]; J.bord = casse;
  const passe = (x, z, i, j) => { if (i && j) return !mur(1, x + (i > 0), z) && !mur(1, x + (i > 0), z + j) && !mur(0, x, z + (j > 0)) && !mur(0, x + i, z + (j > 0)); return (i ? mur(1, x + (i > 0), z) : mur(0, x, z + (j > 0))) !== 1; };
  const coupe = (k, m) => { const [v, x, z] = casse(k), [l, p] = J.taille(m); return v ? x > m.x && x < m.x + l && z >= m.z && z < m.z + p : z > m.z && z < m.z + p && x >= m.x && x < m.x + l; };
  J.murOk = k => { if (!Number.isInteger(k) || k < 0 || k > 599) return false; const [v, x, z] = casse(k); return z < H && x < J.large && (v ? x >= 1 && (posable(x, z) || x === L0) : (posable(x, z) || (x < L0 && z === ZS))) && !J.meubles.some(m => coupe(k, m)); };
  // t : 1 cloison, 2 porte (dans une cloison), 0 effacer (remboursé en entier : on a le droit de se tromper)
  J.cloisonne = (l, t) => { if (J.phase !== 'matin') return false; const L = [...new Set(l)].filter(k => t === 1 ? !J.murs[k] && J.murOk(k) : t === 2 ? J.murs[k] === 1 : J.murs[k]), c = t === 1 ? MUR * L.length : t === 2 ? PORTEC * L.length : -L.reduce((s, k) => s + (J.murs[k] === 2 ? MUR + PORTEC : MUR), 0); if (!L.length || c > J.or) return false; J.or -= c; for (const k of L) if (t) J.murs[k] = t; else delete J.murs[k]; J.change(); degage(); dit(t ? 'pose' : 'achat'); return true; };
  // ce qu'on atteint depuis l'entrée
  const atteint = () => { const V = new Set([cle(PORTE, H)]), P = [[PORTE, H]]; while (P.length) { const [x, z] = P.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = cle(x + i, z + j); if (!V.has(c) && libre(x + i, z + j) && passe(x, z, i, j)) { V.add(c); P.push([x + i, z + j]); } } } return V; };
  let AC = null; const acces = () => { if (AC) return AC; const V = atteint(), S = new Set(), va = (id, ...r) => { if (autour(...r).some(a => V.has(cle(...a)))) S.add(id); }; for (const c of J.cibles()) va(...c); for (const m of J.meubles) if (!MEUBLES[m.type].plat) va('x:' + m.id, m.x, m.z, ...J.taille(m)); return AC = S; };
  // ce que les cloisons mettent hors d'atteinte et qui empêche d'ouvrir (le mobilier de chambre se signale par la pièce)
  J.coupes = () => { const A = acces(); return J.cibles().filter(c => c[0][0] !== 'd' && !A.has(c[0])); };
  // ---- les pièces : tout ce qui est séparé de la grande salle ----
  let PI = null; J.pieces = () => {
    if (PI) return PI; PI = []; const N = new Int8Array(300).fill(-1), A = acces();
    const remplit = (x0, z0, n) => { const P = [[x0, z0]], C = []; N[cle(x0, z0)] = n; while (P.length) { const [x, z] = P.pop(); C.push([x, z]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = x + i, f = z + j; if (e < 0 || f < 0 || e >= J.large || f >= H || N[cle(e, f)] >= 0 || (i ? mur(1, x + (i > 0), z) : mur(0, x, z + (j > 0)))) continue; N[cle(e, f)] = n; P.push([e, f]); } } return C; };
    remplit(PORTE, H - 1, 0); let n = 1;
    for (let z = 0; z < H; z++) for (let x = 0; x < J.large; x++) { if (N[cle(x, z)] >= 0) continue; const C = remplit(x, z, n), M = J.meubles.filter(m => N[cle(m.x, m.z)] === n), t = m => MEUBLES[m.type], lits = M.filter(m => t(m).lit).sort((a, b) => t(b).conf - t(a).conf), porte = Object.keys(J.murs).some(k => { if (J.murs[k] !== 2) return false; const [v, a, b] = casse(+k); return N[cle(a, b)] === n || (v ? N[cle(a - 1, b)] : N[cle(a, b - 1)]) === n; });
      const vus = {}, conf = M.reduce((s, m) => { const d = vus[m.type]; vus[m.type] = 1; return s + (t(m).conf || 0) * (d ? .5 : 1); }, 0), pts = C.length * CASE + conf, manque = [];   // un deuxième meuble identique compte pour moitié
      if (!porte) manque.push('une porte'); if (!lits.length) manque.push('un lit'); if (!M.some(m => t(m).ch && !t(m).lit)) manque.push('un meuble'); if (!manque.length && !A.has('x:' + lits[0].id)) manque.push('un passage jusqu’au lit');
      const niv = NIVEAUX.filter(v => pts >= v).length; PI.push({ x: C.reduce((s, c) => s + c[0] + .5, 0) / C.length, z: C.reduce((s, c) => s + c[1] + .5, 0) / C.length, z0: Math.min(...C.map(c => c[1])), cases: C.length, pts, manque, salle: M.some(m => t(m).places || t(m).pose) || C.some(c => !posable(...c) && c[0] < L0), lits, lit: lits[0] || null, niv, prix: NUITS[niv - 1], suite: NIVEAUX[niv] ? NIVEAUX[niv] - pts : 0 }); n++; }
    return PI; };
  J.chambres = () => J.pieces().filter(p => !p.manque.length && !p.salle);
  const autour = (x, z, l, p) => { const A = []; for (let i = 0; i < l; i++) A.push([x + i, z - 1], [x + i, z + p]); for (let k = 0; k < p; k++) A.push([x - 1, z + k], [x + l, z + k]); return A.filter(([a, b]) => libre(a, b) && !(a < x ? mur(1, x, b) : a >= x + l ? mur(1, x + l, b) : b < z ? mur(0, a, z) : mur(0, a, z + p))); };
  const DIR = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]];
  function chemin(x, z, buts) { const s = cle(x | 0, z | 0), B = new Set(buts.map(b => cle(...b))), D = new Map([[s, 0]]), V = new Map(), O = [[0, x | 0, z | 0]]; while (O.length) { let k = 0; for (let i = 1; i < O.length; i++) if (O[i][0] < O[k][0]) k = i; const [d, a, b] = O.splice(k, 1)[0], c = cle(a, b); if (d > D.get(c)) continue; if (B.has(c)) { const P = []; for (let q = c; q !== s; q = V.get(q)) P.unshift([q % 20 + .5, (q / 20 | 0) + .5]); return P; } for (const [i, j, w] of DIR) { const e = a + i, f = b + j; if (!libre(e, f) || !passe(a, b, i, j) || (w > 1 && !(libre(e, b) && libre(a, f)))) continue; const q = cle(e, f), n = d + w; if (n < (D.get(q) ?? 1e9)) { D.set(q, n); V.set(q, c); O.push([n, e, f]); } } } return null; }
  // ---- aménager ----
  J.sieges = m => { const [l, p] = J.taille(m), x = m.x + l / 2, z = m.z + p / 2, S = [[-1.12, 0], [1.12, 0], [0, -1.12], [0, 1.12]]; return (MEUBLES[m.type].places === 4 ? S : MEUBLES[m.type].places ? m.r % 2 ? S.slice(2) : S.slice(0, 2) : []).map(([a, b]) => ({ x: x + a, z: z + b, dir: Math.atan2(-a, -b), sx: x + a * .36, sz: z + b * .36, sy: .75, h: .47 })); };
  J.peutPoser = (type, x, z, r, sauf) => { const tous = J.meubles; if (sauf) { J.meubles = tous.filter(m => m.id !== sauf); G = AC = null; } const ok = tient(type, x, z, r); if (sauf) { J.meubles = tous; G = AC = null; } return ok; };
  const tient = (type, x, z, r) => { const m = { id: -1, type, x, z, r, sur: [] }, [l, p] = J.taille(m), plat = MEUBLES[type].plat; if (x < 0 || z < 0 || !posable(x, z) || x + l > J.large || z + p > H || Object.keys(J.murs).some(k => coupe(+k, m))) return false;
    if (plat) return !J.meubles.some(q => { const [a, b] = J.taille(q); return MEUBLES[q.type].plat && x < q.x + a && q.x < x + l && z < q.z + b && q.z < z + p; }) && !fixes().some(([, a, b, c, d]) => x < a + c && a < x + l && z < b + d && b < z + p);
    for (let i = 0; i < l; i++) for (let k = 0; k < p; k++) { if (!libre(x + i, z + k)) return false; if (x + i === PORTE && z + k >= H - 2) return false; }
    // il ne doit rien bloquer de ce qu'on atteignait, et rester abordable lui-même
    const av = acces(); J.meubles.push(m); G = AC = null; const ap = acces(), ok = [...av].every(k => ap.has(k)) && (ap.has('x:-1') || autour(x, z, l, p).length); J.meubles.pop(); G = AC = null; return !!ok; };
  const vide = m => { m.places = J.sieges(m); return m; };
  J.pose = (type, x, z, r, gratuit) => { const c = gratuit ? 0 : MEUBLES[type].prix; if (J.phase !== 'matin' || J.or < c || !J.peutPoser(type, x, z, r)) return false; J.or -= c; const m = vide({ id: J.n++, type, x, z, r: r & 3 }); J.meubles.push(m); J.change(); degage(); dit('pose'); return m; };
  const degage = () => { const V = atteint(); for (const j of J.joueurs) if (!V.has(cle(j.x | 0, j.z | 0))) { j.x = 6.5; j.z = 2.35; } };
  J.vend = id => { const i = J.meubles.findIndex(m => m.id === id); if (i < 0 || J.phase !== 'matin') return false; const [m] = J.meubles.splice(i, 1); J.or += MEUBLES[m.type].prix >> 1; J.change(); degage(); dit('or'); return true; };
  // déplacer d'un coup : le meuble n'est jamais « en l'air », même si celui qui le tient s'en va
  J.deplace = (id, x, z, r) => { const m = J.meubles.find(m => m.id === id); if (!m || J.phase !== 'matin' || !J.peutPoser(m.type, x, z, r, id)) return false; m.x = x; m.z = z; m.r = r & 3; vide(m); J.change(); degage(); dit('pose'); return true; };
  J.placeLibre = (type, r) => { for (let z = 0; z < H; z++) for (let x = J.large - 1; x >= 0; x--) if (J.peutPoser(type, x, z, r)) return [x, z]; return null; };
  J.faitTravaux = k => k === 'marmite' ? J.feux > 1 : k === 'parcelle' ? J.potager.length >= 4 : k === 'aile' ? J.large === L1 : !!J[k]; J.peutTravaux = k => J.phase === 'matin' && J.or >= TRAVAUX[k].prix && !J.faitTravaux(k);
  J.travaux = k => { if (!J.peutTravaux(k)) return false; J.or -= TRAVAUX[k].prix; if (k === 'marmite') J.feux = 2; else if (k === 'parcelle') J.potager.push({}); else if (k === 'aile') J.large = L1; else J[k] = true; if (k === 'four') { J.stock.pate += 2; J.stock.tomate += 2; } J.monte(); J.change(); degage(); dit('travaux', { k }); return true; };
  J.achete = (k, q = 1) => { if (J.phase !== 'matin' || (!J.four && (k === 'pate' || k === 'tomate')) || J.or < ING[k][1] * q) return false; J.or -= ING[k][1] * q; J.stock[k] += q; dit('achat'); return true; };
  J.plante = (k, quoi) => { const p = J.potager[k]; if (!p || p.quoi || J.phase !== 'matin' || J.or < 1) return false; J.or--; p.quoi = quoi; p.reste = POUSSE[quoi][0]; dit('plante'); return true; };
  J.recolte = k => { const p = J.potager[k]; if (!p?.quoi || p.reste > 0 || J.phase !== 'matin') return false; J.stock[p.quoi] += POUSSE[p.quoi][1]; delete p.quoi; dit('recolte'); return true; };
  J.menu = () => Object.keys(PLATS).filter(k => (PLATS[k].jour || 1) <= J.jour && (!PLATS[k].four || J.four));
  // une petite chambre d'un coup (3 × 3, coin en x, z) : vitrine, anciennes sauvegardes, simulateur
  J.chambreType = (x, z) => { for (let i = 0; i < 3; i++) for (const k of [cle(x + i, z), cle(x + i, z + 3), 300 + cle(x, z + i), 300 + cle(x + 3, z + i)]) if (J.murOk(k)) J.murs[k] = 1; const p = z + 3 < H ? cle(x + 1, z + 3) : x + 3 < J.large ? 300 + cle(x + 3, z + 1) : 300 + cle(x, z + 1); if (J.murOk(p)) J.murs[p] = 2; J.change(); return !!J.pose('lit', x, z, 0, 1) && !!J.pose('chaise', x + 1, z, 0, 1); };
  // ---- le soir ----
  J.manque = () => !J.meubles.some(m => m.places.length) ? 'table' : J.stock.biere + J.stock.carotte < 3 ? 'stock' : J.coupes().length ? 'acces' : null;
  // passer au soir, ou au lendemain : quand tout le monde est prêt, ou quand l'hôte n'attend plus
  J.passer = () => { if (J.phase === 'matin' ? J.manque() : J.phase !== 'bilan') { J.prets = []; return false; } if (J.phase === 'matin') J.ouvrir(); else J.lendemain(); return true; };
  const voter = () => { if (J.joueurs.every(j => j.bot || J.prets.includes(j.i))) J.passer(); };
  J.pret = i => { if (J.phase === 'soir' || !qui(i)) return false; const m = J.phase === 'matin' && J.manque(); if (m) { dit('manque', { i, m }); return false; } J.prets = J.prets.includes(i) ? J.prets.filter(p => p !== i) : [...J.prets, i]; voter(); return true; };
  J.ouvrir = () => { if (J.phase !== 'matin') return; J.phase = 'soir'; J.prets = []; for (const j of J.joueurs) j.servis = 0; J.t = 0; J.duree = Math.round((135 + 9 * Math.min(J.jour, 9)) * RY().duree); J.bilan = Object.fromEntries(BILAN.map(k => [k, 0])); J.bilan.rep = J.rep; J.debut(); dit('ouvre'); };
  const COMMANDES = {
    geste: (i, n, ...l) => J.geste(i, n, ...l), recolte: (i, k) => ent(k, 4) && J.recolte(k),
    murs: (i, l, t) => Array.isArray(l) && l.length <= 80 && [0, 1, 2].includes(t) && l.every(k => ent(k, 600)) && J.cloisonne(l, t),
    pose: (i, t, x, z, r) => a(MEUBLES, t) && ent(x, L1) && ent(z, H) && !!J.pose(t, x, z, r & 3), deplace: (i, id, x, z, r) => ent(x, L1) && ent(z, H) && J.deplace(id, x, z, r & 3), vend: (i, id) => J.vend(id),
    travaux: (i, k) => a(TRAVAUX, k) && J.travaux(k), achete: (i, k, q) => a(ING, k) && (q === 1 || q === 5) && J.achete(k, q), plante: (i, k, q) => ent(k, 4) && a(POUSSE, q) && J.plante(k, q), pret: i => J.pret(i)
  };
  J.fais = (i, f, l = []) => !!(qui(i) && a(COMMANDES, f) && Array.isArray(l) && COMMANDES[f](i, ...l.slice(0, 10)));
  // ---- décrire et remettre la partie ----
  J.fond = () => ({ pl: H, id: J.id, nom: J.nom, ry: J.rythme, jour: J.jour, ph: J.phase, du: J.duree || 0, or: J.or, rep: r2(J.rep), l: J.large, st: { ...J.stock }, nf: J.feux, fo: J.four ? 1 : 0, pt: J.plateau ? 1 : 0, va: J.vaisselle ? 1 : 0, m: J.meubles.map(m => [m.id, m.type, m.x, m.z, m.r]), mu: Object.entries(J.murs).map(([k, t]) => [+k, t]), pot: J.potager.map(p => p.quoi ? [p.quoi, p.reste] : 0), n: J.n, se: J.servis, nu: J.nuitees, b: J.bilan && { ...J.bilan }, pr: [...J.prets], j: J.joueurs.map(j => [j.i, j.nom, j.perso, j.bot ? 1 : 0, j.servis || 0]) });
  J.lireFond = d => {
    J.id = String(d.id).slice(0, 12); J.nom = propre(d.nom, 22) || 'La taverne'; J.rythme = a(RYTHMES, d.ry) ? d.ry : 'anime'; J.jour = Math.max(1, num(d.jour)); J.phase = ['matin', 'soir', 'bilan'].includes(d.ph) ? d.ph : 'matin'; J.duree = num(d.du); J.or = num(d.or); J.rep = Math.min(5, num(d.rep)); J.large = d.l === L1 ? L1 : L0; for (const k in ING) J.stock[k] = num(d.st?.[k]); if (d.st?.cidre) J.stock.biere = num(d.st.cidre);
    J.feux = d.nf > 1 ? 2 : 1; J.four = !!d.fo; J.plateau = !!d.pt; J.vaisselle = !!d.va; const ancien = d.pl !== H;
    // une taverne d'avant la première personne : le plan a changé, tout ce qui était posé est remboursé
    if (ancien) { for (const m of d.m || []) if (a(MEUBLES, m[1])) J.or += MEUBLES[m[1]].prix; for (const [, t] of d.mu || []) J.or += t === 2 ? MUR + PORTEC : MUR; if (Array.isArray(d.m)) J.or = Math.max(0, J.or - 80); J.rebati = true; }
    else J.meubles = (d.m || []).filter(m => a(MEUBLES, m[1])).slice(0, 90).map(([id, type, x, z, r]) => vide({ id: num(id), type, x: num(x), z: num(z), r: num(r) & 3 }));
    J.potager = (d.pot || []).slice(0, 4).map(p => p && a(POUSSE, p[0]) ? { quoi: p[0], reste: num(p[1]) } : {}); J.n = num(d.n) || 1; J.servis = num(d.se); J.nuitees = num(d.nu); J.bilan = d.b ? Object.fromEntries(BILAN.map(k => [k, num(d.b[k])])) : null; J.prets = (d.pr || []).map(num);
    const l = (d.j || []).slice(0, 5).map(([i, nom, perso, bot, se]) => { const j = qui(num(i)) || neuf(num(i)); j.nom = propre(nom) || 'Un ami'; j.perso = PERSOS.includes(perso) ? perso : PERSOS[0]; j.bot = !!bot; j.servis = num(se); return j; }); J.joueurs = l;
    J.murs = {}; J.change(); if (!ancien) for (const [k, t] of (d.mu || []).slice(0, 400)) if ((t === 1 || t === 2) && J.murOk(k)) J.murs[k] = t; J.change(); if (J.pots.length !== J.feux + (J.four ? 1 : 0)) J.monte();
  };
  J.lendemain = () => { if (J.phase !== 'bilan') return; J.or += J.bilan.nuit; J.nuitees += J.bilan.nuitees; J.range(); for (const p of J.potager) if (p.quoi) p.reste--; J.jour++; J.prets = []; J.phase = 'matin'; dit('matin', { n: J.bilan.nuit }); };
  soir(J, { alea, chemin, autour, libre: (x, z) => libre(x, z), dit, qui }); J.monte();
  for (const [x, z] of [[1, 7], [9, 7]]) J.pose('table', x, z, 0, 1); J.ev.length = 0; return J;
}
