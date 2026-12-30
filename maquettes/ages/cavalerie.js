// Essai de cavalerie (specs/ages.md) : la monture de outils/ages/cheval.py et les personnages KayKit en selle.
import * as T from '../../lib/three-r188.js';
import { G, charger, camp, TYPES, Cavalier, Fantassin } from './unites.js';
const $ = i => document.getElementById(i), cv = $('c'), R = new T.WebGLRenderer({ canvas: cv, antialias: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, V = (...a) => new T.Vector3(...a);

// --- Modèles
const PERSOS = ['Rogue_Hooded', 'Knight', 'Ranger', 'ToySoldier', 'Barbarian'], CHEVAUX = ['cheval-leger', 'cheval-guerre', 'cheval-caparacon'];
const fichiers = [...PERSOS.map(n => 'p-' + n), ...CHEVAUX, 'gestes-cavalerie', 'armes-cavalerie', 'lance'];
await charger(fichiers, (n, sur) => $('att').textContent = `Chargement ${n} / ${sur}`);

// --- Décor : une prairie qui défile sous les sabots
const S = new T.Scene(); S.background = new T.Color(0xb9dcea); S.fog = new T.Fog(0xb9dcea, 45, 120);
S.add(new T.HemisphereLight(0xe9f4ff, 0x8d9a6a, 2.1)); const soleil = new T.DirectionalLight(0xfff0d6, 2.9); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -.0005; soleil.shadow.normalBias = .03; S.add(soleil, soleil.target);
const sol = new T.Mesh(new T.CircleGeometry(150, 40), new T.MeshStandardMaterial({ color: 0x8fb35c, roughness: 1 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; S.add(sol);
const NB = 900, touffes = new T.InstancedMesh(new T.ConeGeometry(.09, .34, 4), new T.MeshStandardMaterial({ color: 0x74994a, roughness: 1 }), NB), terre = new T.InstancedMesh(new T.CircleGeometry(.6, 7).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xa3bf6a, roughness: 1 }), 160), LZ = 80, hasard = n => Array.from({ length: n }, () => [(Math.random() - .5) * 70, Math.random() * LZ, .6 + Math.random()]), PT = hasard(NB), PP = hasard(160), MM = new T.Matrix4(); touffes.frustumCulled = terre.frustumCulled = false; terre.receiveShadow = true; S.add(touffes, terre); let avance = 0;
function defiler() { PT.forEach(([x, z, s], i) => touffes.setMatrixAt(i, MM.makeScale(s, s, s).setPosition(x, .1 * s, LZ / 2 - (z + avance) % LZ))); PP.forEach(([x, z, s], i) => terre.setMatrixAt(i, MM.makeScale(s, 1, s).setPosition(x, .012, LZ / 2 - (z + avance) % LZ))); touffes.instanceMatrix.needsUpdate = terre.instanceMatrix.needsUpdate = true; }

// --- Poussière, fumée et flèches
const bouffees = [], fleches = [], gB = new T.IcosahedronGeometry(1, 0), mP = new T.MeshLambertMaterial({ color: 0xd8cfa4, transparent: true, opacity: .4 }), mF = new T.MeshLambertMaterial({ color: 0xf6f3ec, transparent: true, opacity: .85 }), mE = new T.MeshBasicMaterial({ color: 0xffd35a }), gFl = new T.CylinderGeometry(.018, .018, .9, 5).rotateX(Math.PI / 2), mFl = new T.MeshLambertMaterial({ color: 0x7a4a2c });
function bouffee(p, v, m, r, vie) { if (bouffees.length > 160) return; const b = new T.Mesh(gB, m); b.position.copy(p); S.add(b); bouffees.push({ b, v, r, t: 0, vie }); }
const P1 = V(); Cavalier.tirer = tirer;
function tirer(c) { c.o.updateMatrixWorld(true); if (c.t.p === 'Ranger') { const f = new T.Mesh(gFl, mFl); c.c.getObjectByName('handslotl').getWorldPosition(f.position); S.add(f); fleches.push({ f, t: 0, v: 26 }); }
  else { c.arme.localToWorld(P1.copy(c.bouche ??= bout(c.arme))); bouffee(P1.clone(), V(0, 0, 1), mE, .2, .07); for (let i = 0; i < 5; i++) bouffee(P1.clone().add(V((Math.random() - .5) * .15, 0, i * .12)), V((Math.random() - .5) * .5, .5, 1.6 - i * .2), mF, .13 + i * .03, .8); } }
function bout(a) { const b = new T.Box3(), i = a.matrixWorld.clone().invert(); a.traverse(x => { if (x.isMesh) { x.geometry.computeBoundingBox(); b.union(x.geometry.boundingBox.clone().applyMatrix4(i.clone().multiply(x.matrixWorld))); } }); const c = b.getCenter(V()), t = b.getSize(V()), ax = ['x', 'y', 'z'].sort((p, q) => t[q] - t[p])[0]; const A = c.clone(), B = c.clone(); A[ax] = b.min[ax]; B[ax] = b.max[ax]; return a.localToWorld(A.clone()).z > a.localToWorld(B.clone()).z ? A : B; }
function effets(dt, vit) { for (let i = bouffees.length; i--;) { const e = bouffees[i]; e.t += dt / e.vie; if (e.t >= 1) { S.remove(e.b); bouffees.splice(i, 1); continue; } e.b.position.addScaledVector(e.v, dt); e.b.position.z -= vit * dt; e.b.scale.setScalar(e.r * (e.b.material === mE ? 1 : Math.sin(Math.PI * (.25 + .75 * e.t)) * 1.3)); }
  for (let i = fleches.length; i--;) { const e = fleches[i]; e.t += dt; e.f.position.z += e.v * dt; e.f.position.y -= e.t * 4 * dt; e.f.rotation.x = e.t * .15; if (e.t > 1.2) { S.remove(e.f); fleches.splice(i, 1); } } }

// --- Groupes
const cavaliers = Object.keys(TYPES).map((k, i) => { const c = new Cavalier(k); c.o.position.set(-6 + i * 3.1, 0, 0); return c; }), pietons = [['Barbarian', 'sword_1handed', 0, 'Melee_1H_Attack_Chop', 'Guerrier'], ['Knight', 'halberd', 0, 'Melee_2H_Attack_Stab', 'Hallebardier', 1], ['ToySoldier', 'ToySoldier_Rifle', 0, 'Ranged_2H_Shoot', 'Fusilier', 1]].map((a, i) => { const f = new Fantassin(...a); f.o.position.set(5.9 + i * 1.6, 0, .5); return f; });
const parade = new T.Group(); parade.add(...cavaliers.map(c => c.o), ...pietons.map(f => f.o)); S.add(parade); let escadron = null, E40 = [];
function creerEscadron() { escadron = new T.Group(); const O = ['chevalier', 'chevalier', 'eclaireur', 'dragon', 'archer']; for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) { const c = new Cavalier(O[r]); c.o.position.set((i - 3.5) * 2.7 + (r % 2) * .8, 0, 9 - r * 4.6 + (Math.random() - .5)); E40.push(c); escadron.add(c.o); } S.add(escadron); }

// --- Caméra et boutons
const cam = new T.PerspectiveCamera(34, 1, .1, 300), vue = { c: V(0, 1.6, 0), a: .6, h: .28, r: 21 }, but = { c: V(0, 1.6, 0), a: .6, h: .28, r: 21 }; let mode = 'groupe', geste = 'galop', teinte = null, suivi = null; const VIT = { pas: 1.9, galop: 9, charge: 10.5 }; let vit = 0;
const actifs = () => mode === 'escadron' ? E40 : suivi ? [suivi] : [...cavaliers, ...pietons], large = () => Math.max(1, 1.5 / cam.aspect);
function agir(g) { geste = g; actifs().forEach(c => c.geste(g)); marquer(); }
function voir(m) { mode = m; if (m === 'escadron' && !escadron) { creerEscadron(); if (teinte !== null) camp(escadron, teinte); } if (escadron) escadron.visible = m === 'escadron'; parade.visible = m !== 'escadron'; suivi = TYPES[m] ? cavaliers[Object.keys(TYPES).indexOf(m)] : null;
  parade.children.forEach(o => o.visible = !suivi || o === suivi.o);
  if (suivi) { but.c.copy(suivi.o.position).setY(1.75); but.a = .75; but.h = .16; but.r = 9 * Math.min(large(), 1.5); } else if (m === 'escadron') { but.c.set(0, 0, 0); but.a = .5; but.h = .72; but.r = 44 * Math.min(large(), 1.7); } else { but.c.set(1.7, 1.05, 0); but.a = .5; but.h = .17; but.r = 18 * large(); }
  const q = m === 'escadron' ? 21 : 13; Object.assign(soleil.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 80 }); soleil.shadow.camera.updateProjectionMatrix(); soleil.position.set(12, 26, 14); agir(geste); }
const groupe = (id, L_, f) => L_.forEach(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.dataset.k = k; b.onclick = () => f(k); $(id).append(b); });
groupe('gestes', [['attente', 'Attente'], ['pas', 'Pas'], ['galop', 'Galop'], ['charge', 'Charge'], ['attaque', 'Attaque'], ['cabre', 'Cabré'], ['chute', 'Chute']], agir);
groupe('vues', [['groupe', 'Ensemble'], ...Object.entries(TYPES).map(([k, t]) => [k, t.nom]), ['escadron', 'Escadron']], voir);
groupe('camps', [['rouge', 'Rouge'], ['bleu', 'Bleu'], ['vert', 'Vert']], k => { teinte = { rouge: null, bleu: 215, vert: 135 }[k]; camp(parade, teinte); if (escadron) camp(escadron, teinte); marquer(); });
function marquer() { const e = { gestes: geste, vues: mode, camps: teinte === null ? 'rouge' : teinte === 215 ? 'bleu' : 'vert' }; for (const i in e) for (const b of $(i).querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.k === e[i]); }
const noms = [...cavaliers.map(c => [c.t.nom, c.o, 4.35]), ...pietons.map(f => [f.nom, f.o, 2.9])].map(([n, o, y]) => { const x = document.createElement('span'); x.textContent = n; $('noms').append(x); return { x, o, y }; });
function taille() { const w = cv.clientWidth, h = cv.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
const D = new Map(); let ecart = 0; cv.onpointerdown = e => { D.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = e => { D.delete(e.pointerId); ecart = 0; };
cv.onpointermove = e => { const a = D.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; D.set(e.pointerId, [e.clientX, e.clientY]); if (D.size > 1) { const [p, q] = [...D.values()], n = Math.hypot(p[0] - q[0], p[1] - q[1]); if (ecart) zoom(ecart / n); ecart = n; } else { but.a -= dx * .006; but.h = Math.min(1.45, Math.max(.03, but.h + dy * .005)); } };
const zoom = k => but.r = Math.min(80, Math.max(3.5, but.r * k)); cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
let t0 = performance.now(), nI = 0, tI = t0; const v = V();
function boucle(t) { const brut = Math.max(0, t - t0), dt = Math.min(.05, brut / 1000) * (calme ? .35 : 1); t0 = t; pas(dt); R.render(S, cam); nI++; if (t - tI > 1000) { $('ips').hidden = mode !== 'escadron'; $('ips').textContent = `${Math.round(nI * 1000 / (t - tI))} images / s · 40 cavaliers`; nI = 0; tI = t; } requestAnimationFrame(boucle); }
function pas(dt) { vit += ((VIT[geste] || 0) - vit) * Math.min(1, dt * 5); avance += vit * dt; defiler(); for (const c of actifs()) { c.maj(dt); if (vit > 5 && c.h && Math.random() < dt * 5) bouffee(v.copy(c.o.position).add(V((Math.random() - .5) * .8, .1, -1)).clone(), V((Math.random() - .5) * .6, .7, 0), mP, .16 + Math.random() * .12, .7); } effets(dt, vit);
  const k = 1 - Math.exp(-dt * 6); vue.c.lerp(but.c, k); for (const q of ['a', 'h', 'r']) vue[q] += (but[q] - vue[q]) * k; cam.position.set(Math.sin(vue.a) * Math.cos(vue.h), Math.sin(vue.h), Math.cos(vue.a) * Math.cos(vue.h)).multiplyScalar(vue.r).add(vue.c); cam.position.y = Math.max(.25, cam.position.y); cam.lookAt(vue.c);
  const w = cv.clientWidth, h = cv.clientHeight; for (const { x, o, y } of noms) { v.copy(o.position).setY(y).project(cam); const on = mode === 'groupe' && w > 700 && geste !== 'chute' && Math.abs(v.x) < 1 && Math.abs(v.y) < 1; x.style.display = on ? '' : 'none'; if (on) x.style.transform = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px) translate(-50%,-50%)`; } }
new ResizeObserver(taille).observe($('scene')); taille(); voir('groupe'); Object.assign(vue, { a: but.a, h: but.h, r: but.r }); vue.c.copy(but.c); $('att').remove(); window.cavalerie = { agir, voir, pas, rendre: () => R.render(S, cam), but, vue, cavaliers, pietons, S, R }; requestAnimationFrame(boucle);
