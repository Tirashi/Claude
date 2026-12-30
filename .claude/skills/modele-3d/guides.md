# Guides Blender, l'essentiel

Résumé en français des **Blender Skills** d'EL4CTEO (licence MIT, © 2026 EL4CTEO), [github.com/EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills), version du 22/12/2026 (`04fbfe6f`), complété par nos essais. Aucun de leurs scripts n'est copié ici. À lire par section, selon le problème.

Leurs outils complets (28 guides, retouche de topologie, Rigify, reprise de mouvements, LOD, simulation) : cloner cette version **hors du dépôt**, relire ce qu'on lance, puis suivre `skills/<nom>/SKILL.md`. Leur lanceur attend un exécutable Blender ; avec `bpy`, importer le script et appeler sa fonction `run()`.

## Formes dures (machines, bâtiments, accessoires)
- Fixer une dimension connue et les points de contact avant de découper des panneaux.
- Une arête vive qui accroche la lumière vaut mieux que dix détails : même largeur de chanfrein sur toutes les pièces d'une même fabrication.
- Un bouton se pose sur une collerette avec un petit jour ; une ouverture a un bord et un fond en retrait.
- Découpe booléenne : le volume qui coupe doit traverser franchement, jamais affleurer.
- Dégradé bizarre sur une face plate : lissage à travers une arête vive (baisser `angle`) ou face à plus de quatre côtés non plane.
- Rondeur : l'écart d'un cercle à n côtés vaut `r × (1 − cos(π / n))` ; le calculer en pixels à la taille du jeu pour choisir n.

## Formes organiques
- Du plus gros volume au plus petit, en regardant l'équilibre et les vides (entre bras et corps) sous plusieurs angles.
- Fondre des volumes (voxels, champ de distance) avale les détails fins et colle les doigts : garder paupières, vêtements et doigts à part.
- Anneaux autour des yeux et de la bouche ; aux coudes et genoux, au moins trois anneaux : avant, sur et après le pli.

## Squelette et poids
- Articulations **au milieu du volume**, coude et genou légèrement pliés dans le bon sens au repos.
- Quatre os au plus par sommet, somme à 1, aucun sommet sans os.
- Essayer des poses extrêmes avant d'animer : bras levés, coudes pliés, genou haut, accroupi, tête tournée.

| Défaut | Correction habituelle |
|---|---|
| Épaule qui s'écrase | répartir entre clavicule et bras sur plusieurs anneaux |
| Coude ou genou pincé | élargir le fondu, déplacer le pivot |
| Vêtement traversé en pliant | mêmes poids que le corps des deux côtés du pli |
| Vêtement traversé au repos | écarter le vêtement, vérifier le sens des faces |
| Accessoire dur qui se tord | un seul os pour toute la pièce |

## Animation
- D'abord les poses clés (marche : contact, appui, passage, poussée), puis les arcs, enfin les mouvements secondaires (écharpe, lampe) légèrement en retard.
- Pied d'appui immobile dans le monde. Anticiper un geste vif, et lui laisser un temps d'arrêt après.
- Boucle : comparer la première et la dernière pose, **et** la vitesse au raccord.
- Quaternions : garder le même signe d'une clé à l'autre (`mouvement` le fait).
- Blender 5 : les courbes sont rangées par emplacement (`action_slot`, `channelbag`), `action.fcurves` n'existe plus.

## Texture et cuisson
- Dépliage sans chevauchement ; marge de quelques pixels entre les îlots, sinon des coutures apparaissent de loin.
- Regarder la texture : une image non vide peut quand même être ratée (uniforme, taches noires = faces retournées).
- Rugosité et relief en données brutes (Non-Color), couleur en sRGB.
- Mémoire non compressée avec ses réductions : 5 Mo en 1024, 21 Mo en 2048, 85 Mo en 4096.

## Poids et fluidité
- Chercher ce qui coûte avant de retirer des triangles : souvent les appels de dessin (une matière = un appel par objet), les ombres ou les pixels, pas la géométrie.
- Leurs repères de départ : téléphone, objet 3 000 et personnage 15 000 triangles, 2 matières, 1024 ; web, 10 000 et 30 000, 2 matières, 2048.
- Répétitions : `InstancedMesh`. Versions allégées au loin : garder la silhouette, retirer les boucles intérieures d'abord.

## Contrôle avant de livrer
Deux faces superposées (scintillement), pièces détachées, faces retournées, trous, échelle négative ou non appliquée, image manquante, sommets sans os. Un contrôle réussi ne remplace pas l'image : regarder le modèle **exporté**, sous la lumière du jeu, à sa taille à l'écran et dans chaque mouvement.
