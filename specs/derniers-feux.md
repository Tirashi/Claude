# Les Derniers Feux — cahier des charges

**Statut (26/12)** : 🟡 maquette 1 jouable, à juger. Idée choisie par l'utilisateur parmi trois (KayKit + shaders + Blender au besoin). Artefact : https://claude.ai/artifact/Xua88KikiEoZLrumpDwvD1

## L'idée
Tu gardes un feu de camp en forêt jusqu'à l'aube. Les squelettes ne craignent rien dans le noir : on ne peut les frapper que dans la lumière. Le feu baisse sans cesse ; le bois est dans le noir.
**Le choix de chaque instant** : rester défendre, ou partir chercher du bois ? Prendre une bûche ou trois (mains pleines, plus lent et sans hache) ? Dépenser du feu pour le brasier ?

## Règles de la maquette (`maquettes/derniers-feux/regles.js`)
- Une nuit = 3 min (5 à 10 min visées pour le jeu). Perdu si le feu s'éteint ou si le héros tombe (5 cœurs ; un cœur rendu toutes les 9 s près du feu).
- Le rayon de lumière suit la force du feu. La torche éclaire un petit cercle 20 s hors du camp, et se rallume au feu.
- **Frapper** (bouton, toucher bref, clic ou Espace) : la hache vise l'ennemi le plus proche. Dans la lumière elle blesse, dans le noir elle rebondit et un message le dit. Frapper les bras chargés fait lâcher le bois.
- Un squelette lève son arme une demi-seconde avant de toucher : on peut reculer ou frapper le premier.
- **Début guidé** (première partie seulement, nuit arrêtée) : aller chercher une bûche, la rapporter, abattre un squelette dans la lumière.
- **Brasier** (E) : une onde brûle tout autour du feu, contre 22 de feu.
- Trois squelettes : l'errant, le vif (dès 40 s), le lourd (dès 85 s, 3 coups). Un squelette qui atteint le feu l'étouffe un peu.
- Un don au choix parmi trois à 1 min et à 2 min (six dons).
- Yeux qui brillent = invulnérable ; ils s'éteignent dans la lumière.

## Équilibrage (`node outils/derniers-feux/simuler.mjs`, 24 nuits par style de robot)
Aube atteinte (durée médiane) : rien 0 % (25 s), frileux 4 % (118 s), moyen 42 % (170 s), bon 63 % (180 s). À confirmer par de vraies parties.

## Technique
- Three.js r188, modules ES, sans build. Modèles KayKit tassés par `outils/derniers-feux/modeles.py` (2,2 Mo) ; les mouvements viennent de KayKit, **aucun travail dans Blender** pour cette maquette.
- **Aucune lampe** : le feu, la torche et l'onde sont calculés dans les shaders (`LUM` dans `jeu.js`). Les ombres sont les modèles aplatis au sol à l'opposé du feu, sans carte d'ombres.
- Cendres : le modèle se troue selon un bruit, avec un bord de braise. Une cinquantaine d'appels de dessin, 170 000 triangles.
- Trois ambiances : Forêt, Brume, Neige.

## Si le jeu plaît
Nuits plus longues et plusieurs nuits d'affilée, forêt différente à chaque partie, boss, camp à améliorer entre les nuits, héros au choix, défi du jour (une tentative), et le soin du détail dans Blender (porter une bûche, brandir la torche).

## Retours du 26/12 sur la première version (faits)
« Très brouillon » : yeux pas à leur place, flamme détachée de la torche, on ne comprenait pas que la hache frappait seule. Corrigé : lueurs accrochées à l'os de la tête, torche tenue droite (dans le dos quand on porte du bois) et flamme sur sa pointe, vrai coup de hache avec cible cerclée et traînée, début guidé, décor allégé, messages dans un bandeau, caméra plus basse. **Leçon** : une action automatique doit être évidente à l'écran, sinon la donner au joueur.
