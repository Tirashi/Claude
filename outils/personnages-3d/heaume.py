"""Heaume du chevalier (02/01) : timbre à crête, joues et couvre-nuque d'un seul tenant, visage dégagé, ailettes en lames qui rappellent les épaulières, turquoise au front. Fait directement sur chaque tête, en dm de MakeHuman."""
from ornements import *
from coffre import tx_bord
PI2 = 2 * math.pi
def heaume(h, t, C, mo, coque, a_hauteur, rig, F_):
    E = .155; O = A(0, 7.55, .05); N = 96; yb = lambda u: 7.74 - .10 * (1 - math.cos(u)) / 2   # ligne des sourcils
    PH = [a_hauteur(PI2 * k / N, yb(PI2 * k / N), E) for k in range(N)]; AN = [coque(PI2 * k / N, PH[k], E) for k in range(N)]; RA = [math.hypot(q[0], q[2] - O[2]) for q in AN]
    def cyc(L, u): k = u / PI2 * N; i = math.floor(k); return mix(L[i % N], L[(i + 1) % N], k - i)
    RA = [sum(cyc(RA, PI2 * k / N + d) for d in (-.14, -.07, 0, .07, .14)) / 5 for k in range(N)]
    def timbre(a, s):
        u = PI2 * a; ph = mix(cyc(PH, u), math.pi / 2, min(.995, s)); k = max(0, math.sin(ph)); return mo(coque(u, ph, E + .05 * k + .10 * k ** 6))
    plaque(h, 'timbre', 72, 18, timbre, 'Head', e=.004, rebord=(0, 0, 0, 0), ferme=True, miroir=False, bord=.5)
    # joues et couvre-nuque : de la ligne des sourcils jusqu'à la mâchoire, évasé sur la nuque
    ym = t.menton[1]; ouv = lambda y: math.radians(float(np.interp(y, [ym, ym + .28, ym + .62, 7.22, 7.50, 7.74], [40, 33, 31, 37, 45, 42] if not F_ else [38, 31, 28, 35, 43, 40])))
    def joue(a, s):
        v = abs(2 * a - 1); y0 = 7.76; w0 = mix(ouv(mix(y0, ym + .1, s)), math.pi, 1 - v); bas = float(np.interp(w0, [.55, .80, 1.5, 2.3, math.pi], [ym + .14, ym + .06, ym + .34, ym + .10, ym - .02])); y = mix(y0, bas, s); w = mix(ouv(y), math.pi, 1 - v); u = w if a < .5 else PI2 - w
        nu = ls(1.7, 2.7, w); r = cyc(RA, u) * mix(1, mix(.93, 1.0, nu), ls(0, .8, s)) + .20 * nu * ls(.50, 1, s) ** 1.6 + .012 + .13 * math.exp(-((w - 1.62) / .42) ** 2) * ls(7.72, 7.50, y) * ls(6.75, 7.05, y) + .05 * math.exp(-((w - .75) / .35) ** 2) * ls(0, .5, s); return mo(A(math.sin(u) * r, y, O[2] + math.cos(u) * r - .10 * nu * s))
    def os(V): W = np.zeros((len(V), len(rig.noms))); k = .35 * ls(mo(A(0, 7.0, 0))[1], mo(A(0, 6.2, 0))[1], V[:, 1]); W[:, rig.ix['Head']] = 1 - k; W[:, rig.ix['neck_01']] = k; return W
    plaque(h, 'joues', 91, 18, joue, os, e=.005, rebord=(1, 0, 1, 1), r=.0042, miroir=False, bord=.5)
    # bandeau : pointe au milieu du front, au-dessus de l'ouverture
    def band(a, s): u = PI2 * a; f = math.exp(-(math.sin(u / 2) / .16) ** 2); y = mix(7.90 + .09 * f, 7.70 - .13 * f, s); r = cyc(RA, u) + .035 - .09 * max(0, y - 7.78) + .03 * f; return mo(A(math.sin(u) * r, y, O[2] + math.cos(u) * r))
    plaque(h, 'bandeau', 96, 7, band, 'Head', '8d98a8', e=.004, rebord=(1, 1, 0, 0), r=.0036, ferme=True, miroir=False, bord=.5)
    # crête : lame dressée du front à la nuque
    def crete(a, s): q = 2 * a - 1; th = mix(.20, math.pi + .15, s); d = A(0, math.sin(th), math.cos(th)); ph = math.asin(d[1]); k = max(0, d[1]); z = .015 + (.015 + .19 * math.sin(math.pi * min(1, s * .93 + .02)) ** .9) * (1 - abs(q)) ** 1.3; p = coque(0 if d[2] > 0 else math.pi, ph, E + .05 * k + .10 * k ** 6 + z); return mo(p + A(.105 * q * (1 - .35 * s), 0, 0))
    plaque(h, 'crete', 7, 36, crete, 'Head', OR, e=.003, rebord=(0, 0, 0, 0), miroir=False, bord=.6, angle=30)
    # ailettes : trois lames couchées vers l'arrière
    for k, (L, inc, y0, lg) in enumerate(((1.18, 27, 7.56, .42), (1.02, 12, 7.42, .38), (.84, -3, 7.28, .32))):
        u0 = 1.42; r0 = cyc(RA, u0); c, s_ = math.cos(math.radians(inc)), math.sin(math.radians(inc))
        def ail(a, t_, L=L, y0=y0, lg=lg, c=c, s_=s_, k=k): w = lg * (.55 + .45 * math.sin(math.pi * min(1, t_ * 1.25 + .15))) * max(.03, 1 - t_ ** 3.2); q = (a - .5) * w; l = L * t_; return mo(A(r0 + .150 + .030 * k - .02 * t_ - .16 * t_ ** 2 + .05 * (1 - (2 * a - 1) ** 2), y0 + l * s_ + q * c + .10 * t_ ** 2, O[2] + .16 - l * c + q * s_))
        plaque(h, f'ailette{k}', 9, 18, ail, 'Head', ('b2bbc8', 'a3acb9', '8d98a8')[k], e=.004, rebord=(1, 1, 1, 1), r=.0034, bord=.5)
    u = 1.42; r = cyc(RA, u) + .265; gemme(h, mo(A(r, 7.44, O[2] + .17)), (1, 0, .1), .0165, 'Head')
    gemme(h, mo(A(0, 7.83, O[2] + cyc(RA, 0) + .075)), (0, .1, 1), .0150, 'Head', False)
TX = dict(timbre=tx_bord(.6, .16, 0, lambda u, v: motif((u * 6 + .5) % 1 * 2 - 1, 1 - 2 * ((1 - v) - .14) / .62), (0, 0, 0, 0)),
          joues=tx_bord(.52, .15, .0085, lambda u, v: np.maximum(motif((np.minimum(u, 1 - u) - .155) / .115, 1 - 2 * (v - .30) / .52), motif((u - .5) / .17, 1 - 2 * (v - .42) / .50)), (1, 0, 1, 1)))
