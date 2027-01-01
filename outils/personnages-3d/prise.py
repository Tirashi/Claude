"""Main qui tient un manche : chaque phalange se plie jusqu'à toucher le manche, le pouce se referme de l'autre côté.
Calculé main gauche au repos (doigts vers +X, paume vers le bas, manche le long de Z), puis reflété pour la droite."""
from forge import *
from scipy.optimize import minimize
from scipy.spatial.transform import Rotation as Ro
DOIGTS = ('index', 'middle', 'ring', 'pinky')
def dseg(H, a, b):
    """distance dans le plan (x, y) de l'axe du manche à la phalange"""
    a, b, h = a[:2], b[:2], H[:2]; t = np.clip((h - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(h - a - t * (b - a))
class Prise:
    def __init__(s, rig, manche=.0145, doigt=.0110, pouce=.0122, paume=.0135, avance=-.020, axe=None):
        O = rig.pos; s.rig = rig; s.r = manche; y0, z0 = (1.441, -.066) if axe is None else axe; s.H = A(O['middle_01_l'][0] + avance, y0 - paume - manche - .0003, z0); s.M = {}; s.info = []
        for n in DOIGTS:
            L = [O[f'{n}_0{k}_l'] for k in (1, 2, 3)] + [O[f'{n}_04_leaf_l']]; p = L[0].copy(); tot = 0; an = []
            for i, mx in enumerate((92, 108, 80)):
                l = np.linalg.norm(L[i + 1] - L[i]); rd = doigt * (1.06, 1, .78)[i] * (.88 if n == 'pinky' else 1)
                for d in np.arange(0, mx + .1, .5):
                    a = math.radians(tot + d); q = p + l * A(math.cos(a), -math.sin(a), 0)
                    if d > (20 if i == 0 else 8) and dseg(s.H, p, q) <= manche + rd: break
                tot += d; p = q; an.append(float(d)); s.M[f'{n}_0{i + 1}'] = rot('z', -d)
            s.info.append(f'{n} {an}')
        # pouce : part du poing de Quaternius (Sword_Idle), puis se couche sur les phalanges de l'index et du majeur sans traverser le manche
        T = [O[f'thumb_0{k}_l'] for k in (1, 2, 3)] + [O['thumb_04_leaf_l']]; H = s.H; N = rig.j['nodes']; an = next(a for a in rig.j['animations'] if a['name'] == 'Sword_Idle'); ro = {N[c['target']['node']]['name']: acces(rig.j, rig.b, an['samplers'][c['sampler']]['output'])[0] for c in an['channels'] if c['target']['path'] == 'rotation'}; F = np.diag([-1., 1, 1]); G = rig.monde(next(i for i, x in enumerate(N) if x['name'] == 'hand_r'))[:3, :3]; ref = []; q = G
        for k in (1, 2, 3):
            i, x = next((i, x) for i, x in enumerate(N) if x['name'] == f'thumb_0{k}_r'); q = q @ matrice({**x, 'rotation': ro[x['name']].tolist()})[:3, :3]; ref.append(F @ q @ rig.monde(i)[:3, :3].T @ F)
        Ph = []
        for n in ('index', 'middle'):
            p = O[f'{n}_01_l'].copy(); R = np.eye(3)
            for k in (1, 2, 3): R = R @ s.M[f'{n}_0{k}']; b = O[f'{n}_0{k + 1}_l' if k < 3 else f'{n}_04_leaf_l']; e = p + R @ (b - O[f'{n}_0{k}_l']); Ph.append((n, k, p, e)); p = e
        s.Ph = Ph
        def pose(x):
            P = [T[0]]; m = [Ro.from_rotvec(x[3 * i:3 * i + 3]).as_matrix() @ ref[i] for i in range(3)]
            for i in range(3): P.append(P[-1] + m[i] @ (T[i + 1] - T[i]))
            return P, m
        def ecart(p, a, b): t = np.clip((p - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(p - a - t * (b - a))
        def cout(x):
            P, _ = pose(x); c = .00025 * (x @ x) + .0006 * sum(((x[3 * i:3 * i + 3] - x[3 * i - 3:3 * i]) ** 2).sum() for i in (1, 2))
            for k in range(3):
                for t in (.35, .7, 1):
                    p = mix(P[k], P[k + 1], t); c += 40 * min(0, np.linalg.norm((p - H)[:2]) - manche - pouce) ** 2; d = min(ecart(p, a, b) for _, _, a, b in Ph) - doigt * .93 - pouce * .74; c += (40 if d < 0 else 9 if k == 2 else 0) * d * d
            return c
        b = min((minimize(cout, np.r_[g, np.zeros(6)], method='BFGS') for g in ((0, 0, 0), (0, .3, 0), (.3, 0, 0), (0, 0, -.3))), key=lambda q: q.fun); s.P, m = pose(b.x)
        for i in range(3): s.M[f'thumb_0{i + 1}'] = m[i] if i == 0 else m[i - 1].T @ m[i]
        # pulpe du pouce dans la pose de repos : le côté qui regarde les doigts une fois le poing fermé
        c = np.mean([mix(a, e, .5) for n, k, a, e in Ph if k > 1], 0); d = s.P[3] - s.P[2]; d /= np.linalg.norm(d); v = c - mix(s.P[2], s.P[3], .5); v -= d * (v @ d); s.pulpe = m[2].T @ (v / np.linalg.norm(v))
        s.info.append('pouce ' + str([round(float(min(ecart(p, a, e) for _, _, a, e in Ph) - doigt * .93 - pouce * .74) * 1000, 1) for p in (mix(s.P[2], s.P[3], .5), s.P[3])]) + ' mm des doigts, ' + str([round(float(np.linalg.norm((p - H)[:2]) - manche - pouce) * 1000, 1) for p in s.P[1:]]) + ' mm du manche ; ' + str(np.round(s.P, 3).tolist()))
    def noeuds(s, cotes=('l', 'r')):
        """rotations locales des os des doigts, à écrire dans le modèle"""
        from mathutils import Matrix; out = {}; F = np.diag([-1., 1, 1])
        for i, x in enumerate(s.rig.j['nodes']):
            n = x['name']
            if n[:-2] in s.M and n[-1] in cotes and n[-2] == '_':
                M_ = s.M[n[:-2]]; M_ = F @ M_ @ F if n[-1] == 'r' else M_; P = s.rig.monde(s.rig.par[i])[:3, :3]; q = Matrix((P.T @ M_ @ P @ matrice(x)[:3, :3]).tolist()).to_quaternion(); out[n] = [q.x, q.y, q.z, q.w]
        return out
if __name__ == '__main__':
    import sys
    for k in ({}, dict(manche=.013, doigt=.0066, pouce=.0075, paume=.010)): print('\n'.join(Prise(Rig(sys.argv[1]), **k).info))
