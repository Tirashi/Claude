# La taverne : notes pour Claude
Gestion d'une taverne à 1–4 joueurs, téléphone et PC. [Cahier des charges](../specs/taverne.md). Démo. Modules ES, Three.js r188 (`lib/three-r188.js`).
- `regles.js` : la partie, sans affichage. Tout ordre passe par `J.fais(i, quoi, [args])`, **vérifié** (il peut venir d'un invité). `J.fond()` / `J.vite()` décrivent la partie, `J.lireFond` / `J.lireVite` la remettent : même forme pour le réseau, la sauvegarde et la relève (`J.reprendre`). Joueurs : 0 hôte, 1–3 invités, 9 Lise. `J.conseil(i)` : bon prochain geste (Lise, flèche du premier soir, simulateur).
- `scene.js` (Three.js : bâtiment, meubles, `Perso`, photos des modèles, style « Grand jour »), `sons.js` (synthétisés), `reseau.js` (`Net`, ne connaît pas le jeu : tout par les fonctions de `Net.brancher`), `jeu.js` (écran, menus, toucher, liaison ; test : `window.Taverne`).
- Réseau : l'hôte calcule tout et envoie « fond » quand il change, « v » dix fois par seconde, « ev » (sons, gains). **Changer un message = `VERSION` + 1** dans `reseau.js`.
- Sauvegarde : `taverne.parties` (3 au plus, seulement chez leur propriétaire, le matin et au bilan : une soirée quittée est à refaire), `taverne.reglages`.
- Cloisons : `J.murs[numéro]` (bord de case, 1 cloison, 2 porte) ; `J.pieces()` reconnaît les pièces, leur niveau et ce qui manque ; seuils `NIVEAUX`, prix `NUITS`. Plan de travail : `m.sur`, cibles `d:meuble:place`. `r` = quarts de tour (0 à 3).
- `modeles/*.glb` : KayKit par `outils/taverne/modeles.py`, murs de Kenney recolorés par `outils/taverne/murs.py` ; hors de `FILES` (gardés en cache à la première partie).
- Essais : `node outils/taverne/simuler.mjs [parties] [calme|anime]`, `node outils/taverne/essai.cjs solo|direct|relais [captures]` (captures à plusieurs : le rendu logiciel ralentit et peut faire rater l'essai). Artefact : `python3 outils/taverne/artefact.py <dossier>` (solo).

## Pièges
- Nom et textes venus d'un autre joueur : `propre()` avant tout affichage (étiquettes en `innerHTML`).
- Un meuble se déplace d'un coup (`deplace`), jamais retiré puis reposé : celui qui le tient peut disparaître.
