/* Les menus (accueil, solo, multijoueur, salon), le vestiaire et ton lutin (Moi). jeu.js appelle Menus.preparer, ecran, image et dessiner ;
   reseau.js appelle Menus.reseau quand l'équipe change et Menus.dit pour ses messages. */
'use strict';
/* ton lutin : nom, look et corps ; gardé par Sauve, présenté aux autres par Net */
const Moi = (() => { const g = Sauve.lutin(), n = l => l[Math.random() * l.length | 0]; if (g) return { nom: Lutin.nom(g.nom), look: Lutin.propre(g.look), l: null };
  const t = n(Lutin.COULEURS.tunique[1].slice(0, 8)), m = { nom: 'Lutin', look: { ...Lutin.NORMAL, tunique: t }, l: null }; Sauve.garderLutin(m, false); return m; })();   // première fois : une tunique au hasard, pour ne pas être tous en rouge
const Menus = (() => {
const P = { page: 'accueil', onglet: 'visage', passe: [], tourne: .25, tv: 0, tire: null, vue: null };
/* où regarde la caméra dans l'atelier, page par page */
const VUES = { accueil: { p: V(-.95, 1.0, -.15), b: V(-.95, .86, -3), f: 46 }, solo: { p: V(.4, 2.35, 3.5), b: V(0, .15, -.7), f: 58 }, multi: { p: V(-1.0, 1.12, 1.0), b: V(-1.0, .85, -3), f: 59 } };
VUES.salon = VUES.multi;
const PLACES = [[-.45, -2.45, .1], [.3, -2.65, 0], [1.05, -2.65, -.12], [1.78, -2.45, -.25]];
const equipe = () => [...Net.autres.values()].filter(A => A.look).sort((a, b) => a.n - b.n);

function preparer() { P.D = S[0]; Moi.l = Lutin.faire(Moi.look); }
function poserMoi() {
  if (!Moi.l) return; const g = Moi.l.g, v = P.page === 'vestiaire'; (v ? P.V.sc : P.D.scene).add(g); g.visible = true; g.scale.setScalar(1); if (v) { g.position.set(0, .012, 0); return; } const s = P.page === 'multi' || P.page === 'salon'; g.position.set(s ? PLACES[0][0] : -.02, 0, s ? PLACES[0][1] : -2.15); g.rotation.set(0, s ? PLACES[0][2] : -.12, 0);
  equipe().slice(0, 3).forEach((A, i) => { Net.batir(A); P.D.scene.add(A.g); A.salle = -1; A.obj.visible = A.plaque.visible = false; const [x, z, r] = PLACES[i + 1]; A.g.visible = P.page === 'salon'; A.g.position.set(x, 0, z); A.g.rotation.set(0, r, 0); A.g.scale.setScalar(1); A.l.g.rotation.y = 0; });
  const C = P.D.chat; C.pose = 'dort'; if (P.page === 'solo') auCoin(C); else { C.g.position.set(s ? -1.3 : -.95, .02, s ? -2.3 : -2.6); C.g.rotation.y = .9; } P.D.bouge = true;
}
const auCoin = C => { C.g.position.set(CHAT[0], .02, CHAT[1]); C.g.rotation.y = .6; };

/* ---------- les pages ---------- */
function page(p, sec) {
  const change = P.page !== p, noir = (p === 'vestiaire') !== (P.page === 'vestiaire') && !sec;
  const faire = () => {
    if (etat !== 'titre') return; if (P.page === 'vestiaire' && p !== 'vestiaire') Net.presenter(); if (p === 'vestiaire' && !P.V) P.V = faireVestiaire();
    P.page = p; for (const e of document.querySelectorAll('.page')) e.hidden = e.dataset.page !== p; $('titre').dataset.p = p; $('noms').hidden = p !== 'salon' && p !== 'multi';
    // les jouets dégringolent quand on choisit un mode, et le tapis est dégagé ailleurs
    if (p === 'solo') { if (!attente && jouets.every(j => j.etat === 'attente')) attente = jouets.length; $('t-solo').textContent = Net.role === 'hote' ? 'À quoi joue l’équipe ?' : 'Jouer seul'; } else if (jouets.some(j => j.etat !== 'attente')) { repandre('hotte'); attente = 0; }
    if (p === 'vestiaire') { P.tourne = .25; P.tv = 0; P.vers = null; Moi.l.jouer('repos'); onglet(P.onglet); } poserMoi(); P.net = sec ? null : 1;
    const f = p === 'accueil' && !$('b-reprise').hidden ? $('b-reprise') : document.querySelector('.page:not([hidden]) [data-premier]:not([hidden])'); if (f) f.focus({ preventScroll: true }); };
  if (noir && change) { const v = $('voile'); v.style.opacity = 1; setTimeout(() => { faire(); setTimeout(() => { v.style.opacity = 0; }, 60); }, 190); } else faire();
}
const reculer = () => {
  if (!$('reglages').hidden) { $('reglages').hidden = true; return; } if (P.page === 'vestiaire') return page(enSalon() ? 'salon' : 'accueil'); if (P.page === 'solo' && Net.role === 'hote') return page('salon');
  if (P.page === 'salon') { Net.quitter(); return page('multi'); } if (P.page === 'multi' && Net.role) Net.quitter(); if (P.page !== 'accueil') page('accueil');
};
const enSalon = () => Net.role === 'hote' || (Net.role === 'invite' && !!Net.hote);
document.querySelectorAll('[data-va]').forEach(b => { b.onclick = () => { Sons.demarrer(); page(b.dataset.va); }; }); document.querySelectorAll('[data-recule]').forEach(b => { b.onclick = reculer; });
let bulleT; function bulle(t) { $('bulle').textContent = t; $('bulle').className = 'vu'; clearTimeout(bulleT); bulleT = setTimeout(() => { $('bulle').className = ''; }, 2600); }
/* jeu.js change d'écran : on entre dans les menus, ou on en sort */
let avant = '';
let invitation = /[?&]code=([A-Za-z0-9]{5})\b/.exec(location.search);   // venu par un lien d'invitation
function ecranMenus(e) {
  $('noms').hidden = true; if (e === 'titre') { P.passe = []; const p = enSalon() ? 'salon' : 'accueil'; attente = 0; P.page = p; page(p, true); reseau(); if (invitation && !window.SANS_RESEAU) { $('code').value = invitation[1].toUpperCase(); invitation = null; history.replaceState(null, '', location.pathname); page('multi', true); dit('Touche « Rejoindre » pour entrer dans la partie.'); $('b-rejoindre').focus({ preventScroll: true }); } }
  else if (avant === 'titre' || !avant) { if (P.page === 'vestiaire') Net.presenter(); if (Moi.l) { Moi.l.g.visible = false; } Net.autres.forEach(Net.oter); if (P.D) auCoin(P.D.chat); $('voile').style.opacity = 0; }
  avant = e; if (cam.fov !== Sauve.reglages.champ) { cam.fov = Sauve.reglages.champ; cam.updateProjectionMatrix(); }
}
/* la dernière partie gardée, proposée dès l'accueil */
function reprise() { const k = Sauve.derniere(), b = $('b-reprise'); b.hidden = !k; if (!k) return; const p = Sauve.partie(k); b.innerHTML = `<b>Reprendre</b><small>${REGLES[k].t}, ${p.poses} jouets sur ${p.total}</small>`; b.onclick = () => lancerPartie(k, true); }
addEventListener('keydown', e => { if (etat !== 'titre' || e.defaultPrevented) return; if (e.code === 'Escape') { reculer(); return; } const d = { ArrowDown: 1, ArrowUp: -1 }[e.code]; if (!d || /INPUT|SELECT/.test(document.activeElement.tagName)) return; const l = [...document.querySelectorAll(!$('commandes').hidden ? '#commandes button' : $('reglages').hidden ? '.page:not([hidden]) button:not([hidden]), .page:not([hidden]) a' : '#reglages button')].filter(b => b.offsetParent), i = l.indexOf(document.activeElement); if (l.length) { e.preventDefault(); l[(i + d + l.length) % l.length].focus(); } });

/* ---------- jouer à plusieurs : la page et le salon suivent Net ---------- */
let presents = new Set();
function reseau() {
  if (etat !== 'titre') return; const s = enSalon(); if (s && P.page === 'multi') page('salon'); else if (!s && (P.page === 'salon' || (P.page === 'solo' && $('t-solo').textContent !== 'Jouer seul'))) page('multi');
  $('b-rejoindre').textContent = Net.role === 'invite' && !Net.hote ? 'Annuler' : 'Rejoindre'; if (!s) { presents = new Set(); return; }
  const l = equipe(), hote = Net.role === 'hote', chef = Net.autres.get(0), n = 1 + l.length, tous = Net.role === 'hote' ? 1 + [...Net.autres.values()].filter(A => A.pret).length : n;
  $('net-code').textContent = Net.code; $('s-qui').textContent = hote ? 'Donne ce code à tes amis' : chef && chef.nom ? `Tu es dans la partie de ${chef.nom}` : 'Tu es dans la partie'; $('b-choisir').hidden = $('b-copier').hidden = !hote;
  $('s-etat').textContent = hote ? tous === 1 ? 'On attend du monde…' : tous === 4 ? 'L’équipe est au complet.' : `${tous} lutins sur 4, on peut déjà commencer.` : `${n} lutins sur 4. ${chef && chef.nom ? chef.nom : 'L’hôte'} choisit le jeu…`;
  if (P.page === 'salon') { poserMoi(); for (const A of l) if (!presents.has(A.n)) { A.l.jouer('joie'); setTimeout(() => { if (etat === 'titre' && A.l) A.l.jouer('repos'); }, 1700); if (presents.size || hote) { Moi.l.jouer('joie'); setTimeout(() => { if (etat === 'titre') Moi.l.jouer('repos'); }, 1700); Sons.jouer('casier'); } } }
  presents = new Set(l.map(A => A.n));
}
$('b-heberger').onclick = () => { Sons.demarrer(); Net.heberger(); }; $('b-quitter').onclick = reculer;
try { $('code').value = sessionStorage.getItem('atelier.code') || ''; } catch (e) { /* stockage bloqué */ }
$('f-code').onsubmit = e => { e.preventDefault(); Sons.demarrer(); if (Net.role) return Net.quitter(); try { sessionStorage.setItem('atelier.code', $('code').value); } catch (x) { /* stockage bloqué */ } Net.rejoindre($('code').value); };
const dit = (t, err) => { const e = $('net-etat'); e.textContent = t; e.className = err ? 'err' : ''; };
if (window.SANS_RESEAU) { $('b-heberger').hidden = $('f-code').hidden = true; dit('Pour jouer à plusieurs, il faut ouvrir le jeu depuis la Ludothèque : cette copie ne peut pas joindre un autre appareil.'); }
/* le lien porte le code (?code=) : l'ami n'a plus qu'à toucher « Rejoindre » ; sur téléphone, on l'envoie par la messagerie de son choix */
const lienCode = () => location.origin + location.pathname + '?code=' + Net.code;
if (window.TACTILE && navigator.share) $('b-copier').textContent = 'Envoyer le code';
$('b-copier').onclick = () => { if (window.TACTILE && navigator.share) { navigator.share({ title: 'L’atelier en pagaille', text: `Rejoins-moi dans l’atelier du père Noël ! Code : ${Net.code}`, url: lienCode() }).catch(() => {}); return; } const rate = () => bulle('Copie impossible ici : note-le.'); try { navigator.clipboard.writeText(Net.code).then(() => bulle('Code copié.'), rate); } catch (e) { rate(); } };
const noms = [0, 1, 2, 3].map(() => { const e = document.createElement('span'); $('noms').append(e); return e; });
const HAUTS = { vert: 1.3, bonnet: 1.3, raye: 1.3, bois: 1.46, houx: 1.24, oreilles: 1.2, etoile: 1.52, mage: 1.4, heaume: 1.32, viking: 1.38, couronne: 1.28, espace: 1.28, mineur: 1.3, velo: 1.28, essai: 1.28, sport: 1.2, ours: 1.22, noel: 1.3, casquette: 1.26, paille: 1.3, magie: 1.42, shako: 1.6, bibi: 1.36, aviateur: 1.2, bandeau: 1.26, rien: 1.2 };
function placerNoms() { if ($('noms').hidden) return; const l = [[Moi.l, Net.nom || Moi.nom, Moi.l.g], ...(P.page === 'salon' ? equipe().slice(0, 3).filter(A => A.g).map(A => [A.l, A.nom, A.g]) : [])]; noms.forEach((e, i) => { e.hidden = !l[i]; if (!l[i]) return; const [L, n, g] = l[i]; tv.copy(g.position).y = .06 + HAUTS[L.look.chapeau] * Lutin.TAILLES[L.look.taille][1]; tv.project(cam); if (e.textContent !== n) e.textContent = n; e.style.transform = `translate(-50%,-100%) translate(${(tv.x + 1) / 2 * innerWidth}px,${(1 - tv.y) / 2 * innerHeight}px)`; }); }

/* ---------- le vestiaire ---------- */
const ONGLETS = { visage: 'Visage', chapeau: 'Chapeau', tenue: 'Haut', bas: 'Bas', acc: 'Accessoires', couleurs: 'Couleurs', allure: 'Allure' };
$('onglets').innerHTML = Object.entries(ONGLETS).map(([k, n]) => `<button role="tab" data-o="${k}">${n}</button>`).join('');
$('onglets').onclick = e => { const o = e.target.dataset.o; if (!o) return; onglet(o); if (o !== 'acc' && P.tourne > 1.8) P.vers = .25; };
function changer(q, sauve = true) { if (sauve) P.passe.push(Moi.look); if (P.passe.length > 40) P.passe.shift(); Moi.look = { ...Moi.look, ...q }; Moi.l.habiller(Moi.look); Sauve.garderLutin(Moi, true); $('b-annuler').disabled = !P.passe.length; onglet(P.onglet, true); }
/* une petite photo de ton lutin avec chaque choix : elle suit tes couleurs */
const photo = { sc: new THREE.Scene(), cam: new THREE.PerspectiveCamera(24, 1, .1, 20) };
function photos(l) {   // l : [look, cadrage, canvas]
  if (!photo.l) { photo.l = Lutin.faire(Moi.look); photo.sc.add(photo.l.g, new THREE.HemisphereLight('#ffffff', '#c9a184', .95)); const d = new THREE.DirectionalLight('#fff1da', 1.15); d.position.set(-1, 2, 2.5); photo.sc.add(d); }
  rendu.setRenderTarget(null); rendu.setScissorTest(false); rendu.setPixelRatio(1); rendu.setSize(168, 168, false); rendu.setClearColor('#000000', 0);
  for (const [look, c, k] of l) { photo.l.habiller(look); photo.l.maj(.001); const [y, d, ry] = c; photo.l.g.rotation.y = ry; photo.cam.position.set(0, y + .06, d); photo.cam.lookAt(0, y, 0); rendu.clear(); rendu.render(photo.sc, photo.cam); const g = k.getContext('2d'); g.clearRect(0, 0, 168, 168); g.drawImage(rendu.domElement, 0, 0); }
  rendu.setClearColor('#1a100c', 1); rendu.setPixelRatio(Sauve.reglages.qual === 'basse' ? .75 : Math.min(devicePixelRatio, 1.75)); taille(); dessiner();
}
const CADRE = { visage: [.8, 2.1, .25], chapeau: [.95, 2.75, .3], tenue: [.44, 2.45, .3], lunettes: [.8, 1.8, .2], nez: [.8, 1.8, .3], barbe: [.72, 2, .25], echarpe: [.55, 2, .2], tablier: [.42, 2.3, .3], grelots: [.56, 1.9, .2], cape: [.48, 2.9, 2.6], noires: [.8, 1.8, .3], rondes: [.8, 1.8, .2], masque: [.78, 1.9, .3], heros: [.48, 2.9, 2.6], sac: [.55, 2.7, 2.6], bas: [.2, 1.55, .35], demi: [.8, 1.8, .3], nuit: [.8, 1.8, .3], foulard: [.55, 2, .2], ...Object.fromEntries(['voyage', 'cartable', 'outils', 'potions', 'carquois', 'reacteur', 'ailes', 'queue'].map(k => [k, [.5, 2.5, 2.6]])) };
const DOS = ['cape', 'heros', 'sac', 'voyage', 'cartable', 'outils', 'potions', 'carquois', 'reacteur', 'ailes', 'queue'], BONNETS = ['noel', 'vert', 'bonnet', 'raye'], PAREILS = ['foulard', 'pelerine'];   // leurs bottes ressemblent trop à celles du lutin : pas proposées deux fois
function onglet(o, garde) {
  $('nom-v').hidden = o !== 'allure'; P.onglet = o; const L = Moi.look, C = $('choix-v'); for (const b of $('onglets').children) b.setAttribute('aria-selected', b.dataset.o === o); $('b-annuler').disabled = !P.passe.length; const zone = { visage: [.9, 2.9], chapeau: [1.0, 3.3], tenue: [.66, 3.9], bas: [.5, 3.3], acc: [.72, 3.9], couleurs: [.7, 4.2], allure: [.78, 4.5] }[o]; Object.assign(P.V.but, { y: zone[0], d: zone[1] });
  const tuiles = (l, oui) => `<div class="tuiles">${l.map(([k, n]) => `<button data-t="${k}" aria-pressed="${oui(k)}"><canvas width="168" height="168"></canvas>${n}</button>`).join('')}</div>`, pastilles = k => `<fieldset><legend>${Lutin.COULEURS[k][0]}</legend>${Lutin.COULEURS[k][1].map((c, i) => `<button class="past" data-c="${k}" data-h="${c}" aria-pressed="${L[k] === c}" aria-label="${Lutin.COULEURS[k][0]}, couleur ${i + 1}" style="--c:${c}"></button>`).join('')}</fieldset>`, seg = (k, T, n) => `<fieldset class="seg"><legend>${n}</legend>${Object.entries(T).map(([i, [t]]) => `<button data-s="${k}" data-h="${i}" aria-pressed="${L[k] === i}">${t}</button>`).join('')}</fieldset>`;
  const foc = garde && document.activeElement && C.contains(document.activeElement) ? [...C.querySelectorAll('button')].indexOf(document.activeElement) : -1, haut = C.scrollTop;
  const teint = Lutin.DU_BUNDLE(L) ? seg('teint', Lutin.TEINTS, 'Couleurs des nouvelles têtes, chapeaux et tenues') : '';
  if (o === 'visage') C.innerHTML = teint + tuiles(Object.entries(Lutin.TETES).map(([k, t]) => [k, t[1]]), k => L.tete === k) + pastilles('cheveux') + pastilles('peau');
  if (o === 'chapeau') C.innerHTML = teint + tuiles(Object.entries(Lutin.CHAPEAUX), k => L.chapeau === k);
  if (o === 'tenue') C.innerHTML = teint + tuiles(Object.entries(Lutin.TENUES).map(([k, t]) => [k, t[1]]), k => (L.tenue || 'lutin') === k) + pastilles('tunique') + pastilles('accent');
  if (o === 'bas') C.innerHTML = teint + tuiles(Object.entries(Lutin.BAS).filter(([k]) => !PAREILS.includes(k)), k => (PAREILS.includes(L.bas) ? 'lutin' : L.bas) === k) + pastilles('pantalon') + pastilles('cuir');
  if (o === 'acc') C.innerHTML = '<p>Autant que tu veux, avec une paire de lunettes et un sac à la fois.</p>' + tuiles(Object.entries(Lutin.ACC), k => L.acc.includes(k));
  if (o === 'couleurs') C.innerHTML = teint + ['tunique', 'accent', 'pantalon', 'cuir'].map(pastilles).join('');
  if (o === 'allure') C.innerHTML = '<label for="i-nom">Prénom<input id="i-nom" maxlength="12" autocomplete="off" spellcheck="false"></label><p>Il s’affiche au-dessus de ta tête quand vous êtes plusieurs.</p>' + seg('taille', Lutin.TAILLES, 'Taille') + seg('carrure', Lutin.CARRURES, 'Carrure');
  if (o === 'allure') { $('i-nom').value = Moi.nom; $('i-nom').oninput = e => { Moi.nom = Lutin.nom(e.target.value); $('nom-v').textContent = Moi.nom; Sauve.garderLutin(Moi, true); }; }
  $('nom-v').textContent = Moi.nom; C.scrollTop = garde ? haut : 0; if (foc >= 0) { const b = C.querySelectorAll('button')[foc]; if (b) b.focus({ preventScroll: true }); }
  const c = [...C.querySelectorAll('[data-t]')]; if (c.length) photos(c.map(b => { const k = b.dataset.t, l = o === 'tenue' ? { ...L, tenue: k, acc: [] } : o === 'bas' ? { ...L, bas: k, acc: [] } : o === 'visage' ? { ...L, tete: k, chapeau: 'rien', acc: [] } : o === 'chapeau' ? { ...L, chapeau: k, acc: [], taille: 'moyen', carrure: 'normal' } : { ...L, chapeau: 'rien', acc: [k], taille: 'moyen', carrure: 'normal' }; return [{ ...l, taille: 'moyen', carrure: 'normal' }, o === 'chapeau' && BONNETS.includes(k) ? [.95, 2.75, 1.25] : CADRE[o === 'acc' ? k : o], b.querySelector('canvas')]; }));
}
$('choix-v').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { t, c, s, h } = b.dataset, L = Moi.look; if (t) { if (P.onglet === 'acc') { changer({ acc: Lutin.avecAcc(L.acc, t) }); if (DOS.includes(t) && !L.acc.includes(t)) P.vers = 2.7; } else changer({ [{ visage: 'tete', chapeau: 'chapeau', tenue: 'tenue', bas: 'bas' }[P.onglet]]: t }); } else if (c || s) changer({ [c || s]: h }); Sons.demarrer(); Sons.jouer('prendre'); };
let joieT; $('b-hasard').onclick = () => { Sons.demarrer(); changer(Lutin.hasard()); Moi.l.jouer('joie'); clearTimeout(joieT); joieT = setTimeout(() => { if (etat === 'titre') Moi.l.jouer('repos'); }, 1650); Sons.jouer('casier'); }; $('b-annuler').onclick = () => { const l = P.passe.pop(); if (l) changer(l, false); };
{ const z = $('tourner'); z.onpointerdown = e => { P.tire = e.clientX; P.vers = null; z.setPointerCapture(e.pointerId); }; z.onpointermove = e => { if (P.tire == null) return; P.tv = (e.clientX - P.tire) * .011; P.tourne += P.tv; P.tire = e.clientX; }; z.onpointerup = z.onpointercancel = () => { P.tire = null; }; z.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.code]; if (d) { P.tv = d * .06; P.vers = null; e.preventDefault(); } }; }

/* ---------- chaque image ---------- */
function image(dt) {
  P.dt = dt; if (etat !== 'titre' || !Moi.l) return; Moi.l.maj(dt); if (P.page === 'salon') for (const A of equipe()) if (A.l) A.l.maj(dt); P.D.bouge = true; if (P.page !== 'vestiaire') return;
  if (P.tire == null) { if (P.vers != null) { P.tourne += (P.vers - P.tourne) * Math.min(1, dt * 3); if (Math.abs(P.vers - P.tourne) < .02) P.vers = null; } P.tourne += P.tv; P.tv *= Math.exp(-dt * 4); } Moi.l.g.rotation.y = P.tourne;
}
/* l'écran titre ; faux si c'est à jeu.js de dessiner la partie */
function dessinerMenus() {
  if (etat !== 'titre' || !P.D) return false; if (P.page === 'vestiaire' && P.V) { P.V.dessiner(P.dt || .016); return true; }
  const c = VUES[P.page] || VUES.accueil, v = P.vue || (P.vue = { p: c.p.clone(), b: c.b.clone(), f: c.f }), k = P.net == null ? 1 : Math.min(1, (P.dt || .016) * 3.2); v.p.lerp(c.p, k); v.b.lerp(c.b, k); v.f += (c.f - v.f) * k; P.net = 1; cam.position.copy(v.p); cam.position.x += Math.sin(temps * .25) * .06; cam.lookAt(v.b); if (cam.fov !== v.f) { cam.fov = v.f; cam.updateProjectionMatrix(); } regard(); placerNoms(); return false;
}
return { preparer, ecran: ecranMenus, image, dessiner: dessinerMenus, reseau, dit, bulle, reprise, page, HAUTS, get p() { return P; } };
})();
