"""Bottes taillées sur une forme de pied : contour asymétrique, cou-de-pied, cheville fine, semelle plate et talon séparé. Côté gauche (x > 0), miroir ensuite."""
from pieces import *
from scipy.ndimage import gaussian_filter1d
_s = np.linspace(0, 1, 500); _c = lambda x, y, k=9: gaussian_filter1d(np.interp(_s, x, y), k, mode='nearest')
BOUT = np.sqrt(np.clip(1 - np.clip((.13 - _s) / .13, 0, 1) ** 2, 0, 1)) * np.sqrt(np.clip(1 - np.clip((_s - .80) / .20, 0, 1) ** 2.3, 0, 1))   # talon et bout arrondis
DED = _c([0, .15, .38, .55, .70, .85, 1], [.125, .125, .108, .112, .152, .150, .135]); DEH = _c([0, .15, .38, .55, .68, .85, 1], [.125, .125, .128, .150, .172, .160, .125]); AXE = _c([0, .5, .8, 1], [0, 0, -.004, -.022])
HAUT = _c([0, .10, .28, .40, .52, .66, .80, .92, 1], [.30, .34, .37, .335, .262, .205, .180, .165, .135], 14)
class Botte:
    def __init__(s, x, talon, L, tige, haut, larg=1.0, ouv=.09, ht=.026, hs=.012):
        """x, talon : axe et arrière du pied ; tige : champ de la jambe de la botte ; haut : coupe du haut ; ouv : pointe vers l'extérieur"""
        s.x, s.z0, s.L, s.tige, s.haut, s.k, s.ouv, s.ht, s.hs = x, talon, L, tige, haut, larg, ouv, ht, hs
    def plan(s, P):
        u = (P[:, 2] - s.z0) / s.L; i = lambda t: np.interp(u, _s, t); b = np.maximum(i(BOUT), .02) * s.L * s.k; X = P[:, 0] - s.x - s.ouv * (P[:, 2] - s.z0 - .2 * s.L); a, c = -b * i(DED) + i(AXE) * s.L, b * i(DEH) + i(AXE) * s.L; m = (a + c) / 2; w = (c - a) / 2; deh = np.maximum(-u, u - 1) * s.L; return u, X - m, w, deh
    def base(s, u): return mix(s.ht, s.hs, ls(.22, .56, u)) + .010 * ls(.78, 1.02, u)   # dessus de la semelle ; le bout se relève un peu
    def dessus(s, P):
        u, X, w, deh = s.plan(P); yb = s.base(u); h = np.interp(u, _s, HAUT) * s.L * np.interp(u, _s, np.sqrt(np.clip(1 - np.clip((_s - .86) / .16, 0, 1) ** 2.4, .05, 1))); y = P[:, 1] - yb; yk = .30 * h
        ax = np.abs(X) / w; ay = np.maximum(y - yk, 0) / (h - yk); r = (ax ** 2.5 + ay ** 2.1) ** (1 / 2.3); d = (r - 1) * np.minimum(w, .75 * h); d = np.maximum(d, deh)
        return np.maximum(d, yb - .003 - P[:, 1])
    def cuir(s, P):
        d = un(s.dessus(P), s.tige(P), .022); y = P[:, 1]; av = ls(-.02, .05, P[:, 2] - s.z0 - .25 * s.L)
        for k, (yy, p) in enumerate(((.098, .0030), (.122, .0034), (.150, .0022))): d = d + p * (.35 + .65 * av) * np.exp(-((y - yy - .010 * np.sin((P[:, 0] - s.x) * 42 + k * 2) + .10 * (P[:, 2] - s.z0 - .3 * s.L)) / .0055) ** 2)   # plis à la cheville
        d = d + .0016 * np.exp(-((((P[:, 2] - s.z0) / s.L) - .66 + .5 * (P[:, 0] - s.x)) / .012) ** 2) * (y < .09)   # pli de marche
        return np.maximum(np.maximum(d, y - s.haut), s.base((P[:, 2] - s.z0) / s.L) - .003 - y)
    def semelle(s, P):
        u, X, w, deh = s.plan(P); d = np.maximum(np.abs(X) - w - .0035, deh - .0035); yb = s.base(u); bas = np.where((u > .25) & (u < .60), yb - s.hs, .010 * ls(.80, 1.02, u)); bas = np.where(u < .25, 0, bas); return np.maximum(d, np.maximum(P[:, 1] - yb, bas - P[:, 1]))
    def poids(s, rig):
        def f(V):
            c = np.sign(V[:, 0].mean()); q = V * [c, 1, 1]; k = '_l' if c > 0 else '_r'; u = (q[:, 2] - s.z0) / s.L; W = np.zeros((len(V), len(rig.noms))); av = ls(.62, .80, u) * (q[:, 1] < .12); m = ls(.075, .150, q[:, 1] + .25 * np.maximum(-(q[:, 2] - s.z0 - .3 * s.L), 0)) * (1 - av); g = ls(-.03, .05, q[:, 1] - rig.pos['calf_l'][1]) * m; W[:, rig.ix['ball' + k]] = av; W[:, rig.ix['calf' + k]] = m - g; W[:, rig.ix['thigh' + k]] = g; W[:, rig.ix['foot' + k]] = 1 - av - m; return W
        return f
    def pose(s, h, rig, cuir, tri=3400, pas=.0040):
        x, z, L = s.x, s.z0, s.L; h.champ('botte', s.cuir, (x - .085, .0, z - .03), (x + .095, s.haut + .015, z + L + .012), pas, cuir, tri=tri, os=s.poids(rig), miroir=True, mat='cuir', bord=.35); h.champ('semelle', s.semelle, (x - .07, -.006, z - .012), (x + .09, .045, z + L + .012), .0032, '2b1c14', tri=900, os=s.poids(rig), miroir=True, mat='cuir', bord=.35)
    def peint(s):
        from heroique import couture
        def tx(x, c, H, ph):
            P = x.P; y = P[:, 1]; u, X, w, _ = s.plan(P); a = np.arctan2(P[:, 0] - s.x, P[:, 2] - s.z0 - .24 * s.L); bas = y < .30 * s.L; bout = np.where(bas, (u - .735 + .9 * X ** 2 / s.L ** 2 * 4) * s.L, 1); quart = np.where(y < .115, (u - .50 - .10 * np.abs(X) / w + .9 * (y - .03) / s.L * .3) * s.L, 1)
            if ph:
                f = dict(pas=.0065, col='9a7a4e', larg=.0014)
                for d, l in ((bout, X), (quart, y + X), (np.where((y > .10) & (y < s.haut - .05), np.abs(a) - 1.75, 1) * .05, y)): c, H = couture(x, c, H, d, l, **f)
                return c, H
            t = y - s.base(u); return mix(c * mix(1, .60, ls(.035, .0, t))[:, None], c * A(.62, .56, .54), ((ls(-.001, .002, bout) * bas + ls(.20, .16, u) * (y < .085)).clip(0, 1))[:, None]), H   # bout et contrefort plus foncés, bas sali
        return tx
