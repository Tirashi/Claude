# Ludothèque 16 bits — consignes pour Claude

## Le projet
- Dépôt GitHub : **Tirashi/Claude**. Site publié : **https://tirashi.github.io/Claude/** (installé en appli PWA sur Android).
- Jeux en HTML **sans build** (le fichier poussé est celui que joue le téléphone), un dossier par jeu ; `index.html` = l'accueil (menu aux cartouches, volet de chaque jeu avec ses records et son classement ; ce que l'accueil sait d'un jeu est dans sa **fiche** `<dossier>/fiche.js`). Un gros jeu peut se répartir en plusieurs scripts. Les jeux doivent fonctionner tels quels sur **GitHub Pages** (demande de l'utilisateur) : fichiers statiques, sans serveur ni build. Les modules ES sont permis pour un nouveau jeu quand ils apportent quelque chose (ex. un Three.js récent, dans un fichier à part de `lib/`) ; les bibliothèques sont copiées dans le dépôt. Les jeux existants restent en scripts classiques et en Three.js r128, sauf décision de les migrer.
- Service worker `sw.js` : quand on ajoute ou renomme un fichier, l'ajouter à `FILES` et changer `VERSION` (le numéro n'est noté que dans `sw.js`).
- Fichiers partagés : `ludo-scores.js` (classements Supabase), `icones.js` (icônes 16×16), **`commun/`** (code partagé entre plusieurs jeux : `pixel32.js` = moteur de pixel art 32 bits, chiens et volumes ombrés, `window.Chiens32` ; `vaisseaux.js` = vaisseaux en relief de Nebula, `window.NebulaVaisseaux` ; `tranches.js` = sprite stacking des maquettes d'Armada), `lib/three.min.js` (Three.js r128, pour les jeux en 3D), `lib/cannon.min.js` (cannon.js 0.6.2, physique des dés du Yams), polices dans `polices/`, **`moteur-rpg/`** (moteur RPG réutilisable, `window.MoteurRPG`, cahier des charges [`specs/rpg.md`](specs/rpg.md) § 12).
- **Mémo technique : [`specs/ludotheque.md`](specs/ludotheque.md)** — architecture (accueil, classements, code de compte, transfert `LUDO1-`), **liste de contrôle pour ajouter un jeu**, leçons et détails de chaque jeu. **Le lire avant** d'ajouter un jeu, de toucher à l'accueil, aux classements ou à un fichier partagé, ou de reprendre un jeu.

## Règles de travail
- Répondre **en français**.
- **Direction artistique libre** (règle de l'utilisateur, 21/11) : la DA se choisit **jeu par jeu** ; le pixel art 16 / 32 bits n'est qu'une option parmi d'autres (3D soignée, 2D en haute résolution, interface moderne). Le nom « Ludothèque 16 bits », Press Start 2P et le gabarit 32 bits ne sont pas une contrainte : chaque maquette propose **au moins une direction hors rétro**.
- **Maquette d'abord** (règle de l'utilisateur, 16/10) : avant de programmer un nouveau jeu ou de refaire les graphismes d'un jeu, faire une petite maquette (artefact, dans `essais/<nom-de-code>/`, 2 ou 3 directions sur un écran de téléphone) et **attendre que l'utilisateur la valide** ; on ne programme qu'ensuite, d'après la direction choisie.
- Développer et pousser **uniquement sur la branche de travail** de la session. Ne pousser sur `main` **que quand l'utilisateur dit « mets à jour main »**, en avance rapide uniquement (marche à suivre : skill `mettre-a-jour-main`).
- **Plusieurs conversations en parallèle** (règle du 30/12) : en commençant ou en reprenant une session, `git fetch origin main` et fusionner `origin/main` dans la branche de travail ; ne modifier que les fichiers de son projet, et les fichiers communs par petites touches.
- **Branches** (règle du 04/11) : `node outils/branches.js --fetch` classe les branches de GitHub (✅ fusionnée, 🟡 reprise, ❌ abandonnée, ⚠️ en attente = travail absent de main) ; le lancer en reprenant un chantier et avant « mets à jour main », et signaler les ⚠️. Une idée qui ne donne rien : par défaut ses maquettes vont quand même sur main (ligne ❌ ou ⏸ dans `IDEES.md`) ; si on ne garde rien, une ligne `nom | date | raison` dans `outils/branches-abandonnees.txt` (sur main). Quand l'utilisateur dit « fais le ménage des branches » : lancer le workflow `menage-branches.yml` avec `supprimer` (outil `mcp__github__actions_run_trigger`) ; il pose une étiquette `archive/<branche>` avant chaque suppression et ne touche jamais à main ni aux ⚠️. Détails dans le mémo.
- Messages de commit en français, écrits dans un fichier puis `git commit -F`.
- Après chaque modification d'un jeu, **republier son artefact** (copie fabriquée par `python3 outils/artefact.py`) **au même lien** (skill `republier-artefact`) et donner le lien.
- Tests ([`outils/`](outils/README.md)) : en local, seulement `node outils/verifications.js` avant chaque push (sans navigateur ; depuis le 26/12, il ne relance que les simulateurs des jeux modifiés depuis le dernier push, ~5 s ; `--tout` pour tout, la CI fait toujours tout). **`fumee.js`, `logique.js` et `lint.js` sont laissés à la CI** (décision de l'utilisateur du 19/10, pour économiser des jetons) : les lancer en local seulement pour déboguer un échec. Après le push, regarder le résultat de la CI (onglet *Actions*, ou les outils GitHub) **avant de mettre à jour `main`**. Captures Playwright seulement quand c'est utile.
- **Sécurité** : ne jamais demander, stocker ni committer la clé secrète Supabase ni le mot de passe de la base. Seules l'URL publique `https://hfoiofrgltzdyetoqpjc.supabase.co` et la clé publiable `sb_publishable_6nlzAAAG3LLLonztigio4g_0Q6dakQE` sont dans le code. Le **code familial ne doit jamais être dans le dépôt** (le SQL garde `MON-CODE`).
- **Étiquettes faites avec le jeu** (règle de l'utilisateur, 22/11) : l'étiquette de la cartouche ou de la disquette (`carte.img`) et la jaquette de la boîte du volet (`carte.jaq`) sont **faites avec les images du jeu** (captures, logo de son écran titre, sprites), plus de petit sprite 16 bits inventé ; à faire pour tout nouveau jeu, à son intégration à l'accueil. L'icône 16×16 d'`icones.js` reste pour les petites places (journal, classements).
- **Retour au menu de la Ludothèque** (règle de l'utilisateur, 17/10) : plus de bouton noir « ◀ MENU » ajouté en permanence par-dessus le jeu ; le retour se fait **dans les menus du jeu** (écran titre, pause…), dans le style du jeu. Fait pour tous les jeux. En HTML, le bouton porte la classe `ludo-retour` ; dans un canvas, il n'est dessiné que si `!window.ludoArtefact` (les deux sont gérés par `outils/artefact.py`).
- **Crédits** (règle de l'utilisateur, 22/10) : toute ressource venue d'ailleurs (graphismes, sons, musiques, polices, bibliothèques, listes de mots) est citée **dès qu'on l'ajoute** dans la page [`credits/index.html`](credits/index.html) (lien en bas de l'accueil) : nom, créateur, licence, **lien vers l'endroit où on l'a prise**, jeux qui l'utilisent.
- Accessibilité : « pas pour le moment ».
- **Économie de tokens** (règle du 16/10, assouplie le 20/10) : on peut rester dans la même conversation d'un chantier à l'autre en **compactant le contexte** (`/compact`) au lieu de tout recommencer ; une nouvelle conversation reste utile pour changer de modèle (gros moteur → Opus) ; demandes précises ; peu de captures ; pas de sous-agents ; lire les fichiers par morceaux plutôt qu'en entier. Choix du modèle :
  | Chantier | Modèle |
  |---|---|
  | Retouche, texte, doc, petite correction | Sonnet |
  | Maquette de style, discussion d'idées | Sonnet (Opus pour une décision importante) |
  | Fonctionnalité ou jeu moyen bien défini (ex. Lune-Rover) | opusplan (Opus fait le plan, Sonnet écrit le code) |
  | Gros moteur emmêlé (Nebula, la colonie, Défense orbitale) | Opus du début à la fin |
- Forfait : limite hebdomadaire remise à zéro le mercredi à 19 h ; petits chantiers plutôt en fin de semaine.

## Skills du projet (`.claude/skills/`) et idées
Lues seulement quand on en a besoin : `ajouter-un-jeu`, `republier-artefact` (**liens des artefacts** et façon de les republier ; un jeu sans lien connu : demander le lien à l'utilisateur avant d'en créer un nouveau), `mettre-a-jour-main`, `packs-itch` (télécharger des packs sur itch.io, compacter des modèles glTF, captures Playwright), `modele-3d` (modèles et personnages 3D faits par script dans Blender 5.3, animés, vérifiés dans Three.js ; la charger pour **tout modèle 3D fait maison**).
Jeux futurs, maquettes de style et classement des idées par quantité de travail : [`IDEES.md`](IDEES.md).

## Tenir la documentation à jour
**Cycle d'un projet** (règles des 30/10 et 30/12) :
1. **Idée** : quelques lignes dans `IDEES.md`.
2. **🧪 Essai**, dès la première maquette : `essais/<nom-de-code>/` avec un petit `CLAUDE.md` (règles et modèle : [`essais/CLAUDE.md`](essais/CLAUDE.md)) ; `IDEES.md` ne garde qu'une ligne qui y renvoie. Cahier des charges `specs/<projet>.md` quand il y a beaucoup à noter.
3. **🔨 Jeu**, une fois validé par l'utilisateur : dossier à la racine, skill `ajouter-un-jeu`, règles complètes.
4. **✅ Terminé** ou **💤 en sommeil** (avec la raison). Ne rien effacer.

À la fin de chaque chantier, quand c'est pertinent : **le `CLAUDE.md` du projet** (partie « État », fichiers, tests, pièges ; 3 Ko au plus, le détail va dans le cahier des charges) ; `specs/<projet>.md` (décisions, historique) ; `specs/ludotheque.md` (leçons communes, tableau des jeux) ; `IDEES.md` ; `README.md` (pour les joueurs) ; `CLAUDE.md` de la racine **seulement pour une règle commune**. `specs/suivi.md` ne sert plus qu'aux chantiers communs à plusieurs jeux.

## Leçons apprises (générales)
- **Défis du jour** (règle de l'utilisateur, 15/10) : une seule tentative classée par jour ; tentative sauvegardée à part et reprise au même temps (puzzles) ou comptée dès le départ (missions). Détails par jeu dans le mémo. À appliquer à tout nouveau défi du jour.
- **Plus de police pixel « Pixelify Sans »** (règle de l'utilisateur, 22/11) : ses chiffres se lisent mal (2 / 8) ; chiffres et textes de jeu dans une police nette.
- La police **Press Start 2P n'a pas de majuscules accentuées** : écrire les textes en MAJUSCULES sans accent (ETOILES, REESSAYER…).
- **Supabase n'est pas joignable** depuis l'environnement de Claude (proxy 403) : tester avec `outils/faux-classements.js`, puis demander un essai réel sur le téléphone.
- **Tests instables** : un test qui joue contre une IA au hasard vérifie juste après l'action du joueur, pas après le tour de l'ordinateur (détails dans le mémo, leçon d'Amiral ! du 20/10).
- Playwright : changer seulement l'ancre (`#…`) ne recharge pas la page (repasser par `about:blank`) ; dans `page.evaluate`, les `const` et fonctions de haut niveau d'un jeu sont accessibles.

## Les projets : où trouver quoi
- **`node outils/projets.js`** : tableau de bord (statut, ce qui attend l'avis de l'utilisateur, prochaine étape) ; `--avis` pour les seuls avis attendus, `<mot>` pour un projet en détail. À lancer quand on demande « où en est-on ? » ou pour trouver un dossier.
- **L'état d'un projet est dans son `CLAUDE.md`** (partie « État ») : `<jeu>/CLAUDE.md` ou `essais/<nom-de-code>/CLAUDE.md`. Le **lire en premier** en reprenant un projet, le **mettre à jour à la fin** de chaque chantier. Accueil : `specs/accueil.md`.
- **Statuts** : 🧪 essai · 🔨 en construction · ✅ terminé · 💤 en sommeil. Aucune limite d'essais ; au-delà de **5 jeux 🔨**, le signaler sans rien bloquer.
- Petits jeux terminés sans `CLAUDE.md`, fichiers et objets de chaque jeu : tableau de [`specs/ludotheque.md`](specs/ludotheque.md). Historique d'avant le 30/12 : [`specs/suivi/en-cours-2026-12-30.md`](specs/suivi/en-cours-2026-12-30.md) (gros : y chercher avec `grep`).
- **Ne jamais remettre ici** l'état d'un projet, une liste de jeux ou un numéro de version : ce fichier est lu à chaque conversation et doit rester sous **20 Ko** (contrôlé par `verifications.js`).
