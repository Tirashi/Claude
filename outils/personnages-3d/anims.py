"""Choisit et allège les mouvements de Quaternius (CC0). python anims.py <UAL1.glb> <UAL2.glb> <sortie.glb> [dossier Rig_Medium de KayKit, pour l'arc]
Les pistes des doigts sont retirées : la prise est propre à chaque modèle (prise.py) ; les pistes immobiles sont retirées."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forge import *
CLIPS = {1: ['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sword_Attack', 'Death01', 'Punch_Cross'], 2: ['Idle_Shield_Loop', 'Sword_Regular_Combo', 'Zombie_Idle_Loop', 'Zombie_Walk_Fwd_Loop']}
def qm(a, b): x, y, z, w = a; X, Y, Z, W_ = b; return A(w * X + x * W_ + y * Z - z * Y, w * Y - x * Z + y * W_ + z * X, w * Z + x * Y - y * X + z * W_, w * W_ - x * X - y * Y - z * Z)
def qmat(m):
    from mathutils import Matrix; q = Matrix(m.tolist()).to_quaternion(); return A(q.x, q.y, q.z, q.w)
if __name__ == '__main__':
    R = {k: Rig(sys.argv[k]) for k in (1, 2)}; e = Ecrit(); L, r = noeuds(R[1]); ix = {x['name']: i for i, x in enumerate(L)}; AN = []
    DOIGT = lambda n: n.split('_')[0] in ('index', 'middle', 'ring', 'pinky', 'thumb')   # les doigts sont réglés dans chaque modèle (prise.py)
    for k, noms in CLIPS.items():
        j, b, N = R[k].j, R[k].b, R[k].j['nodes']
        for a in j['animations']:
            if a['name'] not in noms: continue
            ch, sa, T = [], [], {}
            for c in a['channels']:
                n = N[c['target']['node']]['name']; q = c['target']['path']; s = a['samplers'][c['sampler']]
                if q == 'scale' or n not in ix or DOIGT(n) or 'leaf' in n: continue
                v = acces(j, b, s['output']); t = acces(j, b, s['input']); base = np.array(L[ix[n]].get(q, [0, 0, 0] if q == 'translation' else [0, 0, 0, 1]))
                if q == 'translation' and n not in ('pelvis', 'root'): continue
                if a['name'].startswith('Zombie') and n in ('neck_01', 'Head') and q == 'rotation': v = np.array([qm(x, A(math.sin(math.radians(-13)), 0, 0, math.cos(math.radians(13)))) for x in v.astype(float)])   # le crâne regarde devant lui
                if np.abs(v - v[0]).max() < 1e-4: v, t = v[:1], t[:1]
                if t.tobytes() not in T: T[t.tobytes()] = e.acc(t.astype(np.float32), 5126, 'SCALAR', mm=True)
                sa.append(dict(input=T[t.tobytes()], output=e.acc(v.astype(np.float32), 5126, 'VEC3' if q == 'translation' else 'VEC4'))); ch.append(dict(sampler=len(sa) - 1, target=dict(node=ix[n], path=q)))
            AN.append(dict(name=a['name'], channels=ch, samplers=sa)); print(a['name'], len(ch), 'pistes')
    if len(sys.argv) > 4:
        import kaykit as K; kay = K.Kay(sys.argv[4] + '/Rig_Medium_CombatRanged.glb')
        for nom, suite in K.ARC.items():
            T, Q, B = K.porte(R[1], kay, suite); t = e.acc(T[:, None].astype(np.float32), 5126, 'SCALAR', mm=True); ch, sa = [], []
            for n, v, q in [(n, v, 'rotation') for n, v in Q.items()] + [('pelvis', B, 'translation')]: sa.append(dict(input=t, output=e.acc(v.astype(np.float32), 5126, 'VEC4' if q == 'rotation' else 'VEC3'))); ch.append(dict(sampler=len(sa) - 1, target=dict(node=ix[n], path=q)))
            AN.append(dict(name=nom, channels=ch, samplers=sa)); print(nom, round(T[-1], 2), 's')
    e.fin(sys.argv[3], dict(scene=0, scenes=[dict(nodes=[ix['Armature']])], nodes=L, animations=AN))
