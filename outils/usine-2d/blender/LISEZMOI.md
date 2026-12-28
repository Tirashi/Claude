# Sprites d'Usine 2D faits dans Blender puis repeints

Méthode de la maquette 4 (20/12) : la forme vient de Blender, les détails de Nano Banana 3.

1. `blender -b --python haut_fourneau.py -- <rendus> 1` : modèle (briques de `rendu.py`), rendu des 4 orientations
   avec la même caméra (orthographique, 42° au-dessus de l'horizon) et le même soleil, ombre sur un sol invisible.
   `ORIENTS=0` pour ne rendre qu'une vue. Environ 30 s par image (Cycles, processeur).
   Blender vient du paquet Ubuntu (`apt-get install blender python3-numpy`).
2. Nano Banana 3 repeint chaque rendu (étiré, sur fond magenta) en pixel art, avec un sprite existant comme
   référence de style ; consigne : ne rien déplacer, seulement ajouter les détails. Peintures dans `peint/`
   (les noms se terminent en `.jpg` : renommer en `peint-<o>.png` dans un dossier pour l'étape 3).
3. `python3 repeint.py <rendus> haut-fourneau <peintures> <sortie>` : recale la peinture sur le rendu, la découpe
   par la silhouette de Blender, garde l'ombre de Blender adoucie, réduit à 32 px par case et note le coin
   nord-ouest de l'emprise (`nx`, `ny`) pour poser le sprite sur la grille.

## Maquette 6 (48 px par case)
- `peint6/` : les 11 images de Nano Banana 3 (bâtiments, garage, tapis, planche du bras et des marchandises, chantier, nature, sol), en WebP.
- `camion.py` : camion de chantier rendu sous 8 directions dans Blender, en **projection cisaillée** (le modèle est déformé de y += K·z puis vu exactement d’au-dessus : même perspective que les bâtiments, plus de déformation en diagonale) ; chaque vue est repeinte par Nano Banana 3 (`peint6/camion/`, la vue 0 sert de modèle aux 7 autres) puis découpée par la silhouette exacte du rendu.
- `prepare6.py` : recadrage, réduction, contour et ombre du camion, sol sans couture, tranche de tapis qui se raccorde, puis **une palette commune de 128 couleurs** appliquée à toutes les images.

## Maquette 7 : méthode Factorio (sans repeinture)
- `hf7.py` : haut fourneau 6 × 4 modélisé puis rendu **image par image** (24 images : benne, hélice, fonte qui coule, balise, fenêtres).
  Caméra orthographique inclinée de `ELEV`, image étirée ensuite de 1/sin(ELEV) : même projection que le cisaillement du camion, mais la lumière reste juste.
  Écrit aussi la place exacte des fumées (points 3D projetés). `blender -b --python hf7.py -- <sortie> 24 40` : environ 45 s par image.
- `tapis7.py` : tapis droits (4 directions) et virages (8), 8 images par période de nervure, sans contour (il marquait les jointures). Quelques minutes.
- `prepare7.py <rendus hf> <rendus tapis> <sortie>` : étirement, réduction à 96 px par case (le jeu affiche à moitié), couleurs relevées, planches WebP et `rendus.json`.

## Maquette 8 : tous les bâtiments dans Blender
- `atelier7.py` : ce qui est commun (matériaux adoucis, bande de convoyeur qui défile, ventilateur, volant, dalle, rendu caméra inclinée + points du jeu projetés : fumées, portes, lampes, gyrophare, arcs).
- `batiments7.py <nom> <sortie> [images] [échantillons]` : concasseur, centrale, entrepot, chevalement, garage, camion (8 directions). Environ 35 min pour tout à 36 échantillons.
- `prepare8.py <sortie> <nom>=<dossier> ... tapis=<dossier>` : une planche WebP par modèle + `rendus.json` (le haut fourneau vient de `hf7.py`).

## Vitrine Kenney (21/12)
Les packs Factory Kit, City Kit (Industrial) et Car Kit de Kenney (CC0) se téléchargent par `https://kenney.nl/download-link/<hex de "assets/<slug>">` (en-têtes User-Agent et Referer), qui renvoie l'adresse du zip.
- `vitrine_kenney.py` : `blender -b --python vitrine_kenney.py -- <pack/Models/GLB format> <sortie> [PPU=64]` rend chaque modèle seul sous l'angle du jeu (42°, vue « Standard » pour garder les couleurs de Kenney, 64 échantillons) et écrit `vitrine.json`.
- `vitrine_page.py` : `python3 vitrine_page.py <sortie> "<Titre>=<dossier>" ...` étire, rogne et fabrique la page (`maquettes/usine-2d-vitrine/`). Pour l'artefact, les images sont mises en base64 dans une seule page.
