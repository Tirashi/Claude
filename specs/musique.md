# Atelier de musique (`musique/`)

Atelier (pas un jeu) : découvrir la création musicale, très simple. Idée de l'utilisateur du 07/11 ; chantier ouvert le 04/12.

## Décisions
- **Maquette 1** ([artefact](https://claude.ai/artifact/9qKi1wdD2bbdFzdTAK2puo), `maquettes/atelier-musique.html`) : direction **B « console »** (sombre, pads néon) choisie le 04/12. Ni A (claire) ni C (rétro).
- **8 pas par page, on peut ajouter des pages** (jusqu'à 4, soit 32 pas) ; la lecture boucle sur toutes les pages et l'écran suit.
- **Mélodie : 6 rangs** (gamme pentatonique sur un peu plus d'une octave) au lieu de 3 ; **notes qui durent** : on glisse vers la droite sur une case pour l'allonger, on retouche pour effacer. Même chose pour la basse. Percussions : une case = un coup.
- Rien ne sonne faux : 4 ambiances = 4 gammes à 5 notes (Joyeux, Rêveur, Mystère, Aventure).
- Sorties voulues : sauvegarde sur l'appareil (3 emplacements, `localStorage` clé `musique.v1`), **fichier audio** (WAV rendu hors ligne, 2 tours), **format pour les jeux** (`.musique.json` : `bpm`, `gamme`, `pas`, `pistes` avec notes `[pas, durée]`).
- Sons fabriqués par Web Audio, aucune ressource externe.

## Modèle
`rangs[r][s]` = durée en pas de la note qui commence au pas `s` (0 = rien). Une note qui en recouvre une autre la raccourcit ; le tracé s'arrête avant la note suivante.

## Fait / reste
- 04/12, session 1 : outil jouable dans `musique/` ; numéros ♪ 1 à ♪ 6 sur les rangs de mélodie (retour de l'utilisateur).
- 04/12 : **sur l'accueil** (`musique/fiche.js`, objet « synthé » = `objet: "synth"` dans `OBJETS` d'`accueil.js`, icône `musique`, ligne du journal, `transfert` LUDO1 qui ne remplace jamais un morceau déjà présent, `sw.js` v192).
- 04/12 : jaquette en photo pour le volet (`musique/jaquette.jpg`, fabriquée par `outils/etiquettes.js musique`, qui accepte `BASE=file:///…/` pour se passer de serveur) ; `sw.js` v193.
- Reste : essai sur le téléphone ; un lecteur du `.musique.json` partagé dans `commun/` pour l'utiliser comme musique de jeu ; défaire / refaire ?
