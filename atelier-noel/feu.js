/* Le feu de la cheminée : les bûches du bundle, la flamme de sa torche en plusieurs tailles, des braises et des étincelles.
   Tout vit dans un groupe posé dans l'âtre : (0, 0, 0) = le milieu du foyer, au niveau du sol de pierre. */
'use strict';
const FEU = { flammes: [[.01, .12, -.02, 2.0, 0], [-.17, .1, -.04, 1.5, 1], [.19, .1, -.03, 1.6, 2], [-.33, .03, 0, 1.0, 3], [.35, .03, -.02, .95, 4], [-.09, .06, .15, 1.0, 5], [.12, .05, .16, .85, 6]], etincelles: 16, braises: 22, t: { value: 0 }, geo: null, mat: null };
function flammeGeo() {
  if (FEU.geo) return FEU.geo;
  /* la flamme de la torche, ramenée à 1 de haut, à facettes ; le cœur est la même en plus petit, plus clair, tourné vers la pièce */
  const s = modele('k:flamme').clone().toNonIndexed(); s.computeBoundingBox(); const b = s.boundingBox, h = b.max.y - b.min.y; s.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2).scale(1.02 / h, 1 / h, 1.02 / h); s.computeVertexNormals();
  const P = [], C = [], c = new THREE.Color(), a = s.attributes.position, n = s.attributes.normal;
  const lot = (k, dy, dz, bas, milieu, haut) => { for (let i = 0; i < a.count; i++) { const f = i - i % 3, y = (a.getY(f) + a.getY(f + 1) + a.getY(f + 2)) / 3; P.push(a.getX(i) * k, a.getY(i) * k * .95 + dy, a.getZ(i) * k + dz);
    c.set(y < .4 ? bas : y < .68 ? milieu : haut); c.offsetHSL(0, 0, n.getX(i) * .035 + n.getY(i) * .02).convertSRGBToLinear(); C.push(c.r, c.g, c.b); } };
  lot(1, 0, 0, '#ff9a24', '#ff7d1a', '#f2561a'); lot(.62, .03, .17, '#fff0a8', '#ffd84f', '#ffb52e');
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); FEU.geo = g;
  const m = FEU.mat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  /* chaque flamme danse à son rythme : elle s'étire, et sa pointe ondule plus que son pied */
  m.onBeforeCompile = sh => { sh.uniforms.uT = FEU.t; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float ph = instanceMatrix[3].x * 23. + instanceMatrix[3].z * 31., hy = position.y;
    transformed.y *= .92 + .13 * sin(uT * 7.3 + ph) + .07 * sin(uT * 12.7 + ph * 1.7);
    transformed.x += hy * hy * (.15 * sin(uT * 5.1 + ph - hy * 3.) + .05 * sin(uT * 11. + ph));
    transformed.z += hy * hy * .08 * sin(uT * 4.3 + ph * 1.3 - hy * 2.5);
    transformed.xz *= 1. + .06 * sin(uT * 6.1 + ph);`); };
  return g;
}
function foyer(D, x, y, z, { scene, pousser }) {
  const g = new THREE.Group(), o = new THREE.Object3D(), pose = (m, i, X, Y, Z, s, ry = 0) => { o.position.set(X, Y, Z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }, has = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
  g.position.set(x, y, z); scene.add(g); D.extra.push(g); D.foyer = g;
  // trois bûches : deux en travers, une dessus
  for (const [n, X, Y, Z, s, ry, rz] of [['Wood_Log_B', -.05, .08, .1, .42, Math.PI / 2 + .12, 0], ['Wood_Log_B', .06, .08, -.12, .42, Math.PI / 2 - .15, 0], ['Wood_Log_A', .02, .2, 0, .36, Math.PI / 2 + .55, 0]]) pousser([modele('k:' + n).clone().scale(s, s, s), null, x + X, y + Y, z + Z, 0, ry, rz]);
  const fl = new THREE.InstancedMesh(flammeGeo(), FEU.mat, FEU.flammes.length); FEU.flammes.forEach(([X, Y, Z, s, r], i) => pose(fl, i, X, Y, Z, s * .35, Math.sin(r * 2.1) * .35)); fl.frustumCulled = false; g.add(fl);
  // lit de braises qui rougeoient
  const br = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), FEU.braises), c = new THREE.Color(), froid = new THREE.Color('#5a1a10').convertSRGBToLinear(), chaud = new THREE.Color('#ff7a1e').convertSRGBToLinear();
  for (let i = 0; i < FEU.braises; i++) { pose(br, i, (has(i) - .5) * 1.0, .02, (has(i + 50) - .5) * .36 + .02, .022 + .022 * has(i + 90), has(i) * 6); br.setColorAt(i, froid); } g.add(br);
  const et = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc45a').convertSRGBToLinear(), toneMapped: false }), FEU.etincelles); et.frustumCulled = false; g.add(et);
  D.anim.push(t => {
    if (!g.visible) return; FEU.t.value = t;
    for (let i = 0; i < FEU.braises; i++) br.setColorAt(i, c.copy(froid).lerp(chaud, .5 + .5 * Math.sin(t * (1.1 + has(i + 7)) + i * 2.4))); br.instanceColor.needsUpdate = true;
    for (let i = 0; i < FEU.etincelles; i++) { const v = t * (.32 + .25 * has(i)) + has(i + 20), k = v % 1, tour = Math.floor(v), d = has(i + tour * 17); pose(et, i, (d - .5) * .7 + .07 * Math.sin(t * 3 + i * 2), .3 + k * .75, .1 + .12 * has(i + 31) + k * .1, d > .55 ? 0 : .012 * (1 - k), t * 3 + i); } et.instanceMatrix.needsUpdate = true;
  });
}
