#!/usr/bin/env python3
"""Compacte des personnages et des gestes KayKit (CC0) au format de atelier-noel/lourd/lutins.js (même squelette : ils se mélangent aux pièces du jeu).
   python3 -I outils/atelier-noel/kaykit-persos.py <dossier dézippé de The Complete KayKit Collection> <sortie.js>"""
import sys, os, re, json, struct, base64, glob, io
import numpy as np
from PIL import Image
src, sortie = sys.argv[1], sys.argv[2]; R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PERSOS = 'Helper_A Helper_B ToySoldier Lorekeeper Protagonist_A Protagonist_B Hiker Witch Animatronic_Normal Robot_One Clown MagicalGirl Superhero SpaceRanger Farmer_A MonsterCostume Engineer Ninja Paladin_with_Helmet Driver'.split()
# pièces seules : fichier, puis noms des pièces à garder (chapeaux, sacs, ailes…)
PIECES = {'Mage': ['Mage_Hat'], 'Knight': ['Knight_Helmet', 'Knight_HelmetVisor'], 'Necromancer': ['Necromancer_Crown'], 'Skeleton_Warrior': ['Skeleton_Warrior_Helmet', 'Skeleton_Warrior_Cloak'],
          'SpaceRanger_FlightMode': ['SpaceRanger_Helmet', 'SpaceRanger_Jetpack', 'SpaceRanger_JetPack_WingLeft', 'SpaceRanger_JetPack_WingRight'], 'Marksman': ['Marksman_NightvisionGoggles'], 'ActionFigure': ['ActionFigure_Headband'], 'Dummy': ['Dummy_Helmet'],
          'Druid': ['Druid_Backpack'], 'Ranger': ['Ranger_Quiver'], 'Vampire': ['Vampire_WingLeft', 'Vampire_WingRight'], 'Tiefling': ['Tiefling_Tail']}
# objets sans squelette, posés sur un os : pièce → (os, échelle, position dans le repère de l'os)
OBJETS = {'mining_helmet': ('head', 1, [0, .6, 0]), 'bicycle_helmet': ('head', 1, [0, 0, 0])}
SANS = {'Protagonist_B/Protagonist_B_Backpack', 'Helper_A/Helper_A_Hat'}   # doublons
GESTES = {'Simulation': ['Sit_Chair_Idle'], 'Tools': ['Hammering', 'Working_A', 'Fishing_Idle'], 'General': ['Idle_B']}
s = open(os.path.join(R, 'atelier-noel/lourd/lutins.js')).read(); K = json.loads(s[s.index('=') + 1:].rstrip().rstrip(';'))['kay']; OS = [o['n'] for o in K['os']]
T = {5126: ('<f4', 4), 5123: ('<u2', 2), 5125: ('<u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('<i2', 2)}; DIM = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
propre = lambda n: re.sub(r'[\[\].:/]', '', n.replace(' ', '_')); b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def ouvrir(f):
    b = open(f, 'rb').read(); ici = os.path.dirname(f)
    if b[:4] != b'glTF':
        j = json.loads(b); bi = open(os.path.join(ici, j['buffers'][0]['uri']), 'rb').read()
        for q in j.get('images', []): q['octets'] = open(os.path.join(ici, q['uri']), 'rb').read()
        b = None
    n = b and struct.unpack('<I', b[12:16])[0]
    if b: j = json.loads(b[20:20 + n]); bi = b[28 + n:]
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
for nom in PERSOS + [n for n in PIECES] + list(OBJETS):
    objet = OBJETS.get(nom)
    f = [x for e in ('.glb', '.gltf') for x in glob.glob(os.path.join(src, '**', nom + e), recursive=True)][0]; j, vue, acc = ouvrir(f); tex = {}
    for nd in j['nodes']:
        if 'mesh' not in nd or nom in PIECES and nd['name'] not in PIECES[nom] or nom + '/' + nd['name'] in pieces or nom + '/' + nd['name'] in SANS: continue
        P, N, C, JI, JW, I = [], [], [], [], [], []; base = 0; raide = 'skin' not in nd; sk = None if raide else j['skins'][0]; num = None if raide else np.array([OS.index(propre(j['nodes'][q]['name'])) for q in sk['joints']])
        for p in j['meshes'][nd['mesh']]['primitives']:
            if j['materials'][p['material']].get('alphaMode') == 'BLEND': continue   # verres transparents : on voit les yeux
            A = p['attributes']; pos = acc(A['POSITION']); P.append(pos); N.append(acc(A['NORMAL'])); m = j['materials'][p['material']].get('pbrMetallicRoughness', {})
            if 'baseColorTexture' in m:
                q = j['textures'][m['baseColorTexture']['index']]['source']
                if q not in tex: tex[q] = np.array(Image.open(io.BytesIO(j['images'][q].get('octets') or vue(j['images'][q]['bufferView']))).convert('RGB'))
                im = tex[q]; h, w = im.shape[:2]; uv = acc(A['TEXCOORD_0']); C.append(im[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w - 1)])
            else: C.append(np.tile(np.round(np.array(m.get('baseColorFactor', [1, 1, 1, 1])[:3]) ** (1 / 2.2) * 255), (len(pos), 1)))
            if raide:   # objet accroché à un os (clé, chapeau, cape) : tout son poids sur cet os
                if objet: os_ = OS.index(objet[0]); M = mat({'scale': [objet[1]] * 3, 'translation': objet[2]})
                else:   # on remonte les objets emboîtés (ailes du sac à réaction) jusqu'à l'os
                    M = mat(nd); x = nd
                    while True:
                        x = next(q for q in j['nodes'] if j['nodes'].index(x) in q.get('children', []))
                        if propre(x['name']) in OS: break
                        M = mat(x) @ M
                    os_ = OS.index(propre(x['name']))
                JI.append(np.tile([os_, 0, 0, 0], (len(pos), 1))); JW.append(np.tile([1., 0, 0, 0], (len(pos), 1)))
            else: JI.append(num[acc(A['JOINTS_0'])]); JW.append(acc(A['WEIGHTS_0']))
            I.append(acc(p['indices']).ravel().astype(int) + base); base += len(pos)
        P, N, C, JI, JW, I = map(np.concatenate, (P, N, C, JI, JW, I)); mn, mx = P.min(0), P.max(0); inv = None if raide else acc(sk['inverseBindMatrices']); invs = {str(os_): [round(float(v), 5) for v in M.T.ravel()]} if raide else {str(num[k]): [round(float(v), 5) for v in inv[k]] for k in range(len(num))}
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
