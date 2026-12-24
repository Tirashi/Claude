/* Les meubles et les personnages KayKit des quatre pièces. Repère de la pièce : x vers la droite, z vers la porte (z = 5), cheminée au fond (z = -5). */
'use strict';
const VOITURE = .6;
function meubler(D, i, { grande, boite, solide, scene, pousser }) {
  D.extra = [];
  const ech = s => Array.isArray(s) ? s : [s, s, s];
  /* pose un modèle ; dur : il bloque le joueur et les jouets (une boîte à sa taille) */
  const M = (n, x, y, z, s = 1, ry = 0, dur = false, rx = 0, rz = 0) => { const e = ech(s), g = modele('k:' + n).clone().scale(...e); pousser([g, null, x, y, z, rx, ry, rz]);
    if (dur) { g.computeBoundingBox(); const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, c = Math.cos(ry), q = Math.sin(ry); solide((b.max.x - b.min.x) / 2 * .96, (b.max.y - b.min.y) / 2, (b.max.z - b.min.z) / 2 * .96, x + cx * c + cz * q, y + (b.min.y + b.max.y) / 2, z - cx * q + cz * c, ry); } };
  const F = LZ, PI = Math.PI;
  /* un cadre et son dessin */
  const cadre2 = (n, x, y, z, s, ry, fond, dessine) => { M(n, x, y, z, s, ry); const [w, h, p] = { pictureframe_large_A: [.8, 1.0, .17], pictureframe_medium: [.52, .72, .17], pictureframe_small_A: [.34, .44, .17] }[n], c = toile(256, 256 * h / w | 0), g = c.getContext('2d'); g.fillStyle = fond; g.fillRect(0, 0, 256, c.height); g.translate(128, c.height / 2); dessine(g); const m = new THREE.Mesh(new THREE.PlaneGeometry(w * s, h * s), affiche(tex(c))); m.position.set(x + Math.sin(ry) * p * s, y, z + Math.cos(ry) * p * s); m.rotation.y = ry; scene.add(m); D.extra.push(m); };
  const tri = (g, k, y, l, h) => { g.fillStyle = k; g.beginPath(); g.moveTo(0, y - h); g.lineTo(l, y); g.lineTo(-l, y); g.fill(); }, disque = (g, k, x, y, r) => { g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const sapin = g => { g.fillStyle = '#7d4526'; g.fillRect(-12, 70, 24, 40); tri(g, '#2c8a57', 80, 80, 90); tri(g, '#2c8a57', 30, 62, 80); tri(g, '#2c8a57', -15, 44, 70); disque(g, '#f0b233', 0, -88, 12); }, ours = g => { for (const a of [-1, 1]) disque(g, '#b9743c', a * 52, -62, 28); disque(g, '#b9743c', 0, 0, 80); disque(g, '#ecc58f', 0, 26, 38); disque(g, '#2b1c18', 0, 10, 13); for (const a of [-1, 1]) disque(g, '#2b1c18', a * 30, -20, 9); }, neige = g => { g.strokeStyle = '#fff'; g.lineWidth = 13; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { g.rotate(PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -92); g.moveTo(-26, -78); g.lineTo(0, -52); g.lineTo(26, -78); g.stroke(); } }, tarte = g => { disque(g, '#d99a4a', 0, 0, 86); disque(g, '#c93a2b', 0, 0, 66); g.strokeStyle = '#eebb6d'; g.lineWidth = 12; for (const a of [-36, 0, 36]) { const l = Math.sqrt(66 * 66 - a * a); g.beginPath(); g.moveTo(a, -l); g.lineTo(a, l); g.moveTo(-l, a); g.lineTo(l, a); g.stroke(); } };
  /* le manteau de la cheminée */
  const mante = l => { for (const [n, x, s, ry = 0, dy = 0] of l) M(n, x, D.mante + dy, -F + .94, s, ry); for (const [x, y] of [[-1.08, .66], [1.08, .66]]) pousser([modele('sock-red').clone().scale(.95, .95, .95), null, x, D.mante - y - .1, -F + 1.16, 0, 0, 0]); M('wreath', 0, 2.62, -F + .84, .62); };
  /* un personnage du bundle : sa pièce l'anime, et il bloque le passage */
  const perso = (n, geste, x, z, ry, e = .8, y = 0, outil) => { const f = figurant(n, geste, e); if (outil) f.tenir(outil); f.g.position.set(x, y, z); f.g.rotation.y = ry; scene.add(f.g); D.extra.push(f.g); D.anim.push((t, dt) => { if (f.g.visible) f.maj(dt); }); solide(.24, .7, .24, x, .7, z); return f; };
  // le sapin dans son coin, avec ses cadeaux
  const cadeaux = (X, Z, l) => { for (const [n, x, z, s, ry] of l) M(n, X + x, n.includes('sphere') ? .31 * s : 0, Z + z, s, ry, true); };

  if (i === 0) {
    mante([['candle_triple', -1.22, .32], ['present_A_red', -.95, .3, .3], ['snowman_B', -.62, .105], ['gingerbread_house_decorated', 0, .2], ['present_B_blue', .4, .26, -.2], ['candle_lit', .68, .3], ['bell_decorated', .95, .26, 0, .14], ['candle_triple', 1.2, .3, 1]]);
    // deux fauteuils devant le feu
    M('chair_large_red', -2.0, 0, -3.72, .64, .55, true); M('chair_large_green', 2.0, 0, -3.72, .64, -.55, true); M('footstool_red', -1.62, 0, -3.05, .62, .55, true);
    if (grande) { M('stool', 1.62, 0, -2.98, .6, 0, true); M('plate_decorated_A', 1.62, .42, -2.98, .42, .6); }   // la pièce seule garde la place : les lutins des menus y posent
    M('bookcase_single_decoratedA', -1.98, 0, -F + .2, [.6, .76, .7], 0, true); M('bookcase_single_decoratedB', 1.98, 0, -F + .2, [.6, .76, .7], 0, true);
    D.noel = perso('PereNoel', 'Sit_Chair_Idle', -1.95, -3.66, .55, .8); D.noel.g.scale.set(.88, .8, .88); D.noel.mur = solide(.2, .8, .2, -2.55, .8, -2.9); D.noel.mur.setEnabled(false);   // quetes.js l'habille ; tout habillé, il se tient debout à côté
    // coin gauche : commode et cadres
    M('cabinet_medium_decorated', -LX + .33, 0, -3.42, .62, Q, true); cadre2('pictureframe_large_A', -LX, 1.85, -3.66, .6, Q, '#cfe3ee', sapin); cadre2('pictureframe_small_A', -LX, 1.95, -3.05, .7, Q, '#c93a2b', neige);
    // coin droit : les lits superposés des lutins
    M('bed_A_stacked', LX - .55, 0, -3.5, [.5, .62, .47], 0, true);
    // mur de la fenêtre : le bois, la lanterne et la bannière
    M('Wood_Log_Stack', -LX + .6, 0, 1.12, .66, Q, true); M('axe', -LX + .62, 1.06, 1.1, .6, .5, false, 0, 2.5); M('banner_patternA_red', -LX - .195, .38, 1.12, .58, Q);
    // mur de la porte de la cuisine
    if (grande) M('banner_patternC_green', LX + .195, .38, 1.3, .58, -Q); M('lamp_standing', LX - .42, 0, .78, .68, 0, true); M('Textiles_Stack_Large_Colored', LX - .5, 0, 1.55, .5, .2, true);
    // l'établi et son mur d'outils
    const X = grande ? 3.35 : 4.2, XM = grande ? X : 4.72, H = .8, z = F - .62;   // seule, la pièce a deux fenêtres sur ce mur : le tableau d'outils passe à côté
    M('Toy_Workbench_decorated', X - 1.08, 0, z, [.7, .8, .7], PI, true); M('Toy_Workbench', X + 1.08, 0, z, [.7, .8, .7], PI, true);
    // les deux lutins qui réparent, chacun devant son billot, et la caisse des jouets cassés entre eux (places : quetes.js)
    D.etabli = X; D.lutinsAtelier = [perso('Helper_A', 'Hammering', X - 1.0, 3.34, 1.45, .8, 0, 'hammer'), perso('Helper_B', 'Idle_B', X + 1.05, 3.34, -1.45, .8, 0, 'hammer')];
    for (const x of [-.52, .57]) { pousser([cyl(.15, .17, .72, 18), '#8a5a34', X + x, .36, 3.3]); pousser([cyl(.155, .155, .04, 18), '#e0b27a', X + x, .74, 3.3]); solide(.13, .38, .13, X + x, .38, 3.3); }
    for (const [w, h, d, x, y, z] of [[.72, .04, .5, 0, .1, 0], [.72, .3, .04, 0, .23, -.25], [.72, .3, .04, 0, .23, .25], [.04, .3, .5, -.35, .23, 0], [.04, .3, .5, .35, .23, 0]]) boite(w, h, d, '#b9773f', X + .02 + x, y, 3.26 + z); solide(.36, .19, .27, X + .02, .19, 3.26);
    { const c = toile(512, 176), g = c.getContext('2d'); g.fillStyle = '#c9302a'; g.fillRect(0, 0, 512, 176); g.strokeStyle = '#fff2da'; g.lineWidth = 10; g.strokeRect(12, 12, 488, 152); g.fillStyle = '#fff2da'; g.font = "800 74px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('À réparer', 256, 94); const m = new THREE.Mesh(new THREE.PlaneGeometry(.6, .21), affiche(tex(c))); m.position.set(X + .02, .25, 2.985); m.rotation.y = PI; scene.add(m); D.extra.push(m); }
    boite(2.9, 1.16, .05, '#c98345', XM, 1.84, F - .03); for (const a of [-1, 1]) { boite(.08, 1.28, .09, '#7d4526', XM + a * 1.48, 1.84, F - .04); boite(3.04, .08, .09, '#7d4526', XM, 1.84 + a * .6, F - .04); }
    [['saw', .52, 2.14, .62, 0, -.08], ['hammer', -.02, 2.08, .5], ['mallet', -.36, 2.06, .5], ['wrench_A', -.66, 2.16, .55], ['wrench_B', -.84, 2.16, .55], ['scissors', -1.1, 2.12, .42], ['screwdriver_A_long_color', 1.24, 1.5, .5], ['screwdriver_B_long_color', 1.1, 1.5, .5], ['chisel', .96, 1.5, .46], ['file', .82, 1.5, .48], ['handdrill', .48, 1.62, .42], ['drafting_compass', .1, 1.66, .48], ['tongs', -.24, 1.62, .42], ['magnifying_glass', -.56, 1.5, .5], ['pencil_A_long', -.82, 1.56, .5], ['pencil_B_long', -.92, 1.56, .5], ['rope_bundle_A', -1.16, 1.55, .34, Q]].forEach(([n, x, y, s, rx = 0, rz = 0]) => { M(n, XM + x, y, F - .11, s, PI, false, rx, rz); if (n !== 'rope_bundle_A') boite(.05, .02, .06, '#5a626c', XM + x, y + .16 * s, F - .07); });
    const T = (n, x, dz, s, ry = 0, dy = 0, rx = 0, rz = 0) => M(n, X + 1.08 + x, H + .002 + dy, z + dz, s, ry, false, rx, rz);
    T('Toy_Train_Wood', -.55, .1, .5, 2.3); T('Toy_Train_Paint', .1, .15, .5, 2.0); T('Glue_A', .5, .2, .4, .4); T('Glue_B', .66, .1, .4, 2);
    if (grande) M('grindstone', X + 2.35, 0, F - .62, .46, PI, true);
    // entre la porte et le sapin : le coin des paquets
    M('Pallet_Wood', -1.85, 0, F - .62, .7, 0, true); M('present_F_red', -1.85, .21, F - .5, .52, 0, true); M('present_E_white', -1.95, .45, F - .52, .55, .1, true); M('present_D_green', -2.0, .21, F - .95, .28, .4); M('present_B_red', -1.5, .21, F - .95, .36, .2);
    M('trunk_large_A', -3.0, 0, F - .5, .62, PI, true); M('basketball', -3.05, .8, F - .5, .45); M('barrel_small', -3.75, 0, F - .42, .62, 0, true); M('lantern', -3.75, .63, F - .42, .42, .4); if (grande) M('sled', -2.42, .52, F - .3, .8, PI, false, -1.25);
    perso('ToySoldier', 'Idle_A', -1.3, F - 1.55, PI + .25);
    M('christmas_tree_decorated', -5.35, 0, 3.85, .66, .4); solide(.45, 1.3, .45, -5.35, 1.3, 3.85);
    cadeaux(-5.35, 3.85, [['present_D_green', 1.1, .1, .5, .3], ['present_C_yellow', .95, -.55, .62, -.4], ['present_A_red', 1.35, .62, .66, .2], ['present_B_blue', .35, -1.1, .6, .5], ['present_sphere_A_yellow', .72, -1.0, .62, 0], ['present_E_white', -.35, -1.2, .6, .1], ['present_sphere_B_blue', 1.6, -.2, .5, 0]]);
    return null;
  }

  if (i === 2) {   /* ---------- le port ---------- fenêtre à droite, porte du garage à gauche */
    mante([['candle_triple', -1.25, .32], ['bottle_B_brown', -.95, .3], ['coin_stack_medium', -.55, .28], ['ship_red_accent', 0, .24, Q], ['compass_base', .5, .5, 0, .07], ['bottle_A_labeled_green', .85, .32], ['candle_lit', 1.15, .3]]);
    // de part et d'autre du feu : le chevalier et le trésor
    perso('Paladin_with_Helmet', 'Idle_A', -1.95, -4.2, .25); M('sword_shield', -1.98, 2.2, -F + .05, .5);
    M('chest_large_gold', 1.95, 0, -F + .55, .52, -.1, true); M('coin_stack_large', 2.0, 0, -3.72, .38, .5, true); M('coin_stack_medium', 1.55, 0, -3.5, .3, 1); M('sword_shield_gold', 1.98, 2.2, -F + .05, .5);
    // coins du fond : tonneaux, caisses de cargaison
    M('barrel_small_stack', -LX + .5, 0, -3.5, .62, Q, true); M('crates_stacked', LX - .75, 0, -3.5, .56, -.2, true);
    // le chantier naval : un navire sur son établi, ses plans et ses outils
    const X = -3.5, z = F - .72, H = .78; M('table_long', X, 0, z, [.62, H, .72], Q, true); M('ship_red_accent', X - .1, H, z, .82, Q); M('hammer', X + 1.1, H + .05, z - .15, .4, .6, false, Q); M('map_rolled', X + 1.15, H + .06, z + .2, .5, .5);
    M('Wood_Planks_Stack_Medium', X - .5, 0, z - 1.02, .4, .1, true); M('bucket_metal', X + .75, 0, z - .95, .34, .5, true); boite(1.5, 1.0, .05, '#c98345', X, 2.05, F - .03); M('map', X, 2.05, F - .06, .68, 0, false, -Q, 0);
    // le port de pêche : barque, phare, ancre et pêcheur
    M('lighthouse', LX - .75, 0, F - .8, .5, PI, true); M('boat', 3.55, 0, F - .75, [3.6, 4.4, 4.2], Q, true); M('anchor', 1.75, .12, F - .16, 4.2, PI, false, .12); M('barrel_small', 1.42, 0, F - .5, .55, 0, true);
    perso('Hiker', 'Fishing_Idle', 4.5, 2.2, .95, .8, 0, 'fishing_rod'); M('Food_Barrel_Fish', LX - .55, 0, 1.55, .5, .4, true); M('fishing_tacklebox', 3.4, 0, 2.7, .6, .9, true);
    M('chain_hanging_B', LX - .12, 2.75, 1.0, .5, Q);
    // mur du garage
    M('crate_large_decorated', -LX + .45, 0, 1.1, .5, Q, true); M('banner_patternA_red', -LX - .15, .75, 1.1, .5, Q); M('keg', -1.55, 0, F - .5, .42, PI, true); M('lantern', -1.55, .86, F - .5, .4, .5);
    return null;
  }

  if (i === 3) {   /* ---------- le garage ---------- fenêtre à gauche, porte du port à droite */
    mante([['car_taxi', -1.1, .55, .5, .03], ['Parts_Cog', -.72, .6, 0, .12], ['car_police', -.35, .55, -.4, .03], ['trafficlight_A', 0, .5], ['car_sedan', .4, .55, .5, .03], ['bicycle_helmet', .8, .24, .3, .02], ['cone', 1.18, .3]]);
    // le feu : borne d'arcade et réserve
    M('arcademachine_A', -1.98, 0, -4.45, .66, .12, true); M('toolcart_tall', 1.95, 0, -4.45, .82, 0, true); M('fire_extinguisher', 1.5, 0, -3.85, .55, -.4, true);
    // coins du fond : bidons, pièces détachées
    M('Fuel_A_Barrels', -LX + .62, 0, -3.5, .62, 0, true); M('Parts_Pile_Medium', LX - .55, 0, -3.5, .75, -Q, true);
    // la voiture au garage, son pilote et son mécano
    M('car', -3.6, 0, F - 1.0, VOITURE, Q); solide(1.42, .8, .82, -3.6, .8, F - 1.0); M('cone', -2.35, 0, F - 2.1, .5, 0, true); M('cone', -5.5, 0, F - 2.05, .5, 0, true); M('Fuel_B_Jerrycan', -5.75, 0, 2.05, .62, .6, true);
    perso('Driver', 'Waving', -1.62, 3.55, PI + .1); perso('Engineer', 'Working_A', -4.4, 2.6, .25, .8, 0, 'wrench_A');
    // l'établi du mécanicien et son mur d'outils
    const X = 3.1, H = .8, z = F - .55; M('table_long', X, 0, z, [.62, H, .62], Q, true); boite(2.4, 1.0, .05, '#6f7fa0', X, 1.75, F - .03); for (const a of [-1, 1]) { boite(.07, 1.1, .08, '#8a4a35', X + a * 1.2, 1.75, F - .04); boite(2.46, .07, .08, '#8a4a35', X, 1.75 + a * .52, F - .04); }
    [['wrench_A', .9, .62], ['wrench_B', .62, .62], ['hammer', .3, .55], ['saw', -.2, .6], ['handdrill', -.62, .46], ['screwdriver_A_long_color', -.88, .55], ['screwdriver_B_long_color', -1.03, .55]].forEach(([n, x, s]) => { M(n, X + x, 1.8, F - .11, s, PI); boite(.05, .02, .06, '#5a626c', X + x, 1.8 + .16 * s, F - .07); });
    const T = (n, x, dz, s, ry = 0, dy = 0, rx = 0) => M(n, X + x, H + dy, z + dz, s, ry, false, rx); T('anvil', .85, 0, .4, .3); T('blueprint', 0, -.02, .5, PI); T('wrench_B', .35, -.12, .45, 1, .03, Q); T('Parts_Cog', -.5, .05, .5, 0, .04, Q); T('car_hatchback', -.85, 0, .75, .6, .05);
    M('toolcart', 1.45, 0, F - .55, .8, PI, true); M('bicycle', 4.75, .37, F - .42, .72, Q); solide(.6, .4, .2, 4.75, .4, F - .42);
    // la borne du robot
    M('Robot_ChargingStation', LX - .7, 0, .95 + .12, .72, -Q, true); perso('Robot_One', 'Idle_B', LX - 1.0, 1.07, -Q, .72, .1); M('skateboard_B', LX - 1.15, .16, 1.75 + .1, .62, .2);
    M('banner_patternC_green', -LX - .15, .75, 1.1, .5, Q); M('barrel_small', -LX + .5, 0, 1.1, .6, 0, true); M('lantern', -LX + .5, .62, 1.1, .42, .4);
    return null;
  }

  /* ---------- la cuisine ---------- */
  mante([['jar_A_medium', -1.2, .3], ['jar_C_medium', -1.0, .3], ['candle_lit', -.72, .3], ['gingerbread_man', -.42, .42, 0, .15], ['gingerbread_house_decorated', 0, .2], ['hot_chocolate_decorated', .42, .3, .5], ['candle_triple', .75, .3], ['milk', 1.0, .36], ['jar_B_medium', 1.22, .3]]);
  // plan de travail le long du mur de la porte : évier, cuisinière et sa hotte, buffet
  const e = [.87, .9, .5], z = F - .5, P = -2.0; M('kitchencounter_sink_backsplash', P, 0, z, e, PI, true); M('stove_multi_decorated', P - 1.74, 0, z, e, PI, true); M('kitchencounter_straight_decorated', P - 3.48, 0, z, e, PI, true);
  const hh = [.87, .56, .5]; M('extractorhood', P - 1.74, .68, F, hh, PI); M('kitchencabinet', P, .68, F, [.87, .52, .42], PI); M('kitchencabinet', P - 3.48, .68, F, [.87, .52, .42], PI);
  M('dishrack_plates', P + .5, .9, z + .02, .42, PI); M('ketchup', P - 2.72, .9, z + .2, .4); M('papertowel', P - 4.15, .9, z + .25, .4);
  // de l'autre côté de la porte : frigo, étagère aux bocaux et caisses de légumes
  M('fridge_A_decorated', 1.68, 0, F - .5, [.6, .74, .5], PI, true);
  for (const [k, y] of [[0, 1.62], [1, 2.14]]) { M('shelf_large', 3.35, y, F, [.98, .8, .62], PI); [['jar_A_large', -.75], ['jar_B_large', -.45], ['jar_C_medium', -.12], ['jar_D_medium', .16], ['bottle_A_labeled_green', .46], ['jar_A_medium', .76]].forEach(([n, x], q) => M(k ? ['jar_D_medium', 'plate_stack', 'jar_B_medium', 'jar_C_large', 'bottle_B_brown', 'jar_B_large'][q] : n, 3.35 + x, y + .08, F - .16, k && q === 1 ? .28 : .42, q)); }
  [['crate_carrots', 2.78, 0], ['crate_potatoes', 3.62, 0], ['crate_tomatoes', 2.8, 1], ['crate_lettuce', 3.62, 1]].forEach(([n, x, h], q) => M(n, x, h * .36, F - .46, [.4, .4, .4], PI + (q - 1.5) * .05, true));
  M('christmas_tree_decorated', 5.72, 0, 4.25, .5, .4); solide(.35, 1, .35, 5.72, 1, 4.25); cadeaux(5.72, 4.25, [['present_C_yellow', -.75, .3, .5, .2], ['present_A_red', -.62, -.35, .5, .5]]);
  // coin repas sous la fenêtre
  { const X = 5.35, Z = 2.45, H = .78; M('table_round_A', X, 0, Z, [.5, H, .5], 0, true); M('gingerbread_house_decorated', X, H, Z - .05, .3, -Q); M('hot_chocolate_decorated', X - .45, H, Z + .3, .3, 1); M('hot_chocolate_decorated', X - .32, H, Z - .46, .3, 2.4); M('cookie', X - .5, H, Z - .08, .36); M('gingerbread_man', X + .1, H, Z + .5, .36, .8); for (const [a, n] of [[-1.15, 'chair_A'], [-2.75, 'chair_B'], [.3, 'chair_A']]) M(n, X + Math.sin(a) * 1.0, 0, Z + Math.cos(a) * 1.0, .78, a + PI, true); }
  // de part et d'autre de la cheminée : le four à pain et les marmites
  M('pizza_oven', 1.98, 0, -F + .56, [.42, .92, .5], 0, true); M('pot_large', 2.0, .93, -F + .5, .36, .2);
  M('kitchentable_A_large_decorated_A', -1.98, 0, -F + .5, [.43, .86, .46], 0, true);
  for (const s of [-1, 1]) { const x = s * 1.98; boite(1.2, .05, .05, '#5a626c', x, 2.42, -F + .12); [['pan_A', -.42], ['pan_B', -.02], ['pot_A', .4]].forEach(([n, a], q) => { M(n, x + a, 2.42 - (q === 2 ? .22 : .36), -F + .09, .34, 0, false, Q, 0); boite(.015, .12, .02, '#5a626c', x + a, 2.38, -F + .13); }); }
  // coins du fond
  M('barrel_large', -LX + .55, 0, -3.72, .5, 0, true); M('barrel_small', -LX + .5, 0, -2.98, .6, 0, true); M('crate_buns', LX - .55, 0, -3.72, .42, -Q, true); M('crate_cheese', LX - .55, .33, -3.72, .42, -Q + .1, true); M('crate_onions', LX - .5, 0, -2.98, .36, -Q, true);
  // murs de côté
  M('cabinet_small_decorated', -LX + .4, 0, 1.0, .72, Q, true); cadre2('pictureframe_large_A', -LX, 1.95, 1.0, .62, Q, '#f3e2c0', tarte); M('chair_stool', -LX + .42, 0, 1.72, .72, 0, true);
  M('cactus_medium_A', LX - .38, 0, .95, .62, 0, true); M('shelf_B_large_decorated', LX, 1.75, 1.0, .6, -Q); M('banner_patternA_red', -LX - .15, .55, -3.4, .5, Q);
  M('wreath', 1.68, 2.2, F - .1, .5, PI);
}
