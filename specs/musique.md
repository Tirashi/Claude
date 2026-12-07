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

## Lots d'améliorations (décidés le 04/12, l'utilisateur les veut tous)
1. **Confort** : annuler / refaire, copier une page à la suite, boucler la page à l'écran, couper une piste (mélodie / basse / batterie). ✅ 04/12 (v194).
2. **Pour bien démarrer** ✅ 04/12 (v195) : 4 morceaux modèles (Rock, Berceuse, Jeu vidéo, Mystère : 2 pages, tempo, ambiance et sons réglés ; un modèle remplace le morceau, ↶ pour revenir) ; timbres au choix, enregistrés dans le morceau (`tim`) : mélodie 8 bits / Doux / Piano, batterie Naturelle / 8 bits. Le `.musique.json` porte `timbres`.
3. **Pour les jeux** (mis de côté le 04/12 à la demande de l'utilisateur) : lecteur commun dans `commun/` qui joue le `.musique.json` comme musique de fond (puis en mettre une dans un jeu) ; morceau du jour ou défi « refais cette mélodie » (à décider).
4. **Aide à composer** ✅ 04/12 (v196) : section « Accompagnement » : *Calme* (une basse longue par 4 croches, grosse caisse et charley doux), *Rythmé* (basse qui bat, batterie complète), *Seulement la basse*. Toutes les 4 croches, la basse prend le do (rang « Basse bas ») ou le sol (« Basse haut ») selon les notes de la mélodie (accord de do ou de sol dans la gamme choisie, égalité : on garde l'accord d'avant). Il remplace la basse et la batterie ; confirmation si elles contiennent des notes, ↶ pour revenir.
5. **Petit clavier de piano** ([maquette 2](https://claude.ai/artifact/BnPxYZFuHPTi2HFtSNuLtB), `maquettes/piano-hero.html`, 04/12, en attente de choix : trois directions A console / B pâte à sons / C cartouche, onglets « Piano Hero » et « Clavier dans l'atelier ») (demandé le 04/12) : touches à jouer au doigt sous la grille ; idée : option « enregistrer » qui pose les notes dans la mélodie. À décider avant de programmer : une octave de touches blanches (do à do, 8 touches) ou plus ; le clavier est-il limité à la gamme choisie ou complet ?
6. **Mode « Piano Hero »** (même maquette ; deux airs jouables dedans : Ode à la joie et Frère Jacques) (demandé le 04/12) : comme Guitar Hero mais avec le clavier : les notes tombent, on les touche au bon moment ; mélodies connues, score et étoiles. **Maquette d'abord** (règle du projet). Mélodies : seulement des airs du domaine public ou traditionnels (Au clair de la lune, Frère Jacques, Ode à la joie, Vive le vent, Joyeux anniversaire, Sur le pont d'Avignon, Greensleeves, Ah ! vous dirai-je maman, Mon beau sapin, Für Élise…), pas de chansons récentes sous droits ; liste à valider avec l'utilisateur.
À éviter : plus de 4 pages, tonalités au choix, notes hors gamme, accords (complique l'écran).

Détails du lot 1 : photos du morceau (notes, pages, ambiance) avant chaque changement, 60 au plus, vidées quand on change de morceau ; la sourdine est enregistrée dans le morceau (`mute: {m, b, d}`) et respectée par le fichier audio ; la boucle de page ne s'enregistre pas.

## Fait / reste
- 04/12, session 1 : outil jouable dans `musique/` ; numéros ♪ 1 à ♪ 6 sur les rangs de mélodie (retour de l'utilisateur).
- 04/12 : **sur l'accueil** (`musique/fiche.js`, objet « synthé » = `objet: "synth"` dans `OBJETS` d'`accueil.js`, icône `musique`, ligne du journal, `transfert` LUDO1 qui ne remplace jamais un morceau déjà présent, `sw.js` v192).
- 04/12 : jaquette en photo pour le volet (`musique/jaquette.jpg`, fabriquée par `outils/etiquettes.js musique`, qui accepte `BASE=file:///…/` pour se passer de serveur) ; `sw.js` v193.
- Reste : essai sur le téléphone ; un lecteur du `.musique.json` partagé dans `commun/` pour l'utiliser comme musique de jeu ; défaire / refaire ?

## Lot 5 et thèmes (04/12)
- **Clavier** (bouton 🎹) : une octave do–do, touches noires. « Gamme seulement » **activé par défaut** : les touches hors gamme sont grisées, chaque touche active joue un degré de la mélodie (do suivant = degré 5). « Toutes les notes » joue tout mais n'enregistre pas les notes hors gamme.
- **Enregistrer** : lance la boucle si besoin, pose chaque note au pas courant (arrondi : en retard de plus d'un demi-pas → pas suivant), durée = temps de maintien ; un seul « annuler » défait la prise. Arrêter la lecture arrête l'enregistrement.
- **Thèmes** : Auto · Clair · Sombre (`musique.theme`, classe `clair` sur `<html>`) ; variables CSS dans `style.css`.
- Lot 6 (Piano Hero) : les tuiles qui se suivent dans une même colonne doivent être nettement séparées (espace, contour, reflet).

## Lot 6 — Piano Hero (04/12, maquette 2 validée)
- `musique/hero.js` + section `#hero` (plein écran) ouverte par « 🎮 Piano Hero ». 8 colonnes = do à do, sons du timbre de mélodie choisi dans l'atelier (`Musique.note(demi-tons, durée)`).
- Airs (domaine public, tous dans l'octave do–do) : Au clair de la lune, Frère Jacques, Ode à la joie, Ah ! vous dirai-je maman, Vive le vent.
- Jeu : fenêtre ±0,3 s (parfait < 0,11 s), série qui multiplie les points, étoiles à 50 / 75 / 95 % de notes touchées ; Lent (150 px/s, tempo ×0,7) / Normal ; « Voir comment » joue tout seul. Meilleures étoiles dans `musique.hero` (pas encore dans le transfert `LUDO1-`).
- Tuiles : espace de 7 px, contour de la couleur du fond, reflet, nom de la note → deux notes identiques qui se suivent restent distinctes.
- Reste possible : notes longues tenues, plus d'airs (ceux qui sortent de l'octave demandent une transposition), transfert des étoiles.

## Retours du 05/12 : menus et Piano Hero
- **Onglets** en haut de l'atelier (Séquenceur · Clavier · Piano Hero) : plus de boutons cachés en bas de page.
- **Piano Hero** : écran de menu (son du piano = timbre de mélodie de l'atelier via `Musique.timbre()`, liste d'airs en cartes avec niveau, nombre de notes et étoiles, vitesse), puis écran de jeu (« ◀ Airs » pour revenir, puces de son sous les boutons).
- **Notes tenues** : le son d'une note dure autant que sa tuile ; la tuile reste affichée et se vide par le bas pendant la durée ; les notes de 1,5 temps ou plus donnent +50 « Tenue ! » si on garde le doigt jusqu'à 80 % (relâché plus tôt : tuile atténuée, pas de bonus). Le son d'une note relâchée tôt n'est pas coupé.
- **Effets** : rebond, éclat blanc et halo de la tuile jouée, éclats et anneau sur la ligne, ligne qui s'épaissit et lueur au fond avec la série de parfaits, confettis et bannière tous les 5 parfaits d'affilée (et à la fin avec 3 étoiles).

## Séquenceur allégé (05/12)
- Écran principal : en-tête (↶ ↷ ⚙), onglets, morceaux et pistes, pages, grille, ambiance, barre ▶ Jouer + tempo **collée en bas** (sticky). Tout tient sur un écran de téléphone sans défiler.
- **⚙ Réglages** (feuille qui monte du bas, `#voile` / `.feuille`) : Pour démarrer (modèles), Accompagnement, Sons, Enregistrer le morceau (fichier audio, pour un jeu), Outils (Surprends-moi, Tout effacer), Thème. Elle se ferme seule après un modèle ou Surprends-moi, reste ouverte pour les sons et l'accompagnement (on entend le changement).

## Airs en entier (07/12)
- **Au clair de la lune** : les quatre phrases (A A B A, 44 notes). Les notes graves de la 3e phrase (« Ma chandelle est morte ») ne tiennent pas dans l'octave do–do ; tout l'air est donc posé avec sa tonique sur la colonne « fa » (les intervalles restent justes, l'air n'utilise pas le 4e degré).
- **Ode à la joie** : forme complète A A' pont A A' (77 notes) ; la dernière note du pont (sol grave) est jouée un octave plus haut.
- Frère Jacques, Ah ! vous dirai-je maman et le refrain de Vive le vent étaient déjà complets (les couplets de Vive le vent, trop graves, ne sont pas faits).
- Niveaux affichés : Facile ≤ 32 notes, Moyen ≤ 45, Long au-delà.

## Clavier d'ordinateur (07/12, retour : « pas facile à la souris »)
- **Piano Hero** : A S D F G H J K = do à do (positions physiques de la rangée du milieu ; les lettres affichées sur les touches suivent la disposition du clavier quand le navigateur la donne, AZERTY compris), Espace = jouer / arrêter, Échap = retour. Lettres visibles seulement avec une souris (`hover:hover` et `pointer:fine`).
- **Clavier de l'atelier** : mêmes lettres pour les touches blanches, W E T Y U pour les noires ; l'enregistrement marche aussi. Espace lance et arrête la lecture du séquenceur.
- PC : Piano Hero plus large (560 px) et zone de jeu plus haute.

## Feuille de route du 07/12 (analyse, tout est retenu par l'utilisateur)
1. ✅ **Corrections** (07/12) : un seul son par appui dans Piano Hero (il y en avait deux) ; partie mise en pause quand l'appli passe en arrière-plan (reprise 1,5 s avant) ; plus de rafale de notes dans le séquenceur au retour (le programmateur saute le retard) ; lâcher la touche coupe le son d'une note tenue (`Musique.note()` renvoie une fonction d'arrêt).
2. ✅ **Lot D** (07/12) : airs dans `musique/airs.js` (`window.MusiqueAirs`, notes écrites « sol3:2 », « - » = silence, catégorie) ; chaque air est posé sur 8 touches blanches consécutives (do4–do5 s'il y tient, sinon à partir de sa note la plus grave), les touches portent les vrais noms ; Au clair de la lune revient dans sa vraie tonalité (sol3 à mi4), l'Ode retrouve son sol grave ; liste groupée par catégorie ; contrôle des airs dans `outils/verifications.js` (8 decies).
3. ✅ **Grand clavier en paysage** (07/12, [maquette 3](https://claude.ai/artifact/JxkkDdXwtAhC36p5souuU4), direction **A** choisie : plein écran, barre fine en haut) : en paysage sur téléphone, Piano Hero passe à 2 octaves (15 touches blanches, do4–do6 quand l'air y tient, sinon à partir d'un do) avec les touches noires ; tuiles des noires plus étroites et plus foncées, dessinées par-dessus. Sur PC (fenêtre en largeur), le grand clavier ne sert que pour les airs de plus de 8 touches blanches : octave grave sur Z X C V B N M (noires S D F G H J), aiguë sur Q W E R T Y U I (noires 2 à 8). En portrait : 8 touches, noires ajoutées si l'air en a (noires sur W E R T Y U I au PC) ; un air trop large propose « tourne le téléphone » et un bouton ▲ Plus aigu / ▼ Plus grave qui clignote, avec le bord de l'écran, quand une note sort du clavier ; « Voir comment » change d'octave tout seul. Tourner le téléphone en pleine partie change de clavier sans l'arrêter. Notes des airs : dièses et bémols acceptés, 15 touches blanches au plus (`outils/verifications.js`). Premier air qui s'en sert : **La Lettre à Élise** (début, Classiques).
3 bis. ✅ **Retours du 07/12** : airs classés **par difficulté** (Facile, Moyen, Difficile, Expert, calculée d'après les notes par seconde, la part de notes rapides, les touches noires, les deux octaves et la longueur ; « niv » dans `airs.js` pour forcer), du plus simple au plus dur, avec un tri « par thème » au choix (`musique.hero.tri`) ; **clavier réduit aux touches de l'air** (de sa note la plus grave à la plus aiguë, 5 touches au moins, 8 au plus en portrait), touches noires seulement si l'air en a.
3 ter. ✅ **Partition** (07/12, demande de l'utilisateur) : bouton 📜 Partition dans l'écran de jeu, liste des notes phrase par phrase (nom, octave, case plus large pour les notes longues, silences, paroles dessous), aux couleurs des touches.
4. ✅ **Lot A** (07/12) : **Entraînement** (mode 🎓 du menu : le temps s'arrête quand la tuile touche la ligne et la bonne touche clignote ; pas d'étoiles ; liste « Tout l'air / 🔁 Phrase n » pour faire tourner une phrase en boucle) ; **accompagnement** 🥁 (batterie sur les temps, basse sur l'accord I, IV ou V qui contient le plus de notes de la mélodie, par demi-mesure ; `mes`, `anacrouse`, `ton`, `mineur` dans `airs.js` ; `Musique.acc()` dans `app.js`) ; **paroles** 🎤 sur les tuiles (champ `paroles` : une syllabe par note, vérifié par `outils/verifications.js` ; Au clair de la lune, Frère Jacques, Ah ! vous dirai-je maman) ; **réglage du décalage** (12 tuiles à taper sur la ligne, médiane gardée dans `musique.hero.decal`, retranchée des appuis) ; **records** par air et vitesse (`musique.hero.scores`) dans le volet de l'accueil avec le total d'étoiles ; étoiles et records dans le transfert `LUDO1-` (on garde le meilleur). Préférences dans `musique.hero.prefs`. Reste de l'ancien lot A, pour plus tard : rien.
Ancien texte du lot A : mode Entraînement (l'air attend la bonne note, boucle d'un passage), accompagnement batterie + basse, paroles sur les tuiles, réglage du décalage (casque Bluetooth), records par air et vitesse dans le volet de l'accueil, étoiles dans le transfert `LUDO1-`.
4 bis. ✅ **Airs vérifiés sur des sources** (07/12, demande de l'utilisateur : « moins de choses de mémoire ») : Au clair de la lune et Frère Jacques d'après Weckerlin, *Chansons et rondes enfantines*, 1870 (Wikisource) ; Frère Jacques, Ah ! vous dirai-je maman et l'Ode d'après les partitions de Wikipédia (en) ; La Lettre à Élise d'après Mutopia (WoO 59) ; Vive le vent d'après une notation ABC (pas de partition de référence trouvée). Corrigé : « ding, ding, dong » descend au sol grave ; l'Ode en A A' B A' avec le mi lié qui part en avance ; fins de phrase d'Au clair (note courte puis silence) ; fa pointé de Vive le vent ; dernière note d'Élise. La source de chaque air est notée en commentaire dans `airs.js`. Sites ajoutés au réseau de l'environnement : wikipedia (en, fr), fr.wikisource, imslp, mutopiaproject.
5. ✅ **Lot B** (07/12) : **« Jouer mon morceau »** (catégorie « Mes morceaux » dans la liste, bouton 🎹 dans les réglages du séquenceur : la mélodie, note la plus aiguë de chaque pas, une phrase par page, avec la basse et la batterie du morceau en accompagnement ; pas de record) ; **air du jour** (même air pour tous, tiré de la date ; vitesse normale, mode Jeu ; une seule tentative classée, comptée dès le départ, confirmation avant d'arrêter ; `musique.hero.jourTry`, `musique.hero.jour` ; classements `pianohero` « daily:aaaammjj » et « etoiles » dans le volet de l'accueil, repris en rejoignant ; lien `musique/index.html#jour`, marque du jour sur l'étagère).
Ancien texte du lot B : 5. **Lot B** : « Jouer mon morceau » (un morceau du séquenceur devient un air), air du jour (une tentative classée).
6. **Airs** : les 24 propositions par lots (Comptines, Chansons du monde, Noël, Classiques).
7. **Lot C** : noms des morceaux et plus d'emplacements, 10 rangées de mélodie en option, enchaînement des pages (couplet / refrain), partage par code texte, volume par piste.
