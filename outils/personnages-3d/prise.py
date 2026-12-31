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
    def __init__(s, rig, manche=.0145, doigt=.0100, pouce=.0118, paume=.0135, avance=-.020):
        O = rig.pos; s.rig = rig; s.r = manche; s.H = A(O['middle_01_l'][0] + avance, 1.441 - paume - manche - .0003, -.066); s.M = {}; s.info = []
        for n in DOIGTS:
            L = [O[f'{n}_0{k}_l'] for k in (1, 2, 3)] + [O[f'{n}_04_leaf_l']]; p = L[0].copy(); tot = 0; an = []
            for i, mx in enumerate((92, 108, 80)):
                l = np.linalg.norm(L[i + 1] - L[i]); rd = doigt * (1, .95, .88)[i] * (.88 if n == 'pinky' else 1)
                for d in np.arange(0, mx + .1, .5):
                    a = math.radians(tot + d); q = p + l * A(math.cos(a), -math.sin(a), 0)
                    if d > (20 if i == 0 else 8) and dseg(s.H, p, q) <= manche + rd: break
                tot += d; p = q; an.append(float(d)); s.M[f'{n}_0{i + 1}'] = rot('z', -d)
            s.info.append(f'{n} {an}')
        T = [O[f'thumb_0{k}_l'] for k in (1, 2, 3)] + [O['thumb_04_leaf_l']]; H = s.H; R = manche + pouce
        def pose(x):
            Rr = np.eye(3); P = [T[0]]; m = []
            for i in range(3): m.append(Ro.from_rotvec(x[3 * i:3 * i + 3]).as_matrix()); Rr = Rr @ m[-1]; P.append(P[-1] + Rr @ (T[i + 1] - T[i]))
            return P, m
        def cout(x):
            P, _ = pose(x); c = .0002 * (x[:3] @ x[:3]) + .0004 * (x[3:] @ x[3:])
            for k in range(1, 3):
                for t in (0, .33, .66, 1):
                    p = mix(P[k], P[k + 1], t); d = np.linalg.norm((p - H)[:2]) - R; c += (30 if d < 0 else (3 if k == 2 else .5)) * d * d; c += 60 * max(0, -.014 - p[2]) ** 2 + 60 * max(0, p[2] + .007) ** 2
            return c + 8 * ((P[3] - (H + A(.013, -.024, 0)))[:2] ** 2).sum() + 6 * (P[3][2] + .0105) ** 2
        b = min((minimize(cout, np.r_[g, np.zeros(6)], method='BFGS') for g in ((0, 0, 0), (0, .5, 0), (.4, .4, 0), (0, .4, -.5))), key=lambda q: q.fun); s.P, m = pose(b.x)
        for i in range(3): s.M[f'thumb_0{i + 1}'] = m[i]
        s.info.append('pouce ' + str([round(float(np.linalg.norm((p - H)[:2]) - R) * 1000, 1) for p in s.P[1:]]) + ' mm du manche, z ' + str([round(float(p[2]), 3) for p in s.P[1:]]))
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
