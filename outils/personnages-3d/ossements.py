"""Le squelette de la maquette. python ossements.py <UAL1.glb> <dossier>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forge import *
from prise import Prise
from pieces import *
rig = Rig(sys.argv[1]); D = sys.argv[2]; h = Perso(rig, .22); O = rig.pos; PR = Prise(rig, manche=.0130, doigt=.0070, pouce=.0080, paume=.010)
OS_, SALE, TROU, TISSU, ROUILLE, FER, CUIR, FEU = 'd8cba6', '8d7a55', '1a1216', '4c3a52', '8a5636', '7d7f82', '4a3324', '7dffd0'
def patine(V, b): t = np.clip(.5 + .8 * bruit(V, 30, 4), 0, 1)[:, None]; return mix(b, srgb(SALE), .40 * t)
sy = lambda P: np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1)
K = dict(peint=patine, bord=.35)
# ---------- crâne ----------
C0 = A(0, 1.685, .022); G = 1.12; loc = lambda P: (P - C0) / G; mon = lambda p: C0 + A(*p) * G
def crane(P):
    q = loc(P); s = sy(q); d = ell(q, (0, .036, -.016), (.074, .080, .093)); d = un(d, ell(q, (0, -.012, .030), (.050, .050, .052)), .025); d = un(d, cap(s, (.014, .022, .080), .0105, (.052, .022, .055), .010), .012)
    d = un(d, fil(s, [(.030, -.024, .068), (.052, -.020, .052), (.070, -.012, .010)], [.0125, .011, .006], .004), .008); d = moins(d, ell(s, (.030, .000, .080), (.0195, .0170, .030), rot('z', -10)), .006)
    d = moins(d, un(ell(s, (.0055, -.034, .085), (.0060, .0095, .02)), ell(q, (0, -.022, .085), (.0055, .012, .02)), .003), .003); d = moins(d, ell(s, (.071, -.030, .030), (.018, .030, .026)), .010)
    d = un(d, ell(q, (0, -.050, .056), (.031, .015, .030)), .010); return np.maximum(d, -.062 - q[:, 1]) * G
h.champ('crane', crane, mon((-.10, -.07, -.12)), mon((.10, .13, .11)), .0028, OS_, os='Head', tri=3200, leger=700, sym=True, mat='os', **K)
h.champ('fond', lambda P: np.minimum(ell(sy(loc(P)), (.030, .000, .058), (.0195, .017, .008)), ell(loc(P), (0, -.030, .066), (.010, .014, .006))) * G, mon((-.06, -.05, .04)), mon((.06, .03, .08)), .003, TROU, os='Head', tri=260, leger=90, bord=0)
for c in (1, -1): h.champ('feu', lambda P, c=c: ell(loc(P), (c * .029, -.001, .073), (.0068, .0068, .005)) * G, mon((c * .029 - .012, -.012, .06)), mon((c * .029 + .012, .012, .085)), .0024, FEU, os='Head', mat='lumiere', tri=70, leger=30, bord=0)
AR = lambda t, y, r: A(math.sin(t) * .030 * r, y, .052 + math.cos(t) * .034 * r - .002)
def dents(y, n, hh, r): return lambda P: np.min([boi(loc(P), AR(t, y, r), (.0037, hh, .0032), .0018, rot('y', math.degrees(t))) for t in np.linspace(-1.15, 1.15, n)], 0) * G
h.champ('dents', dents(-.064, 10, .0065, 1), mon((-.04, -.08, .04)), mon((.04, -.05, .10)), .0019, 'efe5c8', os='Head', tri=900, leger=200, bord=.1, mat='dent')
def machoire(P): q = loc(P); s = sy(q); d = fil(s, [(.056, -.026, .004), (.052, -.072, .012), (.034, -.097, .050), (.0, -.102, .078)], [.007, .0095, .0095, .0105], .008); return un(d, ell(q, (0, -.100, .078), (.018, .012, .010)), .008) * G
h.champ('machoire', machoire, mon((-.08, -.14, -.02)), mon((.08, -.01, .11)), .0032, OS_, os='Head', tri=800, leger=170, sym=True, mat='os', **K)
h.champ('dents_bas', dents(-.0815, 9, .0075, .93), mon((-.04, -.095, .04)), mon((.04, -.07, .10)), .0019, 'e6dab8', os='Head', tri=800, leger=170, bord=.1, mat='dent')
# ---------- colonne, côtes, bassin ----------
Y = [.96, .985, 1.02, 1.055, 1.09, 1.125, 1.16, 1.195, 1.23, 1.265, 1.30, 1.335, 1.37, 1.405, 1.44, 1.47, 1.50, 1.53, 1.56, 1.588]; zc = lambda y: float(np.interp(y, [.95, 1.08, 1.30, 1.45, 1.60], [-.045, -.020, -.070, -.055, -.012]))
def colonne(P):
    d = np.full(len(P), 9.)
    for y in Y: r = float(np.interp(y, [.95, 1.2, 1.45, 1.6], [.026, .022, .019, .015])); z = zc(y); d = un(d, np.maximum(np.hypot(P[:, 0], P[:, 2] - z) - r, np.abs(P[:, 1] - y) - .0105) - .003, .004); d = un(d, cap(P, (0, y, z - r), .007, (0, y - .012, z - r - .022), .005), .005)
    return un(d, fil(P, [(0, y, zc(y)) for y in Y], [.012] * len(Y)), .004)
h.champ('colonne', colonne, (-.05, .92, -.14), (.05, 1.62, .03), .0045, OS_, tri=2000, leger=520, mat='os', **K)
COTES = []
for k in range(9):
    y = 1.445 - .036 * k; w = [.070, .100, .120, .131, .137, .139, .137, .131, .120][k]; z0 = zc(y); a1 = 2.75 if k < 7 else [2.0, 1.55][k - 7]; av = [.055, .068, .076, .080, .082, .082, .078, .07, .06][k]; L = []
    for a in np.linspace(.12, a1, 10): L.append((math.sin(a) * w, y + .014 - .075 * (a / 2.75) ** 1.1 * (1 + .04 * k) + (.03 if k > 4 else .012) * max(0, a - 2.1), z0 + .012 - math.cos(a) * mix(.05, av + .055, min(1, a / 2)) + .0))
    if k < 7: L.append((.012, L[-1][1] + .012, L[-1][2] + .004))
    COTES.append(L)
def cage(P):
    s = sy(P); d = np.full(len(P), 9.)
    for L in COTES: d = un(d, fil(s, L, [.0075] * len(L)), .003)
    f = COTES[0][-1], COTES[6][-1]; return un(d, fil(P * [1, 1, 1], [(0, f[0][1] + .012, f[0][2]), (0, mix(f[0][1], f[1][1], .5), mix(f[0][2], f[1][2], .5) + .004), (0, f[1][1] - .03, f[1][2])], [.015, .012, .006]), .005)
h.champ('cage', cage, (-.16, 1.03, -.17), (.16, 1.50, .12), .0046, OS_, tri=4400, leger=1900, mat='os', **K)
def bassin(P):
    s = sy(P); d = ell(s, (.085, .985, -.030), (.062, .058, .020), rot('y', 38) @ rot('z', -18)); d = moins(d, ell(s, (.075, 1.0, .012), (.05, .045, .022), rot('y', 38)), .008); d = un(d, cap(s, (.088, .93, -.005), .026, (.05, .90, .02), .013), .012); d = un(d, cap(s, (.05, .90, .02), .012, (0, .895, .035), .011), .008); d = un(d, cap(s, (.08, .92, -.02), .014, (.045, .86, -.015), .012), .01)
    return un(d, fil(P, [(0, 1.0, -.055), (0, .94, -.075), (0, .88, -.06)], [.034, .022, .008]), .02)
h.champ('bassin', bassin, (-.17, .83, -.13), (.17, 1.07, .07), .005, OS_, os='pelvis', tri=1300, leger=300, sym=True, mat='os', **K)
h.champ('omoplate', lambda P: un(np.maximum(ell(P, (.095, 1.37, -.115), (.045, .075, .012), rot('y', 20)), P[:, 1] - 1.44), fil(P, [(.05, 1.42, -.13), (.12, 1.445, -.12), (.178, 1.468, -.075)], [.008, .010, .012]), .008), (.02, 1.27, -.16), (.21, 1.50, -.04), .0045, OS_, os={'spine_03': .6, 'clavicle_l': .4}, tri=520, leger=120, miroir=True, mat='os', **K)
h.champ('clavicule', lambda P: fil(P, [(.015, 1.448, .052), (.07, 1.468, .040), (.13, 1.472, -.02), (.18, 1.466, -.062)], [.012, .0085, .0085, .012], .004), (-.01, 1.42, -.09), (.21, 1.50, .08), .004, OS_, os='clavicle_l', tri=300, leger=80, miroir=True, mat='os', **K)
# ---------- membres ----------
def os_long(a, b, r, ra, rb, ec=(0, 1, 0)):
    a, b, e = A(*a), A(*b), A(*ec)
    return lambda P: un(un(cap(P, a, r, b, r * .92), un(cap(P, a + e * ra * .5, ra, a - e * ra * .5, ra), cap(P, b + e * rb * .55, rb, b - e * rb * .55, rb)), .022), cap(P, (a + b) / 2 - (b - a) * .3, r * 1.12, (a + b) / 2, r * .9), .01)
def membre(nom, f, a, b, m, os, tri): a, b = np.minimum(a, b) - m, np.maximum(a, b) + m; h.champ(nom, f, a, b, .0046, OS_, os=os, tri=tri, leger=tri * .28, miroir=True, mat='os', **K)
U, C, Hn = O['upperarm_l'], O['lowerarm_l'], O['hand_l']; membre('humerus', os_long(U, C - A(.012, 0, 0), .0115, .021, .017, (0, 0, 1)), U, C, .05, 'upperarm_l', 460)
membre('avantbras', lambda P: np.minimum(os_long(C + A(.008, 0, .012), Hn + A(-.012, 0, .013), .0080, .0125, .0125)(P), os_long(C + A(0, 0, -.013), Hn + A(-.012, 0, -.013), .0078, .0145, .0085)(P)), C, Hn, .04, 'lowerarm_l', 700)
def main(P):
    d = ell(P, (.752, 1.441, -.066), (.022, .011, .028))
    for n in ('index', 'middle', 'ring', 'pinky'):
        L = [O[f'{n}_0{k}_l'] for k in (1, 2, 3)] + [O[f'{n}_04_leaf_l']]; pts = [(.755, 1.441, -.066 + (L[0][2] + .066) * .5)] + L
        for i in range(4): a, b = A(*pts[i]), A(*pts[i + 1]); v = (b - a) * .10; d = un(d, un(cap(P, a + v, .0052, b - v, .0048), un(cap(P, a + v, .0076, a + 2 * v, .0055), cap(P, b - v, .0072, b - 2 * v, .005), .002), .003), .0015)
    L = [O[f'thumb_0{k}_l'] for k in (1, 2, 3)] + [O['thumb_04_leaf_l']]
    for i in range(3): a, b = L[i], L[i + 1]; v = (b - a) * .1; d = un(d, un(cap(P, a + v, .0062, b - v, .0056), cap(P, a + v, .0088, a + 2 * v, .006), .003), .002)
    return d
h.champ('main', main, (.715, 1.34, -.14), (.99, 1.47, .05), .0030, OS_, os=lambda V: rig.poids(V, None, .006), tri=1900, leger=480, miroir=True, mat='os', **K)
T, N, F = O['thigh_l'], O['calf_l'], O['foot_l']; membre('femur', lambda P: un(os_long(T + A(.028, -.02, 0), N + A(0, .022, 0), .0145, .021, .024, (1, 0, 0))(P), cap(P, T, .024, T + A(.03, -.02, 0), .016), .012), T, N, .06, 'thigh_l', 560)
membre('tibia', lambda P: np.minimum(os_long(N + A(-.004, -.022, .006), F + A(-.006, .018, .004), .0130, .022, .0165, (1, 0, 0))(P), os_long(N + A(.030, -.045, -.012), F + A(.024, .005, -.004), .0065, .010, .011)(P)), N, F, .05, 'calf_l', 760)
h.champ('rotule', lambda P: ell(P, (.089, .545, .036), (.020, .024, .012)), (.05, .50, .01), (.13, .59, .06), .004, OS_, os={'thigh_l': .5, 'calf_l': .5}, tri=120, leger=40, miroir=True, mat='os', **K)
def pied(P):
    d = un(ell(P, (.089, .072, -.018), (.024, .024, .034)), cap(P, (.089, .050, -.045), .024, (.089, .034, -.068), .021), .015); d = un(d, ell(P, (.089, .058, .030), (.030, .018, .034)), .012)
    for k, x in enumerate((-.026, -.012, .001, .013, .025)):
        a = A(.089 + x * .8, .050, .045); b = A(.089 + x * 1.25, .020, .115 - .004 * k); c = A(.089 + x * 1.35, .012, .165 - .009 * k); r = .0095 if k == 0 else .0068; d = un(d, fil(P, [a, b, c], [r * .9, r * 1.15, r * .95]), .002)
    return np.maximum(d, -P[:, 1] + .001)
h.champ('pied', pied, (.03, -.005, -.10), (.15, .11, .19), .0042, OS_, tri=1100, leger=280, miroir=True, mat='os', **K)
# ---------- guenilles et fer ----------
R0 = np.random.RandomState(8); trou = R0.rand(60)
def os_pagne(V):
    W = np.zeros((len(V), len(rig.noms))); t = .55 * ls(.96, .70, V[:, 1]); l = ls(-.10, .10, V[:, 0]); W[:, rig.ix['pelvis']] = 1 - t; W[:, rig.ix['thigh_l']] = t * l; W[:, rig.ix['thigh_r']] = t * (1 - l); return W
for sg, n in ((1, 'pagne'), (-1, 'pagne_dos')):
    def f(i, j, sg=sg): u = i / 14 * 2 - 1; t = j / 9; b = .30 + .10 * trou[i + (20 if sg < 0 else 0)] + .05 * (i % 2); w = .115 + .03 * t; return (u * w, .975 - b * t, sg * (.105 * math.sqrt(1 - .45 * u * u) + .035 * t + .010 * math.sin(u * 9 + 1) * t) - (.02 if sg > 0 else .035))
    v, t = grille(15, 10, f, False); h.piece(n, *epaissir(v, t if sg < 0 else t[:, ::-1], .006), TISSU, os=os_pagne, tri=999, leger=170, mat='tissu', peint=lambda V, b: mix(b, srgb('1f1a26'), .55 * ls(.80, .62, V[:, 1:2])))
v, t = grille(32, 4, lambda i, j: (math.sin(2 * math.pi * i / 32) * (.150 + .004 * (0 < j < 3)), [.948, .950, .985, .987][j] + .006 * math.sin(2 * math.pi * i / 32), -.025 + math.cos(2 * math.pi * i / 32) * (.105 + .004 * (0 < j < 3)))); h.piece('ceinture', *epaissir(v, t[:, ::-1], .012), CUIR, os='pelvis', tri=999, leger=150, mat='cuir')
h.champ('boucle', lambda P: moins(boi(P, (0, .968, .086), (.026, .024, .006), .005), boi(P, (0, .968, .086), (.014, .012, .03), .003)), (-.04, .93, .07), (.04, 1.0, .10), .003, FER, os='pelvis', tri=240, leger=80, mat='metal', bord=.4)
def rouille(V, b): return mix(b, srgb(ROUILLE), ls(-.1, .5, bruit(V, 26, 9))[:, None] * .85)
FERK = dict(peint=rouille, bord=.5, mat='metal')
def casque(P):   # chapel de fer cabossé, une corne cassée
    q = loc(P) @ rot('x', 6); d = ell(q, (0, .040, -.014), (.086, .092, .106)); dd = np.maximum(d, -ell(q, (0, .040, -.014), (.079, .085, .099))); dd = np.maximum(dd, .038 - q[:, 1] + .010 * np.cos(np.arctan2(q[:, 0], q[:, 2]) * 2)); dd = moins(dd, ell(q, (.050, .11, .05), (.03, .022, .03)), .02)
    b = np.maximum(np.maximum(ell(q, (0, .040, -.014), (.0905, .0965, .1105)), -ell(q, (0, .04, -.014), (.080, .086, .100))), np.abs(q[:, 1] - .043 + .010 * np.cos(np.arctan2(q[:, 0], q[:, 2]) * 2)) - .008); n = np.maximum(fil(q, [(0, .055, .093), (0, .020, .100), (0, -.010, .108)], [.008, .0075, .010]), np.abs(q[:, 0]) - .009)
    c = np.maximum(np.maximum(np.abs(q[:, 0]) - .006, ell(q, (0, .04, -.014), (.094, .100, .114))), .045 - q[:, 1]); return np.minimum(np.minimum(dd, un(b, n, .004)), np.maximum(c, -ell(q, (0, .04, -.014), (.08, .086, .1)))) * G
h.champ('casque', casque, mon((-.11, -.04, -.14)), mon((.11, .16, .13)), .0021, FER, os='Head', tri=5200, leger=480, **FERK)
c = (.180, 1.440, -.066)
for r, v0, w in ((.090, 0, {'upperarm_l': .5, 'clavicle_l': .5}),): v, t = dome(c, (r, r, r), -4, 184, 84, 17, 7, rot('z', 22), v0); h.piece('epaule', *epaissir(v, t, .006), FER, os=w, tri=999, leger=90, **FERK)
for a in (-50, 0, 50): m = rot('x', a) @ rot('z', 40); p = A(*c) + m @ A(.088, 0, 0); q = A(*c) + m @ A(.150, 0, 0); h.champ('pointe', lambda P, p=p, q=q: cap(P, p, .013, q, .001), np.minimum(p, q) - .02, np.maximum(p, q) + .02, .0042, FER, os={'upperarm_l': .5, 'clavicle_l': .5}, tri=60, leger=16, **FERK)
v, t = grille(18, 6, lambda i, j: (mix(.50, .69, j / 5), 1.441 + math.sin(2 * math.pi * i / 18) * mix(.044, .034, j / 5), -.066 + math.cos(2 * math.pi * i / 18) * mix(.047, .038, j / 5))); h.piece('brassard', *epaissir(v * [-1, 1, 1], t[:, ::-1], .008), CUIR, os='lowerarm_r', tri=999, leger=90, mat='cuir', bord=.45)
# ---------- épée ébréchée ----------
P0 = PR.H * A(-1, 1, 1); ax = lambda z: P0 + A(0, 0, z); ech = [(-1, .22, .016), (1, .37, .022), (-1, .52, .013), (1, .63, .012), (-1, .71, .018)]
def lame(P):
    q = P - P0; w = .030 * (1 + .10 * np.sin(q[:, 2] * 9)); d = np.maximum(np.abs(q[:, 1]) - w * np.clip((.83 - q[:, 2] + .3 * q[:, 1]) / .10, 0, 1), np.abs(q[:, 0]) - .0060 * np.clip(1.15 - np.abs(q[:, 1]) / .034, .12, 1)); d = np.maximum(d, np.maximum(.084 - q[:, 2], q[:, 2] - .84))
    for s, z, r in ech: d = np.maximum(d, r - np.hypot((q[:, 1] - s * .037) * 1.0, q[:, 2] - z))
    return d
h.champ('lame', lame, P0 + A(-.012, -.045, .06), P0 + A(.012, .045, .86), .0026, FER, os='hand_r', tri=900, leger=190, angle=25, **FERK)
poignee(h, P0, PR.r, -.068, .074, CUIR, 12)
v, t = tuyau([P0 + A(0, y, .080) for y in np.linspace(-.078, .070, 9)], [(.0085, .0095)] * 9, 6, (0, 0, 1)); h.piece('garde', v, t, ROUILLE, os='hand_r', mat='metal', tri=9999, leger=80, bord=.4)
h.piece('pommeau', *tourne_z(P0, [(-.106, .005), (-.103, .014), (-.094, .0195), (-.084, .0195), (-.074, .0145), (-.068, .0135)], 14), ROUILLE, os='hand_r', mat='metal', tri=9999, leger=60, bord=.4)
if __name__ == '__main__':
    ecrire(f'{D}/squelette-lisse.glb', rig, h.fabrique('lisse'), PR.noeuds())
