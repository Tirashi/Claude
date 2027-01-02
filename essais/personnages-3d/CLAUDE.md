# Personnages 3D

## État
- **Statut** : 🧪 essai (31/12)
- **Où on en est** : style « Héroïque » et base validés (01/01). **Étape 3, première moitié faite** : tenues en 5 parties mélangeables (chevalier et mage pour les deux sexes, villageoise ; **rôdeur et rôdeuse le 02/01**), page devenue le **vestiaire**. **Essai de l'arc fait** (les deux sexes, avec toutes les tenues), vue « Action ».
- **Attend ton avis** : le **rôdeur et la rôdeuse** (02/01), le plastron en plaques et le nouveau heaume, [la page](https://claude.ai/artifact/PJeTU53e54cYRyyaom7xDX), et la fluidité de la vue Groupe (60 images par seconde avant le rôdeur).
- **Prochaine étape** : barbare, villageois homme (images de référence Amalur : cuir clouté, bandoulière, capuche à bandeau de métal, tunique lacée) ; les autres armes par la même méthode (KayKit : `Melee_2H_*`, `Ranged_Magic_*`, squelettes : `Skeletons_*`).
- **Liens** : [artefact](https://claude.ai/artifact/PJeTU53e54cYRyyaom7xDX) · fabrication : `outils/personnages-3d/`

## Demande (31/12)
Tester ce qu'on sait faire ; peut-être un **RPG à la troisième personne**, beaucoup de personnages à l'écran.
- **Héros** : homme ou femme (une corpulence chacun), 3 visages par sexe, 3 coupes, 3 barbes ou moustaches (plus « sans »).
- **5 sets mélangeables** (tête, corps, bras, jambes, chaussures) : chevalier, rôdeur, mage (chapeau pointu), barbare, villageois.
- **Armes**, une attaque chacune : épée à deux mains, lance, épée et bouclier, bâton de magie, arc.
- **Mouvements** : repos, marche, course, saut, chute, mort. **Ennemis** : squelette, mage noir, orque.
- Étapes : 1 style · 2 base · 3 sets (chevalier et mage d'abord) · 4 armes · 5 ennemis et foule ; au bout, une page « vestiaire ».

## Fichiers
- Ici : `index.html` + `base.js` (le vestiaire) ; `style.html` + `style.js` (maquette de style, foule) ; `styles.js` (matières, lumière) ; `arc.js` (arc en main, corde, flèche) ; `*.glb`. Artefact : `three-r188.js` à côté, importmap en `./three-r188.js`.
- `outils/personnages-3d/` : `base.py` (têtes, coiffures, barbes), `coiffures.py`, `heroique.py` (proportions, corps, peinture), `ornements.py` (armure, rinceau d'or), `bottes.py`, `coffre.py` (cuirasse de plaques), `heaume.py`, `rodeur.py` (rôdeur et capuche), `heros.py`, `villageoise.py`, **`tenues.py`** (une tenue → `<tenue>-<partie>-<h ou f>.glb`), `gabarit.py` (report d'une tenue de l'homme sur la femme), `alleger.mjs` (« loin »), `tete.py` (`VISAGES` : k1-k3, f1-f3), `forge.py`, `prise.py`, `anims.py`, `kaykit.py` (mouvements KayKit → notre squelette), `arc.py` (arc, flèche, carquois), `vue.cjs`. Commandes en tête des fichiers, Python de la skill `modele-3d`.
- À retélécharger (CC0) : MakeHuman = `anny/data` du paquet PyPI `anny` 0.6.2 ; animations = itch.io, jeux 3408034, 4221776 et 3887237 (KayKit).

## Pièges
- **Contrôler avec `planche.cjs`** après chaque modèle : 12 vues, zooms visage, mains, pieds, isométrique (`tete` en dernier : 8 vues de la tête), aussi en plein mouvement (`Sword_Attack .45`, `Jog_Fwd_Loop .2`).
- **Pas de trou aux articulations** (signalé le 02/01) : contrôle obligatoire de chaque nouvelle tenue **mélangée aux bras et jambes des autres**, avec `joints.cjs <png> <normal|dedans> '<hash>'…` (24 vues en mouvement ; `dedans` peint l'intérieur des pièces en rose). Le corps ferme lui-même son épaule : `rotule` (boule sur l'articulation), ou `gousset` de mailles et `cordon` pour la cuirasse. Deux couches qui se recouvrent doivent avoir **les mêmes attaches aux os** (cordon = celles de la cuirasse ; robe = celles de la pèlerine), sinon elles se traversent en bougeant.
- **Armure pas collée au corps** (demande du 02/01) : les plaques se posent sur le **coffre** lisse de `coffre.py`, jamais sur la forme des muscles ou des seins ; l'acier reste rigide, seules les lames du ventre plient. Référence : le guerrier en plaques des images d'Amalur.
- **Premier casque gardé** pour plus tard (demande du 02/01) : `reserve-casque-nasal-*.glb`, refait par `tenues.py … chevalier-h tete nasal` ; la page ne le propose pas.
- **Rôdeur** : gilet et bandoulières posés sur le coffre ; la barbe longue et les cheveux longs passent devant le chèche (`avance`, `devant` dans `base.js`) ; `clair` éclaircit un fond d'emmanchure trop sombre, qui faisait croire à un trou. Un nom de pièce nouveau doit être rangé dans `ZONE`, sinon il ne suit pas la femme.
- Changer `heros_ech` oblige à refaire **toutes** les pièces (têtes et coiffures comprises).
- **Montage** : 5 parties + arme + tête + coiffure + barbe, sur un même squelette. Le fichier `corps` porte la pose des doigts (`mains.repos`, `mains.prise`), le fichier `tete` le plan qui coupe les cheveux sous le chapeau (`coiffe` ; casque = cheveux cachés).
- **Mélanges** : tout ce qui entre dans une autre partie (pantalon dans la botte, manche dans l'épaule) doit y être plus mince ou refermé. Pas d'épée pour la femme (prise pas encore adaptée). Coiffure et barbe sont faites sur le visage 1 ; les formes `v2`, `v3` les ajustent. Barbe teintée comme les cheveux dans `base.js`. La vue Groupe prend les versions `-loin` de **toutes** les pièces (`alleger.mjs` : tenues .22, torse du chevalier .148, son heaume .16, têtes .16, coiffures et barbes `.30 formes`) : les refaire à chaque changement.
- **Proportions** : `heros_ech()` ; homme athlétique, sans épaules de colosse (refusé le 01/01 : ça se voyait sous la robe du mage ; juger la carrure **sans armure**) ; les mouvements restent valables, mais la hauteur du bassin se multiplie par `userData.hanche`, sinon les pieds s'enfoncent.
- **Tête et mains** : anatomie de MakeHuman, jamais en volumes simples (refusé). Cheveux en rubans fins (`Rubans`), jamais en grosses mèches (refusé).
- **Tenir un objet** : manche centré sur `Prise(...).H`, pose écrite dans le modèle ; `anims.glb` n'a pas de piste de doigts. Garde à plus de 8 cm du centre de la main.
- **Arc** : corps et jambes viennent de KayKit ; les deux bras et l'appui des pieds sont **recalculés à chaque image** dans `arc.js`, pour tomber juste sur la poignée et la corde quel que soit le corps. Instants du tir : `ARC` (`kaykit.py`) et `LACHE` (`arc.js`) doivent rester d'accord. Contrôle : `CONTROLE.acoups('Arc_Tir')` (rotation entre deux images, 13° au plus) et `CONTROLE.mesure()` : à pleine allonge, coude sous 7°, poignet sous 5°, semelles à 0 mm (demande du 02/01 : bras tendu, **main dans l'axe de l'avant-bras** = `droit()`, pieds à plat = `pieds()`).
