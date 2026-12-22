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
- Défense mise de côté pour se concentrer sur l'usine.
- **La portée du hangar limite trop** et rend les choses moins amusantes (22/12, constat fait sur Orbital Corp, rayon de 64 cases).

## À juger (22/12, deuxième lot)
- 22 bâtiments refaits en assemblage et animés (`maquettes/usine-3d/batiments.js`) ; fonderie et assembleuse I complétées ; pylône en treillis avec câbles ; portique sur l'aire de stockage.
- Tapis : virages taillés dans la pièce droite (même hauteur, même vitesse), un chevron par case, petites flèches, pont ; marchandise tenue dans la pince ; foreuse dont le tapis sort de l'arche.
- Conduites qui se relient seules et montrent le liquide (eau d'une pompe, pétrole d'un puits). La centrale à vapeur montre l'eau et le charbon, mais le jeu ne consomme pas encore d'eau.
- Port au ras de l'eau, grue qui charge le navire ; vaisseau-cargo des tours ; gisements en sol minéralisé ; massif rocheux ; chantier de démonstration près du hangar.

## Technique
- Un bâtiment de `BATIMENTS` reçoit `(o, anim)` : il pousse dans `anim.vie` des fonctions `(dt, régime, bâtiment, avancement)` et ses fumées dans `anim.fum`.
- `soude()` fait tourner le bâtiment à blanc, repère ce qui bouge et fond le reste en une pièce par matière (appels de dessin divisés par 1,5 à 2,5). Une pièce animée ailleurs que dans `vie` doit être rangée dans `anim` pour ne pas être soudée.
- Le plan d'eau est transparent au-dessus de toute la carte : il ne doit pas écrire la profondeur, sinon il cache les décalques du sol.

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
- Véhicules : un seul, l'engin de terrassement qui prépare la dalle des grands bâtiments ; camionnette et remorqueur retirés.

**À trancher aussi** : conduites (recommandé : garder, pour l'eau et le pétrole), sable siliceux (recommandé : garder pour le silicium), source chaude et géothermie (recommandé : retirer de la première version).
