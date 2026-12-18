# Avant l'hiver (nom provisoire, titre à changer) — usine et défense, jeu pour ordinateur

Chantier ouvert le 07/12/2026 après un brainstorm avec l'utilisateur.

> **Ce qui fait foi** : la dernière section, « **Concept v3 du 18/12 : l'ascenseur orbital** » (but, recherche, port et contrats, énergie, ce qui part au tiroir), puis la « Vue d'ensemble du jeu (cadre du 15/12) » pour l'île et la logistique. Le reste du fichier est l'**historique** des maquettes et des concepts successifs, gardé tel quel : beaucoup d'idées qu'on y lit sont **abandonnées**.
>
> **Idées abandonnées** (audit du 15/12 ; ne pas les reprendre sans en reparler avec l'utilisateur) :
> - ❌ **Habitants et colons** : colons qui marchent (08/12), village, zone d'habitation, immeubles, magasin, marché aux vivres, chaufferie, métiers, **bonheur** par paliers (09/12 → abandonnés le 11/12) ; plus personne à gérer.
> - ❌ **Nourriture et pêche** : poisson, pêcherie, barques, lieu de pêche (abandonnés le 11/12).
> - ❌ **Le Refuge**, le chauffage, la jauge de chaleur, les survivants qui arrivent (11/12 → abandonnés le 12/12).
> - ❌ **L'hiver et les saisons** comme règle : mer gelée, foreuses ralenties, chauffage ×3,6, année en 4 saisons (abandonnés le 12/12 ; le titre changera).
> - ↩️ *Le port revient le 18/12 (contrats → recettes alternatives, concept v3) ; les sources chaudes aussi (géothermie).*
> - ❌ **Le port, le navire et les livraisons** : contrats, compte à rebours de la Couronne, col qui ferme, packs débloqués par livraison, port qui grandit, chantier naval (livraisons abandonnées le 11/12, port retiré le 13/12 : il ne reste qu'une petite cale de décor).
> - ❌ **Le bouclier géant** comme but (11/12 → remplacé le 12/12 par la fusée et ses six lancements).
> - ❌ La **pierre** comme ressource, les **sources chaudes**, les **trains**, **camions** et engins de chantier (15/12) ; les bateaux, peut-être plus tard.
> - ❌ Un **robot piloté** par le joueur, les **bâtiments à fabriquer** avant de les poser (12/12) ; le style **low poly** (09/12) ; les packs de modèles du commerce (08/12, tout est fait dans Blender).

## Demande
- Jeu **exclusivement PC** (clavier, souris, grand écran), **très soigné**, qu'on peaufine à fond.
- Un peu de gestion ; parties de **10 à 30 minutes** ; runs façon rogue-lite ou niveaux : pas encore tranché.
- Pas de classement familial pour l'instant (on verra s'il s'y prête).
- Graphismes **gratuits** pour les maquettes et la démo ; un pack payant plus soigné ensuite si le jeu est amusant.

## Idée retenue : fusion « colonie en sursis » + « usine et automatisation »
> *Dépassé* : la colonie (habitants, village, nourriture) et le compte à rebours avant l'hiver sont abandonnés ; voir l'encadré en haut du fichier.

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

## Maquette 4 « faite main, soignée » (08/12)
Retour de l'utilisateur sur la maquette 3 : trouver plusieurs packs bon marché qui vont ensemble sera très difficile, et un jeu fignolé demande bien plus que quelques packs. Il demande une dernière maquette faite main, très soignée : tapis avec de vrais virages, ressources lisibles, entrées des usines bien visibles et bien intégrées.
[Artefact](https://claude.ai/artifact/N89NvMAHrCFWPgf7cR13Lg) — `node outils/avant-l-hiver/fabriquer-4.js` assemble la partie de la maquette 2 (`source.html`) et le nouveau rendu 3D (`r3d-4.js`) dans `maquettes/avant-l-hiver-4.html` (aucun asset).
- **Tapis** : forme calculée d'après les voisins (droit, virage à gauche ou à droite en quart de cercle de rayon 0,5), bande en caoutchouc dont les chevrons défilent dans le sens du trajet, rebords sombres à lèvre jaune, pieds, tambour au début d'une ligne, butée jaune et noire au bout. Les ressources suivent la courbe.
- **Ressources** : même forme partout (gisement, tapis, pastille) : minerai de fer rouillé à éclats clairs, charbon noir brillant, bûches à bouts clairs, lingots dorés trapézoïdaux.
- **Bouches** : entrées vert-bleu, sortie orange ; cadre, ouverture sombre, seuil au niveau du tapis, flèche, parvis fléché au sol tant que rien n'est branché ; un tapis branché lève le volet et allume le voyant (vert si la machine tourne, ambre sinon). La fonderie et la charbonnière prennent par les trois côtés autres que la sortie ; le comptoir montre un quai là où un tapis arrive.
- **Aides** : avec l'outil tapis, des anneaux au sol montrent où brancher ; une pastille au-dessus des machines montre ce qu'elles prennent (avec leur réserve) et donnent, en rouge ce qui manque, « sans colon » si personne n'y travaille.
- Rendu ACES, ombres en 4096. Pour les essais, `window.AH` donne accès à la partie (S, place, step, cam).
- À juger par l'utilisateur : si ce niveau de finition fait main suffit, ou si le projet passe en pause.

## Retour sur la maquette 4 et brainstorm « façon Captain of Industry » (08/12)
Retour : la 3D est **très prometteuse** ; la vue plan dessine mal les virages (à corriger : mêmes formes que la 3D). L'utilisateur propose d'aller vers *Captain of Industry* avec cette DA, des bâtiments un peu plus réalistes, de l'énergie, un port, un village à satisfaire sans personnages qui se promènent, des stocks tampons, des débits par minute, et une grande carte plutôt que des niveaux.

**Tri proposé (à valider)**
- Gardé, cœur du jeu : une **grande carte** qui dure ; **débits par minute** partout (machine, tapis, bilan par ressource) ; **stocks tampons** dont le tas grossit ; **port** (on remplit la cale, un navire part à heure fixe vers le continent, les contrats remplacent les 50 lingots) ; **village** de bâtiments (maisons, puis services) qui consomme des ressources et donne des bras ; **énergie** simple ; bâtiments un peu plus réalistes dans la même DA.
- Écarté : colons qui marchent (les bras sont un nombre, la vie se voit aux cheminées et aux fenêtres allumées) ; les niveaux séparés (des scénarios plus tard, peut-être).
- L'hiver reste l'identité : chaque année finit par un hiver (rivière gelée, roue à aube arrêtée, chauffage qui double, tapis plus lents) ; on le prépare.
- Session de 10-30 min et grande carte : sauvegarde, et une **année ≈ une séance**.

**Idées ajoutées** : énergie par poteaux (roue à aube puis machine à vapeur au charbon ; manque d'énergie = tout ralentit au prorata) ; bonheur par paliers (chauffage et nourriture, puis biens, puis services : école → plans, dispensaire, taverne) ; vues spéciales (plan, énergie, débits, bonheur, chaleur) ; aide aux ratios (« 1,5 foreuse par fonderie ») ; graphiques ; contrats de la Couronne au port (argent, plans, nouveaux colons) ; chaînes en 3 étages (bois → planches ; fer + charbon → lingots → outils ; argile → briques ; blé → farine → pain ; laine → vêtements).

**À trancher** : décor (île ou côte du Nord avec un col) ; énergie dès le début ou plus tard ; longues distances (tapis seuls, ou chariots / wagonnets plus tard).

**Décisions de l'utilisateur (08/12)** : **côte du Nord avec un col** qui ouvre une deuxième région ; énergie **simple dès le début** (générateur au charbon) ; longues distances plus tard (**train ou camions**).

## Maquette 8 « jouable à l'échelle de la 7 » (09/12)
> *Historique* : le village, la pêche, les saisons, le port et les livraisons de cette maquette sont abandonnés (encadré en haut du fichier).

[Maquette 8](https://claude.ai/artifact/6fsscaCqTmrZEFoPTgunRN) (`maquettes/avant-l-hiver-8.html`, fabriquée par `node outils/avant-l-hiver/fabriquer-8.js` à partir de `outils/avant-l-hiver/m8/` : `sim.js`, `plan.js`, `r3d.js`, `ui.js`, `page.html`) : la partie de la maquette 6, refaite à l'échelle, dans la DA et la lumière de jour de la maquette 7.
- **Carte** 144 × 88 cases (1 case ≈ 1 m) : côte au sud avec un quai droit (x 40 à 76), montagnes en strates au nord, crête à l'est percée d'un **col** (fermé par des éboulis jusqu'au pack Usinage), deuxième région derrière ; gisements de fer, charbon et cuivre peints au sol avec leurs cailloux, forêts, rochers, plage et grève.
- **Bâtiments sur plusieurs cases**, chacun avec une sortie (goulotte jaune, à tourner avec R) et des entrées par tous les côtés : foreuse 4 × 4 (au moins la moitié sur un gisement), forestière 4 × 4, pêcherie 4 × 4 (au bord de l'eau), fonderie 5 × 5, tréfilerie 5 × 5, presse 6 × 5, centrale 6 × 6 avec cheminée, pylône 1 × 1, silo tampon 3 × 3, immeuble ouvrier 6 × 5 (8 ouvriers), entrepôt 8 × 8, terminal du port 22 × 5. Modèles faits main comme la maquette 7 (chevalement de la foreuse, four à arc, toits en dents de scie, bobines de cuivre, presse qui frappe, vapeur et fumée quand la machine tourne).
- **Tapis fins sur pilotis** (1 case, demi-tronçons pour les virages, chevrons qui défilent), 180 / min, ½ bois la case ; marchandises en 3D (minerai, bûches, lingots, plaques, bobines, poisson).
- Électricité : centrale 20 kW, pylônes reliés à 16 cases, machines alimentées à 9 cases ; fils tendus entre les pylônes ; vue Énergie (N).
- Livraisons de la maquette 6 (sans date limite, packs Cuivre, Usinage, Grande industrie) ; **le port grandit** (1 à 3 chargeurs, hangar, réservoirs, portique et conteneurs) et **le navire aussi** (caboteur, cargo, vraquier, grand vraquier) ; il arrive du large, se range le long du quai, ses cales se remplissent au fil du chargement.
- **Village et hiver** : le village prend poisson et charbon à l'entrepôt (chauffage ×3,6 l'hiver) ; à l'automne, le panneau dit combien de temps tient le charbon ; **neige** au sol l'hiver, lumière plus froide, mer plus pâle, fumée des immeubles chauffés.
- Pictogrammes au-dessus des machines (sans ouvrier, sans courant, sortie bloquée, en attente), étiquettes de débit (F), bilan par minute (B), fiche qui dit pourquoi on ne peut pas construire ici.
- **Vue plan** (Tab) sur la grille fine : sélection, copier-coller (Ctrl+C, Ctrl+V, R pour tourner), démolition de la sélection.
- Caméra de la maquette 7 : glisser, clic droit glissé pour tourner, molette, ZQSD, A / E ; clic droit seul = annuler l'outil.
- Essai sans écran (Node) : avec le tapis du tutoriel, la livraison n° 1 part vers 4 min 50 de jeu.

Questions : le plaisir de construire à cette échelle (taille des machines, longueur des tapis, prix du tapis) ; lisibilité des sorties et des entrées ; le port et le navire ; ce qui manque avant de passer au vrai jeu (trains ou camions, recettes, deuxième région).

### Révision du 09/12 (retours de la première partie), au même lien
Retours de l'utilisateur : pas de virages aux tapis, tracé en zigzag, décalage en déplaçant la carte, fusionneurs et séparateurs à prévoir, pylônes impossibles à démolir, portée invisible, entrées et sorties peu lisibles, pas de trappes sur les bâtiments, la fonderie ne doit pas demander de charbon (recettes façon *Satisfactory* : un produit brut se transforme seul, un produit élaboré demande plus de ressources ou de temps), tapis qui défilent même bouchés, stocks flous (le silo de charbon ne comptait pas pour les habitants), « fun mais pas encore satisfaisant », navire à détailler, barques pour la pêcherie, bilan à déplacer, **zone d'habitation à tracer** plutôt que des immeubles un par un (avec un entrepôt spécial collé), fonderie incohérente (barres jaunes, tuyau qui flotte), silo pas joli (proposer autre chose ; cuves façon pétrochimie pour les liquides plus tard).

Ce qui a été fait :
- **Tapis** : vrais virages (quart de couronne), tracé en **ligne droite avec un coude au plus** (l'axe suit le premier mouvement), aperçu vert ou rouge case par case, posé au relâcher ; repasser sur un tapis le réoriente ; un tapis **bouché s'arrête** (sa bande ne défile plus). **Fusionneur** (arrière et côtés → avant) et **séparateur** (avant, gauche, droite chacun son tour), 1 × 1.
- **Trappes** : chaque bâtiment a ses entrées (cadre **vert d'eau**) et sa sortie (cadre **orange** avec une flèche), de petits sas au bord de l'empreinte ; un tapis n'entre que par une trappe. Au placement, grandes flèches vertes et orange sur le fantôme ; aussi dans la vue plan. Entrepôt : 8 trappes ; port : 7 ; magasin : 6 ; assembleuse : 2 entrées.
- **Recettes** : fonderie 1 minerai → 1 lingot (15 / min, sans charbon) ; tréfilerie 1 lingot de cuivre → 2 fils (30 / min) ; presse 3 lingots → 2 plaques (10 / min) ; nouvelle **assembleuse** 6 × 6 (pack Usinage) 1 plaque + 4 fils → 1 **moteur** (5 / min). Le charbon sert à la centrale et au chauffage. Livraisons : 30 lingots → Cuivre ; 40 lingots + 60 fils → Usinage ; 40 plaques + 10 moteurs → Grande industrie ; puis 120 plaques + 40 moteurs + 200 fils.
- **Village** : on trace une **zone d'habitation** (9 × 7 à 40 × 40) ; rues (période de 12 cases), lots de 6 × 5, lampadaires et arbres se dessinent ; un **immeuble pousse toutes les 12 s** (bois et lingots pris à l'entrepôt) si un **magasin du village** (6 × 4) est collé au quartier avec du poisson et du charbon, et si le village est content. Le magasin garde 200 poissons et 200 charbons ; **les stocks sont séparés** : entrepôt central = construire, magasins = nourrir et chauffer (le bandeau et le bilan le disent, avec « tient N min »).
- **Aire de stockage** 5 × 4 à la place du silo : murets, portique qui va et vient, **tas** qui grandit pour le vrac, **palettes** pour le reste ; 200 au plus ; un tampon qui ne compte pas dans les stocks. Les cuves pour les liquides viendront avec la pétrochimie.
- **Caméra** : la carte se déplace « à la main » (le point saisi reste sous le curseur). **Visée exacte** des bâtiments (lancer de rayon sur les modèles) : un pylône se vise par ses poutres, se sélectionne et se démolit. Fantôme du pylône et de la centrale : portée d'alimentation (9 cases), cercle de liaison (16 cases) et fils verts vers les pylônes à portée.
- **Satisfaisant** : les bâtiments **sortent de terre** avec un rebond et un nuage de poussière, son sourd à la pose ; une **icône de la marchandise monte** au-dessus de l'entrepôt, du port ou du magasin à chaque arrivée.
- **Pêcherie** : deux barques partent au large, tournent sur le lieu de pêche et reviennent (plus lentes l'hiver). **Navire** plus détaillé : bastingage, vitres de passerelle, ailerons, cheminée à bande, mât et feux de navigation, canots de sauvetage orange, grues de pont, mât de charge, **conteneurs** qui s'empilent au niveau 4.
- **Fonderie** refaite : halle en bardage rouille, four en briques à cerclages, cheminée courte posée sur le four, porte incandescente, lingotières qui rougeoient ; plus de barres jaunes ni de tuyau en l'air.
- Fenêtre du **bilan déplaçable** par son titre.
- Départ : quartier de 4 lots (2 immeubles), magasin avec 40 poissons et 40 charbons, pêcherie qui le livre ; le tutoriel (chevrons tracés par un itinéraire automatique) amène le charbon de la 2e foreuse au magasin. Essai sans écran : la livraison n° 1 part vers 3 min 20.

## Maquette 7 « ambiance industrielle » (09/12)
Retours sur la maquette 6 : le low poly « pas très fun » (abandonné) ; rythme des livraisons « pas mal pour commencer », à ajuster en développement ; pas fan des bateaux ; **grille trop grosse**. L'utilisateur a montré cinq images (*Captain of Industry* et un concept art d'aciérie) : se rapprocher au maximum de cette DA et de son ambiance industrielle moderne, sans refaire le jeu ; pas besoin d'engins de chantier.

Ce qu'on en a retenu : vue haute en perspective ; grille fine (un bâtiment couvre des dizaines de cases, un tapis est un ruban fin sur pilotis) ; grandes dalles de béton ; tuyauterie sur portiques ; silos ronds ouverts sur leur minerai ; tours de refroidissement et vapeur ; rails ; lignes incandescentes ; falaises en strates ; mer sombre et écume ; vraie ville d'immeubles ; un monde qui continue au-delà de l'usine.

[Maquette 7](https://claude.ai/artifact/UC9ogG5R7pyAomYDF9RETE) (`maquettes/avant-l-hiver-7.html`, fichier unique) : **diorama 3D fait main**, non jouable, pour juger la DA :
- relief continu (montagnes au nord, forêts à l'ouest, côte au sud et à l'est), falaises en strates, mine à ciel ouvert en gradins ;
- silos ouverts, concasseur, galeries couvertes, haut fourneau avec ses cowpers, wagons-torpilles, fours à arc, laminoir à toit en dents de scie, tapis de brames incandescentes ;
- centrale (salle des turbines, chaudière, deux cheminées, deux tours de refroidissement), postes électriques, lignes haute tension ;
- tuyauterie sur portique, train de minerai qui roule, stocks à ciel ouvert avec une empileuse ;
- terminal : quai, deux chargeurs de navire, réservoirs, sphères de gaz, et un **vraquier** plus réaliste (cales ouvertes, grues de bord, château à l'arrière) ;
- ville de 11 immeubles, arbres le long des routes, lampadaires ;
- **trois lumières** à comparer : jour, fin de journée, nuit (fenêtres, projecteurs, fonte, feux des cheminées) ;
- **grille fine** à la touche G (1 case ≈ 1 m : tapis 1 case, four à arc 6 × 6, haut fourneau 18 × 16), avec une empreinte sous la souris (touches 1 à 5) ;
- visite automatique.

Questions : la DA et l'échelle ; la lumière préférée ; ce qui manque pour l'ambiance ; puis refaire une maquette jouable à cette échelle.

**Retour du 09/12 : DA et échelle validées** (« bien plus dans le style que je cherche »), **lumière de jour** retenue, rien ne manque à l'ambiance pour l'instant. Prochaine étape : maquette 8 jouable à cette échelle.

## Maquette 6 « deux directions » (09/12)
Retours sur la maquette 5 (08/12) : grande carte « pas mal » mais il faut plus grand, plus de ressources et de recettes ; lisibilité bonne ; port et bateau trop simples (les faire grandir avec les objectifs) ; pas de temps limite pour les livraisons, on livre au fur et à mesure comme dans *Satisfactory*, et une livraison finie débloque un pack de technologie ; essayer un style **plus moderne et industriel** (pas de voilier à côté des usines) et, en parallèle, un style **low poly** comme la maquette d'Amiral !.

[Maquette 6](https://claude.ai/artifact/7WyBgNA3V1oDQFRBu6Hz8E) (`maquettes/avant-l-hiver-6.html`, sources dans `outils/avant-l-hiver/m6/`, fabriquée par `fabriquer-6.js`) :
- **Deux directions sur la même partie**, au choix en haut à gauche (touche L) : **Industriel moderne** (caméra orthographique, béton, acier, bardage bleu-gris, jaune de sécurité, lumière de jour) et **Low poly** (caméra en perspective, relief à facettes, basse résolution pixelisée, mer à facettes qui ondule, soleil couchant et brume chaude). La vue plan reste la même.
- **Carte 60 × 38** : fer, charbon et **cuivre** ; deuxième région derrière le col (fer, cuivre, charbon).
- **Recettes** : foreuse (minerai), fonderie (minerai + charbon → lingot de fer ou de cuivre, selon le premier minerai reçu), tréfilerie (1 lingot de cuivre → 2 bobines de fil), presse (lingot de fer → plaque), exploitation forestière, pêcherie, centrale au charbon (20 kW), pylônes, silo tampon, maisons ouvrières.
- **Livraisons sans date limite** : le navire attend à quai ; le port ne prend que ce que demande la livraison en cours. Livraison 1 : 20 lingots → pack **Cuivre** ; 2 : 40 lingots + 30 lingots de cuivre → pack **Usinage** (presse, ouvre le col) ; 3 : 60 plaques + 80 fils → pack Grande industrie (aperçu) ; 4 : la suite.
- **Le port grandit** à chaque livraison (4 niveaux) : quai de béton et caboteur ; grue sur rails et cargo ; hangar, deux grues et cargo à grues ; portique et conteneurs avec porte-conteneurs. La cargaison apparaît sur le pont au fil du chargement, les grues s'animent.
- Bâtiments industriels refaits : chevalement de mine, fonderie à cheminée rayée, tréfilerie à toit en dents de scie et bobines de cuivre, presse à coulisseau animé, centrale avec deux cheminées, pylônes en treillis, silo cylindrique à jauge, maisons ouvrières en brique, entrepôt à dents de scie.
- Simulation : livraison n° 1 faite en ≈ 150 s de jeu avec les tapis du tuto, sans erreur.

Questions à juger : quelle direction (ou un mélange) ; la taille de la carte ; le rythme des livraisons et des packs ; le port et les navires.

## Maquette 5 « la côte du Nord » (08/12)
> *Historique* : le village, la pêche, les saisons, le port et les livraisons de cette maquette sont abandonnés (encadré en haut du fichier).

[Maquette 5](https://claude.ai/artifact/J5Jt28x1XWDjWDZvoF6m8w) (`maquettes/avant-l-hiver-5.html`, fabriquée par `node outils/avant-l-hiver/fabriquer-5.js` à partir de `outils/avant-l-hiver/m5/` : `page.html`, `sim.js` simulation, `plan.js` vue plan, `r3d.js` 3D, `ui.js` interface).
- Carte 44 × 28 : mer au nord (grève, port), rivière à l'ouest, chaîne de montagnes en pics enneigés à l'est, **col fermé** (barrière, brouillard sur la région 2 : grand gisement de fer, forêt) ; il s'ouvre au **contrat de l'été** réussi.
- **Saisons** de 100 s (une année ≈ 7 min à ×1) ; neige à la fin de l'automne ; **hiver** : mer gelée (pas de pêche ni de navire), chauffage ×1,8, tapis à 75 %.
- **Port** (3 × 2) : ce qui y arrive va dans la cale ; navire à quai de 12 à 88 s de chaque saison sauf l'hiver ; contrats 10 lingots, puis 20 lingots + 10 planches, puis 30 + 20 (×1,6 l'an 2) ; réussi = un plan à choisir ; raté = le navire repart sans rien.
- **Magasin** (2 × 2) : réserve pour construire et pour le **village** ; maisons (4 colons) : poisson 1,2, charbon 0,5 à 1,8 selon la saison, planches 0,4 par minute ; bonheur (40 % nourriture, 40 % chaleur, 20 % meubles, +10 % école) ; à 75 % tous les colons travaillent, à 45 % les trois quarts, sinon la moitié.
- **Électricité** : générateur 20 kW (6 charbon / min à pleine charge, au prorata de la charge), poteaux reliés à 7 cases, machines alimentées à 4,6 cases ; foreuse 3 kW, fonderie 4, menuiserie 3 ; manque = toutes les machines ralentissent au prorata. Vue **Énergie** (E) : zones, ⚡ par machine, fils entre les poteaux.
- **Débits** : chaque machine affiche « mesuré / possible par min » (vue **Débits**, F) ; **bilan par minute** (B) : produit, consommé, parti au port, net, magasin ; fiche d'une machine : ce qu'il lui faut, ce qu'il lui arrive, et conseil (« il manque ≈ 9 charbon / min : environ une foreuse de plus »).
- **Entrepôt tampon** (1 case, 40 d'une seule sorte) dont le remplissage se voit ; menuiserie, pêcherie, école (plan), maisons plus réalistes (soubassement, colombages, fenêtres allumées l'automne et l'hiver, fumée quand elles sont chauffées) ; plus de colons qui marchent.
- **Vue plan** : les tapis suivent les mêmes quarts de cercle que la 3D (forme commune `beltShape` / `beltPts`), ressources posées sur la courbe, entrées et sortie marquées, débits au-dessus des machines.
- Essais (Playwright) : sans rien faire, le contrat du printemps passe, ceux de l'été et de l'automne ratent faute de planches, et le charbon manque à la fin de l'hiver (bonheur à 60 %) : la pression voulue.


### Galerie des modèles 3D (09/12)
[galerie des modèles 3D](https://claude.ai/artifact/B1NTVENwPiup96BCUvFXj1) (`maquettes/avant-l-hiver-galerie.html`, fabriquée par `outils/avant-l-hiver/fabriquer-galerie.js` avec `m8/sim.js`, `m8/r3d.js` et `m8/galerie.js`) : les vrais modèles de la maquette 8, un bâtiment à la fois sur un sol nu (la carte est cachée quand `GALERIE` est vrai), qu'on fait tourner au doigt et qu'on zoome en pinçant ; fiche (empreinte, coût, électricité, trappes), boutons En marche, Rotation, Échelle (grille d'un mètre et personnage de 1,80 m), Recadrer ; entrées spéciales : tapis avec fusionneur et séparateur, quartier d'habitation, toute la gamme côte à côte. Pour juger les modèles sur le téléphone.
Retours du 09/12 (pieds de la foreuse qui traversaient le local, bras qui traversaient des caisses, modèles trop simples ; références *Captain of Industry*) : **tous les modèles refaits** sans pièce qui se traverse (zones des trappes et des pièces mobiles gardées libres) et plus détaillés : foreuse (derrick contreventé, plancher troué, échelle, palan qui descend, moteur à part, goulotte), forestière (hangar de sciage, scie, pont roulant sur les grumes), fonderie (petit haut fourneau dans sa charpente, monte-charge, cowpers, dépoussiéreur, coulée en lingotières), tréfilerie (banc d'étirage à cabestans, bobines), presse (presse hydraulique à vérins, centrale hydraulique), assembleuse (robot qui passe par l'avant, convoyeur, établi, bouteilles), pêcherie (toit à deux pans, filets ajourés), centrale (trémie, bande inclinée, tour de refroidissement, transformateurs), stockage (portique à benne preneuse), magasin (auvent, enseigne), entrepôt (hangar à deux pans, quais, chariot élévateur), terminal du port (vigie, hangar, conteneurs). Les deux artefacts sont republiés.
Retours suivants (09/12) : conteneurs du port réduits (4 m, trois en pile), plus d'enseignes au nom du bâtiment ; **tréfilerie et assembleuse en machines à nu** façon *Satisfactory* / *Dyson Sphere Program* (plus de murs ni de sheds : carter, trémie, cabestans et bobine ; cellule ouverte à quatre piliers, local technique sur le côté, pont roulant, deux robots autour de l'établi) ; **aire de stockage en hangar** ouvert sur le devant (tas ou palettes dedans, jauge de remplissage sur le poteau).
Puis (09/12) : poulie de la foreuse dans une chape (elle tournait à travers la tête), tour de refroidissement retirée de la centrale (tas de charbon à la place), plus de petits locaux sur les bâtiments (moteur de la foreuse à nu sur son châssis, plus de cabine à la fonderie ni de local technique sur l'assembleuse, plus de vigie au port ni d'édicule sur les immeubles) ; **magasin du village agrandi en dépôt de distribution** : 8 × 5 cases, trois trappes au lieu de six, halle côté quartier, trois cases à charbon et un auvent à palettes de poisson qui se remplissent, chariot élévateur.
Immeubles (09/12) : la texture de fenêtres répétée coupait les fenêtres aux angles ; chaque façade est maintenant dessinée à sa taille exacte (`facade()` dans `r3d.js`, en cache par largeur, étages et couleur) : fenêtres entières à croisillons et appuis, centrées et à distance des angles, soubassement et bandeaux d'étage ; porte vitrée avec encadrement au rez-de-chaussée de l'avant.

Magasin du village (09/12) : jugé détonnant ; piste choisie : le remplacer par deux bâtiments qui touchent la zone d'habitation, une **chaufferie de quartier** (4 × 4 : soute à charbon, chaufferie en brique, cheminée, conduites de vapeur vers le quartier ; reçoit le charbon) et une cantine vitrée, remplacée le même jour, d'après le *food market* de Captain of Industry, par un **marché aux vivres** (`food`, 6 × 4 : long hangar en tôle blanche rouillée au pied, toit à deux pans, appentis à l'avant, cheminée, quai à palettes de poisson derrière la trappe ; reçoit le poisson). Montrés d'abord dans la galerie (modèles `heat` et `food` dans `r3d.js`, entrées dans `K` de `sim.js`) ; la règle de la maquette 8 ne change qu'après validation.

Chaufferie retirée le 09/12 : le **marché aux vivres** reçoit seul le poisson et le charbon. Revue complète des modèles et pistes de direction : [`avant-l-hiver-revue.md`](avant-l-hiver-revue.md).

[Maquette 9](https://claude.ai/artifact/KX3feDPbURmTq4wuiyKaRP) (09/12, `maquettes/avant-l-hiver-comparaison.html`, fabriquée par `outils/avant-l-hiver/fabriquer-comparaison.js` avec `m8/comparer.js`) : la même petite usine et son quartier dans trois styles, sur le téléphone. **Avant** = maquette 8 telle quelle ; **A, la côte polie** = couleurs ternies, salissure et ombre au pied des murs (nuanceur ajouté aux matériaux), socles de béton sali, trappes réduites, soleil d'automne rasant, sol calme et pins ; **B, la lune glacée avant la longue nuit** = régolithe, cratères, glace, givre sur les toits, fenêtres allumées, géante gazeuse qui se lève, immeubles remplacés par des modules habitables. Les styles passent par des crochets `window.R3HOOK` de `r3d.js` (sans effet dans la maquette 8 et la galerie). À juger.

**Direction A retenue** (09/12, « beaucoup plus sympa »). Passe de finition : le style A est dans `m8/style.js` et s'applique par défaut à la maquette 8, à la galerie et à la comparaison. Modèles refaits pour être cohérents : **foreuse** en chevalement de mine (molettes, cage qui monte, treuil, trémie et goulotte jusqu'à la trappe), **scierie** en hangar ouvert (banc à rouleaux, scie circulaire, grue à grappin sur la pile), **centrale** (trémie, élévateur à godets et galerie couverte qui entrent dans la chaufferie, salle des turbines, cheminée de brique, tas de charbon, transformateurs), **tréfilerie** en ligne ouverte (cabestans, bobineuse), **presse** à quatre colonnes avec tables à rouleaux ; **fonderie** (garde-corps ouverts au pied des échelles, cheminée de brique), **assemblage** (grillages de sécurité, tapis droits), **pêcherie** (tapis droit vers la caisse, filets), **stockage** (hangar ouvert), **port** (tête de chargement au bout de la galerie). Règle : une échelle arrive toujours à une ouverture du garde-corps ; un tapis est droit, horizontal et entre dans un bâtiment ou une trappe. Le **marché aux vivres** (6 × 4, trappes à l'ouest et à l'est) remplace le magasin dans la maquette 8 ; tons des gisements adoucis. Retours du 09/12 : **centrale** refaite pour être lisible de loin (parc à charbon, élévateur et galerie vers la chaufferie, salle des turbines à toit en bâtière, cheminée effilée, transformateurs ; la tour de refroidissement essayée ensuite a été **retirée** : elle faisait centrale nucléaire ; à la place, un **électrofiltre** sur trémies à cendres entre la chaufferie et la cheminée, transformateurs devant). Règle : un bâtiment doit se reconnaître au premier coup d'œil, comme dans la réalité ou *Captain of Industry* ; la barre jaune de l'**assembleuse** est un **pont roulant** qui porte le moteur fini de l'établi au tapis de sortie ; **lumière de plein jour** rendue au style A (soleil haut et presque blanc : l'ancien, bas et orangé, faisait « soir »).

### Maquette 8 : retours du 10/12 (outils et confort)

- **Menu de construction par catégories** : onglets Logistique (tapis, fusionneur, séparateur, passage, stockage), Extraction (foreuse, forestière, pêcherie), Usines (fonderie, tréfilerie, presse, assembleuse), Énergie (centrale, pylône), Village (habitat, marché), et Démolir ; les raccourcis clavier ouvrent la bonne catégorie.
- **Recettes** (bouton ou touche J) : chaque ressource, la machine qui la fait (bouton pour la construire), la recette, la cadence, ce qu'il lui faut par minute, à quoi elle sert ; les recettes verrouillées sont grisées avec leur pack.
- **Passage** (C) : un tapis enjambe l'autre sur un petit pont, chacun garde sa direction et son plein débit ; il se pose tout seul quand on trace un tapis tout droit en travers d'un autre (aperçu en jaune).
- **Séparateur, fusionneur et passage posés sur un tapis** : ils le remplacent et prennent son sens (l'objet porté est gardé).
- **Pylônes en ligne** : clic = un pylône ; glisser = une ligne, un tous les 12 cases (liaison à 16), décalés d'une case ou deux si un bâtiment gêne, aperçu des liaisons.
- **Petits rochers** : ils ne bloquent plus rien, ils sont déblayés quand on construit (bâtiment, tapis ou quartier).
- **Carte agrandie** : 200 × 88 cases ; la crête du col passe de x = 108 à 150 et les montagnes du nord sont moins épaisses, soit une région de départ d'environ 146 × 75 cases, avec trois gisements (fer, charbon, cuivre) et trois forêts de plus.
- **Débits exacts** (banc `debit.js` hors dépôt : tapis plein, foreuse → fonderie, fusion puis séparation, presse saturée, fusion de deux lignes pleines, croisement) : le fusionneur prend ses entrées chacune à son tour (avant, une ligne pleine affamait l'autre) ; l'avance d'une case est gardée d'une case à l'autre et les machines poussent après les tapis (un tapis plein tient 180 / min même en accéléré, au lieu de 167).
- **Performances** : les pièces immobiles d'un bâtiment sont fusionnées en un maillage par matériau (les pièces animées sont repérées en faisant tourner l'animation sur des états variés) : 1 345 → 348 appels de dessin ; relief fin seulement sur la carte jouable, neige dessinée seulement l'hiver, moins d'ombres et d'arbres lointains, résolution plafonnée à 1,5 : 1,85 → 0,75 million de triangles par image ; panneaux HTML réécrits seulement quand ils changent.

### Maquette 10 : tout deux fois plus petit (10/12)
Retour du 10/12 : la région de départ paraît surchargée, même agrandie. Essai : **la même carte** (relief, côte, quai, gisements, forêts), mais tout ce qui est posé dessus (bâtiments, arbres, navires, tapis, rochers) est **deux fois plus petit** : une case de la maquette 8 en vaut quatre. [Artefact](https://claude.ai/artifact/GdNi8HfXmWESQybe4vqwCz).
- Même code que la maquette 8 avec un réglage d'échelle `ECH` (`window.ECHELLE`, 1 par défaut) : `outils/avant-l-hiver/fabriquer-10.js` le met à 2 → `maquettes/avant-l-hiver-10.html`. Le relief est décrit en unités de la maquette 8 (fonctions `…1`) puis agrandi de `ECH` (hauteurs comprises) ; carte de 400 × 176 cases.
- Le départ reprend celui de la maquette 8, écarté de `ECH` (les bâtiments gardent leur taille en cases) ; terminal du port à x = 92, pêcherie cherchée au bord de l'eau, ligne de pylônes de la centrale à la fonderie ; bois de départ ×2 (tapis plus longs).
- Rendu : même finesse de terrain par mètre, caméra et brouillard ×2, forêt lointaine éclaircie ; les cônes des sapins n'ont plus de fond (aussi dans la maquette 8). Environ 1,2 M de triangles (0,65 M pour la 8).
- À juger : lisibilité, place pour construire, longueur des tapis.

### Maquette 10 : retours de la première partie (10/12)
Retour : « globalement c'est mieux », plaisir de regarder ses petites usines produire. **Équilibrage à revoir plus tard** : prix des bâtiments, recettes, cadences, stockage des ressources de fabrication, et **rôle des habitants** (pas encore assez clair).
- **Carte** (échelle 2 seulement) : forêts réduites (rayons × 0,55) et 34 bosquets répartis pour le bois ; montagnes du nord moins épaisses et moins hautes (relief × 1,2 au lieu de × 2).
- **Départ** : centrale et fonderie posées à côté de leurs gisements (plus dessus) ; forestière cherchée au bord du bois ; une ligne de pylônes de la centrale vers chaque machine.
- **Interface allégée** : titre seul + vues en petits boutons ; liste d'une catégorie ouverte seulement quand on clique dessus (Échap la referme) ; panneau d'information seulement pour une sélection, un quartier survolé ou un outil ; **barre des touches selon ce qu'on fait** (poser, tracer, démolir, sélection, plan), cachée quand on regarde.
- **Passage refait** : la voie du dessous plonge (−0,28), celle du dessus monte (+0,32) sur une rampe douce continue, avec longerons, rambardes jaunes et entretoises ; les objets suivent le même profil.
- **Navire** : barres blanches droites remplacées par un liseré qui suit la coque ; pont à la forme de la coque ; bastingage qui suit le bord jusqu'à la proue.
- **Performances** : les pièces immobiles de tous les bâtiments sont regroupées par zone de 32 × 32 cases (un maillage par matériau et par zone) ; les pièces qui bougent en bloc sont fusionnées dans leur groupe ; les pièces mobiles de même forme (caisses, palettes) deviennent un maillage instancié ; petites pièces mobiles sans ombre ; ombre recalculée une image sur trois (ou quand la caméra bouge). Test de charge (231 machines) : ≈ 10,5 appels de dessin par machine au lieu de 23.

### Poteaux et pylônes (10/12)
Demande : remplacer le pylône par un **poteau plus simple**, et garder le pylône pour plus tard, avec une plus grande portée.
- **Poteau électrique** (P, 1 bois, dès le départ) : poteau de bois à traverse et isolateurs, fils à 4,3 ; liaison 12 cases, alimente à 7 cases ; tracé en ligne : un tous les 10 cases.
- **Pylône haute tension** (L, 2 bois + 3 lingots, pack Cuivre) : l'ancien modèle en treillis ; liaison 30 cases, alimente à 9 cases ; tracé : un tous les 26 cases. Entre un poteau et un pylône, la liaison reste à 12 cases (le plus faible des deux).
- Code : table `PW` (portée, alimentation, hauteur des fils, pas du tracé) dans `sim.js`, `isPole`, `isNet`, `netLink`.
- **Habitants** (10/12) : pour l'utilisateur, le cœur du jeu est l'automatisation ; les métiers « c'est compliqué pour pas grand-chose ». Rôle à redéfinir (pistes dans le message du 10/12).
- **Ombre des bateaux** (11/12) : l'ombre portée des barques tombait sur le fond, sous l'eau transparente, donc décalée ; les barques n'en portent plus et ont une tache d'ombre douce posée sur l'eau ; le navire ne porte son ombre qu'à quai (sur le quai), tache sur l'eau au large.

## Concept du 11/12 : le dernier refuge (tri des idées)
> *Dépassé le 12/12* : Refuge, hiver, port et bouclier géant abandonnés (concept de la fusée). Restent valables : pillards, assembleuses à recettes, paliers (repris dans la vue d'ensemble).

Idées de l'utilisateur des 10 et 11/12, triées. **À relire et valider** avant toute programmation.

### Histoire et but
- Une invasion de robots a balayé le monde ; l'île froide du Nord est **le dernier refuge de l'humanité**. « Avant l'hiver » est à double sens : la vraie saison et l'hiver de l'humanité.
- **But final : le générateur de bouclier géant** (façon ascenseur spatial de *Satisfactory*). On le construit **en phases** ; chaque phase demande une livraison de pièces de plus en plus avancées et, une fois en marche, beaucoup d'énergie en continu. Dernière phase allumée = l'île est cachée, partie gagnée.
- Chaque phase réveille les robots : les raids grossissent à mesure que le bouclier avance (montée en tension jusqu'à la fin).

### Deux menaces, une seule cible : les réserves
- **L'hiver** : la mer gèle (pêche ralentie), le Refuge brûle plus de charbon, le solaire produit moins, l'éolienne plus. Il faut remplir les stocks à l'automne.
- **Les robots pillards** : ils **volent** dans les stocks (aires de stockage, entrepôt), ils **ne détruisent rien** (ni usines ni tapis). Raids **annoncés** par le radar, **visibles** (drones qui se posent et repartent avec des caisses), surtout **à l'automne** (ils veulent qu'on meure l'hiver). Parades : défenses, entrepôts blindés, leurres.
- Calendrier : année 1 sans robots (on apprend l'usine, premier hiver) ; premier raid à la fin de l'année 1 (« ils nous ont trouvés ») ; ensuite la course à l'armement.

### Deux voies de progression
| | Port (industrie) | Laboratoires (science) |
|---|---|---|
| Ce qu'on envoie | des **lots** livrés au navire (comme aujourd'hui) | un **flux** continu d'objets par tapis |
| Ce qu'on gagne | les **packs** : nouvelles machines et bâtiments de production | les **technologies** : énergie, défense, bouclier |
| Rythme | par à-coups (une livraison) | la recherche avance au débit qui arrive (façon *Dyson Sphere Program*) |

- **La ville devient le Refuge** (un seul bâtiment, déjà posé au départ) + des **laboratoires** qu'on construit autant qu'on veut. Le Refuge doit être nourri (poisson) et chauffé (charbon) ; s'il manque de l'un ou de l'autre, les laboratoires ralentissent puis s'arrêtent. C'est tout le rôle des habitants : **plus de zones d'habitation, d'immeubles, de marché ni de métiers**.
- Chaque recherche demande une **liste d'objets à envoyer** (ex. 40 fils + 20 plaques) ; plusieurs laboratoires = plus de débit. Pas de « cubes » à fabriquer au début : on envoie directement les objets, ce qui donne un usage à chaque nouvel objet. Des cubes façon DSP restent possibles pour les derniers paliers si la liste devient trop longue.
- Le port grandit en **chantier naval** (bateaux de défense, plus tard).

### Machines à plusieurs recettes (façon *Satisfactory*)
- **Assembleuse I** (1 entrée, 1 sortie) : remplace la tréfilerie **et** la presse (fil, plaque, tige, vis…) ; on choisit la recette.
- **Assembleuse II** (2 entrées) : l'assembleuse actuelle (moteur, câble, tôle renforcée…).
- **Assembleuse III** (3 ou 4 entrées) : pièces avancées.
- Restent à part les machines qui ont un vrai rôle physique : foreuse, fonderie (puis haut-fourneau), raffinerie (liquides), et plus tard usine chimique.

### Paliers (premier jet)
| Palier | Énergie | Défense | Matières et pièces |
|---|---|---|---|
| 1 | éolienne (pas chère, faible, suit le vent) | radar, canon simple (obus de fer) | fer, cuivre, bois, charbon : lingot, plaque, fil, tige, vis |
| 2 | centrale au charbon | DCA (obus à fusée, fil), batterie côtière | pierre et béton, moteur, câble, tôle renforcée |
| 3 | centrale au pétrole | missiles, entrepôts blindés, bateaux de défense au charbon | pétrole : plastique, caoutchouc, carburant ; circuits |
| 4 | solaire (faible l'hiver) | lasers (beaucoup de courant, pas de munitions), brouilleurs | silicium, ordinateurs, aimants |
| 5 | nucléaire | bouclier local autour d'un entrepôt | uranium, cellules ; bobines supraconductrices, émetteurs de champ → **bouclier géant** |

En face, les robots montent aussi en gamme : drones porteurs (air), barges (mer), drones blindés, brouilleurs qui aveuglent le radar.
La carte devra offrir les nouveaux gisements : pétrole (côte et large), pierre, sable siliceux, uranium (montagnes du nord).

### Écarté ou mis de côté
- Écarté : métiers, gestion fine des habitants, combat tactique (on ne dirige pas d'unités), robots qui détruisent les bâtiments.
- Plus tard : bateaux de défense et chantier naval, leurres, cubes de recherche.

### Questions ouvertes
- Durée d'une partie (le premier cahier disait 10 à 30 min ; avec cet arbre, plutôt plusieurs heures avec sauvegarde) ?
- Que se passe-t-il quand le Refuge est vide de vivres ou de charbon tout l'hiver : simple ralentissement ou défaite ?
- Le nom : « Avant l'hiver » colle toujours ; autres pistes possibles (« Dernier refuge », « Le Bouclier »).

### Prochaines étapes proposées
1. **Maquette de l'arbre** (page simple) : les paliers, ce que chaque technologie demande et débloque, pour juger la progression avant de coder.
2. **Maquette du raid** dans la maquette 10 : radar qui sonne, drones qui arrivent, canon nourri par tapis, caisses volées si les munitions manquent.
3. Ensuite seulement : Assembleuse I à recettes, Refuge + laboratoire.

## Boucle de jeu retenue (11/12) — remplace en partie le tri ci-dessus
> *Dépassé le 12/12* : cette boucle (Refuge à chauffer, saisons) a été remplacée par celle de la fusée.

Discussion du 11/12 après une recherche sur les jeux d'usine à ennemis (*Factorio*, *Mindustry*, *Dyson Sphere Program*, *The Riftbreaker*, *They Are Billions*, et sans ennemis *Timberborn*, *Captain of Industry*, *Frostpunk*) : presque tous ont **un cœur à protéger** (la défaite = sa perte), des ennemis **attirés par la croissance** (pollution, bruit, énergie), une **victoire par un grand chantier** (fusée, sphère, station), et seuls ceux qui ont une **population** font stocker. Des ennemis qui volent sans détruire : aucun, c'est notre originalité.

**Décisions de l'utilisateur (11/12)** : une partie de **plusieurs heures avec sauvegarde** ; **une seule progression, la recherche** (les livraisons au navire ne débloquent plus rien) ; le port devient défense de la mer, chantier naval et plus tard expéditions ; **plus de pêche ni de nourriture** ; les habitants réduits au strict nécessaire.

### Le cœur : le Refuge
- Un seul bâtiment remplace le village (zone d'habitation, immeubles, marché) : la ville fortifiée des derniers humains. On ne gère personne.
- **Un seul besoin : la chaleur** (le charbon de l'entrepôt central, plus tard le courant). Jauge de chaleur : si elle baisse, les laboratoires ralentissent ; à zéro, **la partie est perdue** (le Refuge a gelé).
- **Fin d'hiver tenue** : des survivants arrivent par la mer → plus de chercheurs (plus de laboratoires possibles) mais plus de chaleur à fournir l'hiver suivant.

### Les trois clients de l'usine (la décision du joueur)
| Client | Sert à | Si on le néglige |
|---|---|---|
| Laboratoires | progresser, puis bâtir le bouclier | on stagne, les robots montent en gamme plus vite |
| Refuge (chaleur, réserves d'hiver) | survivre | froid, puis défaite |
| Défenses (munitions, courant des lasers) | protéger les réserves | les robots vident les stocks à l'automne |

### L'année (≈ 30 à 40 min de jeu)
- **Printemps** : calme, dégel ; on choisit la recherche, on agrandit, on corrige l'hiver passé.
- **Été** : pleine production ; chaque cheminée et chaque mégawatt font monter la **signature** que repèrent les robots.
- **Automne** : le radar annonce le raid ; remplir les réserves et défendre les stocks en même temps. Pic de tension.
- **Hiver** : foreuses ralenties, solaire faible, mer gelée ; le Refuge consomme beaucoup plus ; on vit sur les réserves. Les robots se calment : on optimise.
- **Fin d'hiver** : bilan, arrivée des survivants.

### L'arc de la partie
Année 1 : l'usine et le premier hiver, sans robots. Année 2 : premier raid (« ils nous ont trouvés »), canons et radar. Années 3 à 5 : course à l'armement (pétrole, solaire, missiles, lasers contre drones blindés, barges, brouilleurs). Fin : le **bouclier géant** en phases ; chaque phase fait monter la signature ; dernier automne : l'allumer sous le plus gros raid. L'île disparaît des écrans des robots.

**En une phrase** : produire pour progresser, stocker pour survivre à l'hiver, défendre ses stocks contre des robots attirés par sa propre croissance, jusqu'à pouvoir allumer le bouclier.

Reste valable du tri ci-dessus : robots qui volent sans détruire, assembleuses I/II/III à recettes, paliers d'énergie et de défense, gisements nouveaux. Abandonné : les livraisons qui débloquent des packs, la pêche, le marché, les zones d'habitation, la nourriture.

### Maquette 11 : une année en accéléré (11/12)
[Artefact](https://claude.ai/artifact/StUsjRMDRfeX65muvxkFDp) · `maquettes/avant-l-hiver-11.html`, fabriquée par `outils/avant-l-hiver/fabriquer-11.js` (la maquette 10 + `m8/refuge.js`, `window.REFUGE=true`). Pour sentir le rythme de la boucle ci-dessus :
- **Saisons de 1 min 30** (au lieu de 3 min ; le jeu en aurait 8 à 10), vitesses ×2 et ×4.
- **Le Refuge** (12 × 9, enceinte, longues maisons, halle, chaufferie qui fume, fenêtres qui pâlissent quand il fait froid) remplace zone, immeubles, marché et pêcherie. Il brûle le charbon de l'**entrepôt central** : 0,15 / 0,06 / 0,3 / 0,8 par habitant et par minute (printemps, été, automne, hiver), 40 habitants au départ, 60 charbon en réserve. Jauge de chaleur (+8 / s quand il y a du charbon, baisse selon le manque) ; à zéro, **partie perdue** (« Le Refuge a gelé », Recommencer). Chaque printemps : +12 habitants.
- **Hiver** : foreuses et forestière à 60 %.
- **Signature** : courant produit / 5 + machines qui tournent (foreuse 1,5, fonderie 2,5, centrale 3…). **Raid d'automne** : annoncé au radar 40 s avant, 3 + signature / 6 + 3 par année drones (24 au plus) ; ils arrivent par la mer du sud, un toutes les 1,5 s, se posent sur l'entrepôt (ou une aire de stockage), prennent 8 unités (charbon d'abord, puis lingots, puis bois) et repartent. Abattu, un drone rend ce qu'il portait. Bilan à la fin du raid. (Dans le jeu : pas de raid la première année.)
- **Canon de défense** (K, catégorie Défense, 3 × 3, 6 bois + 6 lingots) : 1 lingot de fer par sa trappe = 3 obus (30 au plus), portée 26 cases, un tir toutes les 0,8 s, 3 chances sur 4 de toucher, 3 coups par drone ; tourelle qui suit sa cible, traçantes, explosions.
- Les livraisons au port restent provisoirement pour débloquer le cuivre (en attendant les laboratoires).
- Essais : sans rien faire, le Refuge gèle au milieu du premier hiver (raid compris : 36 charbon volés) ; avec la ligne de charbon conseillée et un canon garni, l'année passe et 12 survivants arrivent.

### Maquette 11 : retours du 11/12 et corrections
Retours : « le game feel est vraiment sympa », on se prend à faire de petites lignes équilibrées ; combat juste mais difficile quand on n'est pas prêt (on cherche comment faire des obus). Fait au même lien :
- **Assembleuse I** (touche 7, catégorie Usines, 6 × 5, 6 bois + 8 lingots, 3 kW) : une entrée, une sortie, **recette au choix dans sa fiche** (boutons) : **obus** (1 lingot de fer → 2 obus, 20 / min), fil de cuivre (1 → 2, 30 / min, pack Cuivre), plaques (3 lingots → 2, 10 / min, pack Usinage). Elle remplace la tréfilerie et la presse (retirées du menu de la maquette 11 ; l'assembleuse II garde son nom). Changer de recette rend ce qui était dedans.
- **Canon** : il ne fabrique plus ses munitions, il prend des **obus** par tapis (20 en réserve) ; ce qui arrive en plus **ressort par sa trappe de sortie** : on peut enchaîner plusieurs canons sur un même tapis.
- **Premier équilibrage façon Satisfactory** : foreuse à 30 / min (une foreuse nourrit deux fonderies à 15 / min), chauffage ×1,5 (0,22 / 0,1 / 0,45 / 1,2 par habitant et par minute) pour que le charbon reste une vraie ligne. Pas de pureté des gisements (décision de l'utilisateur). Le reste de l'équilibrage viendra avec l'arbre des technologies.
- **Modèles** : canon antiaérien refait (fosse octogonale ouverte côté trappes, coffres à obus qui se vident, plateforme tournante, bouclier incliné, deux tubes à frein de bouche qui reculent chacun leur tour) ; drone refait (coque à facettes sombre, visière rouge, quatre hélices carénées cerclées de rouge, pince à trois doigts qui s'ouvre au pillage et tient la caisse) ; la « forme d'obus qui pointe vers le haut » était la flèche des trappes de sortie (petit cône) : remplacée par une flèche plate ; tas de vrac (foreuse, aire de stockage, centrale) en dômes aplatis au lieu de cônes.
- **Maj + glisser** avec un bâtiment : une rangée de copies collées, alignées sur l'axe du geste (24 au plus), aperçu vert / rouge, puis tout est posé au relâchement.
- **Chargement** : la peinture du terrain calculait le bruit du bord de chaque bosquet pour chaque pixel ; une grille de voisinage et un tri par distance (résultat identique) font passer le chargement de 18,6 s à 10,1 s dans le navigateur de test (rendu logiciel ; bien moins sur un vrai PC).
- Questions ouvertes : salpêtre (proposé plus tard, pour les obus explosifs de la DCA), gisement de calcaire et béton à la place du bois dans les bâtiments du milieu de partie (proposé), QoL et menus à revoir après essai.
- **Bug du 11/12** (capture de l'utilisateur : une chaîne de poteaux rouges qui suit la souris) : un tracé de poteaux ou de tapis restait « en cours » quand le relâchement du clic n'arrivait jamais au jeu (fenêtre de Windows passée devant). Le glissement est maintenant abandonné sans rien poser si la souris bouge sans bouton appuyé, si la fenêtre perd le focus ou si le navigateur annule le geste.
- **Bug du 11/12, la vraie cause** : minerais énormes sur les tapis et « gros rectangles » au-dessus en posant des poteaux. Les aperçus (poteaux, tapis, rangées) et les objets des tapis partagent le même objet de calcul (`dmy` dans `r3d.js`) ; les aperçus lui laissaient leur échelle, que les objets reprenaient. L'échelle est remise à 1 avant de placer les objets.
- **Retours du 11/12 (suite)** : prix des bâtiments lisibles dans le menu (une pastille par ressource, icône et nombre, en rouge ce qui manque ; menu élargi à 330 px) ; traînées des obus qui partent de la bouche du tube qui tire (et plus épaisses) ; recette de l'assembleuse I choisie dans des **tuiles à icônes** (produit en grand, « 1 lingot → 2 obus » en icônes, débit, cadenas si le pack manque). Les menus n'avaient pas encore été déplacés : à revoir après essai, sur indications.

### Maquettes figées (11/12)

Décision du 11/12 : les maquettes 8, 9 (comparaison), 10, 11 et la galerie des modèles sont **figées** : leurs pages de `maquettes/` et leurs artefacts restent tels quels, leurs scripts de fabrication et les fichiers propres à la galerie et à la comparaison sont rangés dans `outils/avant-l-hiver/figees/` (voir son `LISEZMOI.md`) et refusent de tourner. Les sources de `m8/` ne servent plus qu'à la maquette en cours (12), puis au jeu ; les réglages `ECHELLE`, `REFUGE` et `BETON` pourront être simplifiés au fil de l'eau. Les chemins `fabriquer-8.js`, `-10`, `-11`, `-galerie`, `-comparaison` cités plus haut sont donc maintenant dans `figees/`.

### Maquette 12 : le calcaire et le béton (11/12)
[Artefact](https://claude.ai/artifact/HDcTATVU1uxVgfMhRZ9KTp) · `maquettes/avant-l-hiver-12.html`, fabriquée par `outils/avant-l-hiver/fabriquer-12.js` (la maquette 11 + `m8/beton.js`, `window.BETON=true`).
- **Deux gisements de calcaire** (blanc cassé) près du départ, exploités par la foreuse comme les autres (30 / min).
- **Cimenterie** (touche 8, menu Usines, 7 × 5, 12 bois + 8 lingots, 4 kW) : four rotatif incliné qui tourne et rougeoie, tour de préchauffage à cyclones, cheminée, deux silos ; deux entrées à l'arrière, une sortie ; **3 calcaire + 1 charbon → 2 béton**, 10 béton / min : une foreuse de calcaire nourrit deux cimenteries. Le four prend du charbon : il se dispute avec le chauffage du Refuge et la centrale.
- **Le béton remplace le bois** dans le prix des bâtiments du milieu de partie : fonderie (6 béton + 6 lingots), centrale (10 + 8), assembleuses I et II, canon (8 + 6), aire de stockage, pylône HT. Le bois reste pour les tapis, poteaux, foreuses, forestière et la cimenterie elle-même. 30 béton au départ.
- À juger : le rythme (faut-il une cimenterie avant la deuxième fonderie ?), le prix de la cimenterie ; plus tard, le béton dans les grands ouvrages (bouclier, laboratoires) et le salpêtre pour les obus explosifs.
- **Révision du 11/12** (avis de l'utilisateur, avant essai : « dans Satisfactory il ne faut qu'une seule ressource ») : plus de charbon, **2 calcaire → 1 béton à 15 / min**, une seule entrée ; une foreuse de calcaire (30 / min) nourrit exactement une cimenterie ; prix baissé à 12 bois + 4 lingots pour la construire tôt ; le four est électrique (4 kW).

### Maquette 13 : le vrai début de partie (11/12)
[Artefact](https://claude.ai/artifact/7U4zwxjBDuCQD3UgBfpfcK) · `maquettes/avant-l-hiver-13.html`, fabriquée par `outils/avant-l-hiver/fabriquer-13.js` (la maquette 12 + `m8/debut.js`, `window.DEBUT=true`). Décisions de la discussion du 11/12 :
- **Départ** : le Refuge, l'entrepôt central et le port seuls ; pas de poisson ni d'habitants à gérer (le Refuge n'a qu'un besoin, la chaleur). Le navire débarque un **lot de départ** : 150 bois, 34 lingots, 10 béton, 40 charbon (de quoi poser éoliennes, fer, fonderie, calcaire, cimenterie et charbon, pas plus ; la centrale demande déjà ce qu'on a produit).
- **Éolienne** (touche V, catégorie Énergie, 4 × 4, 10 bois + 2 lingots) : jusqu'à 8 kW selon le vent (deux houles lentes, ≈ 5 kW en moyenne, plus fort l'hiver), alimente à 7 cases, liaison 12 ; quand le vent tombe, les machines ralentissent (le réseau partage le courant au prorata). Rotor qui tourne avec le vent, feu rouge clignotant. Premier courant avant la centrale au charbon (palier 1 du cahier).
- **Forestière relevée** : 1,5 bois par arbre et par minute, 30 au plus (au lieu de 0,6 et 24) : à l'essai, le bois était le goulot du départ (12 arbres = 7 bois / min, tapis à ½ bois la case).
- **Petit affleurement de charbon** entre le Refuge et le fer, à une vingtaine de cases de l'entrepôt (les grands gisements sont à 70 cases : 48 bois de tapis).
- **Tutoriel guidé** = la première année : un objectif à la fois (encart à droite du menu, outil qui clignote, balise jaune à l'endroit conseillé, bouton Montrer), **le jeu en pause pendant la lecture** de chaque étape, **le calendrier arrêté au printemps** pendant l'installation (le Refuge vit alors sur les caisses et ne brûle rien), démolir rembourse tout, « Passer le tutoriel ». Étapes : 1 le bois (forestière → entrepôt), 2 le vent (3 éoliennes), 3 le fer (foreuse, fonderie, 5 lingots), 4 le béton (calcaire, cimenterie, 5 béton), 5 la chaleur (10 charbon), 6 le vrai courant (centrale au charbon allumée, la signature monte), 7 avant l'hiver (le calendrier repart ; remplir la réserve), puis le premier hiver (fin du tutoriel, avertissement si la réserve est maigre) et, l'été de l'an 2, « le radar s'affole » (canon et obus).
- **Pas de raid la première année** (le radar reste « muet ») ; premier raid à l'automne de l'an 2, comme prévu dans le concept.
- Emplacements conseillés calculés au plus près de l'entrepôt (tapis courts).
- À juger : la clarté des premières minutes, le lot de départ, l'éolienne (puissance, prix, modèle), le rythme jusqu'au premier hiver.


### Améliorations de confort (QoL) retenues (12/12)
Liste proposée le 11/12, validée par l'utilisateur le 12/12 ; retirées : le tapis automatique et la couleur des tapis par contenu (illisible quand les tapis auront plusieurs niveaux).
- **Menu de construction** : fiche au survol d'un bouton (recette, débit, électricité, empreinte, ce qu'il nourrit) ; ce qui manque dit clairement (« il manque 4 béton », clic pour voir d'où il vient) ; barre de raccourcis libre (6 à 8 favoris) ; recherche par nom ; bâtiments verrouillés visibles et grisés, avec ce qui les débloque ; pipette (prendre le même bâtiment qu'un bâtiment existant, même rotation et même recette).
- **Pendant la pose** : trappes qui s'allument en vert quand elles touchent un tapis dans le bon sens ; couverture électrique au survol, avec l'endroit où un poteau suffirait ; **part de gisement sous la foreuse** avant de cliquer (« fer · 10 / 16 cases », vert à partir de la moitié, cases du gisement surlignées) ; emplacement aimanté sur la sortie d'un tapis ou à côté de la machine qui nourrit ; annuler / refaire (Ctrl+Z).
- **Comprendre l'usine** : bulle d'état sur chaque machine avec sa cause (« attend du calcaire », « sortie bouchée », « pas de courant », « vent faible ») ; calculateur de ratios (objectif → foreuses, machines, kW, plan à poser) ; bilan par ressource cliquable (producteurs et consommateurs surlignés sur la carte) ; alerte quand une réserve va manquer, avec un clic vers la cause.
- **Bâtir vite** : plans nommés et gardés (la vue plan copie déjà) ; améliorer en place ; démolir par zone avec filtre (tapis, poteaux…) ; faire pivoter une sélection.
- **Arbre des technologies** : file de recherche, rappel de ce que la prochaine technologie débloque.
- **À faire en premier** : fiche au survol, ce qui manque expliqué, trappes qui s'allument, pipette, bulle d'état avec sa cause.
- **Faites le 12/12 dans la maquette 13** (`m8/qol.js` + `missOf`, `inOk`, `outOk`, `causeOf` dans `sim.js`) : fiche au survol d'un bouton du menu (description, prix en icônes, recette, production, électricité, à quoi il sert, ce qui manque et d'où ça vient) ; message « Fonderie : il manque 4 béton » quand on pose sans assez ; flèches de trappe **vertes** quand elles touchent déjà un tapis dans le bon sens ; **pipette** (touche I ou clic de la molette sans bouger : même bâtiment, même sens, même recette) ; pastille d'attente qui montre la ressource qui manque, et ligne rouge de cause dans l'étiquette d'une machine (« pas de courant », « sortie bouchée », « attend calcaire », « courant faible : le vent faiblit »). Corrigé au passage : le bouton Montrer du tutoriel décalait la caméra du mauvais côté.

## Nouveau concept du 12/12 : s'enfuir par une fusée (remplace la boucle du Refuge)
Discussion du 12/12. **Constat de l'utilisateur** : la protection d'un bâtiment unique à qui l'on fournit du charbon est bancale. Très vite, le joueur pose 10 foreuses de charbon et des canons tout autour, et il n'y a plus ni défense ni besoin à satisfaire. En cause : un besoin **fixe**, une cible **fixe** et une menace qui ne change pas de nature.

### Écarté
- **Le Refuge et le chauffage** : plus de bâtiment unique à chauffer, plus de jauge de chaleur.
- **L'hiver comme menace** : il ne fait plus rien, la menace, ce sont les ennemis. **Le titre changera** (à trouver quand la boucle sera fixée).
- **Un robot joué par le joueur** (façon *Dyson Sphere Program* ou *The Riftbreaker*) : refusé. La caméra libre, le tracé des tapis et la pose où l'on veut sont ce qui rend le jeu agréable ; une portée et des déplacements les limiteraient.
- **Les bâtiments comme objets à fabriquer** (façon *Dyson Sphere Program*) : trop lourd, ça freine l'expérimentation.

### Le but : la fusée et son site de lancement
- On s'enfuit **définitivement par une fusée**. Le **site de lancement** est déjà sur l'île et **grandit par étapes**.
- **Chaque étape est une récompense utile**, pas seulement un pas vers la fin. Premier jet :
  1. un **satellite** de surveillance qui donne la **mini-carte** ;
  2. plus tard, des **frappes orbitales** ;
  3. des **panneaux solaires en orbite** : coûteux, mais **intouchables** par l'ennemi ;
  4. … jusqu'à la fusée du départ.
- **Le site est livré par tapis** (proposition) : on amène physiquement les pièces de chaque étape. C'est le grand projet visible de l'usine.
- Chaque étape demande des **pièces plus élaborées** (plaques, moteurs, circuits…) : l'usine doit toujours grandir, comme les phases de l'ascenseur spatial de *Satisfactory*.
- Chaque lancement fait **un grand bruit** et déclenche une grosse attaque (proposition).

### La plage reste
On construit dessus : **plateformes pétrolières**, **pompes à eau** pour certaines recettes.

### Payer les bâtiments : entrepôts et drones de construction
- Les ressources sont **envoyées dans un entrepôt**. On peut en **construire plusieurs** ; leur **stock est commun**.
- On place librement des **plans fantômes**, et les **drones de construction** partent des entrepôts avec les matériaux et bâtissent.
- **Ça ne doit pas être trop pénalisant** au début : un bâtiment proche en une ou deux secondes, peu de drones, courte portée autour de chaque entrepôt.
- **L'arbre des technologies** les améliore :
  - vitesse, nombre de drones, charge ;
  - portée ;
  - **relais** pour bâtir loin sans entrepôt.
- Les prix restent en produits de l'usine. Les bâtiments avancés coûtent des pièces élaborées : l'usine doit produire pour s'agrandir.
- Les entrepôts sont des cibles des pillards : choix entre en avoir beaucoup (pratique) et peu (facile à défendre).

### La défense
- **Drones de réparation** qui partent réparer les bâtiments abîmés.
- **Drones de patrouille** qui attaquent les ennemis.
- **Boucliers** qui pompent de l'énergie.
- Canons et tourelles nourris par tapis (obus), plus tard **frappes orbitales**.

### Les ennemis : les machines pillardes
- Ils **ciblent les générateurs d'énergie** et quelques autres bâtiments : entrepôts, site de lancement, défenses qui les gênent. **Jamais les tapis.**
- Famille proposée (le drone volant actuel devient le pillard), chaque type demandant une réponse différente :

| Ennemi | Ce qu'il fait | Ce qui le contre |
|---|---|---|
| **Pillard** (l'actuel) | vole, pille les entrepôts | canons, boucliers |
| **Saboteur** | au sol, rapide, vise les générateurs | drones de patrouille, murs |
| **Broyeur** | lent, blindé, démolit tout sur son passage | obus perforants (nouvelle recette) |
| **Artilleur** | tire de plus loin que les canons, reste en retrait | frappe orbitale, drones de patrouille |
| **Essaim** | des dizaines de petits, très vite | tourelles à tir rapide, boucliers |

  Plus tard, un **gros boss** qui marche sur le site de lancement, en dernière épreuve avant le décollage.
- **Rythme sans saisons** :
  - attaques déclenchées par des **seuils de signature**, plus une minuterie lente pour éviter qu'on campe ;
  - le **radar** annonce la direction et les types d'ennemis ;
  - la **menace grandit avec l'usine** : choisir entre aller vite et rester discret.
- **Plusieurs côtés** : le col au nord, et peut-être des **débarquements sur la plage** (les plateformes deviennent exposées) ; à confirmer.
- **Nids** sur la carte, à détruire (drones, frappes) pour faire souffler la pression. Ils gardent les meilleurs gisements. Idée à confirmer.

### Décisions du 12/12 (suite)
- **Les cinq types d'ennemis** sont validés (pillard, saboteur, broyeur, artilleur, essaim ; boss plus tard).
- **Les débarquements par la plage** sont validés : les ennemis viennent aussi de la mer, les plateformes de la plage sont exposées.
- **Le joueur ne pilote aucun robot** : vue libre, construction où l'on veut, drones automatiques.
- **Début de partie** :
  - on garde un **tutoriel** (comme dans la maquette 13), qui commence par des **éoliennes** ;
  - le joueur **place lui-même le premier hangar de stockage**, celui d'où partent les drones de construction ;
  - ce hangar contient **un peu de ressources** pour lancer la partie (le lot de départ).

### Les étapes du site de lancement (12/12, premier jet de l'utilisateur)
- **Principe** : on envoie les ressources de l'étape dans le site de lancement ; quand il y en a assez, **une fusée décolle avec le nouveau satellite**.
- **Chaque lancement débloque une portion de l'arbre de recherche.**
- Six étapes :

| # | Lancement | Ce qu'il apporte |
|---|---|---|
| 1 | Satellite d'observation | la **mini-carte** ; une nouvelle portion des améliorations |
| 2 | Satellite d'alerte | les attaques sont **annoncées plus tôt** ; d'autres améliorations |
| 3 | Satellites de frappe | les **frappes orbitales** |
| 4 | Frappe renforcée | **plus de frappes** |
| 5 | Satellites solaires | des **panneaux solaires en orbite** (chers, intouchables) |
| 6 | La fusée du départ | **on s'échappe** : fin de la partie |

- **Chaque grand lancement attire une grosse attaque** (validé le 12/12).
- **Étape 5, les satellites solaires** : plutôt qu'un seul lancement, l'étape débloque un **pas de tir spécial**. On l'alimente en ressources par tapis, et il **envoie un satellite dès que la quantité est atteinte**, sans fin. Chaque satellite ajoute un peu de courant intouchable.
  - C'est un débouché sans fin pour l'usine en fin de partie, et un choix : satellites ou fusée du départ et défense.
  - Ces lancements répétés ne déclenchent **pas** de grosse attaque, ils font juste monter un peu la signature (pour ne pas punir le joueur qui réussit) : **confirmé le 12/12**.
  - **Fin de partie, les deux en même temps** (précisé le 13/12) : le site de lancement continue d'assembler la fusée de l'étape 6 pendant que la **rampe solaire**, un bâtiment à part, envoie ses satellites ; le joueur partage sa production avec des séparateurs (satellites, fusée, défense). Modèle : **rampe électromagnétique** (16 × 6 après les commentaires du 13/12 : plus longue, rampe courbe en tremplin, hall élargi pour ses bouches ; `semifutur.rampe`, choisie le 13/12 plutôt qu'un petit pas de tir à fusées réutilisables, pour ne pas la confondre avec le site) : hall de chargement à deux bouches (arrière, z ±1,5), rampe courbe sur quatre pylônes, huit anneaux ; animation du tir validée le 13/12 dans la vitrine (bouton « Lancer »), modèle pour le jeu accélérateurs qui s'allument l'un après l'autre (`Anneau0..7`, animation `anneau` de la vitrine), capsule prête au départ, condensateurs.

### À trancher
- Les ressources demandées par chaque lancement.
- Le contenu de chaque portion de l'arbre de recherche.
- Le titre.

### Prochaine étape proposée (faite : maquette 14)
Une maquette qui teste le cœur du nouveau concept :
- tutoriel : éoliennes, puis le premier hangar posé par le joueur, avec son lot de départ ;
- entrepôts à stock commun et drones de construction ;
- une première attaque de saboteurs sur les générateurs ;
- la première étape du site de lancement (le satellite et la mini-carte).

### Maquette 14 : du tutoriel au premier satellite (12/12)
[Artefact](https://claude.ai/artifact/2aFAJnz4M2XL1Y9Jf2M2WP), fabriquée par `outils/avant-l-hiver/fabriquer-14.js` (sources de la 13 + `m8/fusee.js`). Elle va du tutoriel à l'envoi du satellite d'observation, puis à la grosse attaque qu'il attire.
- **Départ** : plus de Refuge ni de saisons (le calendrier est arrêté, le vent garde son temps). La carte est vide, à part le port (décor) et le **site de lancement**, déjà posé sur la côte est (20 × 18 cases).
- **Hangar de stockage** (touche H) : le premier est gratuit et apporte le lot de départ (150 bois, 40 lingots, 12 béton) ; les suivants coûtent 20 bois, 8 lingots, 6 béton. Leur stock est commun. Le modèle : entrepôt à toit plat, deux portes roulantes (l'une à demi levée, éclairée, avec des caisses), trois aires de drones sur le toit avec leurs feux, mât à parabole qui tourne, manche à air qui suit le vent, numéro peint (« HANGAR 1 »).
- **Plans et drones** : ce qu'on pose devient un **plan** en hologramme bleu, payé tout de suite (annulé avec X : remboursé). Chaque hangar a **3 drones** qui partent du toit avec une caisse, bâtissent sous un faisceau (un plan de balayage monte dans l'hologramme), enchaînent jusqu'à 16 cases de tapis voisines, puis réparent les bâtiments abîmés quand la zone est sûre. Rayon d'action : 44 cases, cercle bleu quand on tient un outil. On ne peut construire que dans ce rayon (d'où le deuxième hangar vers le site).
- **Site de lancement** : cinq trémies (trappes à l'ouest et sur les côtés), hall d'assemblage à l'emblème, rails, pas de tir et carneau, tour en treillis rouge (trois bras de service qui s'écartent au compte à rebours, ascenseur qui monte et descend, grue), sphères d'ergols, bunker de contrôle à parabole, trois mâts de projecteurs. La **fusée se monte en six pièces** à mesure que les ressources arrivent (étape 1 : 20 plaques, 20 béton, 20 lingots). Bouton « Lancer le satellite » : compte à rebours de 10 s, allumage, fumée qui roule au sol et sort du carneau, flamme, traînée, lumière, la caméra suit la montée.
- **Mini-carte** (en bas à droite) : brouillée avant le satellite, puis terrain, bâtiments, plans, drones, barges, saboteurs, pillards et cône de la caméra ; un clic y déplace la caméra.
- **Attaques** : annonce au radar, **barge** qui accoste (rampe qui s'abaisse, robots à bord, écume), marqueur rouge « DÉBARQUEMENT » sur la plage. Les **saboteurs** (araignées à quatre pattes, œil rouge, scie) suivent un champ de distances jusqu'aux éoliennes et centrales, ne touchent jamais aux tapis, les mettent **en panne** (barre de vie, fumée, étincelles), puis repartent ; les canons tirent dessus. La première attaque (5 saboteurs) arrive après la centrale ; le lancement en attire une grosse (11 saboteurs sur deux plages et 7 pillards volants).
- **Tutoriel** en 13 étapes (le jeu en pause pendant la lecture) : le hangar, les drones et le bois, 3 éoliennes, le fer, le béton, la centrale, le radar et le canon, le débarquement, le site (deuxième hangar si besoin), le lancement, la grosse attaque, fin.
- Bandeau en haut au centre : les six étapes du site et ce qui manque ; à droite : drones au hangar, chantiers en attente, signature, radar, satellites.
- Essais (Playwright) : parcours complet jusqu'à la fin du tutoriel sans erreur ; drones, pannes et réparations, lancement et mini-carte vérifiés.
- À juger par l'utilisateur. Équilibrage non fait (vitesse des drones, coûts, force des attaques).

### Comparatif : le hangar fait dans Blender (12/12)
[Artefact](https://claude.ai/artifact/YEUhcECvmYhpVyWjLzYS1w), fabriqué par `outils/avant-l-hiver/fabriquer-14b.js` : la maquette 14 avec le hangar de stockage refait dans **Blender** (touche M ou bouton en bas à gauche pour passer d'un modèle à l'autre dans la lumière du jeu).
- Blender 4.0 tourne sans écran dans le conteneur (paquet Ubuntu + `python3-numpy` pour l'export glTF ; le site de Blender est bloqué par le proxy). Script : `outils/avant-l-hiver/blender/hangar.py` → `hangar.glb` (1,5 Mo, 28 000 triangles) et `hangar-ao.jpg` (occlusion ambiante cuite, 1024 px). Piège : Cycles refuse de cuire sans `use_denoising = False` (pas de débruiteur dans ce paquet), et l'image sort noire sans message.
- Apports : arêtes chanfreinées, bardage nervuré interrompu autour des ouvertures, portes à lames, lettres « HANGAR » en relief, descentes d'eau, échelle à crinoline, joints de la dalle, marquages au sol, occlusion de contact sous le bâtiment. Pièces animées gardées (parabole, feu, manche à air, feux des aires) par nœuds nommés ; numéro du hangar par nœuds N1 à N6.
- Coûts : 2,8 Mo pour la page au lieu de 370 Ko, chargement par `GLTFLoader` (base64).
- **Jugé le 12/12 : le modèle Blender est « vraiment mieux »** ; quelques détails bizarres à régler. Les autres bâtiments suivront la même méthode.
- **Retouches du 12/12** (retours de l'utilisateur et les miens) : la porte entrouverte donne sur un **vrai intérieur** (sol, murs gris, plafond et bandeaux lumineux, rayonnage orange chargé de cartons et caisses, palette et transpalette) au lieu d'un mur beige plat ; **toit réorganisé** pour que rien ne touche les aires (lanterneaux et ventilations déplacés vers l'avant droit, chemin de câbles contourné, échelle et trappe à l'arrière) ; aires sur des **plateformes octogonales** avec piste noire, anneau, H et repères, leurs feux posés sur le bord ; lettrage en **Inter Bold** (le « 1 » se lit) ; bornes jaunes, applique, armoire à incendie, coffret électrique et son conduit. Environ 35 000 triangles.
- **Vitrine pour téléphone** ([artefact](https://claude.ai/artifact/DTCLkHApbyXZVjC9tFGmG5), `fabriquer-14c.js` + `m8/vitrine.js`) : les deux hangars côte à côte, sans partie ni interface ; glisser pour tourner, pincer pour zoomer, boutons Les deux · Code · Blender · Toits, rotation lente quand on ne touche à rien.


### Tous les modèles refaits dans Blender (12/12)
[Vitrine des modèles 3D](https://claude.ai/artifact/79o3FDvtpfoyQ7DJTJzLoo) (`maquettes/avant-l-hiver-modeles.html`, fabriquée par `outils/avant-l-hiver/fabriquer-vitrine.js` depuis `vitrine-modeles/`) : 46 modèles rangés par catégorie (usines, énergie, logistique, défense, nature, ressources), ◀ ▶ pour passer de l'un à l'autre, « Toute la catégorie » pour les voir ensemble, rotation, éclairage jour ou soir, fumées et pièces animées.
- **Chaîne de fabrication** (`outils/avant-l-hiver/blender/`) : `lib.py` (palette de matériaux, briques de construction : poutres, bardage nervuré, halls à toit nervuré avec lanterneau, garde-corps, échelles, cuves, cheminées, palettes…), `batiments.py`, `nature.py`, `objets.py`, `hangar.py` ; `blender -b --python fabriquer.py -- [noms]` produit `modeles/<nom>.glb` + `<nom>.jpg`. Repère du jeu : +x devant, y en haut, 1 case = 1 unité, origine au centre de l'emprise.
- **Texture cuite** : chaque matériau reçoit une recette procédurale (variations, crasse dans les creux, coulures, briques, rouille, strates, bois, mousse), Cycles cuit la couleur puis l'occlusion ambiante, PIL les multiplie dans un seul JPEG appliqué en `map` (sRGB) ; les pièces animées (nœuds nommés Foret, Lame, Rotor, Parabole, Tourelle, Bras, Hélices, Pattes, Fusee/Etage1-6, Fumee…) gardent des couleurs unies. Métaux peu métalliques (pas de carte d'environnement dans le jeu).
- **Artefacts** : le serveur ne sert pas les `.glb` ; `outils/avant-l-hiver/glb-en-json.js` les convertit en glTF JSON (tampon en base64) publiés en fichiers à côté de la page.
- **Antenne du hangar** refaite : parabole sur un bras fixé au sommet du mât, tournée vers l'extérieur, avec haubans et cornet.
- Pas encore intégrés au jeu ; les trappes d'entrée et de sortie restent dessinées par le jeu. Tréfilerie, presse, pêcherie, marché et immeuble non refaits (absents de la maquette 14). Prochaine étape possible : maquette 14 avec tous ces modèles.
- **Contrôle des collisions** (12/12, retour « des parties en traversent d'autres, des morceaux en lévitation ») : `blender -b --python controle.py -- [noms]` construit chaque modèle sans l'exporter et écrit `modeles/controle/<nom>.txt` (non versionné) : pièces en **lévitation** (non reliées au sol par contact), pièces qui en **traversent** une autre (part notable d'une pièce dans l'autre), pièces **animées** qui heurtent le reste à chaque pose du mouvement (bras ±46°, grue ±30°, tourelle ±52°, rotations complètes). Chaque pièce est suivie de la ligne du script qui l'a créée. `lib.hauteur(x, z)` pose un objet sur la surface déjà construite (rayon vertical). Corrigés : grue de la scierie (elle restait au centre, au sol), bras robots sur socles, cheminée de la cimenterie descendue au sol, fusée sur ses crampons, sphères d'ergols sur pieds, escaliers sur limons, tapis, sacs de sable, enseigne et portes du hangar, etc. Restent voulus : la lame de scie dans la fente de sa table, le câble du palan dans son moteur.
- **Retours en commentaires sur la vitrine** (12/12) : la vitrine écrit le modèle affiché sur le canvas (`id`, `aria-label`) et dans l'adresse (`#foreuse`, `#categorie-usines`), pour qu'un commentaire dise de quel modèle il parle. Corrigés : tas de la foreuse posé sur la dalle (`tas(..., y=)`), râtelier qui ne dépasse plus ; hache plantée par le fer ; fonderie : vent chaud raccordé des cowpers au portevent, garde-corps du gueulard ouvert pour le skip ; **cimenterie refaite** en chaîne lisible (calcaire → concasseur → élévateur → tour de cyclones → four → refroidisseur → presse → palettes, fumées par un filtre puis la cheminée) ; éolienne : transformateur bas à radiateurs à la place de la « guérite » ; **fusionneur et séparateur redessinés** (tambour octogonal, rideaux à lanières, chevrons de sens) ; touret de la bobine en bleu ; crampons du pas de tir entre les ailerons ; antenne de suivi au sol à côté du bunker.
- **Deuxième série de commentaires** (12/12, chaque commentaire porte maintenant le nom du modèle) : textes (`texte()`) gardés hors de la texture cuite (`o['net']`, couleur unie : le I et le L de l'enseigne prenaient le bleu voisin) ; escalier de la foreuse décalé du tapis de sortie ; conduite de gaz de la fonderie jusque dans le pot puis vers la cheminée ; **cimenterie simplifiée** (trémie → tapis couvert → tête du four et cheminée → four → atelier de moulage → palettes) ; éolienne sans rambarde ni marches (pas de maintenance humaine), trappe pour drones ; fusée sur un **anneau de lancement** creux, tuyères au-dessus du trou, bande noire de la coiffe retirée ; barge : cheminée d'échappement d'où sort la fumée ; bobine : spires régulières (matière `cuivreFil` sans bruit), bout de fil retiré.
- **Maquette 15 « trappes et silhouettes »** (12/12, [lien](https://claude.ai/artifact/CchCsi2ZVJKmQtXwZZ4jWD), `outils/avant-l-hiver/fabriquer-15.js`) : retour « des trappes doivent faire entrer puis sortir les ressources, le canon est traversé par un tapis ; de gros bâtiments se ressemblent ». Nouvel outil `lib.trappe()` : bout de tapis à hauteur de tapis (0,78) placé exactement au port du jeu (`K[k].in/out`), chevrons de sens, cadre vert (entrée) ou orange (sortie), lanières et voyant. **A** : fonderie, assembleuse (deux entrées, une sortie), canon traversé de part en part (bloc coupé en deux, tourelle sur une dalle), foreuse sans escalier. **B** (`blender/variantes.py`, modèles `b-…`) : machines simples façon *Dyson Sphere Program* : four électrique rond à électrodes, assembleuse ouverte à 4 bras robots autour d'une table tournante, tourelle octogonale blanche. À choisir, puis trappes sur toutes les machines dans le style retenu.
- **Maquette 16 « usines semi-futuristes »** (12/12, [lien](https://claude.ai/artifact/1nHuVHGaTzmyGekAFnbaWw), `blender/semifutur.py`, `fabriquer-16.js`) : choix de l'utilisateur sur la 15 : **le canon de A, le reste en B** avec un peu plus de détails et une arrivée / un départ des ressources mieux intégrés. Idées retenues : les petits bâtiments au début, leur **niveau supérieur plus haut et plus complexe** (avancée technologique) ; DA **semi-futuriste** qui garde l'usine qu'on connaît (hautes tours de distillation pour la pétrochimie plus tard) ; comme dans *Dyson Sphere Program*, la fonte et l'assemblage sont **suggérés dans une enceinte fermée**, pas montrés. Langage commun : socle graphite à plateau clair et feux de coin, coque claire arrondie, jupe graphite, bandeau d'accent par famille (orange chaleur, bleu assemblage, jaune extraction), voyant cyan. **Bouche** (`bouche()`) : le tapis va du port jusqu'à la coque et entre dans une ouverture sombre sous un auvent, liseré et feux verts (entrée) ou orange (sortie), la ressource posée sur le tapis. Modèles : fonderie I (four trapu, fente rougeoyante, cheminée à anneau chaud), fonderie II (tour octogonale à nervures et fentes, deux cheminées, échangeur), assembleuse I (boîte vitrée éclairée, presse qui monte et descend sur un portique), assembleuse II (tambour à joint lumineux, tête à trois outils qui tourne, colonnes), foreuse I (boîtier, tête qui tourne, fenêtre sur le minerai). Nouvelle animation `Tete` dans la vitrine.
- **Nouvelle DA appliquée à tous les modèles** (12/12, maquette 16 validée : « applique ce style aux autres machines ainsi qu'au canon », drones compris) : `blender/semifutur.py` remplace les modèles de `batiments.py` sous les mêmes noms (l'ancien code reste pour les maquettes figées ; `fabriquer.py` prend le dernier module). Redessinés : forestière (scie fermée, grappin et grume, pile de grumes), cimenterie (deux silos, four qui tourne sur ses galets sur le toit), éolienne, centrale (chaudière, haute cheminée qui fume, turbine couchée), poteau, pylône, **entrepôt central** (huit bouches, trois aires de drones, vigie, un drone posé ; remplace `hangar.py`), stockage (jauges lumineuses), **canon** (pont blanc à liseré vert / orange, tourelle blanche, tapis qui traverse). Fonderie II ajoutée à la vitrine (niveau supérieur). Site de lancement : la géométrie de `batiments.site` repeinte (`repeindre()`, la fusée garde ses couleurs) avec une réception à l'arrière du hall et deux kiosques reliés par des gaines : les **cinq bouches** sont aux ports du jeu. Tapis, aiguillages, passage, drone, saboteur et barge repeints (graphite, coque, accents). Trappes de `lib.trappe` en graphite et coque. Accents : orange chaleur, bleu assemblage et logistique, jaune extraction, vert matériaux, sarcelle énergie. Contrôle des collisions sur chaque modèle : plus rien en lévitation, seulement des pièces emboîtées voulues.
- **Finitions et validation** (13/12, d'après les commentaires de la vitrine) : **site de lancement refait de zéro** (`semifutur.site` et `fusee` : hall d'assemblage à coque claire et ses cinq bouches, rails, pas de tir octogonal graphite à liseré bleu, tour de service à nervures et trois bras, réservoirs d'ergols, salle de contrôle à parabole, ailerons de la fusée orientés vers l'extérieur) ; **logistique et unités redessinées** (tapis et virage sur un pied central, fusionneur et séparateur en carter arrondi à bandeau et flèches, passage sur longerons cintrés ; drone clair à rotors carénés bleus ; l'ennemi en graphite et rouge : saboteur à filet lumineux, barge à visière rouge) ; bandeaux et jupes qui dépassent de 5 et 4 cm (sinon ils clignotent de loin sur le téléphone), et **percés par chaque bouche** entre ses montants (`_percer`, booléen) ; vitrine : ombres et plan proche qui suivent la taille du modèle. **Vitrine validée** le 13/12 (« tout est bon »).

### Maquette 17 : les modèles Blender dans la partie (13/12)
[Artefact](https://claude.ai/artifact/WAwj7kBUXxzMF4uLyhZcz2), fabriqué par `outils/avant-l-hiver/fabriquer-17.js` : la maquette 14 (du tutoriel au premier satellite) avec les modèles de la vitrine.
- **Chargement** : les modèles ne sont pas dans la page (477 Ko) ; elle charge `modeles/<nom>.json` et `<nom>.jpg` publiés à côté (20 modèles, 7 Mo, préparés par `glb-en-json.js`), affiche « Chargement des modèles 3D… n / 20 », puis lance la partie (`DEMARRER()`). Un modèle qui manque garde son dessin écrit en code.
- **`m8/modeles3d.js`** (entre `fusee.js` et `ui.js`) : remplace par crochet (`R3HOOK.models`) foreuse, forestière, fonderie, cimenterie, assembleuses I et II, éolienne, centrale, poteau, pylône, hangar, stockage, canon, site, fusionneur, séparateur et passage ; pièces animées par leurs noms, comme dans la vitrine (forets et têtes quand la machine tourne, rotor selon le vent, tourelle du canon vers sa cible, fumées émises depuis les nœuds `Fumee`, feux qui clignotent) ; les trappes dessinées par le jeu sont cachées (les modèles ont leurs bouches aux mêmes places). Site : les étages `Etage1..6` apparaissent avec le chargement, flammes et décollage repris du site écrit en code. Hangar : aires des drones aux places du modèle (`PADS`, `ROOFY` = 2,87), drone posé du modèle mis à part (`DronePose`) et caché.
- **Unités** : drone, saboteur et barge Blender prennent la place et la taille des pièces écrites en code (hélices du drone et pattes du saboteur animées ; la barge garde la rampe et les saboteurs à bord du jeu).
- **Touche M** : revenir aux modèles écrits en code pour comparer (`R3.rebuild()`).
- **Tapis, nature et ressources** (13/12, même lien, 45 modèles, 9,6 Mo) : nouveaux crochets de `r3d.js` (`HK.belts`, `HK.items`, `HK.trees`, `HK.rocks`). Tapis : châssis des modèles `tapis` et `tapis-virage` en InstancedMesh (virage tourné d'un quart pour entrer par +z et sortir par +x, son miroir pour l'autre sens), la bande qui défile et s'arrête quand c'est bouché reste celle du jeu, posée dessus. Marchandises : modèles `r-…` fondus en une géométrie, à la taille des anciennes. Rochers : un amas `rochers` par case de roche, un gisement `gisement-…` par case de minerai ou de calcaire sur deux. **Arbres** : plus de 12 000 sur la carte, trop lourds en Blender partout (≈ 1 300 triangles chacun) : pins, pins moyens, jeunes sapins et bouleaux Blender (avec buissons et souches) dans un rayon qui suit la caméra (35 à 105 cases selon le zoom, 2 600 par sorte au plus), les arbres écrits en code au loin (mis à zéro là où pousse un arbre Blender).
- **Port retiré** (13/12, choix de l'utilisateur : il ne servait plus depuis le concept du 12/12, la recherche venant des lancements) : `window.CALE=[45,50]` (unités de la maquette 8) réduit le quai à une **petite cale de débarquement** de 10 cases ; la côte redevient naturelle ailleurs (`sim.js` : `CALE1` dans `QX0`, `QX1`, `PORT1`, `coastZ1`) ; plus de terminal au départ ni de navire ; `r3d.buildCale()` dessine la rampe qui descend dans l'eau, ses bordures, bornes, treuil, projecteur et les caisses laissées par le débarquement.
- La touche M ne change que les bâtiments et les arbres (tapis et rochers se refont au prochain changement). À juger.
- **Retours du 13/12 sur la 17** : plus de marchandises figées dans les bouches des modèles (minerai à l'entrée, lingots à la sortie : `CHARGES = False` dans `semifutur.py`, 10 modèles refaits) ; le tutoriel fait clignoter le tapis dès que la fonderie (ou la cimenterie) est posée, même en plan ; toutes les éoliennes face au même vent, qui tourne lentement (nœud `Tete`) ; la barge n'a plus qu'une porte : la rampe du modèle (nœud `Rampe`) s'abaisse, celle écrite en code est cachée.
- **Tutoriel en listes à cocher** (13/12, retour : « le menu Usines clignote, on a l'impression que c'est ça qui manque ») : les étapes du bois, du fer et du béton affichent une liste (machine, chaque tapis à tracer, courant, livraison) ; la ligne en cours est en blanc et sert de consigne, son outil clignote ; un tapis encore en plan coche déjà sa ligne.
- **Plateforme** (13/12, décision de l'utilisateur) : on reste dans le navigateur (Three.js) pour tester le concept à fond ; si on atteint les limites de performances, migration vers un moteur de bureau (Godot plutôt), les modèles Blender passant tels quels. Une appli Electron ou Tauri n'accélérerait que le chargement, pas le rendu. Poids actuel : 9 Mo de modèles (≈ 4 Mo compressés), dont le site (1,7 Mo) et le hangar (0,9 Mo) ; pistes si besoin : simplifier ces deux modèles, format binaire, chargement en deux temps.

### Ce qui rend le genre satisfaisant (13/12, recherche)
D'après des retours de joueurs, critiques et billets de Wube (Factorio, Satisfactory, Dyson Sphere Program, Shapez) : boucle goulot → surplus → nouveau goulot ; contraste corvée à la main / automatisation ; voir que ça tourne (lisibilité, la ligne qui démarre) ; l'usine comme œuvre ; petites victoires sans grand risque ; débloquages qui changent la façon de jouer ; retirer les frictions (copier-coller, plans). Pistes retenues par l'utilisateur :
1. **Démarrage fêté** : fait (maquette 17, `m8/ressenti.js`) : première production d'une machine = éclats dorés, « +1 … » qui monte et carillon ; premier objet d'un type = fanfare et annonce ; pleine cadence atteinte = onde verte, « pleine cadence ✓ » et déclic.
2. **Goulots visibles sans menu** : fait (même fichier) : anneau au sol qui pulse sous une machine arrêtée (rouge = sortie bouchée ou panne, ambre = attend une matière, bleu = courant), tapis bouchés qui rougeoient (avant, leur bande s'arrêtait seulement).
   - **Lot 1 du confort et du ressenti** (13/12, `m8/confort.js` et fin de `m8/ressenti.js`) : **démolir avec un filtre** (barre Tout · Tapis · Poteaux · Machines sous le menu quand l'outil Démolir est pris, valable aussi au pinceau et pour les plans) et **par zone** (Maj + glisser, rectangle rouge en 3D, sélection en vue plan) ; **R fait pivoter la sélection** de la vue plan sur place (tout est remis comme avant s'il manque la place ; dans la 17, les drones rebâtissent) ; **part du gisement sous la foreuse** près du curseur (« Minerai de fer · 16 / 16 cases », en rouge sous la moitié) ; **son de l'usine** : grondement et bruits mécaniques selon les machines qui tournent près de la caméra et le zoom (muet en vue plan, en pause ou son coupé).
   - **Gisements plus discrets** (13/12, retour « ça saute trop aux yeux ») : un bloc de minerai sur 3 cases environ au lieu d'une sur 2, plus petits (× 0,62 à 0,92), un peu enfoncés, couleurs éteintes ; la tache de terre du gisement reste le repère.
   - **Maquette 18 « les gisements »** (13/12, retour « ce n'est pas la quantité, c'est la façon dont l'objet se détache du reste » ; [lien](https://claude.ai/artifact/7PqyMMDaPJqovfBVJgcHRA), `fabriquer-18.js` + `m8/gisements.js`) : trois directions à comparer en jeu (boutons en haut à droite, et un bouton par minerai pour y aller) :
     - **A « Sol minéralisé »** (façon *Factorio*, *Captain of Industry*) : rien ne dépasse, le minerai est peint dans le sol en éclats plats, une couleur et un motif par ressource (fer rouille et gris-bleu, cuivre orangé à taches turquoise, charbon noir brillant, calcaire en dalles fissurées), petits cailloux ras ; bords fondus ;
     - **B « Affleurements »** (façon *Satisfactory*, *Dyson Sphere Program*) : le sol de A plus léger et quelques grandes roches à moitié enterrées (une case sur 20 au cœur des taches), veinées du minerai ; modèles Blender `affleurement-*` dans `nature.py` (roche nue sans mousse, cristaux de malachite pour le cuivre, strates pour le calcaire) ;
     - **C « Filons »** (semi-futuriste) : le sol de A et des fissures qui luisent doucement de la couleur du minerai (lueur qui respire) ;
     - commun : **fiche au survol** d'une case de gisement (ressource, taille de la tache en cases, ce qu'on en fait et avec quoi). **A choisie le 14/12** et appliquée à la 17 (`window.GIS_A` : direction A sans le panneau du comparatif, fiche au survol gardée).
   - **Retours de partie du 14/12** (captures d'une ligne foreuse → séparateurs → 2 fonderies « bouchée ») :
     - **ce n'était pas un vrai bouchon** : 30 / min pour 2 × 15 / min, l'équilibre est exact, donc la moindre seconde perdue remplit le tapis, qui reste plein et avance au pas des fonderies (c'est normal, comme dans *Satisfactory*). Le tapis ne rougeoie plus que si une case n'a pas bougé depuis 6 s ;
     - **« 14 / 15 par min »** venait de la mesure (7,5 lingots par 30 s se lisaient 7 ou 8) : le débit compte maintenant l'avancement du cycle en cours ;
     - **lags** : sur une ligne pleine, l'état « bouché » changeait sans cesse et les tapis étaient redessinés 5 fois par seconde (et la recherche des cases bloquées coûtait n² cases) ; le sol des gisements n'est plus refait à chaque pose ;
     - **Échap** met en pause quand rien n'est en cours (sinon il annule, comme avant) ;
     - **séparateur sur un virage** : il prend le sens d'arrivée, la sortie du virage devient l'un de ses côtés ;
     - **menu de construction en bas au centre** (façon *Captain of Industry*, *Dyson Sphere Program*) : catégories sur une rangée, pièces en tuiles au-dessus, consigne au-dessus du menu ;
     - **portée du hangar visible avant de le poser** : anneau qui suit le curseur et fiche « Couvre : … / Hors de portée : … » ;
     - **à faire plus tard** : améliorer les hangars (stock, drones, portée) dans l'arbre des technologies.
   - **Retours de partie du 14/12 (2)** :
     - tutoriel : l'emplacement conseillé laisse 2 cases libres autour des autres bâtiments (la fonderie n'est plus collée aux éoliennes) ; l'éolienne se place d'après la foreuse du joueur ; la balise se tait quand le bâtiment de l'étape est déjà en chantier ; la balise n'est recalculée que si la carte change ;
     - tirs du canon : ils partent des bouts des deux tubes du modèle Blender (repères ajoutés sous la `Tourelle`) ;
     - câbles : ils se posent sur les isolateurs du poteau Blender (bouts de la traverse, calculés sur le modèle affiché) ;
     - Logistique : le hangar en dernier ; « Assembleuse II » en toutes lettres, noms sur deux lignes dans les tuiles ;
     - **canon posé sur un tapis** : survolé, le tapis donne son sens au canon, et les tapis sous l'empreinte sont remplacés (remboursés) ;
     - **aide d'alignement** : bâtiment en main, une ligne part de chaque trappe ; verte, avec une croix, quand elle tombe en face d'une sortie (pour une entrée) ou d'une entrée (pour une sortie) d'un bâtiment, d'un séparateur, d'un fusionneur ou d'un bout de tapis ;
     - **qualité du rendu** (bouton à côté de la vitesse, avec les images par seconde) : Haute (ombres 4096, résolution × 1,5, ombres une image sur 3), Moyenne (2048, × 1, une sur 4), Basse (1024, × 0,8, une sur 8 et pas à chaque mouvement de caméra) ; gardée dans `ah.qualite`.
3. **Plus de corvée au début** : une ou deux minutes de récolte à la main avant la première foreuse.
4. **Débloquages qui changent le jeu** : tapis rapides, plans enregistrés, drones de livraison, tapis empilés, plutôt que des bonus chiffrés.
5. **Le son de l'usine** : ambiance qui grossit avec l'usine, machines entendues de près.
6. **De quoi rendre l'usine belle** : chemins, lampes, clôtures, décorations.


**Raccourci d'essai (14/12)** : la fenêtre d'accueil du tutoriel (maquette 17) a un bouton « Usine du tutoriel déjà bâtie » : `usineTuto()` (`m8/fusee.js`) pose d'un coup, aux places conseillées par la balise, le hangar, la forestière, 3 éoliennes, le fer et sa fonderie, le calcaire et la cimenterie, le charbon et la centrale, une 2e fonderie qui nourrit l'assembleuse I et le canon (4 obus), les poteaux et les tapis (itinéraire `route`), puis reprend le tutoriel à l'étape 7 (le radar, l'attaque).

**Essai de charge (15/12)** : à côté, le bouton « Grande usine (essai de charge) » pose l'usine du tutoriel puis, par `grandeUsine()` (`m8/fusee.js`), sur chaque gisement de fer, cuivre, charbon et calcaire de la carte : 3 foreuses, une fonderie ou cimenterie par foreuse (une assembleuse I d'obus pour le fer), une centrale pour le charbon, un hangar, 3 éoliennes et les poteaux, tout relié par tapis (si un tapis ne trouve pas son chemin, la sortie part au hangar). Débloque le cuivre. Environ 30 foreuses, 1 000 tapis, 1 100 appels de dessin et 1,7 million de triangles en vue d'ensemble : de quoi regarder la charge avec F9. Les foreuses « bloquées » le sont parce que les fonderies sont pleines (même cadence), pas faute de lien. **Résultat sur le PC de l'utilisateur (15/12, carte NVIDIA RTX 2000 Ada, réglage Haute) : 60 images/s** avec la grande usine. Brouillard du style A repoussé le 15/12 (début 230, opaque à 640 au lieu de 150 et 430).

**Abattre des arbres (15/12, retour de l'utilisateur)** : Démolir → filtre **Arbres**, puis clic ou glisser (sans Maj) sur une forêt : les cases sont marquées d'un losange orange (recliquer sur une zone déjà marquée retire les marques). Les drones du hangar (dans leur rayon) s'en chargent après les plans et les réparations, par lots de 6 cases voisines (0,5 s par case, `DRN.abat` et `DRN.lot` dans `m8/fusee.js`), puis rentrent au hangar déposer le bois (1 par case, icône au-dessus du hangar). La case devient de l'herbe constructible ; les arbres disparaissent dans la 3D (`R3.couper`, marque `TREES[i][4]` respectée par les arbres Blender). La carte (plan, mini-carte, grille) est redessinée par paquets toutes les 1,2 s. Le message « arbres à abattre » de la pose indique maintenant le chemin. **Hors de la carte jouable** (le décor à l'ouest, environ 100 cases) : des bosquets au lieu d'une forêt d'un seul tenant.

### Maquette 19 : la nouvelle carte (15/12)
L'utilisateur a remarqué une grande forêt « dans cette partie de l'île » : c'était le décor hors de la carte jouable (la grille de 400 × 176 cases commence au bord ouest de la zone jouable ; tout autour, l'île n'est qu'un décor). Plutôt que d'ajouter une bande à l'ouest : « autant en profiter pour rénover entièrement la carte ». [Maquette 19](https://claude.ai/artifact/4gjfCnGTyZgfjyatbLLHeQ) (`maquettes/avant-l-hiver-19-carte.html`, plans vus de dessus à la même échelle, 1 pixel = 1 case), avec la carte actuelle pour comparer :
- **A · L'île entière** (560 × 320) : toute l'île jouable, mer tout autour ; départ au sud-ouest au calme ; plus riche en s'éloignant (sable siliceux des dunes à l'ouest, pierre du plateau, grand fer et cuivre à l'est, uranium dans les montagnes du nord) ; site de lancement sur le cap est ; deux cols au nord, trois plages de débarquement ; nids sur l'uranium et le grand fer ; pétrole au large.
- **B · Les terres qui s'ouvrent** (600 × 300) : vallée de départ fermée par des falaises à trois portes ; chaque lancement ouvre une région (la Lande à l'ouest, le Cap derrière une rivière à l'est, les Hauts au nord) ; site dans la vallée.
- **C · La longue côte** (720 × 230) : bande de terre, mer au sud tout du long, montagne au nord à trois cols ; départ au milieu, expansion vers l'ouest et l'est.
Ressources prévues par le concept (pierre, sable siliceux, pétrole, uranium) et nids placés sur les plans. À choisir (ou à mélanger).

**Direction A choisie** (15/12, « clairement la A me va très bien »). Avant de dessiner la carte, décisions du 15/12 :
- **Ressources (liste fermée)** : bois, fer, cuivre, charbon, calcaire, sable siliceux, pétrole, uranium, plus l'**eau** (pompes sur la plage) et une ressource rare, les **terres rares** (nom provisoire). La **pierre est retirée** (le calcaire fait le béton). Ensuite on ajoute des recettes, pas de minerais.
- **Bois** : matériau du début ; **centrale à bois** entre l'éolienne et la centrale au charbon (moins puissante, gourmande, mais sans vent) ; les **forêts s'épuisent** (forestière, abattage par drones), **pépinière** pour replanter lentement ; plus tard le bois ne sert qu'à quelques recettes.
- **Zones de vent** : fort sur les côtes exposées, crêtes et plateau, moyen en prairie, faible dans les creux et derrière les forêts ; rendement d'environ ×0,4 à ×1,5 ; carte des vents en couleur quand on prend l'éolienne. **Pas de sources chaudes** (« nous aurons assez de sources d'énergie »).
- **L'île au large** : petite île visible dès le début dans la brume, seule source des **terres rares**, obligatoires pour les dernières étapes (bouclier, fusée du départ) ; gardée par un gros nid que les **frappes orbitales** (étape 3) permettent de détruire ; transport et défense à prévoir (voir ci-dessous).
- **Le transport des ressources** est à prévoir en même temps (demande de l'utilisateur).

Idées en vrac de l'utilisateur (15/12), avis proposé puis **validé le 15/12** (« ça trie bien mes idées ») :
- **Tours logistiques** façon *Dyson Sphere Program* (souhait de l'utilisateur) : on dit à chaque tour ce qu'elle fournit et ce qu'elle demande, de petits vaisseaux volent de tour en tour. Proposé : **oui**, c'est le transport à distance du jeu (palier 2 ou 3) ; les vaisseaux sont des cibles des pillards (DCA le long des routes) ; une **tour longue portée** (plus tard) traverse la mer jusqu'à l'île des terres rares, ce qui évite d'avoir à programmer des bateaux.
- **Trains et camions** : proposé **non** (rails, signaux, routes et circulation : beaucoup de travail et de gestion pour ce que les tours font déjà).
- **Murailles** : proposé **oui** (palier 2) : elles dévient les saboteurs (le champ de distances existe déjà), le broyeur les abat ; **pas de portes** (rien de ce qui est à nous ne circule au sol), mais une **arche** où passent les tapis.
- **Terraformation** (camions, engins de chantier, creuser, niveler) : proposé **en version légère** : pas de véhicules, un outil **Aplanir** confié aux drones de construction (pentes et rochers rendus constructibles, contre du temps et un peu de béton). Les **déchets nucléaires** deviennent une contrainte de la centrale : ils partent par tapis ou par tour vers un **site de stockage** creusé par les drones dans la montagne, à défendre.

**Fluidité (14/12, « à peine 20 images/s en Basse avec l'usine du tuto »)** : le profil montrait le processeur presque à vide et 3,5 millions de triangles par image, dont 3,4 pour les arbres (modèles Blender de 900 à 1 600 triangles, environ 1 350 affichés, deux fois avec les ombres, et 12 000 arbres simples tous dessinés même hors de l'écran). Corrections : versions allégées `pin-lod`, `pin2-lod`, `sapin-lod`, `bouleau-lod` (`blender/nature.py`, 138 à 336 triangles, assombries ×0,74 pour garder la teinte) au-delà d'un rayon autour du centre de la vue (`window.AH_ARB` : 40 cases en Haute, 26 en Moyenne, 14 en Basse) ; arbres simples rangés par quartiers de 32 cases (`r3d.js`, une sphère englobante par quartier, matrices dans un seul tableau partagé) pour que la carte graphique ignore ceux hors de l'écran et de la carte des ombres. Résultat : 1,5 million de triangles par image (vue d'ensemble de l'usine du tuto). Reste lourd ensuite : le sol (275 000), les rochers (190 000), les tapis (590 triangles chacun).

**Retours du 14/12 (3)** : l'aire de stockage se pose sur un tapis comme le canon (`confort.js` § 5, liste `SUR`) ; en traçant un tapis, deux guides partent du début (en arrière, vers une sortie) et du bout (en avant, vers une entrée) et passent au vert quand ils tombent en face (`lignesTapis`) ; passage : le pont du modèle Blender était tourné d'un quart de tour par rapport à la voie du dessus de la simulation (les ressources du dessous traversaient le tablier), modèle tourné et hauteur des objets calée sur le tablier Blender (`beltItemPos`). Mesure : 22 à 26 images/s en Haute avec l'usine du tuto.

**Retours du 14/12 (4)** : ombre des barges au fond de l'eau (la mer est transparente : les barges ne portent plus d'ombre) ; minerais (fer, cuivre, charbon, calcaire) dans une **caissette jaune** sur les tapis (`objets.py`, `_caisse`) ; les minerais tournaient d'une case à l'autre (angle tiré par case, retiré) ; la foreuse avait encore ses minerais sur le tapis de sortie : son modèle n'avait pas été refait après `CHARGES = False` (`semifutur.py`), **les 49 modèles de la maquette 17 ont été refaits** depuis leurs scripts pour qu'aucun ne soit en retard sur le code.

**Lot de performances (14/12)** :
- **Mesure intégrée** : F9, ou un clic sur le compteur d'images, affiche par image la simulation, la préparation du rendu, l'attente estimée de la carte graphique, les dessins, les triangles, et le nombre de bâtiments, tapis et objets (`confort.js` § 8).
- **Anticrénelage** coupé en Basse (au chargement de la page : le moteur de rendu ne peut pas le changer en route).
- **Ombres** : plus d'ombre pour les objets sur les tapis, les rochers, les buissons et souches, les rebords, pieds et bandes des tapis ; arbres lointains sans ombre en Basse ; carte des ombres refaite une image sur 4 / 6 / 12 (Haute / Moyenne / Basse) quand rien ne bouge.
- **Tapis allégés au loin** : au-delà de 45 / 32 / 20 cases du centre de la vue, le châssis écrit en code (40 à 120 triangles au lieu de 590) ; les tapis sont redessinés quand la vue change de zone de 8 cases.
- **Animations** : les machines hors de l'écran ne sont plus animées, celles au-delà de 55 / 40 / 25 cases une image sur quatre (avec le temps cumulé).
- **Objets sur les tapis** : seulement ceux à l'écran ; au-delà de 45 / 32 / 20 cases, un petit cube de la couleur de la ressource.
- ~~Reste à faire~~ (voir le lot du 15/12) : version simple des bâtiments au loin, sol plus léger, résolution automatique.

**Retours du 15/12** (« les performances n'ont pas beaucoup été améliorées ») :
- **Caissettes plus rapides que le tapis** : une marchandise entrée sur une case pendant un pas avançait une seconde fois dans le même pas quand cette case était traitée après (≈ +10 % à vitesse normale, plus en accéléré) ; elle n'avance plus si elle vient d'entrer (`sim.js`, `!b.moved`). La bande n'a plus ses fines rayures (8 par case, qui défilaient presque au rythme des images et semblaient figées) : grain de caoutchouc et chevron plus franc.
- **Caissettes de minerai** encore agrandies (×1,65 au lieu de ×1,35).
- **Appels de dessin** (mesurés : 806 en vue d'ensemble, l'essentiel du coût) : arbres simples en un seul maillage (tronc teinté par couleur de sommet + trois cônes) et quartiers de 64 cases (564 maillages → 100 puis ≈ 40) ; matériaux de simple couleur mis en commun entre les modèles et matériaux du corps ramenés à deux familles par modèle (métal, mat), pour que la fusion des bâtiments par zone en fasse moins de morceaux ; zones de fusion des bâtiments de 64 cases au lieu de 32 ; les « lum… » ne sont plus copiés par bâtiment. Vue d'ensemble 806 → 514 appels, vue de jeu 255 → 208.
- **Triangles** : sol découpé en pièces de 64 unités et rochers en quartiers de 48 cases, chacun avec sa sphère englobante (ils étaient dessinés en entier même hors de l'écran) ; tapis simples au-delà de 30 / 22 / 14 cases. Vue de jeu (distance 60) 1,42 → 1,02 million de triangles.
- Erreur corrigée : un commentaire `//` ajouté le 14/12 masquait la fin de la ligne de `B3DM.batiment` (les trappes du jeu se dessinaient par-dessus les bouches des modèles).
- **Mesures F9 de l'utilisateur** (15/12, Haute, 6 vues) : simulation 0,2 ms, préparation de l'image 3 ms, attente de la carte graphique 26 à 63 ms ; les images/s suivent les triangles (0,8 M → 34 i/s, 1,1 M → 30, 1,6 M → 21, 2,2 M → 15 au-dessus de la forêt), pas le nombre de dessins (100 à 390). D'où : arbres Blender détaillés jusqu'à 22 / 16 / 11 cases au lieu de 40 / 26 / 14 (vue de forêt : 636 000 → 331 000 triangles, sans compter les ombres) ; **résolution automatique** (sous 28 i/s, la finesse baisse par pas de 0,1 jusqu'aux deux tiers ; au-dessus de 45 i/s, elle remonte ; ligne « résolution » dans F9) ; plaques et cailloux des gisements avec leur propre sphère englobante (ils étaient rangés sur le coin (0,0) de la carte).
- **Modèles allégés** (15/12, question « est-ce que ce sont les modèles 3D ? ») : les bâtiments pèsent peu (≈ 50 000 triangles pour 27) ; ce sont les modèles répétés en masse. Arbres : moins de rameaux par étage, étages et troncs à 6 pans, bouleau à 8 touffes (pin 1 354 → 678, pin2 1 208 → 616, sapin 916 → 432, bouleau 1 568 → 792) ; tapis sans bande, tasseaux, rouleaux ni chanfreins, cachés sous la bande du jeu (droit 592 → 84, virage 652 → 204). Aspect quasi identique ; vue de forêt 889 000 → 717 000 triangles, vue d'usine 574 000 → 430 000 (sans le reste du lot du jour).
- Avis sur les kits de Kenney (Conveyor Kit, Factory Kit, CC0) : peu de gain de fluidité à attendre (nos bâtiments ne sont pas le problème ; le sol, les arbres et la résolution restent), au prix d'une nouvelle direction artistique et de tout le travail sur les bouches, animations et trappes ; utiles plutôt comme source de modèles en plus (trains…) s'ils s'accordent au style.
- **Carte graphique dans F9** (15/12) : le PC de l'utilisateur est un portable i9-13950HX (donc avec une carte NVIDIA dédiée en plus de la puce Intel) ; F9 affiche la carte réellement utilisée par le navigateur et prévient si c'est une puce intégrée.
- **Résultat** (15/12) : Chrome utilisait la puce Intel ; forcé sur la RTX 2000 Ada (Paramètres Windows → Affichage → Graphiques → Hautes performances) : **60 images/s** (plafond de l'écran) en Haute sur l'usine du tutoriel, carte graphique ≈ 13 ms par image, 1,3 à 1,4 M de triangles. Leçon : sur un portable à deux puces, regarder la ligne « carte » de F9 avant de chercher plus loin.
- Reste possible : version simple des bâtiments au loin, ombres des arbres détaillés faites avec la version simple, ombres figées du décor, sol plus léger.

### Plan A mis à jour (15/12)
Même lien que la maquette 19, onglet A : **plus de pierre** (ses gisements deviennent charbon et cuivre) ; **l'île au large** à l'est du cap (terres rares, gros nid) reliée par trois **tours longue portée** (site, relais sur un îlot, île) ; **stockage des déchets** dans la montagne du nord, entre les deux cols ; **collines à aplanir** (hachures : le plateau, l'arrière du site, deux buttes) ; bouton **Vents** : vent d'ouest dominant, fort sur les côtes, les crêtes et le plateau, faible dans les creux et à l'abri des forêts (éolienne de × 0,4 à × 2 selon la case). Carte 660 × 320 avec l'île. À valider avant de programmer la carte.
Audit des docs le même jour : encadré des idées abandonnées en haut de ce fichier (habitants, bonheur, poisson, Refuge, hiver, port…), notes « dépassé » sur les anciennes sections ; IDEES.md, la revue des modèles et CLAUDE.md alignés. Le code des maquettes (`m8/`) garde encore des restes (pêcherie, village, saisons) que les modules suivants recouvrent : le vrai jeu repartira propre.

### Maquette 20 : l'île entière (15/12)
Plan A validé (« ça me va ») et programmé : [maquette 20](https://claude.ai/artifact/9UuRMoWoJptnwiztsmiQo6) (`maquettes/avant-l-hiver-20.html`, `node outils/avant-l-hiver/fabriquer-20.js`) ; la 17 reste sur l'ancienne carte.
- `m8/ile.js` (chargé avant `sim.js`, `window.ILE`) : grille de **660 × 320** cases (3 fois la 17), forme de l'île reprise du bruit de la maquette 19 ; distance à la côte par chanfrein ; montagnes du nord en gradins, deux cols jusqu'à la côte nord ; collines bosselées (terrain en pente, fiche « à aplanir ») ; cale droite au sud du départ ; l'île au large et l'îlot relais ; site de lancement cherché au plus à l'est du cap.
- Gisements du jeu (fer, charbon, cuivre, calcaire) aux places du plan, **plus un calcaire près du site** (452, 214) pour qu'une seconde base y fasse le béton. Les gisements des paliers suivants (sable siliceux, uranium, terres rares, pétrole au large) sont peints au sol avec une fiche au survol, pas encore exploitables ; les arbres de montagne s'écartent de l'uranium.
- **Vent par case** : l'éolienne rend de × 0,4 (abri) à × 2 (crête) selon sa case (`ventIci`, `windKW(b)`), affiché à la pose (« Vent ici ») et dans sa fiche ; carte des vents (bleu → orange) posée sur le terrain quand on tient l'outil Éolienne.
- Hangar conseillé, débarquements (plages au sud) et caméra recalés sur le départ ; les deux boutons de lancement (usine du tutoriel, grande usine) marchent.
- Pas encore : nids, tours longue portée, stockage des déchets, outil Aplanir (paliers suivants). **À revoir** : l'étape 9 du tutoriel (le site est à ~290 cases du départ ; le « deuxième hangar à mi-chemin » ne suffit plus).

### Retours sur la maquette 20 (15/12)
Fluidité jugée bonne (50 à 60 images/s avec la grande usine). Retours faits :
- **Câbles** : les fils ne vont plus que d'un poteau à l'autre ; une éolienne ou une centrale reçoit un seul câble bas, venu de son poteau le plus proche (avant, chaque liaison logique faisait un fil, et les éoliennes voisines se reliaient par le haut du mât).
- **Île au large** plus grande (104 × 76 cases) et plus loin (environ 115 cases de mer) ; la carte passe à **780 × 320** cases.
- **Hangar** : rayon des drones de 44 à **64 cases**. **Grande usine** : un hangar de plus près de tout bâtiment hors de portée, pas de poteaux à travers l'île (une éolienne sur place si le réseau est à plus de 40 cases).
- **Canon** : sa portée (cercle rouge) suit le curseur pendant la pose, avec celles des canons déjà là ; aussi au survol ou à la sélection d'un canon.
- **Robots** : les pattes du modèle Blender suivent le chemin parcouru (plus de glissade), vitesse de 4,4 à 3,4 cases/s. Ils ont maintenant une **mission** : faire tomber la signature à la moitié de celle du début de l'attaque (`SABK.but`) en cassant éoliennes et centrales ; ensuite ils retournent à la barge (« en repli » dans le bandeau).
- **Base de chasseurs** (`m8/chasse.js`, touche Y, catégorie Défense, `window.CHASSE`) : première défense mobile, deux petits chasseurs à soufflantes. On la nourrit par tapis d'**obus** (1 obus = 3 tirs) et de **charbon** (carburant, 1 charbon = 20 s de vol) ; un chasseur emporte 6 tirs et 40 s. Ils décollent quand un robot entre dans le rayon de patrouille (55 cases), tournent autour en tirant (60 % de chances de toucher, 1 dégât, un robot a 4 PV), rentrent quand ils n'ont plus de munitions ou juste assez de carburant pour revenir. Peu puissants exprès ; modèle écrit en code (pas encore dans Blender).
- **Filtre Vents** (touche U) à côté de Débits, Énergie et Bilan : la carte des vents sur tout le terrain.
- Barres de défilement de la fiche, du bilan et des fenêtres fines et aux couleurs de l'interface.

### Retours sur la maquette 20, deuxième tour (15/12)
- **Câbles** : entre poteaux, seulement un arbre de longueur minimale (chaque poteau à ses voisins) ; avant, le fil allait du premier au troisième poteau en passant à côté du deuxième.
- **Base de chasseurs et chasseur refaits dans Blender** (`semifutur.basechasseurs`, `semifutur.chasseur`) : base de **7 × 7** (bloc bas orange à l'arrière avec deux bouches côté -x, obus et charbon, portes face aux aires, tour de contrôle à radar tournant, cuves et râtelier d'obus sur le toit ; deux aires rondes à l'avant, H peint, cercle lumineux, balisage) ; chasseur à fuselage effilé, verrière, ailes en flèche percées de deux soufflantes qui tournent, dérives orange. Le modèle écrit en code reste pour la touche M.
- **Rayon de patrouille** porté à **70 cases** et affiché (cercle bleu ciel) quand on tient l'outil, au survol ou à la sélection d'une base.

### Munitions et vol des chasseurs (15/12)
- **« Obus » renommés « munitions »** partout à l'écran (la clé interne reste `obus`) ; sur les tapis, elles voyagent dans la **caissette jaune** des minerais (`objets.r_obus` : 8 cartouches debout, laiton et cuivre, bande graphite ; 632 triangles).
- **Vol des chasseurs refait** (`chVol`) : vraie vitesse (19 cases/s) et virages limités (ils tracent des courbes, s'inclinent, cabrent ou piquent) ; **passes de mitraillage** : approche en piqué à 3,5 de haut, rafale de 4 balles traçantes quand la cible est dans le nez (1 munition = 1 rafale), dégagement en montée, demi-tour, nouvelle passe ; **atterrissage rapide** (le bug : la descente était multipliée deux fois par le pas de temps) : retour à pleine vitesse, freinage à 7 cases, stationnaire au-dessus de l'aire et descente franche en 2 à 3 s.

### Stockage, câbles de la grande usine, inclinaison (15/12)
- Un stockage qui ne contient qu'une ressource montre son icône sur l'écran noir du toit (plan éclairé, bord cyan, texture mise en cache par ressource).
- Grande usine sans câbles : les poteaux dont le modèle Blender n'était pas encore là donnaient une boîte vide, donc des coordonnées NaN qui faisaient disparaître tous les fils ; repli sur la hauteur du poteau codé.
- Chasseurs : l'aile tournée vers le centre du virage s'abaisse (signe corrigé).
- Centrale : 1 charbon pour 10 s à pleine charge (6 / min), moins si le réseau ne demande pas tout ; une foreuse (30 / min) en nourrit 5 à pleine charge, 3 l'hiver (×0,6).

### Plus d'hiver, chasseur refait, fer gris bleuté (16/12)
- L'hiver ne change plus aucun chiffre (option 1, après l'audit) : les foreuses et scieries ne tournent plus à 60 %, les tapis à 85 %, les bateaux deux fois moins vite. C'était un reste du concept du Refuge, sans aucun message. Les saisons du calendrier et la neige restent pour le décor.
- Chasseur refait dans Blender : fuselage effilé, ailes en flèche (nouvelle aide `plaque` dans `semifutur.py`), deux dérives, entrées d'air, soufflantes de décollage vertical dans les ailes.
- Câbles : le point d'attache se lit sur le modèle même quand le poteau est caché au loin. Avant, la grande usine gardait des fils de repli (4,3 de haut, ±0,62), à côté des isolateurs. Un poteau sans modèle chargé relance le tracé chaque seconde.
- Fer en gris bleuté, partout : icône, sol minéralisé, minerai des caissettes et des modèles, mini-carte, vue plan. La couleur rouille se confondait avec le cuivre.

### Retours de parties du 16/12, lot 1 : les bugs
- Câbles : points d'attache calculés sur la géométrie connue du poteau Blender (isolateurs à 4,12 de haut et ±0,42, tournés avec le poteau), plus lus dans la scène (faux tant que le modèle n'était pas chargé ou qu'il était caché).
- Chasseurs : le tangage n'était jamais appliqué (instruction collée derrière un commentaire `//`) ; flottement et tangage s'estompent près du sol, plus de petit recul au contact de la piste.
- Arbres abattus : l'« ombre » était le sol de forêt peint en vert sombre dans la texture du terrain ; `paintBase` repeint maintenant un rectangle autour de chaque case coupée.
- Fusée : la caméra la suivait pendant 13 s (fusée figée à l'écran, puis disparition) ; elle s'arrête maintenant à 34 de haut et la fusée bascule doucement et sort de l'image par le haut.
- Mini-carte : canevas aux proportions de la carte (400 × 164) et dessin mis à l'échelle ; avant, l'échelle 1 ne montrait que le coin ouest.

### Retours de parties du 16/12, lot 2 : le rendu
- Pont : des passages à la suite dans le même sens forment un seul pont (`_/--\_` au lieu de `_/-\/-\_`) : modèles Blender `passage-debut`, `passage-milieu`, `passage-fin` (tablier à 0,5 au-dessus des tapis, pieds jusqu'au tablier) ; `crossSeg` (sim.js) choisit le morceau, les objets suivent le même profil, le passage change de modèle quand un voisin rejoint ou quitte le pont.
- Niveaux de détail des arbres : le lointain est le même arbre simplifié dans Blender (modificateur Decimate, environ 60 % des triangles), plus des cônes pleins, et n'est plus assombri ; rayons élargis selon la qualité (détail 55 / 35 / 16 cases ; en Haute, toute la forêt en modèles Blender, sans les vieux arbres en cônes ; 170 cases en Moyenne). Tapis détaillés à 85 / 50 / 20 cases, objets sur les tapis à 95 / 60 / 30.
- Cheminées (fonderie, fonderie II, cimenterie, centrale) : sommet à grille (fond sombre, lèvre, barreaux croisés ; aide `grilleCh`) au lieu d'un dessus plein.

### Icônes des ressources : maquette 21 (16/12)
- Retour : « on ne voit pas assez la différence entre une plaque, un lingot ou du béton » ; [maquette des icônes](https://claude.ai/artifact/9GFJB5NtRXPwM7uoBX9Lsr) (`maquettes/avant-l-hiver-icones.html`, fabriquée par `outils/avant-l-hiver/maquette-icones/fabriquer.js`) : actuel, **A** photo du modèle 3D (rendue dans le jeu), **B** pictogrammes 2D en relief, **C** pastille de la couleur de la famille avec nom court ; à choisir.

### Icônes des ressources : photos des modèles 3D (16/12)
Choix de l'utilisateur après la [maquette des icônes](https://claude.ai/artifact/9GFJB5NtRXPwM7uoBX9Lsr) : la **photo du modèle 3D** partout (toits des stockages, prix des menus, recettes). Au chargement, `modeles3d.js` photographie chaque ressource une seule fois (rendu 128 px, même lumière que la vitrine) et `iconRes` dessine la photo ; l'ancien dessin 2D reste en secours sans les modèles. Les **minerais sont photographiés sans leur caissette**, en tas (`i-fer`, `i-cuivre`, `i-charbon`, `i-calcaire` dans `objets.py`), pour qu'on les distingue par la couleur et la forme même en petit. Si c'est encore difficile dans les recettes : pictogrammes B à la place.

### Barre du haut allégée et menu Échap (16/12)
Retour de l'utilisateur : plus d'année, de saisons ni de navire de la Couronne dans la barre du haut ; le panneau du milieu ne montre que l'objectif du site de lancement quand il existe. **Échap** quand rien n'est en cours (ni outil, ni sélection) ouvre un menu qui met le jeu en pause (`m8/menu.js`, bouton « Menu » en haut à droite) : onglet **Paramètres** (son activé ou coupé, qualité Haute · Moyenne · Basse, compteur d'images par seconde à afficher ou non, gardés dans `localStorage` : `ah.son`, `ah.qualite`, `ah.ips`) et onglet **Touches** (général, caméra, construction, puis les pièces du menu de construction et leur touche, lues dans `CATS` et `TOOLS`). Échap ou un clic à côté referme le menu ; le bouton Son et le bouton de qualité ont quitté la barre des vitesses.

### Bandeau noir du haut et panneau des hangars (16/12)
Retour de l'utilisateur (captures façon *Captain of Industry*) : une **bande noire** sur toute la largeur en haut (`m8/bandeau.js`, l'ancien en-tête est caché). À gauche, les **ressources de la fusée** (étape, pastilles, bouton Lancer) ; au centre, la **progression de la recherche** (en attendant l'arbre : la portion ouverte par les satellites) ; à droite, l'état en icônes (électricité, drones, chantiers, signature, radar, satellites), les vues (débits, énergie, vents, bilan, plan), les **recettes débloquées**, les vitesses et le **menu**. À droite sous la bande, le **panneau des hangars**, repliable (`ah.hangars`) : chaque ressource avec sa photo, une mini-courbe en bâtons (12 relevés, un toutes les 4 s ; vert si le stock monte, rouge s'il baisse) et la quantité. La fiche d'un bâtiment s'ouvre à gauche du panneau.

### Retours du 16/12 (soir), lot A : corrections
- **Aire de stockage (et canon) posée sur un tapis** : pour un tapis vers le sud ou l'ouest, l'empreinte se décalait d'une case et les trappes manquaient le tapis ; l'empreinte est maintenant calée sur la ligne du tapis survolé (`confort.js` § 5), vérifié dans les quatre sens.
- **Étiquettes de production** seulement au-dessus des bâtiments qui produisent ou consomment (plus rien sur la base de chasseurs, le site, le passage…) ; la boîte s'élargit au texte (« 26 / 30 par min » débordait).
- **Passage** : la bande qui défile, avec ses chevrons, posée sur le tablier du pont Blender.
- **Bandeau et panneau des hangars** : pas d'infobulle du terrain quand la souris est dessus.
- **Vue plan** : textes écrits à l'échelle de l'écran en pixels entiers (nets), cachés quand ils seraient illisibles ; dézoom jusqu'à voir l'île entière (zoom mini 0,06 au lieu de 0,4).

### Retours du 16/12 (soir), lot B : confort
- **Favoris** (`m8/raccourcis.js`) : colonne en bas à gauche, 8 places gardées (`ah.fav`) ; clic droit sur une pièce du menu de construction pour l'ajouter ou la retirer, clic pour la prendre, clic droit sur le favori pour l'enlever.
- **Recherche par nom** juste dessous (Ctrl+F) : sans tenir compte des accents, flèches et Entrée ; les touches tapées ne déclenchent pas les raccourcis du jeu.
- **Annuler / refaire** (Ctrl+Z, Ctrl+Y ou Ctrl+Maj+Z, 60 gestes) : un geste = tout ce qui se pose ou se démolit entre l'appui et le relâché (tracé de tapis, zone démolie, pivotement…), suivi dès `sim.js` (`GESTE`) parce que d'autres écouteurs arrêtent l'événement. Annuler une pose rend le prix (plan annulé, ou bâtiment démoli s'il est bâti) ; annuler une démolition repose un plan au même endroit, même sens, même recette.
- **Menu Échap** : réglage du **volume** (gain général branché à la place de la sortie du contexte audio, `ah.vol`) et **Recommencer la partie** (confirmation en deux clics) ; liste des touches complétée.

### Retours du 16/12 (soir), lot C : sauvegarde et amélioration sur place
- **Sauvegarde** (`m8/sauvegarde.js`, `localStorage` `ah.partie.20` / `.17`) : automatique toutes les 30 s (hors pause), en quittant la page ou en changeant d'onglet ; stocks, bâtiments (sens, recette, contenu, inventaire), plans en attente, arbres marqués, terrain modifié (différence avec la carte de départ : arbres abattus), fusée, signature, temps, tutoriel. Pas gardés : objets sur les tapis, drones en vol, attaque en cours. La première fenêtre propose **Continuer la partie** (date, nombre de bâtiments) ; **Recommencer la partie** efface la sauvegarde. Rien n'est sauvé avant le premier hangar.
- **Améliorer sur place** : bouton dans la fiche d'un bâtiment qui a un niveau supérieur (table `UPG`, aujourd'hui assembleuse I → II) : on paie la différence, un plan du niveau II remplace le I au même endroit et dans le même sens (annulable par Ctrl+Z) ; s'il n'y a pas la place, le I est remis.

### Retours du 16/12 (nuit), lot E
- **Menu qui sautait** : à chaque catégorie, le bouton « copier / coller » de la vue plan s'affichait un instant et la largeur changeait ; menu à largeur fixe (600 px), copier / coller caché d'emblée hors de la vue plan.
- **Démolition revue** : glisser (sans Maj) trace une zone ; tout ce qui sera démoli s'allume en rouge (3D et plan), un compteur suit le curseur, la barre du filtre compte chaque sorte (Tout · Tapis · Poteaux · Machines), **F** change de filtre, **clic droit** ou **Échap** abandonne la zone ; un simple clic démolit une pièce (ou annule un plan) au relâcher.
- **Éoliennes** : toutes face au même vent, quelle que soit la rotation de pose (celles de la grande usine étaient posées sens 0).
- **Caissettes** : devant un séparateur ou un fusionneur occupé, la caissette qui attend s'arrête avant la boîte au lieu d'y entrer à moitié (toutes les ressources : même caisse).
- **Amélioration sur place** limitée aux bâtiments de même empreinte, mêmes trappes et mêmes recettes : l'assembleuse I → II est retirée (c'est un autre bâtiment) ; candidats à venir : foreuse II, stockage II.
- **Grande usine** : le plan est orthogonal (la vue tournée de 45° le fait paraître en biais) ; à revoir selon ce qui gêne.
- **Idées retirées** (16/12) : emplacements aimantés, couverture électrique au survol, calculateur de ratios, alerte de réserve.

### Décisions du 16/12 (nuit) et feuille de route du lot D
Validé par l'utilisateur :
- **Recherche** : le laboratoire consomme des **paquets de recherche** fabriqués par l'usine (I : fer et cuivre ; II : béton et pièces assemblées ; III : terres rares de l'île du large), en quantités croissantes par technologie (recettes et quantités à régler plus tard). **Laboratoires empilables** façon Dyson Sphere Program (un tapis nourrit la pile) ; des améliorations pourront augmenter la hauteur de pile.
- **Tutoriel** refait par étapes ; le menu ne montre que les bâtiments débloqués (cachés, pas grisés), chaque nouveau arrive avec une annonce.
- **Drones** : hangar II (même empreinte et mêmes trappes, plus haut, baies d'où sortent les drones : amélioration sur place), drones de transport entre les tours logistiques (le ciel vit en permanence), drones au repos qui tournent au-dessus du hangar (feux, traînée, bruit).
- **Eau de la centrale à charbon** : **conduites** (nouvel outil tracé comme les tapis, pompe au bord de l'eau) : prêtes pour la pétrochimie. Générateur à bois : modèle à faire.
- **Panneaux solaires** : un **champ** tracé en glissant (panneaux 2 × 2, allées et poteaux compris, une seule centrale dans les fiches) ; à réévaluer à l'équilibrage (garder ou déplacer le déblocage).
- **Équilibrage** : tapis Mark I 90 / min (II 180, III 360), recettes en multiples de 15 / 30 ; éolienne 5 kW avec sillage ; consommation qui monte avec le niveau ; chaque palier demande une nouvelle source (vent → bois → charbon + eau → solaire → île du large) ; l'énergie attire les pillards ; accumulateurs plus tard ; repère : 10 à 20 % de marge à chaque étape de la fusée.

Lots : **D1** équilibrage de base (fait le 16/12 : tapis à 90 / min, éolienne 8 → 5 kW, sillage −20 % par voisine à moins de 8 cases, plancher 40 %, affiché dans la fiche ; la grande usine tourne à 75 %, l'usine du tutoriel est juste à l'équilibre) ; **D2** recherche (paquets, laboratoires empilables, arbre ; fait le 17/12) ; **D3** tutoriel et menu des seuls bâtiments débloqués (fait le 17/12) ; **D4** drones (hangar II dans Blender, drones au repos, transport ; fait le 17/12) ; **D5** énergie (générateur à bois, pompe et conduites, centrale à eau, champs solaires, tapis II et III ; fait le 17/12).

### Lot D2 : la recherche à paquets (17/12)
Fichier `m8/recherche.js` (chargé après `chasse.js`, ou `gisements.js` pour la 17, avant `ui.js`).
- **Paquets** : I à l'assembleuse I (2 lingots de fer → 1 paquet, 15 / min) ; II à l'assembleuse II, qui a maintenant une recette au choix dans sa fiche (moteur, ou 1 plaque + 2 béton → 1 paquet II, 10 / min). Caisses rouges et bleues sur les tapis, icônes marquées I et II. Le III (terres rares) viendra avec l'île du large.
- **Laboratoire** (4 × 4, une trappe d'entrée, béton 8 + lingots 6, 4 kW par étage, touche O, catégorie Usines) : 10 paquets / min par étage, réserve de 12 paquets de chaque sorte par étage. **On l'empile** en posant un laboratoire dessus (3 étages au départ, 5 puis 8 avec la recherche) ; démolir rend le prix de chaque étage. Modèle écrit en code (socle, un module vitré par étage, coupole qui tourne quand il cherche) : modèle Blender à faire.
- **Arbre** (clic sur « Recherche » dans le bandeau noir) : quatre colonnes, une par portion (dès le départ, puis une de plus à chaque satellite). Clic : lancer, ou mettre en file (de nouveau : retirer). Le bandeau montre la recherche en cours et son pourcentage.
  - Dès le départ : Le cuivre (20 P-I : le cuivre n'était plus débloqué depuis la fin des livraisons), Drones rapides (30), Assembleuse II (40, après le cuivre : elle était libre au départ), Laboratoires à 5 étages (40 + 10 P-II).
  - Après l'observation : hangars à longue portée (+25 %), canons rayés (+30 %), éoliennes profilées (sillage 10 %), laboratoires à 8 étages.
  - Ensuite (affichées « à venir », lot D5) : centrale à bois, pompe et conduites, centrale à charbon à vapeur, tapis Mark II, champs solaires, paquet III.
- Sauvegarde : recherches faites, en cours, file et étages ; les effets sont rejoués au chargement. La grande usine (essai) compte le cuivre comme cherché.
- Quantités provisoires, à régler à l'équilibrage.

### Lot D3 : le tutoriel et le menu des pièces débloquées (17/12)
- **Menu** (`m8/deblocage.js`, chargé après `recherche.js`) : le menu de construction ne montre que les pièces débloquées ; cachées, pas grisées, et une catégorie sans pièce visible disparaît. Pendant le tutoriel, chaque étape ouvre ses pièces (champ `ouvre` des étapes, cumulé ; `'*'` = tout) ; une pièce verrouillée par la recherche apparaît dès la fin de sa recherche, même pendant le tutoriel. Tutoriel passé ou fini : tout est ouvert (sans annonce).
- **Annonce** : message « Nouveau dans le menu : Foreuse (Extraction)… » (au-delà de 4 : « le menu s'agrandit : N nouvelles pièces »), pastille « nouveau » sur la pièce et point jaune sur sa catégorie, jusqu'à ce qu'on survole ou prenne la pièce. Une pièce cachée ne se prend pas au clavier, à la pipette ni par un favori ; la recherche par nom (Ctrl+F) ne la propose pas. Au chargement d'une sauvegarde, le menu se recale sans annonce.
- **Tutoriel refait** (étapes de `fusee.js`, avec un `id`) : 1 le hangar (seul le hangar au menu), 2 le bois (forestière, tapis), 3 le vent (éolienne, poteau), 4 le fer (foreuse, fonderie ; fusionneur, séparateur, passage), 5 le béton (cimenterie, aire de stockage), 6 le vrai courant (centrale), **7 la recherche** (nouvelle : assembleuse I réglée sur le paquet I, séparateur sur le tapis des lingots, laboratoire, lancer « Le cuivre » dans le bandeau, qui clignote ; finie quand le cuivre est cherché), 8 le radar (canon, base de chasseurs ; deuxième assembleuse I pour les obus), 9 le débarquement, 10 le site de lancement (le menu est alors complet), 11 le lancement, l'orbite et la grosse attaque, la suite.
- **Site loin** (à revoir depuis la carte de l'île) : la balise propose une **chaîne de hangars** vers le site, chacun à 36 cases du hangar le plus proche du site ; le texte explique la chaîne puis le long tapis ou la petite usine près du site, en attendant les tours logistiques (D4).
- Textes : plus de « maquette 14 », de Refuge ni de calendrier ; l'orbite ouvre vraiment une portion de l'arbre. Le bouton « Usine du tutoriel déjà bâtie » reprend à l'étape du radar.

### Lot D4 : les drones (17/12)
Fichier `m8/drones.js` (chargé après `deblocage.js`, avant `ui.js`), modèles Blender `hangar2` et `tourlog` (`blender/semifutur.py`).
- **Drones au repos** : un drone de construction posé depuis 8 à 22 s décolle et tourne au-dessus de son hangar (rayon 5 à 9 cases, 8,5 à 11,5 de haut, 18 à 40 s), avec une traînée bleue, puis revient se poser ; dès qu'un plan l'attend, il part de là où il est. Pas de ronde pendant une attaque. Un léger bourdonnement suit le nombre de drones en vol près de la caméra.
- **Hangar II** (recherche « Hangar II », 40 P-I, après les drones rapides) : bouton dans la fiche d'un hangar (béton 20, lingots 20, plaques 8), amélioration sur place (`b.niv = 2`, même bâtiment, mêmes trappes) : plus haut, second bandeau, quatre aires sur le toit, deux baies éclairées sur les flancs avec un balcon où se pose un drone ; **6 drones**. Le modèle est refait quand le niveau change (`r3d.js`).
- **Tours logistiques** (recherche « Tours logistiques », 30 P-I, après le cuivre ; touche Y, catégorie Logistique ; 5 × 5, béton 12, lingots 10, plaques 6, 3 kW) : une ressource par tour, en **offre** (trois entrées : arrière et côtés ; garde jusqu'à 200) ou en **demande** (sortie devant). Chaque tour a 2 vaisseaux (le drone, avec une caisse de la couleur de la ressource et une traînée orange) ; ceux d'une tour en demande alimentée vont chercher 20 par voyage dans la tour en offre la mieux garnie, partout sur l'île, à 17 cases / s. Changer de mode ou de ressource rend le contenu au stock des hangars ; démolir aussi. Icône de la ressource au-dessus de la tour (cadre vert : offre, orange : demande).
- Sauvegarde : niveau des hangars, mode des tours (ressource et contenu déjà gardés). Le texte du site de lancement (tutoriel) propose les tours.
- Pas encore : vaisseaux visés par les pillards (DCA le long des routes), tour longue portée vers l'île du large, plusieurs ressources par tour.
- **Règle des modèles (17/12, utilisateur)** : même avec l'aspect un peu futuriste, le joueur doit **comprendre ce qu'est un bâtiment et à quoi il sert** ; chaque tuyau relie deux choses visibles, pas de pièce mystérieuse ; simplifier plutôt que surcharger. L'utilisateur peut fournir dessins ou images de référence.
- **Flux « planche de vues » (17/12, essai sur la fonderie)** : `blender/planche.py` rend un modèle existant en 6 vues (face, côtés, dos, dessus, 3/4) et `planche-assembler.py` en fait une planche ; l'utilisateur la donne à Nano Banana avec une consigne qui garde l'empreinte, les bouches de tapis et la palette ; je remodèle d'après l'image rendue. Fonderie I refaite ainsi : four en saillie (fente, hublot, tambour qui rougeoie) entre deux piliers, conduites du toit vers un échangeur derrière, cheminée graphite à fentes chaudes, ventilateur. À juger. **Essai du relief cuit (17/12)** : `finir(..., relief=True)` cuit les pièces `det*` (rivets, dalles du socle) et des arêtes arrondies (nœud Bevel) dans une normal map `<nom>-n.jpg` (1024), et l'usure des arêtes dans une carte de rugosité `<nom>-r.jpg` (512) ; le jeu et la vitrine les chargent si elles existent (bouton Relief de la vitrine pour comparer). Coût : rien en triangles, environ 330 Ko de téléchargement et environ 7 Mo de mémoire graphique par modèle, fabrication 6 min au lieu de 2 (cuisson en 2048). Bilan : net de près, très discret à la distance de jeu. **Gardé** (décision de l'utilisateur, 17/12) ; **piste d'optimisation** : si le jeu a besoin d'être allégé, retirer le relief (`relief=True` des modèles, ou ne pas charger `-n.jpg` / `-r.jpg`) est un gain facile. **Marquages peints au sol (17/12, fonderie)** : les pièces plates `peint*` (`peinture`, `hachures`, `trait` dans `semifutur.py`) sont cuites dans la texture de couleur (cuisson « selected to active » sur fond magenta, puis fusion) : hachures jaunes et noires le long des tapis et devant le four, liseré jaune autour de l'usine ; rien de plus dans le jeu (ni triangle ni image), et lisible à la distance de jeu. **Foreuse refaite (17/12)** par le même flux : caisson posé sur un châssis ouvert devant (grillages, croix de Saint-André) où la vis sans fin plonge dans une tache de terre et des gravats (vide `Vis`, qui tourne comme `Foret`), caisson fermé derrière avec ventilateurs et réservoirs, tête à vérins, échelle, hachures autour du plateau, relief cuit. **Exploitation forestière refaite (17/12)** : chariot à rouleaux qui amène la grume sous une grande scie à dents (vide `Lame`), planches coupées vers la sortie, bras robot à pince (vide `Grue`, qui pivote) qui apporte la grume suivante, aspirateur à sciure relié au carter, tas de sciure, porte, échelle, ouïes, hachures, relief cuit. **Cimenterie refaite (18/12)** : silos sur pieds à trémie avec échelles à crinoline et garde-corps verts, conduites vers la goulotte d'entrée du four, four tournant à bandages (vide `Rotor`) et hotte de chauffe rougeoyante, rambarde du toit, fenêtres et deux portes (bandeau percé), conduites au dos, hachures aux coins, relief cuit (environ 10 000 triangles). **Assembleuse I refaite (18/12)** : verrière posée à plat sur le toit (montants fins, carreaux ouverts) au-dessus d'un atelier creusé dans la coque (booléen), où quatre bras robots jaunes travaillent une pièce ; la presse descend par une ouverture de la verrière, portique à chapeaux bleus, chariots et câbles, presse hydraulique : vérin bleu fixé sous le pont où la tige coulisse toujours, tête sombre à bande jaune et matrice d'acier qui descend frapper la pièce (vide `Coulisse`), écrans bleus et pupitre en façade, porte (bandeau percé), grande grille et deux climatiseurs au dos, ouïes, hachures aux coins, relief cuit. **Assembleuse II refaite (18/12)** : tambour creusé (booléen cylindrique `_creuser_cyl`) où l'on voit d'en haut un atelier circulaire éclairé, six postes à petits bras bleus autour d'un plateau, sous la tourelle à trois bras qui tourne (vide `Tete`) ; colonnes cerclées reliées au tambour et au toit, climatiseur à deux ventilateurs, conduites et boîtier sur le toit, porte (bandeau percé), écrans, échelle, grilles, hachures aux coins, relief cuit. **Éolienne refaite (18/12)** : mât à tronçons, bague sombre et collerette, porte à marches et chemin de câbles au dos ; nacelle à grilles, trappe, anémomètre à coupelles et feu rouge ; moyeu cerclé, pales à manchette sombre et bout sarcelle (pièces accrochées au vide `Rotor`) ; transformateur à ailettes et trois isolateurs, relié au mât par une conduite au sol ; cercle de hachures autour de la fondation, relief cuit. **Centrale à bois refaite (18/12)** : le bois entre à gauche dans une trémie qui nourrit la chaudière couchée ; porte du foyer rougeoyante à barreaux et bûches devant ; vapeur de la turbine (carter rond) à l'alternateur, câble par une armoire du toit jusqu'au transformateur posé au sol (ailettes, isolateurs) ; carneau vers la cheminée (échelle, bague sombre) ; portes en façade et à droite (bandeau percé), écran, cendrier, râtelier de bûches, grilles, hachures aux coins, relief cuit. **Centrale à vapeur refaite (18/12)** : charbon par la bouche de gauche jusqu'à la trémie garnie du toit (cadre orange, rambarde, échelle à crinoline), fentes du foyer à barreaux, grilles, porte et écrans ; carneau coudé vers la cheminée (échelle à crinoline, bague sombre) ; deux tuyaux de vapeur calorifugés de la chaufferie à la salle des turbines (fenêtres éclairées, rideau métallique, aérateurs, armoires, transformateur à isolateurs) ; l'eau en bleu suit son chemin : arrivée en bord d'emprise → cuve de traitement → condenseur à deux ventilateurs (fumée blanche) → retour à la chaufferie ; hachures aux coins, relief cuit. **Pompe à eau refaite (18/12)** d'après la planche de Nano Banana : moteur à ailettes et capot de ventilateur, volute boulonnée, crépine à fentes, vanne et manomètre au refoulement, câble jusqu'à une armoire de commande, rambarde côté mer, hachures et relief (1024 px). **Fonderie II refaite (18/12)** d'après la planche de Nano Banana : élévateur à trémie au coin avant gauche qui verse dans la tour, rigole et chute de métal rougeoyantes jusqu'à un refroidisseur près de la sortie, passerelle à caillebotis autour de la tour avec échelles, dôme nervuré, porte, ouïes, écrans, hachures et relief. **Cargo des tours retouché (18/12)** d'après la planche de Nano Banana (silhouette gardée) : réacteurs bagués à cœur lumineux, conduites, prises d'air sous le nez, liseré sous la vitre, grilles du dos, panneaux et main courante, moyeux et feux des ailerons, pinces du conteneur, relief (1024 px, 6 300 triangles). **Poteau électrique retouché (18/12)** d'après la planche de Nano Banana : dalle de béton, platine à goussets, boîtier de raccordement et câble qui monte aux isolateurs, jambes de force, relief. **Pylône retouché (18/12)** de même : semelle de béton, platine à boulons d'ancrage et goussets, joints de panneaux, trappe de visite, jambes de force sous les consoles, chaînes d'isolateurs plus longues (mêmes points d'accroche), relief. **Entrepôt central retouché (18/12)** d'après la planche de Nano Banana : rideaux métalliques entre les bouches, joints, lampes, fenêtre, échelle et conduite au dos, rambarde, aires vides balisées (drone posé retiré : le jeu le cachait déjà), borne de recharge câblée, climatiseurs, vigie à montants, caisses, hachures, relief ; la planche de vues ne rend plus ce que le jeu cache.
- **Vision de l'utilisateur (17/12)** : modèle de la tour « vraiment pas mal » ; les vaisseaux seront de **petits vaisseaux portant un petit conteneur**, qui viennent **s'accrocher sur les côtés du haut de la tour** (points d'amarrage visibles) au lieu de se poser sur une aire. **Fait le 17/12** d'après ses références (cargos de concept art, *Space Engineers*) : modèle `cargo` (version retenue le 18/12 après une comparaison en 4 étapes dans la vitrine : la 4e, **dessous sombre et aplats jaunes, silhouette qui vole, gros réacteurs**, avec des **ailerons en « )( »** d'après le croquis vu de derrière (barre, grande plaque verticale, deux ailettes qui reviennent vers le vaisseau) ; avant cela, d'après le croquis de l'utilisateur : coque longue à nez en coin et deux antennes, gros bloc arrière dont le haut forme la cabine, ailerons (barre, plaque écartée, deux ailettes qui s'ouvrent), antennes sortant du dessous du nez, détails de coque, réacteur et renfort derrière, montant avant, conteneur entre les deux ; versions précédentes d'après « PM Delivery » : longue coque claire d'un seul tenant à liseré orange, pilotage devant, nez en pointe et petits ailerons, réacteurs derrière, conteneur logé dessous, teinté de la couleur de la ressource et caché à vide) ; la tour a deux bras d'amarrage sous sa plateforme (pince à z = ±1,85) et une petite cabine sur le dessus ; le cargo descend à l'écart du bras, glisse de côté jusqu'à la pince, et repart en glissant vers l'extérieur (`drones.js` : `tPad`, `amarrer`, `partir`). Sans le modèle, l'ancien drone sert encore.

### Lot D5 : l'énergie (17/12)
Fichier `m8/energie.js` (chargé après `drones.js`, avant `ui.js`), modèles Blender `centralebois`, `pompe`, `vapeur`, `panneau` (`blender/semifutur.py`). Le réseau électrique est généralisé (`sim.js`) : une table `PROD` des sources (kW de chacune) et une table `FUEL` des centrales à combustible (ressource brûlée, durée d'une unité, kW, eau) ; tout ce qui regardait « centrale ou éolienne » (cibles des pillards, fiches, étiquettes, plan, fumées) suit ces tables.
- **Recherches** (les « à venir » du lot D2 deviennent vraies) : Centrale à bois (dès le départ, 30 P-I), Pompe et conduites, Centrale à vapeur (après les conduites) et Tapis Mark II (après le premier satellite), Champs solaires et **Tapis Mark III** (nouvelle, après le Mark II) après le deuxième ; le paquet III reste à venir.
- **Centrale à bois** (5 × 5, bois 15 + lingots 8, catégorie Énergie) : brûle 15 bois / min à pleine charge pour 10 kW, sans vent ; trappe arrière ; fumée claire.
- **Pompe à eau** (3 × 3, lingots 8 + plaques 4, 3 kW) : la mer à moins de 4 cases ; elle se tourne seule pour lui tourner le dos (colonne d'aspiration) ; 120 d'eau / min. Il faut déjà du courant pour la démarrer.
- **Conduites** (outil tracé en glissant, un coude au plus, ½ lingot par case, posées tout de suite) : une couche à part, qui passe sous les tapis, les fusionneurs, les passages et les poteaux ; aucun autre bâtiment ne se pose dessus. Un réseau relie les pompes et les centrales qui touchent une de ses cases (un bâtiment touché par deux bouts les réunit) ; l'eau se partage au prorata. Raccords bleus quand l'eau coule. Démolir (X) retire une conduite seule ou toutes celles du rectangle tracé (prix rendu). Prêtes pour la pétrochimie (le pétrole passera par les mêmes conduites).
- **Centrale à vapeur** (7 × 7, béton 30, lingots 20, plaques 10) : charbon (12 / min, trappe arrière) + eau (60 / min) → 60 kW ; une pompe fait tourner deux centrales. Tour de refroidissement avec panache blanc, cheminée.
- **Ancienne centrale au charbon retirée** (18/12, décision de l'utilisateur) : elle ne se construit plus (hors du menu, touche G donnée à la centrale à bois, pipette refusée) ; celles d'une vieille partie restent. La **centrale à bois** est ouverte dès le départ (plus de recherche « Centrale à bois ») et l'**étape 6 du tutoriel** (« Le vrai courant ») la fait poser, nourrie par une deuxième exploitation forestière ; la centrale à vapeur (charbon + eau) vient ensuite par la recherche. L'usine du tutoriel déjà bâtie pose la centrale à bois et sa forestière ; la grande usine d'essai garde ses centrales au charbon.
- **Champs solaires** : on glisse un rectangle (40 × 40 au plus) ; panneaux 2 × 2 en rangées, une allée toutes les deux rangées (un panneau pour 6 cases) ; 1 kW par panneau, de jour comme de nuit ; plaques 2 + fil 3 par panneau. Un seul bâtiment (une fiche, une source du réseau), relié par un poteau à moins de 12 cases de son **bord**. Les drones le bâtissent d'un coup.
- **Tapis Mark II et III** (180 et 360 / min ; ½ lingot ou ½ plaque par case) : reprendre l'outil Tapis change de niveau ; tracer sur un tapis d'un niveau plus bas l'améliore sur place (l'ancien prix est rendu). Chevrons bleus (II) ou doubles chevrons rouges (III), chacun défile à sa vitesse. Fusionneurs, séparateurs et passages suivent le meilleur niveau cherché.
- Les nouvelles centrales comptent dans la signature (l'énergie attire les pillards) et sont des cibles des saboteurs. Sauvegarde : niveau des tapis, taille des champs, conduites.
- Pas encore : accumulateurs, débit maximum des conduites, solaire selon l'heure, quantités à régler à l'équilibrage.

## Vue d'ensemble du jeu (cadre du 15/12)
Le cadre validé le 15/12 (« une bonne base et un cadre », des choses pourront s'ajouter ou partir). Il rassemble les décisions éparses plus haut ; en cas de doute, ce tableau fait foi et le reste précise.

**Le monde** : une île entière jouable (carte A de la maquette 19, environ 560 × 320 cases), la mer tout autour ; départ au calme au sud-ouest ; plus riche en s'éloignant ; site de lancement sur le cap est ; montagnes du nord (uranium, deux cols) ; trois plages de débarquement ; nids sur les meilleurs gisements ; une **petite île au large** (terres rares, gros nid). Zones de vent sur toute la carte.

**Le but** : six lancements depuis le site (satellite d'observation, d'alerte, de frappe, frappe renforcée, satellites solaires sur la rampe, fusée du départ) ; chaque grand lancement débloque une portion de la recherche et attire une grosse attaque.

| Palier | Énergie | Transport | Défense | Matières et pièces |
|---|---|---|---|---|
| 1 | éolienne (suit le vent et sa zone) | tapis ; hangars et drones de construction | radar, canon (obus) | bois, fer, cuivre, charbon, calcaire : lingots, plaques, fil, béton |
| 2 | centrale à bois, puis au charbon | tours logistiques (vaisseaux entre tours) | murailles (arches pour les tapis), DCA, batterie côtière | moteur, câble, tôle renforcée ; eau pompée |
| 3 | centrale au pétrole | tours plus grandes | missiles, frappes orbitales (lancement 3) | pétrole : plastique, carburant ; circuits |
| 4 | solaire, satellites solaires | **tour longue portée** vers l'île | lasers, boucliers | sable siliceux : silicium, ordinateurs ; **terres rares** : aimants |
| 5 | nucléaire (déchets vers un **site de stockage** creusé dans la montagne) | — | bouclier local | uranium ; bobines supraconductrices → fusée du départ |

**Outils du joueur** (sans unité à piloter) : poser des plans que les drones bâtissent, démolir, **abattre** les arbres, **aplanir** le terrain (drones), pépinière pour replanter.

**Les ennemis** : saboteur (au sol, vise l'énergie), pillard (vole, pille les entrepôts), broyeur (abat les murailles), artilleur, essaim ; boss avant le départ. Ils arrivent par les cols, les plages et les airs, et visent aussi les vaisseaux des tours.

**Écarté** : trains, camions, engins de chantier, sources chaudes, pierre ; bateaux seulement peut-être plus tard. Et toujours : habitants, bonheur, nourriture et pêche, Refuge, hiver et saisons, port et livraisons (liste complète dans l'encadré en haut du fichier).


## Arbre des recettes complet (18/12, à valider)
[Arbre interactif](https://claude.ai/artifact/NxgbaP8VRX8g1w9jh36Vqh) (`maquettes/avant-l-hiver-arbre.html`) : six paliers, un par étape de la fusée (Observation, Alerte, Frappe, Frappe +, Solaire, Départ), 10 ressources (bois, fer, calcaire, charbon, cuivre, sable siliceux, eau, pétrole, uranium, terres rares), 29 objets (engrenage, verre, circuit, aimant, acier, poutre, silicium, semi-conducteur, moteur, plastique, carburant, microcontrôleur, réacteur, cellule solaire, batterie, panneau orbital, combustible nucléaire, supraconducteur, processeur, moteur ionique, paquets I à III…). Règle : 1 ingrédient → assembleuse I, 2 → assembleuse II, 3 → fabricateur. Sept machines nouvelles : verrerie, aciérie, four à arc, fabricateur, puits de pétrole, raffinerie, enrichisseur. Chargement de chaque étape et énergie par palier dans la page. Questions ouvertes : nouvelle recette du moteur, centrale au carburant, moment du nucléaire, noms. Une fois validé : programmer palier par palier (besoins des étapes 2 à 6, effets, machines, textes des recettes périmés : tapis à 90 / min, étiquettes « pack »).

**Arbre validé le 18/12, énergie revue (dépassé le jour même par le concept v3 ci-dessous)** : quatre étages seulement (vent et bois au démarrage, vapeur au charbon, mazout au palier 4, nucléaire au palier 6) ; **champs solaires au sol retirés** (la cellule solaire reste pour les panneaux orbitaux). Le pétrole passe par une **tour de distillation** qui sort toujours kérosène + mazout : le mazout en trop doit brûler dans la centrale au mazout, sinon la tour s'arrête (le joueur y est poussé). Le plastique vient du mazout (usine chimique). La fusée brûle du kérosène aux étapes 4 et 5, puis de l'**hydrogène et de l'oxygène liquides** (électrolyse à l'usine chimique, très gourmande : c'est elle qui demande le nucléaire). Questions : garder la centrale à bois ou la fondre dans la vapeur, pas de tir solaire gardé, débouché de l'oxygène à l'aciérie.

## Concept v3 du 18/12 : l'ascenseur orbital (fait foi)
Décidé avec l'utilisateur le 18/12, après l'arbre des recettes : la défense arrivait trop tôt, la fusée de fuite « c'est pas ouf », et il y avait trop de sources d'énergie pour que le joueur les utilise toutes. **Ce concept remplace le but et la défense de la vue d'ensemble du 15/12** ; l'île, les tapis, les machines, les drones de construction et les tours logistiques restent.

**Le cadre** : un peu dans le futur, le joueur travaille pour une entreprise qui doit bâtir une **gigastructure** avant la concurrence : un **ascenseur orbital** ancré sur l'île. Pas d'attaques ni d'armement pour l'instant.

**Le but : l'ascenseur, en phases**
- La base se bâtit sur l'île (le site du cap est, à revoir) ; **chaque phase** demande une livraison de pièces (comme les étapes de la fusée) et le **câble monte** un peu plus : visible de partout, c'est la progression du joueur.
- Chaque phase **ouvre un palier** (nouvelles recherches, nouvelles ressources).
- **Le concurrent** bâtit **son propre ascenseur sur une île voisine, visible à l'horizon** : sa tour grandit avec le temps de jeu, c'est l'horloge, sans minuteur à l'écran.
- **Jamais de défaite** : si le concurrent finit avant, on continue. Le temps de fin donne des **médailles** (et peut-être un classement au temps sur la Ludothèque).

**Trois raisons de produire**
1. **L'ascenseur** : l'objectif, en grosses livraisons par phase.
2. **La recherche** : laboratoires et **paquets** (un paquet par palier, fait des produits de son palier, il en faut des centaines) : le **gros puits de ressources** ; elle débloque machines et améliorations du palier ouvert.
3. **Les contrats du port** (le port revient, décision du 18/12) : le navire propose **trois contrats** (« livre 300 plaques et 100 aimants ») ; récompense : **une recette alternative au choix parmi deux**, parfois une amélioration ou une teinte. Chaque contrat vient d'un **client** à spécialité (compagnie minière : recettes qui économisent le minerai ; firme d'électronique : variantes des circuits ; chantier naval : autour de l'acier…), on choisit donc son contrat selon la recette visée. Une alternative **déplace le goulot**, elle n'est pas meilleure en tout. Exemples : circuit au silicium (plaque + silicium → 2 circuits, moins de cuivre), béton armé (calcaire + lingot → 3 bétons), plaque rivetée (2 lingots + 1 béton → 3 plaques), acier à l'oxygène (lingot + oxygène, sans charbon).

**L'énergie : quatre étages, la place comme contrainte**
1. **Éoliennes et panneaux solaires**, avec des **batteries** (nuit, vent qui tombe) : gratuit mais prend énormément de place sur une île de taille fixe.
2. **Géothermie** : quelques sources chaudes placées sur la carte, comme des gisements (reprises le 18/12 alors qu'elles étaient écartées le 15/12) : il faut aller les chercher.
3. **Fission nucléaire** : beaucoup de courant sur peu de place, une chaîne de combustible à tenir.
4. **Fusion** à la fin, faite des pièces les plus avancées : une récompense.

Plus de charbon ni de bois pour le courant ; le **pétrole** ne sert qu'aux matériaux (plastique…), dans une **raffinerie** (nom retenu) dont le modèle montre une tour de distillation et qui sort deux produits à la fois.

**Au tiroir** (gardé, pas effacé ; pourra revenir plus tard, par exemple en « sabotages du concurrent » optionnels) : canon, obus et munitions, radar, chasseurs et leur base, saboteurs, nids, frappes, la fusée et ses six lancements, la rampe solaire. Centrales à bois et à vapeur : modèles gardés, plus dans la chaîne d'énergie (à confirmer).

**À reprendre** : l'arbre des recettes du 18/12 (matières et pièces gardées, paliers à recaler sur les phases de l'ascenseur, énergies et objectifs à changer) ; le tutoriel ; la recherche D2 (paquets par palier).

**Questions ouvertes**
- Nombre de phases de l'ascenseur (5 ou 6 ?) et durée visée d'une partie (la demande de départ disait 10 à 30 minutes ; un jeu d'usine de ce genre se compte plutôt en heures).
- Le titre : « Avant l'hiver » ne colle plus du tout.
- Le rythme du concurrent (fixe, ou qui réagit à notre avance ?).
- Où ancrer l'ascenseur sur l'île ; les déchets de la fission.

**Réponses du 18/12** : **6 phases** ; une partie dure **plusieurs heures** ; titre de travail **Orbital Corp** (à confirmer) ; le concurrent avance à un **rythme fixe**, en trois difficultés (facile, moyen, difficile).

**Arbre v3 du 18/12** ([même lien](https://claude.ai/artifact/NxgbaP8VRX8g1w9jh36Vqh), à valider) : paliers Fondations (fer, béton, plaques, engrenages ; éolien et solaire), Ancrage (cuivre, verre, circuits, aimants, moteur électrique, batteries), Tour (acier, poutres, silicium, semi-conducteurs ; géothermie), Câble (pétrole → plastique + résine à la raffinerie, fibre de carbone, microcontrôleurs, fabricateur), Grimpeurs (câble tressé, moteur linéaire, grimpeur ; uranium et fission), Station (terres rares, supraconducteurs, processeurs, modules de station, cœurs de fusion ; fusion). Paquets I à VI, un par palier. Dix recettes alternatives d'exemple chez cinq clients (compagnie minière, électronique, chantier naval, bâtisseur de tours, laboratoire spatial). Questions tranchées le 18/12 : **pétrole au palier 4**, **paquet VI gardé** (recherche après la dernière phase), **le bois** sert à trois choses : abattre libère de la place (la contrainte de l'énergie), il entre dans le prix des premiers bâtiments (éoliennes, hangar, tapis Mark I) jusqu'au palier 2, et deux recettes alternatives de la **coopérative forestière** (charbon de bois 3 → 1, résine de pin 2 → 1) ; pas de chaîne du bois obligatoire.

**Prochaines étapes** : 1. refaire l'arbre des recettes (énergies, phases, recettes alternatives) ; 2. maquette 21 : la boucle en accéléré (l'ascenseur qui monte, la tour rivale à l'horizon, un contrat au port) ; 3. programmer.
