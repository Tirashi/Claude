#!/usr/bin/env python3
"""Compacte les modèles Kenney (CC0) de l'atelier du père Noël : une géométrie par modèle, couleurs lues dans la texture
   et posées sur les sommets (un seul matériau pour tout le jeu).
   python3 -I outils/atelier-noel/modeles.py <dossier contenant les kits dézippés> <sortie.js>"""
import sys, os, json, struct, base64, glob
import numpy as np
from PIL import Image
src, sortie = sys.argv[1], sys.argv[2]
SUITE = {   # les trois autres pièces de la maison -> modeles2.js, à côté
  'food-kit': 'apple banana strawberry pineapple watermelon grapes carrot corn eggplant broccoli mushroom tomato burger pizza hot-dog fries taco turkey cake-birthday donut-sprinkles ice-cream cupcake lollypop croissant pot frying-pan',
  'pirate-kit': 'ship-pirate-medium ship-pirate-large chest barrel flag-pirate cannon-mobile palm-bend tool-shovel',
  'watercraft': 'ship-ocean-liner-small boat-sail-a boat-tug-a boat-speed-a boat-row-small',
  'castle-kit': 'siege-catapult siege-ballista siege-ram siege-trebuchet siege-tower',
  'space-kit': 'meteorFull spaceCraft1 spaceCraft3 robot satelliteDish',
  'car-kit': 'ambulance firetruck police taxi tractor garbage-truck',
  'train-kit': 'train-locomotive-a train-electric-bullet-a train-electric-subway-a train-tram-classic train-diesel-a train-carriage-tank',
  'mini-characters': 'character-knight character-worker character-soldier character-alien',
  'graveyard-kit': 'character-ghost character-vampire character-skeleton',
  'furniturePack': 'bedSingle bathtub loungeSofa televisionVintage toilet lampRoundTable kitchenFridge kitchenStove',
  'mini-arcade': 'claw-machine pinball',
}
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
def lire_obj(f):
    kd, cur = {}, None
    for l in open(f[:-4] + '.mtl', errors='ignore'):
        t = l.split()
        if t[:1] == ['newmtl']: cur = ' '.join(t[1:])
        elif t[:1] == ['Kd']: kd[cur] = [min(255, round(float(v) * 255)) for v in t[1:4]]
    v, vn, P, N, C, cur = [], [], [], [], [], [200, 200, 200]
    for l in open(f, errors='ignore'):
        t = l.split()
        if not t: continue
        if t[0] == 'v': v.append([float(x) for x in t[1:4]])
        elif t[0] == 'vn': vn.append([float(x) for x in t[1:4]])
        elif t[0] == 'usemtl': cur = kd.get(' '.join(t[1:]), cur)
        elif t[0] == 'f':
            q = [x.split('/') for x in t[1:]]
            for k in range(1, len(q) - 1):
                tri = [q[0], q[k], q[k+1]]; pp = [np.array(v[int(c[0]) - 1 if int(c[0]) > 0 else int(c[0])]) for c in tri]; fn = np.cross(pp[1] - pp[0], pp[2] - pp[0]); fn = fn / max(np.linalg.norm(fn), 1e-12)
                for c, p in zip(tri, pp): P.append(p); N.append(vn[int(c[2]) - 1 if int(c[2]) > 0 else int(c[2])] if len(c) > 2 and c[2] else fn); C.append(cur)
    L = np.round(np.hstack([np.array(P), np.array(N), np.array(C, float)]), 5); u, I = np.unique(L, axis=0, return_inverse=True); I = I.ravel()
    return u[:, :3], u[:, 3:6], u[:, 6:9], I
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def fabriquer(liste, sortie, tete):
    out = {}
    for kit, noms in liste.items():
        kits = [d for d in sorted(glob.glob(os.path.join(src, '*'))) if kit in os.path.basename(d) and not (kit == 'car-kit' and 'toy' in d)]; img = None
        for nom in noms.split():
            f = glob.glob(os.path.join(kits[0], 'x', '**', nom + '.glb'), recursive=True)
            if f:
                if img is None: img = np.array(Image.open(os.path.join(os.path.dirname(f[0]), 'Textures', 'colormap.png')).convert('RGB'))
                P, N, C, I = lire(f[0], img)
            else: P, N, C, I = lire_obj(glob.glob(os.path.join(kits[0], 'x', '**', nom + '.obj'), recursive=True)[0])
            mn, mx = P.min(0), P.max(0); q = np.round((P - mn) / np.maximum(mx - mn, 1e-9) * 65535).astype('<u2')
            assert len(P) < 65536
            out[nom] = {'mn': [round(float(v), 4) for v in mn], 'mx': [round(float(v), 4) for v in mx], 'p': b64(q), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.astype('u1')), 'i': b64(I.astype('<u2'))}
            if len(I) > 6000: print('  lourd :', nom, len(I) // 3, 'triangles')
    open(sortie, 'w').write(tete + json.dumps(out, separators=(',', ':')) + (');' if '(' in tete.split('\n')[1] else ';') + '\n'); print(len(out), 'modèles', os.path.getsize(sortie) // 1024, 'Ko')
fabriquer(LISTE, sortie, '// Modèles Kenney (CC0) : Holiday Kit 2.0, Cube Pets 1.0, Toy Car Kit 1.0 ; fabriqué par outils/atelier-noel/modeles.py\nwindow.MODELES = ')
fabriquer(SUITE, sortie.replace('.js', '2.js'), '// Modèles Kenney (CC0) : Food, Pirate, Watercraft, Castle, Space, Car, Train, Mini Characters, Graveyard, Furniture et Mini Arcade ; fabriqué par outils/atelier-noel/modeles.py\nObject.assign(window.MODELES, ')
