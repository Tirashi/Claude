"""Coiffures et barbes du style héroïque : des brins (Rubans) qui coulent sur le crâne puis tombent, rassemblés en mèches. Unités : décimètres du repère MakeHuman."""
from heroique import *
def tx_racine(coul):
    """à la racine, l'ombre de la peau toute proche noircissait les mèches"""
    B = srgb(coul)
    def tx(x, c, H, ph):
        if not ph: return c, H
        v = ((x.id * .618) % 1)[:, None]; c = np.maximum(c, B * (.62 + .20 * v)); return mix(c, B * (1.05 + .35 * v) * (.8 + .4 * vn(np.stack([x.uv[:, 0] * 12, x.uv[:, 1], x.id * .37], 1)))[:, None], (.9 * ls(.30, .04, x.uv[:, 1]))[:, None]), H
    return tx
def tx_barbe(coul):
    """poils courts : sans pointe claire, sinon chaque lamelle fait une écaille"""
    f = tx_racine(coul); B = srgb(coul)
    return lambda x, c, H, ph: (mix(f(x, c, H, 1)[0], B * (.62 + .55 * ((x.id * .618) % 1))[:, None], .5), H * .5) if ph else (c, H)
class Coiffeur:
    """surface lissée et sans oreilles sur laquelle coulent les cheveux ; r_ : seuil de la nuque (dm)"""
    def __init__(s, t, V, T):
        u, iv = np.unique(T, return_inverse=True); T = iv.reshape(-1, 3); V = adoucit(V[u], T, 3); s.t = t; s.B = BVHTree.FromPolygons(V.tolist(), T.tolist()); N = adoucit(normales_(V, T), T, 6); s.N = N / np.linalg.norm(N, axis=1)[:, None]; s.kd = cKDTree(V)
    @classmethod
    def corps(k, t, co):
        """tête et buste entiers (femme)"""
        Q0 = [[a[0] for a in f] for f in t.G['body']]; V0 = (co.P0 - t.monde(A(0, 0, 0))) / co.c; i = cKDTree(t.monde(t.P)).query(co.P0)[1]; o = t.masq['ears'][i] > .2; F = np.array([f if len(f) == 4 else [*f, f[-1]] for f in Q0]); F = F[~o[F].any(1) & (V0[F][:, :, 1].min(1) > 1.5) & (np.abs(V0[F][:, :, 0]).max(1) < 3.2)]; T = np.concatenate([F[:, :3], F[:, [0, 2, 3]]]); return k(t, V0, T[(T[:, 0] != T[:, 2]) & (T[:, 1] != T[:, 2])])
    @classmethod
    def tete(k, t): return k(t, t.P, t.T[(t.masq['ears'][t.T] < .2).all(1)])
    def sol(s, q): return np.array(s.B.find_nearest(Vector(q))[0]), s.N[s.kd.query(q)[1]]
def reech(pts, no, m):
    P, N = np.array(pts), np.array(no); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; z = np.linspace(0, s_[-1], m); P, N = [np.stack([np.interp(z, s_, w[:, i]) for i in range(3)], 1) for w in (P, N)]
    for _ in range(2): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    return P, N / np.linalg.norm(N, axis=1)[:, None]
def os_long(rig):
    def f(V): R = np.zeros((len(V), len(rig.noms))); a = ls(1.385, 1.47, V[:, 1]); b = ls(1.37, 1.28, V[:, 1]) * (1 - a); R[:, rig.ix['Head']] = a; R[:, rig.ix['spine_03']] = b; R[:, rig.ix['neck_01']] = 1 - a - b; return R
    return f
def calotte(C, h, coul, morph=None):
    """le crâne sous les cheveux, de leur couleur : rien d'autre ne se voit dans la raie"""
    t = C.t; P = t.P; d = t.cuir(P); ok = (d[t.T].min(1) > .015) & (t.masq['ears'][t.T].max(1) < .2) & (P[t.T][:, :, 1].min(1) > 6.5); u, i = np.unique(t.T[ok], return_inverse=True); V = P[u] + t.N[u] * .016; h.piece('calotte', t.monde(V), i.reshape(-1, 3), coul, os='Head', mat='mat', tri=10 ** 9, bord=0, angle=180, normales=t.N[u], uv=V[:, :2] * 0, peint=lambda V_, b: b * .85, morph=morph and {n: morph(V, n) for n in t.X})
def longue(C, h, rig, coul='5c3423', g=6, raie=.24, bas=(3.7, 4.35), alea=.22, p_dev=.62, nuque=.17, onde=(.045, .085), serre=.60, couches=((190, 0, .27), (230, .035, .20), (190, .065, .12)), os=None, ng=34, rentre=0, L=None, ecrit=True, recul=.8):
    """tombe de chaque côté de la raie ; bas : hauteur des pointes (dos, devant) ; rentre : pointes ramenées vers le cou"""
    t = C.t; sol = C.sol; r = np.random.RandomState(g); L = L or Rubans(t); brins = []
    def crane(c): return .05 + .15 * float(ls(0, .5, t.cuir(c[None])[0])) * mix(.50, 1, float(ls(0, .34, abs(c[0] - raie) + max(0, .2 - c[2]))))
    def marge(c): return mix(nuque + .10 * float(ls(6.35, 6.05, c[1])), crane(c), float(ls(6.2, 6.9, c[1])))   # au-dessus de la peau : le crâne, puis la nuque, puis les habits
    for couche, (nb, ha, lg) in enumerate(couches):
        def zone(P):
            d = t.cuir(P); haut_ = np.where((P[:, 1] > 7.8) & (P[:, 2] > -.5), .22 - np.abs(P[:, 0] - raie), -1); return np.where(d > .01, 1 if couche == 0 else np.maximum(haut_, .20 - d if couche == 1 else -1), -1)
        rive = [C.sol(A(raie + s_ * .03, 8.4, z))[0] * [0, 1, 1] + A(raie + s_ * .03, 0, 0) for z in np.linspace(-.55, 1.02, 24) for s_ in (1, -1)] if couche == 2 else []   # une raie nette, posée après tout le reste
        for p in [*t.tirage(zone, nb, g + couche), *rive]:
            riv = any(p is x for x in rive)
            q, n = sol(p); cote = 1 if p[0] > raie else -1; devant = float(ls(.45, .75, p[2])) * (r.rand() < p_dev); dv = r.normal() * .05; pts, no = [], []; fin = mix(bas[0], bas[1], devant) + r.normal() * alea + (alea * 1.6 if couche == 2 else 0); v = np.zeros(3); H0 = ha + r.uniform(-.008, .012); q = q + n * .01
            for k in range(140):
                c, n = sol(q); e = q - c; dist = float(np.sign(e @ n) * np.linalg.norm(e)); lib = float(ls(7.05, 6.45, q[1])); H = (marge(c) + H0) * min(1, .12 + k * .13)
                if dist < H or lib < .02: q = c + n * H
                else: q = q - (e / (abs(dist) + 1e-9)) * max(0, dist - H) * (1 - lib) * .8
                if q[2] > .45 and q[1] < 7.75: q[0] = math.copysign(max(abs(q[0]), .60 + .16 * float(ls(7.75, 7.2, q[1]))), cote)   # le visage reste dégagé
                pts.append(q.copy()); no.append(n if lib < .5 else un_(A(q[0] * .9, .15, q[2] - (.30 if devant else .25)) + n * .6))
                if q[1] < fin: break
                a = math.degrees(math.atan2(abs(c[0]), c[2] - .30)); av = float(ls(100, 20, a)) * float(ls(7.2, 7.7, c[1])); d = mix(A(cote * .10 * (c[1] > 7.4), -1, -.38 * (1 - lib)), A(cote * 1.05, -.42, -.30), av) + A(dv, 0, 0)
                if devant: d = mix(d, A(cote * .05, -1, .10 if q[1] > 6.3 else .06), float(ls(7.5, 7.0, q[1]))); d[0] -= .5 * (q[0] - cote * .82) * lib
                else: d = d + A(-.42 * q[0] * lib, 0, -recul * float(ls(-.60, .1, q[2])) * float(ls(7.4, 6.5, q[1])))
                if rentre: d = d + (A(0, q[1], .25) - q) * rentre * float(ls(fin + .55, fin, q[1]))
                n_ = max(0., -(d @ n)) if dist < H + .02 else 0; d = un_(d + n * n_); v = un_(mix(d, v, .35 if k else 0)); q = q + v * .055
            if len(pts) < 14: continue
            brins.append((*reech(pts, no, 17), 3 if riv else couche, .22 if riv else lg))
    brins.sort(key=lambda b: b[2] == 3); rassemble(C, L, brins, r, ng, serre, onde)
    if ecrit: L.piece(h, 'cheveux', coul, os=os or os_long(rig))
    print('cheveux', len(brins), 'brins'); return L
def rassemble(C, L, brins, r, ng, serre, onde, sol_=.13, tons=(.66, .95, 1.16), haut=(6.9, 6.0)):
    """les brins se rassemblent en mèches vers les pointes, et chaque mèche ondule d'un bloc"""
    Y = np.array([np.r_[b[0][10], b[0][16] * .5] for b in brins]); X = Y[:sum(b[2] < 3 for b in brins)]; G = [0]; d = np.linalg.norm(X - X[0], axis=1)
    while len(G) < ng: k = int(d.argmax()); G.append(k); d = np.minimum(d, np.linalg.norm(X - X[k], axis=1))
    gr = cKDTree(X[G]).query(Y)[1]; ph = r.uniform(0, 6.28, ng); amp = r.uniform(*onde, ng)
    for (P, N, couche, lg), m in zip(brins, gr):
        couche = couche % 3
        u = np.linspace(0, 1, 17); w = serre * ls(.42, 1, u); P = P + (brins[G[m]][0] - P) * (w * (1 - .25 * couche))[:, None]; b = np.cross(np.gradient(P, axis=0), N); b /= np.linalg.norm(b, axis=1)[:, None] + 1e-9; f = ls(*haut, P[:, 1]); P = P + b * (f * amp[m] * np.sin(-P[:, 1] * 4.6 + ph[m]))[:, None] + N * (f * amp[m] * .6 * np.cos(-P[:, 1] * 4.6 + ph[m]))[:, None]
        for i in range(17):
            if P[i, 1] < haut[0]: c, n = C.sol(P[i]); h_ = sol_ + .09 * float(ls(6.35, 6.05, c[1])) + .035 * couche; e = (P[i] - c) @ n; P[i] = P[i] + n * max(0, h_ - e)
        L.pose(P, N, np.full(17, lg * r.uniform(.8, 1.2)), 0, tons[couche] * (1 + .11 * r.normal()))
def carre(C, h, rig, coul):
    """carré à la mâchoire, avec une frange"""
    t = C.t; L = longue(C, h, rig, coul, g=9, raie=.0, bas=(6.10, 6.16), alea=.035, p_dev=.8, onde=(.004, .012), serre=.25, nuque=.20, rentre=.7, ecrit=False, recul=.15, L=Rubans(t, net=True)); r = np.random.RandomState(3)
    for couche, (nb, ha, lg) in enumerate(((90, .10, .17), (80, .135, .11))):
        for p in t.tirage(lambda P: np.where((P[:, 2] > .55) & (np.abs(P[:, 0]) < .50) & (t.cuir(P) > .04) & (t.cuir(P) < .42), 1, -1), nb, 20 + couche):
            q, n = C.sol(p); pts, no = [], []; fin = 7.56 - .28 * (abs(p[0]) / .5) ** 2 + r.normal() * .025; dv = r.normal() * .06
            for k in range(40):
                c, n = C.sol(q); q = c + n * (ha + .05 * float(ls(7.85, 8.0, c[1]))) * min(1, .2 + k * .2); pts.append(q.copy()); no.append(n)
                if q[1] < fin: break
                d = A(.30 * p[0] + dv, -1, .5 * float(ls(7.8, 8.1, c[1]))); d = d - n * (d @ n); q = q + un_(d) * .045
            if len(pts) > 4: L.pose(*reech(pts, no, 9), np.full(9, lg * r.uniform(.8, 1.2)), 0, (.86, 1.12)[couche] * (1 + .1 * r.normal()))
    L.piece(h, 'cheveux', coul, os=os_long(rig))
def queue(C, h, rig, coul, lien='74293a'):
    """tirés vers une queue haute, nouée, qui retombe dans le dos ; deux mèches libres devant"""
    t = C.t; sol = C.sol; r = np.random.RandomState(8); L = Rubans(t); K = A(0, 7.95, -.78); c, n = sol(K); K = c + n * .16
    for couche, (nb, ha, lg) in enumerate(((230, .0, .20), (240, .022, .15), (150, .040, .09), (260, -.022, .075))):
        for p in t.tirage(lambda P: np.where(t.cuir(P) > (-.03 if couche == 3 else 0), 1 if couche == 0 else (.07 if couche == 3 else .24) - t.cuir(P), -1), nb, 5 + couche):
            q, n = sol(p); pts, no = [], []; dv = r.normal() * .10; bo = r.uniform(-.008, .012)
            for k in range(70):
                c, n = sol(q); e = K - c; dist = np.linalg.norm(e); vol = .045 + .085 * float(ls(0, .45, t.cuir(c[None])[0])) * (1 + .5 * math.sin(c[0] * 9 + 1) * .3); pts.append(c + n * (vol + ha + bo) * min(1, .15 + k * .15)); no.append(n)
                if dist < .13: break
                d = e / dist; d = d - n * (d @ n); b = np.cross(d, n); q = c + un_(un_(d) + b * dv * min(1, dist)) * .05
            if len(pts) > 6: L.pose(*reech(pts, no, 12), np.full(12, lg * r.uniform(.8, 1.2)), 0, (.72, .97, 1.15, 1.0)[couche] * (1 + .10 * r.normal()))
    B = []
    for i in range(150):   # la queue : part vers l'arrière, retombe et s'ouvre
        a = i * 2.4; w = math.sqrt((i + .5) / 150); X, Y = math.cos(a) * w, math.sin(a) * w; u = np.linspace(0, 1, 17); ou = np.interp(u, [0, .06, .3, .7, 1], [.09, .13, .27, .30, .16]); fin = 1 + .10 * r.normal(); ax = np.stack([0 * u, 7.98 + .16 * np.sin(np.minimum(u * 5, 1) * 3.14) - 2.75 * np.maximum(u - .10, 0) ** 1.12 * fin, K[2] - .62 * (1 - np.exp(-u * 7)) + .30 * u ** 2], 1)
        T = np.gradient(ax, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; b = A(1, 0, 0); no = np.cross(T, b); P = ax + b * (X * ou)[:, None] + no * (Y * ou)[:, None]; N = b * X + no * Y; B.append((P, N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9), min(2, int(w * 2.4)), .15 if w < .8 else .11))
    rassemble(C, L, B, r, 16, .45, (.05, .09), haut=(7.7, 6.9))
    for c_, x0 in ((1, .34), (-1, -.40)):
        for i in range(8):
            a = i / 7; P = [A(x0, 8.02 - .03 * a, 1.02 - .05 * a)]; X = [.52, .70, .77, .76, .72 + .04 * a, .66 + .08 * a]; Y = [7.86, 7.62, 7.32, 7.0, 6.68, 6.40 + .14 * r.normal()]; Z = [1.06, .96, .86, .84, .88, .92]; P = np.array(P + [A(c_ * (x + .025 * a), y, z - .10 * a) for x, y, z in zip(X, Y, Z)]); Q, N = reech(P, [un_(A(c_ * .8, .1, .6))] * 7, 15)
            for k in range(15): c, n = sol(Q[k]); e = (Q[k] - c) @ n; Q[k] += n * max(0, .055 + .05 * a - e) * (Q[k][1] > 6.6)
            L.pose(Q, N, np.full(15, .085 * r.uniform(.8, 1.2)), 0, 1.02 + .1 * r.normal())
    L.piece(h, 'cheveux', coul); nn = un_(A(0, .25, -1)); b1 = A(1, 0, 0); b2 = np.cross(nn, b1); v, T = tuyau([t.monde(K + nn * .06 + (b1 * math.cos(a) + b2 * math.sin(a)) * .125) for a in np.linspace(0, 2 * math.pi, 23)], [(.0095, .0065)] * 23, 8, bouts=False); h.piece('lien', v, T, lien, os='Head', tri=9999, mat='tissu')
def arriere(C, h, rig, coul):
    """mi-courts, peignés vers l'arrière"""
    t = C.t; r = np.random.RandomState(4); L = Rubans(t)
    for couche, (nb, ha, lg) in enumerate(((330, .035, .17), (330, .075, .13), (230, .105, .085))):
        for p in t.tirage(lambda P: t.cuir(P) - (.0, .01, .04)[couche], nb, 4 + couche):
            q, n = C.sol(p); a0 = math.degrees(math.atan2(abs(p[0]), p[2] - .30)); ar = float(ls(95, 150, a0)); lon = mix(1.25, .60, ar) * r.uniform(.8, 1.15); dv = r.normal() * .09 + .10 * math.sin(p[0] * 7 + p[1] * 4); pts, no = [], []; nk = int(lon / .05); front = float(ls(70, 0, a0)) * float(ls(7.6, 7.95, p[1])); bo = r.uniform(-.01, .015)
            for k in range(nk):
                u = k / (nk - 1); c, n = C.sol(q); bd = float(ls(0, .3, t.cuir(c[None])[0])); hh = (ha + bo + .06 * bd) * min(1, .15 + k * .16) + .15 * front * math.sin(math.pi * min(1, u * 1.1 + .03)); hh += .05 * ar * u * u; pts.append(c + n * hh); no.append(n); a = math.degrees(math.atan2(abs(c[0]), c[2] - .30)); b = float(ls(-.15, -.65, c[2])); d = mix(A(dv + .05 * c[0], -.08 - .60 * float(ls(50, 95, a)), -1), A(dv * .6 - .15 * c[0], -1, -.10), b); d = d - n * (d @ n); q = c + un_(d) * .05
            L.pose(*reech(pts, no, 10), np.full(10, lg * r.uniform(.8, 1.2)), 0, (.72, .97, 1.16)[couche] * (1 + .12 * r.normal()))
    L.piece(h, 'cheveux', coul)
def court(C, h, rig, coul):
    """courts et ébouriffés, plus longs sur le dessus"""
    t = C.t; r = np.random.RandomState(5); L = Rubans(t)
    for couche, (nb, lg) in enumerate(((520, .115), (520, .085), (260, .06))):
        for p in t.tirage(lambda P: t.cuir(P) - (.0, .0, .25)[couche], nb, 14 + couche):
            c, n = C.sol(p); som = float(ls(7.55, 8.1, p[1])); lon = mix(.24, .52, som) * r.uniform(.75, 1.2); an = 2.2 * math.sin(p[0] * 3.1 + 1) + .9 * math.sin(p[2] * 4 + p[0] * 2) + r.normal() * .35; d = mix(A(-.1 * p[0], -1, -.45 + .3 * (p[2] > .5)), A(.75 * math.sin(an), .1, .55 + .45 * math.cos(an)), som); d = un_(d - n * (d @ n)); lev = mix(.14, .36, som) * mix(.6, 1, float(ls(-.3, .5, p[2]))) * r.uniform(.6, 1.3); P, N = [], []; q = c + n * .008
            for k in range(6): u = k / 5; P.append(q.copy()); N.append(n); e = un_(d + n * (lev * (1 - 1.5 * u)) + A(0, -.35 * u, 0)); q = q + e * lon / 5; c2, n2 = C.sol(q); x = (q - c2) @ n2; q = q + n2 * max(0, .03 + .02 * couche - x)
            L.pose(P, N, np.full(6, lg * r.uniform(.8, 1.25)), 0, (.74, 1.0, 1.2)[couche] * (1 + .13 * r.normal()))
    L.piece(h, 'cheveux', coul)
def barbe(t, h, coul, genre, g=3):
    """pleine, longue (nouée d'un anneau) ou bouc"""
    r = np.random.RandomState(g); L = Rubans(t); ym = t.bouche[1]; me = t.menton; brins = 0
    masque = (lambda P: np.minimum(np.maximum(.30 - np.abs(P[:, 0]), (P[:, 1] > ym - .02) * .05 * (np.abs(P[:, 0]) < .40)), 1) * 1.) if genre == 'bouc' else lambda P: np.ones(len(P))
    for couche, (nb, lg) in enumerate(((330, .125), (330, .095), (170, .060)) if genre != 'bouc' else ((150, .10), (170, .075), (90, .05))):
        for p in t.tirage(lambda P: np.minimum(t.poil(P) - .02, masque(P)), nb, g + couche):
            c, n = t.sol(p); x = abs(p[0]); s_ = math.copysign(1, p[0]); mou = p[1] > ym - .01 and x < .38 and p[2] > t.bouche[2] - .30; bas = float(ls(ym + .15, me[1], p[1])); av = float(ls(.45, 1.2, p[2])); fin = float(ls(0, .12, t.poil(p[None])[0])); L0 = dict(pleine=.55, longue=1.45, bouc=.50)[genre]; lon = (.36 if mou else mix(.26, L0, bas * av)) * r.uniform(.85, 1.15) * mix(.65, 1, fin) * mix(1.35, 1, bas if not mou else 1); m = 10; q = c + n * .004; P, N = [], []; v = None
            if genre == 'longue' and bas * av > .30 and not mou:   # la masse : sort du menton vers l'avant, passe devant l'écharpe et se resserre dans l'anneau
                e = r.uniform(-1, 1); f = r.uniform(.72, 1.08); y0 = me[1]; pr = float(ls(1.0, 1.35, p[2])); B4 = np.array([c + n * .01, c + n * .06 + A(0, -.16, .10), A(p[0] * 1.05, y0 - .20, 1.50 + .10 * e + .06 * pr), A(p[0] * .85, y0 - .62 * f, 1.79 + .13 * e), A(p[0] * .32, y0 - 1.05 * f, 1.85 + .09 * e), A(p[0] * .30, y0 - 1.42 * f, 1.85 + .07 * e)]); Q, _ = reech(B4, np.tile(A(0, 0, 1), (6, 1)), 13)
                for _ in range(3): Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
                Q[:, 0] += .03 * np.sin(np.linspace(0, 7, 13) + p[0] * 9) * np.linspace(0, 1, 13); L.pose(Q, [un_(A(q_[0] * 2.2 + .3 * n[0], .1, .5 + .6 * e)) for q_ in Q], np.full(13, lg * 1.15 * r.uniform(.85, 1.15)), 0, (.74, .98, 1.18)[couche] * (1 + .12 * r.normal()) * (.80 + .22 * (e > -.3))); continue
            for k in range(m):
                u = k / (m - 1); s0, n = t.sol(q); hh = (.012 + .028 * couche) * min(1, .3 + 2 * u) + .09 * bas * u * u; e = (q - s0) @ n; q = s0 + n * hh if e < hh or u < .25 else q; P.append(q.copy()); N.append(un_(n + A(0, 0, .8 * bas * u)))
                if mou: d = A(s_ * mix(.55, 1.1, min(1, x / .2)), -.60 - .7 * u, .05)
                elif genre == 'longue': d = mix(A(-.1 * p[0], -1, .30), A(-.4 * p[0], -1, .2), bas * av)
                else: d = mix(A(0, -1, .40), A(-(.45 if genre == 'pleine' else 1.0) * p[0], -1, .10), bas)
                f = 1 - .8 * bas * u; d = un_(d - n * (d @ n) * f); v = d if v is None else un_(d + v * .5); q = q + v * lon / (m - 1)
            w = .05 * math.sin(p[0] * 14 + 1) * bas * np.linspace(0, 1, m); P = np.array(P); P[:, 0] += w; L.pose(P, N, np.full(m, lg * (.75 if mou else mix(.55, 1, bas)) * r.uniform(.85, 1.15) * mix(.6, 1, fin)), 0, mix(1, (.74, .98, 1.18)[couche], mix(.45, 1, bas)) * (1 + .09 * r.normal()))
    L.piece(h, 'barbe', coul)
    if genre == 'longue': o = t.monde(A(0, me[1] - 1.02, 1.855)); v, T = tuyau([o + A(math.cos(a) * .0135, .0015 * math.sin(a), math.sin(a) * .0135) for a in np.linspace(0, 2 * math.pi, 19)], [(.0035, .0065)] * 19, 8, bouts=False); h.piece('anneau', v, T, 'b98d42', os='Head', tri=9999, mat='metal', bord=.5)
