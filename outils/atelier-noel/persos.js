// Extrait les personnages de la maquette « la fin » de L'atelier en pagaille : pièces, squelette et animations, couleurs lues dans la texture.
// node outils/atelier-noel/persos.js <dossier du kit Mini Characters de Kenney> <sortie.js>
// avec « - » à la place du dossier et le dossier Rig_Medium du pack KayKit Character Animations en 3e : les lutins du jeu (atelier-noel/lourd/lutins.js)
// (les personnages KayKit viennent de bannieres/personnages.js : Kay Lousberg, CC0)
// Sortie : window.PERSOS = { kay: {os, pieces, clips}, mini: {…} }. Lecture : atelier-noel/lutin.js, maquettes/atelier-noel-fin/persos.js.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [kit, sortie, ani] = process.argv.slice(2), racine = path.join(__dirname, '../..');
const page = `<script src="/lib/three.min.js"></script><script src="/lib/GLTFLoader.js"></script><script src="/bannieres/personnages.js"></script><script>
const L = new THREE.GLTFLoader(), b64 = t => { const u = new Uint8Array(t.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const lire = b => new Promise((o, k) => L.parse(b, '', o, k)), charger = u => new Promise((o, k) => L.load(u, o, 0, k)), r4 = v => Math.round(v * 1e4) / 1e4;
function squelette(sc) { const os = []; sc.updateMatrixWorld(true); const va = (n, p) => { if (n.isMesh) return; const i = os.push({ n: n.name, p, t: n.position.toArray().map(r4), q: n.quaternion.toArray().map(r4), s: n.scale.toArray().map(r4) }) - 1; n.children.forEach(c => va(c, i)); }; va(sc, -1); return os; }
function piece(m, os) {
  const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, J = g.attributes.skinIndex, W = g.attributes.skinWeight, n = P.count, t = m.material.map, im = t && t.image; let D = null, w, h;
  if (im) { const c = document.createElement('canvas'); w = c.width = im.width; h = c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); D = x.getImageData(0, 0, w, h).data; t.updateMatrix(); }
  g.computeBoundingBox(); const mn = g.boundingBox.min.toArray(), mx = g.boundingBox.max.toArray(), p = new Uint16Array(n * 3), no = new Int8Array(n * 3), c = new Uint8Array(n * 3), ji = new Uint8Array(n * 4), jw = new Uint8Array(n * 4), uv = new THREE.Vector2(), V = new THREE.Vector3();
  const noms = m.skeleton ? m.skeleton.bones.map(b => os.findIndex(o => o.n === b.name)) : [];
  for (let i = 0; i < n; i++) { V.fromBufferAttribute(P, i).toArray().forEach((v, k) => { p[i * 3 + k] = Math.round((v - mn[k]) / (mx[k] - mn[k] || 1) * 65535); }); V.fromBufferAttribute(N, i).normalize().toArray().forEach((v, k) => { no[i * 3 + k] = Math.round(v * 127); });
    if (D) { uv.fromBufferAttribute(U, i).applyMatrix3(t.matrix); const x = Math.min(w - 1, Math.max(0, Math.floor((uv.x % 1 + 1) % 1 * w))), y = Math.min(h - 1, Math.max(0, Math.floor((uv.y % 1 + 1) % 1 * h))), o = (y * w + x) * 4; for (let k = 0; k < 3; k++) c[i * 3 + k] = D[o + k]; }
    if (J) for (let k = 0; k < 4; k++) { ji[i * 4 + k] = noms[J.array[i * 4 + k]]; jw[i * 4 + k] = Math.round(W.array[i * 4 + k] * (W.array instanceof Float32Array ? 255 : W.array instanceof Uint16Array ? 255 / 65535 : 1)); } }
  const inv = {}; if (m.skeleton) m.skeleton.bones.forEach((b, i) => { inv[noms[i]] = m.skeleton.boneInverses[i].toArray().map(v => Math.round(v * 1e5) / 1e5); });
  return { mn: mn.map(r4), mx: mx.map(r4), p: b64(p), n: b64(no), c: b64(c), ji: b64(ji), jw: b64(jw), i: b64(new Uint16Array(g.index.array)), inv };
}
const clip = c => ({ n: c.name, d: r4(c.duration), t: c.tracks.filter(t => !/scale$/.test(t.name)).map(t => { const q = /quaternion$/.test(t.name); let T = Array.from(t.times), Vv = Array.from(t.values); const k = Vv.length / T.length;
  // piste immobile : une seule clé
  if (Vv.every((v, i) => Math.abs(v - Vv[i % k]) < 1e-4)) { T = [0]; Vv = Vv.slice(0, k); } return [t.name, T.map(v => Math.round(v * 1e3) / 1e3), Vv.map(v => Math.round(v * 1e4) / 1e4)]; }) });
const KIT = ${kit !== '-'};
const CORPS = KIT ? [] : ['Body', 'ArmLeft', 'ArmRight', 'LegLeft', 'LegRight'];   // les autres tenues : vestiaire seulement
window.extraire = async () => {
  const A = AVENTURIERS, kay = { pieces: {}, clips: [] };
  for (const [p, l] of Object.entries({ Mage: ['Body', 'ArmLeft', 'ArmRight', 'LegLeft', 'LegRight', 'Head', 'Cape'], Barbarian: ['Head', 'BearHat', ...CORPS], Knight: ['Head', ...CORPS], Ranger: ['Head', ...CORPS], Rogue_Hooded: ['Head', ...CORPS] })) {
    const g = await lire(Uint8Array.from(atob(A.persos[p]), c => c.charCodeAt(0)).buffer); if (!kay.os) kay.os = squelette(g.scene);
    g.scene.traverse(m => { const s = m.isMesh && m.name.split('_').pop(); if (m.isMesh && l.includes(s)) kay.pieces[p + '_' + s] = piece(m, kay.os); }); }
  kay.clips = ['Idle_A', 'Walking_A', 'Running_A', 'Cheering', 'Melee_1H_Attack_Chop'].map(n => clip(A.clips.find(c => c.name === n)));
  if (!KIT) {   // le jeu : gestes pris dans le pack d'animations, clés tassées (temps en ms, valeurs en dix-millièmes)
    kay.clips = []; for (const [f, l] of Object.entries({ General: ['Idle_A', 'PickUp', 'Throw'], MovementBasic: ['Walking_A', 'Running_A', 'Jump_Idle'], MovementAdvanced: ['Walking_Backwards'], Simulation: ['Cheering', 'Waving', 'Sit_Floor_Down', 'Sit_Floor_Idle', 'Lie_Down', 'Lie_Idle', 'Push_Ups'], Tools: ['Holding_A', 'Holding_B', 'Holding_C'] })) {
      const g = await charger('/ani/Rig_Medium_' + f + '.glb'); for (const n of l) { const c = clip(g.animations.find(c => c.name === n)); c.t = c.t.filter(([n]) => kay.os.some(o => o.n === n.split('.')[0])).filter(([n]) => !/position$/.test(n) || /^(root|hips)\./.test(n)).map(([n, T, v]) => [n, b64(new Uint16Array(T.map(t => Math.round(t * 1000)))), b64(new Int16Array(v.map(x => Math.round(x * 10000))))]); kay.clips.push(c); } }
    return JSON.stringify({ kay });
  }
  const mini = { pieces: {}, clips: [] };
  for (const p of ['male-a', 'male-b', 'female-a', 'female-b', 'female-c', 'male-e', 'male-g']) { const g = await charger('/kit/character-' + p + '.glb'); if (!mini.os) { mini.os = squelette(g.scene); mini.clips = ['idle', 'walk', 'sprint', 'emote-yes', 'holding-both', 'interact-right', 'pick-up', 'jump'].map(n => clip(g.animations.find(c => c.name === n))); }
    g.scene.traverse(m => { if (m.isMesh) mini.pieces[p + '_' + (/head/.test(m.name) ? 'tete' : 'corps')] = piece(m, mini.os); }); }
  return JSON.stringify({ kay, mini });
};</script>`;
const trouver = d => { for (const f of fs.readdirSync(d, { recursive: true })) if (path.basename(f) === 'character-male-a.glb') return path.dirname(path.join(d, f)); throw new Error('kit introuvable'); };
const dk = kit === '-' ? '' : trouver(kit), sv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(page); } fs.readFile(u.startsWith('/kit/') ? path.join(dk, path.normalize(u.slice(5))) : u.startsWith('/ani/') ? path.join(ani, path.normalize(u.slice(5))) : path.join(racine, path.normalize(u)), (e, b) => { r.writeHead(e ? 404 : 200); r.end(b); }); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); await p.goto('http://localhost:' + sv.address().port); const j = await p.evaluate('extraire()');
  fs.writeFileSync(sortie, "/* Personnages de L'atelier en pagaille, fabriqués par outils/atelier-noel/persos.js : KayKit Adventurers et Character Animations (Kay Lousberg, CC0), Mini Characters (Kenney, CC0). */\nwindow.PERSOS=" + j + ';\n'); console.log(Math.round(j.length / 1024), 'Ko'); const o = JSON.parse(j); for (const k in o) console.log(k, o[k].os.map(a => a.n).join(' '), Object.entries(o[k].pieces).map(([n, v]) => n + ':' + (JSON.stringify(v).length / 1024 | 0)).join(' '), o[k].clips.map(c => c.n + ' ' + c.d + 's ' + (JSON.stringify(c).length / 1024 | 0) + 'Ko').join(', ')); await b.close(); sv.close(); });
