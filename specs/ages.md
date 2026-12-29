# Les trois âges (nom provisoire)

RTS pour PC façon *Age of Empires*, idée de l'utilisateur du 28/12. Demande de départ : du Moyen Âge à notre époque (soldats, bateaux, avions, bâtiments, tours, remparts). Aucun pack 3D trouvé ne couvre tout cela.

## Décisions
- 28/12 : portée réduite à ce qu'on a déjà, soit **trois âges** : Bois, Châteaux, Poudre.
- 28/12 : **pas de gameplay** avant d'avoir jugé si les modèles donnent quelque chose de propre. La maquette est donc un simple inventaire par âge, avec une critique.
- 29/12, avis sur la vitrine : pas convaincant en l'état, **le manque de cavalerie gêne vraiment**. Piste de l'utilisateur, à confirmer : **plus d'âges**, une recherche à la *Civilization* ; lanceurs de cailloux et fusiliers peuvent alors se côtoyer.

## Vitrine (28/12)
`maquettes/ages/`, [artefact](https://claude.ai/artifact/71zz11XqoYKve3pnWJZoBi), à juger. Trois âges, cinq familles (bâtiments, défenses, armée, engins, bateaux), tout à la même échelle ; modèles manquants montrés en pointillé.
- Bois et Châteaux : Ultimate Fantasy RTS (Quaternius), deux âges et trois niveaux pour la plupart des bâtiments, murs assortis.
- Poudre : Medieval Hexagon Pack (KayKit), tour à canon ; fort et navires du Pirate Kit (Kenney).
- Personnages : KayKit, même squelette ; armes posées dans `handslot.r` / `handslot.l`, échelle 0,17.

## Critique
- **Oui** : changement d'âge lisible, armées à pied des deux premiers âges, engins (bras séparés, à animer par le code), mélange Quaternius et KayKit.
- **Tout juste** : armée de la Poudre (un seul vrai soldat, décliné), architecture de la Poudre (bourg médiéval avec canons).
- **Non en l'état** : cavalerie (collage cheval Quaternius et personnage KayKit), combat naval, ton historique sérieux. Remparts de Kenney à écarter (orange et mauve).
- Conseil : ton assumé de figurines, première version sans marine ni cavalerie.
- À mesurer avant de concevoir le jeu : nombre de soldats animés à l'écran (5 000 à 9 000 triangles chacun).
- Couleurs des camps : teinter la texture en n'attrapant que l'uniforme (rouge saturé, ni trop clair ni trop sombre), sinon la peau change aussi.

## Fabriquer
- `outils/ages/modeles.py` : tasse les modèles en `.glb` ; cheval converti du FBX avec `outils/fbx-vers-glb.js`.
- `outils/ages/capture.cjs` : captures. `outils/ages/artefact.py` : fichiers à publier.
- Pistes d'achat non vérifiées pour d'autres époques : Toony Tiny (Unity, licence à lire, dépôt public), Mercs, Militia and Musketeers (beelim-solutions), WW2 RTS Asset Pack (coynese).
