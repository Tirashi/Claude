# Éleveur de créatures (nom provisoire) — ❌ abandonné le 26/12

> **Abandonné** par l'utilisateur après la maquette 1 (« je ne trouve pas ça terrible comme concept »). Raison : parti des outils plutôt que d'une envie de jeu ; on choisit deux bêtes et le hasard fait le reste, sans décision ni risque. À garder : la section Technique, pour un jeu qui a besoin de créatures (ex. le [donjon à capture](donjon-capture.md), avec de vraies silhouettes différentes).

Chantier ouvert le 26/12. Au départ : quel jeu tirerait parti de la dernière version de Three.js et des personnages faits par script dans Blender ? Piste choisie par l'utilisateur parmi trois (automates géants, créatures, village sur un colosse).

## L'idée
Chaque petit **mélange vraiment le corps de ses parents** : cornes, museau, oreilles, carrure, queue, poil, robe, motif, yeux. Chaque gène existe en deux exemplaires : l'un se voit, l'autre reste caché et peut ressortir plus tard. On élève pour répondre à des demandes (« un petit avec des bois et le poil long ») ; une demande réussie fait venir un visiteur aux gènes nouveaux.

## Maquette 1 (26/12) — concept refusé
`maquettes/creatures/` (plusieurs fichiers, modules ES sans build, Three.js r188) ; [artefact](https://claude.ai/artifact/SeT7jgBwASGBB1KMxUvBwK).
- Choisir deux parents, toucher l'œuf trois fois, regarder d'où vient chaque trait, faire grandir, garder ou confier. Quatre créatures de départ, trois demandes, deux visiteurs ; rien n'est sauvegardé.
- Trois ambiances : **Clairière** (fourrure en couches, lumière du soir), **Album** (aplats et trait), **Nuit** (motifs lumineux, halo).

## Technique
- `outils/creatures/creature.py <dossier> [apercu]` (Blender 5.3 `bpy` + numpy + scikit-image, 8 s) : volumes fondus par champ de distance, maillage de 9 700 triangles, 27 os, 8 formes à mélanger, 4 mouvements (repos, marche, joie, curieux), `creature.glb` de 795 Ko.
- `outils/creatures/three-r188.entree.mjs` : ce que contient `three-r188.js` et la commande qui le fabrique.
- La couleur, les motifs et les poils sont calculés dans le shader d'après la position du corps **au repos** : ils suivent le mouvement sans texture. Les poils sont 16 couches du même maillage (`InstancedBufferGeometry` + `gl_InstanceID`), ramenées à 12 puis 8 si l'image tombe sous 42 par seconde ; ensuite la résolution baisse.
- Enfance : tête, pattes et cornes changent d'échelle par les os ; les formes à mélanger font le reste.
- Pièges : `objectNormal` est déjà déformé par le squelette dans `begin_vertex` (prendre `normal`) ; une cible de rendu en `SRGBColorSpace` rend des pixels déjà en sRGB ; `MeshToonMaterial` refuse `roughness`.
- La marche est faite mais ne sert pas encore dans la maquette.
