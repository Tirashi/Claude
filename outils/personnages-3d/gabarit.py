"""Gabarits : le contour du corps autour de trois axes (tronc, bras, jambe). Une tenue est modelée sur l'homme ; `Report` la fait passer sur la femme en gardant l'écart de chaque point à la peau."""
from heroique import *
from scipy.ndimage import gaussian_filter1d
NA = 96; ANG = np.arange(NA) * 2 * math.pi / NA
class Gabarit:
    """section(s, a) -> rayon ; tronc : s = y, a = 0 devant ; bras : s = |x|, a = 0 vers +z, 90° dessus ; jambe : s = y, a = 0 devant, 90° vers l'extérieur"""
    def __init__(s, V, F, tronc, bras, jambe, cap, axe_bras, rig, lisse=2.0):
        b = BVHTree.FromPolygons(V.tolist(), F); s.cap = cap; s.ab = axe_bras; s.t = {}; g = lambda q, k: gaussian_filter1d(q, k, axis=0, mode='nearest')
        def jet(o, d, mx): r = b.ray_cast(Vector(o), Vector(d), mx)[3]; return mx if r is None else r
        def range_(nom, S_, cen, dirs, mx, k): R = np.array([[jet(cen(z, x), dirs(a), mx) for a in ANG] for z, x in enumerate(S_)]); s.t[nom] = [S_, g(gaussian_filter1d(R, k, axis=1, mode='wrap'), 1.5)]
        y = np.linspace(*tronc, 64); cz = []
        for q in y: a, c = jet((0, q, -.02), (0, 0, 1), .2), jet((0, q, -.02), (0, 0, -1), .2); cz.append(-.02 + (a - c) / 2)
        s.cz = (y, g(np.array(cz), 4)); range_('tronc', y, lambda i, q: (0, q, s.cz[1][i]), lambda a: (math.sin(a), 0, math.cos(a)), .30, lisse); lim = cap / np.maximum(np.abs(np.sin(ANG)), .05); s.t['tronc'][1] = np.minimum(s.t['tronc'][1], lim)
        range_('bras', np.linspace(*bras, 40), lambda i, q: (q, *axe_bras), lambda a: (0, math.sin(a), math.cos(a)), .072, 1.5)
        y = np.linspace(*jambe, 50); c = []
        for q in y:
            j = [rig.pos[n] for n in ('foot_l', 'calf_l', 'thigh_l')]; o = A(*[np.interp(q, [p[1] for p in j], [p[k] for p in j]) if k != 1 else q for k in range(3)])
            for _ in range(3): h = [jet(o, d, .09) for d in ((1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, 0, -1))]; o = o + A((h[0] - h[1]) / 2, 0, (h[2] - h[3]) / 2)
            c.append(o[[0, 2]])
        s.cj = (y, g(np.array(c), 2)); range_('jambe', y, lambda i, q: (s.cj[1][i][0], q, s.cj[1][i][1]), lambda a: (math.sin(a), 0, math.cos(a)), .105, 1.5)
    def R(s, nom, q, a):
        S_, R = s.t[nom]; q = np.clip((np.asarray(q, float) - S_[0]) / (S_[-1] - S_[0]), 0, 1) * (len(S_) - 1); return map_coordinates(np.c_[R, R[:, :1]], [q, (np.asarray(a) / (2 * math.pi) % 1) * NA], order=1)
    def centre(s, nom, q):
        if nom == 'tronc': return np.zeros(np.shape(q)), np.interp(q, *s.cz)
        return tuple(np.interp(q, s.cj[0], s.cj[1][:, k]) for k in (0, 1))
    def pt(s, nom, q, a, e):
        """point à la distance e de la peau (q : hauteur ou |x|, a en degrés)"""
        a = math.radians(a); r = float(s.R(nom, [q], [a])[0]) + e
        if nom == 'bras': return A(q, s.ab[0] + math.sin(a) * r, s.ab[1] + math.cos(a) * r)
        cx, cz = s.centre(nom, q); return A(cx + math.sin(a) * r, q, cz + math.cos(a) * r)
class Report:
    """points d'une tenue d'homme -> tenue de femme. Repères de hauteur et de longueur pris aux mêmes endroits du corps."""
    TY = ([0, .10, .532, .93, 1.021, 1.12, 1.24, 1.365, 1.441, 1.50, 1.60], [0, .080, .455, .838, .935, 1.005, 1.095, 1.195, 1.300, 1.362, 1.455]); BX = ([0, .192, .466, .739, .90], [0, .159, .397, .614, .742])
    def __init__(s, gh, gf, rh, rf): s.h, s.f, s.rh, s.rf = gh, gf, rh, rf
    def cote(s, P):
        """côté de chaque point ; une pièce posée sur une seule jambe garde le sien, même si elle dépasse un peu le milieu"""
        m = P[:, 0].mean(); return np.full(len(P), np.sign(m)) if abs(m) > .03 else np.where(P[:, 0] < 0, -1, 1)
    def tronc(s, P, k=.88):
        y = P[:, 1]; y2 = np.interp(y, *s.TY) + np.minimum(y, 0) + np.maximum(y - 1.6, 0); _, z = s.h.centre('tronc', y); _, z2 = s.f.centre('tronc', y2); a = np.arctan2(P[:, 0], P[:, 2] - z); d = np.hypot(P[:, 0], P[:, 2] - z) - s.h.R('tronc', y, a); r = s.f.R('tronc', y2, a) + d * k + .003; return np.stack([np.sin(a) * r, y2, z2 + np.cos(a) * r], 1)
    def bras(s, P, k=.84):
        c = s.cote(P); x = P[:, 0] * c; x2 = np.interp(x, *s.BX) + np.maximum(x - .9, 0); dy, dz = P[:, 1] - s.h.ab[0], P[:, 2] - s.h.ab[1]; a = np.arctan2(dy, dz); m = lambda g, q: g.R('bras', q, a); r = m(s.f, np.maximum(x2, .20)) + (np.hypot(dy, dz) - m(s.h, np.maximum(x, .24))) * k + .002; return np.stack([x2 * c, s.f.ab[0] + np.sin(a) * r, s.f.ab[1] + np.cos(a) * r], 1)
    def jambe(s, P, k=.86):
        c = s.cote(P); x = P[:, 0] * c; y = P[:, 1]; y2 = np.interp(y, *s.TY); cx, cz = s.h.centre('jambe', y); fx, fz = s.f.centre('jambe', y2); a = np.arctan2(x - cx, P[:, 2] - cz); r = s.f.R('jambe', y2, a) + (np.hypot(x - cx, P[:, 2] - cz) - s.h.R('jambe', y, a)) * k; return np.stack([(fx + np.sin(a) * r) * c, y2, fz + np.cos(a) * r], 1)
    def pied(s, P):
        c = s.cote(P); q = np.stack([(.099 + (P[:, 0] * c - .089) * .80) * c, P[:, 1] * .85, -.112 + (P[:, 2] + .098) * .85], 1); u = ls(.085, .19, P[:, 1])[:, None]; return mix(q, s.jambe(P), u)
    def cou(s, P): return (P - A(0, 1.50, -.005)) * A(.80, .84, .80) + A(0, 1.372, -.020)
    def main(s, P):
        c = s.cote(P)[:, None]; q = P * np.c_[c, c * 0 + 1, c * 0 + 1]; q = (q - s.rh.pos['hand_l']) * A(.79, .80, .84) + s.rf.pos['hand_l']; return q * np.c_[c, c * 0 + 1, c * 0 + 1]
    def passe(s, p, zone, h):
        """pièce finie (allégée, posée sur son champ) -> même pièce sur la femme ; P d'origine gardé pour les motifs peints"""
        V = p['V']; W = s.rh.poids(V, p['os']); f = {'tronc': s.tronc, 'bras': s.bras, 'jambe': s.jambe, 'pied': s.pied, 'cou': s.cou, 'main': s.main}
        if zone == 'coffre': u = ls(.17, .25, np.abs(V[:, 0]))[:, None]; X = mix(s.coffre(V), s.bras(V), u)
        elif zone == 'epaule': u = ls(.17, .25, np.abs(V[:, 0]))[:, None]; X = mix(s.tronc(V), s.bras(V), u)
        elif zone == 'hanche': u = ls(.90, .78, V[:, 1])[:, None]; X = mix(s.tronc(V), s.jambe(V), u)
        else: X = f[zone](V)
        C = srgb(p['coul']) if isinstance(p['coul'], str) else srgb('ffffff'); C = np.tile(C, (len(V), 1)); C = p['peint'](V, C) if p['peint'] else C
        return {**p, 'V': X, 'orig': V, 'os': lambda V_: W, 'f': None, 'tri': 10 ** 9, 'peint': lambda V_, b: C, 'normales': None}
def ecarte(p, dessous, e):
    """repousse la pièce p à au moins e de celle du dessous (après report, aux endroits où les couches se croisent)"""
    b = BVHTree.FromPolygons(dessous['V'].tolist(), dessous['T'].tolist()); V = p['V'].copy(); d = np.zeros(len(V)); N = np.zeros_like(V)
    for i, v in enumerate(V):
        q, n, _, l = b.find_nearest(Vector(v), .05)
        if q is not None: d[i] = max(0, e - (v - np.array(q)) @ np.array(n)); N[i] = n
    kd = cKDTree(V); d = np.array([d[j].max() for j in kd.query_ball_point(V, .011)])   # les deux faces d'un tissu avancent ensemble, sinon elles se croisent
    G = np.stack([d * N[:, k] for k in range(3)], 1); E, g = voisin(p['T'], len(V))
    for _ in range(2): Y = np.zeros_like(G); np.add.at(Y, E[:, 0], G[E[:, 1]]); Y = Y / g; G = np.where((np.linalg.norm(Y, axis=1) > np.linalg.norm(G, axis=1))[:, None], Y, G)
    return {**p, 'V': V + G}
def fini(p):
    """allège la pièce et la repose sur son champ, comme le ferait fabrique_peinte"""
    V, T = allege(p['V'], p['T'], int(p['tri']), p['sym']); uv = p['uv']
    if uv is not None and len(V) != len(p['V']): uv = np.asarray(uv, float)[cKDTree(p['V']).query(V)[1]]
    if p['f']:
        for _ in range(2): q = V * [p['c'], 1, 1]; d = p['f'](q); g = np.stack([p['f'](q + e) - p['f'](q - e) for e in np.eye(3) * .0008], 1); g /= (g ** 2).sum(1)[:, None] ** .5 + 1e-9; m = .7 * p['boite'][2]; V = (q - g * np.clip(d, -m, m)[:, None]) * [p['c'], 1, 1]
    return {**p, 'V': V, 'T': T, 'uv': uv, 'f': None, 'tri': 10 ** 9}
def part(p, f, nom=None):
    """la partie de la pièce où f(V) > 0, coupée net"""
    V, T, *r = coupe(p['V'], p['T'], f(p['V']), *([np.asarray(p['uv'], float)] if p['uv'] is not None else [])); q = {**p, 'V': V, 'T': T, 'nom': nom or p['nom']}
    if p['uv'] is not None: q['uv'] = r[0]
    return q
