// Version « loin » d'un personnage peint, pour la foule : même texture (celle du modèle proche), beaucoup moins de triangles, sans formes d'expression (sauf « formes » en 4e argument : coiffures et barbes).
// node alleger.mjs <modele.glb> <sortie.glb> [part de triangles] ; demande @gltf-transform/core, /functions et meshoptimizer (npm i dans un dossier à part, NODE_PATH ne suffit pas : lancer une copie depuis ce dossier)
import { NodeIO } from '@gltf-transform/core'; import { weld, simplify, prune } from '@gltf-transform/functions'; import { MeshoptSimplifier } from 'meshoptimizer';
const [E, S, R = '.2', F] = process.argv.slice(2), d = await new NodeIO().read(E), n = () => d.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + p.getIndices().getCount() / 3, 0); await MeshoptSimplifier.ready;
if (!F) for (const m of d.getRoot().listMeshes()) { m.setWeights([]); for (const p of m.listPrimitives()) p.listTargets().forEach(t => p.removeTarget(t)); m.setExtras({}); }
for (const m of d.getRoot().listMaterials()) m.setBaseColorTexture(null).setMetallicRoughnessTexture(null);
const a = n(); await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: +R, error: F ? .05 : .012 }), prune({ keepAttributes: true, keepLeaves: true, keepExtras: true })); await new NodeIO().write(S, d); console.log(a, '->', n(), 'triangles');
