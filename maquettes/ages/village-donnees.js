// Le village (specs/ages.md) : bâtiments, prix et rendements. Valeurs de départ, à régler plus tard.
export const RES = { bois: ['Bois', 'Wood_Planks_Stack_Medium'], nourriture: ['Nourriture', 'Food_Pile_Medium'], pierre: ['Pierre', 'Stone_Bricks_Stack_Medium'], or: ['Or', 'Gold_Bars_Stack_Small'] };
export const DEPART = { bois: 160, nourriture: 90, pierre: 60, or: 20 };
// Ce que vaut une charge une fois déposée, et où elle va. Chaque transformation est facultative et rapporte plus.
export const CHARGE = { rondin: ['bois', 10], planches: ['bois', 15], baies: ['nourriture', 8], ble: ['nourriture', 10], farine: ['nourriture', 15], pain: ['nourriture', 22], pierre: ['pierre', 10], or: ['or', 8] };
// lot = charges travaillées puis livrées d'un coup. r = place prise au sol ; sec = durée du chantier à deux paysans ; de / vers = transformation ; max = charges en attente devant la porte
export const BATS = {
  forum: { nom: 'Forum', r: 5.2, prix: {}, sec: 0, loge: 10, mot: 'Le cœur du village. Les paysans s’y forment.' },
  maison: { nom: 'Maison', r: 3.2, prix: { bois: 40 }, sec: 15, loge: 5, mot: 'Loge 5 personnes.' },
  ferme: { nom: 'Ferme', r: 5, prix: { bois: 50 }, sec: 14, plat: 1, places: 3, mot: 'Le blé repousse sans fin. Trois paysans au plus.' },
  scierie: { nom: 'Scierie', r: 4.3, prix: { bois: 80, pierre: 20 }, sec: 24, de: 'rondin', vers: 'planches', geste: 'scier', dure: 1.7, lot: 3, max: 9, mot: 'Un rondin de 10 devient 15 de planches.' },
  moulin: { nom: 'Moulin', r: 3.7, prix: { bois: 80, pierre: 20 }, sec: 24, de: 'ble', vers: 'farine', geste: 'moudre', dure: 1.7, lot: 3, max: 9, mot: 'Un blé de 10 devient 15 de farine.' },
  boulangerie: { nom: 'Boulangerie', r: 4.1, prix: { bois: 70, pierre: 40 }, sec: 26, de: 'farine', vers: 'pain', geste: 'moudre', dure: 1.7, lot: 3, max: 9, mot: 'Une farine de 15 devient 22 de pain.' },
  entrepot: { nom: 'Entrepôt', r: 5, prix: { bois: 50 }, sec: 14, mot: 'Reçoit le bois, la pierre et l’or. À poser près des arbres ou des rochers.' },
  grenier: { nom: 'Grenier', r: 4, prix: { bois: 50 }, sec: 14, mot: 'Reçoit la nourriture. À poser près des fermes.' },
  caserne: { nom: 'Caserne', r: 5.2, prix: { bois: 120, pierre: 60, or: 20 }, sec: 30, mot: 'Pour l’armée, pas dans cette maquette.' },
  tour: { nom: 'Tour', r: 3.4, prix: { bois: 30, pierre: 100 }, sec: 40, mot: 'Pour la défense, pas dans cette maquette.' } };
export const PAYSAN = { prix: 30, sec: 8 }, RECOLTE = { bois: 6, pierre: 7, or: 8, baies: 4.5, ferme: 5 }, REPOUSSE = 9, TAS = 150; // secondes par charge ; un épi toutes les 9 s ; contenu d'un tas plein
