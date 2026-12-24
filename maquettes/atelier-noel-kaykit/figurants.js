/* Personnages du bundle KayKit : figurant(nom, geste, echelle) rend { g, maj(dt), jouer(geste) } ; pieds à 0, regarde vers +z. Même squelette que les lutins du jeu. */
'use strict';
const figurant = (() => {
  const R = PERSOS.kay, clips = {}, geos = {}; let mat;
  const tc = new THREE.Color();
  function geometrie(cle, regle) {
    const p = R.pieces[cle], q = new Uint16Array(octets(p.p)), n = new Int8Array(octets(p.n)), c = new Uint8Array(octets(p.c)), w8 = new Uint8Array(octets(p.jw)), nb = q.length / 3, P = new Float32Array(nb * 3), N = new Float32Array(nb * 3), C = new Float32Array(nb * 3), W = new Float32Array(nb * 4), h = {};
    for (let i = 0; i < nb; i++) { for (let j = 0; j < 3; j++) { P[i * 3 + j] = p.mn[j] + q[i * 3 + j] / 65535 * (p.mx[j] - p.mn[j]); N[i * 3 + j] = n[i * 3 + j] / 127; } tc.setRGB(c[i * 3] / 255, c[i * 3 + 1] / 255, c[i * 3 + 2] / 255); if (regle) { tc.getHSL(h); regle(h, tc); } tc.convertSRGBToLinear().toArray(C, i * 3); const s = w8[i * 4] + w8[i * 4 + 1] + w8[i * 4 + 2] + w8[i * 4 + 3] || 1; for (let j = 0; j < 4; j++) W[i * 4 + j] = w8[i * 4 + j] / s; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint8Array(octets(p.ji)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(octets(p.i)), 1)); return g;
  }
  const clip = n => { if (clips[n]) return clips[n]; const c = R.clips.find(o => o.n === n); return clips[n] = new THREE.AnimationClip(n, c.d, c.t.map(([n, t, v]) => { const T = Float32Array.from(new Uint16Array(octets(t)), x => x / 1000), W = Float32Array.from(new Int16Array(octets(v)), x => x / 10000); return /quaternion$/.test(n) ? new THREE.QuaternionKeyframeTrack(n, T, W) : new THREE.VectorKeyframeTrack(n, T, W); })); };
  /* le vieux sage du pack en père Noël : habit et bonnet de lutin passés au rouge, barbe blanche, sans son sac à dos */
  const rouge = (h, c) => { if (h.h > .28 && h.h < .75 && h.s > .12) c.setHSL(.005, .7, Math.min(.5, h.l * 1.25)); }, tete = (h, c) => { if (h.h > .28 && h.h < .75 || h.s < .16) c.setHSL(.1, .1, Math.min(.96, h.l * 1.1 + .1)); };
  const COMPOSES = { PereNoel: Object.keys(R.pieces).flatMap(k => /^Lorekeeper.*(Body|Arm|Leg)/.test(k) || k === 'Helper_B/Helper_B_Hat' ? [[k, rouge]] : /^Lorekeeper.*(Head|Glasses)/.test(k) ? [[k, /Head/.test(k) && tete]] : []),
    Animatronic_Normal: Object.keys(R.pieces).filter(k => /^Animatronic/.test(k)).map(k => [k, /Body/.test(k) && ((h, c) => { if (h.h < .55 || h.h > .85) c.set('#a58fd8'); })]) };   // l'ourson : son dessin de tee-shirt ne tient pas dans des couleurs de sommets
  return (nom, geste = 'Idle_A', ech = .5) => {
    mat = mat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, skinning: true }); 
    const os = R.os.map(o => { const b = new THREE.Bone(); b.name = o.n; b.position.fromArray(o.t); b.quaternion.fromArray(o.q); b.scale.fromArray(o.s); return b; }), g = new THREE.Group(); R.os.forEach((o, i) => { if (o.p >= 0) os[o.p].add(os[i]); }); g.add(os[0]); g.updateMatrixWorld(true); const repos = os.map(b => new THREE.Matrix4().copy(b.matrixWorld).invert());
    for (const [k, regle] of COMPOSES[nom] || Object.keys(R.pieces).filter(k => k.startsWith(nom + '/')).map(k => [k])) { const p = R.pieces[k], m = new THREE.SkinnedMesh(geos[nom + k] = geos[nom + k] || geometrie(k, regle), mat); m.bind(new THREE.Skeleton(os, os.map((b, i) => p.inv[i] ? new THREE.Matrix4().fromArray(p.inv[i]) : repos[i])), new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; g.add(m); }
    g.scale.setScalar(ech); const mx = new THREE.AnimationMixer(g); let a; const jouer = n => { const b = mx.clipAction(clip(n)); if (b === a) return; b.reset().play(); if (a) a.crossFadeTo(b, .2, false); a = b; }; jouer(geste); mx.update(Math.random() * 2);
    return { g, jouer, maj: dt => mx.update(dt) };
  };
})();
