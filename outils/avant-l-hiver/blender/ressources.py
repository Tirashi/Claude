# Ressources des paliers 1 et 2 (28/12) : engrenage, paquets de recherche I et II, sable siliceux, verre, circuit, aimant, batterie.
# Objets d'environ 0,36 case, vus de loin et par centaines sur les tapis, et photographiés pour les icônes des menus : une silhouette et une
# couleur propres à chacun, moins de 800 triangles, aucune transparence. Mêmes formes que dans les postes des assembleuses (nb6._formes_asm).
import math
from lib import *
from lib import _obj, _m
from objets import _caisse
PAL.update(paqI=('#d64a3a', .4, .05), paqII=('#2f74d0', .4, .05), sableS=('#d3b873', .95), sableF=('#a98f52', .95),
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

def _mallette(x, z, m):
    """paquet de recherche : une mallette fermée. Coque à la couleur du paquet, coins et joint graphite, couvercle creusé où est posé l'emblème"""
    h = .17; w = .19; c = .035; P = [(-w + c, -w), (w - c, -w), (w, -w + c), (w, w - c), (w - c, w), (-w + c, w), (-w, w - c), (-w, -w + c)]
    P = [(x + a, z + b) for a, b in P]
    prisme(P, 0, h * .56, m, 'coqueB', .006, 'y'); prisme([((a - x) * .965 + x, (b - z) * .965 + z) for a, b in P], h * .56, h * .64, 'graphite', 'jointM', 0, 'y')
    prisme(P, h * .64, h, m, 'coqueH', .006, 'y')
    for s in (-1, 1): box(.05, .07, .02, x + s * .09, h * .42, z + w + .004, 'acierC', .003, 'fermoir')          # deux fermoirs devant, à cheval sur le joint
    for s in (-1, 1): box(.02, .035, .07, x + s * (w + .004), h * .42, z, 'graphite', .003, 'charniere')
    cyl(.15, .006, x, h, z, 'coque', 24, 0, 'medaillon'); return h + .006
def r_paquet1(x=0, z=0):
    """I : la mécanique ; deux engrenages (sa recette) qui engrènent"""
    h = _mallette(x, z, 'paqI')
    roue(x - .042, h, z + .036, .078, .022, 8, 'graphite', bras=0); roue(x + .062, h, z - .052, .06, .022, 6, 'graphite', a0=.2, bras=0)
def r_paquet2(x=0, z=0):
    """II : l'électricité ; une puce de circuit et ses pattes (sa recette : circuit + aimant)"""
    h = _mallette(x, z, 'paqII')
    box(.13, .024, .13, x, h, z, 'graphite', .004, 'puceP'); box(.06, .008, .06, x, h + .024, z, 'dore', 0, 'coeurP')
    for k in range(3):
        o = (k - 1) * .042
        box(.21, .01, .016, x, h, z + o, 'graphite', 0, 'pattesP'); box(.016, .01, .21, x + o, h, z, 'graphite', 0, 'pattesP')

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
        box(e + .024, h + .024, .062, x + s * m, y - .012, z - zc - .052, 'cuivreFil', .008, 'bobineA')
        for k in (-1, 0, 1): box(e + .032, h + .032, .012, x + s * m, y - .012, z - zc - .052 + k * .02, 'cuivre', .003, 'spireA')

def r_batterie(x=0, z=0):
    """bloc de quatre cellules jaunes, celles des baies du banc de batteries, serrées entre un bac et une barrette ; deux barres de cuivre les relient"""
    box(.3, .06, .3, x, 0, z, 'graphite', .01, 'bacB')
    for a in (-1, 1):
        for b in (-1, 1):
            cyl(.066, .235, x + a * .071, .03, z + b * .071, 'celJ', 14, .008, 'celluleB'); cyl(.024, .025, x + a * .071, .262, z + b * .071, 'acierC', 8, 0, 'borneB')
    box(.3, .035, .3, x, .165, z, 'graphite', .008, 'barretteB')
    for b in (-1, 1): box(.2, .014, .045, x, .274, z + b * .071, 'cuivre', .003, 'barreCu')
    for a, m in ((-.078, 'rouge'), (.078, 'noir')): cyl(.018, .035, x + a, .287, z + .071 * (1 if a > 0 else -1), m, 8, 0, 'poleB')

RESS = dict(engrenage=r_engrenage, paquet1=r_paquet1, paquet2=r_paquet2, silice=r_silice, verre=r_verre, circuit=r_circuit, aimant=r_aimant, batterie=r_batterie)
def tous():
    """les huit ensemble : la vitrine remplace ce plateau par un tapis en marche et les huit icônes"""
    box(1, .02, 1, 0, 0, 0, 'graphite', 0, 'plateauT')
_o = dict(taille=256, distance=.1)
MODELES = {'r-%s-bloc' % k: (f, _o) for k, f in RESS.items()}
MODELES.update({'i-silice-bloc': (i_silice, _o), 'ressources-bloc': (tous, dict(taille=64, distance=.1))})
