# Île en blocs (nom provisoire) : petit jeu à la Minecraft

Idée de l'utilisateur du 25/12, à partir de **KayKit Block Bits** (58 cubes 3D, CC0, dans The Complete KayKit). **Rien n'est validé** : maquette à juger.

## Proposition
- **Une île finie** (48 × 48 blocs, 32 de haut) plutôt qu'un monde infini : plage, prairie, montagne enneigée, grottes, lave au fond ; une île différente à chaque partie.
- Creuser, ramasser, poser. Ensuite : pioches de plus en plus fortes (bois, pierre, cuivre, argent, or), enclume pour fabriquer, coffre pour ranger, cultures.
- Deux modes : aventure, construction libre. Pas de monstres au début (squelettes KayKit plus tard ?).

## Maquette 1 (25/12)
`maquettes/blocs.html`, `blocs.js`, `blocs-donnees.js` (fabriqué par `outils/blocs-maquette/donnees.py`) ; [artefact](https://claude.ai/artifact/7h6aWhn63PBuqw4dowP63Z).
- **Deux vues à comparer**, bouton en haut à droite : **A première personne**, **B diorama** (randonneur KayKit, caméra qui tourne, trois zooms ; sous un toit ou dans une grotte, tout ce qui dépasse la tête du héros est retiré).
- Creuser (doigt posé), poser (toucher), dynamite, coffre au fond de la grotte, eau qui coule, lampes, nuit, nouvelle île. Pas de fabrication ni de sauvegarde.
- Mesures affichées sous le menu, bilan par vue dans la pause.

### Technique
- Morceaux de 8 × 8 colonnes, un seul maillage chacun ; seules les faces visibles sont gardées. Modèle détaillé près du joueur, cube à couleurs moyennes au loin ; grottes détaillées seulement quand on est dessous. 200 000 à 500 000 triangles à l'écran.
- Face sombre en retrait derrière chaque bloc détaillé, sinon on voit à travers les joints arrondis.
- Lumière du ciel et des lampes calculée par case ; ombre des angles tirée des mêmes valeurs.
- Une île où le coffre ne se rejoint pas à pied est refaite avec une autre graine (`atteignable`).

## À décider
Vue (A, B ou les deux), fluidité sur le téléphone, but du jeu, nom.
