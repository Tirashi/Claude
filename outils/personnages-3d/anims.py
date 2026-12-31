"""Choisit et allège les mouvements de Quaternius (CC0). python anims.py <UAL1.glb> <UAL2.glb> <sortie.glb>
Les doigts sont remplacés par une main fermée (prise d'un manche) ; les pistes immobiles sont retirées."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forge import *
CLIPS = {1: ['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sword_Attack', 'Death01'], 2: ['Idle_Shield_Loop', 'Sword_Regular_Combo', 'Zombie_Idle_Loop', 'Zombie_Walk_Fwd_Loop']}
def qm(a, b): x, y, z, w = a; X, Y, Z, W_ = b; return A(w * X + x * W_ + y * Z - z * Y, w * Y - x * Z + y * W_ + z * X, w * Z + x * Y - y * X + z * W_, w * W_ - x * X - y * Y - z * Z)
def qmat(m):
    from mathutils import Matrix; q = Matrix(m.tolist()).to_quaternion(); return A(q.x, q.y, q.z, q.w)
if __name__ == '__main__':
    R = {k: Rig(sys.argv[k]) for k in (1, 2)}; e = Ecrit(); L, r = noeuds(R[1]); ix = {x['name']: i for i, x in enumerate(L)}; AN = []
    PRISE = {}
    for i, x in enumerate(R[1].j['nodes']):
        n = x['name']
        if n[-2:] in ('_l', '_r') and n.split('_')[0] in ('index', 'middle', 'ring', 'pinky', 'thumb') and 'leaf' not in n:
            s = 1 if n.endswith('_l') else -1; k = int(n.split('_')[1]); P = R[1].monde(R[1].par[i])[:3, :3]
            if n.startswith('thumb'): M = rot('y', s * [0, 28, 30, 25][k]) @ rot('x', [0, 38, 0, 0][k])
            else: M = rot('z', -s * [0, 62, 82, 55][k])
            PRISE[n] = qmat(P.T @ M @ P @ matrice(x)[:3, :3])
    for k, noms in CLIPS.items():
        j, b, N = R[k].j, R[k].b, R[k].j['nodes']
        for a in j['animations']:
            if a['name'] not in noms: continue
            ch, sa, T = [], [], {}
            for c in a['channels']:
                n = N[c['target']['node']]['name']; q = c['target']['path']; s = a['samplers'][c['sampler']]
                if q == 'scale' or n not in ix or n in PRISE or 'leaf' in n: continue
                v = acces(j, b, s['output']); t = acces(j, b, s['input']); base = np.array(L[ix[n]].get(q, [0, 0, 0] if q == 'translation' else [0, 0, 0, 1]))
                if q == 'translation' and n not in ('pelvis', 'root'): continue
                if a['name'].startswith('Zombie') and n in ('neck_01', 'Head') and q == 'rotation': v = np.array([qm(x, A(math.sin(math.radians(-13)), 0, 0, math.cos(math.radians(13)))) for x in v.astype(float)])   # le crâne regarde devant lui
                if np.abs(v - v[0]).max() < 1e-4: v, t = v[:1], t[:1]
                if t.tobytes() not in T: T[t.tobytes()] = e.acc(t.astype(np.float32), 5126, 'SCALAR', mm=True)
                sa.append(dict(input=T[t.tobytes()], output=e.acc(v.astype(np.float32), 5126, 'VEC3' if q == 'translation' else 'VEC4'))); ch.append(dict(sampler=len(sa) - 1, target=dict(node=ix[n], path=q)))
            t0 = e.acc(np.zeros((1, 1), np.float32), 5126, 'SCALAR', mm=True)
            for n, q in PRISE.items(): sa.append(dict(input=t0, output=e.acc(q[None].astype(np.float32), 5126, 'VEC4'))); ch.append(dict(sampler=len(sa) - 1, target=dict(node=ix[n], path='rotation')))
            AN.append(dict(name=a['name'], channels=ch, samplers=sa)); print(a['name'], len(ch), 'pistes')
    e.fin(sys.argv[3], dict(scene=0, scenes=[dict(nodes=[ix['Armature']])], nodes=L, animations=AN))
