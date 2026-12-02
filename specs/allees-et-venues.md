# Allées et Venues — cahier des charges

Idée de l'utilisateur du 28/11 : un jeu de routes à la Mini Motorways, **pour sa femme** (téléphone, très épuré, interface facile à prendre en main), en se distinguant du vrai jeu. Direction retenue le 28/11 : **les besoins du village** (idée B des variantes). **Nom choisi le 28/11 : Allées et Venues** (ex-« Petit Bourg »).

## Maquettes
- [Maquette 1](https://claude.ai/artifact/456sVYrQvmnSRSiUsShN3H) (`maquettes/mini-motorways.html`) : la finition validée (« c'est totalement l'idée ») en trois ambiances : Prairie pastel, Désert, Soirée. Mise de côté car trop proche de Mini Motorways. Les versions pixel art et plates ont été refusées (« pas de 32 bits », « pas le rendu que je cherche »).
- [Variantes](https://claude.ai/artifact/PAYUfB6SmKRzDMyNNKcNHt) (`maquettes/mini-motorways-variantes.html`) : A les collines, **B le village**, C les saisons. B retenue ; A (relief, tunnels) et C (saisons) restent des idées pour plus tard.
- [Écrans clés](https://claude.ai/artifact/87yRv5Bv25FoEn6ugc3M5m) (`maquettes/village-ecrans.html`) : en partie, fiche d'une maison, fin de semaine.

## Finition visuelle (validée)
Fond clair, grandes taches douces, **blocs en relief avec ombres longues**, **routes blanches** à liseré gris et coins arrondis, rivière et ponts, boutons losanges sombres avec icône sobre, compteur et libellé. Aucune pixelisation. Police Outfit. Ambiances au choix plus tard (clair, désert, soirée).

## Ce qui distingue le jeu de Mini Motorways
Pas de couleurs à assortir : **les maisons sont neutres et ont des besoins** (pain, livres, fleurs, café, marché, soins…), montrés par des bulles à pictogrammes. Une maison doit pouvoir atteindre **au moins un commerce de chaque sorte demandée**. Un commerce sert un nombre limité d'habitants à la fois (file d'attente) : un village qui grandit en demande un deuxième.

## Boucle de jeu (première idée)
- Un **village** posé sur une carte (rivière, lac, parcelles). Au départ : 3 maisons et 2 commerces.
- Le temps avance par **jours** et **semaines** (7 jours, un tour d'horloge). Des maisons et des commerces apparaissent au fil du temps, aux bords du village.
- Chaque maison a **1 à 3 besoins**. Un besoin « se réveille » à intervalles (certains à des heures précises : pain le matin, café l'après-midi, fleurs le week-end). Un habitant part alors vers le **commerce du bon type le plus proche** par la route.
- Si aucun chemin n'existe, ou si la file est trop longue, l'**anneau de patience** de la bulle se remplit. Anneau plein = habitant mécontent, la **jauge de bonheur** du village baisse.
- Un trajet réussi rapporte un habitant content (score). La jauge remonte lentement quand tout va bien.
- **Fin de semaine** : bilan, puis **choix d'une carte parmi deux** : un nouveau commerce (café, marché, soins, école…) ou du matériel (routes, ponts, ronds-points, sens uniques, feux).
- **Défaite possible** (décision du 28/11) : jauge de bonheur à 0 = fin de partie. Un mode zen sans défaite n'est pas prévu pour l'instant.

## Interface (téléphone, portrait)
- **Tracer** : glisser le doigt d'un bâtiment vers un autre, ou de route en route. Les routes se placent sur une grille invisible, coins arrondis automatiques. **Gomme** : toucher une route. Pas de menu caché : tout est dans la barre du bas.
- **Barre du bas** : Routes (stock), Pont, Rond-point, Sens unique, Feu, avec pastille de compteur et libellé. Le bouton actif est mis en avant.
- **Toucher une maison** : fiche en bas d'écran (besoins, patience, trajet, bouton « Relier au… » qui propose un tracé).
- **Haut de l'écran** : jauge de bonheur, habitants contents, jour, horloge, pause. Un appui sur l'horloge accélère le temps.
- Aide : premières semaines guidées par un petit texte au-dessus de la barre, jamais plus d'une consigne à la fois.

## Technique prévue
- Dossier `allees-et-venues/` (`index.html`, `style.css`, `jeu.js`, `fiche.js`), scripts classiques, rendu **Canvas 2D** pour la carte, interface en HTML. Pas de build.
- **Graphe des routes** par cases ; plus court chemin par BFS ou Dijkstra (poids des ponts et des feux) ; recalcul quand on pose ou efface une route.
- Habitants et véhicules : petits éléments qui suivent le chemin, vitesse dépendant des feux, ronds-points et files.
- **Carte** : à décider (fixe à la main, ou générée à partir d'une graine). La graine permet le **défi du jour** (même village pour tous, une tentative par jour, score classé) avec `ludo-scores.js`.
- Fiche `fiche.js`, étiquette et jaquette faites avec le jeu (règle du projet), `sw.js`, crédits (aucun asset externe pour l'instant : tout est dessiné par le code).

## Décisions du 28/11
- **Défaite possible** (jauge de bonheur à 0).
- **Trois cartes fixes** (La Rivière, Le Lac, Les Îles) **à étoiles**, plus **une carte du jour tirée au hasard** (graine = date, une seule tentative par jour, comptée dès le départ). Étoiles : 1 à 3 semaines terminées, 2 à 6, 3 à 10. Le Lac demande 2 étoiles en tout, Les Îles 5.
- **Score des deux** : semaines tenues d'abord, puis habitants contents.
- **Voitures** (choix de l'utilisateur : « je veux vraiment des voitures »), de la couleur du commerce visé ; elles font un aller-retour.
- **Commerces de départ** : pain, livres, fleurs ; puis café, marché, soins par les cartes de fin de semaine.
- **Ambiance claire par défaut + thème sombre** (réglage Auto · Clair · Sombre, `allees.theme`).
- **Nom : Allées et Venues.**

## Le prototype (28/11, `allees-et-venues/`, démo sur l'accueil)
- **Terrain** : grande grille 14 × 22 (eau en cases, générée par `genRiviere`, `genLac`, `genIles` ; la carte du jour tire un modèle et le retourne au hasard). La partie commence sur un morceau de 7 × 9 cases **choisi par `choisirDepart`** (retour d'essai du 29/11 : sur Le Lac, le morceau central tombait en plein lac, tout était de l'eau et les bâtiments étaient posés sur les bords) : il faut au moins 40 cases de terre d'un seul tenant, 5 à 24 cases d'eau pour le décor, le plus près possible du centre ; **les six premiers bâtiments sont tous sur cette grande terre** (jouable sans pont). Ensuite les bâtiments n'apparaissent jamais sur un îlot de moins de 8 cases de terre. Vérifié sur les trois cartes et 250 cartes du jour. Avant, le morceau était au centre ; **la zone s'ouvre un pas par jour dès la 2e semaine** (2 colonnes et 3 rangées de plus par semaine : 7 × 9, 9 × 12, 11 × 15, 13 × 18, puis toute la carte) et la caméra recule en continu ; le terrain pas encore ouvert est voilé, le terrain qui vient de s'ouvrir se dévoile en 2 s, une bordure pointillée marque la zone ouverte. Une route sur l'eau devient un pont (stock séparé : 6 au départ, +3 par carte). Routes : **30 au départ, +10 par semaine** (+25 par carte), la gomme les rend.
- **Maisons** : neutres, 1 à 3 besoins selon la semaine ; un besoin se réveille au bout de 8 à 26 s puis toutes les 18 à 42 s après un trajet réussi.
- **Trajet** : plus court chemin **en temps** (algorithme de Dijkstra sur les cases de route : chaque case coûte 1 plus la gêne des voitures qui s'y trouvent), vers le commerce du bon type le plus proche qui a de la place. Une voiture part, sert 2 s, revient. Route effacée sous la voiture : elle s'arrête et le besoin repart en attente.
- **Embouteillages** (29/11) : un commerce sert **2 clients à la fois** ; jusqu'à 4 voitures de plus peuvent faire la queue **sur la route**, devant lui (au-delà, la maison attend, « File pleine »). Une voiture ralentit quand d'autres sont sur la même case (vitesse ÷ (1 + 0,55 × voitures en plus)), un tronçon chargé passe à l'orange puis au rouge, et les trajets suivants contournent les routes chargées quand un autre chemin existe. Le premier bouchon affiche « Embouteillage ! Ajoute un autre chemin ». Vitesse des voitures 2,6 cases par seconde.
- **Une route ne traverse pas un bâtiment** (retour d'essai du 29/11) : en glissant le doigt à travers une maison, des routes se posaient des deux côtés et le dessin les montrait reliées sous la maison alors que les deux réseaux étaient séparés (l'habitant n'allait pas au commerce, pourtant « bien relié » à l'écran). Désormais le tracé **s'arrête contre un bâtiment** ; un tracé qui part d'un bâtiment est permis. La bulle d'une maison dont aucun commerce du bon type n'est relié a un contour rouge.
- **Dessin des routes** (29/11, d'après une capture de Mini Motorways) : routes plus fines (0,32 case), qui s'arrêtent au bord du **terrain** du bâtiment ; chaque commerce a un **parking** de 2 places en pointillés avec une voiture par client en cours de service ; une pastille rouge compte les voitures qui font la queue sur la route ; les maisons ont un petit terrain.
- **Portes** (retour d'essai du 29/11, « dès qu'une maison est près d'une route elle est forcément reliée, ça donne des zones quadrillées ») : chaque bâtiment a **une seule porte** (une case voisine tirée au hasard, réservée) ; seule une route posée **sur la porte** le relie. Une route qui longe le bâtiment ne le relie pas. Un petit bout de route pâle montre où brancher tant que la porte n'est pas reliée.
- **Voitures** (retour du 29/11) : elles partent du bord du terrain de la maison et s'arrêtent au bord de celui du commerce, **jamais à travers un bâtiment** ; plus petites (0,3 case), sur la **voie de droite** (routes à double sens, seules les voitures qui roulent dans le même sens se gênent), sans liseré blanc ; **elles accélèrent et freinent** : pleine vitesse en ligne droite (2,6 cases par seconde), environ 40 % avant un virage, 35 % à l'arrivée (accélération 4, freinage 7).
- **Ponts** : la route garde son tracé et prend un contour sombre au-dessus de l'eau (plus de rambardes qui dépassent sur les grandes étendues).
- **Zoom progressif** : à partir de la 2e semaine, la zone s'ouvre d'un pas **chaque jour** (du lundi au vendredi : haut, gauche, bas, droite, haut) et la caméra recule en continu (constante de temps d'environ 2 s) ; le nouveau terrain se dévoile en 3,5 s.
- **Maisons** (retour du 29/11) : plus de cube crème, un **toit à deux pans** (pan haut clair, pan bas plus sombre, faîtage, cheminée, bande de mur avec la porte), couleur du toit parmi quatre (terre cuite, ardoise, ocre, mousse) selon la position. Les maisons restent sans couleur de besoin : ce sont les bulles qui parlent.
- **Parking** (retour du 29/11) : le commerce est tourné selon sa porte (bâtiment à l'opposé, **2 places du côté de la porte**). La voiture arrive au bord du terrain, va à une place le nez en avant (phase `gare`), reste le temps du service (2 s), puis en ressort en marche arrière (phase `sortie`) avant de repartir. Une place est réservée dès l'entrée dans le terrain.
- **Commerce débloqué introuvable** (bug du 29/11 : une maison voulait du café, aucun café sur la carte) : si la carte n'avait pas de place, la carte « nouveau commerce » débloquait le besoin sans poser le commerce. Désormais le commerce est posé avec un espacement assoupli (3, 2, puis 1 case), sinon mis en file (`S.enAttente`) et posé dès qu'il y a de la place ; une maison ne tire que des besoins dont un commerce existe, et un besoin sans commerce patiente sans fâcher personne.
- **Priorité à droite** (retour du 29/11) : à un carrefour (une case avec au moins 3 routes ou portes), une voiture **cède à celle qui arrive de sa droite** (et à celle qui est dans le carrefour) : elle s'arrête avant la case ; après 1,6 s d'attente elle passe quand même (évite le blocage à quatre). Pas encore de feux ni de ronds-points (boutons de la maquette, à faire).
- **Virages** : dans un virage la voiture suit un arc (courbe de Bézier de 0,4 case de chaque côté du coin) et le sprite tourne progressivement (variation de cap d'au plus 3° par image).
- **Plus de voitures** : un habitant redemande au bout de 7 à 18 s (avant 18 à 42 s), deuxième besoin dès la semaine 2 ; mesuré : 2 à 4 fois plus de voitures qu'avant. Le surlignage orange et rouge des routes ne s'affiche plus que pour un vrai bouchon (occupation au-dessus de 1,7 puis 2,6).
- **Patience** 45 s : anneau autour de la maison ; si elle se vide, −10 de bonheur ; +1,5 par habitant content ; 0 = fin.
- **Temps** : un jour = 16 s (x1, x2, x3), une semaine = 7 jours. Une maison par jour dans la limite de **4 + 3 × semaine** maisons, un commerce supplémentaire tous les trois jours (le type le plus demandé). Les bâtiments sont espacés d'au moins 3 cases quand c'est possible (2 en dernier recours) et gardent toujours 2 cases voisines libres. Mesuré à la simulation : environ 15 % de la zone ouverte en bâtiments (contre 46 % sur l'ancienne petite carte, qui saturait de routes).
- **Fin de semaine** : bilan puis **une carte sur deux** (nouveau commerce, +25 routes, +3 ponts, commerce de plus, fête du village).
- **Interface** : barre du bas (Routes, Gomme, Ponts, Vitesse), fiche d'une maison au toucher, menu avec cartes et étoiles, carte du jour, pause automatique quand la page se cache, aide au premier lancement.
- **Sauvegardes** : `allees.cartes` {carte: {semaines, contents}}, `allees.jour` {AAAAMMJJ: …}, `allees.jourRun`, `allees.theme`, `allees.aide`. Transfert `LUDO1-` dans la fiche. Pas de partie sauvegardée en cours.
- **Objet de test** : `window.Allees` (`etat()`, `etape(dt)`, `demo()`, `relier(...)`, `demarrer(id, true)`).

## Retours du 29/11 (soir)
- Le café a été posé à cheval sur une maison : l'emplacement de secours acceptait des bâtiments voisins en diagonale ; désormais deux bâtiments sont toujours à 2 cases au moins l'un de l'autre (sinon le commerce attend une place).
- Deux routes parallèles côte à côte se reliaient toutes seules en échelle : les routes ont maintenant des **liens** (`S.lien`, un bit par sens) posés seulement quand on trace d'une case à la suivante ; la gomme les retire ; deux routes collées restent séparées tant qu'on ne trace pas de l'une à l'autre.

## Le « feeling » (29/11, après le retour de l'utilisateur : « j'aime bien tout »)
Fait (v153, `effets.js` + `jeu.js`) : grille discrète sous le doigt et case visée (rouge si impossible), portes libres qui respirent, anneau à chaque case posée, sons à gamme pentatonique qui monte le long du tracé, « clic » à la connexion d'une porte, illumination de la maison qui peut enfin atteindre un commerce, apparition des bâtiments avec nuage de poussière, sourire et étincelles quand un habitant est servi, anneau de patience qui pulse et bulle qui tremble avec klaxon à 75 %, compteur de routes qui rebondit et clignote presque vide, chiffres de fin de semaine qui montent, musique douce qui s'agite avec le village, vibrations. **Réglages Sons / Musique / Vibrations** dans le menu et la pause (`allees.reg`).
Pas encore : ombres et nuages vivants, jour et nuit qui font virer la lumière, gestes (pincer, double toucher), défis légers, vrais sons choisis à l'oreille (ceux-ci sont synthétisés, à régler sur le téléphone).

## Liste d'améliorations du 29/11 (lot A fait en v154 : cartes fixes + carte aléatoire, besoins, pause active, icônes ; lots B et C à faire)
**Règles de jeu**
- Besoins : à son apparition une maison a **un** besoin ; plus tard apparaissent des maisons à **2 besoins** (peut-être plus grandes, avec deux voitures dedans).
- Cartes **fixes** (plus de génération aléatoire pour les 3 cartes) ; un **mode « carte aléatoire »** génère une carte, et la carte du jour en est une.
- **Équipements** aux croisements : feu tricolore, rond-point, autoroute ; **déblocage** et **quantité limitée** comme les ponts.
- Routes en **diagonale** (touche tout : grille, liens, portes, trajets, virages, rendu ; à étudier avant).
- Nouvelle **zone de commerce double** quand la carte a assez dézoomé et qu'il y a la place : grand parking, deux emplacements de magasins (deux commerces différents, le second apparaît plus tard) et deux accès.
- **Pause active** : en pause, on peut dessiner ou effacer des routes.

**Retour visuel**
- Icône qui apparaît sur le magasin quand une voiture doit y aller (disparaît quand elle est garée), puis sur la voiture à son départ (disparaît quand elle part) ; apparition et disparition avec un petit rebond.
- Plus de **relief** pour les magasins ; **plus de variété de formes** (carré, rond, hexagone…) ; graphismes plus fins et magasins qui occupent plus de place.
- Contour des routes **plus clair** que celui des bâtiments.

**Plateformes**
- Le téléphone **passe à l'horizontale** pour jouer ; contrôles adaptés au **PC** (souris, clavier, molette).

**Lot A fait (v154)** : les 3 cartes sont fixes ; bouton **Carte aléatoire** (nouveau village à chaque partie, record gardé dans `allees.alea`, la carte du jour reste la carte aléatoire du jour) ; une maison a **un besoin visible dès son arrivée**, des maisons à 2 besoins (un peu plus grandes) dès la semaine 2, 3 besoins rarement dès la semaine 5 ; la **pause** laisse la carte libre (tracer, effacer, changer d'outil ; le bouton pause bascule) ; une **bulle à l'icône du type** apparaît avec un rebond sur le magasin quand une voiture y va (disparaît quand elle est garée), puis sur la voiture qui repart.

**Maquette du lot C et du lot B** (29/11, [artefact](https://claude.ai/artifact/5NC4wJz7JGmfbYgmyyKcrQ), fichier `maquettes/allees-visuel.html`) : trois directions en paysage, A « Volumes », B « Plan fin », C « Maquette » (trois quarts), avec diagonales, feu, rond-point, autoroute, zone double, bulles ; en attente du choix de l'utilisateur.

**Décisions du 29/11 (soir)** : direction visuelle **A « Volumes »** choisie (le rendu des bâtiments sera refait dans ce sens). **Autoroute** : ce n'est pas une route de la grille mais une liaison libre entre **deux routes** (une extrémité par route, 3 à 11 cases), qui **passe au-dessus de tous les bâtiments et routes**, voitures ×2,2 ; limitée comme les ponts (0 au départ, une carte « Une autoroute » dès la semaine 2). Faite en v155 avec les **routes en diagonale** (8 directions, `S.lien` sur 8 bits ; une diagonale ne longe pas un bâtiment et ne croise pas une autre diagonale sans carrefour ; coût √2). **Rendu A fait en v156** : commerces en volumes (carré pour livres et soins, rond pour pain et café, hexagone pour fleurs et marché, 13 px d'épaisseur, ombre longue qui ne tombe que sur leur terrain), terrain plus grand (`DEMI_C` 0,75, places de parking recalées), contour des routes plus clair que celui des bâtiments (`TH.edge` clair, `TH.bld` foncé). **Feux et ronds-points faits en v158** : outil « Équipement » (on retouche l'outil pour passer de feu à rond-point), posés sur un croisement (3 routes ou plus), quantité limitée (1 + 1 offerts au début de la semaine 2, cartes « 2 feux » et « 2 ronds-points » ensuite, rendus par la gomme) ; feu : 4 s de vert par axe, orange 0,8 s (on passe encore), 0,6 s de rouge partout, signaux visibles, la voiture s'arrête avant le croisement et ne passe pas au rouge ; rond-point : plus de priorité à droite, on cède à qui est dedans ou arrive avant. **Zone double faite en v159** : dès la semaine 2, quand la carte a dézoomé (aire ouverte ≥ 100 cases) et qu'une place de 2 × 1 cases avec ses deux portes existe, le « nouveau commerce » du jour est une zone : un grand terrain à 4 places de parking, un premier commerce (le plus demandé) et l'emplacement en pointillé du second (le deuxième type le plus demandé), qui arrive 1 à 2 jours après ; une zone au plus, deux dès la semaine 5. Reste :  puis rendu A, paysage, PC.

**À noter** : les points visuels (relief, formes, contours, paysage) demandent une **maquette avant** (règle du projet) ; les diagonales, les cartes fixes/aléatoires et les besoins touchent le cœur du jeu et se font avant le reste.

**Paysage et PC faits en v160** : en paysage (largeur > 1,15 × hauteur), outils en colonne à gauche (sans libellés), carte sur toute la hauteur, menu en deux colonnes, fiche d'une maison à droite ; sur téléphone en portrait, une invite « Tourne ton téléphone » met la partie en pause (bouton « Jouer en portrait quand même »). PC : clic gauche trace, **clic droit efface**, molette zoome autour du curseur, clic milieu ou espace + glisser déplace, touches **1** route, **2** ou **E** gomme, **3** autoroute, **4** feu, **5** rond-point, **P** ou Échap pause, **V** vitesse, **0** recentre ; case survolée mise en évidence. **Retours du 30/11 (v161)** : places de parking collées au bord → terrain des commerces un peu plus grand (`DEMI_C` 0,8) et places décollées ; en paysage la carte entière était trop petite pour tracer → cases d'au moins 38 px, la carte défile : **deux doigts** pour pincer et déplacer, et le doigt qui trace près du bord de la carte la fait défiler. **Boutons Feu et Rond-point séparés (v162)** : le second toucher qui basculait de l'un à l'autre n'était pas découvrable (retour du 30/11 : « les ronds-points n'apparaissent pas dans la liste »). Pas encore : double toucher pour recentrer (touche 0 sur PC).

**Fin de partie (30/11, v163)** : sur les cartes du jour du 29 et du 30/11 le village se remplit vers la semaine 10 (environ 30 maisons et 22 à 25 commerces sur 308 cases dont 62 d'eau : un bâtiment tous les 2 × 2 cases) et plus rien n'apparaissait. Désormais, quand il n'y a plus de place : une maison existante gagne un besoin (4 au plus, `densifier`, plus grande à l'écran) ; un nouveau commerce agrandit le plus chargé du type (3 places au plus, `agrandirCommerce`) ou reconvertit un commerce inoccupé en double (`reconvertir`) ; sans rien de possible, +10 routes. Idées suivantes : événements (marché, chantier, inondation), besoins à horaires, immeubles.

## Liste du 01/12 triée en lots (à faire dans cet ordre)
**Lot 1, corrections rapides (FAIT le 02/12, v164, à essayer sur le téléphone)** : pause active (sortir pause / vitesse du menu : boutons à part dans la barre du haut, le panneau de pause ne couvre plus la carte) ; plus de commerce posé sur la case qu'on vient de libérer (gomme, feu, rond-point) ; animation d'apparition plus visible (onde autour du bâtiment qui arrive) ; voitures bien en file à un feu ; les voitures se garent sur la place la plus proche de leur côté droit ; feux : pastille verte ou rouge à côté de la route, plus rien posé sur la chaussée ; autoroute moins couvrante (ombre et largeur réduites, un peu transparente) ; branche d'autoroute proprement raccordée à un rond-point ; voitures dans les ronds-points (anneau plus grand, circulation dans l'anneau).
**Lot 2, demandes ciblées (FAIT le 02/12, v165, à essayer ; pas de garde-fou : un commerce jamais relié coûte, la cible change après chaque échec)** : chaque habitant vise un commerce précis, les pastilles s'accumulent au-dessus du commerce, trop de demandes trop longtemps fait baisser le bonheur ; **un commerce jamais relié doit coûter** (correction du 01/12 : aujourd'hui on peut l'ignorer sans pénalité tant qu'un autre du même type est relié) : comme chaque habitant vise un commerce précis, les demandes pour un commerce non relié s'accumulent au-dessus de lui et font baisser le bonheur, même s'il y en a un autre du même type ailleurs ; répartition équilibrée entre commerces du même type (un fleuriste surchargé pendant que les autres sont vides) ; le joueur ne choisit plus un commerce en fin de semaine mais **un lot d'équipements parmi deux** (les commerces arrivent seuls).
**Lot 3, maquette de rendu (maquette faite le 02/12 : maquettes/allees-rendu-lot3.html, artefact https://claude.ai/artifact/RUHPZ8WivocFL2ekeGEtDz, directions A « quartier doux » et B « carte nette » ; **A choisie le 02/12** ; faits en v166 : routes en courbes, rond-point fondu avec ses branches, voitures carrées, marqueurs ; parking en épi, commerces plus petits et arbres vont avec le lot 4)** : routes plus organiques (carrefours arrondis), véhicules plus carrés (pare-brise et lunette arrière), pastilles en marqueur GPS, parkings en épi, magasins plus petits, zones d'arbres qui disparaissent sous les routes, onde d'apparition. À valider par l'utilisateur.
**Lot 4, géométrie et cartes (gros, risqué, modèle Opus, après la maquette du lot 3)** : carte horizontale qui part de 14 × 8 et grandit jusqu'à environ 37 × 21 en 30 à 35 minutes ; magasins de base de 3 × 2 cases (bâtiment 2 × 2 et parking 2 × 1 en épi) sans déborder, maisons sur une case, rond-point sur une case qui déborde sur les voisines ; refaire les trois cartes fixes, la première avec une petite rivière d'une case qui apparaît après plusieurs agrandissements ; adapter l'espacement, les portes, la caméra et le paysage.
Le lot 4 change le cœur du plateau : il se fait en dernier, quand le reste est validé sur le téléphone.

## Reste à faire
0. Régler les embouteillages après essai sur le téléphone (vitesse, nombre de places, longueur de la file, seuils des couleurs).
1. **Classements** (`ludo-scores.js`) : semaines tenues par carte et carte du jour ; Supabase est injoignable d'ici, tester avec `outils/faux-classements.js` puis sur le téléphone.
2. Équilibrage sur le téléphone (rythme des maisons, patience, premiers jours).
3. Rond-points, sens uniques, feux (boutons de la maquette) ; heures des besoins (pain le matin, café l'après-midi).
4. Sons, sauvegarde d'une partie en cours, tuto guidé plus poussé.
5. Artefact (accord à demander), crédits (aucune ressource externe sauf la police Outfit déjà créditée).

## Étapes
1. ✅ Maquettes validées, nom et règles choisis (28/11).
2. ✅ Prototype jouable (28/11).
3. Essais sur le téléphone, retours, équilibrage.
4. Classements, rond-points et sens uniques, sons.
