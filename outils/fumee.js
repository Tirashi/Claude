/* Test « fumée » dans Chromium : chaque jeu s'ouvre sans erreur JavaScript, l'accueil ouvre le volet
   d'un jeu (et l'ancien lien des classements y mène), et Nebula joue une partie (saut, combat au toucher,
   fin de tour, écran INCIDENT), Amiral ! les pouvoirs du chantier (missiles, sonar, projecteur, réparation, mines et leur riposte, fumée, leurre), la bataille du jour et des parties simulées, Escadrille ! un tour de combat (toucher, riposte), et Odyssée traverse un plateau avec son pilote automatique, lance le plateau du jour et montre la cire.
   Serveur local d'abord (racine du dépôt) : python3 -m http.server 8765
   node outils/fumee.js [dossier-captures]   (code de sortie 1 en cas d'erreur) */
const { BASE, phone } = require('./pw');
const PAGES = ['index.html', 'classements/index.html#sudoku-1', 'queens/index.html', 'demineur/index.html', 'demineur/index.html#prairie', 'allees-et-venues/index.html', 'temples/index.html', 'racines/index.html', 'bonhommes-de-neige/index.html', 'nurikabe/index.html', 'code-secret/index.html', 'picross/index.html', 'lignee/index.html', 'injagility/index.html', 'injagility/parcours.html',
  'touche-coule/index.html', 'amiral/index.html', 'club/index.html', 'orbite/index.html', 'lune-rover/index.html', 'pont-stellaire/index.html', 'sudoku/index.html', 'calculator/index.html', 'alunissage/index.html', 'nebula/index.html', 'ile/index.html', 'empilage/index.html', 'odyssee/index.html', 'yams/index.html', 'escadrille/index.html', 'capitaine-du-port/index.html', 'magasinier/index.html', 'ciel-de-guerre/index.html', 'ecurie/index.html', 'strategie-ciel/index.html', 'taverne/index.html', 'atelier-noel/index.html', 'tank-arena/index.html', 'bannis/index.html', 'romet/index.html', 'dragon-simulator/index.html', 'bastion/index.html', 'terres-franches/index.html', 'duche/index.html', 'bannieres/index.html', 'boutique/index.html', 'mineur-de-l-espace/index.html', 'the-des-jarls/index.html', 'doggy-saga/index.html',
  'mot-d-or/index.html', 'lanterne/index.html', 'tetris/index.html', 'snake/index.html', 'asteroids/index.html', 'solitaire/index.html', 'jeu-de-la-vie/index.html', 'pokedex/index.html', 'musique/index.html', 'journal/index.html'];
const shots = process.argv[2];
(async () => {
  const { browser, ctx } = await phone(); let fail = 0;
  await ctx.route(/supabase\.co|fonts\.(googleapis|gstatic)\.com/, r => r.abort());   // ni réseau extérieur ni base
  for (const url of PAGES) {
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + url); await p.waitForTimeout(800);
    if (url === 'index.html') {
      // toucher une cartouche : elle tourne, puis le volet s'ouvre avec la boîte, les records et JOUER
      await p.click('.c3[data-k="orbite/index.html"]'); await p.waitForTimeout(900);
      const r = await p.evaluate(() => document.getElementById('ov').classList.contains('on') && document.getElementById('vTitle').textContent === 'ORBITE' && !!document.querySelector('#vBody .bwrap') && !!document.querySelector('#vBody a.play'));
      if (!r) errs.push("Accueil : le volet d'Orbite ne s'ouvre pas");
      if (shots) await p.screenshot({ path: `${shots}/fumee-accueil-volet.png` });
    }
    if (url.startsWith('classements/')) {
      const r = await p.evaluate(() => location.pathname.endsWith('/index.html') && !location.pathname.includes('classements') && document.getElementById('vTitle').textContent === 'SUDOKU');
      if (!r) errs.push("L'ancien lien des classements n'ouvre pas le volet du Sudoku");
    }
    if (url === 'nebula/index.html') {
      const r = await p.evaluate(async () => {
        const N = Nebula, wait = ms => new Promise(r => setTimeout(r, ms));
        N.run = N.newRun(77, 'escorte'); N.UI.screen = 'game'; N.jump(N.run, N.nextNodes(N.run)[0].id); await wait(3000);   // montée du saut (2 s) puis arrivée de la flotte
        const st = N.run.combat; if (!st) return 'pas de combat';
        // un vrai toucher sur le premier vaisseau du joueur, puis FIN DU TOUR
        const s = st.ships.find(x => x.side === 'P'), cv = document.getElementById('cv'), b = cv.getBoundingClientRect();
        const tapAt = (x, y) => cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: b.left + x / 544 * b.width, clientY: b.top + y / 960 * b.height, bubbles: true }));
        tapAt(20 + s.c * 72 + 36, 112 + s.r * 72 + 36); await wait(100);
        if (N.UI.sel !== s.id) return 'le toucher ne sélectionne pas le vaisseau';
        const t = st.turn; N.endTurn(st); if (st.turn === t && !st.result) return 'FIN DU TOUR sans effet';
        // entraînement guidé : joué à la place de la partie, qui est rendue intacte
        const saved = JSON.stringify(N.run); N.startTraining(() => {}); await wait(300);
        if (!N.run.training || !N.run.combat) return "l'entraînement ne démarre pas";
        N.endTraining(); if (JSON.stringify(N.run) !== saved) return "l'entraînement n'a pas rendu la partie";
        N.crash(new Error('essai')); await wait(200);
        return 'ok';
      });
      if (r !== 'ok') errs.push('Nebula : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-nebula-incident.png` });
    }
    if (url === 'ile/index.html') {
      // la colonie : un chantier posé au toucher du volet, puis trois semaines
      const r = await p.evaluate(async () => {
        const I = Ile, wait = ms => new Promise(r => setTimeout(r, ms));
        I.startRun(I.newRun(4242)); const run = I.run, [wx, wy] = I.makeIsle(4242).wreck; let spot = null;
        for (let d = 1; d < 6 && !spot; d++) for (let y = wy - d; y <= wy + d && !spot; y++) for (let x = wx - d; x <= wx + d && !spot; x++)
          if (I.MW > x && x >= 0 && I.MH > y && y >= 0 && I.buildOptions(run, x, y).some(([k, w]) => k === 'habitation' && !w)) spot = [x, y];
        if (!spot) return 'pas de case pour une habitation';
        I.selectTile(spot[0], spot[1]); await wait(50);
        const btn = [...document.querySelectorAll('#panel .build')].find(b => b.textContent.includes('Habitation')); if (!btn) return 'pas de bouton Habitation';
        btn.click(); if (!run.B.some(b => b.target === 'habitation')) return "le chantier n'est pas posé";
        for (let k = 0; k < 3; k++) { I.nextWeek(); await wait(1100); }
        if (run.turn !== 3 || document.getElementById('sheet').hidden) return 'la semaine ne passe pas';
        I.openSheet('recherche'); I.openSheet('colons'); I.openSheet('postes'); I.openSheet('menu');
        return 'ok';
      });
      if (r !== 'ok') errs.push('La colonie : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-colonie.png` });
    }
    if (url === 'odyssee/index.html') {
      // Odyssée : la carte, puis un plateau traversé quelques secondes par le pilote automatique
      const r = await p.evaluate(async () => {
        const O = Odyssee, wait = ms => new Promise(r => setTimeout(r, ms));
        O.carte(); await wait(100);
        if (!document.querySelector('#svg .escale') || !document.querySelector('#cVolet .plat')) return "la carte de l'Égée est vide";
        O.lancer('3-1'); O.pilote = true; O.partir(); const x0 = O.st.x, y0 = O.st.y; await wait(1500);
        if (O.mode !== 'jeu' || Math.hypot(O.st.x - x0, O.st.y - y0) < 0.5) return 'la galère ne bouge pas';
        O.lancerJour(); if (O.mode !== 'recit' || !O.st || !document.getElementById('rChant').textContent.includes('PLATEAU DU JOUR')) return 'le plateau du jour ne se lance pas';
        O.lancer('7-2'); O.partir(); await wait(300); if (document.getElementById('bCire').hidden) return 'pas de bouton CIRE chez les Sirènes';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Odyssée : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-odyssee.png` });
    }
    if (url === 'lanterne/index.html') {
      // La Dernière Lanterne : nouvelle partie, dialogue d'Ysolde au clavier, un pas sur la carte, sauvegarde, un combat
      const r = await p.evaluate(async () => {
        const L = Lanterne, wait = ms => new Promise(r => setTimeout(r, ms));
        const espace = () => dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
        L.sauvegardes.effacer(3); L.nouvelle(3, 'FUMEE'); await wait(1500);
        if (L.etat.carte !== 'maison_ysolde') return 'la partie ne commence pas chez Ysolde';
        if (!document.querySelector('.rpg-dialogue.on')) return "pas de dialogue d'Ysolde";
        for (let i = 0; i < 60 && (document.querySelector('.rpg-dialogue.on') || L.partie.occupe); i++) { espace(); await wait(120); }
        if (!L.etat.drapeaux.mission) return "le dialogue d'Ysolde ne donne pas la mission";
        const x = L.etat.x; L.entrees.simuler('droite', 5000);
        for (let i = 0; i < 50 && L.etat.x === x; i++) await wait(100);
        L.entrees.lacherTout(); await wait(600);
        if (L.etat.x !== x + 1) return "le héros n'avance pas";
        if (!L.sauvegardes.resume(3)) return 'pas de sauvegarde automatique';
        // un combat entier contre un feu follet, en appuyant sur A (Attaque, puis la cible)
        L.etat.heros.heros.pv = L.etat.heros.heros.pvMax; const xp = L.etat.heros.heros.xp + L.etat.heros.heros.niveau * 100;
        L.partie.jouer([{ combat: ['feu_follet'] }]); await wait(300);
        if (!L.combat) return 'le combat ne commence pas';
        for (let i = 0; i < 400 && L.combat; i++) { L.combat.touche('A'); await wait(80); }
        if (L.combat) return 'le combat ne finit pas';
        if (L.etat.heros.heros.xp + L.etat.heros.heros.niveau * 100 <= xp) return "pas d'expérience après la victoire";
        return 'ok';
      });
      if (r !== 'ok') errs.push('La Dernière Lanterne : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-lanterne.png` });
    }
    if (url === 'ciel-de-guerre/index.html') {
      // Ciel de guerre : les modèles se chargent, une partie démarre, la première vague arrive, pause, 3 appareils abattus = écran de fin
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        for (let i = 0; i < 60 && !window.CielDeGuerre; i++) await wait(250);
        const C = window.CielDeGuerre; if (!C) return 'le jeu ne démarre pas';
        if (C.mode !== 'titre') return "pas d'écran titre";
        C.nouvellePartie(); if (C.mode !== 'jeu') return 'la partie ne démarre pas';
        for (let i = 0; i < 40 && !C.ennemis.length; i++) await wait(250);
        if (!C.ennemis.length) return "pas d'ennemis à la vague 1";
        C.pause(); if (C.mode !== 'pause' || document.getElementById('ePause').hidden) return "pas d'écran de pause";
        C.reprendre(); C.abattu(); C.abattu(); C.abattu(); if (C.mode !== 'fin') return 'pas de fin de partie après 3 appareils abattus';
        await wait(1800); if (document.getElementById('eFin').hidden) return "pas d'écran de fin";
        // missions : la première démarre avec son port et ses objectifs ; une victoire forcée donne des étoiles, ouvre la suivante et se sauvegarde
        await wait(300); C.nouvellePartie(0); if (!C.mission || C.mission.def.id !== 'cote' || !C.mission.ville) return 'la mission 1 ne démarre pas';
        C.finMission(true); await wait(3000); if (document.getElementById('eFin').hidden || document.getElementById('fSuivante').hidden) return "pas d'écran de victoire avec MISSION SUIVANTE";
        const m = JSON.parse(localStorage.getItem('cieldeguerre.missions') || '{}'); if (!(m.cote && m.cote.e >= 1)) return "la mission réussie n'est pas sauvegardée";
        // le raid (session 4) : une base de 6 cibles au sol ; des ailiers volent avec le joueur
        const ir = C.missions.findIndex(d => d.id === 'raid'); C.nouvellePartie(ir); if (!C.mission || !C.mission.cibles || C.mission.cibles.length !== 6) return 'le raid ne pose pas ses 6 cibles au sol';
        for (let i = 0; i < 20 && !C.ailiers.length; i++) await wait(250); if (!C.ailiers.length) return "pas d'ailiers";
        return 'ok';
      });
      if (r !== 'ok') errs.push('Ciel de guerre : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-ciel-de-guerre.png` });
    }
    if (url === 'taverne/index.html') {
      // La taverne : une taverne neuve avec Lise, un achat, un meuble, une soirée entière, le lendemain, la sauvegarde ; un ordre interdit est refusé
      await p.waitForFunction(() => window.Taverne, null, { timeout: 60000 });
      const r = await p.evaluate(() => {
        const $ = s => document.querySelector(s); $('#b-suite').click(); $('#n-qui [data-v=lise]').click(); $('#b-creer').click(); const J = Taverne.J, f = Taverne.faire; if (J.joueurs.length !== 2) return 'Lise n’est pas là';
        if (!f('achete', 'cidre', 5) || !f('pose', 'deco', 8, 9, false) || J.or !== 26) return 'achat ou meuble refusé : ' + J.or + ' po'; if (f('achete', 'cidre', -9) || f('pose', 'table', 8, 9, false) || f('toString')) return 'un ordre interdit est accepté';
        J.or += 90; if (!f('murs', [140, 141, 142, 443, 463, 483], 1) || !f('murs', [463], 2) || !f('pose', 'lit', 0, 7, 0) || !f('pose', 'chaise', 1, 7, 0) || J.chambres().length !== 1) return 'la chambre dessinée n’est pas reconnue'; $('#ouvrir').click(); if (J.phase !== 'soir') return 'la taverne n’ouvre pas'; J.qui(0).bot = true; for (let i = 0; i < 9000 && J.phase === 'soir'; i++) J.pas(1 / 30); if (J.phase !== 'bilan' || J.bilan.servis < 5) return 'soirée : ' + J.phase + ' ' + J.bilan.servis; J.qui(0).bot = false;
        if (!f('pret') || J.jour !== 2) return 'pas de lendemain'; const or = J.or; $('#b-pause').click(); $('#b-quitter').click(); $('#b-suite').click(); return Taverne.J.jour === 2 && Taverne.J.or === or ? 'ok' : 'taverne mal gardée : jour ' + Taverne.J.jour;
      });
      if (r !== 'ok') errs.push('La taverne : ' + r);
    }
    if (url === 'atelier-noel/index.html') {
      // L'atelier en pagaille : le vestiaire habille le lutin et s'en souvient, une pièce, un geste, un jouet pris et rangé, un cassé réparé, le bonnet du père Noël, les deux pouces, partie gardée puis reprise, le reste rangé = écran de fin
      await p.waitForFunction(() => window.Atelier && Atelier.e.etat === 'titre', null, { timeout: 60000 });
      const r = await p.evaluate(() => {
        window.ESSAI = 1; Menus.page('vestiaire', true); document.querySelector('[data-o=tenue]').click(); document.querySelector('[data-t=soldat]').click(); document.querySelector('[data-o=bas]').click(); document.querySelector('[data-t=robot]').click(); if (Sauve.lutin().look.bas !== 'robot') return 'le bas n’est pas gardé'; if (Lutin.propre({ chapeau: 'tombant', tenue: 'clown' }).chapeau !== 'noel' || Lutin.propre({ tenue: 'clown' }).bas !== 'clown') return 'un ancien lutin change de tenue'; if (Sauve.lutin().look.tenue !== 'soldat' || Menus.p.page !== 'vestiaire') return 'la tenue n’est pas gardée'; Menus.page('accueil', true);
        // le tutoriel : trois jouets seulement, cinq étapes, et rien de gardé
        if (Tuto.connu()) return 'le tutoriel est déjà fait'; const vrai = window.setTimeout; window.setTimeout = f => { f(); return 0; }; Tuto.lancer(); window.setTimeout = vrai; const suite = n => { Atelier.pas(80); return Tuto.etape === n ? '' : `tutoriel : étape ${Tuto.etape} au lieu de ${n}`; };
        if (Atelier.e.jouets.filter(o => o.etat === 'sol').length !== 3) return 'tutoriel : pas trois jouets'; for (let i = 0; i < 60; i++) { J.p.x += i < 30 ? .1 : -.1; Atelier.regarder(J.p.x, J.p.z, 0); Atelier.pas(1); } let e = suite(1); if (e) return e; for (let i = 0; i < 40; i++) { J.yaw += .06; Atelier.pas(1); } if ((e = suite(2))) return e;
        const pris = () => Atelier.prendre(Atelier.e.jouets.find(o => o.etat === 'sol')); pris(); if ((e = suite(3))) return e; J.yaw = 0; J.pitch = -.8; Atelier.pas(2); lancer(); if ((e = suite(4))) return e; pris(); Atelier.pas(30); Atelier.ranger(Atelier.e.casiers[Atelier.e.sac[0].s]); if ((e = suite(5))) return e; Atelier.pas(120); if (Tuto.en || Atelier.e.etat !== 'titre' || !Sauve.tuto() || Sauve.carnet.ranges || Sauve.partie('hotte')) return 'le tutoriel ne se referme pas bien';
        Sauve.effacer('petit'); Atelier.jouer('petit', false); Atelier.pas(60); Atelier.faireGeste(2); Atelier.pas(60); if (Atelier.geste.recul < .9) return 'le lutin ne s’assoit pas'; Atelier.faireGeste(2); Atelier.pas(120); const j = Atelier.e.jouets.find(o => o.etat === 'sol' && !o.casse), x = Atelier.e.jouets.find(o => o.etat === 'sol' && o.casse);
        if (!Atelier.prendre(j)) return 'le jouet ne se prend pas'; Atelier.pas(30); Atelier.ranger(Atelier.e.casiers[j.s]); Atelier.pas(60); if (Atelier.e.poses !== 1) return 'le jouet pris ne se range pas';
        Atelier.prendre(x); Atelier.pas(30); if (Atelier.ranger(Atelier.e.casiers[x.s])) return 'un jouet cassé se range'; Quetes.apporter(); Atelier.pas(420); if (x.casse || x.etat !== 'sol') return 'le jouet cassé n’est pas réparé : ' + x.etat;
        Quetes.clic({ h: 0 }); Quetes.clic({ n: 1 }); Atelier.pas(60); if (Quetes.hab[0].e !== 9 || !(Atelier.S[0].noel.masque & 1)) return 'le père Noël n’a pas mis son bonnet';
        Atelier.avancer(.5); Atelier.prendre(Atelier.e.jouets.find(o => o.etat === 'sol' && !o.casse)); Atelier.pas(30); const n = Atelier.e.poses, t = Atelier.e.sac[0].id;
        pause(); document.getElementById('b-menu').click(); if (!Sauve.partie('petit')) return 'la partie n’est pas gardée';
        if (!Sauve.reprendre('petit')) return 'la partie gardée ne se relit pas'; commencer(); if (Atelier.e.poses !== n || Atelier.e.sac.length !== 1 || Atelier.e.sac[0].id !== t) return `reprise : ${Atelier.e.poses} rangés au lieu de ${n}, hotte ${Atelier.e.sac.length}`; if (Quetes.hab[0].e !== 9) return 'reprise : le père Noël a perdu son bonnet';
        Atelier.ranger(Atelier.e.casiers[Atelier.e.sac[0].s]); Atelier.pas(60);
        if (!window.TACTILE || document.getElementById('tact').hidden) return 'les commandes tactiles manquent';
        { const T = document.getElementById('tact'), J = Atelier.e.J, doigt = (type, x, y) => T.dispatchEvent(new PointerEvent(type, { pointerId: 9, clientX: x, clientY: y, bubbles: true, cancelable: true })), x = J.p.x, z = J.p.z, yaw = J.yaw;
          doigt('pointerdown', 60, 300); doigt('pointermove', 60, 340); Atelier.pas(30); doigt('pointerup', 60, 340); if (Math.hypot(J.p.x - x, J.p.z - z) < .3) return 'le pouce gauche ne fait pas marcher';
          doigt('pointerdown', innerWidth * .8, 300); doigt('pointermove', innerWidth * .8 - 40, 300); doigt('pointerup', innerWidth * .8 - 40, 300); if (Math.abs(J.yaw - yaw) < .1) return 'le pouce droit ne tourne pas la tête'; }
        { Atelier.avancer(.5); const n0 = Atelier.e.poses; Chat.file.length = 0; if (!(niv[4] > 0)) return 'le pouvoir Flair n’arrive pas'; Chat.minuter(1); if (Chat.jauge() !== 0) return 'la jauge du chat ne part pas de zéro'; for (let i = 0; i < 12 && !Chat.prepare; i++) Atelier.pas(20); if (Chat.jauge() !== 101) return 'la bêtise n’arrive pas quand la jauge est pleine : ' + Chat.jauge(); for (let i = 0; i < 90 && Atelier.e.poses === n0; i++) Atelier.pas(20); if (Atelier.e.poses !== n0 - 1) return 'le chat ne pousse pas de jouet'; Chat.caresser(); if (!(S[0].chat.joie > 0)) return 'le chat ne ronronne pas'; }
        { const n0 = Or.miens().length; if (!Or.cache || Or.o.p.y > 1) return 'pas de jouet doré dans le tas'; Or.trouver(0); Atelier.pas(200); if (Or.miens().length !== n0 + 1 || Or.o.m.parent) return 'le jouet doré ne rejoint pas la vitrine'; }
        Atelier.avancer(1); Atelier.pas(400); if (Atelier.e.poses !== Atelier.e.total) return 'il reste des jouets'; if (Fin.m.phase !== 'noir') return 'la fin ne commence pas : ' + Fin.m.phase;
        Fin.passer(); Atelier.pas(60); Fin.passer(); Fin.passer(); Atelier.pas(260); const g = Fin.m.cadeaux.find(o => o.etat === 'sol'); Fin.clic({ f: g }); if (Fin.porte !== g) return 'le cadeau ne se prend pas'; J.yaw = Math.atan2(-(1.35 - J.p.x), -(-2.05 - J.p.z)); J.pitch = 0; Atelier.pas(2); lancer(); Atelier.pas(100); if (g.etat !== 'dedans') return 'le cadeau ne tombe pas dans la hotte : ' + g.etat;
        Fin.passer(); Fin.passer(); Atelier.pas(30); if (!Fin.dehors) return 'on ne sort pas'; Fin.passer(); Atelier.pas(320); return Atelier.e.etat === 'fin' ? 'ok' : 'pas de bilan : ' + Fin.m.phase;
      });
      if (r !== 'ok') errs.push("L'atelier en pagaille : " + r);
      else await p.waitForFunction(() => Atelier.e.etat === 'fin' && !Sauve.partie('petit'), null, { timeout: 15000 }).catch(() => errs.push("L'atelier en pagaille : pas d'écran de fin"));
    }
    if (url === 'strategie-ciel/index.html') {
      // Stratégie spatiale : les modèles se chargent, une partie démarre, un collecteur mine, une production sort du chantier, une vague arrive et se bat, le porte-vaisseaux détruit = écran de fin
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        for (let i = 0; i < 80 && !(window.StrategieCiel && StrategieCiel.etat() === 'titre'); i++) await wait(250);
        const J = window.StrategieCiel; if (!J || J.etat() !== 'titre') return "pas d'écran titre";
        // tutoriel : il s'affiche, chaque étape se valide par l'action demandée, puis les vagues reprennent leur compte
        J.jouer(true); if (document.getElementById('tuto').hidden || !J.S.tuto) return 'pas de tutoriel';
        const clic = () => document.querySelector('#tuto [data-tuto="suivant"]').click(), att = async () => { await wait(1000); };
        clic(); J.CA.c.x += 600; await att(); J.groupe('chasseur'); await att(); J.ordonner(J.U().filter(u => u.type === 'chasseur'), 'aller', null, J.CA.c.clone()); await att();
        J.produire('collecteur'); await att(); J.avance(60); await att(); J.vitesse(0); await att(); J.vitesse(1); await att(); document.getElementById('bRech').click(); await att(); document.getElementById('bRech').click(); J.ouvrirPlanete(J.PLANETES.find(P => P.nom === 'GAIA')); await att();
        if (J.TU.i !== 10) return "le tutoriel n'avance pas (étape " + (J.TU.i + 1) + ')'; clic(); if (J.S.tuto || !document.getElementById('tuto').hidden) return 'le tutoriel ne finit pas';
        J.jouer(false); if (J.etat() !== 'jeu') return 'la partie ne démarre pas';
        J.produire('chasseur'); const n0 = J.U().length; J.avance(40);
        if (!(J.S.mine > 0)) return 'les collecteurs ne minent pas'; if (J.U().length <= n0) return 'le chantier ne produit pas';
        J.lancerVague(); if (!J.U().some(u => u.camp === 1)) return 'pas de vague ennemie';
        const d0 = J.S.detruits + J.S.perdus; J.avance(120); if (J.S.detruits + J.S.perdus <= d0) return 'pas de combat';
        // session 2 : une recherche finie propose des cartes, un colon s'installe sur DUNE, un labo s'y construit
        J.U().filter(u => u.camp === 1).forEach(u => J.meurt(u)); J.S.prochaine = 1e6; J.S.cristal = 3000; J.avance(200); if (!J.S.rech.fait.includes('colonisation')) return 'la recherche COLONISATION ne finit pas';
        for (const d in J.S.rech.dom){ const D = J.S.rech.dom[d]; if (!D.cur && D.choix.length) J.choisirRecherche(D.choix[0]); }
        const P = J.PLANETES.find(P => P.nom === 'DUNE'), pv = J.U().find(u => u.type === 'pv'); if (J.fonderColonie(P)) return 'colonie fondée avec AURORE trop loin';
        pv.pos.set(P.x + P.r + 300, pv.pos.y, P.z); pv.ordre = { k: 'rien' }; if (!J.fonderColonie(P)) return 'le colon ne part pas d\'AURORE'; if (!J.U().find(u => u.type === 'colon')) return 'pas de colon'; J.avance(240); if (P.camp !== 0) return "DUNE n'est pas colonisée"; if (!J.construire(P, 'labo')) return 'pas de labo sur DUNE'; J.avance(30); if (!P.col.bat.includes('labo')) return 'le labo ne se termine pas';
        J.meurt(J.U().find(u => u.type === 'pv'));
        for (let i = 0; i < 60 && J.etat() !== 'fin'; i++) await wait(250); if (J.etat() !== 'fin' || document.getElementById('eFin').hidden) return "pas d'écran de fin quand le porte-vaisseaux tombe";
        return 'ok';
      });
      if (r !== 'ok') errs.push('Stratégie spatiale : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-strategie-ciel.png` });
    }
    if (url === 'ecurie/index.html') {
      // Écurie miniature : écran titre, nouvelle partie, les six onglets, un grand prix en 3D, résultat direct, semaine suivante
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        for (let i = 0; i < 80 && !document.querySelector('.titre'); i++) await wait(250);
        if (!document.querySelector('.titre')) return "pas d'écran titre (modèles pas chargés ?)";
        const Ec = window.Ecurie; Ec.nouvelle();
        for (const o of ['garage', 'achat', 'sponsors', 'semaine', 'fans', 'ecurie']) { document.querySelector(`[data-o=${o}]`).click(); if (!document.querySelector('.corps .bloc')) return "onglet vide : " + o; }
        const gp = Ec.etat().gp; Ec.lancer(); if (!Ec.jeu()) return 'le grand prix ne se lance pas';
        Ec.course(); await wait(1500); if (!document.querySelector('.course canvas')) return 'pas de course 3D';
        Ec.finirCourse(); Ec.resultats(); if (Ec.etat().gp !== gp + 1) return 'résultats pas appliqués';
        Ec.apres(); if (!document.querySelector('nav')) return 'pas de retour à la gestion';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Écurie miniature : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-ecurie.png` });
    }
    if (url === 'flotte/index.html') {
      // Armateur des étoiles : la carte se dessine, un achat ajoute des navires, le zoom et le suivi d'un navire marchent, la sauvegarde se relit
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        const J = window.Flotte && window.Flotte.Jeu; if (!J) return 'pas de Flotte.Jeu';
        const E = J.etat(), V = J.vue(); if (E.ships.length !== 8) return 'flotte de départ : ' + E.ships.length;
        await wait(1200); if (!(document.getElementById('cv').width > 100)) return 'pas de carte';
        E.credits += 2000; J.app.setLot('10'); const n = J.app.acheter('m'); if (n !== 10 || E.ships.length !== 18) return 'achat ×10 : ' + n;
        J.app.zoom(2); if (!(V.z > 1.9)) return 'zoom'; J.suivre(); await wait(600); if (document.getElementById('pFiche').hidden) return 'pas de fiche de navire';
        J.app.fermerFiche(); await wait(300);
        E.credits += 1e6; if (!J.app.portee() || E.lv !== 1) return 'la portée n\'ouvre pas la zone 2'; J.app.ameliorer('mot'); if (E.up.mot !== 1) return 'amélioration des moteurs';
        E.credits += 1e5; if (J.app.acheter && !E.patrouilles.length) { J.app.setLot('1'); J.app.acheter('p'); } await wait(500); if (E.patrouilles.length !== 1 || document.getElementById('vP').textContent !== '1') return 'pas de patrouille'; if (!window.Flotte.Pirates) return 'pas de pirates';
        if (!window.Flotte.Son || !window.Flotte.Son.dispo()) return 'pas de module de sons'; J.app.setPref('musique', false); J.app.setPref('sons', true); J.app.setPref('volume', .5); const pr = window.Flotte.Son.prefs(); if (pr.musique || !pr.sons || pr.volume !== .5) return 'réglages du son'; window.Flotte.Son.jouer('achat'); window.Flotte.Son.jouer('explosion', {pan: -.4});
        await wait(300); if (!document.getElementById('toast').classList.contains('on')) return 'pas d\'annonce de la zone'; if (document.querySelectorAll('#ameliorations .upg').length !== 3) return 'fenêtre Ingénierie';
        window.dispatchEvent(new Event('pagehide')); const sauve = JSON.parse(localStorage.getItem('flotte.partie') || 'null');
        if (!sauve || sauve.navires.length !== 18) return 'sauvegarde illisible';
        E.lv = 3; E.total = 3e6; await wait(300); if (!document.getElementById('pHorizon').classList.contains('pret')) return 'Horizon pas prêt au seuil';
        const N0 = E.h.n; if (!J.app.horizon()) return 'Horizon refusé'; const E2 = J.etat(); if (E2.h.n !== N0 + 1 || E2.h.eclats !== 3 || E2.lv !== 0 || document.getElementById('pHorizon').classList.contains('shut')) return 'Horizon mal appliqué';
        J.app.acheterHorizon('gains'); if (J.etat().h.niv.gains !== 1) return 'amélioration permanente'; if (JSON.parse(localStorage.getItem('flotte.partie')).h.niv.gains !== 1) return 'Horizon pas sauvegardé';
        J.entrerCinema(); await wait(400); if (!document.body.classList.contains('cin')) return 'pas de mode cinéma';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Armateur des étoiles : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-flotte.png` });
    }
    if (url === 'magasinier/index.html') {
      // Le Magasinier : un niveau avec de la glace gagné par sa solution, écran de fin ; annuler revient en arrière
      const r = await p.evaluate(async () => {
        const M = Magasinier, wait = ms => new Promise(r => setTimeout(r, ms));
        M.charger(14); M.jouer('H'); if (M.etat().chemin !== 'H') return 'le docker ne bouge pas';
        M.annuler(); if (M.etat().chemin !== '') return "ANNULER ne revient pas en arrière";
        M.jouer(MAG_NIVEAUX[14].sol); await wait(200);
        if (!M.etat().fini) return 'la solution ne gagne pas le niveau';
        if (document.getElementById('eFin').hidden) return "pas d'écran de fin";
        M.jour(); const g = M.etat().grille; if (!g || !g.plan || !(g.opt >= 25)) return 'pas de grille du jour';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Le Magasinier : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-magasinier.png` });
    }
    if (url === 'tank-arena/index.html') {
      // Tank Arena : une manche commence, le compte à rebours passe, un bonus se prend, la fin de manche s'affiche et s'enregistre
      const r = await p.evaluate(async () => {
        const T = window.TankArena, wait = ms => new Promise(r => setTimeout(r, ms));
        for (let i = 0; i < 60 && !(T && T.pret); i++) await wait(100);
        T.jouer(); const e = T.etat(); if (!e || e.fin || e.tanks.length !== 4) return 'la manche ne commence pas';
        T.S().depart = 0; await wait(400); if (!(T.etat().temps < 90)) return 'le temps ne passe pas';
        T.bonus('bou'); await wait(400); if (!(T.etat().tanks[0].effets.bou > 0)) return 'le bouclier ne se prend pas';
        T.finir(); await wait(1200);
        if (document.getElementById('eFin').hidden) return "pas d'écran de fin";
        if (!(JSON.parse(localStorage.getItem('tankarena.stats') || '{}').parties >= 1)) return 'la manche ne compte pas';
        // survie : la vague 1 arrive ; les 3 vies perdues terminent la partie, la vague est enregistrée
        T.jouer('survie'); T.S().depart = 0; await wait(600);
        if (T.etat().vague !== 1 || T.etat().vies !== 3) return 'la survie ne lance pas la vague 1';
        const attendre = async (f, ms) => { for (let i = 0; i < ms / 100 && !f(); i++) await wait(100); return f(); };
        for (let k = 0; k < 3; k++) {
          if (!await attendre(() => !T.joueur().mort, 15000)) return "le tank ne revient pas après sa destruction";
          T.joueur().inv = 0; T.joueur().effets = {}; T.detruire(T.joueur());
        }
        if (!await attendre(() => T.etat().fin, 15000)) return 'la survie ne finit pas après 3 vies';
        if (!(JSON.parse(localStorage.getItem('tankarena.survie') || '{}').vague >= 1)) return "la survie n'est pas enregistrée";
        return 'ok';
      });
      if (r !== 'ok') errs.push('Tank Arena : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-tank-arena.png` });
    }
    if (url === 'bannis/index.html') {
      // Les Bannis : une nuit commence (3 recrues), la vague 1 se joue jusqu'au bout, le butin s'ouvre, la nuit sauvegardée se recharge, la fin de nuit s'enregistre
      const r = await p.evaluate(async () => {
        const B = window.Bannis, wait = ms => new Promise(r => setTimeout(r, ms));
        B.J.nouvelleNuit(); const G = B.G; if (G.ecran !== 'recrutement' || G.recrues.length !== 3) return 'pas de recrutement';
        G.run.heros = G.recrues.slice(0, 3); B.R.placerParDefaut(G.run); B.R.preparerVague(G.run); B.J.allerPlacement();
        if (!B.R.charger(localStorage.getItem('bannis.run'))) return "la nuit n'est pas sauvegardée";
        B.J.lancerCombat(); G.vitesse = 2;
        for (let i = 0; i < 400 && G.ecran === 'combat'; i++){ B.R.etape(G.C, 0.1); await wait(10); }
        for (let i = 0; i < 40 && G.ecran === 'combat'; i++) await wait(100);
        if (G.ecran !== 'butin') return 'la vague 1 ne se termine pas par le butin (' + G.ecran + ')';
        const run = G.run; if (!run.faces || run.faces.slots.length !== 3 || !run.faces.action || !B.R.arbreCharger(null).niv) return 'pas de dés à symboles';
        B.R.graverSymbole(run, {t: 'slot', f: 'barde'}, 1, 2); if (run.faces.slots[1][2] !== 'barde') return 'la face ne se grave pas';
        if (B.R.appliquerEvenement(run, 'recrue').h === undefined || run.heros.length !== 4) return "l'événement recrue n'ajoute pas de héros";
        if (B.R.genererObjet(2, true, run).rar < 1) return 'le coffre ne donne pas un objet rare';
        const ar = B.R.arbreDefaut(); ar.niv.classes = 1; if (B.R.graverArbre(ar, 'classes', 'barde', 0, 0) !== true || B.R.facesDeDepart(ar).slots[0][0] !== 'barde' || B.R.graverArbre(ar, 'classes', 'barde', 1, 0)) return "la gravure de l'arbre ne se pose pas ou ne se compte pas";
        if (!B.R.acheter(ar, 50, 'classes') || ar.niv.classes !== 2 || B.R.acheter(ar, 1, 'classes')) return "l'arbre des dés ne vend pas ses paliers";
        run.or = 500; B.R.debutLancers(run); const ln = B.R.lancerAction(run, 'prep', null, 'recrue'); if (!ln || ln.k !== 'recrue' || run.or >= 500 || run.prix <= B.R.PRIX_BASE) return 'le dé d\'action ne se lance pas ou ne coûte rien';
        if (!B.R.lancerAction(run, 'prep', null, 'objet') || !B.R.lancerAction(run, 'prep', null, 'soin') || B.R.peutLancer(run, 'prep')) return 'les lancers de la vague ne se comptent pas';
        B.J.finDeNuit(false); await wait(100);
        if (G.ecran !== 'fin' || !(JSON.parse(localStorage.getItem('bannis.stats') || '{}').nuits >= 1)) return "la fin de nuit ne s'enregistre pas";
        return 'ok';
      });
      if (r !== 'ok') errs.push('Les Bannis : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-bannis.png` });
    }
    if (url === 'bastion/index.html') {
      // Bastion : BAC A SABLE ; un cercle du village ouvre l'anneau, une maison se paie ; le château ouvre son anneau ; le robot tient la première vague ;
      // l'écran des niveaux et le tuto du niveau 1 ; le LABO s'ouvre
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        for (let i = 0; i < 100 && !(window.Bastion && Bastion.S); i++) await wait(100);
        if (!window.Bastion || !Bastion.S) return 'pas de partie (images ?)';
        document.getElementById('bLaboMenu').click(); const S = Bastion.S;
        Bastion.toucher(S.sites[8].x, S.sites[8].y - .5); if (document.getElementById('anneau').hidden) return 'pas d\'anneau sur un emplacement';
        await wait(450); const b0 = S.res.bois; const m = document.querySelector('#anneau [data-k="maison"]'); if (!m) return 'pas de maison dans l\'anneau'; m.click();
        if (!S.sites[8].b || S.res.bois !== b0 - S.P.maison.bois) return 'la maison ne se construit pas';
        Bastion.toucher(S.c ? 5.5 : 5.5, 9.3); if (!Bastion.anneau || Bastion.anneau.cible !== 'chateau') return 'le château n\'ouvre pas son anneau';
        Bastion.toucher(1, 1);
        Bastion.robot = true; Bastion.avance(60); Bastion.robot = false;
        if (S.vague < 1 || S.pv <= 0) return 'la première vague ne vient pas ou le château tombe';
        document.getElementById('bLabo').click(); if (document.getElementById('labo').hidden || !document.querySelectorAll('#reglages input').length) return 'pas de LABO';
        document.getElementById('bFermer').click();
        Bastion.ouvrirNiveaux(); if (document.getElementById('niveaux').hidden || document.querySelectorAll('#carteNiv .noeud').length !== 6) return 'pas d\'écran des niveaux';
        document.getElementById('bJouerNiv').click(); if (!Bastion.tuto || document.getElementById('tuto').hidden) return 'pas de tuto au niveau 1';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Bastion : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-bastion.png` });
    }
    if (url === 'terres-franches/index.html') {
      // Terres franches : toucher la forêt rapporte du bois ; accueillir un villageois, lui donner un métier ; CONSTRUIRE propose un terrain, BATIR ICI lance le chantier et la rue suit ;
      // puis le prestige (Charte, Lois, nouvelle colonie, visite de la vallée)
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        for (let i = 0; i < 100 && !(window.Terres && Terres.S); i++) await wait(100);
        if (!window.Terres || !Terres.S) return 'pas de partie (images ?)';
        const S = Terres.S, R = TerresRegles;
        if (Terres.toucherCase(2, 3) !== 'bois' || S.res.bois < 1) return 'toucher la forêt ne rapporte rien';
        S.res.baies = 500; S.res.bois = 500;
        document.querySelector('[data-onglet=villageois]').click(); await wait(50);
        document.querySelector('[data-act=recruter]').click(); if (S.pop !== 1) return 'personne ne vient';
        document.querySelector('[data-m=bucheron][data-d="1"]').click(); if (S.jobs.bucheron !== 1) return 'pas de bûcheron';
        document.querySelector('[data-onglet=construire]').click(); await wait(50);
        document.querySelector('.carte[data-b=cabane]').click(); if (!Terres.PL || !Terres.PL.lot) return 'pas de terrain proposé';
        document.getElementById('bPoser').click(); if (!S.chantiers.length || !Object.keys(S.lots).length) return 'le chantier ne démarre pas';
        Terres.avance(30); if (S.bat.cabane !== 1 || R.logement(S) !== 4) return 'la cabane ne se termine pas';
        if (!TerresCarte.routes(S).traces.length) return 'pas de rue';
        // le prestige : la Charte rapporte des points, une Loi se prend, la nouvelle colonie est fondée, la vallée se visite
        S.loi = true; TerresEcran.fin(); if (document.getElementById('fin').hidden || Terres.lois().points !== 3) return 'la Charte ne rapporte pas ses points';
        document.getElementById('bFinLois').click(); if (document.getElementById('loisEcran').hidden) return 'pas d\'arbre des Lois';
        const L = Terres.lois(); if (TerresRegles.prendreLoi(L, 'glanage')) return 'GLANAGE ne se prend pas'; Terres.sauverLois(L);
        if (Terres.fonder('Anse-Dorée') || Terres.S.ere !== 2 || Terres.S.lois[0] !== 'glanage' || !Terres.valleeGardee()) return 'la nouvelle colonie n\'est pas fondée';
        if (TerresCarte.n !== 2 || TerresCarte.W !== 32 || !TerresCarte.MER) return 'la nouvelle colonie n\'est pas sur la côte';
        if (!Terres.visiter() || !Terres.visite || Terres.S.ere !== 1 || TerresCarte.W !== 24) return 'la vallée ne se visite pas';
        Terres.revenir(); if (TerresCarte.W !== 32) return 'le retour de visite ne remet pas la côte';
        Terres.S.loi = true; Terres.recompenser(); if (Terres.fonder('Bois-Ancien') || Terres.S.ere !== 3 || TerresCarte.W !== 40 || !Terres.valleeGardee(2)) return 'la forêt (ère 3) n\'est pas fondée';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Terres franches : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-terres.png` });
    }
    if (url === 'dragon-simulator/index.html') {
      // Dragon Simulator : titre, nid, ENVOLER !, un toucher = un coup d'ailes, puis le sol : bilan, pièces au nid, vol compté
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        for (let i = 0; i < 200 && !(window.DragonSim && DragonSim.mode === 'titre'); i++) await wait(100);
        if (!window.DragonSim || DragonSim.mode !== 'titre') return 'pas d\'écran titre (modèles 3D ?)';
        document.getElementById('bJouer').click(); if (DragonSim.mode !== 'nid' || document.getElementById('eNid').hidden) return 'pas de nid';
        document.getElementById('bEnvol').click(); if (DragonSim.mode !== 'jeu') return 'ENVOLER ! ne lance pas le vol';
        await wait(800); const q = DragonSim.partie, e0 = q.energie, j = document.getElementById('jeu'), b = j.getBoundingClientRect();
        j.dispatchEvent(new PointerEvent('pointerdown', { clientX: b.left + b.width / 3, clientY: b.top + b.height / 2, bubbles: true, cancelable: true }));
        await wait(200); if (!(q.energie < e0 - 2)) return 'le toucher ne fait pas battre des ailes';
        q.d.y = DS_SOL - 9; q.d.vy = 3; await wait(2500);
        if (DragonSim.mode !== 'fin' || document.getElementById('eBilan').hidden) return 'pas de bilan à l\'atterrissage';
        const s = JSON.parse(localStorage.getItem('dragonsim.sauvegarde') || '{}');
        if (!s.total || s.total.parties !== 1) return 'le vol n\'est pas sauvegardé';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Dragon Simulator : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-dragon.png` });
    }
    if (url === 'romet/index.html') {
      // Romet : JOUER, un vrai toucher lâche une pièce ; la fin de partie montre le butin ; la ruche s'ouvre quand la foire est finie
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        for (let i = 0; i < 60 && !(window.Romet && Romet.partie); i++) await wait(100);
        if (!window.Romet || !Romet.partie) return 'pas de partie';
        document.getElementById('bJouer').click(); const n = Romet.partie.lachers, e = document.getElementById('ecran'), b = e.getBoundingClientRect();
        e.dispatchEvent(new PointerEvent('pointerdown', { clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, bubbles: true }));
        e.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
        if (Romet.partie.lachers !== n + 1) return 'le toucher ne lâche pas de pièce';
        // fin forcée : bourse vide et calme ; une pièce que le poussoir fait tomber remet le calme à 0 (et rend des pièces), on recommence (au plus 4 s)
        await wait(1500); const p = Romet.partie;
        for (let i = 0; i < 40 && Romet.menu !== 'eFin'; i++) { p.bourse = 0; p.pluie = 0; if (!p.fini) p.calme = Math.max(p.calme, 5); await wait(100); }
        if (Romet.menu !== 'eFin') return "pas d'écran de fin de partie";
        Romet.prog.foire.t = [true, true, true, true, true, true]; Romet.ouvrir(Romet.MACHINES[1]); await wait(300);
        if (Romet.machine.id !== 'ruche' || !Romet.partie) return 'la ruche ne s\'ouvre pas';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Romet : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-romet.png` });
    }
    if (url === 'duche/index.html') {
      // Duché : une partie libre, une attaque jouée jusqu'au bout, un tour des rivaux, un événement répondu, abdiquer → écran de fin ; le Duché du jour se charge
      const r = await p.evaluate(async () => {
        const U = Duche, wait = ms => new Promise(r => setTimeout(r, ms));
        U.libre('normal'); const e = U.etat(); if (!e || e.tour !== 1) return 'pas de partie libre';
        const c = e.terres.findIndex((t, i) => t.prop !== 0 && !ducPeutAttaquer(e, 0, i));
        if (c < 0) return 'aucune terre à attaquer';
        U.choisir(c); U.attaquer(c, 1); if (U.ecran() !== 'combat') return 'pas de scène de combat';
        await wait(300); U.finCombat(); if (U.ecran() !== 'carte') return 'le combat ne rend pas la carte';
        for (let n = 0; n < 4; n++) { U.finTour(); U.passerRivaux(); if (U.etat().evt) { const ch = ducChoix(U.etat()).find(x => x.ok); U.repondre(ch.k); } }
        if (U.etat().tour !== 5) return 'les tours n\'avancent pas (' + U.etat().tour + ')';
        if (!localStorage.getItem('duche.run')) return 'partie pas sauvegardée';
        document.getElementById('bAbandon').click(); document.getElementById('bAbandon').click();
        await wait(100); if (document.getElementById('eFin').hidden) return "pas d'écran de fin";
        U.jour(); if (!U.etat() || U.etat().mode !== 'jour' || U.etat().niveau !== 'normal') return 'pas de Duché du jour';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Duché : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-duche.png` });
    }
    if (url === 'bannieres/index.html') {
      // Bannières : le titre (après le chargement des personnages), une partie facile, une armée qui bouge, une maison, un tour des rivaux, la sauvegarde
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        for (let n = 0; n < 60 && Bannieres.ecran !== 'titre'; n++) await wait(500);
        if (Bannieres.ecran !== 'titre') return "pas d'écran titre (" + Bannieres.ecran + ')';
        localStorage.setItem('bannieres.tuto', 'true'); Bannieres.nouvelle('facile', 3, 42);
        const e = Bannieres.etat; if (!e || e.tour !== 1 || Bannieres.ecran !== 'carte') return 'pas de partie';
        const a = banArmeesDe(e, 0)[1], j = [...banAtteignables(e, a).keys()].find(k => !banEnnemiSur(e, 0, k) && !banArmeeSur(e, k));
        await Bannieres.deplacer(a.id, j); if (a.terre !== j || a.pts) return "l'armée n'a pas bougé";
        const i = e.terres.findIndex(t => t.prop === 0 && !t.bat); Bannieres.construire(i, 'maison'); if (e.terres[i].bat !== 'maison') return 'pas de maison';
        await Bannieres.finTour(); if (Bannieres.etat.tour !== 2 || Bannieres.occupe) return "le tour n'avance pas";
        if (!JSON.parse(localStorage.getItem('bannieres.run') || 'null')) return 'partie pas sauvegardée';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Bannières : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-bannieres.png` });
    }
    if (url === 'boutique/index.html') {
      // La Boutique de cartes : le titre (après le chargement des modèles), une nouvelle partie, une commande, les écrans du lundi, un booster ouvert, la sauvegarde
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        for (let n = 0; n < 60 && Boutique.ecran !== 'titre'; n++) await wait(500);
        if (Boutique.ecran !== 'titre') return "pas d'écran titre (" + Boutique.ecran + ')';
        Boutique.nouvelle(); const e = Boutique.etat;
        if (Boutique.ecran !== 'jeu' || e.semaine !== 1 || e.phase !== 'lundi') return 'pas de partie';
        if (!bouCommander(e, 'booster:1', 6).ok || e.commandes.length !== 1) return 'commande refusée';
        for (const x of ['grossiste', 'rayons', 'vitrines', 'boosters', 'classeur', 'tournoi']) { Boutique.lundi.ouvrir(x); if (!document.getElementById('pCorps').children.length) return 'écran ' + x + ' vide'; Boutique.lundi.fermer(); }
        const ids = bouOuvrir(e, 'booster:1'); if (!ids || ids.length !== 5) return 'booster pas ouvert';
        localStorage.removeItem('boutique.run'); Boutique.etat = e; Boutique.lundi.ouvrir('vitrines'); await wait(500); document.querySelector('[data-act=remplir]').click(); Boutique.lundi.fermer();
        if (!JSON.parse(localStorage.getItem('boutique.run') || 'null')) return 'partie pas sauvegardée';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Boutique : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-boutique.png` });
    }
    if (url === 'mineur-de-l-espace/index.html') {
      // Mineur de l'espace : écran titre, décollage, une roche cassée par les tourelles, retour au quai et vente ;
      // puis une vague alien jouée en direct (fin de partie préparée) et la sauvegarde
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms));
        for (let n = 0; n < 40 && !(window.Mineur && Mineur.partie); n++) await wait(250);
        const P = Mineur.partie; if (!P || !P.ecranTitre) return "pas d'écran titre";
        P.ecranTitre.querySelector('[data-t]').click(); if (P.ecranTitre || P.pauseVue) return 'le titre ne se ferme pas';
        P.decoller(); if (P.quai) return 'pas de décollage';
        const n0 = P.asts.length; P.nouvelleRoche({ taille: 1, pv: 1, minerai: 'or' }, P.ship.x, P.ship.y - 60); for (let n = 0; n < 50; n++) P.pas(0.05);
        if (P.asts.length > n0 && P.drops.length === 0 && P.soute.length === 0) return 'les tourelles ne cassent pas la roche';
        P.soute.push('fer'); const cr = Mineur.etat.cr; P.accoster(); if (!P.quai || Mineur.etat.cr <= cr) return 'pas de vente au quai';
        const e = Mineur.etat; e.recherche = { centre: true, transfert: true }; e.station = { central: true, hangar: true, quai: true }; e.bases = { lune: true, mars: true };
        e.flottes.terre = [{ type: 'garde' }, { type: 'escorte' }]; e.aliens = { debut: 1, vague: 0, prochaine: e.temps, alerte: { planete: 'terre', a: e.temps + 0.5, vague: 1 }, finale: false, finaleApres: null };
        // la simulation est avancée à la main (pas de 50 ms), sans dépendre de la vitesse d'affichage du navigateur
        for (let n = 0; n < 40 && !P.bat; n++) P.pas(0.05); if (!P.bat) return "la vague n'arrive pas";
        for (let n = 0; n < 4000 && !e.journal.length; n++) P.pas(0.05);
        if (!e.journal.length) return 'la vague ne finit pas';
        if (!JSON.parse(localStorage.getItem('mineur-de-l-espace') || 'null')) return 'partie pas sauvegardée';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Mineur de l\'espace : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-mineur.png` });
    }
    if (url === 'the-des-jarls/index.html') {
      // Le Thé des Jarls : un duel contre un dieu joué jusqu'au bout (batailles accélérées), partie sauvegardée puis effacée, écran de fin ; le duel à deux démarre
      const r = await p.evaluate(async () => {
        const J = Jarls, wait = ms => new Promise(r => setTimeout(r, ms)), E = () => J.etat();
        J.duel({ dieu: 'loki', niveau: 2, graine: 7 });
        if (!localStorage.getItem('jarls.run')) return 'partie pas sauvegardée';
        // chaque effet de la bataille se dessine (21/10 : le portrait de Thor manquait et cassait tout le dessin, HUD et dés compris)
        const t0 = performance.now() / 1000;
        for (const nom of ['dieu', 'foudre', 'soin', 'fleches', 'haches', 'mains', 'hiver']) for (const id of ['thor', 'idunn', 'loki']) {
          J.vue().anim = { t0: t0 - 1, fin: t0 + 5, ph: [{ nom, id, qui: 0, att: [2, 2], def: [1, 1], t: 0, d: 2, coup: 9, txt: 'ESSAI' }] };
          try { dessiner(t0); } catch (e) { J.vue().anim = null; return `dessin de « ${nom} » (${id}) : ${e.message}`; }
        }
        J.vue().anim = null;
        let batailles = 0;
        for (let n = 0; n < 600 && !E().fin; n++) {
          if (J.vue().anim) { batailles++; J.accelerer(); await wait(40); continue; }
          const e = E();
          if (e.tour === 0 && e.phase === 'lancer') J.lancer(0);
          else if (e.tour === 0 && e.phase === 'faveur') J.faveur(0, e.camps[0].jetons >= 4 ? 'thor' : null, 1);
          await wait(e.tour === 0 ? 20 : 150);
        }
        if (!E().fin) return 'le duel ne finit pas (manche ' + E().manche + ')';
        if (!batailles) return 'aucune bataille montrée';
        await wait(60); J.accelerer();   // la dernière bataille est encore montrée
        await wait(1000); if (document.getElementById('eFin').hidden) return "pas d'écran de fin";
        if (localStorage.getItem('jarls.run')) return 'partie finie encore sauvegardée';
        J.duel({ duo: true, graine: 3 }); const t = E().tour; J.lancer(t);
        if (E().camps[t].lancers !== 1 || E().tour === t) return 'à deux : le lancer ne passe pas la main';
        // le duel guidé de Sigrid, étape par étape, jusqu'à la fin de la première manche
        J.lancerGuide();
        for (let n = 0; n < 200 && J.guide(); n++) {
          const k = J.guide().k, e = GUIDE_ETAPES[k], s = E();
          if (J.vue().anim) J.accelerer();
          else if (e.a === 'ok') J.guideOk();
          else if (s.tour === 0 && e.a === 'lancer') J.lancer(0);
          else if (s.tour === 0 && e.a === 'garder') [0, 1, 3].forEach(j => J.garder(0, j));
          else if (s.tour === 0 && e.a === 'finir') J.finir(0);
          else if (s.tour === 0 && e.a === 'faveur') J.faveur(0, 'thor', 1);
          await wait(e.a === 'tour' ? 200 : 60);
        }
        if (J.guide()) return 'duel guidé bloqué à l\'étape ' + (J.guide().k + 1);
        if (E().manche !== 2 || E().camps[0].pv !== 12 || E().camps[1].pv !== 11) return `duel guidé : manche ${E().manche}, PV ${E().camps.map(c => c.pv)} au lieu de 12 contre 11`;
        // la route du fjord et le défi du jour s'ouvrent
        localStorage.setItem('jarls.guide', 'true'); J.ecranCampagne();
        if (document.getElementById('eCampagne').hidden || document.querySelectorAll('#route .tav').length !== 20) return 'route du fjord absente';
        J.defiDuJour(); document.getElementById('bIntroJour').click();
        if (!E() || E().mode !== 'jour' || !localStorage.getItem('jarls.dailyTry')) return 'défi du jour pas lancé';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Le Thé des Jarls : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-jarls.png` });
    }
    if (url === 'doggy-saga/index.html') {
      // Doggy Saga : le niveau 1 joué jusqu'au bout (étoiles et album gardés), grille visible = vraie grille ; la journée du jour se lance et compte dès le départ
      const r = await p.evaluate(async () => {
        const D = DoggySaga, wait = ms => new Promise(r => setTimeout(r, ms));
        D.vite = true; D.lancer(1);
        for (let k = 0; k < 400 && !D.partie().fini; k++) {
          if (!D.occupe() && !D.etat().fin) { const m = dogCoupsPossibles(D.etat())[0]; if (m) D.jouer(m[0], m[1]); }
          await wait(40);
        }
        const P = D.partie();
        if (!P.fini) return 'le niveau 1 ne finit pas';
        if (P.desync) return `grille visible décalée ${P.desync} fois`;
        await wait(300);
        if (document.getElementById('eFin').hidden) return "pas d'écran de fin";
        if (P.e.fin === 'gagne' && !(D.progres.etoiles[1] >= 1 && D.progres.album.length)) return 'étoiles ou album pas gardés';
        D.titre(); document.getElementById('bJour').click(); document.getElementById('bPartir').click();
        if (!D.etat() || D.etat().mode !== 'jour' || Number(localStorage.getItem('doggysaga.dailyTry')) !== D.auj()) return 'journée du jour pas lancée';
        D.vite = false;
        return 'ok';
      });
      if (r !== 'ok') errs.push('Doggy Saga : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-doggy.png` });
    }
    if (url === 'capitaine-du-port/index.html') {
      // Capitaine du port : un bassin gagné par sa solution, écran de fin ; annuler revient en arrière ; le bassin du jour se charge
      const r = await p.evaluate(async () => {
        const C = Capitaine, wait = ms => new Promise(r => setTimeout(r, ms)), sol = capSolLire(CAP_NIVEAUX[5].sol);
        C.charger(5); C.jouer([sol[0]]); if (C.etat().coups !== 1) return 'le bateau ne bouge pas';
        C.annuler(); if (C.etat().coups !== 0) return "ANNULER ne revient pas en arrière";
        C.jouer(sol); if (!C.etat().gagne) return 'la solution ne gagne pas le bassin';
        await wait(2000); if (document.getElementById('eFin').hidden) return "pas d'écran de fin";
        if (CAP_PORTS[4].n) { C.charger(CAP_PORTS[4].debut); if (C.bassin().w !== 7) return 'le grand port n\'est pas en 7 × 7'; }
        C.jour(); const b = C.niveau(); if (!b || !b.plan || !(b.opt >= 12)) return 'pas de bassin du jour';
        return 'ok';
      });
      if (r !== 'ok') errs.push('Capitaine du port : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-capitaine.png` });
    }
    if (url === 'amiral/index.html') {
      // Amiral ! : le chantier naval (flotte des nouveaux navires), un coup de chaque nouveau pouvoir, la riposte, puis des parties simulées
      const r = await p.evaluate(async () => {
        const A = Amiral, S = A.S, wait = ms => new Promise(r => setTimeout(r, ms));
        A.openYard(); A.YARD.fleet = ['cruiser', 'destroyer', 'sub', 'coast']; A.newGame(); A.startBattle();
        // un tour du joueur puis la riposte ; `check` est vérifiée dès la fin de l'action, avant que l'ordinateur (flotte et coups au hasard) ne joue
        const turn = async (plan, check) => { S.busy = false; S.turn = 'player'; await A.playerAct(plan); const e = check ? check() : null; for (let k = 0; k < 150 && (S.turn !== 'player' || S.busy) && S.phase === 'play'; k++) await wait(100); return e; };
        let e = await turn({ w: 'missiles', c: 0, r: 0, h: true, cells: [[0, 0], [7, 7], [3, 4]] }, () => S.stats.shots !== 3 ? 'les missiles ne tirent pas 3 fois' : null);
        if (e) return e;
        if (S.turn !== 'player') return "l'ennemi ne rend pas la main";
        e = await turn({ w: 'sonar', c: 0, r: 5, h: true }, () => !S.enemy.sonar.some(q => q.h && q.i === 5) ? 'le sonar ne note pas la ligne' : null);
        if (e) return e;
        await turn({ w: 'projecteur', c: 4, r: 2, h: false });
        A.YARD.fleet = ['tender', 'battle', 'sub', 'torp']; A.newGame(); A.startBattle();
        const b = S.player, s = b.ships[0]; b.shots[s.r][s.c] = 2; s.hits = 1;
        e = await turn({ w: 'reparation', c: s.c, r: s.r, h: true }, () => s.hits !== 0 || b.shots[s.r][s.c] ? 'la réparation ne répare pas' : null);
        if (e) return e;
        // mines, fumée, leurre : chacun dès le premier tour d'une nouvelle partie (l'ordinateur n'a pas encore pu couler le navire) ; une mine ennemie touchée riposte
        localStorage.setItem('amiral.palmares', JSON.stringify({ victoires: 10, normal: 1, hard: 1 }));
        A.YARD.fleet = ['carrier', 'layer', 'jammer', 'launch'];
        const waterOf = bd => { const w = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (bd.grid[r][c] < 0) w.push([c, r]); return w; };
        A.newGame(); A.startBattle();
        let me = S.player, water = waterOf(me);
        e = await turn({ w: 'mines', c: water[0][0], r: water[0][1], h: true, cells: [water[0], water[9]] }, () => me.mines.length !== 2 ? 'les mines ne sont pas posées' : null);
        if (e) return e;
        A.newGame(); A.startBattle(); me = S.player;
        await turn({ w: 'fumee', c: 3, r: 3, h: true });
        if (!me.smoke || me.smoke.left !== 1) return "la fumée ne s'use pas au coup ennemi";
        A.newGame(); A.startBattle(); me = S.player; water = waterOf(me);
        const spot = water.flatMap(([c, r]) => [[c, r, true], [c, r, false]]).find(([c, r, h]) => [[c, r], h ? [c + 1, r] : [c, r + 1]].every(([x, y]) => x < 8 && y < 8 && me.grid[y][x] < 0));
        e = await turn({ w: 'leurre', c: spot[0], r: spot[1], h: spot[2] }, () => me.decoys.length !== 1 ? "le leurre n'est pas à l'eau" : null);
        if (e) return e;
        // cases d'eau ennemies libres : ni visées, ni mine, ni leurre de l'ordinateur
        const foe = S.enemy, trap = (c, r) => foe.mines.some(m => m[0] === c && m[1] === r) || foe.decoys.some(d => d.cells.some(([x, y]) => x === c && y === r));
        const free = () => waterOf(foe).filter(([c, r]) => !foe.shots[r][c] && !trap(c, r));
        const wc = free()[0]; foe.mines.push(wc.slice()); const hits0 = me.ships.reduce((a, s) => a + s.hits, 0);
        await turn({ w: 'tir', c: wc[0], r: wc[1], h: true });
        if (me.ships.reduce((a, s) => a + s.hits, 0) <= hits0 && S.phase === 'play') return "la mine ennemie ne riposte pas";
        foe.smoke = { c0: 0, r0: 0, left: 2 }; const sc = free().find(([c, r]) => c < 3 && r < 3);
        if (sc && S.phase === 'play') { e = await turn({ w: 'tir', c: sc[0], r: sc[1], h: true }, () => !foe.veil[sc[1]][sc[0]] && S.phase === 'play' ? 'le tir dans la fumée ennemie se voit' : null); if (e) return e; }
        // bataille du jour
        const d = A.todayKey(); A.newGame(d); if (!S.daily || S.diff !== 'normal' || S.player.ships[0].def.id !== A.dailyOf(d).fleet[0]) return 'la bataille du jour ne prend pas les flottes du jour';
        A.openYard(); if (S.daily) return 'le chantier ne quitte pas la bataille du jour';
        const all = ['carrier', 'cruiser', 'tender'].flatMap(a => ['battle', 'destroyer', 'layer', 'jammer'].flatMap(m => [[a, m, 'sub', 'torp'], [a, 'sub', m, 'coast'], [a, m, 'sub', 'launch']]));
        for (const f of all) for (const d of ['easy', 'normal', 'hard']) { const g = await A.simulate(f, all[(all.indexOf(f) + 3) % all.length], d); if (!g.winner) return 'partie simulée sans vainqueur : ' + f; }
        return 'ok';
      });
      if (r !== 'ok') errs.push('Amiral ! : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-amiral.png` });
    }
    if (url === 'escadrille/index.html') {
      // Escadrille ! : placement au hasard, décollage, un vrai toucher sur le ciel ennemi, puis la riposte de l'ordinateur
      const r = await p.evaluate(async () => {
        const wait = ms => new Promise(r => setTimeout(r, ms)), cv = document.getElementById('cv'), b = cv.getBoundingClientRect();
        newGame(); startBattle(); await wait(100);
        cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: b.left + (BX + 4.5 * CS) / LW * b.width, clientY: b.top + (BY + 4.5 * CS) / LH * b.height, bubbles: true, pointerType: 'touch' }));
        await wait(1000); if (!S.enemy.shots[4][4]) return 'le toucher ne largue pas de bombe en E5';
        for (let k = 0; k < 40 && !(S.turn === 'player' && !S.busy); k++) await wait(200);
        if (S.turn !== 'player' || !S.player.shots.flat().some(v => v) && !S.player.intel.flat().some(v => v) && !Object.values(S.enemy.cd).some(v => v > 0)) return "l'ordinateur ne riposte pas";
        if (S.stats.turns !== 1) return 'compte des tours faux';
        S.phase = 'hangar'; S.tab = 'familles'; await wait(300); if (!BTN.some(b => b.w === 124)) return 'le hangar ne montre pas les escadrilles';
        S.tab = 'avions'; await wait(300); if (BTN.filter(b => b.w === 61).length !== 4) return "l'onglet AVIONS ne montre pas les 4 places";
        // lot 2 : les nouveaux pouvoirs (roquettes, réparation, détection, caméra, ballons et DCA, leurres)
        S.fast = true; S.player = makeBoard(['ravito', 'patrouille', 'ballons', 'drone']); S.enemy = makeBoard(['attaque', 'brouilleur', 'jet', 'heli']); randomFleet(S.player); randomFleet(S.enemy);
        const cells = cellsOf(S.player.planes[0]).slice(0, 4);
        let r = await act('ai', { w: 'roquettes', c: 0, r: 0, cells }); if (r.hits.length !== 4) return 'roquettes : 4 touchés attendus';
        await act('player', { w: 'reparation', c: cells[0][0], r: cells[0][1] }); if (S.player.planes[0].hits) return "réparation : l'avion n'est pas remis à neuf";
        r = await act('player', { w: 'detection', c: 3, r: 5 }); if (!r.counts || r.counts.length !== 2) return 'détection : ligne et colonne attendues';
        const free = flakTargets(S.player).slice(0, 2); await act('player', { w: 'flak', c: 0, r: 0, cells: free });
        const hits0 = S.enemy.planes.reduce((a, q) => a + q.hits, 0); r = await act('ai', { w: 'tir', c: free[0][0], r: free[0][1] }); await ripostes('ai', r);
        if (S.enemy.planes.reduce((a, q) => a + q.hits, 0) !== hits0 + 2) return 'ballon crevé : la DCA doit toucher 2 fois';
        S.player.planes[1].def = PLANES.brouilleur; S.player.cd.leurres = 0; await act('player', { w: 'leurres', c: 0, r: 0 });
        r = await act('ai', { w: 'tir', c: 0, r: 0 }); if (!r.deflected) return 'leurres : le coup ennemi doit être détourné';
        S.fast = false;
        for (const [a, b] of [[['attaque', 'patrouille', 'ballons', 'drone'], ['ravito', 'brouilleur', 'jet', 'heli']], [['ravito', 'brouilleur', 'ballons', 'drone'], ['bomb', 'radar', 'jet', 'heli']]])
          for (const d of ['easy', 'normal', 'hard']) { const g = await simulate(a, b, d); if (!g.winner) return `partie simulée sans vainqueur (${d})`; }
        return 'ok';
      });
      if (r !== 'ok') errs.push('Escadrille ! : ' + r);
      if (shots) await p.screenshot({ path: `${shots}/fumee-escadrille.png` });
    }
    if (errs.length) { fail++; console.log('ÉCHEC ' + url + '\n  ' + errs.join('\n  ')); } else console.log('ok    ' + url);
    await p.close();
  }
  await browser.close(); process.exit(fail ? 1 : 0);
})();
