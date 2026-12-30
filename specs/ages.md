# Les trois âges (nom provisoire)

RTS pour PC façon *Age of Empires*, idée de l'utilisateur du 28/12. Demande de départ : du Moyen Âge à notre époque (soldats, bateaux, avions, bâtiments, tours, remparts). Aucun pack 3D trouvé ne couvre tout cela.

## Décisions
- 28/12 : portée réduite à ce qu'on a déjà, soit **trois âges** : Bois, Châteaux, Poudre.
- 28/12 : **pas de gameplay** avant d'avoir jugé si les modèles donnent quelque chose de propre. La maquette est donc un simple inventaire par âge, avec une critique.
- 29/12, avis sur la vitrine : pas convaincant en l'état, **le manque de cavalerie gêne vraiment**. Piste de l'utilisateur, à confirmer : **plus d'âges**, une recherche à la *Civilization* ; lanceurs de cailloux et fusiliers peuvent alors se côtoyer.
- 29/12 : **cavalerie validée** (« ça me va bien comme ça »).
- 29/12, demande de l'utilisateur : **les unités montent dans les tours et sur les remparts, sauf les chevaux** ; les combattants à distance y gagnent un **bonus de portée**.
- 29/12, essai des remparts : « ça me plaît bien », aucune latence sur le Pixel 9a. **Le joueur commande des petits bataillons**, façon *La Bataille pour la Terre du Milieu 2*. L'arbre de recherche sans âges est à préparer.

- 30/12 : **pas de coups de pouce** dans la recherche. **Bataillons : plus sûr**, à décider plus tard. 
- 30/12 : **quatre ressources** (bois, nourriture, pierre, or), **recherche payée avec elles**, **transformations facultatives** : validé. Inspiration de l'utilisateur : *Stronghold Crusader*, qui mêle chaînes de production et combat.

## Bataillons (en suspens depuis le 30/12)
Idée du 29/12 (8 soldats à pied, 4 cavaliers, 1 engin). Autre voie proposée : soldats formés un par un, groupes au clavier qui gardent leur formation, améliorations valables pour toute l'armée. À trancher en essayant.

## Ressources et construction (30/12, validé)
- **Quatre ressources** : bois, nourriture, or, pierre. Le fer reste en réserve (modèles prêts), à ajouter seulement si l'armée manque de choix.
- **Recherche payée avec ces ressources**, sans « savoir » : elle entre en concurrence avec l'armée. Une à la fois ; bibliothèque et université la rendent plus rapide.
- **Deux dépôts** : grenier (nourriture) et entrepôt (bois, pierre, or). Le compte en haut de l'écran est commun.
- **Les tas se voient** : vide, petit, moyen, grand, selon la réserve. Un dépôt détruit fait perdre une partie de la réserve : c'est ce qui manque pour que rester derrière ses murs ne suffise pas.
- **Chaîne courte et facultative** : on dépose du brut, utilisable tout de suite ; un bâtiment de transformation proche en tire davantage (scierie : rondins → planches ; moulin : blé → farine). La boulangerie (farine → pain) est venue avec l'inspiration de *Stronghold*. Rien d'obligatoire : trop de gestion pour une partie de 35 à 40 min avec combats.
- **Bâtiments construits dans le temps** par les paysans, plus vite à plusieurs, en quatre étapes visibles ; attaquables pendant le chantier. Ordres de grandeur : maison 15 s, caserne 30 s, tour 40 s, pan de mur 10 s.
- **Modèles vérifiés** (bundle KayKit) : rondins, planches, blé, farine, tas de nourriture, pépites et lingots d'or et de fer, blocs de pierre, chaque tas en trois tailles ; chantier `building_stage_A` à `C`, échafaudage, ruine, chariot, brouette. Gestes `Chopping`, `Pickaxing`, `Digging`, `Sawing`, `Hammering`, `PickUp`, `Holding_A` à `C`. Manquent : le pain, le grenier et l'entrepôt (à assembler), un animal à élever autre que le cheval n'a pas été cherché.

### Maquette du village (30/12, à juger)
[Village](https://claude.ai/artifact/M4o6FzBfvmrixS8GJCBiZY) (`maquettes/ages/village.html`, privé ; slug `a27e68ac-f7bb-4ed4-b949-98ab94eb0943`) : huit paysans, forêt, rochers, or, baies ; on règle combien de paysans vont à chaque ressource (− / +), le reste est automatique. Dix bâtiments, bouton « Village avancé » pour tout voir tout de suite, ×3.
- **Trajets à la *Stronghold*** : charge portée visible (rondin, gerbe, sac, panier de pain, pierre, pépite), charges en attente devant l'atelier, tas de l'entrepôt et du grenier en trois tailles, un tas plein = 150.
- **Chaînes** : rondin 10 → planches 15 ; blé 10 → farine 15 → pain 22. Un paysan libre devient ouvrier de l'atelier ; la charge va à l'atelier s'il est proche et a de la place, sinon tout droit au dépôt.
- **Rendement par paysan et par minute, ouvriers compris** (`outils/ages/village-bilan.cjs`) : blé 47, avec moulin 54, avec boulangerie 61 ; bois 48, avec scierie 59. Au premier réglage l'atelier ne rapportait rien : son ouvrier livrait une charge à la fois. Il travaille maintenant par lots de trois.
- **Chantiers** : prix payé d'avance et rendu si on abandonne, deux paysans au moins, trois étapes et échafaudage.
- **Fichiers** : `village-donnees.js` (prix, durées, rendements), `village.js`, `paysan.js` ; `outils/ages/village.py` (modèles), `village-capture.cjs`, `village-bilan.cjs`, `village-artefact.py`. Pioche, scie, pain, entrepôt, grenier, champ de blé et buissons sont faits maison.
- **Pas encore là** : combats, pillage des dépôts, recherche. Contournement des obstacles simple (à refaire avec les remparts).

## Tours et remparts (29/12)
Mesuré sur les modèles (un soldat fait 0,39 de haut à la même échelle) :
| Modèle | Chemin de ronde | Verdict |
|---|---|---|
| Rempart et porte KayKit | hauteur 0,92, largeur 0,5 (porte : arc bombé au milieu) | parfait, deux rangs possibles |
| Mur de pierre Quaternius | hauteur 0,44, largeur 0,17 | trop bas et étroit : à agrandir ou à remplacer par KayKit |
| Mur de bois, palissade | aucun (planches) | barre la route, on n'y monte pas |
| Tours de guet en bois 1 et 3, mirador, tour de pierre 3 | plate-forme ouverte à 0,80, 1,48, 0,76 et 1,28 | bon |
| Tours à toit | toit fermé | garnison cachée, tir par les fenêtres, ou retirer le toit |
| Tours à catapulte et à canon | occupées par l'engin | la tour tire seule |

Pour monter : l'échelle de KayKit (`ladder`) à poser contre le rempart ; un vrai escalier de pierre serait à faire.

Règles **validées** le 29/12 (« on peaufinera plus tard ») : portée +25 % sur un rempart, +50 % en haut d'une tour ; tirs reçus d'en bas affaiblis ; la mêlée monte aussi, pour repousser ceux qui escaladent ; cavaliers et engins restent en bas ; si le mur tombe, ses occupants tombent avec.

### Maquette jouable (29/12)
`maquettes/ages/remparts.html`, [artefact](https://claude.ai/artifact/XAMbnqoDo2tv3MtL5TLyXX), à juger. Deux vues : le rempart (18 soldats à placer, un assaut de 17 : échelles, bélier, catapulte) et les 21 classes par rôle avec leur fiche.
- **Fichiers** : `classes.js` (valeurs), `unites.js` (personnages et cavaliers, partagé avec l'essai de cavalerie), `soldat.js` (à pied, monté ou engin : même langage `pose` / `attaquer` / `maj`), `remparts.js` (lieux, trajets, combat, ordres). Modèles : `outils/ages/remparts.py`.
- **Trajets** : un petit graphe de lieux (cour, dehors, trois pans, deux tours) reliés par échelles, portes de tour, grande porte et brèches. Un passage commencé doit se finir, sinon un trajet recalculé fait demi-tour sans cesse.
- **Escalade** : pas de geste KayKit ; `Crawling` redressé de 90°, arme rangée dans le dos.
- **Règles ajoutées en cours de route, à valider** : au sol, le mur cache tout (il faut monter pour tirer) ; le parapet cache le second rang ; dégâts reçus d'en bas × 0,4 ; sur une échelle × 1,8 ; cinq places par tour.
- **Équilibre mesuré** (3 assauts par cas) : rempart garni et chevaliers envoyés sur la catapulte, 1 perte ; rempart garni sans s'occuper de la catapulte, 10 à 13 pertes ; tout le monde dans la cour, aucune perte. Rester en bas reste donc trop avantageux ici : il faudra que laisser entrer l'ennemi coûte (bâtiments détruits).
- **Contrôle** : `remparts-capture.cjs` (scènes et planches de face, côtés, dos, isométrique), `remparts-bilan.cjs` (assauts joués seuls), `remparts-artefact.py`.

## Recherche sans âges (29/12, proposition à juger)
`maquettes/ages/recherche.html`, [artefact](https://claude.ai/artifact/TqJrR5n51oRvTygT6qfE16). On compose un plan, on déplace la minute de la partie, on voit l'armée disponible.
- **30 découvertes** en six colonnes de prix (60, 120, 210, 340, 540, 780 ressources en tout), sept branches. Pas d'âge : une découverte demande une ou deux autres découvertes, souvent d'une autre branche. Les 18 unités absentes au départ y sont toutes ; paysan, lanceur de cailloux et guerrier sont là dès le début.
- **Prix en ressources** (30/12) : chaque branche paie avec les siennes (cavalerie : nourriture et or ; remparts : pierre et bois ; tir : bois et or ; siège : bois, pierre et or) ; la première colonne ne demande que du bois et de la nourriture. La page donne le coût du plan entier.
- **Durées** : 1 à 6,5 min selon la colonne, une recherche à la fois, +50 % de vitesse avec la bibliothèque et autant avec l'université. Durées réduites, car le prix ralentit déjà. Sans jamais attendre les ressources : tout l'arbre 50 min ; Assaut 27 ; Cavalerie jusqu'aux dragons 26 ; Poudre 21 ; Forteresse 19 ; Croisade 16. À régler avec l'économie réelle.
- **Fichiers** : `recherche-donnees.js` (l'arbre, sans écran, réutilisable par le jeu et un simulateur), `recherche.js`, vignettes rendues depuis les modèles (`outils/ages/recherche-images.cjs`), `recherche-capture.cjs`, `recherche-artefact.py`.
- **Modèles provisoires** : bibliothèque (maison KayKit), université (temple Quaternius, autre style), à refaire.

## Classes (29/12, validées)
Sans âges : une découverte **ajoute** une unité, l'ancienne garde son utilité (prix, vitesse de formation).
| Rôle | Unités, de la plus simple à la plus avancée | Fort contre |
|---|---|---|
| Mêlée | guerrier, homme d'armes, paladin | lances |
| Lances | lancier, hallebardier | cavalerie |
| Tir | lanceur de cailloux, archer, arbalétrier, fusilier | mêlée ; très fort en hauteur |
| Cavalerie | éclaireur, archère montée, chevalier, dragon | tir et engins ; ne monte pas |
| Siège | bélier, catapulte, trébuchet, canon | murs et tours |
| Soutien | paysan, druide, moine, sapeur (répare, mine les murs) | — |

Le lanceur de cailloux est fait (homme des cavernes, Mystery Monthly série 5, geste `Throw`, caillou du Medieval Hexagon Pack) : tous les modèles existent.

## Vitrine (28/12)
`maquettes/ages/`, [artefact](https://claude.ai/artifact/71zz11XqoYKve3pnWJZoBi), à juger. Trois âges, cinq familles (bâtiments, défenses, armée, engins, bateaux), tout à la même échelle ; modèles manquants montrés en pointillé.
- Bois et Châteaux : Ultimate Fantasy RTS (Quaternius), deux âges et trois niveaux pour la plupart des bâtiments, murs assortis.
- Poudre : Medieval Hexagon Pack (KayKit), tour à canon ; fort et navires du Pirate Kit (Kenney).
- Personnages : KayKit, même squelette ; armes posées dans `handslot.r` / `handslot.l`, échelle 0,17.

## Cavalerie (29/12)
`maquettes/ages/cavalerie.html`, [artefact](https://claude.ai/artifact/KZNTBHNWcw5tVSATAuHLfM), à juger. Idée de l'utilisateur : partir du cheval du Medieval Hexagon Pack (KayKit), d'un bloc, sans yeux ni articulations.
- **Monture** : `outils/ages/cheval.py` (bpy 5.3) élargit la tête, allonge les jambes de 30 %, ajoute yeux, oreilles, crinière, sabots, selle et bride, 11 os et cinq gestes (Attente, Pas, Galop, Cabre, Chute). Trois équipements : `cheval-leger`, `cheval-guerre`, `cheval-caparacon`. Une seule texture, 1 500 à 2 200 triangles. Le caparaçon et le chanfrein sont une copie gonflée du corps : ils suivent les jambes sans réglage.
- **Cavaliers** : éclaireur, chevalier (lance de joute faite maison), archère montée, dragon. Le personnage est attaché à l'os `corps` ; jambes posées par le code (direction de chaque os), haut du corps joué par les gestes KayKit filtrés. Tout autre personnage KayKit peut donc monter en selle.
- **Pièges** : jambes KayKit trop courtes, allongées dans la page (`lowerleg` et `foot`) ; joues du soldat épargnées par la teinte (luminosité < 0,57).
- Retours du 29/12 corrigés : arcs à l'envers (tournés d'un demi-tour autour de `z`), dragon qui faisait une galipette. Cause : le mixeur de Three.js n'écrit un os que si sa valeur change ; une rotation ajoutée après lui s'accumule. Remettre l'os à sa valeur du mixeur avant chaque mise à jour.
- **Équipement** (29/12, contrôle demandé par l'utilisateur) : `maquettes/ages/equipement.js`, commun aux deux pages : prise de chaque arme (`prendre`), tenues au repos et en charge (`TENUES`), bras posés (`BRAS`). La main n'est pas tournée pareil dans les gestes d'épée et de tir : un fusil n'est juste qu'avec un geste de tir ou une tenue. En selle, la rotation du bassin est reportée dans le buste, sinon le tir part de travers.
- **Coup de lance** (refait le 29/12, « on ne voit presque pas les coups ») : `coupLance` dans `unites.js` ; bras ramené, puis lance jetée 0,62 en avant de la main, buste et cheval qui suivent, traînée claire, éclat et recul du soldat touché. Le dégât tombe quand la pointe arrive (0,46 s). `outils/ages/film.cjs` montre une attaque image par image.
- **Galipette du chevalier** (30/12, en passant du galop à l'attaque) : le départ décalé du coup donnait un temps négatif, et la courbe du recul partait à −77. Corrigé ; `outils/ages/galipette.cjs` mesure l'inclinaison du cheval et du buste sur tous les enchaînements de gestes.
- **À chaque nouveau personnage ou arme** : regarder les planches de contrôle (face, côtés, dos, isométrique), `outils/ages/planche.cjs` et `planche-vitrine.cjs`.
- **Charge** : 40 cavaliers = 770 000 triangles et 480 appels de dessin, ombres comprises ; images par seconde à lire sur le PC de l'utilisateur. Modèles à alléger pour de grandes armées.
- Fabriquer : `cheval.py`, `cavalerie.py` (gestes et armes), `cavalerie-capture.cjs`, `cavalerie-artefact.py`.

## Critique (28/12, avant l'essai de cavalerie)
- **Oui** : changement d'âge lisible, armées à pied des deux premiers âges, engins (bras séparés, à animer par le code), mélange Quaternius et KayKit.
- **Tout juste** : armée de la Poudre (un seul vrai soldat, décliné), architecture de la Poudre (bourg médiéval avec canons).
- **Non en l'état** : cavalerie (collage cheval Quaternius et personnage KayKit), combat naval, ton historique sérieux. Remparts de Kenney à écarter (orange et mauve).
- Conseil : ton assumé de figurines, première version sans marine ni cavalerie.
- À mesurer avant de concevoir le jeu : nombre de soldats animés à l'écran (5 000 à 9 000 triangles chacun).
- Couleurs des camps : teinter la texture en n'attrapant que l'uniforme (rouge saturé, ni trop clair ni trop sombre), sinon la peau change aussi.

## Fabriquer
- `outils/ages/modeles.py` : tasse les modèles en `.glb` ; cheval converti du FBX avec `outils/fbx-vers-glb.js`.
- `outils/ages/capture.cjs` : captures. `outils/ages/artefact.py` : fichiers à publier.
- Pistes d'achat non vérifiées pour d'autres époques : Toony Tiny (Unity, licence à lire, dépôt public), Mercs, Militia and Musketeers (beelim-solutions), WW2 RTS Asset Pack (coynese).
