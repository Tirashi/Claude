// Arbre de recherche sans âges (specs/ages.md) : 30 découvertes. Valeurs de départ, à régler plus tard.
// don = [sorte, nom, image] ; sortes : u = unité, b = bâtiment, a = amélioration des soldats, e = effet pour tout le royaume.
export const BRANCHES = { terre: ['Économie', '#5f8f3a'], savoir: ['Savoir et foi', '#7a5aa6'], fer: ['Mêlée', '#b4472f'], tir: ['Tir', '#2f7f7a'], cheval: ['Cavalerie', '#b07a1e'], pierre: ['Remparts', '#66707d'], siege: ['Siège', '#8a5a3c'] };
export const DEPART = [['b', 'Forum', 'building_townhall_blue'], ['b', 'Maison', 'building_home_A_blue'], ['b', 'Caserne', 'building_barracks_blue'], ['u', 'Paysan', 'paysan'], ['u', 'Lanceur de cailloux', 'lanceur'], ['u', 'Guerrier', 'guerrier']];
export const RES = { bois: ['Bois', 'Wood_Planks_Stack_Medium'], nourriture: ['Nourriture', 'Food_Pile_Medium'], pierre: ['Pierre', 'Stone_Bricks_Stack_Medium'], or: ['Or', 'Gold_Bars_Stack_Small'] };
const C = [60, 120, 210, 340, 540, 780], DUREE = [1, 1.5, 2.5, 3.5, 5, 6.5]; // total de ressources et minutes de recherche, par colonne
// Ce que chaque branche paie, en parts : une armée de cavaliers et une forteresse n'épuisent pas les mêmes réserves
const PARTS = { terre: { nourriture: 1, bois: 1 }, savoir: { nourriture: 1, or: 1 }, fer: { nourriture: 3, or: 2 }, tir: { bois: 3, or: 2 }, cheval: { nourriture: 7, or: 3 }, pierre: { bois: 1, pierre: 3 }, siege: { bois: 3, pierre: 1, or: 1 } };
const payer = (br, c) => { const p = c ? PARTS[br] : { nourriture: 1, bois: 1 }, s = Object.values(p).reduce((a, b) => a + b); return Object.fromEntries(Object.entries(p).map(([k, n]) => [k, Math.round(C[c] * n / s / 5) * 5])); }; // au départ, ni pierre ni or
const T = (id, nom, br, c, l, de, don, mot) => ({ id, nom, br, c, l, de: de ? de.split(' ') : [], don, mot, prix: payer(br, c), duree: DUREE[c] });
export const RECHERCHES = [
  T('agriculture', 'Agriculture', 'terre', 0, 1, '', [['b', 'Ferme', 'ferme']], 'La nourriture ne s’épuise plus.'),
  T('herbes', 'Herboristerie', 'savoir', 0, 0, '', [['u', 'Druide', 'druide']], 'Les blessés se soignent près de lui.'),
  T('charpente', 'Charpenterie', 'terre', 0, 3, '', [['b', 'Scierie', 'building_lumbermill_blue'], ['b', 'Mirador', 'building_watchtower_blue'], ['b', 'Palissade', 'fence_wood_straight']], 'Le bois rentre plus vite, première défense.'),
  T('mines', 'Mines', 'terre', 0, 5, '', [['b', 'Mine', 'building_mine_blue']], 'Ouvre la pierre et le fer.'),
  T('lances', 'Lances', 'fer', 0, 7, '', [['u', 'Lancier', 'lancier']], 'La réponse la moins chère à la cavalerie.'),

  T('moulins', 'Moulins', 'terre', 1, 2, 'agriculture charpente', [['b', 'Moulin', 'building_windmill_blue'], ['e', 'Fermes : +25 %', 'ferme']], 'De quoi nourrir une plus grande armée.'),
  T('ecriture', 'Écriture', 'savoir', 1, 1, 'agriculture', [['b', 'Bibliothèque', 'bibliotheque'], ['e', 'Recherches : +50 %', 'bibliotheque']], 'Investir tôt pour chercher plus vite ensuite.'),
  T('archerie', 'Archerie', 'tir', 1, 3, 'charpente', [['b', 'Champ de tir', 'building_archeryrange_blue'], ['u', 'Archère', 'archer']], 'Le premier vrai tir à distance.'),
  T('beliers', 'Béliers', 'siege', 1, 4, 'charpente', [['b', 'Atelier de siège', 'building_workshop_blue'], ['u', 'Bélier', 'belier'], ['e', 'Échelles d’assaut', 'ladder']], 'De quoi forcer une porte et escalader un mur.'),
  T('maconnerie', 'Maçonnerie', 'pierre', 1, 5, 'mines', [['b', 'Rempart', 'wall_straight'], ['b', 'Porte', 'wall_straight_gate'], ['b', 'Tour', 'building_tower_A_blue']], 'Les tireurs montent : portée +25 % ou +50 %.'),
  T('forge', 'Forge', 'fer', 1, 6, 'mines', [['b', 'Forge', 'building_blacksmith_blue'], ['u', 'Homme d’armes', 'epee'], ['a', 'Lames forgées', 'sword_1handed']], 'La mêlée devient sérieuse.'),
  T('etendards', 'Étendards', 'fer', 1, 7, 'lances', [['a', 'Porte-étendard', 'flag_blue']], 'Les soldats proches frappent plus fort et tiennent mieux.'),
  T('elevage', 'Élevage', 'cheval', 1, 8, 'agriculture', [['b', 'Écurie', 'building_stables_blue'], ['u', 'Éclaireur', 'eclaireur']], 'Voir loin, piller les paysans isolés.'),

  T('foi', 'Foi', 'savoir', 2, 0, 'herbes ecriture', [['b', 'Église', 'building_church_blue'], ['u', 'Moine', 'moine']], 'Soins rapides, même en plein combat.'),
  T('commerce', 'Commerce', 'terre', 2, 1, 'moulins ecriture', [['b', 'Marché', 'building_market_blue'], ['u', 'Chariot marchand', 'cart_merchant_blue_accent']], 'Échanger ce qu’on a en trop.'),
  T('catapultes', 'Catapultes', 'siege', 2, 4, 'beliers forge', [['u', 'Catapulte', 'catapulte']], 'Abat les murs, et ceux qui sont dessus.'),
  T('armures', 'Armures', 'fer', 2, 6, 'forge lances', [['u', 'Hallebardier', 'hallebardier'], ['a', 'Armures lourdes', 'shield_badge_color']], 'Tenir plus longtemps, sauf face aux fusils.'),
  T('tactique', 'Tactique', 'fer', 2, 7, 'etendards ecriture', [['e', 'Formation serrée', 'shield_round_barbarian'], ['e', 'Expérience : +50 %', 'flag_blue']], 'Ligne, colonne ou carré contre les charges.'),
  T('tirmonte', 'Tir monté', 'cheval', 2, 8, 'elevage archerie', [['u', 'Archère montée', 'archerMonte']], 'Harceler sans jamais se laisser rattraper.'),

  T('universite', 'Université', 'savoir', 3, 1, 'commerce', [['b', 'Université', 'universite'], ['e', 'Recherches : +50 %', 'universite']], 'Pour viser la fin de l’arbre.'),
  T('alchimie', 'Alchimie', 'savoir', 3, 2, 'ecriture forge', [['a', 'Flèches enflammées', 'arrow_bow_bundle']], 'Dégâts de feu : bâtiments et engins.'),
  T('arbalete', 'Arbalètes', 'tir', 3, 3, 'archerie forge', [['u', 'Arbalétrier', 'arbalete']], 'Perce les armures.'),
  T('genie', 'Génie', 'pierre', 3, 5, 'maconnerie forge', [['u', 'Sapeur', 'sapeur'], ['e', 'Murs réparés', 'crate_A_big']], 'Répare les tiens, mine ceux d’en face.'),
  T('chevalerie', 'Chevalerie', 'cheval', 3, 8, 'elevage armures', [['u', 'Chevalier', 'chevalier']], 'Une charge qui renverse les tireurs.'),

  T('ordre', 'Ordre sacré', 'fer', 4, 6, 'foi armures', [['u', 'Paladin', 'paladin']], 'L’infanterie la plus résistante.'),
  T('poudre', 'Poudre', 'tir', 4, 3, 'alchimie arbalete', [['u', 'Fusilier', 'fusilier']], 'Les armures ne protègent plus.'),
  T('trebuchet', 'Contrepoids', 'siege', 4, 4, 'catapultes genie', [['u', 'Trébuchet', 'trebuchet']], 'Tire de plus loin que n’importe quelle tour.'),
  T('fortif', 'Fortifications', 'pierre', 4, 5, 'genie', [['b', 'Tour à catapulte', 'building_tower_catapult_blue'], ['e', 'Murs : +50 %', 'wall_straight']], 'La ville peut se défendre presque seule.'),

  T('canons', 'Canons', 'siege', 5, 4, 'poudre catapultes', [['u', 'Canon', 'canon'], ['b', 'Tour à canon', 'building_tower_cannon_blue']], 'Aucun mur ne tient longtemps.'),
  T('dragons', 'Dragons', 'cheval', 5, 8, 'poudre tirmonte', [['u', 'Dragon', 'dragon']], 'Le fusil et le galop.') ];
export const PAR = Object.fromEntries(RECHERCHES.map(r => [r.id, r]));
export const VOIES = { Cavalerie: 'elevage ecriture chevalerie tirmonte dragons', Forteresse: 'maconnerie archerie ecriture arbalete fortif foi', Assaut: 'beliers catapultes armures etendards trebuchet tactique', Poudre: 'ecriture moulins universite poudre canons', Croisade: 'herbes foi ordre chevalerie' };
// Vitesse de recherche : une seule à la fois, au Forum ; la Bibliothèque et l'Université l'accélèrent.
export const VITE = { ecriture: .5, universite: .5 };
export const total = ids => ids.reduce((s, id) => { for (const [k, n] of Object.entries(PAR[id].prix)) s[k] = (s[k] || 0) + n; return s; }, {});
export const avec = (ids, deja = []) => { const s = [...deja], v = id => { if (s.includes(id)) return; PAR[id].de.forEach(v); s.push(id); }; ids.forEach(v); return s; };
export function calendrier(plan) { let t = 0, v = 1; return plan.map(id => { const d = PAR[id].duree / v, r = { id, de: t, a: t + d }; t += d; v += VITE[id] || 0; return r; }); }
