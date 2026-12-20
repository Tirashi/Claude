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
- `camion.py` : camion de chantier rendu sous 8 directions dans Blender, **sans repeinture** (les 8 vues restent identiques).
- `prepare6.py` : recadrage, réduction, contour et ombre du camion, sol sans couture, tranche de tapis qui se raccorde, puis **une palette commune de 128 couleurs** appliquée à toutes les images.
