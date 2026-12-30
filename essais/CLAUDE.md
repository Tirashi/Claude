# Essais — règles du dossier

Un essai = un dossier `essais/<nom-de-code>/`, créé **dès la première maquette**. Aucune limite de nombre ; un essai peut dormir (💤) sans être en retard.
- **Nom de code** : court, neutre (pas le thème ni une mécanique, qui peuvent changer), et **il ne change jamais**.
- **Demandé** : un `CLAUDE.md` avec la partie « État » ci-dessous, et les **crédits** des ressources dans `credits/index.html` dès l'ajout.
- **Pas demandé** : accueil, `sw.js`, tests, étiquette, README. Cahier des charges `specs/<nom-de-code>.md` seulement s'il y a beaucoup à noter.
- Les maquettes d'avant le 30/12 restent dans `maquettes/` ; on ne les déplace qu'en reprenant le projet, et seulement si c'est utile.
- **Validé** : `git mv` du dossier vers la racine sous le nom du jeu, nom de code noté dans son `CLAUDE.md`, puis skill `ajouter-un-jeu`.
- **Arrêté** : statut 💤 et la raison ; on n'efface rien.

Modèle (les cinq lignes sont lues par `node outils/projets.js`) :
```
# <Nom affiché>

## État
- **Statut** : 🧪 essai (JJ/MM)
- **Où on en est** : une phrase, dernière décision comprise.
- **Attend ton avis** : ce que l'utilisateur doit juger, ou « rien ».
- **Prochaine étape** : une phrase, ou « aucune ».
- **Liens** : [artefact](…) · [cahier des charges](…)
```
Statuts : 🧪 essai · 🔨 en construction · ✅ terminé · 💤 en sommeil.
