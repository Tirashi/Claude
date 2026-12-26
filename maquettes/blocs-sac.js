/* Sac, coffres et cuisine de la maquette « Île en blocs ». Chargé avant blocs.js, dont il utilise les fonctions (rien n'est lancé ici).
   Tout ce qu'on porte est dans « sac » (sorte → nombre, sans limite) ; « rang » dit ce qui est dans les neuf places de la barre.
   Un coffre et une marmite s'ouvrent au lieu de se casser ; ils se ramassent depuis leur panneau, une fois vides. */
'use strict';
const PLATS = [
  { cle: 'soupe', nom: 'Soupe du potager', faut: { carotte: 2, patate: 1, oignon: 1 }, bonus: ['pioche'], teinte: '#d8642e' },
  { cle: 'salade', nom: 'Salade de tomates', faut: { laitue: 1, tomate: 2 }, bonus: ['course'], teinte: '#8fc24a' },
  { cle: 'puree', nom: 'Purée', faut: { patate: 2 }, bonus: ['saut'], teinte: '#efc35a' },
  { cle: 'veloute', nom: 'Velouté de citrouille', faut: { citrouille: 1, oignon: 1 }, bonus: ['pioche', 'saut'], teinte: '#f08a24' },
  { cle: 'poelee', nom: 'Poêlée de légumes', faut: { carotte: 2, tomate: 2, oignon: 1 }, bonus: ['pioche', 'course'], teinte: '#e0602c' }];
const EFFETS = { pioche: 'creuser deux fois plus vite', course: 'courir plus vite', saut: 'sauter deux blocs' }, CUISSON = 6, DUREE = 60;   // secondes (temps d'essai)
const rang = Array(9).fill(null), coffres = new Map(), marmites = new Map(), bonus = { pioche: 0, course: 0, saut: 0 };   // coffres : case → Map ; marmites : case → { x, y, z, r, t, g }
const AIDE_SAC = ' Le sac garde tout ce que tu ramasses et remplit la barre du bas. Touche un coffre ou la marmite pour l’ouvrir : rien ne se casse. Un plat mangé donne un petit bonus.';
let fiche = null, pris = null, dernierBonus = '';   // fiche : panneau ouvert { type, i, x, y, z } ; pris : sorte choisie dans le sac

/* ---------- les objets ---------- */
const plat = t => t ? B[t].plat : null, legume = t => t ? B[t].legume : null, unique = t => t === ID.houe || t === ID.graines, aPanneau = t => t === ID.coffre || t === ID.marmite;
for (const [l, k] of [[LEGUMES, 'legume'], [PLATS, 'plat']]) l.k = k;
function declarerObjets() { for (const l of [LEGUMES, PLATS]) for (const o of l) { o.id = ID[o.cle] = B.length; B.push({ cle: o.cle, nom: o.nom[0].toUpperCase() + o.nom.slice(1), p: 1, outil: 1, [l.k]: o }); } }   // ni les légumes ni les plats ne se posent dans le monde
function ajouter(t, n = 1) { sac.set(t, (sac.get(t) || 0) + n); if (!legume(t) && !rang.includes(t)) { const i = rang.indexOf(null); if (i > 0) rang[i] = t; } }
function retirer(t, n = 1) { const r = (sac.get(t) || 0) - n; if (r > 0) return void sac.set(t, r); sac.delete(t); const i = rang.indexOf(t); if (i > 0) rang[i] = null; }
const nombre = t => sac.get(t) || 0;
function placer(t, i) { if (i < 1 || legume(t)) return; const a = rang.indexOf(t); if (a > 0) rang[a] = rang[i]; rang[i] = t; }   // déjà dans la barre : on échange les deux places
function modelesCuisine() {
  const K = {}; for (const [k, m] of Object.entries(KIT.cuisine)) K[k] = geoKit(m, m.k); K.feuille = teinte(K.feuille, .5, 1.25, 1.6);
  const F = { soupe: [[K.ragout, pose(0, 0, 0)]], veloute: [[K.bol, pose(0, 0, 0)], [teinte(K.sauce, 1.05, 3.1, .35), pose(0, .2, 0, .5)], ...touffe(3, .2, .06, 1.2, '#2f8f3a', '#7fd04a', { y: .23, penche: .7 })],
    salade: [[K.bol, pose(0, 0, 0)], ...[0, 1, 2, 3].map(i => [K.feuille, pose(Math.sin(i * 1.57) * .2, .24, Math.cos(i * 1.57) * .2, .5, i * 1.57, .5)]), [K.tomates, pose(.08, .27, .1, .52, .4, .25)], [K.tomates, pose(-.14, .3, -.1, .42, 2, -.2)]],
    puree: [[K.assiette, pose(0, 0, 0)], [K.puree, pose(0, .05, 0, 1.05, .3, 0, 0, 1.5)], ...touffe(4, .13, .035, 1, '#2f8f3a', '#7fd04a', { y: .36, penche: .6 })],
    poelee: [[K.poele, pose(0, 0, 0)], [K.carottes, pose(-.12, .1, .1, .6, .4)], [K.tomates, pose(.16, .1, -.02, .55, 1)], [K.oignons, pose(-.02, .24, -.12, .55, .3, .3)], [K.oignons, pose(-.1, .2, .2, .42, 1, -.3)]] };
  for (const p of PLATS) { const g = fusion(F[p.cle]); g.computeBoundingBox(); const b = g.boundingBox, q = b.getSize(new THREE.Vector3()), k = 1.05 / Math.max(q.x, q.y, q.z), c = b.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z); g.scale(k, k, k); geos[p.id] = g; }
  for (const l of LEGUMES) geos[l.id] = l.geo;
}
function photosCuisine(photo) { for (const p of PLATS) { const m = new THREE.Mesh(geos[p.id], matP); m.scale.setScalar(1.45); icones[p.id] = photo(m); } for (const l of LEGUMES) icones[l.id] = l.icone; }

/* ---------- coffres et marmites dans le monde ---------- */
const TRESOR = [['or', 10], ['dynamite', 5], ['lampe', 8]];
function viderCases() { coffres.clear(); for (const i of [...marmites.keys()]) oterMarmite(i); }
function garnirCoffres() { for (let i = 0; i < M.length; i++) if (M[i] === ID.coffre) coffres.set(i, new Map(TRESOR.map(([k, n]) => [ID[k], n]))); }
function installer(x, y, z, t) { const i = idx(x, y, z); if (t === ID.coffre) coffres.set(i, new Map()); else if (t === ID.marmite) mettreMarmite(x, y, z); }
/* un coffre ou une marmite s'en va : ce qu'il contient revient dans le sac */
function desinstaller(x, y, z, t) { const i = idx(x, y, z); if (t === ID.coffre) { for (const [k, n] of coffres.get(i) || []) ajouter(k, n); coffres.delete(i); } else if (t === ID.marmite) { const m = marmites.get(i); if (m && m.r) ajouter(m.r.id); oterMarmite(i); } }
const matFeu = new THREE.MeshBasicMaterial({ color: 0xffa12e, fog: false }), matCoeur = new THREE.MeshBasicMaterial({ color: 0xffe27a, fog: false }), matVapeur = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false }), geoFeu = new THREE.ConeGeometry(.09, .3, 6).translate(0, .15, 0), geoBulle = new THREE.IcosahedronGeometry(.1, 1), geoSoupe = new THREE.CylinderGeometry(.27, .27, .03, 14);
function mettreMarmite(x, y, z) {
  const g = new THREE.Group(), m = { x, y, z, r: null, t: 0, g, feu: [], vapeur: [] }; g.position.set(x + .5, y, z + .5);
  for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(geoFeu, k % 2 ? matCoeur : matFeu), a = k * 1.257; f.position.set(Math.sin(a) * .27, .06, Math.cos(a) * .27); g.add(f); m.feu.push(f); }
  m.soupe = new THREE.Mesh(geoSoupe, new THREE.MeshLambertMaterial({ color: 0xffffff })); m.soupe.position.y = .62; m.soupe.visible = false; g.add(m.soupe); for (let k = 0; k < 4; k++) { const v = new THREE.Mesh(geoBulle, matVapeur); v.visible = false; g.add(v); m.vapeur.push(v); }
  m.plat = new THREE.Mesh(geos[PLATS[0].id], matP); m.plat.visible = false; g.add(m.plat); scene.add(g); marmites.set(idx(x, y, z), m);
}
function oterMarmite(i) { const m = marmites.get(i); if (!m) return; scene.remove(m.g); m.soupe.material.dispose(); marmites.delete(i); }
function majCuisine(dt) {
  const T = uT.value; for (const [i, m] of marmites) {
    m.g.visible = m.y < coupe; const cuit = m.r && m.t < CUISSON, k = cuit ? 1.35 : 1; m.feu.forEach((f, n) => f.scale.set(1, k * (.8 + .3 * Math.sin(T * 11 + n * 2.1) + .15 * Math.sin(T * 17 + n)), 1));
    m.soupe.visible = !!cuit; m.vapeur.forEach((v, n) => { v.visible = !!cuit; if (!cuit) return; const a = (T * .55 + n * .25) % 1; v.position.set(Math.sin(n * 2 + T) * .12, .7 + a * .9, Math.cos(n * 3 + T * .8) * .12); v.scale.setScalar(.5 + a * 1.1 - a * a * 1.4); });
    m.plat.visible = !!m.r && !cuit; if (m.plat.visible) { m.plat.position.y = 1.2 + Math.sin(T * 2.4) * .06; m.plat.rotation.y = T * .9; m.plat.scale.setScalar(.62); }
    if (cuit && (m.t += dt) >= CUISSON) { bruitage(1900, .35, .35); vibrer(20); if (fiche && fiche.i === i) prendrePlat(m); else dire(`${m.r.nom} : c’est prêt !`, 2.5); if (fiche) dessinerFiche(); }
  }
  if (fiche && fiche.type === 'cuisine') { const m = marmites.get(fiche.i), j = $('fiche').querySelector('.jauge i'); if (j && m && m.r) j.style.width = Math.min(100, m.t / CUISSON * 100) + '%'; }
}
function prendrePlat(m) { ajouter(m.r.id); dire(`+ ${m.r.nom}`, 1.8); m.r = null; m.t = 0; barre(); }
function cuisiner(r) {
  const m = marmites.get(fiche.i); if (!m) return; if (m.r) return dire('La marmite est déjà sur le feu', 1.5); const manque = Object.entries(r.faut).filter(([k, n]) => nombre(ID[k]) < n);
  if (manque.length) return dire('Il manque : ' + manque.map(([k, n]) => { const l = B[ID[k]].legume, q = n - nombre(ID[k]); return `${q} ${q > 1 ? l.pl : l.nom}`; }).join(', '), 2);
  for (const [k, n] of Object.entries(r.faut)) retirer(ID[k], n); m.r = r; m.t = 0; m.soupe.material.color.copy(lin(r.teinte)); m.plat.geometry = geos[r.id]; bruitage(420, .3, .5); vibrer(12); barre(); dessinerFiche();
}
function manger(t) { const p = plat(t); if (!p || !nombre(t)) return; for (const b of p.bonus) bonus[b] = DUREE; retirer(t); if (frappe <= 0) frappe = .5; bruitage(900, .12, .5); setTimeout(() => bruitage(700, .12, .5), 130); vibrer(14); barre(); dire(`Miam ! ${maj(p.bonus.map(b => EFFETS[b]).join(' et '))} pendant ${DUREE} s`, 3); }
function majBonus(dt) { let s = ''; for (const b in bonus) if (bonus[b] > 0) { bonus[b] = Math.max(0, bonus[b] - dt); if (bonus[b]) s += `<span>${{ pioche: 'Pioche', course: 'Course', saut: 'Saut' }[b]} <b>${Math.ceil(bonus[b])}</b></span>`; } if (s !== dernierBonus) { $('bonus').innerHTML = dernierBonus = s; } }

/* ---------- le panneau ---------- */
function ouvrir(c) {
  if (c.t === ID.marmite) { const m = marmites.get(idx(c.x, c.y, c.z)); if (m && m.r && m.t >= CUISSON) { relacher(); tourner(c); bruitage(1500, .1, .3); vibrer(14); return prendrePlat(m); } }
  ouvrirFiche(c.t === ID.coffre ? 'coffre' : 'cuisine', c); if (c.t === ID.coffre) { bruitage(500, .25, .5); eclats(c.x, c.y + .6, c.z, ID.lampe, 6, .7); vibrer(14); }
}
function ouvrirFiche(type, c) { if (etat !== 'jeu') return; oublier(); relacher(); coup = -1; but = null; if (c) tourner(c); etat = 'fiche'; pris = null; fiche = { type, ...(c ? { x: c.x, y: c.y, z: c.z, i: idx(c.x, c.y, c.z) } : {}) }; libre(); $('dire').classList.remove('on'); $('fiche').hidden = false; dessinerFiche(); }
function fermerFiche() { if (!fiche) return; fiche = pris = null; $('fiche').hidden = true; etat = 'jeu'; relacher(); barre(); if (vue === 'A') capturer(); }
const ordre = l => [...l].sort((a, b) => a[0] - b[0]);
const pave = (t, n, d, o = '') => `<button class="pave" ${d}="${t}" ${o} aria-label="${B[t].nom}${n ? ', ' + n : ''}"><img src="${icones[t]}" alt="">${n && !unique(t) ? `<b>${n}</b>` : ''}</button>`;
function groupes(l, d) { const g = [['Récoltes', legume], ['Plats', plat], ['Blocs', t => !outil(t)], ['Outils', unique]]; return g.map(([nom, f]) => { const q = ordre(l).filter(([t]) => f(t)); return q.length ? `<h3>${nom}</h3><div class="paves">${q.map(([t, n]) => pave(t, n, d, `aria-pressed="${t === pris}"`)).join('')}</div>` : ''; }).join(''); }
function dessinerFiche() {
  if (!fiche) return; const e = $('fiche').firstElementChild, haut = [...e.querySelectorAll('.defile')].map(x => x.scrollTop); let titre, corps, pied = '';
  if (fiche.type === 'sac') {
    titre = 'Sac'; corps = `<div class="defile">${groupes(sac, 'data-sac')}</div>`; const p = pris && nombre(pris) ? pris : null, dedansB = p && rang.includes(p);
    pied = `<div class="info">${p ? `<span><strong>${B[p].nom}</strong> ${legume(p) ? 'À cuisiner dans la marmite.' : plat(p) ? maj(plat(p).bonus.map(b => EFFETS[b]).join(' et ')) + '.' : 'Touche une place de la barre pour l’y mettre.'}</span>${plat(p) ? '<button data-fait="manger">Manger</button>' : ''}${legume(p) ? '' : '<button data-fait="main">Prendre en main</button>'}${dedansB ? '<button class="gris" data-fait="oter">Retirer de la barre</button>' : ''}` : '<span>Touche un objet pour le prendre ou le mettre dans la barre.</span>'}</div>
      <div class="places">${rang.map((t, i) => i === 0 ? '<button class="pave" disabled aria-label="Pioche"><img src="' + icones[0] + '" alt=""></button>' : t ? pave(t, nombre(t), 'data-x', `data-place="${i}" aria-pressed="${t === pris}"`) : `<button class="pave" data-place="${i}" aria-label="Place ${i + 1}, vide"></button>`).join('')}</div>`;
  } else if (fiche.type === 'coffre') {
    const c = coffres.get(fiche.i) || new Map(), s = [...sac].filter(([t]) => !unique(t)); titre = 'Coffre';
    corps = `<div class="cols"><section><h2>Dans le coffre</h2><div class="defile">${c.size ? groupes(c, 'data-prendre') : '<p>Il est vide. Touche un objet de ton sac pour le ranger ici.</p>'}</div></section><section><h2>Dans ton sac</h2><div class="defile">${s.length ? groupes(s, 'data-ranger') : '<p>Ton sac est vide.</p>'}</div></section></div>`;
    pied = `<div class="info"><span>Un toucher déplace toute la pile.</span>${c.size ? '<button data-fait="tout">Tout prendre</button>' : '<button class="gris" data-fait="ramasser">Ramasser le coffre</button>'}</div>`;
  } else {
    const m = marmites.get(fiche.i); titre = 'Marmite';
    corps = `<div class="defile recettes">${PLATS.map((r, k) => { const ok = Object.entries(r.faut).every(([q, n]) => nombre(ID[q]) >= n); return `<button class="recette${ok ? '' : ' manque'}" data-recette="${k}"><img src="${icones[r.id]}" alt=""><span><strong>${r.nom}</strong><small>${maj(r.bonus.map(b => EFFETS[b]).join(' et '))}</small><span class="faut">${Object.entries(r.faut).map(([q, n]) => `<span class="${nombre(ID[q]) >= n ? 'bon' : 'non'}"><img src="${icones[ID[q]]}" alt="${B[ID[q]].nom}">${nombre(ID[q])} / ${n}</span>`).join('')}</span></span></button>`; }).join('')}</div>`;
    pied = m && m.r ? `<div class="info"><span><strong>${m.r.nom}</strong> Ça mijote…</span><div class="jauge"><i></i></div></div>` : '<div class="info"><span>Choisis un plat : les légumes viennent de ton sac.</span><button class="gris" data-fait="ramasser">Ramasser la marmite</button></div>';
  }
  e.innerHTML = `<header><h2>${titre}</h2><button class="rond" data-fait="fermer" aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 4l6 6 6-6 2 2-6 6 6 6-2 2-6-6-6 6-2-2 6-6-6-6z"/></svg></button></header>${corps}${pied}`; e.querySelectorAll('.defile').forEach((x, i) => { x.scrollTop = haut[i] || 0; });
}
function deplacer(de, vers, t) { const n = de.get(t); if (!n) return; if (de === sac) { retirer(t, n); vers.set(t, (vers.get(t) || 0) + n); } else { de.delete(t); ajouter(t, n); } }
function mettreAPlace(i) { if (pris && nombre(pris) && !legume(pris)) { placer(pris, i); bruitage(1200, .04, .2); } else pris = rang[i]; barre(); dessinerFiche(); }
function clicFiche(e) {
  if (e.target === $('fiche')) return fermerFiche(); const b = e.target.closest('button'); if (!b || !fiche) return; const d = b.dataset, c = coffres.get(fiche.i);
  if (d.place) return mettreAPlace(+d.place); if (d.sac) { pris = pris === +d.sac ? null : +d.sac; return dessinerFiche(); } if (d.recette) return cuisiner(PLATS[+d.recette]);
  if (d.prendre || d.ranger) { if (d.prendre) deplacer(c, sac, +d.prendre); else deplacer(sac, c, +d.ranger); bruitage(1100, .05, .25); vibrer(6); barre(); return dessinerFiche(); }
  if (d.fait === 'fermer') fermerFiche(); else if (d.fait === 'tout') { for (const t of [...c.keys()]) deplacer(c, sac, t); bruitage(900, .3, .4); vibrer(20); barre(); dessinerFiche(); }
  else if (d.fait === 'manger') { manger(pris); dessinerFiche(); } else if (d.fait === 'oter') { rang[rang.indexOf(pris)] = null; barre(); dessinerFiche(); }
  else if (d.fait === 'main') { const t = pris; if (!rang.includes(t)) { let i = rang.indexOf(null); if (i < 1) i = Math.max(1, rang.indexOf(choix)); placer(t, i); } fermerFiche(); choisir(t); }
  else if (d.fait === 'ramasser') { const { x, y, z } = fiche, t = lire(x, y, z); if (!aPanneau(t) || t === ID.coffre && c.size || t === ID.marmite && marmites.get(fiche.i).r) return; desinstaller(x, y, z, t); mettre(x, y, z, 0); ajouter(t); eclats(x, y, z, t, 10); bruitage(500, .15, .5); fermerFiche(); dire('+ ' + B[t].nom, 1.2); }
}
