// Les classes du jeu (validées le 29/12) : modèle KayKit, armes, gestes et valeurs de la maquette des remparts (à régler plus tard).
export const ROLES = {
  melee: { nom: 'Mêlée', fort: ['lance'], phrase: 'les lances' }, lance: { nom: 'Lances', fort: ['cavalerie'], phrase: 'la cavalerie' }, tir: { nom: 'Tir', fort: ['melee'], phrase: 'la mêlée' },
  cavalerie: { nom: 'Cavalerie', fort: ['tir', 'siege'], phrase: 'le tir et les engins' }, siege: { nom: 'Siège', fort: [], phrase: 'les murs et les tours' }, soutien: { nom: 'Soutien', fort: [], phrase: '' } };
// att = gestes d'une attaque, coup = [geste, seconde] où elle part ; tenu = bras au repos (equipement.js) ; por = portée de tir au sol
const EPEE = { pv: 80, deg: 13, cad: 1.4, vit: 3.3 }, ARC = { att: ['Ranged_Bow_Draw', 'Ranged_Bow_Release'], coup: .12, vise: 'Ranged_Bow_Aiming_Idle' }, FEU = { att: ['Ranged_2H_Shoot'], coup: .06, vise: 'Ranged_2H_Aiming' };
export const CLASSES = {
  guerrier: { nom: 'Guerrier', role: 'melee', p: 'Barbarian', d: 'axe_1handed', g: 'shield_round_barbarian', att: ['Melee_1H_Attack_Chop'], ...EPEE, pv: 70, note: 'Rapide à former, pas cher.' },
  epee: { nom: 'Homme d’armes', pluriel: 'Hommes d’armes', role: 'melee', p: 'Knight', d: 'sword_1handed', g: 'shield_badge_color', att: ['Melee_1H_Attack_Slice_Diagonal'], ...EPEE, pv: 105, deg: 15, note: 'Solide, tient un passage.' },
  paladin: { nom: 'Paladin', role: 'melee', p: 'Paladin_with_Helmet', d: 'paladin_hammer', g: 'paladin_shield', att: ['Melee_1H_Attack_Chop'], ...EPEE, pv: 150, deg: 20, note: 'Le plus résistant, cher et lent à former.' },
  lancier: { nom: 'Lancier', role: 'lance', p: 'Rogue', d: 'spear_A', att: ['Melee_2H_Attack_Stab'], tenu: { r: 'porte' }, ...EPEE, pv: 65, deg: 12, all: 2.9, note: 'Arrête une charge à cheval.' },
  hallebardier: { nom: 'Hallebardier', role: 'lance', p: 'Knight', d: 'halberd', att: ['Melee_2H_Attack_Stab'], tenu: { r: 'porte' }, ...EPEE, pv: 95, deg: 17, all: 2.9, note: 'Même rôle, en armure.' },
  lanceur: { nom: 'Lanceur de cailloux', pluriel: 'Lanceurs de cailloux', role: 'tir', p: 'Caveman', d: 'rock_single_C', att: ['Throw'], coup: .5, pv: 45, deg: 9, cad: 2, vit: 3.4, por: 10, proj: 'caillou', note: 'Disponible dès le début, presque gratuit.' },
  archer: { nom: 'Archère', role: 'tir', p: 'Ranger', g: 'bow_withString', ...ARC, tenu: { l: 'arc' }, pv: 50, deg: 13, cad: 2, vit: 3.4, por: 15, proj: 'fleche', note: 'Tire vite et loin.' },
  arbalete: { nom: 'Arbalétrier', role: 'tir', p: 'Rogue_Hooded', d: 'crossbow_2handed', ...FEU, tenu: { r: 'porte' }, pv: 60, deg: 24, cad: 3.4, vit: 3.2, por: 16, proj: 'carreau', note: 'Frappe fort, recharge lentement.' },
  fusilier: { nom: 'Fusilier', role: 'tir', p: 'ToySoldier', d: 'ToySoldier_Rifle', ...FEU, tenu: { r: 'porte' }, pv: 65, deg: 32, cad: 4, vit: 3.2, por: 18, proj: 'balle', note: 'La plus longue portée à pied.' },
  eclaireur: { nom: 'Éclaireur', role: 'cavalerie', cheval: 'eclaireur', pv: 90, deg: 13, cad: 1.3, vit: 9.5, note: 'Voit loin et rattrape tout.' },
  archerMonte: { nom: 'Archère montée', pluriel: 'Archères montées', role: 'cavalerie', cheval: 'archer', pv: 85, deg: 12, cad: 2.2, vit: 8.5, por: 13, proj: 'fleche', note: 'Tire puis s’éloigne.' },
  chevalier: { nom: 'Chevalier', role: 'cavalerie', cheval: 'chevalier', pv: 170, deg: 26, cad: 1.5, vit: 8.5, all: 3.6, note: 'Sa charge renverse les tireurs.' },
  dragon: { nom: 'Dragon', role: 'cavalerie', cheval: 'dragon', pv: 130, deg: 26, cad: 3.4, vit: 8.5, por: 14, proj: 'balle', note: 'Un fusil au galop.' },
  belier: { nom: 'Bélier', role: 'siege', engin: 'belier', pv: 260, deg: 45, cad: 2.4, vit: 2.6, note: 'Enfonce une porte, craint les cavaliers.' },
  catapulte: { nom: 'Catapulte', role: 'siege', engin: 'catapulte', pv: 170, deg: 55, cad: 5, vit: 2.4, por: 34, note: 'Abat un mur de loin.' },
  trebuchet: { nom: 'Trébuchet', role: 'siege', engin: 'trebuchet', pv: 200, deg: 90, cad: 8, vit: 1.6, por: 45, note: 'Plus loin et plus fort, très lent.' },
  canon: { nom: 'Canon', role: 'siege', engin: 'canon', pv: 190, deg: 80, cad: 6, vit: 2.4, por: 38, note: 'Tir droit, dévaste les murs.' },
  paysan: { nom: 'Paysan', role: 'soutien', p: 'Farmer_A', d: 'pitchfork', att: ['Digging'], tenu: { r: 'porte' }, pv: 35, deg: 4, cad: 1.6, vit: 4, note: 'Récolte et construit.' },
  druide: { nom: 'Druide', role: 'soutien', p: 'Druid', d: 'druid_staff', att: ['Ranged_Magic_Raise'], tenu: { r: 'porte' }, pv: 50, deg: 0, cad: 3, vit: 4, note: 'Soigne au début de la partie.' },
  moine: { nom: 'Moine', role: 'soutien', p: 'Cleric', d: 'Cleric_Mace', att: ['Ranged_Magic_Raise'], pv: 65, deg: 0, cad: 3, vit: 4, note: 'Soigne plus vite.' },
  sapeur: { nom: 'Sapeur', role: 'soutien', p: 'Engineer', d: 'engineer_Wrench', att: ['Hammering'], pv: 60, deg: 6, cad: 1.4, vit: 3.2, note: 'Répare les murs, mine ceux d’en face.' } };
export const HAUTEUR = { mur: 1.25, tour: 1.5, abri: .4, echelle: 1.8 }, BONUS = 1.6; // portée en hauteur, part des tirs d'en bas reçue, dégâts subis sur une échelle, avantage de rôle
