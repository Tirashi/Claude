# Les Derniers Feux (maquette) : tasse les modèles de The Complete KayKit (CC0) en quelques .glb.
# Usage : python3 modeles.py <dossier des fichiers extraits du zip, à plat> <dossier de sortie>
# Personnages : toutes les pièces d'un même matériau réunies (1 à 2 dessins par squelette). Mouvements : la sélection ci-dessous, sans maillage.
import json, struct, sys, os
import numpy as np
E, S = sys.argv[1:3]; T = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def lit(f):
    d = open(os.path.join(E, f), 'rb').read()
    if f.endswith('.glb'):
        n = struct.unpack('<I', d[12:16])[0]; return json.loads(d[20:20 + n]), [d[28 + n:]]
    j = json.loads(d); return j, [open(os.path.join(E, os.path.basename(b['uri'])), 'rb').read() for b in j['buffers']]
def acc(j, B, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = np.dtype(T[a['componentType']]); n = N[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', dt.itemsize * n)
    return np.stack([np.frombuffer(B[v['buffer']], dt, a['count'], 0) if 0 else np.ndarray((a['count'],), dt, B[v['buffer']], o + k * dt.itemsize, (st,)) for k in range(n)], 1).copy()
class Sac:
    def __init__(s): s.b = bytearray(); s.j = {'asset': {'version': '2.0', 'generator': 'derniers-feux/modeles.py'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'materials': [], 'accessors': [], 'bufferViews': [], 'images': [], 'textures': [], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}]}; s.im = {}
    def vue(s, d):
        while len(s.b) % 4: s.b.append(0)
        s.j['bufferViews'].append({'buffer': 0, 'byteOffset': len(s.b), 'byteLength': len(d)}); s.b += d; return len(s.j['bufferViews']) - 1
    def acc(s, x, ty, ct, norm=False, mm=False):
        x = np.ascontiguousarray(x.astype(T[ct])); a = {'bufferView': s.vue(x.tobytes()), 'componentType': ct, 'count': len(x), 'type': ty}
        if norm: a['normalized'] = True
        if mm: a['min'] = x.min(0).tolist(); a['max'] = x.max(0).tolist()
        s.j['accessors'].append(a); return len(s.j['accessors']) - 1
    def mat(s, j, B, m):
        m = json.loads(json.dumps(j['materials'][m])); p = m.setdefault('pbrMetallicRoughness', {}); t = p.get('baseColorTexture'); m = {'name': m['name'], 'pbrMetallicRoughness': {k: v for k, v in p.items() if k in ('baseColorFactor',)}}
        if t:
            im = j['images'][j['textures'][t['index']]['source']]; v = j['bufferViews'][im['bufferView']] if 'bufferView' in im else None; d = B[v['buffer']][v.get('byteOffset', 0):][:v['byteLength']] if v else open(os.path.join(E, os.path.basename(im['uri'])), 'rb').read()
            if d not in s.im: s.j['images'].append({'bufferView': s.vue(d), 'mimeType': 'image/png'}); s.j['textures'].append({'source': len(s.j['images']) - 1, 'sampler': 0}); s.im[d] = len(s.j['textures']) - 1
            m['pbrMetallicRoughness']['baseColorTexture'] = {'index': s.im[d]}
        if m not in s.j['materials']: s.j['materials'].append(m)
        return s.j['materials'].index(m)
    def maille(s, nom, groupes):
        P = []
        for m, g in groupes.items():
            at = {'POSITION': s.acc(np.concatenate([q['POSITION'] for q in g]), 'VEC3', 5126, mm=True), 'TEXCOORD_0': s.acc(np.concatenate([q['TEXCOORD_0'] for q in g]), 'VEC2', 5126)}
            at['NORMAL'] = s.acc(np.concatenate([q['NORMAL'] for q in g]), 'VEC3', 5126)
            if 'JOINTS_0' in g[0]: at['JOINTS_0'] = s.acc(np.concatenate([q['JOINTS_0'] for q in g]), 'VEC4', 5121); at['WEIGHTS_0'] = s.acc(np.concatenate([q['WEIGHTS_0'] for q in g]), 'VEC4', 5126)
            o = np.cumsum([0] + [len(q['POSITION']) for q in g]); ix = np.concatenate([q['i'] + o[k] for k, q in enumerate(g)]); P.append({'attributes': at, 'indices': s.acc(ix, 'SCALAR', 5125 if o[-1] > 65535 else 5123), 'material': m})
        s.j['meshes'].append({'name': nom, 'primitives': P}); return len(s.j['meshes']) - 1
    def ecrit(s, f):
        while len(s.b) % 4: s.b.append(0)
        s.j['buffers'] = [{'byteLength': len(s.b)}]; j = {k: v for k, v in s.j.items() if v != []}; d = json.dumps(j, separators=(',', ':')).encode(); d += b' ' * (-len(d) % 4); open(os.path.join(S, f), 'wb').write(struct.pack('<4sIII4s', b'glTF', 2, 28 + len(d) + len(s.b), len(d), b'JSON') + d + struct.pack('<I4s', len(s.b), b'BIN\0') + s.b); print(f, (28 + len(d) + len(s.b)) // 1024, 'Ko', sum(s.j['accessors'][p['indices']]['count'] // 3 for m in s.j['meshes'] for p in m['primitives']), 'triangles')
def prims(s, j, B, m, M=np.eye(4)):
    for p in j['meshes'][m]['primitives']:
        q = {k: acc(j, B, a) for k, a in p['attributes'].items() if k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')}
        for k in ('TEXCOORD_0', 'WEIGHTS_0'):
            if k in q and q[k].dtype.kind == 'u': q[k] = q[k].astype('f4') / np.iinfo(q[k].dtype).max
        q['POSITION'] = q['POSITION'] @ M[:3, :3].T + M[:3, 3]; q['NORMAL'] = q['NORMAL'] @ np.linalg.inv(M[:3, :3]); q['NORMAL'] /= np.linalg.norm(q['NORMAL'], axis=1)[:, None] + 1e-9; q['i'] = acc(j, B, p['indices']).astype('i8'); yield s.mat(j, B, p['material']), q
def matrice(n):
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    x, y, z, w = n.get('rotation', (0, 0, 0, 1)); R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]); M = np.eye(4); M[:3, :3] = R * np.array(n.get('scale', (1, 1, 1))); M[:3, 3] = n.get('translation', (0, 0, 0)); return M
def perso(f, sortie):
    j, B = lit(f); s = Sac(); G = {}; sk = j['skins'][0]; na = [n.get('name') for n in j['nodes']]
    for n in j['nodes']:
        if 'mesh' in n and 'skin' in n:
            q_ = j['skins'][n['skin']]['joints']; assert q_ == sk['joints'], f
            for m, q in prims(s, j, B, n['mesh']): G.setdefault(m, []).append(q)
    s.j['nodes'] = [{k: v for k, v in n.items() if k in ('name', 'translation', 'rotation', 'scale', 'children')} for n in j['nodes']]; garde = [i for i, n in enumerate(j['nodes']) if 'mesh' not in n]; re = {a: b for b, a in enumerate(garde)}
    s.j['nodes'] = [dict(s.j['nodes'][i], **({'children': [re[c] for c in s.j['nodes'][i]['children'] if c in re]} if 'children' in s.j['nodes'][i] else {})) for i in garde]
    for n in s.j['nodes']:
        if not n.get('children', 1): del n['children']
    s.j['skins'] = [{'joints': [re[i] for i in sk['joints']], 'inverseBindMatrices': s.acc(acc(j, B, sk['inverseBindMatrices']), 'MAT4', 5126)}]; s.j['nodes'].append({'name': 'peau', 'mesh': s.maille('peau', G), 'skin': 0})
    s.j['scenes'][0]['nodes'] = [re[i] for i in j['scenes'][0]['nodes'] if i in re] + [len(s.j['nodes']) - 1]; s.ecrit(sortie)
perso('Barbarian.glb', 'heros.glb'); perso('Skeleton_Minion.glb', 'sq-errant.glb'); perso('Skeleton_Rogue.glb', 'sq-vif.glb'); perso('Skeleton_Warrior.glb', 'sq-lourd.glb')
# mouvements
CLIPS = {'CombatMelee': ['Melee_1H_Attack_Slice_Diagonal', 'Melee_1H_Attack_Chop', 'Melee_2H_Attack_Spinning', 'Melee_Unarmed_Attack_Punch_A'], 'General': ['Idle_A', 'Hit_A', 'Death_A', 'PickUp', 'Throw'], 'MovementBasic': ['Running_A', 'Running_B', 'Walking_A'], 'Special': ['Skeletons_Awaken_Standing', 'Skeletons_Walking', 'Skeletons_Idle'], 'Tools': ['Holding_A', 'Holding_B', 'Holding_C'], 'Simulation': ['Cheering']}
s = Sac(); j0, _ = lit('Barbarian.glb'); os_ = [i for i, n in enumerate(j0['nodes']) if 'mesh' not in n]; re = {a: b for b, a in enumerate(os_)}; nom = {j0['nodes'][a]['name']: b for a, b in re.items()}
for i in os_:
    n = j0['nodes'][i]; m = {k: v for k, v in n.items() if k in ('name', 'translation', 'rotation')}; c = [re[c] for c in n.get('children', []) if c in re]; s.j['nodes'].append(dict(m, children=c) if c else m)
s.j['scenes'][0]['nodes'] = [re[i] for i in j0['scenes'][0]['nodes'] if i in re]; s.j['animations'] = []
for f, L in CLIPS.items():
    j, B = lit(f'Rig_Medium_{f}.glb')
    for a in j['animations']:
        if a['name'] not in L: continue
        A = {'name': a['name'], 'channels': [], 'samplers': []}; tps = {}
        for c in a['channels']:
            n = j['nodes'][c['target']['node']]['name']; p = c['target']['path']; sm = a['samplers'][c['sampler']]
            if n not in nom or p == 'scale' or (p == 'translation' and n not in ('hips', 'root')): continue
            v = acc(j, B, sm['output'])
            if sm.get('interpolation') == 'CUBICSPLINE': v = v[1::3]
            t = acc(j, B, sm['input'])
            if np.abs(v - v[0]).max() < 1e-4: v = v[:1]; t = t[:1]
            k = t.tobytes(); tps.setdefault(k, None)
            if tps[k] is None: tps[k] = s.acc(t, 'SCALAR', 5126, mm=True)
            A['samplers'].append({'input': tps[k], 'output': s.acc(v, 'VEC4' if p == 'rotation' else 'VEC3', 5126)}); A['channels'].append({'sampler': len(A['samplers']) - 1, 'target': {'node': nom[n], 'path': p}})
        s.j['animations'].append(A)
s.ecrit('mouvements.glb')
# décor et objets : une maille par modèle
s = Sac()
for f in ['Campfire_Base', 'Campfire_Logs', 'Tent', 'torch_lit', 'log_A', 'log_B', 'log_stacks', 'axe_1handed', 'Skeleton_Blade', 'Skeleton_Axe', 'Tree_1_A', 'Tree_2_A', 'Tree_3_A', 'Tree_4_A', 'Tree_4_B', 'Tree_Bare_1_A', 'Tree_Bare_2_A', 'Rock_1_A', 'Rock_1_C', 'Rock_3_A', 'Rock_3_C', 'Bush_1_A', 'Bush_2_A', 'Grass_1_A', 'Grass_2_A']:
    g = f if os.path.exists(os.path.join(E, f + '.gltf')) else f + '_Color1'; j, B = lit(g + '.gltf'); G = {}
    def va(i, M):
        n = j['nodes'][i]; M = M @ matrice(n)
        if 'mesh' in n:
            for m, q in prims(s, j, B, n['mesh'], M): G.setdefault(m, []).append(q)
        for c in n.get('children', []): va(c, M)
    for i in j['scenes'][0]['nodes']: va(i, np.eye(4))
    P = np.concatenate([q['POSITION'] for L in G.values() for q in L]); print(f'  {f:18s}', P.min(0).round(2), P.max(0).round(2), sum(len(q['i']) // 3 for L in G.values() for q in L), len(G))
    s.j['nodes'].append({'name': f, 'mesh': s.maille(f, G)}); s.j['scenes'][0]['nodes'].append(len(s.j['nodes']) - 1)
s.ecrit('decor.glb')
