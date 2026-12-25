#!/usr/bin/env python3
"""Données de la maquette « Île en blocs » : blocs de KayKit Block Bits, pioche et personnage (CC0), couleurs lues dans la texture et gardées par sommet.
   python3 -I outils/blocs-maquette/donnees.py <dossier dézippé de The Complete KayKit Collection> <sortie.js>"""
import sys, os, re, json, struct, base64, glob
import numpy as np
from PIL import Image
src, sortie = sys.argv[1], sys.argv[2]; R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BLOCS = 'dirt_with_grass dirt sand_A sand_with_grass gravel gravel_with_snow stone stone_dark stone_with_copper stone_with_silver stone_with_gold lava wood tree tree_with_snow bricks_A bricks_B glass crate chest dynamite decorative_block_yellow melon hay_bale'.split()
GESTES = {'General': ['Idle_A', 'Interact'], 'MovementBasic': ['Running_A', 'Jump_Idle'], 'Tools': ['Pickaxing']}
T = {5126: ('<f4', 4), 5123: ('<u2', 2), 5125: ('<u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('<i2', 2)}; DIM = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def acces(j, bi, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t, z = T[a['componentType']]; k = DIM[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', z * k)
    return np.stack([np.frombuffer(bi, t, k, o + q * st) for q in range(a['count'])]).astype(float if t == '<f4' else int)
def modele(f):
    j = json.load(open(f)); d = os.path.dirname(f); bi = open(os.path.join(d, j['buffers'][0]['uri']), 'rb').read(); im = np.array(Image.open(os.path.join(d, j['images'][0]['uri'])).convert('RGB')); h, w = im.shape[:2]; P, N, C, I = [], [], [], []; base = 0
    for p in j['meshes'][0]['primitives']:
        A = p['attributes']; pos = acces(j, bi, A['POSITION']); uv = acces(j, bi, A['TEXCOORD_0']); P.append(pos); N.append(acces(j, bi, A['NORMAL'])); C.append(im[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w - 1)]); I.append(acces(j, bi, p['indices']).ravel() + base); base += len(pos)
    return map(np.concatenate, (P, N, C, I))
def loin(P, C, I):   # couleurs moyennes du bloc vu de loin : dessus, dessous, haut et bas des côtés
    t = I.reshape(-1, 3); a, b, c = P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]; n = np.cross(b - a, c - a); s = np.linalg.norm(n, axis=1) + 1e-12; n = n / s[:, None]; col = C[t].mean(1); cy = (a + b + c)[:, 1] / 3
    def m(q): return [int(v) for v in (col[q] * s[q, None]).sum(0) / s[q].sum()] if q.any() else None
    cote = np.abs(n[:, 1]) < .5; haut = m(cote & (cy > .16)); bas = m(cote & (cy < .16)); return [m(n[:, 1] > .5), m(n[:, 1] < -.5), haut or bas, bas or haut]
D = {'blocs': {}}
trouve = lambda n: glob.glob(os.path.join(src, '**', n), recursive=True)[0]
for nom in BLOCS:
    P, N, C, I = modele(trouve('KayKit Block Bits 1.0/Assets/gltf/' + nom + '.gltf')); P = P * .5
    if nom in ('chest', 'dynamite', 'melon', 'hay_bale'): P = P * .94; P[:, 1] -= P[:, 1].min() + .5
    D['blocs'][nom] = {'p': b64(np.round(P * 32768 / .7).clip(-32767, 32767).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2')), 'l': loin(P, C, I)}
P, N, C, I = modele(trouve('KayKit Dungeon Pack 1.1/Assets/gltf/pickaxe.gltf')); print('pioche', P.min(0), P.max(0)); m = np.abs(P).max() / .7
D['pioche'] = {'p': b64(np.round(P / m * 32767 / .7).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2')), 'k': float(m)}
s = open(os.path.join(R, 'atelier-noel/lourd/lutins.js')).read(); D['os'] = json.loads(s[s.index('=') + 1:].rstrip().rstrip(';'))['kay']['os']; OS = [o['n'] for o in D['os']]
s = open(os.path.join(R, 'atelier-noel/lourd/kaykit-persos.js')).read(); a = s.index('PERSOS.kay.pieces,') + 18; D['pieces'] = {k: v for k, v in json.JSONDecoder().raw_decode(s[a:])[0].items() if k.startswith('Hiker/')}
propre = lambda n: re.sub(r'[\[\].:/]', '', n.replace(' ', '_')); D['clips'] = []
for f, noms in GESTES.items():
    b = open(trouve('KayKit Character Animations 1.1/Animations/gltf/Rig_Medium/Rig_Medium_' + f + '.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bi = b[28 + n:]
    for a in j['animations']:
        if a['name'] not in noms: continue
        t, d = [], 0
        for c in a['channels']:
            n = propre(j['nodes'][c['target']['node']]['name']); q = c['target']['path']; e = a['samplers'][c['sampler']]; X = acces(j, bi, e['input']).ravel(); d = max(d, float(X[-1]))
            if n not in OS or q == 'scale' or q == 'translation' and n not in ('root', 'hips') or e.get('interpolation', 'LINEAR') == 'CUBICSPLINE': continue
            V = acces(j, bi, e['output'])
            if np.abs(V - V[0]).max() < 1e-4: X, V = X[:1] * 0, V[:1]
            t.append([n + ('.quaternion' if q == 'rotation' else '.position'), b64(np.round(X * 1000).astype('<u2')), b64(np.round(V.ravel() * 10000).astype('<i2'))])
        D['clips'].append({'n': a['name'], 'd': round(d, 4), 't': t})
open(sortie, 'w').write('// KayKit de Kay Lousberg (CC0) : Block Bits, pioche du Dungeon Pack, randonneur et gestes ; fabriqué par outils/blocs-maquette/donnees.py\nconst KIT = ' + json.dumps(D, separators=(',', ':')) + ';\n')
print(len(D['blocs']), 'blocs', list(D['pieces']), [c['n'] for c in D['clips']], os.path.getsize(sortie) // 1024, 'Ko', {k: v['l'] for k, v in D['blocs'].items()})
