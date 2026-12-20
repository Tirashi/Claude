# Orbital Corp (`orbital/`) — consignes

Jeu d'usine 3D pour ordinateur (ex-« Avant l'hiver »). Cahier des charges : `specs/avant-l-hiver.md` (« Concept v3 » fait foi).

## Fichiers
- `index.html` : la page (styles, panneaux) ; `charge.js` précharge les modèles (`modeles/<nom>.glb` + `.jpg`, `-n` / `-r` pour le relief) puis lit `js/*.js` et les lance **dans un seul bloc**, dans l'ordre de `SCRIPTS` : les fichiers partagent leurs `const` et s'emballent par réaffectation (`f=(g=>function(){…g()})(f)`).
- `js/` : repris des sources de la maquette 20 (`outils/avant-l-hiver/m8/`, qui restent aux maquettes) et nettoyés au fil des lots. `fusee.js` porte le hangar, les drones, le tutoriel et l'ascenseur (bâtiment `site`, phases `ETAPES`, `ascPhaseFinie`) ; `ascenseur.js` : concurrent, médailles, engrenage, 3D de l'ascenseur ; `palier2.js` : paquets I–II, sable siliceux et verre, recettes de l'assembleuse II, banc de batteries, arbre de recherche par phases ; `port.js` : terminal du port, navire, contrats des clients, recettes alternatives (`ALTS`, techs `alt_<id>`, essais : `AH_PORT`). `palier34.js` : paliers 3 et 4 (aciérie, four à arc, géothermie sur les sources `S.srcs`, puits et raffinerie reliés par les conduites d'`energie.js`, fabricateur ; phases 3 et 4 ; essais : `AH_P34`) ; `palier56.js` : paliers 5 et 6 (mines d'uranium et de terres rares, enrichisseur, fission, fusion, recettes du fabricateur `RFAB`, phases 5 et 6 ; essais : `AH_P56` ; toutes les recettes pour le simulateur : `AH_RECETTES`, lu par `outils/orbital-simulateur.js`).
- Modèles : faits dans Blender (`outils/avant-l-hiver/blender/`), copiés ici en `.glb`. **Méthode du 20/12** (détail dans le cdc, « Méthode des modèles ») : 1. fiche « comment ça marche » (pièces mobiles, liaisons, tuyaux, câbles) d'après de vraies machines ; 2. volumes simples + animation **sans cuisson**, puis détails un sous-ensemble à la fois ; 3. vues ortho avec grille, 3/4 une couleur par pièce, au moins trois défauts listés face à l'image de Nano Banana, contrôles (`controle.py` + faces superposées, bouts des pièces mobiles sur un axe) ; 4. vérification dans la vitrine et le jeu (captures, gros plans des liaisons, bande de 6 à 8 instants du cycle) ; 5. planche de revue pour l'utilisateur ; **cuisson (`fabriquer.py`) seulement après sa validation** du fonctionnement et de l'animation.

## Pièges
- Dans la page, `S` n'est pas global : `AH_FZ.S`, `AH_FZ.R3`, `AH_FZ.ETAPES`, `AH_MAJB()` pour les essais.
- Un script qui lit une `const` d'un fichier chargé après lui doit attendre (`setTimeout`) : ex. `RECS` (ui.js).
- Restes des anciennes maquettes encore présents et dormants (canons, saboteurs, Refuge, village) : à retirer quand on touche le fichier.
- Essai local : serveur à la racine du dépôt (la page lit `../lib/three.min.js`), Chromium sans écran très lent (quelques images/s).
- Sauvegarde : `orbital.partie`.
