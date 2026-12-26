# Bonshommes de neige

Demande de l'utilisateur (23/12), d'après l'easter egg d'hiver de Claude : il neige sur une surface ; en passant la souris sur la neige, on crée une boule qui grossit en roulant ; on attrape la boule et, posée sur une plus grosse, elle donne un bonhomme de neige qui garde la forme des deux boules.

## Maquette 1 (23/12) : `maquettes/bonhommes-de-neige.html` ([artefact](https://claude.ai/artifact/TvXJzKmrRBBXAf8r7fu3g4))
Jouable à la souris et au doigt, trois décors sur la même mécanique ; **B choisie le 23/12** :
- **A Minuit** : fond sombre et plateau épuré, proche de l'easter egg ; une boule lâchée hors du plateau tombe.
- **B Village** : crépuscule illustré, chalet, sapins, sol vallonné sur toute la largeur.
- **C Globe** : tout se passe dans une boule à neige qu'on peut secouer ; compteur sur la plaque.

Mécanique :
- la neige est une hauteur par colonne de 2 px : rouler en retire, la chute en remet ;
- souris : survoler roule, cliquer attrape. Doigt : glisser roule, tirer vers le haut soulève ;
- cercle orange en pointillé = la pose donnera un bonhomme ; boule du dessous plus petite = la boule glisse à côté et un message l'explique ;
- ajouts proposés : troisième boule possible, cinq tenues, regard qui suit le pointeur, bonshommes déplaçables ; les miettes (rayon < 9) fondent.

## Le jeu (23/12) : `bonhommes-de-neige/`
Décor B seul, mêmes règles que la maquette, plus :
- scène gardée d'une visite à l'autre (`neige.scene`, en proportion de l'écran) ;
- sons synthétisés : neige qui crisse en roulant, pouf à la pose, carillon à la naissance (coupables) ;
- lâcher tout en bas de l'écran fait fondre la boule ou le bonhomme ;
- menu : compteur, plus grand bonhomme en cm, son, tout effacer (deux appuis), retour à la Ludothèque.

Écrans vérifiés (simulés, 23/12) : de 320 × 568 à 820 × 1180, portrait, paysage et rotation ; en paysage, menu sur deux colonnes.

Choix faits sans demande : un simple jouet, sans but ni classement ; nom gardé. À essayer sur le téléphone : geste rouler / soulever, volume des sons.
Idées : nuit et lampions, tenues à choisir, boule à neige à secouer (décor C).

## Suite validée le 23/12 (« je valide toutes tes idées »)
[Maquette 2](https://claude.ai/artifact/Nsj8yXQSmEJ8FLYSZuryDQ) : `maquettes/bonhommes-de-neige-2.html`, copie du jeu + curseur d'heure et boutons de surprises. **Nuit A Lune choisie le 23/12** (B Violette et C Polaire écartées) ; tout est dans le jeu depuis le 23/12 (v223).
1. **Heure réelle** : palettes aube, jour, crépuscule et nuit mélangées ; lever et coucher calculés d'après la date pour le centre de la France, sans position ; fenêtres qui éclairent la neige.
2. **Père Noël** : traîneau devant la lune, grelots, après 2 ou 3 min de nuit puis rarement ; plus souvent le 24 décembre ; lâche un cadeau en parachute.
3. **Surprises rares** : étoile filante, aurore, renard, hibou qui se pose sur le plus haut bonhomme.
4. **Bonshommes vivants** : dorment la nuit, se regardent quand ils sont voisins, frissonnent dans la tempête.
5. **Tenues à gagner** dans les cadeaux (bonnet de lutin, lunettes, guirlande), à poser soi-même ; bonnets et chapeaux au choix, lunettes et guirlande en plus.
6. **Météo** : neige calme, gros flocons, tempête, ciel dégagé.
7. **Album de souvenirs** daté des surprises vues, dans le menu.
8. **Dates spéciales** : guirlandes en décembre, feu d'artifice au Nouvel An.

Dans le jeu :
- **garde-robe** (demandée le 23/12) : toucher un bonhomme sans le déplacer ouvre les tenues et cinq couleurs ; les trois tenues de cadeau sont montrées fermées ; un cadeau ouvert donne la première qui manque ;
- délais (temps passé à l'écran) : Père Noël après 2 min 20 de nuit puis toutes les 8 à 12 min (30 s puis 2 min 30 à 4 min le 24) ; étoile filante toutes les 45 à 120 s ; aurore, renard ou hibou toutes les 80 à 170 s ; météo toutes les 2 à 3 min, tempête de 22 s ;
- feu d'artifice les nuits du 31 décembre et du 1er janvier ; guirlandes du 1er décembre au 6 janvier.

À essayer sur le téléphone : toucher (habiller) contre tirer (soulever), délais, sons, fluidité la nuit.

## Géants et boules lancées (23/12, demandé par l'utilisateur, v224)
- **Six boules** au plus, de la plus grosse à la plus petite. Dès quatre, la pile se balance (`penchant`). Quand elle touche le haut de l'écran, toutes les boules rapetissent ensemble (`echelle`, `M.ech`) : les tailles en cm ne changent pas.
- **Lancer** : lâcher une boule d'un geste vif (vitesse sur le dernier dixième de seconde, `elanGeste`). Force = grosseur × vitesse, plus la pile est haute plus elle est fragile.
  - petite boule : grimace, il vacille ; à la tête, le chapeau s'envole (le toucher le rend, sinon il revient après 7 s) ;
  - boule d'au moins un tiers du ventre et lancée fort : il s'écroule ; sa tenue attend (`M.garde`, sauvegardé) et revient au prochain bonhomme bâti, qui n'est pas compté comme nouveau.
- Souvenirs ajoutés : « Un géant de six boules », « La grande dégringolade ».

## Secrets, tenues, photo et chien (23/12, v225, « fait tout »)
**Lot A, les secrets du village** (l'utilisateur aime beaucoup l'idée de petits décors à débloquer, 23/12 ; « toquer à la porte » et « cliquer sur la lune » sont de lui, le reste est proposé, validé). Chaque secret donne un décor à poser et déplacer (bas de l'écran = rangé), repris dans la feuille **Décors** du menu :
| Secret | Ce qui se passe | Décor gagné |
|---|---|---|
| Toquer trois fois à la porte du chalet | la lumière bouge, un lutin ouvre et râle | lanterne |
| Toucher la lune | elle fait un clin d'œil ; trois nuits différentes | croissant de lune sur pied |
| Toucher une étoile filante avant qu'elle file | elle tombe dans la neige | étoile pour la cime du sapin |
| Lancer une boule dans la cheminée | la fumée tousse, la suie vole | luge |
| Secouer un grand sapin | la neige tombe, un écureuil sort | petit sapin à décorer |
| Caresser le renard quand il s'arrête | il se roule dans la neige | niche |
| Toucher le hibou | il hulule et laisse une plume | nichoir |
| Voir l'aube, le jour, le crépuscule et la nuit | carillon | horloge de village |
| Sortir pendant une tempête et garder un bonhomme debout | le vent tombe | moulin à vent |
| Réunir cinq bonshommes | ils chantent | feu de camp |
| Bâtir un géant de six boules | drapeau planté au sommet | toise géante |

L'**album** est illustré : une vignette dessinée par secret et par souvenir, une devinette pour chaque secret pas encore trouvé (et le compte pour la lune et le ciel). La même devinette s'affiche en touchant un « ? » de la feuille Décors.

Gestes : l'étoile filante, le hibou, le renard et le chien réagissent dès l'appui ; porte, lune, sapins et décors seulement au relâcher sans avoir glissé, pour ne pas gêner le roulage. Les bonshommes passent avant les décors. La toise s'allonge avec le plus grand bonhomme. L'étoile lâchée près du petit sapin se pose à sa cime. Une fois la lanterne gagnée, toquer donne un cadeau par jour.

**Lot B, les tenues** : couronne (géant de cinq boules), bois de renne (Père Noël vu cinq fois) ; chapeau de sorcier, bonnet péruvien, nœud papillon, moustache, pipe à bulles, balai et cape dans les cadeaux.

**Lot C** : bouton Photo (cadre blanc daté, à envoyer ou à enregistrer), chien qui rapporte les petites boules lancées, bataille (un bonhomme touché renvoie une boule qui s'écrase sur l'écran). Deux souvenirs de plus : `chien`, `bataille`.

Pas essayé sur un vrai téléphone : sons, fluidité, envoi de la photo.
