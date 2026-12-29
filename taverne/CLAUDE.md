# La taverne : notes pour Claude
Taverne à 1–4 joueurs, téléphone et PC ([cahier des charges](../specs/taverne.md)). Démo. Modules ES, Three.js r188. Matin vu du dessus, soir à la première personne.
- `plan.js` (mesures), `regles.js` (matin, travaux, bilan), `soir.js` (physique, clients, gestes, Lise) : sans affichage, tournent sous Node. Tout ordre passe par `J.fais(i, quoi, [args])`, **vérifié** (il peut venir d'un invité) ; gestes du soir : `J.fais(i, 'geste', [nom, …])`. `J.fond` / `J.vite` décrivent la partie (réseau, sauvegarde, relève). Joueurs : 0 hôte, 1–3 invités, 9 Lise (`j.bot`). `J.moi` = mon numéro.
- `scene.js` (bâtiment, meubles, `Perso`, photos ; caméras `cam` et `oeil`), `soiree.js` (vue première personne), `jeu.js` (menus, matin, liaison ; test : `window.Taverne`), `sons.js`, `reseau.js` (`Net`).
- Réseau : l'hôte tranche ; un invité calcule ses pas (`J.situe`, message `m`). **Changer un message = `VERSION` + 1** dans `reseau.js`.
- Sauvegarde : `taverne.parties` (3 au plus, chez leur propriétaire, matin et bilan), `taverne.reglages`.
- Modèles : `outils/taverne/modeles.py`, `murs.py` ; hors de `FILES`.
- Essais : `node outils/taverne/simuler.mjs [parties] [calme]`, `node outils/taverne/essai.cjs solo|tactile|direct|relais [captures]`. Artefact : `outils/taverne/artefact.py <dossier>` (solo).

## Pièges
- Textes d'un autre joueur : `propre()` avant tout affichage.
- `V.charge(avance, partie())` : sans partie, photos et tables sans tabourets.
- Assise : `AVANT` et `BASSIN` de `soiree.js` sont mesurés ; vérifier de profil si on y touche.
- Un meuble se déplace d'un coup (`deplace`), jamais retiré puis reposé.
