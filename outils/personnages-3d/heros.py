"""Le héros de la maquette de style. python heros.py <UAL1.glb> <dossier de sortie> [tete]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forge import *
rig = Rig(sys.argv[1]); D = sys.argv[2]; h = Perso(rig, .17); O = rig.pos
PEAU, CHEV, TISSU, PANT, CUIR, CUIRF, ACIER, LAITON, ROUGE = 'd9a07c', '5a3420', '2f6377', '4a4038', '7a4a2b', '4b2e1f', 'a9b2bd', 'c99a45', 'a8382f'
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
    R = rot('y', 18) @ rot('x', -8); e = ell(s, (.079, -.004, -.010), (.0075, .031, .018), R); e = moins(e, ell(s, (.0865, -.001, -.007), (.006, .021, .011), R), .004); d = un(d, e, .006)
    return d
def tete(P):
    q = loc(P); d = visage(q) * G; c = cap(P, (0, 1.40, -.035), .068, (0, 1.60, -.004), .056); s = np.abs(P[:, 0]); PS = np.stack([s, P[:, 1], P[:, 2]], 1)
    c = un(c, cap(PS, (.012, 1.44, .035), .012, (.055, 1.62, -.005), .013), .03); return un(d, c, .025)
def peau_t(V, b):
    q = loc(V); s = np.abs(q[:, 0]); g = lambda c, r: np.exp(-(((np.stack([s, q[:, 1], q[:, 2]], 1) - A(*c)) / r) ** 2).sum(1))[:, None]
    ro = srgb('c4634d'); b = mix(b, ro, .38 * g((.045, -.026, .065), .02)); b = mix(b, ro, .38 * g((0, -.033, .112), .015)); b = mix(b, ro, .4 * g((.085, 0, 0), .025))
    lv = ls(.0085, .0055, np.abs(q[:, 1] + .0635)) * ls(.026, .018, s) * ls(.078, .084, q[:, 2]); b = mix(b, srgb('a8503f'), .7 * lv[:, None])
    return mix(b, srgb('7d4a3c'), .30 * g((.031, .006, .075), .014))
h.champ('tete', tete, (-.115, 1.40, -.115), (.115, 1.84, .165), .0020 * G, PEAU, os=None, tri=5200, sym=True, peint=peau_t, mat='peau', bord=.10, leger=1250)
for c in (1, -1):   # oeil : anneaux autour du regard, donc une pupille nette même en facettes
    y = mon((c * .031, .001, .0655)); r = .0150 * G; an = [0, .16, .30, .33, .60, .64, 1.0, 1.5]; co = ['0d0a0a', '0d0a0a', '0d0a0a', '3f7f95', '2c5a70', '14222b', 'efe6da', 'efe6da']
    V = [y + r * A(math.sin(a) * math.cos(t), math.sin(a) * math.sin(t), math.cos(a)) for a in an for t in np.arange(16) * math.pi / 8]; T = [t for j in range(7) for i in range(16) for t in ((j * 16 + i, (j + 1) * 16 + i, (j + 1) * 16 + (i + 1) % 16), (j * 16 + i, (j + 1) * 16 + (i + 1) % 16, j * 16 + (i + 1) % 16))]
    K = np.repeat(np.array([srgb(x) for x in co]), 16, 0); h.piece('oeil', V, T, 'ffffff', os='Head', mat='oeil', tri=9999, leger=9999, peint=lambda V, b, K=K: K, bord=0)
    v, t = grille(6, 2, lambda i, j: y + A(-.0062 * G + .0020 * math.cos(i), .0062 * G + .0020 * math.sin(i), r * .93)); h.piece('reflet', v[:6], [(0, i, i + 1) for i in range(1, 5)], 'ffffff', os='Head', mat='oeil', tri=9999, leger=9999, bord=0)
sourcil = lambda P: fil(loc(P), [(.012, .0215, .0945), (.027, .0262, .0895), (.044, .0280, .0765), (.054, .0215, .0640)], [.0032, .0043, .0037, .0015], .002) * G
h.champ('sourcil', sourcil, mon((.004, .012, .05)), mon((.062, .04, .105)), .002, CHEV, os='Head', tri=130, leger=40, miroir=True, bord=.1)
# ---------- cheveux : calotte + mèches tirées vers l'arrière ----------
rn = np.random.RandomState(5); CC = A(0, .035, -.014); RR = A(.081, .089, .099); MECH = []
def dirc(v): v = A(*v); return v / np.linalg.norm(v)
for i, t in enumerate(np.linspace(-1, 1, 19)):   # du front à la nuque en passant par le dessus
    a = dirc((math.sin(t * 1.5), .70 - .52 * t * t, math.cos(t * 1.5) * .92)); m = dirc((t * .95, .9 - .5 * abs(t), -.55)); b = dirc((t * .62, -.62, -.85)); L, Rr = [], []; e = rn.normal() * .006; g = .0105 + .0025 * (i % 2)
    for s in np.linspace(0, 1, 10): u = (1 - s) ** 2 * a + 2 * s * (1 - s) * m * 1.3 + s * s * b; u /= np.linalg.norm(u); L.append(CC + u * RR * (1.012 + e + (.115 - .05 * t * t) * math.sin(math.pi * min(1, s * 1.1 + .10)) ** .8 * (1 - .5 * s)) + A(.0022 * math.sin(s * 7 + i), 0, 0)); Rr.append(g * (.75 + .45 * math.sin(math.pi * s)) * (1 if s < .95 else .4))
    MECH.append((L, Rr))
def chev(P):
    q = loc(P); d = ell(q, CC, RR); d = np.maximum(d, (q[:, 2] * .72 - q[:, 1] * .75 + .022)); d = np.maximum(d, -.07 - q[:, 1])
    for L, r in MECH: d = un(d, fil(q, L, r), .0014)
    s = np.stack([np.abs(q[:, 0]), q[:, 1], q[:, 2]], 1); return un(d, cap(s, (.071, .066, .004), .013, (.0745, -.004, .016), .0055), .006) * G
def strie(k):
    def f(V, b): return b * (1 + .22 * np.sin(np.arctan2(loc(V)[:, 0], loc(V)[:, 1] + .1) * k + 9 * bruit(V, 12)))[:, None]
    return f
h.champ('cheveux', chev, mon((-.12, -.10, -.14)), mon((.12, .17, .13)), .0028, CHEV, os='Head', tri=4200, leger=520, peint=strie(60), bord=.35, mat='cuir')
# ---------- barbe courte et moustache ----------
def barbe(P):
    q = loc(P); s, d = crane(q); lim = .004 - .086 * ls(.012, .078, q[:, 2]) + .010 * ls(.012, .0, np.abs(q[:, 0])) * ls(.06, .08, q[:, 2]); d = d - .0085 - .007 * ls(-.07, -.115, q[:, 1]) - .0016 * np.sin(q[:, 0] * 330 + q[:, 1] * 40)
    d = un(d, ell(q, (0, -.108, .066), (.027, .024, .022)), .012); d = inter(d, q[:, 1] - lim, .006); d = inter(d, .008 - q[:, 2] - .25 * (q[:, 1] + .02), .006); d = moins(d, ell(q, (0, -.064, .094), (.020, .0085, .03)), .003)
    m = fil(s, [(.002, -.0490, .1005), (.013, -.0508, .0990), (.026, -.0570, .0880), (.036, -.0670, .0740)], [.0050, .0064, .0058, .0030], .003); return un(d, m, .003) * G
h.champ('barbe', barbe, mon((-.09, -.14, -.02)), mon((.09, .02, .115)), .0026, '6a3d25', os='Head', tri=1500, leger=330, peint=strie(70), bord=.3, sym=True, mat='cuir')
if 'tete' in sys.argv: ecrire(D + '/heros-lisse.glb', rig, h.fabrique('lisse')); sys.exit()
# ---------- corps habillé ----------
def torse(P, e=0):
    s = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1); d = ell(P, (0, 1.32, -.012), (.158, .185, .112)); d = un(d, ell(s, (.075, 1.365, .045), (.075, .062, .055)), .035)
    d = un(d, cap(s, (.13, 1.425, -.06), .066, (.175, 1.435, -.065), .062), .05); d = un(d, cap(s, (.02, 1.50, -.04), .045, (.14, 1.468, -.06), .045), .04); d = un(d, ell(P, (0, 1.10, -.008), (.132, .17, .098)), .06); return un(d, ell(P, (0, .955, -.012), (.158, .10, .115)), .06) - e
def manche(P, e=0): s = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1); return fil(s, [(.18, 1.44, -.066), (.30, 1.44, -.068), (.45, 1.438, -.070), (.56, 1.44, -.069)], [.062, .060, .049, .049], .02) - e
tun = lambda P: np.maximum(un(torse(P, .008), manche(P, .006 + .0025 * 1) + .0022 * np.sin(P[:, 1] * 160 + np.abs(P[:, 0]) * 90) * ls(.30, .42, np.abs(P[:, 0])), .03), np.maximum(.93 - P[:, 1], np.maximum(np.abs(P[:, 0]) - .53, -(np.linalg.norm((P - A(0, 1.545, .01)) * [1, .8, 1], axis=1) - .083))))
h.champ('tunique', tun, (-.56, .90, -.17), (.56, 1.54, .16), .0065, TISSU, tri=2400, leger=420)
def jupe(i, j):
    a = 2 * math.pi * i / 48; t = j / 7; r = 1 + .27 * t; f = (.017 * math.sin(a * 12) + .006 * math.sin(a * 5 + 1)) * t; return (math.sin(a) * (.172 * r + f), .985 - .33 * t, -.012 + math.cos(a) * (.132 * r + .04 * t + f))
def os_jupe(V):
    W = np.zeros((len(V), len(rig.noms))); t = .80 * ls(.98, .72, V[:, 1]); l = ls(-.13, .13, V[:, 0]); W[:, rig.ix['pelvis']] = 1 - t; W[:, rig.ix['thigh_l']] = t * l; W[:, rig.ix['thigh_r']] = t * (1 - l); return W
v, t = grille(48, 8, jupe); h.piece('jupe', *epaissir(v, t[:, ::-1], .007), TISSU, os=os_jupe, tri=1300, leger=420)
v, t = grille(48, 2, lambda i, j: A(*jupe(i, 6.3 + .75 * j)) * [1.02, 1, 1.02]); h.piece('ourlet', *epaissir(v, t[:, ::-1], .010), LAITON, os=os_jupe, tri=999, leger=240)
# cuirasse : coquille autour du torse, avec un bourrelet doré sur son bord
def bord_c(P): s = np.abs(P[:, 0]); return np.maximum(np.maximum(1.085 + .02 * np.cos(s * 22) - P[:, 1], .092 - np.linalg.norm((P - A(0, 1.52, .0)) * [1, 1, .9], axis=1)), .108 - np.linalg.norm(np.stack([s - .262, P[:, 1] - 1.425, (P[:, 2] + .06) * .8], 1), axis=1))
cui = lambda P: inter(torse(P, .021) - .007 * ls(.05, 0, np.abs(P[:, 0])) * ls(0, .06, P[:, 2]), bord_c(P), .004)
h.champ('cuirasse', cui, (-.24, 1.04, -.19), (.24, 1.53, .19), .005, ACIER, tri=3000, leger=420, mat='metal', bord=.4, angle=38)
h.champ('galon', lambda P: np.maximum(torse(P, .027), np.abs(bord_c(P) + .008) - .0085), (-.24, 1.04, -.19), (.24, 1.53, .19), .0045, LAITON, tri=1500, leger=330, mat='metal', bord=.4)
# écharpe
def ech(P): q = P - A(0, 1.515, .0); a = np.arctan2(q[:, 0], q[:, 2]); r = np.hypot(q[:, 0], q[:, 2] * .95); y = q[:, 1] + .028 * np.cos(a); d = np.hypot((r - .086 - .004 * np.sin(a * 3)) * 1.0, (y) * .62) - .024 + .003 * np.sin(y * 190 + a * 2); return un(d, np.hypot(r - .10, (y + .032) * .8) - .017, .006)
h.champ('echarpe', ech, (-.15, 1.42, -.15), (.15, 1.60, .15), .005, ROUGE, os={'spine_03': .75, 'neck_01': .25}, tri=1300)
# ceinture, sacoche
v, t = grille(40, 6, lambda i, j: (math.sin(2 * math.pi * i / 40) * (.181 + (.003 if 0 < j < 5 else 0)), [1.0, 1.0, 1.003, 1.035, 1.038, 1.038][j], -.012 + math.cos(2 * math.pi * i / 40) * (.139 + (.003 if 0 < j < 5 else 0)))); h.piece('ceinture', *epaissir(v, t[:, ::-1], .02), CUIR, os={'pelvis': .6, 'spine_01': .4}, tri=900, leger=200, mat='cuir')
h.champ('boucle', lambda P: moins(boi(P, (0, 1.021, .137), (.030, .025, .007), .005), boi(P, (0, 1.021, .137), (.018, .013, .03), .003)), (-.04, .98, .11), (.04, 1.06, .15), .003, LAITON, os={'pelvis': .6, 'spine_01': .4}, tri=260, leger=90, mat='metal')
sac = lambda P: un(boi(P, (-.188, .945, .045), (.026, .046, .040), .014, rot('y', 25)), boi(P, (-.193, .970, .047), (.029, .022, .043), .010, rot('y', 25)))
h.champ('sacoche', sac, (-.26, .88, -.03), (-.13, 1.02, .12), .004, CUIR, os='pelvis', tri=420, leger=110, mat='cuir')
# jambes et bottes (côté gauche, puis miroir)
jam = lambda P: np.maximum(fil(P, [(.088, .93, -.005), (.092, .72, .006), (.089, .54, .004), (.089, .36, -.016)], [.083, .074, .057, .050], .03) + .002 * np.sin(P[:, 1] * 130 + P[:, 0] * 60) * ls(.66, .52, P[:, 1]), np.maximum(P[:, 1] - .72, .34 - P[:, 1]))
h.champ('jambe', jam, (-.02, .32, -.11), (.20, .98, .11), .006, PANT, tri=850, miroir=True)
def pied(P): d = un(cap(P, (.089, .062, -.052), .040, (.091, .046, .070), .036), ell(P, (.094, .034, .125), (.046, .036, .062)), .03); return un(d, cap(P, (.089, .09, -.034), .044, (.089, .30, -.022), .050), .03)
def bot(P): d = pied(P); d = un(d, cap(P, (.089, .30, -.020), .057, (.089, .455, -.006), .066), .03); d = un(d, np.maximum(cap(P, (.089, .3, -.012), .070, (.089, .5, -.008), .070), np.abs(P[:, 1] - .435) - .024), .006); return np.maximum(np.maximum(d, P[:, 1] - .462), .012 - P[:, 1])
def os_botte(V): W = rig.poids(V); return W
h.champ('botte', bot, (.0, .0, -.12), (.19, .48, .21), .0055, CUIRF, tri=1200, leger=260, os=os_botte, miroir=True, mat='cuir', bord=.4)
h.champ('semelle', lambda P: np.maximum(pied(P) - .007, np.abs(P[:, 1] - .011) - .011), (.02, -.01, -.13), (.17, .03, .21), .005, '2a1c16', os=os_botte, tri=320, leger=70, miroir=True, bord=.1)
sangle = lambda y, r, z: (lambda P: np.maximum(np.maximum(cap(P, (.089, y - .1, z), r, (.089, y + .1, z), r), -cap(P, (.089, y - .1, z), r - .012, (.089, y + .1, z), r - .012)), np.abs(P[:, 1] - y) - .011))
h.champ('sangle', sangle(.175, .056, -.028), (.01, .15, -.11), (.17, .2, .05), .004, CUIR, os='calf_l', tri=240, leger=60, miroir=True, mat='cuir')
v, t = dome((.089, .545, .010), (.066, .078, .070), 0, 360, 82, 15, 7, rot('y', -90)); h.piece('genouillere', *epaissir(v, t, .007), ACIER, os={'thigh_l': .4, 'calf_l': .6}, tri=999, leger=400, miroir=True, mat='metal', bord=.4)
# bras : brassards, gants, mains
bra = lambda P: np.maximum(un(cap(P, (.50, 1.441, -.068), .060, (.70, 1.441, -.066), .043), np.maximum(cap(P, (.50, 1.441, -.068), .066, (.70, 1.441, -.066), .049), np.minimum(np.abs(P[:, 0] - .518), np.abs(P[:, 0] - .692)) - .009), .003), np.maximum(.508 - P[:, 0], P[:, 0] - .702))
h.champ('brassard', bra, (.48, 1.36, -.14), (.73, 1.52, .01), .0045, CUIR, os='lowerarm_l', tri=700, leger=150, miroir=True, mat='cuir', bord=.45)
def main(P):
    d = un(boi(P, (.800, 1.443, -.070), (.050, .013, .040), .013), cap(P, (.72, 1.441, -.066), .030, (.765, 1.441, -.066), .026), .02)
    for n, r in (('index', .0105), ('middle', .0110), ('ring', .0105), ('pinky', .0092)): L = [O[f'{n}_0{k}_l'] for k in (1, 2, 3)] + [O[f'{n}_04_leaf_l']]; d = un(d, fil(P, [L[0] - A(.02, 0, 0)] + L, [r * 1.05, r * 1.08, r, r * .95, r * .82]), .007)
    L = [O[f'thumb_0{k}_l'] for k in (1, 2, 3)] + [O['thumb_04_leaf_l']]; return un(d, fil(P, L, [.018, .0145, .0125, .0100], .008), .012)
h.champ('main', main, (.70, 1.33, -.14), (1.0, 1.49, .05), .0036, CUIRF, tri=1000, leger=330, miroir=True, mat='cuir', bord=.3, os=lambda V: rig.poids(V, None, .009))
# épaulières : trois lames et leur bord doré
for k, (x, r, w) in enumerate(((.175, .098, {'upperarm_l': .45, 'clavicle_l': .55}), (.215, .089, {'upperarm_l': .75, 'clavicle_l': .25}), (.250, .080, 'upperarm_l'))):
    c = (x, 1.437, -.066); R = (r * .95, r * 1.02, r * 1.02)
    for nom, v0, v1, e, co in (('epaule', 0 if k == 0 else 28, 86, 0, ACIER), ('lisere', 78, 88, .003, LAITON)):
        v, t = dome(c, A(*R) + e, 4 - 8, 184, v1, 17, 6 if e == 0 else 2, rot('z', 20), v0); h.piece(nom, *epaissir(v, t, .006), co, os=w, tri=999, leger=60 if e == 0 else 34, miroir=True, mat='metal', bord=.4)
# ---------- épée (main droite) et bouclier (avant-bras gauche) ----------
P0 = A(-.842, 1.405, -.066); ax = lambda z: P0 + A(0, 0, z)
def lame(z0, z1, l, e, pte): return lambda P: np.maximum(np.maximum((np.abs(P[:, 0] - P0[0]) * e + np.abs(P[:, 1] - P0[1]) * l) / math.hypot(e, l) - l * e / math.hypot(e, l) * ls(z1 + .001, z1 - pte, P[:, 2]), z0 - P[:, 2]), P[:, 2] - z1)
def losange(z0, z1, l, e, pte, n=9):
    V = [ax(z0)]; T = []
    for j in range(n):
        z = mix(z0, z1 - pte, j / (n - 1)); w = l * (1 - .18 * j / (n - 1))
        for x, y in ((e, 0), (e * .55, -w * .45), (0, -w), (-e * .55, -w * .45), (-e, 0), (-e * .55, w * .45), (0, w), (e * .55, w * .45)): V.append(ax(z) + A(x, y, 0))
    V.append(ax(z1)); V = np.array(V)
    for i in range(8): T.append((0, 1 + (i + 1) % 8, 1 + i)); T.append((len(V) - 1, 1 + (n - 1) * 8 + i, 1 + (n - 1) * 8 + (i + 1) % 8)); T += [t for j in range(n - 1) for t in ((1 + j * 8 + i, 1 + j * 8 + (i + 1) % 8, 9 + j * 8 + (i + 1) % 8), (1 + j * 8 + i, 9 + j * 8 + (i + 1) % 8, 9 + j * 8 + i))]
    return V, np.array(T)[:, ::-1]
v, t = losange(.075, .92, .027, .0065, .09); h.piece('lame', v, t, 'c3ccd6', os='hand_r', mat='metal', tri=999, leger=120, angle=20, bord=.5)
h.champ('garde', lambda P: un(fil(np.stack([P[:, 0], np.abs(P[:, 1] - P0[1]) + P0[1], P[:, 2]], 1), [ax(.064), ax(.068) + A(0, .055, 0), ax(.084) + A(0, .098, 0)], [.013, .010, .013], .004), ell(P, ax(-.125), (.019, .021, .021)), 0), P0 - A(.04, .13, .16), P0 + A(.04, .13, .12), .0045, LAITON, os='hand_r', mat='metal', tri=460, leger=130)
h.champ('poignee', lambda P: cap(P, ax(-.115), .0135, ax(.06), .0150) - .0012 * np.sin(P[:, 2] * 420), P0 - A(.03, .03, .15), P0 + A(.03, .03, .09), .004, CUIR, os='hand_r', mat='cuir', tri=240, leger=60)
B = A(.62, 1.512, -.066)   # bouclier en écu : en garde, l'avant-bras est à l'horizontale et le pouce en haut, donc la pointe vers -Z
def ecu(x, z):   # distance au contour, x le long du bouclier (haut négatif), z en travers
    u = x + .02; w = np.where(u < 0, .215, .215 * np.sqrt(np.clip(1 - (u / .37) ** 2, 0, 1)) ** 1.0); return np.maximum(np.abs(z) - w, np.maximum(-.24 - u, u - .37))
def bou(e0, e1, b0=-9, b1=0):
    def f(P): q = P - B; c = q[:, 1] + .9 * q[:, 0] ** 2 + .25 * (q[:, 2] + .05) ** 2; g = ecu(-q[:, 2], q[:, 0]); return np.maximum(np.maximum(c - e1, e0 - c), np.maximum(g - b1, b0 - g) * .8)
    return f
Z = ((.36, 1.40, -.47), (.84, 1.57, .22)); W = 'lowerarm_l'
h.champ('bouclier', bou(-.004, .012, -9, -.008), *Z, .0042, ROUGE, os=W, tri=700, leger=130, bord=.05, mat='cuir')
h.champ('croix', lambda P: np.maximum(bou(.004, .0155, -9, -.012)(P), np.minimum(np.abs(P[:, 0] - B[0]), np.abs(P[:, 2] - B[2] - .055)) - .032), *Z, .0036, 'e6d9bd', os=W, tri=500, leger=110, bord=.05, mat='cuir')
h.champ('cercle', bou(-.010, .020, -.018, .004), *Z, .0045, ACIER, os=W, tri=900, leger=200, mat='metal', bord=.4)
h.champ('umbo', lambda P: np.maximum(ell(P, B + A(0, .008, .055), (.052, .030, .052)), B[1] - P[:, 1]), (.53, 1.49, -.08), (.67, 1.57, .06), .004, LAITON, os=W, tri=260, leger=80, mat='metal')
if __name__ == '__main__':
    for v in ('lisse', 'facettes'): ecrire(f'{D}/heros-{v}.glb', rig, h.fabrique(v))
