/* Sac, coffres et cuisine de la maquette « Île en blocs ». Chargé avant blocs.js, dont il utilise les fonctions (rien n'est lancé ici).
   Tout ce qu'on porte est dans « sac » (sorte → nombre, sans limite par sorte ; le nombre de sortes dépend du sac à dos, et le surplus tombe aux pieds du héros) ; « rang » (la barre) et « poche » (le sac) disent où c'est rangé.
   On range en faisant glisser, au doigt ou à la souris.
   Un coffre et une marmite s'ouvrent au lieu de se casser ; ils se ramassent depuis leur panneau, une fois vides. */
'use strict';
const PLATS = [
  { cle: 'soupe', nom: 'Soupe du potager', faut: { carotte: 2, patate: 1, oignon: 1 }, bonus: ['pioche'], soin: 3, teinte: '#d8642e' },
  { cle: 'salade', nom: 'Salade de tomates', faut: { laitue: 1, tomate: 2 }, bonus: ['course'], soin: 2, teinte: '#8fc24a' },
  { cle: 'puree', nom: 'Purée', faut: { patate: 2 }, bonus: ['saut'], soin: 2, teinte: '#efc35a' },
  { cle: 'veloute', nom: 'Velouté de citrouille', faut: { citrouille: 1, oignon: 1 }, bonus: ['pioche', 'saut'], soin: 3, teinte: '#f08a24' },
  { cle: 'poelee', nom: 'Poêlée de légumes', faut: { carotte: 2, tomate: 2, oignon: 1 }, bonus: ['pioche', 'course'], soin: 4, teinte: '#e0602c' },
  { cle: 'omelette', nom: 'Omelette aux champignons', faut: { oeuf: 2, champignon: 1 }, bonus: ['pioche', 'course'], soin: 4, teinte: '#ffd34a' },
  { cle: 'potage', nom: 'Potage au lait', faut: { patate: 2, seauLait: 1 }, bonus: ['saut', 'course'], soin: 4, teinte: '#f6ead0' },
  { cle: 'festin', nom: 'Festin de l’île', faut: { citrouille: 1, tomate: 2, patate: 2, oeuf: 2, champignon: 1 }, bonus: ['pioche', 'course', 'saut'], soin: 99, fete: 1, teinte: '#f3a13a' }];   // soin : demi-cœurs rendus ; fete : le premier donne un cœur de plus, et les habitants ne le cuisinent pas
const resteSac = t => LEGUMES.some(l => l.id === t) ? 'Les récoltes restent dans le sac' : `${B[t].nom} : à garder dans le sac`;
/* le sac à dos : neuf places de plus à chaque fois */
const DOS = [{ nom: 'Pas de sac à dos' }, { nom: 'Sac à dos' }, { nom: 'Grand sac à dos' }], iconesDos = [], POCHES = 18; let dos = 0;
const EFFETS = { pioche: 'creuser deux fois plus vite', course: 'courir plus vite', saut: 'sauter deux blocs' }, CUISSON = 6, DUREE = 60;   // secondes (temps d'essai)
const rang = Array(9).fill(null), poche = Array(18).fill(null), COFFRE = 24, coffres = new Map(), marmites = new Map(), bonus = { pioche: 0, course: 0, saut: 0 };   // coffres : case → places { t, n } ou null ; marmites : case → { x, y, z, r, t, g }
const AIDE_SAC = ' Le sac garde tout ce que tu ramasses et remplit la barre du bas : fais glisser les objets pour les ranger. Touche un coffre ou la marmite pour l’ouvrir : rien ne se casse. Un plat mangé rend des cœurs et donne un petit bonus.';
let fiche = null, pris = null, tire = null, tireT = 0, sousMain = 0, dernierBonus = '', portraits = [];   // fiche : panneau ouvert { type, i, x, y, z } ; pris : place choisie d'un toucher ; tire : objet qu'on fait glisser ; sousMain : dernière sorte montrée

/* ---------- les objets ---------- */
const plat = t => t ? B[t].plat : null, legume = t => t ? B[t].legume : null, unique = t => t === ID.houe || t === ID.graines, aPlace = t => !!ou(t) || poche.includes(null) || !legume(t) && rang.indexOf(null) > 0, aPanneau = t => t === ID.coffre || t === ID.marmite || t === ID.etabli || t === ID.panneau;
for (const [l, k] of [[LEGUMES, 'legume'], [PLATS, 'plat']]) l.k = k;
function declarerObjets() { for (const l of [LEGUMES, PLATS]) for (const o of l) { o.id = ID[o.cle] = B.length; B.push({ cle: o.cle, nom: o.nom[0].toUpperCase() + o.nom.slice(1), p: 1, outil: 1, [l.k]: o }); } }   // ni les légumes ni les plats ne se posent dans le monde
/* chaque sorte n'a qu'une place : dans la barre (rang, la première est à la pioche) ou dans le sac (poche) */
const zones = { rang, poche }, ou = t => { let i = rang.indexOf(t); if (i > 0) return { z: 'rang', i }; i = poche.indexOf(t); return i < 0 ? null : { z: 'poche', i }; }, nombre = t => sac.get(t) || 0;
function ajouter(t, n = 1, place) {
  if (!aPlace(t)) { poserParTerre(t, n, J.p); dire(`Sac plein : ${B[t].nom.toLowerCase()} à tes pieds`, 2.2); return; }   // rien n'est jamais perdu
  sac.set(t, nombre(t) + n); if (ou(t)) return; if (place && zones[place.z][place.i] === null && !(place.z === 'rang' && legume(t))) { zones[place.z][place.i] = t; return; }
  const i = legume(t) ? -1 : rang.indexOf(null); if (i > 0) return void (rang[i] = t); poche[poche.indexOf(null)] = t;
}
function retirer(t, n = 1) { const r = nombre(t) - n; if (r > 0) return void sac.set(t, r); const p = ou(t); sac.delete(t); if (p) zones[p.z][p.i] = null; }
function porterSac(n) { dos = n; while (poche.length < POCHES + 9 * n) poche.push(null); montrerDos(); }
function montrerDos() { const n = Object.keys(KIT.pieces).findIndex(k => /Backpack/.test(k)); heros.children[0].children.filter(o => o.isSkinnedMesh).slice(n * 2, n * 2 + 2).forEach(o => { o.visible = dos > 0; }); }
function modelesCuisine() {
  const K = {}; for (const [k, m] of Object.entries(KIT.cuisine)) K[k] = geoKit(m, m.k); K.feuille = teinte(K.feuille, .5, 1.25, 1.6);
  const F = { soupe: [[K.ragout, pose(0, 0, 0)]], veloute: [[K.bol, pose(0, 0, 0)], [teinte(K.sauce, 1.05, 3.1, .35), pose(0, .2, 0, .5)], ...touffe(3, .2, .06, 1.2, '#2f8f3a', '#7fd04a', { y: .23, penche: .7 })],
    salade: [[K.bol, pose(0, 0, 0)], ...[0, 1, 2, 3].map(i => [K.feuille, pose(Math.sin(i * 1.57) * .2, .24, Math.cos(i * 1.57) * .2, .5, i * 1.57, .5)]), [K.tomates, pose(.08, .27, .1, .52, .4, .25)], [K.tomates, pose(-.14, .3, -.1, .42, 2, -.2)]],
    puree: [[K.assiette, pose(0, 0, 0)], [K.puree, pose(0, .05, 0, 1.05, .3, 0, 0, 1.5)], ...touffe(4, .13, .035, 1, '#2f8f3a', '#7fd04a', { y: .36, penche: .6 })],
    poelee: [[K.poele, pose(0, 0, 0)], [K.carottes, pose(-.12, .1, .1, .6, .4)], [K.tomates, pose(.16, .1, -.02, .55, 1)], [K.oignons, pose(-.02, .24, -.12, .55, .3, .3)], [K.oignons, pose(-.1, .2, .2, .42, 1, -.3)]],
    omelette: [[K.poele, pose(0, 0, 0)], [teinte(K.puree, 1.25, 1.02, .28), pose(0, .06, 0, 1.12, .3, 0, 0, .55)], ...[[-.16, .12, .2], [.15, .06, 1.6], [.02, -.17, 3]].map(([x, z, a]) => [geoKit(KIT.ferme.champignon, KIT.ferme.champignon.k), pose(x, .3, z, .42, a, .5)]), ...touffe(3, .12, .035, 1, '#2f8f3a', '#7fd04a', { y: .24, penche: .7 })],
    potage: [[K.bol, pose(0, 0, 0)], [teinte(K.sauce, 1.4, 6.6, 4.4), pose(0, .2, 0, .5)], ...touffe(4, .16, .045, 1.2, '#2f8f3a', '#7fd04a', { y: .23, penche: .7 })],
    festin: [[K.assiette, pose(0, 0, 0, 1.25)], [LEGUMES.find(l => l.cle === 'citrouille').geo, pose(0, .3, -.06, .62)], [K.puree, pose(-.3, .06, .16, .5, .3)], [K.carottes, pose(.3, .08, .14, .5, .4)], [K.tomates, pose(.02, .1, .34, .46, 1)], [K.oignons, pose(.32, .12, -.2, .42, 1)], [K.feuille, pose(-.34, .1, -.16, .5, 2, .4)]] };
  for (const p of PLATS) { const g = fusion(F[p.cle]); g.computeBoundingBox(); const b = g.boundingBox, q = b.getSize(new THREE.Vector3()), k = 1.05 / Math.max(q.x, q.y, q.z), c = b.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z); g.scale(k, k, k); geos[p.id] = g; }
  for (const l of LEGUMES) geos[l.id] = l.geo;
}
function photosCuisine(photo) { for (const p of PLATS) { const m = new THREE.Mesh(geos[p.id], matP); m.scale.setScalar(1.45); icones[p.id] = photo(m); } for (const l of LEGUMES) icones[l.id] = l.icone; }
/* le sac à dos et le portrait du héros, photographiés eux aussi */
function photosHeros() {
  const g = heros.children[0], n = Object.keys(KIT.pieces).findIndex(k => /Backpack/.test(k)), geo = g.children.filter(o => o.isSkinnedMesh)[n * 2].geometry; geo.computeBoundingBox(); const b = geo.boundingBox, q = b.getSize(new THREE.Vector3()), k = 1.35 / Math.max(q.x, q.y, q.z), m = new THREE.Mesh(geo, matP), o = new THREE.Group(); m.scale.setScalar(k); b.getCenter(m.position).multiplyScalar(-k); o.add(m); o.rotation.y = Math.PI;
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, .1, 20), d = new THREE.DirectionalLight(0xffffff, .65), prise = () => { rendu.clear(); rendu.render(s, c); return $('vue').toDataURL(); }; d.position.set(1, 3, 2.5); s.add(new THREE.HemisphereLight(0xffffff, 0x99a0a8, .75), d); c.position.set(2.3, 2, 2.9); c.lookAt(0, 0, 0); s.add(o); const image1 = prise(); $('b-sac').innerHTML = `<img src="${image1}" alt="">`; iconesDos.push(image1, image1); m.scale.multiplyScalar(1.12); m.material = matP.clone(); m.material.color.setRGB(1.25, .95, .62); iconesDos.push(prise()); m.material.dispose(); s.remove(o);
  rendu.setSize(260, 340, false); c.aspect = 260 / 340; c.position.set(.9, 1.5, 4.6); c.lookAt(0, .88, 0); c.updateProjectionMatrix(); jouer('Idle_A'); mixer.update(.4); const ombre = heros.getObjectByName('ombre'); ombre.visible = false; heros.visible = true; s.add(heros); portraits = [0, 1].map(k => { dos = k; montrerDos(); return prise(); }); dos = 0; montrerDos(); scene.add(heros); heros.visible = false; ombre.visible = true;
}

/* ---------- coffres et marmites dans le monde ---------- */
const TRESOR = [['or', 10], ['dynamite', 5], ['lampe', 8]];
function viderCases() { coffres.clear(); for (const i of [...marmites.keys()]) oterMarmite(i); }
const garnir = l => Array.from({ length: COFFRE }, (_, i) => l[i] || null);
function garnirCoffres() { for (let i = 0; i < M.length; i++) if (M[i] === ID.coffre) coffres.set(i, garnir((tresors.get(i) || TRESOR).map(([k, n]) => ({ t: ID[k], n })))); }
function installer(x, y, z, t) { const i = idx(x, y, z); if (t === ID.coffre) coffres.set(i, garnir([])); else if (t === ID.marmite) mettreMarmite(x, y, z); else if (t === ID.pousse) planterPousse(x, y, z); }
/* un coffre ou une marmite s'en va : ce qu'il contient revient dans le sac */
function desinstaller(x, y, z, t) { const i = idx(x, y, z); if (t === ID.coffre) { for (const c of coffres.get(i) || []) if (c) ajouter(c.t, c.n); coffres.delete(i); } else if (t === ID.marmite) { const m = marmites.get(i); if (m && m.r) ajouter(m.r.id); oterMarmite(i); } }
const matFeu = new THREE.MeshBasicMaterial({ color: 0xffa12e, fog: false }), matCoeur = new THREE.MeshBasicMaterial({ color: 0xffe27a, fog: false }), matVapeur = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false }), geoFeu = new THREE.ConeGeometry(.09, .3, 6).translate(0, .15, 0), geoBulle = new THREE.IcosahedronGeometry(.1, 1), geoSoupe = new THREE.CylinderGeometry(.27, .27, .03, 14);
function mettreMarmite(x, y, z) {
  const g = new THREE.Group(), m = { x, y, z, r: null, t: 0, g, feu: [], vapeur: [] }; g.position.set(x + .5, y, z + .5);
  for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(geoFeu, k % 2 ? matCoeur : matFeu), a = k * 1.257; f.position.set(Math.sin(a) * .27, .06, Math.cos(a) * .27); g.add(f); m.feu.push(f); }
  m.soupe = new THREE.Mesh(geoSoupe, new THREE.MeshLambertMaterial({ color: 0xffffff })); m.soupe.position.y = .62; m.soupe.visible = false; g.add(m.soupe); for (let k = 0; k < 4; k++) { const v = new THREE.Mesh(geoBulle, matVapeur); v.visible = false; g.add(v); m.vapeur.push(v); }
  m.plat = new THREE.Mesh(geos[PLATS[0].id], matP); m.plat.visible = false; g.add(m.plat); scene.add(g); marmites.set(idx(x, y, z), m);
}
function oterMarmite(i) { const m = marmites.get(i); if (!m) return; scene.remove(m.g); m.soupe.material.dispose(); marmites.delete(i); }
/* un plat part sur le feu ; « gensQui » : c'est l'habitant qui cuisine, on ne prévient pas le joueur */
function allumer(m, r, gensQui = false) { m.r = r; m.t = 0; m.gens = gensQui; m.soupe.material.color.copy(lin(r.teinte)); m.plat.geometry = geos[r.id]; }
function majCuisine(dt) {
  const T = uT.value; for (const [i, m] of marmites) {
    m.g.visible = m.y < coupe; const cuit = m.r && m.t < CUISSON, k = cuit ? 1.35 : 1; m.feu.forEach((f, n) => f.scale.set(1, k * (.8 + .3 * Math.sin(T * 11 + n * 2.1) + .15 * Math.sin(T * 17 + n)), 1));
    m.soupe.visible = !!cuit; m.vapeur.forEach((v, n) => { v.visible = !!cuit; if (!cuit) return; const a = (T * .55 + n * .25) % 1; v.position.set(Math.sin(n * 2 + T) * .12, .7 + a * .9, Math.cos(n * 3 + T * .8) * .12); v.scale.setScalar(.5 + a * 1.1 - a * a * 1.4); });
    m.plat.visible = !!m.r && !cuit; if (m.plat.visible) { m.plat.position.y = 1.2 + Math.sin(T * 2.4) * .06; m.plat.rotation.y = T * .9; m.plat.scale.setScalar(.62); }
    if (cuit && (m.t += dt) >= CUISSON && !m.gens) { bruitage(1900, .35, .35); vibrer(20); if (fiche && fiche.i === i) prendrePlat(m); else dire(`${m.r.nom} : c’est prêt !`, 2.5); if (fiche) dessinerFiche(); }
  }
  if (fiche && fiche.type === 'cuisine') { const m = marmites.get(fiche.i), j = $('fiche').querySelector('.jauge i'); if (j && m && m.r) j.style.width = Math.min(100, m.t / CUISSON * 100) + '%'; }
}
function prendrePlat(m) { ajouter(m.r.id); dire(`+ ${m.r.nom}`, 1.8); m.r = null; m.t = 0; barre(); }
function cuisiner(r) {
  const m = marmites.get(fiche.i); if (!m) return; if (m.r) return dire('La marmite est déjà sur le feu', 1.5); const manque = Object.entries(r.faut).filter(([k, n]) => nombre(ID[k]) < n);
  if (manque.length) return dire('Il manque : ' + manque.map(([k, n]) => { const l = B[ID[k]].legume || { nom: B[ID[k]].nom.toLowerCase(), pl: B[ID[k]].nom.toLowerCase() }, q = n - nombre(ID[k]); return `${q} ${q > 1 ? l.pl : l.nom}`; }).join(', '), 2);
  for (const [k, n] of Object.entries(r.faut)) { retirer(ID[k], n); if (k === 'seauLait') ajouter(ID.seau, n); } allumer(m, r); bruitage(420, .3, .5); vibrer(12); barre(); dessinerFiche();
}
const effetsPlat = p => maj(p.bonus.length > 2 ? 'tous les bonus' : p.bonus.map(b => EFFETS[b]).join(' et ')), soinPlat = p => p.soin > 20 ? 'tous tes cœurs' : demis(p.soin);
function manger(t) { const p = plat(t); if (!p || !nombre(t)) return; const g = guerir(p.soin), fete1 = p.fete && !festin; for (const b of p.bonus) bonus[b] = DUREE; const oup = ou(t); retirer(t); if (p.rend) { ajouter(ID[p.rend], 1, oup); if (choix === t && !nombre(t)) { choix = ID[p.rend]; tenir(); } } if (frappe <= 0) frappe = .5; bruitage(900, .12, .5); setTimeout(() => bruitage(700, .12, .5), 130); vibrer(14); barre(); if (fete1) { festin = true; coeurDePlus('Ton premier festin'); $('dire').classList.remove('on'); } else dire(`Miam ! ${g ? '+ ' + demis(g) + '. ' : ''}${effetsPlat(p)} pendant ${DUREE} s`, 3); }
function majBonus(dt) { let s = ''; for (const b in bonus) if (bonus[b] > 0) { bonus[b] = Math.max(0, bonus[b] - dt); if (bonus[b]) s += `<span>${{ pioche: 'Pioche', course: 'Course', saut: 'Saut' }[b]} <b>${Math.ceil(bonus[b])}</b></span>`; } if (s !== dernierBonus) { $('bonus').innerHTML = dernierBonus = s; } }

/* ---------- le panneau ---------- */
function ouvrir(c) {
  if (aTemple(c.t)) return toucherTemple(c);
  if (c.t === ID.lit) return dormir(c);
  if (c.t === ID.auge) return remplirAuge(c);
  if (c.t === ID.marmite) { const m = marmites.get(idx(c.x, c.y, c.z)); if (m && m.r && m.t >= CUISSON) { relacher(); tourner(c); bruitage(1500, .1, .3); vibrer(14); return prendrePlat(m); } }
  ouvrirFiche(c.t === ID.coffre ? 'coffre' : c.t === ID.etabli ? 'etabli' : c.t === ID.panneau ? 'panneau' : 'cuisine', c); if (c.t === ID.coffre) { bruitage(500, .25, .5); eclats(c.x, c.y + .6, c.z, ID.lampe, 6, .7); vibrer(14); fragmentDe(idx(c.x, c.y, c.z)); coffreTemple(idx(c.x, c.y, c.z)); }
}
function ouvrirFiche(type, c) { if (etat !== 'jeu') return; oublier(); relacher(); coup = -1; but = null; if (c) tourner(c); etat = 'fiche'; pris = null; sousMain = 0; fiche = { type, ...(c ? { x: c.x, y: c.y, z: c.z, i: idx(c.x, c.y, c.z) } : {}) }; libre(); $('dire').classList.remove('on'); $('fiche').hidden = false; document.body.classList.add('panneau'); dessinerFiche(); legende(); }
function fermerFiche() { if (!fiche) return; finTirer(); fiche = pris = null; note = ''; clearTimeout(noteT); $('fiche').hidden = true; document.body.classList.remove('panneau'); etat = 'jeu'; relacher(); barre(); if (vue === 'A') capturer(); }
const contenu = p => p.z === 'coffre' ? (coffres.get(fiche.i) || [])[p.i] || null : zones[p.z][p.i] ? { t: zones[p.z][p.i], n: nombre(zones[p.z][p.i]) } : null;
const legendeDe = t => !t ? fiche.type === 'coffre' ? 'Fais glisser, ou touche un objet pour l’envoyer de l’autre côté' : 'Fais glisser un objet pour le ranger' : `<b>${B[t].nom}</b>${plat(t) ? ` : rend ${soinPlat(plat(t))}. ${effetsPlat(plat(t))}` : t === ID.ble ? ' : trois font du foin à l’établi ; les bêtes le mangent aussi à l’auge' : legume(t) ? ' : pour la marmite' : ''}`;
/* panneau ouvert, les messages s'écrivent dans sa ligne d'aide */
let note = '', noteT = 0;
function noter(t, s) { const e = $('fiche').querySelector('.quoi'); note = t; if (e) { e.textContent = t; e.classList.add('note'); } clearTimeout(noteT); noteT = setTimeout(() => { note = ''; dessinerAide(); }, s * 1000); }
function dessinerAide() { const e = fiche && $('fiche').querySelector('.quoi'); if (!e) return; const m = fiche.type === 'cuisine' && marmites.get(fiche.i); e.classList.toggle('note', !!note); e.innerHTML = note || (fiche.type === 'pieces' ? aideCarnet() : fiche.type === 'carte' ? 'Elle se dévoile en marchant' : fiche.type === 'etabli' ? aideEtabli() : fiche.type === 'metier' || fiche.type === 'panneau' ? aidePanneau() : fiche.type === 'cuisine' ? m && m.r ? `<b>${m.r.nom}</b> : ça mijote…` : 'Choisis un plat : les légumes viennent de ton sac' : legendeDe(sousMain)); }
function montrer(t) { if (t === sousMain) return; sousMain = t; dessinerAide(); }
/* une case : z et i disent sa place ; vide, elle reste une cible */
function place(z, i) {
  if (z === 'rang' && !i) return `<div class="case fixe"><img src="${icones[0]}" alt="${nomOutil()}"></div>`; const c = contenu({ z, i }), choisi = pris && pris.z === z && pris.i === i;
  return `<button class="case${c ? ' plein' : ''}${choisi ? ' choisi' : ''}" data-z="${z}" data-i="${i}" aria-label="${c ? B[c.t].nom + (unique(c.t) ? '' : ', ' + c.n) : 'Case vide'}">${c ? `<img src="${icones[c.t]}" alt="" draggable="false">${unique(c.t) ? '' : `<b>${c.n}</b>`}` : ''}${z === 'rang' && !TACTILE ? `<i>${i + 1}</i>` : ''}</button>`;
}
const grilleDe = (z, n) => `<div class="cases ${z}">${Array.from({ length: n }, (_, i) => place(z, i)).join('')}</div>`;
/* ce que le héros porte sur lui : les trois outils, qui sortent tout seuls, et le sac à dos */
const POUR = { pioche: 'devant la roche', hache: 'devant le bois', pelle: 'devant la terre et le sable', epee: 'devant un ennemi' };
function equipement() { const c = (k, nom, img, vide2) => `<button class="porte${vide2 ? ' vide2' : ''}" data-equip="${k}" aria-label="${nom}"><img src="${img}" alt="" draggable="false"></button>`; return `<div class="equip">${Object.keys(OUTILS).map(k => { const [o, img] = OUTILS[k](); return c(k, o.nom, img, k === 'epee' && !epee); }).join('')}${c('dos', DOS[dos].nom, iconesDos[dos || 1], !dos)}</div>`; }
function direEquip(k) { vibrer(6); dire(k === 'dos' ? dos ? `${DOS[dos].nom} : ${poche.length} places${dos < 2 ? ', l’établi en fait un plus grand' : ''}` : `${poche.length} places. Fabrique un sac à dos à l’établi pour porter plus` : k === 'epee' && !epee ? 'Pas encore d’épée : l’établi en fait une avec du bois et du cuivre' : `${OUTILS[k]()[0].nom} : sort toute seule ${POUR[k]}`, 3); }
function dessinerFiche() {
  if (!fiche) return; const e = $('fiche').firstElementChild, y = (e.querySelector('.defile') || {}).scrollTop || 0; let titre, corps;
  if (fiche.type === 'sac') { titre = 'Sac'; corps = `<div class="corps"><button class="heros" data-z="bouche" data-i="0" aria-label="Manger"><img src="${portraits[dos ? 1 : 0]}" alt="" draggable="false"><span>Dépose un plat ici pour le manger</span></button>${equipement()}<div class="droite">${grilleDe('poche', poche.length)}${grilleDe('rang', 9)}</div></div>`; }
  else if (fiche.type === 'carte') { titre = 'Carte'; corps = ficheCarte(); }
  else if (fiche.type === 'pieces') { titre = 'Pièces'; corps = carnet(); }
  else if (fiche.type === 'etabli') { titre = 'Établi'; corps = ficheEtabli(); }
  else if (fiche.type === 'metier') { corps = ficheMetier(); titre = 'Métier'; }
  else if (fiche.type === 'panneau') { titre = 'Panneau'; corps = fichePanneau(); }
  else if (fiche.type === 'coffre') { const plein = (coffres.get(fiche.i) || []).some(Boolean); titre = 'Coffre'; corps = `<div class="corps"><div class="gauche">${grilleDe('coffre', COFFRE)}${plein ? '<button class="bouton" data-fait="tout">Tout prendre</button>' : '<button class="bouton doux" data-fait="ramasser">Ramasser le coffre</button>'}</div><div class="droite">${grilleDe('poche', poche.length)}${grilleDe('rang', 9)}</div></div>`; }
  else {
    const m = marmites.get(fiche.i); titre = 'Marmite';
    corps = `<div class="defile recettes">${PLATS.map((r, k) => { const ok = Object.entries(r.faut).every(([q, n]) => nombre(ID[q]) >= n); return `<button class="recette${ok ? '' : ' manque'}" data-recette="${k}"><img src="${icones[r.id]}" alt=""><span><strong>${r.nom}</strong>${r.fete ? `<small>${festin ? 'Tous tes cœurs et tous les bonus' : 'Un cœur de plus la première fois'}</small>` : ` <span class="coeurs">${dessinCoeurs(r.soin)}</span><small>${effetsPlat(r)}</small>`}<span class="faut">${Object.entries(r.faut).map(([q, n]) => `<span class="${nombre(ID[q]) >= n ? 'bon' : 'non'}"><img src="${icones[ID[q]]}" alt="${B[ID[q]].nom}">${nombre(ID[q])} / ${n}</span>`).join('')}</span></span></button>`; }).join('')}
      <div class="feu">${m && m.r ? '<div class="jauge"><i></i></div>' : '<button class="bouton doux" data-fait="ramasser">Ramasser la marmite</button>'}</div></div>`;
  }
  e.style.setProperty('--plus', Math.max(fiche.type === 'coffre' ? -.4 : -2, (poche.length - 36) / 9)); e.className = 't-' + fiche.type; e.innerHTML = `<header><h2>${titre}</h2><p class="quoi"></p><button class="fermer" data-fait="fermer" aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 4l6 6 6-6 2 2-6 6 6 6-2 2-6-6-6 6-2-2 6-6-6-6z"/></svg></button></header>${corps}`; dessinerAide(); const d = e.querySelector('.defile'); if (d) d.scrollTop = y; if (fiche.type === 'carte') dessinerCarte();
}

/* ---------- déplacer un objet d'une place à une autre ---------- */
/* vrai si quelque chose a bougé ; demi : la moitié de la pile, seulement avec un coffre */
function deposer(de, vers, demi) {
  const a = contenu(de), b = vers.z === 'bouche' ? null : contenu(vers), refus = t => { dire(t, 1.6); return false; }; if (!a || de.z === vers.z && de.i === vers.i) return false; const n = demi ? Math.ceil(a.n / 2) : a.n;
  if (vers.z === 'bouche') { if (!plat(a.t)) return refus('Ça ne se mange pas comme ça'); if (de.z === 'coffre') return false; manger(a.t); return true; }
  if (vers.z === 'rang' && (legume(a.t) || !vers.i)) return refus(vers.i ? resteSac(a.t) : 'Cette place est à la pioche');
  if (de.z !== 'coffre' && vers.z !== 'coffre') { if (de.z === 'rang' && b && legume(b.t)) return refus(resteSac(b.t)); zones[vers.z][vers.i] = a.t; zones[de.z][de.i] = b ? b.t : null; return true; }
  const c = coffres.get(fiche.i); if (!c) return false;
  if (de.z === 'coffre' && vers.z === 'coffre') { if (b && b.t === a.t) { b.n += n; a.n -= n; } else if (demi && b) return false; else if (demi) { c[vers.i] = { t: a.t, n }; a.n -= n; } else { c[vers.i] = a; c[de.i] = b; return true; } if (a.n <= 0) c[de.i] = null; return true; }
  if (de.z === 'coffre') { if (!aPlace(a.t)) return refus('Le sac est plein'); a.n -= n; if (a.n <= 0) c[de.i] = null; ajouter(a.t, n, vers); return true; }
  if (unique(a.t)) return refus('Garde tes outils avec toi'); if (b && b.t !== a.t && demi) return false; retirer(a.t, n); if (b && b.t === a.t) b.n += n; else { c[vers.i] = { t: a.t, n }; if (b) ajouter(b.t, b.n, de); } return true;
}
/* un simple toucher devant un coffre : la pile passe de l'autre côté */
function envoyer(de) { const a = contenu(de), c = coffres.get(fiche.i); if (!a || !c) return false; if (de.z === 'coffre') return deposer(de, { z: 'poche', i: poche.indexOf(null) }); let i = c.findIndex(x => x && x.t === a.t); if (i < 0) i = c.indexOf(null); if (i < 0) { dire('Le coffre est plein', 1.4); return false; } return deposer(de, { z: 'coffre', i }); }
function apres(ok, vers) { pris = null; barre(); dessinerFiche(); if (!ok) return; bruitage(1100, .05, .25); vibrer(8); const e = vers && $('fiche').querySelector(`[data-z="${vers.z}"][data-i="${vers.i}"]`); if (e) e.classList.add('pose'); }

/* ---------- glisser-déposer ---------- */
const caseSous = (x, y) => { const e = document.elementFromPoint(x, y), b = e && e.closest('[data-z]'); return b && $('fiche').contains(b) ? b : null; }, placeDe = b => ({ z: b.dataset.z, i: +b.dataset.i });
function debutTirer(e) { const b = e.target.closest('[data-z]'); if (!fiche || tire || !b || e.button === 1) return; const de = placeDe(b), c = de.z === 'bouche' ? null : contenu(de); if (c) montrer(c.t); tire = { id: e.pointerId, b, de, c, x: e.clientX, y: e.clientY, demi: e.button === 2, doigt: e.pointerType !== 'mouse', actif: false, sur: null }; }
function tirer(e) {
  if (!tire) { if (fiche && e.pointerType === 'mouse') { const b = e.target.closest && e.target.closest('.case[data-z]'), c = b && contenu(placeDe(b)); if (c) montrer(c.t); } return; } if (e.pointerId !== tire.id) return; const g = $('glisse');
  if (!tire.actif) { if (!tire.c || Math.hypot(e.clientX - tire.x, e.clientY - tire.y) < 6) return; tire.actif = true; pris = null; tire.b.classList.add('parti'); const n = tire.demi && fiche.type === 'coffre' ? Math.ceil(tire.c.n / 2) : tire.c.n; g.innerHTML = `<img src="${icones[tire.c.t]}" alt="">${unique(tire.c.t) ? '' : `<b>${n}</b>`}`; const w = tire.b.offsetWidth * 1.2; g.style.width = g.style.height = w + 'px'; g.style.transition = ''; g.hidden = false; $('fiche').classList.add('tire'); $('fiche').classList.toggle('mange', !!plat(tire.c.t)); vibrer(6); bruitage(1500, .03, .15); }
  g.style.transform = `translate(${e.clientX}px,${e.clientY - (tire.doigt ? 22 : 0)}px) translate(-50%,-50%)`; const b = caseSous(e.clientX, e.clientY); if (b !== tire.sur) { if (tire.sur) tire.sur.classList.remove('sur'); tire.sur = b; if (b) b.classList.add('sur'); }
}
function finTirer() { if (!tire) return; if (tire.sur) tire.sur.classList.remove('sur'); tire.b.classList.remove('parti'); $('fiche').classList.remove('tire', 'mange'); $('glisse').hidden = true; tire = null; }
function lacherObjet(e) {
  if (!tire || e.pointerId !== tire.id) return; const { actif, de, sur, demi, b } = tire; tireT = performance.now(); if (!actif) { tire = null; if (e.type === 'pointerup' && caseSous(e.clientX, e.clientY) === b && !demi) toucherCase(de); return; } const vers = sur && placeDe(sur), ok = e.type === 'pointerup' && vers && deposer(de, vers, demi && fiche.type === 'coffre');
  if (ok) { finTirer(); return apres(true, vers); } const g = $('glisse'), r = b.getBoundingClientRect(); if (tire.sur) tire.sur.classList.remove('sur'); $('fiche').classList.remove('tire', 'mange'); tire = null; g.style.transition = 'transform .16s ease-out'; g.style.transform = `translate(${r.left + r.width / 2}px,${r.top + r.height / 2}px) translate(-50%,-50%)`; setTimeout(() => { b.classList.remove('parti'); if (!tire) g.hidden = true; }, 170);   // refusé : l'objet retourne à sa place
}
/* toucher sans glisser : devant un coffre la pile change de côté, sinon objet puis place */
function toucherCase(p) { if (pris) { const de = pris; return apres(deposer(de, p), p); } if (p.z === 'bouche') return dire('Fais glisser un plat jusqu’ici', 1.6); if (!contenu(p)) return; if (fiche.type === 'coffre') return apres(envoyer(p)); pris = p; montrer(contenu(p).t); dessinerFiche(); }
function clicFiche(e) {
  if (!fiche) return; if (e.target === $('fiche')) return performance.now() - tireT < 60 ? undefined : fermerFiche(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.recette) return cuisiner(PLATS[+d.recette]); if (d.habite || d.metier) return clicHab(d);
  if (d.fabrique) return fabriquerObjet(); if (d.onglet) return choisirOnglet(+d.onglet); if (d.recette2) return choisirRecette(+d.recette2); if (d.fois) return void changerFois(d.fois);
  if (d.equip) return direEquip(d.equip); if (d.z) return e.detail ? undefined : toucherCase(placeDe(b));   // au clavier ; doigt et souris passent par lacherObjet (Chrome avale le clic qui suit un glissement)
  if (d.fait === 'fermer') fermerFiche();
  else if (d.fait === 'tout') { coffres.get(fiche.i).forEach((c, i) => { if (c) deposer({ z: 'coffre', i }, { z: 'poche', i: poche.indexOf(null) }); }); if (coffres.get(fiche.i).some(Boolean)) dire('Le sac est plein : le reste est resté dans le coffre', 2.2); bruitage(900, .3, .4); vibrer(20); barre(); dessinerFiche(); }
  else if (d.fait === 'ramasser') { const { x, y, z } = fiche, t = lire(x, y, z); if (!aPanneau(t) || t === ID.coffre && coffres.get(fiche.i).some(Boolean) || t === ID.marmite && marmites.get(fiche.i).r) return; desinstaller(x, y, z, t); mettre(x, y, z, 0); ajouter(t); eclats(x, y, z, t, 10); bruitage(500, .15, .5); fermerFiche(); dire('+ ' + B[t].nom, 1.2); }
}
/* au clavier : l'objet sous la souris va à la place 2 à 9 de la barre */
function touchePlace(i) { const de = sousMain && ou(sousMain); if (!de) return; const p = { z: 'rang', i }; apres(deposer(de, p), p); }
function brancherFiche() { const f = $('fiche'); f.addEventListener('click', clicFiche); f.addEventListener('pointerdown', debutTirer); addEventListener('pointermove', tirer); addEventListener('pointerup', lacherObjet); addEventListener('pointercancel', lacherObjet); f.addEventListener('dragstart', e => e.preventDefault()); }
