#!/usr/bin/env python3
"""Compacte des personnages et des gestes KayKit (CC0) au format de atelier-noel/lourd/lutins.js (même squelette : ils se mélangent aux pièces du jeu).
   python3 -I outils/atelier-noel/kaykit-persos.py <dossier dézippé de The Complete KayKit Collection> <sortie.js>"""
import sys, os, re, json, struct, base64, glob, io
import numpy as np
from PIL import Image
src, sortie = sys.argv[1], sys.argv[2]; R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PERSOS = 'Helper_A Helper_B ToySoldier Lorekeeper Protagonist_A Protagonist_B Hiker Witch Animatronic_Normal Robot_One Clown MagicalGirl Superhero SpaceRanger Farmer_A MonsterCostume Engineer Ninja Paladin_with_Helmet Driver'.split()
GESTES = {'Simulation': ['Sit_Chair_Idle'], 'Tools': ['Hammering', 'Working_A', 'Fishing_Idle'], 'General': ['Idle_B']}
s = open(os.path.join(R, 'atelier-noel/lourd/lutins.js')).read(); K = json.loads(s[s.index('=') + 1:].rstrip().rstrip(';'))['kay']; OS = [o['n'] for o in K['os']]
T = {5126: ('<f4', 4), 5123: ('<u2', 2), 5125: ('<u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('<i2', 2)}; DIM = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
propre = lambda n: re.sub(r'[\[\].:/]', '', n.replace(' ', '_')); b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def ouvrir(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bi = b[28 + n:]
    def vue(i): v = j['bufferViews'][i]; return bi[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t, z = T[a['componentType']]; k = DIM[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', z * k)
        x = np.stack([np.frombuffer(bi, t, k, o + q * st) for q in range(a['count'])]); return x / {5121: 255, 5123: 65535, 5122: 32767, 5120: 127}[a['componentType']] if a.get('normalized') else x
    return j, vue, acc
def mat(n):
    m = np.eye(4); x, y, z, w = n.get('rotation', [0, 0, 0, 1])
    m[:3, :3] = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]) * np.array(n.get('scale', [1, 1, 1])); m[:3, 3] = n.get('translation', [0, 0, 0]); return m
r4 = lambda a: [round(float(v), 4) for v in a]
pieces, clips = {}, []
for nom in PERSOS:
    f = [x for x in glob.glob(os.path.join(src, '**', nom + '.glb'), recursive=True)][0]; j, vue, acc = ouvrir(f); tex = {}
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        P, N, C, JI, JW, I = [], [], [], [], [], []; base = 0; sk = j['skins'][0]; raide = 'skin' not in nd; num = np.array([OS.index(propre(j['nodes'][q]['name'])) for q in sk['joints']])
        for p in j['meshes'][nd['mesh']]['primitives']:
            A = p['attributes']; pos = acc(A['POSITION']); P.append(pos); N.append(acc(A['NORMAL'])); m = j['materials'][p['material']].get('pbrMetallicRoughness', {})
            if 'baseColorTexture' in m:
                q = j['textures'][m['baseColorTexture']['index']]['source']
                if q not in tex: tex[q] = np.array(Image.open(io.BytesIO(vue(j['images'][q]['bufferView']))).convert('RGB'))
                im = tex[q]; h, w = im.shape[:2]; uv = acc(A['TEXCOORD_0']); C.append(im[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w - 1)])
            else: C.append(np.tile(np.round(np.array(m.get('baseColorFactor', [1, 1, 1, 1])[:3]) ** (1 / 2.2) * 255), (len(pos), 1)))
            if raide:   # objet accroché à un os (clé, chapeau, cape) : tout son poids sur cet os
                pere = next(k for k, q in enumerate(j['nodes']) if j['nodes'].index(nd) in q.get('children', [])); os_ = OS.index(propre(j['nodes'][pere]['name'])); JI.append(np.tile([os_, 0, 0, 0], (len(pos), 1))); JW.append(np.tile([1., 0, 0, 0], (len(pos), 1)))
            else: JI.append(num[acc(A['JOINTS_0'])]); JW.append(acc(A['WEIGHTS_0']))
            I.append(acc(p['indices']).ravel().astype(int) + base); base += len(pos)
        P, N, C, JI, JW, I = map(np.concatenate, (P, N, C, JI, JW, I)); mn, mx = P.min(0), P.max(0); inv = acc(sk['inverseBindMatrices']); invs = {str(os_): [round(float(v), 5) for v in mat(nd).T.ravel()]} if raide else {str(num[k]): [round(float(v), 5) for v in inv[k]] for k in range(len(num))}
        pieces[nom + '/' + nd['name']] = {'mn': r4(mn), 'mx': r4(mx), 'p': b64(np.round((P - mn) / np.maximum(mx - mn, 1e-9) * 65535).astype('<u2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'ji': b64(JI.astype('u1')), 'jw': b64(np.round(JW * 255).astype('u1')), 'i': b64(I.astype('<u2')), 'inv': invs}
for f, noms in GESTES.items():
    j, vue, acc = ouvrir(glob.glob(os.path.join(src, '**', 'Rig_Medium_' + f + '.glb'), recursive=True)[0])
    for a in j['animations']:
        if a['name'] not in noms: continue
        t, d = [], 0
        for c in a['channels']:
            n = propre(j['nodes'][c['target']['node']]['name']); q = c['target']['path']; e = a['samplers'][c['sampler']]; X = acc(e['input']).ravel(); d = max(d, float(X[-1]))
            if n not in OS or q == 'scale' or q == 'translation' and n not in ('root', 'hips') or e.get('interpolation', 'LINEAR') == 'CUBICSPLINE': continue
            V = acc(e['output'])
            if np.abs(V - V[0]).max() < 1e-4: X, V = X[:1] * 0, V[:1]
            t.append([n + ('.quaternion' if q == 'rotation' else '.position'), b64(np.round(X * 1000).astype('<u2')), b64(np.round(V.ravel() * 10000).astype('<i2'))])
        clips.append({'n': a['name'], 'd': round(d, 4), 't': t})
open(sortie, 'w').write('// Personnages et gestes KayKit de Kay Lousberg (CC0), collection The Complete KayKit ; fabriqué par outils/atelier-noel/kaykit-persos.py\nObject.assign(PERSOS.kay.pieces,' + json.dumps(pieces, separators=(',', ':')) + ');\nPERSOS.kay.clips.push(...' + json.dumps(clips, separators=(',', ':')) + ');\n')
print(len(pieces), 'pièces', [c['n'] + ' ' + str(c['d']) for c in clips], os.path.getsize(sortie) // 1024, 'Ko')
