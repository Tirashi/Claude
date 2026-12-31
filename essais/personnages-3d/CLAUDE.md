# Personnages 3D

## État
- **Statut** : 🧪 essai (31/12)
- **Où on en est** : style **D « Réaliste » choisi** (31/12 ; proportions et fluidité validées). Maquette 3 : tête refaite sur l'anatomie de MakeHuman, cheveux, barbe et sourcils en lamelles, clignement et colère.
- **Attend ton avis** : [le nouveau visage et les cheveux](https://claude.ai/artifact/PJeTU53e54cYRyyaom7xDX), et la fluidité (héros plus lourd).
- **Prochaine étape** : la base du personnage (homme et femme, 3 visages, 3 coupes, 3 barbes).
- **Liens** : [artefact](https://claude.ai/artifact/PJeTU53e54cYRyyaom7xDX) · fabrication : `outils/personnages-3d/`

## Demande de l'utilisateur (31/12)
Tester ce qu'on sait faire, peut-être pour un petit **RPG à la troisième personne** : proportions plutôt réalistes, style qui permet d'en afficher plusieurs.
- **Héros** : homme ou femme, 3 visages par sexe, 3 coupes, 3 barbes ou moustaches (plus « sans ») ; une corpulence par sexe.
- **5 sets mélangeables** en 5 parties (tête, corps, bras, jambes, chaussures) : chevalier, rôdeur, mage (chapeau pointu), barbare, villageois.
- **Armes** : épée à deux mains, lance, épée et bouclier, bâton de magie, arc et flèches ; une attaque pour chacune.
- **Mouvements** : repos, marche, course, saut, chute, mort. **Ennemis** : squelette, mage noir, orque.
- Étapes validées : 1 style (D, visage en cours) · 2 base · 3 chevalier et mage, puis les trois autres sets · 4 armes · 5 ennemis et foule. Au bout : une page « vestiaire ».

## Fichiers
- Ici : `index.html`, `jeu.js` (page), `styles.js` (matières calculées dans le shader ; B n'est plus proposé), `*.glb` (sorties de la forge). Artefact : même page, avec `three-r188.js` copié à côté et l'importmap changée en `./three-r188.js`.
- `outils/personnages-3d/` : `tete.py` (têtes, `VISAGES`, cheveux, barbe), `prise.py` (main fermée sur un manche, calculée), `pieces.py` (mains, lame, poignée, oreille, mèches), `forge.py` (champs de distance → maillage, poids, ombres peintes, écriture du .glb), `heros.py`, `ossements.py`, `anims.py` (choix des clips, sans les doigts), `vue.cjs` (planche de contrôle avec les vrais rendus). `python heros.py <UAL1.glb> <dossier> <anny/data> [tete] [visage=h1]`, 15 à 30 s par personnage, avec le Python de la skill `modele-3d`.
- MakeHuman (CC0) : dossier `anny/data` du paquet PyPI `anny` 0.6.2 (à décompresser, pas à installer).
- Bibliothèques d'animations (CC0, non copiées ici) : API itch.io, jeux 3408034 (UAL 1) et 4221776 (UAL 2, avec un mannequin féminin), fichiers `[Standard].zip`.

## Repères et pièges
- Triangles : héros 154 000 (6 Mo), squelette 38 000 ; Pixel 9a à 60 images par seconde dans la Foule avec la maquette 2.
- **Tête** : ne pas la remodeler en volumes simples (pommettes et yeux en boules, refusé). Un visage = un dosage de formes dans `VISAGES` (h2 et h3 pas encore regardés). Cheveux : lamelles à texture découpée (`meche`), sans ombre portée, sinon ils noircissent ; la peau est teintée dessous.
- **Tenir un objet** : le manche passe par `Prise(...).H` (reflété en X pour la main droite) ; la prise est écrite dans la pose de repos du modèle, et `anims.glb` n'a pas de piste de doigts. Garde à plus de 8 cm du centre de la main, sinon le pouce la traverse.
- Pièces fines ou à bord net (lames, sangles, cheveux, écu) : `tuyau` et `grille`, pas de champ de distance (bords déchiquetés).
- Tout est modelé **bras en croix sur le squelette de Quaternius** (y en haut, face +Z) ; les poids sont repris du mannequin le plus proche, donc une armure suit le corps.
- `COLOR_0` = couleur peinte (ombres, usure). Le nom de la matière choisit le grain dans `styles.js` (`GENRE`).
- Le pantalon s'arrête sous la jupe (sinon la cuisse pliée la traverse) : au vestiaire, chaque pièce devra cacher ce qu'elle recouvre.
- Manquent aux bibliothèques gratuites : arc, lance, deux mains (partir de `Sword_Heavy_Combo` ?) : à animer nous-mêmes.
