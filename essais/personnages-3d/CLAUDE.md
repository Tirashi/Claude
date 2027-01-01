# Personnages 3D

## État
- **Statut** : 🧪 essai (31/12)
- **Où on en est** : style « Héroïque » validé (31/12). Base à combiner (homme, femme, 3 visages, 3 coiffures, 3 barbes), puis côté **Kingdoms of Amalur accentué** deux fois (01/01) : cape, épaulières, couleurs ; visages 2, coiffures et barbes refaits.
- **Attend ton avis** : [ce nouveau rendu](https://claude.ai/artifact/PJeTU53e54cYRyyaom7xDX), et la fluidité de la vue Groupe.
- **Prochaine étape** : étape 3, les tenues en 5 parties mélangeables (chevalier et mage d'abord).
- **Liens** : [artefact](https://claude.ai/artifact/PJeTU53e54cYRyyaom7xDX) · fabrication : `outils/personnages-3d/`

## Demande (31/12)
Tester ce qu'on sait faire ; peut-être un **RPG à la troisième personne**, beaucoup de personnages à l'écran.
- **Héros** : homme ou femme (une corpulence chacun), 3 visages par sexe, 3 coupes, 3 barbes ou moustaches (plus « sans »).
- **5 sets mélangeables** (tête, corps, bras, jambes, chaussures) : chevalier, rôdeur, mage (chapeau pointu), barbare, villageois.
- **Armes**, une attaque chacune : épée à deux mains, lance, épée et bouclier, bâton de magie, arc.
- **Mouvements** : repos, marche, course, saut, chute, mort. **Ennemis** : squelette, mage noir, orque.
- Étapes : 1 style · 2 base · 3 sets (chevalier et mage d'abord) · 4 armes · 5 ennemis et foule ; au bout, une page « vestiaire ».

## Fichiers
- Ici : `index.html` + `base.js` (la base) ; `style.html` + `style.js` (maquette de style, foule) ; `styles.js` (matières, lumière) ; `*.glb`. Artefact : `three-r188.js` à côté, importmap en `./three-r188.js`.
- `outils/personnages-3d/` : `base.py` (têtes, coiffures, barbes), `coiffures.py`, `heroique.py` (proportions, corps, peinture), `ornements.py` (armure, rinceau d'or), `bottes.py`, `heros.py … heroique corps`, `villageoise.py … corps`, `alleger.mjs` (« loin »), `tete.py` (`VISAGES` : k1-k3, f1-f3), `forge.py`, `prise.py`, `anims.py`, `vue.cjs`. Commandes en tête des fichiers, Python de la skill `modele-3d`.
- À retélécharger (CC0) : MakeHuman = `anny/data` du paquet PyPI `anny` 0.6.2 ; animations = itch.io, jeux 3408034 et 4221776.

## Pièges
- **Contrôler avec `planche.cjs`** (demande du 01/01) après chaque modèle : 12 vues, zooms visage, mains, pieds, isométrique (`tete` en dernier : 8 vues de la tête), aussi en plein mouvement (`Sword_Attack .45`, `Jog_Fwd_Loop .2`).
- Changer `heros_ech` oblige à refaire **toutes** les pièces (têtes et coiffures comprises).
- **Montage** : corps, tête, coiffure, barbe = 4 fichiers sur un même squelette. Coiffure et barbe sont faites sur le visage 1 ; les formes `v2`, `v3` les ajustent. Barbe teintée comme les cheveux dans `base.js`. La vue Groupe prend les versions `-loin` de **toutes** les pièces (`alleger.mjs` : corps .19 / .25, têtes .16, coiffures et barbes `.30 formes`) : les refaire à chaque changement.
- **Proportions** : `heros_ech()` ; les mouvements restent valables, mais la hauteur du bassin se multiplie par `userData.hanche`, sinon les pieds s'enfoncent.
- **Tête et mains** : anatomie de MakeHuman, jamais en volumes simples (refusé). Cheveux en rubans fins (`Rubans`), jamais en grosses mèches (refusé).
- **Tenir un objet** : manche centré sur `Prise(...).H`, pose écrite dans le modèle ; `anims.glb` n'a pas de piste de doigts. Garde à plus de 8 cm du centre de la main.
- À animer : arc, lance, deux mains.
