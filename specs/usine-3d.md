# Usine 3D (nom à trouver) : cahier des charges

Jeu d'usine en 3D pour PC, en parallèle d'Orbital Corp : mêmes recettes, modèles de **Kenney** (CC0), Three.js. Historique des maquettes 1 à 9 : `IDEES.md`. Modèles et vitrine : `maquettes/usine-3d-10.html` ([artefact](https://claude.ai/artifact/FPWhi5HmGo3MHktHKvE7Mx)). **Maquette en cours : la 11**, le palier 1 jouable, `maquettes/usine-3d-11.html` ([artefact](https://claude.ai/artifact/XAePkCUFxDcHqH2pAnnGXp)).

## Maquette 11 (22/12, à juger)
- Fichiers dans `maquettes/usine-3d/` : `batiments.js` (modèles, partagé avec la 10), `moteur11.js` (rendu, île, tapis, bras, courant, chantiers, drones), `demo11.js` (partie automatique), `partie11.js` (coûts, recherche, port, ascenseur, objectifs, sauvegarde, menus). Scripts classiques, même portée globale : deux fonctions du même nom s'écrasent.
- Île de 210 × 140 cases (deux fois la surface de la 10), vide : un hangar, le chantier de l'ascenseur, l'emplacement du port. Les gisements des paliers suivants sont visibles.
- Départ : 260 plaques, 130 bétons, 90 engrenages. Hangar : 400 places par sorte, stock commun aux hangars.
- Essayé dans cette maquette, à confirmer : drones **sans limite de portée** (16 pièces par voyage) ; tapis, bras et poteaux posés dès que le stock le permet ; gros bâtiments en hologramme bleu qui montent à mesure des livraisons ; plans posés sans matériaux ; priorité à un chantier ; démolition remboursée en entier ; les bras ne consomment pas de courant.
- Courant : poteaux à 12 cases entre eux, 6 cases jusqu'aux machines, un bilan par réseau.
- Recherche : 8 au palier 1 (360 paquets I). « Un drone de plus par hangar » est devenu « Grosses caisses » (le hangar n'a que trois aires d'envol).
- Port : 3 contrats (Sablonne, chantier naval du Cap, Mines du Sud), chacun donne à choisir une recette alternative ou un bonus. *(Remplacé le 23/12 par les plans du port, voir plus bas.)*
- Dix objectifs en messages radio du Contrôle. Fin : les fondations livrées, le premier segment du halo s'allume et la tour sort de terre.
- Quand plusieurs bras vident une machine, ils se servent chacun leur tour. Tapis et marchandises sont dessinés par instances. Une petite usine de 26 bâtiments coûte environ 1 800 appels de dessin, ombres comprises : fluidité à vérifier sur le PC de l'utilisateur.
- **Partie complète jouée par Claude le 22/12** (palier 1 fini en 33 minutes de jeu), défauts corrigés :
  - un bras posé contre un hangar **en sort la pièce choisie** et garde une réserve (0, 50, 100 ou 200, 50 par défaut) ; un hangar ne rend que ce qui est entré chez lui, pour que deux hangars ne remplacent pas les tapis ;
  - plaques à 15 / min au lieu de 10 (laminées : 20) ;
  - la recette se choisit pendant le chantier ; bandeau du haut sur une ligne dès 1024 px ; dalle de l'ascenseur moins blanche.
- **« Regarder une partie »** (objectif de départ et Aide) : `demo11.js` rejoue le palier 1 avec les vrais outils, en 3 min 15 (29 minutes de jeu). La partie du joueur n'est pas touchée. Sert aussi de test : `JOURNAL_DEMO` note tout ce qui n'a pas pu être posé.
- **Confort, lot 1 (22/12, demandé par l'utilisateur)** :
  - un tapis tracé à travers d'autres **passe par-dessus tout seul** (pont de 3 à 8 cases, sans recherche, retiré du menu) ; finir sur un tapis le rejoint ; tracer le long le détourne ;
  - tracé d'une machine à l'autre (ou d'un tapis à une machine), il **pose ses bras** ; Maj maintenue : sans bras ; une foreuse part toujours de sa flèche ;
  - les deux coudes sont essayés, l'aperçu montre prix, pont et bras, et la case qui bloque en rouge avec la raison ; un tracé impossible ne pose rien ;
  - poteaux en ligne en glissant ; Ctrl+Z / Ctrl+Y et bouton Annuler (60 gestes, comparaison de l'usine avant et après chaque geste) ;
  - la recherche « Ponts et stockage » devient « Aires de stockage ».

**Retours de partie du 22/12 : reprise d'Orbital Corp** (à juger)
- Interface d'Orbital Corp dans `interface11.js` : bandeau noir (phase, recherche, courant, drones, chantiers, port, vues, vitesses, menu Échap), pièces au-dessus de leur catégorie, une touche par pièce, favoris et recherche (Ctrl F), mini-carte, panneau des hangars avec courbes. Vues débits (F), énergie (N), bilan par minute (B), recettes (J), noms (L, cachés par défaut).
- Débits (précisés le 22/12 au soir) : « Produit 14 / min, sur 15 possibles », « Il lui faut 22,5 / min », « Il en arrive 20 / min » ; « Produira » et « Il lui faudra » pendant le chantier. Pas de fiche au survol pour la machine sélectionnée, annonces au-dessus du menu du bas, tuiles sur une seule ligne dès 1280 px.
- Débits partout sous la forme « réel sur possible, par minute » : fiche au survol, inspecteur (avec ce qui manque), étiquettes de la vue F, bilan.
- Tapis : séparateur et fusionneur posés sur un tapis ou un virage prennent le bon sens ; un tapis tiré du flanc d'une ligne en marche y pose un séparateur ; R pivote aussi ce qui est posé ; une aire de stockage se pose sur une ligne droite et s'y branche avec deux bras. Débits mesurés : tapis 217 / min, séparateur 200 à 217 en tout, bras 45 puis 65 et 90 avec la recherche « Bras rapides » I et II.
- Séparateur : une pièce promise à une sortie lente retenait toutes les suivantes. Les sorties presque pleines sont maintenant sautées.
- Courant : un réseau = poteau à poteau (12 cases), poteau à machine (6 cases), sources collées entre elles ou à une machine (une case d'écart au plus). Le bandeau additionnait des réseaux séparés, d'où « 127 / 306 » avec des machines éteintes : il passe au rouge dès qu'un réseau manque.
- Île agrandie de 210 × 140 à 340 × 220 cases sans déplacer l'existant (les parties gardées restent valables), 15 gisements de plus, baie abritée ; l'îlot des terres rares part au large. Le navire sort par la baie, jamais sur la terre.
- Tractopelle retirée : elle n'avait aucun rôle et se coinçait. Grille du sol carrée (elle était étirée). Câbles accrochés aux isolateurs. Lingots en pile, plaques en tôles bleutées, paquets lumineux, aire de stockage qui montre son contenu.

- **Palier 2, lot A** (23/12, même maquette, même partie ; `palier2.js` = contenu, `eau11.js` = eau et vapeur) : s'ouvre quand les fondations sont livrées (les anciennes sauvegardes passent seules en phase 2).
  - Matières : cuivre, sable, lingots de cuivre, verre, fil, circuits, aimants, moteurs, paquets II. La fonderie choisit sa recette (fer, cuivre, verre), l'assembleuse II (6 × 6, 6 kW) fait les pièces à deux ingrédients.
  - Recettes : 1 cuivre → 1 lingot (4 s) ; 2 sables → 1 verre (4 s) ; 1 lingot de cuivre → 2 fils (4 s) ; 1 plaque + 3 fils → 1 circuit (4 s, 5 avant) ; 1 lingot de fer + 2 fils → 1 aimant (4 s) ; 1 circuit + 1 aimant → 1 paquet II (4 s) ; 2 engrenages + 1 aimant → 1 moteur (8 s).
  - Recherches (I / II) : cuivre 20, verre 20, assembleuse II 30 (30, 30 et 40 avant la Sonde), moteurs 20 / 30, eau et vapeur 40 / 50, tapis rapides 20 / 40 (tous les tapis : 210 → 300 / min), foreuses à percussion 20 / 40 (× 1,5). Le laboratoire prend seul la sorte de paquet qui manque.
  - Eau : pompe au bord de l'eau (120 / min, 2 kW), conduites d'une bride à l'autre, tracées en glissant, qui passent sous les obstacles (11 cases au plus) ; un tapis tracé en travers fait un pont. Centrale à vapeur : 60 kW, 6 charbons et 60 eaux / min à pleine charge, consommation à la mesure du courant demandé (un dixième au repos).
  - Contrats : hôpital (60 circuits), phares (120 verres), dirigeables (40 moteurs). Six objectifs. Phase 2 « Ancrage » : 300 circuits, 200 aimants, 300 verres, 100 moteurs.
  - Batteries laissées de côté : le vent et le soleil sont constants, elles ne serviraient à rien. Quantités à régler après une vraie partie. **Partie complète jouée et filmée le 23/12** (`demo11.js` joue les deux paliers avec les vrais outils et le vrai stock) : palier 1 en 30 min de jeu, palier 2 en 64 min (40 visées). Freins constatés : les paquets I (100 à étudier avant l'assembleuse II, un seul laboratoire : 18 min), puis le fer (45 lingots / min pour deux lignes d'aimants et deux de circuits). Corrigés : l'ascenseur rend au hangar les pièces dont il n'a plus besoin (sinon ses lignes restent bouchées au changement de phase), sa fiche suit la phase en cours. Les deux pièges trouvés (tapis qui se verse dans un autre, bras qui vide le hangar sous un chantier) sont réglés avec la Sonde. Lot B : meilleurs satellites faits (« La constellation »), tours logistiques faites.
- **Retours de la partie du 23/12** (l'utilisateur a fini le palier 1 en 55 min) :
  - **Recettes simples au début** (sa demande) : tout le palier 1 prend 15 et rend 15 par minute. 1 foreuse → 2 fonderies (ou 2 cimenteries) → 1 assembleuse chacune ; 1 paquet I = 1 engrenage ; laboratoire à 15 paquets / min (10 avant). Au palier 2, cela se corse : 3 assembleuses à fil pour 2 à circuits, 1 à engrenages par assembleuse à moteurs, 1 foreuse de sable par fonderie. Recettes du port : 2 → 3 au lieu de 2 → 2.
  - Partie automatique rejouée : palier 1 en 24 min (29 avant), assembleuse II 7 min après les fondations (16 avant), palier 2 en 42 min (55 avant), 66 min en tout.
  - **Bras** (`signes11.js`) : case bleue PREND, case orange POSE, flèche, et la fiche nomme ce qu'il y a de chaque côté ; elle prévient quand le bras est à l'envers.
  - **Tapis** : aperçu à plat sur le sol (il était dessiné à 0,43 de haut, la perspective le décalait) et quadrillage refait en sol peint ; **R pendant le tracé** passe le virage de l'autre côté et le garde jusqu'à la pose.
  - **Maj + clic** ajoute à la sélection ou retire. **Recherche en arbre** (`recherche11.js`) ; « Grosses caisses » vient après « Drones rapides ». Barres de défilement au style du jeu.
  - **F9** (`mesure11.js`) : images par seconde, simulation, envoi du dessin, nombre de dessins, carte. Sur l'usine complète (124 bâtiments, 773 tapis), le calcul ne coûte que 3 ms : ce sont les dessins (6 000 par image, dont plus de la moitié pour les ombres). Ombres refaites une image sur trois : 3 800 en moyenne. Pistes si F9 montre encore des lenteurs chez l'utilisateur : fondre les pièces fixes des assembleuses (65 par machine) et des bras (9).
  - **Décidé ensuite** : on garde les bras, avec en plus le **bras tiré à la souris** (`planBrasTire` dans `signes11.js`) : on glisse de ce qu'il prend vers l'endroit où il pose, il se met entre les deux dans le bon sens ; le clic avec R reste. Un tremblement de moins de 14 px reste un clic. Refus expliqué quand il y a plus d'une case à franchir. La ressource de recherche s'appelle **« Fiole de données »** (I à VI) ; dans le code et les sauvegardes, `paquet1`, `paquet2` ne changent pas. Corrigé : la rangée de bras (Maj + glisser) plantait.
- **La Sonde, premier satellite** (23/12, `ciel11.js` ; règles acceptées par l'utilisateur, avancé pour que l'idée la plus personnelle du jeu arrive tôt) : dès les fondations livrées, menu **Projets** : pas de tir (8 × 8 ; 60 bétons, 40 plaques, 20 engrenages). Fusée : 40 plaques, 20 engrenages, 20 charbons, versés par bras ; elle se monte étage par étage. **Un seul satellite en l'air**, 15 min, puis étoile filante ; on peut prévoir le suivant, qui part quand le ciel est libre. Rien ne s'arrête sans satellite.
  - Effets **au rendement et non à la vitesse** (la partie d'essai a montré qu'un laboratoire ou des foreuses plus rapides ne servent à rien quand les paquets ou les fonderies manquent) : Météo = éoliennes et champs solaires +25 % ; Relevé = fonderies +25 % de lingots et de verre pour le même minerai ; Relais = chaque paquet compte pour 1,5.
  - Avec : un tapis qui se verse dans un autre l'annonce pendant le tracé et prévient s'il va mélanger deux pièces ; un séparateur posé tout seul est signalé ; un bras de hangar laisse aux chantiers ce qu'ils attendent ; à partir de la phase 2, l'ascenseur rend au hangar tout ce dont il n'a pas besoin.
  - Partie complète rejouée (sans film) : palier 1 en 29 min, palier 2 en 55 (64 avant) ; assembleuse II trouvée 16 min après les fondations (18 avant). Frein restant : les paquets I, faute d'engrenages (2 par paquet, une seule assembleuse).
  - Leçon : un tapis qui mélange trois pièces et finit sur un seul bras se remplit de la plus abondante ; dans la partie automatique, une ligne par ingrédient.
- **La constellation** (23/12, lot B, première moitié ; `ciel11.js`) : recherche « Constellation » (20 fioles I, 40 fioles II, après les moteurs). Trois satellites en l'air au lieu d'un, un de chaque sorte, leurs effets se cumulent.
  - **Fusée au choix pour chaque pas de tir** : légère (la Sonde : 40 plaques, 20 engrenages, 20 charbons, 15 min, une seule à la fois) ou lourde (en plus 20 verres, 10 circuits, 5 moteurs, 20 min ; modèle à ailerons, Kenney Space Kit). Changer de fusée rend au hangar les pièces devenues inutiles.
  - Deux satellites de plus, en fusée lourde seulement : **Horloge** (assembleuses II, +25 % de pièces pour autant d'ingrédients) et **Veille solaire** (toutes les machines demandent 20 % de courant en moins).
  - **Relancer toujours** : réglé par satellite, trois au plus ; la fusée suivante part dès que le satellite retombe.
  - Mesuré sur l'usine de fin de palier 2, l'ascenseur servi : un seul pas de tir tient trois satellites (trois fusées toutes les 20 min, soit 3 verres, 1,5 circuit et 0,75 moteur par minute).
  - À savoir : six pièces à apporter. Collé au hangar, le pas de tir se remplit par des bras sans réglage ; loin, il faut une ligne par pièce, et il ne reste souvent plus 8 × 8 cases libres près du hangar d'une usine déjà bâtie. C'est un bon usage pour les tours logistiques, reste du lot B.
  - Sauvegardes : `P.sat={vols,file,auto,lances,max}` ; l'ancienne forme (`type`, `reste`, `choix`) est convertie au chargement par `majSatellite`.
- **Retours de la partie du 23/12, soir** (faits) :
  - L'ascenseur ne prend plus que les pièces de sa phase. Avant, il avalait tout et le rendait au hangar, sans limite de place. Ce qui reste sur ses tapis au changement de phase se renvoie d'un clic, sur sa fiche (`lignesAsc`, `videLignes` ; remonte les tapis jusqu'au premier séparateur).
  - Recherche : arrêter une recherche retire aussi celles qui en dépendent (`nettoieRech`, aussi au chargement : les parties bloquées se débloquent).
  - Fusée légère : le corps se pose sur le moteur, entre les ailerons (il y avait un trou). « Relancer toujours » dès la Sonde, pour un satellite.
  - **Les plans du port** (idée de l'utilisateur, fait le 23/12, `usine-3d/port11.js`) : le laboratoire trouve les nouvelles pièces et les nouveaux bâtiments, **le port les améliore**. Chaque contrat rempli donne 1 ou 2 **plans**, à échanger contre l'amélioration de son choix ; rien n'est perdu, ce qu'on ne prend pas reste au catalogue.
    - 10 contrats, tous finis (4 au palier 1, 6 au palier 2) = 12 plans, pour 17 améliorations qui en coûtent 18 : on choisit. Les anciennes récompenses au choix (recettes, bonus) sont au catalogue. Certaines améliorations demandent d'abord leur recherche.
    - **Bras longs** : portée de 1 ou 2 cases réglée **bras par bras**, d'un côté et de l'autre (fiche, touche I, ou bras tiré à la souris, qui choisit seul) ; il passe par-dessus un tapis. Les bras déjà posés ne changent pas. Sauvegarde : 8e champ de `A` (`codePortee` : 11, 21, 12, 22).
    - **Satellites** : un seul au départ, puis 2 (1 plan), puis 3 (2 plans). La recherche « Constellation » devient **« Fusée lourde »** : 20 minutes et deux sortes de plus. L'objectif demande une fusée lourde, plus deux satellites : le port reste facultatif.
    - Bras allégés et tapis allégés : moitié prix.
    - Anciennes parties (`majPort`) : une récompense en attente devient un plan ; qui avait trouvé « Constellation » garde ses trois satellites.
- **Tours logistiques** (fait le 23/12, `usine-3d/tours11.js`, fin du lot B) : recherche au palier 2 après l'assembleuse II (20 fioles I, 40 fioles II) ; 5 × 5 cases, 3 kW, 30 plaques, 20 bétons, 10 circuits.
  - Une tour garde 6 sortes de pièces, 100 de chaque. On ne règle que **ce qu'elle demande** (icônes sur sa fiche, ou « Pour la fusée », « Pour l'ascenseur ») ; ce qu'un bras y verse sans demande est **offert** aux autres.
  - Ses 2 cargos vont chercher 20 pièces par voyage, dans la tour qui en offre le plus, à 13 cases par seconde : environ 100 pièces / min à 54 cases, contre 90 pour un bras à servomoteurs. Amélioration du port « Grands conteneurs » : 40 par voyage (18 améliorations, 19 plans pour tout prendre, 12 gagnés).
  - Un bras **sans réglage**, du hangar à une tour, n'apporte que ce que les autres tours demandent, la pièce la plus rare d'abord. D'une tour à une machine, il prend ce qu'elle accepte ; d'une tour à un tapis, il faut choisir la pièce s'il y en a plusieurs. Deux tours et trois bras remplissent ainsi un pas de tir lointain.
  - Sauvegarde : champ `w` d'un bâtiment (ses demandes) ; ce qui est en vol est compté arrivé. Dans `releve()` et `structure()`, ces demandes sont `dm` (`w` y est la largeur).
  - La portée des bras longs passe sur la touche **I** : Y servait déjà à la conduite d'eau. Déplacer un pas de tir ne rend plus ses pièces en double.
- **Confort, lot 2** (fini le 22/12) : débits et freins sur la fiche, alerte de courant avant la pose, mini-carte, et **copie de groupe** (`groupe11.js`). Ordre voulu par l'utilisateur : sélectionner d'abord (Maj + glisser, sans outil), puis Ctrl C, Ctrl X ou Suppr ; R tourne la copie, un clic la pose, Ctrl V la reprend. Pose refusée si une case est prise (rouge) ; une foreuse sans gisement est laissée de côté (orange) ; une pièce déjà en place n'est pas recomptée. Un déplacement est gratuit, garde le contenu et s'annule. Reste pour le palier 2 : amélioration sur place.
- **Confort, lot 3** (22/12, `confort11.js`) : Maj + glisser avec un bâtiment (ou un bras) en main pose une **rangée**, molette = écart gardé par bâtiment, places impossibles sautées ; **K** copie la recette d'une machine (ou le réglage d'un bras du hangar) et chaque clic la colle ; **O** ou le triangle du bandeau va de machine arrêtée en machine arrêtée (depuis 10 s ; rouge = vraie panne, orange = seulement des sorties pleines) ; recette réglable pour tout un groupe encadré.
- **Plans** (22/12, `plans11.js`, idée de l'utilisateur) : dernière recherche du palier 1 (60 paquets I, après « Le port »). Encadrer, « Garder en plan », nommer ; U ouvre la bibliothèque (vue de dessus, prix, courant, Poser, Supprimer). 40 plans au plus, gardés à part de la partie (`usine11.plans`), donc réutilisables dans une nouvelle partie une fois la recherche refaite.
- Manque : petit bac sur tapis, sons.

## Décidé avec l'utilisateur
- **Pas de calculateur de production** (27/12) : équilibrer soi-même est le plaisir du jeu ; une fois trouvé, copier / coller et plans évitent de le refaire. Ne pas donner la réponse toute faite.
- **Pas de gisements riches au loin** (27/12) : la production monte par les améliorations des foreuses et des tapis.
- **Bateaux et vie autour de l'île** (27/12) : bonne idée. [Maquette des îles voisines](https://claude.ai/artifact/L6z84muuijeqetFbfXaEgM) (`maquettes/usine-3d-iles.html`, `iles11.js` prêt à entrer dans le jeu, `iles-page.js` pour les boutons de la maquette), **à juger**. Quatre îles au nord, mortes au départ, du décor seulement. Fondations : phare et barques ; Ancrage : village, voiliers, cargos ; Tour : ville, quai, paquebot, dirigeable. Contrats : moulins, faisceau du phare, dirigeable, pont. Phare de KayKit (`phare-kaykit.js`, Mixed Bag 2) essayé à la demande de l'utilisateur, avec un bouton pour comparer au premier. **Dans le jeu depuis le 28/12**, à juger en jouant : `iles-jeu.js` fait suivre la partie (étape = phases livrées, contrats = `P.port.faits`, rien de plus dans la sauvegarde). Le réveil attend que la fenêtre de phase ou du port soit fermée, et « Voir les îles » / « Aller voir » y emmène la caméra (jamais d'elle-même). Menu Essais : l'étape suit la phase de l'usine choisie, « Finir la phase » et les recherches des paliers ; quatre boutons remplissent ou annulent les contrats. Phare de KayKit gardé, le premier retiré. Paquebot retiré le 28/12 (demande de l'utilisateur).
- **Haut de l'ascenseur** (28/12, « vraiment trop simple ») : [maquette](https://claude.ai/artifact/QE38xwv5XFjrp33ENktBcJ) (`maquettes/usine-3d-tour.html`, `tetes11.js`), première série (gare ronde, anneaux, chantier) **refusée** : l'utilisateur voit « une espèce de station spatiale avec un anneau ». Deuxième série au même lien : 1 en modules (seize modules façon ISS, panneaux solaires, vaisseaux à quai), 2 lisse (anneau habité avec jardins, coupole). L'anneau tourne, deux cabines montent et descendent le long du mât, une navette fait le tour. **2, la lisse, choisie et mise dans le jeu** le 28/12 (`modeleTete` appelle `TETES.lisse`) : elle descend du ciel à la fin de la phase 3 ; bouton « Voir la station » dans la fenêtre de fin et dans celle de l'ascenseur (la caméra monte, redescend au sol dès qu'on se déplace) ; effacée quand elle passe entre la caméra et l'usine vue de près ; recherche renommée « Station de l'ascenseur ». À revoir avec l'orbite : la phase 6 s'appelle aussi « Station ». Corrigé dans le jeu : à l'ouverture d'une partie, le milieu de la tour se rebâtissait pendant que le haut flottait. À cadrage égal : 5 % de dessins en plus sur l'usine, 22 % en vue lointaine (1 111 → 1 356), triangles presque inchangés.
- 3D, modèles de Kenney (direction validée le 21/12) ; sol en béton sous les bâtiments ; pas de personnage ; lumière neutre de milieu d'après-midi.
- **Assembler plusieurs modèles** quand un seul ne suffit pas (22/12 : hangar, port, ascenseur, foreuse, tour logistique, drones).
- **Une animation informe** : elle suit la production, ralentit quand le courant faiblit, s'arrête quand la machine est bloquée. Pas de tremblement.
- Drone à hélices assemblé : « très bien » (22/12). Train et route retirés.
- **Deux étages, sol et orbite** : retenu le 22/12 ; en orbite, une **station où l'on bâtit** soi-même (pas un écran de gestion). Détails à définir ensemble (propositions ci-dessous).
- **Les aires et les bacs de stockage restent des tampons** sur les lignes de production (22/12) : leur contenu n'est jamais mis en commun ni pris par les chantiers. Il manque encore un petit bac à poser sur un tapis.
- Repères jaunes aux coins des dalles, comme dans Orbital Corp ; peu ou pas d'entonnoirs.
- Le croisement de tapis est remplacé par un **pont de tapis** (3 à 8 cases). Retirés : barques de pêche, drones d'entretien et de transport.
- Gardés tels quels : hangar, tour logistique, éolienne, champ solaire, poteau, ascenseur (à améliorer plus tard), drone de construction, cargo, bouée, forêt, plage.
- Ordre (revu le 22/12) : 1. les trois premiers paliers au sol, avec hangars, construction, port et menus au niveau d'Orbital Corp ; 2. l'orbite ensuite.
- **Le port sert à valider des contrats** qui débloquent des bonus, comme dans Orbital Corp (22/12).
- **L'arbre de technologie part de celui d'Orbital Corp** (22/12).
- **Des vaisseaux-cargos entre l'orbite et le sol** (22/12), à un moment de la partie, en plus de l'ascenseur et plus lents que lui.
- **L'île de la maquette sera trop petite** : l'agrandir, et pourquoi pas plusieurs îles (22/12).
- **Modèles : tout ce qui touche doit tenir** (22/12) : un tuyau part d'une bride et arrive à une bride, un poteau soutient quelque chose, pas de turbine à l'air libre sous un tuyau, pas de petite cabane posée à côté. Remorqueur retiré.
- Validés dans la vitrine le 22/12 : bras, fusionneur, séparateur, tour logistique, four à arc, fabricateur (sauf son petit bâtiment), éolienne, centrale à bois, champ solaire, batteries, fusion, pylône, conduite, ascenseur, drone de construction, cargo du port, tous les gisements, forêt, falaises, plage.
- **Énergie : quatre étages** (validé le 22/12), sans centrale au charbon ni centrale à bois ; la géothermie n'est qu'un bonus d'île volcanique.

| Étage | Sources | Palier | Ce que ça change |
|---|---|---|---|
| 1 | éolienne, puis champ solaire et batteries | 1 | rien à alimenter, mais il faut de la place |
| 2 | centrale à vapeur (charbon + eau) | 2 | première énergie qu'on ravitaille |
| 3 | fission (uranium + eau) | 5 | combustible à enrichir |
| 4 | fusion | 6 | fin de partie |

- **Des pièces faites en orbite seront exigées par la recherche** (22/12), une fois la station ouverte.
- **D'abord les paliers 1 à 3 au sol** (22/12) : rien de l'orbite n'est conçu avant qu'ils soient bien en place.
- **Stock partagé entre les hangars seulement** (22/12) : ce qui entre dans un hangar sert à construire partout ; les aires et bacs des lignes de production n'en font jamais partie.
- **Scénario : « Rallumer le ciel »** (22/12, point de départ) : une civilisation remet son réseau en marche après un cataclysme. Une tempête solaire a grillé les satellites ; l'île sur l'équateur les relance, les clients du port sont ceux qui en ont besoin, l'ascenseur est la solution durable. Ni ennemis ni défaite ; histoire par courts messages radio (proposé).
- Défense mise de côté pour se concentrer sur l'usine.
- **La portée du hangar limite trop** et rend les choses moins amusantes (22/12, constat fait sur Orbital Corp, rayon de 64 cases).

## À juger (22/12, troisième lot)
- Tapis : une marchandise qui changeait de case avançait deux fois dans la même image (les petits à-coups) ; corrigé et mesuré. Les marchandises tournent dans les virages et se penchent sur le pont ; plus de barres qui dépassent de la bande.
- Refaits : foret, mine d'uranium (treuil à l'air libre), cimenterie, assembleuse I (quatre robots de couleur sur une ligne à rouleaux, sans bâtiment), aciérie, pompe, géothermie. Repris : puits, terres rares, fonderie, assembleuse II, laboratoire, raffinerie, enrichisseur, charbon, vapeur, fission, fabricateur (trois bobines de matière à la place du petit bâtiment), aire de stockage, foreuse (arche dans le bon sens), hangar (aires d'atterrissage), poteau à un seul mât, port sans marques blanches, cargo des tours dessiné d'après celui d'Orbital Corp.
- Groupe turbo-alternateur **fermé**, commun aux centrales à vapeur, géothermique et à fission.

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
- Proposé le 22/12, à confirmer : tapis, bras et poteaux posés presque tout de suite, gros bâtiments montés par étapes ; plans posés d'avance, avec priorités ; démolition remboursée en entier.
- **Où partent les ressources** : ascenseur, recherche, construction, contrats du port (qui ont une fin), combustible. Contrats et recherches **sans fin** : écartés le 22/12, « très artificiel ».
- **Le besoin permanent** (piste de l'utilisateur, 22/12) : comme l'essaim de *Dyson Sphere Program*, des ressources qui se combinent en un objet qu'on lance, qui sert, et qui a une durée de vie.
- Va avec le scénario choisi, réglages à trancher : une **constellation de satellites** lancés par fusée depuis l'île (palier 2). Chaque sorte améliore l'usine tant qu'elle est là-haut, vit environ 20 min puis retombe en étoile filante. Exemple : 10 verres + 5 circuits + 2 moteurs par satellite ; en garder 30 = 1,5 par minute, soit 15 verres, 7,5 circuits et 3 moteurs par minute. Sans relance, l'usine perd ses bonus mais ne s'arrête pas.
- Véhicules : un seul, l'engin de terrassement qui prépare la dalle des grands bâtiments ; camionnette retirée.

**Les paliers 1 à 3 au sol** (proposition du 22/12, à partir d'Orbital Corp ; quantités à régler en jouant)

| | 1. Fondations | 2. Ancrage | 3. Tour |
|---|---|---|---|
| Matières nouvelles | fer, calcaire, charbon | cuivre, sable, eau | (charbon pour l'acier) |
| Pièces nouvelles | plaque, engrenage, béton | fil, verre, circuit, aimant, moteur | acier, poutre, silicium, semi-conducteur |
| Machines nouvelles | foreuse, fonderie, assembleuse I, cimenterie, laboratoire | assembleuse II | aciérie, four à arc |
| Énergie | éoliennes, champ solaire | vapeur, batteries | plus de centrales à vapeur |
| Fiole de données (ex-paquet de recherche) | I : 1 engrenage | II : 1 circuit + 1 aimant | III : 1 semi-conducteur + 1 poutre |
| L'ascenseur demande | 400 bétons, 200 plaques, 100 engrenages | 300 circuits, 200 aimants, 300 verres, 100 moteurs | 300 poutres, 150 semi-conducteurs, 100 moteurs (24/12, moitié moins qu'au départ) |
| Usine de référence | 4 foreuses, 4 fonderies, 4 assembleuses, 2 cimenteries | 6 foreuses, 9 fonderies, 13 assembleuses | 8 foreuses, 9 fonderies, 13 assembleuses, 4 aciéries, 1 four à arc |
| À pleine marche | 25 min | 40 min | 50 min |
| Courant (sans les bras ni les laboratoires) | ≈ 52 kW (11 éoliennes de 5 kW, ou du solaire) | ≈ 118 kW (2 centrales à vapeur) | ≈ 176 kW (3 centrales) |

Recherches (paquets I / II / III) :
- **Palier 1** (180 / 0 / 0) : ponts et aire de stockage 20, drones rapides 30, un drone de plus par hangar 30, champ solaire 40, le port 60.
- **Palier 2** (200 / 200 / 0) : cuivre 30, verre 30, assembleuse II 40, moteurs 20 / 30, eau et vapeur 40 / 50, batteries 20 / 40, tapis II 20 / 40, tours logistiques 0 / 40.
- **Palier 3** (150 / 150 / 200) : acier et poutres 50 / 50, silicium 50 / 50, pylône haute tension 20 / 20 / 20, foreuse rapide 10 / 10 / 60, hangar II 10 / 10 / 50, tête de l'ascenseur 10 / 10 / 70.

Un palier s'ouvre quand la phase précédente de l'ascenseur est livrée. La station s'ouvrirait donc **à la fin du palier 3**, et les pièces d'orbite seraient exigées **à partir du paquet IV**.

**Après l'orbite** (horizon proposé le 22/12, rien à concevoir maintenant) : la **Lune** comme troisième étage (ni vent, ni eau, ni port ; combustible de fusion, lancement par catapulte), puis un **bouclier contre les tempêtes solaires** qui clôt l'histoire ; le système solaire par **expéditions** qu'on équipe et qu'on lance, sans nouvelle carte à bâtir.

**Paliers 4 à 6** (plus tard) : Câble (pétrole, plastique, fibre de carbone), Grimpeurs (uranium, vaisseaux-cargos), Station (terres rares, supraconducteurs, fusion).

**Port** (dès la recherche « le port », palier 1) : trois contrats au choix, clients à spécialité ; récompense = une recette alternative parmi deux ; plus tard, plans de vaisseau-cargo ou accès à une île.

**Vaisseaux-cargos orbite-sol** : palier 5 ; plus lents, petite soute, mais vont de n'importe quelle île à n'importe quel quai de la station, sans passer par l'ascenseur ; brûlent un carburant issu du pétrole.

**Véhicules et entretien** : recommandé : pas d'entretien qui casse les machines ; un seul véhicule (terrassement). Si on veut un coût : un **atelier d'entretien** consomme des engrenages et donne un bonus de vitesse autour de lui, sans jamais bloquer l'usine quand il est vide.

**Carte** : une île principale environ trois fois plus grande, puis trois îles : sable et cuivre, volcan (géothermie, terres rares), plateforme pétrolière ; reliées par les tours logistiques, ouvertes par la recherche ou un contrat. Pour les paliers 1 à 3, l'île principale agrandie suffit.

**À trancher aussi** : conduites (recommandé : garder, pour l'eau et le pétrole), sable siliceux (recommandé : garder pour le silicium).

**Affichage de l'énergie (23/12, retour de partie : « 75 / 254 kW » en rouge se lisait comme un manque)** : le bandeau écrit « 254 kW fournis · 75 utilisés » (sous 1600 px de large, seulement les kW fournis) ; le rouge et « Manque N kW » ne servent plus qu'à un réseau qui manque vraiment de courant. Une machine sans poteau est signalée à part, en jaune (« 1 non reliée ») : un clic y mène, puis à la suivante. L'infobulle dit aussi la puissance produite par un réseau qui n'alimente rien. Un clic sur l'énergie montre les réseaux (N).

**Palier 3 « Tour » (23/12, `usine-3d/palier3.js`)**, d'après le tableau ci-dessus :
- Pièces : acier (2 lingots de fer + 1 charbon, aciérie, 8 kW), poutre (2 aciers, assembleuse I), silicium (2 sables + 1 charbon, four à arc, 20 kW), semi-conducteur (1 silicium + 2 fils, assembleuse II), **fiole III** (1 semi-conducteur + 1 poutre, assembleuse II, ouverte quand l'acier et le silicium sont trouvés). Toutes à 15 / min par machine.
- Six recherches : l'acier 25 / 25 / 0, le silicium 25 / 25 / 0, haute tension 10 / 10 / 10 (**pylônes** : 30 cases entre eux, 12 jusqu'à un poteau, 6 jusqu'aux machines), grands hangars 10 / 10 / 25 (800 places par sorte et par hangar, 64 pièces par drone), trépans au silicium 10 / 10 / 30 (foreuses à 60 / min), **tête de l'ascenseur** 10 / 10 / 35. L'arbre a deux pages : paliers 1 et 2, palier 3.
- **Phase 3** : 300 poutres, 150 semi-conducteurs, 100 moteurs, **et la recherche de la tête** (les pièces livrées, l'ascenseur l'attend). La tour monte par étages avec les livraisons, la tête se pose à la fin, le troisième segment du halo s'allume.
- Port : 3 contrats (poutres, semi-conducteurs), 2 plans chacun ; 3 améliorations : acier affiné, poutres en treillis, gravure fine. Cinq objectifs radio.
- `P.phase.no` = nombre de phases livrées (0 à 2), `fin3` = tout est livré ; une partie finie au palier 2 (`fin2`) s'ouvre au début du palier 3. `LES_PHASES`, `FIOLES` et `PORTEUR` (portée des câbles) remplacent les cas écrits pour deux paliers.
- La partie automatique joue le palier 3 ; `joueDemo(3)` le joue seul depuis le point d'essai « Début du palier 3 ». Trois points d'essai de plus : premières poutres, fioles violettes, palier 3 terminé.
- **Durée** (24/12, demande de l'utilisateur, qui a mis environ une heure pour le palier 1) : pièces de la phase 3 et recherches divisées par deux, contrats allégés ; le palier 3 passe de 89 à **52 minutes** de jeu dans la partie automatique, qui n'a qu'une assembleuse à poutres et une à fil (paliers 1 et 2 : 24 et 44). `solde()` termine au chargement ce qu'une ancienne partie a déjà payé ou livré en entier.
- Décidé le 24/12 avec l'utilisateur : un tapis qui mélange deux pièces **se bloque** quand le hangar est plein de l'une d'elles (on garde) ; les bras qui sortent des pièces d'un hangar restent, et un hangar ne rend que les pièces entrées chez lui.
- Jonctions de tapis, vérifiées le 24/12 : un tapis **fini** sur un autre s'y raccorde, sans pièce ajoutée ; un tapis **tiré depuis** un tapis en marche y pose un séparateur. Un tapis qui s'arrête face à une ligne voisine se déverse dedans : en repartir ensuite partage donc la ligne en deux (c'était l'erreur de tracé de la partie automatique).
- Panneau d'un bras de hangar : les pièces sont sur deux colonnes, la liste devenait trop longue.

**Qui fait quoi (24/12, retour de l'utilisateur : « du mal à me rendre compte que l'assembleuse II faisait des choses que la I ne pouvait pas »)**, `roles11.js` : une phrase de rôle sur chaque bâtiment (`ROLE`), les pièces fabriquées en icônes sur les cartes du menu Usines, et pour les deux assembleuses un encadré « Pas ici, mais dans l'assembleuse … ». Règle à respecter pour toute nouvelle recette : **assembleuse I = une seule sorte de pièce, assembleuse II = deux pièces différentes**. Un nouveau bâtiment = une ligne dans `ROLE`.

**KayKit (24/12)** : l'utilisateur a acheté *The Complete KayKit* (itch.io, jeu 3722247, CC0) et validé dix marchandises tirées de « Resource Bits » : 4 minerais, lingots de fer et de cuivre, acier, béton, engrenage, silicium (`kaykit11.js`, fabriqué par `outils/usine-kaykit/fabriquer.py`, 98 à 270 triangles chacune ; icônes des menus comprises). Teintes changées pour ne pas confondre les gris : béton clair et chaud, acier bleu, charbon éclairci pour se voir sur le tapis. Le sac de farine ne passe pas pour du sable. Grande usine d'essai : 2 837 marchandises = 481 000 triangles, à juger avec F9. Bois, palettes, caisses et piles de lingots existent aussi (idée : remplir le hangar selon le stock).

**Moins de dessins (26/12, choisi plutôt qu'un passage à Three.js r188)**, `dessins11.js` : avant chaque rendu, les pièces opaques de même forme et de même matière sont dessinées ensemble, toutes machines confondues ; idem pour les secteurs de forêt et les dalles. Les pièces d'origine restent dans la scène (calque 0 retiré, `layers.mask` = 0), donc animations, plans et démolitions ne changent pas. Usine d'essai « Palier 3 terminé », une image avec ses ombres : vue de loin 8 309 → 1 193 dessins, vue normale 5 706 → 855 ; image identique à des liserés d'un pixel près. F9 compte maintenant les dessins des ombres. Détails à connaître :
- deux formes « égales » diffèrent d'arrondis : comparaison à 0,0002 près ; une matière propre à une machine ne reste à part que pendant qu'elle change ;
- une pièce transparente ou à `renderOrder` non nul est dessinée seule, comme avant ; `groupeDessins(false)` dans la console revient à l'ancien dessin, pour comparer ;
- `R.shadowMap.render` est emballé : les ombres prennent toutes les pièces, l'image seulement les visibles.

**Sons (27/12, dans le jeu)** : choisis par l'utilisateur au [banc d'écoute](https://claude.ai/artifact/VUQRPnrPNBH6h6hAPrnsWV) (`maquettes/usine-3d-sons.html`). `sons11.js` enveloppe les fonctions du jeu, qui ne sait rien des sons ; les enregistrements sont dans `sons-donnees.js` (155 Ko, fabriqué par `outils/usine-sons/fabriquer.py`).
- **Avec un son** : clic de menu (click_002), tapis à chaque case (click_004), refus (error_006), courant qui manque (moteur qui cale), navire qui accoste (corne), recherche terminée (question_003), objectif (confirmation_002), décollage (fusee_1), phase livrée (montée puis accord).
- **Sans son, exprès** : poser un plan, bâtiment terminé, démolir, première mise en route. Tout n'a pas besoin d'un son.
- **En continu** : machines (b_machine11, selon le zoom et le nombre de machines en marche autour de la vue, muet en pause), mer et vent (surtout de loin), musique en notes feutrées.
- **Règles** : l'alerte de courant attend 3 s de vrai manque (plus de 5 %) puis se tait jusqu'à 30 s de courant revenu ; une recherche qui remplit un objectif ne sonne qu'une fois ; pas d'écho sur les bruitages ; tout se coupe quand l'onglet est caché. Trois volumes dans Paramètres (80, 55, 45 au départ), gardés dans `usine11.opt`.

**Three.js r188 (étudié le 26/12, écarté pour l'instant)** : modules seulement, plus de version réduite fournie, couleurs et lumières à re-régler, aucun gain de vitesse d'office ; WebGPU signalé plus lent avec beaucoup d'objets. À reconsidérer pour l'orbite si un effet le demande.

**Parties d'essai (23/12, demande de l'utilisateur : pouvoir tester un palier sans tout refaire)** : menu Échap, onglet **Essais** (`essais11.js`). Une partie d'essai a **sa propre sauvegarde** (`usine11.essai`, mode gardé dans `sessionStorage` `usine11.mode`) : la vraie partie (`usine11.partie`) n'est jamais écrite pendant ce temps ; un bandeau « Partie d'essai » reste affiché avec le retour.
- **Points de départ** : île vide, puis neuf usines déjà bâties, une par étape (base, recherche et ascenseur, début du palier 2, première fusée, fioles bleues, vapeur, moteurs et ancrage, palier 2 terminé, tours logistiques), ou une **copie de sa propre partie**. Ce sont des sauvegardes de la partie automatique, prises à ses chapitres, compressées dans `points11.js` (60 Ko), fabriqué par **`node outils/usine-essais.js`** (3 min environ) : **à relancer quand la partie automatique, les coûts ou les recettes changent, et à compléter à chaque nouveau palier**.
- **Outils, en essai seulement** : hangars toujours garnis (aux trois quarts, pour que les tapis ne se bouchent pas), construction immédiate et gratuite, courant à volonté, recherches trouvées par palier ou une par une, phase de l'ascenseur finie, fusée remplie, 5 plans du port, satellites qui retombent, 5 minutes passées d'un coup. Les réglages sont dans `P.essai`.
