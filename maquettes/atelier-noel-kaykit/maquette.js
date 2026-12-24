/* La maquette : la maison du jeu, avant et après KayKit. Vues toutes prêtes (téléphone compris), promenade au clavier, planche des jouets comparés. */
'use strict';
(() => {
  window.ESSAI = 1; REGLES.hotte.n = 5;                     // moins de jouets : la maquette juge le décor
  const Y = Math.PI, VUES = [   // nom, x, z, yaw, pitch
    ["L'atelier : devant le feu", 0, 2.9, 0, -.1], ['Le feu de la cheminée', 0, -2.75, 0, -.5], ["L'atelier : les lutins à l'établi", 6.0, 2.75, Y - 1.25, -.16], ["L'atelier : le sapin", -1.6, 1.4, Y - .95, -.12], ["L'atelier : le père Noël au coin du feu", .55, -1.5, .84, -.1], ["L'atelier : les lits des lutins", 3.7, -1.5, -.82, -.12], ["L'atelier : le coin bois", -1.2, -.6, 1.95, -.1],
    ['La cuisine : les fourneaux', 11.6, 1.2, Y - .52, -.1], ['La cuisine : le frigo et les légumes', 15.0, 1.4, Y + .35, -.1], ['La cuisine : le coin repas', 15.6, -.2, Y + 1.15, -.16], ['La cuisine : la cheminée', 13.3, 2.4, 0, -.06], ['La cuisine : le four à pain', 13.3, -1.2, -.72, -.1],
    // le port et le garage sont retournés d'un demi-tour : cheminée au fond, de l'autre côté
    ...[['Le port : devant le feu', 0, 2.9, 0, -.1], ['Le port : le chantier naval', -.9, 1.7, Y - .75, -.12], ['Le port : la barque et le phare', .3, 1.6, Y + 1.02, -.12]].map(([n, x, z, a, p]) => [n, -x, 10.3 - z, a + Y, p]),
    ...[['Le garage : devant le feu', 0, 2.9, 0, -.1], ['Le garage : la voiture', -.6, .4, Y - .7, -.14], ["Le garage : l'établi et le robot", 1.2, .6, Y + .75, -.12]].map(([n, x, z, a, p]) => [n, 13.3 - x, 10.3 - z, a + Y, p])];
  let kay = true, v = 0, marche = false; const mq = $('mq'), h = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  function style(k) { kay = k; S.forEach(D => D.style && D.style(k)); bA.className = k ? '' : 'sel'; bB.className = k ? 'sel' : ''; bA.setAttribute('aria-pressed', !k); bB.setAttribute('aria-pressed', k); }
  /* les pièces ont leur centre à X0, Z0 ; les vues de l'atelier sont données par rapport au sien, celles de la cuisine par rapport à x = X0 de l'atelier */
  function vue(n) { if (troupe && troupe.visible) bande(false); v = (n + VUES.length) % VUES.length; const [nom, x, z, a, p] = VUES[v]; Atelier.regarder(S[0].X0 + x, S[0].Z0 + z, a, p); $('lieu').textContent = nom; }
  const gl = h('div'); gl.id = 'glisse'; const lieu = h('div'); lieu.id = 'lieu'; const aide = h('div', '', 'ZQSD marcher · K avant / après · Échap pour revenir'); aide.id = 'aide-mq';
  const bas = h('div', 'bas-mq'), seg = h('div', 'seg'), bA = h('button', '', 'Avant'), bB = h('button', '', 'Avec KayKit'), pre = h('button', 'et sobre', 'Vue précédente'), sui = h('button', 'et', 'Vue suivante'), mar = h('button', 'et sobre', 'Se promener'), jou = h('button', 'et sobre', 'Comparer les jouets');
  seg.append(bA, bB); mq.append(gl, lieu, aide, bas); bA.onclick = () => style(false); bB.onclick = () => style(true); pre.onclick = () => vue(v - 1); sui.onclick = () => vue(v + 1); if (matchMedia('(pointer:coarse)').matches) mar.hidden = true;
  // glisser pour regarder autour de soi ; ces clics ne prennent pas de jouet
  let g = null; for (const t of ['mousedown', 'wheel', 'contextmenu']) mq.addEventListener(t, e => e.stopPropagation()); gl.onpointerdown = e => { g = [e.clientX, e.clientY]; gl.setPointerCapture(e.pointerId); }; gl.onpointermove = e => { if (!g) return; J.yaw += (e.clientX - g[0]) * .004; J.pitch = borne(J.pitch + (e.clientY - g[1]) * .004, -1.2, 1.2); g = [e.clientX, e.clientY]; }; gl.onpointerup = gl.onpointercancel = () => { g = null; };
  const vraie = capturer; capturer = () => { if (marche) vraie(); };
  pause = () => { marche = false; document.body.classList.remove('marche'); for (const t in touches) touches[t] = false; repli = false; if (document.pointerLockElement) document.exitPointerLock(); $('lieu').textContent = J.p.x > 0 ? 'La cuisine' : "L'atelier"; };
  mar.onclick = () => { marche = true; document.body.classList.add('marche'); mar.blur(); capturer(); };
  addEventListener('keydown', e => { if (etat !== 'jeu' || !pl.hidden) return; if (e.code === 'KeyK') style(!kay); if (e.code === 'Escape' && marche) pause(); if (!marche && e.code === 'ArrowRight') { vue(v + 1); touches.ArrowRight = false; } if (!marche && e.code === 'ArrowLeft') { vue(v - 1); touches.ArrowLeft = false; } });

  /* toute la bande : les personnages du bundle, alignés dans l'atelier ; ils ont le squelette des lutins, donc leurs têtes et leurs tenues peuvent aller dans le vestiaire */
  const BANDE = [['Helper_A', 'Waving'], ['Helper_B', 'Idle_B'], ['PereNoel', 'Waving'], ['ToySoldier', 'Idle_A'], ['Animatronic_Normal', 'Idle_B'], ['Robot_One', 'Idle_A'], ['Clown', 'Cheering'], ['MonsterCostume', 'Waving'], ['Superhero', 'Idle_B'], ['Hiker', 'Idle_A'], ['Protagonist_A', 'Cheering'], ['Protagonist_B', 'Idle_A'], ['Witch', 'Idle_B'], ['MagicalGirl', 'Waving'], ['SpaceRanger', 'Idle_A'], ['Farmer_A', 'Idle_B'], ['Engineer', 'Idle_A'], ['Ninja', 'Cheering']];
  let troupe = null; const per = h('button', 'et sobre', 'Voir les personnages');
  function bande(oui) {
    if (oui) style(true); if (oui && !troupe) { troupe = new THREE.Group(); const l = BANDE.map(([n, g], k) => { const f = figurant(n, g, .8), r = k / 9 | 0, a = k % 9; f.g.position.set((a - 4) * 1.02 + (r ? .2 : 0), r ? .95 : 0, r ? -1.45 : -.1); f.g.rotation.y = -(a - 4) * .07; troupe.add(f.g); return f; }); const b = new THREE.Mesh(new THREE.BoxGeometry(9.6, .95, 1.1), new THREE.MeshStandardMaterial({ color: '#8a4a35', roughness: .8 })); b.position.set(.2, .475, -1.45); b.receiveShadow = b.castShadow = true; troupe.add(b); const D = S[0]; troupe.position.set(D.X0, 0, D.Z0); D.scene.add(troupe); D.anim.push((t, dt) => { if (troupe.visible) l.forEach(f => f.maj(dt)); }); }
    if (troupe) { troupe.visible = oui; S[0].extra.forEach(m => { if (m.isGroup) m.visible = !oui && kay; }); } per.textContent = oui ? 'Retour aux vues' : 'Voir les personnages'; per.classList.toggle('actif', oui); S[0].spot.shadow.needsUpdate = true; if (oui) { Atelier.regarder(S[0].X0, S[0].Z0 + 4.1, 0, -.12); lieu.textContent = 'Les personnages du bundle'; }
  }
  per.onclick = () => { const o = !(troupe && troupe.visible); bande(o); if (!o) vue(v); };

  /* planche des jouets : la même photo que dans les casiers, celui d'aujourd'hui à côté de celui de KayKit */
  const PAIRES = [['epice', 'gingerbread_man', "Pain d'épice"], ['neige', 'snowman_B', 'Bonhomme de neige'], ['ballon', 'ball_red', 'Ballon'], ['taxi', 'car_taxi', 'Taxi'], ['police', 'car_police', 'Voiture de police'], ['vapeur', 'train_locomotive', 'Train à vapeur'], ['burger', 'food_burger', 'Hamburger'], ['carotte', 'food_ingredient_carrot', 'Carotte'], ['tomate', 'food_ingredient_tomato', 'Tomate'], ['dinde', 'food_dinner', 'Repas'], ['coffre', 'trunk_large_A', 'Coffre'], ['tonneau', 'barrel_large', 'Tonneau'], ['canape', 'couch_pillows', 'Canapé'], ['lampe', 'lamp_table', 'Lampe'], ['pelle', 'shovel', 'Pelle']];
  const pl = h('div', 'planche'); pl.hidden = true; const tete = h('header'), ret = h('button', 'et sobre', 'Retour'); tete.append(ret, h('h2', '', 'Les jouets, aujourd’hui et chez KayKit')); const gr = h('div', 'paires');
  pl.append(tete, h('p', '', 'À gauche, le jouet du jeu ; à droite, celui de KayKit.'), gr); mq.append(pl); ret.onclick = () => { pl.hidden = true; };
  function photos() {
    if (gr.children.length) return; const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, .05, 20), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .68 }); r.setSize(260, 260); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; s.add(new THREE.HemisphereLight('#ffffff', '#b99a80', .9)); const l = new THREE.DirectionalLight('#fff1da', 1.3); l.position.set(-1, 2, 2.5); s.add(l);
    const photo = (g0, tour) => { const g = g0.clone(); if (tour) g.rotateX(tour); g.computeBoundingBox(); g.center(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat), q = g.boundingSphere.radius; s.add(m); c.position.set(q * 1.8, q * 1.6, q * 4.4); c.lookAt(0, 0, 0); r.render(s, c); s.remove(m); const k = toile(260, 260); k.getContext('2d').drawImage(r.domElement, 0, 0); return k; };
    for (const [a, b, n] of PAIRES) { const so = SORTES.find(x => x.id === a); if (!so) { console.error('sorte absente', a); continue; } const f = h('figure'), d = h('div'), t = h('figcaption'); d.append(photo(so.g), photo(modele('k:' + b), b === 'gingerbread_man' ? Q : 0)); t.append(h('span', '', n), h('span', '', 'KayKit')); f.append(d, t); gr.append(f); } r.dispose();
  }
  jou.onclick = () => { photos(); pl.hidden = false; ret.focus(); };

  const attend = setInterval(() => { if (etat !== 'titre') return; clearInterval(attend); jouer('hotte', true); $('charge').hidden = true; mq.hidden = false; style(true); vue(0); window.PRET = 1; }, 100);
  bas.append(seg, pre, sui, per, mar, jou); window.Maq = { style, vue, bande, VUES, photos: () => jou.onclick() };
})();
