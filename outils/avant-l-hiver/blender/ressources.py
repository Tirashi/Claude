# Ressources des paliers 1 et 2 (28/12) : engrenage, paquets de recherche (I à VI), sable siliceux, verre, circuit, aimant, batterie ;
# des paliers 3 et 4 (31/12) : acier, poutre, silicium, semi-conducteur, plastique, résine, fibre de carbone, microcontrôleur ;
# des paliers 5 et 6 (31/12) : uranium, combustible, câble, moteur linéaire, grimpeur, terres rares, supraconducteur, processeur, module, cœur.
# Objets d'environ 0,36 case, vus de loin et par centaines sur les tapis, et photographiés pour les icônes des menus : une silhouette et une
# couleur propres à chacun, moins de 800 triangles, aucune transparence. Mêmes formes que dans les postes des assembleuses (nb6._formes_asm).
import math
from lib import *
from lib import _obj, _m
from objets import _caisse, _morceaux
PAL.update(sableS=('#d3b873', .95), sableF=('#a98f52', .95),
    verreO=('#8fd8e6', .12, .1), verreT=('#4fb3c4', .15, .1), reflet=('#d8f6fb', .1), carteV=('#2f9a5a', .5), carteF=('#1f6e40', .55),
    aimantR=('#c8332a', .4, .05), celJ=('#e0b23a', .4, .1), dore=('#e0b050', .35, .3))
pi = math.pi

def couronne(ext, trou, x, y, z, h, m, nom='couronne'):
    """anneau à contour quelconque : ext et trou = même nombre de points (x, z), de y à y + h ; le trou est un vrai trou"""
    bm = bmesh.new(); n = len(ext); V = [[bm.verts.new(G(x + a, yy, z + b)) for (a, b) in P] for P in (ext, trou) for yy in (y, y + h)]
    eb, eh, tb, th = V
    for i in range(n):
        j = (i + 1) % n
        for f in ((eb[i], eb[j], eh[j], eh[i]), (tb[j], tb[i], th[i], th[j]), (eh[i], eh[j], th[j], th[i]), (eb[j], eb[i], tb[i], tb[j])): bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return _obj(bm, nom, _m(m))
def rond(r, n, a0=0): return [(r * math.cos(a0 + i * 2 * pi / n), r * math.sin(a0 + i * 2 * pi / n)) for i in range(n)]

def roue(x, y, z, R, h, dents, m, alesage=True, a0=0, bras=5):
    """roue dentée à bras : couronne dentée, moyeu percé, bras ; mêmes proportions que Forme_engrenage (10 dents, creux aux trois quarts)"""
    ext, tr = [], []; p = 2 * pi / dents
    for k in range(dents):
        for da, r in ((-.29, .8), (-.16, 1), (.16, 1), (.29, .8)):
            a = a0 + (k + da) * p; ext.append((R * r * math.cos(a), R * r * math.sin(a))); tr.append((R * .6 * math.cos(a), R * .6 * math.sin(a)))
    couronne(ext, tr, x, y, z, h, m, 'roueD')
    couronne(rond(R * .33, 12), rond(R * .15, 12), x, y - h * .12, z, h * 1.24, m, 'moyeuD')
    for k in range(bras):
        a = a0 + k * 2 * pi / bras; box(R * .36, h * .55, R * .17, x + R * .46 * math.cos(a), y + h * .22, z + R * .46 * math.sin(a), m, 0, 'brasD', ry=-a)

def r_engrenage(x=0, z=0):
    roue(x, .012, z, .19, .075, 10, 'acierC')

# ---- paquets de recherche (forme C choisie le 29/12) : une cellule lumineuse. La couleur ET le nombre de bagues disent le palier, de I à VI.
PAL.update(lue1=('#e0201a', .3, 0, '#ff0c06', .7), lue2=('#1f7df0', .3, 0, '#0a5cff', .85), lue3=('#1fa85a', .3, 0, '#06d850', .5),
           lue4=('#8a45e0', .3, 0, '#6a1cff', .85), lue5=('#f7a81c', .3, 0, '#ff8c00', .7), lue6=('#eef4fb', .3, 0, '#c4dcff', .75))
BAGUES = {1: (0, .026), 2: (.1, .026), 3: (.066, .024), 4: (.05, .02), 5: (.041, .013), 6: (.034, .009)}      # pas et hauteur des bagues
def cellule(n, x=0, y=0, z=0, k=1, L=None, leger=False):
    """tube de lumière entre deux embouts à six pans, trois montants, n bagues (blanches ; graphite sur le VI, qui est blanc). k : échelle ;
       leger : version réduite portée par les machines (assembleuses, laboratoire). Rend la liste des pièces"""
    L = L or 'lue%d' % n; O = []; hexa = lambda r: [(x + a * k, z + b * k) for a, b in rond(r, 6)]; bv = 0 if leger else .008; seg = 12 if leger else 16
    O += [prisme(hexa(.14), y, y + .055 * k, 'graphite', 'embout', bv, 'y'), prisme(hexa(.14), y + .3 * k, y + .345 * k, 'graphite', 'embout', bv, 'y')]
    O.append(cyl(.088 * k, .25 * k, x, y + .053 * k, z, L, seg, 0, 'tubeC', ouvert=True))
    if not leger:
        for h in (.053, .29): O.append(cyl(.101, .012, x, y + h, z, 'acierC', 12, 0, 'collier'))                       # colliers d'acier qui serrent le tube
        O.append(prisme(hexa(.1), y + .343, y + .352, 'acierC', 'plaque', 0, 'y')); O.append(cyl(.045, .026, x, y + .35, z, 'coque', 10, .004, 'borneP'))   # contact du dessus
    for i in range(3): a = i * 2 * pi / 3 + pi / 6; O.append(box(.022 * k, .25 * k, .03 * k, x + .112 * k * math.cos(a), y + .053 * k, z + .112 * k * math.sin(a), 'acierC', 0, 'montant', ry=-a))
    pas, e = BAGUES[n]
    for i in range(n): O.append(cyl(.099 * k, e * k, x, y + (.178 + (i - (n - 1) / 2) * pas - e / 2) * k, z, 'graphite' if n == 6 else 'coque', seg, 0, 'bague'))
    return O

def _tas_sable(x, z, y0, rx, rz, H, seed, nom='sable'):
    """tas de sable : un cône adouci, un peu irrégulier, avec son talus"""
    R = rnd(seed); bm = bmesh.new(); N = 14; A = []
    for (f, h) in ((1, 0), (.86, .22), (.6, .58), (.3, .88)):
        A.append([bm.verts.new(G(x + rx * f * (1 + (R.random() - .5) * .1) * math.cos(i * 2 * pi / N), y0 + H * h * (1 + (R.random() - .5) * .12), z + rz * f * (1 + (R.random() - .5) * .1) * math.sin(i * 2 * pi / N))) for i in range(N)])
    s = bm.verts.new(G(x + .008, y0 + H, z - .006))
    for a, b in zip(A, A[1:]):
        for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
    for i in range(N): bm.faces.new((A[-1][i], A[-1][(i + 1) % N], s))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = _obj(bm, nom, _m('sableS'))
    for f in o.data.polygons: f.use_smooth = True
    return o
def _cristaux(x, z, y0, L):
    """grains de quartz : quelques facettes claires qui distinguent la silice du calcaire"""
    for k, (a, b, h, t) in enumerate(L): roc(t, x + a, y0 + h, z + b, 'blanc' if k % 2 else 'sableF', 40 + k, 1, (1, .8, 1), 'grain', .3)
def r_silice(x=0, z=0):
    _caisse(); _tas_sable(x, z, .07, .155, .115, .13, 5); _cristaux(x, z, .07, ((-.08, .05, .045, .02), (.07, .055, .04, .017), (.09, -.03, .035, .02), (-.03, -.07, .05, .016)))
def i_silice():
    _tas_sable(0, 0, 0, .2, .17, .17, 5); _cristaux(0, 0, 0, ((-.13, .13, 0, .035), (.14, .1, 0, .028), (.03, .15, 0, .02), (-.05, .08, .07, .022)))

def r_verre(x=0, z=0):
    """trois vitres debout dans un râtelier : à plat, elles se confondraient avec les plaques de fer. Verre opaque : un reflet en biais le dit"""
    for s in (-1, 1): box(.4, .03, .035, x, 0, z + s * .1, 'graphite', .004, 'longeronV')
    for s in (-1, 1): box(.035, .05, .24, x + s * .13, .012, z, 'graphite', .004, 'traverseV')
    for k in range(3):
        zz = z + (k - 1) * .075
        box(.36, .27, .018, x, .045, zz, 'verreO', .003, 'vitreR'); box(.35, .008, .02, x, .312, zz, 'verreT', 0, 'tranche')
        for s in (-1, 1): box(.022, .1, .032, x + s * .13, .05, zz, 'graphite', 0, 'taquet')
    for s, f in ((1, .0095), (-1, -.0095)):
        zz = z + s * .075 + f
        for (a, e) in ((-.09, .05), (-.01, .02)): prisme([(x + a, .09), (x + a + e, .09), (x + a + e + .09, .29), (x + a + .09, .29)], min(zz, zz + s * .002), max(zz, zz + s * .002), 'reflet', 'refletV')

def r_circuit(x=0, z=0):
    """carte verte : grosse puce au centre, pistes dorées, condensateurs, peigne doré sur un bord"""
    box(.38, .022, .3, x, .012, z, 'carteV', .003, 'carteC')
    for a, b in ((-.17, -.13), (.17, -.13), (-.17, .13), (.17, .13)): cyl(.016, .036, x + a, 0, z + b, 'dore', 8, 0, 'entretoiseC')
    y = .034; box(.13, .03, .13, x - .03, y, z - .02, 'noir', .004, 'puceC'); box(.07, .004, .07, x - .03, y + .03, z - .02, 'acierC', 0, 'capotC')
    for k in range(4): box(.165, .012, .012, x - .03, y, z - .02 + (k - 1.5) * .032, 'acierC', 0, 'pattesC')
    for k in range(3): cyl(.022, .06, x + .12, y, z - .08 + k * .058, 'bleuV', 10, .003, 'condoC'); cyl(.0185, .004, x + .12, y + .058, z - .08 + k * .058, 'acierC', 10, 0, 'dessusCo')
    for k in range(3): box(.05, .018, .026, x - .145, y, z - .08 + k * .05, 'noir', 0, 'resistC')
    for k in range(7): box(.022, .026, .05, x - .12 + k * .036, .01, z + .135, 'dore', 0, 'peigneC')
    for (a, b, w, d) in ((-.03, .075, .008, .06), (.0, .075, .008, .06), (.03, .075, .008, .06), (.075, -.05, .05, .008), (.075, .0, .05, .008)): box(w, .003, d, x + a, y, z + b, 'dore', 0, 'pisteC')

def r_aimant(x=0, z=0):
    """électro-aimant en fer à cheval (sa recette : lingot + fil de cuivre) : arc rouge, pôles d'acier, une bobine de cuivre sur chaque branche"""
    Re, Ri, h, y, zc = .165, .085, .085, .012, .03; N = 14
    P = [(x + Re * math.cos(pi * i / N), z - zc - Re * math.sin(pi * i / N) * -1) for i in range(N + 1)] + [(x + Ri * math.cos(pi * i / N), z - zc + Ri * math.sin(pi * i / N)) for i in range(N, -1, -1)]
    prisme(P, y, y + h, 'aimantR', 'arcA', .004, 'y'); m = (Re + Ri) / 2; e = Re - Ri
    for s in (-1, 1):
        box(e, h, .1, x + s * m, y, z - zc - .05, 'aimantR', 0, 'brancheA'); box(e, h, .065, x + s * m, y, z - zc - .1325, 'acierC', .004, 'poleA')
        box(e + .024, h + .016, .062, x + s * m, y - .007, z - zc - .052, 'cuivreFil', .008, 'bobineA')
        for k in (-1, 0, 1): box(e + .032, h + .032, .012, x + s * m, y - .012, z - zc - .052 + k * .02, 'cuivre', .003, 'spireA')

def r_batterie(x=0, z=0):
    """bloc de quatre cellules jaunes, celles des baies du banc de batteries, serrées entre un bac et une barrette ; deux barres de cuivre les relient"""
    box(.3, .06, .3, x, 0, z, 'graphite', .01, 'bacB')
    for a in (-1, 1):
        for b in (-1, 1):
            cyl(.066, .235, x + a * .071, .03, z + b * .071, 'celJ', 14, .008, 'celluleB'); cyl(.024, .017, x + a * .071, .262, z + b * .071, 'acierC', 8, 0, 'borneB')
    box(.3, .035, .3, x, .165, z, 'graphite', .008, 'barretteB')
    for b in (-1, 1): box(.2, .014, .045, x, .274, z + b * .071, 'cuivre', .003, 'barreCu')
    for a, m in ((-.078, 'rouge'), (.078, 'noir')): cyl(.018, .035, x + a, .287, z + .071 * (1 if a > 0 else -1), m, 8, 0, 'poleB')

# ---- paliers 3 et 4 (31/12) : la forme que sortent les machines (brame de l'aciérie, lingotière du four à arc, bobines et pots de la raffinerie, puce du fabricateur)
PAL.update(brameA=('#56708c', .5, .25), coupeA=('#a9b8c6', .3, .4), minium=('#b5512f', .6), siliO=('#66789a', .25, .3), siliC=('#b9cbe6', .15, .25),
    tranW=('#2c3f8f', .15, .4), dieA=('#6a7fe0', .15, .35), dieB=('#a86ad8', .15, .35), plastB=('#f3f1e8', .45), plastJ=('#3f7fc0', .4),
    resineA=('#e08a1c', .2), resineF=('#b8640c', .3), fibreN=('#17191c', .35, .2), fibreG=('#79838f', .3, .2), microV=('#23877a', .4, .1))
def r_acier(x=0, z=0):
    """deux brames empilées, coupées au chalumeau : dessus bleu sombre de calamine, tranches claires"""
    for s in (-1, 1): box(.045, .03, .27, x + s * .11, 0, z, 'graphite', .004, 'caleA')
    for y, dx, ry in ((.03, 0, 0), (.115, .012, .07)):
        box(.4, .08, .22, x + dx, y, z, 'brameA', .012, 'brameR', ry=ry)
        for s in (-1, 1): box(.008, .062, .195, x + dx + s * .2 * math.cos(ry), y + .009, z - s * .2 * math.sin(ry), 'coupeA', 0, 'coupeR', ry=ry)
    for a in (-.09, -.05, -.01): box(.02, .003, .1, x + a + .06, .1945, z, 'blanc', 0, 'marqueR', ry=.07)      # repère de coulée peint
def _ipn(x, y, z, L, h, w, m):
    box(L, .022, w, x, y, z, m, 0, 'semelle'); box(L, .022, w, x, y + h - .022, z, m, 0, 'semelle'); box(L, h - .044, .024, x, y + .022, z, m, 0, 'ame')
def r_poutre(x=0, z=0):
    """trois poutres en I peintes au minium : deux côte à côte, une dessus ; le profil se lit par le bout"""
    for zz, y in ((-.075, 0), (.075, 0), (0, .15)):
        _ipn(x, y, z + zz, .46, .15, .135, 'minium')
        for s in (-1, 1):
            X = x + s * .2325; box(.004, .018, .131, X, y + .002, z + zz, 'coupeA', 0, 'boutP'); box(.004, .018, .131, X, y + .13, z + zz, 'coupeA', 0, 'boutP'); box(.004, .11, .02, X, y + .02, z + zz, 'coupeA', 0, 'boutP')
def r_silicium(x=0, z=0):
    """lingot coulé, dont le dessus s'est figé en grands cristaux miroir"""
    enveloppe([(x + a * (.19 if y == 0 else .165), y, z + b * (.135 if y == 0 else .11)) for y in (0, .1) for a in (-1, 1) for b in (-1, 1)], 'siliO', 'lingotS', .008)
    R = rnd(9)
    for k, (a, b, r, h) in enumerate(((-.1, -.03, .06, .13), (-.02, .035, .07, .17), (.075, -.025, .065, .145), (.12, .05, .045, .09), (-.1, .06, .04, .09), (.02, -.065, .045, .1))):
        n = 5; an = R.random() * 6; tx, tz = (R.random() - .5) * .07, (R.random() - .5) * .05; P = [(x + a + r * math.cos(an + i * 2 * pi / n), .085, z + b + r * math.sin(an + i * 2 * pi / n)) for i in range(n)]
        P += [(x + a + tx + r * .55 * math.cos(an + i * 2 * pi / n), .085 + h * .62, z + b + tz + r * .55 * math.sin(an + i * 2 * pi / n)) for i in range(n)] + [(x + a + tx * 1.3, .085 + h, z + b + tz * 1.3)]
        enveloppe(P, 'siliC' if k % 2 else 'siliO', 'cristalS')
def r_semi(x=0, z=0):
    """galette de silicium gravée, irisée, sur son cadre : une grille de puces, deux teintes"""
    box(.4, .03, .4, x, 0, z, 'graphite', .012, 'cadreW'); couronne(rond(.19, 20), rond(.172, 20), x, .03, z, .022, 'coque', 'anneauW')
    cyl(.17, .014, x, .03, z, 'tranW', 24, 0, 'galetteW'); c = .056
    for i in range(-2, 3):
        for j in range(-2, 3):
            if abs(i) + abs(j) < 4: box(c - .01, .004, c - .01, x + i * c, .044, z + j * c, 'dieA' if (i + j) % 2 else 'dieB', 0, 'puceW')
    for a in (-1, 1):
        for b in (-1, 1): cyl(.018, .012, x + a * .168, .03, z + b * .168, 'dore', 8, 0, 'vissW')
def r_plastique(x=0, z=0):
    """bobine blanche debout, celle que forme la presse de la raffinerie : joues bleues ajourées, gros enroulement blanc"""
    R = .17; y = R
    cyl(.135, .15, x, y, z - .075, 'plastB', 16, 0, 'enroulement', 'z')
    for zz in (-.035, .035): cyl(.141, .025, x, y, z + zz - .0125, 'plastB', 16, 0, 'spirePl', 'z')
    for s in (-1, 1):
        o = couronne(rond(R, 20), rond(.05, 20), 0, 0, 0, .022, 'plastJ', 'joue'); o.rotation_euler = (pi / 2, 0, 0); o.location = G(x, y, z + (s * .086 - .011)); bpy.context.view_layer.update()
        for k in range(5): a = k * 2 * pi / 5 + pi / 2; cyl(.026, .004, x + .1 * math.cos(a), y + .1 * math.sin(a), z + (s * .099 - .002), 'plastB', 8, 0, 'ajour', 'z', lisse=False)
    cyl(.052, .2, x, y, z - .1, 'graphite', 12, 0, 'moyeuPl', 'z', lisse=False)
def r_resine(x=0, z=0):
    """pot de résine ambrée à couvercle vissé et anse, celui du plateau tournant de la raffinerie"""
    cyl(.135, .22, x, 0, z, 'resineA', 18, .012, 'potR', r2=.15)
    for y, r in ((.012, .142), (.185, .152)): cyl(r, .02, x, y, z, 'resineF', 18, 0, 'cercleR')
    cyl(.157, .045, x, .215, z, 'coque', 18, .008, 'couvercleR'); cyl(.06, .018, x, .258, z, 'graphite', 12, .004, 'bondeR')
    for s in (-1, 1): box(.02, .05, .035, x + s * .16, .21, z, 'graphite', 0, 'oreilleR')
    tube([(x - .165, .245, z), (x - .15, .32, z), (x, .355, z), (x + .15, .32, z), (x + .165, .245, z)], .011, 'graphite', 'anseR', 1)
def r_fibre(x=0, z=0):
    """rouleau de tissu de carbone : noir, damier du tissage sur le dessus et le pan déroulé, mandrin de carton clair"""
    r = .125; y = r + .004; L = .34; n = 16; cyl(r, L, x - L / 2, y, z, 'fibreN', n, 0, 'rouleauF', 'x', lisse=False)
    cyl(.05, L + .07, x - L / 2 - .035, y, z, 'carton', 12, 0, 'mandrinF', 'x')
    for s in (-1, 1): cyl(.09, .006, x + s * (L / 2 + .003) - .003, y, z, 'fibreG', 12, 0, 'spireF', 'x')
    box(L, .012, .15, x, 0, z + .115, 'fibreN', 0, 'panF')
    e = L / 7
    for i in range(7):
        for j in range(3):
            if (i + j) % 2: box(e, .003, .046, x + (i - 3) * e, .012, z + .075 + j * .046, 'fibreG', 0, 'tissePan')
    bm = bmesh.new(); q = r + .0045                                              # tissage : un carreau sur deux, posé sur les pans du rouleau
    for i in range(7):
        for j in range(10):
            if (i + j) % 2: continue
            a0, a1 = [(j + d - 3) * 2 * pi / n for d in (0, 1)]; x0, x1 = x + (i - 3.5) * e, x + (i - 2.5) * e
            f = bm.faces.new([bm.verts.new(G(X, y + q * math.cos(a), z + q * math.sin(a))) for X, a in ((x0, a0), (x0, a1), (x1, a1), (x1, a0))]); f.normal_update()
            if f.normal.dot(G(0, math.cos((a0 + a1) / 2), math.sin((a0 + a1) / 2))) < 0: f.normal_flip()
    _obj(bm, 'tisse', _m('fibreG'))
def r_micro(x=0, z=0):
    """microcontrôleur : boîtier noir enrobé, pattes dorées sur les quatre côtés, pastille turquoise et repère de la broche 1"""
    box(.29, .07, .29, x, .03, z, 'noir', .012, 'boitierM'); box(.18, .008, .18, x, .1, z, 'microV', 0, 'pastilleM'); cyl(.014, .006, x - .115, .1, z + .115, 'blanc', 8, 0, 'repereM')
    for k in range(3): box(.11 - k * .03, .003, .014, x - .02 - k * .015, .108, z - .04 + k * .035, 'blanc', 0, 'marquageM')
    for s in (-1, 1):
        for k in range(5):
            v = (k - 2) * .052
            for ax in (0, 1):
                P = lambda u: (x + s * u, z + v) if ax else (x + v, z + s * u)
                a, b = P(.162); box(.034 if ax else .026, .012, .026 if ax else .034, a, .056, b, 'dore', 0, 'patteM')
                a, b = P(.186); box(.014 if ax else .026, .068, .026 if ax else .014, a, 0, b, 'dore', 0, 'patteM')

# ---- paliers 5 et 6 (31/12) : mêmes teintes que les machines (veines de la mine d'uranium et de l'extracteur, grimpeur de l'ascenseur)
PAL.update(uraR=('#7fbf3a', .6), uraL=('#86d636', .4, 0, '#4fc01a', .3), terR=('#9a62cc', .45, .1), terC=('#d0a0f0', .2, .15), terF=('#6f4a8e', .8),
    crayon=('#9fb04a', .3, .4), pastV=('#6fe020', .3, 0, '#4fe00a', .75), cabN=('#383e47', .5, .1), cabG=('#aab5c2', .4, .2), linB=('#2f6bb8', .4, .1),
    gaineS=('#e8edf0', .4), glaceS=('#3cc4f5', .15, .1, '#0fa0ff', .7), sousP=('#1f3f8a', .45), capotP=('#c4ccd4', .25, .5), traitP=('#ffb020', .3, 0, '#ff9000', .8),
    plasmaR=('#ff6a10', .3, 0, '#ff4a00', .95), panS=('#24489a', .2, .3))
def _tasU():
    _morceaux('uraR', 6, 12, .07, 'uraL', .05)
def _tasT():
    _morceaux('terF', 6, 21, .062, 'terR', .05)
    R = rnd(4)
    for k, (a, b, h) in enumerate(((-.05, .03, .11), (.05, -.02, .13), (.0, .07, .08), (.1, .05, .075), (-.1, -.045, .075))):
        r = .028; an = R.random() * 6; t = (a * .5, b * .5); P = [(a + r * math.cos(an + i * pi / 2.5), .1, b + r * math.sin(an + i * pi / 2.5)) for i in range(5)]
        enveloppe(P + [(a + t[0] * .7 + r * .8 * math.cos(an + i * pi / 2.5), .1 + h * .6, b + t[1] * .7 + r * .8 * math.sin(an + i * pi / 2.5)) for i in range(5)] + [(a + t[0], .1 + h, b + t[1])], 'terC', 'cristalT')
def r_uranium():
    """caissette de minerai vert, un morceau sur deux luit"""
    _caisse(); _tasU()
def i_uranium(): _tasU()
def r_terres():
    """caissette de terre violette d'où sortent des cristaux clairs"""
    _caisse(); _tasT()
def i_terres(): _tasT()
def r_combustible(x=0, z=0):
    """assemblage de combustible debout : neuf crayons entre deux embouts, deux grilles, le vert des pastilles à mi-hauteur"""
    box(.25, .045, .25, x, 0, z, 'graphite', .008, 'embout'); box(.25, .035, .25, x, .345, z, 'graphite', .008, 'embout')
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            X, Z = x + i * .078, z + j * .078
            if i or j: cyl(.029, .3, X, .045, Z, 'crayon', 8, 0, 'crayonC'); cyl(.0315, .11, X, .14, Z, 'pastV', 8, 0, 'pastille')
    for y in (.095, .265):
        for s in (-1, 1): box(.24, .03, .012, x, y, z + s * .117, 'acierC', 0, 'grille'); box(.012, .03, .222, x + s * .114, y, z, 'acierC', 0, 'grille')
    for s in (-1, 1): box(.022, .06, .03, x + s * .08, .38, z, 'jaune', 0, 'pied')
    box(.182, .022, .034, x, .44, z, 'jaune', 0, 'poignee')
def _tresse(R, r, y, x, z, seg, segp):
    """anneau de câble : six pans vrillés, un sur trois clair, qui font des brins en hélice continue (seg / 2 multiple de segp)"""
    def V(i, j): b = (j + i / 2) * 2 * pi / segp; q = R + r * math.cos(b); a = i * 2 * pi / seg; return G(x + q * math.cos(a), y + r * math.sin(b), z + q * math.sin(a))
    for m, q in (('cabN', 0), ('cabG', 1)):
        bm = bmesh.new()
        for i in range(seg):
            for j in range(segp):
                if (j % 3 == 0) != bool(q): continue
                f = bm.faces.new([bm.verts.new(V(*k)) for k in ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))]); f.normal_update()
                c = (i + .5) * 2 * pi / seg; d = f.calc_center_median() - G(x + R * math.cos(c), y, z + R * math.sin(c))
                if f.normal.dot(d) < 0: f.normal_flip()
        _obj(bm, 'tresse', _m(m))
def r_cable(x=0, z=0):
    """gros câble tressé lové sur deux tours, serré par trois colliers orange"""
    for R, y in ((.145, .066), (.14, .19)): _tresse(R, .066, y, x, z, 24, 6)
    for k in range(3):
        a = k * 2 * pi / 3 + .5; c, s_ = math.cos(a), math.sin(a)
        L = [(x + rr * c, y, z + rr * s_) for rr, y in ((.217, .0), (.217, .2), (.18, .264), (.108, .264), (.071, .2), (.071, .0))]
        for p, q in zip(L, L[1:]): poutre(p, q, .034, .012, 'orange', 'collier')
def r_lineaire(x=0, z=0):
    """moteur linéaire : rail à bobines de cuivre entre des dents d'acier, et le chariot bleu qui glisse dessus"""
    box(.48, .045, .23, x, 0, z, 'graphite', .008, 'socleL')
    for k in range(6): box(.024, .062, .2, x + (k - 2.5) * .086, .045, z, 'acierC', 0, 'dentL')
    for k in range(5): box(.058, .054, .215, x + (k - 2) * .086, .045, z, 'cuivre', .012, 'bobineL')
    X = x + .07
    box(.23, .1, .27, X, .118, z, 'linB', .014, 'chariotL')
    for s in (-1, 1): box(.21, .062, .024, X, .062, z + s * .124, 'linB', 0, 'joueL')
    box(.13, .012, .15, X, .218, z, 'graphite', 0, 'plaqueL')
    for a in (-1, 1):
        for b in (-1, 1): cyl(.015, .012, X + a * .09, .218, z + b * .105, 'acierC', 6, 0, 'visL')
    for k in (-1, 0, 1): box(.02, .006, .1, X + k * .035, .23, z, 'blanc', 0, 'marqueL')
def _demi(x, z, y, P, a0, a1, m, nom, n=7):
    """coque : profil (rayon, hauteur) fermé, tourné de a0 à a1"""
    bm = bmesh.new(); L = [[bm.verts.new(G(x + r * math.cos(a0 + (a1 - a0) * i / n), y + h, z + r * math.sin(a0 + (a1 - a0) * i / n))) for r, h in P] for i in range(n + 1)]; k = len(P)
    for i in range(n):
        for j in range(k): bm.faces.new((L[i][j], L[i][(j + 1) % k], L[i + 1][(j + 1) % k], L[i + 1][j]))
    bm.faces.new(L[0]); bm.faces.new(L[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return _obj(bm, nom, _m(m))
def r_grimpeur(x=0, z=0):
    """le grimpeur de l'ascenseur en petit : deux coques blanches, bandes jaunes, baie bleue, galets dans la fente, anneau lumineux dessous"""
    cyl(.2, .022, x, 0, z, 'graphite', 16, 0, 'recepteur'); tore(.185, .012, x, .026, z, 'cyan', 16, 4, 'feuRec')
    for a in (0, pi):
        d = .3; a0, a1 = a + d, a + pi - d
        _demi(x, z, .035, [(.09, 0), (.15, 0), (.185, .04), (.185, .26), (.15, .33), (.09, .35)], a0, a1, 'coque', 'coqueG')
        for h in (.055, .225): _demi(x, z, .035, [(.17, h), (.192, h), (.192, h + .032), (.17, h + .032)], a0 + .04, a1 - .04, 'jaune', 'bandeG')
        _demi(x, z, .035, [(.17, .11), (.1895, .11), (.1895, .2), (.17, .2)], a0 + .4, a1 - .4, 'lumBleu', 'baieG', 5)
        cyl(.016, .03, x, .38, z + (.12 if a == 0 else -.12), 'orange', 8, 0, 'feuG')
    box(.05, .33, .1, x, .022, z, 'graphite', 0, 'chassisG'); box(.036, .05, .25, x, .17, z, 'graphite', 0, 'traverseG')
    for s in (-1, 1):
        for y in (.1, .285): cyl(.05, .05, x + s * .1, y, z - .025, 'graphite', 10, 0, 'galetG', 'z'); cyl(.022, .06, x + s * .1, y, z - .03, 'acierC', 8, 0, 'axeG', 'z')
def r_supra(x=0, z=0):
    """câble supraconducteur coupé en gradins : gaine blanche, tresse de cuivre, cœur bleu glacé qui luit"""
    y = .13
    cyl(.125, .2, x - .23, y, z, 'gaineS', 18, .008, 'gaineC', 'x')
    for dx in (-.2, -.075): cyl(.13, .025, x + dx, y, z, 'graphite', 18, 0, 'bagueC', 'x')
    cyl(.098, .09, x - .03, y, z, 'graphite', 16, 0, 'isolantC', 'x'); cyl(.08, .09, x + .06, y, z, 'cuivre', 14, 0, 'cuivreC', 'x')
    for k in range(7):
        a = k * 2 * pi / 6; r = .046 if k < 6 else 0; cyl(.0225, .1, x + .15, y + r * math.cos(a), z + r * math.sin(a), 'glaceS', 8, 0, 'brinC', 'x')
    cyl(.06, .02, x - .248, y, z, 'glaceS', 12, 0, 'boutC', 'x')
    for dx in (-.1875, -.0625): box(.04, .03, .2, x + dx, 0, z, 'graphite', 0, 'calC')
def r_processeur(x=0, z=0):
    """processeur : substrat bleu bordé de contacts dorés, gros capot d'acier biseauté, carré de lumière ambrée"""
    box(.4, .03, .4, x, .022, z, 'sousP', .004, 'substrat')
    for i in range(6):
        for s in (-1, 1): v = (i - 2.5) * .06; box(.028, .034, .03, x + v, .02, z + s * .188, 'dore', 0, 'contactP'); box(.03, .034, .028, x + s * .188, .02, z + v, 'dore', 0, 'contactP')
    box(.3, .022, .3, x, 0, z, 'graphite', 0, 'pucesP')
    q = lambda w, y: [(x + a * w, y, z + b * w) for a in (-1, 1) for b in (-1, 1)]
    enveloppe(q(.15, .052) + q(.15, .085) + q(.122, .115), 'capotP', 'capot')
    for s in (-1, 1): box(.17, .005, .018, x, .1145, z + s * .076, 'traitP', 0, 'traitC'); box(.018, .005, .134, x + s * .076, .1145, z, 'traitP', 0, 'traitC')
    box(.07, .006, .07, x, .1145, z, 'graphite', 0, 'pastilleP'); box(.03, .036, .03, x - .172, .05, z + .15, 'noir', 0, 'condP'); box(.03, .036, .03, x + .172, .05, z - .15, 'noir', 0, 'condP')
def r_module(x=0, z=0):
    """module de station couché sur berceaux : cylindre blanc, anneaux d'amarrage, hublots bleus, deux panneaux solaires repliés"""
    y = .17; r = .125
    cyl(r, .29, x - .145, y, z, 'coque', 16, 0, 'fut', 'x')
    for s in (-1, 1):
        a = x + s * .145; cyl(r if s > 0 else .08, .045, a if s > 0 else a - .045, y, z, 'coqueF', 16, 0, 'cone', 'x', r2=.08 if s > 0 else r)
        cyl(.085, .035, a + (.045 if s > 0 else -.08), y, z, 'graphite', 16, 0, 'amarrage', 'x'); cyl(.055, .006, a + (.08 if s > 0 else -.086), y, z, 'cyan', 12, 0, 'sas', 'x')
        cyl(r + .005, .028, x + s * .118 - .014, y, z, 'orange', 16, 0, 'bandeM', 'x'); box(.035, .08, .19, x + s * .085, 0, z, 'graphite', 0, 'berceau')
        box(.17, .012, .1, x, y + .045, z + s * .165, 'panS', 0, 'panneauM'); box(.17, .012, .1, x, y + .072, z + s * .165, 'panS', 0, 'panneauM'); box(.03, .05, .06, x, y + .04, z + s * .13, 'graphite', 0, 'charniereM')
    for k in (-1, 0, 1):
        for s in (-1, 1): cyl(.02, .008, x + k * .062, y + .02, z + (s * .121 - (.004 if s > 0 else .004)), 'lumBleu', 8, 0, 'hublotM', 'z')
    box(.09, .03, .07, x, y + r - .006, z, 'graphite', 0, 'antenneM'); cyl(.008, .07, x + .02, y + r + .02, z, 'acierC', 6, 0, 'matM')
def r_coeur(x=0, z=0):
    """coeur de fusion : anneau de plasma orangé dans six aimants, autour d'une colonne de cuivre"""
    y = .165; cyl(.21, .03, x, 0, z, 'graphite', 18, .006, 'socleF')
    tore(.135, .042, x, y, z, 'plasmaR', 24, 8, 'plasmaT'); cyl(.045, .29, x, .02, z, 'cuivre', 10, 0, 'colonneF'); cyl(.062, .025, x, .3, z, 'graphite', 12, 0, 'chapeauF')
    for k in range(6):
        a = k * pi / 3 + .26; c, s_ = math.cos(a), math.sin(a); B = lambda w, h, rr, yy, m, d=.04: box(w, h, d, x + rr * c, yy, z + rr * s_, m, 0, 'aimantF', ry=-a)
        B(.03, .27, .2, .03, 'capotP'); B(.15, .032, .132, .274, 'capotP', .046); B(.042, .1, .2, .115, 'linB', .048)

RESS = dict(engrenage=r_engrenage, silice=r_silice, verre=r_verre, circuit=r_circuit, aimant=r_aimant, batterie=r_batterie,
    acier=r_acier, poutre=r_poutre, silicium=r_silicium, semi=r_semi, plastique=r_plastique, resine=r_resine, fibre=r_fibre, micro=r_micro,
    uranium=r_uranium, combustible=r_combustible, cable=r_cable, lineaire=r_lineaire, grimpeur=r_grimpeur, terres=r_terres, supra=r_supra, processeur=r_processeur, module=r_module, coeur=r_coeur)
_o = dict(taille=256, distance=.1)
MODELES = {'r-' + k: (f, _o) for k, f in RESS.items()}
MODELES['i-silice'] = (i_silice, _o); MODELES['i-uranium'] = (i_uranium, _o); MODELES['i-terres'] = (i_terres, _o)
for _n in range(1, 7): MODELES['r-paquet%d' % _n] = ((lambda n: lambda: cellule(n))(_n), _o)
def tous():
    """support des deux scènes de la vitrine : elle le remplace par un tapis en marche et ses icônes (hors du jeu)"""
    box(1, .02, 1, 0, 0, 0, 'graphite', 0, 'plateauT')
for _n in ('ressources', 'ressources34', 'ressources56', 'paquets'): MODELES[_n] = (tous, dict(taille=64, distance=.1))
