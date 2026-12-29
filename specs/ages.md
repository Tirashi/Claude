# Les trois âges (nom provisoire)

RTS pour PC façon *Age of Empires*, idée de l'utilisateur du 28/12. Demande de départ : du Moyen Âge à notre époque (soldats, bateaux, avions, bâtiments, tours, remparts). Aucun pack 3D trouvé ne couvre tout cela.

## Décisions
- 28/12 : portée réduite à ce qu'on a déjà, soit **trois âges** : Bois, Châteaux, Poudre.
- 28/12 : **pas de gameplay** avant d'avoir jugé si les modèles donnent quelque chose de propre. La maquette est donc un simple inventaire par âge, avec une critique.
- 29/12, avis sur la vitrine : pas convaincant en l'état, **le manque de cavalerie gêne vraiment**. Piste de l'utilisateur, à confirmer : **plus d'âges**, une recherche à la *Civilization* ; lanceurs de cailloux et fusiliers peuvent alors se côtoyer.
- 29/12 : **cavalerie validée** (« ça me va bien comme ça »).
- 29/12, demande de l'utilisateur : **les unités montent dans les tours et sur les remparts, sauf les chevaux** ; les combattants à distance y gagnent un **bonus de portée**.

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

Règles proposées, à valider : portée +25 % sur un rempart, +50 % en haut d'une tour ; tirs reçus d'en bas affaiblis ; la mêlée monte aussi, pour repousser ceux qui escaladent ; cavaliers et engins restent en bas ; si le mur tombe, ses occupants tombent avec.

## Classes proposées (29/12, à valider)
Sans âges : une découverte **ajoute** une unité, l'ancienne garde son utilité (prix, vitesse de formation).
| Rôle | Unités, de la plus simple à la plus avancée | Fort contre |
|---|---|---|
| Mêlée | guerrier, homme d'armes, paladin | lances |
| Lances | lancier, hallebardier | cavalerie |
| Tir | lanceur de cailloux, archer, arbalétrier, fusilier | mêlée ; très fort en hauteur |
| Cavalerie | éclaireur, archère montée, chevalier, dragon | tir et engins ; ne monte pas |
| Siège | bélier, catapulte, trébuchet, canon | murs et tours |
| Soutien | paysan, druide, moine, sapeur (répare, mine les murs) | — |

Modèle à faire : le lanceur de cailloux (homme des cavernes KayKit et geste `Throw`, déjà dans le pack ; caillou à ajouter). Tout le reste existe.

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
