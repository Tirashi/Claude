# L'atelier en pagaille (nom gardé le 23/12)

Demande de l'utilisateur (23/12) : jeu **PC**, 3D à la **première personne**, à terme **multijoueur** ; pour le moment, le gameplay. L'atelier du père Noël est en désordre, tous les jouets sont par terre, on les range au bon endroit. Inspiration : la mode des jeux de rangement (*Librarian: Tidy Up the Arcane Library!*).

## Le jeu (depuis le 24/12) : `atelier-noel/`
« Ça marche à deux même sur deux PC différents, on passe au vrai jeu » (24/12). **Session 1, le socle** :
- La maquette est devenue le jeu (même code, dossier `atelier-noel/`) ; l'ancienne adresse de la maquette y renvoie.
- **Une partie gardée par mode**, toute seule (toutes les 15 s, en pause, en quittant) : place de chaque jouet, hotte, pouvoirs, temps, position. Titre : Reprendre, ou Recommencer (à confirmer). L'hôte peut reprendre sa partie gardée avec des invités.
- **Réglages** gardés : sons, musique, vitesse de la souris, champ de vision, qualité (automatique, haute, légère sans ombres), balancement de la marche ; plein écran.
- **À plusieurs** : jusqu'à 4, équipe et code affichés en pause, l'hôte peut retirer quelqu'un ; en « Haut comme un jouet », un invité pousse maintenant les jouets.
- **Carnet** : jouets rangés, plus long panier, jouets rattrapés, parties finies, meilleur temps par mode. Pas de classement (jeu reposant).
- Sur l'accueil en démo (disquette), étiquette et jaquette tirées du jeu, transfert `LUDO1-` du carnet seulement.
- Vérifié ici : reprise dans les trois modes sans jouet perdu (17 sur 1 440 glissent de plus de 5 cm quand le tas se repose), 4 joueurs en C et 2 en B avec les mêmes mondes. **Pas vérifié** : 4 vrais ordinateurs, fluidité à 4.

**Proposé pour la suite** (à choisir) : 2. la vie de l'atelier (lutin qui commente, chat, surprises cachées, fin en fête avec le traîneau) ; 3. sons et musique enregistrés ; 4. plus de sortes et décor plus riche par pièce ; 5. relais TURN pour les réseaux qui refusent la liaison directe.

**Décisions du 24/12** : plus de décor oui ; plus de sortes de jouets « pas dans l'immédiat » ; pas de sons ni de musique enregistrés pour l'instant (rien en stock) ; maquette de la fin demandée, avec d'autres personnages si on en trouve de concluants (sinon on garde les lutins faits à la main).

## Maquette de la fin (24/12) : `maquettes/atelier-noel-fin/` ([artefact](https://claude.ai/artifact/Pz79rCzK4oyP1gKTUyxeyy))
**Personnages : KayKit retenu le 24/12** (« y a pas photo »). Le reste de la fin est à juger ; rien n'est encore dans le jeu. Une seule pièce (L'atelier), presque rangée au départ ; bouton « Voir la fin tout de suite » ; Entrée passe une étape ; C change de personnages pendant le jeu.
- **Personnages, trois façons** (choix sur le titre) : 1. **KayKit costumés** (recommandé : corps du mage recoloré, têtes des autres, barbe du barbare pour le père Noël, bonnets et oreilles faits par le code, animations repos, marche, joie, lancer) ; 2. **Mini Characters de Kenney** costumés ; 3. faits à la main (le lutin du jeu, avec un père Noël). Regardés et écartés sur OpenGameArt : Santa Claus, Mall Santa, BASIC ASSETS CHRISTMAS (voxels), Ultimate Animated Characters de Quaternius ; packs de lutins trouvés ailleurs payants ou à licence qui interdit la redistribution.
- **Décor** : mur d'outils, lampe et jouets à moitié peints sur l'établi, pots de peinture, papiers cadeaux, plans, horloge, calendrier, branches et bougies sur la cheminée, étoiles, avion et marionnette suspendus.
- **Chat** : dort dans un des cinq coins, se caresse (il reste alors sage), sinon monte sur une étagère et pousse un jouet d'un casier **pas encore plein** (toutes les 70 s environ).
- **Jouet doré** : un casse-noisette qui brille dans le tas, rejoint la vitrine à douze places (dans le vrai jeu : gardée d'une partie à l'autre).
- **Fin** : noir et feu qui baisse, guirlandes une à une ; jouets qui dansent, train qui siffle ; pas sur le toit, suie, père Noël par la cheminée ; douze cadeaux à lancer dans sa hotte (les lutins en lancent aussi, donc jamais bloqué) ; dehors, départ du traîneau devant la lune ; photo d'équipe et bilan.
- **Autres surprises proposées, pas dans la maquette** : souris voleuse et son trou, cheminée qui envoie un jouet tout noir dans une autre pièce, lettre au père Noël en quatre feuilles qui ouvre un placard, quatre cloches à sonner ensemble. Décor des autres pièces : cuisine (four, farine), port (maquette de bateau, phare), garage (traîneau réparé à mesure qu'on range).
- **Technique** : se greffe sur les scripts du jeu sans les modifier (`fin.js` remplace `clic`, `viser`, `image`, `dessiner`, `finir`…), n'écrit aucune sauvegarde ; `persos-donnees.js` fabriqué par `outils/atelier-noel/persos.js` ; artefact par `outils/atelier-noel/artefact-fin.py`. À prévoir pour le jeu : fin jouée par l'hôte chez tous (cadeaux, étapes), chat et jouet doré dans les messages réseau et la sauvegarde.
- Vérifié ici : toute la fin, les 12 lancers, le chat, le jouet doré, le retour au titre. **Pas vérifié** : la fluidité sur un vrai PC et les sons à l'oreille.

## Maquette du vestiaire et des menus (24/12) : `maquettes/atelier-noel-vestiaire/` ([artefact](https://claude.ai/artifact/CX3s4eoEDoAhPb469TG5iz))
**Validée le 24/12 et passée dans le jeu** (session 2 ci-dessous) ; l'ancienne adresse y renvoie, l'artefact reste.
- **Menus** (demande de l'utilisateur) : première page **Solo, Multijoueur, Vestiaire, Paramètres, Retour**. Proposé en plus : « Reprendre » en tête quand une partie est gardée. Solo = choix de la taille et des trois modes ; Multijoueur = créer (code) ou rejoindre, puis salon où les lutins arrivent devant la cheminée avec leur prénom, l'hôte choisit ensuite le jeu ; Paramètres avec les commandes ; Échap revient en arrière ; ton lutin et le chat sont sur l'écran titre. Boutons dessinés comme les étiquettes de casier (crème, dorées quand on les choisit).
- **Vestiaire** : coin à part avec un vrai miroir (scène dessinée une 2e fois), on tourne le lutin à la souris. 5 visages, 8 chapeaux et « sans », **5 tenues** (demandées le 24/12 : tunique de lutin, chemise à foulard, grand col, grand froid, soldat de bois = les corps du mage, de l'archer, du voleur, du barbare et du chevalier), 7 accessoires cumulables, 6 réglages de couleur, 3 tailles, 3 carrures, prénom, Au hasard, Annuler. Vignettes faites avec ton propre lutin. **Tout ouvert dès le début**, sauf un emplacement « Caché dans l'atelier ».
- **Technique** : `lutin.js` (`Lutin.faire(look)`, `habiller`, `jouer`, `maj`) à reprendre tel quel dans le jeu ; `REGLES_TENUE` = une règle de couleurs par corps ; les têtes et les corps KayKit se mélangent parce qu'ils ont le même squelette ; `lutin-donnees.js` (1,1 Mo) fabriqué par `node outils/atelier-noel/persos.js - <sortie>` ; peau, cheveux et vêtements se séparent par la teinte dans la texture KayKit ; artefact par `python3 outils/atelier-noel/artefact-fin.py <dossier> atelier-noel-vestiaire`.
- **Simulé dans la maquette** : les amis du salon ; rien n'est enregistré ; la partie à reprendre est un exemple. À prévoir : garder tenue et prénom, les envoyer aux autres joueurs, taille et carrure sans effet sur la vue ni la vitesse ; plus tard manches à ta couleur, miroir dans l'atelier, gestes, motifs.
- Vérifié ici : tous les boutons, 27 tenues regardées de face et de dos, le lancement et le retour d'une partie. **Pas vérifié** : la fluidité du miroir sur un vrai PC.

## Maquette du décor KayKit (24/12), à juger
[Maquette](https://claude.ai/artifact/DvjTWvQefLLSQ9eLg8gnUP) (`maquettes/atelier-noel-kaykit/`, qui lit les scripts du jeu).
- **Version 1**, packs gratuits seuls : « c'est beaucoup mieux avec les modèles de KayKit ». L'utilisateur a ensuite **acheté The Complete KayKit** (v8, 24 packs, CC0 lue dans `License.txt`, packs futurs compris ; pour le reprendre : skill `packs-itch`).
- **Version 2**, avec le bundle, dans les quatre pièces : étagères de rangement faites avec les morceaux de la bibliothèque du Dungeon Pack (casiers aux mesures exactes du jeu, solides inchangés), fenêtres à rideaux, poteaux, poutres et consoles sous la corniche du train, encadrements de porte, cheminée de pierre, parquet et tomettes ; bibliothèques de livres, lits superposés, luge, deux établis à jouets, four à pizza. Les murs en planches restent faits par le code (pas de mur de chalet chez KayKit).
- **Personnages** : deux lutins du pack « The Helpers » travaillent à l'établi, casse-noisette « Toy Soldier » près de la porte, père Noël dans son fauteuil (corps et tête du « Lorekeeper » recolorés + bonnet du lutin). Bouton « Voir les personnages » : 18 alignés et animés.
- **Le port** : navire sur son établi, plan, barque, phare, ancre, pêcheur à la ligne, chevalier et trésor de part et d'autre du feu. **Le garage** : grande voiture bleue avec son pilote et un mécano au travail, établi et mur d'outils, vélo, borne d'arcade, servantes, robot sur sa station ; sol en dalles.
- **Le feu** (`feu.js`, refait à la demande de l'utilisateur) : bûches du bundle, flamme de sa torche en sept tailles qui ondulent, braises qui rougeoient, étincelles, âtre noirci de suie ; le bundle n'a pas de grand feu.
- **Squelette** : tous les personnages de taille moyenne du bundle ont les 23 os et la pose de nos lutins : têtes, corps et accessoires se mélangent donc avec le vestiaire. Pose différente (grands modèles) : BlackKnight, FrostGolem, Clanker, OrcBrute, Monstrosity, 4GTN, Skeleton_Golem ; Barbarian_Large, Barbarian, Druid, Engineer et Knight pas comparés par l'outil (Engineer essayé, il marche). Les dessins fins d'une texture (tee-shirt de l'ourson) se perdent avec des couleurs de sommets.
- **Fichiers** : `coque.js` (bâti), `meubles.js`, `figurants.js` (personnages), `kaykit.js` (237 modèles, 5,4 Mo, `outils/atelier-noel/kaykit.py`), `kaykit-persos.js` (4,2 Mo, `outils/atelier-noel/kaykit-persos.py`).
- **Pas trouvé** : je n'ai pas cherché de remplaçant pour tous les jouets (animaux, bateaux, fruits) ; Kenney reste en place.
- **Validée le 24/12** et passée dans le jeu (session 3). Mesuré sur cinq vues, jouets retombés : 164 000 à 863 000 triangles, contre 125 000 à 438 000 avant ; un seul maillage par personnage. Pas vérifié : fluidité sur un vrai PC.

## Sur téléphone (24/12, v230) : `atelier-noel/tactile.js` et `tactile.css` ([premier essai](https://claude.ai/artifact/TWnCPEr4fW33pCXEuGWcYk))
Essai validé, puis passé dans le jeu : `index.html` les charge seulement si l'écran se touche et qu'il n'y a pas de souris (`?tactile` pour forcer) ; rien ne change sur ordinateur. Paysage obligatoire (écran « Tourne ton téléphone », avec le retour à la Ludothèque). Solo, une pièce proposée d'abord (la maison reste possible, « lourd »).
- **Commandes, en paysage** : pouce gauche pour marcher (croix flottante, plus loin = courir ; dans Les jouets remontés, doucement = sans bruit), pouce droit pour regarder ; toucher un jouet, un casier, le père Noël ou la caisse agit là où est le doigt, avec une marge autour ; doigt posé = en prendre ou en ranger plusieurs, et le promener ramasse en balayant ; case de la hotte = choisir ; boutons Lancer, Sauter, pouvoirs, pause.
- **Image** : trois niveaux (Légère, Moyenne, Belle) et un choix automatique qui allège si l'on passe sous 42 images par seconde pendant 3 s. Relevé, La hotte, une pièce, triangles par image en moyenne : Belle 557 000, Moyenne 303 000, Légère 233 000.
- **Mesures** : case « Images par seconde » dans les paramètres : compteur en jeu et bilan dans la pause. La qualité choisie au doigt est gardée à part (`tel` dans `atelier.reglages`).
- **À plusieurs** (demande du 24/12 : « n'importe quel device puisse héberger ou rejoindre », v232) : voir « Multijoueur », la relève.
- **Essai de l'utilisateur le 24/12** (Pixel 9a) : 60 images par seconde en qualité Moyenne, « ça tourne très bien », « plutôt agréable à jouer », paysage obligatoire approuvé ; textes trop grands : textes, panneaux et boutons réduits le 24/12, à juger.
- Test automatique : les deux pouces, dans `fumee.js` (qui imite un téléphone).

## Session 8 (25/12, v239) : haut et bas séparés, pièces du bundle, accessoires refaits
Demandes de l'utilisateur : séparer la tenue, le vrai bonnet du pack à la place des bonnets maison, les pièces du bundle, et « améliorer les modèles 3D que tu as faits et qu'on laisse, pour qu'ils s'intègrent mieux ».
- **Haut et Bas** : champ `bas` du look (une clé de `TENUES`) ; un ancien look sans `bas` prend celui de sa tenue. 24 hauts, 22 bas proposés (archer et grand col : mêmes bottes que le lutin). Aucun trou à la taille : le torse descend toujours plus bas que le haut des jambes.
- **Bonnets** : celui du pack en rouge, en vert, à la couleur de la tunique, et rayé (`Accessoires.rayures` coupe ses triangles en bandes). `tombant` et `droit` deviennent `noel` (`ANCIENS` dans `lutin.js`).
- **Ajoutés du bundle** : chapeau de magicien, heaume, casques (cornes, espace, mineur, vélo, cascadeur), couronne aux os, bandeau de sport ; grandes lunettes, demi-lunes, lunettes de nuit, grand foulard, six sacs (voyage, cartable, outils, potions, carquois, réaction), ailes, queue. Une seule paire de lunettes et un seul sac à la fois (`SEULS`). Les verres sont transparents dans le pack : la conversion les laisse de côté.
- **Refaits à la manière de KayKit** (`accessoires.js`) : oreilles de lutin, bois de renne, houx, cache-oreilles, étoile, nez, barbe, écharpe, tablier, grelots. Volumes épais, dégradé du clair au foncé ; écharpe, tablier et grelots prennent la forme du vêtement porté (rayon du torse mesuré) et suivent ses mouvements.
- **Coin du vestiaire** : bonnets, vêtements du portant et couronne du miroir remplacés par ces modèles.
- Réseau : version 10. Vérifié ici : tous les chapeaux et accessoires, 48 mélanges haut et bas, six gestes, à trois avec départ de l'hôte. Pas vérifié : la fluidité sur un vrai téléphone.

## Session 9 (25/12, v240) : jouets, chat et traîneau refaits
- Demande de l'utilisateur : « ours, ballon, cubes, tambour, canard, toupie, robot, chat, traîneau. Tu peux les refaire aussi ». Aucun équivalent dans le bundle KayKit : tout est dessiné dans `modeles-maison.js` (`Maison`) avec les outils d'`accessoires.js` (biseaux, dégradé du clair en haut au foncé en bas).
- **Jouets** : mêmes proportions qu'avant (rangement et physique calculés d'après la géométrie). Cubes à lettres en relief et étoile dessus, tambour à cordes tendues, robot à clé de remontage. Triangles, avant puis après : ours 4320 / 4324, ballon 1284 / 2004, cubes 756 / 1476, tambour 1096 / 2452, canard 2298 / 2044, toupie 736 / 2468, robot 1188 / 4056 ; de loin, version allégée de 270 à 680.
- **Chat** : mêmes articulations et poses ; rayures et ventre clair découpés dans la fourrure (plus d'anneaux posés dessus), museau, moustaches, collier à grelot.
- **Traîneau** : la luge Kenney agrandie laisse place à un vrai traîneau (coque courbe, dorures, patins en volute, banquette, lanternes) ; les rennes (Kenney) ont tapis de selle, sangle, collier à grelots et rênes. La luge à ranger reste celle de Kenney.
- Pas touchée : la clairière.

## Session 10 (25/12, v241) : commandes dans les paramètres, tutoriel
- Demande de l'utilisateur : retirer la liste des commandes en bas à droite et la mettre dans un menu des paramètres ; petit tutoriel rapide (se déplacer, tourner la caméra, ramasser, lancer, ranger), à faire une seule fois mais accessible depuis l'accueil.
- **Commandes** : fenêtre ouverte par le bouton « Commandes » des Paramètres (accueil et pause), liste du clavier et de la souris ou liste des gestes au doigt selon l'appareil. Plus aucune aide permanente à l'écran, ni sur PC ni sur téléphone.
- **Tutoriel** (`tuto.js`, `Tuto`) : une pièce presque vide, trois jouets, cinq étapes à faire vraiment, étoiles sur ce qu'il faut toucher, « Passer » (Entrée). Il s'ouvre avant la toute première partie solo puis la partie demandée commence ; il ne s'impose pas à qui a déjà rangé des jouets, ni à plusieurs (une ligne indique alors où sont les commandes). Fait ou passé : `atelier.tuto`. Rien de ce qu'on y fait n'est gardé (compteurs remis, partie en cours intacte).

## Session 11 (28/12, v242) : le pouvoir « Flair »
- Idée de l'utilisateur : « une jauge qui se remplit jusqu'au moment où le chat va faire une bêtise ».
- **Toujours actif, sans touche ni recharge**, gagné à 15 % des jouets (54 dans la pièce seule, entre l'Aimant et À vos places). Jauge jaune, orange dès 80 %, étiquette rouge « Bêtise ! » pendant qu'il y va. Une caresse la vide. Au-dessus des pouvoirs sur PC, en haut à côté des rayons sur téléphone (cachée tant que le pouvoir n'est pas gagné).
- **Le chat suit la jauge** : à l'heure dite il laisse ce qu'il faisait (avant, il finissait sa sieste, jusqu'à 45 s de retard). Mesuré sur 10 minutes : départ en moins d'une seconde, jouet poussé 7 à 11 s après. Rythme inchangé (85 à 140 s). Aucun casier possible : « il guette… » jusqu'à une occasion ; au-delà de 97 % de jouets rangés : « il restera sage ».
- **À plusieurs** : l'hôte envoie la jauge avec la place du chat (8e nombre), `VERSION` 11 ; si l'hôte part, elle reprend où elle en était. Anciennes parties gardées : complétées à la relecture.

## Session 7 (25/12, v238) : le jouet doré
Fichier `atelier-noel/or.js`.
- **Un par partie**, dans les trois modes : il tombe pendant que les jouets se déversent, donc les suivants l'enfouissent. Dans la maison, la pièce est tirée au sort. On tire d'abord parmi ceux qui manquent à la vitrine. De près (moins de 5 m), des éclats montent du tas au-dessus de lui.
- **Douze à réunir** : casse-noisette, renne, ours, chat, toupie, robot, canard, tambour, voiture de course, lapin, pain d'épice, ballon. Il ne prend pas de place dans la hotte et n'entre pas dans le compte des jouets.
- **Vitrine** à droite de la cheminée de l'atelier (elle remplace une petite bibliothèque ; ses rayons passent au-dessus du fauteuil vert) : en or les trouvés, en ombre les autres. Elle se voit aussi sur l'écran titre. Gardée dans `atelier.carnet` (`ors`), transférée par `LUDO1-` (les deux collections s'ajoutent), notée dans le volet de l'accueil.
- **À la fin** : si tout est rangé et qu'il est encore là, le jeu le dit, met une étoile dessus et attend 30 s, sans compter ce temps. Le bilan en parle.
- **À plusieurs** : l'hôte le cache (selon sa vitrine à lui) et le simule ; celui qui le trouve le fait gagner à tous les présents, même à un joueur dont la liaison venait de couper. Messages `or` et `orpris`, version 9.
- Vérifié ici : enfoui à chaque tirage dans les trois modes et les deux tailles, reprise d'une partie (avec et sans jouet doré), essai au doigt, essai à trois avec départ de l'hôte (`outils/atelier-noel/or-essai.js`). Pas vérifié : la difficulté à le trouver en vraie partie. Pas de récompense particulière à 12 sur 12.

## Session 6 (24/12, v237) : le chat vivant
Fichier `atelier-noel/chat.js`. Dans la pièce seule **et dans la maison**, où il passe d'une pièce à l'autre.
- **Ce qu'il fait** : dormir devant une cheminée, venir s'asseoir devant un lutin et miauler, bondir sur un jouet par terre (trois coups de patte), dormir en haut d'une étagère. Dans « Les jouets remontés », il essouffle un jouet réveillé, qui se laisse alors attraper.
- **Bêtise** (toutes les 85 à 140 s, la première après 75 à 110 s) : il grimpe sur une étagère de la pièce d'un joueur et pousse le dernier jouet d'un casier **pas encore plein**. Jamais un casier complet, jamais au-delà de 97 % rangés.
- **Caresse** (viser et cliquer, ou toucher) : ronron et cœurs ; plus de bêtise pendant 150 s ; avant qu'il pousse, elle annule la bêtise. Possible aussi pendant la fin (cadeaux et dehors) ; le bilan compte les caresses de toute l'équipe.
- **Technique** : grille de la maison (cases de 30 cm) bâtie une fois avec les meubles, chemin le plus court qui contourne les tas ; il pousse les jouets par terre, les joueurs passent à travers lui. À plusieurs, l'hôte décide ; sa place part avec celle des joueurs (`js`, champ `c`), messages `chat` et `caresse`, version 8. Rien n'est gardé : à la reprise, il dort devant le feu.
- Vérifié ici : 180 poursuites sur 180 dans les trois modes, 400 s de vie libre, essai au doigt, la fin, à deux avec départ de l'hôte (`outils/atelier-noel/chat-essai.js`). Pas vérifié : les sons à l'oreille, le rythme des bêtises en vraie partie.

## Session 5 (24/12, v236) : la fin complète
Fichiers `atelier-noel/fin.js` et `dehors.js`, d'après la maquette de la fin. Différence avec elle : le père Noël est déjà dans l'atelier, donc il n'arrive plus par la cheminée, il **repart** par là.
- **Déroulé** (tout rangé et père Noël habillé) : `noir` (lumières et feu baissent, guirlandes une à une, 6,6 s) → `danse` (jouets, train qui siffle, 10 s) → `toit` (grelots, pas, le feu s'éteint, « Mon traîneau est arrivé ! ») → `cadeaux` → `depart` (la hotte puis lui dans la cheminée, suie) → `dehors` (on marche sur la neige, le traîneau passe devant la lune) → `photo` (3, 2, 1) → bilan avec la photo, à garder en image (sauf dans l'artefact). Entrée ou « Passer » saute une étape.
- **Cadeaux** : 9 + 3 par joueur (12 seul, 18 à trois). Un lancer à peu près dans la direction de la hotte tombe dedans. Les deux lutins de l'atelier en lancent trois ; après 16 s sans lancer, ils partent tout seuls un par un : jamais bloqué.
- **À plusieurs** : l'hôte mène les étapes (seul à pouvoir passer) et tranche pour les cadeaux ; messages `fin` (étape, temps, cadeaux) et `cad` (un cadeau change d'état), version 7. Tout le monde est ramené dans l'atelier au début, même depuis une autre pièce. On peut revenir au milieu ; si l'hôte part, un invité mène la suite.
- **Partie quittée pendant la fin** : gardée, elle reprend au début de la fin. Le chrono s'arrête quand la fin commence ; le meilleur temps est noté au bilan.
- Vérifié ici : trois modes, pièce et maison, PC et doigt, trois joueurs (`outils/atelier-noel/fin-reseau.js`). Pas vérifié : les sons à l'oreille, la fluidité dehors sur un vrai téléphone.
- Faits depuis : le chat (session 6), le jouet doré et sa vitrine (session 7).

## Session 4 (24/12) : vestiaire du bundle, père Noël en pyjama, jouets cassés, fêtes
Demandes de l'utilisateur, programmées dans le jeu (`quetes.js`, `figurants.js`, `lutin.js`, `sons.js` ; messages réseau version 4).
- **Vestiaire** : 20 têtes, 19 tenues, 8 chapeaux et 5 accessoires du bundle, tous mélangeables entre eux et avec les anciens. Deux jeux de couleurs au choix : « D'origine » ou « Mes couleurs ». Les logos des tee-shirts sont remplacés par du tissu uni (ils ne tiennent pas dans des couleurs de sommets).
- **Le père Noël est en pyjama** : ses 8 affaires (bonnet, lunettes, manteau, ceinture, gants, pantalon, bottes, hotte) sont cachées, deux par pièce dans la maison, les huit dans la pièce seule ; cachettes tirées au hasard parmi 26. On les ramasse (elles ne prennent pas de place dans la hotte), on les lui rapporte, il les enfile une par une. Lui parler donne un indice. Tout habillé, il se lève et reste debout.
- **Fin de partie** : il faut les jouets **et** les affaires. Quand il ne manque plus que ça, des étoiles montrent où elles sont.
- **Jouets cassés** : un sur 60 (24 dans la maison en mode La hotte, 6 dans la pièce seule), reconnaissables à leur ressort. Aucun casier n'en veut ; on les pose (ou on les lance) dans la caisse « À réparer » de l'atelier, les deux lutins les réparent en 4 s environ et les rendent par terre.
- **Casier complet** : clac de tiroir, cascade de harpe, accord de cloches avec écho. **Étagère complète** (5 s) : les jouets dansent sur la musique, confettis, et une étoile dorée se pose au-dessus et y reste.
- À plusieurs : tout est décidé par l'hôte ; un joueur qui s'en va rend ce qu'il avait en poche. Les parties gardées avant se reprennent : les affaires sont cachées, sans jouet cassé.
- Vérifié ici : cachettes, père Noël et caisse à portée dans les trois modes, maison et pièce seule ; 2 et 3 joueurs simulés, mêmes mondes jusqu'à la fin. Pas entendu (sons), pas essayé sur un vrai PC.

## Session 3 (24/12) : le décor KayKit dans le jeu
Demandée après la maquette (« Passer dans le jeu »). Le décor remplace l'ancien dans la maison **et** dans la pièce seule.
- **Fichiers** : `coque.js`, `meubles.js`, `feu.js`, `figurants.js` ; `lourd/kaykit.js` (176 modèles, 4,4 Mo) et `lourd/kaykit-persos.js` (9 personnages, 2 Mo), triés par `outils/atelier-noel/tri-kaykit.py`, soit environ 2,5 Mo de plus à télécharger la première fois.
- **Pièce seule** : mêmes meubles, établi décalé entre deux fenêtres ; de l'ancien décor il reste l'horloge, les étoiles, l'avion, la marionnette et le chat. Partis : pots de peinture, plans, papiers cadeaux, ancien mur d'outils.
- **Vérifié** : 1 440 jouets jetés au hasard dans la maison, aucun ne sort ; ceux de la pièce seule et du mode petit restent à portée ; une partie d'avant se reprend même si un jouet était là où il y a un meuble ; portes libres.
- **Reste** : nouvelles têtes et tenues au vestiaire ; fluidité sur un vrai PC ; l'alcôve du vestiaire garde son ancien décor.

## Session 2 (24/12) : menus, vestiaire et gestes dans le jeu
Demandée après « ça me plaît vraiment bien » et l'ajout des tenues. Fichiers `menus.js`, `lutin.js`, `coin.js`, `decor-plus.js`, `lourd/lutins.js`.
- **Menus** de la maquette, branchés pour de vrai : « Reprendre » propose la dernière partie gardée ; le salon montre les vrais joueurs ; l'hôte revient au salon après une partie.
- **Lutin** : prénom et look gardés (`atelier.lutin`), transférés par `LUDO1-` ; première fois, tunique de couleur au hasard. Taille et carrure ne changent ni la vue ni la vitesse.
- **À plusieurs** : lutin KayKit habillé, nom au-dessus de la tête (numéro ajouté si deux joueurs ont le même) ; il marche, court, recule, saute, porte à deux mains, prend, range et lance. Prénom et look passent par la liaison directe, pas par le salon public, et sont nettoyés à l'arrivée (`Lutin.propre`). Messages réseau en version 3.
- **Gestes** : **C** coucou (en marchant, on voit sa main), **X** assis, **V** couché, **B** pompes ; la caméra recule et on se voit de face ; bouger relève.
- **Décor** de la maquette de la fin (outils, pots de peinture, plans, horloge…) et chat endormi, dans la **pièce seule** seulement : la maison a des murs en miroir et demande son propre décor. La vitrine des jouets dorés attend la fin.
- **Reste** : la fin, le chat qui vit, le jouet doré, si la maquette de la fin plaît.
- **Pas vérifié** : fluidité sur un vrai PC (miroir, quatre lutins), deux vrais ordinateurs avec cette version.

## Ce qui se fait (relevé du 23/12, fiches Steam)
- **Librarian** (30/04/2026, 4,79 $) : 3 072 livres, première personne, pas de défaite ; des pouvoirs débloqués en rangeant transforment la corvée (repérer, appeler, trier, ranger tout seul). Des dizaines de milliers d'avis, plus de 90 % positifs. Reproche relevé : début jugé pénible par certains.
- **Notre thème exact est déjà pris**, au moins cinq fois depuis octobre : *Closing Time at the Wooden Toy Shop* (29/10), *Christmas Workshop: Tidy Up Together* (20/11, 8 joueurs, 13 000 jouets, lancers), *Jingle Janitor* (27/11, train qui trie, écran partagé), *Tidy Up The Christmas Shop* (07/12, 4 joueurs), *Santa's Workshop: Tidy Up Together!* (décembre 2026, 4 joueurs).
- Commun à tous : casier avec l'image du jouet, sac, pouvoirs qui accélèrent, étagère qui « sonne » une fois pleine, pas de chrono, coop en ligne. Ce socle est attendu, il ne nous distingue pas.
- Dans leurs fiches, tout reste immobile : pas de jouets vivants, pas de changement d'échelle. C'est là qu'on peut avoir notre idée.

## Maquette 1 (23/12) : `maquettes/atelier-noel/` ([artefact](https://claude.ai/artifact/7zUwxJqyxz3o2ir7zFAiuH))
Jouable au clavier et à la souris. Même pièce, 24 sortes de jouets en 4 rayons (Peluches, Roulettes, Éveil, Noël), trois règles, **à choisir par l'utilisateur** :
- **A La hotte** : 360 jouets en montagne, hotte de 10 à 32 places (changé, voir « Progression ») ; le socle du genre, reposant.
- **B Les jouets remontés** : 240 jouets ; une clé dans le dos = jouet réveillé, qui se promène (roule, saute, marche, tourne selon sa sorte) et file quand on approche vite. Maj = marcher sans bruit. Un jouet essoufflé s'arrête. Un casier commencé mais pas fini peut laisser échapper un jouet ; complet, il dort pour de bon. **Recommandée** : c'est l'idée qui nous distingue, et rabattre des jouets à plusieurs fait un bon multijoueur.
- **C Haut comme un jouet** : 120 jouets, lutin de 50 cm, 2 à 5 jouets portés, on escalade les étagères (Espace) et on lance.

Commun : clic maintenu pour prendre ou ranger, clic droit pour lancer (arc calculé vers le point visé), molette, trois pouvoirs (1 Grelot : montre les mêmes jouets ; 2 Aimant ; 3 À vos places) à 6, 20 et 40 % (changé, voir « Progression ») ; notes qui montent quand on enchaîne ; rayon fini = lampe, guirlande, train plus rapide ; boîte à musique qui s'étoffe. Pause : « Ranger 90 % à ma place » pour voir la fin.

Technique : Three.js r128, physique **Rapier 0.21.0** (`maquettes/atelier-noel/rapier3d.js`, WebAssembly dans un script classique ; à passer dans `lib/` et dans `FILES` avec le vrai jeu, 4 Mo), un `InstancedMesh` par sorte, tous les modèles sur un seul matériau à couleurs de sommets (`outils/atelier-noel/modeles.py`). Si la souris ne peut pas être capturée, on tourne la tête en l'approchant des bords. `Atelier.pas(n)` avance le jeu sans affichage (tests). Vérifié ainsi : 24 lancers sur 24 à 2 et 4 m dans chaque règle, pouvoirs, escalade, partie finie. **Pas vérifié** : fluidité sur un vrai PC (rendu logiciel ici), sensation de la souris, volume des sons.

## Maquette 1, 2e passe (23/12) : la maison ×4
Retours de l'utilisateur : jour entre les lattes, train dans la cheminée, affichettes qui clignotent, performances (la maison et le nombre d'objets seront multipliés par 4, avec plus de sortes plutôt que plus d'exemplaires).
- **Corrigé** : doublage plein derrière les lattes ; corniche et rails contournent la cheminée ; la moulure du mur traversait le fond des étagères au plan exact des photos (interrompue), et le socle des étagères était au plan des montants (rentré de 1,5 cm).
- **La maison** (choix à l'écran titre, à côté de la pièce seule) : 4 pièces en carré reliées par 4 portes (L'atelier, La cuisine, Le port, Le garage), 16 rayons, **96 sortes** ; 1 440 jouets en A, 960 en B, 480 en C. Un jouet sur cinq est tombé dans une autre pièce que la sienne. Hotte ×1,5, pouvoirs débloqués plus tôt en proportion.
- **Rendu** : une scène et des lumières par pièce ; on ne dessine que la pièce où l'on est et celles aperçues par une porte (limitées à leur rectangle) ; jouets au-delà de 5 m en version allégée (3,4 fois moins de triangles, `allege()` dans `jouets.js`) ; ombres refaites seulement si un jouet a bougé, une image sur deux ; une seule lampe d'étagère par pièce ; résolution baissée toute seule sous 48 images/s.
- **Calcul** : seuls les jouets actifs sont parcourus ; un tas calme est arrêté net et s'endort seul (**jamais `sleep()`** : avec Rapier 0.21 le tas perdait parfois le plancher et s'y enfonçait, trouvé et corrigé le 23/12) ; une pièce hors de vue depuis 1,5 s sort de la simulation (`geler`) ; compteurs tenus à jour au lieu d'être recomptés.
- **Mesuré ici** (règle A, vers le tas, sans la passe d'ombres) : 371 000 triangles avant pour 360 jouets ; 316 000 après ; 312 000 dans la maison de 1 440 jouets (646 000 avec trois pièces en enfilade). Calcul au repos : environ 1 ms dans la maison ; 2 à 5 ms en B, autant que la pièce seule. Entrée dans la maison : 3 à 4 s. Sur le PC de l'utilisateur (touche **F**) : **169 images/s**, 4 pièces visibles, 593 000 triangles, résolution pleine.
- Retour du 23/12 : marche un peu plus rapide (3,1 → 3,5 m/s ; lutin 1,9 → 2,15), course inchangée.

## Progression (décidé le 23/12)
« C'est un jeu chill » : modes, pièces, tout est ouvert dès le début. **Seuls les pouvoirs et la taille de la hotte progressent** : le pouvoir lui-même arrive, puis sa recharge raccourcit (un niveau gagné ne se perd pas). Appliqué à la maquette :
| Pouvoir | Arrive à (pièce seule) | Recharge plus courte à | Recharge |
|---|---|---|---|
| Grelot | 4 % | 16, 38, 62 % | 20, 16, 12, 8 s |
| Aimant | 10 % | 24, 46, 72 % | 36, 27, 19, 12 s |
| À vos places | 20 % | 31, 54, 82 % | 60, 45, 32, 20 s |

Dans la maison, les pouvoirs arrivent après 1,5 fois plus de jouets que dans la pièce seule (24, 60 et 108 en « La hotte »), et les recharges suivent la part de toute la maison. 

**La hotte** progresse comme les pouvoirs (demandé le 23/12) : elle part petite et s'agrandit à 7, 28 et 50 % (7 % compté comme l'arrivée d'un pouvoir) : 5 → 8 → 12 → 16 places en « La hotte », 4 → 6 → 9 → 12 en « Les jouets remontés », 2 → 3 → 4 → 5 en « Haut comme un jouet », pareil dans la pièce seule et dans la maison. **Pas d'empilement** : un jouet = une place, même s'il est identique à un autre ; une case par place à l'écran, vides comprises, et la molette passe d'une case à l'autre. Valeurs à régler en jouant.

## Packs graphiques
Utilisés (tous **Kenney, CC0**, pris sur OpenGameArt) : **Holiday Kit, Cube Pets, Toy Car Kit** pour la première pièce (17 jouets sur 24 ; ours, ballon, cubes, tambour, canard, toupie et robot sont construits par le code, comme les pièces et les étagères) ; pour les trois autres : **Food Kit** (24 sortes), **Pirate Kit, Watercraft Kit, Castle Kit, Space Kit, Graveyard Kit** (le port), **Car Kit, Train Kit, Mini Characters, Mini Arcade, Furniture Kit** (le garage).
Encore de la réserve dans ces packs : une centaine d'aliments, 10 animaux de Cube Pets, bateaux, trains, voitures, 26 personnages.

Pour agrandir :
| Pack | Licence, prix | Intérêt |
|---|---|---|
| [KayKit Holiday Bits](https://kaylousberg.itch.io/holiday-bits) | CC0, gratuit (55 modèles) ou version complète | train, pain d'épice, biscuits, cadeaux ; style proche |
| [KayKit Furniture Bits](https://kaylousberg.itch.io/furniture-bits) | gratuit, licence à vérifier | meubles de l'atelier |
| [Akochan, Low Poly Toy Pack 50](https://akochan-lu.itch.io/low-poly-toy-pack-50) | dès 2,99 $, licence à lire | 50 jouets (robots, poupées, cubes) ; annoncé « fait avec l'aide de l'IA », style à comparer |
| [Chunky Stylized Props](https://maiconn-g.itch.io/chunky-stylized-props) | dès 9,99 $, licence à lire | 332 objets, plus lourds (5 000 triangles en moyenne) |

Itch.io demande maintenant une vérification de navigateur (`itch.py` échoue) ; son API donne quand même les packs gratuits et achetés (skill `packs-itch`).

## Multijoueur : 4 joueurs, un hôte et 3 invités (réflexion du 23/12 ; essai à deux programmé)
**Faisable.** Mesuré dans la maison (jouets qui bougent en même temps) : « La hotte » 13 à la première mesure puis 0 au calme, 1 par lancer ; « Haut comme un jouet » 5, 0, puis 2 à 4 ; « Les jouets remontés » 103 au départ, puis 10 à 30 en continu. On n'envoie que ceux-là : ordre de grandeur calculé, une dizaine de ko/s par invité à 20 envois par seconde.
- **Rôles** : l'hôte fait tourner la physique et tranche (deux mains sur le même jouet : le premier arrivé l'a). Les invités envoient des actions (prendre, ranger, lancer) et leur position ; ils affichent la réponse tout de suite et se corrigent si l'hôte refuse.
- **Liaison** : WebRTC de navigateur à navigateur, sans serveur de jeu. Il faut une mise en relation (code de salon) : Supabase Realtime, gratuit et déjà là, ou plus tard le VPS ([`serveur.md`](serveur.md)). Une partie des connexions (10 à 25 % selon des études anciennes sur les appels vidéo) ne passe pas en direct et demande un relais TURN : à prévoir en second temps. Seulement sur le site publié, pas dans un artefact.
- **À changer dans le code** : séparer l'état et l'affichage ; une hotte, une sélection et des recharges par joueur ; `geler` doit garder éveillées les pièces où se trouve n'importe quel joueur ; les fuyards fuient le joueur le plus proche ; des lutins visibles pour les autres.
- **Si l'hôte part** (messages version 5, 24/12) : **la relève**. Adieu reçu, liaison coupée ou 10 s de silence : les invités cherchent un hôte sous le même code (3,5 s, plus 7 s par rang) ; sinon le premier d'entre eux devient l'hôte (`relever` : ses jouets reprennent une physique, sa hotte et ses poches le suivent, ce que l'ancien hôte portait retombe) et les autres le retrouvent, chacun à sa place. L'ancien hôte, réveillé, cherche à son tour et redevient invité ; si deux hôtes se croisent sous un code, le plus entouré garde la partie, puis le plus avancé (`plusFort`). La partie reprise n'écrase pas celle que le nouvel hôte avait gardée dans le même mode (`sansGarde`).
- **Téléphones** : l'écran reste allumé pendant une partie à plusieurs (`wakeLock`) ; « Envoyer le code » ouvre le partage avec un lien `?code=` ; un appareil qui charge longtemps prévient (`charge`, 45 s de patience). Un appareil qui vient de dormir ne croit pas les autres partis (`reveil`).
- Essais : `outils/atelier-noel/reseau-releve.js` (part, dort, salon), deux téléphones et un PC imités. Options : `RELAIS=1`, `PERTE=.1`, `MAISON=1`.
- **Le relais** (v233, messages version 6) : deux téléphones se trouvaient mais la liaison directe échouait (essai de l'utilisateur du 24/12 ; en 4G, ou sur le même Wi-Fi quand Android ne résout pas les adresses `.local`). Au bout de 7 s, ou dès l'échec, l'invité demande le relais et la même liaison passe par un salon Supabase à deux, `atelier-CODE-INVITE` (`relayer`) : paquets groupés 8 fois par seconde (5 quand l'hôte a plusieurs relais), messages sûrs numérotés, accusés et renvoyés, dernière position de chaque jouet seulement. Tout est chiffré (ECDH P-256 puis AES-GCM). Un hôte qui refuse finalement de céder sa place le dit (`non`), et une offre perdue est renvoyée quand l’autre redemande. Le direct reste essayé d'abord.
  - Coût mesuré : 31 messages par seconde à deux. Offre gratuite de Supabase : 100 par seconde, 2 millions par mois, envois et réceptions comptés ([limites](https://supabase.com/docs/guides/realtime/limits), [prix](https://supabase.com/docs/guides/realtime/pricing)), soit environ 18 h de jeu à deux par mois (46 par seconde et 12 h à trois). Au-delà, ou pour plus de fluidité : un relais TURN (VPS de [`serveur.md`](serveur.md)).
- **Proposé** : progression commune (chacun a ses pouvoirs et sa hotte, débloqués par le total de l'équipe) ; on peut rejoindre en cours de partie ; 1 440 jouets à quatre, rien de plus au début.
- **Essai à deux** (demandé et fait le 23/12) dans la maquette, `maquettes/atelier-noel/reseau.js` (objet `Net`) : sur l'écran titre, « Créer une partie » donne un code de 5 signes, l'autre le tape et rejoint, même en cours de partie. On voit le lutin de l'autre (une couleur par joueur) et le jouet qu'il tient ; prendre, ranger, lancer, pouvoirs et trois modes à plusieurs ; progression commune, hotte et recharges à chacun ; les jouets remontés fuient le joueur le plus proche. La pause d'un joueur n'arrête pas les autres ; fenêtre de l'hôte cachée : un minuteur à part continue la partie. Jusqu'à 3 invités acceptés.
  - Mise en relation par un salon public Supabase Realtime `atelier-CODE` (message écrit d'après le client officiel `realtime-js`), et par `BroadcastChannel` entre deux fenêtres du même navigateur ; adresses par les serveurs STUN publics de Cloudflare et de Google ; pas de relais TURN (relais par Supabase depuis le 24/12).
  - Canal « sur » (ordres JSON, positions finales) et canal « vite » (20 fois par seconde, 14 octets par jouet qui bouge). Relevé en « Les jouets remontés » : 0,6 à 1,4 ko par envoi, soit 12 à 28 ko/s par invité.
  - Vérifié ici (`outils/atelier-noel/reseau-essai.js`) : 2 joueurs en A et B, 3 en C, mêmes jouets et mêmes casiers partout, dispute d'un même jouet, départ (ses jouets retombent), retour, fin de partie, hôte caché, mauvais code. **Confirmé par l'utilisateur le 24/12** entre deux PC différents.
  - Limite connue : les jouets d'un invité ont environ un dixième de seconde de retard.
- **Étapes** : 1. le vrai jeu solo, écrit avec l'état séparé ; 2. deux onglets du même PC ; 3. deux PC par Internet avec un code ; 4. quatre joueurs, coupures et relais.

## Décisions ouvertes
1. ~~La règle~~ : **décidé le 23/12, les trois sont gardées** comme trois modes du même jeu (La hotte, Les jouets remontés, Haut comme un jouet), avec la même maison, les mêmes jouets et les mêmes gestes. **Tous ouverts dès le début** (décidé le 23/12).
2. ~~Le nom~~ : **L'atelier en pagaille**, gardé le 23/12.
3. ~~Les pièces~~ : **toutes ouvertes dès le début** (décidé le 23/12, voir « Progression »). Les thèmes des quatre pièces restent une proposition.
4. Multijoueur : ~~progression~~ commune et ~~essai à deux d'abord~~ (accepté le 23/12) ; essai réussi le 24/12.

**Gestes possibles** (24/12, pack KayKit Character Animations 1.1 complet, même squelette que nos lutins ; une partie est dans le jeu depuis la session 2) : `PickUp`, `Throw`, `Interact`, `Holding_A` à `C` (jouets pris, lancés, portés) ; `Waving`, `Sit_Floor_*`, `Sit_Chair_*`, `Lie_*`, `Push_Ups` (gestes entre joueurs, sieste) ; `Jump_*`, `Crouching`, `Walking_Backwards` (déplacements) ; `Hammering`, `Sawing`, `Working_A` à `C` (lutins du décor ou de la fin). Pas de danse dans le pack.
