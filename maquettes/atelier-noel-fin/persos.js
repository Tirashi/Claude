/* Personnages de la maquette : trois façons (KayKit costumés, Mini Characters costumés, faits à la main), même usage.
   Persos.faire(facon, role) rend { g, jouer(nom, opts), maj(dt), main } ; g : pieds à 0, regarde vers +z, hauteur en mètres. */
'use strict';
const Persos = (() => {
  const COUL = ['#c93a2b', '#2f8f5b', '#2f7fd0', '#e0a21f'], CREME = '#fff4e2', CUIR = '#5a3521', OR = '#f0b233', CHEV = ['#7a4524', '#d98a3a', '#3b2a22', '#e6c07a'], PEAU = ['#f3c49c', '#c98a5c', '#f3c49c', '#8d5a3b'];
  const FACONS = { kay: 'KayKit costumés', mini: 'Kenney costumés', main: 'Faits à la main' };
  let mat, matR; const mats = () => { if (!mat) { mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, skinning: true }); matR = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72 }); } };
  const T = { a: new THREE.Color(), b: new THREE.Color(), h: {} };
  /* couleur c d'origine -> nuance de la couleur voulue, en gardant le clair-obscur peint dans la texture */
  const teinte = (hex, l, ref) => { const o = {}; T.b.set(hex).getHSL(o); return T.b.setHSL(o.h, o.s, Math.min(.97, Math.max(.03, o.l * (.45 + .55 * l / ref)))); };
  function geometrie(p, regle, coupe) {   // coupe : hauteur au-dessus de laquelle les cheveux sont aplatis sous le bonnet
    const q = new Uint16Array(octets(p.p)), n = new Int8Array(octets(p.n)), c = new Uint8Array(octets(p.c)), nb = q.length / 3, P = new Float32Array(nb * 3), N = new Float32Array(nb * 3), C = new Float32Array(nb * 3);
    for (let i = 0; i < nb; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = p.mn[k] + q[i * 3 + k] / 65535 * (p.mx[k] - p.mn[k]); N[i * 3 + k] = n[i * 3 + k] / 127; }
      T.a.setRGB(c[i * 3] / 255, c[i * 3 + 1] / 255, c[i * 3 + 2] / 255); const o = T.a.getHSL({}); (regle && regle(o.h, o.s, o.l, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) || T.a).clone().convertSRGBToLinear().toArray(C, i * 3); }
    if (coupe) for (let i = 0; i < nb; i++) { const y = P[i * 3 + 1]; if (y > coupe) { P[i * 3 + 1] = coupe + (y - coupe) * .15; P[i * 3] *= .85; P[i * 3 + 2] *= .85; } }
    const g = new THREE.BufferGeometry(), w = new Float32Array(new Uint8Array(octets(p.jw))); for (let i = 0; i < nb; i++) { const s = w[i * 4] + w[i * 4 + 1] + w[i * 4 + 2] + w[i * 4 + 3] || 1; for (let k = 0; k < 4; k++) w[i * 4 + k] /= s; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint8Array(octets(p.ji)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(octets(p.i)), 1)); return g;
  }
  const clips = {};
  const animations = f => clips[f] = clips[f] || Object.fromEntries(PERSOS[f].clips.map(c => [c.n, new THREE.AnimationClip(c.n, c.d, c.t.map(([n, t, v]) => /quaternion$/.test(n) ? new THREE.QuaternionKeyframeTrack(n, t, v) : new THREE.VectorKeyframeTrack(n, t, v)))]));
  /* bonnet : cône souple qui retombe, bord de fourrure, pompon */
  function bonnet(r, h, coul, pli = .5) {
    const cone = new THREE.CylinderGeometry(r * .1, r, h, 18, 9), a = cone.attributes.position; for (let i = 0; i < a.count; i++) { const t = a.getY(i) / h + .5, b = t * t; a.setX(i, a.getX(i) + pli * b * h * .55); a.setY(i, (t - pli * b * b * .45) * h); a.setZ(i, a.getZ(i) - pli * b * h * .3); } cone.computeVertexNormals();
    const bord = new THREE.TorusGeometry(r * .99, r * .15, 10, 24); bord.rotateX(Math.PI / 2); bord.scale(1, 1.15, 1); return [[cone, coul], [bord, CREME, 0, .02, 0], [sph(r * .24), CREME, pli * h * .55, (1 - pli * .45) * h, -pli * h * .3]];
  }
  const oreille = (l, s, coul) => { const g = new THREE.ConeGeometry(l * .36, l, 10); g.scale(1, 1, .45); g.translate(0, l * .4, 0); g.rotateZ(-s * 1.1); return [g, coul]; };

  function squelette(f, rendu) {
    const R = PERSOS[f], os = R.os.map(o => { const b = new THREE.Bone(); b.name = o.n; b.position.fromArray(o.t); b.quaternion.fromArray(o.q); b.scale.fromArray(o.s); return b; }); R.os.forEach((o, i) => { if (o.p >= 0) os[o.p].add(os[i]); });
    os.forEach((b, i) => { b.id0 = i; }); const g = new THREE.Group(); g.add(os[0]); g.updateMatrixWorld(true); const iTete = R.os.findIndex(o => o.n === 'head');
    const met = (nom, regle, coupe) => { const p = R.pieces[nom], inv = os.map((b, i) => p.inv[i] ? new THREE.Matrix4().fromArray(p.inv[i]) : new THREE.Matrix4().copy(b.matrixWorld).invert()), m = new THREE.SkinnedMesh(geometrie(p, regle, coupe), mat); m.bind(new THREE.Skeleton(os, inv), new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = true; g.add(m); return p; };
    const sur = (p, pieces, ou = 'head') => { const i = R.os.findIndex(o => o.n === ou), m = new THREE.Mesh(fusion(pieces), matR); m.applyMatrix4(p.inv[i] ? new THREE.Matrix4().fromArray(p.inv[i]) : new THREE.Matrix4().copy(os[i].matrixWorld).invert()); m.castShadow = true; os[i].add(m); return m; };
    return { g, os, met, sur, iTete, osDe: n => os[R.os.findIndex(o => o.n === n)] };
  }
  function anime(f, S, table, vit = {}) {
    const mx = new THREE.AnimationMixer(S.g), A = animations(f), act = {}; let cours = null;
    return { mx, jouer(nom, { une = false, fondu = .2 } = {}) { const c = A[table[nom] || table.repos], a = act[nom] = act[nom] || mx.clipAction(c); a.timeScale = vit[nom] || 1; if (cours === a && !une) return; if (une) { a.reset(); a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } a.enabled = true; a.setEffectiveWeight(1); a.play(); if (cours && cours !== a) { if (!une) a.reset().play(); cours.crossFadeTo(a, fondu, false); } cours = a; } };
  }

  function kay(role) {
    const S = squelette('kay'), noel = role === 'noel', n = noel ? 0 : role % 4, tunique = COUL[n];
    const corps = (h, s, l) => h > .55 && h < .85 && s > .12 && l < .62 ? teinte(tunique, l, .4) : h > .45 && h < .56 && s > .2 ? teinte(noel ? '#2a2320' : CUIR, l, .5) : h < .13 && s > .3 && l < .68 ? teinte(noel ? '#2a2320' : CUIR, l, .5) : h < .13 && s > .3 ? null : s < .3 || l > .6 ? teinte(CREME, l, .72) : null;
    const jambes = (h, s, l) => h < .13 && s > .2 ? teinte(noel ? '#231d1b' : CUIR, l, .5) : h > .5 ? teinte(noel ? tunique : n === 1 ? '#7a2a22' : '#2c5a45', l, .35) : null;
    for (const p of ['Body', 'ArmLeft', 'ArmRight']) S.met('Mage_' + p, corps); for (const p of ['LegLeft', 'LegRight']) S.met('Mage_' + p, jambes);
    if (noel) {
      const p = S.met('Barbarian_Head', (h, s, l, x, y, z) => s < .3 && l > .16 ? teinte('#ffffff', l, .55) : null, 2);
      S.sur(p, [...bonnet(.56, .95, COUL[0], .75).map(([g, c, x = 0, y = 0, z = 0]) => [g, c, x, y + 1.98, z]), [oval(.38, 1.12, 1, .68), '#ffffff', 0, 1.18, .32], [oval(.27, 1, 1.25, .7), '#ffffff', 0, .98, .38], [oval(.15, 1.3, .55, .6), '#ffffff', -.13, 1.47, .5, 0, 0, .25], [oval(.15, 1.3, .55, .6), '#ffffff', .13, 1.47, .5, 0, 0, -.25], [sph(.075), '#e58f74', 0, 1.6, .54]]);
      S.g.children[0].scale.set(1.13, 1, 1.2);
    } else {
      const quoi = ['Knight', 'Mage', 'Ranger', 'Rogue_Hooded'][n], nom = quoi + '_Head';
      const p = S.met(nom, (h, s, l) => quoi === 'Rogue_Hooded' && h > .3 && h < .5 ? teinte(tunique, l, .35) : quoi === 'Mage' && l < .3 && h > .7 ? teinte(CHEV[1], l, .13) : null, quoi === 'Rogue_Hooded' ? 0 : 1.98);
      S.sur(p, [...(quoi === 'Rogue_Hooded' ? [] : bonnet(.56, 1.0, tunique, .5 + n * .12)).map(([g, c, x = 0, y = 0, z = 0]) => [g, c, x, y + 1.95, z]), ...(quoi === 'Rogue_Hooded' ? bonnet(.3, .8, tunique, .8).map(([g, c, x = 0, y = 0, z = 0]) => [g, c, x, y + 2.05, z]) : []), ...[-1, 1].map(s => { const [g, c] = oreille(.42, s, '#f2b78e'); return [g, c, s * .5, 1.6, 0]; })]);
    }
    const a = anime('kay', S, { repos: 'Idle_A', marche: 'Walking_A', course: 'Running_A', joie: 'Cheering', lance: 'Melee_1H_Attack_Chop' }, { lance: 1.5 }), g = new THREE.Group(); S.g.scale.setScalar(.5); g.add(S.g); return { g, jouer: a.jouer, maj: dt => a.mx.update(dt), main: S.osDe('handslotr'), k: .5 };
  }
  function mini(role) {
    const S = squelette('mini'), noel = role === 'noel', n = noel ? 0 : role % 4, c = COUL[n], qui = noel ? 'male-b' : ['male-e', 'female-b', 'male-a', 'female-a'][n];
    const p0 = S.met('male-b_corps', (h, s, l, x, y) => y > .15 ? (Math.abs(x) > .3 ? teinte(noel ? CREME : PEAU[n], l, .75) : teinte(c, l, .6)) : y > .075 ? teinte(noel ? c : n === 1 ? '#7a2a22' : '#2c5a45', l, .6) : teinte(noel ? '#231d1b' : CUIR, l, .6));
    S.sur(p0, [[cyl(.118, .124, .035, 16).scale(1, 1, .86), noel ? '#2a2320' : CUIR, 0, .2, -.028], [bte(.05, .045, .02), OR, 0, .2, .082], [cyl(.128, .135, .03, 16).scale(1, 1, .86), CREME, 0, .165, -.028]], 'torso');
    const p = S.met(qui + '_tete', (h, s, l) => noel && h < .12 && s > .35 && l < .6 ? teinte('#ffffff', l, .55) : null, .585);
    S.sur(p, [...bonnet(.235, .36, c, noel ? .75 : .5 + n * .1).map(([g, k, x = 0, y = 0, z = 0]) => [g, k, x, y + .59, z - .005]), ...(noel ? [[oval(.15, 1.1, .9, .6), '#ffffff', 0, .39, .12], [sph(.03), '#e58f74', 0, .5, .185]] : [-1, 1].map(s => { const [g, k] = oreille(.17, s, '#ffcf9e'); return [g, k, s * .215, .5, 0]; }))]);
    if (noel) S.g.children[0].scale.set(1.12, 1, 1.15);
    const a = anime('mini', S, { repos: 'idle', marche: 'walk', course: 'sprint', joie: 'emote-yes', lance: 'interact-right' }), g = new THREE.Group(); S.g.scale.setScalar(1.55); g.add(S.g); return { g, jouer: a.jouer, maj: dt => a.mx.update(dt), main: S.osDe('arm-right'), k: 1.55 };
  }
  /* les miens : le lutin du jeu (reseau.js) et un père Noël dans le même style, animés par petits sauts */
  function amain(role) {
    const noel = role === 'noel', n = noel ? 0 : role % 4, c = COUL[n], peau = '#f0c096', b = CREME, s = '#4a2c1c', j = noel ? c : n ? '#2b4a3c' : '#7a1d14', G = noel ? 1.28 : 1;
    const corps = [[cyl(.13 * G, .2 * G, .36), c, 0, .36], [cyl(.205 * G, .21 * G, .05), b, 0, .19], [cyl(.172 * G, .178 * G, .04), noel ? '#1d1817' : s, 0, .32], [bte(.07, .055, .03), OR, 0, .32, -.172 * G], [sph(.14), peau, 0, .64], [sph(.03), noel ? '#e58f74' : peau, 0, .635, -.14], [sph(.018, 8, 6), '#241a1a', -.05, .67, -.126], [sph(.018, 8, 6), '#241a1a', .05, .67, -.126], [cyl(.15, .15, .05), b, 0, .74], [new THREE.ConeGeometry(.14, .3, 18), c, 0, .9], [sph(.045), b, 0, 1.05],
      [sph(.035), peau, -.145, .65], [sph(.035), peau, .145, .65], [cyl(.045 * G, .045 * G, .2, 10), j, -.075 * G, .1], [cyl(.045 * G, .045 * G, .2, 10), j, .075 * G, .1], [bte(.08 * G, .06, .17), noel ? '#1d1817' : s, -.075 * G, .03, -.03], [bte(.08 * G, .06, .17), noel ? '#1d1817' : s, .075 * G, .03, -.03], ...(noel ? [[oval(.12, 1.1, 1.15, .7), '#ffffff', 0, .54, -.1], [oval(.05, 1.5, .6, .8), '#ffffff', -.045, .605, -.145], [oval(.05, 1.5, .6, .8), '#ffffff', .045, .605, -.145]] : [])];
    const bras = k => fusion([[cyl(.035 * G, .045 * G, .26, 10), c, 0, -.12], [sph(.044 * G), b, 0, -.26]]);
    const g = new THREE.Group(), q = new THREE.Group(), m = new THREE.Mesh(fusion(corps), matR), B = [-1, 1].map(k => { const o = new THREE.Mesh(bras(k), matR); o.position.set(k * .14 * G, .52, 0); o.castShadow = true; q.add(o); return o; }), main = new THREE.Group(); main.position.y = -.27; B[0].add(main); m.castShadow = true; q.add(m); q.rotation.y = Math.PI; q.scale.setScalar(1.08); g.add(q); let e = 'repos', t = Math.random() * 6, u = 0;
    return { g, main, k: 1.08, jouer(nom, o = {}) { e = nom; if (o.une) u = .6; }, maj(dt) { t += dt; u -= dt; const v = e === 'course' ? 13 : e === 'marche' ? 8 : 0, saut = e === 'joie' ? 7 : 0; q.position.y = v ? Math.abs(Math.sin(t * v)) * .05 : saut ? Math.abs(Math.sin(t * saut)) * .14 : Math.sin(t * 2) * .006; q.rotation.z = v ? Math.sin(t * v) * .06 : 0; B.forEach((o, i) => { const k = i ? 1 : -1; o.rotation.set(e === 'lance' && u > 0 && !i ? 2.8 * Math.sin(u / .6 * Math.PI) : v ? Math.sin(t * v) * .7 * k : 0, 0, e === 'joie' ? k * (2.5 + Math.sin(t * 9) * .3) : k * .35); }); } };
  }
  const H = { lutin: 1, noel: 1.42 };   // taille relative ; à l'échelle 1, un lutin fait un peu plus d'un mètre
  function faire(facon, role) { mats(); const p = { kay, mini, main: amain }[facon](role), g = new THREE.Group(); p.g.scale.setScalar(role === 'noel' ? H.noel : H.lutin); g.add(p.g); p.jouer('repos'); p.maj(Math.random()); return { ...p, g, role }; }
  return { faire, FACONS, COUL };
})();
