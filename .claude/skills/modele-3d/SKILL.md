---
name: modele-3d
description: Fabriquer, retoucher, animer ou contrôler un modèle 3D (personnage, créature, objet, bâtiment, décor) par script dans Blender 5.3 sans écran, l'exporter en .glb et le vérifier dans Three.js. À charger dès qu'un jeu ou une maquette a besoin d'un modèle 3D fait maison, d'un squelette, d'un mouvement, ou qu'un modèle existant s'affiche mal.
---

# Modèles 3D faits par script

Tout est ici : installation, boîte à outils, exemple complet, contrôle dans Three.js. Ne pas repartir de zéro, ne pas écrire un modèle directement en géométries Three.js sauf pour une forme très simple.

## 1. Fait maison ou modèle prêt ?
- **Regarder d'abord les packs** (skill `packs-itch`) : The Complete KayKit est acheté, Kenney est libre. Un meuble, un aliment, un personnage courant y est souvent, et mieux fini.
- **Fait maison** : ce que les packs n'ont pas (héros à soi, bête, machine, pièce maîtresse), ou un ajout à un jeu KayKit. Reprendre alors ses proportions : grosse tête, membres courts, volumes simples, peu de détails.
- Nouveau jeu ou nouveau style : maquette validée par l'utilisateur avant d'en faire vingt.

## 2. Installer (≈ 20 s à 2 min, une fois par conteneur)
```bash
PY=$(bash .claude/skills/modele-3d/installer.sh)
"$PY" .claude/skills/modele-3d/exemple.py <scratchpad>/essai apercu   # 15 s ; sans « apercu » : tout, 45 s
```
Paquet Python `bpy` 5.3.1, processeur seul. Images avec Cycles : EEVEE et Workbench plantent ici (pas de carte graphique).

## 3. Méthode : regarder avant d'ajouter
1. **Fixer** la taille (1 unité = 1 case du jeu), la distance de vue et le budget. Repères : objet 100 à 3 000 triangles, personnage 3 000 à 10 000, 1 à 5 matières, texture de 1024. Ce sont des repères, pas des règles : un modèle vu de près ou un jeu sur PC en accepte plus. Mesurer plutôt que deviner.
2. **Silhouette** : grands volumes seulement, puis `planche()` et **lire l'image**. Reconnaît-on le sujet en petit ? Corriger les proportions ici, jamais après les détails.
3. **Détails** par ordre de lecture : visage, mains, objet tenu, puis coutures et boucles. Ce qui ne se voit pas à la taille du jeu ne se modèle pas.
4. **Gros plans** : `planche(zoom=(centre, rayon))` sur le visage, chaque main, chaque attache. Les défauts sont là.
5. **Pose et mouvements** : `film()` de profil et de face, au moins 6 moments.
6. **Texture, export**, puis `voir.cjs` : c'est l'image du jeu qui compte.
7. **Montrer** à l'utilisateur la planche ou une page 3D à tourner au doigt (modèle : `outils/essai-personnage/page.html`).

Garder le script dans `outils/<jeu>/`, le `.glb` dans le dossier du jeu ; images d'essai et `.blend` dans le scratchpad.

## 4. La boîte à outils (`atelier3d.py`)
Copier `exemple.py`, y mettre le chemin de ce dossier dans `sys.path`, puis `from atelier3d import *`.

| Étape | Fonctions |
|---|---|
| Départ | `debut()`, `matiere(nom, 'rrggbb', rug, metal, grain, usure, emis, relief, etire)` |
| Squelette | `squelette({os: (tête, queue, parent)})`, `poids_chaine([...])` (membres), `poids_hauteur((z, os), ...)` (tronc) |
| Formes | `tube` (membres, mèches, manches), `tour` (solide tourné), `boule` (avec `defo`), `boite` (chanfreinée), `grille` + `objet` (nappe libre ; `epais`, `doublure` pour un tissu) |
| Réunir | `reunir(nom, tenus=(...))` : un seul maillage ; signale pièces détachées, retournées, sommets sans os, modèle qui ne touche pas le sol |
| Poser | `tourne`, `deplace`, `deux_os` (bras et jambes vers une cible), `oriente` (pied à plat, lampe d'aplomb), `saisir` (main sur un manche) |
| Regarder | `planche`, `film` ; vues `trois`, `face`, `profil`, `dos`, `dessus` ou un vecteur |
| Finir | `cuire(dossier, taille)` (une texture, matières regroupées), `mouvement(nom, images, pose, bougent=...)`, `exporter(chemin)` |

- Repère Blender : **z en haut, face vers -Y, gauche en +X** ; après export, face vers +Z (comme KayKit).
- Sans squelette (objet, bâtiment) : ne pas donner de poids, sauter `squelette` et `mouvement`.
- Toute ligne **« À VÉRIFIER »** se règle ou s'explique avant d'exporter.
- Autres boîtes à outils : bâtiments et machines `outils/avant-l-hiver/blender/lib.py` (et `controle.py` : pièces qui se traversent) ; corps organique d'un seul tenant par champ de distance, formes à mélanger, fourrure `outils/creatures/creature.py` ; personnage détaillé (barbe, cape, écharpe, pendule de lanterne) `outils/essai-personnage/`.

## 5. Vérifier dans Three.js
```bash
NODE_PATH=$(npm root -g) node .claude/skills/modele-3d/voir.cjs modele.glb planche.png
NODE_PATH=$(npm root -g) node .claude/skills/modele-3d/voir.cjs perso.glb planche.png mouvements.glb --clip Sit_Chair_Idle
```
Donne triangles, appels de dessin, taille, point le plus bas, clips, os perdus. Marche aussi avec les modèles de KayKit et de Kenney.

## 6. Leçons (retours de l'utilisateur)
- **Objet tenu dans le bon sens** : une hache avait le tranchant vers le haut. Gros plan de la prise, et de l'objet pendant le geste.
- **Assis** : mesurer où tombe le bassin dans le clip, puis placer le modèle pour que le bassin soit sur le siège. Vérifier de profil, jambes et table comprises (clients KayKit de La taverne, `Sit_Chair_Idle` : avancés de 0,29 et descendus de 0,27 par rapport au siège).
- **Ce qui est accroché suit son os** : flamme sur la torche, yeux dans les orbites. Un repère posé « à peu près » à côté se voit tout de suite.
- **Pièces qui flottent ou se traversent** : première critique sur les bâtiments. Lancer le contrôle et regarder les attaches de près.
- **Style** : volumes nets et cohérents entre eux avant les détails ; un modèle seul très fouillé au milieu d'un jeu simple jure.

## 7. Pièges
- `nom.G` devient `nomG` dans Three.js (les points sont retirés des noms d'os).
- Cuisson noire sans message : débruiteur allumé (`cuire` le coupe).
- Les matières procédurales ne s'exportent pas : toujours `cuire` avant `exporter`.
- Faces arrière cachées à l'export : une cape ou un manteau ouvert a besoin de `epais`, ou `cuire(deux_faces=True)`.
- Un mouvement en boucle : `pose(1)` égale à `pose(0)` ; ne pas ajouter d'image de fin.
- Marche : pied à plat à vitesse constante pendant l'appui, et vitesse du jeu = longueur de l'appui / sa durée, sinon il patine.
- Plusieurs exemplaires d'un personnage animé : `clone` de SkeletonUtils, pas `.clone()`.
- Messages « Draco / MeshOptimizer is not available » : sans effet ici.
- Artefact : le `.glb` se publie à côté de la page (`publish_files`) ; jeu en Three.js r128 : `lib/GLTFLoader.js`.

Pour aller plus loin (topologie, textures, poids, budgets, animation, contrôle) : [`guides.md`](guides.md). Crédits à jour si une ressource extérieure entre dans le modèle.
