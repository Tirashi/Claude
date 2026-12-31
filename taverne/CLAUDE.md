# La taverne : notes pour Claude

## État
- **Statut** : 🔨 en construction (31/12)
- **Où on en est** : tout le jeu refait à la première personne (v245) : matin vu du dessus, soir de l'intérieur. Retours d'essai du 31/12 faits (v249) : grande entrée, portes et cloisons jusqu’au plafond, saut, vraies fenêtres sur un village, baquet ouvert, cartes d'achat.
- **Attend ton avis** : essai sur PC et téléphone couché, puis à plusieurs.
- **Prochaine étape** : selon l'essai, puis plus de contenu.
- **Liens** : [cahier des charges](../specs/taverne.md) · [artefact](https://claude.ai/artifact/U4m4JfWF61n14RmHsQ1ep1)

## Notes
Taverne à 1–4 joueurs, téléphone et PC ([cahier des charges](../specs/taverne.md)). Démo. Modules ES, Three.js r188. Matin vu du dessus, soir à la première personne.
- `plan.js` (mesures), `regles.js` (matin, travaux, bilan), `soir.js` (physique, clients, gestes, Lise) : sans affichage, tournent sous Node. Tout ordre passe par `J.fais(i, quoi, [args])`, **vérifié** (il peut venir d'un invité) ; gestes du soir : `J.fais(i, 'geste', [nom, …])`. `J.fond` / `J.vite` décrivent la partie (réseau, sauvegarde, relève). Joueurs : 0 hôte, 1–3 invités, 9 Lise (`j.bot`). `J.moi` = mon numéro.
- `scene.js` (bâtiment, meubles, `Perso`, photos ; caméras `cam` et `oeil`), `soiree.js` (vue première personne), `jeu.js` (menus, matin, liaison ; test : `window.Taverne`), `sons.js`, `reseau.js` (`Net`).
- Réseau : l'hôte tranche ; un invité calcule ses pas (`J.situe`, message `m`). **Changer un message = `VERSION` + 1** dans `reseau.js`.
- Sauvegarde : `taverne.parties` (3 au plus, chez leur propriétaire, matin et bilan), `taverne.reglages`.
- Modèles : `outils/taverne/modeles.py`, `murs.py`, `village.py` ; hors de `FILES`.
- Essais : `node outils/taverne/simuler.mjs [parties] [calme]`, `node outils/taverne/essai.cjs solo|tactile|direct|relais [captures]`. Artefact : `outils/taverne/artefact.py <dossier>` (solo).

## Pièges
- Textes d'un autre joueur : `propre()` avant tout affichage.
- `V.charge(avance, partie())` : sans partie, photos et tables sans tabourets.
- Assise : `AVANT` et `BASSIN` de `soiree.js` sont mesurés ; vérifier de profil si on y touche.
- Le village (`village()`) est réuni en un maillage par côté : garder ainsi (téléphone). Côté droit placé d'après `J.large`.
- Saut : `hauteur()` dans `soiree.js` ; un solide plus bas que `P.y` n'arrête plus et peut porter. Glisser seulement au sol.
- Un meuble se déplace d'un coup (`deplace`), jamais retiré puis reposé.
