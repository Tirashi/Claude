// Étiquettes des jeux (règle de l'utilisateur du 22/11, maquette maquettes/etiquettes-jeux.html, direction C « photo brillante ») :
// joue un peu chaque jeu dans Chromium, capture une scène et en tire <dossier>/etiquette.jpg (cartouche, en largeur)
// et <dossier>/jaquette.jpg (boîte du volet, en hauteur). Le titre n'est pas dans l'image : l'accueil le pose par-dessus.
// Lancer un serveur à la racine (python3 -m http.server 8765) — ou BASE=file:///<racine>/ pour lire les fichiers sans serveur —, puis : node outils/etiquettes.js [dossier…] [--brut <rép>]
//   --brut <rép> : enregistre seulement la capture plein écran de chaque jeu (pour choisir les cadrages).
// Chaque jeu : a = actions (["clic", texte] · ["xy", [x, y]] · ["touche", touche] · ["tenir", [touche, ms]] · ["texte", lettres] · ["js", code] · ["attente", ms]), vue = [largeur, hauteur]
// (390 × 760 par défaut), net = agrandir sans lisser (pixel art), e et j = cadres [x, y, largeur, hauteur] en pixels CSS de la vue pour l'étiquette et la jaquette.
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs');
const RACINE = path.join(__dirname, '..');
const E = [300, 210], J = [220, 290];   // tailles des images (étiquette, jaquette)
const JEUX = {
  racines: {a: [["js", "localStorage.clear();const F=Racines.ferme,t=Date.now(),C=['tomate','mais','citrouille','fraise'],L=['mauve','soleil','pomme','cloche'];Racines.S.nightMode='jour';for(let y=8;y<=9;y++)for(let x=5;x<=8;x++){F.sol[y][x]=1;F.wet[y][x]=t+9e6;const k=C[x-5];F.cul[y][x]={k,g:F.CU[k].dur*.8,t};}for(let x=5;x<=8;x++){F.sol[10][x]=1;F.wet[10][x]=t+9e6;F.cul[10][x]={f:L[x-5],g:Racines.SPDEF[L[x-5]].dur*1.2,t,b:t,nx:t+9e7};}F.P.x=7*32+16;F.P.y=11*32+26;F.P.face=3;document.getElementById('bulle').classList.remove('on');document.getElementById('toast').classList.add('hide')"], ["attente", 2500]], net: true, e: [0, 40, 390, 273], j: [20, 110, 270, 356]},
  'allees-et-venues': {a: [["js", "Allees.demarrer('riviere', true); Allees.demo(); for (let i = 0; i < 400 && Allees.etat().voitures.length < 2; i++) Allees.etape(.05); Allees.etat().pause = true"], ["attente", 400]], e: [0, 130, 390, 273], j: [40, 120, 310, 409]},
  alunissage: {a: [["attente", 500]], net: true, e: [190, 270, 130, 90], j: [210, 260, 90, 120]},
  amiral: {a: [["xy", [195, 454]], ["attente", 1500], ["xy", [293, 688]], ["attente", 2500]], e: [10, 120, 370, 259], j: [40, 100, 300, 395]},
  asteroids: {a: [["touche", "Space"], ["attente", 2500]], e: [0, 330, 390, 273], j: [60, 250, 270, 356]},
  bannieres: {a: [["xy", [195, 290]], ["attente", 1500], ["xy", [195, 386]], ["attente", 4000], ["js", "fermer()"], ["attente", 1200]], e: [0, 140, 390, 273], j: [40, 110, 310, 409]},
  bannis: {vue: [760, 360], a: [["attente", 800], ["js", "localStorage.setItem('bannis.tuto', '1'); localStorage.setItem('bannis.tuto2', '1'); const J = Bannis.J, G = Bannis.G, R = Bannis.R; J.nouvelleNuit(); G.tuto = null; G.run.heros = G.recrues.slice(); R.placerParDefaut(G.run); G.run.vague = 5; R.preparerVague(G.run); J.allerPlacement(); G.tuto = null; J.lancerCombat()"], ["attente", 8000]], net: true, e: [380, 42, 360, 252], j: [430, 42, 190, 250]},
  bastion: {a: [["xy", [195, 382]], ["attente", 2000], ["xy", [293, 652]], ["attente", 4000]], e: [0, 300, 390, 273], j: [60, 230, 270, 356]},
  boutique: {a: [], e: [10, 140, 370, 259], j: [60, 110, 270, 356]},
  'capitaine-du-port': {a: [["xy", [84, 362]], ["attente", 3000]], e: [0, 200, 390, 273], j: [60, 150, 270, 356]},
  'ciel-de-guerre': {a: [["xy", [195, 371]], ["attente", 6000]], e: [0, 200, 390, 273], j: [60, 150, 270, 356]},
  club: {a: [], e: [10, 150, 370, 170], j: [100, 120, 190, 250]},
  ecrase: {a: [["js", "Ecrase.lancer('hunt', 5); Ecrase.jouer(); Ecrase.avancer(11); Ecrase.etat().hunt.list.filter(e => e.type === 'ant' || e.type === 'larva').slice(0, 2).forEach(e => Ecrase.taper(e.x, e.y)); Ecrase.avancer(.4); Ecrase.viderFx(); Ecrase.avancer(.05)"], ["attente", 300]], e: [0, 170, 390, 273], j: [60, 150, 270, 356]},
  'bonhommes-de-neige': {a: [["js", "for (const [x, y, z] of [[.47, 60, 40], [.78, 40, 27]]) { const b = Neige.creer(Neige.M, innerWidth * x, y); Neige.assembler(Neige.M, b, Neige.creer(Neige.M, innerWidth * x, z)); } Neige.creer(Neige.M, innerWidth * .16, 30)"], ["attente", 2500]], e: [0, 325, 390, 273], j: [50, 290, 270, 356]},
  demineur: {a: [["js", "Demineur.nouvelleGrille({taille: 'moyen'}); Demineur.taper(9 * 12 + 6); const {F} = Demineur.etat(); F.cases.forEach((c, i) => { const y = (i / 12) | 0; if (!c.m && !c.n && y > 4 && y < 15) Demineur.taper(i); }); const ouv = i => F.cases[i] && F.cases[i].o; F.cases.forEach((c, i) => { const x = i % 12; if (c.m && [-13, -12, -11, -1, 1, 11, 12, 13].some(d => Math.abs((i + d) % 12 - x) <= 1 && ouv(i + d))) Demineur.marquer(i); })"], ["attente", 800]], e: [0, 200, 390, 273], j: [60, 150, 270, 356]},
  'doggy-saga': {a: [["clic", "Jouer"], ["attente", 1500], ["clic", "C'est parti"], ["attente", 2000]], e: [10, 230, 370, 259], j: [40, 210, 300, 395]},
  'dragon-simulator': {a: [], e: [0, 30, 390, 273], j: [60, 10, 270, 356]},
  flotte: {a: [["js", "(() => { const J = Flotte.Jeu, E = J.etat(); E.credits += 5000; J.app.setLot('10'); J.app.acheter('m'); J.app.acheter('t'); J.app.setCineSuivi(true); J.entrerCinema(); })()"], ["attente", 4500]], e: [0, 200, 390, 273], j: [60, 150, 270, 356]},
  duche: {a: [["clic", "PARTIE LIBRE"], ["attente", 1200], ["clic", "FACILE"], ["attente", 3000]], e: [0, 200, 390, 273], j: [60, 150, 270, 356]},
  empilage: {a: [["xy", [195, 549]], ["attente", 1200]].concat(Array(14).fill([["js", "cur.o = 0; placeCur(); lacher()"], ["attente", 250]]).flat(), [["attente", 1200]]), e: [0, 225, 390, 273], j: [0, 125, 390, 513]},
  escadrille: {a: [["xy", [195, 496]], ["attente", 1500]], e: [10, 120, 370, 259], j: [40, 100, 300, 395]},
  injagility: {a: [], e: [100, 215, 190, 133], j: [130, 200, 130, 170]},
  temples: {a: [["clic", "NOUVELLE PARTIE"], ["attente", 800], ["js", "Temples.entrer('B', 'S')"], ["attente", 2600]], net: true, e: [10, 62, 370, 259], j: [60, 60, 250, 329]},
  lanterne: {a: [["clic", "Nouvelle partie"], ["attente", 1500], ["clic", "Commencer"], ["attente", 4000]], e: [0, 200, 390, 273], j: [60, 150, 270, 356]},
  lignee: {a: [["clic", "FACILE"], ["attente", 1500]], e: [10, 90, 370, 259], j: [40, 80, 310, 409]},
  'lune-rover': {a: [], e: [40, 320, 310, 217], j: [70, 290, 250, 330]},
  magasinier: {a: [["xy", [195, 365]], ["attente", 1500], ["xy", [89, 357]], ["attente", 3500]], e: [0, 200, 390, 273], j: [60, 150, 270, 356]},
  'mineur-de-l-espace': {vue: [760, 390], a: [["xy", [208, 222]], ["attente", 3000], ["tenir", ["ArrowUp", 2500]]], net: true, e: [0, 220, 320, 170], j: [50, 190, 160, 200]},
  'mot-d-or': {a: [["touche", "Escape"], ["js", "document.querySelectorAll('.modal,.aide,.overlay,dialog').forEach(e=>e.remove())"], ["texte", "POMME"], ["touche", "Enter"], ["attente", 1800], ["texte", "TABLE"], ["touche", "Enter"], ["attente", 1800]], e: [20, 40, 350, 245], j: [40, 30, 310, 409]},
  nebula: {a: [], e: [0, 240, 390, 273], j: [60, 200, 270, 356]},
  nurikabe: {a: [["js", "document.getElementById('b-ok').click()"], ["js", "Nurikabe.nouvelle({n: 7, idx: 3}); const F = Nurikabe.etat(); for (let i = 0; i < F.S.length; i++) if (!F.clues[i] && i % 4 !== 1){ Nurikabe.taper(i); if (F.sol[i] !== 1) Nurikabe.taper(i); }"], ["attente", 900]], e: [20, 135, 350, 245], j: [14, 55, 362, 477]},
  'code-secret': {a: [["js", "document.getElementById('b-ok').click()"], ["js", "CodeSecret.nouvelle({niv: 'N', secret: [0, 1, 2, 3]}); [[0, 0, 2, 5], [1, 0, 2, 3], [3, 1, 2, 4]].forEach(g => { g.forEach(v => CodeSecret.poser(v)); CodeSecret.valider(); }); [0, 1, 2].forEach(v => CodeSecret.poser(v));"], ["attente", 500]], e: [14, 62, 362, 253], j: [14, 62, 362, 477]},
  musique: {a: [["js", "const R = Array.from({length: 11}, () => Array(32).fill(0)); const m = (r, s, l) => { R[r][s] = l; }; m(2,0,2); m(1,2,1); m(0,3,2); m(2,5,1); m(3,6,2); m(4,4,2); m(5,0,3); m(1,5,1); m(7,0,3); m(7,4,3); m(6,3,1); m(6,7,1); [0,4,6].forEach(s => m(10,s,1)); [2,6].forEach(s => m(9,s,1)); [0,1,3,4,5,7].forEach(s => m(8,s,1)); localStorage.setItem('musique.v1', JSON.stringify({cur: 0, songs: [{v: 1, bpm: 104, amb: 'Joyeux', pages: 1, rangs: R}, null, null]})); location.reload()"], ["attente", 1200], ["js", "document.querySelectorAll('.lab').forEach(e => e.style.visibility = 'hidden')"]], e: [14, 112, 362, 255], j: [52, 100, 338, 445]},
  odyssee: {a: [["clic", "JOUER"], ["attente", 3000]], e: [0, 150, 390, 273], j: [60, 120, 270, 356]},
  orbite: {a: [], e: [40, 150, 310, 217], j: [70, 100, 250, 330]},
  picross: {a: [["js", "(async () => { const s = await (await fetch('jeu.js')).text(), i = s.indexOf('const PAL = ') + 12, PAL = eval('(' + s.slice(i, s.indexOf('};', i) + 1) + ')'); const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#e8f0d8;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:14px;align-content:start'; PUZZLES.filter(q => !q.legend).slice(0, 24).forEach(q => { const c = document.createElement('canvas'), H = q.art.length, W = q.art[0].length; c.width = W; c.height = H; const x = c.getContext('2d'); q.art.forEach((l, r) => [...l].forEach((ch, k) => { if (PAL[ch]){ x.fillStyle = PAL[ch]; x.fillRect(k, r, 1, 1); } })); c.style.cssText = 'width:100%;image-rendering:pixelated;background:#fff;border:3px solid #1a2a1a;border-radius:6px;padding:4px'; d.append(c); }); document.body.append(d); })()"], ["attente", 800]], net: true, e: [0, 0, 390, 273], j: [0, 0, 390, 513]},
  politique: {a: [["xy", [89, 421]], ["attente", 2000], ["xy", [195, 150]], ["attente", 2000], ["xy", [195, 240]], ["attente", 3000]], e: [0, 170, 390, 273], j: [60, 150, 270, 356]},
 taverne: {vue: [900, 640], a: [["attente", 8000], ["js", "window.fige = 1; localStorage.clear(); document.querySelector('#b-suite').click(); document.querySelector('#b-creer').click(); const J = Taverne.J; J.or = 900; J.jour = 2; J.pose('deco', 12, 7, 0); J.ouvrir()"], ["attente", 700], ["js", "const J = Taverne.J, S = J.places(); J.prochain = 1e6; ['b3', 'b2', 'b0'].forEach((k, i) => { const s = S.find(s => s.cle === k); J.clients.push({id: J.n++, qui: [.6, .3, .1][i], x: s.x, z: s.z, y: s.h, dir: s.dir, etat: 'attend', s, veut: i % 2 ? 'soupe' : 'biere', pat: 1, dur: 9999, lit: null, p: [], coups: 0, tete: 0, fete: 0, sonne: 0, glisse: 0}); }); J.qui(0).mains = [{t: 'chope', f: .92, c: 0}]; Object.assign(Taverne.E.P, {x: 8.7, z: 2.3}); Taverne.E.essai.regarde(6.9, 1.15, 4.6); const st = document.createElement('style'); st.textContent = '#hsoir,#mire,#quoi,#dit,#conseil,#msg{display:none!important}'; document.head.append(st)"], ["attente", 4000]], e: [150, 60, 750, 525], j: [190, 60, 440, 580]},
  'atelier-noel': {vue: [1200, 800], a: [["attente", 6000], ["js", "window.ESSAI = 1; Atelier.jouer('hotte', true); const s = Atelier.S[0]; Atelier.regarder(s.X0 + .3, s.Z0 + 3.9, .06, -.13); document.getElementById('hud').style.visibility = 'hidden'"], ["attente", 5000]], e: [170, 140, 860, 602], j: [330, 60, 540, 712]},
  orbital: {vue: [1200, 800], a: [["attente", 45000], ["js", "document.getElementById('tuusine').click()"], ["attente", 1500],
    ["js", "(() => { const b = document.querySelector('#mbox .acts button'); if (b) b.click(); const F = AH_FZ, S = F.S, s = S.b.find(b => b.k === 'site'); for (let k = 0; k < 3; k++) { const n = F.ETAPES[S.site.stage].need || {}; for (const r in n) S.site.have[r] = n[r]; F.ascPhaseFinie(); } S.paused = true; const c = F.R3.cam; c.tx = s.x + 11.5; c.tz = s.y + 13; c.dist = 58; const st = document.createElement('style'); st.textContent = 'body > *:not(#scene){display:none!important}'; document.head.appendChild(st); })()"],
    ["attente", 6000]], e: [250, 120, 700, 490], j: [380, 60, 440, 580]},
  'strategie-ciel': {a: [["attente", 6000], ["js", "localStorage.setItem('strategieciel.tuto', '1'); const J = StrategieCiel; J.jouer(false); const G = J.PLANETES[0], pv = J.U().find(u => u.type === 'pv'); pv.pos.set(G.x + 260, pv.pos.y, G.z + 520); pv.ordre = {k: 'rien'}; J.U().filter(u => u.type === 'chasseur' || u.type === 'destroyer').forEach((u, i) => { u.pos.set(G.x + 420 + i * 40, u.pos.y, G.z + 300 + i * 25); u.ordre = {k: 'rien'}; }); J.CA.c.set(G.x + 260, 0, G.z + 400); J.CA.dist = 2300; J.CA.yaw = -.4; J.CA.tilt = -10; for (let i = 0; i < 6; i++) J.produire('chasseur'); document.getElementById('hud').style.visibility = 'hidden'"], ["attente", 5000]], e: [0, 240, 390, 273], j: [30, 110, 320, 420]},
  'pont-stellaire': {a: [["xy", [195, 410]], ["attente", 1500]], e: [0, 200, 390, 273], j: [60, 150, 270, 356]},
  queens: {a: [["clic", "7×7"], ["attente", 800]], e: [20, 280, 350, 245], j: [40, 230, 310, 409]},
  resistance: {a: [], e: [0, 60, 390, 273], j: [60, 40, 270, 356]},
  romet: {a: [["clic", "JOUER"], ["attente", 3000]], e: [0, 180, 390, 273], j: [60, 130, 270, 356]},
  snake: {a: [["clic", "JOUER"], ["attente", 700]], e: [0, 200, 390, 273], j: [60, 150, 270, 356]},
  solitaire: {a: [["attente", 800]], e: [0, 40, 390, 273], j: [60, 20, 270, 356]},
  sudoku: {a: [["xy", [195, 340]], ["attente", 1500]], e: [0, 200, 390, 273], j: [60, 150, 270, 356]},
  'tank-arena': {a: [["js", "document.getElementById('bJouer').click()"], ["attente", 3500]], e: [0, 120, 390, 273], j: [60, 100, 270, 356]},
  'terres-franches': {a: [["attente", 1500]], e: [60, 250, 280, 196], j: [90, 220, 220, 290]},
  tetris: {a: [["clic", "JOUER"], ["touche", "Enter"], ["pluie", 14]], e: [20, 70, 210, 147], j: [20, 60, 210, 277]},
  'the-des-jarls': {a: [["clic", "DUEL LIBRE"], ["attente", 1500], ["xy", [110, 255]], ["attente", 800], ["xy", [293, 730]], ["attente", 3500]], e: [0, 170, 390, 273], j: [60, 120, 270, 356]},
  'touche-coule': {a: [], e: [20, 165, 350, 140], j: [120, 160, 150, 145]},
  yams: {a: [["clic", "NOUVELLE PARTIE"], ["attente", 2500]], e: [20, 320, 350, 245], j: [60, 200, 270, 356]},
};
async function joue(p, a){
  for (const [t, v] of a){
    if (t === "clic") await p.getByText(v).first().click({timeout: 2000}).catch(() => console.log("  pas trouvé :", v));
    else if (t === "xy") await p.mouse.click(v[0], v[1]);
    else if (t === "touche") await p.keyboard.press(v);
    else if (t === "tenir"){ await p.keyboard.down(v[0]); await p.waitForTimeout(v[1]); await p.keyboard.up(v[0]); }
    else if (t === "texte") await p.keyboard.type(v, {delay: 60});
    else if (t === "js") await p.evaluate(v).catch(e => console.log("  js :", e.message.slice(0, 60)));
    else if (t === "attente") await p.waitForTimeout(v);
    else if (t === "pluie") for (let i = 0; i < v; i++){   // Tetris : quelques pièces posées
      for (let k = 0; k < (i * 3) % 5; k++) await p.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
      await p.keyboard.press(i % 3 ? "ArrowUp" : "Space"); await p.waitForTimeout(300);
    }
  }
}
// recadre la capture (cadre r, en pixels CSS) aux proportions de la sortie, réduit, et renvoie un JPEG
async function decoupe(atelier, png, r, [w, h], net){
  const d = await atelier.evaluate(async ({src, r, w, h, net}) => {
    const im = new Image(); im.src = src; await im.decode();
    const k = im.width / window.__vue;   // échelle de la capture (deviceScaleFactor)
    let [x, y, cw, ch] = r; const f = w / h;
    if (cw / ch > f){ const n = ch * f; x += (cw - n) / 2; cw = n; } else { const n = cw / f; y += (ch - n) / 2; ch = n; }
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); g.imageSmoothingEnabled = !net; g.imageSmoothingQuality = "high";
    g.drawImage(im, x * k, y * k, cw * k, ch * k, 0, 0, w, h);
    return c.toDataURL("image/jpeg", .84);
  }, {src: "data:image/png;base64," + png.toString("base64"), r, w, h, net});
  return Buffer.from(d.split(",")[1], "base64");
}
(async () => {
  const args = process.argv.slice(2), bi = args.indexOf("--brut"), brut = bi >= 0 ? args.splice(bi, 2)[1] : null;
  const liste = args.length ? args : Object.keys(JEUX);
  const b = await chromium.launch({args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]});
  const atelier = await b.newPage();
  for (const n of liste){
    const c = JEUX[n]; if (!c){ console.log("inconnu :", n); continue; }
    const [vw, vh] = c.vue || [390, 760];
    const p = await b.newPage({viewport: {width: vw, height: vh}, deviceScaleFactor: 2});
    try {
      await p.goto(`${process.env.BASE || 'http://localhost:8765/'}${n}/index.html`, {timeout: 20000}); await p.waitForTimeout(2500);
      await joue(p, c.a || []);
      const png = await p.screenshot();
      if (brut){ fs.mkdirSync(brut, {recursive: true}); fs.writeFileSync(path.join(brut, n + ".png"), png); }
      else {
        await atelier.evaluate(v => { window.__vue = v; }, vw);
        fs.writeFileSync(path.join(RACINE, n, "etiquette.jpg"), await decoupe(atelier, png, c.e, E, c.net));
        fs.writeFileSync(path.join(RACINE, n, "jaquette.jpg"), await decoupe(atelier, png, c.j, J, c.net));
      }
      console.log("ok", n);
    } catch (e){ console.log(n, e.message.slice(0, 100)); }
    await p.close();
  }
  await b.close();
})();
