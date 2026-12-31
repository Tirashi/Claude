# Personnages 3D

## État
- **Statut** : 🧪 essai (31/12)
- **Où on en est** : maquette 1, un héros et un squelette dans trois styles (A Facettes, B Peint, C Encre), animés, avec vue « En jeu » et foule de 21.
- **Attend ton avis** : [choix du style A, B ou C](https://claude.ai/artifact/PJeTU53e54cYRyyaom7xDX), et la fluidité de la vue Foule sur le téléphone.
- **Prochaine étape** : dans le style choisi, la base du personnage (homme et femme, 3 visages, 3 coupes, 3 barbes).
- **Liens** : [artefact](https://claude.ai/artifact/PJeTU53e54cYRyyaom7xDX) · fabrication : `outils/personnages-3d/`

## Demande de l'utilisateur (31/12)
Tester ce qu'on sait faire, peut-être pour un petit **RPG à la troisième personne** : proportions plutôt réalistes, style qui permet d'en afficher plusieurs.
- **Héros** : homme ou femme, 3 visages par sexe, 3 coupes, 3 barbes ou moustaches (plus « sans ») ; une corpulence par sexe.
- **5 sets mélangeables** en 5 parties (tête, corps, bras, jambes, chaussures) : chevalier, rôdeur, mage (chapeau pointu), barbare, villageois.
- **Armes** : épée à deux mains, lance, épée et bouclier, bâton de magie, arc et flèches ; une attaque pour chacune.
- **Mouvements** : repos, marche, course, saut, chute, mort. **Ennemis** : squelette, mage noir, orque.
- Étapes validées : 1 style (en cours) · 2 base · 3 chevalier et mage, puis les trois autres sets · 4 armes · 5 ennemis et foule. Au bout : une page « vestiaire ».

## Fichiers
- Ici : `index.html`, `jeu.js` (page), `styles.js` (les trois rendus), `*.glb` (sorties de la forge). Artefact : même page, avec `three-r188.js` copié à côté et l'importmap changée en `./three-r188.js`.
- `outils/personnages-3d/` : `forge.py` (champs de distance → maillage, poids, ombres peintes, écriture du .glb), `heros.py`, `ossements.py`, `anims.py` (choix des clips, mains fermées), `vue.cjs` (planche de contrôle avec les vrais rendus). `python heros.py <UAL1.glb> <dossier>`, 15 s par personnage, avec le Python de la skill `modele-3d`.
- Bibliothèques d'animations (CC0, non copiées ici) : API itch.io, jeux 3408034 (UAL 1) et 4221776 (UAL 2, avec un mannequin féminin), fichiers `[Standard].zip`.

## Repères et pièges
- Triangles : A ≈ 5 000 par personnage, B et C ≈ 34 000 à 39 000 (C compte double, à cause du contour). B et C auront besoin de versions allégées au loin pour une foule.
- Tout est modelé **bras en croix sur le squelette de Quaternius** (y en haut, face +Z) ; les poids sont repris du mannequin le plus proche, donc une armure suit le corps.
- `COLOR_0` = couleur peinte (ombres, usure), `COLOR_1` = couleur brute (style C).
- Le pantalon s'arrête sous la jupe (sinon la cuisse pliée la traverse) : au vestiaire, chaque pièce devra cacher ce qu'elle recouvre.
- Manquent aux bibliothèques gratuites : arc, lance, deux mains (partir de `Sword_Heavy_Combo` ?) : à animer nous-mêmes.
