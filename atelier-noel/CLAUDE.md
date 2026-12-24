# L'atelier en pagaille : notes pour Claude
Jeu PC à la première personne (Three.js r128, Rapier 0.21) : ranger les jouets du père Noël, seul ou jusqu'à 4. Cahier des charges : [`specs/atelier-noel.md`](../specs/atelier-noel.md). Démo.
- Scripts classiques : `charge.js` (gros fichiers de `lourd/`, **hors de `FILES`**), `jouets.js` (sortes, `fusion`), `sons.js`, `decor.js` (pièces, train), `coque.js` (bâti KayKit), `meubles.js` (meubles par pièce), `feu.js`, `figurants.js` (personnages animés), `decor-plus.js` (suspensions de la pièce seule, chat), `sauvegarde.js` (`Sauve`), `lutin.js` (`Lutin` : look, gestes ; bras animés à part), `coin.js` (décor du vestiaire, miroir), `jeu.js` (règles, joueur, affichage ; gestes ; objet de test `window.Atelier`), `menus.js` (`Moi` = ton lutin, `Menus` = accueil, solo, salon, vestiaire), `reseau.js` (`Net`, lance aussi le jeu à la fin).
- Un jouet : `{s, id, p, q, etat, qui}` ; états `attente, sol, anim, sac, range`, et chez les autres joueurs `autre`, `attend`. `id = sorte × n + rang`, le même partout.
- Sauvegarde : `atelier.parties`, `atelier.monde.<mode>` (12 octets par jouet), `atelier.carnet` et `atelier.lutin`, `atelier.reglages`.
- Réseau : l'hôte simule et tranche, l'invité n'a pas de physique pour les jouets. **Changer un message = `VERSION` + 1** dans `reseau.js`.
- Tests : `outils/atelier-noel/reseau-essai.js` (serveur sur le port 8799 ; Supabase imité), bloc dans `fumee.js`. Artefact : `outils/atelier-noel/artefact.py` (solo). Modèles : `outils/atelier-noel/modeles.py` ; lutins : `outils/atelier-noel/persos.js`. Un modèle KayKit de plus : `kaykit.py` (ou `kaykit-persos.py`) puis `tri-kaykit.py`. Les maquettes ont leurs scripts figés (`fige/`).

## Pièges
- **Jamais `sleep()`** de Rapier : le tas passe à travers le plancher ; on met les vitesses à zéro.
- Tout ce qui parcourt les 1 440 jouets à chaque image se paie : passer par les actifs, `mouv` ou `eveilles`.
- Une pièce hors de vue est gelée (`geler`) ; à plusieurs, `Net.vuParAutre` la garde éveillée.
