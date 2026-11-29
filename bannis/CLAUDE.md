# Les Bannis (`bannis/`) — notes pour Claude

Autobattler rogue-lite, démo sur l'accueil. Cahier des charges : [`specs/bannis.md`](../specs/bannis.md) (§ 19 à 24 : dés, action, arbre, paysage ; § 29 et 30 : cercles).

## Fichiers
- `donnees.js` : `Bannis.D` — classes (et légendaires), traits, monstres (`i` = case de `img/monstres.png`), vagues, boss, objets, niveaux, sorts, marchand.
- `regles.js` : `Bannis.R` — sans affichage : héros (`stats()`), run, vagues, **combat** (`debutCombat`, `etape(C, dt)`, événements `C.ev`), **dé d'action** (`lancerAction`, prix 16 +8, `peutLancer`), sorts (`jeterSort`), **dés à symboles** (`run.faces` : `recruesDes`, `genererObjet(v, mieux, run)`, `offresAtelier`, `graverSymbole`, `appliquerEvenement`), sauvegarde (`VERSION_RUN` 2).
- `jeu.js` : canvas **760 × 360 (paysage)** ; écrans, sons synthétisés. Interface moderne dessinée en code (`MOD`, `carteM`, `consigne`, `tileFace` pour les dés animés) ; plus de planches `ui-*`. `Bannis.G` / `Bannis.J` pour les tests.
- `decor.js` + `decor-atlas.js` : `Bannis.Decor`, **7 cercles de fortifications** (2 vagues chacun, `D.CERCLES`), décors vus de dessus mis en cache ; **fabriqués** par `outils/bannis-maquette/decor-jeu.py` (ne pas les modifier à la main). `R.cercleDe`, `appliquerRenfort` (renfort de l'arbre = départ plus loin).
- `img/` : `heros.png` (12 feuilles RPG Maker MV, ordre `D.HEROS`), `monstres.png`, `icones.png`, `decor-*.png` (Cainos recolorés) et `feux.png` (Idylwild) ; `ui-*.png` inutilisées.
- Polices : `polices/bannis.css` (Titillium Web ; Jersey 10 et Press Start 2P en secours).

## Sauvegardes
`bannis.run` (début de vague), `.stats` (éclats ; transfert `fiche.js`), `.arbre` (paliers, gravures, dés), `.son`, `.vitesse`, `.tuto`, `.tuto2`.

## Artefact
https://claude.ai/artifact/XnEsz7CYgnAcRDCfhchcHh : `python3 outils/bannis-artefact.py <sortie>` puis republier au même lien.

## Tests
`node outils/bannis-simulateur.js [nuits] [--lancers]` ; fumée dans `outils/fumee.js` ; transfert dans `outils/logique.js`.

## Pièges
- Les héros regardent à gauche dans le pack : on retourne quand `dir > 0`. Les monstres sont déjà retournés dans la planche.
- Zones de toucher refaites à chaque image (`zone()`) ; la dernière dessinée gagne.
- Une nuit quittée pendant le butin reprend au placement de la même vague.
