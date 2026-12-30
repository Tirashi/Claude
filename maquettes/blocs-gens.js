/* Les habitants de la maquette « Île en blocs », d'après Dragon Quest Builders : Basile, le fermier, puis Gaspard, le mineur (personnages de KayKit).
   « habitants » les contient tous ; « gens » est celui dont on s'occupe : majGens les prend un par un, et les gestes, trajets et rendez-vous parlent toujours de lui.
   Basile s'installe quand une pièce fermée et éclairée a un lit, y dort la nuit, se sert des meubles le jour,
   s'occupe du potager, cuisine avec les légumes des coffres, et demande les pièces qui manquent ; quand son souhait est exaucé, il remercie avec un cadeau.
   Gaspard vient quand on a parlé à Basile et qu'il reste un lit libre ; il creuse le minerai à découvert et le rapporte au coffre. */
let gens = null, gensT = 1, litJoueur = -1; const habitants = [], bati = new Set();   // litJoueur : le lit où le joueur a dormi ; bati : les cases posées par le joueur, auxquelles Gaspard ne touche pas
const MARCHE = 1.7; let prevG = null, luG = [];   // prevG : une place par case du monde ; luG : celles qui ont servi, seules à effacer
/* ce qu'il souhaite, dans l'ordre : la pièce, ce qu'il dit, son cadeau */
const SOUHAITS = [
  ['cuisine', 'J’ai une faim de loup ! Si seulement il y avait une cuisine…', 'torche', 4], ['manger', 'Manger debout, ce n’est pas une vie. Une salle à manger, ce serait bien.', 'verre', 8],
  ['lecture', 'J’aimerais lire le soir. Tu me ferais une bibliothèque ?', 'lanterne', 2], ['salon', 'Et un salon, pour se reposer dans un bon fauteuil ?', 'lampe', 4], ['reserve', 'Il faudrait une réserve pour ranger tout ça.', 'dynamite', 3]];
const SOUHAITS_MINEUR = [
  ['atelier', 'Je rapporte du minerai, mais il nous faudrait un atelier pour en faire quelque chose !', 'dynamite', 4], ['taverne', 'Après la mine, rien ne vaut une taverne. Tu nous en ferais une ?', 'argent', 6], ['dortoir', 'Un grand dortoir pour toute l’équipe, ce serait chouette !', 'or', 4]];
const MERCI = ['Merci ! C’est exactement ce que je voulais.', 'Oh, c’est magnifique ! Merci !', 'Tu bâtis drôlement bien. Merci !'];
const complete = p => !p.manque.length && [...p.cases].length >= MINI, exauce = cle => { const t = TYPES.find(t => t.cle === cle); return [...pieces.values()].some(p => complete(p) && t.faut.every(([l, n]) => compte(p.n, l) >= n)); };
/* qui vient, dans l'ordre d'arrivée ; son métier au départ, ce qu'il aime, et ses étoiles (voir blocs-metiers.js) */
const PROFILS = [
  { nom: 'Basile', kit: 'gens', chapeau: /Hat/, souhaits: SOUHAITS, bonjour: 'Merci pour le lit !', metier: 'culture', gout: 'culture', notes: { culture: 3, mine: 1, bois: 1, elevage: 2 } },
  { nom: 'Gaspard', kit: 'mineur', chapeau: /helmet/, souhaits: SOUHAITS_MINEUR, bonjour: 'Je suis mineur. Un bon lit, un filon, et je suis heureux !', metier: 'mine', gout: 'mine', notes: { culture: 1, mine: 3, bois: 2, elevage: 1 } }];
const souhait = () => gens && gens.souhaits.find(s => !gens.faits.has(s[0])) || null;

/* ---------- marcher : cases où l'on tient debout, et le plus court chemin ---------- */
const libreG = (x, y, z) => { if (!dedans(x, y, z)) return false; const t = M[idx(x, y, z)]; return !t || !!passe[t]; };
const debout = (x, y, z) => libreG(x, y, z) && libreG(x, y + 1, z) && porteur(x, y - 1, z) && lire(x, y - 1, z) !== ID.lave, plante = (x, y, z) => cultures.has(idx(x, y - 1, z));
const caseG = i => [i % L, Math.floor(i / COL), Math.floor(i / L) % L];
/* parcourt de proche en proche ; s'arrête à la première case qui convient et rend le chemin, ou rend toutes les cases atteintes si « test » est vide */
let dansRangs = false;   // au travail, il passe entre les plantes ; sinon il les contourne
function parcourir(d, test, max = 3500) {
  if (!debout(...d)) return null; if (!prevG) prevG = new Int32Array(M.length).fill(-2); for (const i of luG) prevG[i] = -2; const o = luG = [idx(...d)]; prevG[o[0]] = -1;
  for (let k = 0; k < o.length && k < max; k++) {
    const i = o[k], [x, y, z] = caseG(i), dedansR = dansRangs || plante(x, y, z); if (test && test(x, y, z)) { const c = []; for (let j = i; prevG[j] !== -1; j = prevG[j]) c.push(caseG(j)); return c.reverse(); }
    for (const [a, , c] of [DIR[0], DIR[1], DIR[4], DIR[5]]) for (const h of [0, 1, -1]) { const u = x + a, v = y + h, w = z + c; if (!debout(u, v, w) || !dedansR && plante(u, v, w) || h > 0 && !libreG(x, y + 2, z) || h < 0 && !libreG(u, y + 1, w)) continue; const j = idx(u, v, w); if (prevG[j] === -2) { prevG[j] = i; o.push(j); } break; }
  }
  return test ? null : o.map(caseG);
}
const voisinG = (x, y, z) => (u, v, w) => v === y && Math.abs(u - x) + Math.abs(w - z) === 1, ouG = () => [Math.floor(gens.p.x), Math.floor(gens.p.y + .3), Math.floor(gens.p.z)];
/* tous les meubles d'une sorte dans les pièces complètes */
function meublesDe(...cles) { const l = []; for (const p of pieces.values()) if (complete(p)) for (const q of p.cases) { const t = M[q + p.y * COL]; if (t && cles.includes(B[t].cle)) l.push([q % L, p.y, Math.floor(q / L), t]); } return l; }

/* ---------- arriver ---------- */
const memeLit = m => idx(m[0], m[1], m[2]), litsLibres = () => meublesDe('lit').filter(m => memeLit(m) !== litJoueur && !habitants.some(h => h.lit === memeLit(m)));
/* son lit à lui ; s'il a disparu, un autre qui n'est à personne */
function monLit() { const q = gens.maison > -1 && litDuPanneau(gens); if (q) { gens.lit = memeLit(q); return q; } const m = meublesDe('lit').find(m => memeLit(m) === gens.lit) || litsLibres()[0] || null; gens.lit = m ? memeLit(m) : -1; return m; }
function accueillir() {
  const profil = PROFILS.find(p => !habitants.some(h => h.nom === p.nom)); if (!profil || habitants.length && (nuitVoulue || !habitants.every(h => h.connu))) return false; if (!habitants.length && !litsLibres().length) litJoueur = -1;
  for (const h of habitants) { gens = h; monLit(); }
  for (const [x, y, z] of litsLibres()) {
    const v = [DIR[0], DIR[1], DIR[4], DIR[5]].map(([a, , c]) => [x + a, y, z + c]).find(c => debout(...c)); if (!v) continue; const dedansP = new Set([...pieces.values()].flatMap(p => [...p.cases])), l = parcourir(v).filter(([a, b, c]) => !dedansP.has(a + c * L) && ciel[idx(a, b + 1, c)] > 12), loin = l.filter(([a, , c]) => Math.hypot(a - x, c - z) > 8 && Math.hypot(a - J.p.x, c - J.p.z) > 3), d = loin[0] || l[l.length - 1]; if (!d) continue;
    const kit = KIT[profil.kit], s = corps(kit, [new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true })]), g = new THREE.Group(), o = heros.getObjectByName('ombre').clone(); g.add(s.g, o); scene.add(g);
    const e = document.createElement('button'), n = PROFILS.indexOf(profil); e.className = 'bulle'; e.id = n ? 'bulle' + (n + 1) : 'bulle'; e.hidden = true; $('bulles').append(e); s.actes.Frappe = s.mixer.clipAction(gestes.Frappe.getClip()); s.actes.Frappe.timeScale = CYCLE / PIOCHE; s.actes.Walking_A.timeScale = MARCHE / FOULEES.Walking_A; s.actes.Running_A.timeScale = MARCHE * 1.8 / FOULEES.Running_A;
    const h = gens = { ...s, ...profil, icone: icones[-1 - n], bulle: e, xp: notesDe(profil.notes), maison: -1, rien: false, html: '', lit: idx(x, y, z), chapeau: s.g.children.filter(o => o.isSkinnedMesh)[Object.keys(kit).findIndex(k => profil.chapeau.test(k))], g, ombre: o, p: V(d[0] + .5, d[1], d[2] + .5), face: 0, geste: '', chemin: [], fin: null, suite: null, panier: new Map(), taches: 0, faim: .7, plats: 0, mange: 0, tenu: null, etat: 'attend', t: 0, salut: 0, parle: 0, dit: '', faits: new Set(), coeurs: 0, connu: false, verif: 1 }; habitants.push(gens); e.onclick = () => { gens = h; loinG() > 5 ? dire('Approche-toi pour lui parler', 1.4) : parler(); }; g.position.copy(gens.p); gesteG('Idle_A');
    annoncer('Un habitant arrive', gens.nom); allerA(voisinG(x, y, z), () => attendre(2)); return true;
  }
  return false;
}
function annoncer(petit, grand) { const e = $('fete'); e.innerHTML = `<img src="${gens.icone}" alt=""><span><small>${petit}</small><strong>${grand}</strong></span>`; e.hidden = false; e.classList.remove('va'); void e.offsetWidth; e.classList.add('va'); clearTimeout(feteT); feteT = setTimeout(() => { e.hidden = true; }, 3200); [659, 784, 988].forEach((f, i) => tinter(f, i * .1, .3)); }
function partir() { tenirG(null); scene.remove(gens.g); gens.mixer.stopAllAction(); gens.bulle.remove(); habitants.splice(habitants.indexOf(gens), 1); gens = null; }
function viderGens() { while (habitants.length) { gens = habitants[0]; partir(); } gens = null; gensT = 1; litJoueur = -1; bati.clear(); }

/* ---------- agir ---------- */
function gesteG(n) { if (gens.geste === n) return; const a = gens.actes[gens.geste], b = gens.actes[n]; gens.geste = n; b.reset().play(); if (a) a.crossFadeTo(b, .2); }
function attendre(s, geste = 'Idle_A', suite = null) { gens.etat = 'attend'; gens.t = s; gens.suite = suite; gens.chemin = []; gens.pose = null; gesteG(geste); }
function allerA(test, fin, max) { const c = parcourir(ouG(), test, max); if (!c) return false; gens.etat = 'marche'; gens.but = test; gens.suite = null; gens.chemin = c; gens.fin = fin; gens.de = gens.p.clone(); gens.k = 0; gens.pose = null; return true; }
const versG = (x, z) => { gens.face = Math.atan2(x + .5 - gens.p.x, z + .5 - gens.p.z); };
/* s'installer sur un meuble : pose = le meuble, où se mettre et le geste */
const prisG = ([x, y, z]) => habitants.some(h => h !== gens && h.pose && h.pose.x === x && h.pose.y === y && h.pose.z === z);   // quelqu'un d'autre y est déjà
function sInstaller([x, y, z, t], etat, s) {
  if (lire(x, y, z) !== t || prisG([x, y, z])) return attendre(1); const r = tours.get(idx(x, y, z)) || 0, [a, c] = recul(r), lit = etat === 'dort'; gens.etat = etat; gens.t = s; gens.pose = { x, y, z, t, de: gens.p.clone(), k: 0, retour: ouG(), va: lit ? V(x + .5 + a * LIT_Z, y + LIT_Y, z + .5 + c * LIT_Z) : V(x + .5 - a * SIEGE[B[t].cle][1], y + SIEGE[B[t].cle][0], z + .5 - c * SIEGE[B[t].cle][1]) };
  gens.face = r * QUART; gesteG(lit ? 'Lie_Idle' : 'Sit_Chair_Idle');
}
const LIT_Y = .36, LIT_Z = .06, SIEGE = { chaise: [0, .02], fauteuil: [0, .06] };
function seLever() { const [x, y, z] = gens.pose.retour; gens.p.set(x + .5, y, z + .5); gens.pose = null; finirRepas(); if (!debout(x, y, z)) replacer(); attendre(1.2); }
/* le sol ou la place a changé sous ses pieds : la case libre la plus proche */
function replacer() { const [x, y, z] = ouG(); let b = null, bd = 1e9; for (let j = -8; j <= 4; j++) for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k++) { const d = Math.hypot(i, j * .6, k); if (d < bd && debout(x + i, y + j, z + k)) { bd = d; b = [x + i, y + j, z + k]; } } if (!b) { eclats(x, y, z, ID.feuilles, 12); partir(); return false; } gens.p.set(b[0] + .5, b[1], b[2] + .5); gens.chemin = []; return true; }
function seCoucher() { gens.vider = nombreP() > 0; const m = monLit(); if (m && allerA(voisinG(...m), () => sInstaller(m, 'dort', 1e9))) return; gens.sansLit = true; attendre(6); }
function sOccuper() {
  if (nuitVoulue) { tenirG(null); return seCoucher(); } gens.sansLit = false; const v = gens.vider; gens.vider = false; if (v && ranger() || METIERS[gens.metier].travail()) return; tenirG(null); const l = [], tire = a => a.sort(() => Math.random() - .5)[0], ch = tire(meublesDe('chaise', 'fauteuil').filter(m => !prisG(m))), ma = gens.metier === 'culture' && tire(meublesDe('marmite')), bi = tire(meublesDe('biblio'));
  if (ch) l.push(() => allerA(voisinG(...ch), () => sInstaller(ch, 'assis', 10 + Math.random() * 8))); if (ma) l.push(() => allerA(voisinG(...ma), () => { attendre(6, 'Working_A'); versG(ma[0], ma[2]); })); if (bi) l.push(() => allerA(voisinG(...bi), () => { attendre(6, 'Interact'); versG(bi[0], bi[2]); }));
  l.push(flaner, flaner); while (l.length) if (l.splice(Math.floor(Math.random() * l.length), 1)[0]()) return; attendre(3);
}
function flaner() { const c = parcourir(ouG(), null, 260); if (!c || c.length < 2) return false; const [x, y, z] = c[Math.floor(Math.random() * c.length)]; if (habitants.some(h => h !== gens && Math.hypot(h.p.x - x - .5, h.p.z - z - .5) < 1)) return false; return allerA((u, v, w) => u === x && v === y && w === z, () => attendre(2 + Math.random() * 3)); }
function marcherG(dt) {
  const w = gens.chemin[0]; if (!w) { const f = gens.fin; gens.fin = null; attendre(.5); if (f) f(); return; }
  if (gens.k === 0) { if (!debout(...w)) { if (!allerA(gens.but, gens.fin, DEHORS)) attendre(1); return; } gens.de = gens.p.clone(); }
  const dx = J.p.x - gens.p.x, dz = J.p.z - gens.p.z; if (Math.hypot(dx, dz) < .75 && Math.abs(J.p.y - gens.p.y) < 1.5 && dx * (w[0] + .5 - gens.p.x) + dz * (w[2] + .5 - gens.p.z) > 0 && (gens.bloque = (gens.bloque || 0) + dt) < 1.5) return gesteG('Idle_A'); else if (Math.hypot(dx, dz) > 1) gens.bloque = 0;   // il attend un instant que le héros se pousse
  gesteG(nuitVoulue ? 'Running_A' : 'Walking_A'); const d = gens.de, n = Math.hypot(w[0] + .5 - d.x, w[2] + .5 - d.z) || 1; gens.k = Math.min(1, gens.k + dt * MARCHE * (nuitVoulue ? 1.8 : 1) / n); const k = gens.k, h = w[1] - d.y, q = h > 0 ? borne(k / .55, 0, 1) : borne((k - .45) / .4, 0, 1);
  gens.p.set(d.x + (w[0] + .5 - d.x) * k, d.y + h * q * (2 - q) + (h > .5 ? Math.sin(q * Math.PI) * .12 : 0), d.z + (w[2] + .5 - d.z) * k); versG(w[0], w[2]); if (k >= 1) { gens.chemin.shift(); gens.k = 0; }
}

/* ---------- le potager : récolter ce qui est mûr, ressemer, arroser ce qui est sec, ranger au coffre ---------- */
const PATIENCE = 12, PANIER = 12, SUITE = 6, REPOS = 25;   // secondes laissées au joueur avant de récolter, légumes portés au plus, tâches d'affilée, puis secondes de repos
const nombreP = () => [...gens.panier.values()].reduce((a, b) => a + b, 0), aCueillir = p => p.t >= 1 && p.mur > PATIENCE && nombreP() < PANIER, aSoif = (p, i) => p.t < 1 && M[i] === ID.labour;
/* la terre à travailler depuis cette case : devant, derrière, à côté */
const terreG = (x, y, z, veut) => { for (const [a, , c] of [DIR[0], DIR[1], DIR[4], DIR[5]]) { const i = idx(x + a, y - 1, z + c), p = dedans(x + a, y - 1, z + c) && cultures.get(i); if (p && veut(p, i)) return p; } return null; };
function jardiner() {
  if (gens.taches >= SUITE) { gens.taches = 0; gens.repos = REPOS; } if (nuitVoulue || gens.repos > 0) return false;
  for (const veut of [aCueillir, aSoif]) { if (![...cultures].some(([i, p]) => veut(p, i))) continue; for (const r of [false, true]) { dansRangs = r; const ok = allerA((x, y, z) => !!terreG(x, y, z, veut), () => travailler(veut)); dansRangs = false; if (ok) { gens.taches++; tenirG(veut === aSoif ? 'seau' : null); return true; } } }
  gens.taches = 0; return false;
}
const continuer = () => { if (!jardiner() && !ranger()) sOccuper(); };
function travailler(veut) {
  const p = terreG(...ouG(), veut); if (!p) return continuer(); versG(p.x, p.z); const i = idx(p.x, p.y, p.z), cueille = veut === aCueillir, geste = cueille ? 'PickUp' : 'Interact', fort = Math.max(0, 1 - loinG() / 16), k = vif();
  attendre(.55 / k, geste, () => {
    if (cultures.get(i) !== p || !veut(p, i)) return continuer();
    if (cueille) { const l = LEGUMES[p.k]; gens.panier.set(l.id, (gens.panier.get(l.id) || 0) + l.n + enPlus()); feuillage(p, 6); envoler(p, gens.p); semer(p, p.k); bruitage(700, .1, .3 * fort + .001); }
    else { arrosees.set(i, GOUTTE); M[i] = ID.mouille; salir(p.x, p.z); eclats(p.x, p.y + 1, p.z, ID.fauteuil, 9, .6); bruitage(1100, .3, .25 * fort + .001); }
    gagner('culture'); attendre(.6 / k, geste, continuer);
  });
}
/* le coffre le plus proche où il reste de la place */
const placeC = (c, t) => { const i = c.findIndex(q => q && q.t === t); return i < 0 ? c.indexOf(null) : i; };
function ranger() {
  const plein = nombreP() >= SACOCHE; if (!nombreP()) { gens.sansCoffre = false; return false; } const pretC = (x, y, z) => { const c = lire(x, y, z) === ID.coffre && coffres.get(idx(x, y, z)); return c && [...gens.panier.keys()].some(t => placeC(c, t) >= 0) ? c : null; };
  const autour = (x, y, z) => [DIR[0], DIR[1], DIR[4], DIR[5]].map(([a, , b]) => [x + a, y, z + b]).find(q => pretC(...q)); let ok = false; for (const r of [false, true]) { dansRangs = r; ok = ok || allerA((x, y, z) => !!autour(x, y, z), () => { const q = autour(...ouG()); if (!q) return attendre(1); versG(q[0], q[2]); attendre(.6, 'Interact', () => { if (plein && gens.metier !== 'culture') gens.repos = REPOS; deposerG(q, pretC(...q)); }); }); } dansRangs = false; gens.sansCoffre = !ok; if (ok) tenirG([...gens.panier.keys()][0]); return ok;
}
function deposerG([x, y, z], c) {
  if (!c) return attendre(1); if (fiche && fiche.i === idx(x, y, z)) return attendre(1, 'Idle_A', () => deposerG([x, y, z], lire(x, y, z) === ID.coffre && coffres.get(idx(x, y, z))));   // le joueur regarde dedans : il attend
  const mis = []; for (const [t, n] of [...gens.panier]) { const i = placeC(c, t); if (i < 0) continue; c[i] = { t, n: n + (c[i] ? c[i].n : 0) }; gens.panier.delete(t); mis.push([t, n]); }
  tenirG(null); eclats(x, y + .6, z, ID.lampe, 6, .7); if (loinG() < 14) { bruitage(500, .25, .3); direG(mis.some(([t]) => plat(t)) ? 'Je t’ai laissé un plat au coffre.' : 'Au coffre !', mis.some(([t]) => plat(t)) ? 5 : 3, listeG(mis)); } attendre(1);
}
const listeG = l => l.map(([t, n]) => `<i><img src="${icones[t]}" alt="${B[t].nom}">+ ${n}</i>`).join('');
/* ce qu'il a en main : le seau, un légume ou rien */
function tenirG(quoi) {
  if (gens.enMain === quoi) return; gens.enMain = quoi; const o = gens.os.find(b => b.name === 'handslotr'); if (gens.tenu) gens.tenu.parent.remove(gens.tenu); gens.tenu = gens.surTable = null; if (!quoi) return;
  if (quoi === 'pioche' || quoi === 'hache') { const m = gens.tenu = new THREE.Mesh(quoi === 'hache' ? geosHache[0] : geoPioche, matP); m.scale.setScalar(.42); m.rotation.set(-.25, 1.75, .25); m.position.set(0, -.1, 0); o.add(m); return; }
  const g = quoi === 'seau' ? geos.seau || (geos.seau = geoKit(KIT.seau, KIT.seau.k)) : geos[quoi] || geoBloc(quoi); gens.tenu = new THREE.Mesh(g, matP); g.computeBoundingBox(); const b = g.boundingBox, q = b.getSize(V()), k = (quoi === 'seau' ? .62 : .5) / Math.max(q.x, q.y, q.z); gens.taille = k; gens.tenu.scale.setScalar(k); o.add(gens.tenu);
}

/* ---------- la mine : creuser le minerai à découvert, jamais ce que le joueur a posé ---------- */
const SACOCHE = 8, PIOCHE = .56, DEHORS = 9000;   // blocs portés au plus, secondes par coup, cases explorées pour trouver un filon
const minerai = t => t === ID.cuivre || t === ID.argent || t === ID.or;
/* un filon à portée de cette case, à hauteur de tête ou de pieds ; pas s'il retient de l'eau ou de la lave */
function filonA(x, y, z) {
  for (const h of [1, 0]) for (const [a, , c] of [DIR[0], DIR[1], DIR[4], DIR[5]]) { const u = x + a, v = y + h, w = z + c; if (!dedans(u, v, w) || !minerai(M[idx(u, v, w)]) || bati.has(idx(u, v, w)) || DIR.some(([i, j, k]) => { const t = lire(u + i, v + j, w + k); return t === ID.eau || t === ID.lave; })) continue; return [u, v, w]; }
  return null;
}
function miner() {
  if (nuitVoulue || gens.repos > 0 || nombreP() >= SACOCHE) return false;
  if (!allerA((...q) => !!filonA(...q), piocher, DEHORS)) return riendutout(); gens.rien = false; tenirG('pioche'); return true;
}
function piocher() {
  const q = filonA(...ouG()); if (!q) return attendre(.5); const t = lire(...q), [x, y, z] = q; tenirG('pioche'); versG(x, z); let n = Math.max(2, Math.round((Math.ceil(B[t].s / .28) + 1) / vif()));
  const coupG = () => {
    if (lire(x, y, z) !== t) return attendre(.4); const fort = Math.max(0, 1 - loinG() / 16), pres = loinG() < 24; if (fort) bruitage(timbre(t), .09, .35 * fort); if (--n > 0) { if (pres) eclats(x, y, z, t, 4, .8); return attendre(PIOCHE, 'Frappe', coupG); }
    if (pres) eclats(x, y, z, t, 12); if (fort) bruitage(timbre(t) * .7, .18, .45 * fort); mettre(x, y, z, 0); mettreP(t, 1 + enPlus()); gagner('mine', 2); gens.mines = (gens.mines || 0) + 1; attendre(.35);
  };
  attendre(PIOCHE * IMPACT / CYCLE, 'Frappe', coupG);
}

/* ---------- la cuisine : deux ou trois plats par jour, un pour lui, un pour le joueur ---------- */
const FAIM = .27, REPAS = 9;   // part de journée entre deux plats, secondes à table
const autourDe = f => (x, y, z) => [DIR[0], DIR[1], DIR[4], DIR[5]].map(([a, , b]) => [x + a, y, z + b]).find(q => f(...q));
const dansCoffre = (c, t) => c.reduce((n, q) => n + (q && q.t === t ? q.n : 0), 0), coffreA = (x, y, z) => lire(x, y, z) === ID.coffre && coffres.get(idx(x, y, z)) || null;
/* les plats possibles avec ce coffre et ce qu'il porte déjà */
const possibles = c => PLATS.filter(r => !r.faut.seauLait && !r.fete && Object.entries(r.faut).every(([k, n]) => dansCoffre(c, ID[k]) + (gens.panier.get(ID[k]) || 0) >= n));
const marmiteLibre = (x, y, z) => { const m = lire(x, y, z) === ID.marmite && marmites.get(idx(x, y, z)); return m && !m.r ? m : null; };
function cuisinerG() {
  if (nuitVoulue || gens.faim < 1) return false; gens.faim = .75;   // si ça ne marche pas, il réessaiera plus tard
  if (![...coffres.values()].some(c => possibles(c).length)) return false;
  const cote = autourDe(marmiteLibre), bon = autourDe((x, y, z) => { const c = coffreA(x, y, z); return c && possibles(c).length; }); if (!parcourir(ouG(), (...q) => !!cote(...q))) return false;
  if (!allerA((...q) => !!bon(...q), () => { const q = bon(...ouG()); if (!q) return attendre(1); versG(q[0], q[2]); attendre(.7, 'Interact', () => prendreG(q)); })) return false; tenirG(null); return true;
}
function prendreG(q) {
  const c = coffreA(...q); if (!c) return attendre(1); if (fiche && fiche.i === idx(...q)) return attendre(1, 'Idle_A', () => prendreG(q));
  const l = possibles(c), l2 = l.filter(r => r !== gens.dernier), r = (l2.length ? l2 : l)[Math.floor(Math.random() * (l2.length || l.length))]; if (!r) return attendre(1); gens.dernier = r;
  for (const [k, n] of Object.entries(r.faut)) { const t = ID[k]; let m = n - (gens.panier.get(t) || 0); if (m > 0) gens.panier.set(t, n); for (let i = 0; i < c.length && m > 0; i++) if (c[i] && c[i].t === t) { const p = Math.min(m, c[i].n); m -= p; c[i] = c[i].n > p ? { t, n: c[i].n - p } : null; } }
  tenirG(ID[Object.keys(r.faut)[0]]); if (loinG() < 14) { bruitage(500, .25, .3); direG(`Je prépare : ${r.nom.toLowerCase()}.`, 4, `<i><img src="${icones[r.id]}" alt=""></i>`); }
  const dedansC = new Set(meublesDe('marmite').map(([x, y, z]) => idx(x, y, z))), va = f => { const cote = autourDe(f); return allerA((...p) => !!cote(...p), () => { const m = cote(...ouG()); if (!m) return attendre(1); mijoter(m, r); }); };
  if (!va((x, y, z) => dedansC.has(idx(x, y, z)) && marmiteLibre(x, y, z)) && !va(marmiteLibre)) attendre(1);   // la marmite d'une pièce d'abord ; sinon les légumes retournent au coffre
}
function mijoter([x, y, z], r) {
  const m = marmiteLibre(x, y, z); if (!m || Object.entries(r.faut).some(([k, n]) => (gens.panier.get(ID[k]) || 0) < n)) return attendre(1); versG(x, z);
  for (const [k, n] of Object.entries(r.faut)) { const t = ID[k], q = gens.panier.get(t) - n; if (q) gens.panier.set(t, q); else gens.panier.delete(t); }
  allumer(m, r, true); tenirG(null); eclats(x, y + .5, z, ID.lampe, 6, .7); if (loinG() < 14) bruitage(900, .25, .3); if (fiche && fiche.i === idx(x, y, z)) dessinerFiche();
  attendre(CUISSON + .2, 'Working_A', () => { if (marmites.get(idx(x, y, z)) !== m || m.r !== r) { gens.faim = 0; return attendre(1); } if (m.t < CUISSON) return attendre(1); m.r = null; m.t = 0; gens.faim = 0; if (fiche && fiche.i === idx(x, y, z)) dessinerFiche(); gens.plats++; gagner('culture', 2); servir(r); });
}
/* un plat sur deux est pour lui : il le mange assis, à table de préférence ; l'autre va au coffre */
function servir(r) {
  if (gens.plats % 2 === 0) { gens.panier.set(r.id, (gens.panier.get(r.id) || 0) + 1); tenirG(r.id); return attendre(.4, 'Idle_A', () => { if (!ranger()) sOccuper(); }); }
  const l = meublesDe('chaise', 'fauteuil').filter(m => !prisG(m)), aTable = ([x, y, z]) => autourDe((a, b, c) => lire(a, b, c) === ID.table)(x, y, z) ? 0 : 1; l.sort((a, b) => aTable(a) - aTable(b)); tenirG(r.id);
  for (const s of l) if (allerA(voisinG(...s), () => { sInstaller(s, 'assis', REPAS); if (gens.pose) commencerRepas(); })) return; attendre(REPAS, 'Idle_A', finirRepas); commencerRepas();
}
function commencerRepas() {
  gens.mange = REPAS; const p = gens.pose, t = p && autourDe((a, b, c) => lire(a, b, c) === ID.table)(p.x, p.y, p.z);
  if (t && gens.tenu) { const g = gens.tenu.geometry, h = geoBloc(ID.table); h.computeBoundingBox(); gens.tenu.parent.remove(gens.tenu); gens.taille = .55 / (g.boundingBox.max.x - g.boundingBox.min.x); gens.surTable = t; gens.tenu.position.set(t[0] + .5 + (p.x - t[0]) * .16, t[1] + .5 + h.boundingBox.max.y - g.boundingBox.min.y * gens.taille, t[2] + .5 + (p.z - t[2]) * .16); scene.add(gens.tenu); }   // l'assiette sur la table, devant lui
 if (loinG() < 14) direG('Bon appétit !', 2.5);
}
function finirRepas() { if (!gens.mange) return; gens.mange = 0; tenirG(null); if (loinG() < 9) direG('Miam !', 2); }

/* ---------- lui parler ---------- */
/* est-il devant le héros (diorama), ou sous ce point de l'écran ? */
const loinG = () => Math.hypot(J.p.x - gens.p.x, J.p.z - gens.p.z) + Math.max(0, Math.abs(J.p.y - gens.p.y) - 1);
/* le plus proche qui convient devient « gens », celui à qui on parle */
const choisirG = f => { let b = null, bd = 1e9; for (const h of habitants) { gens = h; const d = loinG(); if (d < bd && f(d)) { b = h; bd = d; } } gens = b || habitants[0] || null; return !!b; };
const gensDevant = () => choisirG(d => { const a = Math.atan2(gens.p.x - J.p.x, gens.p.z - J.p.z) - J.face, e = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); return choix ? d < 1.5 && e < .5 : d < 2.1 && e < .9; });
const gensSous = (sx, sy) => choisirG(() => sousDoigt(sx, sy));
/* qui occupe cette case, pour ne pas y poser un bloc */
const surGens = (x, y, z) => habitants.find(({ p }) => Math.abs(p.x - x - .5) < .8 && Math.abs(p.z - z - .5) < .8 && y + 1 > p.y + .1 && y < p.y + 1.6);
function sousDoigt(sx, sy) {
  if ( !gens.g.visible || loinG() > 5) return false; const b = gens.g.position.clone().project(cam), h = gens.g.position.clone().setY(gens.g.position.y + 1.45).project(cam); if (b.z > 1) return false; const y0 = (1 - b.y) / 2 * innerHeight, y1 = (1 - h.y) / 2 * innerHeight, x = (b.x + 1) / 2 * innerWidth; if (sy < y1 - 6 || sy > y0 + 6 || Math.abs(sx - x) > (y0 - y1) * .32) return false;
  const o = cam.position, c = gens.p.clone().setY(gens.p.y + 1), n = Math.ceil(o.distanceTo(c) / .2); for (let i = 1; i < n - 2; i++) { const q = o.clone().lerp(c, i / n); if (solide(q.x, q.y, q.z)) return false; } return true;
}
function parler() {
  if (gens.etat === 'dort') return direG('Zzz…', 2.5); if (enDiscussion(gens)) return ouvrirMetier(); const s = souhait(), t = s && TYPES.find(t => t.cle === s[0]); let m = gens.sansLit ? 'Je n’ai plus de lit… Tu m’en referais un ?' : s ? s[1] : 'Je ne manque de rien. On est bien, ici !'; if (!gens.connu) { gens.connu = true; m = `Bonjour ! Moi, c’est ${gens.nom}. ${gens.bonjour} ` + m; }
  else if (gens.rien && !gens.sansLit && (gens.tour = !gens.tour) && !nombreP()) { gens.arret = gens.etat === 'assis' ? 0 : 6; tinter(520, 0, .12); const q = METIERS[gens.metier]; direG(q.vide, 6, `<i><img src="${q.img()}" alt="${q.nom}"></i>`); gens.cause = true; return; }
  const pour = [...gens.panier].filter(([k]) => plat(k)); if (pour.length) { for (const [k, n] of pour) { ajouter(k, n); gens.panier.delete(k); } tenirG(null); gens.sansCoffre = false; barre(); tinter(520, 0, .12); return direG('Tiens, je l’ai cuisiné pour toi !', 6, listeG(pour)); }
  if (gens.sansCoffre && nombreP()) { const l = [...gens.panier]; for (const [k, n] of l) ajouter(k, n); gens.panier.clear(); gens.sansCoffre = false; barre(); tinter(520, 0, .12); return direG(`Tiens, ${METIERS[gens.metier].porte} ! Avec un coffre, je rangerais tout moi-même.`, 6, listeG(l)); }
  direG(m, 7, t && !gens.sansLit ? t.faut.map(([l, n]) => `<i><img src="${icones[ID[l[0]]]}" alt="${B[ID[l[0]]].nom}">× ${n}</i>`).join('') : ''); gens.cause = true; if (gens.etat !== 'assis') gens.arret = 7; tinter(520, 0, .12); tinter(620, .1, .16); vibrer(8);
}
/* juste après sa réponse, la même touche ouvre la fiche de son métier */
const enDiscussion = h => !!h && h.parle > 0 && h.cause;
function direG(t, s, plus = '') { gens.cause = false; gens.dit = `<span>${t}</span>${plus && `<span class="veut">${plus}</span>`}`; gens.parle = s; }
function remercier(s) {
  gens.faits.add(s[0]); gens.coeurs++; ajouter(ID[s[2]], s[3]); barre(); direG(`${MERCI[gens.coeurs % 3]}`, 6, `<i><img src="${icones[ID[s[2]]]}" alt="${B[ID[s[2]]].nom}">+ ${s[3]}</i>`); if (gens.etat !== 'assis' && gens.etat !== 'dort') { gens.arret = 3.2; gens.fete = 2.6; }
  [784, 988, 1175].forEach((f, i) => tinter(f, .1 + i * .1, .35)); vibrer([15, 50, 30]);
}
const aideUn = () => ` <b>${gens.nom}</b>, ${METIERS[gens.metier].nom.toLowerCase()} : ${gens.coeurs ? '♥'.repeat(gens.coeurs) + ' ' : ''}${gens.sansLit ? 'il n’a plus de lit.' : souhait() ? `il aimerait ${TYPES.find(t => t.cle === souhait()[0]).un}.` : 'il ne manque de rien.'}${gens.sansCoffre ? ` Il cherche un coffre pour ${METIERS[gens.metier].charge}.` : ''}`;
const aideGens = () => { if (!habitants.length) return ' <b>Habitant</b> : pose un lit dans une pièce fermée et éclairée, et quelqu’un viendra s’installer.'; const g = gens, t = habitants.map(h => { gens = h; return aideUn(); }).join(''); gens = g; return t + (habitants.length === 1 ? habitants[0].connu ? ' Un lit de plus, et quelqu’un d’autre viendra.' : ' Va lui parler !' : ''); };

/* ---------- à chaque image ---------- */
function majGens(dt) {
  if (dt && !aVoir.length && habitants.length < PROFILS.length && (gensT -= dt) <= 0) { gensT = habitants.length ? 3 : 1; if (pieces.size) accueillir(); }
  for (const h of [...habitants]) { gens = h; majUn(dt); } gens = habitants[0] || null;
}
function majUn(dt) {
  const G = gens; G.parle = Math.max(0, G.parle - dt); G.salut = Math.max(0, G.salut - dt); G.arret = Math.max(0, (G.arret || 0) - dt); G.repos = Math.max(0, (G.repos || 0) - dt); G.faim = Math.min(1, G.faim + dt / (rythme || 480) / FAIM); if (G.mange && G.tenu) { G.mange = Math.max(.01, G.mange - dt); G.tenu.scale.setScalar(G.taille * (.35 + .65 * G.mange / REPAS)); if (G.surTable) { const b = G.tenu.geometry.boundingBox.min.y, h = geoBloc(ID.table).boundingBox.max.y; G.tenu.position.y = G.surTable[1] + .5 + h - b * G.tenu.scale.x; G.tenu.visible = G.surTable[1] < coupe; if (lire(...G.surTable) !== ID.table) finirRepas(); } } G.fete = Math.max(0, (G.fete || 0) - dt); const d = loinG();
  if (dt && (G.verif -= dt) <= 0) { G.verif = 1.2; const s = !aVoir.length && G.connu && G.etat !== 'dort' && G.parle < 1 && G.souhaits.find(s => !G.faits.has(s[0]) && exauce(s[0])); if (s) remercier(s); }
  if (G.pose) {
    const p = G.pose; p.k = Math.min(1, p.k + dt * 2.5); G.p.lerpVectors(p.de, p.va, p.k * p.k * (3 - 2 * p.k)); G.t -= dt; if (lire(p.x, p.y, p.z) !== p.t || (G.etat === 'dort' ? !nuitVoulue : nuitVoulue || G.t <= 0)) seLever();
  } else if (dt) {
    if (G.etat !== 'marche' && !debout(...ouG()) && !replacer()) return;
    if (!nuitVoulue && d < 3 && !G.salut && G.etat !== 'marche' | G.k === 0) { G.salut = 45; G.arret = 1.9; G.coucou = true; }
    if (G.arret > 0 && !(G.etat === 'marche' && G.k > 0)) { G.face = Math.atan2(J.p.x - G.p.x, J.p.z - G.p.z); gesteG(G.fete ? 'Cheering' : G.coucou ? 'Waving' : 'Idle_A'); if (G.etat === 'attend') G.reprise = true; }
    else { G.coucou = false; if (G.reprise) { G.reprise = false; G.t = Math.min(G.t, 1); gesteG('Idle_A'); } if (!nuitVoulue) G.rentre = false; else if (!G.rentre && G.etat === 'marche' && !G.k) { G.rentre = true; sOccuper(); }   // la nuit tombe : il laisse ce qu'il faisait et rentre en courant
      if (G.etat === 'marche') marcherG(dt); else if ((G.t -= dt) <= 0) { const f = G.suite; G.suite = null; if (f) f(); else sOccuper(); } }
    if (!gens) return;
  }
  G.g.position.copy(G.p); G.g.rotation.y += Math.atan2(Math.sin(G.face - G.g.rotation.y), Math.cos(G.face - G.g.rotation.y)) * (1 - Math.exp(-dt * 10)); G.mixer.update(dt); G.ombre.visible = !G.pose; G.chapeau.visible = G.etat !== 'dort'; G.g.visible = etat !== 'titre' && G.p.y < coupe;
  const c = [Math.floor(G.p.x), Math.floor(G.p.y + 1), Math.floor(G.p.z)]; if (dedans(...c)) { const i = idx(...c), l = Math.min(1.1, courbe(ciel[i] / 15) * (1 - nuit * .7) + Math.pow(feu[i] / 15, 1.4) * .8 + .06); G.mats[0].color.setRGB(l, l * .98, l * .96); }
  bulleG(d);
}
/* la bulle au-dessus de sa tête : ce qu'il dit, « Zzz », ou l'image de ce qu'il souhaite */
function bulleG(d) {
  const s = souhait(), h = etat !== 'jeu' || fiche || plan || !gens.g.visible || d > 14 ? '' : gens.parle > 0 ? gens.dit : gens.etat === 'dort' ? d < 8 ? '<span>Zzz</span>' : '' : !gens.connu ? '<span>Bonjour !</span>' : gens.sansLit ? `<img src="${icones[ID.lit]}" alt="Un lit">` : gens.sansCoffre ? `<img src="${icones[ID.coffre]}" alt="Un coffre">` : s && d < 9 ? `<img src="${icones[ID[TYPES.find(t => t.cle === s[0]).img]]}" alt="${s[0]}">` : '', e = gens.bulle;
  if (h !== gens.html) { gens.html = h; e.innerHTML = h; e.hidden = !h; e.classList.toggle('dit', gens.parle > 0); } if (!h) return;
  cam.updateMatrixWorld(); const q = gens.g.position.clone().setY(gens.g.position.y + (gens.etat === 'dort' ? .9 : gens.pose ? 1.45 : 1.72)).project(cam); if (q.z > 1) { e.style.visibility = 'hidden'; return; } e.style.visibility = ''; const l = e.offsetWidth / 2 + 8, x = Math.round(borne((q.x + 1) / 2 * innerWidth, l, innerWidth - l)), y = Math.round(Math.max((1 - q.y) / 2 * innerHeight, e.offsetHeight + 70)); gens.haut = { x, y: y - e.offsetHeight }; e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
}
/* leurs portraits, pour l'annonce et le bouton « Parler » : icones[-1] pour le premier, icones[-2] pour le deuxième */
function photoGens(photo) { PROFILS.forEach((p, n) => { const s = corps(KIT[p.kit], [new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true })]), g = new THREE.Group(); s.actes.Idle_A.play(); s.mixer.update(.4); s.g.scale.setScalar(.98); s.g.position.y = -1.42; g.add(s.g); g.rotation.y = .6; icones[-1 - n] = photo(g); }); }
