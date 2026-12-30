---
name: republier-artefact
description: Republier l'artefact claude.ai d'un jeu de la Ludothèque au même lien après une modification (tableau des liens de tous les jeux, fabrication de la copie avec outils/artefact.py).
---

# Republier l'artefact d'un jeu

1. Fabriquer la copie : `python3 outils/artefact.py <dossier>/index.html <scratchpad>/<jeu>.html` (intègre les scripts et styles locaux, retire ludo-scores.js et les boutons de retour). Lire les avertissements (liens relatifs restants).
2. Lire l'artefact existant (`Artifact`, `action: "read"`, `url` = lien ci-dessous), comme l'exige l'outil.
3. Publier avec `url` = le même lien et `file_path` = la copie. Ne pas passer `icon` (on garde celui de l'artefact).
4. Donner le lien à l'utilisateur.

Pas republiés depuis le retour au menu (dont Escadrille !) : le faire à leur prochaine vraie modification.

Un jeu sans lien ci-dessous : demander le lien à l'utilisateur avant d'en créer un nouveau. Un nouveau lien d'artefact s'ajoute dans ce tableau.

| Jeu | Lien |
|---|---|
| Bonshommes de neige (`bonhommes-de-neige/`, le jeu a remplacé la maquette le 23/12 ; police Google) | https://claude.ai/artifact/TvXJzKmrRBBXAf8r7fu3g4 |
| Écrase ! (`ecrase/`, créé le 07/12 ; police Google) | https://claude.ai/artifact/ViJNxWuBYFnkTAHxobK1G3 |
| Mon journal (`journal/`, créé le 06/12 ; polices Google à la place de celles du dépôt) | https://claude.ai/artifact/6zCzYksSvyB7RWtLQkYsfd |
| Accueil de la Ludothèque (`index.html`) | https://claude.ai/artifact/2ThkvtRxf5y61K7bJWiAX7 |
| Amiral ! | https://claude.ai/artifact/XqUmx4zyyEARcrVjDHZE7v |
| Le Club d'agility | https://claude.ai/artifact/BT1R6L5DFd18w9A3XYghuc |
| Picross Dex | https://claude.ai/artifact/Ctm7ugtEDTNNCs6ExDViXQ |
| Lignée | https://claude.ai/artifact/LKCMLo7P1pC7QEJ5UyqcJA |
| Injagility, Infini (`injagility/index.html`) | https://claude.ai/artifact/Tk729YfzNqNXeBqfZYjs7k |
| Injagility, Parcours (`injagility/parcours.html`) | https://claude.ai/artifact/LxcviTcJyAAGWd32HwPGmb |
| Orbite | https://claude.ai/artifact/UysU574KpYMa7DdHhKsaHv |
| Lune-Rover | https://claude.ai/artifact/Caj42czGsSbBgwVmRVNR8T |
| Pont stellaire | https://claude.ai/artifact/Twgkpb1scdCh2Th6Nh35bF |
| Alunissage | https://claude.ai/artifact/2TgrmzSKuzoyPHYufyHrWh |
| Nebula | https://claude.ai/artifact/EPDtjTHPDsCnYKjtHCuxwY |
| La colonie (`ile/`) | https://claude.ai/artifact/9AnNRRCCBu4pgYh35UwrPb |
| Calculator | https://claude.ai/artifact/2S5ABaMyUfFsbsjRAWbJZD |
| Empilage | https://claude.ai/artifact/B7BHw4hC7rLzf9tT5kjuaB |
| Escadrille ! | https://claude.ai/artifact/SUuAXS5scLnstbth9eZ7zV |
| Yams | https://claude.ai/artifact/L4nurJpT9pb8BqpJTmvyZ3 |
| Le Magasinier | https://claude.ai/artifact/Uahoa9oJi7L8KFbNxj9TPX |
| Capitaine du port | https://claude.ai/artifact/7vRaNExcDvmDWeWGLeFsyq |
| Duché | https://claude.ai/artifact/5Ad2yYzProUEqpSx7Q3ook |
| Bannières (le jeu a remplacé la maquette 3 le 22/10) | https://claude.ai/artifact/WjSLr1Tx1CPvWEWGmGzyUQ |
| Le Thé des Jarls | https://claude.ai/artifact/PLQNi8AmqLteaTQg7eFcFs |
| La Boutique de cartes (le jeu a remplacé la maquette 2 le 23/10 ; Three.js depuis cdnjs) | https://claude.ai/artifact/CfcT2Wzc9QEsbNUouQD5Y6 |
| Ciel de guerre (le jeu a remplacé la maquette « Escadrille crépuscule » le 18/11 ; copie fabriquée par `python3 outils/escadrille-pixel/artefact_cdg.py <sortie>` : modèles en base64, Three.js depuis cdnjs) | https://claude.ai/artifact/PDk84xmucTtuHMLcsZhVDT |
| Écurie miniature (créé le 20/11 ; après `artefact.py`, remplacer le bloc `<script>` de Three.js par `<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>`) | https://claude.ai/artifact/6sN4o6Ygus6bqVng2wiqtP |
| Les Bannis (copie fabriquée par `python3 outils/bannis-artefact.py <sortie>` : images en data: dans `window.BANNIS_IMG`, Jersey 10 depuis Google Fonts) | https://claude.ai/artifact/XnEsz7CYgnAcRDCfhchcHh |
| Stratégie spatiale, nom provisoire (le jeu a remplacé la maquette le 20/11 ; copie fabriquée par `python3 outils/strategie-ciel/artefact.py <sortie>` : modèles en base64 dans `window.SC_B64`, Three.js depuis cdnjs, Silkscreen depuis Google Fonts) | https://claude.ai/artifact/CS2t1YEqkqfjtzGnUhgy5A |
| Doggy Saga | https://claude.ai/artifact/6BHJa8xeXP91zKLkf1GiN6 |
| Mineur de l'espace (banc d'essai depuis la session 2, 31/10) | https://claude.ai/artifact/JuLojAXG94xkZTHEXY2k2g |
| Dragon Simulator (le jeu a remplacé la maquette 3D le 02/11 ; après `artefact.py`, insérer `<script>window.DS_MODELES_B64="…"</script>` (base64 de `modeles.glb`) juste avant le script de `monde3d.js`) | https://claude.ai/artifact/93nrGTRHG1G1qbt9GCg97q |

Queens, Sudoku, Touché Coulé, Tetris, Snake, Asteroids, Solitaire, le Jeu de la vie, Odyssée, Le Mot d'or, Romet et Résistance **n'ont pas d'artefact** : on les joue sur le site. Ne pas en créer sans demande.
| Armateur des étoiles (`flotte/`, ex-« Flotte du bureau » ; créé le 26/11) | https://claude.ai/artifact/G8fypxapvG7eFT7PaSvrzU |
| La taverne (`taverne/` ; `python3 outils/taverne/artefact.py <dossier>`, publier tout le dossier ; solo seulement ; a remplacé la maquette 1 le 27/12) | https://claude.ai/artifact/U4m4JfWF61n14RmHsQ1ep1 |
| L'atelier en pagaille (`atelier-noel/` ; copie fabriquée par `python3 outils/atelier-noel/artefact.py <dossier>`, puis publier tout le dossier avec publish_files ; solo seulement) | https://claude.ai/artifact/7zUwxJqyxz3o2ir7zFAiuH |
| Maquette de la fin de L'atelier en pagaille (`maquettes/atelier-noel-fin/` ; copie fabriquée par `python3 outils/atelier-noel/artefact-fin.py <dossier>`, publier tout le dossier) | https://claude.ai/artifact/Pz79rCzK4oyP1gKTUyxeyy |
| Maquette du décor KayKit de L'atelier en pagaille (`maquettes/atelier-noel-kaykit/` ; `python3 outils/atelier-noel/artefact-kaykit.py <dossier>`, publier tout le dossier) | https://claude.ai/artifact/DvjTWvQefLLSQ9eLg8gnUP |
| Maquette du vestiaire et des menus de L'atelier en pagaille (passée dans le jeu le 24/12, ne se republie plus) | https://claude.ai/artifact/CX3s4eoEDoAhPb469TG5iz |
| Orbital Corp (`orbital/`, créé le 19/12 ; copie fabriquée par `node outils/orbital-artefact.js <dossier>` (scripts dans la page, modèles en .json), puis publier tout le dossier avec publish_files : index.html + modeles/*) | https://claude.ai/artifact/Q8qTNZSBGsiPwMQC8FMp1G |
| Ruines et Artéfacts (`temples/` ; copie fabriquée par `python3 outils/temples-artefact.py <sortie>` : images en base64 ; créé le 04/12) | https://claude.ai/artifact/EkAxtvhaCPZfwsWvP4wdCm |
