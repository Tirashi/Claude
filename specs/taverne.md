# La taverne — cahier des charges

**Statut (26/12)** : 🟡 maquette 1 jouable, à juger. Nom provisoire. Artefact : https://claude.ai/artifact/U4m4JfWF61n14RmHsQ1ep1

## L'idée (de l'utilisateur, 26/12)
Jeu de gestion **multijoueur** : on tient une taverne. On place tables, chaises, chambres… ; on gère la cuisine, avec des ingrédients simples au début puis des recettes un peu plus compliquées ; on débloque des agrandissements, on aménage plus de chambres et la partie restauration ; petit potager pour que la matière première coûte moins cher.

## La maquette (`maquettes/taverne/`)
- **Le matin**, sans chrono : meubles (petite et grande tables, chambre, tonneau à bougies ; glisser pour placer, toucher pour déplacer ou vendre), marché, potager (carottes en 1 jour, tomates en 2), travaux (2e marmite, four à pain, parcelle, salle agrandie).
- **Le soir**, environ 1 min 30 : on touche ce qu'on veut faire, le personnage y va ; jusqu'à 4 gestes à la suite, deux mains. Les clients s'assoient, commandent, s'impatientent, mangent, paient ; on débarrasse. Une partie d'entre eux dort sur place si une chambre est libre (14 po au matin).
- Recettes : cidre ; soupe (carotte) ; ragoût (viande + carotte, jour 2) ; tarte (pâte + tomate, avec le four). Une cuisson = deux portions.
- Objectif d'essai : 4 étoiles et 2 chambres au soir 5.
- « Avec Lise » : un coéquipier simulé, pour sentir le jeu à deux. **Pas de vrai réseau dans la maquette.**
- Styles : **Veillée** (feu et nuit), **Grand jour** (clair, vue presque plate), **Album** (dessin animé à contours).

## Équilibrage (`node outils/taverne/simuler.mjs`)
Ajouter des tables sans renforcer la cuisine fait fuir les clients (22 perdus au 5e soir) ; renforcer d'abord la cuisine rapporte le plus. À deux, environ 40 % de clients servis en plus.

## À décider si l'idée plaît
Style ; soir en direct ou plus tranquille ; combien de joueurs, et rôles ou non ; taverne partagée ou une par joueur ; matin à plusieurs (bourse commune) ; étage pour les chambres. Réseau : reprendre celui de L'atelier en pagaille (code d'invitation, relais chiffré) ; les règles ne reçoivent que des ordres, un hôte peut donc les calculer pour tous.
