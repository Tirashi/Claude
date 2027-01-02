"""Le héros de la maquette de style. python heros.py <UAL1.glb> <dossier de sortie> <dossier data du paquet anny> [tete] [visage=h1]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forge import *
from prise import Prise
from pieces import *
rig = Rig(sys.argv[1]); D = sys.argv[2]; h = Perso(rig, .17); O = rig.pos; PR = Prise(rig)
PEAU, CHEV, TISSU, PANT, CUIR, CUIRF, ACIER, LAITON, ROUGE = 'd6a07e', '4a2b1b', '2c5a6d', '443b33', '74472a', '4a2f20', 'a4adb8', 'b98d42', '9c3129'
# ---------- tête ----------
from tete import *
HER = 'heroique' in sys.argv; visage = next((x[7:] for x in sys.argv if x.startswith('visage=')), 'k1' if HER else 'h1'); TE = Tete(sys.argv[3], visage)
if HER:   # style héroïque : mêmes pièces, corps exagéré, grosses mèches, textures peintes
    from heroique import *; PEAU, CHEV, TISSU, CUIR, CUIRF, ROUGE = 'c98d6b', '6a3c20', '1b6488', '96552a', '55321b', 'a3262c'; LAITON, ACIER = 'cf9236', 'a3acb9'; CORPS = 'corps' in sys.argv; C_ = TE.peau(PEAU, CHEV)
    if not CORPS: monter(h, TE, PEAU, CHEV, '6f8fa0'); sourcils_fins(TE, h, '4a2814', .036, 70); coiffe_arriere(TE, h, CHEV, fait=lambda q: Meches(q, 1.25, .42), nb_=.42); barbe_grosse(TE, h, '6a3a1c')
else: monter(h, TE, PEAU, CHEV); sourcils(TE, h, '4a2c1c'); coiffe_arriere(TE, h, CHEV); barbe_courte(TE, h, '54301d')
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
if HER: from coffre import coffre, plaques, TX; cof = coffre(torse); cui = lambda P: inter(cof(P, .021), bord_c(P), .004)
else: cui = lambda P: inter(torse(P, .021) - .007 * ls(.05, 0, np.abs(P[:, 0])) * ls(0, .06, P[:, 2]), bord_c(P), .004)
h.champ('cuirasse', cui, (-.24, 1.04, -.19), (.24, 1.53, .19), .0038, '707c8c' if HER else ACIER, tri=4200, leger=420, mat='metal', bord=.4, angle=38)
emmanchure = lambda P: .108 - np.linalg.norm(np.stack([np.abs(P[:, 0]) - .262, P[:, 1] - 1.425, (P[:, 2] + .06) * .8], 1), axis=1)
if not HER: h.champ('galon', lambda P: np.maximum(np.maximum(np.maximum(torse(P, .027), emmanchure(P) + .020 if HER else -9), np.abs(bord_c(P) + .008) - .0085), P[:, 1] - (1.38 if HER else 9)), (-.24, 1.04, -.19), (.24, 1.53, .19), .0030, LAITON, tri=4200, leger=330, mat='metal', bord=.4)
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
if HER:   # grosses bottes : bout rond et haut, semelle épaisse
    pied0 = pied; pied = lambda P: un(pied0(P) - .007, ell(P, (.093, .042, .118), (.050, .046, .066)), .02)
def bot(P): d = pied(P); d = un(d, cap(P, (.089, .30, -.020), .057, (.089, .455, -.006), .066), .03); d = un(d, np.maximum(cap(P, (.089, .3, -.012), .070, (.089, .5, -.008), .070), np.abs(P[:, 1] - .435) - .024), .006); return np.maximum(np.maximum(d, P[:, 1] - .462), .012 - P[:, 1])
def os_botte(V): W = rig.poids(V); return W
if HER:
    from bottes import Botte
    tige = lambda P: un(fil(P, [(.089, .085, -.040), (.089, .14, -.036), (.089, .24, -.027), (.089, .34, -.024), (.089, .47, -.008)], [.037, .0385, .049, .0600, .064], .02), np.maximum(cap(P, (.089, .3, -.014), .0705, (.089, .5, -.008), .0705), np.abs(P[:, 1] - .435) - .022), .005)
    BOT = Botte(.089, -.098, .268, tige, .460, 1.03); BOT.pose(h, rig, '5e3a22', 4600)
else:
    h.champ('botte', bot, (.0, .0, -.12), (.19, .48, .21), .0045, CUIRF, tri=2400, leger=260, os=os_botte, miroir=True, mat='cuir', bord=.4)
    h.champ('semelle', lambda P: np.maximum(pied(P) - .007, np.abs(P[:, 1] - (.014 if HER else .011)) - (.014 if HER else .011)), (.02, -.01, -.13), (.17, .03, .21), .005, '2a1c16', os=os_botte, tri=320, leger=70, miroir=True, bord=.1)
sangle = lambda y, r, z: (lambda P: np.maximum(np.maximum(cap(P, (.089, y - .1, z), r, (.089, y + .1, z), r), -cap(P, (.089, y - .1, z), r - .012, (.089, y + .1, z), r - .012)), np.abs(P[:, 1] - y) - .011))
h.champ('sangle', sangle(.175, .0465 if HER else .056, -.0335 if HER else -.028), (.01, .15, -.11), (.17, .2, .05), .004, CUIR, os='calf_l', tri=240, leger=60, miroir=True, mat='cuir')
v, t = dome((.089, .545, .010), (.066, .078, .070), 0, 360, 82, 15, 7, rot('y', -90)); h.piece('genouillere', *epaissir(v, t, .007), ACIER, os={'thigh_l': .4, 'calf_l': .6}, tri=999, leger=400, miroir=True, mat='metal', bord=.4)
# bras : brassards, gants, mains
bra = lambda P: np.maximum(un(cap(P, (.50, 1.441, -.068), .058, (.706, 1.441, -.066), .0375), np.maximum(cap(P, (.50, 1.441, -.068), .063, (.706, 1.441, -.066), .0415), np.minimum(np.abs(P[:, 0] - .518), np.abs(P[:, 0] - .706)) - .008), .003), np.maximum(.508 - P[:, 0], P[:, 0] - .722))
h.champ('brassard', bra, (.48, 1.36, -.14), (.73, 1.52, .01), .0036, CUIR, os='lowerarm_l', tri=1500, leger=150, miroir=True, mat='cuir', bord=.45)
from main import MainMH; MainMH(TE, rig, PR).pose(h, CUIRF, 'cuir')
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
lame(h, P0, .084, 1.0 if HER else .95, .041 if HER else .026, .0070 if HER else .0052, 'c6ced8'); poignee(h, P0, PR.r, -.070, .087, CUIRF)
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
xg = PR.H[0]; v, t = tuyau([(xg, 1.506 if HER else 1.520, -.066 - .078), (xg, 1.470, -.066 - .076), (xg, 1.430, -.066 - .068)] + [(xg, PR.H[1], -.066 + z) for z in (-.055, -.02, .02, .042)] + [(xg, 1.430, -.066 + .056), (xg, 1.470, -.066 + .064), (xg, 1.506 if HER else 1.520, -.066 + .066)], [(.010, .004)] * 2 + [(.011, .009)] + [PR.r * .97] * 4 + [(.011, .009)] + [(.010, .004)] * 2, 10, (1, 0, 0)); h.piece('sangle_main', v, t, CUIR, os='hand_l', tri=9999, leger=60, mat='cuir')
v, t = grille(24, 4, lambda i, j: (.575 + [-.016, -.014, .014, .016][j], 1.452 + math.sin(2 * math.pi * i / 24) * [.069, .071, .071, .069][j], -.067 + math.cos(2 * math.pi * i / 24) * [.064, .066, .066, .064][j])); h.piece('sangle_bras', *epaissir(v, t, .005), CUIR, os=W, tri=9999, leger=60, mat='cuir')
if HER: from ornements import armure, tx_ecu as ecu_or; ORNE = armure(h, rig, BOT, jupe, N_J, os_jupe, P0)
def tx_tunique(x, c, H, ph):
    return couture(x, c, H, np.where(np.abs(x.P[:, 0]) < .2, 1, np.abs(np.abs(x.P[:, 0]) - .36) - .001), np.arctan2(x.P[:, 1] - 1.44, x.P[:, 2] + .066) * .06) if ph else (c, H)
def tx_jupe(x, c, H, ph):
    if ph: return couture(x, c, H, x.P[:, 1] - .72, np.arctan2(x.P[:, 0], x.P[:, 2]) * .2)
    b = ls(.012, .008, np.abs(x.P[:, 1] - .755 - .018 * np.abs(((np.arctan2(x.P[:, 0], x.P[:, 2]) / 6.2832 * 40) % 1) * 2 - 1))); return mix(c * mix(1, .72, ls(.80, .66, x.P[:, 1]))[:, None], srgb('c39a4a'), b[:, None]), H
if __name__ == '__main__' and HER: fabrique_peinte(h, Chaine(rig, heros_ech()), f'{D}/' + ('corps-h' if CORPS else 'chevalier') + '.glb', PR.noeuds(), BM=.01 if CORPS else .20, dens=dict(peau=1.5, oeil=2.2, cils=.5, sourcils=1.5, cuirasse=1.3, ecu=1.3, ep1=1.35, canon=1.3, greve=1.3, tabard=1.3, cape=1.1, jambe=.5, manches=.7, mailles=.7, poignee=.8), tex=dict(sourcils=tx_sourcil('38200f'), botte=BOT.peint(), tunique=tx_tunique, jupe=tx_jupe, ecu=ecu_or(B, EL, EB, EH), **ORNE))
elif __name__ == '__main__':
    ecrire(f'{D}/heros-lisse.glb', rig, h.fabrique('lisse'), PR.noeuds())
