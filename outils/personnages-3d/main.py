"""Main gantée : la vraie main de MakeHuman (CC0), montée os par os sur le squelette de Quaternius, bras en croix et doigts tendus."""
from tete import *
import json
class MainMH:
    def __init__(s, t, rig, prise, x0=.655, gonfle=.0012, epais=1.09):
        W = json.load(open(s_(t) + '/rigs/standard/weights.game_engine.json'))['weights']; O = rig.pos; V = t.V; J = lambda n: V[sorted({a[0] for f in t.G['joint-l-' + n] for a in f})].mean(0)
        nom = ['lowerarm_l', 'hand_l'] + [f'{d}_0{k}_l' for d in ('thumb',) + DOIGTS_ for k in (1, 2, 3)]; w = np.zeros((len(V), len(nom)))
        for n, L in W.items():
            q = n if n in nom else 'lowerarm_l' if n.startswith('lowerarm') and n.endswith('_l') else None
            if q:
                for i, x in L: w[int(i), nom.index(q)] += x
        F = [f for f in t.G['body'] if all(w[a[0]].sum() > .55 for a in f)]; i = sorted({a[0] for f in F for a in f}); r = {a: k for k, a in enumerate(i)}; Q = [[r[a[0]] for a in f] for f in F]; P = V[i]; w = w[i]; w /= w.sum(1, keepdims=True)
        un_ = lambda v: v / np.linalg.norm(v); orth = lambda v, d: un_(v - d * (v @ d))
        def repere(d, l): d = un_(d); l = orth(l, d); return np.stack([d, np.cross(l, d), l], 1)      # le long, dessus, côté index
        m = {n: J(f'finger-{k}-1') for k, n in enumerate(DOIGTS_, 2)}; po = J('hand'); lat = m['index'] - m['pinky']; A_ = {}
        ta = {n: O[f'{n}_01_l'] for n in DOIGTS_}; tp = O['hand_l']; ex = lambda D, o: np.mean([np.linalg.norm(D[n] - o) for n in DOIGTS_]); Lx = ex(ta, tp) / ex(m, po); Lz = np.linalg.norm(ta['index'] - ta['pinky']) / np.linalg.norm(lat); c = (Lx * Lz) ** .5 * epais; s.ech = (Lx, Lz, c)
        def carte(a, Ra, b, Rb, e): M = Rb @ np.diag(e) @ Ra.T; return lambda X: (X - a) @ M.T + b
        Rm = repere(np.mean(list(m.values()), 0) - po, lat); Rt = repere(np.mean(list(ta.values()), 0) - tp, A(0, 0, 1)); A_['hand_l'] = carte(po, Rm, tp, Rt, (Lx, c, Lz))
        el = J('elbow'); d = po - el; A_['lowerarm_l'] = carte(po, repere(d, Rm[:, 2]), tp, repere(tp - O['lowerarm_l'], A(0, 0, 1)), ((tp - O['lowerarm_l'])[0] / np.linalg.norm(d), c, c))
        for k, n in enumerate(('thumb',) + DOIGTS_, 1):
            a = [J(f'finger-{k}-{q}') for q in (1, 2, 3, 4)]; b = [O[f'{n}_0{q}_l'] for q in (1, 2, 3)] + [O[f'{n}_04_leaf_l']]
            if n == 'thumb': pli = orth(a[3] - a[2], un_(a[2] - a[1])); cote = lambda d, p: np.cross(p, d); la = [cote(un_(a[q + 1] - a[q]), pli) for q in range(3)]; lb = [cote(un_(b[q + 1] - b[q]), prise.pulpe) for q in range(3)]
            else: la = [Rm[:, 2]] * 3; lb = [A(0, 0, 1)] * 3
            for q in range(3): A_[f'{n}_0{q + 1}_l'] = carte(a[q], repere(a[q + 1] - a[q], la[q]), b[q], repere(b[q + 1] - b[q], lb[q]), (np.linalg.norm(b[q + 1] - b[q]) / np.linalg.norm(a[q + 1] - a[q]), c, c))
        X = sum(w[:, [k]] * A_[n](P) for k, n in enumerate(nom)); s.T0 = Q
        # deux passes de lissage (le cuir efface ongles et plis), puis une subdivision
        E = {(f[k], f[(k + 1) % len(f)]) for f in Q for k in range(len(f))}; E = np.array(sorted(E | {(b, a) for a, b in E})); g = np.bincount(E[:, 0], minlength=len(X))
        for lam in (.5, -.52) * 2: Y = np.zeros_like(X); np.add.at(Y, E[:, 0], X[E[:, 1]]); X = X + lam * (Y / g[:, None] - X)
        uv = np.zeros((sum(map(len, Q)), 2)); X2, T, _, N = t.lisse(X, Q, uv); WW = np.stack([t.lisse(np.stack([w[:, k], w[:, k] * 0, w[:, k] * 0], 1), Q, uv)[0][:, 0] for k in range(len(nom))], 1); WW = np.clip(WW, 0, 1); WW /= WW.sum(1, keepdims=True)
        X2 = X2 + N * gonfle; ok = X2[T][:, :, 0].min(1) > x0; T = T[ok]; u, inv = np.unique(T, return_inverse=True); s.V, s.T, s.W, s.N, s.nom = X2[u], inv.reshape(-1, 3), WW[u], N[u], nom
        for n in DOIGTS_ + ('thumb',):
            z = []
            for q in (1, 2, 3):
                a, b = O[f'{n}_0{q}_l'], O[f'{n}_0{q + 1}_l' if q < 3 else f'{n}_04_leaf_l']; d = un_(b - a); h = (s.V - a) @ d / np.linalg.norm(b - a); e = (h > .35) & (h < .65) & (s.W[:, nom.index(f'{n}_0{q}_l')] > .8); z.append(round(float(np.linalg.norm((s.V[e] - a) - ((s.V[e] - a) @ d)[:, None] * d, axis=1).mean()) * 1000, 1) if e.any() else None)
            print('rayons', n, z, 'mm')
        print('main', len(s.T), 'triangles, échelles', np.round(s.ech, 4))
    def pose(s, h, coul, mat, peint=None):
        W = s.W; rig = h.rig
        def os(V):
            sg = np.sign(V[:, 0].mean()); i = cKDTree(s.V * [sg, 1, 1]).query(V)[1]; R = np.zeros((len(V), len(rig.noms)))
            for k, n in enumerate(s.nom): R[:, rig.ix[n if sg > 0 else n[:-1] + 'r']] += W[i, k]
            return R
        for sg in (1, -1): h.piece('gant' + ('' if sg > 0 else '_r'), s.V * [sg, 1, 1], s.T[:, ::sg], coul, os=os, mat=mat, tri=10 ** 9, normales=s.N * [sg, 1, 1], bord=.12, peint=peint)
DOIGTS_ = ('index', 'middle', 'ring', 'pinky')
def s_(t): return t.d
