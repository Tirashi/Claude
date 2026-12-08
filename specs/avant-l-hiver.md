# Avant l'hiver (nom provisoire) — colonie + usine, jeu pour ordinateur

Chantier ouvert le 07/12/2026 après un brainstorm avec l'utilisateur.

## Demande
- Jeu **exclusivement PC** (clavier, souris, grand écran), **très soigné**, qu'on peaufine à fond.
- Un peu de gestion ; parties de **10 à 30 minutes** ; runs façon rogue-lite ou niveaux : pas encore tranché.
- Pas de classement familial pour l'instant (on verra s'il s'y prête).
- Graphismes **gratuits** pour les maquettes et la démo ; un pack payant plus soigné ensuite si le jeu est amusant.

## Idée retenue : fusion « colonie en sursis » + « usine et automatisation »
On débarque sur une terre hostile avec une mission et un compte à rebours (ex. livrer des lingots à la Couronne avant que l'hiver ne ferme le col). On pose extracteurs, tapis et machines, on voit circuler les ressources, on règle les goulets ; quelques colons à chauffer et à loger (une machine = un colon). Pression : météo (blizzard), demandes, plus tard créatures aux bords. Une run = 20 à 30 min ; à chaque palier, un plan à choisir parmi trois (côté rogue-lite). Entre les runs : biomes, machines de départ, missions plus dures.
Différence avec les maquettes d'usine d'octobre (`IDEES.md`, « La petite usine ») : usine libre sur grand écran, glisser-déposer, survol, raccourcis, au lieu de puzzles fermés sur téléphone.

## Maquette 1 (07/12)
[Artefact](https://claude.ai/artifact/HZW1x5dWoCXmTLYRUketxf) — source `maquettes/avant-l-hiver.html` (tout dessiné dans le code, rien de téléchargé ; Three.js r128 par cdnjs pour la 3D).
- Partie jouable de ~5 min : 50 lingots en 12 jours ; usine en partie construite (scierie, foreuse de fer, fonderie, comptoir), ligne de charbon à tracer (pointillés) ; tapis, foreuse, scierie, fonderie, charbonnière (débloquée par un plan) ; bois de chauffage, froid qui ralentit tout, colons limitant les machines ; blizzard au jour 7 ; plans à 10 et 25 lingots (tapis graissés, foreuses à vapeur, hauts fourneaux, poêles, charbonnière, colons, avance) ; fin gagnée ou perdue, puis « continuer à construire ».
- PC : clic, glisser pour tracer les tapis, R tourner, clic droit démolir, ZQSD / flèches / molette / clic du milieu pour la caméra, 1-5 et X, Espace pause, vitesses ×1 ×2 ×3, fiche au survol.
- Trois directions sur la même partie : **A diorama 3D** (low poly sur un socle, la neige gagne), **B plan d'ingénieur** (bleu de Prusse, hachures, cotes, Architects Daughter), **C carte illustrée** (2D vue de dessus).
- À choisir par l'utilisateur, ainsi que : runs ou niveaux, thème (col alpin, planète, île…).

## Choix du 08/12
- **Direction A (diorama 3D) retenue.** Le plan d'ingénieur (B) est gardé comme **vue spéciale** dans le jeu, par exemple pour copier-coller des morceaux d'usine (« plans » à poser), lire les flux, préparer une extension.
- Rappel : la maquette 1 n'utilise aucun asset ; tout est fait de formes simples (boîtes, cylindres, cônes) dessinées par le code.

## Maquette 2 (08/12)
[Artefact](https://claude.ai/artifact/9yC3Xwjk5nXuKyuBpm9Ec3) — fabriquée par `node outils/avant-l-hiver/fabriquer.js` à partir de `outils/avant-l-hiver/source.html` (glisse les modèles KayKit de `bannieres/modeles.js`) vers `maquettes/avant-l-hiver-2.html`.
- **A · Fait main** : formes simples plus détaillées (derrick à piston et poulie, scierie couverte à lame qui tourne, fonderie en briques qui rougeoie, entrepôt à toit en pente, tapis à rouleaux et montants, pins à étages qui blanchissent), apparition des bâtiments en rebond, poussière à la démolition.
- **B · Modèles KayKit** (Medieval Hexagon, CC0) : mine, scierie, forge, marché, arbres, rochers ; tapis faits main.
- Dans les deux : rendu sRGB, colons qui marchent jusqu'à leur machine (les autres attendent au comptoir).
- **Vue plan** (Tab) : sélection au glisser, Ctrl+C / Ctrl+V, R tourne le morceau copié, Suppr démolit la sélection, cadences au-dessus des machines.
- À choisir : A ou B (ou mélange), et si la vue plan va dans le bon sens.

## Retour sur la 3D seule (08/12) et maquette 3
L'utilisateur rouvre la question « 3D seulement » : quitte à prendre de beaux assets, comparer ses packs. [Artefact](https://claude.ai/artifact/HGLz8aCUQv62JgLDFVsaXK) — fabriquée par `node outils/avant-l-hiver/fabriquer-3.js <dossier des packs>` à partir de `outils/avant-l-hiver/source-3.html` vers `maquettes/avant-l-hiver-3.html` (2,4 Mo, images et modèles en base64). Les packs ne sont pas dans le dépôt : les retélécharger avec `.claude/skills/packs-itch/itch.py` (les `.rar` de Blood_seller s'ouvrent avec `libarchive-c`, entrée par entrée).
- Même petite usine animée dans les trois styles : trois foreuses, deux lignes de tapis (fer, charbon) vers un four, sortie des lingots vers le dépôt, forêt, rochers, lampadaires ; bouton **Hiver** (sol enneigé, neige sur les objets, flocons) ; glisser, molette, A / E pour tourner en 3D.
- **A · Gearworks FREE** (dotplays, isométrique HD 2:1, gratuit, LITE 7,99 $) : le plus propre ; sol à transitions, tapis animés et virages, machines arrêt / marche, fumée. Rien pour la colonie (maisons, colons, scierie).
- **B · Blood_seller AUTOVOLT** (pixel art isométrique, tuile 48 × 24 agrandie ×8/3, CC0 sans revente) : ambiance sombre façon Factorio, foreuses et fours animés ; pas de sol, d'arbres ni de virages isométriques (le pack de tapis v1 est en vue de dessus) ; échelles différentes d'un pack à l'autre (labo chimique énorme, montré dans la fiche).
- **C · Harning Cartoon 3D Factory Free** (3D GLB à contours, gratuit, complet 5 $) : la version gratuite n'a que tapis, minerai, lingot, caisses, palette, plot, panneau ; machines, arbres et rochers faits dans le code avec un rendu toon à contours. Pièges : la boîte des tapis déborde de la partie visible (agrandis ×1,47), virages tournés de π et 3π/2.
- Autres packs regardés : Elthen *2D Pixel Art Factory Automation* (20 $), Sierra *Automation Tileset* (gratuit mais en vue de dessus), Kenney Conveyor Kit (kenney.nl bloqué par le proxy).
- À choisir par l'utilisateur.
