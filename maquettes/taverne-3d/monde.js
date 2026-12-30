/* La taverne à la première personne, maquette : tout ce qui se voit (Three.js r188). Aucune règle ici.
   Unités : la salle fait 13 sur 10,5 ; un personnage mesure 1,5. Le fond (cuisine) est en z = 0, la porte en z = 10,5. */
import * as T from '../../lib/three-r188.js';
export { T };
const { PI, random, max, min } = Math, MODELES = '../../taverne/modeles/', CHEMINEE = './modeles/';
export const TACTILE = matchMedia('(pointer:coarse)').matches || /[?&]tactile/.test(location.search);
export const rendu = new T.WebGLRenderer({ canvas: document.querySelector('#c'), antialias: true, powerPreference: 'high-performance' });
rendu.toneMapping = T.ACESFilmicToneMapping; rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFShadowMap;
export const scene = new T.Scene(), cam = new T.PerspectiveCamera(68, 1, .04, 70); cam.rotation.order = 'YXZ'; scene.add(cam); scene.background = new T.Color('#f6cfae'); scene.fog = new T.Fog('#f6cfae', 22, 55);
const soleil = new T.DirectionalLight('#ffd9a8', 2.1), ciel = new T.HemisphereLight('#fff1de', '#d3a684', 2.4); scene.add(soleil, soleil.target, ciel);
soleil.position.set(12, 13, 15); soleil.target.position.set(6.5, 0, 5); soleil.castShadow = true; soleil.shadow.mapSize.set(TACTILE ? 1024 : 2048, TACTILE ? 1024 : 2048);
Object.assign(soleil.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 2, far: 34 }); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .03;

// ---------- le plan de la salle ----------
export const L = 13, P = 10.5, HM = 3.1, PORTE = [5.7, 7.3];
export const BAR = { x0: 3, x1: 10.2, z0: 3.3, z1: 4.26, y: .9 };
export const TABLES = [[2.2, 6.7], [4.2, 8.9], [8.9, 8.9], [10.8, 6.7]], HT = .75;
export const FEUX = [3.3, 5.5], TONNEAU = 8.45, ETAG = { bol: 6.95, chope: 10.05 }, PLONGE = 11.7, CAISSES = { carotte: .8, viande: 1.85 };
export const SOLIDES = []; const bloc = (x0, x1, y0, y1, z0, z1, id, o) => SOLIDES.push({ x0, x1, y0, y1, z0, z1, id, ...o });
bloc(-1, 0, 0, 9, -1, P + .3); bloc(L, L + 1, 0, 9, -1, P + .3); bloc(-1, L + 1, 0, 9, -1, 0); bloc(-1, PORTE[0], 0, 9, P, P + .3); bloc(PORTE[1], L + 1, 0, 9, P, P + .3); bloc(PORTE[0], PORTE[1], 2.25, 9, P, P + .3);
bloc(BAR.x0, BAR.x1, 0, BAR.y, BAR.z0, BAR.z1, 'bar', { glisse: true }); TABLES.forEach(([x, z], i) => bloc(x - .6, x + .6, 0, HT, z - .6, z + .6, 'table', { n: i }));
for (const k in CAISSES) bloc(CAISSES[k] - .48, CAISSES[k] + .48, 0, .92, .02, .98, 'caisse', { quoi: k });
FEUX.forEach((x, i) => bloc(x - .85, x + .85, 0, 1.12, 0, 1.05, 'marmite', { n: i })); bloc(TONNEAU - .55, TONNEAU + .55, 0, 1.25, 0, 1.2, 'tonneau');
for (const k in ETAG) bloc(ETAG[k] - .62, ETAG[k] + .62, 0, .95, 0, .56, 'meuble', { quoi: k }); bloc(PLONGE - .5, PLONGE + .5, 0, .95, .05, 1.05, 'plonge');
// les étagères du mur : on les vise, on ne s'y cogne pas
export const VISES = Object.entries(ETAG).map(([k, x]) => ({ x0: x - .7, x1: x + .7, y0: .95, y1: k === 'chope' ? 2.4 : 1.95, z0: 0, z1: .6, id: 'etagere', quoi: k }));

// ---------- modèles ----------
export const D = {}, PERSO = {}, CLIPS = {}, uT = { value: 0 }; const MATS = new Map(), GEO = {};
const mat = (map, color, vif) => { const k = [map?.uuid, color, vif].join(); if (!MATS.has(k)) MATS.set(k, vif ? new T.MeshBasicMaterial({ color }) : new T.MeshLambertMaterial({ map: map || null, color: Array.isArray(color) ? new T.Color(...color) : color })); return MATS.get(k); };
const pose = (m, x, y, z, r = 0) => { m.position.set(x, y, z); m.rotation.y = r; return m; };
const ombre = (m, plat) => { m.castShadow = !plat; m.receiveShadow = true; return m; };
export const obj = (n, k = 1, plat) => { const m = ombre(new T.Mesh(D[n].geometry, mat(D[n].material.map, '#' + D[n].material.color.getHexString())), plat); Array.isArray(k) ? m.scale.set(...k) : m.scale.setScalar(k); return m; };
const boite = (l, h, p, c, x = 0, y = 0, z = 0, vif, plat) => { const m = ombre(new T.Mesh(GEO.un ||= new T.BoxGeometry(1, 1, 1), mat(null, c, vif)), plat || vif); m.scale.set(l, h, p); m.position.set(x, y + h / 2, z); return m; };
const disque = (r, c, vif) => { const m = new T.Mesh(GEO['d' + r] ||= new T.CircleGeometry(r, 20).rotateX(-PI / 2), mat(null, c, vif)); m.receiveShadow = true; return m; };
const flamme = (l, h) => { const m = new T.Mesh(GEO.fl ||= new T.PlaneGeometry(1, 1).translate(0, .5, 0), GEO.fm ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { uT }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float uT;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
void main(){vec2 p=vec2(v.x-.5,v.y)*2.;float n=br(vec2(p.x*3.,p.y*2.6-uT*2.7))*.6+br(vec2(p.x*7.,p.y*5.-uT*4.4))*.4;p.x+=(n-.5)*.5*p.y;float w=mix(.75,.02,pow(clamp(p.y/1.75,0.,1.),.8))*smoothstep(-.05,.3,p.y);float f=(1.-smoothstep(w*.35,w,abs(p.x)+(n-.5)*.42*p.y))*(1.-smoothstep(.75,1.8,p.y+n*.55));vec3 c=mix(vec3(1.,.2,.03),vec3(1.,.6,.1),smoothstep(.15,.6,f));c=mix(c,vec3(1.,.93,.6),smoothstep(.62,1.,f));float a=smoothstep(.02,.35,f);gl_FragColor=vec4(c*a,a*.95);
#include <colorspace_fragment>
}` })); m.scale.set(l, h, 1); m.renderOrder = 3; return m; };
// pièce de mur de Kenney étirée ; la face décorée regarde du côté « r »
const pan = (n, l, h, e, r) => { const g = D[n].geometry; g.boundingBox || g.computeBoundingBox(); const b = g.boundingBox, m = ombre(new T.Mesh(g, mat(D[n].material.map, '#ffffff'))), q = new T.Group(), w = new T.Group(); m.position.x = -(b.min.x + b.max.x) / 2; q.add(m); q.scale.set(e / (b.max.x - b.min.x), h / b.max.y, l); w.add(q); w.rotation.y = r; return w; };

// ---------- la chope : la mousse du modèle de KayKit est séparée, pour montrer une chope vide ou à moitié pleine ----------
function chopes() { const s = D.mug_full.geometry.toNonIndexed(), u = s.attributes.uv, A = [[], []]; for (let t = 0; t < u.count; t += 3) A[u.getX(t) < .3 ? 1 : 0].push(t, t + 1, t + 2);
  [GEO.chope, GEO.mousse] = A.map(I => { const g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const a = s.attributes[k], v = new Float32Array(I.length * a.itemSize); I.forEach((i, j) => { for (let c = 0; c < a.itemSize; c++) v[j * a.itemSize + c] = a.getComponent(i, c); }); g.setAttribute(k, new T.BufferAttribute(v, a.itemSize)); } return g; }); GEO.mousse.translate(0, -.25, 0);
  GEO.creux = new T.CylinderGeometry(.152, .14, .44, 14, 1, true).translate(0, .03, 0); GEO.dedans = new T.MeshLambertMaterial({ color: '#6b3b28', side: T.BackSide }); }
export function objet(o) { const g = new T.Group(); g.o = o;
  if (o.t === 'chope') { const c = new T.Group(); c.position.y = .2; c.scale.setScalar(.8); const M = D.mug_full.material.map; c.add(ombre(new T.Mesh(GEO.chope, mat(M, '#ffffff'))), new T.Mesh(GEO.creux, GEO.dedans), pose(disque(.142, '#5a3020'), 0, -.18, 0)); g.biere = disque(.15, '#f0a92c'); g.mousse = ombre(new T.Mesh(GEO.mousse, mat(M, '#ffffff')), 1); c.add(g.biere, g.mousse); g.add(c); }
  if (o.t === 'bol') g.add(obj(o.c === 'soupe' ? 'food_stew' : o.c === 'ragout' ? 'food_dinner' : o.c === 'sale' ? 'bowl_dirty' : 'bowl', .42));
  if (o.t === 'carotte') { const m = obj('food_ingredient_carrot', .34); m.rotation.z = PI / 2; m.position.y = .09; g.add(m); } if (o.t === 'viande') g.add(obj('food_ingredient_steak', .36));
  niveau(g); return g; }
// niveau de bière : 0 à 1 (au-delà de 0,72 la mousse apparaît)
export function niveau(g) { if (!g.biere) return; const f = min(1, g.o.f || 0); g.biere.visible = f > .02; g.biere.position.y = -.17 + .4 * f; const m = max(0, (f - .45) / .55); g.mousse.visible = m > .02; g.mousse.position.y = -.17 + .42 * f; g.mousse.scale.set(.96, .3 + 1.5 * m, .96); }

// ---------- la salle ----------
export const POTS = []; let etag = {}; export const uneSalle = new T.Group();
export function batir() { chopes(); const g = uneSalle; scene.add(g); const POU = '#b07a4c', o = new T.Object3D();
  const sol = D.floor_wood_small, n = 13 * 11, I = new T.InstancedMesh(sol.geometry, mat(sol.material.map, [1.25, 1.75, 2.0]), n); for (let i = 0; i < n; i++) { o.position.set(i % 13 + .5, -.03, (i / 13 | 0) + .5); o.scale.setScalar(.5); o.rotation.y = i * 7 % 3 ? 0 : PI; o.updateMatrix(); I.setMatrixAt(i, o.matrix); } I.receiveShadow = true; I.computeBoundingSphere(); g.add(I);
  // murs
  const mur = (x, z, r, noms, w) => noms.forEach((k, i) => { const d = (i + .5) * w, a = Math.abs(Math.cos(r)) > .5; const m = pan(k, w + .02, HM, .3, r); m.position.set(a ? x : x + d, 0, a ? z + d : z); g.add(m); if (k === 'wall-window-shutters') { const v = new T.Mesh(new T.PlaneGeometry(w * .5, 1.5), mat(null, '#ffd9a6', 1)); v.position.set(a ? x + (x < 1 ? .02 : -.02) : x + d, 1.62, a ? z + d : z + (z < 1 ? .02 : -.02)); v.rotation.y = r + PI / 2; g.add(v); } });
  const F = 'wall-window-shutters', W = 'wall', X = 'wall-detail-cross', G = 'wall-detail-diagonal', H = 'wall-detail-horizontal';
  mur(0, -.15, -PI / 2, [H, W, W, H, G, H], L / 6); mur(-.15, 0, 0, [X, F, G, F, X], P / 5); mur(L + .15, 0, PI, [X, F, G, F, X], P / 5); mur(0, P + .15, PI / 2, [X, F, G], PORTE[0] / 3); mur(PORTE[1], P + .15, PI / 2, [G, F, X], (L - PORTE[1]) / 3);
  { const p = pan('wall-doorway-square', 1.66, HM, .34, PI / 2); p.position.set(6.5, 0, P + .15); g.add(p); }
  // plafond et poutres
  const pl = boite(L + .6, .1, P + .6, '#e2c49b', L / 2, HM, P / 2, 0, 1); g.add(pl); for (let i = 0; i < 6; i++) g.add(boite(L, .24, .24, POU, L / 2, HM - .24, 1 + i * 1.75, 0, 1)); g.add(boite(.28, .3, P, POU, 4.1, HM - .42, P / 2, 0, 1), boite(.28, .3, P, POU, 8.9, HM - .42, P / 2, 0, 1));
  // cuisine
  const caisse = { carotte: 'crate_carrots', viande: 'crate_steak' }; for (const k in CAISSES) g.add(boite(.92, .45, .92, POU, CAISSES[k], 0, .5), pose(obj(caisse[k], .47), CAISSES[k], .45, .5));
  FEUX.forEach(x => { const a = new T.Group(); a.position.set(x, 0, .5); a.add(boite(1.7, .22, 1.02, '#8f7f6a')); const ch = obj('chimney-base'), q = new T.Group(); ch.rotation.y = PI / 2; ch.position.z = .25; q.add(ch); q.scale.set(3.6, 4.2, 2.6); q.position.z = -.42; a.add(q); const b = obj('Campfire_Logs', .8), f = flamme(1.2, 1); b.position.set(0, .22, .16); f.position.set(0, .28, .4); a.add(b, f);
    const vide = obj('pot_A', .8), plein = obj('pot_A_stew', .8), eau = disque(.36, '#7cc4d6'), noir = disque(.36, '#2b2020'); for (const m of [vide, plein]) { m.position.set(0, .8, .32); a.add(m); } for (const m of [eau, noir]) { m.position.set(0, 1.1, .32); a.add(m); } a.add(boite(1.3, .05, .05, '#3c3c40', 0, .76, .3), boite(.05, .56, .05, '#3c3c40', -.62, .22, .3), boite(.05, .56, .05, '#3c3c40', .62, .22, .3));
    const l = new T.PointLight('#ff9a4a', 5, 5, 1.5); l.position.set(0, .8, .9); a.add(l); g.add(a); POTS.push({ g: a, vide, plein, eau, noir, l, f }); });
  g.add(pose(obj('keg', .6), TONNEAU, 0, .58)); // robinet du côté de la salle
  for (const k in ETAG) { g.add(pose(obj('cabinet_medium_decorated', [.6, .5, .5]), ETAG[k], 0, .28), pose(obj('shelf_large', [.72, .8, .8]), ETAG[k], 1.32, .02)); etag[k] = new T.Group(); g.add(etag[k]); } g.add(pose(obj('shelf_large', [.72, .8, .8]), ETAG.chope, 1.88, .02));
  for (const [l, p, x, z] of [[L, .1, L / 2, .04], [.1, P, .04, P / 2], [.1, P, L - .04, P / 2], [PORTE[0], .1, PORTE[0] / 2, P - .04], [L - PORTE[1], .1, (L + PORTE[1]) / 2, P - .04]]) g.add(boite(l, .16, p, POU, x, -.02, z, 0, 1));
  g.add(pose(obj('barrel_large', [.52, .46, .52]), PLONGE, 0, .55), pose(disque(.4, '#8fd3e4'), PLONGE, .935, .55)); for (const [a, b, r] of [[-.12, .1, .09], [.14, -.06, .12], [.02, .2, .07]]) g.add(pose(disque(r, '#ffffff'), PLONGE + a, .945, .55 + b));
  // comptoir, tables, décor
  for (let i = 0; i < 4; i++) g.add(pose(obj('bar_straight_A', [.9, .9, .8]), 3.9 + i * 1.8, 0, 3.7));
  for (const [x, z] of TABLES) g.add(pose(obj('table_round_medium', [.75, HT, .75]), x, 0, z), pose(obj('candle_lit', .3), x, HT, z));
  for (const s of SIEGES) g.add(pose(obj('stool_round', .66), s.x, 0, s.z));
  g.add(pose(obj('rug_oval_A', [1.1, .5, 1.1], 1), 6.5, .0, 7.4, PI / 2), pose(obj('barrel_large', .5), .6, 0, 9.8), pose(obj('candle_triple', .7), .6, 1, 9.8), pose(obj('crates_stacked', .55), 12.2, 0, 9.7), pose(obj('log_stacks', .6), .7, 0, 2.6, PI / 2)); bloc(0, 1.15, 0, .95, 9.2, 10.5); bloc(11.5, 13, 0, 1.15, 9, 10.5); bloc(0, 1.15, 0, .85, 2, 3.2);
  g.add(pose(obj('banner_shield_yellow', .5), 7.7, 1.2, .0), pose(obj('banner_patternA_red', .5), -.13, .9, 5.25, PI / 2), pose(obj('banner_patternA_red', .5), L + .13, .9, 5.25, -PI / 2));
  // dehors
  const he = new T.Mesh(new T.PlaneGeometry(90, 60).rotateX(-PI / 2), mat(null, '#a9c07a')); he.position.set(6, -.08, 20); he.receiveShadow = true; const ch = new T.Mesh(new T.PlaneGeometry(2, 30).rotateX(-PI / 2), mat(null, '#e2bd96')); ch.position.set(6.5, -.05, 25); ch.receiveShadow = true; g.add(he, ch);
  for (const [k, x, z, s] of [['Tree_1_A', 2, 17, 1.2], ['Tree_3_A', 10.5, 16, 1.1], ['Tree_1_A', 12, 24, 1.4], ['Tree_3_A', 3, 26, 1.4], ['Bush_2_A', 4.4, 13, 2], ['Bush_2_A', 8.9, 13.4, 2.2], ['Rock_1_A', 8.3, 12.2, 1.3], ['Tree_1_A', 7.5, 38, 1.5]]) g.add(pose(obj(k, s), x, -.05, z, x)); }
export const SIEGES = [4.3, 5.9, 7.5, 9.1].map(x => ({ x, z: 4.82, dir: PI, sx: x, sy: BAR.y, sz: 4.0, bar: true })); TABLES.forEach(([x, z]) => { for (const s of [-1, 1]) SIEGES.push({ x: x + s * 1.02, z, dir: -s * PI / 2, sx: x + s * .4, sy: HT, sz: z }); });
// ce qui reste sur les étagères
export function etageres(R) { for (const k in ETAG) { const g = etag[k]; if (g.n === R[k]) continue; g.n = R[k]; g.clear(); for (let i = 0; i < R[k]; i++) { const m = objet({ t: k, f: 0 }); if (k === 'chope') pose(m, ETAG[k] - .52 + (i % 4) * .34, 1.4, .3, -.6); else pose(m, ETAG[k] - .42 + (i % 3) * .42, 1.4 + (i / 3 | 0) * .1, .24); if (k === 'chope' && i > 3) m.position.y = 1.96; g.add(m); } } }

// ---------- personnages ----------
export const CLIENTS = ['knight', 'mage', 'ranger', 'cleric', 'witch', 'rogue-hooded', 'farmer-a', 'farmer-b'];
export class Perso { constructor(n) { this.nom = n; this.g = T.clone(PERSO[n].scene); this.g.scale.setScalar(.62); this.g.traverse(o => { if (o.isSkinnedMesh) { o.material = mat(o.material.map, '#' + o.material.color.getHexString()); ombre(o); o.frustumCulled = false; } }); this.mx = new T.AnimationMixer(this.g); this.a = {}; }
  joue(n, v = 1) { const a = this.a[n] ||= this.mx.clipAction(CLIPS[n]); a.timeScale = v; if (this.cur === a) return; a.reset().play(); if (this.cur) a.crossFadeFrom(this.cur, .16); this.cur = a; } }

// ---------- petites photos pour les bulles ----------
export const PHOTO = {}; function photos() { const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(112, 112); r.toneMapping = T.ACESFilmicToneMapping; const s = new T.Scene(), l = new T.DirectionalLight('#fff', 2.6), c = new T.OrthographicCamera(-1, 1, 1, -1, .1, 60); l.position.set(-2, 5, 4); s.add(l, new T.HemisphereLight('#fff', '#d8b890', 2.4));
  for (const [n, o] of Object.entries({ biere: { t: 'chope', f: 1 }, soupe: { t: 'bol', c: 'soupe' }, ragout: { t: 'bol', c: 'ragout' }, carotte: { t: 'carotte' }, viande: { t: 'viande' } })) { const g = objet(o); s.add(g); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), m = b.getCenter(new T.Vector3()), q = max(...b.getSize(new T.Vector3()).toArray()) * .58; Object.assign(c, { left: -q, right: q, top: q, bottom: -q }); c.position.set(m.x + 5, m.y + 6, m.z + 9); c.lookAt(m); c.updateProjectionMatrix(); r.render(s, c); PHOTO[n] = r.domElement.toDataURL(); s.remove(g); } r.dispose(); r.forceContextLoss(); }
export async function charger(avance) { const l = new T.GLTFLoader(), N = [...CLIENTS, 'mouvements', 'murs', 'cheminee', 'decor']; let n = 0; const G = await Promise.all(N.map(k => l.loadAsync((k === 'cheminee' ? CHEMINEE : MODELES) + k + '.glb').then(g => { avance(++n / N.length); return g; }))); CLIENTS.forEach((k, i) => { PERSO[k] = G[i]; }); for (const g of G.slice(-3)) g.scene.traverse(o => { if (o.isMesh) D[o.name] = o; }); for (const a of G.at(-4).animations) CLIPS[a.name] = a; batir(); photos(); }

// ---------- éclats, éclaboussures, fumée : un seul lot de petits cubes ----------
const NB = 220, grains = []; let lot; const oG = new T.Object3D(), cG = new T.Color();
export function eclats(p, coul, n = 10, v = 2.4, k = .05, vie = .9, g = 9) { for (let i = 0; i < n; i++) { if (grains.length >= NB) grains.shift(); const a = random() * 6.3, r = random() * v; grains.push({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * r, vy: (g < 0 ? .4 : 1) * random() * v, vz: Math.sin(a) * r, k: k * (.5 + random()), t: vie * (.6 + random() * .6), T: vie, c: Array.isArray(coul) ? coul[i % coul.length] : coul, g }); } }
export function grainsVivent(dt) { if (!lot) { lot = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), NB); lot.frustumCulled = false; lot.setColorAt(0, cG); scene.add(lot); } let n = 0; for (let i = grains.length; i--;) { const q = grains[i]; q.t -= dt; if (q.t <= 0) { grains.splice(i, 1); continue; } q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < .02) { q.y = .02; q.vy *= -.3; q.vx *= .6; q.vz *= .6; } oG.position.set(q.x, q.y, q.z); oG.rotation.set(q.t * 7, q.t * 5, 0); oG.scale.setScalar(q.k * min(1, q.t / q.T * 2)); oG.updateMatrix(); lot.setMatrixAt(n, oG.matrix); lot.setColorAt(n++, cG.set(q.c)); } lot.count = n; lot.instanceMatrix.needsUpdate = true; if (lot.instanceColor) lot.instanceColor.needsUpdate = true; }
// flaque : quelques ronds qui se touchent
const FL = {}; export function flaque(r, c) { const g = new T.Group(), m = FL[c] ||= new T.MeshLambertMaterial({ color: c, transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); for (let i = 0; i < 5; i++) { const a = i * 1.35, q = i ? r * (.35 + random() * .25) : r * .72, d = i ? r * .55 : 0, n = new T.Mesh(GEO.fq ||= new T.CircleGeometry(1, 18).rotateX(-PI / 2), m); n.scale.set(q, 1, q); n.position.set(Math.cos(a) * d, .024 + i * .0012, Math.sin(a) * d); g.add(n); } return g; }
// trajectoire annoncée
export const points = []; export function trajet(l) { while (points.length < 26) { const m = new T.Mesh(GEO.pt ||= new T.SphereGeometry(.022, 6, 5), new T.MeshBasicMaterial({ color: '#fff6df', transparent: true, depthTest: false })); m.renderOrder = 5; scene.add(m); points.push(m); } points.forEach((m, i) => { m.visible = !!l && i < l.length; if (m.visible) { m.position.copy(l[i]); m.scale.setScalar(i === l.length - 1 ? 2.6 : 1); m.material.opacity = .95 - i / 40; } }); }
export const taille = r => { rendu.setPixelRatio(r); rendu.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1.2 ? 78 : TACTILE ? 62 : 68; cam.updateProjectionMatrix(); };
