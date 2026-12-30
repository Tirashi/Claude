---
name: mettre-a-jour-main
description: Mettre à jour la branche main du dépôt Tirashi/Claude quand l'utilisateur dit « mets à jour main » (vérifications, CI, avance rapide seulement).
---

# Mettre à jour main

Seulement quand l'utilisateur le demande (« mets à jour main », « mets main à jour »).

1. Tout est commité et poussé sur la branche de travail (`git status` propre).
2. `node outils/verifications.js` (sans navigateur, quelques secondes ; ne relance que les simulateurs des jeux modifiés, la CI du point suivant fait tout). Doit finir par « Tout est bon. ». Si ça échoue, corriger d'abord.
3. Regarder la CI du dernier commit poussé (outils GitHub : `mcp__github__actions_list` sur Tirashi/Claude, ou les check runs du commit). Rouge : trouver la cause (`fumee.js`, `logique.js`, `lint.js` en local seulement pour déboguer). Si on ne peut pas attendre la CI, le dire à l'utilisateur.
4. Avance rapide uniquement :
   ```
   git fetch origin main && git merge-base --is-ancestor origin/main HEAD && git push origin HEAD:main
   ```
   **Vérifier ensuite** `git ls-remote origin main` (même empreinte que `HEAD`) : enchaîné avec `&&` puis `| tail`, un `merge-base` qui échoue passe inaperçu (leçon du 02/11 : une mise à jour annoncée n'avait pas eu lieu, une autre conversation avait fait avancer main).
   Si `merge-base` échoue, main a avancé : fusionner `origin/main` dans la branche de travail, revérifier, pousser la branche, puis recommencer. Jamais de `--force` sur main.
5. `node outils/branches.js --fetch` : s'il reste des branches ⚠️ EN ATTENTE (autres que la branche de travail), les signaler à l'utilisateur (travail oublié ? idée abandonnée à noter dans `outils/branches-abandonnees.txt` ?).
6. Dire à l'utilisateur ce qui part sur main (commits `ancien..nouveau`) et ce qui n'a pas été vérifié.
