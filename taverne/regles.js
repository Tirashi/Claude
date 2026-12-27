/* La taverne : les règles, sans affichage ni réseau (elles tournent aussi sous Node : outils/taverne/simuler.mjs).
   - Tout ce que fait un joueur passe par J.fais(i, quoi, [arguments]), vérifié ici : chez l'hôte, les ordres des invités arrivent par la même porte.
   - J.fond() (aménagement, bourse, réserves…) et J.vite() (positions, clients, cuissons) décrivent toute la partie ; J.lireFond et J.lireVite la remettent
     en place chez un invité, dans une sauvegarde, ou chez celui qui reprend la partie quand l'hôte s'en va (J.reprendre).
   - Joueurs : 0 l'hôte, 1 à 3 les invités, 9 Lise (la coéquipière jouée par l'ordinateur). */
export const ING = { carotte: ['Carottes', 2], viande: ['Viande', 5], pate: ['Pâte', 3], tomate: ['Tomates', 3], cidre: ['Cidre', 1] };
export const PLATS = { cidre: { n: 'Cidre', prix: 5 }, soupe: { n: 'Soupe', prix: 9, ing: ['carotte'], t: 7 }, ragout: { n: 'Ragoût', prix: 17, ing: ['viande', 'carotte'], t: 10, jour: 2 }, tarte: { n: 'Tarte', prix: 20, ing: ['pate', 'tomate'], t: 11, four: 1 } };
export const MEUBLES = { table: { n: 'Petite table', d: '2 places', l: 3, p: 2, places: 2, prix: 40 }, grande: { n: 'Grande table', d: '4 places', l: 3, p: 3, places: 4, prix: 75 }, chambre: { n: 'Chambre', d: '14 po par nuit', l: 3, p: 3, prix: 80 }, deco: { n: 'Tonneau à bougies', d: 'clients plus patients', l: 1, p: 1, prix: 14 } };
export const TRAVAUX = { marmite: { n: 'Deuxième marmite', d: 'deux plats à la fois', prix: 60 }, four: { n: 'Four à pain', d: 'recette : la tarte', prix: 105 }, parcelle: { n: 'Parcelle de potager', d: 'de la matière gratuite', prix: 12 }, aile: { n: 'Agrandir la salle', d: '5 cases de plus en largeur', prix: 150 } };
export const POUSSE = { carotte: [1, 3, 'demain'], tomate: [2, 5, 'dans 2 jours'] };
export const RYTHMES = { calme: { n: 'Tranquille', pat: 2.1, file: 60, venue: 1.2, perte: .06, duree: 1.2 }, anime: { n: 'Animé', pat: 1, file: 26, venue: 1, perte: .16, duree: 1 } };
export const PERSOS = ['farmer-a', 'farmer-b'], LISE = 9;
export const propre = (t, n = 12) => String(t ?? '').replace(/[^\p{L}\p{N} '’.!-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);
export const H = 10, L0 = 9, L1 = 14, PORTE = 4, ZMAX = 14, FIN = 5, NUITEE = 14;
const hyp = Math.hypot;
const a = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), ent = (x, m) => Number.isInteger(x) && x >= 0 && x < m, num = x => Number(x) || 0, r2 = x => Math.round(x * 100) / 100;
export function partie(alea = Math.random, rythme = 'anime', nomTaverne = 'La taverne') {
  const J = { id: Array.from({ length: 8 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[alea() * 32 | 0]).join(''), nom: nomTaverne, rythme, prets: [], joueurs: [], jour: 1, phase: 'matin', t: 0, or: 45, rep: 1.5, large: L0, stock: { carotte: 3, viande: 0, pate: 0, tomate: 0, cidre: 8 }, meubles: [], feux: [{ cont: [], pret: 0, plat: null, t: 0 }], four: null, potager: [{}, {}], clients: [], ev: [], n: 1, servis: 0, nuitees: 0, bilan: null, t0: 0 };
  const dit = (e, o) => J.ev.push([e, o]);
  const qui = i => J.joueurs.find(j => j.i === i), RY = () => RYTHMES[J.rythme] || RYTHMES.anime; J.qui = qui;
  // ---- arriver, partir ----
  const neuf = (i, nom, perso, bot) => ({ i, nom, perso, bot: !!bot, x: PORTE + .5, z: H - .5, dir: Math.PI, mains: [], file: [], chemin: null, faire: 0 });
  J.entre = (i, nom, perso, bot) => { let j = qui(i); if (!j) { J.joueurs.push(j = neuf(i, nom, perso, bot)); J.joueurs.sort((a, b) => a.i - b.i); const l = [[3, 4], [5, 4], [4, 5], [2, 4], [6, 4]].find(([x, z]) => libre(x, z) && !J.joueurs.some(q => q !== j && (q.x | 0) === x && (q.z | 0) === z)); if (l) { j.x = l[0] + .5; j.z = l[1] + .5; j.dir = 0; } dit('arrive', { i, nom }); } j.nom = nom; j.perso = perso; return j; };
  J.sort = i => { const j = qui(i); if (!j) return; for (const m of j.mains) if (m in ING) J.stock[m]++; J.joueurs.splice(J.joueurs.indexOf(j), 1); J.prets = J.prets.filter(p => p !== i); dit('sorti', { i, nom: j.nom }); if (J.prets.length) voter(); };
  // ---- la grille ----
  const fixes = () => { const F = [['c:carotte', 0, 0, 1, 1], ['c:viande', 1, 0, 1, 1], ['m:0', 3, 0, 2, 1], ['tonneau', 0, 2, 1, 1]]; if (J.feux[1]) F.push(['m:1', 5, 0, 2, 1]); if (J.four) F.push(['four', 7, 0, 2, 2], ['c:pate', 0, 3, 1, 1], ['c:tomate', 2, 0, 1, 1]); return F; };
  J.parc = k => [5 + k, 12]; J.taille = m => m.r ? [MEUBLES[m.type].p, MEUBLES[m.type].l] : [MEUBLES[m.type].l, MEUBLES[m.type].p];
  J.cibles = () => [...fixes(), ...J.meubles.filter(m => MEUBLES[m.type].places).map(m => ['t:' + m.id, m.x, m.z, ...J.taille(m)]), ...J.potager.map((p, k) => ['p:' + k, ...J.parc(k), 1, 1])];
  let G = null; const cle = (x, z) => z * 20 + x;
  const grille = () => { if (G) return G; G = new Uint8Array(20 * ZMAX).fill(1); for (let z = 0; z < ZMAX; z++) for (let x = 0; x < (z < H ? J.large : L1); x++) G[cle(x, z)] = z === H && x !== PORTE ? 1 : 0; const b = (x, z, l, p) => { for (let i = 0; i < l; i++) for (let k = 0; k < p; k++) G[cle(x + i, z + k)] = 1; }; for (const [, ...r] of fixes()) b(...r); J.potager.forEach((p, k) => b(...J.parc(k), 1, 1)); for (const m of J.meubles) b(m.x, m.z, ...J.taille(m)); return G; };
  J.change = () => { G = null; J.vue = (J.vue || 0) + 1; }; const libre = (x, z) => x >= 0 && z >= 0 && x < L1 && z < ZMAX && !grille()[cle(x, z)];
  const autour = (x, z, l, p) => { const A = []; for (let i = 0; i < l; i++) A.push([x + i, z - 1], [x + i, z + p]); for (let k = 0; k < p; k++) A.push([x - 1, z + k], [x + l, z + k]); return A.filter(a => libre(...a)); };
  const DIR = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]];
  function chemin(x, z, buts) { const s = cle(x | 0, z | 0), B = new Set(buts.map(b => cle(...b))), D = new Map([[s, 0]]), V = new Map(), O = [[0, x | 0, z | 0]]; while (O.length) { let k = 0; for (let i = 1; i < O.length; i++) if (O[i][0] < O[k][0]) k = i; const [d, a, b] = O.splice(k, 1)[0], c = cle(a, b); if (d > D.get(c)) continue; if (B.has(c)) { const P = []; for (let q = c; q !== s; q = V.get(q)) P.unshift([q % 20 + .5, (q / 20 | 0) + .5]); return P; } for (const [i, j, w] of DIR) { const e = a + i, f = b + j; if (!libre(e, f) || (w > 1 && !(libre(e, b) && libre(a, f)))) continue; const q = cle(e, f), n = d + w; if (n < (D.get(q) ?? 1e9)) { D.set(q, n); V.set(q, c); O.push([n, e, f]); } } } return null; }
  const marche = (o, v, dt) => { while (dt > 0 && o.chemin?.length) { const [x, z] = o.chemin[0], d = hyp(x - o.x, z - o.z), p = v * dt; if (d > .01) o.dir = Math.atan2(x - o.x, z - o.z); if (p < d) { o.x += (x - o.x) / d * p; o.z += (z - o.z) / d * p; return false; } o.x = x; o.z = z; o.chemin.shift(); dt -= d / v; } return !o.chemin?.length; };
  // ---- aménager ----
  J.sieges = m => { const [l, p] = J.taille(m), x = m.x + l / 2, z = m.z + p / 2, S = [[-1.05, 0], [1.05, 0], [0, -1.05], [0, 1.05]]; return (MEUBLES[m.type].places === 4 ? S : MEUBLES[m.type].places ? m.r ? S.slice(2) : S.slice(0, 2) : []).map(([a, b]) => ({ x: x + a, z: z + b, dir: Math.atan2(-a, -b) })); };
  J.peutPoser = (type, x, z, r, sauf) => { const tous = J.meubles; if (sauf) { J.meubles = tous.filter(m => m.id !== sauf); G = null; } const ok = tient(type, x, z, r); if (sauf) { J.meubles = tous; G = null; } return ok; };
  const tient = (type, x, z, r) => { const [l, p] = J.taille({ type, r }); if (x < 0 || z < 2 || x + l > J.large || z + p > H) return false; for (let i = 0; i < l; i++) for (let k = 0; k < p; k++) { if (!libre(x + i, z + k)) return false; if (x + i === PORTE && z + k >= H - 2) return false; }
    const m = { type, x, z, r }; J.meubles.push(m); G = null; const ok = J.cibles().every(([, ...a]) => { const b = autour(...a); return b.length && chemin(PORTE, H, b); }) && J.meubles.every(q => { const b = autour(q.x, q.z, ...J.taille(q)); return b.length && chemin(PORTE, H, b); }); J.meubles.pop(); G = null; return !!ok; };
  J.pose = (type, x, z, r, gratuit) => { const c = gratuit ? 0 : MEUBLES[type].prix; if (J.phase !== 'matin' || J.or < c || !J.peutPoser(type, x, z, r)) return false; J.or -= c; const m = { id: J.n++, type, x, z, r: !!r, places: [] }; m.places = J.sieges(m).map(s => ({ ...s, client: null, sale: false })); J.meubles.push(m); J.change(); degage(); dit('pose'); return m; };
  const degage = () => { for (const j of J.joueurs) if (!libre(j.x | 0, j.z | 0)) { j.x = PORTE + .5; j.z = H - .5; j.chemin = null; } };
  J.vend = id => { const i = J.meubles.findIndex(m => m.id === id); if (i < 0 || J.phase !== 'matin') return false; const [m] = J.meubles.splice(i, 1); J.or += MEUBLES[m.type].prix >> 1; J.change(); dit('or'); return true; };
  // déplacer d'un coup : le meuble n'est jamais « en l'air », même si celui qui le tient s'en va
  J.deplace = (id, x, z, r) => { const m = J.meubles.find(m => m.id === id); if (!m || J.phase !== 'matin' || !J.peutPoser(m.type, x, z, r, id)) return false; m.x = x; m.z = z; m.r = !!r; m.places = J.sieges(m).map(s => ({ ...s, client: null, sale: false })); J.change(); degage(); dit('pose'); return true; };
  J.placeLibre = (type, r) => { for (let z = 3; z < H; z++) for (let x = J.large - 1; x >= 0; x--) if (J.peutPoser(type, x, z, r)) return [x, z]; return null; };
  J.peutTravaux = k => J.phase === 'matin' && J.or >= TRAVAUX[k].prix && (k === 'marmite' ? !J.feux[1] : k === 'four' ? !J.four && J.meubles.every(m => !(m.x < 1 && m.z < 4) && !(m.x + J.taille(m)[0] > 7 && m.z < 2)) : k === 'parcelle' ? J.potager.length < 4 : J.large < L1); J.faitTravaux = k => k === 'marmite' ? !!J.feux[1] : k === 'four' ? !!J.four : k === 'parcelle' ? J.potager.length >= 4 : J.large === L1;
  J.travaux = k => { if (!J.peutTravaux(k)) return false; J.or -= TRAVAUX[k].prix; if (k === 'marmite') J.feux.push({ cont: [], pret: 0, plat: null, t: 0 }); if (k === 'four') { J.four = { cont: [], pret: 0, plat: null, t: 0, four: 1 }; J.stock.pate += 2; J.stock.tomate += 2; } if (k === 'parcelle') J.potager.push({}); if (k === 'aile') J.large = L1; J.change(); degage(); dit('travaux', { k }); return true; };
  J.achete = (k, q = 1) => { if (J.phase !== 'matin' || (k !== 'cidre' && !J.four && (k === 'pate' || k === 'tomate')) || J.or < ING[k][1] * q) return false; J.or -= ING[k][1] * q; J.stock[k] += q; dit('achat'); return true; };
  J.plante = (k, quoi) => { const p = J.potager[k]; if (!p || p.quoi || J.phase !== 'matin' || J.or < 1) return false; J.or--; p.quoi = quoi; p.reste = POUSSE[quoi][0]; dit('plante'); return true; };
  J.menu = () => Object.keys(PLATS).filter(k => (PLATS[k].jour || 1) <= J.jour && (!PLATS[k].four || J.four));
  J.lits = () => J.meubles.filter(m => m.type === 'chambre');
  // ---- le soir ----
  J.manque = () => !J.meubles.some(m => m.places.length) ? 'table' : J.stock.cidre + J.stock.carotte < 3 ? 'stock' : null;
  // passer au soir, ou au lendemain : quand tout le monde est prêt, ou quand l'hôte n'attend plus
  J.passer = () => { if (J.phase === 'matin' ? J.manque() : J.phase !== 'bilan') { J.prets = []; return false; } if (J.phase === 'matin') J.ouvrir(); else J.lendemain(); return true; };
  const voter = () => { if (J.joueurs.every(j => j.bot || J.prets.includes(j.i))) J.passer(); };
  J.pret = i => { if (J.phase === 'soir' || !qui(i)) return false; const m = J.phase === 'matin' && J.manque(); if (m) { dit('manque', { i, m }); return false; } J.prets = J.prets.includes(i) ? J.prets.filter(p => p !== i) : [...J.prets, i]; voter(); return true; };
  J.ouvrir = () => { if (J.phase !== 'matin') return; J.phase = 'soir'; J.prets = []; for (const j of J.joueurs) j.servis = 0; J.t = 0; J.duree = Math.round((75 + 8 * Math.min(J.jour, 9)) * RY().duree); J.prochain = 1; J.bilan = { recettes: 0, pourboires: 0, servis: 0, partis: 0, rep: J.rep, nuitees: 0 }; J.venus = 0; dit('ouvre'); };
  const place = () => { const P = []; for (const m of J.meubles) m.places.forEach((p, i) => { if (!p.client && !p.sale) P.push([m, i, p]); }); return P[alea() * P.length | 0]; };
  const arrive = () => { const M = J.menu().filter(k => k !== 'cidre' || alea() < .75), q = J.venus++; const v = !!J.lits().length && alea() < .4 && J.lits().find(l => !l.client); const c = { id: J.n++, x: -1.5, z: 12.5, dir: 1.57, veut: J.jour === 1 && q < 2 ? ['soupe', 'cidre'][q] : M[alea() * M.length | 0], etat: 'dehors', pat: 1, qui: alea(), lit: v || null }; if (v) v.client = c.id; c.pmax = RY().pat * ((J.jour === 1 ? 52 : 44) + 5 * Math.min(4, J.meubles.filter(m => m.type === 'deco').length)); J.clients.push(c); };
  const partir = (c, faché) => { c.etat = 'part'; c.chemin = chemin(c.x, c.z, [[0, 13]]) || []; if (faché) { J.rep = Math.max(0, J.rep - RY().perte); J.bilan.partis++; if (c.lit) c.lit.client = null; dit('fache', { x: r2(c.x), z: r2(c.z) }); } };
  const accepte = (f, k) => { if (f.pret || f.cont.includes(k)) return false; const c = [...f.cont, k]; return J.menu().some(p => PLATS[p].ing && !!PLATS[p].four === !!f.four && c.every(i => PLATS[p].ing.includes(i))); };
  const cuit = f => { f.plat = J.menu().find(p => PLATS[p].ing && !!PLATS[p].four === !!f.four && PLATS[p].ing.length === f.cont.length && PLATS[p].ing.every(i => f.cont.includes(i))) || null; f.t = 0; };
  J.feu = id => id === 'four' ? J.four : J.feux[+id.slice(2)];
  const agir = (j, id) => {   // un geste ; rend la durée, 0 si rien à faire
    const [k, a] = id.split(':'), M = j.mains;
    if (k === 'c') { if (M.length < 2 && J.stock[a] > 0) { J.stock[a]--; M.push(a); dit('prend', { i: j.i }); return .25; } const i = M.indexOf(a); if (i >= 0) { M.splice(i, 1); J.stock[a]++; return .2; } if (!J.stock[a]) dit('vide', { k: a, i: j.i }); return 0; }
    if (k === 'tonneau') { if (M.length < 2 && J.stock.cidre > 0) { J.stock.cidre--; M.push('cidre'); dit('verse', { i: j.i }); return .6; } if (!J.stock.cidre) dit('vide', { k: 'cidre', i: j.i }); return 0; }
    if (k === 'm' || k === 'four') { const f = J.feu(id); if (f.pret) { let n = 0; while (f.pret && M.length < 2) { f.pret--; M.push(f.plat); n++; } if (!f.pret) { f.cont = []; f.plat = null; } if (n) dit('prend', { i: j.i }); return n ? .35 : 0; } let n = 0; for (let i = M.length; i--;) if (accepte(f, M[i])) { f.cont.push(M[i]); M.splice(i, 1); n++; } if (n) { cuit(f); dit('marmite', { i: j.i }); } return n ? .3 : 0; }
    if (k === 'p') { const p = J.potager[+a]; if (p.quoi && p.reste <= 0) { J.stock[p.quoi] += POUSSE[p.quoi][1]; dit('recolte', { i: j.i }); delete p.quoi; return .7; } return 0; }
    if (k === 't') { const m = J.meubles.find(m => m.id === +a); if (!m) return 0; let n = 0; for (const p of m.places) { const c = p.client && J.clients.find(c => c.id === p.client); if (c?.etat === 'attend') { const i = M.indexOf(c.veut); if (i >= 0) { M.splice(i, 1); c.etat = 'mange'; c.t = 7 + alea() * 3; const pr = PLATS[c.veut].prix, pb = Math.round(pr * .35 * Math.max(0, c.pat - .25)); c.pb = pb; J.or += pr + pb; J.bilan.recettes += pr; J.bilan.pourboires += pb; J.bilan.servis++; J.servis++; J.rep = Math.min(5, J.rep + .05 + .07 * c.pat); j.servis = (j.servis || 0) + 1; dit('sert', { x: r2(c.x), z: r2(c.z), gain: pr + pb, i: j.i }); n++; } } } if (n) return .4; for (const p of m.places) if (p.sale) { p.sale = false; n++; } if (n) dit('nettoie', { i: j.i }); return n ? .5 + .25 * n : 0; }
    return 0;
  };
  J.ordre = (i, id) => { const j = qui(i); if (j.file.length < 4) j.file.push(id); }; J.jette = (i, k) => { const m = qui(i).mains.splice(k, 1)[0]; if (m in ING) J.stock[m]++; };
  J.va = (i, x, z) => { const j = qui(i); if (!libre(x | 0, z | 0)) return; j.file = []; j.faire = 0; j.chemin = chemin(j.x, j.z, [[x | 0, z | 0]]); };
  const COMMANDES = {
    ordre: (i, id) => typeof id === 'string' && J.phase !== 'bilan' && J.cibles().some(c => c[0] === id) && (J.ordre(i, id), true),
    va: (i, x, z) => Number.isFinite(x) && Number.isFinite(z) && J.phase !== 'bilan' && (J.va(i, x, z), true),
    jette: (i, k) => ent(k, qui(i).mains.length) && (J.jette(i, k), true),
    pose: (i, t, x, z, r) => a(MEUBLES, t) && ent(x, L1) && ent(z, H) && !!J.pose(t, x, z, !!r), deplace: (i, id, x, z, r) => ent(x, L1) && ent(z, H) && J.deplace(id, x, z, !!r), vend: (i, id) => J.vend(id),
    travaux: (i, k) => a(TRAVAUX, k) && J.travaux(k), achete: (i, k, q) => a(ING, k) && (q === 1 || q === 5) && J.achete(k, q), plante: (i, k, q) => ent(k, 4) && a(POUSSE, q) && J.plante(k, q), pret: i => J.pret(i)
  };
  J.fais = (i, f, l = []) => !!(qui(i) && a(COMMANDES, f) && Array.isArray(l) && COMMANDES[f](i, ...l.slice(0, 5)));
  // ---- décrire et remettre la partie ----
  const fours = () => [...J.feux, ...(J.four ? [J.four] : [])], feuNeuf = () => ({ cont: [], pret: 0, plat: null, t: 0 });
  J.fond = () => ({ id: J.id, nom: J.nom, ry: J.rythme, jour: J.jour, ph: J.phase, du: J.duree || 0, or: J.or, rep: r2(J.rep), l: J.large, st: { ...J.stock }, nf: J.feux.length, fo: J.four ? 1 : 0, m: J.meubles.map(m => [m.id, m.type, m.x, m.z, m.r ? 1 : 0, m.client || 0, m.places.map(p => [p.client || 0, p.sale ? 1 : 0])]), pot: J.potager.map(p => p.quoi ? [p.quoi, p.reste] : 0), n: J.n, se: J.servis, nu: J.nuitees, b: J.bilan && { ...J.bilan }, pr: [...J.prets], j: J.joueurs.map(j => [j.i, j.nom, j.perso, j.bot ? 1 : 0, j.servis || 0]) });
  J.lireFond = d => {
    J.id = String(d.id).slice(0, 12); J.nom = propre(d.nom, 22) || 'La taverne'; J.rythme = a(RYTHMES, d.ry) ? d.ry : 'anime'; J.jour = Math.max(1, num(d.jour)); J.phase = ['matin', 'soir', 'bilan'].includes(d.ph) ? d.ph : 'matin'; J.duree = num(d.du); J.or = num(d.or); J.rep = Math.min(5, num(d.rep)); J.large = d.l === L1 ? L1 : L0; for (const k in ING) J.stock[k] = num(d.st?.[k]);
    while (J.feux.length > Math.max(1, num(d.nf))) J.feux.pop(); if (d.nf > 1 && !J.feux[1]) J.feux.push(feuNeuf()); if (!d.fo) J.four = null; else if (!J.four) J.four = { ...feuNeuf(), four: 1 };
    J.meubles = (d.m || []).filter(m => a(MEUBLES, m[1])).slice(0, 60).map(([id, type, x, z, r, cl, pl]) => { const m = { id: num(id), type, x: num(x), z: num(z), r: !!r }; if (cl) m.client = num(cl); m.places = J.sieges(m).map((s, k) => ({ ...s, client: num(pl?.[k]?.[0]) || null, sale: !!pl?.[k]?.[1] })); return m; });
    J.potager = (d.pot || []).slice(0, 4).map(p => p && a(POUSSE, p[0]) ? { quoi: p[0], reste: num(p[1]) } : {}); J.n = num(d.n) || 1; J.servis = num(d.se); J.nuitees = num(d.nu); J.bilan = d.b ? Object.fromEntries(['recettes', 'pourboires', 'servis', 'partis', 'rep', 'nuitees'].map(k => [k, num(d.b[k])])) : null; J.prets = (d.pr || []).map(num);
    const l = (d.j || []).slice(0, 5).map(([i, nom, perso, bot, se]) => { const j = qui(num(i)) || neuf(num(i)); j.nom = propre(nom) || 'Un ami'; j.perso = PERSOS.includes(perso) ? perso : PERSOS[0]; j.bot = !!bot; j.servis = num(se); return j; }); J.joueurs = l; J.change();
  };
  J.vite = () => ({ d: J.t, p: r2(J.prochain || 0), f: fours().map(f => [f.cont, f.pret, f.plat, r2(f.t)]), j: J.joueurs.map(j => [j.i, r2(j.x), r2(j.z), r2(j.dir), j.mains, j.file, r2(Math.max(0, j.faire)), j.court ? 1 : 0]), c: J.clients.map(c => [c.id, r2(c.x), r2(c.z), r2(c.dir), c.veut, c.etat, r2(c.pat), r2(c.pmax), r2(c.qui), c.lit ? c.lit.id : 0, c.m || 0, c.s || 0, r2(c.t || 0), c.bouge ? 1 : 0]) });
  const ETATS = ['dehors', 'entre', 'attend', 'mange', 'monte', 'dort', 'part'];
  J.lireVite = v => {
    J.t = num(v.d); J.prochain = num(v.p); fours().forEach((f, k) => { const w = v.f?.[k]; if (!w) return; f.cont = (w[0] || []).filter(i => a(ING, i)); f.pret = num(w[1]); f.plat = a(PLATS, w[2]) ? w[2] : null; f.t = num(w[3]); });
    for (const [i, x, z, dir, mains, file, faire, court] of v.j || []) { const j = qui(i); if (j) Object.assign(j, { x: num(x), z: num(z), dir: num(dir), mains: (mains || []).filter(m => a(ING, m) || a(PLATS, m)).slice(0, 2), file: (file || []).map(String).slice(0, 4), faire: num(faire), court: !!court }); }
    const A = new Map(J.clients.map(c => [c.id, c])); J.clients = (v.c || []).slice(0, 40).filter(c => a(PLATS, c[4]) && ETATS.includes(c[5])).map(([id, x, z, dir, veut, etat, pat, pmax, q, lit, m, s, t, bouge]) => Object.assign(A.get(id) || {}, { id: num(id), x: num(x), z: num(z), dir: num(dir), veut, etat, pat: num(pat), pmax: num(pmax) || 40, qui: Math.min(.99, Math.max(0, num(q))), lit: (lit && J.meubles.find(m => m.id === lit)) || null, m: num(m), s: num(s), t: num(t), bouge: !!bouge }));
  };
  // l'invité devient l'hôte : les chemins, qui ne voyagent pas, sont retrouvés
  J.reprendre = () => {
    for (const j of J.joueurs) { j.chemin = null; j.vers = null; j.file = []; }
    for (const c of J.clients) { const m = J.meubles.find(m => m.id === c.m), p = m?.places[c.s]; if (['entre', 'attend', 'mange'].includes(c.etat) && !p) { c.etat = 'part'; c.chemin = []; } if (c.etat === 'entre') c.chemin = versPlace(c, m, p); if (c.etat === 'monte') { if (c.lit) c.chemin = chemin(c.x, c.z, autour(c.lit.x, c.lit.z, 3, 3)) || []; else c.etat = 'part'; } if (c.etat === 'part') c.chemin = c.x > 0 ? chemin(c.x, c.z, [[0, 13]]) || [] : []; }
    J.ev.length = 0;
  };
  const versPlace = (c, m, p) => chemin(Math.max(0, c.x), c.z, autour(m.x, m.z, ...J.taille(m)).sort((a, b) => hyp(a[0] + .5 - p.x, a[1] + .5 - p.z) - hyp(b[0] + .5 - p.x, b[1] + .5 - p.z)).slice(0, 1)) || [];
  J.pas = dt => {
    for (const j of J.joueurs) {
      if (j.faire > 0) { j.faire -= dt; continue; }
      if (j.bot && !j.file.length && J.phase === 'soir') { j.pense = (j.pense ?? 0) - dt; if (j.pense <= 0) { j.pense = .25; const c = J.conseil(j.i); if (c) j.file = [c]; } }
      const id = j.file[0]; if (!id) { marche(j, 4.2, dt); j.court = !!j.chemin?.length; continue; }
      const T = J.cibles().find(c => c[0] === id); if (!T) { j.file.shift(); continue; }
      if (j.vers !== id || !j.chemin) { j.chemin = chemin(j.x, j.z, autour(...T.slice(1))); j.vers = id; if (!j.chemin) { j.file.shift(); j.vers = null; continue; } }
      if (marche(j, 4.2, dt)) { j.dir = Math.atan2(T[1] + T[3] / 2 - j.x, T[2] + T[4] / 2 - j.z); const d = agir(j, id); if (!d && !j.bot) dit('rien', { i: j.i, n: j.mains.length }); j.faire = d || .1; j.geste = d ? id : null; j.file.shift(); j.vers = null; j.chemin = null; } j.court = !!j.chemin?.length;
    }
    if (J.phase !== 'soir') return; J.t += dt;
    for (const f of [...J.feux, ...(J.four ? [J.four] : [])]) if (f.plat && !f.pret) { f.t += dt; if (f.t >= PLATS[f.plat].t) { f.pret = 2; dit('cuit'); } }
    J.prochain -= dt; const dehors = J.clients.filter(c => c.etat === 'dehors').length; if (J.t < J.duree && J.prochain <= 0 && dehors < 2 + J.joueurs.length) { arrive(); const pl = J.meubles.reduce((s, m) => s + m.places.length, 0); J.prochain = Math.max(2.2, 11.5 - J.rep * 1.1 - pl * .36) * (.75 + alea() * .5) * RY().venue * ([1, 1, .92, .8, .7, .62][J.joueurs.length] || 1); }
    let rang = 0; for (const c of J.clients) {
      if (c.etat === 'dehors') { const p = place(); if (p && c.x > -1) { c.etat = 'entre'; c.m = p[0].id; c.s = p[1]; p[2].client = c.id; c.chemin = versPlace(c, p[0], p[2]); continue; } const x = 3.5 - rang++ * 1.1, d = x - c.x; if (Math.abs(d) > .05) { c.x += Math.sign(d) * Math.min(Math.abs(d), 2.4 * dt); c.dir = 1.57; c.bouge = 1; } else { c.bouge = 0; c.pat -= dt / RY().file; if (c.pat <= 0) partir(c, 1); } }
      else if (c.etat === 'entre') { c.bouge = 1; if (marche(c, 2.6, dt)) { const p = J.meubles.find(m => m.id === c.m).places[c.s]; c.x = p.x; c.z = p.z; c.dir = p.dir; c.etat = 'attend'; c.bouge = 0; c.pat = 1; dit('commande'); } }
      else if (c.etat === 'attend') { c.pat -= dt / c.pmax; if (c.pat <= 0) { J.meubles.find(m => m.id === c.m).places[c.s].client = null; partir(c, 1); } }
      else if (c.etat === 'mange') { c.t -= dt; if (c.t <= 0) { const p = J.meubles.find(m => m.id === c.m).places[c.s]; p.client = null; p.sale = true; if (c.lit) { c.etat = 'monte'; const l = c.lit; c.chemin = chemin(c.x, c.z, autour(l.x, l.z, 3, 3)) || []; } else partir(c); } }
      else if (c.etat === 'monte') { c.bouge = 1; if (marche(c, 2.4, dt)) { c.etat = 'dort'; c.bouge = 0; c.x = c.lit.x + 1.05; c.z = c.lit.z + 1.5; c.dir = 0; dit('dort'); } }
      else if (c.etat === 'part') { c.bouge = 1; if (marche(c, 2.8, dt)) { c.x -= dt * 2.8; if (c.x < -3) c.fini = 1; } }
    }
    J.clients = J.clients.filter(c => !c.fini); if (J.t >= J.duree && J.clients.every(c => c.etat === 'dort' || c.etat === 'part')) { J.phase = 'bilan'; J.bilan.nuitees = J.clients.filter(c => c.etat === 'dort').length; dit('bilan'); }
  };
  J.lendemain = () => { if (J.phase !== 'bilan') return; const n = J.bilan.nuitees; J.or += n * NUITEE; J.nuitees += n; J.clients = []; for (const m of J.meubles) { delete m.client; for (const p of m.places) { p.client = null; p.sale = false; } } for (const f of [...J.feux, ...(J.four ? [J.four] : [])]) { f.cont = []; f.pret = 0; f.plat = null; f.t = 0; } for (const p of J.potager) if (p.quoi) p.reste--; for (const j of J.joueurs) { j.file = []; j.chemin = null; j.mains = []; j.vers = null; } J.jour++; J.prets = []; J.phase = 'matin'; dit('matin', { n: n * NUITEE }); };
  // ---- le bon prochain geste : sert au coéquipier simulé, à la flèche du début et au simulateur ----
  J.conseil = i => { const j = qui(i), M = j.mains, autres = J.joueurs.filter(q => q !== j), pris = id => autres.some(q => q.file.includes(id)), att = J.clients.filter(c => c.etat === 'attend').sort((a, b) => a.pat * a.pmax - b.pat * b.pmax), F = [...J.feux.map((f, k) => ['m:' + k, f]), ...(J.four ? [['four', J.four]] : [])];
    const D = {}; for (const c of att) D[c.veut] = (D[c.veut] || 0) + 1; for (const q of J.joueurs) for (const m of q.mains) if (PLATS[m]) D[m] = (D[m] || 0) - 1;
    const pour = att.find(c => M.includes(c.veut)), plein = M.length >= 2, dem = d => D[d] || 0;
    if (!plein && !M.some(m => ING[m] && m !== 'cidre')) { for (const [id, f] of F) if (f.pret && dem(f.plat) > 0 && !pris(id)) return id; if (dem('cidre') > 0 && J.stock.cidre && !(pris('tonneau') && dem('cidre') < 2)) return 'tonneau'; }
    if (pour) return 't:' + pour.m;
    const cru = M.filter(m => ING[m] && m !== 'cidre'), offre = d => F.reduce((s, [, f]) => s + (f.plat === d ? f.pret || 2 : 0), 0);
    const lance = d => { const P = PLATS[d]; if (!P?.ing || !J.menu().includes(d)) return null; const f = F.find(([id, f]) => !!f.four === !!P.four && !f.pret && (!f.plat || (d === 'ragout' && f.plat === 'soupe' && f.t < 1)) && f.cont.every(c => P.ing.includes(c)) && !pris(id)); if (!f) return null; const man = P.ing.filter(k => !f[1].cont.includes(k) && !M.includes(k)); if (man.length) return M.length < 2 && J.stock[man[0]] > 0 && !autres.some(q => q.mains.includes(man[0])) ? 'c:' + man[0] : null; return f[0]; };
    if (cru.length) { const d = cru.includes('viande') ? 'ragout' : cru.includes('pate') || cru.includes('tomate') ? 'tarte' : 'soupe'; const r = lance(d); if (r) return r; if (cru.includes('carotte')) { const r = lance('soupe'); if (r) return r; } if (j.bot) { J.jette(i, M.indexOf(cru[0])); return null; } return plein ? 'c:' + cru[0] : null; }
    const sale = J.meubles.filter(m => m.places.some(p => p.sale) && !pris('t:' + m.id)), file = J.clients.some(c => c.etat === 'dehors'); if (sale.length && file) return 't:' + sale[0].id;
    for (const c of att) if (PLATS[c.veut].ing && dem(c.veut) > offre(c.veut)) { const r = lance(c.veut); if (r) return r; } if (sale.length) return 't:' + sale[0].id; if (plein) { if (j.bot) J.jette(i, 0); return null; }
    if (J.t < J.duree - 12) for (const d of J.menu().filter(d => PLATS[d].ing).reverse()) if (!offre(d)) { const r = lance(d); if (r) return r; } return null; };
  for (const [x, z] of [[1, 5], [5, 6]]) J.pose('table', x, z, 0, 1); J.ev.length = 0; return J;
}
