# Allées et Venues : consignes du dossier
Jeu de routes ([cdc](../specs/allees-et-venues.md)). Scripts classiques, pas de build.
- `index.html` (écrans, barres) ; `style.css` (thèmes `html.sombre`) ; `jeu.js` (carte en canvas, simulation, menus) ; `fiche.js` (accueil, `LUDO1-`).
- `window.Allees` pour les tests : `demarrer(id, true)`, `demo()` (relie de porte à porte), `etape(dt)`, `etat()`, `chercher`, `geom()`.
- Grille 14 × 22 ; `S.ouv` = zone ouverte (7 × 9, un pas par jour dès la semaine 2, `agrandirPas`), `S.cam` = caméra ; `choisirDepart` choisit le départ, les 6 premiers bâtiments sur `S.terreDepart`.
- **Portes** : `b.px, b.py` (case de la porte, `S.reserve`) ; seule une route sur la porte relie ; `chercher` = Dijkstra porte à porte, chemin qui part du bord du terrain (`DEMI_M`, `DEMI_C`).
- Parking : `loc2carte`, `entrerBaie`, `suivreWp` ; phases de voiture `aller`, `file`, `gare`, `service`, `sortie`, `retour` ; `b.baies` ; maisons = `dessinerMaison` (toit à deux pans).
- Priorité à droite : `doitCeder`, `nbVoies`, `v.cede` ; virages : `poseVoiture` (Bézier) ; commerces en file : `placerType`, `S.enAttente`.
- Voitures : `vitesseCible`, phase `file`, trafic par sens (`S.occD`), voie de droite.
- Carte aléatoire : `nouvellePartie("alea", 0, graine)` ; pause active (`pointerdown` accepté en pause) ; bulles : `b.dem`, `bulleIcone`.
- Liens : `S.lien` (8 bits, `DIRS`, `lier`, `liee`) posés par `tracer(..., true)` ; diagonales : `diagonalePossible`.
- Autoroutes : `S.viaducs`, `poserAutoroute`, `surViaduc`, `VIT_AUTO` ; outil `auto`. Équipements : `S.equip` (1 feu, 2 rond), `placerEquip`, `etatFeu`, outils `feu` et `rond` (outil réel `equip`).
- Gestes : `ptrs`, `majGeste` (deux doigts), défilement au bord dans `boucle`. Paysage : `redim` (classe `html.paysage`), `vz` (zoom), `majOrientation` ; PC : molette, clic droit, clavier (`keydown`).
- Voitures en file : `voitureDevant`, `GAP_MIN` ; parking : place libre la plus à droite (`entrerBaie`) ; rond-point : arc `RAYON_ROND` dans `poseVoiture` ; feux : `pastilleFeu` (4 coins) ; vitesse = bouton du haut `b-vit` ; case libérée : `S.libreAt`.
- Fin de partie : `densifier`, `agrandirCommerce`, `reconvertir`.
- Zone double : `S.zones`, `S.slots`, `ajouterZoneDouble`, `arriveeSecond`.
- Rendu : segments, ponts, terrains, volumes des commerces (`volume`, `FORMES`).
- `effets.js` : `window.Fx` (sons synthétisés, musique, vibrations ; réglages `allees.reg`, muets sans toucher préalable) ; effets visuels `S.fx` dans `jeu.js`.
- Sauvegardes `allees.*`.
- Pièges : fichier local sans doctype (classes CSS sans casse) ; pas de `const top` ; étiquette = capture de `demo()`.
