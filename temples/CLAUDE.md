# Ruines et Artéfacts (dossier temples/) — notes pour Claude

## État
- **Statut** : 💤 en sommeil (31/12), abandonné sous cette forme
- **Où on en est** : la Crypte jouable (6 salles, 05/12) ne plaît pas à l'utilisateur ; retirée de l'accueil (v247), page encore ouvrable par son adresse. Pour la remettre : `fiche-retiree.txt` redevient `fiche.js`, puis accueil et `sw.js`.
- **Attend ton avis** : rien.
- **Prochaine étape** : aucune ; piste : le refaire en 3D (nouvel essai, maquette d'abord).
- **Liens** : [cahier des charges](../specs/temples.md) · [artefact](https://claude.ai/artifact/EkAxtvhaCPZfwsWvP4wdCm)

## Notes
Aventure façon Zelda (démo). Cahier des charges : [`specs/temples.md`](../specs/temples.md). Canvas 2D 480 × 432 (10 × 9 cases de 48 px), scripts classiques.
- `donnees.js` : `window.TEMPLES.crypte`, les salles du temple (grille `gx, gy`, carte de 6 lignes × 8 colonnes, portes `open / shut / lock / boss / exit` sur N S E W, ennemis `[type, colonne, ligne, échelle, pv]`, coffre `{objet, c, r}`). Légende de la carte : `.` sol, `~` eau, `b` pont, `P` sarcophage, `T` torche, `L` levier, `S` pointes. Une porte N ou S fait 2 cases (colonnes 4 et 5), E et W 2 cases (lignes 3 et 4) ; la salle voisine est celle de la case voisine sur la grille.
- `jeu.js` : moteur (état `P` sauvé dans `temples.partie` à chaque changement de salle, coffre = objet `cle / boom / grandecle`, boomerang qui étourdit et tire le levier, gardien qui charge puis s'assomme contre un mur). `window.Temples` : `etat()`, `entrer(id, côté)`, `tuer()`, `commencer`, `lire`.
- `img/` : `hero, zombie, squelette, orc` (planches LPC, cases de 128 px, marche à y = 0, coup 512, blessure 1024, lancer 1536) fabriquées par `outils/temple-maquette/lpc-temple.py` puis `exporter-img.py` (il faut le dépôt LPC cloné) ; `md1, md3, ms1` = planches des packs Medieval Dungeon (B-01, B-03) et Sewer (B-01) de comshadow (quantifiées en 256 couleurs) ; `boomerang` et `coeur` de Dungeon Crawl.
- Pièges : un test de combat avec un bot qui ne vise qu'une direction meurt (normal) ; `hero.thr` doit être remis à 0 (une valeur négative est « vraie »). Textes : police système, pas de Press Start 2P.
- Tests : `window.Temples` dans `outils/fumee.js` (page seulement) et la sauvegarde dans `outils/logique.js` (LUDO1-).
