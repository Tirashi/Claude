"""Têtes : anatomie de MakeHuman (CC0, données lues dans le paquet « anny »), réglée par des formes, peinte ici ; cheveux, barbe et sourcils en lamelles.
Repère MakeHuman : décimètres, y en haut, z devant, gauche en +X, comme nous."""
from forge import *
import gzip, os
from PIL import Image
ECH = .11; OEIL = A(0, 1.6862, .0940)      # échelle (tête agrandie de 10 %) et point entre les deux yeux dans le personnage
VISAGES = {   # forme : dosage ; « ~ » = des deux côtés
 'h1': {'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-averagemuscle-averageweight': 1, 'head/head-rectangular': .35, 'chin/chin-width-incr': .25, 'chin/chin-prominent-incr': .25, 'nose/nose-hump-incr': .30, 'nose/nose-point-width-decr': .45, 'nose/nose-nostrils-width-decr': .35, 'nose/nose-volume-decr': .3, 'nose/nose-scale-horiz-decr': .2, 'cheek/~cheek-volume-decr': .35, 'eyebrows/eyebrows-trans-down': .35, 'eyebrows/eyebrows-trans-forward': .3, 'neck/neck-scale-horiz-incr': .3, 'head/head-age-incr': .22},
 'k1': {'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-maxmuscle-averageweight': 1, 'head/head-square': .45, 'head/head-rectangular': .3, 'cheek/~cheek-bones-incr': .75, 'cheek/~cheek-volume-decr': .75, 'chin/chin-width-incr': .55, 'chin/chin-prominent-incr': .45, 'chin/chin-bones-incr': .5, 'eyebrows/eyebrows-trans-down': .75, 'eyebrows/eyebrows-trans-forward': .8, 'forehead/forehead-trans-backward': .25, 'nose/nose-hump-incr': .4, 'nose/nose-point-width-decr': .3, 'nose/nose-scale-depth-incr': .2, 'head/head-age-incr': .30, 'neck/neck-scale-horiz-incr': .6},
 'f1': {'macrodetails/caucasian-female-young': 1, 'macrodetails/universal-female-young-maxmuscle-averageweight': .25, 'macrodetails/universal-female-young-averagemuscle-averageweight': .75, 'cheek/~cheek-bones-decr': .40, 'cheek/~cheek-volume-incr': .12, 'head/head-oval': .25, 'chin/chin-triangle': .35, 'eyes/~eye-scale-incr': .35, 'eyebrows/eyebrows-angle-up': .3, 'eyebrows/eyebrows-trans-up': .3, 'mouth/mouth-angles-up': .45, 'mouth/mouth-upperlip-volume-incr': .4, 'mouth/mouth-lowerlip-volume-incr': .4, 'nose/nose-scale-horiz-decr': .3, 'nose/nose-point-up': .3},
 'k2': {'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-maxmuscle-averageweight': 1, 'head/head-oval': .25, 'head/head-rectangular': .35, 'cheek/~cheek-bones-incr': .5, 'cheek/~cheek-volume-decr': .6, 'chin/chin-width-incr': .30, 'chin/chin-prominent-incr': .45, 'chin/chin-bones-incr': .35, 'eyebrows/eyebrows-trans-down': .55, 'eyebrows/eyebrows-trans-forward': .5, 'eyebrows/eyebrows-angle-down': .15, 'eyes/~eye-scale-incr': .30, 'nose/nose-scale-horiz-decr': .5, 'nose/nose-point-width-decr': .4, 'nose/nose-scale-depth-incr': .15, 'mouth/mouth-scale-horiz-incr': .1, 'mouth/mouth-lowerlip-volume-incr': .1, 'head/head-age-incr': .12, 'neck/neck-scale-horiz-incr': .5},
 'k3': {'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-maxmuscle-averageweight': 1, 'head/head-square': .85, 'head/head-fat-incr': .25, 'head/head-age-incr': .85, 'chin/chin-width-incr': .8, 'chin/chin-cleft-incr': .5, 'cheek/~cheek-bones-incr': .4, 'forehead/forehead-nubian-incr': .35, 'eyebrows/eyebrows-trans-down': .9, 'eyebrows/eyebrows-trans-forward': 1, 'eyebrows/eyebrows-angle-down': .3, 'nose/nose-hump-incr': .7, 'nose/nose-width2-incr': .7, 'nose/nose-point-width-incr': .5, 'nose/nose-scale-depth-incr': .35, 'nose/nose-trans-in': .25, 'mouth/mouth-scale-horiz-incr': .3, 'mouth/mouth-upperlip-volume-decr': .3, 'neck/neck-scale-horiz-incr': .7},
 'f2': {'macrodetails/caucasian-female-young': 1, 'macrodetails/universal-female-young-maxmuscle-averageweight': .25, 'macrodetails/universal-female-young-averagemuscle-averageweight': .75, 'head/head-oval': .55, 'chin/chin-triangle': .60, 'chin/chin-width-decr': .25, 'chin/chin-prominent-incr': .20, 'forehead/forehead-scale-vert-decr': .55, 'cheek/~cheek-volume-decr': .10, 'eyes/~eye-scale-incr': .55, 'eyes/~eye-corner2-up': .30, 'eyebrows/eyebrows-angle-up': .08, 'nose/nose-scale-horiz-decr': .65, 'nose/nose-point-width-decr': .5, 'nose/nose-point-up': .15, 'nose/nose-scale-vert-decr': .1, 'mouth/mouth-upperlip-volume-incr': .55, 'mouth/mouth-lowerlip-volume-incr': .6, 'mouth/mouth-angles-up': .15, 'head/head-age-incr': .10},
 'f3': {'macrodetails/caucasian-female-young': 1, 'macrodetails/universal-female-young-maxmuscle-averageweight': .25, 'macrodetails/universal-female-young-averagemuscle-averageweight': .75, 'head/head-rectangular': .45, 'chin/chin-prominent-incr': .35, 'chin/chin-width-incr': .25, 'cheek/~cheek-volume-decr': .15, 'eyes/~eye-corner2-up': .7, 'eyes/~eye-scale-incr': .15, 'eyebrows/eyebrows-angle-up': .6, 'nose/nose-hump-incr': .35, 'nose/nose-scale-vert-incr': .25, 'nose/nose-scale-horiz-decr': .4, 'mouth/mouth-scale-horiz-incr': .25, 'mouth/mouth-upperlip-volume-incr': .15, 'mouth/mouth-lowerlip-volume-incr': .25, 'mouth/mouth-angles-up': .3, 'head/head-age-incr': .2},
 'h2': {'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-maxmuscle-averageweight': 1, 'head/head-square': .5, 'chin/chin-width-incr': .5, 'nose/nose-width2-incr': .35, 'forehead/forehead-trans-forward': .2, 'eyebrows/eyebrows-trans-down': .5, 'head/head-age-incr': .5},
 'h3': {'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-minmuscle-averageweight': 1, 'head/head-oval': .5, 'cheek/~cheek-bones-incr': .25, 'cheek/~cheek-volume-decr': .5, 'nose/nose-point-down': .3, 'chin/chin-triangle': .4}}
EXPR = {'cligne': {'eyeBlinkLeft': 1, 'eyeBlinkRight': 1}, 'colere': {'browDownLeft': 1.4, 'browDownRight': 1.4, 'eyeSquintLeft': .5, 'eyeSquintRight': .5}}   # à venir : sourire (mouthSmile…), parole (jawOpen…)
class Tete:
    def __init__(s, dossier, nom, entier=False, comme=None):   # comme : autre tête dont on reprend le découpage (mêmes points)
        s.nom = nom
        s.d = dossier + '/mpfb2'; V, UV, G = [], [], {}; g = ''
        for l in open(s.d + '/3dobjs/base.obj'):
            t = l.split()
            if not t: continue
            if t[0] == 'v': V.append([float(x) for x in t[1:4]])
            elif t[0] == 'vt': UV.append([float(x) for x in t[1:3]])
            elif t[0] == 'g': g = t[1]
            elif t[0] == 'f': G.setdefault(g, []).append([tuple(int(k) - 1 for k in x.split('/')[:2]) for x in t[1:]])
        s.V = np.array(V); s.UV = np.array(UV); s.G = G
        for k, x in VISAGES[nom].items():
            for q in ((k.replace('~', 'l-'), k.replace('~', 'r-')) if '~' in k else (k,)): s.forme(s.V, f'{s.d}/targets/{q}.target.gz', x)
        oe = s.V[sorted({a[0] for c in 'lr' for f in G[f'helper-{c}-eye'] for a in f})]; s.V += A(0, 7.284, 1.246) - A(0, (oe[:, 1].min() + oe[:, 1].max()) / 2, (oe[:, 2].min() + oe[:, 2].max()) / 2)   # les repères ci-dessous sont comptés avec les yeux à cette place
        s.X = {}
        for n, D in EXPR.items():
            d = np.zeros_like(s.V)
            for q, x in D.items(): s.forme(d, f'{dossier}/faceunits01/targets/faceunits/{q}.target', x)
            s.X[n] = d
        s.yeux = [s.V[sorted({a[0] for f in G[f'helper-{c}-eye'] for a in f})] for c in 'lr']; s.oc = [A((y[:, 0].min() + y[:, 0].max()) / 2, (y[:, 1].min() + y[:, 1].max()) / 2, y[:, 2].min() + (y[:, 0].max() - y[:, 0].min()) / 2) for y in s.yeux]; s.ro = (s.yeux[0][:, 0].max() - s.yeux[0][:, 0].min()) / 2; s.mi = (s.oc[0] + s.oc[1]) / 2 * A(0, 1, 1)
        # peau de la tête, lissée une fois, avec ses formes d'expression
        R_ = comme.V if comme else s.V; F = [f for f in G['body'] if entier or np.mean([R_[a[0]][1] for a in f]) > 5.45 and max(abs(R_[a[0]][0]) for a in f) < 1.05]
        i = sorted({a[0] for f in F for a in f}); r = {a: k for k, a in enumerate(i)}; Q = [[r[a[0]] for a in f] for f in F]; uv = np.array([s.UV[a[1]] for f in F for a in f])
        s.P, s.T, s.uv, s.N = s.lisse(s.V[i], Q, uv); s.dP = {n: s.lisse(s.V[i] + d[i], Q, uv)[0] - s.P for n, d in s.X.items()}; s.bvh = BVHTree.FromPolygons(s.P.tolist(), s.T.tolist())
        s.masq = {m: s.lit(m) for m in ('lips', 'ears', 'eyelids', 'inside-mouth')}
        L = s.P[s.masq['lips'] > .5]; E = s.P[(s.masq['ears'] > .5) & (s.P[:, 0] > 0)]; s.bouche = L.mean(0) * A(0, 1, 1); s.levre = (L[:, 1].min(), L[:, 1].max(), np.abs(L[:, 0]).max()); s.oreille = E.mean(0); s.ohaut, s.obas, s.oav = E[:, 1].max(), E[:, 1].min(), E[:, 2].max()
        c = s.P[np.abs(s.P[:, 0]) < .08]; av = c[(c[:, 1] > 6.9) & (c[:, 1] < 7.25)]; s.nez = av[av[:, 2].argmax()]; m = c[(c[:, 1] < s.levre[0]) & (c[:, 1] > 6.0) & (c[:, 2] > s.bouche[2] - .35)]; s.menton = m[m[:, 1].argmin()]
        print('tête', nom, len(s.T), 'triangles | bouche', s.bouche.round(2), 'oreille', s.oreille.round(2), 'nez', s.nez.round(2), 'menton', s.menton.round(2), 'oeil', s.oc[0].round(3), round(s.ro, 3))
    def forme(s, V, f, x):
        o = gzip.open(f, 'rt') if f.endswith('gz') else open(f); L = [l.split() for l in o if l.strip() and l[0] != '#']
        if not L: print('forme vide :', f); return
        V[[int(l[0]) for l in L]] += x * np.array([[float(k) for k in l[1:4]] for l in L])
    def lisse(s, P, Q, uv):
        me = bpy.data.meshes.new('t'); me.from_pydata(P.tolist(), [], Q); u = me.uv_layers.new(); u.data.foreach_set('uv', uv.ravel()); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('s', 'SUBSURF'); m.levels = 1
        e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); n = len(e.vertices); X = np.empty(n * 3); e.vertices.foreach_get('co', X); N = np.empty(n * 3); e.vertices.foreach_get('normal', N); T = np.empty(len(e.loop_triangles) * 3, int); e.loop_triangles.foreach_get('vertices', T)
        li = np.empty(len(e.loops), int); e.loops.foreach_get('vertex_index', li); U = np.empty(len(e.loops) * 2); e.uv_layers[0].data.foreach_get('uv', U); w = np.zeros((n, 2)); w[li] = U.reshape(-1, 2); bpy.data.objects.remove(o); return X.reshape(-1, 3), T.reshape(-1, 3), w, N.reshape(-1, 3)
    def lit(s, m):
        I = np.asarray(Image.open(f'{s.d}/textures/mpfb_{m}.jpg').convert('L')).astype(float) / 255; h, w = I.shape; return I[np.clip(((1 - s.uv[:, 1]) * h).astype(int), 0, h - 1), np.clip((s.uv[:, 0] * w).astype(int), 0, w - 1)]
    def monde(s, p): return (np.asarray(p) - s.mi) * ECH + OEIL
    # ---------- zones ----------
    def cuir(s, P):
        """> 0 dans les cheveux : hauteur au-dessus de la ligne d'implantation, en dm"""
        a = np.degrees(np.arctan2(np.abs(P[:, 0]), P[:, 2] - .30)); o = s.ohaut; y = np.interp(a, [0, 14, 28, 42, 54, 64, 76, 90, 104, 120, 145, 180], [7.93, 7.95, 7.99, 7.86, 7.62, 7.30, o - .06, o + .08, o - .20, o - .55, o - .74, o - .78]); return P[:, 1] - y
    def poil(s, P):
        """> 0 dans la barbe (dm du bord), moustache comprise"""
        x = np.abs(P[:, 0]); u = (P[:, 2] - s.oav) / (s.bouche[2] - s.oav); ym = s.bouche[1]
        haut = np.interp(u, [-.2, .10, .20, .34, .62, .80, 1.0], [s.ohaut + .02, s.ohaut + .02, s.oreille[1] - .10, ym + .22, ym + .06, ym + .03, ym + .0]); bas = np.interp(u, [-.2, .05, .35, .75, 1], [s.obas + .06, s.obas - .02, s.menton[1] + .10, s.menton[1] - .12, s.menton[1] - .3])
        d = np.minimum(np.minimum(haut - P[:, 1], P[:, 1] - bas), (P[:, 2] - s.oav + .02) * 1.2); mo = np.minimum(np.minimum(s.nez[1] - .115 - .42 * np.maximum(x - .08, 0) - P[:, 1], P[:, 1] - ym), np.minimum(.36 - x, P[:, 2] - s.bouche[2] + .30)); d = np.maximum(d, mo)
        return np.minimum(d, np.maximum(np.abs(P[:, 1] - ym) - (.5 * (s.levre[1] - s.levre[0]) * np.sqrt(np.clip(1 - (x / (s.levre[2] * 1.03)) ** 2, 0, 1)) + .004), x - s.levre[2] * 1.0))
    def arcade(s, x):
        """courbe du sourcil : hauteur en fonction de l'écart au milieu"""
        o = s.oc[0]; return o[1] + np.interp(x, [.10, .20, .32, .42, .54], dict(k1=[.150, .172, .200, .205, .135], k2=[.140, .164, .194, .202, .138], k3=[.120, .145, .178, .190, .130], f1=[.190, .222, .256, .256, .185], f2=[.215, .242, .264, .256, .195], f3=[.165, .205, .258, .282, .235]).get(s.nom, [.185, .215, .245, .240, .165]))
    def peau(s, base, cheveux, barbe=1, chauve=False):
        P = s.P; x = np.abs(P[:, 0]); n = len(P); b = np.tile(srgb(base), (n, 1)); g = lambda c, r, k=1: k * np.exp(-(((np.stack([x, P[:, 1], P[:, 2]], 1) - A(*c)) / r) ** 2).sum(1))[:, None]; o = s.oc[0]; q = P * 11
        b = b * (1 + .10 * bruit(q * .28, 1, 2) + .05 * bruit(q, 1, 3))[:, None]; rouge = srgb(base) * A(1.02, .56, .50)
        for c, r, k in (((.36, s.nez[1] + .02, 1.25), .22, .42), ((0, s.nez[1], s.nez[2]), .15, .50), ((s.oreille[0], s.oreille[1], s.oreille[2]), .22, .45), ((0, s.menton[1] + .14, s.bouche[2]), .16, .18), ((.12, o[1] - .02, o[2] + .12), .06, .35)): b = mix(b, rouge, g(c, r, k))
        b = mix(b, srgb(base) * A(.74, .62, .66), g((o[0] - .02, o[1] - .15, o[2] + .12), .10, .42)); b = mix(b, srgb(base) * A(.70, .52, .50), (.20 * s.masq['eyelids'])[:, None]); b = mix(b, srgb(base) * A(1.0, .97, .86), g((0, 7.85, 1.45), .35, .25))
        l = ls(.25, .75, s.masq['lips'])[:, None]; b = mix(b, srgb(base) * A(.80, .42, .42) * (1 - .28 * ls(.03, .0, np.abs(P[:, 1] - s.bouche[1])))[:, None], .80 * l); b = mix(b, srgb('4a1d1c'), (.9 * s.masq['inside-mouth'])[:, None])
        ch = srgb(cheveux)
        if barbe: d = s.poil(P); b = mix(b, mix(srgb(base) * A(.45, .42, .43), ch, .8), (barbe * .93 * ls(-.05, .035, d + .02 * bruit(q, 3, 5)))[:, None])
        if not chauve: b = mix(b, ch * (.60 if s.nom[0] == 'f' else .45), (ls(-.05, .07, s.cuir(P) + .025 * bruit(q, 3, 6)) * (1 - s.masq['ears']) * ls(.0, .02, np.maximum(s.ohaut - .55 - P[:, 2], 1)))[:, None] * .97)
        y = s.arcade(x); fin = .034 if s.nom[0] == 'f' else .052; k = ls(fin, .012 if s.nom[0] == 'h' else .010, np.abs(P[:, 1] - y)) * ls(.075, .13, x) * ls(.58, .50, x) * (P[:, 2] > .9); return mix(b, ch * .55, ((.55 if s.nom[0] == 'h' else .80) * k)[:, None])
    # ---------- lamelles ----------
    def sol(s, p):
        c, n, _, _ = s.bvh.find_nearest(Vector(p)); return np.array(c), np.array(n)
    def tirage(s, f, n, g=0):
        """n points au hasard sur la peau, là où f(P) > 0, également répartis"""
        r = np.random.RandomState(g); a = s.P[s.T]; ar = np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1); c = a.mean(1); ok = (f(c) > 0) & (s.masq['ears'][s.T].max(1) < .3) & (s.masq['inside-mouth'][s.T].max(1) < .3); p = ar * ok; i = r.choice(len(c), n * 6, p=p / p.sum()); u = r.dirichlet((1, 1, 1), n * 6); X = (a[i] * u[:, :, None]).sum(1); G = [X[0]]   # éloignés les uns des autres
        X = X[1:]; d = np.linalg.norm(X - G[0], axis=1)
        while len(G) < n: k = d.argmax(); G.append(X[k]); d = np.minimum(d, np.linalg.norm(X - X[k], axis=1))
        return np.array(G)
class Lamelles:
    def __init__(s, t): s.t = t; s.V, s.T, s.UV, s.N, s.C = [], [], [], [], []; s.n = 0
    def pose(s, P, N, larg, col, teinte, creux=.35):
        """lamelle le long de P (dm), large de larg[k], bombée ; col : colonne de l'atlas (0 dense, 1 moyenne, 2 fine, 3 touffe)"""
        P, N = np.array(P), np.array(N); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9; b = np.cross(t, N); b /= np.linalg.norm(b, axis=1)[:, None] + 1e-9; m = len(P); k = s.n; w = np.asarray(larg)[:, None] / 2; no = np.cross(b, t); no *= np.sign((no * N).sum(1))[:, None]
        for q, h in ((-1, -creux), (0, 0), (1, -creux)):
            s.V.append(P + b * w * q + no * w * h); s.N.append(N + b * q * .35); s.UV.append(np.stack([np.full(m, (col + .5 + q * .47) / 4), np.linspace(.01, .99, m)], 1)); s.C.append(np.full(m, teinte) * np.linspace(.72, 1.12, m))
        for j in range(2):
            for i in range(m - 1): a, c = k + j * m + i, k + (j + 1) * m + i; s.T += [(a, c, c + 1), (a, c + 1, a + 1)]
        s.n += 3 * m
    def piece(s, h, nom, coul, os='Head', mat='meche', morph=None):
        V = np.concatenate(s.V); N = np.concatenate(s.N); N /= np.linalg.norm(N, axis=1)[:, None]; C = np.concatenate(s.C)
        h.piece(nom, s.t.monde(V), np.array(s.T), coul, os=os, mat=mat, tri=10 ** 9, bord=0, peint=lambda V, b: b * C[:, None], uv=np.concatenate(s.UV), normales=N, ao=False, morph=morph and {n: morph(V, n) for n in s.t.X})
def suit(t, n):
    """formes d'expression pour ce qui est posé sur la peau : le déplacement du point de peau le plus proche"""
    if not hasattr(t, 'kd'): t.kd = cKDTree(t.P)
    return lambda V, n: t.dP[n][t.kd.query(V)[1]]
def coiffe_arriere(t, h, coul, g=4, fait=Lamelles, nb_=1):
    """mi-longs, peignés vers l'arrière avec du volume au front, retombant sur la nuque"""
    r = np.random.RandomState(g); L = fait(t); f = lambda P: t.cuir(P)
    for couche, (nb, ha, lg, cols) in enumerate(((420, .03, .27, (0, 0, 1)), (360, .085, .22, (0, 1, 1)), (230, .13, .16, (1, 2, 2)))):
        for p in t.tirage(lambda P: f(P) - (.0, .03, .06)[couche], int(nb * nb_), g + couche):
            a = math.degrees(math.atan2(abs(p[0]), p[2] - .30)); bord = float(f(p[None])[0]); ar = float(ls(95, 150, a)); som = float(ls(7.9, 8.35, p[1])); lon = mix(.95, .46, ar) * (1 + .15 * som) * r.uniform(.8, 1.15); m = 9; pas = lon / (m - 1); q, n0 = t.sol(p); P, N = [], []; dev = r.normal() * .10 + .16 * math.sin(p[0] * 9 + p[1] * 5); lev = float(ls(75, 0, a)) * (1 - ls(.9, .2, p[2]) * .6)
            for k in range(m):
                u = k / (m - 1); c, n = t.sol(q); hh = ha * min(1, .12 + 2.4 * u) + .16 * lev * math.sin(math.pi * min(1, u * 1.05 + .02)) * (1 - .3 * u) + (.05 + .10 * ar) * u * u; P.append(c + n * hh); N.append(n)
                d = A(dev * math.copysign(1, p[0]) + .10 * p[0], -.10 - .75 * ls(60, 95, a) * (1 - ar) - .5 * u, -1) * (1 - ar) + A(dev * .7, -1, -.05) * ar; am = c[2]; ar2 = float(ls(-.15, -.6, am)); d = mix(d, A(dev * .7, -1, -.12), ar2); d = d - n * (d @ n); d /= np.linalg.norm(d); q = c + d * pas
                e = q - t.oreille * A(math.copysign(1, q[0]), 1, 1)
                if abs(q[0]) > .5 and np.linalg.norm(e * A(.6, 1, 1.25)) < .33: q = q + A(0, .030, -.016)
            la = lg * (.62 if bord < .16 else 1) * r.uniform(.8, 1.2) * np.interp(np.linspace(0, 1, m), [0, .15, .6, 1], [.6, 1, 1, .55]); L.pose(P, N, la, (2 if bord < .16 else cols[r.randint(3)]), (.95, 1.25, 1.5)[couche] * (1 + .14 * r.normal()))
    L.piece(h, 'cheveux', coul)
def barbe_courte(t, h, coul, long=.20, g=7, fait=Lamelles, nb_=1):
    r = np.random.RandomState(g); L = fait(t); ym = t.bouche[1]
    for couche, (nb, lg) in enumerate(((760, .085), (560, .065))):
        for p in t.tirage(lambda P: t.poil(P) - .015, int(nb * nb_), g + couche):
            fin = float(ls(.0, .11, t.poil(p[None])[0])); c, n = t.sol(p); x = abs(p[0]); s_ = math.copysign(1, p[0]); mou = p[1] > ym - .01 and x < .34 and p[2] > t.bouche[2] - .25; bas = float(ls(ym + .1, t.menton[1], p[1])); lon = long * (mix(.45, 1.15, bas) if not mou else .75) * r.uniform(.75, 1.2) * mix(.5, 1, fin); m = 5; P, N = [], []; q = c - n * .004; tomb = A(-.25 * p[0], -1, .12 + .25 * bas) if not mou else A(s_ * mix(.35, 1.0, min(1, x / .2)), -.85, .10); dv = r.normal(size=3) * .14
            for k in range(m):
                P.append(q.copy()); N.append(n); u = k / (m - 1); d = tomb + dv - n * ((tomb + dv) @ n) * (1 - .35 * u) + n * (.34 - .30 * u) * mix(.4, 1, fin); d /= np.linalg.norm(d); q = q + d * lon / (m - 1); c2, n2 = t.sol(q)
                if (q - c2) @ n2 < .012: q = c2 + n2 * .014
            L.pose(P, N, lg * mix(.5, 1, fin) * r.uniform(.8, 1.2) * np.array([.7, 1, 1, .85, .45]), (3, 2, 3)[r.randint(3)], (1.05, 1.5)[couche] * (1 + .15 * r.normal()), .15)
    L.piece(h, 'barbe', coul)
def sourcils(t, h, coul, g=11, fait=Lamelles, nb=110):
    r = np.random.RandomState(g); L = fait(t)
    for c in (1, -1):
        for i in range(nb):
            u = (i + r.rand()) / nb; x = mix(.115, .52, u); y = float(t.arcade(x)) + r.normal() * .013 * (1.2 - .8 * u) + (-.012 if u < .2 else 0); hit = t.bvh.ray_cast(Vector((x * c, y, 3)), Vector((0, 0, -1)))[0]
            if hit is None: continue
            q = np.array(hit); P, N = [], []; d = A(c * mix(.45, 1, min(1, u * 2.5)), mix(1.0, .05, min(1, u * 1.7)) - .55 * u, -.2)
            for k in range(4): s0, n = t.sol(q); P.append(s0 + n * (.003 + .010 * math.sin(k / 3 * 2.4))); N.append(n); e = d - n * (d @ n); e /= np.linalg.norm(e); q = s0 + e * .030
            L.pose(P, N, np.array([.022, .032, .028, .012]), 3 if i % 3 else 2, 1 + .12 * r.normal(), .1)
    L.piece(h, 'sourcils', coul, morph=suit(t, 0))
def monter(h, t, base, cheveux, iris='5f7f86', barbe=1):
    """peau, yeux et cils dans le personnage"""
    def os_t(V):
        W = np.zeros((len(V), len(h.rig.noms))); a = ls(-.035, .010, V[:, 1] - 1.585 + .35 * V[:, 2]); b = ls(1.46, 1.53, V[:, 1]); W[:, h.rig.ix['Head']] = a; W[:, h.rig.ix['neck_01']] = (1 - a) * b; W[:, h.rig.ix['spine_03']] = (1 - a) * (1 - b); return W
    C = t.peau(base, cheveux, barbe); h.piece('peau', t.monde(t.P), t.T, 'ffffff', os=os_t, mat='peau', tri=10 ** 9, bord=0, angle=180, peint=lambda V, b: C, normales=t.N, morph={n: d for n, d in t.dP.items()}, uv=t.uv)
    visage_objets(h, t, iris)
def visage_objets(h, t, iris='5f7f86', C2=None):
    """yeux et cils ; C2 : style peint (œil plus sombre en haut, cils épais)"""
    n = 32; an = [0, .10, .165, .185, .27, .36, .425, .455, .50, .8, 1.15, 1.6]; ir = srgb(iris); co = [srgb('050404')] * 3 + [ir * .55, ir * 1.25, ir * .95, ir * .50, srgb('2a2624'), srgb('cfc6bd'), srgb('cdc2b8'), srgb('b99a8e'), srgb('9a6a60')]; R = t.ro * np.linalg.norm(t.monde(A(1, 0, 0)) - t.monde(A(0, 0, 0))) * .985; rn = np.random.RandomState(2).rand(n)
    for c, o in zip((1, -1), t.oc):
        y = t.monde(o); V, K = [], []; dv = rot('y', c * 1.5)
        for j, a in enumerate(an):
            for i in range(n): u = 2 * math.pi * i / n; e = R * (1 - (.055 * (1 - (a / .455) ** 2) if a < .455 else 0) * .6); V.append(y + dv @ (A(math.sin(a) * math.cos(u), math.sin(a) * math.sin(u), math.cos(a)) * e)); K.append(co[j] * ((.75 + .5 * rn[i]) if 3 <= j <= 5 else 1))
        T = [q for j in range(len(an) - 1) for i in range(n) for q in ((j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n), (j * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n))]; K = np.array(K); V = np.array(V); K = K * (ls(1.1, .25, (V - y)[:, 1:2] / R) * .75 + .25) if C2 else K; N = (V - y) / np.linalg.norm(V - y, axis=1)[:, None]; h.piece('oeil', V, T, 'ffffff', os='Head', mat='oeil', tri=10 ** 9, peint=lambda V, b, K=K: K, bord=0, normales=N)
    for c, o in zip('lr', t.oc):
        for k in ('2',):   # ceux du haut ; ceux du bas font des pointes vus de près
            F = t.G[f'helper-{c}-eyelashes-{k}']; i = sorted({a[0] for f in F for a in f}); r = {a: q for q, a in enumerate(i)}; P = t.V[i]; T = [q for f in F for q in ((r[f[0][0]], r[f[1][0]], r[f[2][0]]), (r[f[0][0]], r[f[2][0]], r[f[3][0]]))]; d = np.linalg.norm(P - o, axis=1); d = np.clip((d - d.min()) / (np.ptp(d) + 1e-9), 0, 1); h.piece('cils', t.monde(P), T, '1a100c', os='Head', mat='cil', tri=10 ** 9, bord=0, ao=False, uv=np.stack([.52 + .20 * (P[:, 0] - P[:, 0].min()) / np.ptp(P[:, 0]), .05 + .9 * d], 1), normales=np.tile(A(0, .3, .95), (len(P), 1)), morph={n: t.X[n][i] for n in t.X})
