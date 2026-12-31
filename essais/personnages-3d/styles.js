// Les trois directions de la maquette : mêmes personnages, même squelette, trois façons de les peindre.
import * as T from 'three';
export const STYLES = {
  A: { nom: 'Facettes', maille: 'facettes', sous: 'low poly, couleurs franches', ciel: '#bcd7e6', bas: '#e9dcc4', sol: '#a9b98a', sol2: '#8fa374' },
  B: { nom: 'Peint', maille: 'lisse', sous: 'volumes doux, ombres et usure peintes', ciel: '#56718a', bas: '#d9b58c', sol: '#7d7466', sol2: '#655d52' },
  C: { nom: 'Encre', maille: 'lisse', sous: 'dessin animé, contours et aplats', ciel: '#f3e6cb', bas: '#f7efdf', sol: '#d9c39a', sol2: '#c7ae82' }
};
const rampe = (() => { const t = new T.DataTexture(new Uint8Array([105, 105, 105, 255, 178, 178, 178, 255, 255, 255, 255, 255, 255, 255, 255, 255]), 4, 1); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
export function habille(modele, style) {
  const ajout = [];
  modele.traverse(m => {
    if (!m.isSkinnedMesh) return; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = style !== 'C';
    const n = m.material.name, lum = n === 'lumiere', g = m.geometry; let q;
    if (lum) q = new T.MeshBasicMaterial({ vertexColors: true });
    else if (style === 'A') q = new T.MeshStandardMaterial({ vertexColors: true, roughness: n === 'metal' ? .5 : .9, metalness: n === 'metal' ? .35 : 0, envMapIntensity: .7 });
    else if (style === 'B') { q = new T.MeshStandardMaterial({ vertexColors: true, roughness: { metal: .38, oeil: .12, cuir: .6, peau: .6 }[n] ?? .85, metalness: n === 'metal' ? .75 : 0, envMapIntensity: n === 'metal' ? 1.25 : .75 }); lisere(q); }
    else { g.setAttribute('color', g.getAttribute('color_1')); q = new T.MeshToonMaterial({ vertexColors: true, gradientMap: rampe });
      if (n !== 'oeil') ajout.push([m, contour()]); }
    q.name = n; m.material = q;
  });
  for (const [m, q] of ajout) { const c = new T.SkinnedMesh(m.geometry, q); c.frustumCulled = false; c.bind(m.skeleton, m.bindMatrix); m.parent.add(c); }
}
function lisere(q) { q.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float li = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.); outgoingLight += diffuseColor.rgb * vec3(.55,.75,1.) * li * .9 * smoothstep(-.2,.8,normal.y);\n#include <opaque_fragment>'); }; }
function contour() {
  const q = new T.MeshBasicMaterial({ color: '#2a1a1c', side: T.BackSide });
  q.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\n vec3 nn = normal; mat4 sk = skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW; nn = normalize((bindMatrixInverse*sk*bindMatrix*vec4(nn,0.)).xyz); transformed += nn * .0036;'); }; return q;
}
export function eclaire(scene, r, style) {
  const S = STYLES[style], c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), d = x.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, S.ciel); d.addColorStop(.75, S.bas); x.fillStyle = d; x.fillRect(0, 0, 4, 256);
  const f = new T.CanvasTexture(c); f.colorSpace = T.SRGBColorSpace; scene.background = f;
  if (style !== 'C') { const p = new T.PMREMGenerator(r); scene.environment = p.fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = style === 'B' ? .55 : .5; }
  const h = new T.HemisphereLight(style === 'B' ? '#bcd3ee' : '#ffffff', style === 'B' ? '#6b5442' : '#c9b79a', style === 'C' ? 1.5 : style === 'B' ? .7 : 1.1), s = new T.DirectionalLight(style === 'B' ? '#ffdcae' : '#fff4e0', style === 'C' ? 2.3 : style === 'B' ? 3 : 2.4);
  s.position.set(-2.2, 4.2, 3.4); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: .5, far: 12 }); s.shadow.bias = -.0006; s.shadow.normalBias = .012; s.shadow.radius = 4; scene.add(h, s, s.target);
  if (style === 'B') { const b = new T.DirectionalLight('#7fb4ff', 1.5); b.position.set(2.5, 2.5, -3); scene.add(b); }
  const g = new T.Mesh(new T.CylinderGeometry(1.9, 2.0, .16, style === 'A' ? 14 : 64), new T[style === 'C' ? 'MeshToonMaterial' : 'MeshStandardMaterial']({ color: S.sol, ...(style === 'C' ? { gradientMap: rampe } : { roughness: 1, flatShading: style === 'A' }) })); g.position.y = -.08; g.receiveShadow = true; scene.add(g); return { soleil: s, socle: g };
}
