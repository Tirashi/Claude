# Les Derniers Feux — cahier des charges

**Statut (26/12)** : 🟡 maquette 1 jouable, à juger. Idée choisie par l'utilisateur parmi trois (KayKit + shaders + Blender au besoin). Artefact : https://claude.ai/artifact/Xua88KikiEoZLrumpDwvD1

## L'idée
Tu gardes un feu de camp en forêt jusqu'à l'aube. Les squelettes ne craignent rien dans le noir : on ne peut les frapper que dans la lumière. Le feu baisse sans cesse ; le bois est dans le noir.
**Le choix de chaque instant** : rester défendre, ou partir chercher du bois ? Prendre une bûche ou trois (mains pleines, plus lent et sans hache) ? Dépenser du feu pour le brasier ?

## Règles de la maquette (`maquettes/derniers-feux/regles.js`)
- Une nuit = 3 min (5 à 10 min visées pour le jeu). Perdu si le feu s'éteint ou si le héros tombe (5 cœurs ; un cœur rendu toutes les 9 s près du feu).
- Le rayon de lumière suit la force du feu. La torche éclaire un petit cercle 20 s hors du camp, et se rallume au feu.
- La hache frappe toute seule à portée, mains libres, sur un ennemi éclairé. « Lâcher le bois » (E) libère les mains.
- **Brasier** (Espace) : une onde brûle tout autour du feu, contre 22 de feu.
- Trois squelettes : l'errant, le vif (dès 40 s), le lourd (dès 85 s, 3 coups). Un squelette qui atteint le feu l'étouffe un peu.
- Un don au choix parmi trois à 1 min et à 2 min (six dons).
- Yeux qui brillent = invulnérable ; ils s'éteignent dans la lumière.

## Équilibrage (`node outils/derniers-feux/simuler.mjs`, 24 nuits par style de robot)
Aube atteinte : sans rien faire 0 % (36 s), frileux 0 % (124 s), moyen 13 % (146 s), bon 50 %. Les robots jouent mal : à confirmer par de vraies parties.

## Technique
- Three.js r188, modules ES, sans build. Modèles KayKit tassés par `outils/derniers-feux/modeles.py` (2,2 Mo) ; les mouvements viennent de KayKit, **aucun travail dans Blender** pour cette maquette.
- **Aucune lampe** : le feu, la torche et l'onde sont calculés dans les shaders (`LUM` dans `jeu.js`). Les ombres sont les modèles aplatis au sol à l'opposé du feu, sans carte d'ombres.
- Cendres : le modèle se troue selon un bruit, avec un bord de braise. Une cinquantaine d'appels de dessin, 170 000 triangles.
- Trois ambiances : Forêt, Brume, Neige.

## Si le jeu plaît
Nuits plus longues et plusieurs nuits d'affilée, forêt différente à chaque partie, boss, camp à améliorer entre les nuits, héros au choix, défi du jour (une tentative), et le soin du détail dans Blender (porter une bûche, brandir la torche).
