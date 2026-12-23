#!/usr/bin/env python3
"""Compacte les modèles Kenney (CC0) de l'atelier du père Noël : une géométrie par modèle, couleurs lues dans la texture
   et posées sur les sommets (un seul matériau pour tout le jeu).
   python3 -I outils/atelier-noel/modeles.py <dossier contenant les kits dézippés> <sortie.js>"""
import sys, os, json, struct, base64, glob
import numpy as np
from PIL import Image
src, sortie = sys.argv[1], sys.argv[2]
LISTE = {
  'holiday': 'nutcracker train-locomotive train-wagon gingerbread-man snowman-hat reindeer candy-cane-red sock-red sled present-a-cube present-b-cube present-a-round present-b-rectangle '
             'tree-decorated-snow tree-snow-a tree-snow-b lights-colored wreath-decorated lantern-hanging bench trainset-rail-straight trainset-rail-bend trainset-rail-corner train-tender snow-pile candy-cane-green',
  'cube-pets': 'animal-bunny animal-cat animal-elephant animal-lion animal-pig animal-cow',
  'toy-car': 'vehicle-racer vehicle-monster-truck vehicle-vintage-racer vehicle-truck',
}
def mat(n):
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    m = np.eye(4); x, y, z, w = n.get('rotation', [0, 0, 0, 1])
    R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    m[:3, :3] = R * np.array(n.get('scale', [1, 1, 1])); m[:3, 3] = n.get('translation', [0, 0, 0]); return m
def lire(f, img):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); bi = b[20+n+8:]
    T = {5126: ('<f4', 4), 5123: ('<u2', 2), 5125: ('<u4', 4), 5121: ('u1', 1)}; D = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t, s = T[a['componentType']]; d = D[a['type']]
        o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', s * d)
        if st == s * d: return np.frombuffer(bi, t, a['count'] * d, o).reshape(-1, d)
        return np.stack([np.frombuffer(bi, t, d, o + k * st) for k in range(a['count'])])
    P, N, C, I = [], [], [], []; base = 0
    def noeud(i, M):
        nonlocal base
        n = j['nodes'][i]; M = M @ mat(n)
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                A = p['attributes']; pos = acc(A['POSITION']).astype(float); nor = acc(A['NORMAL']).astype(float); uv = acc(A['TEXCOORD_0']); ix = acc(p['indices']).ravel()
                P.append(pos @ M[:3, :3].T + M[:3, 3]); nn = nor @ np.linalg.inv(M[:3, :3]); N.append(nn / np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9))
                h, w = img.shape[:2]; C.append(img[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h-1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w-1)])
                I.append(ix.astype(int) + base); base += len(pos)
        for c in n.get('children', []): noeud(c, M)
    for r in j['scenes'][j.get('scene', 0)]['nodes']: noeud(r, np.eye(4))
    return np.vstack(P), np.vstack(N), np.vstack(C), np.concatenate(I)
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
out = {}
for kit, noms in LISTE.items():
    d = glob.glob(os.path.join(src, '*' + kit + '*', 'x', 'Models', 'GLB format'))[0]
    img = np.array(Image.open(os.path.join(d, 'Textures', 'colormap.png')).convert('RGB'))
    for nom in noms.split():
        P, N, C, I = lire(os.path.join(d, nom + '.glb'), img)
        mn, mx = P.min(0), P.max(0); q = np.round((P - mn) / np.maximum(mx - mn, 1e-9) * 65535).astype('<u2')
        assert len(P) < 65536
        out[nom] = {'mn': [round(float(v), 4) for v in mn], 'mx': [round(float(v), 4) for v in mx], 'p': b64(q), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2'))}
open(sortie, 'w').write('// Modèles Kenney (CC0) : Holiday Kit 2.0, Cube Pets 1.0, Toy Car Kit 1.0 ; fabriqué par outils/atelier-noel/modeles.py\nwindow.MODELES = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print(len(out), 'modèles', os.path.getsize(sortie) // 1024, 'Ko')
