# La taverne — cahier des charges

**Statut (31/12)** : maquettes validées ; **session 2 faite** dans `taverne/` (démo) : le soir se joue à la première personne. À essayer. Nom provisoire. Artefact (solo) : https://claude.ai/artifact/U4m4JfWF61n14RmHsQ1ep1

## L'idée (de l'utilisateur, 26/12)
Jeu de gestion **multijoueur** : on tient une taverne. On place tables, chaises, chambres… ; on gère la cuisine, avec des ingrédients simples au début puis des recettes un peu plus compliquées ; on débloque des agrandissements, on aménage plus de chambres et la partie restauration ; petit potager pour que la matière première coûte moins cher.

## La maquette (`maquettes/taverne/`)
- **Le matin**, sans chrono : meubles (petite et grande tables, chambre, tonneau à bougies ; glisser pour placer, toucher pour déplacer ou vendre), marché, potager (carottes en 1 jour, tomates en 2), travaux (2e marmite, four à pain, parcelle, salle agrandie).
- **Le soir**, environ 1 min 30 : on touche ce qu'on veut faire, le personnage y va ; jusqu'à 4 gestes à la suite, deux mains. Les clients s'assoient, commandent, s'impatientent, mangent, paient ; on débarrasse. Une partie d'entre eux dort sur place si une chambre est libre (14 po au matin).
- Recettes : cidre ; soupe (carotte) ; ragoût (viande + carotte, jour 2) ; tarte (pâte + tomate, avec le four). Une cuisson = deux portions.
- Objectif d'essai : 4 étoiles et 2 chambres au soir 5.
- « Avec Lise » : un coéquipier simulé, pour sentir le jeu à deux. **Pas de vrai réseau dans la maquette.**
- Styles : **Veillée** (feu et nuit), **Grand jour** (clair, vue presque plate), **Album** (dessin animé à contours).

## Équilibrage (`node outils/taverne/simuler.mjs`)
Ajouter des tables sans renforcer la cuisine fait fuir les clients (22 perdus au 5e soir) ; renforcer d'abord la cuisine rapporte le plus. À deux, environ 40 % de clients servis en plus.

## Décisions de l'utilisateur (27/12)
- Style **Grand jour**. Rythme du soir **au choix du joueur**. **Le jeu à plusieurs avant le contenu.**

## Session 1 (27/12) : le jeu, à plusieurs
- **Tranquille** (clients deux fois plus patients, soirées plus longues, réputation qui baisse peu) ou **Animé**, choisi à la création de la taverne.
- Trois tavernes gardées sur l'appareil, nommées ; seul, avec **Lise** (l'ordinateur ; elle laisse sa place dès qu'un ami arrive), ou jusqu'à **4 joueurs** avec un code ou un lien, à tout moment, même en pleine soirée.
- Bourse, réserves et meubles communs : chacun achète, place, plante. La taverne ouvre (et le lendemain vient) quand **tout le monde est prêt** ; l'hôte peut ne pas attendre.
- Les clients viennent plus vite quand on est plus nombreux. Au bilan, le nombre de clients servis par chacun.
- Réseau : celui de L'atelier en pagaille (liaison directe, sinon relais chiffré ; si l'hôte part, un invité garde la soirée). La taverne reste gardée chez son propriétaire seulement.
- Vérifié ici : trois appareils simulés, en direct et par relais, avec départ de l'hôte. **Pas vérifié : de vrais téléphones, et la fluidité.**

## Retours de l'utilisateur (27/12, 2e série), faits le jour même
- **Bâtiment en colombages de Kenney** (Fantasy Town Kit, recoloré), choisi sur une image comparative contre mes formes et la pierre de KayKit : murs, porte, cheminées ; les marmites sont avancées pour rester visibles.
- **Chambres dessinées** : onglet Chambres ; les cloisons se tracent au doigt sur le bord des cases (3 po, revenir en arrière raccourcit le trait), la porte se perce dans une cloison (10 po), Effacer rembourse tout. Une chambre = pièce fermée + porte + lit + un autre meuble ; une étiquette dit ce qui manque.
- **Cinq niveaux** : points = 0,3 par case + confort des meubles (un deuxième meuble identique compte pour moitié) ; seuils 0, 6, 10, 15, 21 ; la nuit vaut 12, 18, 26, 36 ou 48 po. Dix meubles, de la paillasse à la bibliothèque ; un tapis se glisse sous les autres. Un seul dormeur par chambre.
- **Plan de travail** (un offert, 25 po les suivants) : trois plats ou ingrédients posés, d'un toucher par place. Toucher une main : l'ingrédient retourne en réserve, le plat va sur le plan de travail, ou est jeté s'il est plein. On ne reste donc jamais coincé. Lise s'en sert aussi.
- **Chope de bière** de KayKit à la place de la tasse.
- Les tavernes d'avant (chambre toute faite) sont converties à l'ouverture.

## Menus et réserves (28/12) : direction A choisie, programmée
Demande : « revoir l'UI des menus et mieux indiquer ce qu'il reste en ressources ». Constat : réserves visibles dans le seul onglet Marché, jamais le soir ; cartes coupées sur le côté.
[Maquette 2](https://claude.ai/artifact/43r4qe65eDqfsCcr3spXqk) (`maquettes/taverne-menus.html`, assemblée par `outils/taverne/menus.py`) : **A garde-manger** (bandeau de réserves permanent, onglets à images, deux colonnes), **B dans la salle** (nombre sur chaque caisse, gros boutons, liste qui s'ouvre), **C ardoise** (compté en plats restants). Une cuisson = 2 portions.
**Choix : A** (« Je préfère A »), dans le jeu le jour même :
- bandeau de bois en haut, matin, soir et pause : jaune = une ou deux unités, rouge = vide, grisé = aucun plat du menu n'en a besoin (viande au jour 1) ; pâte et tomates n'apparaissent qu'avec le four ou s'il y en a. La case saute quand le nombre change ; le soir, un message dit ce qui vient de manquer. La barre jaune sous le bandeau = la soirée qui passe.
- panneau du matin : Marché en premier, onglets à images, deux colonnes ; la caméra recule pour garder toute la salle. PC et téléphone couché : panneau à gauche de la salle.
- Leçon : un bandeau opaque sur toute la largeur fait disparaître le bas du canvas dans Chromium (d'où ses coins ronds).

## Maquette à la première personne (29/12), validée : `maquettes/taverne-3d/` ([artefact](https://claude.ai/artifact/8GNxYDgVvom9U9AAtkbdW4))
Retour de l'utilisateur : « pas très fun comme ça », et l'idée de jouer à la première personne avec les commandes de L'atelier en pagaille. Constat partagé : on donne des ordres, on ne joue pas ; les gestes doivent devenir le jeu (« totalement comme ça que j'imaginais la chose »).
- **Une soirée de 3 min 30, seul**, PC et téléphone couché. Le vrai jeu n'a pas bougé.
- **Gestes** : tirer la bière en restant appuyé (mousse parfaite de 78 à 100 %, déborde à 115 % et fait une flaque) ; faire glisser une chope sur le comptoir ou la lancer (force selon la durée, trajectoire annoncée), le client l'attrape s'il l'attendait ; jeter deux ingrédients dans une marmite (deux carottes = soupe, avec une viande = ragoût), 9 s de cuisson, 3 portions, brûlé 40 s après et à racler ; vaisselle sale à jeter dans le baquet.
- **Accidents** : vaisselle cassée, flaques (courir dessus = chute, les mains se vident ; les clients glissent aussi ; on les essuie), client fâché qui devient bagarreur : il renverse, lance des chopes, on l'attrape à mains vides et on le jette par la porte.
- Commandes visibles de loin (bulle et anneau de patience au-dessus des têtes, ramenées au bord de l'écran quand on leur tourne le dos).
- Prévu ensuite si c'est validé : à plusieurs (se lancer les plats), le matin gardé en vue de dessus.
- Technique : `monde.js` (salle, modèles ; la mousse de la chope de KayKit est séparée du modèle pour montrer le niveau), `jeu.js` (physique maison : sphères contre boîtes, sans bibliothèque). Essai : `outils/taverne/essai-3d.cjs`. Artefact : `outils/taverne/artefact-3d.py`.

## Session 2 (29/12) : le vrai jeu à la première personne
Demande : « Refais tout le jeu comme ça », avec des personnages bien assis, un balai, un plateau à débloquer et une autre cheminée.
- **Le matin** reste vu du dessus, avec les menus « garde-manger » ; un bouton **Visiter** permet de marcher dans sa salle. **Le soir** se joue de l'intérieur (souris et clavier, ou deux pouces, téléphone couché). La maquette ci-dessus donne les gestes et les accidents.
- **Salle** agrandie : 13 × 13 cases, 18 avec l'aile. La cuisine et le comptoir (quatre tabourets) sont fixes ; on aménage le reste.
- **Assise** mesurée sur chaque modèle : le bassin est posé sur le tabouret, face à la table ; les jambes et les bras sont animés séparément, on peut donc manger, boire ou râler assis. Le dormeur est couché sur son oreiller.
- **Balai** (KayKit) dans le coin à droite : une tache part en un passage, contre plusieurs secondes à la main. On ne porte rien d'autre avec lui.
- **Plateau** (40 po) : quatre choses au lieu de deux ; une chute fait tout tomber. Autres travaux : cuisine (vaisselle, 35 po), 2e marmite (60), four (105), parcelle (12), aile (150).
- **Cheminée** : KayKit n'en vend pas de toute faite ; elle est montée avec sa niche de pierre, ses piliers et son chaudron. Le four est la même, sur le mur de gauche.
- **À plusieurs** : on se lance les plats, un collègue les attrape en vol. L'hôte tranche chaque geste ; chacun calcule ses propres pas. Messages version 3 : tout le monde doit avoir la même version.
- **Lise** sert, cuisine et débarrasse comme un joueur.
- **Bilan** : mousses parfaites, services au vol, casse, bagarreurs, glissades, taches laissées.
- Les tavernes d'avant sont gardées (or, réputation, jour) ; leurs meubles, cloisons et travaux sont remboursés, le plan ayant changé.
- Équilibrage au simulateur : environ 85 à 125 po par soir à un joueur, 140 à 240 à deux, 180 à 340 à trois.
- Vérifié ici : soirée au clavier et au doigt, trois appareils simulés en direct et par relais, départ de l'hôte en pleine soirée. **Pas vérifié : la fluidité et les commandes sur de vrais appareils.**

## Retours d'essai (31/12), faits le jour même (v248)
- **Entrée** : c'était le modèle de porte étiré, bien plus étroit que le passage. Remplacé par un encadrement de poutres de 2 cases de large et 2,5 de haut (`OUV`, `HP`), battants ouverts dehors, bougies.
- **Cartes d'achat** : hauteur selon le texte ; « Fait » et prix ne dépassent plus (contrôlé dans les essais, tous onglets).
- **Saut** : Espace ou bouton « Sauter », environ 0,8 case. On franchit une flaque en courant sans glisser, on monte sur une table (0,75) ; pas en portant quelqu'un. Vu par les autres (message `m`, champ `s` ; réseau version 4).
- **Baquet** : cuve ouverte en douves (faite maison), eau en retrait et animée, mousse, bol qui trempe.
- **Fenêtres** : percées, ouverture élargie (`fenetres()` déforme le modèle Kenney), une de plus au-dessus du baquet.
- **Cloisons** : jusqu'au plafond le soir (objets et regards ne passent plus par-dessus) ; portes des chambres refaites comme l'entrée, passage libre de 0,8 sur 2,2 (`HC`).
- **Dehors** : village KayKit Medieval Hexagon (maisons, église, puits, moulin qui tourne, champs, collines, nuages), jardin clos.

## Ensuite (à choisir)
Plus de recettes, de meubles et de travaux, un étage pour les chambres, d'autres personnages pour les joueurs, des clients particuliers, la foire en vrai, l'équilibrage après essai (trop d'or dès le 5e jour).
