# Terres franches — notes pour Claude

## État
- **Statut** : 💤 en sommeil (30/12)
- **Où on en est** : ères 1 et 2 finies, carte de la forêt de l'ère 3 faite (13/11) ; démo.
- **Attend ton avis** : l'ère 2, sur le téléphone.
- **Prochaine étape** : ère 3, temps 2 : petite ville, cristaux, bibliothèque, mage, marché ; puis simulateur (Opus).
- **Liens** : [cahier des charges](../specs/terres-franches.md)

## Notes
Colonie incrémentale ; ère 1 (campement → village → Charte), puis Lois et nouvelle colonie. Cahier des charges : [`specs/terres-franches.md`](../specs/terres-franches.md).
- `donnees.js` (`window.TerresDonnees`) : **tous les nombres** ; `ERE2` = ce que la côte change (fusionné par `R.reglages(mods, ere)`).
- `carte.js` (`window.TerresCarte`, aussi sous Node) : `CARTES[1]` vallée, `[2]` côte, `[3]` forêt (grilles en texte, case = 32 px) ; `LOTS`, `proposer`, `routes(S)`, `postes`. Règles : `CARTE.de(S)` ; écran : carte affichée, `utiliser(n)`.
- `regles.js` (`window.TerresRegles`, aussi sous Node) : `creer`, `pas`, ordres (erreur ou null), `taux`, pillards, `horsLigne`, `robot` ; prestige : `prendreLoi`, `recompense`, `nouvelleColonie` (`S.ere`, `S.lois`).
- `jeu.js` (`window.Terres`) : dessin, villageois (`AG`), caméra, toucher, sauvegardes `terres.partie`, `terres.lois`, `terres.vallee` ; `fonder`, `visiter` (`REEL` = partie en cours). `ecran.js` : interface. `vie.js` : saisons, météo, bêtes.
- Images : `img/*.png` + `atlas.js`, `villageois.js` (`outils/terres-maquette/atlas.py`), `soldats.js` (`lpc-soldats.py`) ; packs hors du dépôt.
- Tests : `outils/terres-simulateur.js` (dans `verifications.js`), bloc dans `fumee.js`. PC (≥ 900 px) : `grand`, `COLONNE`.

## Pièges
- `GRILLE` : minuscule = terrain, `^` tente, `,` sable, K L garnison, G guet, M port, Z grotte, C cercle ; garder des ruelles. `preparerCarte` (jeu.js) refait masques et arbres.
- Le pionnier est `AG[0]` (`rang(i)`) ; `PI` ne se dessine qu'avant le premier villageois.
- Pillards : le combat est dans `regles.js` ; `BANDE` de `jeu.js` n'est que le dessin (arrive à `S.raid.proch`).
- Stock : `R.capacite` = base × 2^niveau du grenier / de l'aire. Lois et ordonnances : mêmes clés, lues par `R.eff`.
- Changer un nombre : relancer le simulateur (cibles du cahier vérifiées). Changer la carte : les contrôles de la carte (portes reliées, pas de détour).
