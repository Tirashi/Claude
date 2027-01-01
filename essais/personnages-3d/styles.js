// Les deux directions en cours : B « Peint » amélioré, D essai plus réaliste. Mêmes modèles, matières calculées dans le shader (rien à télécharger).
// Les styles A et C de la maquette 1 sont dans l'historique git (commit « maquette 1 »).
import * as T from 'three';
export const STYLES = {
  B: { nom: 'Peint', sous: 'volumes doux, ombres et usure peintes', ciel: '#4f6a83', mil: '#c0a98a', relief: .45 },
  E: { nom: 'Héroïque', sous: 'proportions héroïques, textures peintes', ciel: '#1d4a66', mil: '#b7bd8e', relief: 1 },
  D: { nom: 'Réaliste', sous: 'matières vraies, couleurs sobres, lumière froide', ciel: '#39424c', mil: '#7f8488', relief: 1 }
};
const GENRE = { peau: 1, cuir: 2, tissu: 3, metal: 4, cheveux: 5, os: 6, maille: 7, bois: 8, lame: 4, meche: 9, cil: 10 };
const RUGO = { peau: .55, cuir: .58, tissu: .95, metal: .36, cheveux: .52, os: .68, maille: .42, bois: .62, oeil: .06, dent: .3, lame: .22, mat: .85, meche: .85, cil: .8 }, METAL = { metal: .85, maille: .75, lame: .95 };
const BRUIT = `
varying vec3 vR; varying vec3 vRn;
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec2 plan(vec3 p, vec3 n){ n=abs(n); return n.x>n.y&&n.x>n.z ? p.zy : n.y>n.z ? p.xz : p.xy; }
float anneaux(vec2 q, out float trou){ q/=vec2(.0078,.0066); float l=floor(q.y); q.x+=.5*mod(l,2.); vec2 c=fract(q)-.5; float a=abs(length(c*vec2(1.,.86))-.36); vec2 q2=q+vec2(.5,.5); vec2 c2=vec2(fract(q2.x),fract(q2.y))-.5; float b=abs(length(c2*vec2(1.,.86))-.36); float d=min(a,b); trou=smoothstep(.10,.20,d); return sqrt(max(0.,1.-d*d/.0225)); }
const mat3 TOUR=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);   // bruit tourné : sa trame carrée ne s'aligne plus sur la pièce
float relief(vec3 p, vec3 n, float fin){
#if GENRE==1
  return (.00010*vn(p*1500.)+.00016*vn(p*620.))*fin+.00015*vn(p*70.);
#elif GENRE==2
  vec3 q=TOUR*p; return (.00045*vn(q*640.)+.0008*sqrt(abs(vn(q*240.)+.5*vn(q.zxy*410.)-.75)))*fin*.75+.0016*vn(p*38.);
#elif GENRE==3
  vec2 q=plan(p,n)*2094.; return .00022*sin(q.x)*sin(q.y)*fin+.0018*vn(p*vec3(55.,22.,55.));
#elif GENRE==4
  return .0009*vn(p*48.)+.00012*vn(p*420.)*fin;
#elif GENRE==5
  return .00022*vn(p*vec3(1100.,300.,300.))*fin;
#elif GENRE==6
  return (.00035*vn(p*380.)-.0009*smoothstep(.62,.80,vn(p*150.)))*fin+.0014*vn(p*60.);
#elif GENRE==7
  float t; return .0016*anneaux(plan(p,n),t)*fin;
#elif GENRE==8
  return .0006*vn(p*vec3(300.,300.,34.))*fin+.0010*vn(p*30.);
#else
  return 0.;
#endif
}`;
function peinte(o) {   // style E : une seule matière par personnage ; couleurs, plis et usure sont déjà dans la texture
  const q = new T.MeshStandardMaterial({ map: o.map, roughnessMap: o.roughnessMap, metalnessMap: o.metalnessMap, bumpMap: o.roughnessMap, bumpScale: 2.2, roughness: 1, metalness: 1, envMapIntensity: .75, side: T.DoubleSide, shadowSide: T.BackSide });   // les mèches sont de simples rubans : visibles des deux côtés
  for (const t of [q.map, q.roughnessMap]) t.anisotropy = 8;
  // les mèches occupent la bande basse de la texture (heroique.py, BM) : elles ne se noircissent qu'à moitié entre elles
  const lum = T.ShaderChunk.lights_fragment_begin.replace(/\? (getShadow\([^;]*\)) : 1\.0;/g, '? mix( 1.0, $1, vMapUv.y > ' + (1 - .9825 * (o.userData.bande ?? .2)).toFixed(4) + ' ? .3 : 1. ) : 1.0;');
  q.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', lum).replace('#include <opaque_fragment>', `float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.); outgoingLight+=diffuseColor.rgb*vec3(1.,.72,.45)*pow(1.-nv,2.6)*1.1*smoothstep(-.3,.7,normal.y+.5*normal.x);   // liseré chaud
#include <opaque_fragment>`); };
  return q;
}
function matiere(n, style) {
  const S = STYLES[style], D = style === 'D', q = new T.MeshStandardMaterial({ vertexColors: true, roughness: RUGO[n] ?? .85, metalness: METAL[n] ?? 0, envMapIntensity: METAL[n] ? (D ? 1.35 : 1.25) : .8 });
  if (n === 'meche' || n === 'cil') { q.map = atlas(); q.side = T.DoubleSide; q.alphaTest = n === 'cil' ? .25 : .38; q.alphaToCoverage = true; q.envMapIntensity = .2; }
  q.defines = { ...q.defines, GENRE: GENRE[n] ?? 0, REEL: D ? 1 : 0 }; const K = { value: S.relief };
  q.onBeforeCompile = s => { s.uniforms.uK = K;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; varying vec3 vRn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position; vRn=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uK;' + BRUIT)
      .replace('#include <color_fragment>', `#include <color_fragment>
#if GENRE>=9
  { vec2 te=vMapUv*1024.; float mip=max(0.,.5*log2(max(dot(dFdx(te),dFdx(te)),dot(dFdy(te),dFdy(te))))); diffuseColor.rgb/=max(diffuseColor.a,.04); diffuseColor.a*=1.+mip*.28; }   // de loin les mèches ne s'éclaircissent pas
#endif
  float pas_=length(fwidth(vR)), fin_=smoothstep(.0022,.0005,pas_); float gr=vn(vR*23.), gr2=vn(vR*7.+3.);
  diffuseColor.rgb*=mix(1.,.78+.44*gr,uK*(GENRE==1?.22:.55));
#if GENRE==7
  float tr; anneaux(plan(vR,vRn),tr); diffuseColor.rgb*=mix(mix(.62,1.,.3),mix(1.,.16,tr),fin_);
#endif
#if GENRE==2
  diffuseColor.rgb*=mix(1.,.72+.5*abs(vn(TOUR*vR*240.)-.5)*2.,uK*.6*fin_);
#endif
#if GENRE==6
  diffuseColor.rgb*=1.-.35*uK*fin_*smoothstep(.62,.80,vn(vR*150.))-.30*uK*smoothstep(.45,.8,vn(vR*34.));
#endif
#if REEL==1
  float lu=dot(diffuseColor.rgb,vec3(.25,.65,.1)); diffuseColor.rgb=mix(vec3(lu),diffuseColor.rgb,GENRE==1?.95:GENRE>=9?.95:.72)*(GENRE==1?.80:.80);
  float boue=smoothstep(.62,.0,vR.y+.35*gr2)*smoothstep(.25,.7,vn(vR*18.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.085,.055),boue*.7);
#endif`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
#if GENRE==4
  float ray=smoothstep(.70,.86,vn(vR*vec3(700.,60.,240.)))*fin_; roughnessFactor=clamp(roughnessFactor+uK*(.30*gr-.10+.22*ray),.12,1.); diffuseColor.rgb*=1.-uK*.35*smoothstep(.5,.8,vn(vR*11.+5.));
#elif GENRE==1
  roughnessFactor+=.10*(gr-.5);
#elif GENRE==2
  roughnessFactor+=uK*.35*(gr-.5);
#endif`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
#if GENRE>=9
  normal=normalize(vNormal); vec3 nonPerturbedNormal2=normal;
#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#if GENRE>0 && GENRE<9
  { float h=relief(vR,vRn,fin_)*uK; vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec3 r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); normal=normalize(abs(det)*normal-g); }
#endif`)
      .replace('#include <opaque_fragment>', `float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.), li=pow(1.-nv,3.);
  outgoingLight+=diffuseColor.rgb*vec3(.55,.75,1.)*li*${D ? '.35' : '.8'}*smoothstep(-.2,.8,normal.y);
#if GENRE==9
  { vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition); vec2 ux=dFdx(vMapUv), uy=dFdy(vMapUv); vec3 tg=(py*ux.x-px*uy.x)*sign(ux.x*uy.y-ux.y*uy.x); tg=normalize(tg+1e-9); float br=texture2D(map,vMapUv).g;
    vec3 H=normalize(directionalLights[0].direction+normalize(vViewPosition)); vec3 t1=normalize(tg+normal*(.12+.35*(br-.7))), t2=normalize(tg-normal*(.18-.35*(br-.7))); float s1=sqrt(max(0.,1.-pow(dot(t1,H),2.))), s2=sqrt(max(0.,1.-pow(dot(t2,H),2.))); float jour=smoothstep(-.1,.6,dot(normal,directionalLights[0].direction));   // reflet étiré en anneau, propre aux cheveux
    outgoingLight+=jour*(vec3(1.,.93,.82)*pow(s1,140.)*.05+diffuseColor.rgb*pow(s2,28.)*.55)*br; }
#endif
#if GENRE==1
  outgoingLight+=diffuseColor.rgb*vec3(.55,.12,.05)*pow(1.-nv,1.6)*.35;   // le sang sous la peau
#endif
#include <opaque_fragment>`); };
  return q;
}
// Atlas de mèches, dessiné une fois : 4 colonnes (dense, moyenne, fine, touffe de poils), racine en bas ; l'alpha découpe les cheveux un à un
let mecheT; function atlas() { return mecheT ??= (() => { let g = 11; const a = () => (g = (g * 16807) % 2147483647) / 2147483647; const t = toile(1024, 1024, x => { x.lineCap = 'round';
  [[150, 96, .30, 2.6], [80, 90, .42, 2.3], [34, 78, .55, 2.0], [30, 104, .80, 1.7]].forEach(([n, l, pointe, ep], c) => { for (let i = 0; i < n; i++) { const u = (i + a()) / n * 2 - 1, X = c * 256 + 128, x0 = X + u * l * .92 + (a() - .5) * 10, fin = 1024 - 1010 * (1 - a() * pointe - .12 * u * u), x1 = X + u * l * (c === 3 ? .55 : .80) + (a() - .5) * 34, d = (a() - .5) * 26, k = 150 + a() * 105; x.save(); x.beginPath(); x.rect(c * 256 + 3, 0, 250, 1024); x.clip();
      x.strokeStyle = `rgb(${k},${k},${k})`; for (let j = 0, px = x0, py = 1024 - a() * a() * 190; j < 14; j++) { const v = (j + 1) / 14, qx = x0 + (x1 - x0) * v + d * Math.sin(v * 3.1), qy = Math.min(py, 1024 + (fin - 1024) * v); x.lineWidth = Math.max(.7, ep * 1.5 * (1 - v * .75)); x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); px = qx; py = qy; } x.restore(); } }); }); t.anisotropy = 8; return t; })(); }
export function habille(modele, style) {
  const M = {};
  modele.traverse(m => { if (!m.isSkinnedMesh) return; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; const n = m.material.name; m.material = M[n] ??= n === 'peinte' ? peinte(m.material) : n === 'lumiere' ? new T.MeshBasicMaterial({ vertexColors: true }) : matiere(n, style); m.material.name = n; if (GENRE[n] >= 9) m.castShadow = false; });   // les mèches se noirciraient entre elles
}
function toile(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
let solT = {};
function sol(style) { // terre battue, cailloux, touffes : une texture dessinée une fois
  return solT[style] ??= (() => { let g = 7; const a = () => (g = (g * 16807) % 2147483647) / 2147483647; const t = toile(1024, 1024, x => { const D = style === 'D', E = style === 'E'; x.fillStyle = E ? '#56692f' : D ? '#4d473d' : '#7a6c58'; x.fillRect(0, 0, 1024, 1024);
    const tache = (px, py, r, c) => { for (const [i, j] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]]) { const d = x.createRadialGradient(px + i, py + j, 0, px + i, py + j, r); d.addColorStop(0, c); d.addColorStop(1, c.slice(0, 7) + '00'); x.fillStyle = d; x.fillRect(px + i - r, py + j - r, 2 * r, 2 * r); } };
    for (let i = 0; i < 260; i++) tache(a() * 1024, a() * 1024, 30 + a() * 110, (E ? ['#3f5424', '#74803a', '#6a5b3c', '#4b6a34'] : D ? ['#3a362e', '#5d564a', '#474636', '#544a3b'] : ['#665a49', '#8f7f66', '#6f6d4c', '#86745b'])[i % 4] + '66');
    for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(${a() < .5 ? '20,16,12' : '205,190,165'},${.05 + a() * .13})`; x.fillRect(a() * 1024, a() * 1024, 1 + a() * 3, 1 + a() * 3); }
    if (E) for (let i = 0; i < 9000; i++) { const X = a() * 1024, Y = a() * 1024, l = 4 + a() * 9; x.strokeStyle = ['#7d9440', '#39501f', '#96a04c', '#4c6a2b'][i % 4] + '88'; x.lineWidth = 1 + a(); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (a() - .5) * 6, Y - l); x.stroke(); }
    if (E) for (let i = 0; i < 150; i++) { const X = a() * 1024, Y = a() * 1024; x.fillStyle = ['#e9dcc0', '#c98fd0', '#f0c85a'][i % 3]; for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(X + Math.cos(k * 1.57) * 2, Y + Math.sin(k * 1.57) * 2, 1.7, 1.7, 0, 0, 7); x.fill(); } }
    for (let i = 0; i < (E ? 70 : 240); i++) { const X = a() * 1024, Y = a() * 1024, r = 2 + a() * 8; x.fillStyle = 'rgba(15,12,10,.45)'; x.beginPath(); x.ellipse(X + 2, Y + 3, r, r * .75, a() * 3, 0, 7); x.fill(); const k = 95 + a() * 60 - (D ? 25 : 0); x.fillStyle = `rgb(${k},${k * .95},${k * .86})`; x.beginPath(); x.ellipse(X, Y, r, r * .72, a() * 3, 0, 7); x.fill(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; })();
}
// Style E : sous-bois de conte, peint une fois : brume dorée, montagnes, arbres géants
function foret() { let g = 3; const a = () => (g = (g * 16807) % 2147483647) / 2147483647; return toile(2048, 1024, x => { const H = 512, W = 2048; let d = x.createLinearGradient(0, 0, 0, H); [[0, '#173a5c'], [.45, '#2f7186'], [.78, '#8fbf9f'], [.93, '#f0d592'], [1, '#d9cf96']].forEach(([k, c]) => d.addColorStop(k, c)); x.fillStyle = d; x.fillRect(0, 0, W, H); x.fillStyle = '#b7bd8e'; x.fillRect(0, H, W, H);
  const halo = (X, Y, R, c) => { for (const o of [-W, 0, W]) { const q = x.createRadialGradient(X + o, Y, 0, X + o, Y, R); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); x.fillStyle = q; x.fillRect(X + o - R, Y - R, 2 * R, 2 * R); } };
  halo(1290, 400, 420, '#ffe9b0cc'); for (let i = 0; i < 26; i++) halo(a() * W, 120 + a() * 190, 60 + a() * 120, ['#f6e2c0', '#9fd0c8', '#c9a6c8'][i % 3] + '2c');
  [[.30, 92, '#7fae9f'], [.55, 62, '#659a8c'], [.8, 40, '#528577']].forEach(([p, h, c], k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= W; X += 4) { const u = X / W * 6.2832; x.lineTo(X, H - h * (.55 + .28 * Math.sin(u * (3 + k) + k * 2) + .22 * Math.abs(Math.sin(u * (7 + 2 * k) + 1)) + .07 * Math.sin(u * 31 + k))); } x.lineTo(W, H); x.fill(); const q = x.createLinearGradient(0, H - h * .5, 0, H); q.addColorStop(0, '#d9cf9600'); q.addColorStop(1, '#d9cf96aa'); x.fillStyle = q; x.fillRect(0, H - h * .5, W, h * .5); });
  for (let i = 0; i < 22; i++) { const pr = i / 21, X = (i * .618 % 1) * W, e = .5 + .9 * pr, c = ['#4d8378', '#3b6f69', '#2c5a5a', '#214a50'][Math.floor(pr * 3.99)], h = (150 + a() * 150) * e; for (const o of [-W, 0, W]) { x.fillStyle = c; x.beginPath(); x.moveTo(X + o - 15 * e, H); x.quadraticCurveTo(X + o - 4 * e, H - h * .35, X + o - 5 * e, H - h); x.lineTo(X + o + 5 * e, H - h); x.quadraticCurveTo(X + o + 5 * e, H - h * .35, X + o + 17 * e, H); x.fill(); } for (let k = 0; k < 34; k++) { const u = a() * 6.28, R = Math.sqrt(a()); const px = X + Math.cos(u) * R * 74 * e, py = H - h + Math.sin(u) * R * 46 * e, rr = (9 + a() * 17) * e; for (const o of [-W, 0, W]) { x.fillStyle = c; x.beginPath(); x.ellipse(px + o, py, rr, rr * .62, 0, 0, 7); x.fill(); } if (k % 3 === 0) halo(px + 4, py - rr * .3, rr, '#e8dc8e38'); } }
  for (let i = 0; i < 260; i++) { const X = a() * W, e = .4 + a(), c = ['#4f8472', '#3d7264', '#6f9a6c', '#2f6058'][i % 4]; for (let k = 0; k < 5; k++) { const px = X + (a() - .5) * 60 * e, py = H - 6 - a() * 34 * e, rr = (7 + a() * 13) * e; for (const o of [-W, 0, W]) { x.fillStyle = c; x.beginPath(); x.ellipse(px + o, py, rr, rr * .7, 0, 0, 7); x.fill(); } if (k < 2) halo(px + 3, py - rr * .3, rr, '#f0e09a40'); } }
  const petit = document.createElement('canvas'); petit.width = 340; petit.height = 170; petit.getContext('2d').drawImage(x.canvas, 0, 0, 340, 170); x.imageSmoothingQuality = 'high'; x.globalAlpha = .8; x.drawImage(petit, 0, 0, W, 1024); x.globalAlpha = 1;   // flou de profondeur
  for (let i = 0; i < 900; i++) { const X = a() * W, Y = 60 + a() * 440, l = 14 + a() * 40; x.strokeStyle = ['#fff3c8', '#123f4c', '#9fd6c0'][i % 3] + '14'; x.lineWidth = 3 + a() * 7; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (a() - .5) * 14, Y + l); x.stroke(); }   // coups de brosse
  x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const X = 900 + i * 95 + a() * 40, w = 16 + a() * 34, q = x.createLinearGradient(0, 60, 0, H); q.addColorStop(0, '#fff0b800'); q.addColorStop(.5, '#fff0b81c'); q.addColorStop(1, '#fff0b800'); x.fillStyle = q; x.beginPath(); x.moveTo(X + 130, 60); x.lineTo(X + 130 + w, 60); x.lineTo(X + w, H); x.lineTo(X - w, H); x.fill(); } x.globalCompositeOperation = 'source-over';
  const q = x.createLinearGradient(0, H - 46, 0, H); q.addColorStop(0, '#b7bd8e00'); q.addColorStop(1, '#b7bd8eff'); x.fillStyle = q; x.fillRect(0, H - 46, W, 47); x.fillStyle = '#b7bd8e'; x.fillRect(0, H - 3, W, H + 3); }); }
function herbe() { const P = [], C = [], N = []; let g = 5; const a = () => (g = (g * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 6; i++) { const u = i * 1.05 + a(), r = .02 + a() * .05, h = .07 + a() * .09, l = .008, x = Math.cos(u) * r, z = Math.sin(u) * r, dx = Math.sin(u) * l, dz = -Math.cos(u) * l; P.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + Math.cos(u) * h * .5, h, z + Math.sin(u) * h * .5); C.push(.10, .16, .04, .10, .16, .04, .42, .50, .12); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }
  const q = new T.BufferGeometry(); for (const [n, v] of [['position', P], ['color', C], ['normal', N]]) q.setAttribute(n, new T.Float32BufferAttribute(v, 3)); const n = 1500, m = new T.InstancedMesh(q, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide, envMapIntensity: .3 }), n), M = new T.Matrix4(), R = new T.Matrix4(); for (let i = 0; i < n; i++) { const r = .75 + 11 * a() ** 1.5, u = a() * 6.2832, k = (.6 + a() * 1.1) * Math.min(1, .35 + r * .2); M.makeRotationY(a() * 6.28).scale(new T.Vector3(k, k, k)).setPosition(Math.cos(u) * r, 0, Math.sin(u) * r); m.setMatrixAt(i, M); } m.receiveShadow = true; m.name = 'herbe'; return m; }
export function eclaire(scene, r, style) {
  const S = STYLES[style], D = style === 'D'; scene.background = new T.Color(S.mil);   // dôme : la couleur de l'horizon est celle de la brume, le sol s'y fond
  const ciel = new T.Mesh(new T.SphereGeometry(40, 24, 16), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, map: style === 'E' ? foret() : toile(8, 256, x => { const d = x.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, S.ciel); d.addColorStop(.405, S.ciel); d.addColorStop(.494, S.mil); d.addColorStop(1, S.mil); x.fillStyle = d; x.fillRect(0, 0, 8, 256); }) })); ciel.renderOrder = -1; scene.add(ciel);
  const p = new T.PMREMGenerator(r); scene.environment = p.fromScene(new T.RoomEnvironment(), .03).texture; scene.environmentIntensity = D ? .42 : .5; r.toneMapping = D ? T.ACESFilmicToneMapping : T.NeutralToneMapping; r.toneMappingExposure = D ? 1.02 : 1;
  scene.fog = new T.Fog(S.mil, 9, 23);
  const h = new T.HemisphereLight(D ? '#aebdca' : '#b4dcee', D ? '#4a4034' : '#6b6a3c', D ? .75 : .8), s = new T.DirectionalLight(D ? '#fff0d8' : '#ffe0b0', D ? 2.7 : 3), b = new T.DirectionalLight(D ? '#9fc0e6' : '#86a0ff', D ? 2.2 : 3);
  s.position.set(-2.4, 4.0, 3.2); b.position.set(2.5, 2.6, -3); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -2, right: 2, top: 2.2, bottom: -1.6, near: .5, far: 12 }); s.shadow.bias = -.0004; s.shadow.normalBias = .008; s.shadow.radius = 3; scene.add(h, s, s.target, b);
  const t = sol(style).clone(); t.repeat.set(11, 11); t.needsUpdate = true; const g = new T.Mesh(new T.CircleGeometry(30, 48), new T.MeshStandardMaterial({ map: t, roughness: 1 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; g.name = 'sol'; scene.add(g); if (style === 'E') scene.add(herbe()); return { soleil: s };
}
