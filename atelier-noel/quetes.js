/* Les à-côtés du rangement :
   - les affaires du père Noël : il est en pyjama, ses 8 vêtements sont cachés dans la maison ; on les ramasse, on les lui rapporte, il s'habille ;
   - les jouets cassés (j.casse) : refusés par les casiers, à poser dans la caisse des lutins de l'atelier, qui les réparent un par un et les rendent par terre ;
   - la fête d'une étagère complète : ses jouets dansent, et une étoile dorée se pose dessus.
   Une affaire : hab[k] = { l: cachette, e: état } ; e = 0 cachée, 1 à 4 dans la poche du joueur e - 1, 9 portée par le père Noël.
   Un jouet en réparation : état « etabli », place j.k (0 et 1 : le billot d'un lutin ; 2 et plus : la caisse).
   À plusieurs, l'hôte décide (Net : hab, trouve, donne, etabli, repare). */
'use strict';
const Quetes = (() => {
  const TOUT_HAB = 255, CACHE = 0, PORTE = 9;
  /* [nom, avec « mes / mon », pièces du modèle caché] ; le bit k du masque du père Noël est l'affaire k */
  const R1 = '#c9302a', CR = '#fff4e2', OR2 = '#f0b233', NOIR = '#2a2426';
  const AFFAIRES = [
    ['le bonnet', 'Mon bonnet', () => [[figurant.piece('Helper_B/Helper_B_Hat', 'rouge').scale(.24, .24, .24), null, 0, .02, 0]]],
    ['les lunettes', 'Mes lunettes', () => [...[-1, 1].flatMap(s => [[new THREE.TorusGeometry(.055, .011, 8, 22), OR2, s * .075, .06, .02, -.2], [cyl(.006, .006, .15, 6).rotateX(Q), OR2, s * .13, .065, -.055]]), [cyl(.008, .008, .05, 6).rotateZ(Q), OR2, 0, .07, .02], [bte(.36, .02, .22), '#7d4526', 0, .0, -.03]]],
    ['le manteau', 'Mon manteau', () => [[bte(.4, .1, .3), R1, 0, .05, 0], [bte(.36, .08, .27), R1, 0, .14, 0], [bte(.41, .05, .06), CR, 0, .03, .15], [new THREE.TorusGeometry(.09, .035, 8, 18).rotateX(Q), CR, 0, .19, 0], ...[-.09, 0, .09].map(z => [sph(.018, 10, 8), OR2, .13, .185, z])]],
    ['la ceinture', 'Ma ceinture', () => [[new THREE.TorusGeometry(.15, .03, 6, 28).rotateX(Q).scale(1, 1.6, 1), NOIR, 0, .05, 0], [bte(.13, .11, .03), OR2, 0, .055, .165], [bte(.07, .055, .035), NOIR, 0, .055, .168]]],
    ['les gants', 'Mes gants', () => [-1, 1].flatMap(s => [[oval(.085, 1, .5, 1.25), '#ffffff', s * .1, .05, .02, 0, s * .2], [oval(.035, 1, .7, 1.6), '#ffffff', s * .1 - s * .09, .05, 0, 0, -s * .5], [new THREE.TorusGeometry(.055, .026, 8, 16), CR, s * .1 - s * .02, .055, -.09]])],
    ['le pantalon', 'Mon pantalon', () => [[bte(.34, .07, .26), R1, 0, .035, 0], [bte(.32, .06, .24), '#a92620', 0, .1, 0], [bte(.33, .03, .07), NOIR, 0, .115, -.09], [cyl(.045, .045, .345, 14).rotateZ(Q), R1, 0, .07, .125]]],
    ['les bottes', 'Mes bottes', () => [-1, 1].flatMap(s => [[cyl(.07, .075, .2, 16), NOIR, s * .1, .15, -.03], [oval(.085, .95, .75, 1.6), NOIR, s * .1, .06, .035], [bte(.14, .025, .25), '#171314', s * .1, .012, .03], [new THREE.TorusGeometry(.072, .032, 8, 18).rotateX(Q), CR, s * .1, .25, -.03]])],
    ['la hotte', 'Ma hotte', () => grosSac(.62)],
  ];
  function grosSac(e) { return [[sph(.3, 18, 14).scale(1, 1.05, .92), '#a5482f', 0, .28, 0], [cyl(.09, .19, .16, 16), '#a5482f', 0, .6, 0], [new THREE.TorusGeometry(.1, .025, 8, 18).rotateX(Q), OR2, 0, .64, 0], [cyl(.16, .08, .1, 16), '#b9553a', 0, .71, 0], [bte(.16, .16, .16), '#2f8f5b', .02, .76, .02, .3, .5, .2], [bte(.17, .035, .165), OR2, .02, .76, .02, .3, .5, .2], [sph(.05, 10, 8), OR2, -.09, .79, -.03]].map(([g, c, x, y, z, ...r]) => [g.scale(e, e, e), c, x * e, y * e, z * e, ...r]); }
  /* les cachettes de chaque pièce, dans son repère : x, y, z, angle, et comment le père Noël en parle */
  const CACHETTES = [
    [[-2.9, 0, -3.75, .6, 'à côté de mon fauteuil'], [2.85, 0, -3.7, -.5, 'à côté du fauteuil vert'], [5.95, .5, -3.05, -.8, 'sur le lit des lutins'], [-4.3, 0, 4.5, .4, 'derrière le sapin'], [-5.95, 0, 2.05, 1.2, 'près du tas de bois'], [5.95, 0, 2.2, -1.2, 'sous la bannière, près des tissus'], [-3.4, .74, 4.45, 2.6, 'sur la grande malle'], [.95, .02, -3.75, .2, 'devant le feu']],
    [[2.85, 0, -3.7, -.4, 'à côté du frigo'], [-2.8, 0, -3.75, .5, 'à côté du billot, près du feu'], [5.2, 0, 2.3, -1, 'sous la table'], [4.55, 0, 4.55, 2.8, 'entre les caisses et le sapin'], [-6, 0, 2.45, 1.3, 'près du tabouret'], [.85, 0, 4.6, 2.9, 'à côté du coffre à glace']],
    [[-2.8, 0, -3.75, .5, 'à côté du chevalier'], [2.95, 0, -3.7, -.5, 'près du trésor'], [5.05, 0, 4.5, 2.7, 'entre la barque et le phare'], [-5.7, 0, 4.3, 1.9, 'derrière le chantier naval'], [-5.95, 0, 2, 1.3, 'à côté des caisses du port'], [2.35, 0, 3.75, 3, 'devant la barque']],
    [[-2.85, 0, -3.75, .5, "à côté de la borne d'arcade"], [2.85, 0, -3.75, -.5, 'près de la servante à outils'], [-5.75, 0, 4.45, 2, 'derrière la voiture'], [5.95, 0, 4.4, -2, 'derrière le vélo'], [-5.95, 0, 1.75, 1.3, 'à côté du tonneau'], [5.95, 0, 2.7, -1.6, 'près de la borne du robot']],
  ];
  const MODES = { nb: 60 };   // un jouet sur 60 est cassé
  let hab = [], meshes = [], file = [], masque = 0, tMasque = 0, snap = true, debout = 0, prets = {}, ressorts = null, finLance = false, rappel = false, bonjour = false, tMarteau = 0, fetes = [], mots = 0, tFin = 0;
  const invite = () => Net.role === 'invite', A0 = () => S[0], poches = n => hab.reduce((a, h, k) => h.e === n + 1 ? [...a, k] : a, []), portes = () => hab.reduce((a, h) => a + (h.e === PORTE), 0);
  const masqueVoulu = () => hab.reduce((a, h, k) => h.e === PORTE ? a | 1 << k : a, 0);
  const local = (D, x, y, z) => { const cs = grande && D.i > 1 ? -1 : 1; return V(D.X0 + cs * x, y, D.Z0 + cs * z); };

  /* ---------- mise en place ---------- */
  function vider() {
    for (const m of meshes) if (m && m.parent) m.parent.remove(m); meshes = []; hab = AFFAIRES.map(() => ({ l: [0, 0], e: PORTE })); file = []; snap = true; tFin = 0; finLance = rappel = bonjour = false; fetes = []; mots = 0;
    S.forEach(D => { if (D.etoiles) D.etoiles.forEach(m => { m.visible = false; }); }); }
  /* une nouvelle partie : deux affaires par pièce (les huit dans la pièce seule), et les jouets cassés */
  function melanger() {
    const mele = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const r = Math.random() * (i + 1) | 0; [l[i], l[r]] = [l[r], l[i]]; } return l; }, l = S.flatMap((D, i) => mele(CACHETTES[i].map((_, n) => [i, n])).slice(0, 8 / S.length)), o = mele(l);
    hab.forEach((h, k) => { h.l = o[k]; h.e = CACHE; }); montrer(); for (const j of mele(parId).slice(0, Math.round(parId.length / MODES.nb))) j.casse = true;
  }
  /* pose les affaires encore cachées dans leur pièce */
  function montrer() {
    hab.forEach((h, k) => { let m = meshes[k]; if (h.e !== CACHE) { if (m) m.visible = !!m.vol; return; }
      if (!m) { if (!prets[k]) { const g = prets[k] = fusion(AFFAIRES[k][2]()); g.computeBoundingSphere(); } m = meshes[k] = new THREE.Mesh(prets[k], matMain); m.castShadow = m.receiveShadow = true; }
      const D = S[h.l[0]] || S[0], [x, y, z, ry] = CACHETTES[D.i][h.l[1]] || CACHETTES[D.i][0]; m.position.copy(local(D, x, y, z)); m.rotation.set(0, ry + (grande && D.i > 1 ? Math.PI : 0), 0); m.scale.setScalar(1); m.vol = 0; m.visible = true; D.scene.add(m); m.sa = D.i; D.bouge = true; }); }
  const sauver = () => hab.map(h => [...h.l, h.e === PORTE ? PORTE : h.e === 1 ? 1 : CACHE]);
  function lire(l, tel) {   // une partie gardée (les parties d'avant n'en ont pas : on cache tout), ou l'état envoyé par l'hôte
    if (!Array.isArray(l) || l.length !== hab.length) { if (!tel) { const c = parId.filter(j => j.casse); melanger(); parId.forEach(j => { j.casse = c.includes(j); }); } return; }
    l.forEach(([s, n, e], k) => { const i = borne(s | 0, 0, S.length - 1); hab[k] = { l: [i, borne(n | 0, 0, CACHETTES[i].length - 1)], e: e === PORTE || (e > 0 && e < 5) ? e : CACHE }; }); snap = true; montrer(); }

  /* ---------- les affaires du père Noël ---------- */
  function changer(k, e, muet) {   // le nouvel état d'une affaire, chez tout le monde
    const h = hab[k]; if (!h || h.e === e) return; h.e = e; hudSale = true; const m = meshes[k]; if (e > 0 && e < 5 && m && m.visible) { m.vol = .3; m.p0 = m.position.clone(); S[m.sa].bouge = true; if (e === Net.moi + 1) { Sons.jouer('trouve'); dire(`Trouvé : ${AFFAIRES[k][0]} du père Noël ! ${poches(Net.moi).length > 1 ? '' : 'Va le lui rapporter.'}`, 3); } else if (!muet) { const A = Net.autres.get(e - 1); dire(`${A && A.nom || 'Un lutin'} a trouvé ${AFFAIRES[k][0]} du père Noël`, 2.2); } } montrer(); }
  const annoncer = (k, e) => { changer(k, e); if (Net.role === 'hote') Net.tous({ t: 'hab', k, e }); };
  function trouver(k, n) { if (hab[k] && hab[k].e === CACHE) annoncer(k, n + 1); }
  function donner(n) { for (const k of poches(n)) annoncer(k, PORTE); }
  function parti(n) { for (const k of poches(n)) annoncer(k, CACHE); }   // un joueur s'en va : ce qu'il avait en poche retourne dans sa cachette
  function relever(moi) { for (const h of hab) if (h.e > 0 && h.e < 5) h.e = h.e === moi + 1 ? 1 : CACHE; montrer(); }   // je remplace l'hôte, qui a le numéro 0 : mes poches me suivent
  const dit = t => dire(`Père Noël : «\u00a0${t}\u00a0»`, 4);
  function parler() {
    const p = poches(Net.moi); if (p.length) { if (invite()) Net.versHote({ t: 'donne' }); else donner(0); return; } Sons.jouer('hoho');
    const c = hab.map((h, k) => k).filter(k => hab[k].e === CACHE); if (!c.length) return dit(portes() === hab.length ? un(['Ho ho ho ! Me voilà prêt pour la tournée.', 'Merci, petit lutin ! Il fait bien meilleur en manteau.', 'Le traîneau est prêt. Il ne manque que les jouets !']) : 'Tes amis m’apportent le reste, je crois !');
    const k = c[mots++ % c.length], [s, n] = hab[k].l, ou = CACHETTES[s][n][4], lieu = !grande || s === 0 ? ou : `${{ 1: 'dans la cuisine', 2: 'au port', 3: 'au garage' }[s]}, ${ou}`; dit(`${AFFAIRES[k][1]} ? Regarde donc ${lieu}…`);
  }
  const un = l => l[Math.random() * l.length | 0];

  /* ---------- les jouets cassés ---------- */
  const X = () => A0().etabli;
  const place = k => { const D = A0(), x = X(); if (k < 2) return local(D, x + [-.52, .57][k], .76, 3.3); const n = k - 2, r = n / 6 | 0; return local(D, x + .02 + (n % 3 - 1) * .2, .2 + r * .16, 3.16 + (n % 6 > 2 ? .2 : 0)); };
  const devant = k => local(A0(), X() + (k % 5 - 2) * .22, .3, 1.95);
  function poser(j, k, de) {   // le jouet va dans la caisse ou sur un billot
    const i = sac.indexOf(j); if (i >= 0) { sac.splice(i, 1); if (!sac.includes(tenu)) tenir(sac[sac.length - 1]); hudSale = true; } mouv.delete(j); libere(j); if (de) j.p.copy(de); j.k = k; j.qui = null; if (!file.includes(j)) file.push(j); j.tr = 0; const p = place(k); p.y += SORTES[j.s].d.y / 2;
    vol(j, p, new THREE.Quaternion().setFromAxisAngle(HAUT, .3 * (k % 3 - 1)), k < 2 ? .4 : .32, () => { j.etat = 'etabli'; }, { arc: .35 }); j.a.k = k; if (k > 1) Sons.jouer('lancer'); }
  function deposer(j, de) {   // chez l'hôte et en solo
    let k = 2; while (file.some(o => o.k === k)) k++; poser(j, k, de || (sac.includes(j) ? main() : null)); if (Net.role) Net.tous({ t: 'etabli', i: j.id, k, q: j.quiPose || 0 }); }
  function apporter() {   // un jouet cassé de la hotte, vers la caisse ; faux s'il n'y en a plus
    const j = sac.find(o => o.casse && o.etat === 'sac'); if (!j) return false; if (invite()) { sac.splice(sac.indexOf(j), 1); j.etat = 'attend'; if (!sac.includes(tenu)) tenir(sac[sac.length - 1]); hudSale = true; Net.versHote({ t: 'etabli', i: j.id }); return true; }
    deposer(j); return true; }
  function reparer(dt) {   // l'hôte : chaque lutin prend un jouet de la caisse, le répare et le rend
    for (let w = 0; w < 2; w++) { const j = file.find(o => o.k === w); if (!j) { const s = file.find(o => o.k > 1 && o.etat === 'etabli'); if (s) { poser(s, w); if (Net.role) Net.tous({ t: 'etabli', i: s.id, k: w, q: -1 }); } continue; } if (j.etat !== 'etabli' || (j.tr += dt) < 3.6) continue;
      if (Net.role) Net.tous({ t: 'repare', i: j.id }); repare(j); lacherJouet(j, j.p.clone().add(V(0, .12, 0)), { x: Math.random() * 1.2 - .6, y: 2.4, z: -1.9 - Math.random() * .5 }, Math.random() * 6, -1); j.lance = null; j.qui = null; } }
  function repare(j) { j.casse = false; j.k = null; const i = file.indexOf(j); if (i >= 0) file.splice(i, 1); jaillir(j.p, 20); stats.repares = (stats.repares || 0) + 1; hudSale = true; const D = A0(), d = cam.position.distanceTo(j.p); if (d < 9) { Sons.jouer('repare'); if (!D.gel && ici === 0) dire(`Réparé : ${SORTES[j.s].n.toLowerCase()}`, 1.8); } }
  /* un jouet cassé lancé vers la caisse y tombe tout seul */
  const presCaisse = p => { const c = local(A0(), X(), .5, 3.2); return Math.abs(p.x - c.x) < .75 && Math.abs(p.z - c.z) < .6 && p.y < 1.4; };

  /* ---------- viser, cliquer, dire ---------- */
  const o1 = V(), rayon = (o, d, p, r, max) => { const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, al = x * d.x + y * d.y + z * d.z; if (al < 0 || al > max + r * .5) return null; const pe = Math.sqrt(Math.max(0, x * x + y * y + z * z - al * al)); return pe > r ? null : al + pe * .8; };
  function viser(o, d, max, bs, dc) {   // bs, dc : à quelle distance on vise déjà un jouet, un casier
    let b = null, bd = Math.min(bs, dc + .3); hab.forEach((h, k) => { if (h.e !== CACHE || h.l[0] !== ici || !meshes[k]) return; o1.copy(meshes[k].position).y += .1; const t = rayon(o, d, o1, .26, max); if (t != null && t < bd) { bd = t; b = { h: k }; } }); if (b || ici) return b;
    const D = A0(); if (D.noel) { o1.copy(D.noel.g.getWorldPosition(o1)).y += .95; const t = rayon(o, d, o1, .62, max + .3); if (t != null && t < bd - .4) return { n: 1 }; }
    { o1.copy(local(D, X(), .5, 3.2)); const t = rayon(o, d, o1, .75, max + .4); if (t != null && t < bd + (sac.some(j => j.casse) ? .5 : -.5)) return { a: 1 }; } return null;
  }
  function texte(c) {
    if (c.h != null) return [AFFAIRES[c.h][0][0].toUpperCase() + AFFAIRES[c.h][0].slice(1) + ' du père Noël', 'Clic : ramasser']; if (c.n) { const p = poches(Net.moi).length; return ['Le père Noël', p ? `Clic : lui donner ${p > 1 ? 'ses affaires' : AFFAIRES[poches(Net.moi)[0]][0]}` : portes() === hab.length ? 'Prêt pour la tournée' : 'Clic : lui parler']; }
    const n = sac.filter(j => j.casse).length; return ['La caisse des réparations', n ? `Maintiens le clic : poser ${n > 1 ? n + ' jouets cassés' : 'le jouet cassé'}` : file.length ? `${file.length} en réparation` : 'Pour les jouets cassés']; }
  function clic(c) { if (c.h != null) { if (invite()) Net.versHote({ t: 'trouve', k: c.h }); else trouver(c.h, 0); } else if (c.n) parler(); else if (sac.some(j => j.casse)) appui = 'reparer'; else refus('Ici, les lutins réparent les jouets cassés'); }
  const reste = () => jouets.reduce((a, j) => a + (j.casse ? 1 : 0), 0);
  function lignes() { const p = poches(Net.moi).length, c = reste(); return `<div class="quete"><span>Affaires du père Noël</span><span>${portes()}/${hab.length}</span></div>` + (p ? `<div class="quete poche"><span>À lui rapporter</span><span>${p}</span></div>` : '') + (c ? `<div class="quete"><span>Jouets à réparer</span><span>${c}</span></div>` : ''); }

  /* ---------- la fête d'une étagère complète ---------- */
  function etoileDe(D, q) {   // une étoile dorée au-dessus de l'enseigne : elle reste
    if (!D.etoiles) D.etoiles = []; if (D.etoiles[q]) return D.etoiles[q]; const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .085 : .19, a = i * Math.PI / 5; f[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
    const g = new THREE.ExtrudeGeometry(f, { depth: .05, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 2 }).translate(0, 0, -.025), m = D.etoiles[q] = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: lin('#ffc22e'), emissive: lin('#c97a00'), emissiveIntensity: .7, metalness: .25, roughness: .3 })), e = D.etageres[q]; m.pos = V(0, D.HE + .56, CD - .02).applyMatrix4(e.M); m.position.copy(m.pos); m.rotation.y = e.ry; m.ry = e.ry; m.visible = false; D.scene.add(m); return m; }
  function etagere(D, e, muet) {
    const m = etoileDe(D, e.k % 4); m.visible = true; m.position.copy(m.pos); m.rotation.y = m.ry; m.scale.setScalar(1); D.bouge = true; if (muet) return; m.visible = false;
    fetes.push({ D, e, m, t: 0, jet: 0, js: jouets.filter(j => j.etat === 'range' && j.c && j.c.e === e).map(j => ({ j, d: (j.c.i % 2) * .1 + (j.c.i / 2 | 0) * .2 + Math.random() * .12, s: j.id % 2 ? 1 : -1 })) }); }
  const saut = u => u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0, rq = new THREE.Quaternion(), pv = V();
  function feter(dt) {
    fetes = fetes.filter(F => { const t = F.t += dt, fin = t > 5; F.D.bouge = true;
      for (const { j, d, s } of F.js) { if (j.etat !== 'range') continue; const y = j.p.y; pv.copy(j.p); rq.copy(j.q); if (!fin) {   // la vague, trois bonds en cadence, une pirouette et un dernier bond
          const h = saut((t - d) / .42) * .11 + saut((t - 1.5) / .34) * .08 + saut((t - 2.0) / .34) * .08 + saut((t - 2.5) / .7) * .1 + saut((t - 3.5) / .4) * .09, u = borne((t - 2.5) / .8, 0, 1), a = u * u * (3 - 2 * u) * Math.PI * 2 * s + Math.sin(borne((t - 1.5) / 1, 0, 1) * Math.PI * 2) * .5 * s, ec = 1 - .16 * (saut((t - 1.84) / .16) + saut((t - 2.34) / .16) + saut((t - 3.9) / .16));
          j.p.y += h - SORTES[j.s].d.y / 2 * (1 - ec); j.q.premultiply(tq1.setFromAxisAngle(HAUT, a)); placer(j, 2 - ec, ec); j.p.copy(pv); j.q.copy(rq); } else { j.p.y = y; placer(j); } }
      // l'étoile descend du plafond en tournant et se pose ; confettis tout du long
      const u = borne((t - 1.2) / 1.3, 0, 1), r = 1 - (1 - u) ** 3; F.m.visible = t > 1.2; F.m.position.copy(F.m.pos).addScaledVector(HAUT, (1 - r) * .5); F.m.rotation.y = F.m.ry + (1 - r) * 12; F.m.scale.setScalar(.2 + .8 * r + saut((t - 2.5) / .5) * .5);
      if (t < 3.8 && (F.jet -= dt) < 0) { F.jet = .1; tv.set((Math.random() - .5) * 2.6, F.D.HE + .1, CD + .15).applyMatrix4(F.e.M); jaillir(tv, 7); }
      const q = F.e.k % 4; F.D.lampes[q] = fin ? 1.05 : 1.05 + .5 * Math.abs(Math.sin(t * 6.28)); if (fin) F.m.scale.setScalar(1); return !fin; }); }
  const tq1 = new THREE.Quaternion();

  /* ---------- chaque image ---------- */
  function image(dt, jeu) {
    if (Fin.en && !snap) return;   // c'est fin.js qui mène
    const D = A0(), N = D.noel, voulu = masqueVoulu(); if (N) {   // le père Noël enfile ses affaires une par une
      if (snap || N.masque == null) { masque = voulu; if (N.masque !== masque) { N.habiller(masque); D.bouge = true; } snap = false; tenueComplete(D, masque === TOUT_HAB, true); }
      else if (masque !== voulu && (tMasque -= dt) <= 0) { tMasque = .5; let k = 0; while (!((masque ^ voulu) >> k & 1)) k++; masque ^= 1 << k; N.habiller(masque); D.bouge = true; if (masque >> k & 1) { jaillir(N.g.getWorldPosition(tv).add(tv2.set(0, .9, .2)), 22); Sons.jouer('habit', portes()); N.pop = .3; } if (masque === voulu) { hudSale = true; if (masque === TOUT_HAB) { Sons.jouer('hoho'); tenueComplete(D, true); dit('Ho ho ho ! Merci, je suis fin prêt !'); } else { const r = hab.length - portes(); dit(r === 1 ? 'Merci ! Il ne m’en manque plus qu’une.' : `Merci, petit lutin ! Encore ${r} affaires à trouver.`); } } }
      if (N.pop > 0) { N.pop -= dt; const e = 1 + Math.sin(Math.max(0, N.pop) / .3 * Math.PI) * .08; N.g.scale.set(N.ech * e * 1.1, N.ech * e, N.ech * e * 1.1); } }
    meshes.forEach((m, k) => { if (!m || !m.vol) return; m.vol -= dt; const u = 1 - Math.max(0, m.vol) / .3, h = hab[k].e === Net.moi + 1; m.position.copy(m.p0); if (h) m.position.lerp(tv.copy(cam.position).add(tv2.set(0, -.35, 0)), u); else m.position.y += u * .5; m.scale.setScalar(1 - u * .8); if (m.vol <= 0) { m.vol = 0; m.visible = false; montrer(); } });
    // les lutins ne tapent que s'ils ont un jouet devant eux
    if (D.lutinsAtelier) { let tape = false; D.lutinsAtelier.forEach((f, w) => { const j = file.find(o => o.k === w && o.etat === 'etabli'); f.jouer(j ? 'Hammering' : 'Idle_B'); if (!j) return; tape = true; const y = j.p.y, k = Math.max(0, Math.sin(temps * 11.4 + w * 2)) * .06; j.p.y -= k * .3; placer(j, 1 + k, 1 - k); j.p.y = y; });
      if (jeu && tape && (tMarteau -= dt) < 0) { tMarteau = .55; if (cam.position.distanceTo(tv.copy(local(D, X(), .8, 3.3))) < 6 && ici === 0) Sons.jouer('marteau'); } }
    ressort(); feter(dt); if (!jeu) return; if (!invite()) reparer(dt);
    if (!bonjour && poses < total && chrono > 6 && chrono < 60 && msgT <= 0 && !portes()) { bonjour = true; dire('Le père Noël est en pyjama ! Ses 8 affaires sont cachées par ici…', 5); }
    if (poses < total || finLance || fetes.length) return; if (masque === TOUT_HAB && !snap) { if (Or.attendre()) chrono -= dt; if (!invite() && (tFin += dt) > (Or.cache ? 30 : 1.6)) { finLance = true; Fin.commencer(); } }
    else if (!rappel && msgT <= 0) { rappel = true; dire('Tout est rangé ! Suis les étoiles : il manque les affaires du père Noël.', 5); }
  }
  /* habillé, il se lève de son fauteuil et salue */
  function tenueComplete(D, oui, net) { const N = D.noel; if (N.leve === oui) return; N.leve = oui; N.mur.setEnabled(oui); const [x, z, ry] = oui ? [-2.55, -2.9, .35] : [-1.95, -3.66, .55]; N.g.position.set(x, 0, z); N.g.rotation.y = ry; N.jouer(oui ? net ? 'Idle_A' : 'Cheering' : 'Sit_Chair_Idle'); clearTimeout(N.tj); if (oui && !net) N.tj = setTimeout(() => { if (N.leve) N.jouer('Idle_A'); }, 3300); D.bouge = true; N.g.updateMatrixWorld(true); }
  /* un ressort qui dépasse : on voit de loin qu'un jouet est cassé */
  function geoRessort() { const l = []; for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI * 8; l.push(V(Math.sin(a) * .036, i / 44 * .17, Math.cos(a) * .036)); } return fusion([[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), 90, .009, 6), '#c9d2dc', 0, 0, 0], [sph(.034, 12, 9), '#e0342a', 0, .19, 0]]); }
  function ressort() {
    if (!ressorts) { ressorts = new THREE.InstancedMesh(geoRessort(), matMain, 40); ressorts.frustumCulled = false; ressorts.castShadow = true; } if (ressorts.parent !== suit) suit.add(ressorts); let n = 0;
    if (parId.length) for (const j of cassesVus()) { if (n >= 40) break; o3.position.copy(j.p).y += SORTES[j.s].d.y * .32; o3.rotation.set(Math.sin(temps * 3 + j.id) * .22, j.id, Math.cos(temps * 2.6 + j.id) * .3); o3.scale.setScalar(1); o3.updateMatrix(); ressorts.setMatrixAt(n++, o3.matrix); } ressorts.count = n; ressorts.instanceMatrix.needsUpdate = true; }
  let lc = [], lcT = 0; const cassesVus = () => { if (lc.js !== jouets || temps > lcT) { lc = jouets.filter(j => j.casse); lc.js = jouets; lcT = temps + .5; } return lc.filter(j => j.casse && (j.etat === 'sol' || j.etat === 'etabli' || (j.etat === 'anim' && !j.a.main))); };
  /* quand il ne reste que ça, des étoiles montrent où chercher */
  const reperes = () => { const l = poses >= total ? hab.map((h, k) => h.e === CACHE && meshes[k] ? meshes[k].position : null).filter(Boolean) : poses + lc.length >= total && lc.length ? cassesVus().filter(j => j.etat === 'sol').map(j => j.p) : []; if (poses >= total && poches(Net.moi).length) l.push(tv2.copy(A0().noel.g.position).add(tv.set(A0().X0, 1.6, A0().Z0)).clone()); if (poses >= total && Or.cache) l.push(Or.o.p); return l; };
  const hotte = () => { const m = new THREE.Mesh(fusion(grosSac(.95)), matMain); m.castShadow = true; m.position.set(-.78, 0, .1); return m; };
  return { hotte, presser: () => { snap = true; image(0, false); }, vider, melanger, sauver, lire, changer, trouver, donner, parti, relever, poser, deposer, apporter, repare, presCaisse, viser, texte, clic, lignes, image, etagere, reperes, place, devant, geoRessort, fini: () => poses >= total && masqueVoulu() === TOUT_HAB, mesh: k => meshes[k], enlever: j => { const i = file.indexOf(j); if (i >= 0) file.splice(i, 1); }, tout: () => hab.forEach((h, k) => annoncer(k, PORTE)), remettre: j => { j.k = file.length ? Math.max(1, ...file.map(o => o.k)) + 1 : 2; file.push(j); }, get hab() { return hab; }, get file() { return file; }, CACHETTES, AFFAIRES };
})();
