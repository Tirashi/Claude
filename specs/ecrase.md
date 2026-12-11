# Écrase ! — cahier des charges

Jeu dans `ecrase/` (direction C « papier découpé », maquette [validée](https://claude.ai/artifact/MEsbhgWQwxegmqfwF9T8K9), [artefact du jeu](https://claude.ai/artifact/ViJNxWuBYFnkTAHxobK1G3)). Trois modes : papier bulle, bulles de savon, Chasse (niveaux à étoiles). Détails techniques : ligne du tableau de `specs/ludotheque.md`.

## Faits (07/12)
Chasse en 6 niveaux : fourmi (1 coup, vole les miettes), chenille (2 coups, mange les salades), mille-pattes (3 coups, piétine les miettes) ; à épargner : abeille, coccinelle, papillon (−1 cœur). Cibles : miettes, gâteau, salades.

## Lot 1 fait (07/12, v203, sans maquette sur décision de l'utilisateur : « on corrigera directement »)
Niveaux 7 (scarabée), 8 (cafard), 9 (moustique) sur un décor de **cuisine** (carrelage) ; séries « SPLOTCH ×5 » (tampon tous les 5), **pantoufle** à 8 d'affilée (une par niveau, prochain tap : cercle de 80 px, épargne les bestioles à protéger), cœur rendu à 12 ; chenille qui a mangé 3 fois → cocon 3 s (écrasable) → papillon. Reste : sauterelle, escargot, reine (jardin), à essayer et équilibrer sur le téléphone.

## Larves (07/12, v204, demande de l'utilisateur)
Niveau 10 « Les larves » (cuisine, gâteau) et larves dans les mix des niveaux 3 et 6 : lentes, gloutonnes (mangent gâteau et salades), laissent une **traînée de bave** ; à l'écrasement : très grosse flaque jaune-verdâtre qui reste 6 s, 9 gouttes de jus projetées, bruit mouillé grave, cri « Beurk ! / Berk ! / Dégoûtant ! / Splouitch ! ». Les niveaux du jardin (sauterelle, escargot, reine) deviennent 11 à 13.

## Lots du 07/12 (revue du code, toutes les propositions acceptées)
1. **Corrections** : compteurs enregistrés en quittant (le savon ne l'était jamais), message de fin selon la raison, scarabée qui se relève remet sa carapace, pause automatique quand on quitte l'appli.
2. **Petites améliorations** : écran de fin détaillé (série, part sauvée, record, ce qui manque pour l'étoile suivante), record par niveau, vibreur réglable à part, barre de temps rouge à 5 s, bulle de savon géante qui se divise et bulle dorée (+10), grosse bulle au son grave sur chaque feuille.
3. **Jardin** : 11 La sauterelle, 12 L'escargot (la nuit), 13 La reine des fourmis (8 coups, bouclier, escorte, miettes bonus).
4. **Défi du jour** (60 s, bestioles et cibles tirées d'après la date, une tentative classée) et 5. **Chasse sans fin** (classement, nouvelles bestioles toutes les 20 s).
6. **Bestiaire** (13 fiches, silhouettes tant qu'on n'a pas rencontré la bestiole).

## Graphismes (07/12)
Fait sans maquette (corrections) : décor sur tout l'écran (plus de bandes noires), textes flottants empilés, bestiole aplatie avant sa tache, gâteau aux parts croquées.
[Maquette des graphismes](https://claude.ai/artifact/MZMuDdinCcA383xqqCSiJF) (`maquettes/ecrase-graphismes.html`, faite avec les vrais dessins du jeu) : A « Découpage » (liseré blanc et ombre décalée, taches en papier déchiré, vichy bleu doux, plastique froissé), B « Aquarelle » (ombre douce, taches peintes qui bavent, lin à rayures, bulles irisées), C « Autocollants » (bord blanc fin et reflet, taches au feutre qui coulent, vichy menthe, bulles cernées) ; **A choisie** (« vraiment trop bien ») et appliquée le 07/12 : liseré blanc = bestiole redessinée en blanc par le pinceau `teinte()` (traits épaissis), ombres de toutes les bestioles sur un calque à demi-résolution (`bestiolesDecoupees`) ; un premier essai avec trois calques par bestiole coûtait ~25 ms par image, abandonné. Taches `dechire()` avec confettis, vichy bleu doux, papier bulle en plastique. Étiquette et jaquette refaites.

## Principes pour que ça reste drôle (décidés le 07/12)
1. **Une règle nouvelle par niveau**, jamais plus ; chaque bestiole s'explique par son dessin et sa façon de bouger, le texte d'aide tient en une phrase.
2. **Prévenir avant de punir** : tout danger est annoncé (ombre au sol, point d'exclamation, bulle de texte). Cases de toucher généreuses. Pas de spirale de défaite : un cœur revient après une série de 12 écrasés d'affilée.
3. **Chaque bestiole a sa réaction** : cri en bulle de BD (« Mes miettes ! », « Ouille ! », « Pas mon gâteau ! »), son et tache différents (croc du scarabée, plouf de l'escargot).
4. **Les séries font la fête** : à 5 d'affilée un gros tampon de papier « SPLOTCH ×5 » ; à 8, une **pantoufle** apparaît : le prochain tap écrase tout dans un grand cercle (une par niveau).
5. **Des surprises qui se retournent contre le joueur** : une chenille qui a mangé trois fois s'enferme dans un cocon puis devient un **papillon** (à épargner !) ; il faut donc l'écraser avant.
6. Alterner niveaux calmes (une cible, un type de bestiole) et niveaux « chaos » (tout mélangé).

## Nouvelles bestioles (lot 1 proposé : scarabée, cafard, moustique)
| Bestiole | Règle | Pourquoi c'est drôle |
|---|---|---|
| **Scarabée** | blindé, lent ; le 1er coup le **retourne sur le dos** (pattes en l'air, 2 s) ; le 2e l'achève ; s'il n'est pas achevé il se remet debout | il gigote, on a le temps de l'achever (ou de le rater) |
| **Cafard** | très rapide, fonce vers la nourriture, **s'arrête net** toutes les 1,5 s pendant 0,4 s (« statue ») | la fenêtre pour le toucher est lisible ; il fait semblant d'être un objet |
| **Moustique** | vole, non touchable en l'air ; **se pose** 1,5 s pour piquer (point d'exclamation) : c'est le moment de l'écraser ; s'il pique, −1 cœur | il faut viser le bon moment |
| **Sauterelle** | immobile puis **bondit** vers une cible ; ombre au sol qui annonce l'atterrissage ; touchable seulement posée | on anticipe, comme un petit jeu d'adresse |
| **Escargot** | à épargner (lent, laisse une traînée brillante) ; −1 cœur si on le touche ; peut passer devant une cible et la cacher | le faux ami des niveaux de nuit |
| **Reine des fourmis** (boss) | grosse, escortée de fourmis ; 6 coups sur elle ; lâche des miettes bonus | un boss de fin de pique-nique |

## Niveaux à ajouter (7 à 12, deux décors)
- **Cuisine** (carrelage, nuit) : 7 Le scarabée · 8 Le cafard · 9 Le moustique.
- **Jardin** (herbe) : 10 La sauterelle · 11 L'escargot (nuit au potager, avec chenilles et papillons) · 12 La reine des fourmis (boss).
Chaque niveau gagné reste noté en étoiles (3 max) ; un onglet Chasse infinie (score, classement) pourra venir après.

## À décider
- Lot 1 d'abord (scarabée, cafard, moustique + pantoufle + chenille qui devient papillon) ou tout d'un coup ?
- Décors de la cuisine et du jardin : à valider sur une maquette avant de les dessiner.
- Défi du jour (une seule tentative classée par jour) et classements Supabase.
