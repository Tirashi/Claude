# Usine 3D (nom à trouver) : cahier des charges

Jeu d'usine en 3D pour PC, en parallèle d'Orbital Corp : mêmes recettes, modèles de **Kenney** (CC0), Three.js. Historique des maquettes 1 à 9 : `IDEES.md`. Maquette en cours : `maquettes/usine-3d-10.html` ([artefact](https://claude.ai/artifact/FPWhi5HmGo3MHktHKvE7Mx)).

## Décidé avec l'utilisateur
- 3D, modèles de Kenney (direction validée le 21/12) ; sol en béton sous les bâtiments ; pas de personnage ; lumière neutre de milieu d'après-midi.
- **Assembler plusieurs modèles** quand un seul ne suffit pas (22/12 : hangar, port, ascenseur, foreuse, tour logistique, drones).
- **Une animation informe** : elle suit la production, ralentit quand le courant faiblit, s'arrête quand la machine est bloquée. Pas de tremblement.
- Drone à hélices assemblé : « très bien » (22/12). Train et route retirés.
- **Deux étages, sol et orbite** : retenu le 22/12 ; en orbite, une **station où l'on bâtit** soi-même (pas un écran de gestion). Détails à définir ensemble (propositions ci-dessous).
- **Les aires et les bacs de stockage restent des tampons** sur les lignes de production (22/12) : leur contenu n'est jamais mis en commun ni pris par les chantiers. Il manque encore un petit bac à poser sur un tapis.
- Repères jaunes aux coins des dalles, comme dans Orbital Corp ; peu ou pas d'entonnoirs.
- Le croisement de tapis est remplacé par un **pont de tapis** (3 à 8 cases). Retirés : barques de pêche, drones d'entretien et de transport.
- Gardés tels quels : hangar, tour logistique, éolienne, champ solaire, poteau, ascenseur (à améliorer plus tard), drone de construction, cargo, bouée, forêt, plage.
- Ordre : 1. fonctionnement sol et orbite, 2. jeu au sol (hangars, construction, véhicules), 3. menus au niveau d'Orbital Corp.
- **Le port sert à valider des contrats** qui débloquent des bonus, comme dans Orbital Corp (22/12).
- **L'arbre de technologie part de celui d'Orbital Corp** (22/12).
- **Des vaisseaux-cargos entre l'orbite et le sol** (22/12), à un moment de la partie, en plus de l'ascenseur et plus lents que lui.
- **L'île de la maquette sera trop petite** : l'agrandir, et pourquoi pas plusieurs îles (22/12).
- **Modèles : tout ce qui touche doit tenir** (22/12) : un tuyau part d'une bride et arrive à une bride, un poteau soutient quelque chose, pas de turbine à l'air libre sous un tuyau, pas de petite cabane posée à côté. Remorqueur retiré.
- Validés dans la vitrine le 22/12 : bras, fusionneur, séparateur, tour logistique, four à arc, fabricateur (sauf son petit bâtiment), éolienne, centrale à bois, champ solaire, batteries, fusion, pylône, conduite, ascenseur, drone de construction, cargo du port, tous les gisements, forêt, falaises, plage.
- Défense mise de côté pour se concentrer sur l'usine.
- **La portée du hangar limite trop** et rend les choses moins amusantes (22/12, constat fait sur Orbital Corp, rayon de 64 cases).

## À juger (22/12, troisième lot)
- Tapis : une marchandise qui changeait de case avançait deux fois dans la même image (les petits à-coups) ; corrigé et mesuré. Les marchandises tournent dans les virages et se penchent sur le pont ; plus de barres qui dépassent de la bande.
- Refaits : foret, mine d'uranium (treuil à l'air libre), cimenterie, assembleuse I (quatre robots de couleur sur une ligne à rouleaux, sans bâtiment), aciérie, pompe, géothermie. Repris : puits, terres rares, fonderie, assembleuse II, laboratoire, raffinerie, enrichisseur, charbon, vapeur, fission, fabricateur (trois bobines de matière à la place du petit bâtiment), aire de stockage, foreuse (arche dans le bon sens), hangar (aires d'atterrissage), poteau à un seul mât, port sans marques blanches, cargo des tours dessiné d'après celui d'Orbital Corp.
- Groupe turbo-alternateur **fermé**, commun aux centrales au charbon, à vapeur, géothermique et à fission.

## Technique
- Un bâtiment de `BATIMENTS` reçoit `(o, anim)` : il pousse dans `anim.vie` des fonctions `(dt, régime, bâtiment, avancement)` et ses fumées dans `anim.fum`.
- `soude()` fait tourner le bâtiment à blanc, repère ce qui bouge et fond le reste en une pièce par matière (appels de dessin divisés par 1,5 à 2,5). Une pièce animée ailleurs que dans `vie` doit être rangée dans `anim` pour ne pas être soudée.
- Le plan d'eau est transparent au-dessus de toute la carte : il ne doit pas écrire la profondeur, sinon il cache les décalques du sol.

- Deux fonctions du même nom dans la page : la dernière gagne sans prévenir. Mesure du pas des marchandises : simuler à 1/60 s et comparer chaque déplacement à `VIT*dt`.

## Pistes à trancher (propositions de Claude, rien de décidé)
**Portée des drones**
1. *Recommandé* : plus de rayon. Les drones vont partout ; la distance ne coûte que du temps de vol. Un hangar de plus près = chantiers plus rapides, jamais obligatoire.
2. Un rayon qui suit l'usine : on peut bâtir près de tout ce qui est déjà bâti.
3. On garde le rayon, mais il s'agrandit vite avec la recherche.

**Se différencier**
1. *Retenu en principe le 22/12* : **l'usine à deux étages, sol et orbite**. L'ascenseur n'est pas la fin du jeu mais son cœur : dès la phase 1 on bâtit aussi là-haut. Certaines pièces ne se font qu'en orbite et redescendent. Les cabines ont une capacité limitée, à partager entre la montée et la descente.
2. **L'usine portée par les airs** : tapis pour le proche, cargos pour le lointain ; on dessine des lignes aériennes entre les tours, le ciel montre l'état de l'usine.
3. **L'usine qui se lit sans menu** : feux, vitres, fumées, hélices disent tout.

**Sol et orbite** (propositions du 22/12)
- La station : un anneau à cases où l'on bâtit, qui s'agrandit d'un quartier par phase. On passe d'un étage à l'autre par une touche ; même façon de construire.
- L'ascenseur : quatre cabines, chacune réglée sur montée, descente ou une marchandise ; la capacité est la ressource rare.
- Au sol le lourd et le sale (extraction, métal, béton, pétrole) ; là-haut ce que l'apesanteur permet (silicium pur, cristaux, alliages, cellules solaires), qui redescend et débloque les machines du palier suivant.
- Énergie d'en haut : panneaux sans nuit ; elle peut redescendre par le câble plus tard.

**Construction au sol**
- Les chantiers se servent **dans les hangars seulement** (ce que les tapis y apportent) ; plus de rayon, à confirmer ; un drone par voyage ; plus de hangars = plus de drones et des trajets plus courts.
- Véhicules : un seul, l'engin de terrassement qui prépare la dalle des grands bâtiments ; camionnette retirée.

**Énergie** (22/12) : quatre étages, chacun remplace ou complète le précédent
| Étage | Sources | Palier | Ce que ça change |
|---|---|---|---|
| 1 | éolienne, puis champ solaire et batteries | 1 | rien à alimenter, mais il faut de la place |
| 2 | centrale à vapeur (charbon + eau) | 2 | première énergie qu'on ravitaille |
| 3 | fission (uranium + eau) | 5 | combustible à enrichir |
| 4 | fusion | 6 | fin de partie |

Recommandé : retirer la **centrale au charbon** (la vapeur fait la même chose en mieux) et la **centrale à bois** (validée comme modèle : la garder seulement comme secours de départ) ; **géothermie** gardée comme bonus d'une île volcanique.

**Arbre de technologie** (à partir des six paliers d'Orbital Corp) : 1. Fondations (fer, béton, engrenages), 2. Ancrage (cuivre, verre, circuits, moteurs), 3. Tour (acier, silicium), première cabine et **premier quartier de la station**, 4. Câble (pétrole, plastique, fibre de carbone), 5. Grimpeurs (uranium), **vaisseaux-cargos**, 6. Station (terres rares, supraconducteurs, fusion). Recherche à paquets ; à partir du palier 3, chaque paquet demande une pièce faite en orbite.

**Port** : trois contrats au choix, clients à spécialité ; récompense = une recette alternative parmi deux ; plus tard, plans de vaisseau-cargo ou accès à une île.

**Vaisseaux-cargos orbite-sol** : palier 5 ; plus lents, petite soute, mais vont de n'importe quelle île à n'importe quel quai de la station, sans passer par l'ascenseur ; brûlent un carburant issu du pétrole.

**Véhicules et entretien** : recommandé : pas d'entretien qui casse les machines ; un seul véhicule (terrassement). Si on veut un coût : un **atelier d'entretien** consomme des engrenages et donne un bonus de vitesse autour de lui, sans jamais bloquer l'usine quand il est vide.

**Carte** : une île principale environ trois fois plus grande, puis trois îles : sable et cuivre, volcan (géothermie, terres rares), plateforme pétrolière ; reliées par les tours logistiques, ouvertes par la recherche ou un contrat.

**À trancher aussi** : conduites (recommandé : garder, pour l'eau et le pétrole), sable siliceux (recommandé : garder pour le silicium).
