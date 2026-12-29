# Île en blocs (nom provisoire) : petit jeu à la Minecraft

Idée de l'utilisateur du 25/12, à partir de **KayKit Block Bits** (58 cubes 3D, CC0, dans The Complete KayKit). **Rien n'est validé** : maquette à juger.

## Proposition
- **Une île finie** (48 × 48 blocs, 32 de haut) plutôt qu'un monde infini : plage, prairie, montagne enneigée, grottes, lave au fond ; une île différente à chaque partie.
- Creuser, ramasser, poser. Ensuite : pioches de plus en plus fortes (bois, pierre, cuivre, argent, or), enclume pour fabriquer, coffre pour ranger, cultures.
- Deux modes : aventure, construction libre. Pas de monstres au début (squelettes KayKit plus tard ?).

## Maquette 1 (25/12)
`maquettes/blocs.html`, `blocs.js`, `blocs-donnees.js` (fabriqué par `outils/blocs-maquette/donnees.py`) ; [artefact](https://claude.ai/artifact/7h6aWhn63PBuqw4dowP63Z).
- **Deux vues à comparer**, bouton en haut à droite : **A première personne**, **B diorama** (randonneur KayKit, caméra qui tourne, trois zooms ; sous un toit ou dans une grotte, tout ce qui dépasse la tête du héros est retiré).
- Creuser (doigt posé), poser (toucher), dynamite, coffre au fond de la grotte, eau qui coule, lampes, nuit, nouvelle île. Pas de fabrication ni de sauvegarde.
- Mesures affichées sous le menu, bilan par vue dans la pause.

### Technique
- Morceaux de 8 × 8 colonnes, un seul maillage chacun ; seules les faces visibles sont gardées. Modèle détaillé près du joueur, cube à couleurs moyennes au loin ; grottes détaillées seulement quand on est dessous. 200 000 à 500 000 triangles à l'écran.
- Face sombre en retrait derrière chaque bloc détaillé, sinon on voit à travers les joints arrondis.
- Lumière du ciel et des lampes calculée par case ; ombre des angles tirée des mêmes valeurs.
- Une île où le coffre ne se rejoint pas à pied est refaite avec une autre graine (`atteignable`).

### Retours du 25/12 et suite (même lien)
- Pixel 9a : **60 images/s dans les deux vues** (48 au plus bas en diorama).
- **Diorama préféré** ; la première personne reste pour les gestes de précision. Déplacements « pas mal ».
- Creuser au doigt sur le bloc ne va pas en diorama → **bouton jaune « Taper »** : agit sur la case entourée devant le héros (tête, puis pieds, puis sol) ; flèches pour viser en haut ou sous les pieds ; toucher un bloc le désigne.
- Fissures « pas très jolies » → éclats en pointe qui grandissent, à la couleur du bloc.
- Construction, deux façons à essayer : **1. devant soi** (le bouton devient « Poser », bloc fantôme ; appuyer encore fait une colonne, viser en bas monte sur ses propres blocs, au bord du vide on fait un pont) ; **2. mode construction** (bouton carré : le pouce gauche déplace un curseur case par case, flèches pour la hauteur, tenir « Poser » trace une ligne, annuler).

### Retours du 26/12 et suite (même lien)
- **Mode construction au téléphone validé** (« chapeau, c'est super »), à garder tel quel.
- Pioche « très lente, on ne la voit pas en entier » : le geste KayKit dure 1,9 s dont une longue pause. Geste `Frappe` resserré à 0,35 s, toujours joué jusqu'au bout ; le bloc prend le choc quand la pioche touche (1 à 4 coups selon la dureté, bloc entamé gardé 2 s).
- **PC, diorama** : tout à la souris. Clic gauche casse, clic droit pose (glisser = ligne à la même hauteur), bloc fantôme sous la souris, molette = zoom, 1 à 9 = choisir, A / E ou molette enfoncée = tourner. **B = construction** : portée de 13 cases, R / G = étage fixe avec grille, Ctrl+Z annule, le héros continue de marcher. Commandes rappelées à l'écran. À essayer.

### Potager (26/12, même lien)
- Île agrandie à **64 × 64** (48 avant), avec une **plaine** plate à l'opposé de la montagne : départ, mare et petit potager déjà semé (6 légumes à trois âges). La grotte est dans le dos du héros.
- **Houe** (faite main) puis **graines** (rangée de six au-dessus de la barre) ; mêmes gestes que la pose de blocs : bouton jaune, mode construction pour tracer un sillon, clic droit glissé sur PC. Graines illimitées pour l'essai.
- Terre à 4 cases de l'eau au plus = humide (foncée) ; mûr en 45 s, trois fois plus long en terre sèche. **Temps d'essai**, à régler. L'eau coule : on peut creuser un canal.
- Récolte d'un coup avec n'importe quoi en main ; la pioche touche la plante avant la terre. Panier affiché en haut.
- **Légumes 3D du pack** (Restaurant Bits, Halloween Bits), feuillages, tuteur et fleurs faits par le code (`maquettes/blocs-potager.js`). Une plante n'est pas un bloc ; un seul appel de dessin par sorte et par âge.
- Surbrillance « pas assez visible » → cadre épais blanc bordé de sombre, voile clair qui respire.

### Caméra en grotte (26/12, même lien)
- Retour : en diorama, la grotte était illisible (coupe grise uniforme, héros caché derrière la roche).
- La roche coupée a un **dessus sombre et uni** : seuls le couloir, ses parois et les minerais à l'air ressortent ; pénombre à plus de 5 cases du héros.
- La caméra **se relève juste assez** pour voir le héros (`pencher`, `cache`), se rapproche d'un quart sous terre et redescend quand la vue est libre ; si même la vue de dessus ne suffit pas (tranchée étroite), on coupe la roche.
- La coupe suit la descente aussitôt ; une marche d'écart tolérée pour ne pas clignoter. Héros caché sur l'aller-retour au coffre (5 îles) : 2 à 18 % du trajet avant, 1 à 5 % après.
- Surbrillance « trop forte » → entre-deux : cadre plus fin, voile trois fois plus léger. Arbres écartés du départ.

### Sac, coffre et cuisine (26/12, même lien)
- Caméra en grotte **validée** (26/12).
- **Sac** (bouton en haut, I sur PC) : tout ce qu'on porte, rangé par famille, sans limite de nombre ni de poids. La barre garde **neuf places** au choix ; ce qu'on ramasse prend la première place libre, sinon reste dans le sac. Les légumes n'encombrent jamais la barre. L'ancien panier du haut est retiré.
- **Coffre** : on le touche (ou bouton jaune « Ouvrir » quand il est devant soi), il s'ouvre sans se casser ; un toucher déplace une pile, « Tout prendre » ; vide, il se ramasse et se repose ailleurs, avec son propre contenu.
- **Marmite** sur feu de camp près du potager : cinq plats (soupe, salade, purée, velouté, poêlée), 6 s de cuisson, le plat attend au-dessus. Même principe : elle ne se casse pas, elle se ramasse.
- **Un plat mangé donne un bonus de 60 s** (creuser deux fois plus vite, courir, sauter deux blocs) : proposition, à valider. Pas de faim. Temps et quantités d'essai.
- Code dans `maquettes/blocs-sac.js` : `PLATS` (recettes `faut`), `sac`, `rang`, `coffres`, `marmites`. Le craft pourra reprendre les mêmes fiches de recettes avec un établi.
- Le mode construction n'a pas changé. Rien n'est sauvegardé d'une partie à l'autre (maquette).

### Interface et glisser-déposer (26/12, même lien)
- Demande : interface « plus stylisée », inventaire en glisser-déposer. Deux styles comparés : A « Planches » (UI Pack Adventure de Kenney) et **B « Douillet », choisi le 26/12** (dessiné en CSS : crème, contours bruns, boutons bombés). A retiré.
- Repérés sur itch.io, pas utilisés : *Cozy UI Pack* de Dobo (licence pas lisible d'ici), *Stylized Cozy Wood UI & Icons Pack* de Shabaka542.
- **Glisser** au doigt ou à la souris : sac ↔ barre ↔ coffre, échange si la case est prise, plat déposé sur le héros = mangé, dépôt raté = retour à sa place. Dans le coffre, clic droit glissé = la moitié de la pile. **Toucher** : devant un coffre la pile change de côté, dans le sac objet puis case. PC : 2 à 9 met l'objet sous la souris dans la barre.
- Sac de 36 cases (`poche`), coffre de 24 (`coffres` : cases `{ t, n }`) ; une sorte n'a qu'une place sur soi, sans limite de nombre. Les légumes restent dans le sac, la première place de la barre est à la pioche.
- Leçon : Chrome (tactile) avale le `click` d'un toucher qui suit de près un glissement ; les cases réagissent au `pointerup`.
- Fichiers : `maquettes/blocs-ui.css`, `deposer` et la suite dans `maquettes/blocs-sac.js`.

### Joints entre les blocs et touches dessinées (26/12, même lien)
- « Il y a un jour entre certains blocs » : les faces cachées ne sont pas dessinées, et une plaque sombre en retrait ferme les joints. Elle dépassait sur les arêtes, le rebord de la terre labourée laissait passer la vue, et le haut des murs coupés (sous un toit, en grotte) était ouvert. Refait dans `fond()` et la « tranche » de `fabriquer`.
- Suite (capture à l'entrée de la grotte) : le jour s'ouvrait à la limite entre blocs détaillés et parois simplifiées du fond ; la plaque continue maintenant sous les blocs simplifiés des morceaux proches et sur le bord de tous les morceaux, et ferme aussi les blocs qui ne se touchent que par une arête. Mesure : comparer, rayon par rayon, l'image à la grille des blocs (53 000 pixels fautifs → 9 000 sur 112 vues de grottes, il reste des liserés d'un pixel). Fabriquer tous les morceaux prend environ 10 % de plus.
- Mesure : rendre les blocs avec leurs faces arrière en magenta ; tout pixel magenta est un trou. Sur 24 vues d'un chantier d'essai, environ dix fois moins ; restent surtout des liserés d'un pixel.
- **Touches de Kenney** (Input Prompts, CC0) : légende PC et menu Pause (gestes sur téléphone), la légende change avec le panneau ouvert. `maquettes/blocs-touches.js`, fabriqué par `outils/blocs-maquette/touches.py`.

### Pièces reconnues, meubles et portes (26/12, même lien, à essayer)
- **Une pièce** = un sol d'un seul tenant (4 à 100 cases), fermé par des murs de deux blocs (verre compris), avec une porte et une lumière. Pas besoin de toit. Un bloc isolé d'un seul de haut (caisse) compte comme un meuble, pas comme un mur.
- **Neuf sortes**, la plus complète l'emporte : réserve (4 caisses ou coffres), chambre (1 lit), cuisine (marmite et rangement), salle à manger (table, 2 chaises), bibliothèque (2 étagères à livres et un siège), salon (2 fauteuils, tapis), dortoir (3 lits), taverne (marmite, 2 tables, 4 chaises), maisonnette (lit, marmite, table, chaise).
- À la reconnaissance : bannière, petite fanfare, éclats. Le bouton maison (P sur PC) affiche la pièce où l'on se tient, ou ce qui manque (porte, lumière), et ouvre le carnet des neuf pièces avec le compte de la pièce en cours.
- **Meubles** (Furniture Bits ; porte et étagère à livres du Dungeon Pack) : tournés vers le héros ; la chaise se met face à la table, la porte dans le sens du mur, commode, étagère et fauteuil dos au mur. Un seul coup de pioche les ramasse en entier. Ils se posent un par un, seulement par terre.
- **Porte** : deux cases de haut ; elle s'ouvre devant le héros et se referme derrière lui.
- Menu Pause : « Bâtir une maison vide (essai) », pour tester les meubles sans monter les murs. Le sac de départ contient des meubles (provisoire : plus tard, à fabriquer).
- Code : `maquettes/blocs-pieces.js` (`TYPES`, `explorer`, `verifierPieces`, `tourDe`). Un meuble de deux cases = sa case plus une « suite » (`suites`) ; `mettre` retire les deux.
- **Clignotement autour de l'argent** (retour du 26/12) : les plaques de joint de deux blocs voisins de couleurs différentes se recouvraient au même niveau ; elles s'arrêtent maintenant bord à bord (`oa`, `ob` dans `fond`).
- **Écarts au pied des marches et dans les angles** (retour du 26/12, capture) : les arêtes arrondies laissaient voir la plaque sombre ; une bande de la couleur du bloc comble maintenant les creux (`combler`), et la plaque est moins sombre.
- Les meubles sont tous de KayKit (question de l'utilisateur, 26/12), mis à la taille des cases ; et plus rien n'est fait à la main : la **porte** pleine de Prototype Bits remplit l'ouverture (26/12, plus de cadre), **torche murale** du Dungeon Pack (se tient à un mur, revient dans le sac si le mur disparaît) et **lanterne** de Halloween Bits à poser par terre ; les deux comptent comme lumière d'une pièce.

### Premier habitant (26/12, même lien, à essayer)
- **Basile** (fermier KayKit, `maquettes/blocs-gens.js`) arrive à pied quand une pièce fermée et éclairée a un lit. Le jour il se promène, s'assoit, s'occupe à la marmite et à l'étagère ; la nuit il dort dans son lit (sans chapeau). Il ouvre les portes et contourne les obstacles ; s'il n'a plus de lit, il le dit.
- **Lui parler** : bouton jaune « Parler » (F sur PC), toucher ou clic droit sur lui, ou toucher sa bulle.
- **Souhaits**, dans l'ordre : cuisine, salle à manger, bibliothèque, salon, réserve. Souhait exaucé = un cœur et un cadeau (torches, verre, lanternes, lampes, dynamite). Le carnet des pièces rappelle le souhait en cours.
- **Il aide au potager** (26/12) : il récolte ce qui est mûr depuis 12 s (le joueur garde la priorité), ressème la même plante, arrose au seau la terre sèche (humide 60 s) et range dans le coffre le plus proche qui a de la place. Six tâches, puis 25 s de repos. Sans coffre, il garde sa récolte et la donne quand on lui parle. Il attend si le coffre est ouvert par le joueur. Un coffre dans le sac de départ.
- **Il cuisine** (26/12) : deux ou trois plats par journée, avec les légumes pris dans un coffre (jamais dans le sac du joueur), sur la marmite d'une pièce de préférence, sinon la première libre. Un plat sur deux est pour lui : mangé assis, l'assiette sur la table s'il y en a une. L'autre va au coffre, ou se donne en lui parlant. Il évite de refaire le même plat deux fois de suite, laisse la marmite si le joueur s'en sert et attend si le coffre est ouvert.
- Pas encore : il ne sème pas les terres vides ; les cœurs ne servent à rien.

### Deuxième habitant : Gaspard, le mineur (26/12, même lien, à essayer)
- Il arrive de jour quand on a parlé à Basile et qu'il reste **un lit libre** dans une pièce complète. Personnage Engineer de KayKit avec le casque de mineur.
- **Chacun son lit** : on ne peut plus dormir dans celui d'un habitant, et le lit où le joueur a dormi reste à lui. Deux habitants ne prennent jamais le même siège.
- **Il mine** : cuivre, argent ou or à découvert, à hauteur de tête ou de pieds, le plus proche qu'il atteint à pied (grotte, versant, galeries du joueur). Il creuse en suivant la veine, sans jamais toucher à un bloc posé par le joueur (`bati`), ni à un minerai qui retient l'eau ou la lave. Sac de 8 blocs, puis coffre et 25 s de repos ; environ 15 blocs par journée de 4 min à l'essai. Le soir il garde son sac et le vide au matin. Sans filon visible, il demande une galerie.
- **Souhaits** : atelier, taverne, dortoir (cadeaux : dynamite, argent, or).
- Code : `habitants` (tous) et `gens` (celui dont on s'occupe, changé à chaque tour de `majGens`) ; un nouvel habitant = une entrée de `PROFILS` (modèle, souhaits, `travail`), une bulle et un portrait se font tout seuls.
- Pas encore : ils ne se parlent pas, se traversent s'ils se croisent, et Gaspard ne mange pas la cuisine de Basile.

### Fabriquer à l'établi (26/12, même lien, à essayer)
- **Établi** de menuisier de KayKit (Mystery Monthly, Helpers ; celui de Prototype Bits portait des pistolets en jouet, retiré), deux cases de large, dans le sac de départ ; bouton jaune « Créer », F ou clic. Il ne se casse pas, il se ramasse depuis son panneau. `maquettes/blocs-etabli.js` : `RECETTES` et `PIOCHES`.
- **Quatre onglets** : outils, blocs, meubles, lumières (23 recettes, quantités à équilibrer). On choisit une carte, puis la **quantité** dans la barre du bas (−, +, Max ; garder le doigt sur + la fait défiler) et « Fabriquer » ; la carte montre ce qu'on a et ce qu'il faut pour cette quantité. La boîte garde la même hauteur d'un onglet à l'autre (retour du 26/12).
- **Il se sert dans le sac, puis dans les coffres à moins de dix pas** : le minerai rapporté par Gaspard sert donc directement.
- **Pioches** de cuivre (×1,5), d'argent (×2) et d'or (tout en un coup) ; la meilleure remplace l'autre, en main et dans la barre. Les plats et la pioche du joueur n'accélèrent pas Gaspard.
- **Atelier** : dixième pièce reconnue (établi et un rangement).
- Le sac gagne une rangée de 9 quand il est plein (avant, au-delà de 44 sortes, un objet devenait invisible).
- Pas encore : recettes à débloquer.

### La hache, les arbres et l'île agrandie (26/12, même lien, à essayer)
- **Hache** de KayKit (RPG Tools Bits), sans case de plus : la première case de la barre devient la hache devant un tronc, du feuillage ou une caisse, et la pioche devant le reste. Trois haches à l'établi (cuivre, argent, or), recolorées comme les pioches : un arbre en 4, 3, 2 ou 1 coup.
- **L'arbre tombe d'un bloc**, à l'opposé du héros (ou du côté le plus dégagé), et donne tout son bois, un tiers de son feuillage et une ou deux pousses. Le bois posé par le joueur se casse toujours bloc par bloc (`bati` les distingue). `maquettes/blocs-arbres.js`.
- **Pousse d'arbre** (petit arbre fait des blocs du pack), donnée par les arbres abattus : dans l'herbe, la terre ou la neige, à trois cases d'un autre arbre, sous le ciel. Elle devient un vrai arbre en 150 s (temps d'essai ; une nuit de sommeil la fait avancer) et attend si quelqu'un est dessus. Elle se reprend en la cassant.
- **Île de 88 × 88** (64 avant) : près de deux fois plus de terre, plaine de rayon 21 au lieu de 14, 55 arbres environ, montagne plus loin.
- Fluidité : la lumière n'est recalculée que dans un carré de 33 cases autour du changement (1,2 ms au lieu de 3,5 ; résultat identique sur 68 changements au hasard) ; les ombres suivent le héros, sur 44 cases. Triangles à l'écran comparables à avant.
- Pas encore : Gaspard et Basile ne coupent ni ne plantent d'arbres.

### Le sac de départ (26/12, choix de l'utilisateur, à essayer)
- On commence avec la pioche et la hache, la houe, les graines, l'établi et quatre torches ; tout le reste se ramasse ou se fabrique (vérifié : les 26 recettes sont accessibles depuis ce sac). L'établi est donné, puisqu'il en faut un pour en fabriquer un.
- Pause, « **Remplir le sac (essai)** » : complète avec les blocs et meubles d'avant, sans rien enlever ni changer les outils. `DEPART`, `PLEIN` dans `maquettes/blocs.js`.

### Courir, pelle, équipement et élevage (27/12, même lien, à essayer)
- **Glissement corrigé** : la cadence des jambes suit la vitesse réelle (`allure`, `FOULEES` dans `blocs.js`), et les foulées sont plus longues (`allonger`, ×1,35). Mesure d'avant : pieds à 1,9 case/s pour un héros à 4,6. Marche du héros 4,1 ; habitants 1,7.
- **Potiron mûr** : sa couronne de feuilles dépassait sous le fruit en triangles verts ; retirée.
- **Courir** : 6,4 cases/s. Maj sur PC ; au téléphone, pousser le pouce au-delà du cercle (anneau jaune, petite vibration). Pas en traçant un mur, ni en construction, ni dans l'eau.
- **Pelle** (`blocs-arbres.js`) : sort toute seule devant la terre, l'herbe, le sable, le gravier, la neige ; pelles de cuivre et d'argent à l'établi. La pioche garde la roche.
- **Équipement** (`blocs-sac.js`) : pioche, hache, pelle et sac à dos à côté du portrait. Le sac porte **18 sortes** au départ, 27 puis 36 avec les deux sacs à dos de l'établi ; pas de limite par sorte. Sac plein : l'objet tombe aux pieds du héros, rien n'est perdu.
- **Bêtes** (`blocs-betes.js`) : 3 vaches, 3 cochons, 4 poules sauvages. Du foin les apprivoise ; foin en main, elles suivent. Barrières (qui se raccordent, infranchissables d'un pas), portillon, auge à 12 repas (foin ou légumes). Nourries : lait (seau vide), œufs, champignons déterrés par le cochon ; deux adultes nourris font un petit (6 par sorte au plus). Affamées, elles ne donnent rien mais ne meurent pas. Onglet **Ferme** à l'établi.
- **Seau** : se remplit au bord de l'eau (elle ne baisse pas), arrose 9 cases du potager ; seau de lait à boire. Deux plats : omelette aux champignons, potage au lait.
- **Règle de l'utilisateur (27/12)** : tout modèle fait par Claude passe par une **vitrine** à valider : [vitrine](https://claude.ai/artifact/SwgR1siZUyz8Cev3HquJig) (`maquettes/blocs-vitrine/`, fabriquée par `outils/blocs-maquette/vitrine.js`). Elle montre les modèles déjà dans le jeu (houe, feuillages, terre retournée, plats) et une proposition de **mouton** (avec et sans laine), absent des packs et pas dans le jeu tant qu'il n'est pas validé.

- **Avis du 27/12** : les 18 modèles déjà dans le jeu sont **validés** (houe, terre retournée, foin dans l'auge, pousse, sachet, légumes, plats). **Mouton refusé** : il « dénote beaucoup » à côté des animaux de Kenney. Refait avec les pièces de la vache de Cube Pets (`outils/blocs-maquette/mouton.py` : corps en un seul cube, yeux, museau, oreilles, pieds repeints ; seule la laine est faite ici), trois versions au choix (A gros flocons, B bourrelets, C visage clair) et le tondu, à juger dans la même vitrine. Leçon : pour compléter un pack, partir de ses pièces plutôt que d'imiter.

- **Mouton A validé et dans le jeu** (27/12, à essayer) : trois moutons sauvages de plus, même élevage que les autres. Une bulle montre quand il est à tondre ; bouton « Tondre », à la main (aucun ciseau dans les packs) : 3 laines, puis le mouton tondu jusqu'à ce que la laine repousse (150 s, s'il mange). Agneau : pas de tonte avant d'être grand. **Laine** = ballot de tissu de Resource Bits (KayKit) éclairci ; elle sert au tapis (2), au fauteuil (2) et au grand sac à dos (4), à la place du feuillage. Les moutons B et C restent dans la vitrine, non retenus.

### La grande île (27/12, à essayer)
- **176 × 176 cases** (×4), hauteur 32 inchangée. Fabrication dans `blocs-ile.js` (`creer`), tout sort de la graine. Cinq régions (`biome`) : prairie du départ au milieu, forêt, marais aux champignons géants (blocs rouge et blanc du pack), plage aux palmiers, montagne enneigée. Teinte de l'herbe selon la région.
- **Cinq lieux secrets**, chacun avec un coffre au contenu différent (`BUTINS`) : grotte de lave, grotte de cristal (gemmes de Resource Bits, bloc `cristal` qui éclaire en bleu), lac souterrain, mine abandonnée étayée, ruine dans la forêt. `atteignable()` vérifie que les cinq coffres se rejoignent à pied sans creuser, sinon l'île est refaite (65 îles tirées : aucune en défaut, une nouvelle tentative sur vingt environ).
- **Carte** (`blocs-carte.js`, bouton et touche M) : se dévoile en marchant (26 cases), montre le héros, le départ, le lit et les lieux découverts. Bandeau à chaque découverte.
- Champignons à cueillir en forêt et au marais (reviennent en 4 min) ; 22 bêtes en deux groupes par sorte ; une bête sauvage à plus de 45 cases attend.
- **Performances** (qualité moyenne, triangles) : départ 493 k → 665 k, montagne 1 125 k → 1 157 k (le pire cas ne bouge pas), appels de dessin 253 → 398. Morceaux lointains sans plaques de fond (détail −1), brume à 110 cases (68 en diorama), coupe des grottes refaite seulement à moins de 40 cases. À mesurer sur le téléphone.
- Leçon : `prevG` (chemins des habitants) avait la taille du monde écrite en dur ; toujours partir de `M.length`. La maison d'essai évite les bêtes.

### Blé, trous d'eau, moins de bêtes (27/12, à essayer)
- **Grande île jugée « vraiment bien », 60 images/s sur le téléphone** (27/12).
- **Blé** : 7e graine du potager, touffe de Nature Kit (Kenney, CC0) recolorée (verte, puis dorée). Trois blés par récolte ; à l'établi, 3 blés = 2 foins (remplace la recette au feuillage) ; l'auge accepte aussi le blé tel quel. Basile le récolte et le ressème comme le reste. `KIT.ble` garde la hauteur dans la tige à la place de la couleur.
- **Seau dans un trou** : l'eau remplit le trou visé (`trouSur`, 12 cases qui se touchent au plus, bords pleins ou eau, étage par étage) et devient un point d'eau : terre retournée humide à 4 cases autour, on peut y repuiser sans fin. Refusé à plat, dans un trop grand trou ou entre des barrières. Reboucher le trou assèche. Bouton « Verser ».
- **18 bêtes** au lieu de 22 : 10 près du départ (13 avant), 8 plus loin.

### La touche au-dessus de l'objet (26/12, même lien, à essayer)
- Devant un habitant, un établi, une marmite, un coffre ou un lit la nuit, une **étiquette jaune** montre la touche et l'action (Parler, Créer, Cuisiner, Prendre, Ouvrir, Dormir). `maquettes/blocs-invite.js`.
- Elle suit la même cible que le bouton jaune et la touche F : si elle se montre, l'action marche. Sur PC elle montre **F** devant soi, ou le **clic droit** sur ce que désigne la souris ; au téléphone, un doigt, et on peut toucher l'étiquette elle-même.
- **F** interagit maintenant aussi en première personne. Quand un habitant a une bulle, l'étiquette se place au-dessus ; elle disparaît pendant qu'il parle et en mode construction.

### Le jour et la nuit (26/12, même lien, à essayer)
- `maquettes/blocs-jour.js` : `heure` de 0 (lever) à 1, nuit de 0,62 à 0,97 ; journée de 8 min dont près de 3 de nuit (temps d'essai ; menu Pause : 4, 8, 20 min ou arrêtée ; « Passer à la nuit / au matin » avance l'heure en accéléré).
- Ciel du soir et de l'aube, soleil, lune et étoiles, lumière plus chaude le soir ; pastille « Jour N » avec l'astre sur son arc. **Les ombres ne tournent pas** (les recalculer sans cesse coûterait trop au téléphone, et leurs bords bougeraient).
- **Dormir** : la nuit, le bouton jaune devant un lit devient « Dormir » (F ou clic droit sur PC) ; écran noir, matin suivant, le potager et la marmite avancent du temps passé. Impossible dans le lit d'un habitant. Le jour, un lit se casse comme avant ; la nuit, seulement au clic gauche ou au doigt posé.
- Basile laisse ce qu'il faisait à la tombée de la nuit et rentre en courant.

### Dragon Quest Builders 1 et 2 sur PC (recherche du 26/12)
D'après des guides et des tests lus par extraits (pages bloquées d'ici) : à vérifier en jouant.
- **Touches PC du 2** : ZQSD (WASD), clic gauche attaquer, clic droit utiliser l'objet, F outil, E interagir, R liste des outils, Maj courir, Ctrl marcher, C tourner l'objet, 1 et 3 regarder en bas / en haut (viser sous soi ou plus haut).
- **Poser** : devant soi par défaut ; regarder en bas et sauter pour monter une colonne ; **garder le bouton en marchant pose en ligne**, sur deux blocs de haut par défaut (un seul avec une autre commande). Gants : ramasser et déplacer sans casser. Truelle : remplacer des blocs.
- **Mode curseur** du 1 sur PC (2024) : casser et poser à la souris sans se placer ; c'est notre mode souris. Vue à la première personne en option dans le 2.
- **Défaut le plus cité** : la caméra dans les lieux étroits et près des grands murs ; notre coupe en grotte y répond.
- **Pièces** : murs de 2 blocs, porte, lumière ; les meubles décident du type (2 lits = chambre, coffre et feux = cuisine), plus de 100 recettes. **Villageois** : ils prennent dans les coffres communs, cultivent, cuisinent et bâtissent les plans ; ils donnent des points de gratitude qui débloquent des recettes. Outils incassables dans le 2.
- **Poser en marchant : fait le 26/12** (même lien, à essayer). Hors mode construction, bouton jaune tenu (F sur PC) : à l'arrêt, un bloc devant, puis la ligne suit le héros à la même hauteur (de côté, à reculons, ou devant en montant dessus) ; déjà en marche, le mur se monte **derrière** lui, coins compris ; au bord du vide, un pont. La marche est calée au quart de tour, donc les murs sont droits. Bouton « 1 ou 2 de haut » (C sur PC, aussi pour le clic droit glissé) et bouton annuler (une colonne à la fois) quand un bloc est en main. Code : `debutLigne`, `suivreLigne`, `colonne` dans `maquettes/blocs.js`. Le mode construction n'a pas changé.
- **À reprendre, par ordre conseillé** : 1. ~~poser en marchant~~ ; 2. ~~pièces reconnues~~ (ci-dessous) ; 3. un ou deux habitants qui s'en servent ; 4. plans à remplir ; 5. gants pour déplacer un meuble.
- Sources : magicgameworld.com (touches), gamefaqs et gamesradar (poser, pièces), rpgsite.net et digitalchumps.com (versions PC, caméra), pcgamer.com (villageois).

## Ennemis et temple (29/12, à essayer)
Demande de l'utilisateur : « quelques ennemis », et surtout des temples à la Zelda, aux blocs incassables.
- **Ennemis** (`maquettes/blocs-ennemis.js`, modèles de KayKit) : la nuit, deux squelettes au plus (trois dès le 3e jour) sortent dans le noir, à plus de 11 cases du héros, des lits et des habitants ; la lumière (7 et plus : torche, lanterne) les arrête, le matin les efface. Quatre autres gardent des grottes (mine, cristal, lave). Ils ne visent que le héros, jamais les habitants, les bêtes ni les constructions, et ne font rien en mode construction. Menu : « Ennemis : quelques-uns / aucun ».
- **Se battre** : le bouton jaune devient « Frapper » près d'un ennemi (F ou clic gauche sur PC), visée assistée en diorama. **Épées** à l'établi (cuivre, argent), sorties toutes seules ; sans épée, l'outil fait l'affaire. Un cœur tombe une fois sur deux.
- **Le temple oublié** (`maquettes/blocs-temple.js`, 6e lieu secret, un par île) : pavillon en surface, escalier, quatre salles de 9 × 9 et un trésor, en **pierre sacrée** : ni pioche, ni dynamite, ni pose, ni seau. A : trois squelettes ; B : deux blocs bleus à pousser sur deux dalles (neuf poussées au plus court, bloc vert pour recommencer) ; C : pierres sur la lave, coffre et clé ; D : le gardien (bouclier levé sauf pendant son coup et juste après ; il le relève après trois coups reçus), puis un raccourci vers la sortie. Trésor : un cœur de plus, l'épée du temple, or et cristaux. Avec « Aucun » ennemi, les salles A et D sont ouvertes.
- **Placement** : `prevoirTemple` avant les arbres, `batirTemple` avant `atteignable()`, qui vérifie son entrée et que les cinq autres coffres restent accessibles malgré les galeries coupées. Trouvé sur 14 îles essayées sur 14, en 0 ou 1 nouvel essai.
- Fabrication des modèles : `outils/blocs-maquette/ennemis.py` → `blocs-donnees2.js` (à charger après `blocs-donnees.js`).
- Leçons : les scripts partagent leurs noms ; la vérification sûre des doublons est `node --check` sur tous les fichiers mis bout à bout. Dans un essai, ne pas dessiner l'image à chaque pas (cent fois plus lent).

## Cœurs et plats (29/12, à essayer)
- **Trois cœurs**, comptés par demis (`maquettes/blocs-coeurs.js`), sous la pastille du jour.
- **Dangers** : chute (rien jusqu'à 4 blocs, un demi-cœur à 5, puis un demi par bloc ; le foin et l'eau amortissent), lave (un cœur, puis retour au dernier sol sûr au lieu du départ), dynamite à moins de 4,5 blocs (un demi à un cœur et demi), manque d'air (12 s, montrées en bulles, puis un demi-cœur toutes les 2 s).
- **À zéro** : écran noir, réveil près de son lit s'il existe encore, sinon au départ. Cœurs pleins, sac gardé.
- **Plats** : chacun rend des cœurs en plus de son bonus (salade et purée 1 ; soupe et velouté 1,5 ; poêlée, omelette et potage 2 ; lait un demi), indiqués dans la marmite et le sac. Dormir les rend tous. **Festin de l'île** (8e recette, assemblée avec les modèles du pack) : tous les cœurs et les trois bonus ; les habitants ne le cuisinent pas.
- **Cœurs de plus** : le premier festin, et quatre fragments (coffres de la grotte de cristal, du lac, de la mine et de la ruine ; compte affiché dans la carte). Cinq cœurs au maximum.
- Leçon : la chute se mesure depuis le point le plus haut ; un déplacement d'un coup (réveil, retour au départ) la remet à zéro, sinon on se blesse en arrivant.

## Métiers et panneaux (29/12, à essayer)
- **Métiers** (`maquettes/blocs-metiers.js`) : fermier (potager et cuisine), mineur, bûcheron, éleveur. Chaque habitant a quatre notes de 1 à 5 étoiles et un goût (♥) ; les points viennent en travaillant, doublés dans ce qu'il aime (`SEUILS`), et l'étoile change sa vitesse (`VIVACITE`) ; dès 4 étoiles, il rapporte parfois un objet de plus. Au départ rien ne change : Basile fermier et Gaspard mineur, 3 étoiles chacun.
- **Choisir** : lui parler, puis la même touche pendant qu'il répond (« Métier ») ; ou au panneau.
- **Bûcheron** : arbres de l'île seulement (jamais ce que le joueur a posé), replante chaque fois, bois au coffre. **Éleveur** : bêtes apprivoisées seulement ; ramasse œufs et champignons, tond, trait (seau vide pris au coffre), remplit l'auge (foin, puis blé, puis légumes s'il en reste plus de 8 au coffre).
- **Panneau** (établi, Meubles, 2 bois ; `sign` du Nature Kit de Kenney, recoloré) : vaut pour la pièce complète avec lit la plus proche, à 4 cases. On y choisit qui loge là ; un lit par personne, celui du joueur mis à part. Sa planche montre les portraits. Panneau retiré ou habitant sans panneau : il garde son lit. On passe à travers, pour ne jamais bloquer une porte.
- Limite : si personne n'est fermier, personne ne cuisine.

## Pistes (à valider)
- **Multijoueur** : faisable en reprenant la liaison de L'atelier en pagaille (`atelier-noel/reseau.js` : code, WebRTC, relais chiffré, relève de l'hôte). Ce fichier est mêlé aux jouets : en sortir la partie liaison dans `commun/`. À envoyer : la graine de l'île, la liste des cases changées, puis chaque bloc et les positions. L'hôte tranche (un bloc ne se ramasse qu'une fois). À prévoir dès le début du jeu : toute modification du monde passe par une seule fonction (`mettre`). Commencer à 2, viser 4.
- **Cultures en 3D plutôt qu'en sprites** (essai fait, voir « Potager ») : le bundle KayKit acheté a carotte, laitue, tomate, oignon, pomme de terre, champignon (Restaurant Bits), parcelle de terre (`dirt_plot`), carotte et laitue (Mystery Series 6), citrouilles (Halloween Bits) ; pas de blé vu. Stades : pousse commune faite à la main, plant moyen, légume mûr. Dessin en `InstancedMesh`.

- **À réfléchir (demandes du 27/12, rien de programmé)**, dans l'ordre conseillé :
  1. ✅ **Grande île** (27/12, section plus haut).
  2. ✅ **Maisons et métiers** (29/12, section « Métiers et panneaux »).
  3. ✅ **Cœurs** (29/12, section « Cœurs et plats »). Idée de départ : 3 au départ, par demi-cœur ; ils ne servent que s'il y a un danger (chute, noyade, ennemis à décider). Les plats rendent des cœurs. Cœur de plus : 4 fragments cachés dans les secrets souterrains, ou un repas de fête cuisiné la première fois.
  - Idées de Claude : lit et couvertures en laine teinte, pêche, gratitude des habitants qui débloque des recettes, plans de maison à remplir, chien de berger, moulin et pain, carte de l'île qui se dessine, fête quand une pièce rare est finie.

## À décider
**S'inspirer de Dragon Quest Builders** (demande du 26/12) : par quoi commencer, voir la liste ci-dessus. But du jeu, nom, multijoueur ; **craft** (envie de l'utilisateur, 26/12) : quoi fabriquer, à la main ou à l'établi ; cultures : durée, arrosage. **Récoltes** (26/12) : cuisiner des plats ; vendre le surplus au marché si le jeu part vers Stardew Valley (pas décidé).
