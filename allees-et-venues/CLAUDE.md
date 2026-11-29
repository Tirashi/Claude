# Allées et Venues : consignes du dossier
Jeu de routes ([cdc](../specs/allees-et-venues.md)). Scripts classiques, pas de build.
- `index.html` (écrans, barres) ; `style.css` (thèmes `html.sombre`) ; `jeu.js` (carte en canvas, simulation, menus) ; `fiche.js` (accueil, `LUDO1-`).
- `window.Allees` pour les tests : `demarrer(id, true)`, `demo()` (relie de porte à porte), `etape(dt)`, `etat()`, `chercher`, `geom()`.
- Grille 14 × 22 ; `S.ouv` = zone ouverte (7 × 9, un pas par jour dès la semaine 2, `agrandirPas`), `S.cam` = caméra ; `choisirDepart` choisit le départ, les 6 premiers bâtiments sur `S.terreDepart`.
- **Portes** : `b.px, b.py` (case de la porte, `S.reserve`) ; seule une route sur la porte relie ; `chercher` = Dijkstra porte à porte, chemin qui part du bord du terrain (`DEMI_M`, `DEMI_C`).
- Parking : `loc2carte`, `entrerBaie`, `suivreWp` ; phases de voiture `aller`, `file`, `gare`, `service`, `sortie`, `retour` ; `b.baies` ; maisons = `dessinerMaison` (toit à deux pans).
- Priorité à droite : `doitCeder`, `nbVoies`, `v.cede` ; virages : `poseVoiture` (Bézier) ; commerces en file : `placerType`, `S.enAttente`.
- Voitures : `vitesseCible` (virages, arrivée), phase `file` devant un commerce complet, trafic par sens (`S.occD`), voie de droite au rendu.
- Liens : `S.lien` (bit par sens, `lier`, `liee`) posés par `tracer(..., true)` ; deux cases voisines ne sont reliées que si on a tracé de l'une à l'autre.
- Tracé : `pointermove` s'arrête contre un bâtiment ; rendu : segments, ponts à contour sombre, terrains, parkings.
- Hasard en trois flux (apparitions, délais, cartes). Sauvegardes `allees.*`.
- Pièges : fichier local sans doctype (classes CSS insensibles à la casse) ; pas de `const top` ; étiquette par capture de « La Rivière » (`demo()`).
- Reste : classements, rond-points, sens uniques, heures des besoins, sons.
