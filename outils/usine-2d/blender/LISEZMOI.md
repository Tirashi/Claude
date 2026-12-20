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
