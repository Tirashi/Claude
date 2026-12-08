// Fabrique maquettes/avant-l-hiver-3.html : la même usine dessinée avec trois packs.
// Usage : node outils/avant-l-hiver/fabriquer-3.js <dossier des packs>
// Le dossier des packs contient (téléchargés avec .claude/skills/packs-itch/itch.py, puis décompressés) :
//   gear/x/Gearworks_FREE/  (Gearworks FREE, dotplays)
//   bs-starter/x/factory/, bs-v2/x/factory v.2/, bs-lab/x/factory asset v.2 - chemical lab/  (Blood_seller)
//   harning/x/Cartoon3DFactory_Free_v1.1/  (Cartoon 3D Factory Free, Harning)
const fs = require('fs'), path = require('path');
const P = process.argv[2]; if (!P) { console.error('dossier des packs ?'); process.exit(1); }
const ICI = __dirname, RACINE = path.join(ICI, '..', '..');
const A = {};
const png = (nom, f) => { A[nom] = 'data:image/png;base64,' + fs.readFileSync(path.join(P, f)).toString('base64'); };
const glb = (nom, f) => { A[nom] = fs.readFileSync(path.join(P, f)).toString('base64'); };

// --- Gearworks (128 × 64) ---
const G = 'gear/x/Gearworks_FREE/';
const gd = JSON.parse(fs.readFileSync(path.join(P, G, 'data/sprites.json'))).sprites;
const GS = {};
for (const n of ['drill_run', 'furnace_on', 'furnace_off', 'container', 'chest_iron', 'chest_wood', 'tree_pine', 'tree_leafy',
  'bush', 'stump', 'rocks_small', 'boulder', 'rock_big', 'flowers', 'crates', 'barrel', 'lamp_post', 'lab', 'ore_iron', 'ore_coal', 'power_pole']) {
  const s = gd[n]; if (!s) { console.error('manque', n); continue; }
  png('g_' + n, G + s.sizes['128'].file); GS[n] = { a: s.sizes['128'].anchor, f: s.footprint || [1, 1] };
}
const bd = JSON.parse(fs.readFileSync(path.join(P, G, 'data/belts.json'))).belts;
const GB = {};
for (const n of ['straight_E', 'straight_S', 'straight_N', 'turn_EN', 'turn_NE', 'turn_ES']) {
  const b = bd[n].sizes['128']; GB[n] = b.anchor;
  b.frames.forEach((f, i) => png(`gb_${n}_${i}`, G + f));
}
const td = JSON.parse(fs.readFileSync(path.join(P, G, 'data/tiles.json')));
const tiles = fs.readdirSync(path.join(P, G, 'tiles/@128')).filter(f => /^(grass|dirt|concrete)\.png$|^at_grass_(dirt|concrete)_/.test(f));
for (const f of tiles) png('gt_' + f.replace('.png', ''), G + 'tiles/@128/' + f);
for (const n of ['iron_ore', 'coal', 'iron_plate']) png('gi_' + n, G + 'icons/@32/' + n + '.png');
const fx = JSON.parse(fs.readFileSync(path.join(P, G, 'data/fx.json'))).fx;
const GF = {};
for (const n of ['smoke', 'drill_dust']) { png('gf_' + n, G + fx[n]['128'].file); GF[n] = fx[n]['128']; }

// --- Blood_seller (pixel art, tuile 64 × 32) ---
const B = 'bs-starter/x/factory/', V = 'bs-v2/x/factory v.2/';
for (const [d, dd] of [['E', 'South-east'], ['S', 'South-west'], ['N', 'North-east'], ['W', 'North-west']])
  for (const p of ['start', 'mid', 'end']) png(`bb_${d}_${p}`, `${B}convoyer belt/${dd}/belt-${p}.png`);
png('b_miner', B + 'miners/miner-one/south-west/mining-animation.png');
png('b_miner2', B + 'miners/miner-one/south-east/mining-animation.png');
png('b_furnace', B + 'furnaces/furnace_one/production animation.png');
png('b_furnace2', V + 'furnaces/basic furnace working.png');
png('b_building', V + 'building_1/building_1 sprite.png');
png('b_tank', V + 'liguid Tank/Tank.png');
png('b_processor', B + 'oil/processors/processor/processor.png');
png('b_lab', 'bs-lab/x/factory asset v.2 - chemical lab/Sprite-0011.png');
png('b_poles', B + 'utilities/poles/poles.png');
for (const m of ['Iron', 'Coal', 'Stone']) for (const k of [1, 2, 3]) {
  png(`b_ore_${m}_${k}`, `${B}Items-Items Tiles/Materials/${m}/Ores/Ore-000${k}.png`);
  png(`b_tile_${m}_${k}`, `${B}Items-Items Tiles/Materials/${m}/Tiles/Tile-000${k}.png`);
}

// --- Harning (glb) ---
const H = 'harning/x/Cartoon3DFactory_Free_v1.1/Models/';
for (const f of ['belts/conveyor_straight', 'belts/conveyor_curve_left', 'belts/conveyor_curve_right', 'goods/ore_iron',
  'goods/ingot_iron', 'goods/crate_wood', 'goods/cardboard_box', 'goods/gear_small', 'storage/pallet', 'decor/safety_cone',
  'decor/sign_warning', 'room/floor_tile']) glb('h_' + f.split('/')[1], H + f + '.glb');

const src = fs.readFileSync(path.join(ICI, 'source-3.html'), 'utf8');
const js = `window.ASSETS=${JSON.stringify(A)};window.GS=${JSON.stringify(GS)};window.GB=${JSON.stringify(GB)};window.GF=${JSON.stringify(GF)};`;
const out = src.replace('/*__ASSETS__*/', () => js);
fs.writeFileSync(path.join(RACINE, 'maquettes/avant-l-hiver-3.html'), out);
console.log('maquettes/avant-l-hiver-3.html', (out.length / 1024 | 0) + ' Ko');
