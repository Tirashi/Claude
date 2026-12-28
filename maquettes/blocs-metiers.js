/* Les métiers et les panneaux de la maquette « Île en blocs ».
   Chaque habitant a quatre notes de 1 à 5 étoiles (culture, mine, bois, élevage) et un goût marqué ; une note monte en travaillant, deux fois plus vite dans ce qu'il aime.
   Le métier se choisit en lui parlant deux fois, ou au panneau posé devant une maison, qui dit aussi qui l'habite.
   Chargé après blocs-gens.js, dont il prolonge les gestes : « gens » est toujours celui dont on s'occupe. */
'use strict';
const SEUILS = [0, 20, 60, 140, 280], VIVACITE = [.7, .85, 1, 1.25, 1.55];   // points pour chaque étoile ; vitesse au travail selon la note
const METIERS = {
  culture: { nom: 'Fermier', note: 'Culture', img: () => icones[ID.carotte], dit: 'récolte, ressème et arrose le potager, puis cuisine pour vous deux', porte: 'ma récolte', charge: 'ses légumes', vide: 'Je n’ai rien à cultiver. Retourne la terre, sème, et je m’occupe du reste !',
    travail: () => { gens.rien = !cultures.size; return nombreP() >= PANIER ? ranger() : cuisinerG() || Math.random() < .75 && jardiner() || ranger(); } },
  mine: { nom: 'Mineur', note: 'Mine', img: () => iconesPioche[0], dit: 'creuse le minerai à découvert dans les grottes et tes galeries', porte: 'mon minerai', charge: 'son minerai', vide: 'Je ne vois plus de filon. Creuse une galerie, et j’irai y jeter un œil !',
    travail: () => nombreP() >= SACOCHE && ranger() || miner() || ranger() },
  bois: { nom: 'Bûcheron', note: 'Bois', img: () => iconesHache[0], dit: 'abat les arbres et replante une pousse à chaque fois', porte: 'mon bois', charge: 'son bois', vide: 'Plus un arbre par ici. Plante des pousses, et je reviendrai avec ma hache !',
    travail: () => nombreP() >= SACOCHE && ranger() || bucheronner() || ranger() },
  elevage: { nom: 'Éleveur', note: 'Élevage', img: () => icones[ID.foin], dit: 'remplit l’auge, ramasse les œufs, tond et trait ; laisse foin et seau vide au coffre', porte: 'ce que donnent les bêtes', charge: 'les œufs, la laine et le lait', vide: 'Aucune bête à soigner. Apprivoise-en, avec une auge, et du foin au coffre !',
    travail: () => produitsP() >= SACOCHE && ranger() || elever() || ranger() } };
const niveau = (h, c) => SEUILS.filter(s => h.xp[c] >= s).length, vif = () => VIVACITE[niveau(gens, gens.metier) - 1], notesDe = n => Object.fromEntries(Object.entries(n).map(([c, v]) => [c, SEUILS[v - 1]]));
/* dès quatre étoiles, il rapporte parfois un peu plus */
const enPlus = () => Math.random() < (niveau(gens, gens.metier) - 3) / 3 ? 1 : 0;
function gagner(c, n = 1) {
  const a = niveau(gens, c); gens.xp[c] += n * (gens.gout === c ? 2 : 1); const b = niveau(gens, c); if (b === a) return; annoncer(`${gens.nom} progresse`, `${METIERS[c].note} : ${b} étoiles`); if (loinG() < 14 && gens.etat !== 'dort') direG('Je me sens plus habile !', 3);
}
function choisirMetier(h, c) {
  if (h.metier === c) return false; h.metier = c; h.taches = h.repos = 0; h.rien = false; h.vider = h.panier.size > 0; const g = gens; gens = h; if (h.etat !== 'dort' && !h.mange) tenirG(null); gens = g; return true;
}
const mettreP = (t, n) => { if (n > 0) gens.panier.set(t, (gens.panier.get(t) || 0) + n); };
/* rien à faire : il souffle un moment avant de chercher à nouveau */
const riendutout = () => { gens.rien = true; gens.repos = REPOS; return false; };

/* ---------- le bois ---------- */
/* un arbre feuillu dont le pied est à côté de cette case, sur un sol où l'on peut replanter */
function arbreG(x, y, z) {
  for (const [a, , c] of [DIR[0], DIR[1], DIR[4], DIR[5]]) { if (lire(x + a, y, z + c) !== ID.tronc || bati.has(idx(x + a, y, z + c)) || !SOLS_A.includes((B[lire(x + a, y - 1, z + c)] || {}).cle)) continue; const t = arbreDe({ x: x + a, y, z: z + c }); if (t && t.bas === y && t.f.length > 3) return t; } return null;
}
function bucheronner() {
  if (nuitVoulue || gens.repos > 0) return false; if (!allerA((...q) => !!arbreG(...q), bucher, DEHORS)) return riendutout(); gens.rien = false; tenirG('hache'); return true;
}
function bucher() {
  const a = arbreG(...ouG()); if (!a) return attendre(.5); const t0 = [a.x, a.bas, a.z]; tenirG('hache'); versG(a.x, a.z); let n = Math.max(2, Math.round((COUPS_ARBRE + 1) / vif()));
  const coupH = () => {
    if (lire(...t0) !== ID.tronc) return attendre(.4); const fort = Math.max(0, 1 - loinG() / 16); if (fort) bruitage(timbre(ID.tronc), .09, .35 * fort); if (loinG() < 24) eclats(...t0, ID.tronc, 4, .8); if (--n > 0) return attendre(PIOCHE, 'Frappe', coupH);
    const b = arbreG(...ouG()); if (!b) return attendre(.4); abattre(b, gens); gagner('bois', 3); attendre(2.3, 'Idle_A', () => replanter(b));
  };
  attendre(PIOCHE * IMPACT / CYCLE, 'Frappe', coupH);
}
function replanter({ x, bas: y, z }) {
  if (lire(x, y, z) || !SOLS_A.includes((B[lire(x, y - 1, z)] || {}).cle) || surMoi(x, y, z) || surGens(x, y, z)) return attendre(.3); versG(x, z);
  attendre(.6, 'PickUp', () => { if (lire(x, y, z) || surMoi(x, y, z) || surGens(x, y, z)) return attendre(.3); mettre(x, y, z, ID.pousse); planterPousse(x, y, z); if (loinG() < 16) bruitage(500, .1, .25); attendre(.4); });
}

/* ---------- l'élevage : ramasser, tondre, traire, remplir l'auge ---------- */
const PRODUITS = ['oeuf', 'champignon', 'laine'], produitsP = () => [...gens.panier].reduce((n, [t, q]) => n + (t === ID.seauLait || PRODUITS.includes(B[t].cle) ? q : 0), 0);
const fourrage = c => dansCoffre(c, ID.foin) ? ID.foin : dansCoffre(c, ID.ble) ? ID.ble : LEGUMES.map(l => l.id).filter(t => dansCoffre(c, t) > 8).sort((a, b) => dansCoffre(c, b) - dansCoffre(c, a))[0] || 0;   // les légumes : seulement s'il en reste assez pour la cuisine
const fourrageP = () => [ID.foin, ...LEGUMES.map(l => l.id)].find(t => gens.panier.has(t)) || 0;
const produitA = (x, y, z) => trouvailles.find(q => !q.sauvage && q.age > 2 && PRODUITS.includes(B[q.t].cle) && Math.floor(q.p.x) === x && Math.floor(q.p.z) === z && Math.abs(q.p.y - y) < 1);
const beteA = f => (x, y, z) => betes.find(b => f(b) && Math.abs(b.p.y - y) < 1 && Math.hypot(b.p.x - x - .5, b.p.z - z - .5) < 1.6);
const augeVide = (x, y, z) => lire(x, y, z) === ID.auge && (auges.get(idx(x, y, z)) || { n: 0 }).n <= AUGE - 4;
/* chercher n objets dans un coffre ; « quoi » rend l'objet voulu, ou 0 */
function chercherAu(quoi, n) {
  const cote = autourDe((x, y, z) => { const c = coffreA(x, y, z); return c && quoi(c); }); if (![...coffres.values()].some(quoi)) return false;
  return allerA((...q) => !!cote(...q), () => { const q = cote(...ouG()); if (!q) return attendre(1); versG(q[0], q[2]); attendre(.6, 'Interact', () => {
    const c = coffreA(...q), t = c && quoi(c); if (!t || fiche && fiche.i === idx(...q)) return attendre(1); let m = Math.min(n(t), dansCoffre(c, t)); mettreP(t, m); for (let i = 0; i < c.length && m > 0; i++) if (c[i] && c[i].t === t) { const p = Math.min(m, c[i].n); m -= p; c[i] = c[i].n > p ? { t, n: c[i].n - p } : null; } tenirG(t); if (loinG() < 14) bruitage(500, .2, .25); attendre(.3); }); });
}
const accesG = test => !!parcourir(ouG(), test, DEHORS);   // peut-il y aller ? sinon il ferait des allers-retours pour rien
function elever() {
  if (nuitVoulue || gens.repos > 0) return false; const va = (test, fin, quoi) => { if (!allerA(test, fin, DEHORS)) return false; gens.rien = false; if (quoi !== undefined) tenirG(quoi); return true; };
  if (trouvailles.some(q => !q.sauvage && PRODUITS.includes(B[q.t].cle)) && va((...q) => !!produitA(...q), () => { const q = produitA(...ouG()); if (!q) return attendre(.4); attendre(.7 / vif(), 'PickUp', () => { if (!trouvailles.includes(q)) return attendre(.3); oterTrouvaille(q); mettreP(q.t, q.n + enPlus()); tenirG(q.t); gagner('elevage'); if (loinG() < 14) bruitage(1300, .07, .25); attendre(.3); }); })) return true;
  if (betes.some(pretLaine) && va((...q) => !!beteA(pretLaine)(...q), () => soignerG(pretLaine, b => { tondre(b, true); b.prod = 0; mettreP(ID.laine, LAINES + enPlus()); tenirG(ID.laine); if (loinG() < 14) bruitage(3200, .06, .2); for (let i = 0; i < 3; i++) eclats(b.p.x - .5, b.p.y + .3 + i * .2, b.p.z - .5, ID.neige, 5, .8); }))) return true;
  if (betes.some(pretLait)) { if (gens.panier.has(ID.seau)) { if (va((...q) => !!beteA(pretLait)(...q), () => soignerG(pretLait, b => { if (!gens.panier.has(ID.seau)) return; const n = gens.panier.get(ID.seau) - 1; if (n) gens.panier.set(ID.seau, n); else gens.panier.delete(ID.seau); b.prod = 0; mettreP(ID.seauLait, 1); tenirG(ID.seauLait); if (loinG() < 14) bruitage(1900, .1, .22); }), ID.seau)) return true; } else if (accesG((...q) => !!beteA(pretLait)(...q)) && chercherAu(c => dansCoffre(c, ID.seau) ? ID.seau : 0, () => 1)) { gens.rien = false; return true; } }
  if (betes.some(b => b.ami) && [...tours.keys()].some(i => M[i] === ID.auge && augeVide(...caseG(i)))) { const cote = autourDe(augeVide); if (fourrageP()) { if (va((...q) => !!cote(...q), verserAuge, fourrageP())) return true; } else if (accesG((...q) => !!cote(...q)) && chercherAu(fourrage, t => t === ID.foin ? 2 : 8)) { gens.rien = false; return true; } }
  if (nombreP()) return false; return betes.some(b => b.ami) ? (gens.repos = 8, gens.rien = false) : riendutout();
}
/* la bête s'arrête un instant pour lui */
function soignerG(f, fin) {
  const b = beteA(f)(...ouG()); if (!b) return attendre(.3); b.arret = 2; gens.face = Math.atan2(b.p.x - gens.p.x, b.p.z - gens.p.z); attendre(1.1 / vif(), 'Interact', () => { if (!betes.includes(b) || !f(b) || b.p.distanceTo(gens.p) > 2.4) return attendre(.3); fin(b); b.coeur = 2; crier(b); gagner('elevage', 2); attendre(.5); });
}
function verserAuge() {
  const q = autourDe(augeVide)(...ouG()), t = fourrageP(); if (!q || !t) return attendre(.4); versG(q[0], q[2]); attendre(.7 / vif(), 'Interact', () => {
    if (!augeVide(...q) || !gens.panier.has(t)) return attendre(.3); const i = idx(...q); if (!auges.has(i)) auges.set(i, { n: 0 }); const a = auges.get(i), k = t === ID.foin ? FOIN : 1, n = Math.min(gens.panier.get(t), Math.max(1, Math.floor((AUGE - a.n) / k))), r = gens.panier.get(t) - n; if (r) gens.panier.set(t, r); else gens.panier.delete(t); a.n = Math.min(AUGE, a.n + n * k); montrerAuge(...q); tenirG(r ? t : null); eclats(q[0], q[1] + .3, q[2], ID.foin, 6, .5); if (loinG() < 14) bruitage(500, .15, .3); gagner('elevage', 2); attendre(.4); });
}

/* ---------- les panneaux : à qui est la maison d'à côté ---------- */
const panneaux = new Map(), PRES_PANNEAU = 4;   // case → { x, y, z, m, html } ; distance d'un panneau au sol de sa maison, en cases
/* la pièce avec un lit la plus proche du panneau, murs compris */
function maisonDe(i) {
  const q = panneaux.get(i); if (!q) return null; let b = null, bd = PRES_PANNEAU + 1; for (const p of pieces.values()) { if (!complete(p) || !p.n.lit || Math.abs(p.y - q.y) > 1) continue; for (const c of p.cases) { const d = Math.hypot(c % L - q.x, Math.floor(c / L) - q.z); if (d < bd) { bd = d; b = p; } } } return b;
}
const litsMaison = p => p ? meublesDe('lit').filter(([x, y, z]) => y === p.y && p.cases.has(x + z * L)) : [], habitantsDe = i => habitants.filter(h => h.maison === i);
/* un lit dans la maison de son panneau ; celui qui l'occupait sans panneau en cherchera un autre */
function litDuPanneau(h) {
  const l = litsMaison(maisonDe(h.maison)).filter(m => memeLit(m) !== litJoueur); if (!l.length) return null; const deja = l.find(m => memeLit(m) === h.lit); if (deja) return deja;
  const m = l.find(m => !habitants.some(o => o !== h && o.lit === memeLit(m))) || l.find(m => !habitants.some(o => o !== h && o.lit === memeLit(m) && o.maison === h.maison)); if (m) for (const o of habitants) if (o !== h && o.lit === memeLit(m)) o.lit = -1; return m || null;
}
function loger(h, i) {
  const g = gens, p = maisonDe(i); if (h.maison === i) h.maison = -1; else { if (!p) { dire('Il faut une maison fermée avec un lit à côté du panneau', 2.4); return false; } const n = litsMaison(p).filter(m => memeLit(m) !== litJoueur).length; if (habitantsDe(i).length >= n) { dire(n ? `Il n’y a que ${n} lit${n > 1 ? 's' : ''} pour eux ici : ajoute un lit` : 'Le seul lit d’ici est le tien : ajoute un lit', 2.4); return false; } h.maison = i; }
  for (const o of [h, ...habitants.filter(o => o !== h)]) { gens = o; const avant = o.lit; monLit(); if (o.lit !== avant && o.etat === 'dort' && o.pose) seLever(); if (o.lit > -1) o.sansLit = false; } gens = g; return true;
}
let geoPlaque = null; const portraitsP = [], PLAQUE = [.76, .096];   // hauteur et avancée du dessin sur la planche
function mettrePanneau(x, y, z, r) {
  if (!geoPlaque) geoPlaque = new THREE.PlaneGeometry(.6, .3); const c = document.createElement('canvas'); c.width = 256; c.height = 128; const t = new THREE.CanvasTexture(c), m = new THREE.Mesh(geoPlaque, new THREE.MeshBasicMaterial({ map: t, transparent: true })), [a, b] = recul(r); t.encoding = rendu.outputEncoding === THREE.sRGBEncoding ? THREE.sRGBEncoding : THREE.LinearEncoding;
  m.position.set(x + .5 - a * PLAQUE[1], y + PLAQUE[0], z + .5 - b * PLAQUE[1]); m.rotation.y = r * QUART; scene.add(m); panneaux.set(idx(x, y, z), { x, y, z, m, c, t, vu: null });
}
function oterPanneau(i) { const q = panneaux.get(i); if (!q) return; scene.remove(q.m); q.t.dispose(); q.m.material.dispose(); panneaux.delete(i); for (const h of habitants) if (h.maison === i) h.maison = -1; }
function viderPanneaux() { for (const i of [...panneaux.keys()]) oterPanneau(i); }
/* la planche montre les portraits de ceux qui habitent là, ou une petite maison */
function majPanneaux() {
  for (const [i, q] of panneaux) {
    q.m.visible = q.y < coupe && etat !== 'titre'; const l = Math.min(1.05, courbe(ciel[i] / 15) * (1 - nuit * .7) + Math.pow(feu[i] / 15, 1.4) * .8 + .06); q.m.material.color.setRGB(l, l * .98, l * .96);
    const n = habitantsDe(i).map(h => PROFILS.findIndex(p => p.nom === h.nom)), v = n.join(); if (v === q.vu) continue; const im = n.map(k => { if (!portraitsP[k]) { portraitsP[k] = new Image(); portraitsP[k].src = icones[-1 - k]; } return portraitsP[k]; }); if (im.some(e => !e.complete)) continue; q.vu = v; const g = q.c.getContext('2d'); g.clearRect(0, 0, 256, 128);
    if (!n.length) { g.strokeStyle = '#6b3a20'; g.lineWidth = 9; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(86, 66); g.lineTo(128, 28); g.lineTo(170, 66); g.moveTo(98, 58); g.lineTo(98, 102); g.lineTo(158, 102); g.lineTo(158, 58); g.stroke(); } else im.forEach((e, k) => { const w = Math.min(128, 256 / im.length); g.drawImage(e, 128 - w * im.length / 2 + k * w, 64 - w / 2, w, w); }); q.t.needsUpdate = true;
  }
}

/* ---------- les fiches : un habitant, ou le panneau d'une maison ---------- */
const etoiles = n => `<span class="etoiles" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 5">${Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 24 24"${i < n ? ' class="oui"' : ''}><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/></svg>`).join('')}</span>`;
function carteHab(h, i) {
  const k = habitants.indexOf(h), m = METIERS[h.metier], n = niveau(h, h.metier), reste = n < 5 ? Math.round((h.xp[h.metier] - SEUILS[n - 1]) / (SEUILS[n] - SEUILS[n - 1]) * 100) : 100, ici3 = i !== undefined && h.maison === i;
  return `<section class="hab"><div class="qui"><img src="${h.icone}" alt=""><span><strong>${h.nom}</strong><small>${m.nom}${h.coeurs ? ' <em>' + '♥'.repeat(h.coeurs) + '</em>' : ''}</small></span>${i === undefined ? '' : `<button class="bouton${ici3 ? '' : ' doux'}" data-habite="${k}" aria-pressed="${ici3}">${ici3 ? 'Habite ici' : 'Loger ici'}</button>`}</div>
    <div class="metiers">${Object.entries(METIERS).map(([c, q]) => `<button class="metier" data-metier="${c}" data-hab="${k}" aria-pressed="${c === h.metier}"><img src="${q.img()}" alt=""><span><strong>${q.nom}${h.gout === c ? ' <em title="Son goût">♥</em>' : ''}</strong>${etoiles(niveau(h, c))}</span></button>`).join('')}</div>
    <div class="progres" aria-hidden="true"><i style="width:${reste}%"></i></div><p>${m.nom} : ${m.dit}.</p></section>`;
}
function fichePanneau() { return `<div class="defile habs">${habitants.length ? habitants.map(h => carteHab(h, fiche.i)).join('') : '<p class="vide">Personne pour l’instant. Un lit dans une pièce fermée et éclairée fera venir un habitant.</p>'}<div class="feu"><button class="bouton doux" data-fait="ramasser">Ramasser le panneau</button></div></div>`; }
const ficheMetier = () => `<div class="defile habs">${carteHab(fiche.h || (fiche.h = gens))}</div>`;
const titrePanneau = () => { const l = habitantsDe(fiche.i).map(h => h.nom), p = maisonDe(fiche.i); return l.length ? `Chez ${l.join(' et ')}` : p ? 'Maison libre' : 'Panneau'; };
function aidePanneau() { if (fiche.type === 'metier') return 'Choisis son métier. Il apprend deux fois plus vite celui qu’il aime ♥'; const p = maisonDe(fiche.i), n = litsMaison(p).filter(m => memeLit(m) !== litJoueur).length; return p ? `${n} lit${n > 1 ? 's' : ''} pour les habitants. Choisis qui loge ici, et son métier` : 'Pose-le à côté d’une pièce fermée et éclairée, avec un lit'; }
function ouvrirMetier() { gens.parle = 0; vibrer(8); bruitage(1100, .05, .25); ouvrirFiche('metier'); }
function clicHab(d) {
  const h = habitants[+(d.habite || d.hab)]; if (!h) return; if (d.habite) { const i = fiche.i; if (loger(h, i)) { bruitage(1100, .06, .3); vibrer(12); dessinerFiche(); dire(h.maison === i ? `${h.nom} habite ici` : `${h.nom} n’est plus attaché à cette maison`, 1.8); } return; }
  if (choisirMetier(h, d.metier)) { bruitage(1300, .06, .3); vibrer(10); tinter(660, 0, .15); tinter(880, .09, .2); dessinerFiche(); dire(`${h.nom} devient ${METIERS[h.metier].nom.toLowerCase()}`, 1.8); }
}
const AIDE_METIERS = ' Métiers : parle deux fois à un habitant pour changer son métier (fermier, mineur, bûcheron, éleveur). Ses étoiles montent en travaillant, deux fois plus vite dans celui qu’il aime. Un panneau, à l’établi, posé devant une maison avec un lit, dit qui l’habite.';
