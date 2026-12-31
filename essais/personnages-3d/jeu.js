// Maquette « choix du style » : E héroïque (chevalier et villageoise) face à D réaliste (chevalier et squelette), les mouvements de Quaternius (CC0).
import * as T from 'three';
import { STYLES, habille, eclaire } from './styles.js';
const $ = i => document.getElementById(i), V3 = (...a) => new T.Vector3(...a);
const CLIPS_V = { repos: 'Idle_Loop', marche: 'Walk_Loop', course: 'Jog_Fwd_Loop', attaque: 'Punch_Cross', mort: 'Death01' };   // la villageoise n'a pas d'arme
const GESTES = { repos: ['Repos', 'Idle_Shield_Loop', 'Zombie_Idle_Loop'], marche: ['Marche', 'Walk_Loop', 'Zombie_Walk_Fwd_Loop'], course: ['Course', 'Jog_Fwd_Loop', 'Jog_Fwd_Loop'], attaque: ['Attaque', 'Sword_Regular_Combo', 'Sword_Attack'], mort: ['Mort', 'Death01', 'Death01'] };
// centre (ou décalage depuis un os suivi), demi-hauteur à montrer, demi-largeur, angle, hauteur du regard, os suivi [qui, nom]
const VUES = { deux: ['Duo', [-.06, .90, 0], 1.12, 1.2, .12, .10], visage: ['Visage', [.0, .09, .05], .24, .21, .42, .04, ['h', 'Head']], main: ['Main', [0, .02, 0], .26, .24, -.5, .15, ['h', 'hand_r']], crane: ['Elle', [0, .05, .05], .30, .27, -.3, .04, ['o', 'Head']], jeu: ['En jeu', [0, 1.05, .9], 1.5, 1.0, Math.PI + .22, .26], foule: ['Foule', [0, .9, -.9], 1.9, 1.9, .15, .32] };
const E = { style: 'E', geste: 'repos', vue: 'deux', lacet: 0, tangage: 0, zoom: 1 };
const r = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true;
const cam = new T.PerspectiveCamera(26, 1, .05, 60), L = new T.GLTFLoader(), cache = {}; let anims, scene, acteurs = [], num = 0;
const charge = n => cache[n] ??= L.loadAsync(n + '.glb').catch(e => { delete cache[n]; throw e; });
async function monte() {
  const moi = ++num, S = STYLES[E.style]; $('dit').textContent = S.sous;
  const H = E.style === 'E', nombre = ['jeu', 'foule'].includes(E.vue), F = H ? ['chevalier', 'villageoise', ...(nombre ? ['chevalier-loin', 'villageoise-loin'] : [])] : ['heros-lisse', 'squelette-lisse'];
  let G; try { [G] = await Promise.all([Promise.all(F.map(charge)), charge('anims').then(a => anims = a.animations)]); }
  catch (e) { $('att').hidden = false; $('att').style.display = 'grid'; $('att').textContent = 'Les personnages n’ont pas pu être chargés. Recharge la page pour réessayer.'; return; }
  if (moi !== num) return; libere(); scene = new T.Scene(); eclaire(scene, r, E.style); acteurs = [];
  const mod = {}; F.forEach((_, i) => mod['hoHO'[i]] = T.clone(G[i].scene));   // une seule paire de matières par style, partagée par toute la foule
  for (const k in mod) { mod[k].traverse(m => { if (m.isMesh) m.geometry = m.geometry.clone(); }); if (k < 'a') { let q; mod[k.toLowerCase()].traverse(m => { if (m.isMesh) q = m.material; }); mod[k].traverse(m => { if (m.isSkinnedMesh) { m.material = q; m.castShadow = m.receiveShadow = true; } }); } else habille(mod[k], E.style); }   // H et O : versions légères, avec la matière des modèles proches
  const pose = (k, x, z, ry, dec = 0) => { const m = T.clone(mod[k]); let hanche = 1; m.traverse(q => { if (q.isSkinnedMesh) q.frustumCulled = false; hanche = q.userData.hanche || hanche; }); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); acteurs.push({ k, m, mx: new T.AnimationMixer(m), dec, hanche, bassin: m.getObjectByName('pelvis') }); };
  if (E.vue === 'jeu') { pose('h', 0, 0, 0); [[-1.1, 3.4, .1], [.9, 3.0, .3], [1.9, 4.6, .6], [-.2, 5, .8]].forEach(([x, z, d], i) => pose(H ? 'OH'[i % 2] : 'o', x, z, Math.PI + Math.atan2(x, z), d)); large(); }
  else if (E.vue === 'foule') { pose('h', 0, .7, 0); for (let i = 0; i < 20; i++) { const l = Math.floor(i / 5), c = i % 5; pose(H ? 'HO'[(i + l) % 2] : 'o', (c - 2) * .95 + (l % 2) * .45 - .2, -.5 - l * .95, (c - 2) * -.08, (i * .37) % 1); } large(); }
  else { pose('h', -.5, 0, .12); pose('o', .52, .05, -.2, .3); }
  joue(); $('att').style.display = 'none'; window.PRET = (window.PRET || 0) + 1;
}
// paupières et colère : formes d'expression de la tête
function mimique(a, t, d) {
  if (a.vis === undefined) { a.vis = []; a.m.traverse(q => q.morphTargetDictionary && a.vis.push(q)); a.cil = t + 1200 + Math.random() * 900; a.col = 0; }
  const mort = E.geste === 'mort' && a.act.time > a.act.getClip().duration * .7; a.col += ((E.geste === 'attaque' ? 1 : 0) - a.col) * Math.min(1, d * 6); if (t > a.cil + 170) a.cil = t + 1800 + Math.random() * 3200;
  const f = mort ? 1 : t > a.cil ? Math.sin((t - a.cil) / 170 * Math.PI) : 0; for (const q of a.vis) { const D = q.morphTargetDictionary; q.morphTargetInfluences[D.cligne] = f; q.morphTargetInfluences[D.colere] = a.col; }
}
function large() { scene.traverse(m => { if (m.isDirectionalLight && m.castShadow) { Object.assign(m.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -3.5, far: 18 }); m.shadow.camera.updateProjectionMatrix(); } }); }
function libere() { if (!scene) return; const vu = new Set(); scene.traverse(m => { m.isDirectionalLight && m.shadow.map?.dispose(); if (m.isMesh) { vu.add(m.geometry); [m.material].flat().forEach(q => vu.add(q)); m.skeleton?.dispose(); } }); scene.environment?.dispose(); scene.background?.dispose?.(); vu.forEach(q => q.dispose()); }
function joue() {
  for (const a of acteurs) { const n = E.style === 'E' && a.k.toLowerCase() === 'o' ? CLIPS_V[E.geste] : GESTES[E.geste][a.k.toLowerCase() === 'h' ? 1 : 2], c = anims.find(q => q.name === n), p = a.mx.clipAction(c); if (E.geste === 'mort') { p.setLoop(T.LoopOnce); p.clampWhenFinished = true; } p.reset(); if (E.geste !== 'mort') p.time = a.dec * c.duration; if (a.act && a.act !== p) { p.fadeIn(.2); a.act.fadeOut(.2); } p.play(); a.act = p; }
}
function cadre() {
  const w = innerWidth, h = innerHeight; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
}
const P = V3(), douce = V3(); let suivi = null;
function vise() {
  const [, c, hh, hl, la, ta, os] = VUES[E.vue], t = Math.tan(cam.fov * Math.PI / 360), utile = Math.max(.45, 1 - 230 / innerHeight), d = Math.max(hh / t / utile, hl / t / cam.aspect) * E.zoom, y = la + E.lacet, p = Math.max(-.15, Math.min(1.2, ta + E.tangage)), C = V3(...c);
  if (os) { const a = acteurs.find(q => q.k === os[0]); if (a) { a.b ??= {}; const b = a.b[os[1]] ??= a.m.getObjectByName(os[1]); b.getWorldPosition(P); if (suivi !== b) { suivi = b; douce.copy(P); } else douce.lerp(P, .12); C.add(douce); } } else suivi = null;
  C.y += .03 * d * t; cam.position.set(C.x + Math.sin(y) * Math.cos(p) * d, Math.max(.06, C.y + Math.sin(p) * d), C.z + Math.cos(y) * Math.cos(p) * d); cam.lookAt(C); scene.fog.near = d + 5; scene.fog.far = d + 17;
}
const nomme = () => { $('vues-crane').textContent = E.style === 'E' ? 'Elle' : 'Crâne'; $('vues-visage').textContent = E.style === 'E' ? 'Lui' : 'Visage'; };
const boutons = (id, cle, d, ordre) => { $(id).innerHTML = Object.entries(d).filter(([k]) => !ordre || ordre.includes(k)).sort(([a], [b]) => ordre ? ordre.indexOf(a) - ordre.indexOf(b) : 0).map(([k, v]) => `<button id="${id}-${k}" data-k="${k}">${cle === 'style' ? k + ' · ' + v.nom : v[0]}</button>`).join(''); const maj = () => [...$(id).children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === E[cle])); maj();
  $(id).onclick = e => { const k = e.target.dataset.k; if (!k) return; const avant = E[cle]; E[cle] = k; maj(); if (cle === 'geste') return joue(); if (cle === 'vue') { E.lacet = E.tangage = 0; E.zoom = 1; const g = v => ['jeu', 'foule'].includes(v) ? v : ''; if (g(avant) === g(k)) return; } if (avant !== k) { nomme(); monte(); } }; };
boutons('styles', 'style', STYLES, ['E', 'D']); boutons('gestes', 'geste', GESTES); boutons('vues', 'vue', VUES); nomme();
const doigts = new Map(), ecart = () => { const [a, b] = [...doigts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }; const z = $('c');
z.onpointerdown = e => { z.setPointerCapture(e.pointerId); doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
z.onpointermove = e => { const p = doigts.get(e.pointerId); if (!p) return; const av = doigts.size === 2 && ecart(), dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (av) E.zoom = Math.max(.3, Math.min(2, E.zoom * av / Math.max(1, ecart()))); else if (doigts.size === 1) { E.lacet -= dx * .008; E.tangage += dy * .006; } };
z.onpointerup = z.onpointercancel = e => doigts.delete(e.pointerId); z.onwheel = e => { e.preventDefault(); E.zoom = Math.max(.3, Math.min(2, E.zoom * Math.exp(e.deltaY * .001))); }; 
addEventListener('resize', cadre); cadre(); let der = performance.now(), n = 0, t0 = der;
r.setAnimationLoop(t => { if (!scene) return; const d = Math.min(.05, (t - der) / 1000); der = t; for (const a of acteurs) { a.mx.update(d); if (a.hanche !== 1 && !(a.pos && a.bassin.position.equals(a.pos))) a.pos = a.bassin.position.multiplyScalar(a.hanche).clone();   // jambes plus longues ; une seule fois par valeur écrite par le mouvement
    if (a.k === 'h' || a.k === 'o') mimique(a, t, d); } vise(); r.info.autoReset = true; r.render(scene, cam); n++;
  if (t - t0 > 1000) { const f = Math.round(n * 1000 / (t - t0)); n = 0; t0 = t; $('dit').textContent = E.vue === 'foule' ? `${acteurs.length} personnages, ${f} images par seconde` : STYLES[E.style].sous; } });
monte();
