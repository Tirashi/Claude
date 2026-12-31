/* Vitrine des modèles d'« Avant l'hiver » faits dans Blender (outils/avant-l-hiver/blender/).
   Chaque modèle : modeles/<id>.glb (corps « Corps » + pièces animées nommées) et modeles/<id>-ao.jpg (occlusion cuite). */
const PENTE_FOREUSE=.4;// dénivelé du tapis de la foreuse (nb6.py : A et Z)
const CATS=[
  {id:'avalider',nom:'À vérifier',l:[// attendent l'avis de l'utilisateur : les y mettre dès l'ébauche (<id>-bloc), les passer dans « Validés » quand il dit oui. 5e champ : quoi regarder
    ['ressources56','Ressources des paliers 5 et 6','—','Ébauche du 31/12, les dix dernières, pas encore dans le jeu : uranium, terres rares, combustible, câble tressé, moteur linéaire, grimpeur, supraconducteur, processeur, module de station, cœur de fusion. L\'uranium et les terres rares voyagent en caissette, comme les autres minerais ; le grimpeur est celui de l\'ascenseur en petit.',['chaque marchandise se reconnaît-elle sur le tapis, même de loin ?','les dix icônes : aucune ne doit se confondre avec une autre','le supraconducteur (câble coupé au cœur bleu) et le moteur linéaire (chariot sur son rail) : est-ce que ça te parle ?']],
  ]},
  {id:'valides',nom:'Validés',l:[// refaits avec la méthode des modèles et acceptés, du plus récent au plus ancien
    ['source','Source chaude','4 × 4','Détaillée le 26/12 et mise dans le jeu. L\'eau monte au-dessus du conduit et s\'éclaircit vers le bord ; des rides passent les rebords et descendent les trois vasques. Chaque petit cordon de pierre marque un ancien niveau de l\'eau. Le geyser jaillit toutes les neuf secondes ; les perles autour de sa bouche sont des éclaboussures séchées. Dans le jeu, seule la centrale géothermique peut se poser dessus.'],
    ['passage','Passage','1 × 1','Détaillé le 26/12 et mis dans le jeu. Un seul modèle : le pont reste à plat, et les cases de tapis d\'avant et d\'après lui servent de rampes. Ici, deux croisements séparés d\'une case : ils font un seul long pont.'],
    ['separateur','Séparateur','1 × 1','Détaillé le 26/12 et mis dans le jeu. Le moteur orange pendu dessous fait tourner le plateau : il pivote avec chaque marchandise aux niveaux I et II, et tourne sans s\'arrêter au niveau III. Tapis pleins, 6 secondes par niveau.'],
    ['fusionneur','Fusionneur','1 × 1','Détaillé le 26/12 et mis dans le jeu. Les marchandises glissent sur les billes d\'acier ; les deux roues vertes tournées vers la sortie guident ce qui vient des côtés, chaque entrée à son tour. Tapis pleins, 6 secondes par niveau.',['les billes et les roues vertes de près','les marchandises qui tournent autour des roues','dans le jeu : elles ne sautent plus d\'une case à l\'autre']],
    ['tapis','Tapis et virage','—','Détaillé le 26/12 et mis dans le jeu. Le moteur orange de l\'arrivée entraîne le tambour par la chaîne sous carter ; le tambour tire la bande, qui revient par-dessous. Des rouleaux la portent (bouts d\'axe sur les flancs), les vis de tension règlent le tambour. La vitrine montre tour à tour les trois niveaux.'],
    ['drone','Drone de construction','—','Détaillé le 26/12 et dans le jeu. Il prend la caisse du hangar entre deux doigts, sous le rebord du couvercle, puis la garde jusqu\'au chantier. La tête sous son nez y bâtit la pièce au rayon bleu. Un voyage sur deux, il coupe un arbre et rapporte trois rondins dans la même pince. De retour sur son aire, sa batterie se remplit.'],
    ['poteau','Poteau électrique','1 × 1','Détaillé le 26/12 et dans le jeu. Un mât clair, une traverse et deux isolateurs, un par câble. Le courant descend dans le transformateur à anneau bleu, qui alimente les machines autour. Trois poteaux sont montrés en ligne, câbles tendus.'],
    ['pylone','Pylône haute tension','1 × 1','Détaillé le 26/12 et dans le jeu. Deux jambes qui se rejoignent, une grande console et deux chaînes d\'isolateurs, là où les câbles s\'accrochent. Même transformateur à anneau bleu que le poteau, en plus gros. Balise rouge en haut.'],
    ['stockage','Aire de stockage','5 × 4','Détaillée le 26/12 et dans le jeu. Un grand conteneur fermé : le tapis entre à gauche et ressort à droite. L\'écran du toit montre l\'icône de la ressource, les deux jauges avancent avec le remplissage (traits à 0, 50, 100, 150 et 200). Porte du personnel, échelle du toit, coins de levage comme sur un vrai conteneur. Ici elle se remplit et se vide, avec trois ressources l\'une après l\'autre.'],
    ['tourlog','Tour logistique','5 × 5','Détaillée et mise dans le jeu le 26/12. Les trois trappes amènent la ressource au magasin du bas, qui en remplit un conteneur ; les volets du toit s\'ouvrent et l\'élévateur le monte jusque sous le cargo. À l\'arrivée, l\'inverse. La jauge verte graduée montre le contenu, de 0 à 200. Ici, un côté charge et l\'autre décharge ; dans le jeu, une tour fait l\'un ou l\'autre.'],
    ['cargo','Cargo des tours','—','Ta silhouette, retravaillée et validée le 26/12 : réacteurs d\'un tiers plus petits, grand pare-brise incliné, flancs simplifiés. Longue coque à nez en coin et deux antennes, cabine jaune à l\'arrière, ailerons en « )( », conteneur accroché dessous et peint à la couleur de la ressource.'],
    ['hangar','Hangar à drones','8 × 8','Détaillé et mis dans le jeu le 25/12. Les pièces amenées par les huit trappes ressortent en caisses par le sas vert. Le transtockeur, un chariot à mât, les range dans les casiers. Il en reprend une autre et la pousse dans le monte-charge, d\'où elle arrive sur la terrasse des drones. Dans le jeu, les casiers se remplissent selon le stock, et le transtockeur ne roule que quand une pièce entre ou qu\'un drone part.'],
    ['hangar2','Hangar II','8 × 8','Détaillé et mis dans le jeu le 25/12. Le même hangar, agrandi sur place : trois rangées de casiers de plus, un mât plus haut, et trois aires de plus sur le toit arrière avec leurs bornes, soit six drones.'],
    ['forestiere','Exploitation forestière','4 × 4','Détaillée et mise dans le jeu le 25/12. La grue prend une grume sur le tas et la pose sur les rouleaux. La grume avance, la scie descend et la coupe en trois billots, qui passent un rideau et sortent par la trappe. La sciure aspirée sous la lame chauffe la petite chaudière. Elle met l\'huile sous pression pour la grue et la scie : le bâtiment marche sans électricité.'],
    ['pompe','Pompe à eau','3 × 3','Détaillée et mise dans le jeu le 25/12. L\'eau de mer arrive par la bride arrière, sous le bassin. Le tamis rotatif retient les algues et une rampe de buses le rince. Deux pompes verticales plongent dans l\'eau propre et la poussent par les clapets dans le collecteur, puis vers la conduite par la vanne à volant. Dans le jeu, un tuyau à demi enterré va de la bride arrière jusqu\'à la mer.'],
    ['eolienne','Éolienne','4 × 4','Détaillée et mise dans le jeu le 24/12. Le vent pousse les trois pales, qui font tourner l\'alternateur dans la nacelle fermée. La tête entière tourne sur sa couronne dentée pour rester face au vent. Le courant descend dans le mât jusqu\'au transformateur à ailettes, puis part par le petit mât du réseau. Boulons, soudures et joints sont dans la texture : le modèle reste léger, car on en pose beaucoup.'],
    ['batteries','Banc de batteries','3 × 3','Fait le 24/12 avec la méthode des modèles ; il remplace le banc écrit en code. Deux baies montrent leurs cellules jaunes, les mêmes que sur les tapis, derrière une grille de protection. Entre elles, la jauge à huit segments dit combien il reste. Des impulsions bleues courent sur les barres de cuivre : vers les baies quand le banc se charge, dans l\'autre sens quand il rend le courant. Derrière, l\'onduleur et le transformateur ; au centre, le mât où s\'accroche le câble du réseau.'],
    ['panneau','Champ solaire','6 × 5 en exemple','Refait le 24/12 avec la méthode des modèles. Dans le jeu, il garde la taille que tu traces : le panneau se répète, chaque rangée a son coffret, son chemin de câbles et son robot de nettoyage, et un mât au coin arrière reçoit le câble du réseau. Les panneaux regardent le soleil du jeu ; les anciens lui tournaient le dos.'],
    ['mineuranium','Mine d\'uranium','4 × 4','Nouvelle le 24/12 : une mine profonde, à la place de la foreuse empruntée. Le treuil tire le câble par-dessus les deux grandes roues et remonte la benne orange, guidée par des rails. En haut, elle bascule dans la trémie. Le minerai passe sous le portique jaune, qui mesure sa radioactivité : le bon sort à droite, le trop pauvre (gris) est poussé dans le bac de rebut, devant. La tour bleue et blanche aspire l\'air du puits, pour chasser le radon. Dans le jeu, une benne toutes les 6 s, comme les 10 minerais par minute.'],
    ['extracteurterres','Extracteur de terres rares','4 × 4','Nouveau le 24/12, à la place de la foreuse empruntée. La roue à godets creuse la terre, tenue par son bras et des haubans. Le tapis monte le mélange de terre et de grains violets jusqu\'au tambour magnétique : les grains y collent et partent vers la sortie, la terre sans valeur retombe dans la fosse par la goulotte orange. Derrière : la salle des machines et le transformateur qui alimente l\'aimant.'],
    ['port','Terminal du port','14 × 10','Fait le 24/12 avec la méthode des modèles ; il remplace le port écrit en code. Les pièces du contrat entrent par les quatre trappes côté terre, tombent sur un tapis qui les rassemble, et l\'empoteuse jaune les pousse dans un conteneur ouvert. Les vides attendent sous leur abri. Plein, le conteneur roule jusque sous la grue, qui le prend, avance sur ses rails et le pose à sa place sur le pont. Le navire part quand ses dix-huit places sont prises. Dans le jeu, les conteneurs prennent la couleur du client.'],
    ['navire','Navire du port','—','Fait le 24/12 avec la méthode des modèles. Amarré par l\'arrière : le pont dégagé est du côté du quai, dix-huit places marquées au sol, entre des guides jaunes. Le château, sa passerelle vitrée et ses deux cheminées sont à l\'avant, hors de portée de la grue. Canots orange sous leurs bossoirs, radar, dôme, guindeau et ses chaînes, ancres.'],
    ['cimenterie','Cimenterie','7 × 5','Refaite le 23/12 avec la méthode des modèles : on suit la pierre jusqu\'au bloc. Elle tombe entre deux rouleaux dentés, un élévateur à godets la monte dans le silo, le four tournant la cuit (air soufflé par le tuyau orange, fumées par la cheminée), puis le malaxeur la mêle à l\'eau et remplit les coffrages. Chaque coffrage avance d\'un poste, passe au démoulage et le béton sort à l\'est. Devant : la cuve d\'eau et sa pompe, le pupitre, des blocs finis sur palette.'],
    ['assembleuse','Assembleuse II','6 × 6','Refaite le 23/12 avec la méthode des modèles : une cellule robotisée, qui réunit deux matières. Chacune sort du magasin sur sa table à rouleaux ; deux grands bras les prennent avec leurs ventouses et les empilent sur la même palette ; le convoyeur avance d\'un pas, la tête de montage descend les visser et les souder, puis la pièce finie passe au contrôle et sort à l\'est (les ratés tombent dans le bac rouge). Les pièces suivent la recette choisie ; ici six recettes défilent, deux pièces de chaque : circuit, moteur, paquet III, batterie, fibre, processeur. Derrière : les armoires des robots et la pompe à vide des ventouses. Au-dessus du magasin : la cabine de pilotage.'],
    ['assembleuse1','Assembleuse I','6 × 5','Refaite le 23/12 avec la méthode des modèles : un atelier de presse, une matière entre et prend sa forme. Le lingot sort du sas ; deux barres à doigts le pincent et le passent de poste en poste. La presse l\'écrase d\'un coup, menée par un grand volant que le moteur entraîne par sa courroie ; la fraiseuse, arrosée, le termine ; il passe au contrôle et sort à l\'est. Les pièces suivent la recette : ici engrenage, plaque, fil de cuivre, poutre, aimant puis paquet de recherche. Devant : le bac à copeaux, les matrices de rechange (une par recette) et le pupitre. Derrière : l\'armoire électrique et le compresseur.'],
    ['fonderie','Fonderie','5 × 5','Refaite le 23/12 avec la méthode des modèles : on suit le métal de bout en bout. Le minerai entre par le sas, une benne le hisse le long de sa tour et le verse dans la trémie. Le four le fond dans un creuset entouré d\'une bobine de cuivre, alimentée par l\'armoire électrique et refroidie par le groupe froid. Le métal coule par la rigole dans une chaîne de moules ; les lingots passent sous la rampe d\'eau et sortent. Les fumées traversent le filtre, puis la cheminée. Dans le jeu, le minerai et les lingots prennent la couleur de la recette : fer, cuivre ou verre.'],
    ['laboratoire','Laboratoire','4 × 4','Fait le 23/12 avec la méthode des modèles, c\'est le premier modèle Blender de ce bâtiment. Les paquets de recherche entrent par le sas, un monte-charge vitré les hisse à l\'étage, un petit convoyeur à rouleaux les passe au carrousel, qui les fait tourner sous quatre analyseurs, autour d\'une chambre de mesure. Sous la coupole, on voit travailler le dernier étage ; la parabole envoie les résultats. Il s\'empile : ici 1, 2, 3 puis 5 étages.'],
    ['ascenseur','Ascenseur orbital','23 × 23','Refait le 23/12 avec la méthode des modèles, d\'après le dessin validé le 18/12. Les pièces entrent dans les quatre quais par les tapis, montent par un monte-charge et sortent sur un chariot. Les chariots chargent le grimpeur, une cabine serrée sur le câble par ses galets, qui part vers l\'orbite et redescend chercher la suite. Au fond du puits, la mâchoire orange tient le câble et quatre vérins le tendent ; en haut, l\'anneau de guidage le garde droit. Les quatre paraboles du halo envoient son énergie au grimpeur. Dans le jeu, la station grandit à chaque phase livrée.'],
    ['fission','Centrale à fission','7 × 7','Refaite le 23/12 avec la nouvelle méthode, d\'après un réacteur à eau pressurisée. Le combustible arrive par le tapis et passe dans l\'enceinte par un conduit blindé. Derrière la tranche vitrée, le cœur luit en bleu au fond de sa piscine ; les barres de contrôle montent avec la puissance. L\'eau du cœur (orange) chauffe deux générateurs de vapeur, qui font tourner la turbine sous verrière et l\'alternateur. Le condenseur refait de l\'eau (bleu), renvoyée au réacteur ; son eau de refroidissement passe par la grande tour, la seule du jeu.'],
    ['geothermie','Centrale géothermique','5 × 5','Refaite le 23/12 avec la méthode des modèles, d\'après une vraie centrale à vapeur. Le puits, planté dans la source chaude, remonte un mélange d\'eau et de vapeur ; la cuve debout les sépare. La vapeur passe la vanne orange et fait tourner la turbine sous sa verrière, puis l\'alternateur au bout du même arbre. Derrière, l\'aérocondenseur à deux ventilateurs la refroidit : elle redevient eau. Tout ce qui est bleu est de l\'eau, qu\'une pompe renvoie dans le sol. Le courant part par le transformateur.'],
    ['foreuse','Foreuse','4 × 4','Refaite le 22/12 avec la méthode des modèles : on voit enfin la vis forer. La tête coulisse le long des deux montants à crémaillère, tenue par deux vérins ; elle prend son courant sur le rail de cuivre et enfonce la vis dans le gisement. Les spires remontent le minerai jusqu\'au bac jaune ; il descend par la goulotte sur le tapis incliné et entre dans le caisson de sortie. Derrière : le groupe électrique et deux tiges de rechange. Dans le jeu, le minerai prend la couleur du gisement.'],
    ['raffinerie','Raffinerie','7 × 5','Refaite le 22/12 avec la méthode des modèles. Le pétrole arrive à gauche par la conduite ; le four le chauffe et l\'envoie dans la grande colonne, qui le sépare selon la hauteur (trois hublots montrent les produits). La coupe du milieu va dans la sphère, le réacteur à plastique, puis dans la vis chauffée et la presse, qui forme des bobines blanches. La coupe du bas va dans la cuve de devant, le réacteur à résine ; la buse remplit les pots du plateau tournant. Les gaz du sommet brûlent à la torchère, et le fond de colonne retourne chauffer le four. Bobines et pots entrent dans le hall de sortie, chacun vers sa bouche.'],
    ['acierie','Aciérie','6 × 5','Refaite le 22/12 avec la méthode des modèles, d\'après une vraie aciérie à l\'oxygène. Les lingots et le charbon entrent à gauche, montent par l\'élévateur à godets et tombent par la goulotte orange dans le four, cerclé d\'orange avec son regard rougeoyant ; la lance bleue y descend du toit pour souffler l\'oxygène du réservoir. L\'acier coule par la rigole dans la poche, que le pont roulant amène au-dessus du répartiteur, où elle se vide par le fond. La barre rouge avance sur les rouleaux, les deux chalumeaux du portique la coupent, et la brame entre dans le hall de sortie. Derrière : dépoussiéreur, ventilateur et cheminée pour les fumées.'],
    ['fusion','Centrale à fusion','8 × 8','Refaite le 20/12 avec la méthode des modèles (fiche d\'après les vrais tokamaks, volumes validés, puis détails). Le tokamak : chambre en anneau sur huit pieds, seize bobines toroïdales violettes posées sur le socle, solénoïde central, bobine poloïdale, deux hublots sur le plasma (ils ne luisent qu\'en marche) et quatre brides pleines ; l\'injecteur de neutres derrière chauffe le plasma. Cuves d\'hélium liquide et boîte froide à gauche (aimants supraconducteurs). L\'eau entre devant, passe au traitement (le deutérium monte à la chambre), puis au générateur de vapeur relié à la chambre ; la turbine tourne dans la salle, les aéroréfrigérants condensent la vapeur, les transformateurs envoient le courant.'],
    ['enrichisseur','Enrichisseur','5 × 5','Refait le 20/12 avec la méthode des modèles (fiche, volumes validés, puis détails), de gauche à droite : l\'uranium entre par la trappe de gauche et devient un gaz dans l\'aile gauche, stocké dans des cylindres jaunes couchés sur berceaux ; douze centrifugeuses cerclées séparent le gaz dans la fosse (les têtes des rotors tournent, un collecteur par rangée relie les deux ailes) ; l\'eau (bride bleue à gauche) refroidit la fosse par le groupe froid ; la poudre enrichie descend à la presse à pastilles (le piston frappe), les pastilles retournent dans l\'aile droite et le combustible sort à droite. Bloc jaune aux montants blindés et feux d\'angle, aspiration de la fosse vers le caisson filtrant et la cheminée, plateforme et échelle sur l\'aile droite.'],
    ['fabricateur','Fabricateur','7 × 5','Refait le 20/12 avec la méthode des modèles (fiche, volumes validés, puis détails) : la chaîne de cartes électroniques traverse la salle blanche derrière la grande baie. Les cartes nues sortent du magasin bleu, trois robots prennent une puce sur leur bobine et la posent sur la carte, la carte passe sous le four de refusion puis sous la presse d\'enrobage, et le microcontrôleur part vers l\'aile de sortie. Aile d\'entrée à trois trappes et toit-terrasse, centrale d\'air et chemin de câbles en échelle sur le toit, terrasse et échelle de l\'aile de sortie, groupe froid dont l\'eau glacée entre dans le mur.'],
    ['puits','Puits de pétrole','4 × 4','Refait le 20/12 avec la nouvelle méthode : une planche de six vues de Nano Banana en 2K, mesurée sur une grille, puis le modèle comparé vue par vue. Chevalet blanc à bandes vertes, balancier épais à panneaux verts, tête de cheval en arc ajourée dont l\'avant reste à l\'aplomb de la tête de puits, manivelles à disques et contrepoids dont les bielles gardent leur longueur, réducteur arrondi et moteur cylindrique à ailettes, tête de puits à volants dans sa tache de pétrole, plateforme à rambarde verte et son échelle, séparateur couché, transformateur et armoire raccordés au moteur ; le pétrole sort par la bride bleue au bord gauche.'],
    ['fourarc','Four à arc','5 × 5','Refait le 20/12 avec la nouvelle méthode (fiche de fonctionnement, volumes validés, puis détails) : sable et charbon montent par deux galeries couvertes du hall d\'arrivée jusqu\'à la trémie sur son portique ; la cuve cerclée d\'orange reçoit trois électrodes de graphite tenues par des mâchoires de cuivre et des vérins sous la plateforme, qui montent et descendent ; le transformateur les alimente par des barres de cuivre et des câbles souples qui coulissent dans leurs gaines ; la hotte aspire les fumées vers le filtre à manches et sa cheminée ; le silicium coule par la rigole dans la lingotière, que le chariot porte sur ses rails jusque dans le hall de sortie par sa porte ; poste de l\'opérateur devant.'],
  ]},
  {id:'decor',nom:'Décor et ressources',l:[
    ['ressources','Ressources des paliers 1 et 2','—','Validées et dans le jeu : engrenage, sable siliceux, verre, circuit, aimant, batterie, avec les paquets I et II.'],
    ['ressources34','Ressources des paliers 3 et 4','—','Validées et mises dans le jeu le 31/12 : acier, poutre, silicium, semi-conducteur, plastique, résine, fibre de carbone, microcontrôleur. Chacune a la forme que sort sa machine.'],
    ['paquets','Les six paquets de recherche','—','Validés le 30/12 : la cellule lumineuse des paliers I à VI. La couleur et le nombre de bagues disent le palier.'],
    ['pin','Pin','—','Grand pin aux étages d\'aiguilles irréguliers.'],
    ['pin2','Pin moyen','—','Pin plus trapu.'],
    ['sapin','Jeune sapin','—','Petit conifère dense.'],
    ['bouleau','Bouleau','—','Tronc blanc, feuillage léger.'],
    ['buisson','Buissons','—','Touffes basses pour les lisières.'],
    ['herbe','Herbes','—','Touffes d\'herbe et fleurs sauvages.'],
    ['souche','Souche et rondin','—','Ce qu\'il reste après la forestière.'],
    ['rochers','Rochers','—','Blocs de granite moussus.'],
    ['gisement-fer','Gisement de fer','—','Roche rouille veinée de minerai.'],
    ['gisement-cuivre','Gisement de cuivre','—','Roche aux veines vert-de-gris.'],
    ['gisement-charbon','Gisement de charbon','—','Blocs noirs et brillants.'],
    ['gisement-calcaire','Gisement de calcaire','—','Roche claire en strates.'],
    ['r-bois','Bois','—','Rondins liés.'],
    ['r-fer','Minerai de fer','—','Morceaux de minerai.'],
    ['r-cuivre','Minerai de cuivre','—','Morceaux vert-de-gris.'],
    ['r-charbon','Charbon','—','Gros morceaux.'],
    ['r-calcaire','Calcaire','—','Blocs clairs.'],
    ['r-lingot','Lingot de fer','—','Lingot coulé.'],
    ['r-lcuivre','Lingot de cuivre','—','Lingot brillant.'],
    ['r-plaque','Plaques','—','Tôles en paquet.'],
    ['r-engrenage','Engrenage','—','Une roue dentée à bras, percée en son centre. Dix dents, comme la pièce taillée dans l\'assembleuse I.'],
    ['r-silice','Sable siliceux','—','Un tas de sable clair dans la caissette jaune des minerais, avec quelques grains de quartz.'],
    ['i-silice','Sable siliceux (icône)','—','Le tas sans sa caissette : c\'est lui que montrent les menus.'],
    ['r-verre','Verre','—','Trois vitres debout dans un râtelier : à plat, elles ressembleraient aux plaques de fer. Le verre est opaque, pour rester léger quand il y en a des centaines.'],
    ['r-circuit','Circuit imprimé','—','Une carte verte : une grosse puce, trois condensateurs bleus, des pistes et un peigne de contacts dorés.'],
    ['r-aimant','Aimant','—','Un fer à cheval rouge aux pôles d\'acier. Les deux bobines de cuivre viennent de sa recette : un lingot et du fil.'],
    ['r-batterie','Batterie','—','Quatre cellules jaunes, les mêmes que dans les baies du banc de batteries, serrées dans un bac et reliées par deux barres de cuivre.'],
    ['r-paquet1','Paquet de recherche I','—','Un tube de lumière entre deux embouts, protégé par trois montants. Une bague.'],
    ['r-paquet2','Paquet de recherche II','—','Deux bagues, lumière bleue.'],
    ['r-paquet3','Paquet de recherche III','—','Trois bagues, lumière verte.'],
    ['r-paquet4','Paquet de recherche IV','—','Quatre bagues, lumière violette.'],
    ['r-paquet5','Paquet de recherche V','—','Cinq bagues, lumière orange.'],
    ['r-paquet6','Paquet de recherche VI','—','Six bagues sombres, lumière blanche.'],
    ['r-fil','Fil de cuivre','—','Bobine.'],
    ['r-moteur','Moteur','—','Moteur électrique sur son socle.'],
    ['r-beton','Béton','—','Parpaings sur une palette.'],
    ['r-obus','Obus','—','Obus en caisse.'],
  ]},
  {id:'archives',nom:'Hors du jeu',l:[// anciens modèles et pièces mises de côté (défense, fusée, charbon)
    ['fusionneur3-bloc','Fusionneur (proposition C, non retenue)','1 × 1','Ébauche du 26/12, sans portique. Le jumeau du séparateur : un plateau rond, fixe, cerclé de vert, où trois voies blanches n\'en font qu\'une.'],
    ['fusionneur-bloc','Fusionneur (proposition A, non retenue)','1 × 1','Ébauche du 26/12. Trois tapis entrent, un seul sort. La bande file vers la sortie, des rouleaux amènent ce qui vient des côtés, et chaque entrée passe à son tour. Le portique vert marque la sortie ; sur son toit, trois voies n\'en font qu\'une.'],
    ['drone2-bloc','Drone à deux turbines (proposition B)','—','Ébauche du 26/12, pas retenue : l\'utilisateur a gardé le drone à quatre hélices.'],
    ['cargo2','Cargo B : la navette','—','Proposition du 26/12 : une petite navette spatiale. Nez effilé et verrière du pilote à l\'avant, ailes en flèche aux bouts relevés, double dérive, trois réacteurs. Le conteneur est encastré sous le ventre, entre deux carénages. Blanc et bleu comme la tour, orange aux bouts d\'ailes. Pas retenu : trop navette.'],
    ['cargo3','Cargo C : le transporteur','—','Proposition du 26/12, plus cargo que navette. Une cabine massive à grand pare-brise devant, un gros bloc moteur à deux tuyères derrière, et entre les deux une simple poutre. Le conteneur pend dessous, tenu par deux étriers : on le voit d\'en haut, de chaque côté de la poutre. Réservoirs de carburant sur les flancs du moteur. Pas retenu.'],
    ['vapeur','Centrale à vapeur','7 × 7','Refaite le 24/12, puis mise de côté : le jeu ne brûle plus rien pour le courant. Le charbon arrive par le tapis et avance lentement dans le feu sur une grille mobile ; il rougit, puis tombe en cendres dans la benne. Au-dessus, l\'eau (bleu) monte par les tubes chauffés jusqu\'au ballon, le gros cylindre du haut, où elle devient vapeur. La vapeur descend faire tourner la turbine et l\'alternateur ; le courant part par le transformateur et le mât. Le condenseur la refroidit : elle redevient eau et la pompe la renvoie au ballon. Les fumées passent par le filtre à poussières, derrière, avant la cheminée.'],
    ['centralebois','Centrale à bois','5 × 5','Refaite d\'après la planche de Nano Banana : le bois entre à gauche dans une trémie qui nourrit la chaudière couchée ; porte du foyer rougeoyante et bûches devant ; vapeur vers la turbine à carter rond et l\'alternateur, câble jusqu\'au transformateur au sol ; carneau vers la cheminée (échelle, bague sombre), portes, écran, cendrier, râtelier, hachures, relief cuit. 10 kW sans vent.'],
    ['foreuse-avant','Foreuse du 17/12 (pour comparer)','4 × 4','La version précédente, encore dans le jeu avant l\'essai : caisson sur un châssis ouvert devant.'],
    ['fonderie2','Fonderie II','5 × 5','Refaite d\'après la planche de Nano Banana : le minerai monte par l\'élévateur à trémie du coin avant gauche jusque dans la tour octogonale (nervures boulonnées, fentes rougeoyantes) ; le métal fondu coule par une rigole et une chute rougeoyantes jusqu\'au refroidisseur, près de la sortie ; passerelle à caillebotis et rambarde autour de la tour, échelles, dôme nervuré, deux cheminées ; porte, ouïes et écrans, boîtiers au dos, hachures, relief cuit.'],
    ['centrale','Centrale au charbon','6 × 6','Chaudière fermée, haute cheminée qui fume, turbine couchée et transformateurs ; le charbon entre derrière.'],
    ['canon','Canon de défense','3 × 3','Tourelle blanche à double tube sur un pont : le tapis d\'obus passe dessous, de part en part.'],
    ['basechasseurs','Base de chasseurs','—','Aire d\'envol des chasseurs qui interceptent les pillards.'],
    ['chasseur','Chasseur','—','Petit chasseur de défense.'],
    ['saboteur','Saboteur','—','Machine pillarde graphite et rouge : six pattes, filet lumineux, œil rouge et pinces.'],
    ['barge','Barge de débarquement','—','Barge ennemie graphite et rouge : rampe avant, cabine à visière rouge, échappement.'],
    ['site','Site de lancement','20 × 18','Hall d\'assemblage à coque claire (cinq bouches de livraison), rails, pas de tir octogonal, tour de service, réservoirs d\'ergols, salle de contrôle et la fusée à six étages.'],
    ['rampe','Rampe solaire','16 × 6','Étape 5 : rampe électromagnétique courbe, comme un tremplin, qui envoie sans fin des satellites solaires. Hall de chargement à deux bouches, anneaux accélérateurs qui s\'allument l\'un après l\'autre, capsule prête au départ, condensateurs. Bouton « Lancer » : charge, anneaux qui s\'allument, tir le long de la courbe, panneaux qui se déplient là-haut ; chaque satellite reste une étoile.'],
  ]},
];
const T=THREE,cv=document.createElement('canvas');document.body.prepend(cv);
const ren=new T.WebGLRenderer({canvas:cv,antialias:true});ren.setPixelRatio(Math.min(2,devicePixelRatio||1));
ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.05,800);
const hemi=new T.HemisphereLight(0xd4e6ff,0x6a5a40,.95);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff1dc,2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
// ciel : dégradé ; sol : herbe peinte avec un léger bruit
const ciel=(()=>{const c=document.createElement('canvas');c.width=2;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#8fb4d6');g.addColorStop(.6,'#c9dceb');g.addColorStop(1,'#e8eef2');x.fillStyle=g;x.fillRect(0,0,2,256);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})();
scene.background=ciel;scene.fog=new T.Fog(0xc9dceb,60,260);
const herbeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#6f9a48';x.fillRect(0,0,512,512);
  for(let i=0;i<9000;i++){const r=Math.random();x.fillStyle=r<.33?'#5f8a3e':r<.66?'#7fa856':'#8cb062';x.globalAlpha=.35;x.fillRect(Math.random()*512,Math.random()*512,2+Math.random()*3,2+Math.random()*3)}
  x.globalAlpha=1;const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(40,40);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t})();
const sol=new T.Mesh(new T.CircleGeometry(300,64),new T.MeshStandardMaterial({map:herbeTex,roughness:1}));sol.rotation.x=-Math.PI/2;sol.receiveShadow=true;scene.add(sol);
// grille de l'emprise (les cases du jeu)
const grille=new T.Group();scene.add(grille);
function poseGrille(w,h){grille.clear();if(!w)return;const m=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.35}),P=[];
  for(let i=0;i<=w;i++)P.push(i-w/2,.012,-h/2,i-w/2,.012,h/2);for(let j=0;j<=h;j++)P.push(-w/2,.012,j-h/2,w/2,.012,j-h/2);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));grille.add(new T.LineSegments(g,m))}
// fumée : petites bouffées
const fumTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const PUFFS=[];for(let i=0;i<120;i++){const s=new T.Sprite(new T.SpriteMaterial({map:fumTex,transparent:true,depthWrite:false,opacity:0,color:0xe9edf0}));s.visible=false;scene.add(s);PUFFS.push({s,a:0,v:new T.Vector3()})}
let puffI=0;function puff(p,taille){const q=PUFFS[puffI++%PUFFS.length];q.s.visible=true;q.a=1;q.s.position.copy(p);q.t=taille;q.v.set((Math.random()-.5)*.2,.9+Math.random()*.4,(Math.random()-.5)*.2+.25);q.s.scale.setScalar(taille*.6)}

// bouton Relief : avec ou sans la normal map et l'usure cuites (comparaison)
const RELIEF=[];let reliefOn=true;
function majRelief(){for(const m of RELIEF){m.normalMap=reliefOn?m.userData.rel[0]:null;m.roughnessMap=reliefOn?m.userData.rel[1]:null;m.needsUpdate=true}const b=document.getElementById('bRelief');if(b)b.classList.toggle('on',reliefOn)}
const CACHE={},loader=new T.GLTFLoader(),texL=new T.TextureLoader();
function charge(id){if(CACHE[id])return CACHE[id];
  CACHE[id]=new Promise((ok,ko)=>{const tx=texL.load('modeles/'+id+'.jpg'+(typeof MV!=='undefined'&&MV[id]?'?v='+MV[id]:''));tx.flipY=false;tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
    const rel=typeof MV!=='undefined'&&MV[id+'#r']?['-n','-r'].map(s=>{const t=texL.load('modeles/'+id+s+'.jpg?v='+MV[id]);t.flipY=false;t.anisotropy=4;return t}):null;
    const lire=essai=>loader.load('modeles/'+id+'.json'+(typeof MV!=='undefined'&&MV[id]?'?v='+MV[id]:''),g=>{const sc=g.scene,mats=new Map();
      // la texture cuite (couleur procédurale × occlusion) habille le corps ; les pièces animées gardent leurs couleurs
      sc.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;let corps=false;for(let p=o;p;p=p.parent)if(p.name==='Corps'||p.name==='Hangar')corps=true;
        if(corps&&o.geometry.attributes.uv){let m=mats.get(o.material);if(!m){m=o.material.clone();m.map=tx;m.color.set(0xffffff);if(rel){m.normalMap=rel[0];m.normalScale.set(1,-1);m.roughnessMap=rel[1];m.userData.rel=rel;RELIEF.push(m)}mats.set(o.material,m)}o.material=m}});
      ok(sc)},undefined,e=>{if(essai<3)return setTimeout(()=>lire(essai+1),600*essai);console.error(id,e);delete CACHE[id];ko(e)});lire(1)});
  CACHE[id].then(sc=>{PRETS[id]=sc},()=>{});return CACHE[id]}
// mémoire graphique : seuls les derniers modèles vus y restent ; three.js y remet les autres quand on y revient
const PRETS={},VUS=[];
function allege(ids){for(const i of ids){const k=VUS.indexOf(i);if(k>=0)VUS.splice(k,1);VUS.push(i)}const garde=new Set(VUS.slice(-Math.max(5,ids.length)).concat(ens?[]:['navire','cargo','solcoffret','solmat','solrobot']));
  for(const i in PRETS)if(!garde.has(i))PRETS[i].traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();const m=o.material;for(const t of[m.map].concat(m.userData.rel||[]))if(t)t.dispose()})}

// ---- caméra en orbite
const O={yaw:.75,pitch:.42,dist:10,tx:0,ty:1,tz:0,cy:.75,cp:.42,cd:10,ctx:0,cty:1,ctz:0,auto:true,idle:0};
// zone visible entre le bandeau du haut et la carte du bas : le modèle y est centré
function zone(){const H=innerHeight,rh=document.getElementById('haut').getBoundingClientRect(),rb=document.getElementById('bas').getBoundingClientRect(),t=rh.height?rh.bottom+6:0,b=rb.height?rb.top-6:H;
  return {t:Math.max(0,t),b:Math.min(H,Math.max(t+80,b)),H,W:innerWidth}}
function decale(){const z=zone(),dy=(z.t+z.b)/2-z.H/2;cam.setViewOffset(z.W,z.H,0,-dy,z.W,z.H)}
function cadre(box,force){const c=box.getCenter(new T.Vector3()),R=box.getSize(new T.Vector3()).length()*.5;const z=zone();
  const tv=Math.tan(cam.fov*Math.PI/360),vh=Math.atan(tv*(z.b-z.t)/z.H),hh=Math.atan(tv*z.W/z.H);
  O.tx=c.x;O.ty=c.y;O.tz=c.z;O.dist=R/Math.sin(Math.min(vh,hh))*(ens?.78:.95);O.min=O.dist*.25;O.max=O.dist*3;
  if(force){O.cd=O.dist;O.ctx=O.tx;O.cty=O.ty;O.ctz=O.tz}}
const ptrs=new Map();let pinch0=0,dist0=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});O.idle=0;if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);dist0=O.dist}});
cv.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;O.idle=0;
  if(ptrs.size===1){O.yaw-=(e.clientX-p.x)*.008;O.pitch=Math.min(1.45,Math.max(.08,O.pitch+(e.clientY-p.y)*.006))}
  p.x=e.clientX;p.y=e.clientY;if(ptrs.size===2){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0)O.dist=Math.min(O.max,Math.max(O.min,dist0*pinch0/d))}});
const fin=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch0=0};cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
cv.addEventListener('wheel',e=>{e.preventDefault();O.idle=0;O.dist=Math.min(O.max,Math.max(O.min,O.dist*Math.exp(e.deltaY*.0012)))},{passive:false});

// ---- état de la vitrine
let cat=Math.max(0,CATS.findIndex(c=>c.l.length)),idx=0,ens=false,soir=false,courant=new T.Group(),ANIM=[];scene.add(courant);
  // trajets des minerais des deux mines, les mêmes que dans le jeu (palier56.js)
  // exploitation forestière : un tour de 9,6 s. La grue prend une grume sur le tas et la pose sur les rouleaux ; la scie la coupe en trois billots, qui passent le rideau du sas
  // aire de stockage : l'écran du toit montre la ressource (photo du modèle 3D, comme les icônes du jeu), les jauges suivent le remplissage ; 12 s par ressource
  const STOCK={RES:['lcuivre','beton','moteur'],tx:{},
    photo(sc,lueur){const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(256,256);r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.setClearColor(0,0);
      const s=new T.Scene(),m=sc.clone(true);s.add(new T.HemisphereLight(0xdfefff,0x55606a,1.2),m);const d=new T.DirectionalLight(0xfff1dc,2.4);d.position.set(3,6,4);s.add(d);
      const b=new T.Box3().setFromObject(m),c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),q=Math.max(z.x,z.y,z.z),k=new T.PerspectiveCamera(20,1,.01,100);k.position.set(c.x+q*1.55,c.y+q*1.75,c.z+q*1.9);k.lookAt(c);r.render(s,k);
      const e=document.createElement('canvas');e.width=e.height=256;const x=e.getContext('2d');x.fillStyle='#1d2228';x.fillRect(0,0,256,256);x.strokeStyle='#5fd4ff';x.lineWidth=8;x.strokeRect(8,8,240,240);if(lueur){const g=x.createRadialGradient(128,120,20,128,120,118);g.addColorStop(0,lueur);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.75;x.fillStyle=g;x.fillRect(12,12,232,232);x.globalAlpha=1}x.drawImage(r.domElement,14,14,228,228);
      r.dispose();if(r.forceContextLoss)r.forceContextLoss();const t=new T.CanvasTexture(e);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t},
    async prep(o,ok){const cs=await Promise.all(this.RES.map(r=>this.tx[r]?null:charge('r-'+r).catch(()=>null)));if(!ok())return null;this.RES.forEach((r,i)=>{if(cs[i])this.tx[r]=this.photo(cs[i])});
      const m=new T.Mesh(new T.PlaneGeometry(1.5,1.5).rotateX(-Math.PI/2),new T.MeshBasicMaterial({toneMapped:false}));m.position.y=2.03;o.add(m);let j=null;o.traverse(n=>{if(n.name==='JaugeS')j=n});return{m,j}},
    pose(V,t){const n=Math.floor(t/12),u=t-n*12,f=Math.max(0,Math.min(1,u<6?u/5.5:(12-u)/5.5)),x=this.tx[this.RES[((n%3)+3)%3]];V.j.scale.x=Math.max(.001,f);V.m.visible=!!x&&f>.01;if(x&&V.m.material.map!==x){V.m.material.map=x;V.m.material.needsUpdate=true}}};
  // fusionneur et séparateur : la pièce au milieu de quatre bouts de tapis de deux cases, tapis pleins (une marchandise par case), chaque voie à son tour ;
  // 6 s par étape : niveaux I, II, III, le plateau du séparateur tourne sans s'arrêter au niveau III
  const NOEUD={V:[1.5,3,6],TX:['niveau I · 90 par minute','niveau II · 180 par minute','niveau III · 360 par minute'],DIR:[[1,0],[0,1],[0,-1]],// tout droit, à droite, à gauche
    prep(o,fus,ok,haut){const V={it:[],fus,tx:TAPIS.bande('rgba(235,185,70,.75)')};if(!fus)charge('separateur-plateau').then(q=>{if(ok()){V.pl=q.clone(true);o.add(V.pl)}});const m=new T.MeshStandardMaterial({map:V.tx,roughness:.85});V.tx.anisotropy=8;
      const bande=(L,x,z,ry)=>{const g=new T.BoxGeometry(L,.02,.76),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)+L/2,p.getZ(i)/.76+.5);const b=new T.Mesh(g,m);b.position.set(x,.765,z);b.rotation.y=ry;b.castShadow=b.receiveShadow=true;o.add(b)};
      const R=Math.PI/2,br=fus?[[-1.5,0,0],[0,-1.5,-R],[0,1.5,R],[1.5,0,0]]:[[-1.5,0,0],[1.5,0,0],[0,1.5,-R],[0,-1.5,R]];for(const[x,z,ry]of br)bande(2,x,z,ry);if(haut)bande(.98,0,0,0);
      Promise.all(['tapis','tapis-pied','r-lcuivre','r-plaque','r-moteur'].map(charge)).then(([d,p,...Q])=>{if(!ok())return;const met=(q,x,z,ry)=>{const c=q.clone(true);c.position.set(x,0,z);c.rotation.y=ry;o.add(c)};
        for(const[x,z,ry]of br){const a=Math.sign(x),b=Math.sign(z);for(const k of[1,2])met(d,a*k,b*k,ry);met(p,a*2,b*2,ry)}
        for(let i=0;i<6;i++){const c=Q[i%3].clone(true),w=new T.Group(),bx=new T.Box3().setFromObject(c),z=bx.getSize(new T.Vector3()),k=.46/Math.max(z.x,z.y,z.z),m0=bx.getCenter(new T.Vector3());c.scale.multiplyScalar(k);c.position.set(-m0.x*k,-bx.min.y*k,-m0.z*k);w.add(c);o.add(w);V.it.push(w)}
        courant.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(courant);cadre(bb,true);O.dist*=.8;O.cd=O.dist;O.min=O.dist*.15;ombres(bb)});return V},
    // place d'une marchandise s cases après son départ (2,5 cases jusqu'au centre), pour la voie dv
    lieu(fus,s,dv){const E=[[-1,0],[0,-1],[0,1]][dv],D=this.DIR[dv];if(!fus){if(s<2.5)return[s-2.5,0,0];const q=s-2.5;return[D[0]*q,D[1]*q,null]}
      if(s<2)return[E[0]*(2.5-s),E[1]*(2.5-s),[0,-1,1][dv]*Math.PI/2];const n=dv?Math.PI/4:1;if(s<2+n){if(!dv)return[s-2.5,0,0];const a=(s-2)*2,g=dv===1?-1:1;return[.5-.5*Math.cos(a),g*(.5-.5*Math.sin(a)),g*(Math.PI/2-a)]}return[.5+s-2-n,0,0]},
    pose(V,t){const N=3,e=Math.floor(t/6)%N,av=this.V.slice(0,e).reduce((a,v)=>a+v*6,0),tour=this.V.slice(0,N).reduce((a,v)=>a+v*6,0),D=Math.floor(t/6/N)*tour+av+(t%6)*this.V[e],lisse=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},an=[0,-Math.PI/2,Math.PI/2],mod=(a,b)=>((a%b)+b)%b;
      V.tx.offset.x=-D%1;if(V.e!==e){V.e=e;const q=document.querySelector('#nom small');if(q)q.textContent=this.TX[e]}
      // le plateau prend l'angle de la marchandise au centre, puis continue du même côté : un demi-tour le remet en place pour la suivante
      if(V.pl){const n=Math.floor(D-2.25),s=D-n;V.pl.rotation.y=e===2?-D*Math.PI*2/3:an[mod(n,3)]*(lisse((s-2.25)/.5)+lisse((s-2.8)/.4))}
      const n0=Math.floor(D);for(let j=0;j<6;j++){const n=n0-j,i=mod(n,3),s=D-n,w=V.it[mod(n,6)];if(!w)continue;
        const fin=V.fus?4.45+(i?Math.PI/4-1:0):4.95,q=this.lieu(V.fus,s,i);w.position.set(q[0],.778,q[1]);w.rotation.y=V.fus?q[2]:an[i]*lisse((s-2.25)/.5);w.scale.setScalar(Math.max(.001,Math.min(1,s*4,(fin-s)*4)))}}};
  // passage : la voie du dessus le long de x (rampes sur les cases voisines, ou bosse dans la case), celle du dessous le long de z ; mêmes hauteurs que nb6.PS6
  const PONT={H:.6,h(x){const a=.25,k=this.H/(1-a),s=Math.max(0,Math.min(1,x<1?1.5+x:3.5-x));return s<a?k*s*s/(2*a):s>1-a?this.H-k*(1-s)*(1-s)/(2*a):k*(s-a/2)},
    prep(o,ok){const V={it:[],tx:TAPIS.bande('rgba(235,185,70,.75)')},m=new T.MeshStandardMaterial({map:V.tx,roughness:.85,side:T.DoubleSide}),pont=[...o.children],g=new T.Group();V.g=g;pont.forEach(c=>g.add(c));o.add(g);g.position.x=-1;
      const ruban=(haut,x0,x1,dx)=>{const P=[],U=[],I=[],n=Math.round((x1-x0)*40);let lg=0,yv=.775;for(let i=0;i<=n;i++){const x=x0+i/40,y=.775+(haut?this.h(x):0);if(i)lg+=Math.hypot(1/40,y-yv);yv=y;for(const e of[-.38,.38]){haut?P.push(x,y,e):P.push(dx-e,y,x);U.push(lg,e/.76+.5)}if(i){const a=i*2-2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals();const b=new T.Mesh(q,m);b.castShadow=b.receiveShadow=true;g.add(b)};ruban(true,-2.5,4.5);ruban(false,-2.5,2.5,0);ruban(false,-2.5,2.5,2);
      Promise.all(['tapis','tapis-pied','tapis-rampe','tapis-haut','passage','r-lcuivre','r-plaque','r-moteur'].map(charge)).then(([d,p,r,h,po,...Q])=>{if(!ok())return;const met=(q,x,z,ry)=>{const c=q.clone(true);c.position.set(x,0,z);c.rotation.y=ry;g.add(c)};
        met(po,2,0,0);met(h,1,0,0);met(r,-1,0,0);met(r,3,0,Math.PI);for(const x of[-2,4]){met(d,x,0,0);met(p,x,0,0)}
        for(const x of[0,2])for(const k of[-2,-1,1,2]){met(d,x,k,Math.PI/2);if(Math.abs(k)===2)met(p,x,k,Math.PI/2)}
        for(let i=0;i<18;i++){const c=Q[i%3].clone(true),w=new T.Group(),bx=new T.Box3().setFromObject(c),z=bx.getSize(new T.Vector3()),k=Math.min(.55/Math.max(z.x,z.z),.42/z.y),m0=bx.getCenter(new T.Vector3());c.scale.multiplyScalar(k);c.position.set(-m0.x*k,-bx.min.y*k,-m0.z*k);w.add(c);g.add(w);V.it.push(w)}
        courant.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(courant);cadre(bb,true);O.dist*=.75;O.cd=O.dist;O.min=O.dist*.15;ombres(bb)});return V},
    pose(V,t){const v=1.5;V.tx.offset.x=-(t*v)%1;V.it.forEach((w,i)=>{const haut=i<8,L=haut?6.9:4.9,n=haut?8:5,s=((t*v+(haut?i:(i-8)%5)*L/n+(haut?0:i>12?.8:.35))%L+L)%L,x=s-2.45;if(haut){const e=.25,ha=this.h(x+e),hb=this.h(x-e);w.position.set(x,.778+Math.max(this.h(x),(ha+hb)/2),0);w.rotation.set(0,0,Math.atan((ha-hb)/(2*e)))}else{w.position.set(i>12?2:0,.778,x);w.rotation.set(0,-Math.PI/2,0)}
      w.scale.setScalar(Math.max(.001,Math.min(1,s*4,(L-s)*4)))})}};
  // les huit ressources (28/12) : sept cases de tapis en marche, à la taille qu'elles auront dans le jeu ; derrière, leurs icônes (photos des modèles)
  const RES8={L:7,CA:{silice:1,uranium:1,terres:1},LU:{1:'#ff2a1c',2:'#1f7dff',3:'#19d060',4:'#8a3cff',5:'#ffa01a',6:'#cfe4ff'},
    prep(o,N,ok){const V={N,it:[],ha:[],tx:TAPIS.bande('rgba(235,185,70,.75)')};[...o.children].forEach(c=>o.remove(c));const b=new T.Mesh(new T.BoxGeometry(this.L,.02,.76),new T.MeshStandardMaterial({map:V.tx,roughness:.85}));{const u=b.geometry.attributes.uv,p=b.geometry.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i),p.getZ(i)/.76+.5)}
      b.position.y=.765;b.receiveShadow=true;V.tx.anisotropy=8;o.add(b);
      Promise.all(['tapis','tapis-pied',...N.map(n=>'r-'+n),...N.map(n=>(this.CA[n]?'i-':'r-')+n)].map(charge)).then(([d,p,...Q])=>{if(!ok())return;const met=(q,x)=>{const c=q.clone(true);c.position.set(x,0,0);o.add(c)};for(let x=-3;x<=3;x++){met(d,x);if(x%2)met(p,x)}
        N.forEach((n,i)=>{const lu=/^paquet\d$/.test(n)?this.LU[n[6]]:null,c=Q[i].clone(true),w=new T.Group(),bx=new T.Box3().setFromObject(c),z=bx.getSize(new T.Vector3()),k=(this.CA[n]?.66:.46)/Math.max(z.x,z.y,z.z),m0=bx.getCenter(new T.Vector3());c.scale.multiplyScalar(k);c.position.set(-m0.x*k,-bx.min.y*k,-m0.z*k);w.add(c);o.add(w);V.it.push(w);
          if(lu){const h=new T.Sprite(new T.SpriteMaterial({map:fumTex,color:new T.Color(lu).convertSRGBToLinear(),transparent:true,depthWrite:false,toneMapped:false}));h.position.y=.27;h.userData.i=i;w.add(h);V.ha.push(h)}
          const ic=new T.Sprite(new T.SpriteMaterial({map:STOCK.photo(Q[N.length+i],lu),toneMapped:false}));ic.scale.setScalar(Math.min(.78,6.3/N.length));ic.position.set((i-(N.length-1)/2)*Math.min(1,6.9/N.length),1.85,0);o.add(ic)});
        courant.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(courant);cadre(bb,true);O.dist*=.62;O.cd=O.dist;O.min=O.dist*.12;ombres(bb)}).catch(()=>{});return V},
    pose(V,t){V.tx.offset.x=-(t*.75)%1;const E=this.L/V.N.length;V.ha.forEach(h=>{const k=.5+.5*Math.sin(t*2.2+h.userData.i);h.scale.setScalar(.95+.15*k);h.material.opacity=.62+.25*k});V.it.forEach((w,i)=>{const s=((t*.75+(i+.5)*E)%this.L+this.L)%this.L;w.position.set(s-this.L/2,.778,0);w.scale.setScalar(Math.max(.001,Math.min(1,(s-.05)*4,(this.L-.05-s)*4)))})}};
  // tapis : une ligne de onze cases en S, faite des quatre pièces ; la bande est un seul ruban fermé qui défile, les marchandises suivent l'axe
  const TAPIS={L:[4,Math.PI/4,1,Math.PI/4,4],tot:9+Math.PI/2,
    axe(s){const q=Math.PI/4,L=this.L;let a;if(s<L[0])return[-3.5+s,-1,1,0];s-=L[0];if(s<q){a=s*2;return[.5+.5*Math.sin(a),-.5-.5*Math.cos(a),Math.cos(a),Math.sin(a)]}s-=q;if(s<1)return[1,-.5+s,0,1];s-=1;
      if(s<q){a=s*2;return[1.5-.5*Math.cos(a),.5+.5*Math.sin(a),Math.sin(a),Math.cos(a)]}s-=q;return[1.5+s,1,1,0]},
    bande(col,dbl){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#23262a';x.fillRect(0,0,64,64);for(let k=0;k<500;k++){const v=34+Math.random()*12|0;x.fillStyle=`rgb(${v},${v+2},${v+5})`;x.fillRect(Math.random()*64,Math.random()*64,2,2)}
      x.fillStyle='#16181b';x.fillRect(0,0,2,64);x.strokeStyle=col;x.lineWidth=dbl?5:6;x.beginPath();for(const o of dbl?[-9,9]:[0]){x.moveTo(22+o,14);x.lineTo(42+o,32);x.lineTo(22+o,50)}x.stroke();const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t},
    prep(o,ok){const V={it:[]},g=new T.Group();[...o.children].forEach(c=>o.remove(c));o.add(g);g.position.x=-1;const yb=.775,r=.1,m=.115,P=[];// profil : dessus, tambour d'arrivée, dessous, tambour de départ
      for(let i=0;i<=80;i++){const s=m+(this.tot-2*m)*i/80,q=this.axe(s);P.push([q[0],yb,q[1],-q[3],q[2],s])}const s1=this.tot-m;for(let i=1;i<=8;i++){const a=i/8*Math.PI,q=this.axe(s1);P.push([q[0]+r*Math.sin(a),yb-r+r*Math.cos(a),q[1],0,1,s1+a*r])}
      const s2=s1+Math.PI*r;for(let i=1;i<=80;i++){const s=s1-(s1-m)*i/80,q=this.axe(s);P.push([q[0],yb-2*r,q[1],-q[3],q[2],s2+s1-s])}const s3=s2+s1-m;for(let i=1;i<=8;i++){const a=i/8*Math.PI,q=this.axe(m);P.push([q[0]-r*Math.sin(a),yb-r-r*Math.cos(a),q[1],0,1,s3+a*r])}
      const N=6,A=[],U=[],I=[];P.forEach((p,i)=>{for(let k=0;k<=N;k++){const e=(k/N-.5)*.76;A.push(p[0]+p[3]*e,p[1],p[2]+p[4]*e);U.push(p[5],k/N);if(i&&k<N){const a=(i-1)*(N+1)+k,b=a+N+1;I.push(a,a+1,b+1,a,b+1,b)}}});
      const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(A,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();V.tx=[['rgba(235,185,70,.75)'],['rgba(90,176,255,.85)'],['rgba(255,96,64,.9)',1]].map(q=>this.bande(...q));const ru=V.ru=new T.Mesh(G,new T.MeshStandardMaterial({map:V.tx[0],roughness:.85,side:T.DoubleSide}));ru.castShadow=ru.receiveShadow=true;g.add(ru);
      Promise.all(['tapis','tapis-virage','tapis-pied','tapis-bout','tapis-moteur','r-lcuivre','r-plaque','r-moteur'].map(charge)).then(([d,v,p,b,mo,...R])=>{if(!ok())return;const met=(q,x,z,ry=0,sz=1)=>{const c=q.clone(true);c.position.set(x,0,z);c.rotation.y=ry;c.scale.z=sz;g.add(c);return c};
        for(const x of[-3,-2,-1,0])met(d,x,-1);met(d,1,0,-Math.PI/2);for(const x of[2,3,4,5])met(d,x,1);met(v,1,-1);met(v,1,1,-Math.PI/2,-1);
        for(const[x,z]of[[-3,-1],[-1,-1],[1,0],[3,1],[5,1]])met(p,x,z,x===1?-Math.PI/2:0);
        met(mo,5,1);met(b,-3,-1,Math.PI);
        for(let i=0;i<9;i++){const c=R[i%3].clone(true),w=new T.Group(),bx=new T.Box3().setFromObject(c),z=bx.getSize(new T.Vector3()),k=.5/Math.max(z.x,z.y,z.z),m0=bx.getCenter(new T.Vector3());c.scale.multiplyScalar(k);c.position.set(-m0.x*k,-bx.min.y*k,-m0.z*k);w.add(c);g.add(w);V.it.push(w)}
        courant.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(courant);cadre(bb,true);O.dist*=.72;O.cd=O.dist;O.min=O.dist*.15;ombres(bb)});return V},
    pose(V,t){// trois niveaux de 8 s : la distance parcourue s'additionne, rien ne saute au changement
      const VI=[.75,1.5,3],c=Math.floor(t/24),k=Math.floor(t/8)%3,D=c*42+[0,6,18][k]+(t%8)*VI[k];V.ru.material.map=V.tx[k];V.tx[k].offset.x=-D%1;const a=.3,b=this.tot-.35,E=(b-a)/9;V.it.forEach((w,i)=>{const s=a+((D+i*E)%(b-a)),q=this.axe(s);w.position.set(q[0],.778,q[1]);w.rotation.y=-Math.atan2(q[3],q[2]);w.scale.setScalar(Math.max(.001,Math.min(1,(s-a)*3,(b-s)*3)))})}};
  // tour logistique : un tour de 14 s ; le côté +z charge un cargo, le côté -z en décharge un, une demi-période plus tard
  // drone : un voyage de 13 s (caisse, vol, rayon, retour) ; pièce témoin : un tapis à 2,3 du nez
  const DRO={X:2.4,prep(o,ok){const V={g:new T.Group()};[...o.children].forEach(c=>V.g.add(c));o.add(V.g);V.g.traverse(n=>{if(/^(Helice\d|DoigtD[01]|MachD[01]|NacelleD[01]|BrasD|BuseD|TeteD|CaisseD|RondinsD)$/.test(n.name)){V[n.name]=n;n.userData.p0=n.position.clone()}});
      const lin=(c,k={})=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:.7},k)),aire=new T.Mesh(new T.CylinderGeometry(.8,.8,.05,32),lin(0x3a4048)),an=new T.Mesh(new T.TorusGeometry(.7,.025,6,40).rotateX(Math.PI/2),lin(0x49c8ff,{emissive:0x1b7fc0}));
      aire.position.y=-.02;an.position.y=.008;aire.receiveShadow=true;o.add(aire,an);o.position.y+=.05;V.ray=new T.Mesh(new T.CylinderGeometry(.018,.05,1,8,1,true).translate(0,-.5,0),new T.MeshBasicMaterial({color:new T.Color(0x3fb4ff).convertSRGBToLinear(),transparent:true,opacity:.7,depthWrite:false,toneMapped:false}));o.add(V.ray);
      const vb=new T.Mesh(new T.BoxGeometry(.18,.014,.037),new T.MeshBasicMaterial({color:0x14202c}));if(V.BrasD){vb.geometry.rotateY(Math.PI/2);vb.geometry.scale(1,1,1.12);vb.geometry.translate(0,0,.1);vb.position.set(-.2,.759,-.1)}else{vb.geometry.translate(-.09,0,0);vb.position.set(0,V.RondinsD?.74:.735,0)}if(V.RondinsD)charge('pin').then(sc=>{if(!sc||!ok())return;V.arbre=sc.clone(true);const b=new T.Box3().setFromObject(V.arbre),h=1.5/(b.max.y-b.min.y);V.arbre.scale.multiplyScalar(h);V.arbre.position.set(this.X+.4,-.05,0);V.arbre.traverse(q=>{if(q.isMesh)q.castShadow=true});o.add(V.arbre)});V.vb=vb;V.g.add(vb);
      charge('tapis').then(sc=>{if(!sc||!ok())return;const t=sc.clone(true);const bt=new T.Box3().setFromObject(t),bd=new T.Mesh(new T.BoxGeometry(1,.05,(bt.max.z-bt.min.z)*.8),lin(0x2b2f35));bd.position.y=bt.max.y-.1;t.add(bd);t.traverse(q=>{if(q.isMesh)q.castShadow=q.receiveShadow=true});t.position.set(this.X+.4,-.05,0);V.t=t;charge('tapis-pied').then(q=>{if(ok())t.add(q.clone(true))});o.add(t);courant.updateMatrixWorld(true);V.g.position.set(0,0,0);const b=new T.Box3().setFromObject(courant);b.max.y=Math.max(b.max.y,2.3);cadre(b,true);ombres(b)});return V},
    pose(V,t,dt){const u=((t%13)+13)%13,ss=(p,q)=>{const x=Math.max(0,Math.min(1,(u-p)/(q-p)));return x*x*(3-2*x)},vol=ss(1.6,2.8)-ss(10.5,11.5),x=this.X*(ss(2.5,4.2)-ss(8.3,10)),coupe=!!V.RondinsD&&Math.floor(t/13)%2===1,tr=ss(4.4,7.8),bat=u>4.4&&u<7.8,g=V.g;
      g.position.set(x,1.55*vol+(vol>.9?Math.sin(t*2.3)*.03:0),0);g.rotation.y=Math.PI*(ss(7.8,8.5)-ss(9.9,10.7));const inc=ss(2.5,3)-ss(3.7,4.2)+ss(8.3,8.8)-ss(9.5,10);g.rotation.z=-.2*inc;
      const rot=dt*42*(ss(.9,1.6)-ss(11.4,12.4));for(let i=0;i<4;i++)if(V['Helice'+i])V['Helice'+i].rotation.y+=i===0||i===3?rot:-rot;
      const f=.55*(1-(coupe?ss(7.4,7.8):ss(.5,.9))+ss(11.4,11.8));if(V.BrasD){V.MachD0.position.z=V.MachD0.userData.p0.z+f*.09;V.MachD1.position.z=V.MachD1.userData.p0.z-f*.09;g.rotation.z*=.5;const n=-.5*(ss(2.3,3)-ss(3.6,4.3)+ss(8.2,8.8)-ss(9.4,10));V.NacelleD0.rotation.z=V.NacelleD1.rotation.z=n;V.BrasD.rotation.z=.75*(1-ss(4,4.5)+ss(7.8,8.3))}else{V.DoigtD0.rotation.x=-f;V.DoigtD1.rotation.x=f}
      V.CaisseD.visible=coupe?u>11.9:u<7.8||(u>11.9&&!V.RondinsD);if(V.RondinsD){V.RondinsD.visible=coupe&&u>7.6&&u<12.6;V.RondinsD.position.z=V.RondinsD.userData.p0.z-1.1*ss(11.8,12.6)}if(V.arbre){V.arbre.visible=coupe?u<7.5:u>12.4;V.arbre.rotation.z=coupe?-1.45*Math.pow(ss(6.6,7.5),2):0}V.CaisseD.position[V.BrasD?'x':'z']=u>11.9?(V.BrasD?-1:.95)*(1-ss(11.9,12.9)):0;V.vb.scale[V.BrasD?'z':'x']=Math.max(.001,u<11.6?.7*ss(1.6,11.4):.7*(1-ss(11.6,13)));
      if(V.t){V.t.visible=tr>.001&&!coupe;V.t.scale.y=u>12.3?Math.max(.001,1-ss(12.3,13)):Math.max(.001,tr)}
      V.ray.visible=bat;if(bat){const px=(V.BrasD?.62:.4)+x,py=(V.BrasD?.48:.34)+g.position.y,tx=this.X+.4+Math.sin(t*7)*.32,tz=Math.cos(t*5.3)*.32,d=new T.Vector3(tx-px,(coupe?.25:.5*tr)-py,tz*(coupe?.3:1)),L=d.length();V.ray.position.set(px,py,0);V.ray.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d.divideScalar(L));V.ray.scale.set(1,L,1);if(V.TeteD)V.TeteD.rotation.set(Math.atan2(-tz,py),0,Math.atan2(tx-px,py)*.8)}else if(V.TeteD)V.TeteD.rotation.set(0,0,0)}};
  const TOUR={prep(o){const V={};o.traverse(n=>{if(/^(Elev[01]|ContT[01]|VoletT[0-3]|JaugeT)$/.test(n.name)){V[n.name]=n;n.userData.p0=n.position.clone()}});return V},
    pose(V,t){[0,1].forEach(n=>{const T=14,ch=n===1,u=(((t+(ch?0:7))%T)+T)%T,s=(a,b)=>{const x=Math.max(0,Math.min(1,(u-a)/(b-a)));return x*x*(3-2*x)},k=n?1:-1,H=2.15,K=V['cargo'+n],
      sw=ch?5:4,h=ch?H*(s(2.7,5)-s(5.3,7.3)):(H-.12)*s(1.9,3.3)+.12*s(3.3,3.9)-H*s(4.2,6.3),ou=ch?s(1.9,2.7)-s(7.4,8.2):s(1.1,1.9)-s(6.4,7.2),so=ch?5.5:4.3,y0=V['Elev'+n].userData.p0.y;
      V['Elev'+n].position.y=y0+h;const c=V['ContT'+n];c.position.y=y0+h;c.visible=ch?u<sw||u>8.3:u>=sw&&u<7.3;V['VoletT'+2*n].position.x=V['VoletT'+2*n].userData.p0.x-.66*ou;V['VoletT'+(2*n+1)].position.x=V['VoletT'+(2*n+1)].userData.p0.x+.66*ou;
      if(K){const e=Math.max(0,Math.min(1,u/2)),p=Math.max(0,(u-so-1.1)/3);K.o.visible=u<so+4.1;K.o.position.set(-16*(1-e)*(1-e)+18*p*p,3.55+3*(1-e)*(1-e)+4*p*p,k*(1.5+2.6*(1-s(2,2.9)+s(so,so+1.1))));if(K.c)K.c.visible=ch?u>=sw:u<sw}});
      V.JaugeT.scale.y=.55+.1*Math.sin(t*.45)}};
  // hangars : un tour de 9 s par caisse, trois caisses ; chacune entre par le sas, dort dans son casier (position de repos p0), puis sort au monte-charge
  const HANGAR={prep(o){const V={};o.traverse(n=>{if(/^(TranslH|NacelleH|FourcheH|CaisseM[012])$/.test(n.name)){V[n.name]=n;n.userData.p0=n.position.clone()}});return V},
    pose(V,t){const N=((Math.floor(t/9)%3)+3)%3,u=((t%9)+9)%9,s=(a,b)=>{const x=Math.max(0,Math.min(1,(u-a)/(b-a)));return x*x*(3-2*x)},C=[0,1,2].map(i=>V['CaisseM'+i]),A=C[N].userData.p0,B=C[(N+1)%3].userData.p0,xi=1.75,xo=-1.65,ya=.95,z=.02;
      const x=xi+(A.x-xi)*s(.7,2.1)+(B.x-A.x)*s(3.5,4.6)+(xo-B.x)*s(5.8,7)+(xi-xo)*s(7.6,8.9),y=ya+(A.y-ya)*s(.7,2.1)+(B.y-A.y)*s(3.5,4.6)+(ya-B.y)*s(5.8,7)+.03*s(.7,2.1)-.06*s(2.8,3)+.06*s(5.1,5.3)-.03*s(5.8,7),f=(A.z-z)*(s(2.2,2.8)-s(3,3.5)+s(4.6,5.1)-s(5.3,5.8));
      V.TranslH.position.x=V.TranslH.userData.p0.x+x-xi;V.NacelleH.position.y=V.NacelleH.userData.p0.y+y-ya;V.FourcheH.position.z=V.FourcheH.userData.p0.z+f;for(const c of C)c.position.copy(c.userData.p0);
      if(u<3)C[N].position.set(x+.7*(1-s(0,.7)),u>2.2?Math.max(y,A.y):y,z+f);const c=C[(N+1)%3];if(u>7.55)c.position.set(xo-.75,ya,z);else if(u>5.1)c.position.set(x-.75*s(7,7.5),u<5.8?Math.max(y,B.y):y,z+f)}};
  const FORET={T:9.6,R:.95,prep(o){const V={};o.traverse(n=>{if(/^(GrueF|GrappinF|MachF[01]|BrasS|LameF|Billot[012])$/.test(n.name)){V[n.name]=n;n.userData.p0=n.position.clone()}});return V},
    pose(V,t){const u=((t%9.6)+9.6)%9.6,s=(a,b)=>{const x=Math.max(0,Math.min(1,(u-a)/(b-a)));return x*x*(3-2*x)},R=.95,
        f=Math.PI*(s(1,3.2)-s(5.6,8)),h=1.25*(s(.3,1)-s(3.2,4.1)+s(4.5,5.5)-s(8,9.3))+.085*(s(3.2,4.1)-s(4.5,5.5)),o=.6*(s(0,.3)-s(4.1,4.4));
      V.GrueF.rotation.y=f;V.GrappinF.rotation.y=-f;V.GrappinF.position.y=V.GrappinF.userData.p0.y+h;V.MachF0.rotation.x=o;V.MachF1.rotation.x=-o;
      V.BrasS.rotation.x=-.373*(s(1.2,1.55)-s(1.6,1.9)+s(2.4,2.75)-s(2.8,3.1));
      const a=.95*s(.5,1.15),b=.4*s(2,2.4),D=[a+1.025*s(1.9,2.7),a+b+1.025*s(3.1,3.9),a+b+.4*s(3.3,3.7)+1.025*s(3.6,4.35)];
      for(let i=0;i<3;i++){const q=V['Billot'+i],p=q.userData.p0;if(u<4.4)q.position.set(p.x+D[i],p.y,p.z);else q.position.set(p.x+R*Math.sin(f),p.y+h,p.z-R+R*Math.cos(f))}}};
  const MINES=(()=>{const TRAJ=(o,P,t)=>{const n=P.length;o.visible=t>=0&&t<P[n-1][0];if(!o.visible)return;let i=1;while(t>P[i][0])i++;const a=P[i-1],b=P[i],f=(t-a[0])/(b[0]-a[0]);o.position.set(a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f)},
      ARC=(t0,a0,a1,v,z)=>{const L=[],n=Math.ceil(Math.abs(a1-a0)/15);for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;L.push([t0+Math.abs(a1-a0)*i/n*Math.PI/180/v,.64+.36*Math.cos(a),1.56+.36*Math.sin(a),z])}return L},
      TU=[[0,-.08,1.46,.5],[.22,-.08,1.08,.5],[3.76,1.16,1.08,.5]],
      TR=[[0,-.08,1.46,.5],[.22,-.08,1.08,.5],[2.79,.82,1.08,.5],[3.15,.82,1.08,.73],[3.3,.82,1.02,.8],[3.75,.82,.82,1.2],[4,.82,.68,1.4]],
      TM=[[0,-.95,1.7,.76],[.35,-.95,1.6,.44],[.5,-.93,1.59,.32],[3.6,.32,2.16,.32]],
      TG=[...TM,...ARC(3.85,105,-35,1.1,.38),[6.38,1.16,1.24,.45]],TS=[...TM,...ARC(3.85,125,185,2.1,.36),[4.6,.28,1.15,.34],[5.4,-.24,.58,.4],[5.6,-.42,.32,.54]],
      COPIES=(o,n)=>{const L=[o];for(let i=1;i<n;i++){const c=o.clone(true);o.parent.add(c);c.userData.dyn=1;c.rotation.y=i*1.3;L.push(c)}return L};
    return{TRAJ,TU,TR,TG,TS,COPIES}})();
const $=i=>document.getElementById(i);
$('cats').innerHTML=CATS.map((c,i)=>c.l.length?`<button data-i="${i}"${c.id==='avalider'?' class="av"':''}>${c.nom} <i>${c.l.length}</i></button>`:'').join('');
// liste de tous les modèles par état, avec recherche
$('listeIn').innerHTML=CATS.map((c,i)=>c.l.length?`<section><h2>${c.nom} <i>${c.l.length}</i></h2>${c.l.map((m,j)=>`<button data-c="${i}" data-j="${j}" data-n="${sansAcc(m[1]+' '+m[0])}">${m[1]}</button>`).join('')}</section>`:'').join('')+'<p id="rien">Aucun modèle de ce nom.</p>';
function sansAcc(x){return x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/"/g,'')}
const liste=o=>{$('liste').classList.toggle('ouvert',o);$('bListe').setAttribute('aria-expanded',o);if(o){const b=$('listeIn').querySelector('.on');if(b)b.scrollIntoView({block:'center'})}};
$('bListe').onclick=()=>liste(!$('liste').classList.contains('ouvert'));$('fermer').onclick=()=>liste(false);
$('listeIn').onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=+b.dataset.c;idx=+b.dataset.j;ens=false;if(innerWidth<1100)liste(false);montre()};
$('cherche').oninput=e=>{const v=sansAcc(e.target.value.trim());let n=0;for(const x of $('listeIn').querySelectorAll('section')){let k=0;for(const b of x.querySelectorAll('button')){const ok=b.dataset.n.includes(v);b.hidden=!ok;if(ok)k++}x.hidden=!k;n+=k}$('rien').style.display=n?'none':'block'};
$('cats').onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=+b.dataset.i;idx=0;ens=false;montre()};
$('prec').onclick=()=>{if(ens){ens=false}idx=(idx+CATS[cat].l.length-1)%CATS[cat].l.length;montre()};
$('suiv').onclick=()=>{if(ens){ens=false}idx=(idx+1)%CATS[cat].l.length;montre()};
$('bEns').onclick=()=>{ens=!ens;montre()};$('bTour').onclick=()=>{O.auto=!O.auto;$('bTour').classList.toggle('on',O.auto)};
$('bJour').onclick=()=>{soir=!soir;$('bJour').textContent=soir?'Soir':'Jour';lumiere()};
$('bRelief').onclick=()=>{reliefOn=!reliefOn;majRelief()};
addEventListener('keydown',e=>{if(e.key==='Escape')liste(false);if(e.target.id==='cherche')return;if(e.key==='ArrowRight')$('suiv').click();if(e.key==='ArrowLeft')$('prec').click()});
// la zone d'ombre du soleil entoure tout ce qui est montré : ce qui en dépasse a une ombre coupée (retour du 26/12)
function ombres(bb){
  const r=Math.max(8,bb.getSize(new T.Vector3()).length());sun.shadow.camera.left=sun.shadow.camera.bottom=-r;sun.shadow.camera.right=sun.shadow.camera.top=r;sun.shadow.camera.far=r*6;sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=r*.0025;
  const cc=bb.getCenter(new T.Vector3());sun.position.set(cc.x+r*1.2,r*2,cc.z+r*.9);sun.target.position.copy(cc);}
function lumiere(){if(soir){hemi.color.set(0x8fa6d8);hemi.groundColor.set(0x3a3040);hemi.intensity=.55;sun.color.set(0xffa860);sun.intensity=1.5;ren.toneMappingExposure=.9}
  else{hemi.color.set(0xd4e6ff);hemi.groundColor.set(0x6a5a40);hemi.intensity=.95;sun.color.set(0xfff1dc);sun.intensity=2.6;ren.toneMappingExposure=1}
  courant.traverse(o=>{if(o.isMesh&&o.material.emissive&&o.material.emissiveIntensity>0){o.material.userData.e0=o.material.userData.e0||o.material.emissiveIntensity;o.material.emissiveIntensity=o.material.userData.e0*(soir?1.6:1)}})}
const ETQ=[];let jeton=0;
async function montre(){const c=CATS[cat],tok=++jeton;[...$('cats').children].forEach(b=>{const o=+b.dataset.i===cat;b.classList.toggle('on',o);if(o)b.scrollIntoView({block:'nearest',inline:'nearest'})});
  for(const b of $('listeIn').querySelectorAll('button'))b.classList.toggle('on',!ens&&+b.dataset.c===cat&&+b.dataset.j===idx);
  $('bEns').classList.toggle('on',ens);ETQ.forEach(e=>e.el.remove());ETQ.length=0;
  const it=c.l[idx];$('nom').innerHTML=ens?`<b>${c.nom}</b><small>${c.l.length} modèles</small>`:`<b>${it[1]}</b><small>${it[2]!=='—'?'emprise '+it[2]+' cases · ':''}${idx+1} / ${c.l.length}</small>`;
  // le modèle affiché est écrit sur le canvas et dans l'adresse : un commentaire posé sur la vue dit de quel modèle il parle
  const ref=ens?'categorie-'+c.id:it[0],lib=ens?'Catégorie '+c.nom:'Modèle '+it[1]+' ('+it[0]+')';
  cv.id='vue-'+ref;cv.dataset.modele=ref;cv.setAttribute('aria-label',lib);cv.setAttribute('role','img');cv.textContent=lib;
  try{history.replaceState(null,'','#'+ref)}catch(e){}
  $('desc').textContent=ens?'Tout l\'onglet, à la même échelle.':it[3];$('voir').innerHTML=!ens&&it[4]?'<b>À regarder</b><ul>'+it[4].map(x=>'<li>'+x+'</li>').join('')+'</ul>':'';$('desc').classList.toggle('court',!ens&&!!it[4]);
  $('charge').style.display='block';
  const ids=ens?c.l.map(x=>x[0]):[it[0]],res=await Promise.all(ids.map(i=>charge(i).catch(()=>null)));if(tok!==jeton)return;$('charge').style.display='none';
  allege(ids);if(res.some(r=>!r))$('desc').textContent='Modèle non chargé ('+ids.filter((_,i)=>!res[i]).join(', ')+') : vérifie la connexion, puis touche de nouveau son onglet.';
  scene.remove(courant);courant=new T.Group();scene.add(courant);ANIM=[];finTir(true);TIR.cap=null;TIR.anneaux=[];
  const objs=[],boites=[];
  res.forEach((sc,i)=>{if(!sc)return;const o=sc.clone(true);courant.add(o);objs.push([o,ids[i]]);
    if(/^cargo/.test(ids[i]))o.traverse(m=>{if(m.isMesh&&/creme/i.test(m.material.name||'')){m.material=m.material.clone();m.material.color.set('#c4743e')}});
    if(ids[i]==='panneau'&&!ens)Promise.all(['solcoffret','solmat','solrobot'].map(charge)).then(([cf,mt,rb])=>{if(tok!==jeton)return;// champ de 6 × 5 : mêmes places que dans le jeu (energie.js)
      const met=(q,x,z)=>{const c=q.clone(true);c.position.set(x,0,z);o.add(c);return c},R=[];const pan=sc.clone(true);o.children.slice().forEach(c=>o.remove(c));
      for(const z of[-1.5,1.5]){for(const x of[-2,0,2])met(pan,x,z);met(cf,-2,z);R.push(met(rb,0,z))}met(mt,-2,-1.5);
      const l=new T.Mesh(new T.BoxGeometry(.13,.08,3),new T.MeshStandardMaterial({color:new T.Color(0x2a2f36).convertSRGBToLinear(),roughness:.6}));l.position.set(-2.88,.04,-.74);o.add(l);
      ANIM.push(['solaireS',o,R]);courant.updateMatrixWorld(true);cadre(new T.Box3().setFromObject(o),true)}).catch(()=>{});
    if(/^(poteau|pylone)(-bloc)?$/.test(ids[i])&&!ens)Promise.resolve().then(()=>{if(tok!==jeton)return;// une ligne de trois, câbles tendus entre les isolateurs (nb6.PO6)
      const hv=ids[i][1]==='y',D=hv?13:8,y=hv?6.42:4.12,z=hv?1.05:.42,sag=hv?1.1:.7,P=[],k=[-1,1].map(q=>{const c=o.clone(true);c.position.set(q*D,0,0);return c});k.forEach(c=>o.add(c));
      for(const q of[-1,1])for(const r of[-1,1])for(let n=0;n<14;n++)for(const f of[n/14,(n+1)/14])P.push(q*D*f,y-Math.sin(f*Math.PI)*sag,r*z);
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));o.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x22262b})));courant.updateMatrixWorld(true);ombres(new T.Box3().setFromObject(courant))});
    let VT=null;if(ids[i]==='tourlog')Promise.all([charge('cargo'),charge('cargo')]).then(cs=>{if(!cs[0]||!cs[1]||tok!==jeton)return;if(!VT)VT=TOUR.prep(o);[0,1].forEach(n=>{const k=cs[n].clone(true),K=VT['cargo'+n]={o:k,c:null};k.position.set(-30,3.55,0);k.traverse(q=>{if(q.name==='Conteneur')K.c=q});
      for(const g of[k,VT['ContT'+n]])g.traverse(m=>{if(m.isMesh&&/creme/i.test(m.material.name||'')){m.material=m.material.clone();m.material.color.set('#c4743e').convertSRGBToLinear()}});o.add(k)})}).catch(()=>{});
    boites.push(new T.Box3().setFromObject(o));
    if(/^(fusionneur|separateur|fusionneur3?-bloc)$/.test(ids[i])&&!ens)ANIM.push(['noeud',o,NOEUD.prep(o,ids[i][0]==='f',()=>tok===jeton,ids[i]==='fusionneur-bloc')]);
    if(ids[i]==='source'&&!ens){const A=SOURCE_ANIM(T,[o],(p,f)=>puff(p,f?.5:.4));o.parent.add(A.g);ANIM.push(['source',o,A])}
    if(/^(ressources|ressources34|ressources56|paquets)$/.test(ids[i])&&!ens)ANIM.push(['res8',o,RES8.prep(o,ids[i][0]==='p'?['paquet1','paquet2','paquet3','paquet4','paquet5','paquet6']:/56/.test(ids[i])?['uranium','terres','combustible','cable','lineaire','grimpeur','supra','processeur','module','coeur']:/34/.test(ids[i])?['acier','poutre','silicium','semi','plastique','resine','fibre','micro']:['engrenage','paquet1','paquet2','silice','verre','circuit','aimant','batterie'],()=>tok===jeton)]);
    if(ids[i]==='passage'&&!ens)ANIM.push(['pont',o,PONT.prep(o,()=>tok===jeton)]);
    if(ids[i]==='tapis'&&!ens)ANIM.push(['tapis',o,TAPIS.prep(o,()=>tok===jeton)]);
    if(/^drone(2?-bloc)?$/.test(ids[i])&&!ens){const V=DRO.prep(o,()=>tok===jeton);ANIM.push(['drone',o,V])}
    const labo=[];o.traverse(n=>{if(n.name==='Foret')ANIM.push(['spinY',n,4]);if(n.name==='Vis')ANIM.push(['spinY',n,7]);if(n.name==='Lame')ANIM.push(['spinZ',n,14]);if(n.name==='Rotor')ANIM.push(['spinX',n,1.6]);if(n.name==='TeteE')ANIM.push(['girouette',n]);if(n.name==='GrueF')ANIM.push(['foret',n,FORET.prep(o)]);if(n.name==='TranslH')ANIM.push(['hangar',n,HANGAR.prep(o)]);if(n.name==='JaugeS')STOCK.prep(o,()=>tok===jeton).then(v=>{if(v&&tok===jeton)ANIM.push(['stockS',n,v])});if(n.name==='JaugeT')ANIM.push(['tourL',n,VT||(VT=TOUR.prep(o))]);if(n.name==='TamisP')ANIM.push(['spinZ',n,.7]);if(/^ArbreP\d$/.test(n.name))ANIM.push(['spinY',n,9]);if(n.name==='Turbine')ANIM.push(['spinX',n,6]);if(n.name==='Grimpeur'){const C=[],K=[],E=[];o.traverse(q=>{const m=/^(Chariot|Caisse)(\d)$/.exec(q.name);if(m)(m[1]==='Chariot'?C:K)[+m[2]]=q});[...C,...K].forEach(q=>q.userData.p0=q.position.clone());n.userData.y0=n.position.y;
      const cb=new T.Mesh(new T.CylinderGeometry(.42,.42,60,12),new T.MeshStandardMaterial({color:new T.Color(0x2a2f36).convertSRGBToLinear(),roughness:.4}));cb.position.y=31.7;o.add(cb);// le câble et les six segments du halo, dessinés par le jeu
      for(let k=0;k<6;k++){const t=new T.Mesh(new T.TorusGeometry(6.45,.2,6,24,Math.PI/3-.14),new T.MeshBasicMaterial({color:new T.Color(0x35c4ff).convertSRGBToLinear()}));t.rotation.x=-Math.PI/2;t.rotation.z=k*Math.PI/3+Math.PI/12+.07;t.position.y=7.65;o.add(t)}
      ANIM.push(['orbital',n,{C,K}])}
      if(n.name==='RadarN')ANIM.push(['spinY',n,1.4]);
      if(n.name==='SkipU'||n.name==='RoueT'){const P={};o.traverse(q=>{if(q.name&&!P[q.name]){P[q.name]=q;q.userData.p0=q.position.clone()}});ANIM.push([n.name==='SkipU'?'mineU':'roueT',n,P]);if(P.MineraiU)P.MU=MINES.COPIES(P.MineraiU,5);if(P.GrainT){P.GT=MINES.COPIES(P.GrainT,4);P.ST=MINES.COPIES(P.MotteT,4)}}
      if(n.name==='GrainF'){const G=MINES.COPIES(n,30),P={g:o.getObjectByName('GrilleF'),f:[0,1,2,3,4].map(k=>o.getObjectByName('FlammeF'+k)),G:G.map(c=>({c,m:['NoirF','BraiseF','CendreF'].map(q=>c.getObjectByName(q))}))};ANIM.push(['foyer',n,P]);
        const fm=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending}),bm=new T.MeshStandardMaterial({color:0x1c0502,roughness:1,emissive:0xd81a02,emissiveIntensity:.75,flatShading:true});
        P.f.forEach(f=>f.traverse(q=>{if(!q.isMesh)return;const e=q.geometry=q.geometry.clone(),A=e.attributes.position,C=[];e.computeBoundingBox();const y0=e.boundingBox.min.y,h=e.boundingBox.max.y-y0;for(let i=0;i<A.count;i++){const u=(A.getY(i)-y0)/h;C.push(1-.75*u*u,.62*(1-u)*(1-u)+.05,.16*(1-u)**3)}e.setAttribute('color',new T.Float32BufferAttribute(C,3));q.material=fm;q.castShadow=false}));
        P.G.forEach(q=>q.m[1].traverse(z=>{if(z.isMesh)z.material=bm}))}
      if(n.name==='FluxB0'){const P={};o.traverse(q=>{P[q.name]=P[q.name]||q});for(const[o_,c]of[[P.NiveauB0,'#2fd45c'],[P.FluxB0,'#35b4ff']])o_.traverse(m=>{if(m.isMesh)m.material=new T.MeshStandardMaterial({color:0x05080a,emissive:new T.Color(c).convertSRGBToLinear(),roughness:.5})});P.J=MINES.COPIES(P.NiveauB0,8);P.F=MINES.COPIES(P.FluxB0,4);P.F.forEach(c=>c.rotation.y=0);P.J.forEach((c,k)=>{c.rotation.y=0;c.position.x=k%2?.235:-.235;c.position.y+=(k>>1)*.327});ANIM.push(['bancB',n,P])}
      if(n.name==='PontQ'&&!ens){// port : le quai est posé 0,9 au-dessus de l'eau, le navire est chargé à côté
        const P={};o.traverse(q=>{if(q.name&&!P[q.name]){P[q.name]=q;q.userData.p0=q.position.clone()}});
        charge(ids[i].replace('port','navire')).then(ns=>{if(!ns||tok!==jeton)return;const k=ns.clone(true);k.position.set(0,-.9,15.9);o.add(k);P.nav=k;k.traverse(q=>{if(q.name==='FretQ')P.fret=[q];if(q.name==='AmarresN')P.am=q;if(q.name==='RadarN')ANIM.push(['spinY',q,1.4])});
          // un conteneur fermé et un ouvert dans les fichiers, recopiés aux dix-huit places et dans la file des vides
          for(let j=1;j<18;j++){const f=P.fret[0].clone(true);f.position.set((j%3-1)*1.95,1.965+1.12*Math.floor(j/9),-3.3-2.55*Math.floor(j%9/3));P.fret[0].parent.add(f);P.fret.push(f)}
          P.VidesQ=new T.Group();P.VidesQ.userData.p0=new T.Vector3();P.CaisseQ.parent.add(P.VidesQ);for(const j of[1,2,3]){const v=P.CaisseQ.clone(true),pt=v.getObjectByName('PortesQ');pt.parent.remove(pt);v.position.x-=1.6*j;P.VidesQ.add(v)}
          o.position.y+=.93;const eau=new T.Mesh(new T.PlaneGeometry(600,300),new T.MeshStandardMaterial({color:new T.Color(0x2f7f96).convertSRGBToLinear(),roughness:.25}));eau.rotation.x=-Math.PI/2;eau.position.set(0,-.9,155);eau.receiveShadow=true;o.add(eau);
          const mur=new T.Mesh(new T.BoxGeometry(14.4,.96,10.1),new T.MeshStandardMaterial({color:new T.Color(0x8f8c84).convertSRGBToLinear(),roughness:.95}));mur.position.set(0,-.47,0);mur.receiveShadow=true;o.add(mur);
          ANIM.push(['port',n,P]);courant.updateMatrixWorld(true);cadre(new T.Box3(new T.Vector3(-8,0,-6),new T.Vector3(8,9,25)),true)}).catch(()=>{})}
      if(n.name==='Malaxe1'){// cimenterie : un coffrage rempli toutes les 4 s
        const P={};['Broyeur1','Broyeur2','Pierres','Godets','Tambour','Malaxe1','Malaxe2','Gachee','Coffrages','Dose','Dose2'].forEach(k=>{P[k]=o.getObjectByName(k);if(P[k])P[k].userData.p0=P[k].position.clone()});if(P.Dose2)ANIM.push(['ciment',n,P])}
      if(n.name==='Monteur'){// assembleuse II : deux robots (cinématique inverse à deux segments), un pas de convoyeur toutes les 4 s
        const f=k=>o.getObjectByName(k),P={M:n};['Palettes','Eclair','PieceA','PieceB','PieceA2','PieceB2','PieceA3','PieceB3'].forEach(k=>P[k]=f(k));for(const k in P)P[k].userData.p0=P[k].position.clone();
        for(const k of'AB')P['R'+k]=['Robot','Epaule','Coude','Poignet'].map(q=>f(q+k));P.F={};o.traverse(q=>{const m=/^Forme_(.*)/.exec(q.name);if(m){const h=new T.Box3().setFromObject(q),w=new T.Vector3();q.getWorldPosition(w);P.F[m[1]]=q;q.userData.h=h.max.y-w.y;q.visible=false}});if(P.F.carte)ANIM.push(['cellule',n,P])}
      if(n.name==='Coulisseau'){// assembleuse I : un coup de presse et un pas de transfert toutes les 4 s ; les pièces reprennent les formes Forme_…
        const f=k=>o.getObjectByName(k),P={C:n,F:{},P:[0,1,2,3].map(i=>f('Poste'+i))};['Volant','Poulie','Fraiseuse','Broche','BarreA','BarreB'].forEach(k=>P[k]=f(k));if(f('Forme_lingot')){
          for(const k in P)if(P[k].position)P[k].userData.p0=P[k].position.clone();P.P.forEach(q=>{q.userData.p0=q.position.clone();while(q.children.length)q.remove(q.children[0])});
          o.traverse(q=>{const m=/^Forme_(.*)/.exec(q.name);if(m){P.F[m[1]]=q;q.visible=false}});ANIM.push(['presseA1',n,P])}}
      if(n.name==='Moules'){// fonderie : la chaîne avance d'un pas toutes les 4 s, la benne fait un voyage toutes les 8 s
        const f=k=>o.getObjectByName(k),L=[0,1,2,3,4].map(i=>f('Lingot'+i)),be=f('Benne');L.forEach(l=>l&&l.traverse(q=>{if(q.isMesh){q.material=q.material.clone();l.userData.m=q.material}}));
        ANIM.push(['fonderie',n,{L,be,by:be.position.y,mi:f('MineraiBenne'),jet:f('Coulee'),x0:n.position.x}])}
      if(n.name==='Cabine'&&o.getObjectByName('Carrousel2')){// laboratoire : le module d'étage est cloné, le toit monte (comme le fera le jeu)
        const f=q=>o.getObjectByName(q),et=[[f('Phase2'),f('Carrousel2'),f('Verriere2')].filter(Boolean)],toit=[f('Phase3'),f('Verriere3'),f('Parabole'),f('Helice0')].filter(Boolean);toit.forEach(q=>q.userData.y0=q.position.y);
        for(let k=1;k<4;k++)et.push(et[0].map(q=>{const c=q.clone(true);c.position.y+=1.3*k;labo.push([q.parent,c]);return c}));
        ANIM.push(['labo',n,{et,toit,car:[f('Carrousel1'),...et.map(e=>e[1])],pq:f('PaquetMC'),y0:n.position.y}])}
      if(n.name==='Barres')ANIM.push(['barres',n,n.position.y]);if(n.name==='LueurCoeur'){const q=new T.Sprite(new T.SpriteMaterial({map:fumTex,color:0x3fa4ff,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}));q.scale.set(2.3,1.9,1);n.add(q);ANIM.push(['coeur',q])}if(/^Verriere\d?$/.test(n.name))n.traverse(q=>{if(q.isMesh){q.material=q.material.clone();Object.assign(q.material,{transparent:true,opacity:/^fission/.test(ids[i])?.13:/^vapeur/.test(ids[i])?.1:.22,depthWrite:false});q.castShadow=false}});
      if(n.name==='Parabole')ANIM.push(['spinY',n,.35]);if(n.name==='Tourelle')ANIM.push(['sweep',n,.6]);if(n.name==='Bras'||/^Bras\d/.test(n.name))ANIM.push(['bras',n,1]);
      if(n.name==='Fumee'||/^Fumee/.test(n.name))ANIM.push(['fumee',n,0]);if(/^Helice/.test(n.name)&&(!/^drone(2?-bloc)?$/.test(ids[i])||ens))ANIM.push(['spinY',n,30]);if(/^Tete/.test(n.name)&&n.name!=='TeteD')ANIM.push(['spinY',n,.5]);if(n.name==='Grue')ANIM.push(['grue',n,.25]);
      if(n.name==='Manche')ANIM.push(['manche',n,0]);if(/^Patte/.test(n.name))ANIM.push(['patte',n,0]);if(n.name==='Coulisse')ANIM.push(['coulisse',n,0]);if(n.name==='Electrodes')ANIM.push(['electrodes',n,n.position.y]);if(n.name==='Chariot')ANIM.push(['chariot',n,n.position.x]);if(n.name==='Cartes')ANIM.push(['cartes',n,n.position.x]);if(/^Robot\d$/.test(n.name))ANIM.push(['bras',n,+n.name.slice(5)]);if(n.name==='Presse')ANIM.push(['presse',n,n.position.y]);if(/^Toupie\d+$/.test(n.name))ANIM.push(['spinY',n,9]);if(n.name==='Piston')ANIM.push(['piston',n,n.position.y]);if(n.name==='Forage'){const V={};o.traverse(q=>{if(/^(Forage|MineraiBac|MineraiTapis|Minerai\d)$/.test(q.name)){V[q.name]=q;q.userData.p0=q.position.clone()}});ANIM.push(['forage',n,V])}if(n.name==='Carrousel'){const V={};o.traverse(q=>{if(/^(Agitateur\d|Flamme|Moule|Bobines|Carrousel|PotSortie|Buse|JetResine|Pot\d|Resine\d)$/.test(q.name)){V[q.name]=q;q.userData.p0=q.position.clone()}});ANIM.push(['raff',n,V])}if(n.name==='Poche')ANIM.push(['poche',n,n.position.z]);if(n.name==='Bain')ANIM.push(['bain',n,n.position.y]);if(n.name==='Lance')ANIM.push(['lance',n,n.position.y]);if(/^Jet(Four|Poche)$/.test(n.name))ANIM.push(['jet',n,n.name==='JetFour'?0:1]);if(n.name==='Brame')ANIM.push(['brame',n,n.position.clone()]);if(n.name==='Lueur')ANIM.push(['lueur',n,0]);if(n.name==='Balancier')ANIM.push(['balancier',n,0]);if(n.name==='Manivelle')ANIM.push(['spinZ',n,-1.6]);if(/^Anneau\d/.test(n.name)){ANIM.push(['anneau',n,+n.name.slice(6)]);TIR.anneaux[+n.name.slice(6)]=n}if(n.name==='Capsule')TIR.cap=n;
      if(n.isMesh&&n.material&&(n.material.name==='feu'||n.material.name==='cyan')){n.material=n.material.clone();ANIM.push(['clignote',n,n.material.emissiveIntensity])}
      if(/^N[1-6]$/.test(n.name))n.visible=n.name==='N1'});labo.forEach(([p,c])=>p.add(c));if(labo.length){boites[boites.length-1].max.y+=3.9;if(!ens)O.yaw=O.cy=2.4}// cadrer la pile de 5 étages

    // puits : la tige reste à l'aplomb de la tête de puits, les bielles vont du maneton à l'égaliseur (comme dans le jeu, palier34.js)
    {const f=nm=>o.getObjectByName(nm),bal=f('Balancier'),man=f('Manivelle'),bri=f('Bride'),BL=[0,1].map(i=>f('Bielle'+i)),PM=[0,1].map(i=>f('PinM'+i)),PB=[0,1].map(i=>f('PinB'+i));
      if(bal&&man&&bri&&BL.every(Boolean)&&PM.every(Boolean)&&PB.every(Boolean)){o.updateMatrixWorld(true);const V=()=>new T.Vector3();
        const D0=BL.map((n,i)=>n.parent.worldToLocal(PB[i].getWorldPosition(V())).sub(n.parent.worldToLocal(PM[i].getWorldPosition(V()))).normalize());
        ANIM.push(['puits',{o,bal,man,bri,BL,PM,PB,D0,W0:o.worldToLocal(bri.getWorldPosition(V())),P0:bri.position.clone(),va:V(),vb:V()},0])}}
  });
  // toute la catégorie : une grille, rangée par rangée
  if(ens){const n=objs.length,cols=innerWidth<innerHeight?Math.ceil(Math.sqrt(n)):Math.ceil(Math.sqrt(n*1.6));let z=0;
    for(let r=0;r*cols<n;r++){const row=objs.slice(r*cols,r*cols+cols),bx=boites.slice(r*cols,r*cols+cols);let x=0,dz=0;
      const gap=Math.max(.5,...bx.map(b=>(b.max.x-b.min.x)*.25));
      row.forEach(([o],k)=>{const b=bx[k];o.position.x=x-b.min.x;o.position.z=z-b.min.z;x+=b.max.x-b.min.x+gap;dz=Math.max(dz,b.max.z-b.min.z)});
      row.forEach(([o])=>o.position.x-=(x-gap)/2);z+=dz+gap}
    courant.position.z=-z/2}
  if(ens){objs.forEach(([o,id])=>{const it=c.l.find(q=>q[0]===id),el=document.createElement('div');el.className='etq';el.textContent=it[1];document.body.appendChild(el);ETQ.push({el,o})})}
  courant.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(courant);cadre(bb,true);
  const w=ens?0:+((it[2].match(/^(\d+)/)||[])[1]||0),h=ens?0:+((it[2].match(/× (\d+)/)||[])[1]||0);poseGrille(w,h);
  ombres(bb);
  $('bLancer').style.display=TIR.cap&&!ens?'':'none';
  lumiere()}

// ---- tir de la rampe solaire (bouton « Lancer ») : même courbe que semifutur.rampe, dans le repère du modèle
const TIR={t:-1,cap:null,anneaux:[],fx:[],etoiles:[],sauve:null,son:null};
const RX0=-4.5,RL=12.05,RY0=1.67,RH=5.8,U0=.06,UA=k=>.22+k*.72/7;
const rPos=(u,v)=>v.set(RX0+RL*u,RY0+RH*u*u,0),rAng=u=>Math.atan(2*RH*u/RL);
const glowM=c=>new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false});
const GEO_B=new T.SphereGeometry(1,16,10),GEO_T=new T.TorusGeometry(1,.06,8,40),GEO_H=new T.TorusGeometry(1,.16,8,40);
function fx(geo,col,pos,o){const m=new T.Mesh(geo,glowM(col));m.position.copy(pos);TIR.cap.parent.add(m);const f=Object.assign({m,age:0,vie:.5,s0:.1,s1:1,a0:1},o);m.scale.setScalar(f.s0);TIR.fx.push(f);return f}
function bip(){try{const A=TIR.son||(TIR.son=new (window.AudioContext||window.webkitAudioContext)());A.resume();const t=A.currentTime;
  // charge : bourdonnement qui monte, puis souffle au départ et claquement à la sortie
  const o=A.createOscillator(),g=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(55,t);o.frequency.exponentialRampToValueAtTime(220,t+1.4);o.frequency.exponentialRampToValueAtTime(900,t+2.05);
  const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=700;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+1.3);g.gain.linearRampToValueAtTime(.18,t+2);g.gain.exponentialRampToValueAtTime(.001,t+2.6);
  o.connect(f).connect(g).connect(A.destination);o.start(t);o.stop(t+2.7);
  const n=A.createBuffer(1,A.sampleRate*1.2,A.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
  const b=A.createBufferSource(),gb=A.createGain(),fb=A.createBiquadFilter();b.buffer=n;fb.type='lowpass';fb.frequency.value=1800;gb.gain.value=.35;b.connect(fb).connect(gb).connect(A.destination);b.start(t+2.05)}catch(e){}}
function lancer(){if(!TIR.cap||TIR.t>=0)return;TIR.t=0;TIR.n=(TIR.n||0)+1;TIR.cap.userData.u=U0;TIR.sortie=false;TIR.deplie=false;TIR.sauve={ty:O.ty,dist:O.dist,auto:O.auto};O.auto=false;
  TIR.cap.userData.p0=TIR.cap.userData.p0||TIR.cap.position.clone();TIR.cap.userData.r0=TIR.cap.userData.r0||TIR.cap.rotation.z;$('bLancer').disabled=true;bip()}
function finTir(vide){for(const f of TIR.fx){f.m.parent&&f.m.parent.remove(f.m);f.m.material.dispose()}TIR.fx.length=0;
  if(vide){TIR.etoiles.length=0;TIR.retour=undefined}
  if(TIR.ailes){TIR.ailes.forEach(a=>a.parent&&a.parent.remove(a));TIR.ailes=null}
  if(TIR.cap&&TIR.cap.userData.p0){TIR.cap.position.copy(TIR.cap.userData.p0);TIR.cap.rotation.z=TIR.cap.userData.r0;TIR.cap.scale.setScalar(1);TIR.cap.visible=true}
  TIR.anneaux.forEach(a=>{a.scale.setScalar(1);(a.userData.mats||[]).forEach(([m,e0,h])=>{m.emissiveIntensity=e0;m.emissive.setHex(h)})});
  if(TIR.sauve&&!vide){O.ty=TIR.sauve.ty;O.dist=TIR.sauve.dist;O.auto=TIR.sauve.auto;$('bTour').classList.toggle('on',O.auto)}TIR.sauve=null;TIR.t=-1;
  const b=$('bLancer');if(b)b.disabled=false}
const vT=new T.Vector3(),vD=new T.Vector3();
function tir(dt){
  for(let i=TIR.fx.length-1;i>=0;i--){const f=TIR.fx[i];f.age+=dt;const k=f.age/f.vie;if(k>=1){f.m.parent&&f.m.parent.remove(f.m);f.m.material.dispose();TIR.fx.splice(i,1);continue}
    if(f.v)f.m.position.addScaledVector(f.v,dt);if(!f.fixe)f.m.scale.setScalar(f.s0+(f.s1-f.s0)*(1-Math.pow(1-k,2)));f.m.material.opacity=f.a0*(f.scint?(.55+.45*Math.sin(f.age*9+f.scint)):(1-k))}
  if(TIR.t<0||!TIR.cap)return;const t=TIR.t+=dt,c=TIR.cap,p0=c.userData.p0;
  // 1. charge (0 → 1,4 s) : les anneaux s'allument un à un en remontant la rampe
  TIR.anneaux.forEach((a,k)=>{const on=t-(.35+k*.13),ud=a.userData;
    const halo=(col,s0,s1,vie,a0)=>{const h=fx(GEO_H,col,a.position,{s0,s1,vie,a0});const an=rAng(UA(k));vD.set(Math.cos(an),Math.sin(an),0).add(a.position);h.m.lookAt(vD.applyMatrix4(a.parent.matrixWorld))};
    if(on>0&&ud.allume!==TIR.n){ud.allume=TIR.n;halo(0x3cc8ff,.8,.95,Math.max(.5,1.6-t),.95)}
    if(t>=1.45&&ud.passe!==TIR.n&&(c.userData.u||0)>=UA(k)){ud.passe=TIR.n;halo(0xe8fbff,.5,1.3,.45,1)}let s=1;if(on>0&&t<1.45)s=1+.22*Math.exp(-on*5)+.05;
    if(t>=1.45&&t<2.3){const u=c.userData.u||U0,d=Math.abs(u-UA(k));s=1.05+.45*Math.max(0,1-d/.06)}if(t>=2.3)s=1+.05*Math.max(0,1-(t-2.3)/1.2);a.scale.setScalar(s);
    if(!a.userData.mats){a.userData.mats=[];a.traverse(m=>{if(m.isMesh&&m.material.emissive){m.material=m.material.clone();a.userData.mats.push([m.material,m.material.emissiveIntensity,m.material.emissive.getHex()])}})}
    const g=Math.min(1,(s-1)*5);for(const[m,e0,h]of a.userData.mats){if(m.name==='graphite')continue;m.emissive.setHex(g>.02?0x5fd6ff:h);m.emissiveIntensity=g>.02?Math.max(e0,.3)+3.5*g:e0}});
  if(t<1.45){const q=.5+.5*Math.sin(t*40);c.position.copy(p0).y+=.006*q*t}
  // 2. accélération le long de la courbe (1,45 → 2,05 s)
  else if(t<2.05){const s=(t-1.45)/.6,u=U0+(1-U0)*s*s*s;c.userData.u=u;rPos(u,c.position);c.position.y+=p0.y-(RY0+RH*U0*U0);c.rotation.z=c.userData.r0+rAng(u)-rAng(U0);
    if(Math.random()<.9)fx(GEO_B,0x7fe3ff,c.position,{s0:.18,s1:.03,vie:.45,a0:.8})}
  // 3. sortie : éclair, onde de choc, puis vol en ligne droite qui accélère
  else{if(!TIR.sortie){TIR.sortie=true;rPos(1,vT);vT.y+=p0.y-(RY0+RH*U0*U0);TIR.p1=vT.clone();const a=rAng(1);TIR.dir=new T.Vector3(Math.cos(a),Math.sin(a),0);
      fx(GEO_B,0xffffff,vT,{s0:.3,s1:2.2,vie:.35});fx(GEO_B,0x9fe8ff,vT,{s0:.5,s1:3.5,vie:.7,a0:.5});
      const o=fx(GEO_T,0xcff4ff,vT,{s0:.4,s1:4.5,vie:.8,a0:.9});o.m.rotation.y=Math.PI/2;o.m.rotation.x=0;o.m.lookAt(vT.clone().add(TIR.dir).applyMatrix4(c.parent.matrixWorld));
      for(let i=0;i<10;i++){const v=new T.Vector3(Math.random()-.5,Math.random()*.4,Math.random()-.5).multiplyScalar(5).addScaledVector(TIR.dir,2);fx(GEO_B,0xbff0ff,vT,{s0:.09,s1:.02,vie:.6,v})}}
    const f=t-2.05,d=8*f+9*f*f;c.position.copy(TIR.p1).addScaledVector(TIR.dir,d);
    if(f<1.4&&Math.random()<.8)fx(GEO_B,0x8fe6ff,c.position,{s0:.15,s1:.04,vie:.6,a0:.7});
    // 4. là-haut, il déplie ses panneaux, puis devient une étoile de plus
    if(f>1.2&&!TIR.deplie){TIR.deplie=true;const m=new T.MeshStandardMaterial({color:0x2c5fd0,emissive:0x2850c8,emissiveIntensity:.7,metalness:.3,roughness:.4});TIR.ailes=[-1,1].map(s=>{const a=new T.Mesh(new T.BoxGeometry(.5,.03,1.3),m);a.position.set(0,.05,s*.85);a.scale.z=.01;c.add(a);return a})}
    if(TIR.ailes)TIR.ailes.forEach(a=>{a.scale.z=Math.min(1,a.scale.z+dt*1.8);a.position.z=Math.sign(a.position.z)*(.2+.65*a.scale.z)});
    if(f>2.4&&c.visible){c.visible=false;if(TIR.ailes){TIR.ailes.forEach(a=>a.parent&&a.parent.remove(a));TIR.ailes=null}
      fx(GEO_B,0xffffff,c.position,{s0:.5,s1:1.6,vie:.4});TIR.etoiles.push(c.position.clone())}
    // la caméra suit un peu la montée puis revient
    const sv=TIR.sauve,k=Math.min(1,f/1.2)*(f<2.6?1:Math.max(0,1-(f-2.6)/1));O.ty=sv.ty+Math.min(6,(c.position.y-sv.ty)*.45)*k;O.dist=sv.dist*(1+.45*k);
    if(f>3.8){const e=TIR.etoiles;finTir(false);c.scale.setScalar(.01);TIR.etoiles=e;TIR.retour=0}}
}
// les satellites déjà lancés scintillent au-dessus de la rampe ; la capsule suivante sort du hall
function constellation(dt){if(!TIR.cap)return;if(TIR.retour!==undefined&&TIR.t<0){TIR.retour+=dt;const k=Math.min(1,TIR.retour/.8);TIR.cap.scale.setScalar(k);TIR.cap.position.copy(TIR.cap.userData.p0);TIR.cap.position.x-=(1-k)*.9;if(k>=1)TIR.retour=undefined}
  TIR.lent=(TIR.lent||0)+dt;if(TIR.lent<.25)return;TIR.lent=0;
  for(const p of TIR.etoiles.slice(-24))if(Math.random()<.35)fx(GEO_B,0xfff6d8,p,{s0:.32,s1:.32,vie:.5,a0:.9,fixe:true,scint:Math.random()*6})}
$('bLancer').onclick=lancer;
const tmp=new T.Vector3();let last=performance.now(),tt=0;
function boucle(now){const dt=Math.min(.05,(now-last)/1000);last=now;tt+=dt;O.idle+=dt;
  if(O.auto&&O.idle>2.5)O.yaw+=dt*.18;
  const k=1-Math.exp(-dt*9);O.cy+=(O.yaw-O.cy)*k;O.cp+=(O.pitch-O.cp)*k;O.cd+=(O.dist-O.cd)*k;O.ctx+=(O.tx-O.ctx)*k;O.cty+=(O.ty-O.cty)*k;O.ctz+=(O.tz-O.ctz)*k;
  cam.position.set(O.ctx+Math.cos(O.cy)*Math.cos(O.cp)*O.cd,O.cty+Math.sin(O.cp)*O.cd,O.ctz+Math.sin(O.cy)*Math.cos(O.cp)*O.cd);cam.lookAt(O.ctx,O.cty,O.ctz);cam.near=Math.max(.05,O.cd*.04);decale();
  for(const A_ of ANIM.slice()){const[a,n,v]=A_;try{if(a==='spinY')n.rotation.y+=dt*v;else if(a==='spinZ')n.rotation.z+=dt*v;else if(a==='spinX')n.rotation.x+=dt*v;
    else if(a==='sweep')n.rotation.y=Math.sin(tt*v)*.9;else if(a==='grue')n.rotation.y=Math.sin(tt*v)*.52;else if(a==='bras')n.rotation.y=Math.sin(tt*1.3+n.id)*.8;
    else if(a==='clignote')n.material.emissiveIntensity=v*(.25+.75*((tt*1.1+n.id*.13)%1.4<.25));
    else if(a==='manche'){n.rotation.y=-.6+.25*Math.sin(tt*.7);n.rotation.z=-.15+.05*Math.sin(tt*3.1)}
    else if(a==='anneau'){if(TIR.t>=0)continue;const k=Math.max(0,Math.sin(tt*3.2-v*.75));n.scale.setScalar(1+.16*k*k)}
    else if(a==='patte')n.rotation.z=Math.sin(tt*6+n.id)*.3;else if(a==='balancier')n.rotation.z=Math.sin(tt*1.6)*.26;else if(a==='puits'){const R=n,va=R.va,vb=R.vb;R.man.rotation.z=-tt*1.6;R.bal.rotation.z=Math.sin(tt*1.6)*.26;R.bri.rotation.z=-R.bal.rotation.z;R.bri.position.copy(R.P0);R.o.updateMatrixWorld(true);
      R.o.worldToLocal(R.bri.parent.localToWorld(va.copy(R.P0)));va.set(R.W0.x,va.y,R.W0.z);R.bri.position.copy(R.bri.parent.worldToLocal(R.o.localToWorld(va)));R.o.updateMatrixWorld(true);
      R.BL.forEach((q,i)=>{R.PM[i].getWorldPosition(va);R.PB[i].getWorldPosition(vb);q.parent.worldToLocal(va);q.parent.worldToLocal(vb);q.position.copy(va);q.quaternion.setFromUnitVectors(R.D0[i],vb.sub(va).normalize())})}else if(a==='coulisse')n.position.y=n.userData.y0===undefined?(n.userData.y0=n.position.y):n.userData.y0-.25*(.5+.5*Math.sin(tt*2.2));
    else if(a==='coeur')n.material.opacity=.62+.3*Math.sin(tt*.7);// le cœur luit plus fort quand les barres sont hautes
    else if(a==='orbital'){// un cycle de 16 s : les chariots apportent leur caisse au grimpeur, reviennent à vide, le grimpeur monte puis redescend
      const u=tt%16,ss=(p,q)=>{const x=Math.max(0,Math.min(1,(u-p)/(q-p)));return x*x*(3-2*x)},e=ss(.4,3)-ss(4,6.4),h=ss(4.6,10.6)-ss(10.8,15.8);
      n.position.y=n.userData.y0+28*h*h;for(const q of[...v.C,...v.K]){const p0=q.userData.p0,l=Math.hypot(p0.x,p0.z)||1;q.position.set(p0.x*(1-3.72*e/l),p0.y,p0.z*(1-3.72*e/l))}
      v.K.forEach(q=>q.visible=u<3.5)}
    else if(a==='mineU'){// mêmes mouvements que dans le jeu (palier56.js) : une benne toutes les 6 s
      const V=v,u=tt%6,ss=(p,q)=>{const x=Math.max(0,Math.min(1,(u-p)/(q-p)));return x*x*(3-2*x)},h=-.95+3.2*(ss(0,2.2)-ss(3.4,5.4)),bas=ss(2.2,2.7)-ss(3,3.4),p=(n,c)=>V[n].userData.p0[c];
      for(const k of['SkipU','EtrierU'])V[k].position.y=p(k,'y')+h;V.SkipU.rotation.z=-1.95*bas;V.ChargeU.visible=u<2.6||u>5.6;
      V.CableU.scale.y=(4.25-1.2-h)/3.05;V.MoletteU.rotation.x=-h/.42;V.TreuilU.rotation.x=-h/.26;V.MU.forEach((o,i)=>MINES.TRAJ(o,MINES.TU,(tt+i+1)%6));
      MINES.TRAJ(V.RebutU,MINES.TR,u);V.PoussoirU.position.z=p('PoussoirU','z')+.3*(ss(2.79,3.15)-ss(3.25,3.8))}
    else if(a==='hangar')HANGAR.pose(v,tt);else if(a==='tourL')TOUR.pose(v,tt);else if(a==='stockS')STOCK.pose(v,tt);else if(a==='drone')DRO.pose(v,tt,dt);else if(a==='tapis')TAPIS.pose(v,tt);else if(a==='noeud')NOEUD.pose(v,tt);else if(a==='pont')PONT.pose(v,tt);else if(a==='res8')RES8.pose(v,tt);else if(a==='source')v.anim(dt);
    else if(a==='foret'){FORET.pose(v,tt);v.LameF.rotation.x-=dt*14}
    else if(a==='roueT'){const V=v;V.RoueT.rotation.z=tt*.7;V.TambourM.rotation.z=-tt*1.1;V.GT.forEach((o,i)=>MINES.TRAJ(o,MINES.TG,(tt+i*1.6)%6.4));V.ST.forEach((o,i)=>MINES.TRAJ(o,MINES.TS,(tt+i*1.6+.8)%6.4))}
    else if(a==='girouette')n.rotation.y=.45*Math.sin(tt*.25)+.12*Math.sin(tt*.7);// tête d'éolienne : cherche le vent
    else if(a==='foyer'){// centrale à vapeur : 30 s pour traverser le foyer ; charbon noir, braise, cendre, puis chute dans la benne ; la grille avance à la même vitesse
      const VX=2.8/30;v.g.position.x=(tt*VX)%.2;v.f.forEach((q,k)=>{q.scale.set(1+.08*Math.sin(tt*5+k*2),.8+.22*Math.sin(tt*7.3+k*1.7)+.12*Math.sin(tt*13+k),1)});
      v.G.forEach(({c,m},i)=>{const u=(tt+i)%31.6,l=i%3,x=-1.78+Math.min(u,30)*VX,t=Math.max(0,u-30);c.position.set(x+t*.42,.79-t*.07-Math.max(0,t-1.3)*1.2,[.02,-.5,-1.02][l]+(i%5-2)*.04);const e=u<6.5+l?0:u<23.5+l*1.3?1:2;m.forEach((q,k)=>q.visible=k===e)})}
    else if(a==='bancB'){// 12 s de charge, 1,5 s d'attente, 12 s de décharge, 1,5 s d'attente
      const V=v,u=tt%27,p=u<12?u/12:u<13.5?1:u<25.5?1-(u-13.5)/12:0,sens=u<12?1:u>=13.5&&u<25.5?-1:0;
      V.J.forEach((c,k)=>c.visible=p>k/8+.01);
      for(let k=0;k<4;k++){const f=V.F[k],d=k%2?1:-1,P=[[-.72,1.4,-.17],[-.72,1.965,-.17],[d*.78,1.965,-.17],[d*.78,1.965,.2]];f.visible=!!sens;if(!sens)continue;
        const L=[];let T=0;for(let i=1;i<4;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]);L.push(l);T+=l}
        let s=(tt*.7/T+(k>>1)*.5)%1;if(sens<0)s=1-s;s*=T;let i=0;while(i<2&&s>L[i])s-=L[i++];const g=L[i]?s/L[i]:0,A=P[i],B=P[i+1];f.position.set(A[0]+(B[0]-A[0])*g,A[1]+(B[1]-A[1])*g,A[2]+(B[2]-A[2])*g)}}
    else if(a==='solaireS'){// le robot traverse la rangée en 14 s, attend 3 s au bout
      v.forEach((R,r)=>{const u=(tt+r*9)%34,l=x=>Math.max(0,Math.min(1,x));R.position.x=-2.8+(l(u/14)-l((u-17)/14))*5.44})}
    else if(a==='port'){// 9 s par conteneur ; au chargement douze sont à bord, puis le navire part plein et revient vide
      const V=v,C=9,N0=12,VOY=30,ss=(x,p,q)=>{x=Math.max(0,Math.min(1,(x-p)/(q-p)));return x*x*(3-2*x)},T1=(18-N0)*C,T2=T1+VOY,cyc=T2+(18*C+VOY);let q=tt%cyc,i,u,mer=-1;
      if(q<T1){i=N0+Math.floor(q/C);u=q%C}else if(q<T2){mer=(q-T1)/VOY;i=18;u=0}else{q-=T2;if(q<18*C){i=Math.floor(q/C);u=q%C}else{mer=(q-18*C)/VOY;i=18;u=0}}
      const P0=k=>V[k].userData.p0,pose=mer<0&&u>6.3,j=Math.min(i,17),sx=(j%3-1)*1.95,sz=12.6-2.55*Math.floor(j%9/3),sy=1.07+1.12*Math.floor(j/9);
      const roule=mer<0?ss(u,1.6,3):0,leve=ss(u,3.5,4.6),va=ss(u,4.1,5.7),desc=ss(u,5.4,6.3),rev=ss(u,7,8.8),remonte=ss(u,6.4,7.2),HT=4.3;
      const y=mer<0?.5+(HT-.5)*leve+(sy-HT)*desc:.5,prise=mer<0&&u>=3.5;// la caisse suit le palonnier de 3,5 à 6,3 s
      V.CaisseQ.position.set(sx*va,y,-.4+3.3*roule+(sz-2.9)*va);V.CaisseQ.visible=mer<0&&!pose;V.PortesQ.visible=u>1.3&&mer<0;
      const g=mer<0?va*(1-rev):0;V.PontQ.position.x=P0('PontQ').x+sx*g;V.TrolleyQ.position.z=P0('TrolleyQ').z+(sz-2.9)*g;
      const bas=mer<0?ss(u,2.7,3.4):0,yp=mer>=0?HT+1.1:!prise?HT+1.1-(HT-.5)*bas:!pose?y+1.1:sy+1.1+(HT-sy)*remonte,d=yp-1.6;// hauteur du palonnier
      V.SpreaderQ.position.y=P0('SpreaderQ').y+d;V.CablesQ.scale.y=(4.36-d)/4.36;
      V.VidesQ.position.x=P0('VidesQ').x+(mer<0?1.6*ss(u,3.2,4.6):0);V.PoussoirQ.position.z=P0('PoussoirQ').z+(mer<0&&u<1.3?.5*Math.sin(Math.PI*u/1.3):0);
      const av=tt*.5%.75;V.LotsG.position.x=P0('LotsG').x+av;V.LotsD.position.x=P0('LotsD').x-av;
      V.fret.forEach((f,k)=>f.visible=mer>=0?mer<.5:k<i||(k===i&&pose));V.am.visible=mer<0;
      V.nav.position.z=15.9+(mer<0?0:mer<.5?150*Math.pow(mer*2,2):150*Math.pow(2-mer*2,2));V.nav.position.y=-.9+.03*Math.sin(tt*.8);V.nav.rotation.z=.006*Math.sin(tt*.6)}
    else if(a==='ciment'){const V=v,u=tt%4/4,ss=(p,q)=>{const x=Math.max(0,Math.min(1,(u-p)/(q-p)));return x*x*(3-2*x)},pas=.8*ss(.66,.92),P0=k=>V[k].userData.p0;
      V.Broyeur1.rotation.z-=dt*1.6;V.Broyeur2.rotation.z+=dt*1.6;V.Tambour.rotation.x+=dt*.7;V.Malaxe1.rotation.x+=dt*2.6;V.Malaxe2.rotation.x-=dt*2.6;V.Godets.position.y=P0('Godets').y+.4*(tt*.9%1);
      V.Pierres.position.y=P0('Pierres').y+.03*Math.sin(tt*9)-.12*(tt%1.4/1.4);V.Pierres.rotation.y=.12*Math.sin(tt*5);
      V.Gachee.visible=u>.08&&u<.56;V.Dose.visible=u>.1;V.Dose.scale.y=.05+.95*ss(.1,.56);V.Coffrages.position.x=P0('Coffrages').x+pas;V.Dose.position.x=P0('Dose').x+pas;V.Dose2.position.x=P0('Dose2').x+pas}
    else if(a==='cellule'){const V=v,u=tt%4/4,PAS=.9,L=.95,YE=1,MAIN=.3,ss=(p,q)=>{const x=Math.max(0,Math.min(1,(u-p)/(q-p)));return x*x*(3-2*x)};
      // un robot : pied (x, z), épaisseur H de sa pièce, hauteurs de prise et de dépose, w = 0 à sa table et 1 à la palette, bas et pose = main descendue
      const bras=(k,x,z,H,yp,yd,w,bas,pose)=>{const s=k==='A'?-1:1,a0=Math.atan2(-(1.5*s-z),-1.1-x),a1=k==='A'?Math.PI*1.5:Math.PI/2,r0=Math.hypot(-1.1-x,1.5*s-z),r1=Math.abs(.5-z);
        const cap=a0+(a1-a0)*w,r=r0+(r1-r0)*w,yh=1.62,y=H+yh-(yh-yp)*bas-(yh-yd)*pose+MAIN,h=y-YE,d=Math.min(2*L-.01,Math.hypot(r,h)),f=Math.atan2(r,h),q=Math.acos(d/(2*L)),R=V['R'+k];
        R[0].rotation.set(0,cap,0);R[1].rotation.set(0,0,q-f);R[2].rotation.set(0,0,-2*q);R[3].rotation.set(0,0,f+q);return[x+r*Math.cos(cap),y-MAIN-H,z-r*Math.sin(cap)]};
      // la pièce entrée au cycle c suit la recette c>>1 : deux pièces de chaque ; [première matière, deuxième, résultat], chacune [forme, teinte]
      const n_=Math.floor(tt/4),CU='#d98a4a',GR='#a9b2ba',SU=[[['plaque',GR],['fil',CU],['carte','#2f9a5a']],[['engrenage',GR],['aimant',GR],['moteur',GR]],[['puce','#4a5060'],['poutre','#7f95ad'],['paquet3','#1fa85a']],[['plaque',GR],['lingot',CU],['batterie','#e0b23a']],[['tas','#3a3e44'],['bidon','#c98a2a'],['fil','#4a515b']],[['puce','#2e7a6a'],['fil','#7fd8f0'],['puce','#2f4a78']]];
      const rec=c=>SU[(Math.max(0,c)>>1)%6],met=(q,e)=>{const cle=e.join();if(q.userData.cle===cle)return;q.userData.cle=cle;while(q.children.length)q.remove(q.children[0]);const g=V.F[e[0]].clone(true);g.visible=true;g.position.set(0,0,0);g.traverse(z=>{if(z.isMesh&&/^metalP/.test(z.material.name)){z.material=z.material.clone();z.material.color.set(e[1]).convertSRGBToLinear();if(e[1]!==CU&&e[1]!==GR)z.material.metalness=.1}});q.add(g)},ht=e=>V.F[e[0]].userData.h;
      const R=rec(n_),RA=u>.6?rec(n_+1):R,RB=u>.72?rec(n_+1):R,R3=rec(n_-1),hA=ht(R[0]),hB=ht(R[1]);met(V.PieceA,RA[0]);met(V.PieceB,RB[1]);met(V.PieceA2,R[0]);met(V.PieceB2,R[1]);met(V.PieceA3,u>.34?R3[2]:R3[0]);met(V.PieceB3,R3[1]);
      const YT=.945,YP=.98,pas=PAS*ss(.77,.95),dou=(i,p,q)=>{const x=ht(R[i]);return x+(ht(rec(n_+1)[i])-x)*ss(p,q)},A=bras('A',.15,-.95,dou(0,.6,.8),YT,YP,ss(.1,.28)-ss(.47,.66),Math.max(1-ss(.02,.1),ss(.88,1)),ss(.28,.36)-ss(.4,.47)),
        B=bras('B',.15,1.95,dou(1,.74,.92),YT,YP+hA,ss(.37,.55)-ss(.74,.92),ss(.2,.28)-ss(.3,.37),ss(.55,.63)-ss(.67,.74));
      V.Palettes.position.x=V.Palettes.userData.p0.x+pas;
      const piece=(k,H,pris,pose,neuf,h)=>{const p=V['Piece'+k],q=V['Piece'+k+'2'],p0=p.userData.p0;q.visible=u>=pose;q.position.x=q.userData.p0.x+pas;q.position.y=YP+h;p.visible=u<pose||u>neuf;
        if(u>=pris&&u<pose)p.position.set(H[0],H[1],H[2]);else{p.position.copy(p0);if(u>neuf)p.position.x=p0.x-.75*(1-ss(neuf,neuf+.22))}};
      piece('A',A,.02,.38,.6,0);piece('B',B,.29,.65,.72,hA);
      const h3=ht(R3[0]),des=(1.5-YP-h3-ht(R3[1]))*(ss(.05,.14)-ss(.42,.52)),fait=u>.34;V.M.position.y=V.M.userData.p0.y-des;V.M.rotation.y+=dt*(u>.13&&u<.42?9:.6);V.Eclair.visible=u>.14&&u<.4&&(tt*14%1)<.6;V.Eclair.position.y=V.Eclair.userData.p0.y-des;
      V.PieceB3.visible=!fait;V.PieceB3.position.y=YP+h3;V.PieceA3.position.x=V.PieceA3.userData.p0.x+pas}
    else if(a==='presseA1'){const V=v,u=tt%4/4,n=Math.floor(tt/4),PAS=.7,ss=(p,q)=>{const x=Math.max(0,Math.min(1,(u-p)/(q-p)));return x*x*(3-2*x)},av=ss(.44,.66),Y=(q,d)=>q.position.y=q.userData.p0.y-d;
      V.Volant.rotation.z-=dt*3.2;V.Poulie.rotation.z-=dt*15.5;V.Broche.rotation.y+=dt*(u<.36?22:5);Y(V.C,.45*(ss(.03,.13)-ss(.17,.32)));Y(V.Fraiseuse,.36*(ss(.02,.1)-ss(.28,.36)));
      const pi=ss(.36,.42)-ss(.68,.74),bx=PAS*(av-ss(.76,.98)),tr=u<.7,d=tr?PAS*av:0;for(const[k,s]of[['BarreA',1],['BarreB',-1]]){V[k].position.x=V[k].userData.p0.x+bx;V[k].position.z=V[k].userData.p0.z-s*.1*pi}
      // la pièce entrée au cycle c suit la recette c>>2 : quatre pièces de chaque, à la suite sur le banc
      const SU=[['lingot','galette','engrenage'],['lingot','plat','plaque'],['lingot','rond','fil','#d98a4a'],['lingot','bloc','poutre','#7f95ad'],['lingot','galette','aimant'],['engrenage','plateau','paquet1']],f=(i,c,e)=>{const R=SU[(Math.max(0,c)>>2)%6],q=V.P[i],cle=(c>>2)+R[e];if(q.userData.cle===cle)return;q.userData.cle=cle;while(q.children.length)q.remove(q.children[0]);
        const g=V.F[R[e]].clone(true);g.visible=true;g.position.set(0,0,0);g.traverse(z=>{if(z.isMesh&&/^metalP/.test(z.material.name)&&R[3]){z.material=z.material.clone();z.material.color.set(R[3]).convertSRGBToLinear()}});q.add(g)};
      const k=tr?n:n+1;V.P[0].position.x=V.P[0].userData.p0.x+(tr?d:-.6+.6*ss(.76,.98));V.P[0].visible=tr||u>.76;for(let i=1;i<4;i++)V.P[i].position.x=V.P[i].userData.p0.x+d;
      f(0,k,0);f(1,k-1,tr&&u>=.13?1:0);f(2,k-2,1);f(3,k-3,tr&&u>=.24?2:1)}
    else if(a==='fonderie'){const V=v,u=tt%4,w=tt%8,ss=(x,p,q)=>{x=Math.max(0,Math.min(1,(x-p)/(q-p)));return x*x*(3-2*x)},av=ss(u,2.5,3.5);
      n.position.x=V.x0+.32*av;V.jet.visible=u<2.1;if(V.L[0])V.L[0].visible=false;V.L[1].scale.y=.08+.92*Math.min(1,u/2.1);
      // le métal refroidit : jaune-orangé, rouge, rouge sombre, puis gris (couleur, lueur)
      const C=[[0xff8a2a,0xff5a10,6],[0xff8a2a,0xff5a10,6],[0xe0501c,0xff3808,2],[0x8a5a48,0xc02404,.6],[0x9aa3ab,0x000000,0],[0x9aa3ab,0x000000,0]];
      V.L.forEach((l,i)=>{if(!l)return;const m=l.userData.m,A=C[i],B=C[i+1],T=new THREE.Color();m.color.setHex(A[0]).convertSRGBToLinear().lerp(T.setHex(B[0]).convertSRGBToLinear(),av);m.emissive.setHex(A[1]).convertSRGBToLinear().lerp(T.setHex(B[1]).convertSRGBToLinear(),av);m.emissiveIntensity=A[2]+(B[2]-A[2])*av});
      const h=ss(w,.4,2.8)-ss(w,4.8,7);V.be.position.y=V.by+.98*h;V.be.rotation.z=-1.95*(ss(w,2.8,3.6)-ss(w,4.1,4.8));V.mi.visible=w<3.5}
    else if(a==='labo'){// pile de 1, 2, 3 puis 5 étages (8 s chacune) ; la cabine livre un paquet à un étage, redescend à vide
      const V=v,N=[1,2,3,5][Math.floor(tt/8)%4],u=tt%4,ss=(p,q)=>{const x=Math.max(0,Math.min(1,(u-p)/(q-p)));return x*x*(3-2*x)},but=Math.floor(tt/4)%2?N-1:N>>1,h=ss(.4,1.8)-ss(2.4,3.8);
      V.et.forEach((e,i)=>e.forEach(q=>q.visible=i<N-1));V.toit.forEach(q=>q.position.y=q.userData.y0+1.3*(N-2));V.car.forEach((q,i)=>q.rotation.y+=dt*(i%2?-.7:.7));
      n.position.y=V.y0+(.12+1.3*but)*h;V.pq.position.y=n.position.y+.05;V.pq.visible=u<2.1}
    else if(a==='barres')n.position.y=v-.17+.17*Math.sin(tt*.7);// barres de contrôle : montent et descendent lentement dans la piscine du cœur
    else if(a==='electrodes')n.position.y=v+.12*Math.sin(tt*.8)*(.7+.3*Math.sin(tt*3.1));
    else if(a==='chariot'){const u=tt%12,sm=x=>x*x*(3-2*x);n.position.x=v+(u<5?0:u<7.5?1.3*sm((u-5)/2.5):u<9?1.3:1.3*(1-sm((u-9)/3)))}
    else if(a==='cartes')n.position.x=v+(tt*.25)%.5;
    else if(a==='bras'){const u=(tt*.5+v*.33)%2;n.rotation.y=-Math.PI*(u<1?u*u*(3-2*u):(2-u)*(2-u)*(3-2*(2-u)))}
    else if(a==='presse'){const u=(tt*.5)%2;n.position.y=v-.1*Math.max(0,Math.sin(u*Math.PI))}
    // foreuse : la tête descend en 6 s, remonte en 2 ; les mottes glissent sur le tapis (vecteur du bac au caisson), le minerai tourne dans le bac
    else if(a==='forage'){const V=v,u=tt%8,l=x=>x*x*(3-2*x);n.position.y=n.userData.p0.y-.5*(u<6?u/6:1-l((u-6)/2));if(V.MineraiBac)V.MineraiBac.rotation.y+=dt*1.2;if(V.MineraiTapis){const m=V.MineraiTapis,d=tt/2%1*.26;m.position.x=m.userData.p0.x+d;m.position.y=m.userData.p0.y-d*.4/1.3}
      for(let k=0;k<5;k++){const m=V['Minerai'+k];if(!m)continue;const d=(k/5+tt/5)%1-k/5;m.position.x=m.userData.p0.x+1.3*d;m.position.y=m.userData.p0.y-PENTE_FOREUSE*d}}
    // raffinerie, un pas toutes les 3 s : le carrousel avance d'une place (0 pot vide lâché, 2 remplissage, 4 départ vers le hall, 5 vide), la presse forme une bobine
    else if(a==='raff'){const V=v,n3=Math.floor(tt/3),u=tt-3*n3,s=(d,f)=>{const x=Math.max(0,Math.min(1,(u-d)/(f-d)));return x*x*(3-2*x)},P=k=>V[k].userData.p0;
      for(const k of['Agitateur0','Agitateur1'])V[k].rotation.y+=dt*3;
      V.Flamme.scale.set(1+.08*Math.sin(tt*11),1+.16*Math.sin(tt*7)+.1*Math.sin(tt*17),1+.08*Math.cos(tt*9));
      V.Moule.position.y=P('Moule').y-.32*(s(1.2,1.8)-s(2.4,3));V.Bobines.position.x=P('Bobines').x+(u<1.9?.5*s(0,1):0);
      V.Carrousel.rotation.y=-(n3-1+s(0,1))*Math.PI/3;V.PotSortie.visible=u<1.9;V.PotSortie.position.x=P('PotSortie').x+1.07*s(0,1.8);
      V.Buse.position.y=P('Buse').y-.1*(s(1.1,1.5)-s(2.5,2.9));V.JetResine.visible=u>1.5&&u<2.5;
      for(let k=0;k<6;k++){const t=(k+n3)%6,p=V['Pot'+k],q=V['Resine'+k];p.visible=t===0?u>1.1:t!==5;p.position.y=P('Pot'+k).y+(t===0?.26*(1-s(1.1,1.6)):0);
        q.visible=t===3||t===4||t===2&&u>1.6;q.position.y=P('Resine'+k).y-(t===2?.14*(1-s(1.6,2.5)):0)}}
    // aciérie, cycle de 14 s : la poche se remplit au four, va au répartiteur, s'y vide et revient ; la lance souffle, la brame coupée part dans le hall
    else if(a==='poche'||a==='bain'||a==='lance'||a==='jet'||a==='brame'){const u=tt%14,r=(d,f)=>{const x=Math.max(0,Math.min(1,(u-d)/(f-d)));return x*x*(3-2*x)};
      if(a==='poche')n.position.z=v+1.4*(r(3.4,6)-r(10,12.8));
      else if(a==='bain')n.position.y=v-.32*(1-r(.3,3.1)+r(6.4,9.4));
      else if(a==='lance')n.position.y=v-.55*(r(4,5)-r(11.5,12.5));
      else if(a==='jet')n.visible=v?u>6.3&&u<9.5:u>.2&&u<3.1;
      else{n.visible=u>6.8&&u<13;n.position.x=v.x+.34*r(7,10);n.position.z=v.z-.6*r(10.4,12.8)}}
    else if(a==='lueur'){const q=1+.04*Math.sin(tt*7)+.03*Math.sin(tt*17.3);n.scale.set(1,q,1)}
    else if(a==='piston'){const u=(tt*.8)%1;n.position.y=v-.12*(u<.25?u/.25:u<.5?1:Math.max(0,1-(u-.5)/.5))}
    else if(a==='fumee'){n.userData.acc=(n.userData.acc||0)+dt*5;while(n.userData.acc>1){n.userData.acc--;n.getWorldPosition(tmp);puff(tmp,.5)}}}catch(e){console.error('animation '+a+' arrêtée',e);ANIM=ANIM.filter(q=>q!==A_)}}// une animation en erreur ne fige plus toute la vitrine (24/12)
  tir(dt);constellation(dt);
  for(const q of PUFFS){if(!q.s.visible)continue;q.a-=dt*.32;if(q.a<=0){q.s.visible=false;continue}q.s.position.addScaledVector(q.v,dt);q.s.scale.setScalar(q.t*(.6+(1-q.a)*2.2));q.s.material.opacity=q.a*.55}
  for(const e of ETQ){const b=new T.Box3().setFromObject(e.o);tmp.set((b.min.x+b.max.x)/2,b.max.y+.2,(b.min.z+b.max.z)/2).project(cam);e.el.style.left=((tmp.x+1)/2*innerWidth)+'px';e.el.style.top=((1-tmp.y)/2*innerHeight)+'px';e.el.style.display=tmp.z<1?'block':'none'}
  ren.render(scene,cam);requestAnimationFrame(boucle)}
function taille(){ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',taille);taille();
const q=new URLSearchParams(location.hash.slice(1));if(q.get('c'))cat=Math.max(0,CATS.findIndex(c=>c.id===q.get('c')));if(q.get('m')){const i=CATS[cat].l.findIndex(x=>x[0]===q.get('m'));if(i>=0)idx=i}if(q.get('e'))ens=true;
{const h=location.hash.slice(1);if(/^[a-z0-9-]+$/.test(h)){if(h.startsWith('categorie-')){const k=CATS.findIndex(c=>'categorie-'+c.id===h);if(k>=0){cat=k;ens=true}}else CATS.forEach((c,k)=>{const i=c.l.findIndex(x=>x[0]===h);if(i>=0){cat=k;idx=i}})}}
montre();requestAnimationFrame(boucle);
window.VIT={O,CATS,montre,get cat(){return cat},set cat(v){cat=v},get idx(){return idx},set idx(v){idx=v},set ens(v){ens=v}};
