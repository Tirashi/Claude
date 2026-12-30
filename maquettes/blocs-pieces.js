/* Meubles, portes et pièces reconnues de la maquette « Île en blocs », d'après Dragon Quest Builders.
   Chargé avant blocs.js, dont il utilise les fonctions (rien n'est lancé ici).
   Un meuble regarde le héros. S'il prend deux cases, la seconde est une « suite » : au-dessus (ext 1) ou derrière (ext 2).
   Une pièce = un sol fermé par des murs de deux blocs, une porte et une lumière ; ses meubles décident de son nom. */
'use strict';
const tours = new Map(), suites = new Map(), portes = new Map(), pieces = new Map(), trouvees = new Set();   // tours : case → quart de tour ; suites : seconde case → première ; pieces : clé → pièce fermée
const PLACE = 100, MINI = 4, RANGER = ['caisse', 'coffre', 'commode'];   // taille d'une pièce, en cases
/* de la plus simple à la plus complète : la dernière qui convient donne le nom */
const TYPES = [
  { cle: 'reserve', nom: 'Réserve', un: 'une réserve', img: 'caisse', faut: [[['caisse', 'coffre'], 4]] },
  { cle: 'atelier', nom: 'Atelier', un: 'un atelier', img: 'etabli', faut: [[['etabli'], 1], [RANGER, 1]] },
  { cle: 'chambre', nom: 'Chambre', un: 'une chambre', img: 'lit', faut: [[['lit'], 1]] },
  { cle: 'cuisine', nom: 'Cuisine', un: 'une cuisine', img: 'marmite', faut: [[['marmite'], 1], [RANGER, 1]] },
  { cle: 'manger', nom: 'Salle à manger', un: 'une salle à manger', img: 'table', faut: [[['table'], 1], [['chaise'], 2]] },
  { cle: 'lecture', nom: 'Bibliothèque', un: 'une bibliothèque', img: 'biblio', faut: [[['biblio'], 2], [['chaise', 'fauteuil'], 1]] },
  { cle: 'salon', nom: 'Salon', un: 'un salon', img: 'fauteuil', faut: [[['fauteuil'], 2], [['tapis'], 1]] },
  { cle: 'dortoir', nom: 'Dortoir', un: 'un dortoir', img: 'lit', faut: [[['lit'], 3]] },
  { cle: 'taverne', nom: 'Taverne', un: 'une taverne', img: 'marmite', faut: [[['marmite'], 1], [['table'], 2], [['chaise'], 4]] },
  { cle: 'maison', nom: 'Maisonnette', un: 'une maisonnette', img: 'porte', faut: [[['lit'], 1], [['marmite'], 1], [['table'], 1], [['chaise'], 1]] }];
const AIDE_PIECES = ' Pièces : ferme un sol avec des murs de deux blocs, une porte et une lumière, puis meuble-le ; le bouton maison montre ce qui fait une cuisine, un salon… Un lit fait venir un habitant : parle-lui pour savoir ce qu’il aimerait. Il s’occupe aussi du potager, et range la récolte si tu poses un coffre. S’il y a une marmite, il cuisine avec les légumes des coffres : un plat pour lui, un pour toi. Avec un lit de plus, Gaspard le mineur viendra aussi : il creuse le minerai qu’il voit dans les grottes et tes galeries, sans toucher à ce que tu as posé, et le rapporte au coffre.';
const meuble = t => !!(t && B[t].f), QUART = Math.PI / 2, recul = r => [-Math.round(Math.sin(r * QUART)), -Math.round(Math.cos(r * QUART))];

/* ---------- poser et retirer un meuble ---------- */
const suiteDe = (t, r, x, y, z) => { const e = B[t].ext; if (!e) return null; if (e === 1) return [x, y + 1, z]; const [a, c] = recul(r); return e === 3 ? [x - c, y, z + a] : [x + a, y, z + c]; };
/* un clic sur la seconde case vaut pour le meuble entier */
function principal(c) { const i = c && suites.get(idx(c.x, c.y, c.z)); return i === undefined || i === null ? c : { ...c, x: i % L, y: Math.floor(i / COL), z: Math.floor(i / L) % L, t: M[i] }; }
const portier = (x, y, z) => { if (!dedans(x, y, z)) return false; const i = idx(x, y, z), s = suites.get(i); return M[s === undefined ? i : s] === ID.porte; };
const mur = (x, y, z) => { const t = lire(x, y, z); return !!opaque[t] || t === ID.verre || portier(x, y, z); };
/* le quart de tour d'un meuble : vers le héros, sauf la porte (dans le sens du mur), la chaise (vers la table) et ce qui s'adosse ; -1 : pas la place */
function tourDe(t, { x, y, z }) {
  const a = J.p.x - x - .5, c = J.p.z - z - .5; let r = Math.round((Math.hypot(a, c) < .5 ? J.face + Math.PI : Math.atan2(a, c)) / QUART) & 3; const tous = [0, 1, 2, 3], face = (q, s) => { const [u, v] = recul(q); return [x - u * s, y, z - v * s]; };
  if (t === ID.portillon) { const n = accroche(x + 1, y, z, 1) + accroche(x - 1, y, z, 1), m = accroche(x, y, z + 1, 0) + accroche(x, y, z - 1, 0); if (n !== m) r = n > m ? 0 : 1; }
  else if (t === ID.porte) { const n = mur(x + 1, y, z) + mur(x - 1, y, z), m = mur(x, y, z + 1) + mur(x, y, z - 1); if (n !== m && r % 2 !== (n > m ? 0 : 1)) r = n > m ? 0 : 1; }
  else if (t === ID.chaise) { const q = tous.find(q => lire(...face(q, 1)) === ID.table); if (q !== undefined) r = q; }
  else if (['commode', 'biblio', 'fauteuil', 'etabli'].includes(B[t].cle) && !mur(...face(r, -1))) { const q = tous.find(q => mur(...face(q, -1)) && !mur(...face(q, 1))); if (q !== undefined) r = q; }
  else if (B[t].mural) { const tient = q => porteur(...face(q, -1)), q = tient(r) ? r : tous.find(tient); return q === undefined ? -1 : q; }
  for (const q of B[t].ext > 1 ? [r, (r + 1) % 4, (r + 3) % 4, (r + 2) % 4] : [r]) { const s = suiteDe(t, q, x, y, z); if (!s || vide(...s) && !surMoi(...s) && !cultures.has(idx(s[0], s[1] - 1, s[2])) && (B[t].ext === 1 || porteur(s[0], y - 1, s[2]))) return q; } return -1;
}
const porteur = (x, y, z) => { const t = lire(x, y, z); return !!opaque[t] || t === ID.verre; };
const refusMeuble = (t, p) => B[t].mural ? tourDe(t, p) < 0 ? 'Il faut un mur à côté' : '' : !porteur(p.x, p.y - 1, p.z) ? 'Il faut le poser par terre' : p.sous ? 'Place-le devant toi' : tourDe(t, p) < 0 ? B[t].ext === 1 ? 'Il faut deux cases de haut' : 'Il faut deux cases libres' : '';
function installerMeuble(x, y, z, t, r) { const i = idx(x, y, z), s = suiteDe(t, r, x, y, z); tours.set(i, r); if (s) { const j = idx(...s); M[j] = B[t].passe ? ID.suiteP : ID.suite; suites.set(j, i); salir(s[0], s[2]); } if (t === ID.porte || t === ID.portillon) mettrePorte(x, y, z, r, t); else if (t === ID.panneau) mettrePanneau(x, y, z, r); }
/* le mur d'une torche disparaît : elle revient dans le sac */
function decrocher(x, y, z) { for (let r = 0; r < 4; r++) { const [a, c] = recul(r), u = x - a, w = z - c; if (B[lire(u, y, w)]?.mural && tours.get(idx(u, y, w)) === r) { ajouter(lire(u, y, w)); mettre(u, y, w, 0, false); } } }
/* appelé par « mettre » avant tout changement de case */
function quitter(x, y, z) { const i = idx(x, y, z), t = M[i]; if (!meuble(t) || !tours.has(i)) return; const s = suiteDe(t, tours.get(i), x, y, z); tours.delete(i); oterPanneau(i); if (s) { const j = idx(...s); M[j] = 0; suites.delete(j); salir(s[0], s[2]); } const p = portes.get(i); if (p) { scene.remove(p.g); p.m.material.dispose(); portes.delete(i); } }
function viderMeubles() { for (const p of portes.values()) { scene.remove(p.g); p.m.material.dispose(); } for (const m of [tours, suites, portes, pieces]) m.clear(); aVoir.length = 0; ici = null; }
function orienterFantome(p) { const f = meuble(choix), r = f && p ? tourDe(choix, p) : 0; fantome.rotation.y = Math.max(0, r) * QUART; if (f && p && refusMeuble(choix, p)) fantome.material.color.set(0xff5a3c); }

/* ---------- les portes : elles s'ouvrent toutes seules devant le héros, et se referment ---------- */
let geoPorte = null;
function mettrePorte(x, y, z, r, t) {
  if (t === ID.portillon) { const g = new THREE.Group(), m = new THREE.Mesh(geoBattant, matP.clone()), m2 = new THREE.Mesh(geoBattant, m.material); m.position.x = -.48; m2.position.x = .48; m2.rotation.y = Math.PI; g.add(m, m2); g.position.set(x + .5, y + .5, z + .5); g.rotation.y = r * QUART; scene.add(g); portes.set(idx(x, y, z), { x, y, z, r, g, m, m2, a: 0, sens: 1, ouverte: false }); return; }
  const k = B[ID.porte].m; if (!geoPorte) { const g = geoKit(k, k.k); g.setIndex(Array.from(g.index.array.slice(k.nc))); const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setX(i, q.getX(i) + k.ch); geoPorte = g;   /* pas « translate » : il abîme les normales en octets (faces noires) */ }
  const g = new THREE.Group(), m = new THREE.Mesh(geoPorte, matP.clone()); m.position.x = -k.ch; g.add(m); g.position.set(x + .5, y + .5, z + .5); g.rotation.y = r * QUART; scene.add(g); portes.set(idx(x, y, z), { x, y, z, r, g, m, a: 0, sens: 1, ouverte: false });
}
function majPortes(dt) {
  for (const [i, p] of portes) {
    const devantP = q => Math.abs(q.y - p.y) < 1.7 && Math.hypot(q.x - p.x - .5, q.z - p.z - .5) < (p.ouverte ? 1.5 : 1.2), qui = etat === 'titre' ? null : devantP(J.p) ? J.p : (habitants.find(h => !h.pose && devantP(h.p)) || { p: null }).p, oui = !!qui, a = oui ? qui.x - p.x - .5 : 0, c = oui ? qui.z - p.z - .5 : 0;
    if (oui !== p.ouverte) { p.ouverte = oui; if (oui && Math.abs(p.a) < .2) p.sens = a * Math.sin(p.r * QUART) + c * Math.cos(p.r * QUART) >= 0 ? 1 : -1; bruitage(oui ? 420 : 260, .12, .35); }
    p.a += ((oui ? 1.45 * p.sens : 0) - p.a) * (1 - Math.exp(-dt * 11)); p.m.rotation.y = p.a; if (p.m2) p.m2.rotation.y = Math.PI - p.a; p.g.visible = p.y < coupe; const l = Math.min(1.05, courbe(ciel[i] / 15) * (1 - nuit * .7) + Math.pow(feu[i] / 15, 1.4) * .8 + .06); p.m.material.color.setRGB(l, l * .98, l * .96);
  }
}

/* ---------- reconnaître une pièce ---------- */
const mur2 = (x, y, z) => mur(x, y, z) && mur(x, y + 1, z), BATI = ['briques', 'taille', 'verre', 'tronc', 'caisse', 'porte'];
/* le sol relié à cette case, s'il est entièrement fermé ; sinon null */
function explorer(x, y, z) {
  if (!dedans(x, y, z) || y < 1 || opaque[lire(x, y, z)] || mur2(x, y, z) || lire(x, y - 1, z) < 2) return null; const vu = new Set([x + z * L]), bord = new Set(), f = [[x, z]];
  while (f.length) { const [a, c] = f.pop(); for (const [u, , v] of [DIR[0], DIR[1], DIR[4], DIR[5]]) { const i = a + u, k = c + v, q = i + k * L; if (!dedans(i, y, k)) return null; if (vu.has(q)) continue; if (mur2(i, y, k)) { bord.add(q); continue; } if (lire(i, y - 1, k) < 2) return null; vu.add(q); if (vu.size > PLACE) return null; f.push([i, k]); } }
  const n = {}, note = (q, h) => { for (let j = 0; j < h; j++) { const t = M[q + (y + j) * COL]; if (t > 1 && y + j < H) { n[B[t].cle] = (n[B[t].cle] || 0) + 1; if (B[t].l && t !== ID.lave) lum++; } } }; let lum = 0, bati = 0, entrees = 0, libres = 0; for (const q of vu) { note(q, 5); if (!opaque[M[q + y * COL]]) libres++; } const dans = { ...n };   // meubles : seulement à l'intérieur ; lumière : aussi dans les murs
  for (const q of bord) { const t = M[q + y * COL]; if (BATI.includes(B[t].cle)) bati++; if (t === ID.porte) entrees++; note(q, 3); }
  const manque = []; if (!entrees) manque.push('porte'); if (!lum) manque.push('lampe'); const type = manque.length || libres < MINI ? null : TYPES.filter(t => t.faut.every(([l, q]) => compte(dans, l) >= q)).pop() || null;
  return { cases: vu, y, n: dans, manque, type, grain: [x, y, z], batie: libres >= MINI && (entrees || bati * 2 > bord.size) };
}
const compte = (n, l) => l.reduce((s, k) => s + (n[k] || 0), 0);
const aVoir = []; let attente = 0, ici = null, dernierIci = '', iciT = 0, feteT = 0;
function caseChangee(x, y, z) { aVoir.push([x, y, z]); attente = .25; }
/* on revoit les pièces connues et tout ce qui touche les cases changées */
function verifierPieces() {
  const avant = [...pieces.values()], l = avant.map(p => p.grain), vus = new Set(); for (const p of avant) for (const q of p.cases) if (!opaque[lire(q % L, p.y, Math.floor(q / L))]) { l.push([q % L, p.y, Math.floor(q / L)]); break; }
  for (const [x, y, z] of aVoir) for (let j = y - 4; j <= y + 1; j++) for (const [a, c] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) l.push([x + a, j, z + c]); aVoir.length = 0; pieces.clear();
  for (const [x, y, z] of l) { const k = x + z * L + y * COL; if (vus.has(k)) continue; vus.add(k); const p = explorer(x, y, z); if (!p) continue; for (const q of p.cases) vus.add(q + y * COL); if (p.batie) pieces.set(Math.min(...p.cases) + y * COL, p); }
  const memes = (p, q) => p.y === q.y && [...p.cases].some(c => q.cases.has(c)); let dit = false;
  for (const p of pieces.values()) { const v = avant.filter(q => memes(p, q)); if (p.type) { if (!v.some(q => q.type === p.type)) { feter(p); dit = true; } } else if (p.manque.length && !v.length) { dire(`Pièce fermée ! Il manque ${p.manque.map(k => k === 'porte' ? 'une porte' : 'une lumière').join(' et ')}`, 3); dit = true; } else if (!p.manque.length && !v.some(q => !q.manque.length)) { dire('Une vraie pièce ! Meuble-la pour lui donner un nom', 3); dit = true; } }
  if (!dit) for (const q of avant) if (q.type && ![...pieces.values()].some(p => p.type && memes(p, q))) { dire(`${q.type.nom} : la pièce n’est plus complète`, 2.5); break; }
  iciT = 0;
}
function tinter(f, t, d, v = .16) { if (!son) return; const o = son.createOscillator(), g = son.createGain(), s = son.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .015); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(son.destination); o.start(s); o.stop(s + d); }
function feter(p) {
  const neuf = !trouvees.has(p.type.cle); trouvees.add(p.type.cle); const e = $('fete'); e.innerHTML = `<img src="${icones[ID[p.type.img]]}" alt=""><span><small>${neuf ? `Nouvelle pièce, ${trouvees.size} sur ${TYPES.length}` : 'Pièce reconnue'}</small><strong>${p.type.nom}</strong></span>`; e.hidden = false; e.classList.remove('va'); void e.offsetWidth; e.classList.add('va'); clearTimeout(feteT); feteT = setTimeout(() => { e.hidden = true; }, 3200); $('dire').classList.remove('on');
  [523, 659, 784, 1047].forEach((f, i) => tinter(f, i * .09, i === 3 ? .7 : .25)); vibrer([20, 60, 40]); const l = [...p.cases]; for (let k = 0; k < 14; k++) { const q = l[Math.floor(Math.random() * l.length)]; eclats(q % L, p.y + 1, Math.floor(q / L), [ID.lampe, ID.fauteuil, ID.feuilles][k % 3], 5, 1.1); }
}
/* à chaque image : contrôle après un changement, et nom de la pièce où se tient le héros */
function majPieces(dt) {
  majPortes(dt); if (aVoir.length && (attente -= dt) <= 0) verifierPieces(); if ((iciT -= dt) > 0) return; iciT = .3; const q = Math.floor(J.p.x) + Math.floor(J.p.z) * L, y = Math.floor(J.p.y + .05); ici = [...pieces.values()].find(p => p.cases.has(q) && y >= p.y && y <= p.y + 2) || null;
  const s = !ici ? '' : ici.manque.length ? '<small>Il manque</small>' + ici.manque.map(k => `<img src="${icones[ID[k]]}" alt="${k === 'porte' ? 'une porte' : 'une lumière'}">`).join('') : ici.type ? ici.type.nom : 'Pièce à meubler'; if (s !== dernierIci) { dernierIci = s; $('b-pieces').lastElementChild.innerHTML = s; }
}

/* ---------- le carnet des pièces ---------- */
function carnet() {
  return `<div class="defile recettes">${[...TYPES].sort((a, b) => a.faut.reduce((s, f) => s + f[1], 0) - b.faut.reduce((s, f) => s + f[1], 0)).map(t => `<div class="recette${trouvees.has(t.cle) ? ' faite' : ''}"><img src="${icones[ID[t.img]]}" alt=""><span><strong>${t.nom}</strong><span class="faut">${t.faut.map(([l, n]) => { const a = ici ? compte(ici.n, l) : 0; return `<span class="${a >= n ? 'bon' : ''}"><img src="${icones[ID[l[0]]]}" alt="">${ici ? `${Math.min(a, n)} / ${n}` : n} ${n > 1 ? PLURIEL[l[0]] || B[ID[l[0]]].nom.toLowerCase() + 's' : l === RANGER ? 'rangement' : B[ID[l[0]]].nom.toLowerCase()}</span>`; }).join('')}</span></span></div>`).join('')}</div>`;
}
const PLURIEL = { tapis: 'tapis', biblio: 'étagères à livres', caisse: 'caisses ou coffres' };
const aideCarnet = () => (ici ? ici.manque.length ? `<b>Ici</b> : il manque ${ici.manque.map(k => k === 'porte' ? 'une porte' : 'une lumière').join(' et ')}` : `<b>Ici</b> : ${ici.type ? ici.type.un : 'une pièce sans nom, à meubler'}` : 'Des murs de deux blocs, une porte, une lumière, puis des meubles') + aideGens();

/* une maison vide près du héros, pour essayer sans tout bâtir */
function maisonEssai() {
  const X = Math.floor(J.p.x), Z = Math.floor(J.p.z), LX = 8, LZ = 7; let ou = null; const l = []; for (let x = 1; x < L - LX - 1; x++) for (let z = 1; z < L - LZ - 2; z++) l.push([Math.hypot(x + 4 - X, z + 4 - Z), x, z]); l.sort((a, b) => a[0] - b[0]);
  for (const [, x, z] of l) { let y = H - 1; while (y > 0 && lire(x, y, z) < 2) y--; if (y > 20 || lire(x, y, z) === ID.feuilles) continue; let ok = !betes.some(b => b.p.x > x - 1 && b.p.x < x + LX + 1 && b.p.z > z - 1 && b.p.z < z + LZ + 1); for (let a = 0; a < LX && ok; a++) for (let c = 0; c < LZ + 1 && ok; c++) { if (!opaque[lire(x + a, y, z + c)] || lire(x + a, y, z + c) === ID.labour || lire(x + a, y, z + c) === ID.mouille || a + x === X && c + z === Z || cultures.has(idx(x + a, y, z + c))) ok = false; for (let j = 1; j < 5 && ok; j++) if (lire(x + a, y + j, z + c)) ok = false; } if (ok) { ou = [x, y + 1, z]; break; } }
  if (!ou) return dire('Pas de terrain plat assez grand', 2); const [x, y, z] = ou, P = x + 4;
  for (let a = 0; a < LX; a++) for (let c = 0; c < LZ; c++) { M[idx(x + a, y - 1, z + c)] = ID.tronc; if (a && a < LX - 1 && c && c < LZ - 1) continue; for (let j = 0; j < 2; j++) M[idx(x + a, y + j, z + c)] = (a === 0 || a === LX - 1) && (c === 0 || c === LZ - 1) ? ID.taille : j && (a === 2 || a === 5 || c === 3) ? ID.verre : ID.briques; }
  for (let j = 0; j < 2; j++) M[idx(P, y + j, z + LZ - 1)] = 0; installerMeuble(P, y, z + LZ - 1, ID.porte, 0); mettre(P, y, z + LZ - 1, ID.porte, false); installerMeuble(x + 1, y, z + 1, ID.lampadaire, 0); mettre(x + 1, y, z + 1, ID.lampadaire, false); eclairer(x + 4, z + 3, 8); for (let a = 0; a < LX; a += 4) for (let c = 0; c < LZ + 4; c += 4) salir(borne(x + a, 0, L - 1), borne(z + c, 0, L - 1)); for (let a = 0; a < LX; a++) for (let c = 0; c < LZ; c++) salir(x + a, z + c);
  J.p.set(P + .5, y + .01, z + LZ + .5); J.v.set(0, 0, 0); J.yaw = Math.PI; J.face = Math.PI; camB.yaw = Math.PI; camB.cible.copy(J.p);
}
