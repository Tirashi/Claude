/* Vérifications rapides de toute la Ludothèque, sans navigateur (lancées par la CI GitHub
   à chaque push, et à lancer avant de pousser) :  node outils/verifications.js [--tout]
   1. syntaxe de chaque script (.js et <script> des pages .html, maquettes comprises) ;
   2. sw.js : chaque fichier de FILES existe ; pas de doublon ;
   3. sécurité : aucune clé secrète Supabase dans le dépôt, le SQL garde MON-CODE ;
   4. menu : les icônes de ICONS (icones.js) font bien 16 lignes de 16 caractères ;
   5. simulateurs, solveurs et tests de règles des jeux (liste SIMULATEURS), quatre à la fois ; en local, seulement
      ceux des jeux modifiés depuis le dernier push (--tout : tous ; la CI les lance toujours tous) ;
   6. Nebula : types de regles.js (// @ts-check + JSDoc) vérifiés par tsc, sans rien compiler ;
   8. Mot d'or : listes de mots ; fiches des jeux ; Atelier de musique : airs de Piano Hero ;
   9. classements : chaque record envoyé par un jeu (LudoScores.submit) a son tableau dans le volet de
      l'accueil (RANKS, accueil.js), est repris en rejoignant (registerExisting) et son jeu sert à vérifier les pseudos.
   Code de sortie 1 si quelque chose ne va pas. */
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFile, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0;
const bad = msg => { console.log('ÉCHEC ' + msg); fail++; };
const ok = msg => console.log('ok    ' + msg);

// fichiers suivis par git (pas les fichiers de travail locaux)
const files = execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);

// En local, seuls les simulateurs des jeux modifiés depuis le dernier push sont relancés ; tout l'est dans la CI,
// avec --tout, si un fichier partagé a changé, ou si git ne sait pas dire ce qui a changé.
const PARTAGES = /^(commun|lib)\/|^(ludo-scores|icones|outils\/verifications)\.js$/;
const modifies = (() => {
  if (process.env.CI || process.argv.includes('--tout')) return null;
  const git = (...a) => execFileSync('git', ['-c', 'core.quotepath=off', ...a], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean);
  for (const ref of ['@{upstream}', 'origin/main']) try {
    const l = git('diff', '--name-only', '--no-renames', git('merge-base', 'HEAD', ref)[0]).concat(git('ls-files', '--others', '--exclude-standard'));
    return l.some(f => PARTAGES.test(f)) ? null : l;
  } catch (e) { /* pas de branche distante : on essaie la suivante */ }
  return null;
})();
const touche = lus => !modifies || lus.split(' ').some(d => modifies.some(f => d.endsWith('/') ? f.startsWith(d) : f === d));

// 1. syntaxe : vm.Script compile sans exécuter
let n = 0;
const compile = (code, where) => { n++; try { new vm.Script(code, { filename: where }); } catch (e) { bad(`syntaxe ${where} : ${e.message}`); } };
// modules ES : ceux que charge une page (<script type="module" src>) et ceux qu'ils importent ; analysés par node --check
const modules = new Set(), suivre = f => {
  if (modules.has(f) || !fs.existsSync(path.join(ROOT, f))) return; modules.add(f);
  for (const m of read(f).matchAll(/\b(?:from|import)\s*\(?["'](\.{1,2}\/[^"']+\.js)["']/g)) suivre(path.posix.join(path.posix.dirname(f), m[1]));
};
for (const f of files.filter(f => f.endsWith('.html')))
  for (const m of read(f).matchAll(/<script\s[^>]*>/g)) { const src = /type="module"/.test(m[0]) && m[0].match(/\ssrc="(?!https?:|\/\/)([^"?]+)/); if (src) suivre(path.posix.join(path.posix.dirname(f), src[1])); }
const compileModule = f => { n++; try { execFileSync(process.execPath, ['--input-type=module', '--check'], { input: read(f), stdio: ['pipe', 'pipe', 'pipe'] }); } catch (e) { bad(`syntaxe ${f} (module) : ${String(e.stderr).split('\n').find(l => /Error/.test(l)) || e.message}`); } };
for (const f of files) {
  if (modules.has(f)) compileModule(f);
  else if (f.endsWith('.js')) compile(read(f), f);
  else if (f.endsWith('.html')) {
    const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/g; let m;
    while ((m = re.exec(read(f)))) {
      const attrs = m[1] || '';
      if (/type="importmap"/.test(attrs)) { try { JSON.parse(m[2]); } catch (e) { bad(`table d'import de ${f} : ${e.message}`); } continue; }
      if (/\ssrc=/.test(attrs) || /type="(module|application\/(ld\+)?json|text\/plain)"/.test(attrs) || !m[2].trim()) continue;
      compile(m[2], `${f} (script ligne ${read(f).slice(0, m.index).split('\n').length})`);
    }
  }
}
ok(`${n} scripts compilés`);

// 2. service worker
const sw = read('sw.js');
const list = JSON.parse('[' + sw.match(/const FILES = \[([\s\S]*?)\];/)[1].replace(/,\s*$/, '') + ']');
const missing = list.filter(f => f !== './' && !fs.existsSync(path.join(ROOT, f)));
missing.length ? bad('sw.js : fichiers absents de FILES : ' + missing.join(', ')) : ok(`sw.js : les ${list.length} fichiers de FILES existent`);
const doublons = list.filter((f, i) => list.indexOf(f) !== i);   // cache.addAll refuse une liste avec deux fois le même fichier : plus rien hors connexion
if (doublons.length) bad('sw.js : fichiers en double dans FILES : ' + doublons.join(', '));
const version = sw.match(/const VERSION = "([^"]+)"/)[1];
ok(`version du cache : ${version}`);
// 2 bis. mémoire de Claude : CLAUDE.md de la racine court, état de chaque projet lisible par outils/projets.js
{ const taille = f => Buffer.byteLength(read(f)), t = taille('CLAUDE.md'), L = require('./projets').projets(), faux = L.filter(p => p.erreur);
  t > 20480 ? bad(`CLAUDE.md : ${t} octets, 20480 au plus (déplacer l'état des projets dans leur CLAUDE.md)`) : ok(`CLAUDE.md : ${(t / 1024).toFixed(1)} Ko (20 au plus)`);
  faux.length ? bad('état de projet illisible : ' + faux.map(p => `${p.f} (${p.erreur})`).join(', ')) : ok(`${L.length} projets avec leur état`);
  const gros = files.filter(f => /^[^/]+\/CLAUDE\.md$|^essais\/.*CLAUDE\.md$/.test(f) && taille(f) > 3072); if (gros.length) console.log('--    plus de 3 Ko, à alléger en reprenant le projet : ' + gros.join(', ')); }
for (const f of files.filter(f => /^[a-z0-9-]+\/[a-z0-9-]+\.(html|js|css)$/.test(f) && !/^(essais|maquettes|outils|supabase|specs)\//.test(f)))
  if (!list.includes('./' + f)) bad(`sw.js : ${f} n'est pas dans FILES (pas disponible hors connexion)`);
// chaque script et feuille de style locale d'une page du site : présent et dans FILES
for (const f of files.filter(f => f.endsWith('.html') && !/^(essais|maquettes|outils|supabase|specs)\//.test(f)))
  for (const m of read(f).matchAll(/<(?:script src|link rel="stylesheet" href)="(?!https?:|\/\/)([^"]+\.(?:js|css))"/g)) {
    const p = path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1]));
    if (!fs.existsSync(path.join(ROOT, p))) bad(`${f} : ${m[1]} n'existe pas`);
    else if (!list.includes('./' + p)) bad(`sw.js : ${p} (chargé par ${f}) n'est pas dans FILES`);
  }

// 3. sécurité
const secret = /sb_secret_[A-Za-z0-9_-]{8,}|service_role|eyJhbGciOi[A-Za-z0-9_-]{20,}/;
const leaks = files.filter(f => !/\.(png|jpg|jpeg|gif|ico|webp|woff2?)$/.test(f) && f !== 'outils/verifications.js' && secret.test(read(f)));
leaks.length ? bad('clé secrète possible dans : ' + leaks.join(', ')) : ok('aucune clé secrète Supabase dans le dépôt');
// le code familial n'est écrit qu'à un endroit : « insert into ludo_private.settings … values (1, '…') »
for (const f of files.filter(f => f.endsWith('.sql')))
  for (const m of read(f).matchAll(/insert into ludo_private\.settings[\s\S]*?values\s*\(\s*1\s*,\s*'([^']*)'/gi))
    if (m[1] !== 'MON-CODE') bad(`${f} : le code familial doit rester MON-CODE dans le dépôt`);

// 4. icônes du menu
const icons = read('icones.js').match(/const ICONS = \{([\s\S]*?)\n\};/);
if (!icons) bad('icones.js : ICONS introuvable');
else {
  let k = 0;
  for (const m of icons[1].matchAll(/(\w+)\s*:\s*\{[^[]*map:\s*\[([\s\S]*?)\]/g)) {
    const rows = [...m[2].matchAll(/"([^"]*)"/g)].map(x => x[1]); k++;
    if (rows.length !== 16 || rows.some(r => r.length !== 16)) bad(`icône ${m[1]} : ${rows.length} lignes, longueurs ${[...new Set(rows.map(r => r.length))].join('/')}`);
  }
  ok(`${k} icônes du menu vérifiées`);
}

// 5. simulateurs, solveurs et tests des jeux, sous Node : [outil et arguments, dossiers et fichiers lus, réussite, échec].
// Les plus longs d'abord, pour que les groupes finissent ensemble. Un jeu nouveau : une ligne ici.
const SIMULATEURS = [
  ['bannieres-simulateur 20', 'bannieres/', 'Bannières : simulateur (parties reproductibles, règles, équilibrage)', 'Bannières : simulateur'],
  ['nebula-simulateur 40 4', 'nebula/', 'Nebula : simulateur (combats possibles, parties reproductibles, migrate)', 'Nebula : simulateur'],
  ['odyssee', 'odyssee/', 'Odyssée : chaque plateau est faisable, sous le temps cible', 'Odyssée : plateaux'],
  ['terres-simulateur', 'terres-franches/', 'Terres franches : simulateur (règles, hors ligne, sauvegarde, rythme de l\'ère 1)', 'Terres franches : simulateur'],
  ['flotte-simulateur', 'flotte/', 'Armateur des étoiles : simulateur (départ, revenu, achats, absence, sauvegarde, zones, parties reproductibles)', 'Armateur des étoiles : simulateur'],
  ['romet-simulateur', 'romet/', 'Romet : simulateur (tas reproductible, reprise, mise au repos, fin de partie)', 'Romet : simulateur'],
  ['lune-rover-niveaux', 'lune-rover/', 'Lune-Rover : les 30 niveaux ont une solution', 'Lune-Rover : niveaux'],
  ['lanterne-tests', 'lanterne/ moteur-rpg/ outils/lanterne-combats.js', 'La Dernière Lanterne : moteur, données et accessibilité', 'La Dernière Lanterne'],
  ['magasinier-solveur', 'magasinier/', 'Le Magasinier : chaque niveau est gagné par sa solution notée', 'Le Magasinier : niveaux'],
  ['capitaine-solveur', 'capitaine-du-port/', 'Capitaine du port : chaque bassin est gagné par sa solution notée', 'Capitaine du port : bassins'],
  ['duche-simulateur 60', 'duche/', 'Duché : simulateur (parties reproductibles, règles, équilibrage)', 'Duché : simulateur'],
  ['jarls-simulateur 60', 'the-des-jarls/', 'Le Thé des Jarls : simulateur (20 faveurs, duels reproductibles, ordinateur, équilibre)', 'Le Thé des Jarls : simulateur'],
  ['boutique-simulateur 6', 'boutique/', 'La Boutique de cartes : simulateur (catalogue, règles, années reproductibles, équilibrage)', 'La Boutique de cartes : simulateur'],
  ['doggy-saga-simulateur', 'doggy-saga/ outils/doggy-saga-joueur.js', 'Doggy Saga : simulateur (règles, bonus, obstacles, parties reproductibles, 60 niveaux)', 'Doggy Saga : simulateur'],
  ['mineur-simulateur 8', 'mineur-de-l-espace/', 'Mineur de l\'espace : simulateur (règles, parties reproductibles, durée, vagues)', 'Mineur de l\'espace : simulateur'],
  ['dragon-simulateur 3', 'dragon-simulator/', 'Dragon Simulator : simulateur (règles, dix bonus, parties reproductibles, économie du nid)', 'Dragon Simulator : simulateur'],
  ['bastion-simulateur 8', 'bastion/', 'Bastion : simulateur (règles, garnison, population, grades, parties reproductibles)', 'Bastion : simulateur'],
  ['politique-tests', 'politique/', 'Politique : moteur (hasard, économie, lois, bâtiments, factions, diplomatie, guerre, parties reproductibles)', 'Politique : moteur'],
  ['ecurie-simulateur', 'ecurie/', 'Écurie miniature : simulateur (circuits fermés, course reproductible, saison complète)', 'Écurie miniature : simulateur'],
  ['politique-simulateur --controle', 'politique/ outils/politique-bots.js', 'Politique : simulateur (7 bots sans action refusée, parties reproductibles)', 'Politique : simulateur'],
];
const choisis = SIMULATEURS.filter(([cmd, lus]) => touche(lus + ' outils/' + cmd.split(' ')[0] + '.js'));
const simuler = async () => {
  const attente = choisis.slice(), executer = require('util').promisify(execFile);
  const suivre = async () => { for (let s; (s = attente.shift());) { const [cmd, , bien, mal] = s, [outil, ...args] = cmd.split(' ');
    try { await executer(process.execPath, [path.join(__dirname, outil + '.js'), ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }); ok(bien); }
    catch (e) { bad(mal + '\n' + (e.stdout || '') + (e.stderr || '') + (e.signal ? 'arrêté : ' + e.signal : '')); } } };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(4, require('os').cpus().length)) }, suivre));
  const n = SIMULATEURS.length - choisis.length;
  if (n) console.log(`--    ${n} simulateurs sur ${SIMULATEURS.length} pas relancés : rien n'a changé dans leurs jeux depuis le dernier push (la CI les lance tous ; ici : --tout)`);
};

// 6. types de Nebula (tsc installé : npm install -g typescript ; la CI l'installe)
if (touche('nebula/ outils/tsconfig.nebula.json')) try { execFileSync('tsc', ['-p', path.join(__dirname, 'tsconfig.nebula.json')], { stdio: 'pipe', encoding: 'utf8' }); ok('Nebula : types de regles.js (tsc)'); }
catch (e) { if (e.code === 'ENOENT') console.log('--    Nebula : tsc absent, types non vérifiés'); else bad('Nebula : types de regles.js\n' + (e.stdout || '') + (e.stderr || '')); }

// 8 quater. Le Mot d'or : les mots (6 lettres A à Z, sans doublon, chaque solution est un essai accepté)
try {
  const MO = require(path.join(__dirname, '..', 'mot-d-or', 'mots.js')), sol = MO.solutions.split(' '), acc = new Set(MO.acceptes.split(' '));
  const mauvais = sol.concat([...acc]).filter(w => !/^[A-Z]{6}$/.test(w)), absents = sol.filter(w => !acc.has(w));
  if (mauvais.length || absents.length || new Set(sol).size !== sol.length || !/^\d{4}-\d{2}-\d{2}$/.test(MO.debut))
    bad(`Le Mot d'or : mots.js abîmé (${mauvais.slice(0, 5).join(' ')} ${absents.slice(0, 5).join(' ')})`);
  else ok(`Le Mot d'or : ${sol.length} solutions et ${acc.size} essais acceptés, tous de 6 lettres`);
} catch (e) { bad("Le Mot d'or : mots.js illisible (" + e.message + ')'); }

// 8 decies. fiches des jeux (<dossier>/fiche.js) : chaque chemin d'ORDRE a sa fiche, chargée par l'accueil et en cache
{
  const idx = read('accueil.js'), page = read('index.html');
  const games = idx.slice(idx.indexOf('const ORDRE = ['), idx.indexOf('\n];', idx.indexOf('const ORDRE = [')));
  const chemins = [...games.matchAll(/^\s*"([^"]+\/index\.html)",/gm)].map(m => m[1]);
  const fiches = files.filter(f => /^[^/]+\/fiche\.js$/.test(f));
  for (const c of chemins) {
    const f = c.replace(/index\.html$/, 'fiche.js');
    if (!fiches.includes(f)) { bad(`fiches : ${c} est dans ORDRE sans fiche (${f})`); continue; }
    if (!read(f).includes(`k: "${c}"`)) bad(`fiches : ${f} ne déclare pas k: "${c}"`);
  }
  for (const f of fiches) {
    if (!page.includes(`<script src="${f}"></script>`)) bad(`fiches : ${f} n'est pas chargée par index.html`);
    if (!chemins.includes(f.replace(/fiche\.js$/, 'index.html'))) bad(`fiches : ${f} n'a pas son chemin dans ORDRE (accueil.js)`);
    for (const champ of ['carte:', 'meta:']) if (!read(f).includes(champ)) bad(`fiches : ${f} sans ${champ.slice(0, -1)}`);
  }
  if (page.indexOf('accueil-outils.js') > page.indexOf('/fiche.js') || page.lastIndexOf('/fiche.js') > page.indexOf('src="accueil.js"')) bad('fiches : index.html doit charger accueil-outils.js, puis les fiches, puis accueil.js');
  ok(`fiches : ${fiches.length} jeux décrits par leur fiche`);
}

// 8 decies. Atelier de musique : chaque air de Piano Hero (musique/airs.js) se lit et tient sur les 8 touches
{
  const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(read('musique/airs.js'), ctx);
  const airs = ctx.window.MusiqueAirs || [], ids = new Set(), avant = fail;
  if (!airs.length) bad('musique/airs.js : aucun air');
  for (const a of airs) {
    const o = `musique/airs.js ${a.id}`;
    if (!a.id || ids.has(a.id)) bad(`${o} : id absent ou en double`); ids.add(a.id);
    if (!a.n || !a.cat) bad(`${o} : titre ou catégorie manquant`);
    if (!(a.bpm >= 50 && a.bpm <= 200)) bad(`${o} : tempo ${a.bpm} hors de 50-200`);
    if (!Array.isArray(a.notes) || !a.notes.length) { bad(`${o} : pas de notes`); continue; }
    const wis = [];
    a.notes.join(' ').split(/\s+/).filter(Boolean).forEach(t => {
      const m = /^(?:-|(do|ré|re|mi|fa|sol|la|si)(#|b)?(\d))(?::(\d+(?:\.\d+)?))?$/.exec(t);
      if (!m) return bad(`${o} : note illisible « ${t} »`);
      if (m[4] !== undefined && !(+m[4] > 0)) bad(`${o} : durée nulle « ${t} »`);
      if (m[1]) { const w = +m[3] * 7 + ['do','ré','mi','fa','sol','la','si'].indexOf(m[1] === 're' ? 'ré' : m[1]);
        const d = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;   // une touche noire demande aussi la blanche voisine
        if (d && (w % 7 === (d > 0 ? 2 : 3) || w % 7 === (d > 0 ? 6 : 0))) bad(`${o} : « ${t} » n'est pas une touche noire (mi#, si#, dob, fab)`);
        wis.push(w); if (d) wis.push(w + d); }
    });
    if (a.paroles) {
      if (a.paroles.length !== a.notes.length) bad(`${o} : ${a.paroles.length} lignes de paroles pour ${a.notes.length} phrases`);
      else a.notes.forEach((p, i) => { const nn = p.split(/\s+/).filter(t => t && t[0] !== '-').length, ns = a.paroles[i].split(/\s+/).filter(Boolean).length;
        if (nn !== ns) bad(`${o} : phrase ${i + 1}, ${ns} syllabes pour ${nn} notes`); });
    }
    if (wis.length && Math.max(...wis) - Math.min(...wis) > 14) bad(`${o} : l'air s'étend sur ${Math.max(...wis) - Math.min(...wis) + 1} touches blanches (15 au plus)`);
  }
  if (fail === avant) ok(`Atelier de musique : ${airs.length} airs de Piano Hero lisibles et sur 2 octaves au plus`);
}

// 9. classements : jeu + début du nom du tableau (« best », « daily »…), lus dans le code
{
  const pre = new Map(), idx = read('accueil.js'), ls = read('ludo-scores.js');
  for (const f of files.filter(f => /\.(html|js)$/.test(f) && !/^(essais|maquettes|outils|lib)\//.test(f) && f !== 'ludo-scores.js'))
    for (const m of read(f).matchAll(/\.submit\(\s*(['"])([a-z]+)\1\s*,\s*(?:(['"`])([A-Za-z]+)|\w+)/g))
      if (m[4]) pre.set(m[2] + ' ' + m[4], f);   // tableau calculé (Calculator : serie/chrono) : non vérifié
  const fiches = files.filter(f => /^[^/]+\/fiche\.js$/.test(f)).map(read).join('\n');   // classements des fiches des jeux
  const at = idx.indexOf('const RANKS = {'), ranks = idx.slice(at, idx.indexOf('\n};', at)) + fiches;
  const shown = new Set([...ranks.matchAll(/game: "([a-z]+)", board: (?:\(\) => ["`]([A-Za-z]+)|daily)/g)].map(m => m[1] + ' ' + (m[2] || 'daily')));
  const resent = new Set([...ls.matchAll(/\b(?:hi|lo)\("([a-z]+)", "([A-Za-z]+)/g)].map(m => m[1] + ' ' + m[2]));
  const pseudo = new Set([...ls.matchAll(/\["([a-z]+)", "[^"]+"\]/g)].map(m => m[1]));
  if (at < 0 || !pre.size || !shown.size || !resent.size) bad('classements : RANKS, submit ou registerExisting introuvables (format changé ?)');
  for (const [k, f] of pre) {
    if (!shown.has(k)) bad(`classements : ${f} envoie « ${k.replace(' ', ' / ')} » mais le volet de l'accueil (RANKS) ne l'affiche pas`);
    if (!resent.has(k)) bad(`classements : « ${k.replace(' ', ' / ')} » (${f}) n'est pas repris en rejoignant (registerExisting de ludo-scores.js)`);
    if (!pseudo.has(k.split(' ')[0])) bad(`classements : le jeu ${k.split(' ')[0]} manque à PSEUDO_BOARDS (ludo-scores.js)`);
  }
  ok(`classements : ${pre.size} tableaux envoyés, tous affichés et repris en rejoignant`);
}

simuler().then(() => {
  console.log(fail ? `\n${fail} problème(s)` : '\nTout est bon.');
  process.exit(fail ? 1 : 0);
});
