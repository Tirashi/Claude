/* Le jouet doré : un par partie, enfoui dans un tas. Trouvé, il rejoint la vitrine de l'atelier (douze places), gardée d'une partie à l'autre dans atelier.carnet (« ors »).
   L'hôte le cache et le simule ; ses messages : { t: 'or', p } sa place, { t: 'or', q } trouvé par le joueur q ; l'invité demande { t: 'orpris' }. Tous les joueurs présents le gagnent.
   o = { i: numéro dans LISTE, e: 1 caché, 2 trouvé, p, q, b: corps (hôte), w: son monde, m: maillage, vol } */
'use strict';
const Or = (() => {
  const LISTE = ['casse', 'renne', 'ours', 'chat', 'toupie', 'robot', 'canard', 'tambour', 'course', 'lapin', 'epice', 'ballon'], FEM = ['toupie', 'course'];
  const VI = { x: 1.98, z: -LZ + .22, w: 1.12, bas: 1.12, pas: .38 }, sorte = i => SORTES.find(s => s.id === LISTE[i]), invite = () => Net.role === 'invite';
  const miens = () => LISTE.filter(id => (Sauve.carnet.ors || []).includes(id)), nom = i => `${sorte(i).n} doré${FEM.includes(LISTE[i]) ? 'e' : ''}`;
  let o = null, matOr = null, lueurs = null, tRepos = 0, tEnvoi = 0, neuf = false, dit = false; const v1 = V(), v2 = V(), q1 = new THREE.Quaternion(), envoye = V();
  const mat = () => matOr || (matOr = new THREE.MeshStandardMaterial({ color: lin('#ffae1c'), metalness: .3, roughness: .25, emissive: '#6a3400', emissiveIntensity: .7 }));

  /* ---------- la vitrine ---------- */
  const taille = s => Math.min(.31 / s.d.y, .3 / s.d.x, 1), creneauOr = i => { const s = sorte(i); return V(VI.x + (i % 3 - 1) * .355, VI.bas + .023 + (3 - (i / 3 | 0)) * VI.pas + s.d.y * taille(s) / 2, VI.z + .01); };
  function vitrine(D, { boite, solide, scene }) {   // appelée par meubles.js, dans le repère de la pièce
    const { x, z, w, bas, pas } = VI, B = '#8a3a24', haut = bas + 4 * pas, P = .36;
    boite(w + .1, bas - .02, P, B, x, (bas - .02) / 2, z); boite(w + .16, .08, P + .06, '#6f2c1b', x, .04, z); for (const a of [-1, 1]) { boite(w / 2 - .06, bas - .24, .02, '#a34a2f', x + a * w / 4, bas / 2, z + P / 2 + .01); boite(.035, .12, .035, '#f0b233', x + a * .06, bas / 2 + .1, z + P / 2 + .03); }
    boite(w, haut - bas, .03, '#8f4a55', x, (haut + bas) / 2, z - P / 2 + .02); for (const a of [-1, 1]) boite(.05, haut - bas + .04, P, B, x + a * (w / 2 + .025), (haut + bas) / 2, z); for (let r = 0; r < 5; r++) boite(w, .045, r && r < 4 ? P - .06 : P, r && r < 4 ? '#c98345' : B, x, bas + r * pas, z);
    boite(w + .2, .07, P + .08, '#6f2c1b', x, haut + .055, z); solide(w / 2 + .05, haut / 2, P / 2, x, haut / 2, z);
    { const c = toile(640, 96), g = c.getContext('2d'); g.fillStyle = '#f0b233'; g.fillRect(0, 0, 640, 96); g.fillStyle = '#4a2314'; g.font = "800 60px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Les jouets dorés', 320, 53); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .15), affiche(tex(c))); m.position.set(x, haut + .165, z + P / 2 - .02); boite(1.04, .18, .03, '#6f2c1b', x, haut + .165, z + P / 2 - .04); scene.add(m); }
    const vitre = new THREE.Mesh(new THREE.PlaneGeometry(w, haut - bas), new THREE.MeshStandardMaterial({ color: '#bfe0ff', transparent: true, opacity: .1, roughness: .1, depthWrite: false })); vitre.position.set(x, (haut + bas) / 2, z + P / 2 - .01); scene.add(vitre);
    D.vitrine = { scene, l: [], cle: null }; remplir(D);
  }
  /* les trouvés en or, les autres en ombre : deux maillages, refaits quand la collection change */
  function remplir(D) {
    const W = D && D.vitrine; if (!W) return; const m = miens(), cle = m.join(); if (W.cle === cle) return; W.cle = cle; for (const x of W.l) { W.scene.remove(x); x.geometry.dispose(); } W.l = [];
    const noir = W.noir || (W.noir = new THREE.MeshStandardMaterial({ color: '#1d0d10', roughness: 1 }));
    for (const or of [true, false]) { const l = LISTE.map((id, i) => i).filter(i => m.includes(LISTE[i]) === or); if (!l.length) continue; const x = new THREE.Mesh(fusion(l.map(i => { const s = sorte(i), e = taille(s), p = creneauOr(i); return [s.g.clone().scale(e, e, e), null, p.x, p.y, p.z]; })), or ? mat() : noir); W.scene.add(x); x.updateMatrixWorld(true); W.l.push(x); }
    D.bouge = true;
  }

  /* ---------- le cacher ---------- */
  function sansCorps() { if (o && o.b) { o.w.removeRigidBody(o.b); o.b = null; } }
  function vider() { sansCorps(); if (o && o.m.parent) o.m.parent.remove(o.m); o = null; dit = false; if (lueurs) lueurs.count = 0; remplir(S[0]); }
  function mettre(i, e, p, q) { vider(); o = { i, e, p: V(...p), q: new THREE.Quaternion(...q).normalize(), b: null, m: new THREE.Mesh(sorte(i).g, mat()), vol: null }; o.m.castShadow = true; if (e !== 1) return; montrer(); if (!invite()) corpsOr(); }
  function montrer() { o.m.position.copy(o.p); o.m.quaternion.copy(o.q); const D = S[salleDe(o.p)]; if (o.m.parent !== D.scene) D.scene.add(o.m); D.bouge = true; }
  function corpsOr() {
    sansCorps(); const s = sorte(o.i), { x, y, z } = o.p; o.w = monde; o.b = monde.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z).setRotation(o.q).setLinearDamping(.3).setAngularDamping(.8)); o.gel = false;
    monde.createCollider((s.boule ? RAPIER.ColliderDesc.ball(s.d.x / 2) : RAPIER.ColliderDesc.roundCuboid(Math.max(.01, s.d.x * .46 - .015), Math.max(.01, s.d.y * .47 - .015), Math.max(.01, s.d.z * .46 - .015), .015)).setDensity(120).setFriction(.65).setCollisionGroups(GR(G_JOUET, 0xffff)), o.b); }
  function cacher() {   // pendant que les jouets tombent : les suivants l'enfouissent. De préférence un qui manque à la vitrine
    if (o || invite()) return; const m = miens(), l = LISTE.map((id, i) => i), k = l.filter(i => !m.includes(LISTE[i])), c = k.length ? k : l, D = S[Math.random() * S.length | 0], a = Math.random() * 6.3, r = Math.random() * .7;
    mettre(c[Math.random() * c.length | 0], 1, [D.X0 + Math.sin(a) * r, 1.6, D.Z0 + .1 + Math.cos(a) * r], [0, 0, 0, 1]); }
  const r3 = x => Math.round(x * 1000) / 1000, place = () => [...o.p.toArray(), ...o.q.toArray()].map(r3), sauver = () => o ? [o.i, o.e, ...place()] : null;
  /* avant : le jouet que je cherchais quand la liaison a coupé ; trouvé pendant ce temps, je le gagne quand même */
  function lire(l, avant = -1) { if (Array.isArray(l) && l.length === 9 && l.every(Number.isFinite) && LISTE[l[0]]) { const manque = l[1] === 2 && l[0] === avant; mettre(l[0], l[1] === 2 && !manque ? 2 : 1, l.slice(2, 5), l.slice(5)); if (manque) gagner(-1); } else if (!invite()) cacher(); }   // les parties d'avant n'en ont pas

  /* ---------- le trouver ---------- */
  function trouver(n) { if (!o || o.e !== 1) return; if (Net.role === 'hote') Net.tous({ t: 'or', q: n }); gagner(n); }
  function gagner(n) {
    if (!o || o.e !== 1) return; o.e = 2; sansCorps(); hudSale = true; const m = miens(); neuf = !m.includes(LISTE[o.i]); if (neuf) { Sauve.carnet.ors = [...m, LISTE[o.i]]; Sauve.noter(); }
    o.vol = { t: 0, p0: o.p.clone(), q0: o.q.clone(), k: 0 }; jaillir(o.p, 26); Sons.jouer('trouve'); const A = Net.autres.get(n), k = miens().length, qui = n === Net.moi ? 'Trouvé' : `${A && A.nom || 'Un lutin'} a trouvé le jouet doré`;
    dire(`${qui} : ${nom(o.i).toLowerCase()} ! ${!neuf ? 'Tu l’avais déjà dans ta vitrine' : k === 12 ? 'Ta vitrine est complète, bravo !' : `Il rejoint ta vitrine : ${k} sur 12`}`, 5); }
  function recu(m) { if (!o) return; if (m.q != null) return gagner(m.q); if (o.e === 1 && Array.isArray(m.p) && m.p.length === 7 && m.p.every(Number.isFinite)) { o.p.set(...m.p); o.q.set(...m.p.slice(3)); montrer(); } }
  const suivreOr = () => { if (o && o.b) { o.p.copy(o.b.translation()); o.q.copy(o.b.rotation()); montrer(); } };   // les tas se sont posés d'un coup, sans image
  function relever() { if (o && o.e === 1) corpsOr(); }   // l'hôte est parti : c'est moi qui le simule
  function oublier() { if (!o) return; sansCorps(); if (o.m.parent) o.m.parent.remove(o.m); o = null; }

  /* ---------- viser, cliquer, dire ---------- */
  function rayon(c, d, p, r, max) { v2.copy(p).sub(c); const al = v2.dot(d); if (al < 0 || al > max) return null; const pe = Math.sqrt(Math.max(0, v2.lengthSq() - al * al)); return pe > r ? null : al + pe * 1.2; }
  function viser(c, d, max, bs, dc) {   // bs, dc : à quelle distance on vise déjà un jouet, un casier ; un jouet posé dessus passe devant lui
    if (o && o.e === 1 && salleDe(o.p) === ici) { const t = rayon(c, d, o.p, Math.max(.16, sorte(o.i).r3 * 1.1), max); if (t != null && t < bs && t < dc + .75) return { o: 1 }; }
    if (ici || bs < 1e8 || dc < 1e8 || !S[0].vitrine) return null; v1.set(S[0].X0 + VI.x, borne(c.y + d.y * 1.5, VI.bas + .2, VI.bas + 1.3), S[0].Z0 + VI.z); return rayon(c, d, v1, .55, max + .6) != null ? { v: 1 } : null; }
  const cache = () => !!o && o.e === 1, texte = c => c.o ? [nom(o.i), 'Clic : le prendre'] : ['La vitrine des jouets dorés', `${miens().length} sur 12`];
  function clic(c) { if (c.o) { if (invite()) Net.versHote({ t: 'orpris' }); else trouver(0); } else dire(cache() ? 'Un jouet doré est enfoui dans un tas : guette les éclats' : miens().length === 12 ? 'Les douze jouets dorés sont là !' : 'Un autre jouet doré sera caché dans la prochaine partie', 3); }
  const ligne = () => o ? `<div class="quete"><span>Jouet doré</span><span>${o.e === 2 ? 1 : 0}/1</span></div>` : '';
  const bilan = () => !o ? null : o.e === 2 ? `Le jouet doré retrouvé : ${nom(o.i).toLowerCase()} (${miens().length} sur 12 dans ta vitrine)` : 'Le jouet doré est resté caché : une autre fois !';
  /* tout est rangé et il est encore là : on laisse un moment pour le prendre */
  function attendre() { if (!cache()) return false; if (!dit) { dit = true; dire(`Il reste quelque chose qui brille par terre${grande ? ' : ' + SALLES[salleDe(o.p)].n.toLowerCase() : ''} !`, 5); } return true; }

  /* ---------- chaque image ---------- */
  function image(dt, jeu, fige) {
    if (!o || fige) return; if (Fin.en) { sansCorps(); if (o.m.parent) o.m.parent.remove(o.m); o.vol = null; if (lueurs) lueurs.count = 0; remplir(S[0]); return; }
    if (o.b) bougerOr(dt); if (o.vol) voler(dt); if (jeu) luire(); }
  function bougerOr(dt) {
    const g = !!S[salleDe(o.p)].gel; if (g !== o.gel) { o.gel = g; o.b.setEnabled(!g); } if (g) return; const p = o.b.translation(), q = o.b.rotation();
    if (p.y < -1 || Math.abs(p.x) > (grande ? 2 : 1) * (LX + .5) || Math.abs(p.z) > (grande ? 2 : 1) * (LZ + .5)) { const D = S[salleDe(o.p)]; o.b.setTranslation({ x: D.X0, y: 1.5, z: D.Z0 + 1 }, true); o.b.setLinvel({ x: 0, y: 0, z: 0 }, true); return; }
    if (v1.copy(p).distanceToSquared(o.p) > 1e-6 || Math.abs(o.q.dot(q1.copy(q))) < .99999) { o.p.copy(p); o.q.copy(q); montrer(); }
    if ((tRepos -= dt) < 0) { tRepos = .3; const v = o.b.linvel(); if (v.x * v.x + v.y * v.y + v.z * v.z < .02) { o.b.setLinvel({ x: 0, y: 0, z: 0 }, false); o.b.setAngvel({ x: 0, y: 0, z: 0 }, false); } }
    if (Net.role === 'hote' && (tEnvoi -= dt) < 0 && envoye.distanceToSquared(o.p) > 1e-5) { tEnvoi = .1; envoye.copy(o.p); Net.tous({ t: 'or', p: place() }); } }
  /* il monte en tournant sur lui-même, puis file à la vitrine si on est dans l'atelier, sinon vers nous */
  function voler(dt) {
    const F = o.vol, m = o.m, sa = salleDe(F.p0); F.t += dt; S[sa].bouge = true; const u = borne(F.t / 1.3, 0, 1), e = 1 - (1 - u) ** 3, w = borne((F.t - 1.5) / 1, 0, 1), f = w * w * (3 - 2 * w), k = taille(sorte(o.i));
    v1.copy(F.p0).y = Math.max(F.p0.y + .75, 1.15); m.position.lerpVectors(F.p0, v1, e); m.quaternion.copy(F.q0).slerp(q1.set(0, 0, 0, 1), e); m.rotateY(F.t * 5 * (1 - f)); let g = 1 + .35 * e;
    if (w > 0) { if (sa === 0 && S[0].vitrine) { v2.copy(creneauOr(o.i)).add(tv.set(S[0].X0, 0, S[0].Z0)); g += (k - g) * f; } else { v2.copy(cam.position).y -= .4; g *= 1 - f; } m.position.lerp(v2, f); m.position.y += Math.sin(f * Math.PI) * .25; } m.scale.setScalar(Math.max(.001, g));
    if (w >= 1) { o.vol = null; if (sa === 0) { jaillir(m.position, 16); Sons.jouer('repare'); } if (m.parent) m.parent.remove(m); remplir(S[0]); if (neuf && miens().length === 12) Sons.jouer('rayon'); } }
  /* des éclats montent du tas au-dessus de lui, visibles de près seulement */
  function luire() {
    if (!lueurs) { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? .012 : .06, a = i * Math.PI / 4; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } lueurs = new THREE.InstancedMesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: '#ffe27a', toneMapped: false, side: THREE.DoubleSide }), 3); lueurs.frustumCulled = false; }
    if (lueurs.parent !== suit) suit.add(lueurs); let n = 0; const d = cam.position.distanceTo(o.p);
    if (o.e === 1 && salleDe(o.p) === ici && d < 5) for (let i = 0; i < 3; i++) { const t = temps / 2.4 + i / 3, u = t % 1, a = Math.floor(t) * 2.4 + i * 2; o3.position.set(o.p.x + Math.sin(a) * .1, o.p.y + .1 + u * .55, o.p.z + Math.cos(a) * .1); o3.quaternion.copy(cam.quaternion); o3.rotateZ(u * 1.5); o3.scale.setScalar(Math.max(.001, Math.sin(u * Math.PI) * Math.min(1, (5 - d) / 1.5))); o3.updateMatrix(); lueurs.setMatrixAt(n++, o3.matrix); }
    lueurs.count = n; lueurs.instanceMatrix.needsUpdate = true; }
  return { LISTE, vitrine, vider, cacher, sauver, lire, suivre: suivreOr, trouver, recu, relever, oublier, viser, texte, clic, ligne, bilan, attendre, image, miens, get cache() { return cache(); }, get o() { return o; } };
})();
