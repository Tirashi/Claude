/* Tableau de bord des projets, fabriqué à la demande depuis la partie « ## État » de chaque CLAUDE.md de projet
   (jamais enregistré dans le dépôt : il ne peut ni se périmer ni créer de conflit entre deux conversations).
   node outils/projets.js            tout, rangé par statut
   node outils/projets.js --avis     seulement ce qui attend l'avis de l'utilisateur
   node outils/projets.js <mot>      les projets dont le nom ou le dossier contient ce mot, en détail */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const STATUTS = { '🔨': 'En construction', '🧪': 'Essais', '✅': 'Terminés', '💤': 'En sommeil' }, REPERE = 5;
const lire = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const dossiers = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).filter(e => e.isDirectory() && !/^(\.|node_modules)/.test(e.name)).map(e => path.posix.join(d, e.name));

function projets() {
  const L = [];
  for (const d of [...dossiers('.'), ...(fs.existsSync(path.join(ROOT, 'essais')) ? dossiers('essais') : []), 'specs/accueil.md']) {
    const f = d.endsWith('.md') ? d : d + '/CLAUDE.md'; if (d === 'essais') continue;
    const existe = fs.existsSync(path.join(ROOT, f));
    if (!existe) { if (d.startsWith('essais/')) L.push({ d, f, nom: d, erreur: 'CLAUDE.md absent' }); continue; }
    const s = lire(f), nom = (s.match(/^# (.+)/) || [, d])[1].replace(/\s*(\(|—| : ).*$/, ''), e = (s.match(/^## État\n([\s\S]*?)(?=\n## |$(?![\s\S]))/m) || [])[1];
    if (!e) { if (d.startsWith('essais/')) L.push({ d, f, nom, erreur: 'partie « ## État » absente' }); continue; }
    const champ = c => (e.match(new RegExp('^- \\*\\*' + c + '\\*\\* : (.*)$', 'm')) || [, ''])[1].trim();
    const p = { d, f, nom, statut: champ('Statut'), ou: champ('Où on en est'), avis: champ('Attend ton avis'), suite: champ('Prochaine étape'), liens: champ('Liens') };
    p.ic = Object.keys(STATUTS).find(k => p.statut.startsWith(k));
    if (!p.ic) p.erreur = `statut inconnu « ${p.statut} » (${Object.keys(STATUTS).join(' ')})`;
    L.push(p);
  }
  return L;
}
module.exports = { projets, STATUTS };

if (require.main === module) {
  const L = projets(), arg = process.argv[2], attend = p => p.avis && !/^rien/i.test(p.avis);
  const court = s => s.replace(/\]\([^)]*\)/g, ']').replace(/[[\]]/g, '');
  for (const p of L.filter(p => p.erreur)) console.log(`⚠️  ${p.f} : ${p.erreur}`);
  if (arg && arg !== '--avis') {
    const t = L.filter(p => (p.nom + ' ' + p.d).toLowerCase().includes(arg.toLowerCase()));
    for (const p of t) console.log(`\n${p.nom} (${p.d})\n  ${p.statut}\n  Où on en est : ${p.ou}\n  Attend un avis : ${p.avis}\n  Ensuite : ${p.suite}\n  ${p.liens}`);
    if (!t.length) console.log('Aucun projet avec un état ne correspond (petit jeu terminé ? voir specs/ludotheque.md, ou IDEES.md).');
  } else for (const [ic, titre] of Object.entries(STATUTS)) {
    const t = L.filter(p => p.ic === ic && (arg !== '--avis' || attend(p))); if (!t.length) continue;
    console.log(`\n${ic} ${titre} (${t.length})`);
    for (const p of t) console.log(`  ${p.nom} (${p.d})` + (attend(p) ? `\n      avis : ${court(p.avis)}` : '') + (arg !== '--avis' && !/^aucune/i.test(p.suite) ? `\n      ensuite : ${court(p.suite)}` : ''));
    if (ic === '🔨' && t.length > REPERE) console.log(`  → ${t.length} jeux en construction, repère : ${REPERE}. À signaler à l'utilisateur, sans rien bloquer.`);
  }
}
