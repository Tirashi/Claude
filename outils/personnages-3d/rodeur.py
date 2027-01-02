"""Le rôdeur (02/01), d'après les images d'Amalur : capuche à bandeau de métal, chèche drapé, gilet de cuir clouté, bandoulières croisées à couteaux, sacoches, sangles. Modelé sur l'homme, reporté sur la femme par tenues.py ; la capuche est faite sur chaque tête."""
from ornements import *
from coffre import coffre, poser
VERT, VERTF, CHEMISE, CUIR, CUIRF, CUIRC, FER, GEM = '3f5a30', '2a4236', '5d6239', '633f26', '40291b', '714a2a', 'a3acb9', '8fc23a'; CLOU = 'a9a79b'
def clous(W, H_, sp=.022, d0=.0105, r0=.0036, cotes=(1, 1, 1, 1), m=None):
    """rangée de clous d'acier le long des bords choisis (bas, haut, a=0, a=1) d'une pièce de W × H_ mètres, et motif éventuel"""
    def tx(x, c, H, ph):
        u, v = x.uv[:, 0] * W, x.uv[:, 1] * H_; k = 0 * u
        for ok, d, l, L in zip(cotes, (H_ - v, v, u, W - u), (u, u, v, v), (W, W, H_, H_)):
            if ok: n = max(1, round(L / sp)); k = np.maximum(k, ls(r0 + .0008, r0 - .0006, np.hypot(((l / L * n) % 1 - .5) * L / n, d - d0)))
        c = c if ph else c * mix(1.12, .74, x.uv[:, 1])[:, None]; c, H = grave(x, c, H, ph, k, CLOU)
        return grave(x, c, H, ph, m(x.uv[:, 0], x.uv[:, 1]) * (k < .05)) if m else (c, H)
    return tx
def tx_gilet(x, c, H, ph):
    """losanges piqués, un clou à chaque croisement"""
    a = np.arctan2(x.P[:, 0], x.P[:, 2] + .012) * .150; y = x.P[:, 1]; p, q = a / .036 + y / .044, a / .036 - y / .044; f = lambda t: np.abs((t + .5) % 1 - .5); l = np.minimum(f(p), f(q)); k = ls(.125, .085, np.hypot(f(p), f(q))); s = ls(.060, .015, l) * (1 - k)
    c, H = (c * (1 - .50 * s)[:, None], H - .0011 * s) if ph else (c, H); return grave(x, c, H, ph, k, CLOU)
def fabrique(h, rig, M0, G, nappe, gemme, pantalon, bottes, gant, fini, part, raide, tu, F_):
    P_ = {}; cof = coffre(M0.torse, arete=0); S = poser(cof)
    def acier(V):
        W = np.zeros((len(V), len(rig.noms))); a = ls(1.10, 1.24, V[:, 1]); b = ls(1.10, 1.02, V[:, 1]); pe = ls(1.02, .95, V[:, 1]); W[:, rig.ix['spine_03']] = a; W[:, rig.ix['spine_01']] = b * (1 - pe); W[:, rig.ix['pelvis']] = b * pe; W[:, rig.ix['spine_02']] = 1 - a - b; return W
    def os_gousset(V):
        W = acier(V).copy(); u = ls(.160, .205, np.abs(V[:, 0])); W *= (1 - u)[:, None]; i = np.arange(len(V)); W[i, np.where(V[:, 0] > 0, rig.ix['clavicle_l'], rig.ix['clavicle_r'])] += u; return W
    # ---- corps
    bord = lambda P: np.maximum(np.maximum(.955 - P[:, 1], .088 - np.linalg.norm((P - A(0, 1.52, .0)) * [1, 1, .9], axis=1)), M0.emmanchure(P))
    h.champ('gilet', lambda P: inter(cof(P, .012), bord(P), .004), (-.24, .93, -.19), (.24, 1.53, .19), .0042, CUIR, tri=4200, mat='cuir', bord=.5, angle=38, os=acier)
    c_ = rig.pos['upperarm_l']; h.champ('gousset', lambda P: un(ell(P, c_, (.070,) * 3), np.maximum(M0.torse(P, .008), np.maximum(.120 - P[:, 0], -M0.emmanchure(P) - .016)), .01), (.10, 1.28, -.20), (.30, 1.56, .12), .005, CHEMISE, tri=1500, mat='tissu', os=os_gousset, miroir=True, bord=.1)
    def arete(th):
        d = lambda f: A(.262, 1.425, -.06) + .108 * A(-math.cos(f), math.sin(f) * math.cos(th), math.sin(f) * math.sin(th) / .8); a, b = 0., 2.6
        for _ in range(30): m = (a + b) / 2; a, b = (m, b) if cof(d(m)[None])[0] < .012 else (a, m)
        return d(a)
    v, T = tuyau([arete(x) for x in np.linspace(0, 2 * math.pi, 65)], [(.0082, .0082) if F_ else (.0062, .0062)] * 65, 8, (1, 0, 0), False); h.piece('cordon', v, T, CUIRC, os=acier, tri=9999, mat='cuir', miroir=True, bord=.5)
    # sangles du ventre, boucle décalée
    def boucle(a, y, e, l=.017, ht=.019, nom='boucle_f', os=acier, mi=False):
        da = math.degrees(l / .15); q = [S(a + i * da, y + j * ht, e) for i, j in ((-1, 1), (1, 1), (1, -1), (-1, -1))]; q = [mix(q[i], q[(i + 1) % 4], k / 4) for i in range(4) for k in range(4)]; w, T = tuyau(q + q[:2], [.0034] * 18, 6, (.3, 1, .2), False); h.piece(nom, w, T, OR, os=os, tri=9999, miroir=mi, mat='metal', bord=.4)
    for k, y in enumerate((1.182, 1.136, 1.090)):
        nappe('sangle_v', 60, 5, lambda a, t: S(mix(-118, 118, a), y + .016 * (1 - 2 * t) - .012 * math.cos(math.radians(mix(-118, 118, a))), .019 + .003 * math.sin(math.pi * t)), acier, CUIRF, e=.004, rebord=(0, 0, 0, 0), miroir=False, mat='cuir', bord=.6); boucle((16, -14, 18)[k], y - .012, .0265)
    # bandoulières croisées et couteaux de lancer
    def voie(s, t): return (s * mix(-37, 74, t), 1.478 - (.262 if F_ else .285) * t + .020 * math.sin(math.pi * t))
    G_, M_, C_ = [], [], []
    for s in (1, -1):
        e0 = .021 if s > 0 else .026
        def av(a, t, s=s, e0=e0): an, y = voie(s, a); return S(an, y + (.019 if s > 0 else -.019) * (1 - 2 * t) * (1 if s > 0 else -1), e0 + .003 * math.sin(math.pi * t))
        def ar(a, t, s=s, e0=e0): return S(s * mix(74, 218, a), (1.216 if F_ else 1.193) + (.262 if F_ else .285) * ls(0, 1, a) + .019 * (1 - 2 * t), e0)
        nappe('bando', 44, 5, av, acier, CUIRF, e=.005, rebord=(0, 0, 0, 0), miroir=False, mat='cuir', bord=.6); nappe('bando', 40, 5, ar, acier, CUIRF, e=.005, rebord=(0, 0, 0, 0), miroir=False, mat='cuir', bord=.6)
        for t in (.50, .635, .77, .905):
            f = lambda t, e: S(*voie(s, t), e); p = f(t, e0 + .011); n = un_(f(t, .06) - f(t, .02)); tg = un_(f(t + .03, .03) - f(t - .03, .03)); b = np.cross(n, tg); b = un_(b * np.sign(b[1]) + A(0, .45, 0)); b = un_(b - n * (b @ n))
            q = lambda L: [p + b * x for x in L]
            G_.append(tuyau(q((.020, .016, -.020, -.048, -.056)), [(.0105, .0055), (.0115, .0062), (.0105, .0058), (.0062, .0042), (.0015, .0015)], 10, n)); C_.append(tuyau(q((.019, .020, .025, .026)), [(.008, .004), (.0155, .0062), (.0155, .0062), (.008, .004)], 10, n)); M_.append(tuyau(q((.024, .030, .040, .052, .056)), [.0052, .0062, .0054, .0062, .0055], 8, n)); C_.append(tuyau(q((.055, .057, .062, .065)), [.004, .0076, .0074, .003], 8, n)); C_.append(tuyau([p + b * .004 + n * .0055 * k for k in (.9, 1.25, 1.35)], [.0036, .0032, .0004], 7, b))
    for nom, L, co, ma in (('gaine', G_, CUIRC, 'cuir'), ('manche_c', M_, CUIRF, 'bois'), ('garde_c', C_, CLOU, 'metal')): v, T = assemble(L); h.piece(nom, v, T, co, os=acier, tri=9999, mat=ma, bord=.5)
    # chèche : trois tours drapés
    def chech(P):
        q = P - A(0, 1.50, -.002); a = np.arctan2(q[:, 0], q[:, 2]); r = np.hypot(q[:, 0], q[:, 2] * .96); d = 9 * np.ones(len(P))
        for R, y, e, k, f in ((.090, .050, .024, 1, .5), (.106, .020, .027, 2, 2.2), (.122, -.014, .026, 1, 4.0)): d = un(d, np.hypot(r - R - .006 * np.sin(a * 2 + f), (q[:, 1] - y + .020 * np.cos(a) + .010 * np.sin(a * k + f)) * .85) - e, .004)
        return d + .0026 * np.sin(q[:, 1] * 260 + 2.2 * np.sin(a * 2 + 1) + a * 3) * ls(.06, .10, r)
    h.champ('echarpe', chech, (-.18, 1.40, -.18), (.18, 1.62, .18), .0044, VERTF, os={'spine_03': .8, 'neck_01': .2}, tri=4200, mat='tissu', bord=.3)
    # pans de la tunique, et cuir découpé par-dessus
    def jup(u_, t, e, pl, l): u = math.radians(u_); r = 1 + .36 * t; f = pl * (.018 * math.sin(u * 10) + .006 * math.sin(u * 5 + 1)) * t; return A(math.sin(u) * (.176 * r + f + e), .985 - l * t, -.012 + math.cos(u) * (.137 * r + .03 * t + f + e))
    nappe('pan_v', 110, 12, lambda a, t: jup(mix(12 + 12 * t, 348 - 12 * t, a), t, 0, 1, .345 + .035 * math.sin(a * math.pi) ** 2 + .010 * math.sin(a * 43)), M0.os_jupe, VERT, e=.004, rebord=(1, 0, 1, 1), r=.0036, miroir=False, mat='tissu', bord=.3, cord=CUIRC, mc='cuir')
    nappe('pan_c', 30, 12, lambda a, t: jup(mix(24, 84, a), t * (.66 + .22 * (1 - abs(2 * a - 1)) ** .9), .014 + .004 * t, .25, .345), M0.os_jupe, CUIR, e=.005, rebord=(1, 0, 1, 1), r=.0040, mat='cuir', bord=.5, cord=CUIRC, mc='cuir')
    W_ = {'pelvis': .6, 'spine_01': .4}; Sb = lambda a, y, e: S(a, y, e)
    nappe('ceinture_m', 72, 7, lambda a, t: Sb(360 * a, mix(1.050, 1.000, t) - .012 * math.cos(6.2832 * a), .024 + .004 * math.sin(math.pi * t)), W_, CUIRF, e=.006, rebord=(1, 1, 0, 0), r=.0034, ferme=True, miroir=False, mat='cuir', bord=.5, cord=CUIRC, mc='cuir')
    p0 = Sb(0, 1.013, .034); v, T = tuyau([p0 + A(x * .034, y * .029, 0) for x, y in [(math.copysign(abs(math.cos(b)) ** .6, math.cos(b)), math.copysign(abs(math.sin(b)) ** .6, math.sin(b))) for b in np.linspace(0, 2 * math.pi, 33)]], [(.0066, .0056)] * 33, 8, (0, 0, 1), False); h.piece('boucle', v, T, FER, os=W_, tri=9999, mat='metal', bord=.5); v, T = tuyau([p0 + A(x, 0, .005) for x in (-.034, 0, .034)], [.0038] * 3, 7, (0, 1, 0)); h.piece('boucle', v, T, FER, os=W_, tri=9999, mat='metal', bord=.5)
    for an, w, ht in ((58, .030, .036), (88, .026, .032), (-66, .034, .040)):   # sacoches à rabat
        b = Sb(an, .985, .046); b[1] = .966; R_ = rot('y', an); h.champ('sacoche', lambda P: boi(P, b, (w, ht, .017), .011, R_), b - .08, b + .08, .0042, CUIR, os=W_, tri=700, mat='cuir', bord=.6)
        d = R_ @ A(0, 0, 1); o = b + A(0, ht * .42, 0) + d * .003; h.champ('rabat', lambda P: np.maximum(boi(P, o, (w + .003, ht * .66, .0185), .011, R_), (o[1] - ht * .50 + .30 * np.abs((P - o) @ (R_ @ A(1, 0, 0)))) - P[:, 1]), b - .08, b + .08, .0040, CUIRF, os=W_, tri=700, mat='cuir', bord=.6); gemme(h, o - A(0, ht * .30, 0) + d * .0165, d, .0062, W_, False, CLOU)
    tu = {**tu, 'coul': CHEMISE, 'peint': None}
    P_['corps'] = [raide(part(tu, lambda V: .112 - np.linalg.norm((V - A(0, 1.52, 0)) * [1, 1, .9], axis=1)), 1)] + [{**fini(p), **(dict(clair=.72) if p['nom'][:7] == 'gousset' else {})} for p in h.L]; h.L = []
    # ---- bras : manche plissée, deux lames de cuir clouté à l'épaule, canon d'avant-bras en acier et cuir
    fm = lambda P: np.maximum(M0.manche(P, -.003 + .007 * ls(.33, .44, np.abs(P[:, 0]))) + .0020 * np.sin(np.abs(P[:, 0]) * 120 + 3 * np.sin(np.arctan2(P[:, 1] - 1.44, P[:, 2] + .066) * 2)) * ls(.22, .30, P[:, 0]), np.maximum(.192 - P[:, 0], P[:, 0] - .565))
    h.champ('manche_r', fm, (.17, 1.33, -.17), (.58, 1.54, .04), .0046, CHEMISE, tri=2600, mat='tissu', miroir=True, bord=.15)
    Y0, Z0 = 1.4405, -.066; o3, o2, o1 = 'upperarm_l', {'upperarm_l': .85, 'clavicle_l': .15}, {'upperarm_l': .5, 'clavicle_l': .5}
    def lam(x0, l, r0, ev, u0, u1, po, co=0):
        def f(a, t): u = math.radians(mix(u0, u1, a)); k = cr(a, .20); R = (r0 + .008 * math.sin(math.pi * min(1, t)) + ev * t ** 2) * math.sqrt(max(.08, 1 - (max(0, .46 - t) / .50) ** 2) if co else 1); return A(x0 + l * t * (1 + po * k * t), Y0 + math.sin(u) * R, Z0 + math.cos(u) * R)
        return f
    nappe('ep3', 32, 7, lam(.290, .066, .078, .012, -14, 194, .28), o3, CUIR, e=.006, r=.0038, cord=CUIRC, mc='cuir', mat='cuir', bord=.5); nappe('ep2', 36, 8, lam(.226, .086, .088, .014, -20, 200, .30), o2, CUIR, e=.006, r=.0040, cord=CUIRC, mc='cuir', mat='cuir', bord=.5); nappe('ep1', 44, 13, lam(.108, .142, .097, .018, -26, 206, .30, 1), o1, CUIRF, e=.007, rebord=(1, 0, 0, 0), r=.0052, cord=FER, mat='cuir', bord=.5)
    nappe('canon', 48, 12, lambda a, t: (lambda u, k: (lambda x: (lambda R: A(x, Y0 + math.sin(u) * R, Z0 + math.cos(u) * R))(float(np.interp(x, [.49, .55, .60, .68, .735, .75], [.074, .0670, .0600, .0505, .0485, .0530]))))(mix(.545 - .045 * k, .738 + .010 * k, t)))(6.2832 * a, max(0, math.sin(6.2832 * a)) ** 4), 'lowerarm_l', CUIR, e=.005, rebord=(1, 1, 0, 0), r=.0042, ferme=True, mat='cuir', bord=.5, cord=CUIRC, mc='cuir')
    nappe('plaque_b', 20, 12, lambda a, t: (lambda u, x: (lambda R: A(x, Y0 + math.sin(u) * R, Z0 + math.cos(u) * R))(float(np.interp(x, [.49, .55, .60, .68, .735, .75], [.074, .0670, .0600, .0505, .0485, .0530])) + .0085 + .004 * cr(a, .2)))(math.radians(mix(38, 142, a)), mix(.520 - .012 * cr(a, .25), .722 + .014 * cr(a, .25), t)), 'lowerarm_l', FER, e=.005, rebord=(1, 1, 1, 1), r=.0038, bord=.5)
    for x in (.590, .668): nappe('lien_b', 40, 5, lambda a, t: (lambda u, R: A(x + .011 * (2 * t - 1), Y0 + math.sin(u) * R, Z0 + math.cos(u) * R))(6.2832 * a, float(np.interp(x, [.55, .60, .68], [.0670, .0600, .0505])) + .0070 + .0085 * ls(.15, .75, math.sin(6.2832 * a))), 'lowerarm_l', CUIRF, e=.004, rebord=(0, 0, 0, 0), ferme=True, mat='cuir', bord=.5)
    P_['bras'] = [fini(p) for p in h.L] + [{**p, 'coul': '4d3120'} for p in gant]; h.L = []
    # ---- jambes : braies, cuissard de cuir sur le côté, sangles, genouillère
    pantalon('3f3f2e')
    nappe('cuissard', 26, 18, lambda a, t: G.pt('jambe', mix(.845, .575, t) + .018 * math.sin(math.pi * a) * (1 - 2 * t), mix(20, 158, a), .0085 + .004 * math.sin(math.pi * a)), 'thigh_l', CUIR, e=.005, rebord=(1, 1, 1, 1), r=.0036, mat='cuir', bord=.5, cord=CUIRC, mc='cuir')
    for y in (.775, .700):
        nappe('sangle_c', 44, 5, lambda a, t: G.pt('jambe', y - .028 * (t - .5) + .010 * math.sin(6.2832 * a), 360 * a, .0100 + .0085 * ls(-.25, .25, math.sin(6.2832 * a))), 'thigh_l', CUIRF, e=.004, rebord=(0, 0, 0, 0), ferme=True, mat='cuir', bord=.6); p = G.pt('jambe', y + .006, 38, .025); v, T = tuyau([p + A(math.cos(a) * .016, math.sin(a) * .018, -math.cos(a) * .010) for a in np.linspace(0, 6.2832, 21)], [.0034] * 21, 7, (0, 0, 1), False); h.piece('boucle_c', v, T, OR, os='thigh_l', tri=9999, mat='metal', miroir=True, bord=.4)
    nappe('genou_m', 30, 11, lambda a, t: (lambda k, v: G.pt('jambe', .545 - v * (.052 + .034 * k), mix(-84, 84, a), .021 + .012 * k * (1 - v * v) - .006 * v * v))(cr(a, .16), 2 * t - 1), {'thigh_l': .45, 'calf_l': .55}, CUIRF, e=.006, rebord=(1, 1, 1, 1), r=.0042, mat='cuir', cord=FER); P_['jambes'] = [fini(p) for p in h.L]; h.L = []
    # ---- bottes : revers long, trois brides à boucle
    ra = lambda y: float(np.interp(y, [.085, .14, .24, .34, .42, .47], [.037, .0385, .049, .060, .0725, .075])); az = lambda y: float(np.interp(y, [.085, .14, .24, .34, .47], [-.040, -.036, -.027, -.024, -.008]))
    nappe('revers_b', 56, 8, lambda a, t: (lambda y, u: A(.089 + math.sin(u) * (ra(y) + .007 + .006 * t), y, az(y) + math.cos(u) * (ra(y) + .007 + .006 * t)))(.468 - t * (.085 + .030 * math.cos(6.2832 * a)), 6.2832 * a), 'calf_l', CUIRC, e=.005, rebord=(1, 1, 0, 0), r=.0036, ferme=True, mat='cuir', bord=.5, cord=CUIRF, mc='cuir')
    for y in (.285, .222, .152):
        nappe('bride', 40, 5, lambda a, t: (lambda q, u: A(.089 + math.sin(u) * (ra(q) + .0080), q + .010 * math.cos(u), az(q) + math.cos(u) * (ra(q) + .0080)))(y - .024 * (t - .5), 6.2832 * a), 'calf_l', CUIRF, e=.004, rebord=(0, 0, 0, 0), ferme=True, mat='cuir', bord=.6); u = 1.0; R = ra(y) + .0135; p = A(.089 + math.sin(u) * R, y + .005, az(y) + math.cos(u) * R); tg = A(math.cos(u), 0, -math.sin(u)); v, T = tuyau([p + tg * math.cos(a) * .012 + A(0, math.sin(a) * .016, 0) for a in np.linspace(0, 6.2832, 19)], [.0030] * 19, 6, (math.sin(u), 0, math.cos(u)), False); h.piece('boucle_b', v, T, OR, os='calf_l', tri=9999, mat='metal', miroir=True, bord=.4)
    P_['pieds'] = [{**p, 'coul': '4f3320'} if p['nom'][:5] == 'botte' else p for p in bottes] + [fini(p) for p in h.L]; h.L = []
    TEX = dict(gilet=tx_gilet, pan_c=clous(.20, .28, cotes=(1, 0, 1, 1)), ep1=clous(.42, .15, m=lambda u, v: motif((u - .5) / .22, 1 - 2 * (v - .30) / .55), cotes=(1, 0, 0, 0), d0=.014, r0=.0044), ep2=clous(.34, .09, cotes=(1, 0, 0, 0), d0=.012), ep3=clous(.30, .07, cotes=(1, 0, 0, 0), d0=.012), plaque_b=tx_grille(1, .08, .94), cuissard=clous(.21, .27), revers_b=clous(.47, .09, cotes=(1, 0, 0, 0), d0=.012), genou_m=clous(.24, .12, d0=.013), botte=M0.BOT.peint(), pan_v=lambda x, c, H, ph: grave(x, c if ph else c * mix(1.12, .70, x.uv[:, 1])[:, None], H, ph, motif((x.uv[:, 0] * 11) % 1 * 2 - 1, 1 - 2 * (x.uv[:, 1] - .74) / .20), 'b9a24e'))
    return P_, TEX, dict(gilet=1.3, ep1=1.3, plaque_b=1.2)
def capuche(h, t, C, mo, coque, a_hauteur, rig, F_):
    """dôme et parois d'un seul tenant : arches de profil constant, de l'ouverture du visage jusqu'à la nuque"""
    O = A(0, 7.55, .05); N = 48; E = .20; RA = []
    for k in range(N): u = 2 * math.pi * k / N; q = coque(u, a_hauteur(u, 7.72, E), E); RA.append(math.hypot(q[0], q[2] - O[2]))
    RA = [sum(RA[(k + d) % N] for d in (-2, -1, 0, 1, 2)) / 5 for k in range(N)]; ymax = coque(0, math.pi / 2, E)[1] + .06; y0 = 7.42; ym = t.menton[1]; HT = ymax - y0
    def rA(p): k = p / (2 * math.pi) * N; i = int(k); return mix(RA[i % N], RA[(i + 1) % N], k - i)
    TH = 2.55   # demi-longueur de l'arche : pi/2 pour le dôme, le reste descend jusqu'au chèche
    def bordure(th): w = min(1, abs(th) / (math.pi / 2)); b = ls(math.pi / 2, TH, abs(th)); return mix(.40, .80, ls(0, 1, w)) + .10 * b * (1 if F_ else .9)
    def surf(th, p, e=0):
        r = rA(p) + .10 * math.exp(-((p - 1.6) / .5) ** 2) + e; X, Z = r * math.sin(p), r * math.cos(p); s = 1 if th > 0 else -1; w = abs(th); H_ = (HT + e) * max(.0, math.sin(p)) ** .50; dos = ls(1.7, 3.0, p)
        if w < math.pi / 2: x, y = X * math.sin(w), y0 + H_ * math.cos(w); g = 0
        else: g = (w - math.pi / 2) / (TH - math.pi / 2); x, y = X, y0 - g * (y0 - ym + .62)
        pli = .016 * math.sin(p * 9 + 2.5 * math.sin(w * 2)) * ls(.9, 1.5, p) + .012 * math.sin(w * 7 + p * 3) * ls(1.0, 1.6, p)
        y -= (.27 if F_ else .34) * math.exp(-max(0, (p - bordure(th)) / .24) ** 2) * max(0, math.cos(w)) ** .7 if w < math.pi / 2 else 0   # le bord descend sur le front
        k = 1 + .10 * g ** 2 + pli; q = A(s * x * k, y + .10 * dos * math.cos(min(w, math.pi / 2)), O[2] + Z * (1 + (.14 * dos + .05 * g) * 1) + pli * dos - .10 * g * (1 - dos) * ls(1.3, .7, p))
        d = q - O; l = np.linalg.norm(d); an = math.atan2(d[0], d[2]); ph = math.asin(d[1] / l); m = float(ls(6.95, 7.25, q[1]))   # jamais sous le crâne ni les oreilles
        if m > 0: l0 = np.linalg.norm(coque(an, ph, max(.035, .085 + e)) - O); q = O + d / l * mix(l, max(l, l0), m)
        return q
    def os(V): W = np.zeros((len(V), len(rig.noms))); k = .55 * ls(mo(A(0, 7.0, 0))[1], mo(A(0, 6.1, 0))[1], V[:, 1]); W[:, rig.ix['Head']] = 1 - k; W[:, rig.ix['neck_01']] = k; return W
    th = lambda a: TH * (2 * a - 1)
    plaque(h, 'capuche', 97, 40, lambda a, q: mo(surf(th(a), mix(bordure(th(a)), math.pi, 1 - (1 - q) ** 1.35))), os, VERT, e=.005, rebord=(0, 0, 0, 0), miroir=False, mat='tissu', bord=.35)
    plaque(h, 'doublure', 97, 8, lambda a, q: mo(surf(th(a), bordure(th(a)) + mix(-.20 * ls(.3, 1.2, abs(th(a))) + .02, .45, q), mix(-.15 * ls(.5, 1.3, abs(th(a))) - .02, -.03, q))), os, '22301f', e=.003, rebord=(0, 0, 0, 0), miroir=False, mat='tissu', bord=.1)
    plaque(h, 'ourlet_c', 97, 6, lambda a, q: mo(surf(th(a), bordure(th(a)) + mix(-.035, .155, q), .022 + .016 * math.sin(math.pi * q))), os, CUIR, e=.004, rebord=(1, 1, 0, 0), r=.0030, miroir=False, mat='cuir', bord=.5, cord=CUIRC, mc='cuir')
    def dia(a, q): w = .98 * (2 * a - 1); k = 1 - abs(2 * a - 1); return mo(surf(w, bordure(w) + mix(-.055, .10 + .22 * k ** 1.2, q), .050 + .020 * math.sin(math.pi * q)) - A(0, (.11 if F_ else .17) * k ** 3 * (1 - q) ** 1.5, 0))
    plaque(h, 'diademe', 45, 10, dia, 'Head', FER, e=.005, rebord=(1, 1, 1, 1), r=.0034, miroir=False, bord=.5)
    p = surf(0, bordure(0) + .10, .085); n = surf(0, bordure(0) + .10, .20) - p; gemme(h, mo(p), n, .0155, 'Head', False, GEM)
    for w, e in ((.36, .0068), (.60, .0052)): p = surf(w, bordure(w) + .07, .078); gemme(h, mo(p), surf(w, bordure(w) + .07, .20) - p, e, 'Head', True, GEM)
TXT = dict(capuche=lambda x, c, H, ph: (c if ph else c * mix(1.15, .80, x.uv[:, 1])[:, None], H), ourlet_c=clous(1.1, .03, sp=.030, d0=.015, r0=.0032, cotes=(1, 0, 0, 0)), diademe=tx_grille(1, .05, .95))
