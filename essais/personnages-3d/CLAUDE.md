# Personnages 3D

## État
- **Statut** : 🧪 essai (31/12)
- **Où on en est** : D « Réaliste » validé (visage, cheveux), puis l'utilisateur a montré une image du genre *Kingdoms of Amalur* : maquette 5, style **E « Héroïque »** (chevalier et villageoise, proportions exagérées, textures peintes).
- **Attend ton avis** : [E ou D](https://claude.ai/artifact/PJeTU53e54cYRyyaom7xDX), et la fluidité de la Foule en E.
- **Prochaine étape** : dans le style retenu, la base du personnage (homme et femme, 3 visages, 3 coupes, 3 barbes).
- **Liens** : [artefact](https://claude.ai/artifact/PJeTU53e54cYRyyaom7xDX) · fabrication : `outils/personnages-3d/`

## Demande (31/12)
Tester ce qu'on sait faire ; peut-être un **RPG à la troisième personne**, beaucoup de personnages à l'écran.
- **Héros** : homme ou femme (une corpulence chacun), 3 visages par sexe, 3 coupes, 3 barbes ou moustaches (plus « sans »).
- **5 sets mélangeables** (tête, corps, bras, jambes, chaussures) : chevalier, rôdeur, mage (chapeau pointu), barbare, villageois.
- **Armes**, une attaque chacune : épée à deux mains, lance, épée et bouclier, bâton de magie, arc.
- **Mouvements** : repos, marche, course, saut, chute, mort. **Ennemis** : squelette, mage noir, orque.
- Étapes : 1 style · 2 base · 3 sets (chevalier et mage d'abord) · 4 armes · 5 ennemis et foule ; au bout, une page « vestiaire ».

## Fichiers
- Ici : `index.html`, `jeu.js`, `styles.js` (matières dans le shader), `*.glb` (sorties de la forge). Artefact : même page, `three-r188.js` copié à côté et importmap en `./three-r188.js`.
- `outils/personnages-3d/` : `forge.py` (volumes → maillage, poids, .glb), `tete.py`, `main.py`, `prise.py` (doigts sur un manche), `pieces.py`, `heros.py`, `ossements.py`, `anims.py`, `vue.cjs` (planches de contrôle). **Style E** : `heroique.py` (proportions, corps entier, coques d'habits, peinture), `villageoise.py`, `heros.py … heroique`, `alleger.mjs` (versions « loin »). `python heros.py <UAL1.glb> <dossier> <anny/data> [tete] [visage=h1]`, 30 s, Python de la skill `modele-3d`.
- À retélécharger (CC0) : MakeHuman = `anny/data` du paquet PyPI `anny` 0.6.2 (décompresser) ; animations = itch.io, jeux 3408034 et 4221776.

## Pièges
- Style E : chevalier 165 000 triangles, villageoise 135 000, versions loin 26 000 et 22 000, une matière et deux textures par personnage. Pixel 9a à 60 images par seconde en D (maquette 3).
- **Proportions** : `heros_ech()` ; les mouvements restent valables, mais la hauteur du bassin se multiplie par `userData.hanche`, sinon les pieds s'enfoncent.
- **Tête et mains** : anatomie de MakeHuman, jamais en volumes simples (refusé). Un visage = un dosage dans `VISAGES` (h2, h3 pas encore regardés). Cheveux en lamelles `meche`, sans ombre portée.
- **Tenir un objet** : manche centré sur `Prise(...).H`, pose écrite dans le modèle ; `anims.glb` n'a pas de piste de doigts. Garde à plus de 8 cm du centre de la main.
- Tout est modelé bras en croix sur le squelette de Quaternius (y en haut, face +Z).
- Au vestiaire, chaque pièce devra cacher ce qu'elle recouvre.
- À animer : arc, lance, deux mains.
