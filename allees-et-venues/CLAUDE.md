# Allées et Venues : consignes du dossier
Jeu de routes (cahier des charges [`specs/allees-et-venues.md`](../specs/allees-et-venues.md)). Scripts classiques, pas de build.
- `index.html` : écrans en HTML (menu, pause, fin de semaine, fin de partie, aide) et barres du haut et du bas ; `style.css` : thèmes par variables (`html.sombre`) ; `jeu.js` : tout le jeu (carte en canvas 2D, simulation, menus) ; `fiche.js` : fiche de l'accueil, transfert `LUDO1-`.
- `window.Allees` sert aux tests : `demarrer(id, true)`, `demo()` (relie chaque maison), `etape(dt)`, `etat()`, `relier`, `geom()`.
- Grille 14 × 22 ; `S.ouv` = zone ouverte (7 × 9 au départ, s'agrandit à chaque fin de semaine par `agrandir()`), `S.cam` = caméra qui la suit ; `ouvert(x, y)` borne la pose, les apparitions et le tracé.
- Départ : `choisirDepart(eau)` choisit le morceau 7 × 9 (terre d'un seul tenant, un peu d'eau) ; `composantes()` ; les 6 premiers bâtiments sur `S.terreDepart`, puis jamais sur un îlot (`S.compTaille` < 8).
- Tracé : `pointermove` s'arrête contre un bâtiment (`doigt.stop`) ; rendu : routes en segments (bout au bord du terrain du bâtiment), terrains dessinés entre le liseré et le blanc des routes, parkings dans le terrain des commerces ; voile de la zone fermée avec fondu (`S.ouvAt`).
- Trafic : `S.occ` (voitures par case), `S.chaud` (occupation lissée, couleur des routes), phase de voiture `file` (attend sur la route devant un commerce complet), `chercher` = Dijkstra avec `gene()`, `gererFiles()`, `majTrafic()`.
- Simulation sans rendu : `etape(dt)` avance en secondes de jeu ; trois flux de hasard séparés (apparitions, délais, cartes) pour que la carte du jour soit la même pour tous.
- Sauvegardes : `allees.cartes`, `allees.jour`, `allees.jourRun`, `allees.theme`, `allees.aide`.
- Pièges : le fichier local est lu sans doctype (noms de classes CSS insensibles à la casse : pas de `.D` à côté de `.d`) ; `const top` est interdit en haut de script (collision avec `window.top`) ; étiquette et jaquette faites par capture de la carte « La Rivière » (`Allees.demo()`).
- Reste : classements, rond-points / sens uniques / feux, heures des besoins, sons.
