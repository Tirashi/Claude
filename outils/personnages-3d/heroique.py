"""Style héroïque : proportions exagérées, corps entier de MakeHuman (CC0) sur le squelette de Quaternius, textures peintes par calcul."""
from tete import *
from main import *
import json, copy, io
from scipy.ndimage import map_coordinates, distance_transform_edt, gaussian_filter
un_ = lambda v: v / (np.linalg.norm(v) + 1e-12)
def tourne(a, b):
    """plus petite rotation qui amène a sur b"""
    a, b = un_(a), un_(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
# ---------- squelette ----------
def place(rig, pos):
    """copie du squelette avec d'autres longueurs d'os (mêmes orientations : les mouvements restent valables)"""
    r = copy.copy(rig); r.j = {**rig.j, 'nodes': copy.deepcopy(rig.j['nodes'])}; N = r.j['nodes']
    for i, x in enumerate(N):
        if x['name'] in pos and i in rig.par and N[rig.par[i]]['name'] in rig.pos: q = N[rig.par[i]]['name']; x['translation'] = (rig.monde(rig.par[i])[:3, :3].T @ (pos[x['name']] - pos.get(q, rig.pos[q]))).tolist()
    r.pos = {x['name']: r.monde(i)[:3, 3] for i, x in enumerate(N)}; return r
def heros_ech(femme=False):
    """échelle de chaque os (x, y, z, bras en croix) : petite tête, longues jambes, mains et bottes un peu fortes. Homme : carrure athlétique, pas plus (trop d'épaules refusé le 01/01)"""
    f = femme; E = {'Head': (1.0,) * 3 if f else (.99,) * 3, 'neck_01': (1.0, .98, 1.0) if f else (1.08, .98, 1.06), 'spine_03': (1.04, 1.03, 1.05) if f else (1.12, 1.05, 1.08), 'spine_02': (.93, 1.04, .95) if f else (1.05, 1.03, 1.02), 'spine_01': (.87, 1.03, .91) if f else (1.0, 1.0, .99), 'pelvis': (1.06, 1, 1.05) if f else (1.05, 1, 1.04)}
    for k, a, b in (('clavicle', (1.0, 1.0, 1.0), (1.03, 1.02, 1.03)), ('upperarm', (1.0, 1.06, 1.06), (1.02, 1.13, 1.12)), ('lowerarm', (1.02, 1.12, 1.12), (1.03, 1.20, 1.18)), ('hand', (1.16,) * 3, (1.20,) * 3), ('thigh', (1.04, 1.10, 1.04), (1.10, 1.07, 1.10)), ('calf', (1.10, 1.12, 1.10), (1.16, 1.10, 1.16)), ('foot', (1.10,) * 3, (1.15,) * 3), ('ball', (1.10,) * 3, (1.15,) * 3)): E[k + '_l'] = E[k + '_r'] = a if f else b
    return E
class Chaine:
    def __init__(s, rig, E):
        s.a = rig; N = rig.j['nodes']; s.E = {}; pos = {}
        def va(i, o, e): n = N[i]['name']; s.E[n] = A(*E.get(n, e)); pos[n] = o; [va(c, o + s.E[n] * (rig.pos[N[c]['name']] - rig.pos[n]), s.E[n] if n[:4] in ('hand', 'thum', 'inde', 'midd', 'ring', 'pink', 'ball') else A(1, 1, 1)) for c in N[i].get('children', []) if 'mesh' not in N[c]]
        va(next(i for i, x in enumerate(N) if x['name'] == 'root'), rig.pos['root'].copy(), A(1, 1, 1)); f = 'foot_l'; dy = -(pos[f][1] - s.E[f][1] * rig.pos[f][1])
        for n in pos: pos[n] = pos[n] + (A(0, dy, 0) if n != 'root' else 0)
        s.b = place(rig, pos); s.hanche = float(s.b.pos['pelvis'][1] / rig.hanche0 if hasattr(rig, 'hanche0') else s.b.pos['pelvis'][1] / rig.pos['pelvis'][1])
    def __call__(s, V, W):
        X = np.zeros_like(V)
        for k, n in enumerate(s.a.noms): X += W[:, [k]] * (s.E[n] * (V - s.a.pos[n]) + s.b.pos[n])
        return X
# ---------- corps de MakeHuman ----------
class Corps:
    """t : Tete(…, entier=True) ; c : mètres par décimètre de MakeHuman"""
    def __init__(s, t, rig, c=.1):
        G = json.load(open(t.d + '/rigs/standard/weights.game_engine.json'))['weights']; B = json.load(open(t.d + '/rigs/standard/rig.game_engine.json')); B = B.get('bones', B); nom = lambda n: 'Head' if n == 'head' else n; J = {}; Q = {}
        for n, b in B.items():
            if n == 'Root': continue
            for k, d in (('head', J), ('tail', Q)):
                g = b[k]; d[nom(n)] = t.V[sorted({a[0] for f in t.G[g['cube_name']] for a in f})].mean(0) if g.get('strategy') == 'CUBE' or 'cube_name' in g else A(*g['default_position'])
        s.J = J; s.c = c; W = np.zeros((len(t.V), len(rig.noms)))
        for n, L in G.items():
            if nom(n) in rig.ix:
                for i, x in L: W[int(i), rig.ix[nom(n)]] += x
        W /= W.sum(1, keepdims=True) + 1e-12; s.W0 = W; N = rig.j['nodes']; bas = t.V[sorted({a[0] for f in t.G['body'] for a in f}), 1].min(); pos = {}; s.R = {}; s.t = t
        lat = {}
        for q, sg in (('l', 1), ('r', -1)): h, m = J['hand_' + q], np.mean([J[f'{d}_01_{q}'] for d in DOIGTS_], 0); l = J['index_01_' + q] - J['pinky_01_' + q]; x = un_(m - h); l = un_(l - x * (l @ x)); lat[q] = np.stack([x, np.cross(l, x), l], 1)
        def suite(n): return {'upperarm': 'lowerarm', 'lowerarm': 'hand', 'thigh': 'calf', 'calf': 'foot', 'foot': 'ball'}.get(n[:-2])
        def va(i):
            n = N[i]['name']; p = N[rig.par[i]]['name'] if i in rig.par else None; pos[n] = A(0, 0, 0) if n == 'root' else (pos[p] + (s.R[p] @ (J[n] - J[p]) * c if p in J and n in J else (rig.pos[n] - rig.pos[p]) * c / .1) if p != 'root' else (J[n] - A(0, bas, J['Head'][2])) * c); R = s.R.get(p, np.eye(3)) if n[:4] in ('thum', 'inde', 'midd', 'ring', 'pink', 'ball') else np.eye(3); k = suite(n); q = n[-1]
            if k: R = tourne(J[f'{k}_{q}'] - J[n], rig.pos[f'{k}_{q}'] - rig.pos[n])
            if n[:4] == 'hand' or n[:8] == 'lowerarm':
                sg = 1 if q == 'l' else -1; M = lat[q]; d = un_(J['hand_' + q] - J[n]) if n[:4] != 'hand' else M[:, 0]; l = un_(M[:, 2] - d * (M[:, 2] @ d)); F = np.stack([d, np.cross(l, d), l], 1); s2 = np.stack([A(sg, 0, 0), np.cross(A(0, 0, 1), A(sg, 0, 0)), A(0, 0, 1)], 1); R = s2 @ F.T
            if n[:-2][:-3] in DOIGTS_ and n in J and n[-4] in '123': R = tourne(Q[n] - J[n], A(1 if q == 'l' else -1, 0, 0) * 1.0) @ np.eye(3) if False else (lambda R0: tourne(R0 @ (Q[n] - J[n]), A(1 if q == 'l' else -1, 0, 0)) @ R0)(s.R['hand_' + q])
            if n.startswith('thumb') and n in J: R = (lambda R0: tourne(R0 @ (Q[n] - J[n]), rig.pos[n.replace('_0' + n[-3], '_0' + str(int(n[-3]) + 1)) if n[-3] != '3' else 'thumb_04_leaf_' + q] - rig.pos[n]) @ R0)(s.R['hand_' + q])
            s.R[n] = R; [va(k) for k in N[i].get('children', []) if 'mesh' not in N[k]]
        va(next(i for i, x in enumerate(N) if x['name'] == 'root')); s.rig = place(rig, pos); s.rig.hanche0 = rig.pos['pelvis'][1]; s.kd = cKDTree(t.V[:13380]); s.P0 = s.met(t.V, W); b = np.arange(13380); s.rig.P = s.P0[b]; s.rig.W = W[b]; t.monde = lambda p: (np.asarray(p) - J['Head']) * c + s.rig.pos['Head']
    def met(s, V, W):
        X = np.zeros_like(V)
        for n, k in s.rig_ix(): 
            if n in s.J: X += W[:, [k]] * ((V - s.J[n]) @ s.R[n].T * s.c + s.pos_(n))
        return X
    def rig_ix(s): return s.rig.ix.items()
    def pos_(s, n): return s.rig.pos[n]
    def poids0(s, P): d, i = s.kd.query(P, 4); g = 1 / (d + 1e-4) ** 2; W = (s.W0[i] * g[:, :, None]).sum(1); return W / W.sum(1, keepdims=True)
# ---------- découpe et coques ----------
def coupe(V, T, f, *attr):
    """garde f > 0, coupe nette dans les triangles ; attr : tableaux par sommet interpolés"""
    V, T = np.asarray(V, float), np.asarray(T); d = np.where(np.abs(f) < 1e-9, 1e-9, f); s = d > 0; n = s[T].sum(1); X = [V] + [np.asarray(a, float) for a in attr]; neuf = [[] for _ in X]; ix = {}; O = [T[n == 3]]
    def pt(a, b):
        k = (min(a, b), max(a, b))
        if k not in ix:
            u = d[a] / (d[a] - d[b]); ix[k] = len(V) + len(ix)
            for L, x in zip(neuf, X): L.append(mix(x[a], x[b], u))
        return ix[k]
    N = []
    for t in T[(n == 1) | (n == 2)]:
        k = next(i for i in range(3) if s[t[i]] != s[t[(i + 1) % 3]] and s[t[i]] != s[t[(i + 2) % 3]]); a, b, c = t[k], t[(k + 1) % 3], t[(k + 2) % 3]; p, q = pt(a, b), pt(a, c)
        N += [(a, p, q)] if s[a] else [(p, b, c), (p, c, q)]
    T = np.concatenate(O + ([np.array(N)] if N else [])); X = [np.concatenate([x, np.array(L)]) if L else x for x, L in zip(X, neuf)]; u, inv = np.unique(T, return_inverse=True); return [X[0][u], inv.reshape(-1, 3)] + [x[u] for x in X[1:]]
def bords(T):
    """boucles du bord libre, en listes de sommets"""
    from collections import Counter
    E = [(a, b) for t in T.tolist() for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))]; C = Counter(tuple(sorted(e)) for e in E); suiv = {a: b for a, b in E if C[tuple(sorted((a, b)))] == 1}; L = []
    while suiv:
        a = next(iter(suiv)); l = [a]
        while a in suiv: a = suiv.pop(a); l.append(a)
        if len(l) > 8: L.append(l)
    return L
def voisin(T, n): E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]]); return E, np.maximum(np.bincount(E[:, 0], minlength=n), 1)[:, None]
def adoucit(V, T, n=1, lam=.5):
    E, g = voisin(T, len(V))
    for _ in range(n): Y = np.zeros_like(V); np.add.at(Y, E[:, 0], V[E[:, 1]]); V = V + lam * (Y / g - V)
    return V
def normales_(V, T): F = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V); [np.add.at(N, T[:, k], F) for k in range(3)]; return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)
# ---------- peinture ----------
_B = np.random.RandomState(5).rand(64, 64, 64).astype(np.float32)
def vn(P, f=1):
    """bruit lisse 0..1 ; f : fréquence (nombre ou triplet)"""
    Q = (P * np.asarray(f, float) + 7.3); i = np.floor(Q); u = Q - i; u = u * u * (3 - 2 * u); return map_coordinates(_B, (i + u).T, order=1, mode='grid-wrap')
def fbm(P, f, n=3): return sum(vn(P * 2 ** k, f) / 2 ** k for k in range(n)) / sum(1 / 2 ** k for k in range(n))
LUM = un_(A(-.35, .85, .45))
MODELE = [.85]   # force des ombres peintes sur la peau (plus douce pour la femme)
class Texels: pass
def rasterise(uv, Z, sauf=10 ** 9):
    """uv (T, 3, 2) -> numéro de triangle et coordonnées barycentriques par texel"""
    p = uv * Z - .5; p[..., 1] = Z - 1 - p[..., 1]; tri = np.full(Z * Z, -1, np.int32); ba = np.zeros((Z * Z, 3), np.float32); lo = np.floor(p.min(1)).astype(int); ta = (np.ceil(p.max(1)).astype(int) - lo + 1).max(1); av = 0
    for n in (3, 5, 8, 12, 20, 32, 64, 128, 256, 512, Z):
        I = np.nonzero((ta > av) & (ta <= n))[0]; av = n; g = np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2)
        for q in range(0, len(I), max(1, 3000000 // (n * n))):
            i = I[q:q + max(1, 3000000 // (n * n))]; X = lo[i][:, None] + g; a, b, c = p[i, 0][:, None], p[i, 1][:, None], p[i, 2][:, None]; cr = lambda u, v: u[..., 0] * v[..., 1] - u[..., 1] * v[..., 0]; D = cr(b - a, c - a); D = np.where(np.abs(D) < 1e-9, 1e-9, D); w1 = cr(X - a, c - a) / D; w2 = cr(b - a, X - a) / D; w = np.stack([1 - w1 - w2, w1, w2], -1); ok = (w > -.02 - .25 / n).all(-1) & (X >= 0).all(-1) & (X < Z).all(-1); k, m = np.nonzero(ok); x = X[k, m]; ix = x[:, 1] * Z + x[:, 0]; ww = np.clip(w[k, m], 0, 1); tri[ix] = i[k]; ba[ix] = ww / ww.sum(1, keepdims=True)
    vu = np.zeros(len(uv), bool); vu[tri[tri >= 0]] = True; i = np.nonzero(~vu)[0]; i = i[i < sauf]; q = np.clip(np.floor(p[i].mean(1) + .5).astype(int), 0, Z - 1); ix = q[:, 1] * Z + q[:, 0]; tri[ix] = i; ba[ix] = 1 / 3; return tri, ba   # aucun triangle sans couleur
def peindre(x, mat, c):
    """la « main » du style : x porte P (repos), N, ao, cv (arêtes), uv ; renvoie couleur, relief (m), rugosité, métal"""
    P, N, n = x.P, x.N, len(x.P); H = np.zeros(n); r = np.full(n, .8); m = np.zeros(n); k_plis = 0; torse_ = ls(.42, .24, np.abs(P[:, 0])); haut = N @ LUM; g3 = lambda v: v[:, None]
    T1 = LUM - N * haut[:, None]; e = .0035
    if mat in ('tissu', 'mat', 'laine'):
        bras_ = np.abs(P[:, 0]) > .24; q = np.where(bras_[:, None], P[:, [1, 0, 2]], P); f = lambda q: .010 * (1 - np.abs(2 * vn(q, (26, 6, 26)) - 1)) ** 2 + .0045 * (1 - np.abs(2 * vn(q + 3, (60, 13, 60)) - 1)) ** 2; H = f(q); t1 = np.where(bras_[:, None], T1[:, [1, 0, 2]], T1); s = (f(q - t1 * e) - f(q + t1 * e)) / (2 * e); c = c * g3(1 + np.clip(s * .85, -.42, .50)) * g3(.80 + .32 * H / .012); r[:] = .92
        c = c * g3(.93 + .14 * vn(P, 900)); H = H + .0007 * vn(P, (1300, 420, 1300))
    elif mat == 'cuir':
        f = lambda q: .0022 * vn(q, 42) + .0016 * np.sqrt(np.abs(vn(q @ TO, 130) + .5 * vn(q[:, [2, 0, 1]] @ TO, 210) - .75)); H = f(P); s = (f(P - T1 * e) - f(P + T1 * e)) / (2 * e); c = c * g3(1 + np.clip(s * 1.1, -.4, .45)); us = ls(.52, .74, fbm(P, 16)); c = mix(c, c * A(1.55, 1.42, 1.25) + .02, g3(.42 * us)); r = .62 - .16 * us
    elif mat in ('metal', 'lame'):
        t = haut + .16 * (fbm(P, 11) - .5) + .05 * (vn(P, 70) - .5); ra = np.interp(t, [-1, -.35, -.05, .08, .30, .52, .62, .85, 1], [.34, .40, .55, .30, .62, .92, 1.45, 1.10, .95]); c = c * g3(ra) * (A(.90, .97, 1.10) + g3(ls(-.1, -.7, t)) * A(.25, .10, -.15)); ry = ls(.74, .80, vn(P @ TO, (420, 26, 160))); c = c * g3(1 + .35 * ry); ro = ls(.56, .80, fbm(P, 19)) * ls(1.0, .55, x.ao); c = mix(c, srgb('5a3a25'), g3(.40 * ro)); H = .0014 * vn(P, 38); r = .42 + .3 * ro; m[:] = .55
    elif mat == 'maille':
        q = np.where((np.abs(N[:, 0]) > np.abs(N[:, 2]))[:, None], P[:, [2, 1, 0]], P)[:, :2] / A(.0125, .0100); l = np.floor(q[:, 1]); u = np.stack([q[:, 0] + .5 * (l % 2), q[:, 1]], 1); d = u - np.floor(u) - .5; an = np.abs(np.hypot(d[:, 0], d[:, 1] * .9) - .33); b = ls(.17, .04, an); c = c * g3(.22 + b * (1.0 + .8 * d[:, 1])); H = .002 * b; r[:] = .45; m[:] = .5
    elif mat == 'bois':
        f = vn(P, (180, 180, 14)); c = c * g3(.78 + .40 * f) * g3(1 - .45 * ls(.66, .74, vn(P @ TO, (90, 30, 9)))); H = .0008 * f; r[:] = .7
    elif mat == 'fourrure':
        f = lambda q: vn(q, (170, 28, 170)) * .6 + vn(q, (420, 60, 420)) * .4; v = f(P); c = c * g3(.50 + .95 * v); H = .006 * v; r[:] = .95
    elif mat == 'meche':
        u, v = x.uv[:, 0], x.uv[:, 1]; st = .6 * vn(np.stack([u * 9, v * 1.3, x.uv[:, 1] * 0 + x.id * .37], 1)) + .4 * vn(np.stack([u * 26, v * 2.4, x.id * .73], 1)); re = np.exp(-((v - .36 - .10 * st) / .13) ** 2) * ls(-.2, .6, haut); c = c * g3(.42 + .95 * st) * g3(.72 + .38 * v + .55 * re) + g3(re * .05) * A(1, .8, .55); H = .003 * st; r[:] = .62
    elif mat == 'peau':
        pl = np.interp(haut, [-1, -.4, 0, .25, .5, .8, 1], [.60, .70, .84, .97, 1.10, 1.18, 1.20]); c = c * g3(mix(1, pl, MODELE[0])); c = c * mix(A(1.05, .86, .80), A(1, 1, 1), g3(ls(-.5, .4, haut))); H = .0004 * vn(P, 260); c = c * g3(.94 + .12 * fbm(P, 30)); r = .60 - .10 * ls(.4, .9, haut)
    elif mat == 'oeil': return c, H, np.full(n, .10), m
    if mat not in ('metal', 'lame', 'meche', 'peau'): c = c * g3(mix(1, .78 + .40 * ls(-.7, .8, haut), torse_ * .8 + .2))
    gr = fbm(P, (34, 10, 34), 2) - .5; te = fbm(P + 5, 7, 2) - .5; c = c * (1 + g3(te) * A(.42, .22, .02) + g3(gr) * .24)   # grandes touches chaudes et froides, coups de brosse
    om = np.clip(x.ao * 1.18, 0, 1) ** 1.25; c = c * mix(A(.26, .17, .21), A(1, 1, 1), g3(om)); us = x.bord * ls(.05, .24, x.cv + .10 * (vn(P, 60) - .5)); c = mix(c, np.clip(c * 1.75 + .035, 0, 1), g3(us)); c = c * g3(1 - .35 * ls(-.05, -.30, x.cv) * (mat != 'meche'))
    if mat != 'peau': c = mix((c @ A(.25, .65, .10))[:, None] * A(1.04, 1, .92), c, 1.02)
    return c, H, r, m
TO = np.array([[.36, .48, -.8], [-.8, .6, 0], [.48, .64, .6]])
def couture(x, c, H, d, l, pas=.012, col=None, larg=.0022):
    """d : écart signé à la ligne de couture (m), l : abscisse le long ; sillon sombre et points clairs en travers"""
    s = np.exp(-(d / larg) ** 2)[:, None]; c = c * (1 - .72 * s); u = l / pas; p = ls(.36, .28, np.abs(u - np.floor(u) - .5)) * ls(.0040, .0029, np.abs(d)); return mix(c, srgb(col) if col else np.clip(c * 0 + srgb('c9b48a'), 0, 1), p[:, None] * .85), H - .003 * s[:, 0] + .0016 * p
def fabrique_peinte(h, ch, sortie, prise=None, Z=2048, dens={}, tex={}, extra=None, BM=.20):
    """toutes les pièces du personnage -> un .glb à une seule matière et deux textures. dens : densité de texture par pièce ; tex : {pièce: fonction(x, c, H) -> c, H} pour les détails peints ; BM : part de la texture réservée aux mèches ; pièce « _… » : fait de l'ombre mais n'est pas écrite"""
    T0 = time.time(); M = []; rig = ch.a; gau = {}
    for p in h.L:
        if p['V'].shape[0] == 0: continue
        V, T = allege(p['V'], p['T'], int(p['tri']), p['sym'])
        if p['uv'] is not None and len(V) != len(p['V']): p = {**p, 'uv': np.asarray(p['uv'], float)[cKDTree(p['V']).query(V)[1]]}
        if p['f']:
            for _ in range(2): q = V * [p['c'], 1, 1]; d = p['f'](q); g = np.stack([p['f'](q + e) - p['f'](q - e) for e in np.eye(3) * .0008], 1); g /= (g ** 2).sum(1)[:, None] ** .5 + 1e-9; m = .7 * p['boite'][2]; V = (q - g * np.clip(d, -m, m)[:, None]) * [p['c'], 1, 1]
        if p['c'] < 0 and p['nom'][:-2] in gau and len(gau[p['nom'][:-2]][2]) == len(p['V']): V, T, _ = gau[p['nom'][:-2]]; V = V * [-1, 1, 1]; T = T[:, ::-1]   # exactement le miroir de la gauche : même texture
        elif p['c'] > 0: gau[p['nom']] = (V, T, p['V'])
        W = rig.poids(V, p['os']); k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); w /= w.sum(1, keepdims=True); W2 = np.zeros_like(W); np.put_along_axis(W2, k, w, 1); V2 = ch(V, W2); b = srgb(p['coul']) if isinstance(p['coul'], str) else srgb('ffffff'); C = np.tile(b, (len(V), 1)); C = p['peint'](V, C) if p['peint'] else C
        me = bmesh_(V2, T)
        for q in me.polygons: q.use_smooth = True
        N = np.empty(len(V) * 3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); me.set_sharp_from_angle(angle=math.radians(p['angle'] if p['normales'] is None else 180)); NC_ = np.empty(len(T) * 9); me.corner_normals.foreach_get('vector', NC_); NC_ = NC_.reshape(-1, 3, 3)
        M.append(dict(p=p, V=V, T=T, V2=V2, N=N, NC=NC_, C=C, k=k, w=w))
    # occlusion et arêtes, par sommet
    of = np.cumsum([0] + [len(m['V']) for m in M]); VV = np.concatenate([m['V2'] for m in M]); bvh = BVHTree.FromPolygons(VV.tolist(), np.concatenate([m['T'] + o for m, o in zip(M, of) if m['p']['ao']]).tolist()); R = np.random.RandomState(1).normal(size=(14, 3)); R /= np.linalg.norm(R, axis=1)[:, None]
    fait = {}
    for m in M:
        if m['p']['nom'][0] == '_': m['jum'] = None; continue
        p = m['p']; T, V, N, n = m['T'], m['V2'], m['N'], len(m['V']); base = p['nom'][:-2] if p['c'] < 0 else p['nom']; jum = fait.get((base, len(T), n)) if p['c'] < 0 else None; m['jum'] = jum
        if jum is None:
            ao = np.empty(n)
            for i in range(n):
                o = Vector(V[i] + N[i] * .004); s = 0
                for d in R + N[i] * 1.02:
                    x = bvh.ray_cast(o, Vector(d), .20)[3]
                    if x is not None: s += 1 - x / .20
                ao[i] = 1 - s / len(R)
            if 'clair' in p: ao = np.maximum(ao, p['clair'])   # fond d'emmanchure : pas d'ombre de trou
            E, g = voisin(T, n); q = np.zeros_like(V); np.add.at(q, E[:, 0], V[E[:, 1]]); lg = np.zeros(n); np.add.at(lg, E[:, 0], np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1)); m['ao'] = ao; m['cv'] = np.nan_to_num(((V - q / g) * N).sum(1) / (lg / g[:, 0] + 1e-6)); fait[(p['nom'], len(T), n)] = m
    print('occlusion', round(time.time() - T0, 1), 's')
    # dépliage : une seule fois pour les pièces en miroir
    U = sorted([m for m in M if m['jum'] is None and m['p']['nom'][0] != '_'], key=lambda m: m['p']['mat'] == 'meche'); nl = sum(m['p']['mat'] != 'meche' for m in U); tous = U; U = tous[:nl]
    if not nl: F = np.zeros((0, 3), int); uv = np.zeros((0, 3, 2)); BM = 1.
    else: of = np.cumsum([0] + [len(m['V']) for m in U]); X = np.concatenate([m['V2'] * dens.get(m['p']['nom'], 1) for m in U]); F = np.concatenate([m['T'] + o for m, o in zip(U, of)]); o = bpy.data.objects.new('uv', bmesh_(X, F)); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.0010, area_weight=.2); bpy.ops.object.mode_set(mode='OBJECT'); uv = np.empty(len(F) * 6); o.data.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2); bpy.data.objects.remove(o); uv[..., 1] = BM + uv[..., 1] / max(uv[..., 1].max(), 1e-6) * (1 - BM); uv[..., 0] /= max(uv[..., 0].max(), 1e-6)
    U = tous; nm = sum(int(m['p']['uv'][:, 0].max()) + 1 for m in U[nl:]); nc = max(1, int(math.sqrt(nm * 3.2))); nr = math.ceil(nm / nc) if nm else 1; k0 = 0
    for m in U[nl:]: q = np.asarray(m['p']['uv'], float); j = np.floor(q[:, 0] + 1e-3); k = k0 + j; w = np.stack([(k % nc + .06 + .88 * (q[:, 0] - j)) / nc, (np.floor(k / nc) + .04 + .92 * q[:, 1]) / nr * (BM - .004)], 1); uv = np.concatenate([uv, w[m['T']]]); k0 += int(j.max()) + 1
    print('dépliage', len(uv), 'triangles', round(time.time() - T0, 1), 's')
    tri, ba = rasterise(uv, Z, len(F)); ok = np.nonzero(tri >= 0)[0]; print('remplissage', round(len(ok) / Z / Z, 2)); a = np.zeros((Z * Z, 3), np.float32); orm = np.zeros((Z * Z, 3), np.float32); tf = np.cumsum([0] + [len(m['T']) for m in U])
    ordre = np.argsort(tri[ok], kind='stable'); ok = ok[ordre]; cou = np.searchsorted(tri[ok], tf)
    for z, m in enumerate(U):
        i = ok[cou[z]:cou[z + 1]]; p = m['p']
        if not len(i): continue
        t = m['T'][tri[i] - tf[z]]; b = ba[i]; VO = p.get('orig', m['V']); ip = lambda v: (v[t] * (b[:, :, None] if v.ndim == 2 else b)).sum(1); x = Texels(); x.P = ip(VO) * [p['c'], 1, 1]; x.N = ip(m['N']); x.N /= np.linalg.norm(x.N, axis=1)[:, None] + 1e-9; x.ao = ip(m['ao']); x.cv = ip(m['cv']); x.bord = p['bord']; x.uv = ip(np.asarray(p['uv'], float)) if p['uv'] is not None else np.zeros((len(i), 2)); x.id = np.floor(x.uv[:, 0] + 1e-3); x.uv = np.stack([x.uv[:, 0] - x.id, x.uv[:, 1]], 1) if p['mat'] == 'meche' else x.uv; x.V2 = ip(m['V2'])
        c = ip(m['C']); f = tex.get(p['nom']); av = f and f(x, c, np.zeros(len(i)), 0); c = av[0] if av else c; mat = p['mat']; mm = av[2] if av and len(av) > 2 else None
        c2, H, r, me = peindre(x, mat, c)
        if mm is not None:   # une autre matière par endroits : (masque, matière)
            for k, q in mm: C3, H3, r3, m3 = peindre(x, q, c); c2 = mix(c2, C3, k[:, None]); H = mix(H, H3, k); r = mix(r, r3, k); me = mix(me, m3, k)
        if av: H = H + av[1]; ap = f(x, c2, H, 1); c2, H = ap[0], ap[1]
        a[i] = c2; orm[i] = np.stack([np.clip(.5 + H / .03, 0, 1), np.clip(r, .05, 1), np.clip(me, 0, 1)], 1)
    vide = tri.reshape(Z, Z) < 0; j = distance_transform_edt(vide, return_distances=False, return_indices=True); a = a.reshape(Z, Z, 3)[j[0], j[1]]; orm = orm.reshape(Z, Z, 3)[j[0], j[1]]; a = np.clip(a, 0, 1); a = np.where(a < .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055)
    img = []
    for q, ql in ((a, 90), (orm, 86)): f = io.BytesIO(); I = Image.fromarray((q * 255 + .5).astype(np.uint8)); (I if q is a else I.resize((Z // 2, Z // 2), 3)).save(f, 'JPEG', quality=ql, subsampling=0 if q is a else 2); img.append(f.getvalue())
    print('peinture', [len(q) // 1024 for q in img], 'Ko', round(time.time() - T0, 1), 's')
    # écriture
    rang = {id(m): z for z, m in enumerate(U)}; mor = {}
    for m in M:
        if m['p']['nom'][0] == '_': continue
        p = m['p']; c = m['T'].ravel(); z = rang[id(m['jum'] or m)]; u = uv[tf[z]:tf[z + 1]]
        if m['jum'] is not None: u = u[:, ::-1]
        su = [d[c] * h.ech_m * ch.E['Head'] for d in (p['morph'] or {}).values()]; Y = np.concatenate([m['V2'][c], m['NC'].reshape(-1, 3), u.reshape(-1, 2) * [1, -1] + [0, 1], m['k'][c], m['w'][c]] + su, 1).astype(np.float32); Y, I = np.unique(np.round(Y, 5), axis=0, return_inverse=True); mor.setdefault(tuple(p['morph'] or ()), []).append((Y, I.ravel()))
    e = Ecrit(); L, r = noeuds(ch.b)
    for x in L:
        if prise and x['name'] in prise: x['rotation'] = prise[x['name']]
    sk = rig.j['skins'][0]; ibm = np.stack([np.linalg.inv(ch.b.monde(i)).T for i in sk['joints']]).reshape(-1, 16).astype(np.float32); ms = []; co = []; nt = 0
    for f, Q in mor.items():
        o = np.cumsum([0] + [len(x) for x, _ in Q]); Y = np.concatenate([x for x, _ in Q]); I = np.concatenate([i + k for (_, i), k in zip(Q, o)]); nt += len(I) // 3; w = np.round(Y[:, 12:16] * 255).astype(int); w[:, 0] += 255 - w.sum(1); g = len(Y) < 65536
        pr = dict(attributes=dict(POSITION=e.acc(Y[:, :3], 5126, 'VEC3', cible=34962, mm=True), NORMAL=e.acc(np.concatenate([np.round(Y[:, 3:6] * 127), Y[:, :1] * 0], 1).astype(np.int8), 5120, 'VEC4', True, 34962), TEXCOORD_0=e.acc(np.clip(np.round(Y[:, 6:8] * 65535), 0, 65535).astype(np.uint16), 5123, 'VEC2', True, 34962), JOINTS_0=e.acc(Y[:, 8:12].astype(np.uint8), 5121, 'VEC4', cible=34962), WEIGHTS_0=e.acc(w.astype(np.uint8), 5121, 'VEC4', True, 34962)), indices=e.acc(I.astype(np.uint16 if g else np.uint32), 5123 if g else 5125, 'SCALAR', cible=34963), material=0)
        if f: pr['targets'] = [dict(POSITION=e.acc(Y[:, 16 + 3 * k:19 + 3 * k], 5126, 'VEC3', cible=34962, mm=True)) for k in range(len(f))]
        nom = 'Tete' if f else 'Corps'; co.append(len(L)); L.append(dict(name=nom, skin=0, mesh=len(ms))); ms.append(dict(name=nom, primitives=[pr], **({'weights': [0] * len(f), 'extras': {'targetNames': list(f)}} if f else {})))
    IM = []
    for q in img: 
        while len(e.b) % 4: e.b += b'\0'
        e.v.append(dict(buffer=0, byteOffset=len(e.b), byteLength=len(q))); e.b += q; IM.append(dict(bufferView=len(e.v) - 1, mimeType='image/jpeg'))
    rac = next(k for k, x in enumerate(L) if x['name'] == 'Armature'); L[rac]['extras'] = dict(hanche=round(ch.hanche, 4), **(extra or {})); print(nt, 'triangles')
    e.fin(sortie, dict(scene=0, scenes=[dict(nodes=[rac] + co)], nodes=L, meshes=ms, images=IM, samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], textures=[dict(source=k, sampler=0) for k in (0, 1)], materials=[dict(name='peinte', extras=dict(bande=BM), pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicRoughnessTexture=dict(index=1)))], skins=[dict(joints=[r[i] for i in sk['joints']], inverseBindMatrices=e.acc(ibm, 5126, 'MAT4'))]))
    if os.environ.get('PLANCHE'): Image.fromarray((a * 255).astype(np.uint8)).resize((1024, 1024), 3).save(sortie + '.png')
def tx_sourcil(coul):
    """couleur unie par poil : à cette taille, ombres et reflets peints font une corde"""
    return lambda x, c, H, ph: (srgb(coul) * (.80 + .45 * ((x.id * .618) % 1))[:, None] * (.9 + .2 * x.uv[:, 1])[:, None], H * 0) if ph else (c, H)
def sourcils_fins(t, h, coul, ep=.034, nb=60, g=4):
    """poil par poil : dressés près du nez, puis couchés vers la tempe ; ceux du haut et du bas se rejoignent"""
    L = Rubans(t); r = np.random.RandomState(g); dx = .02
    for c in (1, -1):
        for i in range(nb):
            u = (i + r.rand()) / nb; x = mix(.115, .50, u); v = r.uniform(-1, 1); e = ep * float(np.interp(u, [0, .10, .45, .8, 1], [.70, 1, .85, .45, .12])); y = float(t.arcade(x)) + v * e; pe = float(t.arcade(x + dx) - t.arcade(x)) / dx
            a = math.atan(pe) + mix(.72, .08, float(ls(0, .30, u))) - v * mix(.10, .22, float(ls(0, .4, u))) + r.normal() * .07; lo = mix(.085, .070, u) * r.uniform(.85, 1.15) * (ep / .034) ** .5; P, N = [], []
            for k in range(5):
                w = k / 4; b = a - .35 * w * (1 - u); q = t.bvh.ray_cast(Vector(((x + math.cos(b) * lo * w) * c, y + math.sin(b) * lo * w, 3)), Vector((0, 0, -1)))[0]; q, n = t.sol(np.array(q)); P.append(q + n * (.004 + .010 * math.sin(math.pi * min(1, .15 + w * .8)))); N.append(n)
            L.pose(P, N, np.full(5, .0165 * r.uniform(.8, 1.2)), 0, 1 + .16 * r.normal())
    L.piece(h, 'sourcils', coul, morph=suit(t, 0))
def barbe_grosse(t, h, coul, long=.62, g=3):
    """longues mèches qui descendent le long de la mâchoire ; moustache peignée vers les coins"""
    r = np.random.RandomState(g); L = Meches(t, 1, .34); ym = t.bouche[1]
    for couche, (nb, lg) in enumerate(((95, .20), (75, .16))):
        for p in t.tirage(lambda P: t.poil(P) - .03, nb, g + couche):
            c, n = t.sol(p); x = abs(p[0]); s_ = math.copysign(1, p[0]); mou = p[1] > ym - .01 and x < .36 and p[2] > t.bouche[2] - .28; bas = float(ls(ym + .15, t.menton[1], p[1])); av = float(ls(.35, 1.15, p[2])); lon = (.34 if mou else long * mix(.55, 1.15, bas * av)) * r.uniform(.85, 1.15); m = 8; q = c.copy(); P, N = [], []
            for k in range(m):
                u = k / (m - 1); s0, n = t.sol(q); hh = (.012 + .035 * couche) * min(1, .3 + 2 * u) + .10 * bas * u * u; P.append(s0 + n * hh if (q - s0) @ n < hh or u < .3 else q); N.append(n); d = A(s_ * mix(.5, 1.1, min(1, x / .2)), -.75, .05) if mou else mix(A(0, -1, .45), A(-.45 * p[0], -1, .10), bas); f = 1 - .75 * bas * u; d = d - n * (d @ n) * f; q = P[-1] + un_(d) * lon / (m - 1)
            L.pose(P, N, np.full(m, lg * (.72 if mou else 1) * r.uniform(.85, 1.15) * mix(.6, 1, float(ls(0, .1, t.poil(p[None])[0])))), 0, (.80, 1.12)[couche] * (1 + .12 * r.normal()))
    L.piece(h, 'barbe', coul)
# ---------- cheveux en grosses mèches peintes ----------
class Meches(Lamelles):
    """même tracé que les lamelles, mais des mèches pleines et effilées"""
    bo = .15
    def __init__(s, t, gros=2.2, ep=.42): super().__init__(t); s.g = gros; s.ep = ep; s.k = 0
    def pose(s, P, N, larg, col, teinte, creux=0):
        P, N = np.array(P), np.array(N); m = len(P); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9; b = np.cross(t, N); b /= np.linalg.norm(b, axis=1)[:, None] + 1e-9; no = np.cross(b, t); no *= np.sign((no * N).sum(1))[:, None]; u = np.linspace(0, 1, m); w = np.asarray(larg) * s.g / 2 * np.interp(u, [0, .12, .55, .85, 1], [.45, 1, .95, .60, .08]); k = s.n; an = np.radians([0, 55, 125, 180, 270]); q = len(an)
        for j in range(m): s.V.append(P[j] + np.outer(np.cos(an) * w[j], b[j]) + np.outer(np.sin(an) * w[j] * s.ep, no[j])); s.N.append(np.outer(np.cos(an), b[j]) + np.outer(np.sin(an), no[j])); s.UV.append(np.stack([s.k + .04 + .92 * np.array([0, .33, .67, 1, .5]), np.full(q, u[j])], 1)); s.C.append(np.full(q, teinte))
        for j in range(m - 1): s.T += [f for i in range(q) for f in ((k + j * q + i, k + (j + 1) * q + i, k + (j + 1) * q + (i + 1) % q), (k + j * q + i, k + (j + 1) * q + (i + 1) % q, k + j * q + (i + 1) % q))]
        s.n += m * q; s.k += 1
    def piece(s, h, nom, coul, os='Head', mat='meche', morph=None):
        V = np.concatenate(s.V); C = np.concatenate(s.C); T = np.array(s.T); a = V[T]; F = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); N = np.concatenate(s.N); T = T[:, ::-1] if (F * N[T].sum(1)).sum() < 0 else T; h.piece(nom, s.t.monde(V), T, coul, os=os, mat=mat, tri=10 ** 9, bord=s.bo, peint=lambda V, b: b * C[:, None], uv=np.concatenate(s.UV), morph=morph and {n: morph(V, n) for n in s.t.X}, angle=80)

class Rubans(Meches):
    """mèches fines et plates, pointues aux deux bouts : elles se fondent les unes dans les autres au lieu de faire des boudins"""
    bo = 0
    def __init__(s, t, creux=.16, net=False): super().__init__(t); s.cr = creux; s.bt = ([0, .12, .6, .94, 1], [.22, 1, 1, .85, .30]) if net else ([0, .15, .6, .85, 1], [.22, 1, 1, .65, .05])   # net : pointes coupées droit
    def pose(s, P, N, larg, col, teinte, creux=0):
        P, N = np.array(P), np.array(N); m = len(P); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9; b = np.cross(t, N); b /= np.linalg.norm(b, axis=1)[:, None] + 1e-9; no = np.cross(b, t); no *= np.sign((no * N).sum(1))[:, None]; u = np.linspace(0, 1, m); w = np.asarray(larg) / 2 * np.interp(u, *s.bt); k = s.n
        for j in range(m): s.V.append(np.array([P[j] + b[j] * w[j] * q - no[j] * w[j] * abs(q) * s.cr * 2 for q in (-1, 0, 1)])); s.N.append(np.array([no[j] + b[j] * q * .3 for q in (-1, 0, 1)])); s.UV.append(np.stack([s.k + A(.04, .5, .96), np.full(3, u[j])], 1)); s.C.append(np.full(3, teinte))
        for j in range(m - 1): s.T += [f for i in (0, 1) for f in ((k + j * 3 + i, k + j * 3 + 3 + i, k + j * 3 + 4 + i), (k + j * 3 + i, k + j * 3 + 4 + i, k + j * 3 + 1 + i))]
        s.n += m * 3; s.k += 1
