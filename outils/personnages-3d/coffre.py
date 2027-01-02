"""Cuirasse de plaques du chevalier (demande du 02/01 : « on a l'impression que le plastron est collé au corps »). L'acier ne suit plus les muscles : il est posé sur un coffre lisse, bombé, à arête centrale, commun à toutes les plaques.
`coffre(torse)` : la forme de l'homme ; `Coffre` : la même idée sur la femme (enveloppe tendue du corps) ; `plaques` : plastron, pectoral en V, deux lames de ventre, courroies."""
from ornements import *
from scipy.ndimage import gaussian_filter
ARETE = lambda x: .019 * np.maximum(0, 1 - np.abs(x) / .060)
def coffre(torse, arete=1):
    def f(P, e=0):
        d = un(torse(P), un(ell(P, (0, 1.30, .004), (.160, .27, .126)), ell(P, (0, 1.17, .000), (.150, .26, .120)), .03) + .07 * ls(1.385, 1.50, P[:, 1]), .05)
        return d - arete * ARETE(P[:, 0]) * ls(.0, .05, P[:, 2]) * ls(1.47, 1.40, P[:, 1]) - .014 * ls(1.125, 1.05, P[:, 1]) - e
    return f
def poser(f, cz=-.012):
    """(angle en degrés, hauteur, écart) -> point du coffre ; 0 = devant"""
    def q(a, y, e):
        a = math.radians(a); d = A(math.sin(a), 0, math.cos(a)); lo, hi = .03, .34
        for _ in range(18): m = (lo + hi) / 2; lo, hi = (m, hi) if f((A(0, y, cz) + d * m)[None])[0] < e else (lo, m)
        return A(0, y, cz) + d * lo
    return q
def plaques(h, f, os, dy=0):
    """dy : remonte les lames du ventre (femme : sa ceinture est plus haute)"""
    S = poser(f); v = lambda a, k=1.: (1 - abs(2 * a - 1) ** k)   # 1 au milieu, 0 aux bords
    def lame(y0, y1, po, e, am):
        def g(a, t): u = 2 * a - 1; return S(u * am, mix(y0 + .012 * v(a, 1.3), y1 - po * v(a, 1.15), t), e + .010 * t)
        return g
    def plas(a, t):
        u = 2 * a - 1; y = mix(1.385, 1.140 + dy - .034 * v(a, 1.1), t); am = mix(50, 74, abs(2 * min(1, t * 1.02) - .84) ** 1.7 / 1.3 + .05); return S(u * am, y, .034 + .004 * t)
    def pect(a, t):
        u = 2 * a - 1; am = mix(40, 63, t ** .8); haut = 1.470 - .012 * abs(u); bas = 1.372 - .088 * v(a, 1.05) + .010 * math.sin(math.pi * abs(u)); return S(u * am, mix(haut, bas, t), mix(.026, .046, min(1, t * 1.6)))
    plaque(h, 'lame2', 65, 7, lame(1.105 + dy, 1.056 - dy * .2, .022, .020, 112), os, '8d98a8', .004, rebord=(1, 0, 1, 1), r=.0046, miroir=False, bord=.5, angle=28)
    plaque(h, 'lame1', 65, 7, lame(1.150 + dy, 1.096 + dy * .6, .026, .027, 104), os, '98a3b2', .004, rebord=(1, 0, 1, 1), r=.0048, miroir=False, bord=.5, angle=28)
    plaque(h, 'plastron', 57, 30, plas, os, 'aab4c1', .005, rebord=(1, 0, 1, 1), r=.0052, miroir=False, bord=.5, angle=28)
    plaque(h, 'pectoral', 57, 16, pect, os, 'b2bbc8', .006, rebord=(1, 1, 1, 1), r=.0056, miroir=False, bord=.5, angle=28)
    p = S(0, 1.352, .050); n = un_(S(0, 1.34, .05) - S(0, 1.34, .02) + A(0, .006, 0)); gemme(h, p, n, .0190, os, False)
    for y in (1.275, 1.205):   # courroies des flancs, avec leur boucle
        def cou(a, t, y=y): return S(mix(70, 128, a), y + .006 * math.sin(a * 3) + mix(.0125, -.0125, t), .029)
        plaque(h, 'courroie', 14, 4, cou, os, '6b3f24', .004, rebord=(0, 0, 0, 0), mat='cuir')
        q = [S(a, y + dy, .034) for a, dy in ((86, .018), (97, .018), (97, -.018), (86, -.018))]; q = [mix(q[i], q[(i + 1) % 4], k / 4) for i in range(4) for k in range(4)]; w, T = tuyau(q + q[:2], [.0032] * 18, 6, (.3, 1, .2), False); h.piece('boucle_f', w, T, OR, os=os, tri=9999, miroir=True, mat='metal', bord=.4)
    R = []   # rivets le long du plastron et sur les lames
    for a, y, e in [(x, 1.262 - .05 * k, .026) for k, x in enumerate((73, 72, 78))] + [(x, 1.118 + dy * .8, .036) for x in (30, 58, 86)] + [(x, 1.075 + dy * .3, .029) for x in (34, 64, 94)]:
        p = S(a, y, e); n = un_(S(a, y, e + .02) - p); R.append(tuyau([p - n * .002, p + n * .002, p + n * .0042, p + n * .0050], [.0052, .0050, .0032, .0006], 8, (0, 1, 0)))
    v_, T = assemble(R); h.piece('rivets_c', v_, T, OR, os=os, tri=9999, miroir=True, mat='metal', bord=.3)
def tx_bord(W, H_, b, m=None, cotes=(1, 1, 1, 1), fond=0):
    """bordure d'or plate de largeur b (m) sur les côtés choisis (bas, haut, a=0, a=1), filet sombre, puis le motif m(u, v)"""
    def tx(x, c, H, ph):
        u, v = x.uv[:, 0], x.uv[:, 1]; d = np.min([np.where(k, q, 9) for k, q in zip(cotes, ((1 - v) * H_, v * H_, u * W, (1 - u) * W))], 0); g = ls(b + .0014, b - .0006, d); q = m(u, v) * ls(b + .004, b + .008, d) if m else 0 * u
        c = c if ph else c * mix(1.10, .74, v)[:, None]; k = np.maximum(g, q); c, H = grave(x, c, H, ph, k)
        return (c * (1 - .45 * np.exp(-((d - b - .0035) / .0022) ** 2))[:, None] if ph else c, H)
    return tx
TX = dict(
    lame1=tx_bord(.46, .060, .011, lambda u, v: motif((u * 9) % 1 * 2 - 1, 1 - 2 * (v - .22) / .55)), lame2=tx_bord(.48, .055, .011),
    plastron=tx_bord(.30, .26, .0125, lambda u, v: motif((u - .5) / .33, 1 - 2 * (v - .46) / .50)),
    pectoral=tx_bord(.24, .125, .0125, lambda u, v: np.maximum(motif((np.abs(u - .5) - .245) / .20, 1 - 2 * (v - .14) / .58), 0), (1, 0, 1, 1)))
class Coffre:
    """écart entre la peau et l'acier, chez l'homme (lu sur son coffre) et chez la femme (corps enveloppé, sans creux sous ni entre les seins)"""
    def __init__(s, RE, f, arete=1):
        s.RE = RE; h, g = RE.h, RE.f; Y, R = h.t['tronc']; S = poser(f); n = R.shape[1]; lim = h.cap / np.maximum(np.abs(np.sin(np.arange(n) * 2 * math.pi / n)), .05)
        def ray(i, y):
            cz = float(np.interp(y, *h.cz)); return float(np.linalg.norm(poser(f, cz)(i * 360 / n, y, 0) - A(0, y, cz)))
        H = np.array([[ray(i, y) for i in range(0, n, 2)] for y in Y]); H = np.repeat(H, 2, 1); H[:, 1::2] = (H[:, ::2] + np.roll(H[:, ::2], -1, 1)) / 2; s.h = (Y, np.clip(np.minimum(H, lim) - R, 0, .08) * ls(1.48, 1.42, Y)[:, None])
        Y, R = g.t['tronc']; E = R.copy(); an = np.arange(n) * 2 * math.pi / n; ok = np.where((Y > .93) & (Y < 1.335))[0]
        def enveloppe(x, y):   # dessus convexe d'une courbe
            L = []
            for p in zip(x, y):
                while len(L) > 1 and (L[-1][0] - L[-2][0]) * (p[1] - L[-2][1]) >= (L[-1][1] - L[-2][1]) * (p[0] - L[-2][0]): L.pop()
                L.append(p)
            return np.interp(x, *zip(*L))
        for _ in range(2):
            for i in ok:   # contour tendu autour du buste
                P = np.stack([np.sin(an), np.cos(an)], 1) * E[i][:, None]; D = np.array([math.cos(b) for b in an]); sup = np.array([(P @ A(math.sin(b), math.cos(b))).max() for b in an]); E[i] = np.maximum(E[i], np.array([min(sup[k] / c for k, c in enumerate(np.cos(an - a)) if c > .2) for a in an]))
            for j in range(n): E[ok, j] = enveloppe(Y[ok], E[ok, j])
        E = gaussian_filter(E, (1.6, 1.5), mode=('nearest', 'wrap')); w = np.minimum(an, 2 * math.pi - an); s.f = (Y, np.clip(np.maximum(E, R) - R, 0, .08) * ls(1.36, 1.31, Y)[:, None] + .017 * arete * np.maximum(0, 1 - w / .42)[None] * ls(1.345, 1.28, Y)[:, None] + .004)
    def lit(s, t, y, a): Y, R = t; q = np.clip((y - Y[0]) / (Y[-1] - Y[0]), 0, 1) * (len(Y) - 1); return map_coordinates(np.c_[R, R[:, :1]], [q, (a / (2 * math.pi) % 1) * R.shape[1]], order=1)
    def __call__(s, P, k=.88):
        y = P[:, 1]; X = s.RE.tronc(P, k); _, z = s.RE.h.centre('tronc', y); _, z2 = s.RE.f.centre('tronc', X[:, 1]); a = np.arctan2(P[:, 0], P[:, 2] - z); r = np.hypot(X[:, 0], X[:, 2] - z2) + s.lit(s.f, X[:, 1], a) - k * s.lit(s.h, y, a); return np.stack([np.sin(a) * r, X[:, 1], z2 + np.cos(a) * r], 1)
