"""La villageoise du style héroïque. python villageoise.py <UAL1.glb> <dossier de sortie> <anny/data>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heroique import *
from pieces import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree
CORPS = 'corps' in sys.argv   # seulement le corps habillé, sans la tête (base.py fait les têtes, les coiffures et les barbes)
rig0 = Rig(sys.argv[1]); D = sys.argv[2]; h = Perso(rig0); t = Tete(sys.argv[3], 'f1', True); K = .102; h.ech_m = K; co = Corps(t, rig0, K); rig = h.rig = co.rig; O = rig.pos
PEAU, CHEV, LIN, VERT, OCRE, PRUNE, CUIR, CUIRF, LAIT, POIL = 'd49c7c', '7d4626', 'd8c7a2', '4a6238', 'b06a26', '74293a', '7a4a28', '4c2f1f', 'c39a4a', 'cdb48a'
DOI = {f'{d}_0{k}': rot('z', -a * (1 + .18 * i)) for i, d in enumerate(DOIGTS_) for k, a in ((1, 14), (2, 24), (3, 16))}
class Repos:   # main détendue
    M = {**DOI, 'thumb_01': np.eye(3), 'thumb_02': rot('z', -8), 'thumb_03': rot('z', -12)}; rig = rig
    from prise import Prise; noeuds = Prise.noeuds
# ---------- peau : tête entière, bras, haut du buste et jambes ; ce que les habits cachent est retiré ----------
W2 = co.poids0(t.P); X = co.met(t.P, W2); C = t.peau(PEAU, CHEV, 0)
cache = lambda V: np.minimum(np.maximum(1.17 - V[:, 1], -9), .215 - np.abs(V[:, 0])) * (V[:, 1] > .72) + np.where(V[:, 1] < .22, .1, 0)
ok = (cache(X)[t.T] <= .004).all(1) & (t.masq['inside-mouth'][t.T].min(1) < .6); ok = ok & ~((X[t.T][:, :, 1].min(1) > 1.1) & (np.abs(X[t.T][:, :, 0]).min(1) < .24)) if CORPS else ok; T = t.T[ok]; u, inv = np.unique(T, return_inverse=True); T = inv.reshape(-1, 3); X, C, W2 = X[u], C[u], W2[u]; tete = X[:, 1] > 1.40
ob = bpy.data.objects.new('p', bmesh_(X, T)); bpy.context.scene.collection.objects.link(ob); vg = ob.vertex_groups.new(name='g'); vg.add(np.nonzero(~tete)[0].tolist(), 1, 'REPLACE'); md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = (tete[T].all(1).sum() * 1.0 + (~tete[T].all(1)).sum() * .26) / len(T); md.vertex_group = 'g'
me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); bpy.data.objects.remove(ob); near = cKDTree(X).query(V)[1]; print('peau', len(T), 'triangles')
h.piece('peau', V, T, 'ffffff', os=lambda V_: W2[near], mat='peau', tri=10 ** 9, bord=0, angle=180, peint=lambda V_, b: C[near], normales=V, morph={n: d[u][near] for n, d in t.dP.items()})
MODELE[0] = .55
if not CORPS: visage_objets(h, t, '4f8a5a', C2=PEAU); sourcils_fins(t, h, '6a3c20', .021, 54)
# ---------- cheveux longs détachés : raie de côté, mèches ondulées dans le dos et devant les épaules ----------
Q0 = [[a[0] for a in f] for f in t.G['body']]; inv_ = lambda w: (np.asarray(w) - t.monde(A(0, 0, 0))) / K; BRUN = '5c3423'
from coiffures import *
if not CORPS: longue(Coiffeur.corps(t, co), h, rig)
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
coque('brassard', lambda V: np.minimum(ax(V) - .476, .574 - ax(V)), lambda V: .0125 + .004 * ls(.52, .476, ax(V)), '6e3f22', 2, .004, 'cuir', galon=(.0036, 'c68a34', 'metal'), bord=.5, tri=7000)
from ornements import spalliere, plaque, gemme, grave, motif, OR
ba = P0[(ax(P0) > .20) & (ax(P0) < .27) & (P0[:, 1] > 1.1)]; SP = spalliere(h, float((ba[:, 1].max() + ba[:, 1].min()) / 2), float((ba[:, 2].max() + ba[:, 2].min()) / 2), .118, float((ba[:, 1].max() - ba[:, 1].min()) / 2) + .034)
# ---------- jupes ----------
NJ = 120
def os_jupe(V): W = np.zeros((len(V), len(rig.noms))); q = mix(.72, .97, ls(-.04, .06, V[:, 2])) * ls(.95, .76, V[:, 1]); l = ls(-.10, .10, V[:, 0]); W[:, rig.ix['pelvis']] = 1 - q; W[:, rig.ix['thigh_l']] = q * l; W[:, rig.ix['thigh_r']] = q * (1 - l); return W
def jupe(a, u, bas, e, pl, k):   # a : angle depuis l'avant, u : 0 taille .. 1 ourlet
    y = .968 - (.968 - bas) * u; s = min(1, u * 2.6); rx = mix(.142, .196, s ** .7) + .085 * max(0, u - .3) + e; rz = mix(.094, .128, s ** .7) + .075 * max(0, u - .3) + e; f = pl * u ** .8 * (math.sin(a * k) + .35 * math.sin(a * (k * .5 + 1) + 1)); return A(math.sin(a) * (rx + f), y, -.016 - .010 * s + math.cos(a) * (rz + f))
v, T = grille(NJ, 11, lambda i, j: jupe(2 * math.pi * i / NJ, j / 10, .455 + .008 * math.sin(i * .9) + .006 * math.sin(i * 2.3), 0, .013, 15)); uvj = np.stack([np.tile(np.arange(NJ) / NJ, 11), np.repeat(np.arange(11) / 10, NJ)], 1); v2, T2 = epaissir(v, T[:, ::-1], .004); h.piece('jupon', v2, T2, 'd9c08c', os=os_jupe, tri=9999, mat='tissu', uv=np.r_[uvj, uvj], bord=.5)
ouv = .50; NS = 110
def surj(i, j): u = j / 10; a = mix(ouv * (.25 + .95 * u), 2 * math.pi - ouv * (.25 + .95 * u), i / (NS - 1)); dent = .030 * abs(math.sin(a * 5.5)) + .012 * math.sin(a * 13); return jupe(a, u, .565 - .03 * math.cos(a) + dent, .012, .016, 11)
v, T = grille(NS, 11, surj, False); uvs = np.stack([np.tile(np.arange(NS) / (NS - 1), 11), np.repeat(np.arange(11) / 10, NS)], 1); v2, T2 = epaissir(v, T[:, ::-1], .005); h.piece('jupe', v2, T2, OCRE, os=os_jupe, tri=9999, mat='tissu', uv=np.r_[uvs, uvs], bord=.6)
v, T = tuyau([v[j * NS] for j in range(11)] + [v[10 * NS + i] for i in range(1, NS)] + [v[j * NS + NS - 1] for j in range(9, -1, -1)], [(.0052, .0052)] * (NS + 20), 6, (1, 0, .3)); h.piece('ourlet', v, T, 'dcc89c', os=os_jupe, tri=9999, mat='tissu', bord=.5)
# ---------- écharpe nouée à la taille, bourse ----------
W_T = {'pelvis': .65, 'spine_01': .35}; L = []
def ceint(i, j): a = 2 * math.pi * i / 72; t = j / 11; b = .013 * math.sin(math.pi * t) + .0032 * math.sin(t * 17 + 2.2 * math.sin(a * 1.5 + .6)) ; return A(math.sin(a) * (.149 + b), .990 - .058 * t + .010 * math.sin(a - .4), -.012 + math.cos(a) * (.106 + b))
v, T = grille(72, 12, ceint); v, T = epaissir(v, T[:, ::-1], .006); gemme(h, ceint(0, 5.5) + A(0, 0, .004), (0, 0, 1), .0165, W_T, False, '2f9a5a')
h.piece('echarpe', v, T, PRUNE, os=W_T, tri=9999, mat='tissu')
h.champ('noeud_e', lambda P: un(un(ell(P, (.108, .962, .078), (.026, .024, .018)), ell(P, (.133, .972, .066), (.026, .017, .014)), .008), ell(P, (.086, .948, .088), (.022, .016, .013)), .008) + .0015 * np.sin(P[:, 0] * 300 + P[:, 1] * 200), (.04, .91, .03), (.18, 1.01, .12), .003, PRUNE, os=W_T, tri=900, mat='tissu')
for k, (x, l, z) in enumerate(((.100, .26, .098), (.128, .20, .088))): v, T = grille(7, 12, lambda i, j: A(x + (i - 3) * (.0062 + .0040 * j / 11) + .012 * math.sin(j * .5 + k), .955 - l * j / 11 - .012 * (i % 2) * (j == 11), z + .055 * (j / 11) ** .8 + .006 * math.cos(i * 2.1) + .008 * k), False); h.piece('pan', *epaissir(v, T, .003), PRUNE, os=lambda V: os_jupe(V), tri=9999, mat='tissu', bord=.6)
h.champ('bourse', lambda P: un(ell(P, (-.176, .885, .030), (.030, .040, .034)), cap(P, (-.168, .925, .030), .013, (-.166, .940, .030), .018), .010) + .0016 * np.sin(np.arctan2(P[:, 0] + .17, P[:, 2] - .03) * 9) * ls(.88, .93, P[:, 1]), (-.23, .83, -.02), (-.12, .97, .09), .0035, CUIR, os='pelvis', tri=900, mat='cuir', bord=.6)
# ---------- bottes à revers de fourrure ----------
from bottes import Botte
tige = lambda P: fil(P, [(.099, .070, -.062), (.099, .115, -.060), (.100, .17, -.057), (.104, .24, -.060), (.106, .33, -.062)], [.034, .0345, .042, .0535, .0600], .02)
BO = Botte(.099, -.112, .228, tige, .325, .96, ht=.028, hs=.011); BO.pose(h, rig, '7a4a28', 3600)
NR = 44; prof = [(-.030, .000), (-.034, .010), (-.022, .0185), (.0, .022), (.022, .0195), (.036, .012), (.038, .002), (.028, -.004)]
v, T = grille(NR, 8, lambda i, j: (lambda a, r_: A(.106 + math.sin(a) * r_, .318 + prof[j][0] * (1 + .22 * math.sin(i * 2.7) * (j < 3)) + .006 * math.sin(a * 2), -.062 + math.cos(a) * r_))(2 * math.pi * i / NR, .060 + prof[j][1] * (1 + .25 * math.sin(i * 1.9 + j)))); h.piece('revers', v, T, POIL, os='calf_l', tri=9999, miroir=True, mat='fourrure', bord=.5)
L = []
for k, y in enumerate((.115, .165, .215)):
    r_ = (.0385, .0445, .0530)[k]; L.append(tuyau([A(.099 + .002 * k + math.sin(a) * r_, y + .020 * math.cos(a + k * math.pi), -.058 + math.cos(a) * r_) for a in np.linspace(0, 2 * math.pi, 29)], [(.0085, .0035)] * 29, 6, bouts=False))
v, T = assemble(L); h.piece('sangles', v, T, CUIRF, os=lambda V: rig.poids(V), tri=9999, miroir=True, mat='cuir', bord=.7)
# ---------- pendentif ----------
nk = [i for i in range(13380) if 1.24 < P0[i, 1] < 1.42 and ax(P0[[i]])[0] < .12]; kn = cKDTree(P0[nk]); BVN = BVHTree.FromPolygons(P0.tolist(), Q0)
def colle(p, e): c, n, _, _ = BVN.find_nearest(Vector(p)); return np.array(c) + np.array(n) * e
ch_ = np.array([A(math.sin(a) * .072, 1.352 - .075 * (.5 + .5 * math.cos(a)) ** 1.6, math.cos(a) * .075) for a in np.linspace(0, 2 * math.pi, 81)])
ch_ = np.array([colle(p, .004 + .004 * (p[2] < .03)) for p in ch_])
for _ in range(6):   # tendu sur la peau, sans jamais y entrer
    ch_[:-1] = (np.roll(ch_[:-1], 1, 0) + 2 * ch_[:-1] + np.roll(ch_[:-1], -1, 0)) / 4; ch_[-1] = ch_[0]
    for k in range(81): c, n, _, _ = BVN.find_nearest(Vector(ch_[k])); c, n = np.array(c), np.array(n); ch_[k] += n * max(0, .0035 + .005 * float(ls(.03, -.01, ch_[k][2])) - (ch_[k] - c) @ n)
v, T = tuyau(ch_, [.0022] * 81, 6, bouts=False); h.piece('cordon', v, T, CUIRF, tri=9999, mat='cuir'); pe = ch_[0]
v, T = tuyau([pe + A(0, -.014, z) for z in (-.002, .001, .004, .0065)], [.011, .014, .012, .004], 14, (0, 1, 0)); h.piece('pendentif', v, T, LAIT, os='spine_03', tri=9999, mat='metal', bord=.4)
# ---------- détails peints ----------
def tx_peau(x, c, H, phase):
    bas = ls(.878, .872, x.P[:, 1]) * (np.abs(x.P[:, 0]) < .22)
    if phase: return couture(x, c, H, np.where(bas > .5, x.P[:, 0] - .1, 1) + (x.N[:, 2] > 0) * 1, x.P[:, 1])
    return mix(c, srgb('54392a') * (.8 + .4 * vn(x.P, 30))[:, None], bas[:, None]), H, [(bas, 'cuir')]
def tx_jupon(x, c, H, phase):
    if phase: return couture(x, c, H, (x.uv[:, 1] - .955) * .5, x.uv[:, 0] * 1.4)
    b = ls(.42, .50, np.abs((x.uv[:, 0] * 30) % 1 - .5) + .06 * (vn(x.P, 50) - .5)); return mix(srgb('8d3038'), c, b[:, None]), H
def tx_jupe(x, c, H, phase):
    p = ls(.0, .02, .16 - np.hypot((x.uv[:, 0] - .30) * 4.2, x.uv[:, 1] - .62) + .02 * np.sin(np.arctan2(x.uv[:, 1] - .62, (x.uv[:, 0] - .30) * 4.2) * 5))
    if phase: d = (.16 - np.hypot((x.uv[:, 0] - .30) * 4.2, x.uv[:, 1] - .62) + .02 * np.sin(np.arctan2(x.uv[:, 1] - .62, (x.uv[:, 0] - .30) * 4.2) * 5)) * .28; c, H = couture(x, c, H, d - .004, np.arctan2(x.uv[:, 1] - .62, (x.uv[:, 0] - .30) * 4.2) * .05, .010); return couture(x, c, H, (x.uv[:, 1] - .93) * .4, x.uv[:, 0] * 1.5)
    m = motif((x.uv[:, 0] * 11) % 1 * 2 - 1, 1 - 2 * (x.uv[:, 1] - .66) / .24) * (p < .05); c = mix(c, srgb('e0b45a'), ls(.3, .7, m)[:, None])
    c = mix(c, c * A(.62, .52, .50), ls(.55, 1.0, x.uv[:, 1] + .3 * (vn(x.P, 22) - .5))[:, None]); return mix(c, srgb('8a7a3a'), p[:, None]), H
def tx_corset(x, c, H, phase):
    a = np.abs(x.P[:, 0]); pan = ls(.004, -.004, a - .060 - .14 * np.abs(x.P[:, 1] - 1.05)) * (x.P[:, 2] > 0) * (x.P[:, 1] < 1.215)
    if phase:
        c, H = couture(x, c, H, np.where((x.P[:, 2] > 0) & (x.P[:, 1] < 1.2), a - .060 - .14 * np.abs(x.P[:, 1] - 1.05), 1), x.P[:, 1]); g = 1 - np.minimum(np.abs(((x.P[:, 0] + x.P[:, 1]) * 26) % 1 - .5), np.abs(((x.P[:, 0] - x.P[:, 1]) * 26) % 1 - .5)) * 2; k = ls(.80, .97, 1 - (1 - g)) * pan; c = c * (1 - .55 * k + .22 * pan * (1 - g) * 1.4)[:, None]; H = H - .003 * k; return couture(x, c, H, x.uv[:, 0] - .011, x.P[:, 1] + x.P[:, 0])
    c, H = mix(c, srgb('7b4327'), pan[:, None]), H; return grave(x, c, H, 0, motif(x.P[:, 0] / .095, (x.P[:, 1] - 1.085) / .125) * (x.N[:, 2] < -.1), 'd0a04a')
def tx_brassard(x, c, H, ph): return grave(x, c, H, ph, motif((np.abs(x.P[:, 0]) - .525) / .050, np.arctan2(x.P[:, 2] + .024, x.P[:, 1] - 1.3) / 1.1))
def tx_chemise(x, c, H, phase): return couture(x, c, H, x.uv[:, 0] - .012, x.P[:, 0] + x.P[:, 1] + x.P[:, 2], .009, '9a4a35') if phase else (c * (1 - .22 * ls(.02, .0, x.uv[:, 0]))[:, None], H)
def tx_bandes(x, c, H, phase):
    f = (np.abs(x.P[:, 0]) * 62 + np.arctan2(x.P[:, 1] - 1.3, x.P[:, 2] + .024) / 6.283) % 1; return (c * (.45 + .62 * ls(0, .16, f) * ls(1.02, .72, f))[:, None], H + .002 * f) if phase else (c, H)
TEX = dict(cheveux=tx_racine(BRUN), sourcils=tx_sourcil('5a3420'), botte=BO.peint(), peau=tx_peau, jupon=tx_jupon, jupe=tx_jupe, corset=tx_corset, chemise=tx_chemise, bandes=tx_bandes, brassard=tx_brassard, **SP)
if __name__ == '__main__': fabrique_peinte(h, Chaine(rig, heros_ech(True)), f'{D}/' + ('corps-f' if CORPS else 'villageoise') + '.glb', Repos().noeuds(), BM=.01 if CORPS else .20, dens=dict(brassard=1.4, corset=1.2, peau=1.35, oeil=2.2, cils=.5, cheveux=.9, sourcils=1.5), tex=TEX)
