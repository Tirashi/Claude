// Fabrique maquettes/avant-l-hiver-2.html : glisse dans outils/avant-l-hiver/source.html
// les modèles KayKit (Medieval Hexagon, Kay Lousberg, CC0) déjà convertis pour Bannières (bannieres/modeles.js).
// Usage : node outils/avant-l-hiver/fabriquer.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = path.join(__dirname, '..', '..');
const w = {};
vm.runInNewContext(fs.readFileSync(path.join(R, 'bannieres', 'modeles.js'), 'utf8'), { window: w });
const NOMS = ['building_mine_yellow', 'building_lumbermill_yellow', 'building_blacksmith_yellow', 'building_market_yellow',
  'trees_A_medium', 'trees_B_medium', 'tree_single_A', 'tree_single_B', 'rock_single_A', 'rock_single_C', 'resource_stone',
  'resource_lumber', 'crate_A_big', 'barrel', 'sack', 'wheelbarrow', 'flag_yellow', 'hill_single_A', 'building_scaffolding', 'fence_wood_straight'];
const KK = {};
const ajoute = n => { const e = w.KAYKIT[n]; if (!e) throw new Error('modèle absent : ' + n); KK[n] = e; if (typeof e[0] === 'string') ajoute(e[0]); };
NOMS.forEach(ajoute);
const src = fs.readFileSync(path.join(__dirname, 'source.html'), 'utf8');
if (!src.includes('/*__KAYKIT__*/')) throw new Error('marque /*__KAYKIT__*/ absente');
const sortie = path.join(R, 'maquettes', 'avant-l-hiver-2.html');
fs.writeFileSync(sortie, src.replace('/*__KAYKIT__*/', () => 'window.KK=' + JSON.stringify(KK) + ';window.KK_TEX=' + JSON.stringify(w.KAYKIT_TEX) + ';'));
console.log(sortie, Math.round(fs.statSync(sortie).size / 1024), 'Ko,', Object.keys(KK).length, 'modèles');
