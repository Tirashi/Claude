/* Le lutin personnalisable : têtes, corps et animations KayKit (lourd/lutins.js), chapeaux et accessoires faits maison dans accessoires.js.
   Lutin.faire(look) rend { g, look, habiller(look), jouer(nom, { bras, allure }), mimer(nom), maj(dt) } ; g : pieds à 0, regarde vers +z, haut d'environ 1.
   Les bras s'animent à part du reste : on porte, on prend, on lance ou on salue en marchant.
   Têtes et tenues du bundle (lourd/kaykit-persos.js) : même squelette, donc tout se mélange ; « teint » : couleurs d'origine, ou celles du lutin.
   look = { tete, chapeau, tenue (le haut), bas, acc: [], teint, taille, carrure, tunique, pantalon, cuir, accent, cheveux, peau } ; Lutin.propre(x) nettoie un look venu d'ailleurs. */
'use strict';
const Lutin = (() => {
  const R = PERSOS.kay, CREME = '#fff4e2', OR = '#f0b233', BLANC = '#ffffff';
  const TETES = { court: ['Knight', 'Cheveux courts'], long: ['Mage', 'Cheveux longs'], moustache: ['Ranger', 'Moustache'], barbu: ['Barbarian', 'Grande barbe'], capuche: ['Rogue_Hooded', 'Capuche'] };
  /* têtes du bundle : [pièce, nom, zone de couleur des cheveux ou null, a : ses propres oreilles ou un masque]. Une zone : [teinte min, max, saturation min, max, clarté min, max] */
  const TETES_B = { tresse: ['Helper_A/Helper_A_Head', 'Queue de cheval', [.07, .16, .55, 1, .3, .75], 1], roux: ['Helper_B/Helper_B_Head', 'Mèche rousse', [.05, .13, .6, 1, 0, .67], 1], sage: ['Lorekeeper/Lorekeeper_Head', 'Vieux sage', [.4, .7, 0, 1, .5, 1]], sorciere: ['Witch/Witch_Head', 'Cheveux roses', [.93, 1.03, .3, 1, 0, .8]], couettes: ['MagicalGirl/MagicalGirl_Head', 'Couettes à rubans', [.08, .16, .5, 1, 0, .8]], bleue: ['Protagonist_A/Protagonist_A_Head', 'Casquette rose', [.45, .55, .2, 1, 0, .75]], bandana: ['Protagonist_B/Protagonist_B_Head', 'Bandana', [.52, .63, .4, 1, 0, .75]], rando: ['Hiker/Hiker_Head', 'Barbe courte', [0, .09, .3, .75, 0, .6]], mecano: ['Engineer/Engineer_Head', 'Barbe en pointe', [0, .1, .7, 1, 0, .6]], fermier: ['Farmer_A/Farmer_A_Head', 'Barbe de fermier', [0, .09, .3, .75, 0, .6]], pilote: ['Driver/Driver_Head', 'Crête', [0, .09, .15, .75, 0, .6]], espace: ['SpaceRanger/SpaceRanger_Head', 'Coupe en brosse', [0, .09, .15, .75, 0, .6]], parade: ['ToySoldier/ToySoldier_Head', 'Joues roses', [0, .13, .1, .7, 0, .45]], ninja: ['Ninja/Ninja_Head', 'Chignon', [0, 1.1, 0, .12, 0, .3]], heros: ['Superhero/Superhero_Head', 'Masque de héros', [0, .09, .3, .75, 0, .6], 1], clown: ['Clown/Clown_Head', 'Clown', [.45, .6, .5, 1, 0, .9], 1], dino: ['MonsterCostume/MonsterCostume_Head', 'Dinosaure', null, 1], nounours: ['Animatronic_Normal/Animatronic_Normal_Head', 'Ours en peluche', null, 1], robot: ['Robot_One/Robot_One_Head', 'Robot', null, 1], heaume: ['Paladin_with_Helmet/Paladin_Helmet', 'Heaume ailé', null, 1] };
  for (const k in TETES_B) TETES[k] = TETES_B[k];
  const CHAPEAUX = { noel: 'Bonnet de Noël', vert: 'Bonnet de lutin', bonnet: 'Bonnet à ta couleur', raye: 'Bonnet rayé', bois: 'Bois de renne', houx: 'Couronne de houx', oreilles: 'Cache-oreilles', etoile: 'Étoile du sapin', ours: "Tête d'ours", casquette: 'Casquette', paille: 'Chapeau de paille', magie: 'Chapeau de sorcière', mage: 'Chapeau de magicien', shako: 'Shako', bibi: 'Mini-chapeau', heaume: 'Heaume de chevalier', viking: 'Casque à cornes', couronne: 'Couronne aux os', espace: "Casque de l'espace", mineur: 'Casque de mineur', velo: 'Casque de vélo', essai: 'Casque de cascadeur', aviateur: "Lunettes d'aviateur", bandeau: 'Bandeau de ninja', sport: 'Bandeau de sport', rien: 'Sans chapeau' };
  /* chapeaux du bundle : [pièces, zone qui prend la couleur du lutin en « Mes couleurs », couleur imposée à cette zone] */
  const VERT = [.35, .55, .5, 1, 0, .6], BONNET = 'Helper_B/Helper_B_Hat';
  const CHAPEAUX_B = { noel: [[BONNET], VERT, '#d2342a'], vert: [[BONNET], VERT, '#2f9a5c'], bonnet: [[BONNET], VERT, 'tunique'], raye: [[BONNET], VERT], casquette: [['Hiker/Hiker_Hat'], [.5, .65, .4, 1, 0, .8]], paille: [['Farmer_A/Farmer_A_Hat']], magie: [['Witch/Witch_Hat'], [.03, .13, .5, 1, 0, .8]], mage: [['Mage/Mage_Hat'], [.6, .8, .15, 1, 0, .8]], shako: [['ToySoldier/ToySoldier_Hat'], [.95, 1.04, .5, 1, 0, .8]], bibi: [['Clown/Clown_Hat'], [.95, 1.04, .5, 1, 0, .8]], heaume: [['Knight/Knight_Helmet', 'Knight/Knight_HelmetVisor']], viking: [['Skeleton_Warrior/Skeleton_Warrior_Helmet']], couronne: [['Necromancer/Necromancer_Crown']], espace: [['SpaceRanger_FlightMode/SpaceRanger_Helmet'], [.02, .16, .5, 1, 0, .9]], mineur: [['mining_helmet/mining_helmet'], [.08, .16, .5, 1, 0, .85]], velo: [['bicycle_helmet/bicycle_helmet'], [.17, .32, .2, 1, .2, .9]], essai: [['Dummy/Dummy_Helmet']], aviateur: [['Engineer/Engineer_Goggles']], bandeau: [['Ninja/Ninja_Headband'], [.95, 1.08, .3, 1, 0, .8]], sport: [['ActionFigure/ActionFigure_Headband'], [.93, 1.06, .4, 1, 0, .9]] };
  const ACC = { lunettes: 'Grandes lunettes', rondes: 'Lunettes rondes', demi: 'Demi-lunes', noires: 'Lunettes noires', nuit: 'Lunettes de nuit', nez: 'Nez rouge', barbe: 'Fausse barbe', masque: 'Masque de ninja', echarpe: 'Écharpe', foulard: 'Grand foulard', tablier: 'Tablier', grelots: 'Grelots', cape: 'Cape', heros: 'Cape de héros', sac: 'Sac de randonnée', voyage: 'Sac de voyage', cartable: 'Cartable', outils: "Sac d'outils", potions: 'Sac à potions', carquois: 'Carquois', reacteur: 'Sac à réaction', ailes: 'Ailes de chauve-souris', queue: 'Queue de diablotin' };
  const ACC_B = { lunettes: ['Protagonist_A/Protagonist_A_Glasses'], rondes: ['Witch/Witch_Glasses'], demi: ['Lorekeeper/Lorekeeper_Glasses'], noires: ['Driver/Driver_Sunglasses'], nuit: ['Marksman/Marksman_NightvisionGoggles'], masque: ['Ninja/Ninja_Mask'], foulard: ['Skeleton_Warrior/Skeleton_Warrior_Cloak'], heros: ['Superhero/Superhero_Cape'], sac: ['Hiker/Hiker_Backpack'], voyage: ['Lorekeeper/Lorekeeper_Backpack'], cartable: ['Protagonist_A/Protagonist_A_Backpack'], outils: ['Engineer/Engineer_Backpack'], potions: ['Druid/Druid_Backpack'], carquois: ['Ranger/Ranger_Quiver'], reacteur: ['', '_WingLeft', '_WingRight'].map(x => 'SpaceRanger_FlightMode/SpaceRanger_' + (x ? 'JetPack' : 'Jetpack') + x), ailes: ['Vampire/Vampire_WingLeft', 'Vampire/Vampire_WingRight'], queue: ['Tiefling/Tiefling_Tail'] };
  const SEULS = [['sac', 'voyage', 'cartable', 'outils', 'potions', 'carquois', 'reacteur'], ['lunettes', 'rondes', 'demi', 'noires', 'nuit']];   // un seul sac et une seule paire de lunettes à la fois
  const avecAcc = (l, k) => l.includes(k) ? l.filter(a => a !== k) : [...l.filter(a => !SEULS.some(s => s.includes(k) && s.includes(a))), k];
  /* Les cinq corps du pack, mis aux couleurs du lutin. Une règle par corps : (h, s, l, x, L) → couleur ; x = distance à l'axe (bras tendus), pour séparer manches et mains. */
  const TENUES = { lutin: ['Mage', 'Tunique de lutin'], foulard: ['Ranger', 'Chemise à foulard'], pelerine: ['Rogue_Hooded', 'Grand col'], froid: ['Barbarian', 'Grand froid'], soldat: ['Knight', 'Soldat de bois'] };
  /* tenues du bundle : [personnage, nom, zone de la première couleur, de la deuxième, du pantalon, le pantalon prend la première couleur] */
  const V0 = [.35, .55, .5, 1, 0, .6], BLEU = [.5, .66, .3, 1, 0, .75], OCRE = [.05, .16, .25, 1, 0, .8], GRIS = [0, 1.1, 0, .13, .12, .85], ROUGE = [.93, 1.045, .5, 1, 0, .9];
  const TENUES_B = { atelier: ['Helper_B', "Lutin de l'atelier", V0, [.08, .13, .3, .6, .7, 1], [.9, 1.02, .4, 1, 0, .7]], parade: ['ToySoldier', 'Habit de parade', ROUGE, [.08, .15, .6, 1, 0, .8], BLEU], sage: ['Lorekeeper', 'Robe de sage', [.4, .66, .12, 1, 0, .75], [.05, .13, .3, .7, .45, .9], [0, .1, .1, .45, 0, .6]], rando: ['Hiker', 'Randonneur', [.08, .17, .6, 1, 0, .8], BLEU, [0, 1.1, 0, .13, 0, .6]], meca: ['Engineer', 'Mécano', GRIS, OCRE, OCRE], pilote: ['Driver', 'Blouson de pilote', [.02, .1, .8, 1, 0, .67], null, [.5, .66, .1, 1, 0, .6]], fermier: ['Farmer_A', 'Salopette', BLEU, null, BLEU, 1], baskets: ['Protagonist_A', 'Blouson rose', [.86, 1, .6, 1, 0, .92], null, BLEU], teddy: ['Protagonist_B', 'Veste jaune', [.07, .15, .5, 1, 0, .8], [.7, .9, .15, 1, 0, .8], [.5, .66, .1, 1, 0, .6]], sorciere: ['Witch', 'Tablier et jupe', [.03, .12, .65, 1, 0, .67], [.14, .28, .2, 1, 0, .7]], magique: ['MagicalGirl', 'Robe à nœud', [.93, 1.045, .5, 1, 0, .92], null, ROUGE, 1], heros: ['Superhero', 'Super-héros', BLEU, ROUGE, BLEU, 1], espace: ['SpaceRanger', "Combinaison de l'espace", [.02, .1, .6, 1, 0, .8], [0, 1.1, 0, .13, 0, .5], [.5, .66, .1, 1, 0, .5]], ninja: ['Ninja', 'Ninja', GRIS, ROUGE, [0, .1, 0, .6, 0, .6]], clown: ['Clown', 'Clown', [.17, .38, .3, 1, 0, .8], [.45, .6, .5, 1, 0, .7], [.08, .15, .7, 1, 0, .8]], dino: ['MonsterCostume', 'Pyjama dinosaure', [.2, .5, .3, 1, 0, .8], null, [.2, .5, .3, 1, 0, .8], 1], nounours: ['Animatronic_Normal', 'Ours en peluche', [.62, .8, .3, 1, 0, 1]], robot: ['Robot_One', 'Robot', GRIS, OCRE, GRIS, 1], paladin: ['Paladin_with_Helmet', 'Armure dorée', OCRE, BLEU, OCRE, 1] };
  for (const k in TENUES_B) TENUES[k] = TENUES_B[k];
  const BAS = { lutin: 'Bottes de lutin', foulard: "Bottes d'archer", pelerine: 'Bottes à revers', froid: 'Bottes fourrées', soldat: 'Bottes de soldat', atelier: "Collant d'atelier", parade: 'Pantalon de parade', sage: 'Sandales de sage', rando: 'Chaussures de marche', meca: 'Pantalon de mécano', pilote: 'Jean de pilote', fermier: 'Bottes de jardin', baskets: 'Jean et baskets', teddy: 'Jean retroussé', sorciere: 'Bottines de sorcière', magique: 'Bottes étoilées', heros: 'Bottes de héros', espace: "Bottes de l'espace", ninja: 'Jambières de ninja', clown: 'Pantalon de clown', dino: 'Pattes de dinosaure', nounours: "Pattes d'ours", robot: 'Jambes de robot', paladin: 'Jambières dorées' };
  const LOGO = { Protagonist_A: [.12, .84, 1.02], Protagonist_B: [.12, .7, 1.05], Driver: [.1, .7, 1.05] };
  const dans = (z, h, s, l) => !!z && (h >= z[0] && h <= z[1] || h + 1 <= z[1]) && s >= z[2] && s <= z[3] && l >= z[4] && l <= z[5];
  const TEINTS = { origine: ["D'origine"], mien: ['Mes couleurs'] };   // couleurs des têtes et tenues du bundle
  const TAILLES = { petit: ['Petit', .9], moyen: ['Moyen', 1], grand: ['Grand', 1.1] }, CARRURES = { mince: ['Mince', .92], normal: ['Normal', 1], rond: ['Rond', 1.16] };
  const COULEURS = {
    tunique: ['Tunique', ['#c93a2b', '#2f8f5b', '#2f7fd0', '#e0a21f', '#8a55c4', '#e0709a', '#1f9aa3', '#e8773a', '#f1e6d2', '#3c4354']],
    accent: ['Deuxième couleur : col, écharpe, tablier, cape…', ['#fff4e2', '#c93a2b', '#2f8f5b', '#2f7fd0', '#e0a21f', '#8a55c4', '#e0709a', '#3c4354']],
    pantalon: ['Pantalon', ['#2c5a45', '#7a2a22', '#2b4a78', '#6b4b2c', '#5a3f78', '#d9cdb8', '#33363f']],
    cuir: ['Ceinture et bottes', ['#5a3521', '#2a2320', '#8a4a2a', '#7a2a22', '#d8b98a']],
    cheveux: ['Cheveux et barbe', ['#7a4524', '#3b2a22', '#d98a3a', '#e6c07a', '#b5452a', '#f1ece2', '#4f7fc0', '#d977a8']],
    peau: ['Peau', ['#ffd9ba', '#f3c49c', '#dba475', '#b97b4e', '#8d5a3b', '#5f3b28']],
  };
  let mat, matR, matS; const mats = () => { if (!mat) { mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, skinning: true }); matR = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: 2 }); matS = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: 2, skinning: true }); } };
  const ta = new THREE.Color(), tb = new THREE.Color(), tc = {};
  /* nuance de la couleur voulue, en gardant le clair-obscur peint dans la texture d'origine */
  const teinte = (hex, l, ref) => { tb.set(hex).getHSL(tc); return tb.setHSL(tc.h, tc.s, Math.min(.97, Math.max(.03, tc.l * (.45 + .55 * l / ref)))); };
  const cache = new Map();
  function geometrie(nom, regle, cle, coupe) {   // coupe : hauteur au-dessus de laquelle les cheveux sont aplatis sous le chapeau
    const k = nom + cle + coupe; let g = cache.get(k); if (g) { cache.delete(k); cache.set(k, g); return g; }
    const p = R.pieces[nom], q = new Uint16Array(octets(p.p)), n = new Int8Array(octets(p.n)), c = new Uint8Array(octets(p.c)), nb = q.length / 3, P = new Float32Array(nb * 3), N = new Float32Array(nb * 3), C = new Float32Array(nb * 3), h = {};
    for (let i = 0; i < nb; i++) { for (let j = 0; j < 3; j++) { P[i * 3 + j] = p.mn[j] + q[i * 3 + j] / 65535 * (p.mx[j] - p.mn[j]); N[i * 3 + j] = n[i * 3 + j] / 127; }
      ta.setRGB(c[i * 3] / 255, c[i * 3 + 1] / 255, c[i * 3 + 2] / 255); ta.getHSL(h); (regle(h.h, h.s, h.l, Math.abs(P[i * 3]), P[i * 3 + 1], P[i * 3 + 2]) || ta).clone().convertSRGBToLinear().toArray(C, i * 3);
      const y = P[i * 3 + 1]; if (coupe && y > coupe) { P[i * 3 + 1] = coupe + (y - coupe) * .15; P[i * 3] *= .85; P[i * 3 + 2] *= .85; } }
    g = new THREE.BufferGeometry(); const w = new Float32Array(new Uint8Array(octets(p.jw))); for (let i = 0; i < nb; i++) { const s = w[i * 4] + w[i * 4 + 1] + w[i * 4 + 2] + w[i * 4 + 3] || 1; for (let j = 0; j < 4; j++) w[i * 4 + j] /= s; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint8Array(octets(p.ji)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(octets(p.i)), 1));
    cache.set(k, g); if (cache.size > 320) { const v = cache.keys().next().value; cache.get(v).dispose(); cache.delete(v); } return g;
  }

  const COUPE = { noel: 1.98, vert: 1.98, bonnet: 1.98, raye: 1.98, bois: 2.08, houx: 0, oreilles: 2.08, etoile: 2.08, ours: 1.84, casquette: 1.98, paille: 1.94, magie: 1.92, mage: 1.92, shako: 2.05, heaume: 1.9, viking: 1.95, espace: 1.95, mineur: 1.95, velo: 1.95, essai: 1.95 };
  /* rayon du torse d'un personnage dans une direction (0 = devant), et point de la peau le plus proche : les accessoires épousent le vêtement porté */
  const corpsDe = {}; function torse(nom) {
    if (corpsDe[nom]) return corpsDe[nom]; const p = R.pieces[nom], q = new Uint16Array(octets(p.p)), I = new Uint16Array(octets(p.i)), P = Float32Array.from(q, (v, i) => p.mn[i % 3] + v / 65535 * (p.mx[i % 3] - p.mn[i % 3])), vus = {};
    const r = (a, y) => { const k = Math.round(a * 200) + '/' + Math.round(y * 200); if (vus[k]) return vus[k]; const X = Math.sin(a), Z = Math.cos(a); let m = 0;
      for (let i = 0; i < I.length; i += 3) { const A = I[i] * 3, B = I[i + 1] * 3, C = I[i + 2] * 3, u = j => P[j] * Z - P[j + 2] * X, a0 = u(A), b0 = u(B) - a0, c0 = u(C) - a0, a1 = P[A + 1], b1 = P[B + 1] - a1, c1 = P[C + 1] - a1, D = b0 * c1 - c0 * b1; if (Math.abs(D) < 1e-9) continue; const s = (-a0 * c1 - c0 * (y - a1)) / D, t = (b0 * (y - a1) + a0 * b1) / D; if (s < -.001 || t < -.001 || s + t > 1.001) continue; const w = j => P[j] * X + P[j + 2] * Z, d = w(A) + s * (w(B) - w(A)) + t * (w(C) - w(A)); if (d > m) m = d; }
      return vus[k] = m || .3; };
    return corpsDe[nom] = { r, P, ji: new Uint8Array(octets(p.ji)), jw: new Uint8Array(octets(p.jw)) };
  }
  function squelette() {
    const os = R.os.map(o => { const b = new THREE.Bone(); b.name = o.n; b.position.fromArray(o.t); b.quaternion.fromArray(o.q); b.scale.fromArray(o.s); return b; }); R.os.forEach((o, i) => { if (o.p >= 0) os[o.p].add(os[i]); });
    const g = new THREE.Group(), g0 = g; g.add(os[0]); g.updateMatrixWorld(true); const inv = (p, i) => p.inv[i] ? new THREE.Matrix4().fromArray(p.inv[i]) : new THREE.Matrix4().copy(os[i].matrixWorld).invert(), num = n => R.os.findIndex(o => o.n === n);
    return { g, os, num, met(nom, regle, cle, coupe = 0) { const p = R.pieces[nom], m = new THREE.SkinnedMesh(geometrie(nom, regle, cle, coupe), mat); m.bind(new THREE.Skeleton(os, os.map((b, i) => inv(p, i))), new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; g.add(m); return p; },
      epouse(p, nom, pieces, cle) {   // cousu sur le torse : chaque point suit le point du vêtement le plus proche
        let g = cache.get(cle); if (g) cache.delete(cle); else { g = fusion(pieces); const T = torse(nom), A = g.attributes.position, n = A.count, J = new Uint8Array(n * 4), W = new Float32Array(n * 4), vus = new Map();
          for (let i = 0; i < n; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), k = Math.round(x * 50) + ',' + Math.round(y * 50) + ',' + Math.round(z * 50); let b = vus.get(k); if (b == null) { let m = 9; for (let j = 0; j < T.P.length; j += 3) { const d = (T.P[j] - x) ** 2 + (T.P[j + 1] - y) ** 2 + (T.P[j + 2] - z) ** 2; if (d < m) { m = d; b = j / 3; } } vus.set(k, b); } const s = T.jw[b * 4] + T.jw[b * 4 + 1] + T.jw[b * 4 + 2] + T.jw[b * 4 + 3] || 1; for (let j = 0; j < 4; j++) { J[i * 4 + j] = T.ji[b * 4 + j]; W[i * 4 + j] = T.jw[b * 4 + j] / s; } }
          g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); }
        cache.set(cle, g); const m = new THREE.SkinnedMesh(g, matS); m.bind(new THREE.Skeleton(os, os.map((b, i) => inv(p, i))), new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; g0.add(m); },
      sur(p, pieces, ou) { const i = num(ou), m = new THREE.Mesh(fusion(pieces), matR); m.applyMatrix4(inv(p, i)); m.castShadow = true; os[i].add(m); } };
  }
  const peauDe = (h, s, l) => h < .13 && s > .75 && l > .68;
  const REGLES_TENUE = {
    lutin: { corps: (h, s, l, x, L) => peauDe(h, s, l) ? teinte(L.peau, l, .77) : h > .55 && h < .85 && s > .12 && l < .62 ? teinte(L.tunique, l, .4) : h > .45 && h < .56 && s > .2 || h < .13 && s > .3 && l < .46 ? teinte(L.cuir, l, .5) : h < .13 && s > .3 ? null : s < .3 || l > .6 ? teinte(CREME, l, .72) : null,
      jambes: (h, s, l, x, L) => h < .13 && s > .2 ? teinte(L.cuir, l, .5) : h > .5 ? teinte(L.pantalon, l, .35) : null },
    foulard: { corps: (h, s, l, x, L) => h > .5 && s > .3 ? teinte(L.accent, l, .47) : h > .45 ? teinte(OR, l, .6) : peauDe(h, s, l) && x > MAIN ? teinte(L.peau, l, .77) : l > .62 ? teinte(L.tunique, l, .84) : teinte(L.cuir, l, .4),
      jambes: (h, s, l, x, L) => h > .06 && l < .4 || s < .12 ? teinte(L.pantalon, l, .35) : teinte(L.cuir, l, .42) },
    pelerine: { corps: (h, s, l, x, L) => h > .46 && s > .6 ? teinte(L.tunique, l, .22) : h > .4 && s > .9 ? teinte(L.accent, l, .29) : h > .45 ? teinte(OR, l, .6) : peauDe(h, s, l) ? teinte(L.peau, l, .77) : s < .2 ? teinte(L.pantalon, l, .35) : teinte(L.cuir, l, .47),
      jambes: (h, s, l, x, L) => s < .2 ? teinte(L.pantalon, l, .35) : teinte(L.cuir, l, .46) },
    froid: { corps: (h, s, l, x, L) => peauDe(h, s, l) ? teinte(L.tunique, l, .79) : h > .45 && l > .7 ? teinte(CREME, l, .82) : h > .45 && x < .5 ? teinte(OR, l, .55) : h < .13 && s > .34 ? teinte(L.cuir, l, .4) : teinte(L.accent, l, .42),
      jambes: (h, s, l, x, L) => h > .45 ? teinte(CREME, l, .78) : s < .12 && l > .47 ? teinte(L.pantalon, l, .54) : teinte(L.cuir, l, .4) },
    soldat: { corps: (h, s, l, x, L) => h > .9 || h < .02 && s > .6 ? null : h < .13 ? teinte(x > .45 ? OR : L.cuir, l, .44) : h > .45 && l > .67 ? teinte(CREME, l, .75) : l < .33 ? teinte(L.pantalon, l, .3) : teinte(L.tunique, l, .55),
      jambes: (h, s, l, x, L) => h < .13 ? teinte(OR, l, .44) : l < .33 ? teinte(L.pantalon, l, .3) : teinte('#33302f', l, .5) },
  };
  const MAIN = .72;
  const EN_PLUS = { soldat: () => [...[-1, 1].flatMap(s => [[oval(.13, 1.15, .42, 1.15), OR, s * .34, 1.24, 0, 0, 0, s * -.35]]), ...[.98, .85, .72].flatMap(y => [[sph(.03, 10, 8), OR, .13, y, .37 - (y - .72) * .22], [sph(.03, 10, 8), OR, -.02, y, .385 - (y - .72) * .22]])] };
  /* nom du geste : [animation, reste affiché ensuite (geste tenu), vitesse] */
  const GESTES = { repos: ['Idle_A'], marche: ['Walking_A'], course: ['Running_A'], recule: ['Walking_Backwards'], saut: ['Jump_Idle'], joie: ['Cheering'], assis: ['Sit_Floor_Idle', 'Sit_Floor_Down', 1.4], couche: ['Lie_Idle', 'Lie_Down', 1.7], pompes: ['Push_Ups'], porte: ['Holding_A'], coucou: ['Waving'], prend: ['PickUp', 0, 2.6], lance: ['Throw', 0, 2.2] };
  const BRAS = /^(upperarm|lowerarm|wrist|hand)/, clips = {};
  function clip(n, bras) {   // la moitié « bras » ou « reste » d'une animation du pack
    const k = n + bras; if (clips[k]) return clips[k]; const c = R.clips.find(o => o.n === n);
    return clips[k] = new THREE.AnimationClip(k, c.d, c.t.filter(([n]) => BRAS.test(n) === bras).map(([n, t, v]) => { const T = Float32Array.from(new Uint16Array(octets(t)), x => x / 1000), W = Float32Array.from(new Int16Array(octets(v)), x => x / 10000); return /quaternion$/.test(n) ? new THREE.QuaternionKeyframeTrack(n, T, W) : new THREE.VectorKeyframeTrack(n, T, W); }));
  }

  /* le bonnet du pack, rayé : bandes de deux couleurs du bord vers le pompon */
  function bandes(a, b) {
    const k = 'bandes' + a + b; let g = cache.get(k); if (g) { cache.delete(k); cache.set(k, g); return g; } const o = geometrie(BONNET, () => null, 'o', 0), p = o.attributes.position, c0 = new THREE.Vector3(0, 1.93, 0), v = new THREE.Vector3(), q = new THREE.Vector3(); let n = 0;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.distanceTo(c0) > PONPON) { q.add(v); n++; } } q.divideScalar(n || 1).sub(c0); const L = q.length(); q.divideScalar(L);
    g = Accessoires.rayures(o, (x, y, z) => v.set(x, y, z).sub(c0).dot(q) / L * 5 + 50, (r, c) => { ta.setRGB(...c).convertLinearToSRGB().getHSL(hh); return dans(VERT, hh.h, hh.s, hh.l) ? teinte(r % 2 ? b : a, hh.l, .45).clone().convertSRGBToLinear().toArray() : c; }); cache.set(k, g); return g;
  }
  const PONPON = .78, hh = {};
  /* pour le décor : le bonnet du pack d'une couleur, posé à 0 ; un vêtement du pack sur son cintre (bras le long du corps, sans les mains) */
  const nu = g => { g = g.toNonIndexed(); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); return g; };
  const bonnet = c => { const g = nu(geometrie(BONNET, (h, s, l) => dans(VERT, h, s, l) ? teinte(c, l, .45) : null, 'm' + c, 0)).rotateX(.5); g.computeBoundingBox(); return g.translate(0, -g.boundingBox.min.y, 0); };
  function vetement(nom) {
    const l = []; for (const p of Object.keys(R.pieces)) if (p.startsWith(nom + '/') && /_(Body|Arm)/.test(p)) { let g = nu(geometrie(p, () => null, 'o', 0)); const s = /Left/.test(p) ? 1 : -1;
      if (/Arm/.test(p)) { const A = ['position', 'normal', 'color'].map(k => g.attributes[k].array), O = [[], [], []]; for (let i = 0; i < A[0].length; i += 9) if (Math.max(Math.abs(A[0][i]), Math.abs(A[0][i + 3]), Math.abs(A[0][i + 6])) < MAIN) A.forEach((a, k) => O[k].push(...a.slice(i, i + 9))); g = new THREE.BufferGeometry(); ['position', 'normal', 'color'].forEach((k, i) => g.setAttribute(k, new THREE.Float32BufferAttribute(O[i], 3))); g.translate(-s * .25, -1.05, 0).rotateZ(-s * 1.15).translate(s * .25, 1.05, 0); }
      l.push([g, null]); } return fusion(l);
  }

  function batir(L) {
    const S = squelette(), T = TETES[L.tete] || TETES.court, neuve = !!TETES_B[L.tete], tete = neuve ? T[0] : T[0] + '_Head', capuche = L.tete === 'capuche', masque = capuche || !!T[3] && !/^(Helper|Clown|Super)/.test(T[0]), chap = L.chapeau, dur = masque || !COUPE[chap] ? 0 : COUPE[chap], mien = L.teint === 'mien';
    const tenue = TENUES[L.tenue] ? L.tenue : 'lutin', bas_ = TENUES[L.bas] ? L.bas : tenue, peau = (h, s, l) => peauDe(h, s, l) ? teinte(L.peau, l, .77) : null; let pc, torse_;
    const habit = (tenue, enHaut) => { if (TENUES_B[tenue]) {
      const [nom, , z1, z2, z3, un] = TENUES_B[tenue], haut = (h, s, l) => mien ? dans(z1, h, s, l) ? teinte(L.tunique, l, .5) : dans(z2, h, s, l) ? teinte(L.accent, l, z2[4] > .6 ? .8 : .5) : peau(h, s, l) : peau(h, s, l), bas = (h, s, l) => mien && dans(z3, h, s, l) ? teinte(un ? L.tunique : L.pantalon, l, .45) : mien && dans(z1, h, s, l) ? teinte(L.tunique, l, .5) : peau(h, s, l), k = mien ? L.tunique + L.accent + L.pantalon + L.peau : 'o' + L.peau;
      // les dessins des tee-shirts ne tiennent pas dans des couleurs de sommets : tissu uni
      const c = nom === 'Animatronic_Normal' ? (h, s, l) => mien ? teinte(L.tunique, .5, .5) : ta.setHSL(.71, .5, .7) : /^(Protag|Driver)/.test(nom) ? (h, s, l, x, y, z) => x < LOGO[nom][0] && y > LOGO[nom][1] && y < LOGO[nom][2] && z > .1 ? ta.setHSL(.6, .12, .94) : haut(h, s, l) : haut;
      for (const p of Object.keys(R.pieces)) if (p.startsWith(nom + '/') && /_(Body|Chest|Arm|Leg|WindupKey)/.test(p)) { const j = /_Leg/.test(p); if (j === enHaut) continue; const q = S.met(p, j ? bas : /Body/.test(p) ? c : haut, k); if (/Body|Chest/.test(p)) { pc = q; torse_ = p; } }
    } else {
      const kay = TENUES[tenue][0] + '_', regles = REGLES_TENUE[tenue], corps = (h, s, l, x) => regles.corps(h, s, l, x, L), jambes = (h, s, l, x) => regles.jambes(h, s, l, x, L), kc = L.tunique + L.cuir + L.peau + L.accent + L.pantalon, kj = L.cuir + L.pantalon;
      if (enHaut) for (const p of ['Body', 'ArmLeft', 'ArmRight']) { const q = S.met(kay + p, corps, kc); if (p === 'Body') { pc = q; torse_ = kay + p; } } else for (const p of ['LegLeft', 'LegRight']) S.met(kay + p, jambes, kj);
    } }; habit(tenue, true); habit(bas_, false);
    const visage = neuve ? (h, s, l) => mien && dans(T[2], h, s, l) ? teinte(L.cheveux, l, T[2][4] ? .85 : .5) : peau(h, s, l) : (h, s, l) => h > .4 && h < .48 && s > .9 ? teinte(L.tunique, l, .35) : h > .48 && h < .6 && s > .12 ? null : h < .13 && s > .75 ? teinte(L.peau, l, .77) : teinte(L.cheveux, l, l < .2 ? .13 : l < .5 && s < .5 && s > .2 ? .44 : .62);
    const kt = (neuve ? mien ? 'm' : 'o' : '') + L.cheveux + L.peau + (capuche ? L.tunique : ''), pt = S.met(tete, visage, kt, dur), surTete = [];
    if (chap === 'ours') S.met('Barbarian_BearHat', () => null, '');
    else if (CHAPEAUX_B[chap]) {
      const [n, z, c0] = CHAPEAUX_B[chap], c = c0 === 'tunique' || mien && !c0 ? L.tunique : c0, regle = (h, s, l) => c && dans(z, h, s, l) ? teinte(c, l, chap === 'velo' ? .6 : .45) : null;
      if (chap === 'raye') surTete.push([bandes(L.tunique, L.accent), null]); else for (const p of n) S.met(p, regle, c ? 'm' + c : 'o');
    }
    else if (Accessoires.TETE[chap]) surTete.push(...Accessoires.TETE[chap](L).map(([g, c]) => [masque ? g.scale(1.06, 1.06, 1.06).translate(0, -.06, 0) : g, c]));
    if (!['oreilles', 'heaume', 'espace'].includes(chap) && !T[3]) surTete.push(...Accessoires.TETE.oreillesPointues(L, ['mage', 'magie', 'paille', 'mineur'].includes(chap)));
    for (const a of ['nez', 'barbe']) if (L.acc.includes(a)) surTete.push(...Accessoires.TETE[a](L)); if (surTete.length) S.sur(pt, surTete, 'head');
    if (EN_PLUS[tenue]) S.sur(pc, EN_PLUS[tenue](L), 'chest');
    for (const a of L.acc) if (Accessoires.CORPS[a]) S.epouse(pc, torse_, Accessoires.CORPS[a](L, torse(torse_)), a + torse_ + L.accent + L.tunique);
    for (const a of L.acc) if (ACC_B[a]) for (const p of ACC_B[a]) S.met(p, a === 'foulard' ? (h, s, l) => teinte(L.accent, l, .5) : () => null, a === 'foulard' ? L.accent : '');
    if (L.acc.includes('cape')) S.met('Mage_Cape', (h, s, l) => h < .13 && s > .5 ? null : teinte(L.accent, l, .4), L.accent);
    const t = (TAILLES[L.taille] || TAILLES.moyen)[1], c = (CARRURES[L.carrure] || CARRURES.normal)[1]; S.g.scale.set(.5 * t * c, .5 * t, .5 * t * c); return S;
  }
  function faire(look) {
    mats(); const g = new THREE.Group(); let S, mx, cours, voulu = {}, geste = null, tGeste = 0; const L = { g, look };
    const mettre = (bras, nom, allure = 1, une) => {   // fait passer les bras ou le reste à un geste, en fondu
      const C = cours[+bras]; if (C.nom === nom && !une) { if (C.a) C.a.timeScale = allure; return; } const [n, entree, v = 1] = GESTES[nom], a = mx.clipAction(clip(entree || n, bras)); C.nom = nom;
      a.reset(); a.setLoop(entree || une ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = true; a.timeScale = entree || une ? v : allure; a.setEffectiveWeight(1).play(); if (C.a && C.a !== a) C.a.crossFadeTo(a, .18, false); C.a = a; C.suite = entree ? clip(entree, bras).duration / v : 0;
    };
    const suivre = (dt, bras) => { const C = cours[+bras]; if (!C.suite || (C.suite -= dt) > 0) return; C.suite = 0; const a = mx.clipAction(clip(GESTES[C.nom][0], bras)); a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.timeScale = 1; a.setEffectiveWeight(1).play(); C.a.crossFadeTo(a, .2, false); C.a = a; };
    const appliquer = () => { const { nom = 'repos', bras, allure } = voulu; mettre(false, nom, allure); if (!geste) mettre(true, bras || nom, bras ? 1 : allure); };
    L.habiller = l => { if (S) { g.remove(S.g); mx.stopAllAction(); S.g.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) o.geometry.dispose(); }); } L.look = l; S = batir(l); g.add(S.g); mx = new THREE.AnimationMixer(S.g); cours = [{}, {}]; geste = null; appliquer(); mx.update(0); };
    L.jouer = (nom, { bras = null, allure = 1 } = {}) => { voulu = { nom, bras, allure }; appliquer(); };
    L.mimer = nom => { geste = nom; const [n, , v = 1] = GESTES[nom]; tGeste = clip(n, true).duration / v - .12; mettre(true, nom, 1, true); };   // un geste des bras, une fois
    L.maj = dt => { if (geste && (tGeste -= dt) <= 0) { geste = null; appliquer(); } suivre(dt, false); suivre(dt, true); mx.update(dt); }; L.habiller(look); return L;
  }
  const NORMAL = { tete: 'court', chapeau: 'noel', tenue: 'lutin', bas: 'lutin', acc: [], teint: 'origine', taille: 'moyen', carrure: 'normal', tunique: '#c93a2b', accent: '#fff4e2', pantalon: '#2c5a45', cuir: '#5a3521', cheveux: '#7a4524', peau: '#f3c49c' };
  const un = l => l[Math.random() * l.length | 0];
  function hasard() { const l = { ...NORMAL, tete: un(Object.keys(TETES)), chapeau: un(Object.keys(CHAPEAUX)), tenue: un(Object.keys(TENUES)), bas: un(Object.keys(TENUES)), taille: un(Object.keys(TAILLES)), carrure: un(Object.keys(CARRURES)), teint: un(['origine', 'mien']) }; for (const k in COULEURS) l[k] = un(COULEURS[k][1]); if (Math.random() < .5) l.bas = l.tenue; while (l.accent === l.tunique) l.accent = un(COULEURS.accent[1]); for (const a of Object.keys(ACC)) if (Math.random() < .09 && !(a === 'barbe' && l.tete === 'barbu')) l.acc = avecAcc(l.acc, a); return l; }
  const ANCIENS = { tombant: 'noel', droit: 'noel' };   // mes deux premiers bonnets, remplacés par celui du pack
  /* un look reçu d'un autre joueur ou relu du navigateur : rien d'inconnu ne passe */
  function propre(l) { const o = { ...NORMAL }; if (!l || typeof l !== 'object') return o; l = { ...l, chapeau: ANCIENS[l.chapeau] || l.chapeau }; const cle = (T, v) => typeof v === 'string' && Object.prototype.hasOwnProperty.call(T, v); for (const [k, T] of Object.entries({ tete: TETES, chapeau: CHAPEAUX, tenue: TENUES, taille: TAILLES, carrure: CARRURES, teint: TEINTS })) if (cle(T, l[k])) o[k] = l[k]; o.bas = cle(TENUES, l.bas) ? l.bas : o.tenue; for (const k in COULEURS) if (/^#[0-9a-f]{6}$/i.test(l[k])) o[k] = l[k]; o.acc = Array.isArray(l.acc) ? Object.keys(ACC).filter(a => l.acc.includes(a)) : []; return o; }
  const nom = n => String(n == null ? '' : n).replace(/[^\p{L}\p{N} '’.-]/gu, '').trim().slice(0, 12) || 'Lutin';
  return { faire, bonnet, vetement, hasard, propre, nom, NORMAL, TENUES, TETES, CHAPEAUX, ACC, TEINTS, BAS, avecAcc, DU_BUNDLE: l => !!(TETES_B[l.tete] || TENUES_B[l.tenue] || TENUES_B[l.bas] || CHAPEAUX_B[l.chapeau] && !CHAPEAUX_B[l.chapeau][2]), TAILLES, CARRURES, COULEURS };
})();
