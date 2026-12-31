"""La villageoise du style héroïque. python villageoise.py <UAL1.glb> <dossier de sortie> <anny/data>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heroique import *
from pieces import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree
rig0 = Rig(sys.argv[1]); D = sys.argv[2]; h = Perso(rig0); t = Tete(sys.argv[3], 'f1', True); K = .102; h.ech_m = K; co = Corps(t, rig0, K); rig = h.rig = co.rig; O = rig.pos
PEAU, CHEV, LIN, VERT, OCRE, PRUNE, CUIR, CUIRF, LAIT, POIL = 'd49c7c', '7d4626', 'd8c7a2', '4a6238', 'b06a26', '74293a', '7a4a28', '4c2f1f', 'c39a4a', 'cdb48a'
DOI = {f'{d}_0{k}': rot('z', -a * (1 + .18 * i)) for i, d in enumerate(DOIGTS_) for k, a in ((1, 14), (2, 24), (3, 16))}
class Repos:   # main détendue
    M = {**DOI, 'thumb_01': np.eye(3), 'thumb_02': rot('z', -8), 'thumb_03': rot('z', -12)}; rig = rig
    from prise import Prise; noeuds = Prise.noeuds
# ---------- peau : tête entière, bras, haut du buste et jambes ; ce que les habits cachent est retiré ----------
W2 = co.poids0(t.P); X = co.met(t.P, W2); C = t.peau(PEAU, CHEV, 0)
cache = lambda V: np.minimum(np.maximum(1.17 - V[:, 1], -9), .215 - np.abs(V[:, 0])) * (V[:, 1] > .72) + np.where(V[:, 1] < .22, .1, 0)
ok = (cache(X)[t.T] <= .004).all(1) & (t.masq['inside-mouth'][t.T].min(1) < .6); T = t.T[ok]; u, inv = np.unique(T, return_inverse=True); T = inv.reshape(-1, 3); X, C, W2 = X[u], C[u], W2[u]; tete = X[:, 1] > 1.40
ob = bpy.data.objects.new('p', bmesh_(X, T)); bpy.context.scene.collection.objects.link(ob); vg = ob.vertex_groups.new(name='g'); vg.add(np.nonzero(~tete)[0].tolist(), 1, 'REPLACE'); md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = (tete[T].all(1).sum() * 1.0 + (~tete[T].all(1)).sum() * .26) / len(T); md.vertex_group = 'g'
me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); bpy.data.objects.remove(ob); near = cKDTree(X).query(V)[1]; print('peau', len(T), 'triangles')
h.piece('peau', V, T, 'ffffff', os=lambda V_: W2[near], mat='peau', tri=10 ** 9, bord=0, angle=180, peint=lambda V_, b: C[near], normales=V, morph={n: d[u][near] for n, d in t.dP.items()})
visage_objets(h, t, '4f8a5a', C2=PEAU); sourcils_fins(t, h, '6a3c20', .021, 54); MODELE[0] = .55
# ---------- cheveux : raie de côté, mèches fines jusqu'à la nuque, tresse sur l'épaule gauche ----------
NQ = A(.10, 6.68, -.44); inv_ = lambda w: (np.asarray(w) - t.monde(A(0, 0, 0))) / (t.monde(A(1, 1, 1)) - t.monde(A(0, 0, 0)))
def crane():
    """crâne lissé, sans les oreilles : les mèches n'accrochent plus sur leurs reliefs"""
    ok = (t.masq['ears'][t.T].max(1) < .2) & (t.P[t.T][:, :, 1].min(1) > 6.1); u, i = np.unique(t.T[ok], return_inverse=True); T = i.reshape(-1, 3); V = adoucit(t.P[u], T, 6); return BVHTree.FromPolygons(V.tolist(), T.tolist())
def coiffe_tresse(g=6):
    r = np.random.RandomState(g); L = Rubans(t); raie = .24; B = crane()
    def sol(q): c, n, _, _ = B.find_nearest(Vector(q)); return np.array(c), np.array(n)
    def volume(c): return .035 + .13 * float(ls(0, .45, t.cuir(c[None])[0])) * mix(.68, 1, float(ls(.0, .30, abs(c[0] - raie) + max(0, .2 - c[2])))) * mix(.35, 1, float(ls(.15, .8, np.linalg.norm(c - NQ))))
    for couche, (nb, ha, lg) in enumerate(((210, 0, .19), (210, .018, .15), (170, .034, .11), (170, .012, .055))):
        def zone(P):
            d = t.cuir(P)
            if couche == 3: return np.where((d > -.035) & (d < .05) & (P[:, 2] > .2), 1, -1)   # duvet de la ligne d'implantation
            bord = np.minimum(d, 9); haut_ = .15 - np.abs(P[:, 0] - raie); haut_ = np.where((P[:, 1] > 7.8) & (P[:, 2] > -.35), haut_, -1); return np.where(d > .01, 1 if couche == 0 else np.maximum(.16 - bord, haut_), -1)
        for p in t.tirage(zone, nb, g + couche):
            q, n = sol(p); cote = 1 if p[0] > raie else -1; dv = r.normal() * .05; pts, no = [], []; bosse = r.uniform(-.008, .012)
            for k in range(70):
                c, n = sol(q); e = c - NQ; dist = np.linalg.norm(e); pts.append(c + n * (volume(c) + ha + bosse) * min(1, .12 + k * .13)); no.append(n)
                if dist < .13: break
                a = math.degrees(math.atan2(abs(c[0]), c[2] - .30)); av = float(ls(75, 15, a)) * float(ls(7.2, 7.7, c[1])); d = mix(A(cote * .12, -.42, -1), A(cote * 1.05, -.50, -.05 if cote > 0 else -.36), av) + A(dv, 0, 0); d = mix(d, -e / dist * 1.15, float(ls(.75, -.05, c[2])))
                d = d - n * (d @ n); q = c + un_(d) * .05
            if len(pts) < 8: continue
            P, N = np.array(pts), np.array(no); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; m = 12; z = np.linspace(0, s_[-1], m); P, N = [np.stack([np.interp(z, s_, v[:, i]) for i in range(3)], 1) for v in (P, N)]
            L.pose(P, N, np.full(m, lg * r.uniform(.8, 1.2)), 0, (.74, .98, 1.14, 1.05)[couche] * (1 + .10 * r.normal()))
    # mèches souples autour du visage
    for x0, c_, bas, nb in ((.40, 1, 6.72, 9), (-.36, -1, 6.60, 5)):
        for i in range(nb):
            a = i / (nb - 1); av_ = (1 - a) * (c_ > 0); X = [x0 - c_ * .06, x0 + c_ * .16, c_ * (.68 + .03 * a), c_ * (.735 + .03 * a), c_ * (.70 + .05 * a), c_ * (.655 + .09 * a)]; Y = [8.14 - .03 * a, 7.98 - .03 * a, 7.60, 7.30, 7.02, bas + .10 * r.normal() + .1 * a]; Z_ = [.92 - .06 * a, 1.08 - .06 * a, 1.02 - .10 * a, .86 - .10 * a, .84 - .10 * a, .92 - .12 * a]; v = np.linspace(0, 5, 14); sp = lambda W: np.interp(v, range(6), W); P = np.stack([sp(X), sp(Y), sp(Z_)], 1)
            P[:, 0] -= .10 * av_ * np.interp(v, [0, 1, 2, 3], [1, 1, .5, 0]); P[:, 1] -= .13 * av_ * np.interp(v, [0, .6, 1, 2, 3], [.2, .8, 1, .5, 0])
            for _ in range(3): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
            Q = []
            for q in P: c, n = sol(q); d = (q - c) @ n; Q.append(q if d > .06 + .06 * a else c + n * (.06 + .06 * a))
            L.pose(Q, [un_(A(c_ * .8, .1, .6))] * 14, np.full(14, .085 * r.uniform(.8, 1.2)), 0, 1.05 + .1 * r.normal())
    L.piece(h, 'cheveux', '5c3423')
    # tresse : la nuque suit la tête, le bas suit le buste
    bv = BVHTree.FromPolygons(co.P0.tolist(), [list(f) for f in Q0]); W = [t.monde(NQ + A(0, .04, .02)), t.monde(NQ + A(.26, -.17, .02)), A(.078, 1.475, -.050), A(.098, 1.425, .005), A(.090, 1.375, .060), A(.080, 1.31, .10), A(.076, 1.24, .125), A(.074, 1.165, .13)]; W = np.array(W); v = np.linspace(0, len(W) - 1, 60); W = np.stack([np.interp(v, range(len(W)), W[:, i]) for i in range(3)], 1); NO = []
    for _ in range(4):
        W[1:-1] = (W[:-2] + 2 * W[1:-1] + W[2:]) / 4
        for i in range(4, 60):
            c, n, _, _ = bv.find_nearest(Vector(W[i])); c, n = np.array(c), np.array(n); d = (W[i] - c) @ n
            if d < .026: W[i] = c + n * .026
    for i in range(60): NO.append(np.array(bv.find_nearest(Vector(W[i]))[1]))
    NO = np.array(NO)
    for _ in range(6): NO[1:-1] = (NO[:-2] + 2 * NO[1:-1] + NO[2:]) / 4
    W = inv_(W); s_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(W, axis=0), axis=1))]; z = np.linspace(0, s_[-1], 200); W, NO = [np.stack([np.interp(z, s_, v[:, i]) for i in range(3)], 1) for v in (W, NO)]; G = np.gradient(W, axis=0); G /= np.linalg.norm(G, axis=1)[:, None]; NO = NO - G * (NO * G).sum(1)[:, None]; NO /= np.linalg.norm(NO, axis=1)[:, None]; BI = np.cross(G, NO)
    M = Meches(t, 1, .70); nl = 26; lt = 180 / nl; print('tresse', round(s_[-1], 2), 'dm'); fin = 180
    def pt(i, x, y): j = int(np.clip(i, 0, 199)); return W[j] + BI[j] * x + NO[j] * y
    for face in (1, -1):
        for l in range(nl):
            c = 1 if l % 2 else -1; i0 = l * lt; g_ = float(np.interp(l / nl, [0, .15, .7, 1], [.17, .195, .165, .10])); P = [pt(i0 + a * lt * 2.7, c * g_ * b, face * g_ * d) for a, b, d in ((-.35, .30, .10), (0, .80, .30), (.35, .92, .48), (.65, .62, .66), (.88, .18, .66), (1.05, -.22, .40))]; j = int(min(199, i0 + lt)); M.pose(P, [NO[j] * face + BI[j] * c * .35] * 6, np.full(6, g_ * 1.30), 0, 1.95 + .10 * r.normal())
    for i in range(14): a = i * 2.4; w = .05 * math.sqrt((i + .5) / 14); M.pose([pt(fin - 4 + k * 4.2, math.cos(a) * w * (1 + .8 * math.sin(k * .6)), math.sin(a) * w * (1 + .8 * math.sin(k * .6)) + .02) for k in range(6)], [NO[190] * (1 if math.sin(a) > 0 else -1) + BI[190] * math.cos(a)] * 6, np.full(6, .07), 0, 1 + .1 * r.normal())
    def os_(V):
        R = np.zeros((len(V), len(rig.noms))); a = ls(1.50, 1.56, V[:, 1]); b = ls(1.46, 1.38, V[:, 1]) * (1 - a); R[:, rig.ix['Head']] = a; R[:, rig.ix['spine_03']] = b; R[:, rig.ix['neck_01']] = 1 - a - b; return R
    M.piece(h, 'tresse', '5c3423', os=os_); v, T = tuyau([t.monde(W[i]) for i in range(0, 176, 5)], [(.0125, .0105)] * 36, 8); h.piece('ame', v, T, '3a2013', os=os_, tri=9999, mat='mat')
    j = fin - 6; v, T = tuyau([t.monde(pt(j + 2.5 * math.sin(a * 2) * .3, math.cos(a) * .085, math.sin(a) * .075)) for a in np.linspace(0, 2 * math.pi, 19)], [(.010, .006)] * 19, 8, bouts=False); h.piece('noeud', v, T, PRUNE, os='spine_03', tri=9999, mat='tissu')
Q0 = [[a[0] for a in f] for f in t.G['body']]; coiffe_tresse()
# ---------- habits taillés sur le corps ----------
Q0 = [[a[0] for a in f] for f in t.G['body']]; P0 = co.P0
def coque(nom, f, d, coul, lisse=3, e=.004, mat='tissu', galon=None, tex=None, bord=.3, plis=None, tri=10 ** 9):
    """habit : le corps gonflé de d(V), coupé net où f = 0, avec une épaisseur et un cordon sur les bords (galon = (rayon, couleur, matière))"""
    q = [f_ for f_ in Q0 if (f(P0[f_]) > -.05).any() and P0[f_][:, 1].max() < 1.45]; i = np.unique(np.concatenate(q)); r = np.zeros(len(P0), int); r[i] = np.arange(len(i)); q = [[r[a] for a in f_] for f_ in q]; V, T, _, N = t.lisse(P0[i], q, np.zeros((sum(map(len, q)), 2))); V = adoucit(V, T, lisse); V, T = coupe(V, T, f(V)); N = adoucit(normales_(V, T), T, 2); N /= np.linalg.norm(N, axis=1)[:, None]; V = V + N * np.asarray(d(V))[:, None] + (plis(V, N) if plis else 0); B = bords(T)
    pts = np.concatenate([V[l] for l in B]); bd = cKDTree(pts).query(V)[0]; n = len(V); v2, t2 = epaissir(V, T, e); h.piece(nom, v2, t2, coul, mat=mat, tri=tri, bord=bord, uv=np.stack([np.r_[bd, bd], np.r_[np.zeros(n), np.ones(n)]], 1), angle=50)
    for l in B if galon else []:
        p = V[l[:-1]]; p = p[np.r_[True, np.linalg.norm(np.diff(p, axis=0), axis=1) > .002]]
        for _ in range(3): p = (np.roll(p, 1, 0) + 2 * p + np.roll(p, -1, 0)) / 4
        p = p[::max(1, len(p) // 90)]; v, T_ = tuyau(np.r_[p, p[:2]], [galon[0]] * (len(p) + 2), 6, (.3, .2, 1), False); h.piece(nom + '_galon', v, T_, galon[1], mat=galon[2], tri=9999, bord=.4)
    return V, T, N
ax = lambda V: np.abs(V[:, 0])
def col(V): a = ls(-.03, .03, V[:, 2] + .02); return np.sqrt((V[:, 0] / mix(.092, .112, a)) ** 2 + ((V[:, 1] - 1.385) / mix(.070, .150, a)) ** 2) - 1
manche_f = lambda V: .345 - ax(V) + .004 * np.sin(np.arctan2(V[:, 1] - 1.3, V[:, 2] + .022) * 9)
fch = lambda V: np.minimum(np.minimum(col(V) * .10, manche_f(V)), V[:, 1] - .93)
bou = lambda V: ls(.13, .20, ax(V)) * ls(.350, .30, ax(V))
def plis_ch(V, N): a = np.arctan2(V[:, 1] - 1.3, V[:, 2] + .022); return N * ((.0045 * np.sin(a * 13 + ax(V) * 20) * ls(.15, .22, ax(V)) + .0025 * np.sin(np.arctan2(V[:, 0], V[:, 2]) * 24) * ls(1.12, 1.24, V[:, 1]) * ls(.20, .12, ax(V))))[:, None]
coque('chemise', fch, lambda V: .005 + .024 * bou(V), LIN, 2, .003, plis=plis_ch, galon=(.0042, 'e6d8b6', 'tissu'), tri=9000)
def fco(V): x = ax(V); top = np.where(V[:, 2] > -.01, 1.198 + .016 * np.cos((x - .062) * 40) - .02 * ls(.03, 0, x), 1.215); br = .017 - np.abs(x - .094 - .01 * ls(1.3, 1.2, V[:, 1])); return np.minimum(np.minimum(np.maximum(top - V[:, 1], br), V[:, 1] - (.925 - .035 * ls(.09, 0, x) * (V[:, 2] > 0))), np.where(V[:, 2] > 0, x - .011 - .045 * (V[:, 1] - .93), 1))
co_V, co_T, co_N = coque('corset', fco, lambda V: .0125 + .002 * ls(1.05, 1.0, V[:, 1]), VERT, 5, .006, 'cuir', galon=(.0040, 'a9713a', 'cuir'), tri=8000)
# laçage
dv = co_V[(co_V[:, 2] > .02)]; L = []
def devant(x, y): d = np.hypot(dv[:, 0] - x, dv[:, 1] - y); i = np.argsort(d)[:4]; return A(x, y, dv[i, 2].mean() + .003)
ys = np.linspace(.945, 1.165, 7)
for a, b in zip(ys, ys[1:]):
    for s_ in (1, -1): p, q = devant(s_ * (.019 + .045 * (a - .93)), a), devant(-s_ * (.019 + .045 * (b - .93)), b); L.append(tuyau([p - A(0, 0, .004), mix(p, q, .25), mix(p, q, .5) + A(0, 0, .003 + .002 * s_), mix(p, q, .75), q - A(0, 0, .004)], [.0026] * 5, 6, (1, 0, 0)))
v, T = assemble(L); h.piece('lacet', v, T, 'd9c08a', mat='tissu', tri=9999)
# bandes de lin sur les avant-bras
coque('bandes', lambda V: np.minimum(ax(V) - .452, .598 - ax(V)), lambda V: .0045 + .0030 * np.abs(((ax(V) * 62 + np.arctan2(V[:, 1] - 1.3, V[:, 2] + .024) / 6.283) % 1) - .15), 'b39a6e', 1, .003, bord=.7, tri=5000)
# ---------- jupes ----------
NJ = 120
def os_jupe(V): W = np.zeros((len(V), len(rig.noms))); q = .74 * ls(.93, .62, V[:, 1]); l = ls(-.12, .12, V[:, 0]); W[:, rig.ix['pelvis']] = 1 - q; W[:, rig.ix['thigh_l']] = q * l; W[:, rig.ix['thigh_r']] = q * (1 - l); return W
def jupe(a, u, bas, e, pl, k):   # a : angle depuis l'avant, u : 0 taille .. 1 ourlet
    y = .968 - (.968 - bas) * u; s = min(1, u * 2.6); rx = mix(.142, .196, s ** .7) + .085 * max(0, u - .3) + e; rz = mix(.094, .128, s ** .7) + .075 * max(0, u - .3) + e; f = pl * u ** .8 * (math.sin(a * k) + .35 * math.sin(a * (k * .5 + 1) + 1)); return A(math.sin(a) * (rx + f), y, -.016 - .010 * s + math.cos(a) * (rz + f))
v, T = grille(NJ, 11, lambda i, j: jupe(2 * math.pi * i / NJ, j / 10, .455 + .008 * math.sin(i * .9) + .006 * math.sin(i * 2.3), 0, .013, 15)); uvj = np.stack([np.tile(np.arange(NJ) / NJ, 11), np.repeat(np.arange(11) / 10, NJ)], 1); v2, T2 = epaissir(v, T[:, ::-1], .004); h.piece('jupon', v2, T2, 'd9c08c', os=os_jupe, tri=9999, mat='tissu', uv=np.r_[uvj, uvj], bord=.5)
ouv = .50; NS = 110
def surj(i, j): u = j / 10; a = mix(ouv * (.25 + .95 * u), 2 * math.pi - ouv * (.25 + .95 * u), i / (NS - 1)); dent = .030 * abs(math.sin(a * 5.5)) + .012 * math.sin(a * 13); return jupe(a, u, .565 - .03 * math.cos(a) + dent, .012, .016, 11)
v, T = grille(NS, 11, surj, False); uvs = np.stack([np.tile(np.arange(NS) / (NS - 1), 11), np.repeat(np.arange(11) / 10, NS)], 1); v2, T2 = epaissir(v, T[:, ::-1], .005); h.piece('jupe', v2, T2, OCRE, os=os_jupe, tri=9999, mat='tissu', uv=np.r_[uvs, uvs], bord=.6)
v, T = tuyau([v[j * NS] for j in range(11)] + [v[10 * NS + i] for i in range(1, NS)] + [v[j * NS + NS - 1] for j in range(9, -1, -1)], [(.0052, .0052)] * (NS + 20), 6, (1, 0, .3)); h.piece('ourlet', v, T, 'dcc89c', os=os_jupe, tri=9999, mat='tissu', bord=.5)
# ---------- écharpe nouée à la taille, bourse ----------
W_T = {'pelvis': .65, 'spine_01': .35}; L = []
for k in range(3): L.append(tuyau([A(math.sin(a) * (.150 + .007 * math.sin(a * 3 + k * 2.1)), .962 + .017 * math.cos(a * 2.5 + k * 2.1) + .012 * math.sin(a - .4), -.012 + math.cos(a) * (.106 + .007 * math.sin(a * 3 + k * 2.1))) for a in np.linspace(0, 2 * math.pi, 49)], [(.0165, .010)] * 49, 8, bouts=False))
v, T = assemble(L); h.piece('echarpe', v, T, PRUNE, os=W_T, tri=9999, mat='tissu')
h.champ('noeud_e', lambda P: un(un(ell(P, (.108, .962, .078), (.026, .024, .018)), ell(P, (.133, .972, .066), (.026, .017, .014)), .008), ell(P, (.086, .948, .088), (.022, .016, .013)), .008) + .0015 * np.sin(P[:, 0] * 300 + P[:, 1] * 200), (.04, .91, .03), (.18, 1.01, .12), .003, PRUNE, os=W_T, tri=900, mat='tissu')
for k, (x, l, z) in enumerate(((.100, .26, .098), (.128, .20, .088))): v, T = grille(7, 12, lambda i, j: A(x + (i - 3) * (.0062 + .0040 * j / 11) + .012 * math.sin(j * .5 + k), .955 - l * j / 11 - .012 * (i % 2) * (j == 11), z + .055 * (j / 11) ** .8 + .006 * math.cos(i * 2.1) + .008 * k), False); h.piece('pan', *epaissir(v, T, .003), PRUNE, os=lambda V: os_jupe(V), tri=9999, mat='tissu', bord=.6)
h.champ('bourse', lambda P: un(ell(P, (-.176, .885, .030), (.030, .040, .034)), cap(P, (-.168, .925, .030), .013, (-.166, .940, .030), .018), .010) + .0016 * np.sin(np.arctan2(P[:, 0] + .17, P[:, 2] - .03) * 9) * ls(.88, .93, P[:, 1]), (-.23, .83, -.02), (-.12, .97, .09), .0035, CUIR, os='pelvis', tri=900, mat='cuir', bord=.6)
# ---------- bottes à revers de fourrure ----------
def pied(P): d = un(cap(P, (.099, .048, -.074), .040, (.100, .044, .030), .040), ell(P, (.103, .040, .078), (.045, .041, .056)), .03); return un(d, cap(P, (.099, .07, -.062), .041, (.099, .18, -.056), .044), .03)
def bot(P): return np.maximum(np.maximum(un(pied(P), fil(P, [(.099, .15, -.056), (.104, .24, -.060), (.106, .315, -.062)], [.046, .056, .062], .02), .02) + .0028 * np.sin(P[:, 1] * 150 + P[:, 0] * 40) * ls(.10, .16, P[:, 1]) * ls(.24, .18, P[:, 1]), P[:, 1] - .325), .010 - P[:, 1])
h.champ('botte', bot, (.02, .0, -.15), (.19, .34, .14), .0042, CUIR, tri=2600, miroir=True, mat='cuir', bord=.6)
h.champ('semelle', lambda P: np.maximum(pied(P) - .006, np.abs(P[:, 1] - .012) - .012), (.03, -.01, -.14), (.17, .03, .14), .0045, '2e1d14', tri=400, miroir=True, bord=.3, mat='cuir')
NR = 44; prof = [(-.030, .000), (-.034, .010), (-.022, .0185), (.0, .022), (.022, .0195), (.036, .012), (.038, .002), (.028, -.004)]
v, T = grille(NR, 8, lambda i, j: (lambda a, r_: A(.106 + math.sin(a) * r_, .318 + prof[j][0] * (1 + .22 * math.sin(i * 2.7) * (j < 3)) + .006 * math.sin(a * 2), -.062 + math.cos(a) * r_))(2 * math.pi * i / NR, .060 + prof[j][1] * (1 + .25 * math.sin(i * 1.9 + j)))); h.piece('revers', v, T, POIL, os='calf_l', tri=9999, miroir=True, mat='fourrure', bord=.5)
L = []
for k, y in enumerate((.115, .165, .215)):
    r_ = .0500 + .0050 * k; L.append(tuyau([A(.099 + .002 * k + math.sin(a) * r_, y + .020 * math.cos(a + k * math.pi), -.058 + math.cos(a) * r_) for a in np.linspace(0, 2 * math.pi, 29)], [(.0085, .0035)] * 29, 6, bouts=False))
v, T = assemble(L); h.piece('sangles', v, T, CUIRF, os=lambda V: rig.poids(V), tri=9999, miroir=True, mat='cuir', bord=.7)
# ---------- pendentif ----------
nk = [i for i in range(13380) if 1.24 < P0[i, 1] < 1.42 and ax(P0[[i]])[0] < .12]; kn = cKDTree(P0[nk]); BVN = BVHTree.FromPolygons(P0.tolist(), Q0)
def colle(p, e): c, n, _, _ = BVN.find_nearest(Vector(p)); return np.array(c) + np.array(n) * e
ch_ = [colle(A(math.sin(a) * .072, 1.352 - .075 * (.5 + .5 * math.cos(a)) ** 1.6, .0 + math.cos(a) * .075), .004) for a in np.linspace(0, 2 * math.pi, 41)]; v, T = tuyau(ch_, [.0022] * 41, 6, bouts=False); h.piece('cordon', v, T, CUIRF, tri=9999, mat='cuir'); pe = ch_[0]
v, T = tuyau([pe + A(0, -.014, z) for z in (-.002, .001, .004, .0065)], [.011, .014, .012, .004], 14, (0, 1, 0)); h.piece('pendentif', v, T, LAIT, os='spine_03', tri=9999, mat='metal', bord=.4)
# ---------- détails peints ----------
def tx_peau(x, c, H, phase):
    bas = ls(.878, .872, x.P[:, 1]) * (np.abs(x.P[:, 0]) < .22)
    if phase: return couture(x, c, H, np.where(bas > .5, x.P[:, 0] - .1, 1) + (x.N[:, 2] > 0) * 1, x.P[:, 1])
    return mix(c, srgb('54392a') * (.8 + .4 * vn(x.P, 30))[:, None], bas[:, None]), H, [(bas, 'tissu')]
def tx_jupon(x, c, H, phase):
    if phase: return couture(x, c, H, (x.uv[:, 1] - .955) * .5, x.uv[:, 0] * 1.4)
    b = ls(.42, .50, np.abs((x.uv[:, 0] * 30) % 1 - .5) + .06 * (vn(x.P, 50) - .5)); return mix(srgb('8d3038'), c, b[:, None]), H
def tx_jupe(x, c, H, phase):
    p = ls(.0, .02, .16 - np.hypot((x.uv[:, 0] - .30) * 4.2, x.uv[:, 1] - .62) + .02 * np.sin(np.arctan2(x.uv[:, 1] - .62, (x.uv[:, 0] - .30) * 4.2) * 5))
    if phase: d = (.16 - np.hypot((x.uv[:, 0] - .30) * 4.2, x.uv[:, 1] - .62) + .02 * np.sin(np.arctan2(x.uv[:, 1] - .62, (x.uv[:, 0] - .30) * 4.2) * 5)) * .28; c, H = couture(x, c, H, d - .004, np.arctan2(x.uv[:, 1] - .62, (x.uv[:, 0] - .30) * 4.2) * .05, .010); return couture(x, c, H, (x.uv[:, 1] - .93) * .4, x.uv[:, 0] * 1.5)
    c = mix(c, c * A(.62, .52, .50), ls(.55, 1.0, x.uv[:, 1] + .3 * (vn(x.P, 22) - .5))[:, None]); return mix(c, srgb('8a7a3a'), p[:, None]), H
def tx_corset(x, c, H, phase):
    a = np.abs(x.P[:, 0]); pan = ls(.004, -.004, a - .060 - .14 * np.abs(x.P[:, 1] - 1.05)) * (x.P[:, 2] > 0) * (x.P[:, 1] < 1.215)
    if phase:
        c, H = couture(x, c, H, np.where((x.P[:, 2] > 0) & (x.P[:, 1] < 1.2), a - .060 - .14 * np.abs(x.P[:, 1] - 1.05), 1), x.P[:, 1]); g = 1 - np.minimum(np.abs(((x.P[:, 0] + x.P[:, 1]) * 26) % 1 - .5), np.abs(((x.P[:, 0] - x.P[:, 1]) * 26) % 1 - .5)) * 2; k = ls(.80, .97, 1 - (1 - g)) * pan; c = c * (1 - .55 * k + .22 * pan * (1 - g) * 1.4)[:, None]; H = H - .003 * k; return couture(x, c, H, x.uv[:, 0] - .011, x.P[:, 1] + x.P[:, 0])
    return mix(c, srgb('7b4327'), pan[:, None]), H
def tx_chemise(x, c, H, phase): return couture(x, c, H, x.uv[:, 0] - .012, x.P[:, 0] + x.P[:, 1] + x.P[:, 2], .009, '9a4a35') if phase else (c * (1 - .22 * ls(.02, .0, x.uv[:, 0]))[:, None], H)
def tx_bandes(x, c, H, phase):
    f = (np.abs(x.P[:, 0]) * 62 + np.arctan2(x.P[:, 1] - 1.3, x.P[:, 2] + .024) / 6.283) % 1; return (c * (.45 + .62 * ls(0, .16, f) * ls(1.02, .72, f))[:, None], H + .002 * f) if phase else (c, H)
def tx_botte(x, c, H, ph):
    y = x.P[:, 1]; a = np.arctan2(x.P[:, 0] - .10, x.P[:, 2] + .058)
    if ph: c, H = couture(x, c, H, x.P[:, 2] - .052 - .02 * np.cos((x.P[:, 0] - .1) * 40) + (y > .11) * 1, x.P[:, 0] + y, .008); c, H = couture(x, c, H, np.where(y > .10, np.abs(a) - 1.35, 1) * .055, y); return couture(x, c, H, np.where(y < .06, y - .029, 1), a * .06, .009)
    return mix(c * mix(1, .66, ls(.075, .02, y))[:, None], c * A(.50, .42, .40), (ls(.048, .056, x.P[:, 2] - .02 * np.cos((x.P[:, 0] - .1) * 40)) * (y < .1))[:, None]), H
def tx_racine(x, c, H, ph):   # à la racine, l'ombre de la peau toute proche noircissait les mèches
    c = np.maximum(c, srgb('5c3423') * (.62 + .20 * ((x.id * .618) % 1))[:, None]) if ph else c
    return (mix(c, srgb('5c3423') * (1.05 + .35 * ((x.id * .618) % 1))[:, None] * (.8 + .4 * vn(np.stack([x.uv[:, 0] * 12, x.uv[:, 1], x.id * .37], 1)))[:, None], (.9 * ls(.30, .04, x.uv[:, 1]))[:, None]), H) if ph else (c, H)
TEX = dict(cheveux=tx_racine, sourcils=tx_sourcil('5a3420'), botte=tx_botte, peau=tx_peau, jupon=tx_jupon, jupe=tx_jupe, corset=tx_corset, chemise=tx_chemise, bandes=tx_bandes)
if __name__ == '__main__': fabrique_peinte(h, Chaine(rig, heros_ech(True)), f'{D}/villageoise.glb', Repos().noeuds(), dens=dict(peau=1.35, oeil=2.2, cils=.5, cheveux=.9, sourcils=1.5), tex=TEX)
