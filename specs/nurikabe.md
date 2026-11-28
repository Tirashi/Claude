# Nurikabe (cahier des charges, 28/11)

**Idée de l'utilisateur** (27/11) ; maquettes : [quatre jeux](https://claude.ai/artifact/C42vKAzCfwk77Rb1LanWb2) puis [Nurikabe en carte](https://claude.ai/artifact/Ezd5CSNbvSxKKkkDKsQ96z) (`maquettes/nurikabe-carte.html`). Le pack LPC Overworld, essayé d'abord, a été refusé (« ça rend pas bien du tout »).

## Règles
Les chiffres sont des villages : l'île qui l'entoure compte autant de cases (lui compris), collées par les côtés. Un seul chiffre par île, deux îles ne se touchent jamais, toute la mer forme un seul morceau, aucun carré de 2 × 2 cases de mer.

## Jeu (`nurikabe/`)
- Toucher une case : inconnu → mer → terre → inconnu. Le chiffre devient vert (île de la bonne taille) ou rouge (trop grande, ou touche une autre île) ; un carré de mer 2 × 2 est barré de rouge. La partie se termine seule quand la mer est juste.
- Niveaux : Initiation 4 × 4, Facile 5 × 5, Moyen 7 × 7, Difficile 9 × 9. Défi du jour : 9 le dimanche et le samedi, 5 le lundi et le mardi, 7 les autres jours, même grille pour tous (graine = date), une seule tentative classée, reprise au même temps (`nurikabe.jourRun`), puis le jour se rejoue hors classement.
- Temps = chrono + 30 s par indice ; un record de niveau ne compte que sans indice. Classements `best:<taille>` et `daily:<aaaammjj>` (temps).
- **Styles** (`nurikabe.style`) : parchemin (encre sur papier, mer lavée de bleu) et atlas colorié (aplats clairs, navires en couleur). **Thème** (`nurikabe.theme`) : Auto · Clair · Sombre, pour les deux styles (le parchemin sombre est une carte de nuit, l'atlas sombre une mer d'encre bleue).
- Décor : la case reçoit une forêt, une colline, une montagne, un rocher, un palmier ou une tente d'après son numéro ; la mer reçoit des vagues et parfois un navire, une baleine, des poissons, un serpent de mer ou des rochers (la baleine, les poissons et le serpent sont dessinés par le code).

## Grilles
`nurikabe/grilles.js` : 24 grilles 4 × 4, 60 en 5 × 5, 60 en 7 × 7, 40 en 9 × 9, chacune à **solution unique** (solveur exhaustif de `outils/nurikabe-generer.js`). Régénérer : `node outils/nurikabe-generer.js` ; vérifier : `node outils/nurikabe-generer.js verifier`. `outils/logique.js` contrôle que chaque solution stockée termine la partie et respecte les chiffres.

## Images
Cartography Pack (icônes, parchemin) et Pirate Pack (navires) de Kenney, CC0, regroupés en un atlas dans `images.js` (cités dans `credits/index.html`).

## Plus tard
Pieuvre du pack LPC (non utilisée), grilles plus grandes ou plus dures, sons, drag pour peindre plusieurs cases.
