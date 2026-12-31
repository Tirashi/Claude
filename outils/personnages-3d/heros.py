"""Le héros de la maquette de style. python heros.py <UAL1.glb> <dossier de sortie> [tete]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forge import *
from prise import Prise
from pieces import *
rig = Rig(sys.argv[1]); D = sys.argv[2]; h = Perso(rig, .17); O = rig.pos; PR = Prise(rig)
PEAU, CHEV, TISSU, PANT, CUIR, CUIRF, ACIER, LAITON, ROUGE = 'd6a07e', '4a2b1b', '2c5a6d', '443b33', '74472a', '4a2f20', 'a4adb8', 'b98d42', '9c3129'
# ---------- tête (repère local : centre du crâne, mètres ; puis agrandie de 10 %) ----------
C0 = A(0, 1.685, .022); G = 1.1; loc = lambda P: (P - C0) / G; mon = lambda p: C0 + A(*p) * G
def crane(q):
    a = np.abs(q[:, 0]); s = np.stack([a, q[:, 1], q[:, 2]], 1)
    d = ell(q, (0, .035, -.014), (.076, .083, .094)); d = un(d, ell(q, (0, -.025, .018), (.060, .085, .068)), .03)
    d = un(d, cap(s, (.048, -.055, .0), .017, (.018, -.098, .058), .016), .03); d = un(d, ell(s, (.006, -.100, .066), (.018, .015, .015)), .018)
    return s, d
def visage(q):
    s, d = crane(q)
    d = un(d, ell(s, (.044, -.018, .056), (.020, .015, .018)), .022)                                   # pommettes
    d = un(d, cap(s, (.012, .024, .083), .010, (.050, .026, .060), .010), .018)                         # arcades
    d = moins(d, ell(s, (.031, .002, .094), (.019, .013, .016)), .014)                                 # orbites
    o = A(.031, .001, .0655); v = s - o; pau = np.linalg.norm(v, axis=1) - .0162                         # paupières, ouverture en amande
    u = v[:, 0] / .0152; ouv = np.abs(v[:, 1] + .0010 - .0018 * u) - .0058 * (1 - np.clip(u * u, 0, 1.4)); ouv = np.maximum(ouv, -(v[:, 2] - .004))
    d = un(d, pau, .006); d = moins(d, ouv, .0022)
    n = un(cap(q, (0, .016, .083), .0085, (0, -.024, .103), .0098), ell(q, (0, -.031, .105), (.0115, .0105, .012)), .008); n = un(n, ell(s, (.0115, -.034, .093), (.0075, .007, .010)), .006)
    d = un(d, n, .011); d = moins(d, ell(s, (.006, -.0425, .099), (.0035, .003, .005)), .003)
    d = un(d, ell(q, (0, -.062, .078), (.027, .018, .016)), .012)                                      # museau
    d = un(d, fil(s, [(0, -.0575, .0935), (.012, -.0580, .0905), (.024, -.0608, .079)], [.0052, .0050, .0022], .003), .004)
    d = un(d, fil(s, [(0, -.0695, .0915), (.011, -.0688, .0885), (.021, -.0650, .080)], [.0062, .0056, .0025], .003), .004)
    d = moins(d, fil(s, [(0, -.0632, .1000), (.013, -.0632, .0960), (.0265, -.0618, .0815)], [.0016, .0015, .0010]), .0028)
    d = moins(d, fil(s, [(.017, -.030, .097), (.027, -.046, .088), (.031, -.060, .076)], [.0022, .0024, .0012]), .007)      # sillon du nez à la bouche
    d = moins(d, ell(s, (.0745, .016, .050), (.010, .024, .022)), .016)   # tempes
    return d
def tete(P):
    q = loc(P); d = visage(q) * G; c = cap(P, (0, 1.40, -.035), .068, (0, 1.60, -.004), .056); s = np.abs(P[:, 0]); PS = np.stack([s, P[:, 1], P[:, 2]], 1)
    c = un(c, cap(PS, (.012, 1.44, .035), .012, (.055, 1.62, -.005), .013), .03); c = un(c, ell(P, (0, 1.525, .050), (.014, .017, .013)), .016); return un(d, c, .025)
def peau_t(V, b):
    q = loc(V); s = np.abs(q[:, 0]); g = lambda c, r: np.exp(-(((np.stack([s, q[:, 1], q[:, 2]], 1) - A(*c)) / r) ** 2).sum(1))[:, None]
    ro = srgb('c4634d'); b = mix(b, ro, .38 * g((.045, -.026, .065), .02)); b = mix(b, ro, .38 * g((0, -.033, .112), .015)); b = mix(b, ro, .4 * g((.085, 0, 0), .025))
    b = mix(b, srgb('3a201a'), (.75 * ls(.0035, .0008, np.abs(np.linalg.norm(np.stack([s, q[:, 1], q[:, 2]], 1) - A(.031, .001, .0655), axis=1) - .0162)) * ls(.0060, .0036, np.abs(q[:, 1] - .0045)) * ls(.0150, .0125, np.abs(s - .031)))[:, None])   # ligne des cils
    b = mix(b, srgb('8f6a58'), .16 * (ls(-.03, -.07, q[:, 1]) * ls(.02, .05, q[:, 2]))[:, None])
    lv = ls(.0085, .0055, np.abs(q[:, 1] + .0635)) * ls(.026, .018, s) * ls(.078, .084, q[:, 2]); b = mix(b, srgb('a8503f'), .7 * lv[:, None])
    return mix(b, srgb('7d4a3c'), .30 * g((.031, .006, .075), .014))
h.champ('tete', tete, (-.115, 1.40, -.115), (.115, 1.84, .165), .0018 * G, PEAU, os=None, tri=9000, peint=peau_t, mat='peau', bord=.06, leger=1250)
oreille(h, mon, G, PEAU, lambda V, b: mix(b, srgb('b9604a'), .30))
for c in (1, -1):   # oeil : anneaux autour du regard, donc une pupille nette même en facettes
    y = mon((c * .031, .001, .0655)); r = .0150 * G; an = [0, .16, .29, .32, .46, .60, .65, 1.0, 1.5]; co = ['0a0808', '0a0808', '0a0808', '6f8f86', '47727c', '2b4a58', '141d24', 'd9cdbf', 'c9ae9f']
    V = [y + r * A(math.sin(a) * math.cos(t), math.sin(a) * math.sin(t), math.cos(a)) for a in an for t in np.arange(24) * math.pi / 12]; T = [t for j in range(8) for i in range(24) for t in ((j * 24 + i, (j + 1) * 24 + i, (j + 1) * 24 + (i + 1) % 24), (j * 24 + i, (j + 1) * 24 + (i + 1) % 24, j * 24 + (i + 1) % 24))]
    K = np.repeat(np.array([srgb(x) for x in co]), 24, 0) * np.where((np.arange(216) % 24 % 2 == 1) & (np.arange(216) // 24 > 2) & (np.arange(216) // 24 < 6), .72, 1)[:, None]; h.piece('oeil', V, T, 'ffffff', os='Head', mat='oeil', tri=9999, leger=9999, peint=lambda V, b, K=K: K, bord=0)
def pose_sur(L, f, e):
    P = np.array(L, float); g = np.stack([f(P + d) - f(P - d) for d in np.eye(3) * .001], 1); g /= np.linalg.norm(g, axis=1)[:, None]; return P - g * (f(P) - np.asarray(e))[:, None], g
# sourcils : petits poils couchés vers la tempe
rn = np.random.RandomState(5); SO = []
for c in (1, -1):
    for i in range(56):
        t = rn.rand(); x = mix(.0105, .0480, t); y = float(np.interp(t, [0, .35, .72, 1], [.0205, .0250, .0268, .0225])) + rn.normal() * .0014 * (1.15 - .7 * t); z = float(np.interp(x, [.010, .027, .044, .056], [.0945, .0890, .0765, .0610])); d = A(.0085, .0035 * (1 - 1.7 * t) + .001, -.0035 - .006 * t); p = A(x, y, z); ch, _ = pose_sur([p + d * k for k in (-.4, .1, .6, 1.1)], visage, [.0000, .0009, .0012, .0006]); SO.append(([mon(x * A(c, 1, 1)) for x in ch], [.0011, .0018, .0015, .0004], [.0008, .0011, .0009, .0003], (0, .3, 1)))
meches(h, 'sourcils', SO, CHEV, 5)
# ---------- cheveux : calotte sombre + mèches fines peignées vers l'arrière ----------
CC = A(0, .035, -.014); RR = A(.079, .087, .097); hors = lambda q: ell(np.stack([np.abs(q[:, 0]), q[:, 1], q[:, 2]], 1), (.080, -.004, -.010), (.022, .036, .024), rot('y', 24))
def dirc(v): v = A(*v); return v / np.linalg.norm(v)
def lisiere(q): return q[:, 2] * .74 - q[:, 1] * .74 + .016 - .028 * ls(.050, .080, np.abs(q[:, 0]))      # ligne du front, tempes en retrait
def calotte(P): q = loc(P); d = ell(q, CC, RR + .0005); d = np.maximum(np.maximum(d, lisiere(q)), -.050 - .15 * q[:, 2] - q[:, 1]); return moins(d, hors(q), .004) * G
h.champ('calotte', calotte, mon((-.10, -.08, -.13)), mon((.10, .14, .10)), .003, '3d2317', os='Head', tri=1500, leger=300, mat='cheveux', bord=.05)
ME = []
def racine(ph):   # point de la ligne des cheveux dans la direction ph (0 = face, 90 degrés = côté)
    for e in np.linspace(-.3, 1.3, 220):
        u = A(math.sin(ph) * math.cos(e), math.sin(e), math.cos(ph) * math.cos(e)); p = CC + u * RR
        if lisiere(p[None])[0] < .0005 and p[1] > .022 - .010 * abs(math.sin(ph)): return u
def arc(a, b, t): w = math.acos(np.clip(a @ b, -1, 1)); return (a * math.sin((1 - t) * w) + b * math.sin(t * w)) / math.sin(w)
def meche(a, m, b, dep, fin, haut, larg, vol, n=9):
    ch, la, ep = [], [], []; w = rn.normal() * .0022; ph = rn.rand() * 6
    for k in range(n):
        f = k / (n - 1); q = dep + (fin - dep) * f; u = arc(a, m, q * 2) if q < .5 else arc(m, b, q * 2 - 1); u = u + .5 * (arc(a, b, q) if m is None else 0); u /= np.linalg.norm(u)
        p = CC + u * (RR * (1 + vol * math.sin(math.pi * min(1, q * .9 + .04)) ** .8 * (1 - .5 * q)) + haut * min(1, .15 + 2.2 * f) * (1 - .55 * f ** 3)) + A(w * math.sin(f * 4 + ph), 0, 0)
        e = hors(p[None])[0]
        if e < .003: p = p + A(-.3 * np.sign(p[0]), .7, -.65) * (.003 - e) * 1.2
        g = min(1, .35 + 2.6 * f) * (1 - f ** 5 * .88); ch.append(mon(p)); la.append(larg * G * g); ep.append(.0029 * G * g)
    ME.append((ch, la, ep, tuple(dirc((a + b * .02)))))
for nb, haut, larg, d0, d1 in ((46, .0014, .0092, 0, 0), (50, .0058, .0074, .04, .22), (46, .0098, .0060, .10, .40)):      # dessus : du front à la nuque
    for i in range(nb):
        t = (i + .5) / nb * 2 - 1 + rn.normal() * .015; a = racine(t * 1.22); at = abs(t); m = dirc((t * .98, .95 - .50 * at, -.30)); b = dirc((t * .62, -.95, -.80)); meche(a, m, b, mix(d0, d1, rn.rand()), rn.uniform(.86, 1.0), haut, larg * rn.uniform(.8, 1.15), .100 - .068 * t * t)
for c in (1, -1):                                                                                                       # côtés : au-dessus puis derrière l'oreille
    for haut, nb in ((.0010, 20), (.0034, 18)):
        for i in range(nb):
            t = (i + rn.rand()) / nb; a = racine(mix(1.16, 1.62, t)); a = dirc(a + A(0, .25 * rn.rand(), 0)); a = a * A(c, 1, 1); m = dirc((c * .92, .34 - .42 * t, -.62)); b = dirc((c * mix(.62, .80, t), -.98, -.62)); meche(a, m, b, .1 * rn.rand(), rn.uniform(.85, 1), haut, .0085, .018)
meches(h, 'cheveux', ME, CHEV, 5)
# ---------- barbe : fond ras + touffes, moustache peignée ----------
def lim(q): return .040 - .085 * ls(.020, .036, q[:, 2]) - .034 * ls(.036, .082, q[:, 2]) + .008 * ls(.012, .0, np.abs(q[:, 0])) * ls(.06, .08, q[:, 2])
def barbe(P, e=0):
    q = loc(P); s, d = crane(q); d = d - .0022 - .0062 * ls(.0, -.05, q[:, 1]) - .006 * ls(-.07, -.115, q[:, 1]) - e; d = un(d, ell(q, (0, -.107, .066), (.026, .022, .021)) - e, .012)
    d = inter(d, q[:, 1] - lim(q), .004); d = inter(d, .0075 - q[:, 2] - .12 * (q[:, 1] + .02), .004); return moins(d, ell(q, (0, -.064, .094), (.0205, .0085, .03)), .003) * G
h.champ('barbe', barbe, mon((-.09, -.14, -.02)), mon((.09, .05, .115)), .0024, '4d2c1b', os='Head', tri=1900, leger=330, bord=.05, mat='cheveux')
Vb, Tb = maille(lambda P: barbe(P, .0004), mon((-.09, -.14, -.02)), mon((.09, .05, .115)), .005); Nb = np.stack([barbe(Vb + e) - barbe(Vb - e) for e in np.eye(3) * .002], 1); Nb /= np.linalg.norm(Nb, axis=1)[:, None]; TO = []
qb = loc(Vb); ok = np.where((Nb[:, 1] < .55) & (qb[:, 2] > .012 + .1 * (qb[:, 1] > -.02) * 0) & (np.abs(lim(qb) - qb[:, 1]) > .004) & ~((np.abs(qb[:, 0]) < .022) & (qb[:, 1] > -.078)))[0]
for i in rn.permutation(ok)[:300]:
    p, n = Vb[i], Nb[i]; q = loc(p[None])[0]; bas = ls(.02, -.09, q[1]); d = A(.10 * np.sign(q[0]) * (1 - bas) - q[0] * 2.2 * bas, -1, .25 * bas - .1) + rn.normal(size=3) * .13; d = d - n * (d @ n) * .8; d /= np.linalg.norm(d); l = mix(.010, .021, bas) * G * rn.uniform(.8, 1.2)
    TO.append(([p - n * .001 - d * l * .35, p + n * .0012 + d * l * .1, p + n * .0016 + d * l * .55, p + n * .0002 + d * l], [.0014, .0030, .0025, .0005], [.0010, .0017, .0014, .0004], tuple(n)))
for c in (1, -1):
    for i in range(26):
        t = rn.rand(); o = A(0, rn.normal() * .0016, rn.normal() * .0008); L = [A(.001 + .010 * t, -.0480, .1015 - .001 * t), A(.011 + .010 * t, -.0503, .0995 - .004 * t), A(.021 + .009 * t, -.0560, .0925 - .006 * t), A(.029 + .008 * t, -.0660, .0825 - .006 * t)]; TO.append(([mon((x + o * (.5 + .5 * k)) * A(c, 1, 1)) for k, x in enumerate(L)], [.0018, .0030, .0026, .0006], [.0014, .0020, .0017, .0005], (0, .5, 1)))
meches(h, 'touffes', TO, '6b3f26', 5, 9)
if 'tete' in sys.argv: ecrire(D + '/heros-lisse.glb', rig, h.fabrique('lisse'), PR.noeuds()); sys.exit()
# ---------- corps habillé ----------
def torse(P, e=0):
    s = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1); d = ell(P, (0, 1.32, -.012), (.158, .185, .112)); d = un(d, ell(s, (.075, 1.365, .045), (.075, .062, .055)), .035)
    d = un(d, cap(s, (.13, 1.425, -.06), .066, (.175, 1.435, -.065), .062), .05); d = un(d, cap(s, (.02, 1.50, -.04), .045, (.14, 1.468, -.06), .045), .04); d = un(d, ell(P, (0, 1.10, -.008), (.132, .17, .098)), .06); return un(d, ell(P, (0, .955, -.012), (.158, .10, .115)), .06) - e
def manche(P, e=0): s = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1); return fil(s, [(.18, 1.44, -.066), (.30, 1.44, -.068), (.45, 1.438, -.070), (.56, 1.44, -.069)], [.062, .060, .049, .049], .02) - e
tun = lambda P: np.maximum(un(torse(P, .008), manche(P, .006 + .0025 * 1) + .0022 * np.sin(P[:, 1] * 160 + np.abs(P[:, 0]) * 90) * ls(.30, .42, np.abs(P[:, 0])), .03), np.maximum(.93 - P[:, 1], np.maximum(np.abs(P[:, 0]) - .53, -(np.linalg.norm((P - A(0, 1.545, .01)) * [1, .8, 1], axis=1) - .083))))
h.champ('tunique', tun, (-.56, .90, -.17), (.56, 1.54, .16), .005, TISSU, mat='tissu', tri=4200, leger=420)
N_J = 96
def jupe(i, j):
    a = 2 * math.pi * i / N_J; t = j / 7; r = 1 + .27 * t; f = (.021 * math.sin(a * 12) + .006 * math.sin(a * 5 + 1)) * t; return (math.sin(a) * (.172 * r + f), .985 - .33 * t, -.012 + math.cos(a) * (.132 * r + .04 * t + f))
def os_jupe(V):
    W = np.zeros((len(V), len(rig.noms))); t = .80 * ls(.98, .72, V[:, 1]); l = ls(-.13, .13, V[:, 0]); W[:, rig.ix['pelvis']] = 1 - t; W[:, rig.ix['thigh_l']] = t * l; W[:, rig.ix['thigh_r']] = t * (1 - l); return W
v, t = grille(N_J, 8, jupe); h.piece('jupe', *epaissir(v, t[:, ::-1], .007), TISSU, os=os_jupe, tri=9999, leger=420, mat='tissu')
v, t = grille(N_J, 2, lambda i, j: A(*jupe(i, 6.45 + .60 * j)) * [1.015, 1, 1.015]); h.piece('ourlet', *epaissir(v, t[:, ::-1], .010), LAITON, os=os_jupe, tri=9999, leger=240, mat='tissu')
# cotte de mailles : manches courtes et bas qui dépasse de la tunique
v, t = grille(72, 6, lambda i, j: A(*jupe(i * N_J / 72, 6.6 + .42 * j)) * [.955, 1, .955]); h.piece('mailles', *epaissir(v, t[:, ::-1], .006), '8d939b', os=os_jupe, tri=9999, leger=200, mat='maille', bord=.1)
h.champ('manches', lambda P: np.maximum(un(manche(P, .0125), torse(P, .012), .03), np.maximum(np.abs(np.abs(P[:, 0]) - .27) - .095 - .004 * np.sin(np.arctan2(P[:, 1] - 1.44, P[:, 2] + .066) * 9), -manche(P, .004))), (-.38, 1.33, -.17), (.38, 1.54, .06), .0045, '8d939b', tri=2600, leger=300, mat='maille', bord=.1)
# cuirasse : coquille autour du torse, avec un bourrelet doré sur son bord
def bord_c(P): s = np.abs(P[:, 0]); return np.maximum(np.maximum(1.085 + .02 * np.cos(s * 22) - P[:, 1], .092 - np.linalg.norm((P - A(0, 1.52, .0)) * [1, 1, .9], axis=1)), .108 - np.linalg.norm(np.stack([s - .262, P[:, 1] - 1.425, (P[:, 2] + .06) * .8], 1), axis=1))
cui = lambda P: inter(torse(P, .021) - .007 * ls(.05, 0, np.abs(P[:, 0])) * ls(0, .06, P[:, 2]), bord_c(P), .004)
h.champ('cuirasse', cui, (-.24, 1.04, -.19), (.24, 1.53, .19), .0038, ACIER, tri=4200, leger=420, mat='metal', bord=.4, angle=38)
h.champ('galon', lambda P: np.maximum(torse(P, .027), np.abs(bord_c(P) + .008) - .0085), (-.24, 1.04, -.19), (.24, 1.53, .19), .0030, LAITON, tri=4200, leger=330, mat='metal', bord=.4)
# écharpe
def ech(P): q = P - A(0, 1.515, .0); a = np.arctan2(q[:, 0], q[:, 2]); r = np.hypot(q[:, 0], q[:, 2] * .95); y = q[:, 1] + .028 * np.cos(a); d = np.hypot((r - .086 - .004 * np.sin(a * 3)) * 1.0, (y) * .62) - .024 + .003 * np.sin(y * 190 + a * 2); return un(d, np.hypot(r - .10, (y + .032) * .8) - .017, .006)
h.champ('echarpe', ech, (-.15, 1.42, -.15), (.15, 1.60, .15), .0042, ROUGE, os={'spine_03': .75, 'neck_01': .25}, tri=2600, mat='tissu')
# ceinture, sacoche
v, t = grille(40, 6, lambda i, j: (math.sin(2 * math.pi * i / 40) * (.177 + (.002 if 0 < j < 5 else 0)), [1.0, 1.0, 1.002, 1.034, 1.036, 1.036][j], -.012 + math.cos(2 * math.pi * i / 40) * (.136 + (.002 if 0 < j < 5 else 0)))); h.piece('ceinture', *epaissir(v, t[:, ::-1], .010), CUIR, os={'pelvis': .6, 'spine_01': .4}, tri=9999, leger=200, mat='cuir', angle=28)
h.champ('boucle', lambda P: moins(boi(P, (0, 1.021, .137), (.030, .025, .007), .005), boi(P, (0, 1.021, .137), (.018, .013, .03), .003)), (-.04, .98, .11), (.04, 1.06, .15), .0022, LAITON, os={'pelvis': .6, 'spine_01': .4}, tri=800, leger=90, mat='metal')
sac = lambda P: un(boi(P, (-.188, .945, .045), (.026, .046, .040), .014, rot('y', 25)), boi(P, (-.193, .970, .047), (.029, .022, .043), .010, rot('y', 25)))
h.champ('sacoche', sac, (-.26, .88, -.03), (-.13, 1.02, .12), .004, CUIR, os='pelvis', tri=900, leger=110, mat='cuir')
# jambes et bottes (côté gauche, puis miroir)
jam = lambda P: np.maximum(fil(P, [(.088, .93, -.005), (.092, .72, .006), (.089, .54, .004), (.089, .36, -.016)], [.083, .074, .057, .050], .03) + .002 * np.sin(P[:, 1] * 130 + P[:, 0] * 60) * ls(.66, .52, P[:, 1]), np.maximum(P[:, 1] - .72, .34 - P[:, 1]))
h.champ('jambe', jam, (-.02, .32, -.11), (.20, .98, .11), .005, PANT, tri=1400, miroir=True, mat='tissu')
def pied(P): d = un(cap(P, (.089, .062, -.052), .040, (.091, .046, .070), .036), ell(P, (.094, .034, .125), (.046, .036, .062)), .03); return un(d, cap(P, (.089, .09, -.034), .044, (.089, .30, -.022), .050), .03)
def bot(P): d = pied(P); d = un(d, cap(P, (.089, .30, -.020), .057, (.089, .455, -.006), .066), .03); d = un(d, np.maximum(cap(P, (.089, .3, -.012), .070, (.089, .5, -.008), .070), np.abs(P[:, 1] - .435) - .024), .006); return np.maximum(np.maximum(d, P[:, 1] - .462), .012 - P[:, 1])
def os_botte(V): W = rig.poids(V); return W
h.champ('botte', bot, (.0, .0, -.12), (.19, .48, .21), .0045, CUIRF, tri=2400, leger=260, os=os_botte, miroir=True, mat='cuir', bord=.4)
h.champ('semelle', lambda P: np.maximum(pied(P) - .007, np.abs(P[:, 1] - .011) - .011), (.02, -.01, -.13), (.17, .03, .21), .005, '2a1c16', os=os_botte, tri=320, leger=70, miroir=True, bord=.1)
sangle = lambda y, r, z: (lambda P: np.maximum(np.maximum(cap(P, (.089, y - .1, z), r, (.089, y + .1, z), r), -cap(P, (.089, y - .1, z), r - .012, (.089, y + .1, z), r - .012)), np.abs(P[:, 1] - y) - .011))
h.champ('sangle', sangle(.175, .056, -.028), (.01, .15, -.11), (.17, .2, .05), .004, CUIR, os='calf_l', tri=240, leger=60, miroir=True, mat='cuir')
v, t = dome((.089, .545, .010), (.066, .078, .070), 0, 360, 82, 15, 7, rot('y', -90)); h.piece('genouillere', *epaissir(v, t, .007), ACIER, os={'thigh_l': .4, 'calf_l': .6}, tri=999, leger=400, miroir=True, mat='metal', bord=.4)
# bras : brassards, gants, mains
bra = lambda P: np.maximum(un(cap(P, (.50, 1.441, -.068), .060, (.70, 1.441, -.066), .043), np.maximum(cap(P, (.50, 1.441, -.068), .066, (.70, 1.441, -.066), .049), np.minimum(np.abs(P[:, 0] - .518), np.abs(P[:, 0] - .692)) - .009), .003), np.maximum(.508 - P[:, 0], P[:, 0] - .702))
h.champ('brassard', bra, (.48, 1.36, -.14), (.73, 1.52, .01), .0036, CUIR, os='lowerarm_l', tri=1500, leger=150, miroir=True, mat='cuir', bord=.45)
main_gantee(h, CUIRF, 'cuir')
# épaulières : une coque et deux lames emboîtées, tournées autour de l'axe du bras, chacune glissée sous la précédente
def lame_ep(nom, prof, u0, u1, os, co, e=.0045, n=30, lg=90):
    v, t = grille(n, len(prof), lambda i, j: A(prof[j][0], 1.4405 + math.sin(math.radians(mix(u0, u1, i / (n - 1)))) * prof[j][1], -.066 + math.cos(math.radians(mix(u0, u1, i / (n - 1)))) * prof[j][1]), False); h.piece(nom, *epaissir(v, t, e), co, os=os, tri=9999, leger=lg, miroir=True, mat='metal', bord=.3)
O1, O2, O3 = {'upperarm_l': .5, 'clavicle_l': .5}, {'upperarm_l': .8, 'clavicle_l': .2}, 'upperarm_l'
lame_ep('epaule', [(.122, .070), (.128, .083), (.142, .092), (.162, .098), (.184, .1005), (.206, .0995), (.228, .096), (.246, .0915)], -28, 208, O1, ACIER)
for k, (x, rr, o) in enumerate(((.232, .0885, O2), (.272, .0825, O3))): lame_ep('lamelle', [(x, rr), (x + .014, rr + .0008), (x + .034, rr - .0015), (x + .052, rr - .0055)], -24, 204, o, ACIER)
def cordon(x, rr, u0, u1, os, r0=.0032): v, t = tuyau([(x, 1.4405 + math.sin(math.radians(u)) * rr, -.066 + math.cos(math.radians(u)) * rr) for u in np.linspace(u0, u1, 34)], [r0] * 34, 7, (1, 0, 0)); h.piece('cordon', v, t, LAITON, os=os, tri=9999, leger=60, miroir=True, mat='metal', bord=.3)
cordon(.246, .0905, -28, 208, O1); cordon(.284, .0820, -24, 204, O2, .0026); cordon(.324, .0762, -24, 204, O3, .0026)
def rivets(L, os, r0=.0045, co=LAITON, miroir=False): v, t = assemble([(lambda b: (b[0], b[1]))(boule_(p, r0, n)) for p, n in L]); h.piece('rivets', v, t, co, os=os, tri=9999, leger=40, mat='metal', miroir=miroir, bord=.3)
def boule_(p, r0, n):
    n = A(*n) / np.linalg.norm(n); a = np.cross(n, (0, 0, 1) if abs(n[2]) < .9 else (1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(n, a); V = [A(*p) + n * r0 * .7]; T = []
    for k, (h_, w) in enumerate(((.5, .7), (-.1, 1))): V += [A(*p) + n * r0 * h_ + (a * math.cos(q) + b * math.sin(q)) * r0 * w for q in np.arange(8) * math.pi / 4]
    for i in range(8): T += [(0, 1 + i, 1 + (i + 1) % 8), (1 + i, 9 + i, 9 + (i + 1) % 8), (1 + i, 9 + (i + 1) % 8, 1 + (i + 1) % 8)]
    return np.array(V), np.array(T)
rivets([((.150, 1.4405 + math.sin(u) * .0955, -.066 + math.cos(u) * .0955), (-.3, math.sin(u), math.cos(u))) for u in np.radians([5, 45, 90, 135, 175])], O1, miroir=True)
# ---------- épée : manche dans l'axe calculé de la prise ----------
P0 = PR.H * A(-1, 1, 1)
lame(h, P0, .084, .95, .026, .0052, 'c6ced8'); poignee(h, P0, PR.r, -.070, .076, CUIRF)
v, t = tuyau([P0 + A(0, y, .083 + .30 * y * y / .1) for y in np.linspace(-.098, .098, 17)], [((.0085 if abs(y) > .09 else .0060 + .004 * (1 - abs(y) / .1)), .0075 + .002 * (abs(y) < .03)) for y in np.linspace(-.098, .098, 17)], 10, (0, 0, 1)); h.piece('garde', v, t, LAITON, os='hand_r', mat='metal', tri=9999, leger=130, bord=.35)
h.piece('virole', *tourne_z(P0, [(-.074, .0145), (-.073, .0172), (-.068, .0172), (-.066, .0150)]), LAITON, os='hand_r', mat='metal', tri=9999, leger=60)
v, t = tuyau([P0 + A(x, 0, -.096) for x in (-.0125, -.0115, -.0085, 0, .0085, .0115, .0125)], [.006, .013, .0205, .0235, .0205, .013, .006], 20, (0, 1, 0)); h.piece('pommeau', v, t, LAITON, os='hand_r', mat='metal', tri=9999, leger=90, bord=.3)
# ---------- écu : planche bombée, croix, cercle riveté, sangles que la main tient vraiment ----------
B = A(PR.H[0] - .175, 1.536, -.066); W = 'lowerarm_l'; EH, EB, EL = .235, .355, .205
haut_e = lambda x, z: B[1] - .50 * x * x - .22 * (z + .05) ** 2
def bordure(n=72):   # contour de l'écu, x en travers et z vers le haut
    L = [(-EL + 2 * EL * i / 18, EH - .012 * math.sin(math.pi * i / 18)) for i in range(18)] + [(EL, mix(EH, .02, i / 9)) for i in range(9)]; q = [(EL * math.cos(a) ** .86 if a < math.pi / 2 else 0, .02 - (EB + .02) * math.sin(a)) for a in np.linspace(0, math.pi / 2, 24)]; L += q + [(-x, z) for x, z in q[-2::-1]] + [(-EL, mix(.02, EH, i / 9)) for i in range(1, 9)]; return np.array(L)
BO = bordure(); nB = len(BO); dessus = lambda x, z, e=0: A(B[0] + x, haut_e(x, z) + e, B[2] + z)
v, t = grille(nB, 9, lambda i, j: dessus(*(BO[i] * [1, 1] * (1 - j / 8 * .98) + A(0, .02) * j / 8 * .98))); h.piece('ecu', *epaissir(v, t if np.cross(v[t[0, 1]] - v[t[0, 0]], v[t[0, 2]] - v[t[0, 0]])[1] > 0 else t[:, ::-1], .011), ROUGE, os=W, tri=9999, leger=130, bord=.05, mat='bois', peint=lambda V, b: np.where((V[:, 1] - haut_e(V[:, 0] * np.sign(V[:, 0].mean()) - B[0], V[:, 2] - B[2]) < -.006)[:, None], srgb('5b4029'), b))
def bande(x0, x1, z0, z1, n, m, e=.0016):
    v, t = grille(n, m, lambda i, j: dessus(mix(x0, x1, i / (n - 1)), mix(z0, z1, j / (m - 1)), e), False); return epaissir(v, t if np.cross(v[t[0, 1]] - v[t[0, 0]], v[t[0, 2]] - v[t[0, 0]])[1] > 0 else t[:, ::-1], .004)
h.piece('croix', *bande(-.030, .030, -EB + .022, EH - .02, 5, 24), 'ded0b0', os=W, tri=9999, leger=60, bord=.05, mat='bois'); h.piece('croix', *bande(-EL + .012, EL - .012, .035, .095, 20, 5, .0019), 'ded0b0', os=W, tri=9999, leger=60, bord=.05, mat='bois')
v, t = tuyau([dessus(x, z, -.004) for x, z in np.r_[BO, BO[:1]]], [(.0105, .0085)] * (nB + 1), 8, (0, 1, 0), False); h.piece('cercle', v, t, ACIER, os=W, tri=9999, leger=200, mat='metal', bord=.3)
rivets([(dessus(BO[i][0] * .955, BO[i][1] * .955 + .001, .0005), (0, 1, 0)) for i in range(2, nB, 6)], W, .0050, ACIER)
v, t = tuyau([dessus(0, .065, y) for y in (-.004, .002, .007, .020, .029, .033)], [.056, .056, .044, .036, .020, .004], 24, (1, 0, 0)); h.piece('umbo', v, t, LAITON, os=W, tri=9999, leger=80, mat='metal', bord=.25)
xg = PR.H[0]; v, t = tuyau([(xg, 1.520, -.066 - .078), (xg, 1.470, -.066 - .076), (xg, 1.430, -.066 - .068)] + [(xg, PR.H[1], -.066 + z) for z in (-.055, -.02, .02, .042)] + [(xg, 1.430, -.066 + .056), (xg, 1.470, -.066 + .064), (xg, 1.520, -.066 + .066)], [(.010, .004)] * 2 + [(.011, .009)] + [PR.r * .97] * 4 + [(.011, .009)] + [(.010, .004)] * 2, 10, (1, 0, 0)); h.piece('sangle_main', v, t, CUIR, os='hand_l', tri=9999, leger=60, mat='cuir')
v, t = grille(24, 4, lambda i, j: (.575 + [-.016, -.014, .014, .016][j], 1.452 + math.sin(2 * math.pi * i / 24) * [.069, .071, .071, .069][j], -.067 + math.cos(2 * math.pi * i / 24) * [.064, .066, .066, .064][j])); h.piece('sangle_bras', *epaissir(v, t, .005), CUIR, os=W, tri=9999, leger=60, mat='cuir')
if __name__ == '__main__':
    ecrire(f'{D}/heros-lisse.glb', rig, h.fabrique('lisse'), PR.noeuds())
