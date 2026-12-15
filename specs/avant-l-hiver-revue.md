# Avant l'hiver — revue des modèles (09/12)

> *Historique (audit du 15/12)* : la pêcherie, le marché aux vivres, les immeubles, le port et la piste « avant l'hiver » sont abandonnés ; tous les modèles ont été refaits dans Blender (12-13/12). Voir l'encadré en haut de [`avant-l-hiver.md`](avant-l-hiver.md).

Revue honnête de tous les modèles de la galerie et du rendu de la maquette 8, demandée par l'utilisateur le 09/12, avant un grand polissage ou un changement de direction. La chaufferie est retirée le même jour : le **marché aux vivres** reçoit seul le poisson et le charbon.

## Forces
- Échelle et lisibilité validées (une case ≈ 1 m, machines sur plusieurs cases, tapis fins sur pilotis) : on comprend ce que fait chaque bâtiment.
- Animations partout (poulie, bras, presse, fumées, chariots), stocks qui se voient (tas, palettes).
- Tout est procédural dans `r3d.js` : léger, fluide sur le téléphone, sans pack à assortir, et entièrement retouchable.
- Les tapis sont réussis (chevrons, virages, pieds, produits).
- Le marché aux vivres montre la voie : une seule texture de tôle patinée (rouille au pied, coulures) le fait passer de « jouet » à « vrai ».

## Faiblesses générales (plus importantes que chaque modèle pris seul)
1. **Effet jouet** : couleurs saturées et propres (jaune sécurité partout, orange, turquoise), matériaux lisses, aucune usure. Captain of Industry est désaturé, sali, avec beaucoup de gris chauds.
2. **Socles blancs** : chaque bâtiment est posé sur une dalle blanche qui le découpe du terrain, comme une figurine sur un présentoir.
3. **Trappes surdimensionnées** : boîtes noires à cadre fluo, identiques sur tous les bâtiments, plus voyantes que les machines elles-mêmes ; elles cassent l'échelle.
4. **Pas d'occlusion ambiante** : rien n'assombrit les pieds de murs ni les recoins, les volumes flottent un peu.
5. **Terrain** (maquette 8) : herbe et sable bruités, tas de charbon en taches noires à points, forêt très dense ; l'œil ne sait pas où se poser. Les panneaux de l'interface couvrent beaucoup d'écran.
6. **Deux familles qui se mélangent** : machines nues (assembleuse, tréfilerie) et hangars fermés (stockage, pêcherie) sans règle claire.

## Modèle par modèle
| Modèle | Ce qui marche | Ce qui ne va pas | À faire |
|---|---|---|---|
| Foreuse | silhouette haute, animée | ressemble à un derrick de pétrole ; base encombrée (groupe électrogène, fût, petit tas) ; poulie en boîte noire | chevalement de mine en acier ocre patiné avec molette ouverte, câble jusqu'à une cage, trémie et wagonnets ; tas de minerai qui grandit |
| Scierie | grumes, hangar | portique jaune sans fonction visible, hangar coupé en deux | pont roulant qui soulève une grume (animé), scie circulaire visible, sciure, planches en séchage |
| Fonderie | le meilleur modèle industriel | plateformes jaunes répétées, cheminée générique blanc et rouge | trois cowpers (tours de réchauffage), poche de fonte sur rail, coulée lumineuse plus visible, tons rouille et suie |
| Tréfilerie | lit comme une machine | une boîte à couvercles ronds, bobines trop grosses, trémie jaune | banc tout en longueur : dévidoir → filières → bobineuse, fil cuivré qui défile |
| Presse | presse jaune reconnaissable | bâtiment bleu-gris accolé sans raison | presse seule sur fosse, rouleaux d'amenée, pile de tôles, cage de sécurité |
| Assembleuse | bras robots lisibles | grand portique vide qui domine, sol noir, produit peu visible | tapis interne qui porte les moteurs, grillage de cellule, gyrophare, portique plus léger |
| Pêcherie | hangar, bouées | filets en grilles debout, lampadaire au milieu, aucun lien avec l'eau | ponton sur l'eau, chalutier amarré, caisses de glace, filets qui sèchent sur des perches |
| Centrale | cheminée rayée forte, transformateurs | brique orange saturée, volumes en boîtes, convoyeur maigre | salle des machines à verrières, convoyeur couvert, parc à charbon, poste électrique avec isolateurs, panache de vapeur |
| Pylône | correct | fin, gris uniforme | chaînes d'isolateurs, câbles qui pendent entre pylônes |
| Stockage (vrac, palettes) | hangar propre | deux hangars identiques, entrée en trou noir, contenu invisible | vrac : trémie ou tas sous auvent ouvert ; palettes : rayonnages visibles d'un grand côté ouvert ; remplissage visible |
| Marché aux vivres | tôle patinée, silhouette juste | rien ne dit « vivres », pas de charbon | auvent et étal du côté du quartier, benne à charbon, caisses de poisson, gens qui entrent |
| Immeubles | façades propres, citernes | boîtes identiques, toits plats sombres, aucune cheminée alors qu'on chauffe au charbon | cheminées qui fument l'hiver, balcons ou escaliers de secours, quelques toits à pignon, neige sur les toits |
| Entrepôt central | hangar lisible, chariot | trappes fluo partout, cour en vrac | quais de chargement intégrés, cour rangée |
| Port | silo et galerie | long et éparpillé, ne se lit pas comme un port | portique de quai, quai sur pilotis, navire amarré, ensemble plus compact |
| Tapis | réussis | chevrons jaunes un peu bruyants | chevrons plus discrets, rouleaux visibles aux bouts |

## Corrections communes (le gros du gain)
- Palette désaturée, gris chauds, jaune seulement pour les rambardes et le danger.
- Textures d'usure procédurales comme celle du marché (rouille, suie, coulures, salissure au pied) sur toutes les tôles et bétons.
- Socle gris béton sali, bord fondu dans le terrain.
- Trappes intégrées au mur, plus petites, avec une simple bande verte ou orange.
- Fausse occlusion : dégradé sombre au pied des murs et ombre douce sous chaque bâtiment.
- Terrain calmé : herbe moins bruitée, chemins, tas de charbon en vrais tas, forêt plus clairsemée près de l'usine.
- Lumière : soleil plus rasant et chaud, ciel qui teinte les ombres.

## Et un changement de direction ?
Pistes comparées : rester sur la côte du Nord avant l'hiver, ou une colonie sur un astéroïde ou une planète qui livre la planète mère.
- **Terre, avant l'hiver** : l'hiver qui arrive est l'accroche unique (Frostpunk rencontre Captain of Industry) ; tout l'existant sert ; mais on se compare directement au réalisme de CoI.
- **Astéroïde ou planète** (Dyson Sphere Program, Factorio Space Age, Surviving Mars, Before We Leave, Industries of Titan, The Planet Crafter) : un fond sombre et des lumières flattent beaucoup la géométrie simple, les livraisons à la planète mère par fusée ou navette remplacent naturellement le navire ; mais l'hiver disparaît, et il faut refaire terrain, port et village.
- **Synthèse** : une lune glacée avant la « longue nuit » (l'hiver devient l'éloignement du soleil) : garde l'accroche et apporte l'espace.

Recommandation : le défaut principal est le rendu d'ensemble, pas la direction. D'abord une maquette de comparaison sur la même petite usine : A la côte polie (corrections communes), B la lune glacée avant la longue nuit ; l'utilisateur choisit, puis on repasse les modèles un par un.
