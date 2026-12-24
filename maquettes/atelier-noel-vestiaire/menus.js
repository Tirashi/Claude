/* Maquette du vestiaire et des nouveaux menus : se greffe sur les scripts du jeu (entre jeu.js et reseau.js) sans les modifier. */
'use strict';
const P = { page: 'accueil', onglet: 'visage', salon: null, prenom: 'Lutin', passe: [], tourne: .25, tv: 0, tire: null, moi: null, amis: [], vue: null };
const entrer1 = entrer, dessiner1 = dessiner, image1 = image, ecran1 = ecran, lancerPartie1 = lancerPartie, cartes1 = cartes;
const mini = { Léa: { ...Lutin.NORMAL, tete: 'long', chapeau: 'houx', tenue: 'foulard', acc: ['echarpe'], tunique: '#2f8f5b', accent: '#c93a2b', cheveux: '#b5452a' }, Sam: { ...Lutin.NORMAL, tete: 'barbu', chapeau: 'bois', tenue: 'froid', acc: ['nez'], carrure: 'rond', tunique: '#2f7fd0', accent: '#fff4e2', cheveux: '#3b2a22', peau: '#8d5a3b' }, Noé: { ...Lutin.NORMAL, tete: 'capuche', chapeau: 'ours', tenue: 'pelerine', acc: [], taille: 'petit', tunique: '#e0a21f' } };

entrer = g => { entrer1(g); if (P.D) return; P.D = S[0]; const solide = (a, b, c, x, y, z) => monde.createCollider(RAPIER.ColliderDesc.cuboid(a, b, c).setTranslation(x, y, z).setCollisionGroups(GR(G_FIXE, 0xffff)));
  decorer(P.D, solide); P.chat = faireChat(matMain); P.chat.g.scale.setScalar(1.25); P.D.scene.add(P.chat.g); P.V = faireVestiaire(); P.moi = Lutin.faire({ ...Lutin.NORMAL, acc: ['echarpe'], accent: '#2f8f5b' }); P.amis = Object.entries(mini).map(([n, l]) => ({ n, l: Lutin.faire(l), la: false })); P.amis.forEach(a => { P.D.scene.add(a.l.g); a.l.g.visible = false; }); };
/* où regarde la caméra dans l'atelier, page par page */
const VUES = { accueil: { p: V(-.95, 1.0, -.15), b: V(-.95, .86, -3), f: 46 }, solo: { p: V(.4, 2.35, 3.5), b: V(0, .15, -.7), f: 58 }, multi: { p: V(-1.0, 1.12, 1.0), b: V(-1.0, .85, -3), f: 59 } };
VUES.salon = VUES.multi;
const PLACES = [[-.45, -2.45, .1], [.3, -2.65, 0], [1.05, -2.65, -.12], [1.78, -2.45, -.25]];

function poserMoi() { const g = P.moi.g, v = P.page === 'vestiaire'; (v ? P.V.sc : P.D.scene).add(g); g.visible = etat === 'titre'; if (v) { g.position.set(0, .012, 0); return; } const s = P.page === 'multi' || P.page === 'salon'; g.position.set(s ? PLACES[0][0] : -.02, 0, s ? PLACES[0][1] : -2.15); g.rotation.y = s ? PLACES[0][2] : -.12;
  P.amis.forEach((a, i) => { a.l.g.visible = etat === 'titre' && s && a.la; a.l.g.position.set(PLACES[i + 1][0], 0, PLACES[i + 1][1]); a.l.g.rotation.y = PLACES[i + 1][2]; }); P.chat.pose = 'dort'; if (P.page === 'solo') { P.chat.g.position.set(-.95, .02, -2.75); P.chat.g.rotation.y = .6; } else { P.chat.g.position.set(s ? -1.3 : -.95, .02, s ? -2.3 : -2.6); P.chat.g.rotation.y = .9; } P.D.bouge = true; }

/* ---------- les pages ---------- */
const RETOUR = { solo: 'accueil', multi: 'accueil', salon: 'multi', vestiaire: 'accueil' };
function page(p, sec) {
  if (P.page === 'salon' && p !== 'solo' && p !== 'salon' && p !== 'vestiaire') fermerSalon(); const change = P.page !== p, noir = (p === 'vestiaire') !== (P.page === 'vestiaire') && !sec;
  const faire = () => { P.page = p; for (const e of document.querySelectorAll('.page')) e.hidden = e.dataset.page !== p; $('titre').dataset.p = p; $('noms').hidden = p !== 'salon' && p !== 'multi'; if (p === 'solo') { if (!attente && jouets.every(j => j.etat === 'attente')) attente = jouets.length; const s = P.salon === 'hote'; $('t-solo').textContent = s ? 'À quoi joue l’équipe ?' : 'Jouer seul'; } else if (jouets.some(j => j.etat !== 'attente')) { repandre('hotte'); attente = 0; }
    if (p === 'accueil') { const r = Sauve.partie('hotte'); $('b-reprise').hidden = !r; } if (p === 'vestiaire') { P.tourne = .25; P.tv = 0; onglet(P.onglet); } poserMoi(); P.net = sec ? null : 1; const f = p === 'accueil' && !$('b-reprise').hidden ? $('b-reprise') : document.querySelector('.page:not([hidden]) [data-premier]'); if (f && etat === 'titre') f.focus({ preventScroll: true }); };
  if (noir && change) { const v = $('voile'); v.style.opacity = 1; setTimeout(() => { faire(); setTimeout(() => { v.style.opacity = 0; }, 60); }, 190); } else faire();
}
const reculer = () => { if (!$('reglages').hidden) { $('reglages').hidden = true; return; } if (P.page === 'solo' && P.salon === 'hote' || P.page === 'vestiaire' && P.salon) return page('salon'); if (RETOUR[P.page]) page(RETOUR[P.page]); };
document.querySelectorAll('[data-va]').forEach(b => { b.onclick = () => { Sons.demarrer(); page(b.dataset.va); }; }); document.querySelectorAll('[data-recule]').forEach(b => { b.onclick = reculer; });
$('b-param').onclick = () => { $('reglages').hidden = false; $('v-son').focus(); };
$('b-retour').onclick = () => bulle('Dans le jeu, ce bouton ramène à la Ludothèque.');
let bulleT; function bulle(t) { $('bulle').textContent = t; $('bulle').className = 'vu'; clearTimeout(bulleT); bulleT = setTimeout(() => { $('bulle').className = ''; }, 2600); }
ecran = e => { ecran1(e); if (e === 'titre') { attente = 0; page(P.salon ? 'salon' : 'accueil', true); $('charge').hidden = true; } else if (P.moi) { P.moi.g.visible = false; P.amis.forEach(a => { a.l.g.visible = false; }); P.chat.g.position.set(-.95, .02, -2.75); P.chat.g.rotation.y = .6; } $('noms').hidden = e !== 'titre' || !P.salon; if (cam.fov !== Sauve.reglages.champ) { cam.fov = Sauve.reglages.champ; cam.updateProjectionMatrix(); } };
cartes = () => { cartes1(); const r = Sauve.partie('hotte'); if (r) $('b-reprise').innerHTML = `<b>Reprendre</b><small>${REGLES.hotte.t}, ${r.poses} jouets sur ${r.total}</small>`; for (const k in REGLES) { const p = Sauve.partie(k), m = $('m-' + k); let u = m.querySelector('u'); if (!u) { u = document.createElement('u'); u.append(document.createElement('s')); m.querySelector('i').after(u); const c = toile(160, 160); c.getContext('2d').drawImage(icones[Math.max(0, SORTES.findIndex(s => s.id === { hotte: 'ours', remontes: 'robot', petit: 'canard' }[k]))], 0, 0); m.prepend(c); } u.style.visibility = p ? '' : 'hidden'; u.firstChild.style.width = p ? p.poses / p.total * 100 + '%' : 0; } };
lancerPartie = (k, reprise) => { if (!reprise) return lancerPartie1(k, false); Sons.demarrer(); $('charge').textContent = 'On rouvre l’atelier…'; $('charge').hidden = false; setTimeout(() => { const p = Sauve.partie(k); jouer(k, false); avancer(p.poses / p.total); chrono = p.ch; progres(); hud(true); $('charge').hidden = true; }, 60); };
$('b-reprise').onclick = () => lancerPartie('hotte', true);
addEventListener('keydown', e => { if (etat !== 'titre') return; if (e.code === 'Escape') { reculer(); return; } const d = { ArrowDown: 1, ArrowUp: -1 }[e.code]; if (!d || /INPUT|SELECT/.test(document.activeElement.tagName)) return; const l = [...document.querySelectorAll($('reglages').hidden ? '.page:not([hidden]) button:not([hidden])' : '#reglages button')].filter(b => b.offsetParent), i = l.indexOf(document.activeElement); if (l.length) { e.preventDefault(); l[(i + d + l.length) % l.length].focus(); } });

/* ---------- jouer à plusieurs (simulé) ---------- */
let arrivees = [];
function ouvrirSalon(role, code) { P.salon = role; $('s-code').textContent = code; $('s-qui').textContent = role === 'hote' ? 'Donne ce code à tes amis' : 'Tu es dans la partie de Léa'; $('b-choisir').hidden = role !== 'hote'; $('b-copier').hidden = role !== 'hote'; P.amis.forEach(a => { a.la = false; }); if (role === 'invite') P.amis[0].la = P.amis[1].la = true; page('salon'); etatSalon();
  arrivees = (role === 'hote' ? [0, 1, 2] : [2]).map((i, k) => setTimeout(() => { const a = P.amis[i]; a.la = true; poserMoi(); a.l.jouer('joie'); setTimeout(() => a.l.jouer('repos'), 1700); P.moi.jouer('joie'); setTimeout(() => P.moi.jouer('repos'), 1700); Sons.jouer('casier'); etatSalon(); }, 1600 + k * 2200)); }
function fermerSalon() { arrivees.forEach(clearTimeout); P.salon = null; P.amis.forEach(a => { a.la = false; }); }
function etatSalon() { const n = 1 + P.amis.filter(a => a.la).length; $('s-etat').textContent = P.salon === 'hote' ? n === 1 ? 'On attend du monde…' : n === 4 ? 'L’équipe est au complet.' : `${n} lutins sur 4, on peut déjà commencer.` : `${n} lutins sur 4. Léa choisit le jeu…`; }
$('b-creer').onclick = () => { Sons.demarrer(); ouvrirSalon('hote', 'K7RNE'); }; $('f-rejoindre').onsubmit = e => { e.preventDefault(); Sons.demarrer(); const c = $('i-code').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 5) { $('r-etat').textContent = 'Le code a 5 lettres ou chiffres.'; return; } $('r-etat').textContent = ''; ouvrirSalon('invite', c); };
$('b-copier').onclick = () => { const ok = () => bulle('Code copié.'); try { navigator.clipboard.writeText($('s-code').textContent).then(ok, () => bulle('Copie impossible ici : note-le.')); } catch (e) { bulle('Copie impossible ici : note-le.'); } };
const noms = [0, 1, 2, 3].map(() => { const e = document.createElement('span'); $('noms').append(e); return e; });
const HAUTS = { tombant: 1.42, droit: 1.58, raye: 1.48, bois: 1.4, houx: 1.14, oreilles: 1.12, etoile: 1.42, ours: 1.22, rien: 1.16 };
function placerNoms() { if ($('noms').hidden) return; const l = [[P.moi, P.prenom, true], ...P.amis.map(a => [a.l, a.n, a.la && !!P.salon])]; l.forEach(([L, n, la], i) => { const e = noms[i]; e.hidden = !la; if (!la) return; tv.copy(L.g.position).y = .06 + HAUTS[L.look.chapeau] * Lutin.TAILLES[L.look.taille][1]; tv.project(cam); if (e.textContent !== n) e.textContent = n; e.style.transform = `translate(-50%,-100%) translate(${(tv.x + 1) / 2 * innerWidth}px,${(1 - tv.y) / 2 * innerHeight}px)`; }); }

/* ---------- le vestiaire ---------- */
const ONGLETS = { visage: 'Visage', chapeau: 'Chapeau', tenue: 'Tenue', acc: 'Accessoires', couleurs: 'Couleurs', allure: 'Allure' };
$('onglets').innerHTML = Object.entries(ONGLETS).map(([k, n]) => `<button role="tab" data-o="${k}">${n}</button>`).join('');
$('onglets').onclick = e => { const o = e.target.dataset.o; if (o) onglet(o); };
function changer(q, sauve = true) { if (sauve) P.passe.push(P.moi.look); if (P.passe.length > 40) P.passe.shift(); P.moi.habiller({ ...P.moi.look, ...q }); $('b-annuler').disabled = !P.passe.length; onglet(P.onglet, true); }
/* une petite photo de ton lutin avec chaque choix : elle suit tes couleurs */
const photo = { sc: new THREE.Scene(), cam: new THREE.PerspectiveCamera(24, 1, .1, 20) };
function photos(l) {   // l : [look, cadrage, canvas]
  if (!photo.l) { photo.l = Lutin.faire(P.moi.look); photo.sc.add(photo.l.g, new THREE.HemisphereLight('#ffffff', '#c9a184', .95)); const d = new THREE.DirectionalLight('#fff1da', 1.15); d.position.set(-1, 2, 2.5); photo.sc.add(d); }
  rendu.setRenderTarget(null); rendu.setScissorTest(false); rendu.setPixelRatio(1); rendu.setSize(168, 168, false); rendu.setClearColor('#000000', 0);
  for (const [look, c, k] of l) { photo.l.habiller(look); photo.l.maj(.001); const [y, d, ry] = c; photo.l.g.rotation.y = ry; photo.cam.position.set(0, y + .06, d); photo.cam.lookAt(0, y, 0); rendu.clear(); rendu.render(photo.sc, photo.cam); const g = k.getContext('2d'); g.clearRect(0, 0, 168, 168); g.drawImage(rendu.domElement, 0, 0); }
  rendu.setClearColor('#1a100c', 1); rendu.setPixelRatio(Sauve.reglages.qual === 'basse' ? .75 : Math.min(devicePixelRatio, 1.75)); taille(); dessiner();
}
const CADRE = { visage: [.8, 2.1, .25], chapeau: [.95, 2.75, .3], tenue: [.44, 2.45, .3], lunettes: [.8, 1.8, .2], nez: [.8, 1.8, .3], barbe: [.72, 2, .25], echarpe: [.55, 2, .2], tablier: [.42, 2.3, .3], grelots: [.56, 1.9, .2], cape: [.48, 2.9, 2.6] };
function onglet(o, garde) {
  $('nom-v').hidden = o !== 'allure'; P.onglet = o; const L = P.moi.look, C = $('choix-v'); for (const b of $('onglets').children) b.setAttribute('aria-selected', b.dataset.o === o); $('b-annuler').disabled = !P.passe.length; const zone = { visage: [.9, 2.9], chapeau: [1.0, 3.3], tenue: [.66, 3.9], acc: [.72, 3.9], couleurs: [.7, 4.2], allure: [.78, 4.5] }[o]; Object.assign(P.V.but, { y: zone[0], d: zone[1] });
  const tuiles = (l, oui) => `<div class="tuiles">${l.map(([k, n]) => `<button data-t="${k}" aria-pressed="${oui(k)}"><canvas width="168" height="168"></canvas>${n}</button>`).join('')}</div>`, pastilles = k => `<fieldset><legend>${Lutin.COULEURS[k][0]}</legend>${Lutin.COULEURS[k][1].map((c, i) => `<button class="past" data-c="${k}" data-h="${c}" aria-pressed="${L[k] === c}" aria-label="${Lutin.COULEURS[k][0]}, couleur ${i + 1}" style="--c:${c}"></button>`).join('')}</fieldset>`, seg = (k, T, n) => `<fieldset class="seg"><legend>${n}</legend>${Object.entries(T).map(([i, [t]]) => `<button data-s="${k}" data-h="${i}" aria-pressed="${L[k] === i}">${t}</button>`).join('')}</fieldset>`;
  const foc = garde && document.activeElement && C.contains(document.activeElement) ? [...C.querySelectorAll('button')].indexOf(document.activeElement) : -1, haut = C.scrollTop;
  if (o === 'visage') C.innerHTML = tuiles(Object.entries(Lutin.TETES).map(([k, t]) => [k, t[1]]), k => L.tete === k) + pastilles('cheveux') + pastilles('peau');
  if (o === 'chapeau') C.innerHTML = tuiles(Object.entries(Lutin.CHAPEAUX), k => L.chapeau === k).replace(/<\/div>$/, '<div class="cache"><b>?</b>Caché dans l’atelier</div></div>');
  if (o === 'tenue') C.innerHTML = tuiles(Object.entries(Lutin.TENUES).map(([k, t]) => [k, t[1]]), k => (L.tenue || 'lutin') === k) + pastilles('tunique') + pastilles('accent');
  if (o === 'acc') C.innerHTML = '<p>Choisis-en autant que tu veux.</p>' + tuiles(Object.entries(Lutin.ACC), k => L.acc.includes(k));
  if (o === 'couleurs') C.innerHTML = ['tunique', 'accent', 'pantalon', 'cuir'].map(pastilles).join('');
  if (o === 'allure') C.innerHTML = '<label for="i-nom">Prénom<input id="i-nom" maxlength="12" autocomplete="off" spellcheck="false"></label><p>Il s’affiche au-dessus de ta tête quand vous êtes plusieurs.</p>' + seg('taille', Lutin.TAILLES, 'Taille') + seg('carrure', Lutin.CARRURES, 'Carrure');
  if (o === 'allure') { $('i-nom').value = P.prenom; $('i-nom').oninput = e => { P.prenom = e.target.value.trim() || 'Lutin'; $('nom-v').textContent = P.prenom; }; }
  $('nom-v').textContent = P.prenom; C.scrollTop = garde ? haut : 0; if (foc >= 0) { const b = C.querySelectorAll('button')[foc]; if (b) b.focus({ preventScroll: true }); }
  const c = [...C.querySelectorAll('[data-t]')]; if (c.length) photos(c.map(b => { const k = b.dataset.t, l = o === 'tenue' ? { ...L, tenue: k, acc: [] } : o === 'visage' ? { ...L, tete: k, chapeau: 'rien', acc: [] } : o === 'chapeau' ? { ...L, chapeau: k, acc: [], taille: 'moyen', carrure: 'normal' } : { ...L, chapeau: 'rien', acc: [k], taille: 'moyen', carrure: 'normal' }; return [{ ...l, taille: 'moyen', carrure: 'normal' }, CADRE[o === 'acc' ? k : o], b.querySelector('canvas')]; }));
}
$('choix-v').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { t, c, s, h } = b.dataset, L = P.moi.look; if (t) { if (P.onglet === 'acc') { changer({ acc: L.acc.includes(t) ? L.acc.filter(a => a !== t) : [...L.acc, t] }); if (t === 'cape' && !L.acc.includes(t)) P.vers = 2.7; } else changer({ [{ visage: 'tete', chapeau: 'chapeau', tenue: 'tenue' }[P.onglet]]: t }); } else if (c || s) changer({ [c || s]: h }); Sons.demarrer(); Sons.jouer('prendre'); };
let joieT; $('b-hasard').onclick = () => { Sons.demarrer(); changer(Lutin.hasard()); P.moi.jouer('joie'); clearTimeout(joieT); joieT = setTimeout(() => P.moi.jouer('repos'), 1650); Sons.jouer('casier'); }; $('b-annuler').onclick = () => { const l = P.passe.pop(); if (l) changer(l, false); };
{ const z = $('tourner'); z.onpointerdown = e => { P.tire = e.clientX; P.vers = null; z.setPointerCapture(e.pointerId); }; z.onpointermove = e => { if (P.tire == null) return; P.tv = (e.clientX - P.tire) * .011; P.tourne += P.tv; P.tire = e.clientX; }; z.onpointerup = z.onpointercancel = () => { P.tire = null; }; z.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.code]; if (d) { P.tv = d * .06; P.vers = null; e.preventDefault(); } }; }

/* ---------- chaque image ---------- */
image = dt => {
  if (P.D && etat !== 'charge') { if (etat === 'titre') { P.moi.maj(dt); P.amis.forEach(a => { if (a.la) a.l.maj(dt); }); P.D.bouge = true; if (P.page === 'vestiaire') { if (P.tire == null) { if (P.vers != null) { P.tourne += (P.vers - P.tourne) * Math.min(1, dt * 3); if (Math.abs(P.vers - P.tourne) < .02) P.vers = null; } P.tourne += P.tv; P.tv *= Math.exp(-dt * 4); } P.moi.g.rotation.y = P.tourne; } } P.chat.maj(temps, dt); } P.dt = dt;
  image1(dt);
};
dessiner = () => {
  if (etat !== 'titre' || !P.D) return dessiner1(); if (P.page === 'vestiaire') return P.V.dessiner(P.dt || .016);
  const c = VUES[P.page] || VUES.accueil, v = P.vue || (P.vue = { p: c.p.clone(), b: c.b.clone(), f: c.f }), k = P.net == null ? 1 : Math.min(1, (P.dt || .016) * 3.2); v.p.lerp(c.p, k); v.b.lerp(c.b, k); v.f += (c.f - v.f) * k; P.net = 1; cam.position.copy(v.p); cam.position.x += Math.sin(temps * .25) * .06; cam.lookAt(v.b); if (cam.fov !== v.f) { cam.fov = v.f; cam.updateProjectionMatrix(); } regard(); placerNoms(); dessiner1();
};
