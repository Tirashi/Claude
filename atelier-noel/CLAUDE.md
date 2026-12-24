# L'atelier en pagaille : notes pour Claude
Jeu PC et téléphone à la première personne (Three.js r128, Rapier 0.21) : ranger les jouets du père Noël, seul ou jusqu'à 4. [Cahier des charges](../specs/atelier-noel.md). Démo.
- Scripts classiques : `charge.js` (gros fichiers de `lourd/`, **hors de `FILES`**), `jouets.js` (sortes, `fusion`), `sons.js`, `decor.js` (pièces, train), `coque.js`, `meubles.js`, `feu.js`, `figurants.js`, `decor-plus.js`, `sauvegarde.js` (`Sauve`), `lutin.js` (`Lutin` : look, gestes ; bras animés à part), `coin.js`, `jeu.js` (règles, joueur, affichage ; test : `window.Atelier`), `quetes.js` (`Quetes` : affaires du père Noël, jouets cassés, fête d'étagère), `fin.js` (`Fin` : les 7 étapes de la fin, menées par l'hôte) et `dehors.js` (la clairière), `menus.js` (`Moi`, `Menus`), `reseau.js` (`Net`, lance le jeu à la fin), `tactile.js` et `.css` (`Tactile`) : **chargés seulement au doigt** (`TACTILE`, `?tactile`), remplacent des fonctions de `jeu.js` (`viser`, `bouger`, `placer`, `instances`…) : y reporter tout changement.
- Un jouet : `{s, id, p, q, etat, qui}` ; états `attente, sol, anim, sac, range, etabli` (en réparation, place `k`), `casse`, et chez les autres joueurs `autre`, `attend`.
- Sauvegarde : `atelier.parties`, `atelier.monde.<mode>` (12 octets par jouet, + 8 s'il est cassé), `atelier.carnet` et `atelier.lutin`, `atelier.reglages`.
- Réseau (direct, sinon relais Supabase chiffré : `relayer`) : l'hôte simule et tranche, l'invité n'a pas de physique pour les jouets. **Changer un message = `VERSION` + 1** dans `reseau.js`.
- Tests : `outils/atelier-noel/reseau-essai.js` et `reseau-releve.js` (l’hôte part), `fin-reseau.js` (la fin à trois), `reprise-essai.js` (« Reprendre ») (serveur sur le port 8799 ; Supabase imité), bloc dans `fumee.js`. Artefact : `outils/atelier-noel/artefact.py` (solo). Modèle KayKit de plus : `kaykit.py` puis `tri-kaykit.py`.

## Pièges
- **Jamais `sleep()`** de Rapier : le tas passe à travers le plancher ; on met les vitesses à zéro.
- Tout ce qui parcourt les 1 440 jouets à chaque image se paie : passer par les actifs, `mouv` ou `eveilles`.
- Pendant la fin (`Fin.en`), `viser`, `clic`, `lancer`, `bouger`, `camera`, `regard` et `dessiner` passent la main à `Fin` ; dehors (`Fin.dehors`), `J.p` n'est plus dans la maison. `Fin.nettoyer` remet tout, appelé par `repandre`.
- Une pièce hors de vue est gelée (`geler`) ; à plusieurs, `Net.vuParAutre` la garde éveillée.
