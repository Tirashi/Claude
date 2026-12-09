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
