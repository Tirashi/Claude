# Racines — cahier des charges (idée du 16/10, à approfondir)

Document de game design fourni par l'utilisateur le 16/10, recopié tel quel (§ 1 à 8). Il a été écrit **avant la création de la Ludothèque** : la section **« Adaptation à la Ludothèque »** (validée par l'utilisateur le 16/10) remplace ce qui ne colle pas au dépôt (Godot, React, OpenWeatherMap, applis iOS/Android). Les questions de la section **« Questions pour le brainstorming »** ont été tranchées le 16/10 : voir **« Réponses de l'utilisateur »** en fin de fichier. Prochaine étape : la maquette du style.

---

# 🌱 Racines — Document de Game Design

> Un jardin zen flottant dans les nuages. Un jeu **gratuit, sans monétisation**, conçu pour le plaisir de Rudy et de ses proches.

## 1. Vision

**Pitch** : Tu hérites d'une île-jardin qui dérive au-dessus des nuages. Tes plantes poussent en temps réel — même quand le jeu est fermé — et la météo réelle du jour influence ce qui pousse.

**Piliers** :
- 🐌 **Lenteur assumée** — pas de timers stressants, pas de FOMO
- 💛 **Zéro frustration** — aucune plante ne meurt, aucune erreur n'est punie
- 🌍 **Lien avec le réel** — la météo et les saisons réelles nourrissent le jardin
- 👨‍👩‍👧 **Convivial** — pensé pour être partagé avec ses proches, pas pour un marché

**Ce qu'il n'y a pas (et c'est voulu)** : pas de boutique, pas de monnaie, pas de pub, pas d'objectifs chronométrés, pas de classement.

## 2. Univers & narration

Tu reçois une lettre : *« Prends-en soin, et elle prendra soin de toi. »* Avec elle, une île-jardin dérivant au-dessus des nuages, une vieille serre au verre brisé, et une seule graine.

L'histoire avance par fragments : chaque plante rare qui éclot débloque une page du journal de l'ancien propriétaire. Une narration douce, écologique et contemplative, sans urgence.

## 3. Boucle de gameplay

```mermaid
flowchart LR
    A[Planter] --> B[Observer<br/>temps réel]
    B --> C[Arroser / soigner<br/>doucement]
    C --> D[Fleurir]
    D --> E{Hybrider ?}
    E -- oui --> F[Créer une<br/>espèce inédite]
    F --> G[Nommer &<br/>Herbier]
    E -- non --> H[Photographier /<br/>Offrir une graine]
    G --> A
    H --> A
```

### 3.1 Planter & croiser
- Chaque plante a 2-3 **gènes visibles** (couleur, forme, parfum) et des gènes cachés.
- Croiser deux plantes fleuries peut donner une **espèce inédite** que le joueur nomme et enregistre dans l'**Herbier**.

### 3.2 Temps réel doux
- Une plante commune fleurit en 2-6h, une rare en 6-48h réelles.
- Pas d'accélérateurs : la lenteur EST le jeu.
- Notifications optionnelles : « Ta Fleur-de-Givre a éclos 🌸 ».

### 3.3 Météo du jour
| Météo réelle | Effet dans le jardin |
|---|---|
| Pluie | Arrosage gratuit, plantes aquatiques boostées |
| Canicule | Plantes du désert boostées, arrosage manuel conseillé |
| Neige / gel | Graines de givre apparaissent |
| Temps couvert | Champignons rares |
| Beau temps | Pollinisation facilitée (hybrides plus probables) |

### 3.4 Le jardin qui dort
Une plante négligée pendant une semaine ne meurt pas : elle fait une **sieste**. Un arrosage la réveille, avec un petit effet visuel de bien-être.

## 4. Modes partagés (le cœur du projet)

Comme le jeu est gratuit et destiné aux proches :

- 🎁 **Cadeau de graines** — offre une graine issue d'une de tes plantes à un proche. Elle pousse chez lui avec un message de ta part.
- 🏝️ **Visites** — visite le jardin d'un proche, laisse un mot doux ou un caillou peint.
- 📖 **Herbier familial** — les espèces découvertes par tout le monde enrichissent un herbier collectif.

*Option technique simple : partage par code/lien, sans compte obligatoire. Hors ligne tout fonctionne en solo.*

## 5. Direction artistique & audio

- **Style** : aquarelle, palette pastel évoluant avec les saisons réelles.
- **Parallaxe** : le vent fait onduler fleurs, arches, moulins et lanternes.
- **Musique** : nappes génératives lo-fi qui évoluent selon ce qui fleurit dans le jardin.
- **Sons** : feutrés, doux, jamais alertants.
- **Mode nuit** : luminosité et sons encore plus tamisés, pour jouer au lit.

## 6. Spécifications techniques (ampleur modeste)

- **Cible** : mobile (Android/iOS) + web, éventuellement un petit serveur partagé pour la partie sociale.
- **Tech suggérée** : moteur léger (Godot, ou web React/Canvas), backend minimaliste (Supabase/Firebase ou simple fichier partagé).
- **Sauvegarde** : locale par défaut, synchro cloud optionnelle pour le partage.
- **Météo** : API météo gratuite (OpenWeatherMap) avec repli sur une météo générée si hors ligne.

## 7. Roadmap (phases indicatives)

| Phase | Contenu |
|---|---|
| 🌰 M1 — Prototype | Boucle complète : planter, arroser, fleurir, croiser, herbier |
| 🌿 M2 — Ambiance | DA aquarelle, musique générative, météo réelle |
| 🌸 M3 — Partage | Cadeau de graines, visites, herbier familial |
| 🌳 M4 — Épanouissement | Journal de l'ancien propriétaire, mode nuit, photos |

## 8. Critères de réussite

- « Je peux y jouer 5 minutes par jour sans me sentir nul. »
- « Ma plante a fleuri pendant que je dormais. »
- « J'ai offert une graine à ma mère, elle m'a envoyé une photo de sa fleur. »

Le jeu réussit s'il crée des **moments de partage**, pas des sessions de grind.

*Racines — jeu libre et gratuit, fait avec amour pour les proches.* 🌱

---

## Adaptation à la Ludothèque (validée le 16/10)

- **Technique** : pas de Godot ni de React : un jeu HTML **sans build** dans `racines/`, canvas comme les autres jeux, règles en logique pure dans `racines/regles.js` (croisements, gènes, croissance), testables sous Node. Installé dans l'appli PWA existante, donc Android et ordinateur ; iOS par le navigateur.
- **Temps réel** : la croissance se calcule à l'ouverture à partir de l'heure enregistrée (pas besoin que le jeu tourne). Pas de triche à craindre (pas de classement), mais ignorer une heure qui recule.
- **Météo réelle** : plutôt **Open-Meteo** (gratuit, **sans clé**, donc rien à cacher dans le dépôt) qu'OpenWeatherMap (clé obligatoire). Position : la ville choisie une fois dans les réglages, ou la géolocalisation si on l'accepte. Repli : météo générée à partir de la date et de la saison si hors connexion. À vérifier : que le site d'Open-Meteo est joignable depuis le téléphone (pas depuis l'environnement de Claude, comme Supabase).
- **Notifications** (« ta fleur a éclos ») : difficiles dans une PWA sans serveur d'envoi ; première version sans notification, ou seulement un message à l'ouverture (« pendant ton absence : 2 floraisons »). À étudier plus tard.
- **Partage** (M3) :
  - **Cadeau de graine** sans serveur : un **code de graine** à copier (comme le transfert `LUDO1-` et le code de compte), avec le message de l'expéditeur ; fonctionne tout de suite.
  - **Visites, herbier familial** : demandent un **nouveau script SQL Supabase** (tables jardins, herbier, mots doux) à lancer par l'utilisateur ; réutiliser le numéro de joueur et le pseudo de `ludo-scores.js`. Jamais de clé secrète dans le dépôt.
  - **Photos** : une capture du canvas enregistrée sur le téléphone (bouton PHOTO), à envoyer par les applis habituelles.
- **Pas de classement** (voulu) : le volet de l'accueil montre l'herbier (espèces découvertes) au lieu d'un classement.
- **Direction artistique** : aquarelle pastel, une rupture avec le pixel art ; à juger sur une **maquette de 2 ou 3 variantes** d'abord (règle « maquette d'abord »). Musique générative : reprendre le principe de `nebula/sons.js` (synthèse, sans fichiers), en version douce.
- **Ampleur** : 🔴 gros. Découpage proposé : (1) maquette du style, (2) M1 prototype jouable avec la vraie croissance et les croisements, (3) M2 météo et musique, (4) M3 partage, dont le SQL Supabase, (5) M4 journal, mode nuit, photos.
- **Intégration** : suivre la liste de contrôle de `specs/ludotheque.md` (accueil : `GAMES`, icône, `META`, `NEWS`, volet ; transfert de sauvegarde `LUDO1-` ; `sw.js` ; docs ; artefact). Sauvegarde `localStorage` préfixée `racines.`.

## Questions pour le brainstorming (à trancher par l'utilisateur)

**Public et but**
1. Pour qui d'abord : toute la famille, les adultes, les enfants (lecture, noms des espèces, textes courts) ?
2. Le but à long terme : compléter l'herbier, lire tout le journal de l'ancien propriétaire, agrandir l'île… ou pas de fin du tout ?
3. Combien de temps par jour vise-t-on (5 minutes, comme dans le document) et combien de visites par jour (1, 2, 3) ?

**Jardin et plantes**
4. Combien d'emplacements au départ, et comment le jardin s'agrandit-il (serre réparée, nouvelles parcelles, nouvelles îles reliées par des ponts) ?
5. Combien d'espèces de base au départ, et combien d'espèces au total (herbier) ?
6. Les gènes : lesquels sont visibles (couleur, forme, parfum, taille…) et combien de valeurs chacun ? Les hybrides suivent-ils des règles qu'on peut deviner (comme une vraie génétique simple) ou sont-ils une surprise ?
7. Comment obtient-on de nouvelles graines : récolte sur une plante fleurie, météo (graines de givre), cadeaux, découvertes ?
8. Que fait-on d'une plante fleurie : la garder pour toujours, la récolter, la replanter ? Le jardin finit-il par être plein ?
9. Quels soins au-delà de l'arrosage (engrais, taille, tuteur) ? Garder l'arrosage seul pour rester zen ?
10. Les durées de pousse (2 à 6 h, 6 à 48 h) conviennent-elles, ou plus court pour les enfants ?

**Temps réel et météo**
11. Météo de quelle ville : choisie une fois, ou la position du téléphone ?
12. Les saisons réelles changent-elles le décor et les espèces disponibles (graines de printemps, d'automne) ?
13. Un mode nuit automatique selon l'heure, ou au choix ?
14. Faut-il des notifications plus tard (demande un serveur d'envoi), ou le message à l'ouverture suffit-il ?

**Partage en famille**
15. Ordre des fonctions de partage : d'abord le cadeau de graine par code (sans serveur), puis les visites et l'herbier familial (SQL Supabase) ?
16. Visites : voir le jardin d'un proche en lecture seule, ou pouvoir arroser chez lui ? Le « caillou peint » : un dessin à faire au doigt, ou des cailloux tout prêts à choisir ?
17. Herbier familial : afficher qui a découvert chaque espèce en premier ? (c'est un petit classement déguisé : à garder ou non ?)
18. Utiliser le même pseudo et le même compte que les classements de la Ludothèque (code de compte `LUDOCOMPTE-`) ?

**Style et sons**
19. Aquarelle pastel, d'accord pour une rupture avec le pixel art du reste de la Ludothèque ? Maquette de 2 ou 3 variantes (par exemple aquarelle douce, aquarelle à contours encrés, pastel en aplats).
20. Vue : l'île entière en un écran (téléphone en portrait ?) ou une île qu'on fait défiler ?
21. Musique générative : toujours présente, ou seulement des sons d'ambiance (vent, oiseaux, pluie selon la météo) ?

**Histoire**
22. Le journal de l'ancien propriétaire : combien de pages, qui l'écrit (Claude propose, l'utilisateur relit) ? Une fin à l'histoire (qui était l'ancien propriétaire ?) ?

## Réponses de l'utilisateur (brainstorming du 16/10)

**Public et but**
1. **Toute la famille** : textes courts, noms d'espèces simples, lisible par un enfant qui lit, sans être niais pour les adultes.
2. **Pas de fin**, mais des buts à long terme : **compléter l'herbier** et **agrandir l'île**. (Le journal n'est pas un but en soi.)
3. Rythme **libre** : un mélange de pousses courtes et longues, chacun vient quand il veut (pas de nombre de visites visé).

**Jardin et plantes**
4. Agrandissement par **nouvelles parcelles** défrichées autour du jardin (pas de serre à réparer ni d'îles reliées pour l'instant).
5. **4 espèces de base, environ 60 au total** dans l'herbier (plusieurs mois de jeu).
6. Croisements **devinables** : une génétique simple (couleur, forme, taille…) qu'on apprend, pour viser un hybride.
7. Nouvelles graines par **récolte** (plante fleurie) et **découvertes** (nuages, oiseaux qui en apportent…). Pas de graines liées à la météo ni de cadeaux comme source principale.
8. Une plante fleurie **reste en place** et redonne des graines de temps en temps ; on peut l'arracher pour libérer la place.
9. **Arrosage + 1 ou 2 soins** (par exemple engrais, taille) qui orientent un trait.
10. Durées **très variées** : de 10 minutes à 2 jours, pour qu'il se passe toujours quelque chose.

**Temps réel et météo**
11. **Les deux au choix** : une ville par défaut dans les réglages, et un bouton pour utiliser la position du téléphone.
12. Saisons réelles : **décor seulement** (couleurs, feuilles, neige…) ; toutes les espèces restent accessibles toute l'année.
13. Mode nuit **automatique** selon l'heure réelle, **forçable** dans les réglages.
14. Pas de notifications : le **message à l'ouverture** (« pendant ton absence : 2 floraisons ») suffit.

**Partage en famille**
15. Ordre : d'abord le **cadeau de graine par code** (sans serveur), puis les **visites et l'herbier familial** (SQL Supabase).
16. Visites : on peut **arroser chez le proche et lui laisser un mot** ; le caillou peint est à **choisir parmi des cailloux tout prêts** (pas de dessin au doigt).
17. Herbier familial : **oui**, afficher le premier découvreur de chaque espèce (le petit classement déguisé est accepté).
18. **Même compte** que les classements : numéro de joueur, pseudo et code `LUDOCOMPTE-` de `ludo-scores.js`.

**Style et sons**
19. Maquette à faire avec **2 variantes** : **pixel art doux aux couleurs pastel** (cohérent avec la Ludothèque) et **aquarelle à contours encrés** (façon livre illustré). L'aquarelle douce sans contours et le pastel en aplats sont écartés.
20. Vue : **l'île entière sur un écran en portrait** ; quand l'île s'agrandit, on dézoome (pas de défilement).
21. **Musique générative douce + sons d'ambiance** (vent, oiseaux, pluie selon la météo).

**Histoire**
22. Journal : **environ 60 pages, une par espèce** de l'herbier (Claude propose, l'utilisateur relit) ; **une fin** quand l'herbier est complet.

**Ce qui change par rapport au document de départ**
- Pas de graines liées à la météo : la météo agit sur la pousse et le décor, pas sur les graines obtenues. Les cadeaux restent possibles (code de graine) mais ne sont pas une source principale.
- Le pixel art reste possible : le style se décidera sur la maquette (prochaine étape, avant tout code).
- Le journal suit l'herbier (une page par espèce découverte) ; la fin du journal = l'herbier complet, mais le jardin continue ensuite (pas de fin au jeu).

## Maquette du style (03/12)

[Maquette](https://claude.ai/artifact/SCVNhdQAxSqYauVvbwhyv2) (source `maquettes/racines.html`) : l'île entière en portrait, 9 parcelles en losange et 4 à défricher, plantes à 5 états (graine, pousse, bouton, fleur, sieste), fiche d'une plante (arroser, engrais, tailler, arracher), planter une graine, herbier avec page du journal, météo (soleil / pluie) et nuit. Deux variantes, comme décidé le 16/10 : **A** pixel art doux aux couleurs pastel, **B** aquarelle à contours encrés. Reste à choisir par l'utilisateur ; ensuite M1 (prototype jouable, `racines/`).

## Maquette 2 : vraies images, plus d'île volante (04/12)

À la demande de l'utilisateur (« A et B, pas forcément une île volante », en laissant de côté ses choix de DA précédents), [maquette 2](https://claude.ai/artifact/Crce1fHcPk2yxzz4gQ9Ftc) (source `maquettes/racines-2/`, images dans `img/`) avec deux packs trouvés sur itch.io (créditées dans `credits/index.html`) : **A** aquarelles botaniques de Saironwen (27 fleurs, crédit obligatoire : herbier, fiche de plante, planches du carnet) et **B** aquarelle-crayon de Lily Belmira (CC0 : tiges, fleurs, herbes, buissons, rochers, lavis ; les plantes sont **composées** à la volée, avec `hue-rotate` pour la couleur, ce qui colle aux gènes). Trois dispositions au sol : **1** le carré vu de dessus (3 × 3 plates-bandes, haies, 3 parcelles à défricher), **2** le carnet du jardinier (planches collées au scotch sur page quadrillée, post-it « à défricher »), **3** le jardin vu de face (trois rangées en profondeur). Pas encore de choix. Autres packs repérés (non retenus) : pixel art (karsiori CC0, ranju), Sprout Lands (étapes de croissance, 3,99 $ en commercial), Kenney Nature Kit et Quaternius pour la 3D.

## Maquette 3 : façon Stardew Valley (04/12)
Retour de l'utilisateur : l'ambiance aquarelle « marche très moyennement ». [Maquette 3](https://claude.ai/artifact/1BZZHWwkMQEonkyRFGKdVk) (`maquettes/racines-3/`) : pixel art vu de dessus, canvas 128 × 256 mis à l'échelle. Assets : **Cute Fantasy RPG Free** (Kenmi : héros, maison, chênes, clôtures, terre labourée, chemin, eau, poules, vache, mouton) ; fleurs = 4 formes recolorées par rotation de teinte (gènes couleur / forme / taille). Deux cartes (« La ferme » 4×3, « Le grand champ » 4×6), héros qui marche jusqu'à la parcelle touchée, barre d'outils (main, arrosoir, sacs de graines, herbier), météo, nuit (lampadaire, fenêtres, lucioles), 5 états dont la sieste. Autres packs examinés : Tiny Farm RPG, Little Dreamyland, Sprout Lands (non commercial). **Licence** : la version gratuite de Cute Fantasy est non commerciale (premium dès 3,99 $ pour le commercial). Rien n'est sauvegardé ; non essayé sur le téléphone. À valider : Stardew ou aquarelle (maquettes 1-2).

## Maquette 4 : la ferme complète (04/12)
Retour sur la maquette 3 (« c'est pas mal ») : l'utilisateur demande de couper du bois, miner de la pierre, aménager la maison, construire et aménager une étable, récupérer du lait et de la laine. Il possède ~670 packs Cute SCKR (récupérés par l'API itch.io) : [maquette 4](https://claude.ai/artifact/U1CGGJimLPjMVbM3jNspjd) (`maquettes/racines-4/`), tout en tuiles de **48 px** : décor Cute SCKR (Medieval Farm, Medieval Furniture, Underground Mine) + pack gratuit Vectoraith (fermier, vache, mouton, poule, chèvre, grange, terrain ; même échelle). Fleurs = sprites de détails Vectoraith recolorés (deux par parcelle). Quatre scènes en onglets : **Ferme** (jardin 4×3, hache sur l'arbre, pioche sur les cailloux), **Étable** (10 animaux qui se promènent, fiche : caresser, nourrir, traire, tondre, ramasser les œufs ; agrandir), **Maison** (mode Aménager : catalogue de meubles payés en bois, pierre, laine, fer ; reprise remboursée), **Mine** (filons d'or, de fer et de cuivre, cristaux, éclairage à la lanterne). Outils dans la barre : main, arrosoir, graines, hache, pioche, sac (bois, pierre, minerais, lait, laine, œufs). Pas de jauge d'énergie, pas d'échec. Non sauvegardé, non essayé sur le téléphone. À décider : garder cette direction ? alors M1 prototype dans `racines/`. Autres packs vus : Kenney Tiny Farm / Tiny Town, mmorwynn (FARM, PEOPLE, payants), Venice Menace sampler (renard fermier).

## Maquette 5 : un seul pack, Clover Valley (04/12)
Retour sur la maquette 4 : « ça manque trop de cohérence » (Cute SCKR + Vectoraith mélangés). L'utilisateur a rassemblé une collection itch.io **farming** (18 packs 16 × 16) ; après examen, **Clover Valley** (n3cloud) était le seul à tout couvrir dans un seul style (fermier animé en 8 gestes, vaches, moutons, cochon, chèvre, poules, maison et grange toutes faites, meubles par dizaines, mine, arbres, objets et icônes) : la version gratuite ne suffisait pas (ni vache, ni intérieur, ni mine), l'utilisateur a **acheté la version complète** (usage commercial permis). [Maquette 5](https://claude.ai/artifact/3Yo1xZtZkLkyYaZGMns4ie) (`maquettes/racines-5/`) : même moteur que la 4 (canvas 384 × 768, échelle ×3 = tuiles de 48 px), feuilles de 16 px, sprites rognés et posés par le bas, **rien de dessiné à la main sauf le mur de la maison**. Fleurs = la fleur orange des cultures (stades graine, pousse, jeune plant, bouton, fleur sur tige) recolorée par teinte (seuls les pixels chauds bougent : feuilles intactes), ce qui colle aux gènes ; sieste = désaturée. Scènes : Ferme (maison, pommier, épouvantail, champ en blob de terre, hache et pioche), Étable (grange, enclos, vache, deux brebis, chèvre, cochon, trois poules ; bulles de lait, laine, œufs), Maison (meubles, tapis, mode Aménager), Mine (parois, échelle, filons de cuivre, fer, or, cristal). Icônes du sac tirées de la feuille d'objets. Corrections au passage : onglets décalés sous le bandeau, bouton de l'herbier de nouveau cliquable. Non sauvegardé, non essayé sur le téléphone. Limites : pas de chiot ni de poussin (pas dans le pack), cochon sans production, la fermière existe (Character/NPC's/Girl) mais n'est pas encore proposée. À décider : garder Clover Valley ? alors M1 prototype dans `racines/`.

## Maquette 6 : interface allégée (04/12)
Clover Valley **gardé** (retour de l'utilisateur) mais « il faut revoir l'UI et tout le menuing, c'est lourd » (bandeau, onglets, panneau parchemin, barre à 7 cases, grandes fiches). [Maquette 6](https://claude.ai/artifact/Vs8u9jKgaRr9LEp9xPdVmF) (`maquettes/racines-6/`, mêmes scènes) : **une pastille** (heure, météo), **un menu ☰** (sac, herbier, aménager, pluie, nuit), **une barre** (4 lieux + 4 outils : arrosoir, graines, hache, pioche), **bulles d'actions posées sur la fleur ou l'animal** à la place des fiches, bande de meubles en bas pour aménager, herbier et sac en panneau plein écran, message d'absence en toast. Trois styles au choix (boutons sous le téléphone) : **Argile** (couleurs et icônes de l'interface du pack), **Crème** (doux, moderne), **Verre** (sombre translucide). **Style « Verre » choisi le 05/12** (sombre translucide, flou, coins arrondis) ; icônes des lieux encore en émojis (à remplacer par des icônes du pack ou dessinées). Prochaine étape : M1, prototype jouable dans `racines/`.

## Idée d'origine (passages d'IDEES.md déplacés le 05/11)
Recopiés tels quels lors du rangement du 05/11 ([`plan-rangement.md`](plan-rangement.md), phase 3) ; `IDEES.md` ne garde qu'une ligne qui renvoie ici. Les liens relatifs de ces passages partent de la racine du dépôt.

*Section « Jardin contemplatif (idée du 16/10) » :*

1. **Racines** (jardin zen en temps réel, partage en famille) — une île-jardin qui flotte au-dessus des nuages ; les plantes poussent **en temps réel**, même jeu fermé (2 à 6 h pour une commune, 6 à 48 h pour une rare) ; la **météo réelle** du jour change ce qui pousse ; on **croise** des plantes fleuries pour créer des espèces inédites qu'on nomme dans l'**herbier** ; aucune plante ne meurt (elle fait la sieste) ; **pas de classement**, pas de chrono. Partage : **offrir une graine** à un proche, visiter son jardin, herbier familial. Style aquarelle pastel, musique générative douce, mode nuit. Document de game design complet (écrit avant la Ludothèque), **adaptation à la Ludothèque validée** (technique sans build, météo Open-Meteo sans clé, code de graine, SQL Supabase pour les visites) et **brainstorming fait le 16/10** (22 réponses : toute la famille, ~60 espèces, génétique devinable, vue en portrait…) : [`specs/racines.md`](specs/racines.md). Prochaine étape : la maquette du style, 2 variantes (pixel art pastel, aquarelle à contours encrés).

## M1 : prototype jouable (05/12)
Dans `racines/` (`index.html`, `style.css`, `jeu.js` = moteur de la maquette 6 + interface, `img/` = extraits Clover Valley). Temps réel : `Date.now()` (+ décalage de debug `Racines.avancer(min)`), tout est daté et rattrapé à la réouverture. Valeurs : durées 3 à 16 h selon l'espèce, sieste après 72 h sans eau, arrosage −6 % (1 fois / 4 h), graines 18 h après floraison, mutation 22 % vers une espèce voisine du cercle des teintes, animaux (vache 8 h, brebis 24 h, poule 6 h), repousse arbre 6 h / rocher 4 h / filon 12 h. Pas encore : météo, traversée, défi du jour, classement.

## M2 : un vrai territoire (question de l'utilisateur du 07/12, à valider)
La ferme de M1 est une démo (un champ de 12 parcelles). Cible : **terrain qui s'agrandit** (parcelles à défricher puis à acheter, la vue dézoome), **décor** posable (barrières, chemins, sols, lanternes, bancs ; même mécanique que l'aménagement de la maison), **arbres** à planter (pousse en temps réel, fruits) et à couper (bois, repousse), **bâtiments à rénover** (étable, poulailler, bergerie : ruine → rénovée avec bois / pierre, chaque bâtiment donne des places à des animaux), animaux achetés ou trouvés. Ordre proposé : 1. décor et sols posables, 2. arbres plantés, 3. extension du terrain, 4. rénovation des bâtiments.

## Maquette 7 (07/12) : toutes les cultures du pack
Retour : la ferme de M1 n'utilise pas bien le pack (une seule fleur recolorée, terre quadrillée). `maquettes/racines-7/` : les 19 cultures de `Crops.png` (sachet, 4 à 6 stades, 4 récoltes : normale / argent / or / violette), les pièces de terre telles que prévues par l'auteur (**erreur, corrigée le 07/12 : les ronds ne sont pas des emplacements de plante, voir « autotile à 47 tuiles »** ; terre mouillée = la même pièce en foncé). Directions : A parcelles de 4 (pièce 4 × 4), B planches serrées (pièce 3 × 3), plus un catalogue. Question ouverte : une culture par emplacement avec la qualité à la récolte (étoiles) à la place des mutations de fleurs ; l'herbier de fleurs devient un chapitre à part.

## Maquette 8 (07/12) : défricher, labourer, planter (esprit Stardew Valley)
Demande de l'utilisateur : un outil pour **retourner la terre** (la houe), mais d'abord **défricher** (couper des arbres, casser des cailloux…) pour agrandir ses parcelles ; utiliser un maximum du pack. `maquettes/racines-8/` (jouable) : un coin dégagé au départ, le reste sauvage (arbres → souches → bois, arbres fruitiers, rochers, buissons, touffes, troncs, champignons et fleurs à ramasser) ; la terre se retourne **case par case** et se raccorde toute seule (lecture erronée de la feuille `tilled_dirt`, corrigée le 07/12 : c'est un autotile à 8 voisins) ; les 19 cultures et leurs qualités ; arrosoir, **arroseur** du pack (arrosage en croix) ; le héros du pack avec ses animations. Outils : hache, pioche, houe (le marteau du pack faute de houe), arrosoir. Reste à décider : quelles zones se débloquent (barrières, achat de terrain ?), énergie ou non, saisons, usage des animaux (poules, chats, chiens du pack).

## Maquette 9 (07/12) : interface du pack, bâtiments, terre sans trous
Décisions de l'utilisateur : **pas de limite d'énergie**, **l'herbier de fleurs reste à part** ; les constructions du pack sont modulaires (`Buildings/Modular` : murs, toits, sols en plusieurs couleurs) donc on peut générer des bâtiments, en plus des 26 bâtiments tout faits de `premade-buildings.png` (maisons, grange, silo, boutique…). `maquettes/racines-9/` : interface du pack (`UI/Clock` horloge jour / nuit, `UI/Inventory/Blocks` panneaux en 9 tranches, `Slot` emplacements d'outils) ; la grange est une ruine à rénover (bois + pierre) ; les « ronds verts » de la terre étaient les trous de la feuille `tilled_dirt` (emplacements de plantes prévus pour des pièces de terre en bloc), rebouchés pour le labour case par case. À faire ensuite : générateur de bâtiments à partir des pièces modulaires, UI du pack pour les dialogues (`dialog_box`) et le livre (`Book`).

**Labour case par case (07/12, retour sur la maquette 9 ; approche abandonnée le même jour, voir le paragraphe suivant)** : les pièces de la feuille `tilled_dirt` ne se raccordent pas pour une terre de 1 ou 2 cases de large (on obtient un début de route). La maquette 9 prend donc seulement l'intérieur propre du pack (colonne 9, rangée 2) et **dessine le contour** (couleurs relevées dans la feuille, bords ondulés) sur la forme de toutes les cases retournées ; la terre mouillée suit le même principe avec la feuille `wet_tilled_dirt`.

### Terre retournée : c'est un autotile à 47 tuiles (07/12)
`Tilesets/tilled_dirt.png` (et `wet_tilled_dirt.png`, sans doute aussi les autres feuilles 192 × 64 : chemins, pierre, herbe) est un **autotile « blob » de 47 tuiles** (grille 12 × 4, case (10,1) vide, plein = (9,2)). Chaque tuile correspond à une combinaison des 8 voisins (un coin ne compte que si ses deux côtés sont là). Les « ronds verts » étaient des coins intérieurs posés côte à côte dans l'image modèle : ils ne s'affichent jamais quand on choisit la tuile d'après les voisins. Table `BLOB` (masque N, NE, E, SE, S, SO, O, NO → colonne, ligne) dans `maquettes/racines-9/index.html`, tirée des pixels de chaque bord. Erreur des essais précédents : feuille lue comme des formes toutes faites, 4 voisins seulement, rustines (trous bouchés, cadres, contour calculé). Animation de la houe : `Character/Boy/Hoe/hoe_down.png`. Porté dans `racines/jeu.js` le 07/12 (fonction `blobTuile`, plus de `sansTrous`). Les chemins du pack (`Summer_dirt_path`, `stone_path`, etc., 192 × 64) ont la même disposition : même table. La clôture (`Fences.png`, 4 × 4) choisit sa tuile selon ses 4 voisins (table `FCELL` de la maquette 9).

Maquette 9 réorganisée le 07/12 : allée de terre du pack, potager clôturé déjà planté avec un arroseur, panneau « À rénover » en bois, lisière de forêt, broussailles à défricher autour.

**Maquette 9 validée le 07/12** par l'utilisateur (« quelques ajustements à faire pendant le développement mais globalement c'est très bien »). Elle sert de modèle à M2.

## M2 révisé d'après la maquette 9 (07/12, à lancer)
1. **La ferme sur une grille de tuiles** (comme la maquette 9) : allée, potager clôturé, nature sauvage à défricher (hache, pioche), houe case par case, terre et chemins en autotile 47 tuiles, clôtures à 4 voisins, interface du pack (horloge, panneaux, emplacements), animations du héros du pack.
2. **Les 19 cultures du pack** en temps réel (durées en heures), qualités normale / argent / or / violette, arrosoir et arroseur ; le jardin de fleurs et l'herbier (croisements, mutations) restent un chapitre à part : un parterre près de la maison.
3. **Grange à rénover** (bois + pierre) qui accueille les animaux de M1 ; ensuite d'autres ruines.
4. **Terrain qui s'agrandit** (la vue défile, zones à débloquer), puis décor posable et générateur de bâtiments modulaires.
Reprise de la sauvegarde de M1 (fleurs, herbier, animaux, ressources).

## Ferme à aménager (07/12, demande de l'utilisateur)
Retour sur le plan M2 : « je préférerais que le joueur puisse aménager comme il veut » ; il défriche et retourne la terre où il veut, coupe du bois et casse des pierres pour **fabriquer** barrières, allées, etc. ; le héros ne se téléporte plus : **toucher pour marcher** (choix de l'utilisateur parmi toucher / joystick / les deux). Temps réel gardé : les cultures rapides rapportent peu, les lentes beaucoup ; l'arrosage compte.

Fait dans `racines/ferme.js` (chargé avant `jeu.js`, qui lui passe ses outils) :
- **Carte** 18 × 30 tuiles de 32 px (sprites du pack ×2, comme la maquette 9), la caméra suit le héros. Maison (porte → la maison), grange (porte → l'étable), lampe, boîte aux lettres, **caisse du marché**, allée de terre ; lisière d'arbres non coupables ; nature sauvage clairsemée près de la maison, dense plus bas.
- **Déplacement** : toucher une case → chemin le plus court (BFS 4 directions, obstacles contournés), le héros s'arrête sur une case voisine, se tourne et agit avec l'outil choisi. Arbres et objets hauts : on peut toucher leur dessin.
- **Outils** : hache (arbre 4 coups → 4 bois puis souche 2 coups → 2 bois ; branches 3 bois ; buisson 1 bois), pioche (rocher → 2 pierre), houe (herbe ↔ terre retournée), arrosoir, graines, **construire**. Mauvaises herbes, champignons, fleurs sauvages : à la main (12 % de chance d'une graine dans une herbe).
- **Cultures** : les 19 du pack, de 30 min (radis, graine 4, vend 10) à 36 h (pastèque, graine 80, vend 540). Elles **ne poussent que si la terre est humide** : un arrosage tient 6 h, un arroseur arrose sans fin (croix, ou 3 × 3 pour celui en cuivre). Le temps humide est compté même jeu fermé. Qualités à la récolte : normale 70 %, argent 20 % (×1,25), or 8 % (×1,5), violette 2 % (×2). La récolte va dans le sac, on vend à la caisse du marché, où l'on achète les graines (départ : 20 pièces, 6 radis, 2 navets).
- **Fabriquer** (outil construire, bande du bas) : barrière 1 bois (se raccorde selon ses 4 voisins), allée de terre gratuite, allée de pierre 1 pierre (autotile 47 tuiles), arroseur 2 pierre + 1 bois, arroseur de cuivre 2 cuivre + 2 pierre, lanterne 2 bois + 1 pierre (éclaire la nuit), épouvantail 4 bois. Retoucher un objet posé avec l'outil le reprend et rembourse.
- **Repousse** : une herbe, des branches, un caillou ou un champignon par heure réelle sur l'herbe libre (au plus 40 débris).
- Le jardin de fleurs de M1 (12 emplacements, croisements, herbier) devient le lieu **Jardin** ; la barre a un bouton de lieu (ferme, jardin, étable, maison, mine) puis les outils du lieu. Pièces affichées dans la pastille du haut.
- Pas encore : interface du pack (on garde Verre pour l'instant), grange à rénover, extension du terrain, plantation d'arbres, saisons.

### Tout sur la même carte (07/12, retour de l'utilisateur)
« Les fleurs je les ferais pousser au même endroit que les cultures ; en fait tout doit se faire sur la même grande map, les animaux etc. » Fait (v187) :
- **Fleurs** : leurs graines (les 12 espèces, `S.seeds`) sont dans la bande des graines, après les légumes ; elles se sèment sur la terre retournée et poussent comme les cultures (seulement en terre humide, durée de l'espèce). Épanouies, elles entrent dans l'herbier et donnent **deux graines toutes les 12 h** à la main (22 % de chance de devenir une espèce voisine). La houe arrache une plante (une fleur rend sa graine). Les fleurs plantées dans l'ancien jardin redeviennent des graines au chargement.
- **Bêtes** : elles vivent dans un **enclos** (barrières de 7 × 6 cases devant la grange, portail sous la porte) ; elles restent dans la zone qu'on atteint depuis l'enclos sans passer une barrière, un portail ou de la terre retournée (au plus 90 cases, sinon près de la grange) : le joueur peut agrandir l'enclos en déplaçant les barrières. Toucher une bête : le héros y va, fiche habituelle (caresser, nourrir, traire…). Toucher la grange : accueillir une bête (20 bois + 10 pierre). Nouveau à fabriquer : **portail** (2 bois), que le héros traverse mais pas les bêtes.
- **Mine** : son entrée (pièce de `mines.png`) est au sud-est de la carte, au bout d'une **allée qui traverse la forêt** ; toucher l'entrée → la mine. La maison et la mine restent des intérieurs ; un bouton « ◀ Sortir » ramène à la ferme. Plus de bouton de lieu dans la barre.
- Code des anciens lieux (jardin de 12 emplacements, étable) retiré de `jeu.js` ; `TREE` et `ROCKS` gardés pour relire les anciennes sauvegardes.
- Étiquette et jaquette refaites avec la ferme (potager, fleurs, enclos ; entrée `racines` d'`outils/etiquettes.js`).
