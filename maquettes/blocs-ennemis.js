/* Les ennemis de la maquette « Île en blocs » : quelques squelettes de KayKit, la nuit dans le noir et dans certaines grottes, et le gardien du temple.
   Ils n'attaquent que le héros : jamais les habitants, les bêtes ni les constructions. Ceux de la nuit évitent la lumière et s'effondrent au matin.
   Pour se battre : la même touche que pour creuser. L'épée (à l'établi) sort toute seule devant un ennemi ; sans elle, l'outil en main fait l'affaire.
   Chargé avant blocs.js, dont il utilise les fonctions (rien n'est lancé ici). */
'use strict';
/* v : cases par seconde ; mal : demi-cœurs ; elan : secondes avant que l'arme tombe ; repos : secondes entre deux coups ; mur : son bouclier arrête tout, sauf pendant le coup et le repos ; il le relève après trois coups reçus */
const ESPECES = {
  squelette: { nom: 'Squelette', kit: 'squelette', arme: 'lame', vie: 4, v: 1.9, mal: 1, portee: 1.35, elan: .55, repos: 1.1, taille: .72 },
  gardien: { nom: 'Le gardien du temple', kit: 'gardien', arme: 'hache', mur: 1, vie: 20, v: 1.7, mal: 2, portee: 1.75, elan: .75, repos: 1.7, taille: 1.02 } };
const EPEES = [{ nom: 'Pas encore d’épée', force: 1 }, { nom: 'Épée de cuivre', force: 2 }, { nom: 'Épée d’argent', force: 3 }, { nom: 'Épée du temple', force: 4 }], iconesEpee = [], geosEpee = [], geosArme = {};
const FRAPPER = -20, VUE_E = 10, OMBRE_E = 7;   // case du bouton ; distance où ils voient le héros ; lumière d'une lampe à partir de laquelle ceux de la nuit n'avancent plus
const AIDE_ENNEMIS = ' Ennemis : la nuit, quelques squelettes sortent là où il fait noir ; ils n’entrent pas dans la lumière des torches et disparaissent au matin. Frappe avec la touche qui sert à creuser. Une épée, à l’établi, fait plus mal. Le menu permet de les enlever.';
let epee = 0, combat = 0, proie = null, ennemisOui = true, nuitT = 4, nuitDite = false;
const ennemis = [], nids = [], coeursSol = [];   // nids : ennemis qui attendent quelque part { S, x, y, z, salle, mort, e } ; coeursSol : cœurs à ramasser { m, p, t }
OUTILS.epee = () => [EPEES[epee], iconesEpee[epee || 1], geosEpee[epee || 1]]; VERBES_B[FRAPPER] = 'Frapper';
function prendreEpee(n) { epee = n; icones[FRAPPER] = iconesEpee[n || 1]; barre(); }
function modelesEnnemis() {
  ['cuivre', 'argent', 'or'].forEach((k, i) => { const m = KIT.epees[k], g = geosEpee[i + 1] = geoKit(m, m.k); g.computeBoundingBox(); }); for (const k in KIT.armes) geosArme[k] = geoKit(KIT.armes[k], KIT.armes[k].k);
  /* le coup d'épée, resserré sur la durée d'un coup de pioche */
  const D = gestes.Melee_1H_Attack_Slice_Diagonal.getClip(), T2 = [], O2 = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * CYCLE; T2.push(u); O2.push(u < IMPACT ? .16 + .3 * u / IMPACT : .46 + .42 * (u - IMPACT) / (CYCLE - IMPACT)); }
  gestes.Sabre = mixer.clipAction(new THREE.AnimationClip('Sabre', CYCLE, D.tracks.map(t => { const q = t.createInterpolant(), v = []; for (const o of O2) v.push(...q.evaluate(o)); return new t.constructor(t.name, T2, v); }))); gestes.Sabre.timeScale = 0;
}
function photosEpees(photo) { for (let n = 1; n < 4; n++) { const g = geosEpee[n], m = new THREE.Mesh(g, matP), b = g.boundingBox, k = 1.5 / (b.max.y - b.min.y), o = new THREE.Group(); m.scale.setScalar(k); b.getCenter(m.position).multiplyScalar(-k); o.add(m); o.rotation.set(0, .7, -.75); iconesEpee[n] = photo(o); } icones[FRAPPER] = iconesEpee[1]; }

/* ---------- apparaître ---------- */
const deboutE = (x, y, z) => deboutB(x, y, z) && lire(x, y, z) !== 1;
function creerEnnemi(sorte, x, y, z, o = {}) {
  const S = ESPECES[sorte], mat = new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true }), s = corps(KIT[S.kit], [mat]), g = new THREE.Group(), om = heros.getObjectByName('ombre').clone(); s.g.scale.setScalar(S.taille); g.add(s.g, om); scene.add(g);
  const tenu = (os, k) => s.os.find(b => b.name === os).add(new THREE.Mesh(geosArme[k], matE)); tenu('handslotr', S.arme); if (S.mur) tenu('handslotl', 'bouclier');
  s.actes.Skeletons_Death.setLoop(THREE.LoopOnce); s.actes.Skeletons_Death.clampWhenFinished = true; s.actes.Skeletons_Awaken_Floor.setLoop(THREE.LoopOnce); s.actes.Skeletons_Awaken_Floor.clampWhenFinished = true; s.actes.Skeletons_Awaken_Floor.timeScale = 1.5;
  const e = { ...s, S, g, mat, vie: S.vie, p: V(x + .5, y, z + .5), face: Math.atan2(J.p.x - x - .5, J.p.z - z - .5), chemin: [], k: 0, t: 0, vite: 1, geste: '', etat: 'leve', repos: .4, cherche: 0, rouge: 0, sens: V(), ...o }; g.rotation.y = e.face; gesteE(e, 'Skeletons_Awaken_Floor'); ennemis.push(e); if (loinE(e) < 16) { bruitage(260, .5, .3, 3); bruitage(900, .2, .12, 6); } return e;
}
const matE = new THREE.MeshLambertMaterial({ vertexColors: true }), loinE = e => Math.hypot(e.p.x - J.p.x, e.p.z - J.p.z);
function gesteE(e, n, k) { const b = e.actes[n]; if (k) b.timeScale = k; if (e.geste === n) return; const a = e.actes[e.geste]; e.geste = n; b.reset().play(); if (a) a.crossFadeTo(b, .12); }
function oterEnnemi(e) { scene.remove(e.g); e.mixer.stopAllAction(); e.mat.dispose(); if (e.nid) e.nid.e = null; const i = ennemis.indexOf(e); if (i > -1) ennemis.splice(i, 1); if (proie === e) proie = null; }
function renvoyerEnnemis() { while (ennemis.length) oterEnnemi(ennemis[0]); }   // réveil du héros, nouvelle île
function viderEnnemis() { renvoyerEnnemis(); nids.length = 0; for (const c of coeursSol) scene.remove(c.m); coeursSol.length = 0; combat = 0; nuitDite = false; nuitT = 4; }
/* ceux des grottes attendent près du coffre */
function placerNids() {
  for (const [nom, n] of [['lave', 1], ['cristal', 1], ['lanterne', 2]]) { const q = lieux.find(l => l.secret && l.img === nom); if (!q) continue; let r = n; for (let d = 2; d < 8 && r; d++) for (let a = 0; a < 6.28 && r; a += .7) { const x = Math.round(q.x + Math.cos(a) * d), z = Math.round(q.z + Math.sin(a) * d); for (let j = 2; j > -3; j--) if (deboutE(x, q.y + j, z) && !nids.some(m => Math.hypot(m.x - x, m.z - z) < 3)) { nids.push({ sorte: 'squelette', x, y: q.y + j, z, mort: false, e: null }); r--; break; } } }
}
/* la nuit : deux, puis trois à la fois, dans le noir, loin des lits et des panneaux */
function sortirLaNuit() {
  if (ennemis.filter(e => e.nuit).length >= (jour > 2 ? 3 : 2) || dansTemple(J.p.x, J.p.y, J.p.z)) return; const pris = [...meublesDe('lit'), ...habitants.map(h => [h.p.x, h.p.y, h.p.z])];
  for (let n = 0; n < 24; n++) { const a = Math.random() * 6.28, d = 11 + Math.random() * 7, x = Math.floor(J.p.x + Math.cos(a) * d), z = Math.floor(J.p.z + Math.sin(a) * d); if (!dedans(x, 1, z) || pris.some(q => Math.hypot(q[0] - x, q[2] - z) < 11)) continue; let y = H - 2; while (y > 1 && !lire(x, y - 1, z)) y--;
    if (Math.abs(y - J.p.y) > 5 || !deboutE(x, y, z) || feu[idx(x, y, z)] > 2 || !estSol(lire(x, y - 1, z))) continue; creerEnnemi('squelette', x, y, z, { nuit: 1 }); if (!nuitDite) { nuitDite = true; dire('Un squelette sort de terre… Il n’aime pas la lumière des torches', 4); } return; }
}
const estSol = t => t > 1 && ['herbe', 'terre', 'sable', 'dune', 'neige', 'gravier', 'pierre'].includes(B[t].cle);

/* ---------- ce qu'ils font ---------- */
function versHeros(e) {
  e.cherche = .45; const c = cheminB(e, (x, y, z) => Math.hypot(x + .5 - J.p.x, z + .5 - J.p.z) < 1.15 && Math.abs(y - J.p.y) < 1.6, 420) || [], n = c.findIndex(([x, y, z]) => e.nuit && feu[idx(x, y, z)] >= OMBRE_E || e.nid && e.nid.salle && !dansSalle(e.nid.salle, x, z) || ennemis.some(o => o !== e && o.vie > 0 && Math.hypot(o.p.x - x - .5, o.p.z - z - .5) < .7)); e.chemin = n < 0 ? c : c.slice(0, n); e.k = 0;
}
function flanerE(e) { e.cherche = 1.5 + Math.random() * 3; const l = cheminB(e, null, 14).filter(([x, y, z]) => !(e.nuit && feu[idx(x, y, z)] >= OMBRE_E) && !(e.nid && e.nid.salle && !dansSalle(e.nid.salle, x, z))), c = l[Math.floor(Math.random() * l.length)]; if (c) e.chemin = (cheminB(e, (x, y, z) => x === c[0] && y === c[1] && z === c[2], 40) || []).slice(0, 4); e.k = 0; }
function majEnnemi(e, dt) {
  const S = e.S, d = loinE(e), dy = J.p.y - e.p.y, voit = !plan && !evanoui && d < (e.nid && e.nid.salle ? 14 : VUE_E) && Math.abs(dy) < 4 && (!e.nid || !e.nid.salle || dansSalle(e.nid.salle, Math.floor(J.p.x), Math.floor(J.p.z))), tourne = () => { e.face = Math.atan2(J.p.x - e.p.x, J.p.z - e.p.z); }; e.t += dt; e.rouge = Math.max(0, e.rouge - dt * 4); e.cherche -= dt; let marche2 = false;
  if (e.etat === 'meurt') { if (e.t > 2.2) { eclats(e.p.x - .5, e.p.y, e.p.z - .5, ID.blanc, 10, .7); return oterEnnemi(e); } }
  else if (e.etat === 'leve') { if (e.t > 1.5) { e.etat = 'libre'; e.t = 0; } }
  else if (e.etat === 'touche') { const x = e.p.x + e.sens.x * dt, z = e.p.z + e.sens.z * dt; if (deboutE(Math.floor(x), Math.floor(e.p.y + .3), Math.floor(z))) { e.p.x = x; e.p.z = z; } e.sens.multiplyScalar(Math.exp(-dt * 7)); if (e.t > .32) { e.etat = 'libre'; e.chemin = []; e.k = 0; e.cherche = 0; } }
  else if (e.etat === 'frappe') {
    if (e.t < S.elan * .7) tourne(); if (!e.fait && e.t >= S.elan) { e.fait = true; bruitage(700, .1, .3); const a = Math.atan2(J.p.x - e.p.x, J.p.z - e.p.z) - e.face; if (loinE(e) < S.portee + .3 && Math.abs(dy) < 1.3 && Math.cos(a) > .4 && blesser(S.mal, 'Aïe ! Recule ou frappe')) { const n = d || 1; J.v.x += (J.p.x - e.p.x) / n * 7; J.v.z += (J.p.z - e.p.z) / n * 7; J.v.y = Math.max(J.v.y, 3.2); } if (!ennemis.includes(e)) return; }
    if (e.t > S.elan + .4) { e.etat = 'libre'; e.repos = S.repos; }
  } else {
    e.repos = Math.max(0, e.repos - dt);
    if (e.k > 0) { avancerB(e, dt); marche2 = true; }
    else if (!deboutE(...caseB(e))) { const [x, y, z] = caseB(e), c = [[0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -2, 0], [0, -3, 0]].find(q => deboutE(x + q[0], y + q[1], z + q[2])); if (!c) return oterEnnemi(e); e.p.set(x + c[0] + .5, y + c[1], z + c[2] + .5); e.chemin = []; }
    else if (voit && d < S.portee && Math.abs(dy) < 1.3) { tourne(); e.chemin = []; if (!e.repos) { e.etat = 'frappe'; e.t = 0; e.fait = false; e.recus = 0; bruitage(320, .16, .2, 4); } }
    else { if (e.cherche <= 0) { if (voit) versHeros(e); else if (!e.chemin.length) flanerE(e); } if (e.chemin.length && !(S.mur && e.repos > .5)) { e.vite = voit ? 1 : .55; avancerB(e, dt); marche2 = true; } else if (voit) tourne(); }
  }
  /* geste, lumière, image */
  if (e.etat === 'frappe') gesteE(e, 'Melee_1H_Attack_Chop', .45 / S.elan); else if (e.etat === 'touche') gesteE(e, 'Hit_A', 1.6); else if (e.etat === 'libre') { if (marche2) gesteE(e, 'Skeletons_Walking', S.v * e.vite * .95); else if (S.mur && !e.repos && voit) gesteE(e, 'Melee_Blocking'); else gesteE(e, 'Skeletons_Idle'); }
  e.g.position.copy(e.p); e.g.rotation.y += Math.atan2(Math.sin(e.face - e.g.rotation.y), Math.cos(e.face - e.g.rotation.y)) * (1 - Math.exp(-dt * 10)); e.g.visible = e.p.y < coupe && d < 60; if (e.g.visible) e.mixer.update(dt);
  const c = [Math.floor(e.p.x), Math.floor(e.p.y + .5), Math.floor(e.p.z)]; if (dedans(...c)) { const i = idx(...c), n = Math.min(1.15, Math.max(.3, courbe(ciel[i] / 15) * (1 - nuit * .7) + Math.pow(feu[i] / 15, 1.4) * .8 + .06)); e.mat.color.setRGB(n + e.rouge * 1.6, n * (1 - e.rouge * .5), n * (1 - e.rouge * .5)); }
}
const abrite = e => e.S.mur && e.etat === 'libre' && !e.repos;   // bouclier levé
function toucherE(e, force) {
  if (e.vie <= 0 || e.etat === 'leve' && e.t < .5) return; const n = Math.hypot(e.p.x - J.p.x, e.p.z - J.p.z) || 1, ux = (e.p.x - J.p.x) / n, uz = (e.p.z - J.p.z) / n;
  if (abrite(e)) { bruitage(2600, .16, .4, 5); vibrer(20); J.v.x -= ux * 5; J.v.z -= uz * 5; eclats(e.p.x - .5 - ux * .5, e.p.y + .9, e.p.z - .5 - uz * .5, ID.lampe, 5, .7); e.t = 0; e.vuMur = (e.vuMur || 0) + 1; if (e.vuMur % 4 === 1) dire('Son bouclier te repousse : esquive son coup, puis frappe', 3); return; }
  e.vie -= force; e.rouge = 1; bruitage(1100, .1, .5); bruitage(300, .14, .5); vibrer(18); eclats(e.p.x - .5, e.p.y + .7, e.p.z - .5, ID.blanc, 7, .9);
  if (e.vie > 0 && e.S.mur && ++e.recus > 2) { e.etat = 'libre'; e.repos = 0; J.v.x -= ux * 6; J.v.z -= uz * 6; }
  if (e.vie > 0) { if (!e.S.mur) { e.etat = 'touche'; e.t = 0; e.k = 0; e.chemin = []; e.sens.set(ux * 7, 0, uz * 7); } return; }
  e.etat = 'meurt'; e.t = 0; e.chemin = []; gesteE(e, 'Skeletons_Death', 1); [330, 247, 165].forEach((f, i) => tinter(f, i * .09, .2)); if (e.nid) e.nid.mort = true; const h = Math.random(); if (h < .5 || e.S.mur) laisserCoeur(e.p); else if (h < .8) poserParTerre(h < .65 ? ID.cuivre : ID.argent, 1, e.p);
}
let matCoeurE = null; function laisserCoeur(p) { if (!matCoeurE) { matCoeurE = new THREE.SpriteMaterial({ map: new THREE.TextureLoader().load(icones[CARESSER]), transparent: true }); matCoeurE.map.encoding = THREE.sRGBEncoding; } const m = new THREE.Sprite(matCoeurE); m.scale.setScalar(.5); scene.add(m); coeursSol.push({ m, p: p.clone(), t: 0 }); }
function majCoeursSol(dt) { for (let i = coeursSol.length - 1; i >= 0; i--) { const c = coeursSol[i]; c.t += dt; c.m.position.set(c.p.x, c.p.y + .5 + .08 * Math.sin(c.t * 4), c.p.z); c.m.visible = c.p.y < coupe && (c.t < 16 || Math.sin(c.t * 18) > 0); const pris = c.t > .5 && J.p.distanceTo(c.p) < 1 && vie < vieMax; if (pris) { guerir(2); [784, 1047].forEach((f, k) => tinter(f, k * .08, .25)); vibrer(10); } if (pris || c.t > 20) { scene.remove(c.m); coeursSol.splice(i, 1); } } }

/* ---------- se battre ---------- */
function plusProche(max) { let c = null, bd = max; for (const e of ennemis) { const d = loinE(e); if (e.vie > 0 && d < bd && Math.abs(e.p.y - J.p.y) < 1.7 && (vue === 'B' || Math.cos(Math.atan2(e.p.x - J.p.x, e.p.z - J.p.z) - J.yaw) > .6)) { c = e; bd = d; } } return c; }
function attaquer(tenu = true) { but = null; veut = tenu; if (coup < 0) coup = 0; if (vue === 'B' && proie) J.face = Math.atan2(proie.p.x - J.p.x, proie.p.z - J.p.z); }
function coupPorte() { const cap = vue === 'A' ? J.yaw : J.face; bruitage(1600, .08, .2); for (const e of [...ennemis]) if (loinE(e) < 2.05 + (e.S.mur ? .25 : 0) && Math.abs(e.p.y - J.p.y) < 1.7 && Math.cos(Math.atan2(e.p.x - J.p.x, e.p.z - J.p.z) - cap) > .45) toucherE(e, EPEES[epee].force * (bonus.pioche ? 1.5 : 1)); }
function majCombat(dt) {
  const avant = proie, arme0 = combat > 0; proie = etat === 'jeu' && !plan && !ligne && ennemis.length ? plusProche(avant ? 2.7 : 2.3) : null; combat = proie ? .9 : Math.max(0, combat - dt);
  if (avant && !proie) { lacher(); veut = false; souris.creuse = false; if (ouvrable === FRAPPER) { ouvrable = 0; boutons(); } }   // plus personne : on ne creuse pas dans la foulée
  if (arme0 !== combat > 0) { if (combat > 0) { if (epee) enMain = 'epee'; else icones[FRAPPER] = OUTILS[enMain]()[1]; } else if (enMain === 'epee') enMain = 'pioche'; if (enMain !== 'epee') icones[0] = OUTILS[enMain]()[1]; tenir(); }
}
function majEnnemis(dt) {
  if (!dt) return; if (!ennemisOui) { if (ennemis.length) renvoyerEnnemis(); return majCombat(dt); }
  for (const n of nids) { const d = Math.hypot(n.x - J.p.x, n.z - J.p.z), pres = d < (n.salle ? 13 : 15) && Math.abs(n.y - J.p.y) < 6; if (!n.e && !n.mort && pres && (!n.salle || dansSalle(n.salle, Math.floor(J.p.x), Math.floor(J.p.z)))) { n.e = creerEnnemi(n.sorte, n.x, n.y, n.z, { nid: n }); if (n.sorte === 'gardien') dire('Le gardien du temple se réveille !', 3); } else if (n.e && n.e.vie > 0 && d > 26) oterEnnemi(n.e); }
  if (nuitVoulue) { if ((nuitT -= dt) <= 0) { nuitT = 5; sortirLaNuit(); } } else for (const e of ennemis) if (e.nuit && e.vie > 0) { e.vie = 0; e.etat = 'meurt'; e.t = 0; gesteE(e, 'Skeletons_Death', 1); }
  for (const e of [...ennemis]) if (e.nuit && loinE(e) > 34) oterEnnemi(e); else majEnnemi(e, dt); majCoeursSol(dt); majCombat(dt);
}
/* le trait de vie du gardien, au-dessus de lui */
function majJauge() { const e = ennemis.find(e => e.S.mur && e.vie > 0 && e.etat !== 'leve' && loinE(e) < 12), j = $('jauge'); j.hidden = !e || etat !== 'jeu'; if (!e) return; j.lastElementChild.firstElementChild.style.width = Math.max(0, e.vie / e.S.vie * 100) + '%'; }
