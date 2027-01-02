"""Tenues en 5 parties mélangeables : python tenues.py <UAL1.glb> <dossier> <anny/data> <tenue-sexe> [parties…]
tenues : chevalier-h, chevalier-f, mage-h, mage-f, villageois-f ; parties : tete, corps, bras, jambes, pieds (et arme, chevalier-h). Sortie : <tenue>-<partie>-<sexe>.glb, sur le squelette des têtes et des coiffures (base.py).
Tout est modelé sur l'homme puis reporté sur la femme (gabarit.py) ; seules les coiffes sont faites directement sur chaque tête."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
UAL, D, DATA, QUOI = sys.argv[1:5]; VEUT = sys.argv[5:]; TENUE, SEXE = QUOI.split('-'); F_ = SEXE == 'f'
ARG = sys.argv[:]
if TENUE == 'villageois': sys.argv = ['villageoise.py', UAL, D, DATA, 'corps']; import villageoise as M0
else: sys.argv = ['heros.py', UAL, D, DATA, 'heroique', 'corps']; import heros as M0
sys.argv = ARG
from gabarit import *
from ornements import *
from coiffures import Coiffeur
from pieces import *
PARTS = {k: [] for k in ('tete', 'corps', 'bras', 'jambes', 'pieds', 'arme')}; TEX = {}; DENS = {}; EXTRA = {}
VIOLET, NUIT, TURQ, CREME, CUIR_, LILAS = '4a3a70', '2b2a4c', '246f74', 'd9c9a2', '6b3f24', '75628f'
def prend(L, noms): return [p for p in L if p['nom'].removesuffix('_r') in noms]
def cx(p): q = p['V'].mean(0); return abs(q[0]), q[1]
# ---------- corps nu : sert de gabarit et fait de l'ombre ----------
if TENUE != 'villageois':
    h = M0.h; rig = M0.rig; BOT = M0.BOT; torse, manche = M0.torse, M0.manche; leg = lambda P: fil(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1), [(.088, .93, -.005), (.092, .72, .006), (.089, .54, .004), (.089, .36, -.016), (.089, .10, -.036)], [.083, .074, .057, .050, .036], .03)
    nu = lambda P: un(un(torse(P), manche(P), .03), leg(P), .02); VN, TN = maille(nu, (-.60, .08, -.20), (.60, 1.56, .20), .010); GH = Gabarit(VN, TN.tolist(), (.86, 1.49), (.20, .55), (.10, .90), .178, (1.4405, -.066), rig)
    def pose_(q, e):
        """ramène q à la distance e du corps"""
        q = A(*q)[None]
        for _ in range(6): d = nu(q); g = np.stack([nu(q + k) - nu(q - k) for k in np.eye(3) * .001], 1); g /= np.linalg.norm(g) + 1e-9; q = q - g * (d - e)[:, None]
        return q[0]
if F_:
    if TENUE == 'villageois': t, co, rigF = M0.t, M0.co, M0.rig
    else: t = Tete(DATA, 'f1', True); co = Corps(t, rig, .102); rigF = co.rig
    FN = [q for f in t.G['body'] for a in [[x[0] for x in f]] for q in ((a[0], a[1], a[2]), (a[0], a[2], a[-1])) if len(set(q)) == 3]; C = Coiffeur.corps(t, co)
    if TENUE != 'villageois': GF = Gabarit(co.P0, FN, (.77, 1.35), (.185, .46), (.09, .81), .150, (1.300, -.022), rigF, 3.5); RE = Report(GH, GF, rig, rigF)
else: t = M0.TE; C = Coiffeur.tete(t); rigF = rig
# ---------- épaules : aucune pièce du torse ne laisse de creux quand le bras bouge ----------
def rotule(r, coul, mat, rg):
    """boule pleine centrée sur l'articulation, portée par la clavicule : elle ne change pas de forme quand le bras tourne, quels que soient les bras choisis"""
    c = rg.pos['upperarm_l']; n = len(h.L); h.champ('rotule', lambda P: ell(P, c, (r, r, r)), c - r - .01, c + r + .01, .006, coul, os='clavicle_l', tri=700, mat=mat, miroir=True, bord=.1); L = [fini(p) for p in h.L[n:]]; del h.L[n:]; return L
def raide(p, k, rg=None):
    """k : part du poids des bras rendue à la clavicule (pièces qui ne doivent pas suivre le bras)"""
    rg = rg or rig; o = p['os']
    def os(V):
        W = rg.poids(V, o).copy()
        for c in 'lr':
            for n in ('upperarm_', 'lowerarm_'): x = W[:, rg.ix[n + c]] * k; W[:, rg.ix[n + c]] -= x; W[:, rg.ix['clavicle_' + c]] += x
        return W
    return {**p, 'os': os}
# ---------- pantalon commun : du bassin au mollet ----------
def pantalon(coul, q=None):
    f = lambda P: np.maximum(un(leg(P) - .004 + .015 * ls(.475, .43, P[:, 1]) + .002 * np.sin(P[:, 1] * 130 + P[:, 0] * 60) * ls(.66, .52, P[:, 1]), torse(P, .004), .03), np.maximum(P[:, 1] - .965, .33 - P[:, 1])); n = len(h.L); h.champ('pantalon', f, (-.20, .31, -.15), (.20, .985, .16), .006, coul, tri=3400, mat='tissu'); return h.L[n:]
def nappe(nom, n, m, f, os, coul, **k): a = len(h.L); plaque(h, nom, n, m, f, os, coul, **k); return h.L[a:]
def pose_gemme(*a, **k): n = len(h.L); gemme(h, *a, **k); return h.L[n:]
if TENUE == 'chevalier':
    TEX = dict(botte=BOT.peint(), tunique=M0.tx_tunique, jupe=M0.tx_jupe, ecu=M0.ecu_or(M0.B, M0.EL, M0.EB, M0.EH), **M0.ORNE); DENS = dict(cuirasse=1.3, tabard=1.3, cape=1.1, mailles=.7, manches=.7)
    L = [fini(p) for p in h.L]; h.L = []; tu = prend(L, ('tunique',))[0]
    PARTS['corps'] = [part(tu, lambda V: np.minimum(.160 - np.abs(V[:, 0]), M0.bord_c(V) + .009))] + prend(L, ('jupe', 'ourlet', 'mailles', 'cuirasse', 'galon', 'echarpe', 'ceinture', 'boucle', 'tassette', 'tassette_or', 'tabard', 'tabard_or', 'cape', 'cape_or')); 
    # emmanchure : gousset de mailles qui épouse le corps, et cordon doré posé sur l'arête de la cuirasse
    acier = next(p for p in PARTS['corps'] if p['nom'] == 'cuirasse')['os']
    def os_gousset(V):   # le bord suit la cuirasse (buste), la boule suit l'articulation (clavicule)
        W = acier(V).copy(); u = ls(.160, .205, np.abs(V[:, 0])); W *= (1 - u)[:, None]; i = np.arange(len(V)); W[i, np.where(V[:, 0] > 0, rig.ix['clavicle_l'], rig.ix['clavicle_r'])] += u; return W
    c_ = rig.pos['upperarm_l']; h.champ('gousset', lambda P: un(ell(P, c_, (.076,) * 3), np.maximum(torse(P, .013), np.maximum(.120 - P[:, 0], -M0.emmanchure(P) - .016)), .01), (.10, 1.28, -.20), (.30, 1.56, .12), .005, '8d939b', tri=1500, mat='maille', os=os_gousset, miroir=True, bord=.1)
    def arete(th):
        d = lambda f: A(.262, 1.425, -.06) + .108 * A(-math.cos(f), math.sin(f) * math.cos(th), math.sin(f) * math.sin(th) / .8); a, b = 0., 2.6
        for _ in range(30): m = (a + b) / 2; a, b = (m, b) if M0.cof(d(m)[None])[0] < .021 else (a, m)
        return d(a)
    v, T = tuyau([arete(x) for x in np.linspace(0, 2 * math.pi, 65)], [(.0062, .0062)] * 65, 8, (1, 0, 0), False); h.piece('cordon', v, T, OR, os=acier, tri=9999, mat='metal', miroir=True, bord=.5); M0.plaques(h, M0.cof, acier, .026 if F_ else 0); TEX.update(M0.TX); DENS.update(plastron=1.5, pectoral=1.5, lame1=1.2, lame2=1.2); PARTS['corps'] += [fini(p) for p in h.L]; h.L = []
    for p in PARTS['corps']:   # le ventre de la tunique s'amincit sous les lames, sinon il les perce quand le buste se penche
        if p['nom'] == 'tunique': p['V'] = p['V'] * np.stack([k := mix(1, .86, ls(1.035, 1.07, p['V'][:, 1])), k * 0 + 1, k], 1)
    PARTS['corps'] = [raide(p, 1) if p['nom'] in ('tunique', 'cape', 'cape_or') else p for p in PARTS['corps']]
    PARTS['bras'] = [part(tu, lambda V: V[:, 0] - .200), {**part(tu, lambda V: -.200 - V[:, 0]), 'nom': 'tunique2'}] + prend(L, ('manches', 'ep1', 'ep1_or', 'ep2', 'ep2_or', 'ep3', 'ep3_or', 'canon', 'canon_or', 'gant', 'dos', 'dos_or')); TEX['tunique2'] = TEX['tunique']
    PARTS['jambes'] = [fini(p) for p in pantalon('443b33')] + prend(L, ('greve', 'greve_or', 'genou', 'genou_or')); PARTS['pieds'] = prend(L, ('botte', 'semelle', 'soleret'))
    PARTS['arme'] = prend(L, ('lame', 'poignee', 'virole', 'garde', 'pommeau', 'ecu', 'cercle', 'rivets', 'umbo', 'sangle_main', 'sangle_bras')) + [p for p in L if p['nom'].startswith('poignee') and p['nom'] != 'poignee']
    for p in prend(L, ('gemme', 'chaton')):
        if p['os'] in ('hand_r',): PARTS['arme'].append(p); continue
        x, y = cx(p); PARTS['bras' if y > 1.3 else 'jambes' if y < .7 else 'corps'].append(p)
    vu = {id(p) for q in PARTS.values() for p in q}; print('non classées :', sorted({p['nom'] for p in L if id(p) not in vu} - {'tunique'}))
if TENUE == 'rodeur':
    import rodeur; gant = [p for p in h.L if p['nom'] in ('gant', 'gant_r')]; bottes = [fini(p) for p in h.L if p['nom'] in ('botte', 'semelle', 'botte_r', 'semelle_r')]; tu = [fini(p) for p in h.L if p['nom'] == 'tunique'][0]; h.L = []
    P_, TEX, DENS = rodeur.fabrique(h, rig, M0, GH, nappe, gemme, pantalon, bottes, gant, fini, part, raide, tu, F_); PARTS.update(P_)
if TENUE == 'mage':
    gant = [p for p in h.L if p['nom'] in ('gant', 'gant_r')]; bottes = [fini(p) for p in h.L if p['nom'] in ('botte', 'semelle', 'botte_r', 'semelle_r')]; h.L = []; G = GH
    def osj(V):   # derrière, sous le genou, la robe accompagne le mollet qui se replie
        W = M0.os_jupe(V).copy(); q = .9 * ls(.56, .36, V[:, 1]) * ls(.03, -.10, V[:, 2])
        for c in 'lr': x = W[:, rig.ix['thigh_' + c]] * q; W[:, rig.ix['thigh_' + c]] -= x; W[:, rig.ix['calf_' + c]] += x
        return W
    W_ = {'pelvis': .6, 'spine_01': .4}; bu = None
    def buste(V):
        W = np.zeros((len(V), len(rig.noms))); a = ls(1.16, 1.30, V[:, 1]); b = ls(1.14, 1.04, V[:, 1]); W[:, rig.ix['spine_03']] = a; W[:, rig.ix['spine_01']] = b; W[:, rig.ix['spine_02']] = 1 - a - b; return W
    n0 = len(h.L); h.champ('robe', lambda P: np.maximum(un(torse(P, .008), manche(P, .008), .03), np.maximum(.93 - P[:, 1], np.maximum(np.abs(P[:, 0]) - .222, .080 - np.linalg.norm((P - A(0, 1.545, .01)) * [1, .8, 1], axis=1)))), (-.24, .90, -.17), (.24, 1.54, .16), .005, VIOLET, mat='tissu', tri=3600)
    nappe('plastron', 30, 22, lambda a, t: G.pt('tronc', mix(1.435, 1.03, t), mix(-34, 34, a), .013), buste, NUIT, rebord=(0, 0, 0, 0), miroir=False, mat='tissu', bord=.3)
    def rev(a, t): b = 13 + 20 * math.sin(math.pi * min(1, t * .95 + .05)) ** 1.6 + 8 * (1 - t) ** 3; return G.pt('tronc', mix(1.462, 1.035, t), mix(b, b + 44 - 10 * (1 - t) ** 2, a), .019 + .006 * math.sin(math.pi * a))
    nappe('revers', 20, 26, rev, buste, TURQ, rebord=(1, 1, 1, 1), r=.0066, mat='cuir', bord=.4)
    def pel_(a, t): u = math.radians(mix(28, 332, a)); q = (math.sin(u) * mix(.084, .205 if F_ else .190, t), 1.53 - .05 * t - .16 * t * abs(math.cos(u)) ** 2, -.010 + math.cos(u) * mix(.082, .150, t)); return pose_(q, .026 + .014 * t + .004 * math.sin(a * 46) * t)
    pc = {}
    def pel(a, t):   # moyenne des voisins : sans elle, le tissu se replie sur lui-même au-dessus de l'épaule
        def q(i, j): k = (round(min(max(i, 0), 1), 5), round(min(max(j, 0), 1), 5)); pc[k] = pc.get(k) if k in pc else pel_(*k); return pc[k]
        return pose_(sum(w * q(a + i / 89, t + j / 13) for i, j, w in ((0, 0, .2), (2, 0, .15), (-2, 0, .15), (4, 0, .1), (-4, 0, .1), (0, 1, .1), (0, -1, .1), (2, 1, .05), (-2, -1, .05))), .024 + .014 * t) * .35 + .65 * sum(w * q(a + i / 89, t + j / 13) for i, j, w in ((0, 0, .2), (2, 0, .15), (-2, 0, .15), (4, 0, .1), (-4, 0, .1), (0, 1, .1), (0, -1, .1), (2, 1, .05), (-2, -1, .05)))
    nappe('pelerine', 90, 14, pel, lambda V: rig.poids(np.array([pose_(v, .008) for v in V])), NUIT, rebord=(1, 0, 1, 1), r=.0052, miroir=False, mat='tissu', bord=.3)
    def col(a, t): u = math.radians(mix(38, 322, a)); r = mix(.086, .116 + .012 * math.cos(u - math.pi), t ** .8); return A(math.sin(u) * r, 1.500 + .098 * t * mix(.75, 1, abs(math.sin(u / 2))) , .002 + math.cos(u) * r * .98)
    nappe('col', 44, 7, col, {'spine_03': .6, 'neck_01': .4}, VIOLET, rebord=(1, 0, 1, 1), r=.0046, miroir=False, mat='tissu', bord=.4)
    def jup(a, t, e=0, pl=1, l=.74): u = math.radians(a); r = 1 + .62 * t ** 1.1; f = pl * (.024 * math.sin(u * 11) + .009 * math.sin(u * 5 + 1)) * t ** .8; return A(math.sin(u) * (.176 * r + f + e), .972 - l * t, -.012 + math.cos(u) * (.137 * r + .03 * t + f + e))
    nappe('jupe_m', 110, 16, lambda a, t: jup(mix(21 + 9 * t, 339 - 9 * t, a), t, 0, 1, .74 + .012 * math.sin(a * 40)), osj, VIOLET, e=.004, rebord=(1, 0, 1, 1), r=.0048, miroir=False, mat='tissu', bord=.3)
    nappe('basque', 90, 7, lambda a, t: jup(mix(30, 330, a), t * .36, .012 + .006 * t, .5) + A(0, -.018 * cr(a * 9 % 1, .16) * t, 0), osj, TURQ, e=.004, rebord=(1, 0, 1, 1), r=.0042, miroir=False, mat='tissu', bord=.3)
    nappe('tablier', 16, 16, lambda a, t: jup(mix(-15, 15, a) * (1 + .15 * t), t * (.80 + .07 * cr(a, .3)), .012, .0) + A(0, 0, .010 * t), osj, NUIT, e=.004, rebord=(1, 0, 1, 1), r=.0046, miroir=False, mat='tissu', bord=.3)
    nappe('ceinture_m', 64, 7, lambda a, t: G.pt('tronc', mix(1.058, .962, t) + .010 * math.cos(math.radians(360 * a)) * -1, 360 * a, .026 + .004 * math.sin(math.pi * t)), W_, CUIR_, e=.006, rebord=(1, 1, 0, 0), r=.0040, ferme=True, miroir=False, mat='cuir', bord=.5)
    z0 = float(G.pt('tronc', 1.01, 0, .026)[2]); v, T = tuyau([A(math.sin(a) * .050, 1.002 + math.cos(a) * .046, z0 + .008) for a in np.linspace(0, 2 * math.pi, 41)], [(.0105, .0070)] * 41, 10, (0, 0, 1), False); h.piece('boucle', v, T, OR, os=W_, tri=9999, mat='metal', bord=.5); gemme(h, (0, 1.002, z0 + .006), (0, 0, 1), .0215, W_, False)
    # grimoire à gauche, fioles à droite
    R_ = rot('y', 72) ; B_ = G.pt('tronc', .96, 74, .050); B_[1] = .905; h.champ('livre', lambda P: boi(P, B_, (.052, .066, .019), .006, R_), B_ - .10, B_ + .10, .0042, '7d2f2c', os='pelvis', tri=900, mat='cuir', bord=.6)
    K = []
    for s in (1, -1):
        for q in (1, -1): K.append((s, q))
    h.champ('coins', lambda P: np.maximum(boi(P, B_, (.0545, .0685, .0215), .006, R_), .040 - np.minimum(99, np.abs(((P - B_) @ R_)[:, 0]) + np.abs(((P - B_) @ R_)[:, 1]) - .050)), B_ - .10, B_ + .10, .0036, OR, os='pelvis', tri=1200, mat='metal', bord=.5)
    for k, (an, co_) in enumerate(((-62, '2f9a5a'), (-80, 'b8352f'), (-98, '2f78c4'))):
        b = G.pt('tronc', .96, an, .040); ax = [b + A(0, y, 0) for y in (-.072, -.066, -.050, -.022, -.008, .012)]; v, T = tuyau(ax, [.007, .0150, .0172, .0150, .0072, .0072], 14, (0, 0, 1)); h.piece('fiole', v, T, co_, os='pelvis', tri=9999, mat='oeil', bord=.2); v, T = tuyau([b + A(0, y, 0) for y in (.008, .010, .024, .026)], [.0078, .0098, .0098, .006], 12, (0, 0, 1)); h.piece('bouchon', v, T, 'a97c46', os='pelvis', tri=9999, mat='bois'); v, T = tuyau([b + A(math.sin(q) * .0170, -.040, math.cos(q) * .0170) for q in np.linspace(0, 6.2832, 21)], [.0026] * 21, 6, bouts=False); h.piece('bouchon', v, T, CUIR_, os='pelvis', tri=9999, mat='cuir')
    PARTS['corps'] = [raide(p, .75) if p['nom'][:8] == 'pelerine' else p for p in map(fini, h.L)]; h.L = []
    # bras : trois bouffants serrés par des liens, poignet brodé évasé
    X_ = (.186, .372, .462, .552); HT = (.040, .028, .022) if F_ else (.024, .021, .018)
    def bouf(a, t):
        k = min(2, int(t * 3)); u = t * 3 - k; x = mix(X_[k], X_[k + 1], u); q = math.sin(math.pi * u) ** .62 if 0 < u < 1 else 0; g = a * 2 * math.pi; o = A(x, 1.4405, -.066); return o + A(1, *[mix(.4, 1, min(1, u / .14) ** .6) if k == 0 else 1] * 2) * (G.pt('bras', x, 360 * a, .008 + HT[k] * q * (1 + .16 * math.sin(g * 9 + k * 2 + 3 * u) + .10 * math.sin(g * 4 + k)) - .006 * max(0, -math.sin(g)) * q) - o)   # le haut se referme vers l'os : pas de trou visible à l'épaule
    nappe('bouffant', 72, 34, bouf, None, LILAS, e=.003, rebord=(0, 0, 0, 0), ferme=True, mat='tissu', bord=.35)
    for x in X_[1:3]: nappe('lien_b', 40, 5, lambda a, t: G.pt('bras', x + .013 * (2 * t - 1), 360 * a, .0125 + .003 * math.sin(math.pi * t)), None, CUIR_, e=.004, rebord=(1, 1, 0, 0), r=.0030, ferme=True, mat='cuir')
    nappe('poignet', 48, 12, lambda a, t: (lambda x, r, u: A(x, 1.4405 + math.sin(u) * r, -.066 + math.cos(u) * r))(mix(.540, .748 + .020 * max(0, math.sin(6.2832 * a)) ** 4, t), float(np.interp(t, [0, .2, .7, 1], [.0625, .0590, .0520, .0640])), 6.2832 * a), 'lowerarm_l', TURQ, e=.005, rebord=(1, 1, 0, 0), r=.0048, ferme=True, mat='cuir', bord=.4)
    gemme(h, (.625, 1.4405 + .0575, -.066), (0, 1, 0), .0115, 'lowerarm_l'); PARTS['bras'] = [fini(p) for p in h.L] + [{**p, 'coul': '54301f'} for p in gant]; h.L = []
    # jambes : pantalon ajusté, sangles à boucle, genouillère de cuir
    pantalon('3a3048')
    for y in (.755, .690):
        nappe('sangle_c', 40, 5, lambda a, t: G.pt('jambe', y - .030 * (t - .5) + .012 * math.sin(6.2832 * a), 360 * a, .0095), 'thigh_l', CUIR_, e=.004, rebord=(0, 0, 0, 0), ferme=True, mat='cuir', bord=.6); p = G.pt('jambe', y + .006, 30, .017); v, T = tuyau([p + A(math.cos(a) * .017, math.sin(a) * .018, -math.cos(a) * .008) for a in np.linspace(0, 6.2832, 21)], [.0036] * 21, 7, (0, 0, 1), False); h.piece('boucle_c', v, T, OR, os='thigh_l', tri=9999, mat='metal', miroir=True, bord=.4)
    def gen(a, t): k = cr(a, .15); v = 2 * t - 1; return G.pt('jambe', .545 - v * (.050 + .035 * k), mix(-82, 82, a), .020 + .012 * k * (1 - v * v) - .006 * v * v)
    nappe('genou_m', 30, 11, gen, {'thigh_l': .45, 'calf_l': .55}, CUIR_, rebord=(1, 1, 1, 1), r=.0044, mat='cuir'); PARTS['jambes'] = [fini(p) for p in h.L]; h.L = []
    # bottes : cuir violet, revers à pointes, bout et bride dorés
    ra = lambda y: float(np.interp(y, [.085, .14, .24, .34, .42, .47], [.037, .0385, .049, .060, .0725, .075])); az = lambda y: float(np.interp(y, [.085, .14, .24, .34, .47], [-.040, -.036, -.027, -.024, -.008]))
    nappe('revers_b', 56, 7, lambda a, t: (lambda y, u: A(.089 + math.sin(u) * (ra(y) + .006 + .004 * t), y, az(y) + math.cos(u) * (ra(y) + .006 + .004 * t)))(.466 - t * (.055 + .040 * cr(a * 4 % 1, .22)), 6.2832 * a), 'calf_l', TURQ, e=.004, rebord=(1, 1, 0, 0), r=.0038, ferme=True, mat='cuir', bord=.5)
    def bou(P): u, X, w, _ = BOT.plan(P); return np.maximum(np.maximum(BOT.dessus(P) - .0055, .80 + .05 * np.cos(X * 60) * -1 + .05 - u), np.maximum(np.maximum((u - 1.012) * BOT.L, P[:, 1] - mix(.068, .052, ls(.95, 1.0, u))), BOT.base(u) + .003 - P[:, 1]))
    h.champ('bout', bou, (.0, .0, .05), (.19, .11, .20), .0034, OR, tri=1400, os=BOT.poids(rig), miroir=True, mat='metal', bord=.6)
    nappe('bride', 40, 5, lambda a, t: (lambda y, u: A(.089 + math.sin(u) * (ra(y) + .0075), y + .012 * math.cos(u), az(y) + math.cos(u) * (ra(y) + .0075)))(.150 - .026 * (t - .5), 6.2832 * a), 'calf_l', CUIR_, e=.004, rebord=(1, 1, 0, 0), r=.0024, ferme=True, mat='cuir'); PARTS['pieds'] = [{**p, 'coul': '40325a'} if p['nom'][:5] == 'botte' else p for p in bottes] + [fini(p) for p in h.L]; h.L = []
    def tx_entrelacs(x, c, H, ph):
        """tresse de rubans qui passent dessus, dessous"""
        u, v = x.uv[:, 0] * 7, x.uv[:, 1] * 11; p, q = u + v, u - v; a, b = np.abs(p % 1 - .5), np.abs(q % 1 - .5); d = ((np.floor(p) + np.floor(q)) % 2 > 0); w = np.where(d, a, b); w2 = np.where(d, b, a); m = np.maximum(ls(.34, .28, w), ls(.34, .28, w2) * .8); o = ls(.28, .36, w) * ls(.50, .40, w) * .5
        return (c * (.55 + .65 * m - o)[:, None], H + .0022 * m) if ph else (mix(c, srgb('5d7fc0'), (.55 * m)[:, None]), H)
    def tx_bas(nu, v0=.80, v1=.97, haut=False):
        def tx(x, c, H, ph):
            u, v = x.uv[:, 0], x.uv[:, 1]; m = motif((u * nu) % 1 * 2 - 1, 1 - 2 * (v - v0) / (v1 - v0)); c = c if ph else c * mix(1.15, .68, v)[:, None]; return grave(x, c, H, ph, m)
        return tx
    TEX = dict(botte=BOT.peint(), plastron=tx_entrelacs, revers=tx_grille(1, .04, .96), jupe_m=tx_bas(9, .74, .97), basque=tx_grille(9, .12, .92), tablier=tx_grille(1, .25, .97), poignet=tx_grille(3, .10, .92), pelerine=tx_bas(9, .38, .95)); DENS = dict(revers=1.3, plastron=1.2, livre=.8)
if TENUE == 'villageois':
    TEX = {**M0.TEX}; L = [fini(p) for p in M0.h.L]; x_ = lambda V: np.abs(V[:, 0]); ch = [p for p in L if p['nom'] == 'chemise'][0]; g = [p for p in L if p['nom'] == 'chemise_galon']; pe_ = [p for p in L if p['nom'] == 'peau'][0]
    def ote_uv(p): return p
    W0 = pe_['os'](pe_['V']); kd = cKDTree(pe_['V']); pe_['os'] = lambda V: W0[kd.query(V)[1]]; cP = pe_['peint'](pe_['V'], None); pe_['peint'] = lambda V, b: cP[kd.query(V)[1]]; pe_['morph'] = None; pe_['normales'] = None; pe_['angle'] = 180
    PARTS['corps'] = [part(ch, lambda V: .182 - x_(V))] + [p for p in g if x_(p['V']).max() < .17] + prend(L, ('corset', 'corset_galon', 'lacet', 'jupon', 'jupe', 'ourlet', 'echarpe', 'noeud_e', 'pan', 'bourse', 'cordon', 'pendentif'))
    PARTS['bras'] = [part(ch, lambda V: x_(V) - .160)] + [p for p in g if x_(p['V']).max() >= .17] + [part(pe_, lambda V: np.minimum(x_(V) - .245, V[:, 1] - 1.0))] + prend(L, ('bandes', 'brassard', 'brassard_galon', 'sp1', 'sp1_or', 'sp2', 'sp2_or'))
    PARTS['jambes'] = [part(pe_, lambda V: np.minimum(1.0 - V[:, 1], V[:, 1] - .24))]; PARTS['pieds'] = prend(L, ('botte', 'semelle', 'revers', 'sangles'))
    for p in prend(L, ('gemme', 'chaton')): PARTS['bras' if cx(p)[1] > 1.15 else 'corps'].append(p)
    vu = {p['nom'] for q in PARTS.values() for p in q}; print('non classées :', sorted({p['nom'] for p in L} - vu)); DENS = dict(brassard=1.4, corset=1.2, peau=1.35); h = M0.h
# ---------- report sur la femme ----------
if F_ and TENUE != 'villageois':
    ZONE = {**dict.fromkeys(('tunique', 'tunique2', 'manches', 'cuirasse', 'galon', 'gousset', 'cordon', 'robe', 'pelerine', 'bouffant'), 'epaule'), **dict.fromkeys(('echarpe', 'col'), 'cou'), **dict.fromkeys(('ep1', 'ep2', 'ep3', 'canon', 'lien_b', 'poignet'), 'bras'), 'dos': 'main', 'pantalon': 'hanche', **dict.fromkeys(('botte', 'semelle', 'soleret', 'greve', 'revers_b', 'bout', 'bride'), 'pied'), **dict.fromkeys(('genou', 'genou_m', 'sangle_c', 'boucle_c'), 'jambe')}
    if TENUE == 'chevalier':
        from coffre import Coffre; RE.coffre = Coffre(RE, M0.cof); ZONE.update(dict.fromkeys(('cuirasse', 'cordon', 'plastron', 'pectoral', 'lame1', 'lame2', 'courroie', 'boucle_f', 'rivets_c'), 'coffre'))
    if TENUE == 'rodeur':
        from coffre import Coffre, coffre; RE.coffre = Coffre(RE, coffre(M0.torse, arete=0), 0); ZONE.update(dict.fromkeys(('gilet', 'cordon', 'sangle_v', 'bando', 'gaine', 'manche_c', 'garde_c', 'boucle_f', 'ceinture_m'), 'coffre')); ZONE.update(dict.fromkeys(('manche', 'plaque_b'), 'bras')); ZONE.update(dict.fromkeys(('cuissard', 'sangle_c', 'boucle_c', 'genou_m'), 'jambe')); ZONE.update(dict.fromkeys(('boucle_b', 'bride', 'revers_b'), 'pied'))
    for k, L in PARTS.items():
        q = []
        for p in L:
            n = p['nom'].removesuffix('_r').removesuffix('_or')
            if n == 'gant': continue
            x, y = cx(p); z = ZONE.get(n) or ('coffre' if TENUE == 'chevalier' and k == 'corps' and n in ('gemme', 'chaton') and y > 1.2 else 'bras' if n in ('gemme', 'chaton') and y > 1.3 else 'jambe' if n in ('gemme', 'chaton') and y < .7 else 'tronc'); q.append(RE.passe(p, z, h))
        def mince(p):   # haut de manche plus mince sous l'épaulière, sinon la maille la perce
            V = p['V'].copy(); k = mix(.84, 1, ls(.235, .30, np.abs(V[:, 0]))); V[:, 1] = GF.ab[0] + (V[:, 1] - GF.ab[0]) * k; V[:, 2] = GF.ab[1] + (V[:, 2] - GF.ab[1]) * k; return {**p, 'V': V}
        if k == 'bras': q = [mince(p) if p['nom'].removesuffix('_r') in ('manches', 'tunique', 'tunique2', 'manche') else p for p in q]
        if k == 'corps':
            q = [{**p, 'V': adoucit(p['V'], p['T'], 3)} if p['nom'] == 'cuirasse' else p for p in q]
            for p in q:
                if p['nom'][:3] == 'col': p['V'] = (p['V'] - A(0, 0, -.025)) * A(1.14, 1, 1.20) + A(0, 0, -.025)   # la place des cheveux
            fond = next(p for p in q if p['nom'] in ('tunique', 'robe')); q = [ecarte(p, fond, {'pelerine': .010, 'pelerine_or': .012, 'revers': .009, 'plastron': .004}[p['nom']]) if p['nom'] in ('pelerine', 'pelerine_or', 'revers', 'plastron') else p for p in q]
            pl = next((p for p in q if p['nom'] == 'pelerine'), None)
            if pl:   # sous la pèlerine, la robe bouge avec elle : sinon elle la traverse quand le bras descend
                V = fond['V']; d, i = cKDTree(pl['V']).query(V, 4); g = 1 / (d + 1e-4); Wp = (pl['os'](pl['V'])[i] * g[:, :, None]).sum(1) / g.sum(1)[:, None]; u = ls(.055, .022, d[:, 0])[:, None]; Wr = mix(fond['os'](V), Wp, u)
                q = [{**p, 'os': (lambda W: lambda V_: W)(Wr)} if p is fond else p for p in q]
        PARTS[k] = [{**p, 'V': adoucit(p['V'], p['T'], 4)} if p['nom'][:3] == 'dos' and '_or' not in p['nom'] else p for p in q]
    # ses propres mains, gantées
    Q0 = [[a[0] for a in f] for f in t.G['body']]; P0 = co.P0; h.rig = rigF; cg = next((p['coul'] for p in gant), '') if TENUE == 'mage' else '55321b'; cg = '54301f' if TENUE == 'mage' else cg
    for c in (1, -1): q = [f for f in Q0 if (P0[f][:, 0] * c).min() > .555]; i = np.unique(np.concatenate(q)); r = np.zeros(len(P0), int); r[i] = np.arange(len(i)); V, T, _, N = t.lisse(P0[i], [[r[a] for a in f] for f in q], np.zeros((sum(map(len, q)), 2))); W = co.W0[i][cKDTree(P0[i]).query(V)[1]]; h.L = []; h.piece('gant' + ('' if c > 0 else '_r'), V + N * .0020, T, cg, os=(lambda W: lambda V_: W)(W), mat='cuir', tri=10 ** 9, normales=N, bord=.12); PARTS['bras'] += h.L
# ---------- coiffes, faites sur chaque tête (en dm de MakeHuman) ----------
O_ = A(0, 7.55, .05)
def rayon(a, ph):
    """distance du centre à la surface du crâne, moyenne de quelques voisins"""
    L = []
    for da, dp in ((0, 0), (.12, 0), (-.12, 0), (0, .12), (0, -.12)): d = A(math.sin(a + da) * math.cos(ph + dp), math.sin(ph + dp), math.cos(a + da) * math.cos(ph + dp)); x = C.B.ray_cast(Vector(O_), Vector(d), 3)[3]; L.append(x or 1.)
    return sum(L) / len(L)
def coque(a, ph, e): d = A(math.sin(a) * math.cos(ph), math.sin(ph), math.cos(a) * math.cos(ph)); return O_ + d * (rayon(a, ph) + e)
bombe = lambda ph: .15 + .05 * max(0, math.sin(ph)) + .09 * max(0, math.sin(ph)) ** 8
def a_hauteur(a, y, e):
    ph = 0
    for _ in range(6): q = coque(a, ph, e); ph += (y - q[1]) / 1.0 * .8
    return ph
h.L = []; h.rig = rigF; mo = t.monde
if TENUE == 'rodeur': import rodeur; rodeur.capuche(h, t, C, mo, coque, a_hauteur, rigF, F_); TEX.update(rodeur.TXT); EXTRA['tete'] = dict(coiffe=[0, 0, 0, -1])
if TENUE == 'chevalier' and 'nasal' not in sys.argv:   # heaume à joues et ailettes (02/01)
    import heaume; heaume.heaume(h, t, C, mo, coque, a_hauteur, rigF, F_); TEX.update(heaume.TX); DENS.update(timbre=1.3, joues=1.3); EXTRA['tete'] = dict(coiffe=[0, 0, 0, -1])
elif TENUE == 'chevalier':   # premier casque, à nasal et camail : gardé pour plus tard (reserve-casque-nasal-*.glb ; « python tenues.py … chevalier-h tete nasal »)
    yr = lambda a: float(np.interp(abs((a + math.pi) % (2 * math.pi) - math.pi), [0, .5, 1.0, 1.6, 2.4, 3.2], [7.74, 7.72, 7.56, 7.50, 7.20, 7.05]))
    PH = {k: a_hauteur(2 * math.pi * k / 64, yr(2 * math.pi * k / 64), .15) for k in range(65)}; phr = lambda a: PH[int(round(a / (2 * math.pi) * 64)) % 64]
    nappe('timbre', 64, 16, lambda a, t_: mo(coque(2 * math.pi * a, mix(phr(2 * math.pi * a), math.pi / 2, min(.995, t_)), bombe(mix(phr(2 * math.pi * a), math.pi / 2, t_)))), 'Head', ACIER_, e=.004, rebord=(0, 0, 0, 0), ferme=True, miroir=False)
    def arc(x0, w, e):
        """bande d'avant en arrière, à l'écart x0 du milieu"""
        def f(a, t_): x = x0 + w * (a - .5) * 2; th = mix(.20, math.pi + .46, t_) if x0 == 0 else mix(.26, math.pi + .30, t_); d = un_(A(x * (1 - .25 * abs(2 * t_ - 1)), math.sin(th), math.cos(th))); an = math.atan2(d[0], d[2]); ph = math.asin(d[1]); return mo(coque(an, ph, bombe(ph) + e))
        return f
    nappe('arete', 7, 40, arc(0, .135, .035), 'Head', '6f7785', e=.004, rebord=(0, 0, 1, 1), r=.0038, miroir=False); nappe('cote', 5, 36, arc(.56, .075, .022), 'Head', OR, e=.003, rebord=(0, 0, 0, 0), miroir=True, bord=.6)
    def bd(a, t_): u = 2 * math.pi * a; ph = phr(u); q = coque(u, ph, .15); d = un_((q - O_) * [1, 0, 1]); return mo(q + d * (.085 - .03 * (2 * t_ - 1) ** 2) + A(0, mix(.17, -.10, t_), 0))
    nappe('bandeau', 72, 6, bd, 'Head', '6f7785', e=.005, rebord=(1, 1, 0, 0), r=.0042, ferme=True, miroir=False)
    zf = lambda x, y: (lambda r: r[0][2] if r[0] is not None else 1.3)(C.B.ray_cast(Vector((x, y, 4)), Vector((0, 0, -1))))
    def nas(a, t_): y = mix(7.80, t.nez[1] + .10, t_); w = mix(.15, .105, t_) + .05 * ls(.82, 1, t_); x = w * (2 * a - 1); return mo(A(x, y - .05 * abs(2 * a - 1) * t_, max(zf(0, y), zf(0, y - .1), zf(0, y + .08)) + .13 - .05 * (2 * a - 1) ** 2))
    nappe('nasal', 7, 14, nas, 'Head', '6f7785', e=.005, rebord=(1, 0, 1, 1), r=.0036, miroir=False)
    def cam(a, t_): u = math.radians(mix(40, 320, a) if F_ else mix(52, 308, a)); q = coque(u, phr(u % (2 * math.pi)), .13); r0 = math.hypot(q[0], q[2] - O_[2]); y = mix(q[1], 6.30 + .05 * math.sin(a * 50), t_); r = max(r0 * (1 - t_ * .1), mix(r0, mix(.90 if F_ else 1.08, 1.06 if F_ else 1.17, abs(math.sin(u)) ** .7), min(1, t_ * 1.8))) + .02 * math.sin(a * 46) * t_; return mo(A(math.sin(u) * r, y, O_[2] - .05 * t_ + math.cos(u) * r))
    def oc(V): W = np.zeros((len(V), len(rigF.noms))); y0, y1 = mo(A(0, 6.2, 0))[1], mo(A(0, 7.0, 0))[1]; k = .55 * ls(y1, y0, V[:, 1]); W[:, rigF.ix['Head']] = 1 - k; W[:, rigF.ix['neck_01']] = k; return W
    nappe('camail', 80, 18, cam, oc, '8d939b', e=.004, rebord=(1, 0, 1, 1), r=.0036, miroir=False, mat='maille', bord=.1); gemme(h, mo(coque(0, phr(0), .30) + A(0, .03, 0)), (0, .15, 1), .0120, 'Head', False)
    EXTRA['tete'] = dict(coiffe=[0, 0, 0, -1])   # cache toute la chevelure
if TENUE == 'mage':
    yr = lambda a: mix(7.30, 7.86, .5 + .5 * math.cos(a)); PH = {k: a_hauteur(2 * math.pi * k / 64, yr(2 * math.pi * k / 64), .20) for k in range(65)}; an_ = lambda a: int(round(a * 64)) % 64; base_ = [coque(2 * math.pi * k / 64, PH[k], .20) for k in range(64)]; ce = np.mean(base_, 0); I_ = lambda a: mix(base_[int(a * 64) % 64], base_[(int(a * 64) + 1) % 64], a * 64 % 1); up = un_(A(0, 1, -.27))
    def aile(a, t_): u = 2 * math.pi * a; q = I_(a % 1); d = un_((q - ce) - up * ((q - ce) @ up)); return mo(q + d * 1.28 * t_ + up * (.20 * math.cos(2 * u + .5) * t_ ** 1.6 - .16 * t_ ** 2 + .05 * math.sin(5 * u) * t_ ** 2 + .03))
    nappe('aile', 84, 9, aile, 'Head', VIOLET, e=.005, rebord=(1, 0, 0, 0), r=.0056, ferme=True, miroir=False, mat='tissu', bord=.5)
    def cone(a, t_):
        q = I_(a % 1); d = (q - ce) - up * ((q - ce) @ up); u = 2 * math.pi * a; l = 3.9 * t_; k = float(ls(.30, 1, t_)); c = ce + up * (l - 1.15 * k ** 1.8) + A(.42 * k, 0, -1.75 * k ** 1.4); pl = math.sin(t_ * 24 + .9 * math.sin(u + 1)) * .075 * float(ls(.10, .30, t_)) * float(ls(1, .8, t_)); w = (1 - t_) ** .88 * (1 + .10 * math.sin(math.pi * min(1, t_ * 2.2))) + pl + .012; bi = -d @ A(0, 0, 1) * .55 * k * A(0, 1, 0); return mo(c + d * w + bi * w)
    nappe('cone', 64, 44, cone, 'Head', VIOLET, e=.004, rebord=(0, 0, 0, 0), ferme=True, miroir=False, mat='tissu', bord=.5)
    def rub(a, t_): q = I_(a % 1); d = un_((q - ce) - up * ((q - ce) @ up)); return mo(q + d * (.065 - .02 * (2 * t_ - 1) ** 2) + up * mix(.44, .03, t_))
    nappe('ruban', 72, 6, rub, 'Head', CUIR_, e=.004, rebord=(1, 1, 0, 0), r=.0040, ferme=True, miroir=False, mat='cuir', bord=.5); gemme(h, mo(base_[0] + up * .24 + A(0, 0, .07)), (0, .2, 1), .0200, 'Head', False)
    def tx_cone(x, c, H, ph):
        u, v = x.uv[:, 0], x.uv[:, 1]; m = motif((u * 4 + .5) % 1 * 2 - 1, 1 - 2 * (v - .12) / .24); g = np.stack([u * 14, v * 9], 1); i = np.floor(g); al = (np.sin(i @ A(12.9, 78.2)) * 43758.5) % 1; d = g - i - .5; an = np.arctan2(d[:, 1], d[:, 0]); e = ls(.20, .13, np.hypot(d[:, 0], d[:, 1]) * (1 + .45 * np.cos(an * 5))) * (al > .62) * (v > .40) * (v < .92); c = c if ph else c * mix(1.1, .75, v)[:, None]; return grave(x, c, H, ph, np.maximum(m, e))
    TEX.update(cone=tx_cone, aile=tx_bas(14, .52, .95)); ch_ = Chaine(rigF, heros_ech(F_)); W = rigF.poids(np.zeros((1, 3)), 'Head'); z = lambda p: ch_(mo(p)[None], W)[0]; p0, p1, p2 = (z(base_[k] + up * .16) for k in (0, 21, 43)); n = np.cross(p1 - p0, p2 - p0); n = un_(n) * np.sign(n[1]); EXTRA['tete'] = dict(coiffe=[*np.round(n, 5).tolist(), round(float(n @ p0), 5)])
PARTS['tete'] = h.L; h.L = []
ro = dict(mage=(.053 if F_ else .069, VIOLET, 'tissu'), villageois=(.043, None, 'peau')).get(TENUE)
if ro and ro[1] is None: ro = (ro[0], 'fff0cc', 'tissu')   # la chemise, plus claire : l'ombre peinte la fonce
print('épaule', rigF.pos['upperarm_l'], ro); PARTS['corps'] += rotule(*ro, rigF) if ro else []; h.L = []
# ---------- écriture : une partie = un fichier ; le corps et le reste de la partie font l'ombre peinte ----------
class Mains:
    M = {**{f'{d}_0{k}': rot('z', -a * (1 + .18 * i)) for i, d in enumerate(DOIGTS_) for k, a in ((1, 14), (2, 24), (3, 16))}, 'thumb_01': np.eye(3), 'thumb_02': rot('z', -8), 'thumb_03': rot('z', -12)}; rig = rigF; from prise import Prise; noeuds = Prise.noeuds
repos = Mains().noeuds(); ar = lambda q: {k: np.round(v, 4).tolist() for k, v in q.items()}; MA = dict(repos=ar(repos), **({} if F_ else dict(prise=ar(M0.PR.noeuds())))); CHA = Chaine(rigF, heros_ech(F_)); TAILLE = dict(corps=1792, bras=1536, arme=1024)
for k, L in PARTS.items():
    if not L or (F_ and k == 'arme') or (VEUT and k not in VEUT): continue
    print('---', k, sum(len(p['T']) for p in L)); h.rig = rigF; h.L = []
    if F_: h.piece('_corps', co.P0, FN, 'ffffff', os=lambda V: co.W0[:len(V)], tri=10 ** 9); h.ech_m = .102
    else: h.piece('_corps', VN, TN, 'ffffff', tri=10 ** 9)
    h.L[0]['V'] = h.L[0]['V']; h.L += L; fabrique_peinte(h, CHA, f'{D}/{TENUE}-{k}-{SEXE}.glb', repos, Z=TAILLE.get(k, 1024), dens=DENS, tex=TEX, extra={**EXTRA.get(k, {}), **(dict(mains=MA) if k == 'corps' else {})}, BM=.01)
