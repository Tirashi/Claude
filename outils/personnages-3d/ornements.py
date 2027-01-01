"""Armure d'apparat du style héroïque : grandes épaulières, jambières, gantelets, tabard, épée à runes, et l'or gravé (un rinceau dessiné une fois, posé sur chaque pièce). Bras en croix, côté gauche puis miroir."""
from heroique import *
from PIL import ImageDraw
OR, ACIER_, GEMME = 'cf9236', 'a3acb9', '1fa8c8'
# ---------- rinceau ----------
def _rinceau(Z=1024):
    """deux étages de volutes feuillues de part et d'autre d'un axe en losanges"""
    I = Image.new('L', (Z, Z)); d = ImageDraw.Draw(I); X = lambda x, y: ((x * .5 + .5) * Z, (.5 - y * .5) * Z)
    def rond(x, y, r): a, b = X(x, y); r *= Z / 2; d.ellipse((a - r, b - r, a + r, b + r), fill=255)
    def volute(x, y, r, a0, tours, sg, w):
        """spirale de centre (x, y) : part du rayon r vers le centre"""
        for i in range(500): t = i / 499; a = math.radians(a0) + sg * tours * 2 * math.pi * t; q = r * (1 - t) ** .8 + .012; rond(x + math.cos(a) * q, y + math.sin(a) * q, w * (1 - .45 * t))
        rond(x, y, w * 1.5)
    def feuille(x, y, a, l, w):
        a = math.radians(a); p = []
        for sg in (1, -1): p += [X(x + math.cos(a + .5 * (t - .5)) * l * t - math.sin(a) * sg * w * math.sin(math.pi * t ** .7), y + math.sin(a + .5 * (t - .5)) * l * t + math.cos(a) * sg * w * math.sin(math.pi * t ** .7)) for t in (np.linspace(0, 1, 20) if sg > 0 else np.linspace(1, 0, 20))]
        d.polygon(p, fill=255)
    volute(.42, -.50, .30, 200, 1.6, 1, .038); volute(.34, .30, .24, 170, 1.5, -1, .034); volute(.74, -.02, .15, 250, 1.3, 1, .028)
    for q in ((.16, -.62, -62, .32, .05), (.70, -.66, -35, .24, .045), (.66, -.34, 50, .26, .045), (.13, .46, 62, .40, .05), (.56, .44, 35, .30, .045), (.10, -.12, 25, .30, .045)): feuille(*q)
    for y, r in ((-.86, .09), (-.40, .07), (0, .11), (.42, .07), (.84, .10)): d.polygon([X(0, y - r * 1.5), X(r * .62, y), X(0, y + r * 1.5), X(-r * .62, y)], fill=255)
    a = np.asarray(I, float) / 255; a = np.maximum(a, a[:, ::-1]); return gaussian_filter(a, 3.5)
_M = _rinceau()
def motif(u, v):
    """u, v dans -1..1 -> 0..1"""
    Z = len(_M); ok = (np.abs(u) < 1) & (np.abs(v) < 1); return map_coordinates(_M, [(.5 - np.clip(v, -1, 1) * .5) * (Z - 1), (np.clip(u, -1, 1) * .5 + .5) * (Z - 1)], order=1) * ok
def grave(x, c, H, ph, m, coul=OR):
    """or en relief, cerné d'un trait sombre"""
    k = ls(.30, .70, m); o = ls(.02, .30, m) * (1 - k)
    return (mix(c * (1 - .62 * o)[:, None], np.clip(c * 1.12, 0, 1), k[:, None]), H + .0024 * k - .0012 * o) if ph else (mix(c, srgb(coul), k[:, None]), H)
def tx_grille(nu=1, v0=.0, v1=1., coul=OR, dent=0):
    """pièces en nappe : uv 0..1 le long du bord, 0..1 du haut au bas ; nu rinceaux côte à côte"""
    def tx(x, c, H, ph):
        u = (x.uv[:, 0] * nu) % 1 * 2 - 1; v = 1 - 2 * (x.uv[:, 1] - v0) / (v1 - v0); c, H = grave(x, c, H, ph, motif(u, v), coul)
        return c, H
    return tx
# ---------- plaques ----------
Y0, Z0 = 1.4405, -.066
def plaque(h, nom, n, m, f, os, coul=ACIER_, e=.005, rebord=(1, 0, 1, 0), r=.0046, ferme=False, mat='metal', miroir=True, bord=.35, cord=OR, mc='metal'):
    """nappe f(a, t), a et t de 0 à 1 ; rebord : bourrelet doré sur (bas t=1, haut t=0, côté a=0, côté a=1)"""
    F = lambda i, j: f(i / (n if ferme else n - 1), j / (m - 1)); v, T = grille(n, m, F, ferme); uv = np.stack([np.tile(np.arange(n) / (n - 1), m), np.repeat(np.arange(m) / (m - 1), n)], 1); q = v - v.mean(0); c = np.cross(v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]]); T = T[:, ::-1] if (c * q[T].mean(1)).sum() < 0 else T; w, T2 = epaissir(v, T, e); h.piece(nom, w, T2, coul, os=os, tri=10 ** 9, miroir=miroir, mat=mat, bord=bord, uv=np.r_[uv, uv], angle=50)
    L = []; I = range(n + 1 if ferme else n)
    if ferme or sum(rebord) < 4:
        for k, g in enumerate(([F(i, m - 1) for i in I], [F(i, 0) for i in I], [F(0, j) for j in range(m)], [F(n - 1, j) for j in range(m)])):
            if rebord[k]: L.append(tuyau(g, [r] * len(g), 7, (.31, .2, 1), not (ferme and k < 2)))
    else: g = [F(i, 0) for i in range(n)] + [F(n - 1, j) for j in range(1, m)] + [F(i, m - 1) for i in range(n - 2, -1, -1)] + [F(0, j) for j in range(m - 2, -1, -1)]; L.append(tuyau(g, [r] * len(g), 7, (.31, .2, 1), False))
    if L: v, T = assemble(L); h.piece(nom + '_or', v, T, cord, os=os, tri=10 ** 9, miroir=miroir, mat=mc, bord=.4)
def gemme(h, p, n, r, os, miroir=True, coul=GEMME):
    """pierre bombée dans un chaton d'or, tournée vers n"""
    n = un_(A(*n)); p = A(*p); a = (0, 1, 0) if abs(n[1]) < .9 else (1, 0, 0); v, T = tuyau([p + n * y * r for y in (-.5, .05, .22, .30, .12)], [r * k for k in (1.5, 1.55, 1.42, 1.18, 1.0)], 22, a); h.piece('chaton', v, T, OR, os=os, tri=9999, miroir=miroir, mat='metal', bord=.4)
    v, T = tuyau([p + n * y * r for y in (.05, .30, .48, .60, .64)], [r * k for k in (1.05, .98, .78, .45, .08)], 18, a); h.piece('gemme', v, T, coul, os=os, tri=9999, miroir=miroir, mat='oeil', bord=0, peint=lambda V, b: b * (.45 + .9 * ls(-.9, .9, (V - p * [np.sign(V[:, 0].mean() + 1e-9) if miroir else 1, 1, 1])[:, 1] / r))[:, None])
cr = lambda a, s=.11, c=.5: math.exp(-((a - c) / s) ** 2)   # arête
def spalliere(h, Y, Z, x0, R0):
    """épaulière de cuir à deux lames bordées d'or, sur la seule épaule gauche (femme)"""
    def coque(a0, l, r0, po):
        def f(a, t): u = math.radians(mix(-24, 204, a)); k = cr(a, .14); R = (r0 + .010 * math.sin(math.pi * min(1, t + .05)) + .012 * t ** 3 + .012 * k * t) * math.sqrt(max(.10, 1 - (max(0, .45 - t) / .50) ** 2)); return A(a0 + l * t * (1 + po * k * t), Y + math.sin(u) * R, Z + math.cos(u) * R)
        return f
    o1, o2 = {'upperarm_l': .55, 'clavicle_l': .45}, {'upperarm_l': .85, 'clavicle_l': .15}
    plaque(h, 'sp2', 36, 9, coque(x0 + .070, .095, R0 * .97, .25), o2, '5f3620', miroir=False, mat='cuir', r=.0036, rebord=(1, 0, 0, 0)); plaque(h, 'sp1', 40, 12, coque(x0, .130, R0, .28), o1, '7a4526', miroir=False, mat='cuir', r=.0042, rebord=(1, 0, 0, 0)); gemme(h, (x0 + .062, Y + R0 * 1.10, Z), (-.1, 1, 0), .0125, o1, False, '2f9a5a')
    return dict(sp1=tx_grille(3, .22, .94), sp2=tx_grille(5, .40, .95))
def cape(h, rig):
    """cape courte fendue, agrafée sous les épaulières ; le bas suit un peu les jambes"""
    def f(a, t): s = 2 * a - 1; l = mix(.135, .250, t ** .7); y = 1.535 - .045 * s * s * (1 - t) - .92 * t + .030 * math.cos(s * 9) * t ** 4; return A(s * l, y, -.158 - .050 * math.sin(math.pi * min(1, t * .75 + .1)) - .055 * t + .075 * s * s * (.6 + .5 * t) + .016 * t * math.cos(s * 13) + .006 * t * math.sin(s * 29))
    def os(V):
        W = np.zeros((len(V), len(rig.noms))); y = V[:, 1]; a = ls(1.02, 1.22, y); j = .42 * ls(.98, .66, y); l = ls(-.14, .14, V[:, 0]); W[:, rig.ix['spine_03']] = a; W[:, rig.ix['pelvis']] = (1 - a) * (1 - j); W[:, rig.ix['thigh_l']] = (1 - a) * j * l; W[:, rig.ix['thigh_r']] = (1 - a) * j * (1 - l); return W
    plaque(h, 'cape', 46, 30, f, os, 'a3262c', .004, rebord=(1, 0, 1, 1), r=.0044, mat='tissu', miroir=False, bord=.2)
def epaulieres(h):
    def coque(x0, l, r0, ev, u0, u1, po, co=0):
        def f(a, t): u = math.radians(mix(u0, u1, a)); k = cr(a, .13); R = (r0 + .012 * math.sin(math.pi * min(1, t * .95 + .05)) + ev * t ** 3 + .014 * k * (.3 + .7 * t)) * math.sqrt(max(.08, 1 - (max(0, .46 - t) / .50) ** 2) if co else 1); return A(x0 + l * t * (1 + po * k * t), Y0 + math.sin(u) * R, Z0 + math.cos(u) * R)
        return f
    o3, o2, o1 = 'upperarm_l', {'upperarm_l': .85, 'clavicle_l': .15}, {'upperarm_l': .5, 'clavicle_l': .5}
    plaque(h, 'ep3', 36, 7, coque(.300, .078, .088, .016, -32, 212, .30), o3, r=.0040); plaque(h, 'ep2', 40, 8, coque(.232, .098, .101, .019, -36, 216, .32), o2, r=.0044); plaque(h, 'ep1', 48, 14, coque(.084, .184, .108, .028, -38, 218, .30, 1), o1, e=.006, rebord=(1, 0, 0, 0), r=.0060)
    gemme(h, (.166, Y0 + .1325, Z0), (-.12, 1, 0), .0195, o1)
def gantelets(h, rig):
    def f(a, t): u = 2 * math.pi * a; k = max(0, math.sin(u)) ** 6; x = .528 - .040 * k * (1 - t) + .180 * t; R = float(np.interp(x, [.48, .53, .575, .64, .70, .715], [.082, .074, .0655, .0545, .0465, .0490])) + .004 * k; return A(x, 1.441 + math.sin(u) * R, -.0665 + math.cos(u) * R)
    plaque(h, 'canon', 48, 12, f, 'lowerarm_l', rebord=(1, 1, 0, 0), ferme=True, r=.0046)
    g = next(p for p in h.L if p['nom'] == 'gant'); V, T, N = g['V'], g['T'], g['normales']; xk = np.mean([rig.pos[f'{d}_01_l'][0] for d in DOIGTS_]); xw = rig.pos['hand_l'][0]
    po = g['os'](V)[:, [rig.ix[f'thumb_0{k}_l'] for k in (1, 2, 3)]].sum(1); F = adoucit(np.minimum(np.minimum(V[:, 0] - xw - .004, xk - .007 - V[:, 0]) * 20, np.minimum(N[:, 1] - .30, (.22 - po) * 2))[:, None], T, 3)[:, 0]; w, t, n = coupe(V, T, F, N); w = adoucit(w, t, 2); n = adoucit(n, t, 6); n /= np.linalg.norm(n, axis=1)[:, None]; s = (w[:, 0] - xw) / (xk - xw) * 3; B_ = np.array(max(bords(t), key=len)[:-1])
    for _ in range(12): w[B_] = (np.roll(w[B_], 1, 0) + 2 * w[B_] + np.roll(w[B_], -1, 0)) / 4   # bord net
    w = w + n * (.0062 + .0035 * (s % 1))[:, None]; h.piece('dos', *epaissir(w, t, .0035), ACIER_, os='hand_l', tri=10 ** 9, miroir=True, mat='metal', bord=.55)
    L = max(bords(t), key=len); q = w[L[:-1]]
    for _ in range(10): q = (np.roll(q, 1, 0) + 2 * q + np.roll(q, -1, 0)) / 4
    q = q[::max(1, len(q) // 70)]; v, T_ = tuyau(np.r_[q, q[:2]], [.0026] * (len(q) + 2), 6, (.3, .2, 1), False); h.piece('dos_or', v, T_, OR, os='hand_l', tri=9999, miroir=True, mat='metal', bord=.4)
def jambieres(h, rig, BOT):
    ax_ = lambda y: float(np.interp(y, [.085, .14, .24, .34, .47], [-.040, -.036, -.027, -.024, -.008])); ra = lambda y: float(np.interp(y, [.085, .14, .24, .34, .42, .47], [.037, .0385, .049, .060, .0725, .075]))
    def f(a, t): k = cr(a, .12); y = mix(.415 + .040 * k, .118 - .012 * k, t); u = math.radians(mix(-104, 104, a)); R = ra(y) + .010 + .007 * k + .010 * max(0, 1 - t * 5); return A(.089 + math.sin(u) * R, y, ax_(y) + math.cos(u) * R)
    plaque(h, 'greve', 36, 16, f, 'calf_l', rebord=(1, 1, 1, 1), r=.0044)
    def g(a, t): k = cr(a, .15); v = 2 * t - 1; y = .548 - v * (.060 + .040 * k); u = math.radians(mix(-98, 98, a)); R = .086 + .017 * k * (1 - .6 * v * v) - .012 * v * v; return A(.090 + math.sin(u) * R, y, .004 + math.cos(u) * R)
    plaque(h, 'genou', 34, 11, g, {'thigh_l': .45, 'calf_l': .55}, rebord=(1, 1, 1, 1), r=.0046); gemme(h, (.090, .548, .1085), (0, 0, 1), .0125, {'thigh_l': .45, 'calf_l': .55})
    def sab(P): u, X, w, _ = BOT.plan(P); s = (u - .36) * 7.5; return np.maximum(np.maximum(np.maximum(np.maximum((u - 1.012) * BOT.L, P[:, 1] - .070 - .07 * ls(.92, .55, u) + .020 * ls(.95, 1.0, u)), BOT.dessus(P) - .0055 - .0035 * (1 - s % 1) + .0025 * np.exp(-(X / .006) ** 2) * -1), .36 + .02 * np.cos(X * 90) - u), BOT.base(u) + .003 - P[:, 1])
    h.champ('soleret', sab, (.0, .0, -.08), (.19, .125, .20), .0036, ACIER_, tri=3600, os=BOT.poids(rig), miroir=True, mat='metal', bord=.55)
def bassin(h, jupe, N_J, os_jupe):
    J = lambda u, t, e: A(*jupe(u / 360 * N_J, t * 7)) * [1, 1, 1] + A(math.sin(math.radians(u)) * e, 0, math.cos(math.radians(u)) * e)
    def lisse(u, t, e): return sum(J(u + d, t, e) for d in (-15, -7.5, 0, 7.5, 15)) / 5
    def tas(a, t): k = cr(a, .22); return lisse(mix(42, 116, a), t * (.66 + .16 * k), .020 + .008 * k + .006 * t)
    plaque(h, 'tassette', 24, 12, tas, os_jupe, rebord=(1, 0, 1, 1), r=.0046)
    def tab(a, t): w = 1 - .10 * math.sin(math.pi * t); return lisse(mix(-25, 25, a) * w, t * (1.17 + .10 * cr(a, .3)), .022 + .026 * t + .004 * math.sin(a * 12) * t)
    plaque(h, 'tabard', 26, 20, tab, os_jupe, '9c2a2a', .004, rebord=(1, 0, 1, 1), r=.0042, mat='tissu', miroir=False, bord=.2); W = {'pelvis': .6, 'spine_01': .4}
    v, T = tuyau([(0, 1.018, z) for z in (.118, .134, .142, .143, .137)], [.040, .042, .038, .031, .027], 30, (0, 1, 0)); h.piece('boucle', v, T, OR, os=W, tri=9999, mat='metal', bord=.4); gemme(h, (0, 1.018, .140), (0, 0, 1), .0145, W, False)
def epee(h, P0):
    L = []
    for s in (1, -1): y = np.linspace(.0, .125, 15); L.append(tuyau([P0 + A(0, s * q, .083 + .040 * math.sin(q / .125 * 2.2) + .030 * ls(.09, .125, q)) for q in y], [(.0135 - .0075 * q / .125 + .007 * math.exp(-((q - .112) / .010) ** 2), .0115 - .005 * q / .125) for q in y], 10, (0, 0, 1)))
    v, T = assemble(L); h.piece('garde', v, T, OR, os='hand_r', mat='metal', tri=9999, bord=.4)
    for s in (1, -1): gemme(h, P0 + A(s * .0095, 0, .086), (s, 0, 0), .0095, 'hand_r', False)
def tx_lame(P0):
    """runes bleues dans la gouttière"""
    def tx(x, c, H, ph):
        y, z = x.P[:, 1] - P0[1], x.P[:, 2] - P0[2]; k = np.floor((z - .150) / .046); w = ((z - .150) / .046 - k - .5) * .046; f = lambda a, b: ((np.sin(k * a + b) * 43758.5) % 1); s = lambda a, b, p, q: np.hypot(y - np.clip(0, 0, 0) - (a + (p - a) * np.clip(((y - a) * (p - a) + (w - b) * (q - b)) / ((p - a) ** 2 + (q - b) ** 2), 0, 1)), w - (b + (q - b) * np.clip(((y - a) * (p - a) + (w - b) * (q - b)) / ((p - a) ** 2 + (q - b) ** 2), 0, 1)))
        d = s(-.008, -.015, -.008, .015); d = np.minimum(d, np.where(f(3.1, 1) > .5, s(-.008, .015, .008, .004), s(-.008, .002, .008, .015))); d = np.minimum(d, np.where(f(5.7, 2) > .5, s(-.008, .0, .008, -.011), s(.008, .004, .008, -.015))); m = ls(.0026, .0012, d) * (z > .15) * (k < 12); halo = np.exp(-(d / .006) ** 2) * (z > .15) * (k < 12)
        return (mix(mix(c, c * A(.35, .9, 1.1) + A(0, .10, .16), (.75 * halo)[:, None]), A(.05, .95, 1.0), m[:, None]), H - .002 * m) if ph else (c, H)
    return tx
def tx_cuirasse(x, c, H, ph):
    f = np.where(x.N[:, 2] > 0, 1, 0); u = x.P[:, 0] / .165; v = (x.P[:, 1] - 1.235) / .165; m = motif(u, v) * ls(.25, .45, np.abs(x.N[:, 2])); c, H = grave(x, c, H, ph, m); return c, H
def tx_cape(x, c, H, ph):
    u, v = x.uv[:, 0], x.uv[:, 1]; m = np.maximum(motif((u - .5) / .36, 1 - 2 * (v - .30) / .46), motif((u * 7) % 1 * 2 - 1, 1 - 2 * (v - .85) / .11)); c = c if ph else c * mix(1.12, .62, v)[:, None]; return grave(x, c, H, ph, m)
def tx_ecu(B, EL, EB, EH):
    def tx(x, c, H, ph):
        q = x.P[:, 0] - B[0], x.P[:, 2] - B[2]; m = motif(q[0] / (EL * .80), (q[1] + .05) / (EB * .76)) * (x.N[:, 1] > 0); r = np.hypot(q[0] / EL, (q[1] + .06) / EB); c = c if ph else c * (1.25 - .62 * r)[:, None]; return grave(x, c, H, ph, m)
    return tx
def armure(h, rig, BOT, jupe, N_J, os_jupe, P0):
    ote = ('epaule', 'lamelle', 'cordon', 'genouillere', 'brassard', 'boucle', 'sacoche', 'garde', 'croix', 'sangle'); h.L = [p for p in h.L if p['nom'].removesuffix('_r') not in ote]
    def os_acier(V):
        """l'acier ne suit que le buste : sinon il se déchire quand le bras se lève"""
        W = np.zeros((len(V), len(rig.noms))); a = ls(1.16, 1.30, V[:, 1]); b = ls(1.14, 1.04, V[:, 1]); W[:, rig.ix['spine_03']] = a; W[:, rig.ix['spine_01']] = b; W[:, rig.ix['spine_02']] = 1 - a - b; return W
    for p in h.L:
        if p['nom'] in ('cuirasse', 'galon'): p['os'] = os_acier
    cape(h, rig); epaulieres(h); gantelets(h, rig); jambieres(h, rig, BOT); bassin(h, jupe, N_J, os_jupe); epee(h, P0)
    return dict(ep1=tx_grille(3, .10, .92), ep2=tx_grille(5, .12, .95), ep3=tx_grille(5, .1, .95), canon=tx_grille(3, .08, .95), greve=tx_grille(1, .05, .95), tassette=tx_grille(1, .03, .95), tabard=tx_grille(1, .30, .93), lame=tx_lame(P0), cuirasse=tx_cuirasse, cape=tx_cape)
