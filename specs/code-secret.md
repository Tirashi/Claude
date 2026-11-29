# Code secret (cahier des charges, 28/11)

**Idée** : un Mastermind à gemmes ; maquette dans [quatre jeux](https://claude.ai/artifact/C42vKAzCfwk77Rb1LanWb2). Retour de l'utilisateur (28/11) : les pastilles classiques ne se comprennent pas (leur ordre ne correspond pas aux gemmes) → deux niveaux.

## Jeu (`code-secret/`)
- 4 gemmes parmi 6 couleurs (répétitions permises), 8 essais.
- **Normal** : chaque gemme posée reçoit son indice (✓ bonne place, ~ ailleurs, ✕ absente), calculé en deux passes (les bien placées d'abord).
- **Difficile** : pastilles classiques (nombre de bien placées / de mal placées), avec le texte « n bien · n mal ».
- Score = essais × 1000 + secondes (999 au plus), le plus petit gagne. Classements `best:N`, `best:D`, `dailyN:<aaaammjj>`, `dailyD:<aaaammjj>`.
- Code du jour : même code pour tous les niveaux (graine = date), une tentative classée par jour et par niveau, reprise au même temps (`codesecret.jourRun`) ; un échec ferme la tentative classée du jour (`-1` dans `codesecret.jour`) ; ensuite le jour se rejoue hors classement.
- **Styles** (`codesecret.style`) : atelier (moderne) et taverne (bois). **Thème** : Auto · Clair · Sombre.
- Objet `window.CodeSecret` pour les tests (`retour`, `secretDuJour`…).

## Plus tard
Mode 5 gemmes sur 8 couleurs, indice qui élimine une couleur, solveur sous Node pour vérifier que 8 essais suffisent.
