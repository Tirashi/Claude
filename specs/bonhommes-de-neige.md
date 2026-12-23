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
[Maquette 2](https://claude.ai/artifact/Nsj8yXQSmEJ8FLYSZuryDQ) : `maquettes/bonhommes-de-neige-2.html`, copie du jeu + curseur d'heure et boutons de surprises. **À choisir : la nuit**, A Lune (bleue), B Violette ou C Polaire (verte).
1. **Heure réelle** : palettes aube, jour, crépuscule et nuit mélangées ; lever et coucher calculés d'après la date pour le centre de la France, sans position ; fenêtres qui éclairent la neige.
2. **Père Noël** : traîneau devant la lune, grelots, après 2 ou 3 min de nuit puis rarement ; plus souvent le 24 décembre ; lâche un cadeau en parachute.
3. **Surprises rares** : étoile filante, aurore, renard, hibou qui se pose sur le plus haut bonhomme.
4. **Bonshommes vivants** : dorment la nuit, se regardent quand ils sont voisins, frissonnent dans la tempête.
5. **Tenues à gagner** dans les cadeaux (bonnet de lutin, lunettes, guirlande), à poser soi-même : pas dans la maquette.
6. **Météo** : neige calme, gros flocons, tempête, ciel dégagé.
7. **Album de souvenirs** daté des surprises vues : pas dans la maquette.
8. **Dates spéciales** : guirlandes en décembre, feu d'artifice au Nouvel An.

Ordre proposé : lot 1 = 1, 2 (sans tenue), étoile filante, guirlandes ; lot 2 = 5 et 7 ; lot 3 = le reste.
