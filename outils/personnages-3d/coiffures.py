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
def calotte(C, h, coul, morph=None, bas=0):
    """le crâne sous les cheveux, de leur couleur : rien d'autre ne se voit dans la raie ni entre les mèches ; bord coupé net"""
    t = C.t; ok = (t.masq['ears'][t.T].max(1) < .2) & (t.P[t.T][:, :, 1].min(1) > 6.3); u, i = np.unique(t.T[ok], return_inverse=True); V, T, N = coupe(t.P[u], i.reshape(-1, 3), t.cuir(t.P[u]) + (mix(.035, -.025, ls(.35, .75, t.P[u][:, 2])) + nuque_(t, t.P[u]) + .04 * ls(.45, .30, t.P[u][:, 2]) if bas else .035), t.N[u]); V = V + N * .012; h.piece('calotte', t.monde(V), T, coul, os='Head', mat='mat', tri=10 ** 9, bord=0, angle=180, normales=N, uv=V[:, :2] * 0, morph=morph and {n: morph(V, n) for n in t.X})
def tx_calotte(coul): return lambda x, c, H, ph: (srgb(coul) * (.74 + .30 * vn(x.P, (420, 60, 420)))[:, None], H * 0)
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
def rideau(C, L, r, racines, flux, prof, bas, phi, seuil, vol, onde=(.01, .02), ng=22, serre=.35, inegal=.035, colle=.8, larg=(.20, .15, .10), tons=(.72, .97, 1.15)):
    """les brins suivent le crâne selon flux(c), puis tombent en rideau : ellipse prof(y) -> (demi-largeur, demi-profondeur, z du centre), angle gardé entre phi[0] et 180° (0 = devant) ; bas(a) : hauteur des pointes"""
    B = []
    for couche, pts0 in enumerate(racines):
        for p in pts0:
            q, n = C.sol(p); P, N = [], []; cote = None; fin = None; bo = r.uniform(-.008, .014) + .024 * couche
            for k in range(110):
                if fin is None:
                    c, n = C.sol(q); P.append(c + n * (vol(c) + bo) * min(1, .12 + k * .15)); N.append(n); d = flux(c, p); d = d - n * (d @ n); q = c + un_(d) * .05
                    if c[1] < seuil(c) or k > 60: y = P[-1][1]; z0 = prof(y)[2]; cote = 1 if P[-1][0] > 0 else -1; a = math.degrees(math.atan2(abs(P[-1][0]) / prof(y)[0], (P[-1][2] - z0) / prof(y)[1])); a1 = max(a, phi + r.uniform(0, 9)); fin = bas(a1) + r.normal() * inegal; dep = P[-1].copy(); rx, rz, z0 = prof(y); rho = min(1, math.hypot(dep[0] / rx, (dep[2] - z0) / rz)); rho = mix(1, rho, colle); rx, rz = rx * rho, rz * rho; ec = dep - A(cote * math.sin(math.radians(a)) * rx, y, z0 + math.cos(math.radians(a)) * rz); y0 = y
                else:
                    y -= .05
                    if y < fin: break
                    u = float(ls(y0, y0 - .55, y)); b = math.radians(mix(a, a1, u)); rx, rz, z0 = prof(y); rx, rz = rx * rho, rz * rho; X = A(cote * math.sin(b) * rx, y, z0 + math.cos(b) * rz) + ec * (1 - u) + un_(A(cote * math.sin(b), 0, math.cos(b))) * bo; c, n = C.sol(X); e = (X - c) @ n; X = X + n * max(0, .07 + bo - e); P.append(mix(X, P[-1] + (P[-1] - P[-2]), .55) if len(P) > 2 and (X - P[-1])[1] > -.2 and u < .9 else X); N.append(un_(A(cote * math.sin(b), .12, math.cos(b))))
            if len(P) > 8: B.append((*reech(P, N, 17), couche, larg[couche]))
    rassemble(C, L, B, r, ng, serre, onde, sol_=.07, tons=tons, haut=(7.2, 6.6))
def raie_(C, x0, z0, z1, n): return [C.sol(A(x0 + s * .03, 8.4, z))[0] * [0, 1, 1] + A(x0 + s * .03, 0, 0) for z in np.linspace(z0, z1, n) for s in (1, -1)]
def carre(C, h, rig, coul):
    """carré au menton, raie de côté, oreilles couvertes, pointes rentrées"""
    t = C.t; r = np.random.RandomState(9); L = Rubans(t, net=True); R0 = .30; oy, oz = t.oreille[1], t.oreille[2]
    def zone(k): return lambda P: np.where(t.cuir(P) > .005, 1 if k == 0 else np.maximum(.22 - np.abs(P[:, 0] - R0), .20 - t.cuir(P)) if k == 1 else .30 - np.abs(P[:, 0] - R0), -1)
    def flux(c, p): s = 1 if p[0] > R0 else -1; h_ = float(ls(7.5, 8.05, c[1])); av = float(ls(.2, .9, c[2])); d = mix(A(s * .10, -1, -.10 - .25 * av), A(s * 1.0, -.42 + .22 * av, -.34 * av), h_); return mix(d, A((c[0] - R0) * 1.6, -.5, (c[2] + .42) * 1.6), float(ls(-.38, -.55, c[2])) * h_)
    def vol(c): return .07 + .12 * float(ls(0, .4, t.cuir(c[None])[0])) * mix(.45, 1, float(ls(0, .35, abs(c[0] - R0)))) + .13 * math.exp(-((c[1] - oy - .1) / .42) ** 2 - ((c[2] - oz) / .40) ** 2)
    def prof(y): g = lambda a: float(np.interp(y, [6.05, 6.2, 6.45, 6.8, 7.2, 7.7], a)); return g([.74, .84, .93, .97, .985, .98]), g([.64, .74, .84, .90, .97, 1.02]), g([.10, .10, .09, .08, .07, .06])
    rideau(C, L, r, [[*t.tirage(zone(0), 300, 9)], [*t.tirage(zone(1), 230, 10), *raie_(C, R0, -.5, 1.02, 22), *[C.sol(A(R0 + .012 * math.sin(a), 8.3, -.46 + .012 * math.cos(a)))[0] for a in np.arange(16) * .393]], [*t.tirage(zone(2), 130, 11)]], flux, prof, lambda a: 6.16 - .06 * float(ls(140, 60, a)), 57, lambda c: 7.25, vol, onde=(.006, .016), ng=18, serre=.22)
    L.piece(h, 'cheveux', coul, os=os_long(rig))
def milong(C, h, rig, coul):
    """peignés en arrière avec du volume, derrière les oreilles, jusqu'à la nuque ; quelques mèches libres aux tempes"""
    t = C.t; r = np.random.RandomState(12); L = Rubans(t)
    def flux(c, p): a = math.degrees(math.atan2(abs(c[0]), c[2] - .30)); b = float(ls(-.15, -.75, c[2])); o = .10 * math.sin(p[0] * 7 + p[1] * 5); return mix(A(o + .10 * c[0], -.02 - .55 * float(ls(50, 95, a)) * float(ls(7.9, 7.5, c[1])), -1), A(o * .6 - .10 * c[0], -1, -.05), b)
    def vol(c): a = math.degrees(math.atan2(abs(c[0]), c[2] - .30)); return .05 + .15 * float(ls(0, .35, t.cuir(c[None])[0])) + .13 * float(ls(75, 0, a)) * float(ls(7.55, 7.95, c[1])) * float(ls(.0, .12, t.cuir(c[None])[0]))
    def prof(y): g = lambda a: float(np.interp(y, [6.4, 6.55, 6.8, 7.1, 7.5], a)); return g([.80, .76, .78, .84, .92]), g([.86, .78, .80, .88, .98]), .02
    rideau(C, L, r, [[*t.tirage(lambda P: t.cuir(P) - .0, 330, 4)], [*t.tirage(lambda P: t.cuir(P) - .0, 330, 5)], [*t.tirage(lambda P: t.cuir(P) - .05, 200, 6)]], flux, prof, lambda a: 6.42 + .10 * float(ls(150, 105, a)), 104, lambda c: 7.35 if c[2] < -.30 else 6.95, vol, onde=(.03, .06), ng=24, serre=.62, larg=(.18, .135, .09), inegal=.13, colle=.9)
    for c_, x0, n in ((1, .46, 9), (-1, .52, 7)):
        for i in range(n):
            a = i / (n - 1); K = [A(c_ * (x0 - .10), 8.0, .93), A(c_ * (x0 + .12), 7.98 - .05 * a, .98), A(c_ * .77, 7.68, .88 - .05 * a), A(c_ * (.84 + .03 * a), 7.30, .80 - .10 * a), A(c_ * (.80 + .05 * a), 6.98, .84 - .10 * a), A(c_ * (.80 - .05 * a), 6.72 + .10 * r.normal(), .92 - .08 * a)]; Q, N = reech(K, [un_(A(c_ * .8, .15, .6))] * 6, 15)
            for k in range(15): c, n_ = C.sol(Q[k]); Q[k] += n_ * max(0, .05 + .07 * a - (Q[k] - c) @ n_)
            L.pose(Q, N, np.full(15, .075 * r.uniform(.8, 1.2)) * np.linspace(.6, 1, 15), 0, 1.0 + .12 * r.normal())
    L.piece(h, 'cheveux', coul)
def nuque_(t, P): a = np.degrees(np.arctan2(np.abs(P[:, 0]), P[:, 2] - .30)); return .24 * np.exp(-((a - 106) / 16) ** 2)
def queue(C, h, rig, coul, lien='74293a'):
    """tirés vers une queue haute : les brins montent dans le lien et la queue en ressort, sans vide"""
    t = C.t; sol = C.sol; r = np.random.RandomState(8); L = Rubans(t); c0, n0 = sol(A(0, 8.0, -.72)); nn = un_(n0 * .7 + A(0, .30, -.6)); K = c0 + n0 * .17; S0 = c0 + n0 * .02; b1 = A(1, 0, 0); b2 = np.cross(nn, b1)
    for couche, (nb, ha, lg) in enumerate(((260, .0, .20), (260, .022, .15), (170, .040, .09), (300, -.018, .08))):
        for p in t.tirage(lambda P: (lambda q: np.where(q > (-.03 if couche == 3 else 0), 1 if couche == 0 else (.07 if couche == 3 else .24) - q, -1))(t.cuir(P) + nuque_(t, P)), nb, 5 + couche):
            q, n = sol(p); pts, no = [], []; dv = r.normal() * .07; bo = r.uniform(-.008, .012)
            for k in range(70):
                c, n = sol(q); e = S0 - c; dist = np.linalg.norm(e)
                if dist < .30: break
                pts.append(c + n * (.045 + .085 * float(ls(0, .45, t.cuir(c[None])[0])) + ha + bo) * min(1, .15 + k * .15)); no.append(n); d = e / dist; d = d - n * (d @ n); q = c + un_(un_(d) + np.cross(d, n) * dv * min(1, dist)) * .05
            if len(pts) < 3: continue
            o = un_((pts[-1] - S0) - n0 * ((pts[-1] - S0) @ n0))   # montée en cône jusque dans le lien
            for u in (.35, .7, 1, 1.3): pts.append(mix(pts[-1], K + o * .085 + nn * .10 * (u - 1), .55 if u < 1 else 1)); no.append(un_(o + n0 * .5 * (1 - min(1, u))))
            L.pose(*reech(pts, no, 13), np.full(13, lg * r.uniform(.8, 1.2)) * np.interp(np.linspace(0, 1, 13), [0, .7, 1], [1, 1, .8]), 0, (.72, .97, 1.15, 1.0)[couche] * (1 + .10 * r.normal()))
    B = []; ax, _ = reech([K - nn * .10, K, K + nn * .14, K + nn * .24 + A(0, -.04, -.10), K + A(0, -.16, -.46), K + A(0, -.62, -.58), K + A(0, -1.20, -.56), K + A(0, -1.80, -.46), K + A(0, -2.35, -.40)], [nn] * 9, 33)
    for _ in range(3): ax[2:-1] = (ax[1:-2] + 2 * ax[2:-1] + ax[3:]) / 4
    for i in range(190):
        a = i * 2.4; w = math.sqrt((i + .5) / 190); X, Y = math.cos(a) * w, math.sin(a) * w; f = .97 + .05 * r.normal() - .10 * w * r.rand(); u = np.linspace(0, min(1, f), 17); Q = np.stack([np.interp(u, np.linspace(0, 1, 33), ax[:, k]) for k in range(3)], 1); ou = np.interp(u, [0, .05, .10, .30, .65, 1], [.085, .085, .13, .27, .29, .10]); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; no = np.cross(T, b1); N = b1 * X + no * Y; B.append((Q + b1 * (X * ou)[:, None] + no * (Y * ou)[:, None], N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9), min(2, int(w * 2.6)), .15 if w < .85 else .11))
    rassemble(C, L, B, r, 14, .35, (.04, .08), haut=(7.5, 6.9))
    for c_, x0 in ((1, .34), (-1, -.40)):
        for i in range(8):
            a = i / 7; P = [A(x0, 8.02 - .03 * a, 1.02 - .05 * a)]; X = [.52, .70, .77, .76, .72 + .04 * a, .66 + .08 * a]; Y = [7.86, 7.62, 7.32, 7.0, 6.68, 6.40 + .14 * r.normal()]; Z = [1.06, .96, .86, .84, .88, .92]; P = np.array(P + [A(c_ * (x + .025 * a), y, z - .10 * a) for x, y, z in zip(X, Y, Z)]); Q, N = reech(P, [un_(A(c_ * .8, .1, .6))] * 7, 15)
            for k in range(15): c, n = sol(Q[k]); e = (Q[k] - c) @ n; Q[k] += n * max(0, .055 + .05 * a - e) * (Q[k][1] > 6.6)
            L.pose(Q, N, np.full(15, .085 * r.uniform(.8, 1.2)), 0, 1.02 + .1 * r.normal())
    L.piece(h, 'cheveux', coul); v, T = assemble([tuyau([t.monde(K + nn * z + (b1 * math.cos(a) + b2 * math.sin(a)) * .118) for a in np.linspace(0, 2 * math.pi, 25)], [(.0062, .0058)] * 25, 8, bouts=False) for z in (-.045, .035)]); h.piece('lien', v, T, lien, os='Head', tri=9999, mat='tissu')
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
    r = np.random.RandomState(g); L = Rubans(t); ym = t.bouche[1]; me = t.menton; LG = []; brins = 0
    masque = (lambda P: np.minimum(np.where(P[:, 1] > ym - .02, .40, .25) - np.abs(P[:, 0]), (P[:, 1] - me[1] + .02) * 2)) if genre == 'bouc' else lambda P: np.ones(len(P))
    for couche, (nb, lg) in enumerate(((330, .125), (330, .095), (170, .060)) if genre != 'bouc' else ((150, .10), (170, .075), (90, .05))):
        for p in t.tirage(lambda P: np.minimum(t.poil(P) - .02, masque(P)), nb, g + couche):
            c, n = t.sol(p); x = abs(p[0]); s_ = math.copysign(1, p[0]); mou = p[1] > ym - .01 and x < .38 and p[2] > t.bouche[2] - .30; bas = float(ls(ym + .15, me[1], p[1])); av = float(ls(.45, 1.2, p[2])); fin = float(ls(0, .12, t.poil(p[None])[0])); L0 = dict(pleine=.55, longue=.62, bouc=.34)[genre]; lon = (.36 if mou else mix(.26, L0, bas * av)) * r.uniform(.85, 1.15) * mix(.65, 1, fin) * mix(1.35, 1, bas if not mou else 1); m = 10; q = c + n * .004; P, N = [], []; v = None
            for k in range(m):
                u = k / (m - 1); s0, n = t.sol(q); hh = (.012 + .028 * couche) * min(1, .3 + 2 * u) + .09 * bas * u * u; e = (q - s0) @ n; q = s0 + n * hh if e < hh or u < .25 else q; P.append(q.copy()); N.append(un_(n + A(0, 0, .8 * bas * u)))
                if mou: d = A(s_ * mix(.55, 1.1, min(1, x / .2)), -.60 - .7 * u, .05)
                elif genre == 'longue': d = mix(A(0, -1, .40), A(-.62 * p[0] * (.4 + u), -1, .42 * (1 - u)), bas)
                else: d = mix(A(0, -1, .40), A(-(.45 if genre == 'pleine' else .9) * p[0], -1, .22 if genre == 'bouc' else .10), bas)
                f = 1 - .8 * bas * u; d = un_(d - n * (d @ n) * f); v = d if v is None else un_(d + v * .5); q = q + v * lon / (m - 1)
            if genre == 'longue' and bas * av > .25 and not mou: LG.append((np.array(P), N, couche, lg * r.uniform(.85, 1.15), fin)); continue
            w = .05 * math.sin(p[0] * 14 + 1) * bas * np.linspace(0, 1, m); P = np.array(P); P[:, 0] += w; L.pose(P, N, np.full(m, lg * (.75 if mou else mix(.55, 1, bas)) * r.uniform(.85, 1.15) * mix(.6, 1, fin)), 0, mix(1, (.74, .98, 1.18)[couche], mix(.45, 1, bas)) * (1 + .09 * r.normal()))
    if LG:   # une masse pleine qui s'effile, posée devant l'écharpe : chaque brin va de sa racine à sa place dans la pointe
        G = np.array([b[0][0] for b in LG]); K = [int(np.abs(G[:, 0]).argmin())]; d = np.linalg.norm(G - G[K[0]], axis=1)
        while len(K) < 13: k = int(d.argmax()); K.append(k); d = np.minimum(d, np.linalg.norm(G - G[k], axis=1))
        gr = cKDTree(G[K]).query(G)[1]; ph = r.uniform(0, 6.28, 13); u = np.linspace(0, 1, 17); devant = lambda y: np.interp(me[1] - y, [-.2, 0, .15, .35, .60, .95], [1.34, 1.43, 1.57, 1.75, 1.85, 1.88])
        for (P, N, couche, lg, fin), k in zip(LG, gr):
            p = P[0]; x = mix(p[0], G[K[k]][0], .62); rang = float(np.clip((p[2] - .55) / .75, 0, 1)); lon = .92 * (1 - .55 * min(1, abs(p[0]) / .62) ** 1.3) * r.uniform(.86, 1.08); y1 = me[1] - lon; bo = .05 * couche - .13 * (1 - rang); zf = lambda y, x_: devant(y) - .55 * x_ * x_ + bo
            x1 = x * .30 + .02 * r.normal(); ym_ = mix(min(p[1], me[1] + .05), y1, .45); B = [p, p + A(.12 * np.sign(p[0]) * min(1, abs(p[0]) / .3), -.10, .10 * rang), A(x * .88, ym_, zf(ym_, x * .88)), A(x1, y1, zf(y1, x1))]; Q = sum(A(*b)[None] * c[:, None] for b, c in zip(B, ((1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3))); Q[:, 0] += .055 * u * np.sin(u * 7 + ph[k]); Q[:, 2] += .025 * u * np.cos(u * 7 + ph[k])
            for m_ in range(17): c, n = t.sol(Q[m_]); e = (Q[m_] - c) @ n; Q[m_] += n * max(0, (.012 + .03 * couche) * min(1, .3 + 4 * u[m_]) - e)
            L.pose(Q, [un_(A(q[0] * 1.3, .1, .75)) for q in Q], np.full(17, lg * 1.15 * mix(.6, 1, fin)), 0, (.74, .98, 1.18)[couche] * (1 + .10 * r.normal()))
    L.piece(h, 'barbe', coul)
