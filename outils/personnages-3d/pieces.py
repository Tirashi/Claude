"""Pièces communes : mains, épées, oreille. Tout est côté gauche au repos, sauf l'arme (main droite)."""
from forge import *
from prise import DOIGTS
def chaine(rig, os, X, large=.007):
    """poids le long de l'axe x : os[i] entre X[i-1] et X[i]"""
    def f(V, s=1):
        W = np.zeros((len(V), len(rig.noms))); x = np.abs(V[:, 0]); w = np.ones(len(V)); cote = '_r' if V[:, 0].mean() < 0 else '_l'
        for i, o in enumerate(os): t = ls(X[i] - large, X[i] + large, x) if i < len(X) else 0; W[:, rig.ix[o + cote]] += w * (1 - t); w = w * t
        return W
    return f
def main_gantee(h, coul, mat, r=.0100, peint=None, poignet=.031):
    rig = h.rig; O = rig.pos
    def paume(P):
        d = un(boi(P, (.812, 1.4415, -.069), (.046, .0125, .041), .0125, rot('y', 3)), cap(P, (.72, 1.441, -.066), poignet, (.770, 1.441, -.067), .025), .022)
        d = un(d, cap(P, (.775, 1.430, -.038), .0165, (.812, 1.426, -.030), .0135), .014); d = un(d, cap(P, (.775, 1.430, -.094), .0135, (.825, 1.430, -.102), .0120), .012)   # talon du pouce, tranche
        for n in DOIGTS: p = O[f'{n}_01_l']; d = un(d, ell(P, p - A(.004, -.001, 0), (.0135, .0128, .0112)), .006)                  # têtes des métacarpes
        return d
    h.champ('paume', paume, (.70, 1.39, -.13), (.89, 1.48, .0), .003, coul, os='hand_l', tri=1500, leger=200, miroir=True, mat=mat, bord=.2, peint=peint)
    for n in DOIGTS:
        k = r * (.88 if n == 'pinky' else 1.03 if n == 'middle' else 1); L = [O[f'{n}_0{i}_l'] for i in (1, 2, 3)] + [O[f'{n}_04_leaf_l']]; X = [L[i][0] for i in range(4)]; y, z = L[0][1], L[0][2]; ch, ra = [], []
        for x, q in [(X[0] - .016, .80), (X[0] - .006, 1.02), (X[0], 1.06), (X[0] + .006, 1.04), (mix(X[0], X[1], .5), .98), (X[1] - .007, 1.02), (X[1], 1.06), (X[1] + .007, 1.0), (mix(X[1], X[2], .5), .93), (X[2] - .006, .96), (X[2], .99), (X[2] + .006, .93), (mix(X[2], X[3], .55), .88), (X[3] - .004, .80), (X[3] + .001, .60), (X[3] + .0035, .28)]: ch.append((x, y, z)); ra.append((k * q * .97, k * q))
        V, T = tuyau(ch, ra, 10); h.piece('doigt', V, T, coul, os=chaine(rig, ['hand', f'{n}_01', f'{n}_02', f'{n}_03'], [X[0] - .002, X[1], X[2]], .006), tri=9999, leger=110, miroir=True, mat=mat, bord=.2, peint=peint)
    L = [O[f'thumb_0{i}_l'] for i in (1, 2, 3)] + [O['thumb_04_leaf_l']]; Q = []
    for i in range(3):
        for t in (0, .18, .5, .82): Q.append((mix(L[i], L[i + 1], t), i + t))
    Q += [(mix(L[2], L[3], .95), 2.95), (mix(L[2], L[3], 1.05), 3.05), (mix(L[2], L[3], 1.1), 3.1)]; ra = [r * float(np.interp(u, [0, .5, 1, 1.5, 2, 2.4, 2.8, 2.95, 3.05, 3.1], [1.65, 1.50, 1.32, 1.20, 1.22, 1.18, 1.05, .90, .60, .25])) for _, u in Q]
    V, T = tuyau([p for p, _ in Q], ra, 10)
    def os_p(V):
        c = '_r' if V[:, 0].mean() < 0 else '_l'; q = V * [1 if c == '_l' else -1, 1, 1]; W = np.zeros((len(V), len(rig.noms))); w = np.ones(len(V))
        for i, o in enumerate(('hand', 'thumb_01', 'thumb_02', 'thumb_03')):
            if i < 3: d = L[min(i, 2) + 1] - L[i] if i == 0 else L[i + 1] - L[i - 1]; t = ls(-.007, .007, (q - L[i]) @ (d / np.linalg.norm(d)))
            else: t = 0
            W[:, rig.ix[o + c]] += w * (1 - t); w = w * t
        return W
    h.piece('pouce', V, T, coul, os=os_p, tri=9999, leger=120, miroir=True, mat=mat, bord=.2, peint=peint)
def tourne_z(c, prof, seg=16, ecrase=1):
    """solide tourné autour de l'axe z : profil [(z, rayon)] ; ecrase : épaisseur en x"""
    return tuyau([c + A(0, 0, z) for z, _ in prof], [(r, r * ecrase) for _, r in prof], seg, (0, 1, 0))
def poignee(h, c, r, z0, z1, cuir, tours=13, os='hand_r'):
    """cuir enroulé en spirale : le bourrelet monte le long du manche"""
    n = 60; seg = 14; V = []
    for j in range(n + 1):
        z = mix(z0, z1, j / n); q = 1 + .10 * math.sin(math.pi * j / n) - .05
        for i in range(seg): a = 2 * math.pi * i / seg; p = ((j / n * tours + i / seg) % 1); e = r * q - .0013 * (abs(2 * p - 1) ** 4); V.append(c + A(math.sin(a) * e, math.cos(a) * e, z))
    T = [t for j in range(n) for i in range(seg) for t in ((j * seg + i, (j + 1) * seg + i, (j + 1) * seg + (i + 1) % seg), (j * seg + i, (j + 1) * seg + (i + 1) % seg, j * seg + (i + 1) % seg))]
    h.piece('poignee', V, T, cuir, os=os, mat='cuir', tri=9999, leger=60, bord=.35)
def lame(h, c, z0, z1, l, e, acier, pointe=.14, goutt=.62, os='hand_r'):
    """lame à gouttière : largeur en y, épaisseur en x"""
    n = 26; V = []
    for j in range(n + 1):
        z = mix(z0, z1, j / n); t = j / n; w = l * (1 - .22 * t) * min(1, (max(0, z1 - z) / pointe) ** .72 + .012) if z > z1 - pointe else l * (1 - .22 * t); g = ls(goutt + .04, goutt - .04, t) * ls(-.01, .02, t); k = min(1, w / l * 1.25)
        for y, x in ((1, 0), (.90, .20), (.42, .92), (.26, 1 - .62 * g), (0, 1.02 - .78 * g), (-.26, 1 - .62 * g), (-.42, .92), (-.90, .20), (-1, 0), (-.90, -.20), (-.42, -.92), (-.26, -1 + .62 * g), (0, -1.02 + .78 * g), (.26, -1 + .62 * g), (.42, -.92), (.90, -.20)): V.append(c + A(x * e * k, y * w, z))
    m = 16; T = [t for j in range(n) for i in range(m) for t in ((j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m), (j * m + i, (j + 1) * m + (i + 1) % m, (j + 1) * m + i))]
    h.piece('lame', V, T, acier, os=os, mat='lame', tri=9999, leger=120, angle=24, bord=.35)
def oreille(h, mon, G, coul, peint):
    """pavillon sculpté dans son plan (u vers l'avant, v vers le haut, w vers l'extérieur), attaché par l'avant, décollé de 24 degrés à l'arrière"""
    a = math.radians(24); b = math.radians(-9); u = A(-math.sin(a), 0, math.cos(a)); w = A(math.cos(a), 0, math.sin(a)); v = A(0, 1, 0); u, v = u * math.cos(b) + v * math.sin(b), v * math.cos(b) - u * math.sin(b); R = np.stack([u, v, w], 1); c0 = A(.0735, -.0045, -.0065)
    def f(P):
        q = ((P - mon((0, 0, 0))) / G - c0) @ R; d = un(ell(q, (-.0035, .0055, 0), (.0165, .0245, .0030)), ell(q, (.0025, -.0200, .0005), (.0085, .0110, .0034)), .006)
        d = un(d, fil(q, [(.0070, -.0015, .0010), (.0125, .0070, .0025), (.0120, .0190, .0036), (.0045, .0285, .0042), (-.0070, .0300, .0044), (-.0165, .0215, .0046), (-.0190, .0085, .0044), (-.0165, -.0045, .0036), (-.0095, -.0155, .0026), (-.0020, -.0215, .0018)], [.0020, .0027, .0031, .0033, .0034, .0034, .0032, .0028, .0027, .0030], .0015), .0025)
        d = un(d, fil(q, [(.0010, .0185, .0022), (-.0065, .0120, .0034), (-.0100, .0020, .0036), (-.0070, -.0090, .0034), (-.0005, -.0135, .0034)], [.0018, .0026, .0029, .0028, .0026], .0015), .0025)
        d = moins(d, ell(q, (.0020, -.0020, .0050), (.0072, .0092, .0062)), .0022); d = un(d, ell(q, (.0100, -.0035, .0030), (.0042, .0060, .0036)), .003)          # conque, tragus
        return un(d, cap(q, (.006, .008, -.009), .010, (.006, -.008, -.009), .009), .006) * G                                                              # racine, noyée dans le crâne
    h.champ('oreille', f, mon((.045, -.050, -.045)), mon((.105, .040, .030)), .0013 * G, coul, os='Head', tri=2600, leger=140, miroir=True, mat='peau', bord=.12, peint=peint)
def meches(h, nom, L, coul, seg=6, graine=3, mat='cheveux', os='Head'):
    """L : liste de (chemin, largeurs, épaisseurs, dehors) ; une teinte par mèche, plus claire à la pointe"""
    rn = np.random.RandomState(graine); VT = []; C = []
    for ch, la, ep, de in L: V, T = tuyau(ch, [(e, l) for l, e in zip(la, ep)], seg, de); VT.append((V, T)); n = len(ch); k = np.concatenate([np.repeat(np.linspace(.82, 1.16, n), seg), [.8, 1.2]]) * (1 + .20 * rn.normal()); C.append(k)
    V, T = assemble(VT); C = np.clip(np.concatenate(C), .5, 1.6); h.piece(nom, V, T, coul, os=os, mat=mat, tri=len(T) + 9, leger=len(T) * .1, bord=.15, angle=80, peint=lambda V, b: b * C[:, None])
