// La base des personnages : un corps habillé + une tête + une coiffure + une barbe, posés sur le même squelette.
import * as T from 'three';
import { habille, eclaire } from './styles.js';
const $ = i => document.getElementById(i), V3 = (...a) => new T.Vector3(...a), hasard = n => Math.floor(Math.random() * n);
const COIFFES = { h: ['En arrière', 'Courts', 'Mi-longs'], f: ['Longs', 'Queue', 'Carré'] }, BARBES = ['Aucune', 'Pleine', 'Longue', 'Bouc'];
// centre, demi-hauteur, demi-largeur, angle, hauteur du regard, os suivi, mouvement
const VUES = { portrait: ['Portrait', [0, .075, .03], .25, .21, .35, .04, 'Head', 'Idle_Loop'], pied: ['En pied', [0, .93, 0], 1.08, .75, .3, .08, 0, 'Idle_Loop'], marche: ['Marche', [0, .93, 0], 1.08, .75, .6, .10, 0, 'Walk_Loop'], groupe: ['Groupe', [0, 1.0, -.4], 1.45, 1.62, .0, .12, 0, 'Idle_Loop'] };
const E = { s: 'h', vue: 'portrait', h: { v: 1, c: 1, b: 1 }, f: { v: 1, c: 1, b: 0 }, lacet: 0, tangage: 0, zoom: 1 };
const r = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true;
const cam = new T.PerspectiveCamera(26, 1, .05, 60), L = new T.GLTFLoader(), cache = {}, scene = new T.Scene(); let anims, acteurs = [], num = 0;
eclaire(scene, r, 'E'); scene.traverse(m => { if (m.isDirectionalLight && m.castShadow) Object.assign(m.shadow.camera, { left: -2.6, right: 2.6, top: 3, bottom: -2.2 }); });
const charge = n => cache[n] ??= L.loadAsync(n + '.glb').then(g => { if (n !== 'anims' && !n.endsWith('loin')) habille(g.scene, 'E'); if (/coiffe-h[12]|barbe/.test(n)) g.scene.traverse(o => { if (o.isMesh) o.material.side = T.FrontSide; }); return g; }).catch(e => { delete cache[n]; throw e; });
// couleur de la barbe : celle de la coiffure (rapport à la teinte peinte, 6a3c20)
const TEINTES = [, null, ['#8a6236'], ['#35261f']], lin = c => new T.Color(c), base = lin('#6a3c20'), teintes = {};
const teint = (q, c) => { if (!TEINTES[c]) return q; const k = q.uuid + c; if (!teintes[k]) { const n = teintes[k] = q.clone(); n.onBeforeCompile = q.onBeforeCompile; const v = lin(TEINTES[c][0]); n.color.setRGB(v.r / base.r, v.g / base.g, v.b / base.b); } return teintes[k]; };
const pieces = (s, q) => ['corps-' + s, `tete-${s}${q.v}`, `coiffe-${s}${q.c}`, ...(s === 'h' && q.b ? ['barbe-' + q.b] : [])];
const figees = {}; function fige(n, v) {   // écrit la forme du visage dans la géométrie, une fois : bien moins lourd qu'une forme recalculée à chaque image
  const g = n.geometry, k = g.uuid + v, i = n.morphTargetDictionary['v' + v]; figees[k] ??= (() => { const q = new T.BufferGeometry(), M = g.morphAttributes.position; q.setIndex(g.index); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); if (i !== undefined) { const p = q.attributes.position, a = new Float32Array(3 * p.count), b = M[i]; for (let j = 0; j < p.count; j++) { a[3 * j] = p.getX(j) + b.getX(j); a[3 * j + 1] = p.getY(j) + b.getY(j); a[3 * j + 2] = p.getZ(j) + b.getZ(j); } q.setAttribute('position', new T.BufferAttribute(a, 3)); } return q; })(); n.geometry = figees[k]; n.morphTargetInfluences = undefined; n.morphTargetDictionary = undefined; }
async function assemble(s, q, loin) {   // loin : corps allégé, avec la matière du corps complet
  const pr = await Promise.all(pieces(s, q).map(charge)), G = loin ? await Promise.all(pieces(s, q).map(async (p, i) => { const g = await charge(p + '-loin'); let mat; pr[i].scene.traverse(o => { if (o.isMesh) mat = o.material; }); g.scene.traverse(o => { if (o.isMesh) { o.material = mat; o.castShadow = i < 3; o.receiveShadow = true; o.frustumCulled = false; } }); return g; })) : pr, m = T.clone(G[0].scene); let sq, hanche = 1; const vis = [];
  m.traverse(o => { if (o.isSkinnedMesh) { sq = o.skeleton; o.frustumCulled = false; } hanche = o.userData.hanche || hanche; });
  G.slice(1).forEach((g, i) => g.scene.traverse(o => { if (!o.isSkinnedMesh) return; const n = o.clone(); n.bind(sq, o.bindMatrix); n.frustumCulled = false; if (i === 2) n.material = teint(n.material, q.c); m.add(n); const D = n.morphTargetDictionary; if (!D) return; if ('cligne' in D) vis.push(n); else fige(n, q.v); }));   // v2, v3 : la coiffure et la barbe suivent la forme du visage
  return { m, mx: new T.AnimationMixer(m), hanche, bassin: m.getObjectByName('pelvis'), vis, sq, cil: 1200 + Math.random() * 1500 };
}
const GR = [['h', 1, 1, 1], ['f', 2, 2, 0], ['h', 3, 3, 2], ['f', 1, 1, 0], ['h', 2, 2, 3], ['f', 3, 3, 0]]; let groupe = GR.map(([s, v, c, b]) => ({ s, v, c, b }));
async function monte() {
  const moi = ++num; let N, attente = setTimeout(() => { $('dit').textContent = 'Chargement…'; $('dit').hidden = false; }, 250);
  try { const g = E.vue === 'groupe'; [N] = await Promise.all([Promise.all((g ? groupe : [{ s: E.s, ...E[E.s] }]).map(q => assemble(q.s, q, g))), charge('anims').then(a => anims = a.animations)]); }
  catch (e) { clearTimeout(attente); $('dit').hidden = false; $('dit').textContent = 'Une pièce n’a pas pu être chargée. Touche à nouveau le bouton.'; $('att').style.display = 'none'; return; }
  clearTimeout(attente); if (moi !== num) return;
  const avant = acteurs; acteurs = N; avant.forEach(a => { scene.remove(a.m); a.mx.stopAllAction(); a.sq.dispose(); });
  acteurs.forEach((a, i) => { if (N.length > 1) { const l = i < 3 ? 0 : 1, c = i % 3 - 1; a.m.position.set(c * .92 + (l ? .28 : -.18), 0, -l * 1.15); a.m.rotation.y = -c * .12; } scene.add(a.m); const c = anims.find(q => q.name === VUES[E.vue][7]), p = a.mx.clipAction(c); p.play(); p.time = N.length > 1 ? i * .29 % 1 * c.duration : (avant.length === 1 && avant[0].clip === c.name ? avant[0].act.time : 0); a.act = p; a.clip = c.name; });
  lent = 0; cadre(); dit(); $('att').style.display = 'none'; window.PRET = (window.PRET || 0) + 1;
}
const dit = () => { $('dit').textContent = E.vue === 'groupe' ? `6 personnages, ${ips} images par seconde` : ''; $('dit').hidden = E.vue !== 'groupe'; };
function mimique(a, t) { if (t > a.cil + 170) a.cil = t + 1800 + Math.random() * 3200; const f = t > a.cil ? Math.sin((t - a.cil) / 170 * Math.PI) : 0; for (const q of a.vis) q.morphTargetInfluences[q.morphTargetDictionary.cligne] = f; }
const P = V3(), douce = V3(); let suivi = null, ips = 60;
function vise() {
  const [, c, hh, hl, la, ta, os] = VUES[E.vue], t = Math.tan(cam.fov * Math.PI / 360), bas = $('bas').offsetHeight + 20, haut = 74, u = Math.max(.4, 1 - (bas + haut) / innerHeight), d = Math.max(hh / t / u, hl / t / cam.aspect) * E.zoom, y = la + E.lacet, p = Math.max(-.15, Math.min(1.2, ta + E.tangage)), C = V3(...c), a = acteurs[0];
  if (os && a) { a.tete ??= a.m.getObjectByName(os); a.tete.getWorldPosition(P); if (!suivi || douce.distanceTo(P) > .06) { suivi = 1; douce.copy(P); } else douce.lerp(P, .12); C.add(douce); if (E.s === 'f') C.y -= .075; } else suivi = null;
  cam.position.set(C.x + Math.sin(y) * Math.cos(p) * d, Math.max(.06, C.y + Math.sin(p) * d), C.z + Math.cos(y) * Math.cos(p) * d); cam.lookAt(C); cam.setViewOffset(innerWidth, innerHeight, 0, (bas - haut) / 2, innerWidth, innerHeight); scene.fog.near = d + 5; scene.fog.far = d + 17;
}
const rang = (id, L_, actif, agit) => { $(id).innerHTML = L_.map(([k, n]) => `<button id="${id}-${k}" data-k="${k}" aria-pressed="${k == actif}">${n}</button>`).join(''); $(id).onclick = e => { const k = e.target.dataset.k; if (k !== undefined) { agit(k); boutons(); monte(); } }; };
function boutons() {
  const q = E[E.s], g = E.vue === 'groupe', un = f => k => { if (g) E.vue = 'portrait'; f(k); };
  rang('vues', Object.entries(VUES).map(([k, v]) => [k, v[0]]), E.vue, k => { E.vue = k; E.lacet = E.tangage = 0; E.zoom = 1; });
  rang('sexes', [['h', 'Homme'], ['f', 'Femme']], g ? '' : E.s, un(k => E.s = k)); const b = document.createElement('button'); b.id = 'hasard'; b.textContent = 'Au hasard'; $('sexes').append(b);
  b.onclick = e => { e.stopPropagation(); if (g) groupe = groupe.map(({ s }) => ({ s, v: 1 + hasard(3), c: 1 + hasard(3), b: s === 'h' ? hasard(4) : 0 })); else { const av = JSON.stringify(q); do Object.assign(q, { v: 1 + hasard(3), c: 1 + hasard(3), b: E.s === 'h' ? hasard(4) : 0 }); while (JSON.stringify(q) === av); } boutons(); monte(); };
  rang('visages', [1, 2, 3].map(k => [k, k]), g ? '' : q.v, un(k => q.v = +k)); rang('cheveux', COIFFES[E.s].map((n, i) => [i + 1, n]), g ? '' : q.c, un(k => q.c = +k)); rang('barbes', BARBES.map((n, i) => [i, n]), g ? '' : q.b, un(k => q.b = +k)); $('rbarbe').hidden = E.s === 'f';
}
const doigts = new Map(), ecart = () => { const [a, b] = [...doigts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }, z = $('c');
z.onpointerdown = e => { z.setPointerCapture(e.pointerId); doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
z.onpointermove = e => { const p = doigts.get(e.pointerId); if (!p) return; const av = doigts.size === 2 && ecart(), dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (av) E.zoom = Math.max(.3, Math.min(2, E.zoom * av / Math.max(1, ecart()))); else if (doigts.size === 1) { E.lacet -= dx * .008; E.tangage += dy * .006; } };
z.onpointerup = z.onpointercancel = e => doigts.delete(e.pointerId); z.onwheel = e => { e.preventDefault(); E.zoom = Math.max(.3, Math.min(2, E.zoom * Math.exp(e.deltaY * .001))); };
let fin = 2, lent = 0;   // finesse de l'image : baisse d'un cran si le groupe reste sous 57 images par seconde
const cadre = () => { r.setPixelRatio(Math.min(devicePixelRatio, E.vue === 'groupe' ? fin : 2)); r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', cadre); cadre();
let der = performance.now(), n = 0, t0 = der;
r.setAnimationLoop(t => { const d = Math.min(.05, (t - der) / 1000); der = t; for (const a of acteurs) { a.mx.update(d); if (!(a.pos && a.bassin.position.equals(a.pos))) a.pos = a.bassin.position.multiplyScalar(a.hanche).clone(); mimique(a, t); }   // jambes plus longues : une seule fois par valeur écrite par le mouvement
  vise(); r.render(scene, cam); n++; if (t - t0 > 1000) { ips = Math.round(n * 1000 / (t - t0)); n = 0; t0 = t; if (E.vue === 'groupe') { dit(); lent = ips < 57 ? lent + 1 : 0; if (lent > 2 && fin > 1.4) { fin -= .2; lent = 0; cadre(); } } } });
const H = new URLSearchParams(location.hash.slice(1)); for (const [k, v] of H) if (k === 'vue') E.vue = v; else if (k === 's') E.s = v; else if (k === 'lacet') E.lacet = +v; for (const k of 'vcb') if (H.has(k)) E[E.s][k] = +H.get(k);   // pour les captures : #s=f&v=2&c=3
window.CONTROLE = {   // planches de contrôle : outils/personnages-3d/planche.cjs
  pose(nom, u) { const a = acteurs[0]; r.setAnimationLoop(null); r.setPixelRatio(1); r.setSize(480, 480, false); a.mx.stopAllAction(); const c = anims.find(q => q.name === nom); if (!c) a.sq.pose(); else a.mx.clipAction(c).play(); if (c) { a.mx.setTime(u * c.duration); a.bassin.position.multiplyScalar(a.hanche); } a.m.updateMatrixWorld(true); },
  vue(os, c, hh, y, p) { const a = acteurs[0], C = V3(...c), d = hh / Math.tan(cam.fov * Math.PI / 360); if (os) C.add(a.m.getObjectByName(os).getWorldPosition(V3())); cam.clearViewOffset(); cam.aspect = 1; cam.updateProjectionMatrix(); cam.position.set(C.x + Math.sin(y) * Math.cos(p) * d, C.y + Math.sin(p) * d, C.z + Math.cos(y) * Math.cos(p) * d); cam.lookAt(C); scene.fog.near = d + 5; scene.fog.far = d + 17; r.render(scene, cam); return r.domElement.toDataURL('image/jpeg', .92); } };
window.ETAT = E; boutons(); monte().then(async () => { if (H.size) return; for (const s of 'hf') for (let k = 1; k < 4; k++) for (const p of pieces(s, { v: k, c: k, b: k })) await charge(p).catch(() => {}); });   // le reste arrive en fond, une pièce à la fois
