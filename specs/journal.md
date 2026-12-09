# Mon journal (atelier)

Demande du 05/12 : un outil pour dessiner et écrire. Cahiers avec titre, couleur et texture de couverture, pages à ajouter, bibliothèque où on range ses journaux. Pour des enfants de 7 à 10 ans : simple et accessible.

## Décisions (utilisateur)
- Maquettes 1 à 3 (`maquettes/mon-journal*.html`) ; **06/12** : le pixel pour le décor n'est pas retenu, on part sur des **textures dessinées** (direction A « Carnet relié », étagère aux tranches) ; mode expert Markdown validé.
- Texte **déplaçable et de haut en bas** ; modèles de papier ; sauvegarde **sur l'appareil**.
- **Tampons en pixel art** (16×16 / 32×32) à poser sur couvertures et pages : rognés au plus près à l'enregistrement (manipulation facile), **rotation** à la pose, titres des tranches bien ajustés.
- Packs itch.io testés (Pixel Paper Pack, Paper Themed GUI Pack) : non gardés (pixel refusé), rien dans le dépôt.

## Fichiers
`journal/index.html`, `style.css`, `app.js` (tout le jeu, un IIFE), `fiche.js` (accueil, objet « journal », transfert), `jaquette.jpg` ; polices dans `polices/journal*.woff2` + `journal.css`.

## Données (`journal.v1`, un seul objet, sauvegardé 0,5 s après chaque changement)
`{v, books:[{id,t,c,x,items,pages,mod,last}], stamps:[{id,w,h,pal,d}], custom:[couleurs]}`. Page : `{paper,font,fs,html,md,expert,items,strokes}`. Tampon : `d` = un caractère base 36 par pixel (`.` = vide) ; les tampons de base (`b-…`) sont générés dans le code. Traits vectoriels (page logique 360 × 520, mise à l'échelle de l'écran). Fusion `LUDO1-` : un cahier du code remplace celui de l'appareil s'il est plus récent (`mod`), les absents sont ajoutés.

## Pièges
- Titres des tranches : mesurés au canvas avec Cormorant (`fitSpine`), taille réduite puis points de suspension ; l'étagère est refaite quand les polices sont chargées.
- Objets posés : `%` du support, `.it.st` en `content-box` (zone de prise de 6 px autour du tampon rogné) ; sélection = barre en bas (⟲ ⟳ − + 🗑) et poignée ↻ (tourne et agrandit, par pas de 15°).
- Mise en forme du texte : `execCommand` sur la sélection (boutons qui ne volent pas le focus : `pointerdown` annulé). Le Markdown perd la couleur du texte.
- localStorage ≈ 5 Mo partagés avec les autres jeux : message si l'écriture échoue.

## Revue du 09/12
- **Bug corrigé** : ajouter une page (ou tourner la page) recopiait le texte de la page quittée dans la nouvelle. `render()` appelait `flush()` après que `S.pg` avait déjà changé ; `flush()` écrit maintenant dans `DOMPG`, la page réellement affichée.
- Texte des pages nettoyé à l'affichage (`clean()` : seulement la mise en forme, pas de script ni d'attribut `on…`, utile pour les sauvegardes importées par `LUDO1-`) ; collage en texte brut.
- Marge de gauche de 62 px seulement sur le papier « Marge » ; hauteur de ligne calée sur les lignes (28 px, ou 56 si la police est grande).
- Dessin à un seul doigt (`isPrimary`) ; le texte ne s'ouvre plus en mode tampon ; page qui tourne copiée par `drawImage`.
- Bouton retour du téléphone : remonte d'un écran (`history.pushState` / `popstate`) ; étagère redessinée si l'écran change de largeur ; message quand la sauvegarde dépasse 3,5 Mo.
- Visuel : bibliothèque en meuble (fond en planches, montants, au moins 3 étagères, une plante), page de cahier (ombre de reliure, tranche des pages, date et numéro de page), outils avec icône au-dessus du nom et pastille de la couleur, étiquette de couverture à la taille du titre, grille de l'atelier marquée tous les 4 carreaux et au milieu.
- **Texte posé sur les lignes** (09/12, demande de l'utilisateur) : sur Ligné, Marge et Carreaux, `alignLines()` mesure la ligne de base de la police (un `span` vide en `inline-block`) et règle le haut du texte pour que le pied des lettres touche la ligne ; hauteur de ligne = un multiple de l'écart des lignes (`RULE` : 28 px, ou 24 pour les carreaux) ; remesuré quand les polices finissent de charger.

## Améliorations (09/12, idées validées par l'utilisateur, en trois lots)
- **Lot 1 — fait le 09/12** (code seulement) : **annuler / refaire** pour tout le cahier (instantanés `H` du cahier ouvert, 40 pas, regroupés après 0,7 s de frappe, un trait = un pas ; on revient à la page qui a changé) ; **tailles** fin / moyen / gros pour stylo, surligneur et gomme (`SIZES`) ; **pointes** Stylo, Crayon (grain en motif, `pencil()`) et Feutre (bord doux), trait `m: 'c' | 'f'` ; **sommaire** (bouton « ▦ 1 / 5 » : vignettes de toutes les pages, papier, texte, dessin et tampons, toucher pour y aller, « + » pour en ajouter) ; **date du jour** en titre de page et **page en image** (PNG 1080 × 1560 redessiné sur un canvas : papier, texte placé mot par mot d'après l'écran, dessin, tampons tournés, date et numéro ; partage du téléphone sinon téléchargement) dans le volet 📄 ; **tourner la page en glissant** sur le bord gauche ou droit.
- **Lot 2 — maquette d'abord** : autocollants dessinés (washi tape, trombone, coins photo, étiquettes), ruban marque-page, thème clair (Auto · Clair · Sombre), double page sur grand écran.
- **Lot 3** : photos collées (réduites), place sur l'appareil (traits compactés ou IndexedDB), copier un cahier, cahier fermé par un code à 4 chiffres.

## À faire
Essai sur le téléphone ; thème clair ; copie d'un cahier ; export image d'une page ; 
