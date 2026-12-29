// Arbre de recherche sans âges (specs/ages.md) : 30 découvertes. Valeurs de départ, à régler plus tard.
// don = [sorte, nom, image] ; sortes : u = unité, b = bâtiment, a = amélioration achetée par bataillon, e = effet pour tout le royaume.
export const BRANCHES = { terre: ['Économie', '#5f8f3a'], savoir: ['Savoir et foi', '#7a5aa6'], fer: ['Mêlée', '#b4472f'], tir: ['Tir', '#2f7f7a'], cheval: ['Cavalerie', '#b07a1e'], pierre: ['Remparts', '#66707d'], siege: ['Siège', '#8a5a3c'] };
export const DEPART = [['b', 'Forum', 'building_townhall_blue'], ['b', 'Maison', 'building_home_A_blue'], ['b', 'Caserne', 'building_barracks_blue'], ['u', 'Paysan', 'paysan'], ['u', 'Lanceur de cailloux', 'lanceur'], ['u', 'Guerrier', 'guerrier']];
const C = [60, 120, 210, 340, 540, 780]; // savoir, par colonne
const T = (id, nom, br, c, l, de, don, coup, mot) => ({ id, nom, br, c, l, de: de ? de.split(' ') : [], don, coup, mot, prix: C[c] });
export const RECHERCHES = [
  T('agriculture', 'Agriculture', 'terre', 0, 1, '', [['b', 'Ferme', 'ferme']], 'Récolter 200 de nourriture', 'La nourriture ne s’épuise plus.'),
  T('herbes', 'Herboristerie', 'savoir', 0, 0, '', [['u', 'Druide', 'druide']], 'Avoir 5 blessés en même temps', 'Les bataillons se soignent près de lui.'),
  T('charpente', 'Charpenterie', 'terre', 0, 3, '', [['b', 'Scierie', 'building_lumbermill_blue'], ['b', 'Mirador', 'building_watchtower_blue'], ['b', 'Palissade', 'fence_wood_straight']], 'Couper 300 de bois', 'Le bois rentre plus vite, première défense.'),
  T('mines', 'Mines', 'terre', 0, 5, '', [['b', 'Mine', 'building_mine_blue']], 'Découvrir un gisement', 'Ouvre la pierre et le fer.'),
  T('lances', 'Lances', 'fer', 0, 7, '', [['u', 'Lancier', 'lancier']], 'Former 2 bataillons', 'La réponse la moins chère à la cavalerie.'),

  T('moulins', 'Moulins', 'terre', 1, 2, 'agriculture charpente', [['b', 'Moulin', 'building_windmill_blue'], ['e', 'Fermes : +25 %', 'ferme']], 'Posséder 4 fermes', 'De quoi nourrir une plus grande armée.'),
  T('ecriture', 'Écriture', 'savoir', 1, 1, 'agriculture', [['b', 'Bibliothèque', 'bibliotheque'], ['e', '+30 savoir / min', 'bibliotheque']], 'Loger 20 paysans', 'Investir tôt pour chercher plus vite ensuite.'),
  T('archerie', 'Archerie', 'tir', 1, 3, 'charpente', [['b', 'Champ de tir', 'building_archeryrange_blue'], ['u', 'Archère', 'archer']], 'Abattre 3 ennemis à coups de cailloux', 'Le premier vrai tir à distance.'),
  T('beliers', 'Béliers', 'siege', 1, 4, 'charpente', [['b', 'Atelier de siège', 'building_workshop_blue'], ['u', 'Bélier', 'belier'], ['e', 'Échelles d’assaut', 'ladder']], 'Détruire un bâtiment à l’arme blanche', 'De quoi forcer une porte et escalader un mur.'),
  T('maconnerie', 'Maçonnerie', 'pierre', 1, 5, 'mines', [['b', 'Rempart', 'wall_straight'], ['b', 'Porte', 'wall_straight_gate'], ['b', 'Tour', 'building_tower_A_blue']], 'Récolter 200 de pierre', 'Les tireurs montent : portée +25 % ou +50 %.'),
  T('forge', 'Forge', 'fer', 1, 6, 'mines', [['b', 'Forge', 'building_blacksmith_blue'], ['u', 'Homme d’armes', 'epee'], ['a', 'Lames forgées', 'sword_1handed']], 'Récolter 200 de fer', 'La mêlée devient sérieuse.'),
  T('etendards', 'Étendards', 'fer', 1, 7, 'lances', [['a', 'Porte-étendard', 'flag_blue']], 'Gagner un combat sans perdre de bataillon', 'Un bataillon réduit se complète peu à peu, hors combat.'),
  T('elevage', 'Élevage', 'cheval', 1, 8, 'agriculture', [['b', 'Écurie', 'building_stables_blue'], ['u', 'Éclaireur', 'eclaireur']], 'Explorer un quart de la carte', 'Voir loin, piller les paysans isolés.'),

  T('foi', 'Foi', 'savoir', 2, 0, 'herbes ecriture', [['b', 'Église', 'building_church_blue'], ['u', 'Moine', 'moine']], 'Soigner 500 points de vie', 'Soins rapides, même en plein combat.'),
  T('commerce', 'Commerce', 'terre', 2, 1, 'moulins ecriture', [['b', 'Marché', 'building_market_blue'], ['u', 'Chariot marchand', 'cart_merchant_blue_accent']], 'Construire 6 maisons', 'Échanger ce qu’on a en trop.'),
  T('catapultes', 'Catapultes', 'siege', 2, 4, 'beliers forge', [['u', 'Catapulte', 'catapulte']], 'Enfoncer une porte au bélier', 'Abat les murs, et ceux qui sont dessus.'),
  T('armures', 'Armures', 'fer', 2, 6, 'forge lances', [['u', 'Hallebardier', 'hallebardier'], ['a', 'Armures lourdes', 'shield_badge_color']], 'Équiper un bataillon de lames forgées', 'Tenir plus longtemps, sauf face aux fusils.'),
  T('tactique', 'Tactique', 'fer', 2, 7, 'etendards ecriture', [['e', 'Formation serrée', 'shield_round_barbarian'], ['e', 'Expérience : +50 %', 'flag_blue']], 'Amener un bataillon au niveau 2', 'Ligne, colonne ou carré contre les charges.'),
  T('tirmonte', 'Tir monté', 'cheval', 2, 8, 'elevage archerie', [['u', 'Archère montée', 'archerMonte']], 'Former 2 bataillons d’éclaireurs', 'Harceler sans jamais se laisser rattraper.'),

  T('universite', 'Université', 'savoir', 3, 1, 'commerce', [['b', 'Université', 'universite'], ['e', '+40 savoir / min', 'universite']], 'Garder une bibliothèque 5 minutes', 'Pour viser la fin de l’arbre.'),
  T('alchimie', 'Alchimie', 'savoir', 3, 2, 'ecriture forge', [['a', 'Flèches enflammées', 'arrow_bow_bundle']], 'Perdre un bâtiment, ou en détruire un', 'Dégâts de feu : bâtiments et engins.'),
  T('arbalete', 'Arbalètes', 'tir', 3, 3, 'archerie forge', [['u', 'Arbalétrier', 'arbalete']], 'Former 3 bataillons d’archères', 'Perce les armures.'),
  T('genie', 'Génie', 'pierre', 3, 5, 'maconnerie forge', [['u', 'Sapeur', 'sapeur'], ['e', 'Murs réparés', 'crate_A_big']], 'Perdre un pan de mur', 'Répare les tiens, mine ceux d’en face.'),
  T('chevalerie', 'Chevalerie', 'cheval', 3, 8, 'elevage armures', [['u', 'Chevalier', 'chevalier']], 'Atteindre 10 cavaliers', 'Une charge qui renverse les tireurs.'),

  T('ordre', 'Ordre sacré', 'fer', 4, 6, 'foi armures', [['u', 'Paladin', 'paladin']], 'Amener un bataillon au niveau 3', 'L’infanterie la plus résistante.'),
  T('poudre', 'Poudre', 'tir', 4, 3, 'alchimie arbalete', [['u', 'Fusilier', 'fusilier']], 'Mettre le feu à 3 bâtiments', 'Les armures ne protègent plus.'),
  T('trebuchet', 'Contrepoids', 'siege', 4, 4, 'catapultes genie', [['u', 'Trébuchet', 'trebuchet']], 'Abattre 3 pans de mur', 'Tire de plus loin que n’importe quelle tour.'),
  T('fortif', 'Fortifications', 'pierre', 4, 5, 'genie', [['b', 'Tour à catapulte', 'building_tower_catapult_blue'], ['e', 'Murs : +50 %', 'wall_straight']], 'Repousser un assaut depuis un rempart', 'La ville peut se défendre presque seule.'),

  T('canons', 'Canons', 'siege', 5, 4, 'poudre catapultes', [['u', 'Canon', 'canon'], ['b', 'Tour à canon', 'building_tower_cannon_blue']], 'Récolter 1 000 de fer', 'Aucun mur ne tient longtemps.'),
  T('dragons', 'Dragons', 'cheval', 5, 8, 'poudre tirmonte', [['u', 'Dragon', 'dragon']], 'Former 2 bataillons de fusiliers', 'Le fusil et le galop.') ];
export const PAR = Object.fromEntries(RECHERCHES.map(r => [r.id, r]));
export const VOIES = { Cavalerie: 'elevage ecriture chevalerie tirmonte dragons', Forteresse: 'maconnerie archerie ecriture arbalete fortif foi', Assaut: 'beliers catapultes armures etendards trebuchet tactique', Poudre: 'ecriture moulins universite poudre canons', Croisade: 'herbes foi ordre chevalerie' };
// Savoir par minute : le Forum, puis ce que les découvertes ajoutent. Un coup de pouce réussi retire 30 % du prix.
export const SAVOIR = { base: 60, ecriture: 30, universite: 40, coup: .3 };
export const avec = (ids, deja = []) => { const s = [...deja], v = id => { if (s.includes(id)) return; PAR[id].de.forEach(v); s.push(id); }; ids.forEach(v); return s; };
export function calendrier(plan, coups) { let t = 0, s = SAVOIR.base; return plan.map(id => { const d = PAR[id].prix * (coups ? 1 - SAVOIR.coup : 1) / s, r = { id, de: t, a: t + d }; t += d; s += SAVOIR[id] || 0; return r; }); }
