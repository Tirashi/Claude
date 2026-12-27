/* Logique des jeux dans Chromium, sans rien toucher (lancé par la CI GitHub ; inutile en local sauf pour
   déboguer : la CI le fait à chaque push) :
   - grilles du jour des 60 prochains jours : Sudoku et Queens (une seule solution, générées vite),
     Pont stellaire (une seule solution), Calculator (20 calculs justes, les mêmes pour tous) ;
   - Lignée : arbres du jour (classique et royal) avec une seule solution ;
   - Alunissage : chaque site de la mission du jour a ses 3 aires et un vent plus faible que les réacteurs ;
   - Injagility Parcours : les 200 premiers parcours se génèrent et leur chemin prévu est praticable ;
   - Picross Dex : chaque dessin se résout ligne par ligne, sans deviner (donc une seule solution) ; les couleurs chromatiques visent des Pokémon qui existent ;
   - Yams : points de chaque case pour des mains connues, bonus de 35 ;
   - Amiral ! : bataille du jour (flottes complètes, mêmes flottes et même placement ennemi pour tous) ;
   - Capitaine du port : bassin du jour des 20 prochains jours (optimum de 12 à 30 coups, vérifié par le solveur, le même pour tous, vite généré) ;
   - Doggy Saga : journée du jour des prochains jours (même grille pour tous, 6 races, 20 coups, des coups possibles, pas d'alignement tout fait) ;
   - Écrase ! : défi du jour des prochains jours (le même pour tous, chaque cible a un mangeur, 5 sortes de bestioles) ;
   - Le Mot d'or : mot du jour des prochains jours (le même pour tous, dans la liste, sans répétition), couleurs des lettres doubles ;
   - accueil : transfert de sauvegarde LUDO1- (exporter, vider, importer : tout revient).
   - Orbital Corp : sauvegarde puis reprise dans une page neuve, avec un exemplaire de chaque bâtiment (tout revient) ;
   Serveur local d'abord (racine du dépôt) : python3 -m http.server 8765
   node outils/logique.js [jours] [dossier d'un seul jeu]   (code de sortie 1 en cas d'erreur) */
const { BASE, phone } = require('./pw');
const DAYS = Number(process.argv[2]) || 60;
// clés de date AAAAMMJJ des prochains jours (et le jour de la semaine, qui fixe la taille ou le niveau)
const days = n => [...Array(n)].map((_, i) => { const d = new Date(Date.now() + i * 864e5); return { k: d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), w: d.getDay() }; });

const TESTS = {
  'sudoku/index.html': async (p, D) => p.evaluate(D => {
    const { generate, countSolutions } = window.Sudoku, lvl = [3, 1, 1, 2, 2, 2, 3], out = [];
    for (const { k, w } of D) {
      const t0 = performance.now(), P = generate(9, lvl[w], k * 13 + 5), dt = performance.now() - t0;
      if (countSolutions(9, P.puz, 2) !== 1) out.push(`grille du ${k} : plusieurs solutions`);
      if (P.puz.some((v, i) => v && v !== P.sol[i])) out.push(`grille du ${k} : chiffre donné faux`);
      if (dt > 3000) out.push(`grille du ${k} : ${Math.round(dt)} ms pour la générer`);
    }
    return out;
  }, D),
  'bonhommes-de-neige/index.html': async p => p.evaluate(() => {
    const out = [], { M, creer, assembler, avancer, sauver, charger, score } = Neige, n0 = score.total;
    M.ents.length = 0; const bas = creer(M, innerWidth * .5, 40), haut = creer(M, innerWidth * .5, 24), forme = haut.b[0].bosses;
    assembler(M, bas, haut);
    if (M.ents.length !== 1 || bas.b.length !== 2) out.push('les deux boules ne font pas un seul bonhomme');
    if (bas.b[1].bosses !== forme || bas.b[1].r !== 24) out.push('la tête a perdu la forme de sa boule');
    if (score.total !== n0 + 1) out.push('bonhomme non compté');
    // lâcher une boule plus grosse sur une petite : pas de bonhomme
    const petite = creer(M, innerWidth * .15, 14), grosse = creer(M, innerWidth * .15, 30); grosse.y = petite.y - 120; grosse.etat = 'air';
    for (let i = 0; i < 90; i++) avancer(M, 1 / 60);
    if (petite.b.length !== 1 || grosse.b.length !== 1) out.push('une grosse boule tient sur une petite');
    const nb = M.ents.length; sauver(); M.ents.length = 0; charger();
    if (M.ents.length !== nb || !M.ents.some(e => e.b.length === 2 && e.tenue)) out.push('scène mal reprise : ' + M.ents.length + ' au lieu de ' + nb);
    // le ciel : toutes les heures, sans erreur, avec du jour à midi et de la nuit à 23 h
    const { J, EV } = Neige, avant = J.h; J.reel = false; const nuit = h => { J.h = h; Neige.majHeure(); return J.pal.nuit; };
    for (let h = 0; h < 24; h += .1) if (!(nuit(h) >= 0)) out.push('palette cassée à ' + h);
    if (nuit(12) > 0 || nuit(23) < 1) out.push('jour et nuit inversés'); J.h = avant; J.reel = true; Neige.majHeure();
    // la garde-robe : une tenue de cadeau reste fermée tant qu'elle n'est pas gagnée ; la tenue est gardée
    const e = M.ents.find(e => e.b.length === 2), $ = id => document.getElementById(id); score.tenues.length = 0; Neige.habiller(e);
    $('t-lutin').click(); if (e.tenue === 'lutin') out.push('tenue de cadeau portée sans être gagnée');
    $('t-seau').click(); if (e.tenue !== 'seau') out.push('tenue non changée');
    score.tenues.push('lunettes'); Neige.habiller(null); Neige.habiller(e); $('t-lunettes').click(); Neige.habiller(null);
    // les secrets : chacun donne un décor une seule fois, gardé avec la scène ; coffre, album et décors se dessinent
    const S = Object.keys(Neige.SECRETS); M.decors.length = 0; score.secrets = {}; for (const id of S) { if (!Neige.gagner(id, innerWidth * .5)) out.push('secret non gagné : ' + id); if (Neige.gagner(id, 9)) out.push('secret gagné deux fois : ' + id); }
    for (let i = 0; i < 60; i++) avancer(M, 1 / 60); sauver(); M.decors.length = 0; const nE = M.ents.length; charger(); M.ents.length = nE; if (M.decors.length !== S.length) out.push('décors mal repris : ' + M.decors.length);
    Neige.coffre(true); $('d-hibou').click(); if (M.decors.some(d => d.id === 'hibou')) out.push('décor non rangé'); Neige.coffre(false);
    delete score.secrets.lune; Neige.album(true); if ($('pages').querySelectorAll('li').length !== S.length + Object.keys(Neige.SOUVENIRS).length) out.push('album incomplet'); Neige.album(false);
    // six boules au plus ; une grosse boule lancée fort écroule le bonhomme, qui retrouve sa tenue une fois reconstruit
    const garde = M.ents.slice(); M.ents.length = 0; const g = creer(M, innerWidth * .6, 50); for (const r of [42, 35, 29, 24, 20]) assembler(M, g, creer(M, innerWidth * .6, r)); g.tenue = 'haut'; g.teinte = '#2f7fc1';
    const fumee = M.fumee; M.fumee = null; // sans la cheminée du village, qui avale les boules passant au-dessus (secret du ramoneur)
    const lancer = (r, v) => { const b = creer(M, g.x - 150, r); b.y = g.y - 60; b.etat = 'air'; b.lance = true; b.vx = v; for (let i = 0; i < 100; i++) avancer(M, 1 / 60); };
    lancer(12, 700); if (g.b.length !== 6) out.push('une petite boule écroule un géant');
    lancer(40, 1200); if (g.b.length !== 1 || M.garde.length !== 1) out.push('une grosse boule lancée fort ne fait rien'); M.fumee = fumee;
    const n1 = score.total, a = creer(M, innerWidth * .5, 40); assembler(M, a, creer(M, innerWidth * .5, 20)); if (a.tenue !== 'haut' || a.teinte !== '#2f7fc1' || score.total !== n1) out.push('tenue perdue après un écroulement');
    M.ents.length = 0; M.ents.push(...garde); M.garde = []; M.chutes = []; sauver();
    M.ents.length = 0; charger(); if (!M.ents.some(e => e.tenue === 'seau' && e.plus.includes('lunettes'))) out.push('tenue non sauvegardée');
    return out;
  }),
  'ecrase/index.html': async (p, D) => p.evaluate(D => {
    const { lvJour, LV } = window.Ecrase, out = [], mangent = { lettuce: ['cat', 'hop', 'larva'], cake: ['ant', 'cat', 'scar', 'roach', 'larva', 'hop'], crumb: ['ant', 'scar', 'roach'] };
    for (const { k } of D) {
      const l = lvJour(k);
      if (JSON.stringify(l) !== JSON.stringify(lvJour(k))) out.push(`défi du ${k} : pas le même à chaque fois`);
      for (const c of Object.keys(l.cibles)) if (!mangent[c].some(t => l.mix[t])) out.push(`défi du ${k} : personne ne mange ${c}`);
      if (Object.keys(l.mix).length !== 5) out.push(`défi du ${k} : ${Object.keys(l.mix).length} sortes de bestioles au lieu de 5`);
    }
    if (LV.length !== 13) out.push(`${LV.length} niveaux au lieu de 13`);
    return out;
  }, D),
  'demineur/index.html': async (p, D) => p.evaluate(D => {
    const { grilleDuJour, tailleDuJour } = window.Demineur, out = [];
    for (const { k } of D) {
      const g = grilleDuJour(k), t = tailleDuJour(k);
      if (g.mines.length !== t.m || new Set(g.mines).size !== t.m) out.push(`grille du ${k} : ${g.mines.length} mines au lieu de ${t.m}`);
      if (JSON.stringify(g) !== JSON.stringify(grilleDuJour(k))) out.push(`grille du ${k} : pas la même à chaque fois`);
      const x = g.depart % g.w, y = (g.depart / g.w) | 0, m = new Set(g.mines);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (m.has((y + dy) * g.w + x + dx) && x + dx >= 0 && x + dx < g.w) out.push(`grille du ${k} : mine à côté du départ`);
    }
    return out;
  }, D),
  'nurikabe/index.html': async (p, D) => p.evaluate(D => {
    const N = window.Nurikabe, out = [];
    for (const { k } of D) {
      const n = N.tailleDuJour(k), i = N.indiceDuJour(k, n);
      if (![5, 7, 9].includes(n) || !N.BANQUE[n][i]) out.push(`carte du ${k} : taille ${n} ou indice ${i} introuvable`);
      if (i !== N.indiceDuJour(k, n)) out.push(`carte du ${k} : pas la même à chaque fois`);
    }
    for (const n of [4, 5, 7, 9]) N.BANQUE[n].forEach((g, idx) => {   // la solution stockée résout la carte et respecte les chiffres
      N.nouvelle({ n, idx, horsClasse: true }); const F = N.etat(); const terre = F.sol.filter(v => v !== 1).length, total = F.clues.reduce((a, b) => a + b, 0);
      if (terre !== total) out.push(`grille ${n}×${n} n° ${idx} : ${terre} cases de terre pour ${total} aux chiffres`);
      N.resoudre(); if (!N.etat().fini) out.push(`grille ${n}×${n} n° ${idx} : la solution ne termine pas la partie`);
      N.menu();
    });
    return out;
  }, D),
  'code-secret/index.html': async (p, D) => p.evaluate(D => {
    const C = window.CodeSecret, out = [];
    for (const { k } of D) { const s = C.secretDuJour(k); if (s.length !== 4 || s.some(v => !(v >= 0 && v < 6))) out.push(`code du ${k} : ${s}`); if (JSON.stringify(s) !== JSON.stringify(C.secretDuJour(k))) out.push(`code du ${k} : pas le même à chaque fois`); }
    const cas = [[[0, 0, 2, 5], [0, 1, 2, 3], 'xnxn'], [[1, 1, 1, 1], [1, 0, 0, 0], 'xnnn'], [[3, 2, 1, 0], [0, 1, 2, 3], 'wwww'], [[0, 0, 1, 1], [1, 1, 0, 0], 'wwww'], [[2, 2, 2, 0], [2, 0, 0, 0], 'xnnx']];
    for (const [g, s, att] of cas) { const r = C.retour(g, s).join(''); if (r !== att) out.push(`retour(${g} / ${s}) = ${r} au lieu de ${att}`); }
    return out;
  }, D),
  'queens/index.html': async (p, D) => p.evaluate(D => {
    const { generate } = window.Queens, SIZE = [9, 5, 6, 7, 7, 8, 9], out = [];
    for (const { k, w } of D) {
      const t0 = performance.now(); let s = k, P = generate(SIZE[w], s);
      while (!P && s < k + 5) P = generate(SIZE[w], ++s);
      const dt = performance.now() - t0;
      if (!P) out.push(`grille du ${k} : pas de grille après 5 graines`);
      else if (dt > 3000) out.push(`grille du ${k} (${SIZE[w]}×${SIZE[w]}) : ${Math.round(dt)} ms pour la générer`);
    }
    return out;
  }, D),
  'pont-stellaire/index.html': async (p, D) => p.evaluate(D => {
    const { generate, solve } = window.PontStellaire, out = [];
    for (const { k } of D.slice(0, 20)) {
      let s = k * 7 + 11, P = generate(9, s);
      while (!P && s < k * 7 + 31) P = generate(9, ++s);
      if (!P) out.push(`ciel du ${k} : pas de grille`);
      else if (solve(P.isl, P.G, 3).count !== 1) out.push(`ciel du ${k} : plusieurs solutions`);
    }
    return out;
  }, D),
  'calculator/index.html': async (p, D) => p.evaluate(D => {
    const { dailySeries } = window.Calculator, out = [];
    const calc = c => c.op === '+' ? c.a + c.b : c.op === '-' ? c.a - c.b : c.op === 'x' ? c.a * c.b : c.a / c.b;
    for (const { k } of D) {
      const s = dailySeries(k);
      if (s.length !== 20) out.push(`calcul du ${k} : ${s.length} calculs au lieu de 20`);
      if (JSON.stringify(s) !== JSON.stringify(dailySeries(k))) out.push(`calcul du ${k} : pas le même à chaque fois`);
      for (const c of s) if (!Number.isInteger(c.res) || c.res !== calc(c)) out.push(`calcul du ${k} : ${c.a} ${c.op} ${c.b} = ${c.res}`);
    }
    return out;
  }, D),
  'lignee/index.html': async (p, D) => p.evaluate(D => {
    const out = [];
    for (const { k } of D) for (const md of 'CR') {
      const code = `${md}2-J${k.toString(36).toUpperCase()}`, g = Engine.generate(Engine.hashStr(code), 2);
      if (!g) out.push(`arbre ${code} : pas d'arbre`);
      else if (Engine.countSolutions(g.P, g.rel, g.clues, g.sexKnown) !== 1) out.push(`arbre ${code} : plusieurs solutions`);
    }
    return out;
  }, D),
  'alunissage/index.html': async (p, D) => p.evaluate(D => {
    const out = [];
    for (const { k } of D) for (let n = 0; n < 20; n++) {
      const s = Alunissage.makeSite(k, n);
      if (s.pads.length !== 3) out.push(`mission du ${k}, site ${n + 1} : ${s.pads.length} aires`);
      if (s.pads.some(q => q.x1 - q.x0 < 16)) out.push(`mission du ${k}, site ${n + 1} : aire trop étroite`);
      if (Math.abs(s.wind) >= SIDE * .9 || s.g >= THRUST * 1.5) out.push(`mission du ${k}, site ${n + 1} : vent ${s.wind}, gravité ${s.g}`);
      if (JSON.stringify(s) !== JSON.stringify(Alunissage.makeSite(k, n))) out.push(`mission du ${k} : pas la même à chaque fois`);
    }
    return out;
  }, D),
  'injagility/parcours.html#test': async p => p.evaluate(() => {
    const out = [], W = 8;
    for (let n = 1; n <= 200; n++) {
      const g = window.__parcours.gen(n); if (!g) { out.push(`parcours ${n} : pas de parcours`); continue; }
      const sol = g.solution;
      if (g.objs.length < 3) out.push(`parcours ${n} : ${g.objs.length} obstacles`);
      sol.forEach((c, i) => { if (i && Math.abs(c % W - sol[i - 1] % W) + Math.abs(Math.floor(c / W) - Math.floor(sol[i - 1] / W)) !== 1) out.push(`parcours ${n} : chemin coupé en ${i}`); });
      if (sol.some(c => g.bushes.has(c) || g.bones.has(c))) out.push(`parcours ${n} : buisson ou os sur le chemin`);
      if (g.objs.some(o => o.cells.some(c => !sol.includes(c)))) out.push(`parcours ${n} : obstacle hors du chemin`);
    }
    return out;
  }),
  'picross/index.html': async p => p.evaluate(() => {
    const { PUZZLES, filled, clueOf } = window.Picross, out = [];
    // une ligne : -1 inconnu, 0 vide, 1 plein ; renvoie ce que les indices imposent (null si impossible)
    function line(l, clue) {
      const n = l.length, can0 = Array(n).fill(false), can1 = Array(n).fill(false), memo = new Map(), seen = new Set();
      const fits = (i, L) => { for (let j = i; j < i + L; j++) if (l[j] === 0) return false; return i + L === n || l[i + L] !== 1; };
      const ok = (i, k) => {   // peut-on placer les blocs k… à partir de la case i ?
        const key = i * 64 + k; if (memo.has(key)) return memo.get(key); let r = false;
        if (k === clue.length) r = l.slice(i).every(v => v !== 1);
        else r = (i < n && l[i] !== 1 && ok(i + 1, k)) || (i + clue[k] <= n && fits(i, clue[k]) && ok(Math.min(n, i + clue[k] + 1), k + 1));
        memo.set(key, r); return r;
      };
      const mark = (i, k) => {
        if (seen.has(i * 64 + k)) return; seen.add(i * 64 + k);
        if (k === clue.length) { for (let j = i; j < n; j++) can0[j] = true; return; }
        if (i < n && l[i] !== 1 && ok(i + 1, k)) { can0[i] = true; mark(i + 1, k); }
        const L = clue[k];
        if (i + L <= n && fits(i, L) && ok(Math.min(n, i + L + 1), k + 1)) { for (let j = i; j < i + L; j++) can1[j] = true; if (i + L < n) { can0[i + L] = true; mark(i + L + 1, k + 1); } }
      };
      if (!ok(0, 0)) return null; mark(0, 0);
      return l.map((v, j) => v !== -1 ? v : can1[j] && !can0[j] ? 1 : can0[j] && !can1[j] ? 0 : -1);
    }
    function solved(art) {
      const H = art.length, W = art[0].length, sol = art.flatMap(r => [...r].map(ch => filled(ch) ? 1 : 0)), g = Array(W * H).fill(-1);
      const rows = [...Array(H).keys()].map(r => [...Array(W).keys()].map(c => r * W + c)), cols = [...Array(W).keys()].map(c => [...Array(H).keys()].map(r => r * W + c));
      for (let change = true; change;) {
        change = false;
        for (const idx of rows.concat(cols)) {
          const s = line(idx.map(i => g[i]), clueOf(idx.map(i => sol[i]))); if (!s) return false;
          idx.forEach((i, j) => { if (s[j] !== g[i]) { g[i] = s[j]; change = true; } });
        }
      }
      return g.every((v, i) => v === sol[i]);
    }
    if (solved(['k.', '.k'])) out.push('le solveur du test ne voit pas un dessin ambigu');
    for (const P of PUZZLES) if (!solved(P.art)) out.push(`${P.id} : il faut deviner (plusieurs solutions possibles)`);
    // couleurs chromatiques (chroma.js) : chaque entrée vise un Pokémon qui existe et reste bien écrite
    const ids = new Set(PUZZLES.map(q => q.id));
    for (const [id, m] of Object.entries(CHROMA)) {
      if (!ids.has(id)) out.push(`CHROMA : ${id} n'existe pas dans le Dex`);
      else if (!/^[A-Za-z]{2}(,[A-Za-z]{2})*$/.test(m)) out.push(`CHROMA : ${id} est mal écrit`);
    }
    return out;
  }),
  'yams/index.html': async p => p.evaluate(() => {
    const { calc, totaux } = window.Yams, out = [];
    const cas = [[[1, 1, 1, 2, 3], { u1: 3, u2: 2, brelan: 8, carre: 0, full: 0, petite: 0, chance: 8 }],
      [[6, 6, 6, 6, 2], { u6: 24, brelan: 26, carre: 26, full: 0, yams: 0 }],
      [[3, 3, 5, 5, 5], { full: 25, brelan: 21, carre: 0 }],
      [[4, 4, 4, 4, 4], { yams: 50, full: 25, carre: 20, u4: 20 }],
      [[1, 2, 3, 4, 6], { petite: 30, grande: 0 }], [[2, 3, 4, 5, 6], { petite: 30, grande: 40 }],
      [[3, 4, 1, 6, 5], { petite: 30, grande: 0 }], [[1, 2, 2, 4, 5], { petite: 0 }]];
    for (const [v, att] of cas) for (const [cat, n] of Object.entries(att)) if (calc(cat, v) !== n) out.push(`${cat} de ${v} : ${calc(cat, v)} au lieu de ${n}`);
    const t = totaux({ u1: 3, u2: 6, u3: 9, u4: 12, u5: 15, u6: 18, chance: 20 });
    if (t.haut !== 63 || t.bonus !== 35 || t.total !== 118) out.push(`totaux : ${JSON.stringify(t)}`);
    if (totaux({ u6: 30, u5: 25, u4: 4 }).bonus !== 0) out.push('bonus de 35 donné sous 63');
    return out;
  }),
  'amiral/index.html': async (p, D) => p.evaluate(D => {
    const A = window.Amiral, S = A.S, out = [], key = b => JSON.stringify(b.grid);
    for (const { k } of D) {
      const a = A.dailyOf(k), b = A.dailyOf(k);
      for (const f of [a.fleet, a.foe]) if (f.length !== 4 || new Set(f).size !== 4 || f.some((id, i) => A.SHIPS[id].len !== [4, 3, 3, 2][i])) out.push(`${k} : flotte incomplète ${f}`);
      if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${k} : deux tirages différents`);
      A.newGame(k); const g1 = key(S.enemy); A.newGame(k); if (key(S.enemy) !== g1) out.push(`${k} : placement ennemi différent`);
    }
    S.phase = 'title';
    return out;
  }, D.map(d => ({ k: d.k }))),
  'capitaine-du-port/index.html': async (p, D) => p.evaluate(D => {
    const out = [];
    for (const { k } of D.slice(0, 20)) {
      const t0 = performance.now(), b = capBassinDuJour(k), dt = performance.now() - t0, s = capResoudre(capLire(b));
      if (!s || s.coups !== b.opt || b.opt < 12 || b.opt > 30) out.push(`bassin du ${k} : optimum ${s ? s.coups : '?'} pour ${b.opt} annoncé`);
      if (JSON.stringify(capBassinDuJour(k)) !== JSON.stringify(b)) out.push(`bassin du ${k} : deux tirages différents`);
      if (dt > 6000) out.push(`bassin du ${k} : ${Math.round(dt)} ms pour le générer`);
    }
    return out;
  }, D),
  'doggy-saga/index.html': async (p, D) => p.evaluate(D => {
    const out = [], vus = new Set();
    for (const { k } of D.slice(0, 30)) {
      const a = dogNouvelleJour(k), b = dogNouvelleJour(k), n = dogJour(k);
      if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`journée du ${k} : deux tirages différents`);
      if (n.races.length !== 6 || n.coups !== 20 || a.mode !== 'jour') out.push(`journée du ${k} : ${n.races.length} races, ${n.coups} coups, mode ${a.mode}`);
      if (!dogCoupsPossibles(a).length) out.push(`journée du ${k} : aucun coup possible`);
      if (dogTrouver(a).length) out.push(`journée du ${k} : un alignement tout fait au départ`);
      vus.add(JSON.stringify(a.g.map(p => p && p.t)));
    }
    if (vus.size < 25) out.push(`seulement ${vus.size} grilles différentes sur 30 jours`);
    return out;
  }, D),
  'duche/index.html': async (p, D) => p.evaluate(D => {
    // Duché du jour : même graine = même carte, mêmes rivaux, même paquet ; deux jours qui se suivent diffèrent
    const out = [], cartes = new Set();
    for (const { k } of D.slice(0, 10)) {
      const a = ducNouvelle(k, 'jour', 'normal'), b = ducNouvelle(k, 'jour', 'normal');
      if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`duché du ${k} : deux tirages différents`);
      if (a.terres.length !== 37 || a.seigneurs.some((S, s) => a.terres[S.chateau].prop !== s)) out.push(`duché du ${k} : carte abîmée`);
      cartes.add(a.terres.map(t => t.t[0] + t.qual).join('') + a.seigneurs.map(S => S.traits.join()).join());
    }
    if (cartes.size < Math.min(10, D.length)) out.push('deux jours ont la même carte');
    return out;
  }, D),
  'the-des-jarls/index.html': async (p, D) => p.evaluate(D => {
    // défi du jour : même dieu, mêmes faveurs, mêmes dés pour un jour donné ; les jours varient
    const out = [], dieux = new Set();
    for (const { k } of D.slice(0, 10)) {
      const a = jarDuJour(k), b = jarDuJour(k);
      if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`défi du ${k} : deux tirages différents`);
      if (!JAR_FAVEURS[a.dieu] || new Set(a.faveurs).size !== 3 || a.faveurs.some(f => !JAR_FAVEURS[f])) out.push(`défi du ${k} : dieu ou faveurs abîmés`);
      const e1 = jarNouvelle(k, [{ nom: 'Toi', faveurs: a.faveurs }, jarAdversaire(a.dieu, 2)]), e2 = jarNouvelle(k, [{ nom: 'Toi', faveurs: a.faveurs }, jarAdversaire(a.dieu, 2)]);
      jarLancer(e1, e1.tour); jarLancer(e2, e2.tour);
      if (JSON.stringify(e1) !== JSON.stringify(e2)) out.push(`défi du ${k} : deux premiers lancers différents`);
      dieux.add(a.dieu);
    }
    if (dieux.size < Math.min(4, D.length)) out.push('le défi du jour change trop peu de dieu');
    return out;
  }, D),
  'mot-d-or/index.html': async (p, D) => p.evaluate(D => {
    const { motDuJour, evaluate, solutions, accepte } = window.MotDor, out = [], vus = new Set();
    for (const { k } of D) {
      const m = motDuJour(k);
      if (!solutions.includes(m) || !accepte(m)) out.push(`mot du ${k} : ${m} hors liste`);
      if (vus.has(m)) out.push(`mot du ${k} : ${m} déjà sorti`); vus.add(m);
      if (motDuJour(k) !== m) out.push(`mot du ${k} : deux tirages différents`);
    }
    const cas = [['SOLEIL', 'LIASSE', 'silver silver grey silver grey silver'], ['SOLEIL', 'SOLEIL', 'gold gold gold gold gold gold'],
      ['BOUGIE', 'BOUBOU', 'gold gold gold grey grey grey'], ['MOUTON', 'OOOOOO', 'grey gold grey grey gold grey']];
    for (const [sec, ess, att] of cas) { const r = evaluate(ess, sec).join(' '); if (r !== att) out.push(`${ess} contre ${sec} : ${r} au lieu de ${att}`); }
    return out;
  }, D),
  'index.html': async p => p.evaluate(() => {
    // des records dans plusieurs jeux, exportés en LUDO1-, effacés, puis réimportés
    const recs = { 'taverne.parties': [{ id: 'abc', nom: 'Au Renard repu', lise: true, le: 5, d: { id: 'abc', nom: 'Au Renard repu', ry: 'calme', jour: 4, ph: 'matin', or: 90, rep: 3.2, m: [[1, 'table', 1, 5, 0, 0, [[0, 0], [0, 0]]]] } }], 'atelier.carnet': { ranges: 420, panier: 4.2, attrapes: 7, fins: { hotte: 1 }, temps: { hotte4: 900 }, ors: ['ours', 'canard'] }, 'temples.partie': { salle: 'C', arr: 'S', hp: 5, max: 6, cles: 0, boom: true, grandecle: false, pont: true, ouvertes: {}, salles: { A: { clear: true, coffre: true } }, vus: { A: 1, C: 1 }, fini: false }, 'tetris16.best': 1234, 'demineur.best': { moyen: 61000 }, 'demineur.jour': { 20261122: 90000 }, 'demineur.prairie': { score: 120, dist: 80 }, 'neige.v1': { total: 4, grand: 97, tenues: ['lutin', 'cape'], ciel: ['nuit'], lune: ['2026-12-24'], vus: { noel: '2026-12-24', chien: '2026-12-24' }, secrets: { lune: '2026-12-24' }, noels: 2 }, 'nurikabe.best': { 7: 61000 }, 'nurikabe.jour': { 20261128: 90000 }, 'codesecret.best': { N: 5040 }, 'codesecret.jour': { N20261128: 4030 }, 'queens16.best': { 6: 41000 }, 'sudoku.best': { '9-2': 300000 }, 'orbite.stars': { 3: 2 }, 'yams.best': 250, 'escadrille.best': { normal: 12 },
      'odyssee.stars': { '1-2': 3 }, 'journal.v1': { v: 1, books: [{ id: 'a1', t: 'Test', c: '#8b3a2f', x: 'cuir', items: [], pages: [{ paper: 'ligne', font: 'comic', fs: 22, html: '', md: '', expert: false, items: [], strokes: [] }], mod: 5 }], stamps: [], custom: [] }, 'nebula.best': 900, 'lunerover.stars': { 4: 3 }, 'amiral.best': { hard: 30 }, 'pontstellaire.best': { 9: 90000 },
      'amiral.palmares': { victoires: 3, normal: 1 }, 'amiral.daily': { 20261019: 24 }, 'magasinier.niveaux': { 0: { coups: 7, etoiles: 2 }, 13: { coups: 9, etoiles: 3 } },
      'magasinier.daily': { 20261020: 41 }, 'bannis.stats': { nuits: 3, record: 7, gagnees: 0, eclats: 61, kills: 58 }, 'strategieciel.record': { parties: 2, vagues: 5, victoires: 0 }, 'allees.cartes': { riviere: { semaines: 4, contents: 33 } }, 'allees.jour': { 20261128: { semaines: 2, contents: 12 } }, 'tankarena.best': 7, 'tankarena.stats': { parties: 4, victoires: 2, total: 19 }, 'tankarena.survie': { vague: 9, kills: 31, parties: 3 }, 'romet.machines': { foire: { t: [true, false, true, true, false, false], butin: 312, parties: 3 } }, 'capitaine.niveaux': { 2: { coups: 6, etoiles: 3 }, 15: { coups: 20, etoiles: 2 } }, 'capitaine.daily': { 20261021: 17 }, 'duche.best': 3120, 'duche.daily': { 20261020: 2800 },
      'motdor.stats': { parties: 5, gagnees: 4, serie: 2, record: 3, dernier: 20261019, dist: [0, 1, 2, 1, 0, 0] }, 'motdor.daily': { 20261019: 3 },
      'jarls.campagne': { etoiles: { heimdall: 3, idunn: 2 } }, 'jarls.daily': { 20261021: 1290 },
      'doggysaga.progres': { etoiles: { 1: 3, 2: 1 }, scores: {}, album: [0, 3] }, 'doggysaga.daily': { 20261023: 98 },
      'mineur-de-l-espace': { v: 1, graine: 'm1', temps: 4321, cr: 120, recherche: { centre: true }, bases: {}, fin: false },
      'dragonsim.sauvegarde': { v: 1, depart: 'aeroport', pieces: 57, niv: { ecailles: 3, flammes: 2, reserve: 1, ailes: 4 }, decors: ['ville', 'aeroport'], records: { distance: 812, pieces: 143 }, total: { parties: 12, batiments: 40, pieces: 900, distance: 5000 } } };
    const A = window.Accueil, keep = { ...localStorage }; localStorage.clear();
    for (const [k, v] of Object.entries(recs)) localStorage.setItem(k, JSON.stringify(v));
    const code = 'LUDO1-' + btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, g: A.collectSaves() }))));
    localStorage.clear(); const out = [];
    const done = A.mergeSaves(A.decodeSaves(' \n' + code + '\n'));
    if (!done.length) out.push('rien importé');
    for (const [k, v] of Object.entries(recs)) if (localStorage.getItem(k) !== JSON.stringify(v)) out.push(`${k} : ${localStorage.getItem(k)} au lieu de ${JSON.stringify(v)}`);
    if (A.mergeSaves(A.decodeSaves(code)).length) out.push('un second import change encore quelque chose');
    try { A.decodeSaves('LUDO1-abc'); out.push('un code abîmé est accepté'); } catch (e) {}
    // compatibilité des fiches des jeux (<dossier>/fiche.js) : un contenu fait par l'accueil d'avant les fiches (05/11) se relit
    // à l'identique et ressort pareil (même clé g, même forme) ; à compléter quand un jeu passe en fiche
    const ref = { 'tetris16.best': 1234, nebula: { b: 900, m: { games: 7, wins: 2, data: 40, unlocked: ['choc'] }, d: { 20261104: 1500 } } };
    const refLS = { 'tetris16.best': 1234, 'nebula.best': 900, 'nebula.meta': ref.nebula.m, 'nebula.daily': ref.nebula.d };
    localStorage.clear(); A.mergeSaves(JSON.parse(JSON.stringify(ref)));
    for (const [k, v] of Object.entries(refLS)) if (localStorage.getItem(k) !== JSON.stringify(v)) out.push(`ancien code : ${k} = ${localStorage.getItem(k)} au lieu de ${JSON.stringify(v)}`);
    const g2 = A.collectSaves();
    for (const k of Object.keys(ref)) if (JSON.stringify(g2[k]) !== JSON.stringify(ref[k])) out.push(`ancien code : g.${k} ressort ${JSON.stringify(g2[k])} au lieu de ${JSON.stringify(ref[k])}`);
    localStorage.clear(); for (const [k, v] of Object.entries(keep)) localStorage.setItem(k, v);
    return out;
  }),
  // sans les modèles 3D (le jeu a des formes de secours) : la page s'ouvre en quelques secondes
  'orbital/index.html': async p => {
    const pret = () => p.waitForFunction(() => window.AH_SAUVE && window.AH_FZ && AH_FZ.R3, null, { timeout: 90000 });
    await p.route(/orbital\/modeles\//, r => r.abort()); await p.goto('about:blank'); await p.goto(BASE + 'orbital/index.html'); await pret();
    const avant = await p.evaluate(() => {
      const S = AH_FZ.S, { K, W, why, mkB } = AH_P34, H = S.g.length / W, out = [], sans = [], poses = [];
      const r = AH_RCH.etat(); r.done = Object.fromEntries(AH_RCH.TECHS.map(t => [t.id, true])); AH_RCH.charger(r);
      S.paused = true; S.fz.free = true;                             // poses légales, sans la portée des drones
      const pose = k => { for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) if (!S.g[y * W + x].b && !why(k, x, y, 0)) return mkB(k, x, y, 0); return null; };
      for (const k of ['depot', ...Object.keys(K).filter(k => !['depot', 'site', 'port', 'rm', 'cond'].includes(k))]) { const b = pose(k); (b ? poses : sans).push(k); if (b && k === 'lab') b.et = 3; if (b && k === 'bat') b.e = 12; if (b && k === 'belt') b.mk = 3; if (b && k === 'stock') { b.res = 'fer'; b.n = 40; } }
      S.time = 5000; S.st.fer = 777; S.fz.free = false; AH_SAUVE.sauver(); const e = AH_SAUVE.lire(); delete e.date;
      window.AH_EFFACER = null; return { e, poses, sans, out };
    });
    const out = avant.out;
    for (const k of ['drill', 'smelter', 'asm1', 'asm', 'acierie', 'fourarc', 'geo', 'puits', 'raff', 'fab', 'enrich', 'fission', 'fusion', 'lab', 'bat']) if (!avant.poses.includes(k)) out.push(`essai incomplet : ${k} n'a pas pu être posé`);
    await p.goto('about:blank'); await p.goto(BASE + 'orbital/index.html'); await pret();
    const apres = await p.evaluate(() => {
      const bt = document.querySelector('#tucont'); if (!bt) return null; bt.click();
      AH_FZ.S.paused = true; const e = JSON.parse(JSON.stringify(AH_SAUVE.etat())); delete e.date;
      const sec = JSON.parse(localStorage.getItem('orbital.partie.secours') || 'null');
      window.AH_EFFACER(); return { e, sec: sec && sec.b.length };
    });
    if (!apres) return [...out, 'pas de bouton « Continuer la partie »'];
    if (apres.sec !== avant.e.b.length) out.push(`copie de secours : ${apres.sec} bâtiments au lieu de ${avant.e.b.length}`);
    const cle = b => b.slice(0, 4).join(), la = new Set(apres.e.b.map(cle)), perdus = avant.e.b.filter(b => !la.has(cle(b)));
    if (perdus.length) out.push(`reprise : ${perdus.length} bâtiments perdus sur ${avant.e.b.length} (${perdus.map(b => b[0]).join(', ')})`);
    else for (const k of Object.keys(avant.e)) if (k !== 'tu' && JSON.stringify(avant.e[k]) !== JSON.stringify(apres.e[k])) out.push(`reprise : « ${k} » change : ${JSON.stringify(avant.e[k]).slice(0, 160)} → ${JSON.stringify(apres.e[k]).slice(0, 160)}`);
    if (process.env.DETAIL) console.log('posés : ' + avant.poses.join(' ') + '\nsans place : ' + avant.sans.join(' '));
    return out;
  },
};

(async () => {
  const { browser, ctx } = await phone(); let fail = 0; const D = days(DAYS);
  await ctx.route(/supabase\.co|fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  for (const [url, test] of Object.entries(TESTS)) {
    if (process.argv[3] && !url.startsWith(process.argv[3])) continue;
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + url); await p.waitForTimeout(500);
    try { errs.push(...await test(p, D)); } catch (e) { errs.push(e.message); }
    if (errs.length) { fail++; console.log('ÉCHEC ' + url + '\n  ' + errs.slice(0, 10).join('\n  ')); } else console.log('ok    ' + url);
    await p.close();
  }
  await browser.close(); process.exit(fail ? 1 : 0);
})();
