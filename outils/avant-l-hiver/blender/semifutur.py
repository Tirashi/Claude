# Maquette 16 : machines semi-futuristes (retour du 12/12 sur la maquette 15 : « le canon du A, le reste en B avec un peu
# plus de détails » ; façon Dyson Sphere Program : la fonte et l'assemblage sont suggérés dans une enceinte fermée, pas
# montrés). Niveau I petit et simple, niveau II plus haut et plus complexe. Coque claire, socle graphite, une couleur
# d'accent par famille (orange : chaleur, bleu : assemblage, jaune : extraction). Les trappes sont des bouches intégrées
# à la coque, avec la ressource qui arrive ou repart sur le tapis. Mêmes empreintes et mêmes ports que le jeu.
import math
from lib import *

def socleC(w, d):
    """socle graphite, plateau clair en retrait, quatre feux de coin"""
    h = .2
    box(w, h, d, 0, 0, 0, 'graphite', .08, 'socleC', seg=2)
    box(w - .3, .02, d - .3, 0, h, 0, 'coqueF', .01, 'plateauC')
    for sx in (-1, 1):
        for sz in (-1, 1): box(.16, .03, .16, sx * (w / 2 - .35), h + .02, sz * (d / 2 - .35), 'lumBleu', 0, 'coinC')
    return h + .02

def corps(w, h, d, x, y, z, accent, m='coque', yb=None):
    """coque arrondie, jupe graphite en bas, bandeau d'accent en haut"""
    box(w, h, d, x, y, z, m, .12, 'coqueC', seg=3)
    box(w + .08, .2, d + .08, x, y, z, 'graphite', .04, 'jupeC')                     # dépassent franchement de la coque :
    box(w + .1, .1, d + .1, x, y + h - (yb or .32), z, accent, .02, 'bandeC')         # pas de scintillement vu de loin

# marchandises posées dans les bouches : non, le jeu montre les vraies (retour du 13/12 : « minerai en entrée et fer en sortie, très bizarre »)
CHARGES = False
def bouche(x, z, face, entree, mur, charge=None, fond=True, bord=None):
    """trappe intégrée : le tapis va du bord de l'empreinte (x, z) jusqu'à la coque, à mur de distance ;
       dans la coque, une bouche sombre sous un auvent, liseré vert (entrée) ou orange (sortie) ;
       charge : (matière, forme) de la ressource posée sur le tapis ;
       bord : trappe au coin de l'empreinte, le cadre ne dépasse pas abs(bord) du côté v+ (bord > 0) ou v- (bord < 0)"""
    trappe(x, z, face, entree, prof=mur, cadre=False)
    ux, uz = {'+x': (1, 0), '-x': (-1, 0), '+z': (0, 1), '-z': (0, -1)}[face]; vx, vz = -uz, ux
    P = lambda d, v: (x - ux * d + vx * v, z - uz * d + vz * v)
    def bx(lu, h, lv, d, v, y, m, n, bev=.01):
        X, Z = P(d, v)
        return box(lu, h, lv, X, y, Z, m, bev, n) if ux else box(lv, h, lu, X, y, Z, m, bev, n)
    lum = 'lumVerte' if entree else 'chaud'
    def sp(L, m=0):                                               # (longueur, centre) d'une pièce de largeur L, rognée au bord (moins m)
        a, b = -L / 2, L / 2
        if bord: a, b = (a, min(b, bord - m)) if bord > 0 else (max(a, bord + m), b)
        return b - a, (a + b) / 2
    def mv(v): return math.copysign(abs(bord) - .06, v) if bord and v * bord > 0 else v
    if fond: L, c = sp(.94, .13); bx(.05, .66, L, mur - .02, c, BH - .16, 'noir', 'fondBouche', 0)            # l'ouverture
    for v in (-.53, .53): bx(.12, BH + .5 - .2, .12, mur - .04, mv(v), .2, 'graphite', 'montantB')
    L, c = sp(1.18); bx(.14, .14, L, mur - .05, c, BH + .5, 'graphite', 'linteauB')
    L, c = sp(1.26); bx(.36, .05, L, mur - .18, c, BH + .64, 'graphite', 'auventB')
    L, c = sp(.9); bx(.02, .04, L, mur - .125, c, BH + .55, lum, 'lisereB', 0)
    for v in (-.53, .53): bx(.02, .3, .03, mur - .105, mv(v), BH + .1, lum, 'feuB', 0)
    L, c = sp(1.06); W_ = P(mur, c); _percer(W_[0], W_[1], ux, 0, BH + .5, L)              # le bandeau de la coque s'arrête aux montants
    if charge and CHARGES:
        m, f = charge
        for k, d in enumerate((.3, mur - .35)):
            if d < .2: continue
            X, Z = P(d, (-.12, .14)[k])
            if f == 'roc': roc(.12, X, BH - .01, Z, m, seed=k + 3, sub=1, nom='chargeB')
            elif f == 'rondin':
                if ux: cyl(.07, .3, X - .15, BH + .06, Z, m, 12, .005, 'chargeB', 'x')
                else: cyl(.07, .3, X, BH + .06, Z - .15, m, 12, .005, 'chargeB', 'z')
            else: box(.26 if ux else .14, .09, .14 if ux else .26, X, BH - .01, Z, m, .015, 'chargeB')

def _percer(X, Z, ux, y0, y1, larg, ep=.5, noms=('bandeC',)):
    """perce les bandeaux de coque (et ce qui est nommé dans noms) dans une boîte centrée sur (X, Z) au mur,
       larg le long du mur, ep à travers, de y0 à y1 : le bandeau s'arrête aux montants d'une bouche au lieu de passer devant"""
    import bpy
    from mathutils import Vector
    c = box(ep if ux else larg, y1 - y0, larg if ux else ep, X, y0, Z, 'noir', 0, '_coupe')
    bpy.context.view_layer.update()
    def bornes(o):
        ps = [o.matrix_world @ Vector(v) for v in o.bound_box]
        return [min(p[i] for p in ps) for i in range(3)], [max(p[i] for p in ps) for i in range(3)]
    cmin, cmax = bornes(c)
    for o in list(bpy.data.objects):
        if o.type != 'MESH' or not o.name.startswith(noms): continue
        omin, omax = bornes(o)
        if any(omax[i] < cmin[i] or omin[i] > cmax[i] for i in range(3)): continue
        m = o.modifiers.new('perce', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
        dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        o.modifiers.clear(); o.data = me
    bpy.data.objects.remove(c, do_unlink=True)

def grilleCh(x, y, z, r, seg=16):
    """sommet de cheminée (16/12) : fond sombre, lèvre et grille de barreaux croisés, au lieu d'un dessus plein"""
    cyl(r * .86, .012, x, y, z, 'noir', seg, 0, 'fondCh')
    tore(r * .9, r * .09, x, y + .012, z, 'graphite', seg + 4, 6, 'levreCh')
    for i in (-1, 0, 1):
        o = i * r * .4; L = 2 * math.sqrt(max(.0001, (r * .84) ** 2 - o * o))
        box(L, .018, .016, x, y + .012, z + o, 'graphite', 0, 'barreCh'); box(.016, .018, L, x + o, y + .012, z, 'graphite', 0, 'barreCh')
def voyant(x, y, z): sphere(.06, x, y, z, 'cyan', 10, 6, 'voyantC')

def ouies(x, y, z, n, axe='x', l=.7, m='grille'):
    """grille d'aération : lames parallèles"""
    for k in range(n):
        o = (k - (n - 1) / 2) * .11
        box(l, .04, .06, x, y + o, z, m, .005, 'ouie') if axe == 'x' else box(.06, .04, l, x, y + o, z, m, .005, 'ouie')

# ---------------------------------------------------------------- fonderie I (5 × 5) : un four fermé, trapu
# 17/12 : refaite d'après une planche de Nano Banana (premier essai du flux « planche de vues → image → modèle ») :
# devant, la gueule du four (fente, hublot, grille qui rougeoient) entre deux piliers ; derrière, conduites qui
# descendent du toit vers un échangeur ; sur le toit, cheminée à fentes chaudes, ventilateur, ouïes et grille.
def conduite(pts, r=.045, m='graphite', nom='conduiteF'):
    """conduite coudée, colliers aux deux bouts (là où elle entre dans quelque chose)"""
    tube(pts, r, m, nom, 2)
    for p, q in ((pts[0], pts[1]), (pts[-1], pts[-2])):
        d = [q[i] - p[i] for i in range(3)]; ax = max(range(3), key=lambda i: abs(d[i]))
        cyl(r * 1.45, .05, p[0] - (.025 if ax == 0 else 0), p[1] - (.025 if ax == 1 else 0), p[2] - (.025 if ax == 2 else 0),
            'graphite', 12, .008, 'collierF', {0: 'x', 1: 'y', 2: 'z'}[ax])

def rivet(x, y, z, n, r=.045):
    """rivet cuit dans la normal map seulement (det*) ; n : axe de la face qui le porte ('x', 'y' ou 'z')"""
    sphere(r, x, y, z, 'graphite', 10, 6, 'detRivet', {'x': (.6, 1, 1), 'y': (1, .6, 1), 'z': (1, 1, .6)}[n])
def dalles(w, d, y, pas=.56, ep=.03):
    """dalles en léger relief sur le plateau du socle (cuites seulement)"""
    nx, nz = int(w / pas), int(d / pas)
    for i in range(nx):
        for k in range(nz):
            box(pas - .06, ep, pas - .06, (i - (nx - 1) / 2) * pas, y - ep / 2, (k - (nz - 1) / 2) * pas, 'coqueF', .025, 'detDalle')

def peinture(pts, y, m, nom='peint'):
    """aplat de peinture au sol (points (x, z) du jeu), cuit dans la texture de couleur seulement (peint*)"""
    import bmesh
    bm = bmesh.new(); vs = [bm.verts.new(G(x, y, z)) for x, z in pts]; f = bm.faces.new(vs)
    bmesh.ops.recalc_face_normals(bm, faces=[f])
    if f.normal.z < 0: f.normal_flip()
    return obj_bm(bm, nom, m)
def hachures(a, b, larg, y, pas=.2):
    """bande de danger de a à b (points (x, z)) : fond noir, parallélogrammes jaunes à 45°"""
    L = math.dist(a, b); ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L; vx, vz = -uz, ux
    P = lambda u, v: (a[0] + ux * u + vx * v, a[1] + uz * u + vz * v)
    h = larg / 2; cl = lambda u: max(0., min(L, u))
    peinture([P(0, -h), P(L, -h), P(L, h), P(0, h)], y, 'noir', 'peintFond')
    t = -larg
    while t < L:
        q = [(cl(t), -h), (cl(t + pas / 2), -h), (cl(t + pas / 2 + larg), h), (cl(t + larg), h)]
        if q[1][0] > q[0][0] or q[2][0] > q[3][0]: peinture([P(u, v) for u, v in q], y + .002, 'jaune', 'peintJaune')
        t += pas
def trait(a, b, larg, y, m='jaune'):
    L = math.dist(a, b); vx, vz = -(b[1] - a[1]) / L * larg / 2, (b[0] - a[0]) / L * larg / 2
    peinture([(a[0] + vx, a[1] + vz), (b[0] + vx, b[1] + vz), (b[0] - vx, b[1] - vz), (a[0] - vx, a[1] - vz)], y, m, 'peintTrait')

def c_fonderie():
    B = socleC(4.86, 4.86); W, H = 2.6, 1.5; F = W / 2; T = B + H
    corps(W, H, W, 0, B, 0, 'orange')
    # piliers graphite aux quatre coins et joints de panneaux
    for sx in (-1, 1):
        for sz in (-1, 1): box(.2, H - .02, .2, sx * (F - .04), B, sz * (F - .04), 'graphite', .03, 'pilierF')
    for sz in (-1, 1):
        for x in (-.45, .45): box(.02, H - .5, .02, x, B + .22, sz * (F + .005), 'coqueF', 0, 'jointF')
    # ---- devant (+z) : la gueule du four, en saillie entre deux gros piliers
    Z = F
    box(1.5, H - .3, .22, 0, B + .02, Z + .11, 'graphite', .04, 'caissonF')               # caisson du four
    for x in (-.68, .68): box(.22, H - .12, .34, x, B + .02, Z + .15, 'graphite', .04, 'pilierFour')
    for x in (-.68, .68): box(.24, .05, .36, x, B + H - .45, Z + .15, 'orange', .01, 'bagueF')
    Zf = Z + .23
    box(1.0, .16, .05, 0, B + .98, Zf, 'coqueF', .02, 'cadreFente'); box(.86, .08, .03, 0, B + 1.02, Zf + .02, 'braise', 0, 'fenteF')
    box(1.0, .26, .05, 0, B + .66, Zf, 'coqueF', .02, 'cadreHublot'); box(.86, .18, .03, 0, B + .7, Zf + .02, 'braise', 0, 'hublotF')
    # bas : tambour rougeoyant à nervures (le bain chaud qu'on devine)
    cyl(.2, 1.0, -.5, B + .32, Z + .16, 'braise', 24, 0, 'tambourF', 'x')
    for i in range(11): cyl(.215, .035, -.47 + i * .095, B + .32, Z + .16, 'graphite', 24, .004, 'nervureF', 'x')
    box(1.1, .06, .12, 0, B + .55, Zf + .02, 'graphite', .01, 'capotTambour')
    for sx in (-1, 1):                                                                   # arrivées d'énergie du four
        x = sx * .92; conduite([(x, B + 1.0, Z + .3), (x, B + 1.0, Z + .5), (x, B + .01, Z + .5)], .06)
        box(.2, .05, .2, x, B, Z + .5, 'graphite', .01, 'piedConduiteF')
    # ---- derrière (-z) : conduites du toit vers l'échangeur
    Zd = -F - .02
    box(.8, .5, .3, 0, B, Zd - .15, 'graphite', .03, 'echangeurF')
    ouies(0, B + .3, Zd - .31, 3, 'x', .56)
    for x in (-.25, .25):
        conduite([(x, T + .02, -.95), (x, T + .14, -.95), (x, T + .14, Zd - .1), (x, B + .5, Zd - .1)], .06)
    for sx in (-1, 1):
        x = sx * .7
        conduite([(x, B + 1.05, Zd), (x, B + 1.05, Zd - .1), (x, B + .7, Zd - .1), (sx * .4, B + .7, Zd - .1), (sx * .4, B + .4, Zd - .1)], .05)
    # ---- côtés : ouïes de part et d'autre des bouches
    for sx in (-1, 1):
        for z in (-.85, .85):
            box(.04, .36, .34, sx * (F + .01), B + .55, z, 'graphite', .01, 'cadreOuieF')
            for k in range(4): box(.03, .035, .26, sx * (F + .035), B + .6 + k * .075, z, 'grille', 0, 'ouieF')
    # ---- toit : dalle graphite, ventilateur, ouïes, grille, cheminée
    box(W - .4, .04, W - .4, 0, T, 0, 'graphite', .01, 'toitF')
    cyl(.32, .08, -.5, T + .04, -.5, 'graphite', 24, .01, 'carterVent')
    cyl(.27, .02, -.5, T + .1, -.5, 'noir', 24, 0, 'fondVent')
    for k in range(4): box(.46, .012, .08, -.5, T + .11, -.5, 'acierC', 0, 'paleVent', ry=k * math.pi / 4 + .3)
    cyl(.06, .03, -.5, T + .12, -.5, 'graphite', 12, .005, 'moyeuVent')
    box(.7, .06, .55, .42, T + .04, -.45, 'graphite', .015, 'cadreOuieT')
    for k in range(5): box(.6, .03, .05, .42, T + .1, -.65 + k * .1, 'grille', 0, 'ouieT')
    box(.55, .05, .55, .5, T + .04, .45, 'grille', .01, 'grilleT')
    for k in range(5): box(.5, .012, .02, .5, T + .09, .27 + k * .09, 'graphite', 0, 'mailleT')
    # cheminée : collier, fût, anneau chaud, couronne à fentes, grille rougeoyante
    cx, cz = -.45, .45
    cyl(.42, .18, cx, T + .04, cz, 'graphite', 24, .02, 'colC')
    cyl(.32, .62, cx, T + .22, cz, 'graphite', 24, .02, 'futC')
    cyl(.335, .07, cx, T + .5, cz, 'orange', 24, 0, 'anneauC')
    cyl(.3, .3, cx, T + .84, cz, 'braise', 24, 0, 'fentesC')
    for k in range(12):
        a = k * math.pi / 6
        box(.07, .3, .05, cx + .31 * math.cos(a), T + .84, cz + .31 * math.sin(a), 'graphite', 0, 'barreC', ry=-a + math.pi / 2)
    cyl(.37, .07, cx, T + 1.14, cz, 'graphite', 24, .01, 'capC')
    cyl(.26, .01, cx, T + 1.2, cz, 'braise', 16, 0, 'feuC'); grilleCh(cx, T + 1.21, cz, .3)
    conduite([(cx + .3, T + .3, cz - .1), (cx + .55, T + .3, cz - .1), (cx + .55, T + .04, cz - .1)], .035)
    voyant(F - .15, T + .06, F - .15)
    # ---- marquages peints au sol : hachures le long des tapis et devant le four, liseré jaune autour de l'usine
    yp = B + .006
    for sx in (-1, 1):
        for sz in (-1, 1): hachures((sx * (F + .12), sz * .66), (sx * 2.3, sz * .66), .16, yp)
    hachures((-1.05, F + .78), (1.05, F + .78), .16, yp)
    e = F + .3
    for sx in (-1, 1):
        trait((sx * e, -e), (sx * e, -.85), .05, yp); trait((sx * e, .85), (sx * e, e), .05, yp)
    trait((-e, -e), (e, -e), .05, yp)
    for sx in (-1, 1): trait((sx * e, e), (sx * 1.05, e), .05, yp)
    # ---- relief cuit (normal map) : rivets, dalles du socle
    dalles(4.48, 4.48, B)
    for y in (B + .34, B + 1.08):
        for k in range(11):
            t = -1.0 + k * .2
            for sz in (-1, 1):
                if not (sz > 0 and abs(t) < .85): rivet(t, y, sz * F, 'z')
            for sx in (-1, 1):
                if abs(t) > .62: rivet(sx * F, y, t, 'x')
    for k in range(7):                                                                    # caisson du four
        x = -.6 + k * .2; rivet(x, B + H - .38, F + .22, 'z'); rivet(x, B + .08, F + .22, 'z')
    for k in range(16):                                                                   # cheminée
        a = k * math.pi / 8; rivet(cx + .32 * math.cos(a), T + .32, cz + .32 * math.sin(a), 'x' if abs(math.cos(a)) > .7 else 'z', .034)
    for sx in (-1, 1):
        for sz in (-1, 1): rivet(sx * (F - .32), T + .04, sz * (F - .32), 'y')
    bouche(-2.5, 0, '-x', True, 2.5 - F, ('minFer', 'roc'))
    bouche(2.5, 0, '+x', False, 2.5 - F, ('acierC', 'lingot'))

# ---------------------------------------------------------------- fonderie II (5 × 5) : tour octogonale haute
def c_fonderie2():
    """fonderie II (5 × 5). 18/12 : refaite d'après la planche de Nano Banana : le minerai monte par un élévateur au coin
    avant gauche jusqu'à une trémie qui verse dans la tour octogonale ; le métal fondu coule par une rigole rougeoyante
    à droite jusqu'au refroidisseur posé contre la bouche de sortie ; passerelle grillagée autour de la tour (échelle
    depuis le sol), dôme nervuré, deux cheminées ; porte, ouïes et écrans devant, conduites et boîtiers au dos"""
    B = socleC(4.86, 4.86); W, H = 3.2, 1.35
    corps(W, H, W, 0, B, 0, 'orange', yb=.2)
    Y = B + H; R, HT = 1.2, 2.2; AP = R * math.cos(math.pi / 8); Zf = W / 2 + .015
    cyl(R + .1, .14, 0, Y, 0, 'graphite', 8, .02, 'baseTour')
    cyl(R, HT, 0, Y + .14, 0, 'coque', 8, .03, 'tour', lisse=False)
    for k in range(8):                                    # nervures boulonnées aux arêtes, fentes rougeoyantes une face sur deux
        a = k * math.pi / 4
        box(.1, HT, .1, math.cos(a) * R, Y + .14, math.sin(a) * R, 'graphite', .01, 'nervure', -a)
        for yy in (Y + .4, Y + 1.0, Y + 1.9): rivet(math.cos(a) * (R + .05), yy, math.sin(a) * (R + .05), 'x')
        if k % 2 == 0:
            b = a + math.pi / 8
            box(.06, 1.0, .16, math.cos(b) * AP, Y + .25, math.sin(b) * AP, 'braise', 0, 'fenteT', -b)
            box(.06, .5, .16, math.cos(b) * AP, Y + 1.5, math.sin(b) * AP, 'braise', 0, 'fenteT', -b)
    cyl(R + .02, .14, 0, Y + .14 + HT - .45, 0, 'orange', 8, .01, 'cercleT', lisse=False)
    Y2 = Y + .14 + HT
    cyl(R + .12, .22, 0, Y2, 0, 'graphite', 8, .02, 'couronneT')
    cyl(.95, .5, 0, Y2 + .22, 0, 'coqueF', 24, .02, 'domeT', r2=.55)
    for k in range(8):                                    # nervures du dôme
        a = k * math.pi / 4 + math.pi / 8
        poutre((math.cos(a) * .97, Y2 + .22, math.sin(a) * .97), (math.cos(a) * .57, Y2 + .72, math.sin(a) * .57), .05, .04, 'graphite', 'nervureDome')
    for s_ in (-1, 1):
        cyl(.18, 1.1, s_ * .32, Y2 + .3, 0, 'graphite', 16, .01, 'chemT')
        cyl(.19, .07, s_ * .32, Y2 + 1.25, 0, 'braise', 16, 0, 'anneauT'); grilleCh(s_ * .32, Y2 + 1.4, 0, .18, 12)
    # passerelle grillagée autour de la tour, consoles, rambarde ouverte au dos pour l'échelle
    YW = Y + 1.2; Ro = AP + .5; Rv = Ro / math.cos(math.pi / 8)
    for k in range(8):
        b = k * math.pi / 4 + math.pi / 8; rr = AP + .25; Lt = 2 * Ro * math.tan(math.pi / 8) + .02
        a = k * math.pi / 4
        poutre((math.cos(a) * (R + .04), YW - .45, math.sin(a) * (R + .04)), (math.cos(a) * (Rv - .05), YW - .01, math.sin(a) * (Rv - .05)), .05, .05, 'graphite', 'console')
    cyl(Rv, .04, 0, YW, 0, 'acierC', 8, 0, 'passerelle', lisse=False); cyl(Rv + .02, .07, 0, YW - .03, 0, 'graphite', 8, 0, 'rivePasserelle', lisse=False)
    _creuser_cyl(R + .03, YW - .2, YW + .2, ('passerelle',)); _creuser_cyl(Rv - .04, YW - .2, YW + .2, ('rivePasserelle',))
    for k in range(16):                                   # lattes du caillebotis
        b = k * math.pi / 8 + math.pi / 16
        poutre((math.cos(b) * (R + .08), YW + .045, math.sin(b) * (R + .08)), (math.cos(b) * (AP + .45), YW + .045, math.sin(b) * (AP + .45)), .03, .01, 'grille', 'latte')
    V = lambda k: (math.cos(k * math.pi / 4) * Rv, math.sin(k * math.pi / 4) * Rv)
    p0, p1 = V(6), V(7); q0, q1 = V(5), V(6)
    pts = [(p0[0] + (p1[0] - p0[0]) * .22, p0[1] + (p1[1] - p0[1]) * .22)] + [V(k) for k in range(7, 14)] + [(q1[0] + (q0[0] - q1[0]) * .22, q1[1] + (q0[1] - q1[1]) * .22)]
    garde_corps(pts, YW + .04, .42, 'graphite', .016)
    echelle(0, -W / 2 - .02, B, YW + .45, '-z', True, 'graphite')
    echelle(0, -R - .12, YW + .04, Y2 + .3, '-z', False, 'graphite')
    # élévateur à minerai (coin avant gauche) : colonne, trémie ouverte garnie, goulotte vers la tour
    ex, ez = -1.22, 1.22
    box(.42, .62, .42, ex, Y, ez, 'coqueF', .03, 'elevateur'); box(.44, .06, .44, ex, Y + .3, ez, 'orange', 0, 'bandeElev')
    box(.5, .26, .5, ex, Y + .62, ez, 'graphite', .02, 'tremieF'); box(.4, .02, .4, ex, Y + .86, ez, 'noir', 0, 'fondTremieF')
    for k, (dx, dz) in enumerate(((-.08, -.06), (.09, .05), (-.04, .1), (.08, -.09), (0, 0))):
        roc(.08, ex + dx, Y + .86, ez + dz, 'minFer', seed=k + 11, sub=1, nom='minTremie')
    poutre((ex + .2, Y + .72, ez - .2), (-.66, Y + .55, .66), .18, .1, 'graphite', 'goulotteF')
    box(.3, .3, .1, -.8, Y + .4, .8, 'graphite', .02, 'trappeTour', math.pi / 4)
    # coulée : trou de coulée à droite, rigole rougeoyante sur le toit, chute contre le mur, refroidisseur près de la sortie
    zc = -.82
    box(.24, .24, .2, .88, Y + .3, zc, 'graphite', .02, 'trouCoulee'); box(.1, .1, .04, 1.0, Y + .37, zc, 'braise', 0, 'feuCoulee')
    box(.72, .1, .2, 1.3, Y + .26, zc, 'graphite', .01, 'rigole'); box(.68, .02, .12, 1.3, Y + .35, zc, 'braise', 0, 'metalRigole')
    box(.2, Y + .36 - (B + .62), .22, 1.72, B + .62, zc, 'graphite', .01, 'chuteC'); box(.04, Y + .26 - (B + .62), .12, 1.83, B + .66, zc, 'braise', 0, 'metalChute')
    box(.56, .6, .38, 1.9, B, zc - .02, 'coqueF', .03, 'refroidisseur'); box(.58, .05, .4, 1.9, B + .6, zc - .02, 'graphite', .01, 'couvRefroid')
    ouies(2.19, B + .3, zc - .02, 3, 'z', .28)
    # façade : porte à hublot et lampe, ouïes, écrans, petite conduite
    xp = -.75
    _percer(xp, W / 2, 0, B - .01, B + .9, .5, noms=('bandeC', 'jupeC'))
    box(.46, .88, .05, xp, B, Zf, 'graphite', .02, 'cadrePorte'); box(.36, .8, .04, xp, B, Zf + .02, 'coqueF', .02, 'porteF')
    box(.14, .1, .02, xp, B + .58, Zf + .045, 'vitre', 0, 'hublotPorte'); box(.2, .05, .04, xp, B + .96, Zf + .02, 'lampe', 0, 'lampePorte')
    for x in (.25, .85):
        box(.46, .3, .04, x, B + .8, Zf, 'graphite', .01, 'cadreOuies')
        for k in range(3): box(.4, .035, .02, x, B + .85 + k * .08, Zf + .025, 'grille', 0, 'ouieF')
        box(.4, .24, .04, x, B + .38, Zf, 'graphite', .01, 'cadreEcran'); box(.34, .18, .02, x, B + .41, Zf + .025, 'ecran', 0, 'ecranF')
    box(.16, .2, .06, -1.3, B + .45, Zf, 'coqueF', .01, 'boitierF')
    conduite([(-1.3, B + .45, Zf + .05), (-1.3, B + .2, Zf + .05), (-1.05, B + .2, Zf + .05)], .03, 'graphite')
    # côté droit : armoire de commande à côté de la coulée
    Xd = W / 2 + .015
    box(.05, .5, .4, Xd, B + .25, .95, 'graphite', .01, 'cadreEcranD'); box(.02, .3, .3, Xd + .03, B + .4, .95, 'ecran', 0, 'ecranD')
    # côté gauche : grille
    Xg = -W / 2 - .015
    box(.04, .3, .6, Xg, B + .75, -.95, 'graphite', .01, 'cadreGrilleG')
    for k in range(3): box(.02, .035, .52, Xg - .025, B + .8 + k * .08, -.95, 'grille', 0, 'ouieG')
    # dos : ouïes, deux boîtiers électriques, conduites
    Zd = -W / 2 - .02
    for x in (-.95, .5):
        box(.6, .3, .04, x, B + .75, Zd, 'graphite', .01, 'cadreOuiesA')
        for k in range(3): box(.54, .035, .02, x, B + .8 + k * .08, Zd - .025, 'grille', 0, 'ouieA')
    for x in (1.0, 1.3):
        box(.2, .34, .08, x, B + .55, Zd - .02, 'coqueF', .01, 'boitierA'); box(.08, .03, .02, x, B + .8, Zd - .07, 'cyan', 0, 'voyantA')
        conduite([(x, B + .55, Zd - .04), (x, B + .1, Zd - .04)], .025, 'graphite')
    conduite([(-1.35, B + .35, Zd - .05), (-.4, B + .35, Zd - .05), (-.4, B + .6, Zd - .05)], .04, 'acierC')
    voyant(W / 2 - .15, Y + .06, W / 2 - .15); voyant(-W / 2 + .15, Y + .06, -W / 2 + .15)
    bouche(-2.5, 0, '-x', True, 2.5 - W / 2, ('minFer', 'roc'))
    bouche(2.5, 0, '+x', False, 2.5 - W / 2, ('acierC', 'lingot'))
    yp = B + .006; e = 2.13
    for sx in (-1, 1):
        for sz in (-1, 1):
            hachures((sx * e, sz * e), (sx * (e - .7), sz * e), .16, yp); hachures((sx * e, sz * (e - .12)), (sx * e, sz * (e - .6)), .16, yp)
    dalles(4.2, 4.2, B)

# ---------------------------------------------------------------- assembleuse I (6 × 5) : boîte vitrée, presse qui va et vient
def c_assembleuse():
    # 18/12 : refaite d'après la planche de Nano Banana : verrière en cadre surélevé où quatre petits bras robots jaunes
    # travaillent une pièce qui étincelle ; portique à quatre poteaux (chapeaux bleus, câbles), tête de presse (vide
    # « Coulisse », qui monte et descend) ; écrans bleus et porte devant, climatiseurs et conduites au dos.
    B = socleC(5.86, 4.86); W, H, D = 3.6, 1.2, 2.8
    corps(W, H, D, 0, B, 0, 'bleuV', yb=.3)
    Y = B + H
    # verrière à plat sur le toit (montants fins, carreaux ouverts) au-dessus d'un atelier creusé dans la coque :
    # on voit d'en haut quatre bras robots travailler la pièce ; ouverture au milieu pour la presse
    vw, vd, pf = 2.3, 1.7, .42
    _percer(0, 0, 0, Y - pf, Y + .2, vw, ep=vd, noms=('coqueC',))
    Yf = Y - pf
    box(vw, .02, vd, 0, Yf, 0, 'blanc', 0, 'solAtelier')
    for x in (-.75, -.3, .3, .75): box(.03, .005, vd - .1, x, Yf + .02, 0, 'lumBleu', 0, 'ligneSol')
    for sz in (-1, 1): box(vw, pf, .03, 0, Yf, sz * (vd / 2 - .015), 'graphite', 0, 'paroiAtelier')
    for sx in (-1, 1): box(.03, pf, vd, sx * (vw / 2 - .015), Yf, 0, 'graphite', 0, 'paroiAtelier')
    for sz in (-1, 1):
        for k in range(3): box(.3, .03, .02, -.7 + k * .7, Y - .1, sz * (vd / 2 - .04), 'lampe', 0, 'lampeAtelier')
    for sz in (-1, 1): box(vw + .14, .07, .07, 0, Y, sz * (vd / 2 + .035), 'graphite', .01, 'cadreVerriere')
    for sx in (-1, 1): box(.07, .07, vd, sx * (vw / 2 + .035), Y, 0, 'graphite', .01, 'cadreVerriere')
    for sz in (-1, 1): box(vw + .1, .015, .025, 0, Y + .07, sz * (vd / 2 + .01), 'cyan', 0, 'lisereVerriere')
    for sx in (-1, 1): box(.025, .015, vd, sx * (vw / 2 + .01), Y + .07, 0, 'cyan', 0, 'lisereVerriere')
    for x in (-.75, -.3, .3, .75): box(.04, .04, vd, x, Y + .02, 0, 'graphite', 0, 'chevronV')
    for z in (-.3, .3): box(vw, .04, .04, 0, Y + .02, z, 'graphite', 0, 'pannesV')
    for x0, x1 in ((-vw / 2, -.75), (-.75, -.3), (.3, .75), (.75, vw / 2)):     # reflets de vitre : fines barres en biais
        for z0, z1 in ((-vd / 2, -.3), (.3, vd / 2)):
            poutre((x0 + .08, Y + .05, z1 - .08), (x0 + (x1 - x0) * .55, Y + .05, z0 + .08), .02, .008, 'cyan', 'refletV')
    box(1.0, .08, .36, 0, Yf + .02, 0, 'graphite', .01, 'etabli'); box(.38, .1, .26, 0, Yf + .1, 0, 'acierC', .01, 'piece')
    sphere(.06, .06, Yf + .24, .02, 'lampe', 8, 6, 'etincelle')
    for sx in (-1, 1):
        for sz in (-1, 1):
            x0, z0 = sx * .8, sz * .52
            cyl(.1, .08, x0, Yf + .02, z0, 'graphite', 12, .01, 'socleRobot')
            e = (x0 * .75, Yf + .36, z0 * .7); w_ = (sx * .22, Yf + .28, sz * .1)
            poutre((x0, Yf + .08, z0), e, .1, .1, 'jaune', 'brasRobot', .01); poutre(e, w_, .08, .08, 'jaune', 'avantBrasRobot', .01)
            sphere(.065, e[0], e[1], e[2], 'graphite', 8, 6, 'coudeRobot')
            cyl(.035, .06, w_[0], w_[1] - .06, w_[2], 'graphite', 8, 0, 'outilRobot')
    # portique : poteaux à chapeaux bleus, rails, pont, câbles
    for (x, z) in ((-1.45, -1.15), (1.45, -1.15), (1.45, 1.15), (-1.45, 1.15)):
        box(.14, 1.0, .14, x, Y, z, 'graphite', .02, 'poteauP'); box(.2, .12, .2, x, Y + 1.0, z, 'bleuV', .02, 'chapeauP')
    for z in (-1.15, 1.15): poutre((-1.45, Y + 1.0, z), (1.45, Y + 1.0, z), .12, .14, 'graphite', 'railP')
    poutre((0, Y + 1.04, -1.25), (0, Y + 1.04, 1.25), .2, .16, 'graphite', 'pontP')
    for z in (-1.25, 1.25): box(.28, .14, .1, 0, Y + .97, z, 'bleuV', .02, 'chariotP')
    for z in (-1.08, 1.08):
        for sx in (-1, 1): courbe([(sx * 1.4, Y + .98, z), (sx * .75, Y + .78, z), (sx * .12, Y + .97, z)], .014, 'noir', 'cableP', 2, 8)
    # presse : vérin fixé sous le pont (la tige y coulisse toujours), tête à matrice qui descend frapper la pièce
    cyl(.13, .48, 0, Y + .5, 0, 'bleuV', 16, .02, 'verinP'); cyl(.15, .05, 0, Y + .5, 0, 'graphite', 16, .01, 'colletP')
    cyl(.15, .05, 0, Y + .93, 0, 'graphite', 16, .01, 'colletP')
    for sx in (-1, 1): conduite([(sx * .13, Y + .88, 0), (sx * .22, Y + .88, 0), (sx * .22, Y + 1.04, 0)], .022)
    c = vide('Coulisse', 0, Y + .9, 0)
    for p in (box(.3, .2, .3, 0, Y + .09, 0, 'graphite', .03, 'teteP'), box(.32, .05, .32, 0, Y + .17, 0, 'jaune', .01, 'bandeP'),
              box(.22, .06, .22, 0, Y + .03, 0, 'acierC', .01, 'matriceP'), cyl(.06, .5, 0, Y + .29, 0, 'acierC', 12, .01, 'tigeP')):
        enfant(p, c)
    # devant : écrans bleus, porte, armoire et pupitre
    Zf = D / 2 + .015
    for k in range(4):
        x = -1.3 + k * .42; box(.36, .26, .04, x, B + .5, Zf, 'graphite', .01, 'cadreEcran'); box(.3, .2, .02, x, B + .53, Zf + .02, 'lumBleu', 0, 'ecranA')
    box(.26, .4, .1, .45, B + .3, Zf + .03, 'graphite', .02, 'pupitreA'); box(.18, .08, .02, .45, B + .58, Zf + .085, 'cyan', 0, 'voyantPupitre')
    xp = 1.05
    _percer(xp, D / 2, 0, B - .01, B + .86, .48, noms=('bandeC', 'jupeC'))
    box(.44, .84, .05, xp, B, Zf, 'graphite', .02, 'cadrePorte'); box(.34, .76, .04, xp, B, Zf + .02, 'coqueF', .02, 'porteA')
    box(.14, .12, .02, xp, B + .55, Zf + .045, 'vitre', 0, 'hublotPorte'); box(.03, .1, .03, xp + .12, B + .36, Zf + .05, 'bleuV', 0, 'poigneePorte')
    box(.24, .3, .08, 1.5, B + .35, Zf + .02, 'coqueF', .02, 'armoireA'); box(.08, .08, .02, 1.5, B + .52, Zf + .065, 'jaune', 0, 'panneauDanger')
    # derrière : grande grille, climatiseurs, conduites, armoires électriques
    Zd = -D / 2 - .02
    box(.9, .45, .04, -1.0, B + .5, Zd, 'graphite', .01, 'cadreGrilleA')
    for k in range(5): box(.82, .035, .03, -1.0, B + .54 + k * .08, Zd - .025, 'grille', 0, 'ouieA')
    for k in range(2):
        x = -1.25 + k * .5
        box(.44, .4, .3, x, B, Zd - .15, 'coqueF', .03, 'climA')
        cyl(.15, .02, x, B + .2, Zd - .3, 'noir', 20, 0, 'fondVentil', 'z')
        for j in range(4):
            a = j * math.pi / 2 + .4
            poutre((x, B + .2, Zd - .315), (x + .13 * math.cos(a), B + .2 + .13 * math.sin(a), Zd - .315), .05, .012, 'acierC', 'paleVentil')
    conduite([(-.75, B + .3, Zd - .15), (-.4, B + .3, Zd - .15), (-.4, B + .7, Zd - .15), (.2, B + .7, Zd - .15), (.2, B + .7, Zd)], .045)
    for k, x in enumerate((.65, 1.0)):
        box(.26, .34, .1, x, B + .4, Zd - .05, 'coqueF', .02, 'armoireDos'); conduite([(x, B + .4, Zd - .05), (x, B + .01, Zd - .05)], .03)
    # côtés : ouïes et conduite qui descend au sol
    for sx in (-1, 1):
        for z in (-.95, .95):
            box(.04, .3, .34, sx * (W / 2 + .01), B + .28, z, 'graphite', .01, 'cadreOuieA')
            for k in range(3): box(.03, .035, .26, sx * (W / 2 + .035), B + .33 + k * .08, z, 'grille', 0, 'ouieCote')
    voyant(W / 2 - .15, Y + .06, D / 2 - .15)
    # marquages et relief cuits
    yp = B + .006; ex, ez = 2.63, 2.13
    for sx in (-1, 1):
        for sz in (-1, 1):
            hachures((sx * ex, sz * ez), (sx * (ex - .9), sz * ez), .16, yp); hachures((sx * ex, sz * (ez - .12)), (sx * ex, sz * (ez - .8)), .16, yp)
    dalles(5.04, 4.48, B)
    for k in range(15):
        t = -1.6 + k * .228
        rivet(t, B + .78, -D / 2, 'z')
    for k in range(11):
        t = -1.15 + k * .23
        for sx in (-1, 1): rivet(sx * W / 2, B + .78, t, 'x')
    bouche(-3, 0, '-x', True, 3 - W / 2, ('acierC', 'lingot'))
    bouche(3, 0, '+x', False, 3 - W / 2, ('caisseB', 'caisse'))

# ---------------------------------------------------------------- assembleuse II (6 × 6) : socle, tambour et tête qui tourne
def _creuser_cyl(r, y0, y1, noms, x=0, z=0):
    """creuse un cylindre vertical (rayon r, de y0 à y1) dans les objets nommés noms"""
    import bpy
    c = cyl(r, y1 - y0, x, y0, z, 'noir', 48, 0, '_coupe')
    bpy.context.view_layer.update()
    for o in list(bpy.data.objects):
        if o.type != 'MESH' or not o.name.startswith(noms): continue
        m = o.modifiers.new('creuse', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
        dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        o.modifiers.clear(); o.data = me
    bpy.data.objects.remove(c, do_unlink=True)

def c_assembleuse2():
    # 18/12 : refaite d'après la planche de Nano Banana : tambour creusé où l'on voit d'en haut un atelier circulaire
    # éclairé (six postes à petits bras bleus) sous la tourelle à trois bras qui tourne (vide « Tete ») ; colonnes
    # cerclées reliées au tambour, climatiseur et conduites sur le toit, porte, écrans, échelle, hachures.
    B = socleC(5.86, 5.86); W, H, D = 4.0, 1.4, 4.4
    corps(W, H, D, 0, B, 0, 'bleuV', yb=.22)
    Y = B + H
    cyl(1.6, .12, 0, Y, 0, 'graphite', 40, .02, 'baseTambour')
    cyl(1.45, 1.1, 0, Y + .12, 0, 'coqueF', 40, .02, 'tambour')
    cyl(1.47, .08, 0, Y + .62, 0, 'lumBleu', 40, 0, 'joint')
    cyl(1.55, .15, 0, Y + 1.22, 0, 'graphite', 40, .02, 'chapeauT')
    # atelier creusé dans le tambour, vu d'en haut
    ri, Yf = 1.08, Y + .8
    _creuser_cyl(ri, Yf, Y + 1.5, ('tambour', 'chapeauT', 'joint'))
    cyl(ri, .02, 0, Yf, 0, 'creme', 40, 0, 'solAtelier')
    cyl(.36, .12, 0, Yf + .02, 0, 'graphite', 24, .01, 'plateau')
    cyl(ri + .03, .03, 0, Y + 1.3, 0, 'cyan', 40, 0, 'lisereAtelier'); _creuser_cyl(ri - .005, Y + 1.25, Y + 1.4, ('lisereAtelier',))
    for k in range(6):
        a = k * math.pi / 3 + math.pi / 6; ca, sa = math.cos(a), math.sin(a)
        box(.34, .12, .22, ca * .72, Yf + .02, sa * .72, 'graphite', .01, 'poste', -a)
        box(.14, .06, .12, ca * .72, Yf + .14, sa * .72, 'acierC', .01, 'piecePoste', -a)
        e = (ca * .55, Yf + .36, sa * .55)
        poutre((ca * .9, Yf + .02, sa * .9), (ca * .9, Yf + .2, sa * .9), .07, .07, 'bleuV', 'pied', .01)
        poutre((ca * .9, Yf + .2, sa * .9), e, .06, .06, 'bleuV', 'brasPoste', .01)
        box(.04, .1, .04, e[0], e[1] - .1, e[2], 'graphite', 0, 'outilPoste')
        box(.25, .03, .02, ca * (ri - .03), Y + 1.12, sa * (ri - .03), 'lampe', 0, 'lampeAtelier', -a + math.pi / 2)
    # tourelle à trois bras au-dessus de l'atelier (tourne)
    t = vide('Tete', 0, Y + 1.37, 0)
    ps = [cyl(.42, .3, 0, Y + 1.37, 0, 'coque', 24, .03, 'moyeu'), cyl(.26, .1, 0, Y + 1.67, 0, 'bleuV', 20, .01, 'capT'),
          cyl(.1, .5, 0, Y + .9, 0, 'acierC', 12, .01, 'axeT')]
    for k in range(3):
        a = k * 2 * math.pi / 3
        ps.append(poutre((math.cos(a) * .4, Y + 1.5, math.sin(a) * .4), (math.cos(a) * 1.3, Y + 1.5, math.sin(a) * 1.3), .16, .12, 'graphite', 'brasT'))
        ps.append(box(.26, .22, .26, math.cos(a) * 1.3, Y + 1.37, math.sin(a) * 1.3, 'bleuV', .03, 'outilT', -a))
        ps.append(sphere(.05, math.cos(a) * 1.3, Y + 1.63, math.sin(a) * 1.3, 'cyan', 8, 6, 'feuT'))
    for p in ps: enfant(p, t)
    # deux colonnes techniques cerclées aux coins arrière, reliées au tambour et au toit
    for sz in (-1, 1):
        x, z = -1.6, sz * 1.8
        cyl(.24, 1.6, x, Y, z, 'coque', 20, .02, 'colonne'); cyl(.25, .06, x, Y + 1.0, z, 'lumBleu', 20, 0, 'bagueCol')
        for yy in (.3, 1.3): cyl(.26, .1, x, Y + yy, z, 'graphite', 20, .01, 'cercleCol')
        cyl(.27, .1, x, Y + 1.6, z, 'graphite', 20, .01, 'capCol')
        conduite([(x + .2, Y + .9, z * .92), (-1.0, Y + .9, z * .62)], .06, 'acierC')
        conduite([(x + .15, Y + .5, z - sz * .15), (x + .5, Y + .5, z - sz * .15), (x + .5, Y + .01, z - sz * .15)], .045, 'acierC')
    # toit : climatiseur à deux ventilateurs (arrière droit), conduites et boîtier (avant droit)
    cx, cz = 1.4, -1.65
    box(.9, .3, .55, cx, Y, cz, 'coqueF', .03, 'climT')
    for k in (-1, 1):
        cyl(.18, .02, cx + k * .22, Y + .3, cz, 'noir', 20, 0, 'fondVentil')
        for j in range(4):
            a = j * math.pi / 2 + .5
            poutre((cx + k * .22, Y + .325, cz), (cx + k * .22 + .16 * math.cos(a), Y + .325, cz + .16 * math.sin(a)), .05, .012, 'acierC', 'paleVentil')
    conduite([(cx - .45, Y + .15, cz), (.9, Y + .15, cz), (.9, Y + .15, -1.2), (.95, Y + .45, -1.1)], .05, 'acierC')
    bx, bz = 1.35, 1.55
    box(.4, .35, .3, bx, Y, bz, 'graphite', .02, 'boitierT'); box(.3, .06, .02, bx, Y + .25, bz + .16, 'cyan', 0, 'voyantT')
    for k in range(3): conduite([(bx - .12 + k * .12, Y + .35, bz), (bx - .12 + k * .12, Y + .5, bz), (bx - .12 + k * .12, Y + .5, bz - .5), (.75 + k * .1, Y + .5, .95)], .035, 'acierC')
    # devant : porte (bandeau percé), lampe verte, boîtier électrique, trois écrans
    Zf = D / 2 + .015; xp = -1.2
    _percer(xp, D / 2, 0, B - .01, B + .9, .52, noms=('bandeC', 'jupeC'))
    box(.48, .88, .05, xp, B, Zf, 'graphite', .02, 'cadrePorte'); box(.38, .8, .04, xp, B, Zf + .02, 'coqueF', .02, 'porteA')
    box(.14, .14, .02, xp, B + .56, Zf + .045, 'vitre', 0, 'hublotPorte'); box(.03, .1, .03, xp + .13, B + .38, Zf + .05, 'bleuV', 0, 'poigneePorte')
    box(.22, .05, .05, xp, B + .96, Zf + .03, 'lumVerte', 0, 'lampePorte')
    box(.2, .28, .08, -1.7, B + .45, Zf + .02, 'coqueF', .02, 'boitierA'); conduite([(-1.7, B + .45, Zf + .06), (-1.7, B + .02, Zf + .06)], .025)
    for k in range(3):
        x = .1 + k * .5; box(.42, .3, .04, x, B + .5, Zf, 'graphite', .01, 'cadreEcran'); box(.36, .22, .02, x, B + .54, Zf + .02, 'ecran', 0, 'ecranA')
    # côté droit : échelle jusqu'au toit, grille, armoire
    Xd = W / 2 + .015
    echelle(Xd + .06, -1.0, B, Y + .05, 'x', False, 'graphite')
    box(.04, .3, .5, Xd, B + .5, 1.55, 'graphite', .01, 'cadreGrilleD')
    for k in range(4): box(.03, .035, .42, Xd + .025, B + .54 + k * .07, 1.55, 'grille', 0, 'ouieD')
    box(.1, .4, .3, Xd + .04, B + .25, -1.7, 'coqueF', .02, 'armoireD')
    # derrière : grande grille, boîtier et conduites qui descendent
    Zd = -D / 2 - .02
    box(1.2, .5, .04, -.4, B + .45, Zd, 'graphite', .01, 'cadreGrilleA')
    for k in range(6): box(1.12, .035, .03, -.4, B + .5 + k * .07, Zd - .025, 'grille', 0, 'ouieA')
    box(.3, .34, .1, 1.3, B + .45, Zd - .05, 'coqueF', .02, 'boitierDos')
    for k in (-1, 1): conduite([(1.3 + k * .08, B + .45, Zd - .07), (1.3 + k * .08, B + .02, Zd - .07)], .025)
    # côté gauche : boîtier entre les deux bouches
    box(.1, .34, .26, -W / 2 - .04, B + .5, 0, 'coqueF', .02, 'boitierG')
    conduite([(-W / 2 - .07, B + .5, 0), (-W / 2 - .07, B + .02, 0)], .025); conduite([(-W / 2 - .07, B + .84, 0), (-W / 2 - .07, Y + .02, 0)], .025)
    voyant(W / 2 - .15, Y + .06, D / 2 - .15)
    bouche(-3, -1.5, '-x', True, 3 - W / 2, ('acierC', 'lingot')); bouche(-3, 1.5, '-x', True, 3 - W / 2, ('cuivre', 'lingot'))
    bouche(3, .5, '+x', False, 3 - W / 2, ('caisseB', 'caisse'))
    # marquages et relief cuits
    yp = B + .006; ex, ez = 2.63, 2.63
    for sx in (-1, 1):
        for sz in (-1, 1):
            hachures((sx * ex, sz * ez), (sx * (ex - .8), sz * ez), .16, yp); hachures((sx * ex, sz * (ez - .12)), (sx * ex, sz * (ez - .7)), .16, yp)
    dalles(5.04, 5.04, B)
    for k in range(13):
        t_ = -1.65 + k * .275
        for sz in (-1, 1):
            if not (sz == 1 and abs(t_ - xp) < .32): rivet(t_, B + .98, sz * D / 2, 'z')

# ---------------------------------------------------------------- foreuse I (4 × 4) : boîtier posé sur le gisement, tête qui tourne
def vis_sans_fin(x, z, y0, y1, r0, r1, tours, m, nom='visF'):
    """filet hélicoïdal (ruban épaissi) de y0 à y1 autour de (x, z)"""
    import bmesh
    bm = bmesh.new(); n = int(tours * 24); prev = None
    for i in range(n + 1):
        t = i / n; a = t * tours * 2 * math.pi; y = y0 + (y1 - y0) * t
        vi = bm.verts.new(G(x + r0 * math.cos(a), y, z + r0 * math.sin(a))); vo = bm.verts.new(G(x + r1 * math.cos(a), y, z + r1 * math.sin(a)))
        if prev: bm.faces.new((prev[0], prev[1], vo, vi))
        prev = (vi, vo)
    o = obj_bm(bm, nom, m); so = o.modifiers.new('ep', 'SOLIDIFY'); so.thickness = .03
    for f in o.data.polygons: f.use_smooth = True
    return o

# 17/12 : refaite d'après la planche de Nano Banana : caisson posé sur un châssis ouvert devant, où l'on voit la vis
# sans fin descendre dans le gisement (elle tourne, comme la tête) ; derrière, caisson fermé jusqu'au sol (ventilateurs,
# réservoirs) ; tête motorisée sur le toit, échelle, hachures autour du socle.
def c_foreuse():
    B = socleC(3.86, 3.86); W = 2.4; F = W / 2; Y0 = B + .55; H = .62; T = Y0 + H
    # ---- caisson du haut
    box(W, H, W, 0, Y0, 0, 'coque', .1, 'coqueC', seg=3)
    box(W + .08, .12, W + .08, 0, Y0, 0, 'graphite', .03, 'jupeC')
    box(W + .1, .09, W + .1, 0, T - .26, 0, 'jaune', .02, 'bandeC')
    # ---- bas : caisson fermé derrière, châssis ouvert devant
    zc = -.25                                                                       # séparation fermé / ouvert
    box(W - .06, Y0 - B, F + zc - .03, 0, B, (-F + zc) / 2, 'coqueF', .04, 'basFerme')
    box(W, .12, F + zc, 0, B, (-F + zc) / 2, 'graphite', .02, 'jupeBas')
    for x in (-F + .07, F - .07):
        for z in (zc, F - .07): box(.14, Y0 - B, .14, x, B, z, 'graphite', .02, 'poteauF')
    box(W, .1, .1, 0, Y0 - .1, F - .07, 'graphite', .01, 'traverseF')
    xv, zv = -.15, .72                                                              # la vis, bien en avant
    for x0, x1 in ((-F + .14, xv - .55), (xv + .55, F - .14)):                     # devant : grillage + croix de Saint-André
        xm, lw = (x0 + x1) / 2, x1 - x0
        box(lw, Y0 - B - .14, .03, xm, B + .04, F - .07, 'grille', 0, 'grillageF')
        for k in range(int(lw / .1)): box(.012, Y0 - B - .14, .02, x0 + .05 + k * .1, B + .04, F - .05, 'graphite', 0, 'mailleF')
        for sgn in (-1, 1): poutre((xm - sgn * lw / 2, B + .06, F - .04), (xm + sgn * lw / 2, Y0 - .1, F - .04), .05, .04, 'graphite', 'croixF')
    lz = F - .14 - zc                                                               # côté gauche : grillage et croix
    box(.03, Y0 - B - .14, lz, -F + .07, B + .04, (zc + F - .07) / 2, 'grille', 0, 'grillageF')
    for sgn in (-1, 1): poutre((-F + .04, B + .06, (zc + F) / 2 - sgn * lz / 2), (-F + .04, Y0 - .1, (zc + F) / 2 + sgn * lz / 2), .04, .05, 'graphite', 'croixF')
    # vis sans fin : réducteur sous le caisson, arbre et filet qui plongent dans le gisement (vide « Vis » : elle tourne)
    cyl(.34, .16, xv, Y0 - .16, zv, 'graphite', 20, .02, 'reducteurV')
    cyl(.2, .1, xv, Y0 - .26, zv, 'jaune', 20, .01, 'bagueV')
    v = vide('Vis', xv, B, zv)
    for o in (cyl(.07, Y0 - B - .2, xv, B - .12, zv, 'acierC', 12, .005, 'arbreV'), vis_sans_fin(xv, zv, B - .1, Y0 - .3, .06, .3, 3.2, 'acierC')):
        enfant(o, v)
    peinture([(xv + .5 * math.cos(k * math.pi / 8), zv + .36 * math.sin(k * math.pi / 8)) for k in range(16)], B + .006, 'terre', 'peintTerre')
    for k, (dx, dz, r) in enumerate(((.42, .1, .07), (-.4, .18, .06), (.25, -.3, .05), (-.3, -.25, .06), (.38, .3, .05))):
        roc(r, xv + dx, B, zv + dz, 'rocheF' if k % 2 else 'minFer', seed=k + 2, sub=1, nom='gravatV')
    # ---- tête motorisée sur le toit : socle fixe à vérins, couronne qui tourne
    cx, cz = -.15, -.1
    cyl(.82, .16, cx, T, cz, 'graphite', 24, .02, 'bagueF')
    for k in range(4):                                                              # vérins entre le toit et la bague
        a = k * math.pi / 2 + math.pi / 4; px, pz = cx + .95 * math.cos(a), cz + .95 * math.sin(a)
        box(.14, .06, .14, px, T, pz, 'graphite', .01, 'pattesV')
        poutre((px, T + .05, pz), (cx + .78 * math.cos(a), T + .14, cz + .78 * math.sin(a)), .06, .06, 'acierC', 'verinV')
    f = vide('Foret', cx, T + .16, cz)
    ps = [cyl(.64, .4, cx, T + .16, cz, 'coqueF', 8, .03, 'couronneF', lisse=False), cyl(.66, .06, cx, T + .3, cz, 'jaune', 8, .01, 'cercleF', lisse=False),
          cyl(.42, .12, cx, T + .56, cz, 'graphite', 20, .02, 'capF'), cyl(.3, .08, cx, T + .68, cz, 'graphite', 20, .02, 'capF2')]
    for k in range(4):
        a = k * math.pi / 2
        ps.append(box(.3, .42, .08, cx + math.cos(a) * .64, T + .17, cz + math.sin(a) * .64, 'jaune', .01, 'aileF', -a))
        a2 = a + math.pi / 4
        ps.append(box(.24, .14, .03, cx + math.cos(a2) * .6, T + .3, cz + math.sin(a2) * .6, 'grille', .005, 'ouieCouronne', -a2 + math.pi / 2))
    for o in ps: enfant(o, f)
    # ---- toit : ouïes, trappe, voyant
    box(.5, .05, .42, .75, T, .7, 'graphite', .01, 'cadreOuieT')
    for k in range(4): box(.42, .03, .05, .75, T + .05, .56 + k * .09, 'grille', 0, 'ouieT')
    box(.4, .03, .4, .7, T, -.75, 'coqueF', .01, 'trappeT')
    voyant(F - .15, T + .06, -F + .15)
    # ---- derrière (-z) : ventilateurs et réservoirs reliés au caisson
    Zd = -F
    box(.8, .5, .2, -.45, B, Zd - .1, 'graphite', .03, 'blocVentil')
    for k in range(2):
        x = -.65 + k * .4
        cyl(.15, .02, x, B + .25, Zd - .2, 'noir', 20, 0, 'fondVentil', 'z')
        for j in range(4):
            a = j * math.pi / 2 + .4
            poutre((x, B + .25, Zd - .215), (x + .13 * math.cos(a), B + .25 + .13 * math.sin(a), Zd - .215), .05, .012, 'acierC', 'paleVentil')
    for k, x in enumerate((.35, .7)):
        cyl(.15, .6, x, B, Zd - .2, 'coqueF', 16, .03, 'reservoirV')
        sphere(.15, x, B + .6, Zd - .2, 'coqueF', 16, 8, 'domeV', (1, .5, 1))
        conduite([(x, B + .7, Zd - .2), (x, B + .82, Zd - .2), (x, B + .82, Zd - .01)], .035)
    conduite([(-.45, B + .5, Zd - .1), (-.45, Y0 + .25, Zd - .1), (-.45, Y0 + .25, Zd)], .04)
    ouies(.0, Y0 + .3, Zd - .02, 3, 'x', .5)
    # ---- côté droit : échelle vers le toit ; côté gauche : armoire électrique
    echelle(F + .06, -.75, B, T, 'x', cage=False, m='graphite')
    box(.16, .4, .3, -F - .08, B + .05, -.7, 'graphite', .02, 'armoireF'); box(.02, .1, .14, -F - .165, B + .3, -.7, 'jaune', 0, 'plaqueArmoire')
    # ---- marquages au sol : hachures autour du plateau (ouvertes au passage du tapis)
    yp = B + .006; e = 1.62
    hachures((-e, -e), (e, -e), .16, yp); hachures((-e, e), (e, e), .16, yp); hachures((-e, -e + .1), (-e, e - .1), .16, yp)
    hachures((e, -e + .1), (e, -.05), .16, yp); hachures((e, 1.05), (e, e - .1), .16, yp)
    # ---- relief cuit
    dalles(3.36, 3.36, B)
    for k in range(11):
        t = -1.0 + k * .2
        for sz in (-1, 1): rivet(t, Y0 + .2, sz * F, 'z')
        for sx in (-1, 1): rivet(sx * F, Y0 + .2, t, 'x')
    bouche(2, .5, '+x', False, 2 - F, ('minFer', 'roc'))

# ================================================================= le reste des machines dans le même style (12/12)
import bpy

def _ancetres(o):
    while o.parent: o = o.parent; yield o

def repeindre(table, objets=None, sauf=None):
    """change les matières d'objets déjà construits (nom de matière -> nouveau nom) ; sauf : nom d'un vide dont
       les descendants gardent leurs couleurs"""
    for o in (objets if objets is not None else list(bpy.data.objects)):
        if o.type != 'MESH' or not o.data.materials: continue
        if sauf and any(p.name == sauf for p in _ancetres(o)): continue
        for i, m in enumerate(o.data.materials):
            if m and m.name in table: o.data.materials[i] = M[table[m.name]]

def poser(f, x, y, z, table=None):
    """construit le modèle f puis le déplace en (x, y, z)"""
    avant = set(bpy.data.objects); f(); nv = [o for o in bpy.data.objects if o not in avant]
    if table: repeindre(table, nv)
    for o in nv:
        if o.parent is None: o.location = o.location + G(x, y, z)

# ---------------------------------------------------------------- forestière (4 × 4) : scie, bras robot, pile de grumes
# 17/12 : refaite d'après la planche de Nano Banana : sur le toit, un chariot amène la grume sous une grande scie
# circulaire à dents (vide « Lame », qui tourne), les planches coupées repartent vers la sortie ; un bras robot à pince
# (vide « Grue », qui pivote) apporte la grume suivante ; aspirateur à sciure relié au carter de la scie, tas de sciure.
def forestiere():
    B = socleC(3.86, 3.86); W, H, D = 2.4, .9, 2.6
    corps(W, H, D, 0, B, 0, 'jaune', yb=.3)
    Y = B + H
    box(W - .4, .03, D - .4, 0, Y, 0, 'graphite', .01, 'toitFo')
    # chariot à rouleaux le long de x, au milieu du toit
    zc = -.2
    for z in (zc - .2, zc + .2): box(2.1, .1, .06, 0, Y, z, 'graphite', .01, 'railFo')
    for k in range(9): cyl(.04, .36, -.95 + k * .24, Y + .09, zc - .18, 'acierC', 10, .004, 'rouleauFo', 'z')
    cyl(.14, 1.0, -.95, Y + .27, zc, 'bois', 16, .01, 'grumeFo', 'x')                         # grume qui arrive
    cyl(.142, .01, .05, Y + .27, zc, 'boisF', 16, 0, 'coupeFo', 'x')
    for k, dy in enumerate((.05, .19)): box(.6, .1, .3, .72, Y + .14 + dy * .7, zc, 'bois', .01, 'plancheFo')   # planches coupées
    # scie : deux flasques, axe, carter du haut ; la lame tourne
    xs = .3
    for z in (zc - .27, zc + .27): box(.6, .22, .05, xs, Y + .03, z, 'graphite', .02, 'flasqueS')
    cyl(.09, .62, xs, Y + .3, zc - .31, 'graphite', 14, .01, 'axeS', 'z')
    L = vide('Lame', xs, Y + .3, zc)
    ps = [cyl(.48, .03, xs, Y + .3, zc - .015, 'lame', 40, 0, 'disque', 'z'), cyl(.12, .07, xs, Y + .3, zc - .035, 'graphite', 14, .005, 'moyeuL', 'z')]
    for k in range(20):
        a = k * math.pi / 10
        ps.append(poutre((xs + .46 * math.cos(a), Y + .3 + .46 * math.sin(a), zc), (xs + .53 * math.cos(a + .12), Y + .3 + .53 * math.sin(a + .12), zc), .05, .035, 'graphite', 'dentS'))
    for p_ in ps: enfant(p_, L)
    poutre((xs - .5, Y + .62, zc - .3), (xs + .5, Y + .62, zc - .3), .08, .14, 'jaune', 'carterS')
    # aspirateur à sciure (cyclone) relié au carter de la scie
    ax, az = .78, -.95
    cyl(.24, .45, ax, Y, az, 'coqueF', 20, .03, 'cycloneA')
    cyl(.24, .2, ax, Y + .45, az, 'coqueF', 20, .02, 'coneA', r2=.1)
    cyl(.26, .05, ax, Y + .3, az, 'jaune', 20, .01, 'bagueA')
    conduite([(ax, Y + .65, az), (ax, Y + .82, az), (xs + .1, Y + .82, az), (xs + .1, Y + .82, zc - .3), (xs + .1, Y + .69, zc - .3)], .06)
    # sciure : petits tas sur le toit et au pied de la sortie
    for k, (x, z, r) in enumerate(((.62, zc + .32, .16), (-.1, zc + .36, .12), (1.0, -.5, .1), (1.45, -.2, .2), (1.4, 1.25, .16))):
        sphere(r, x, (Y if abs(x) < 1.2 else B) + .005, z, 'sable', 14, 7, 'sciure', (1, .32, 1))
    # bras robot : socle fixe, tourelle et bras qui pivotent (vide « Grue »), pince qui tient une grume
    bx_, bz = -.6, .62
    cyl(.26, .1, bx_, Y, bz, 'graphite', 20, .02, 'socleBras')
    g = vide('Grue', bx_, Y + .1, bz)
    e1, e2, wr = (bx_ - .08, Y + .95, bz + .05), (bx_ + .4, Y + 1.12, bz - .17), (bx_ + .55, Y + .95, bz - .32)
    ps = [cyl(.22, .18, bx_, Y + .1, bz, 'jaune', 20, .02, 'tourelleBras'), cyl(.1, .3, bx_ - .15, Y + .38, bz, 'graphite', 14, .01, 'epauleBras', 'x'),
          poutre((bx_, Y + .38, bz), e1, .16, .16, 'jaune', 'brasBas', .03), cyl(.09, .26, e1[0] - .13, e1[1], e1[2], 'graphite', 14, .01, 'coudeBras', 'x'),
          poutre(e1, e2, .12, .12, 'jaune', 'brasHaut', .03), poutre(e2, wr, .09, .09, 'graphite', 'poignetBras', .01),
          box(.28, .08, .16, wr[0], wr[1] - .08, wr[2], 'graphite', .01, 'mainBras')]
    for sz in (-1, 1): ps.append(box(.05, .26, .04, wr[0], wr[1] - .3, wr[2] + sz * .2, 'graphite', .005, 'doigtBras'))
    ps.append(cyl(.12, .7, wr[0] - .35, wr[1] - .26, wr[2], 'bois2', 14, .01, 'grumeBras', 'x'))
    tube([(bx_ + .05, Y + .4, bz - .1), (e1[0] + .05, e1[1] - .1, e1[2] - .1), (e2[0], e2[1] - .08, e2[2] + .06)], .025, 'noir', 'flexBras', 2)
    for p_ in ps: enfant(p_, g)
    # pile de grumes contre la coque, côté -z
    for (y, z) in ((.12, -1.46), (.12, -1.7), (.32, -1.58)): cyl(.12, 1.7, -.95, B + y, z, 'bois2', 16, .01, 'grumeP', 'x')
    for x in (-1.02, .82): box(.07, .5, .55, x, B, -1.58, 'graphite', .01, 'butee')
    # devant : porte, armoire, panneau ; échelle ; côté gauche : ouïes
    Zf = D / 2 + .01
    _percer(.3, D / 2, 0, B - .01, B + .82, .58, noms=('bandeC', 'jupeC'))          # le bandeau et la jupe s'arrêtent à la porte
    box(.5, .8, .06, .3, B, Zf + .01, 'graphite', .02, 'cadrePorte')
    box(.4, .72, .04, .3, B, Zf + .03, 'coqueF', .02, 'porteFo'); box(.2, .14, .02, .3, B + .5, Zf + .055, 'vitre', 0, 'hublotPorte')
    box(.03, .1, .03, .44, B + .34, Zf + .06, 'jaune', 0, 'poigneePorte')
    box(.3, .34, .1, -.25, B + .2, Zf + .03, 'coqueF', .02, 'armoireFo'); box(.1, .1, .02, -.25, B + .44, Zf + .085, 'jaune', 0, 'panneauDanger')
    echelle(-.85, Zf + .02, B, Y, 'z', cage=False, m='jaune')
    for z in (-.5, .3):
        box(.04, .3, .4, -W / 2 - .01, B + .35, z, 'graphite', .01, 'cadreOuieFo')
        for k in range(3): box(.03, .04, .32, -W / 2 - .035, B + .41 + k * .08, z, 'grille', 0, 'ouieFo')
    voyant(W / 2 - .15, Y + .06, -D / 2 + .15)
    # marquages et relief cuits
    yp = B + .006; e = 1.62
    hachures((-e, e), (e, e), .16, yp); hachures((-e, -e + .1), (-e, e - .1), .16, yp)
    hachures((e, -e + .1), (e, -.05), .16, yp); hachures((e, 1.05), (e, e - .1), .16, yp)
    dalles(3.36, 3.36, B)
    for k in range(11):
        t = -1.0 + k * .2
        for sx in (-1, 1): rivet(sx * W / 2, B + .62, t * 1.08, 'x')
        rivet(t, B + .62, -D / 2, 'z')
    bouche(2, .5, '+x', False, 2 - W / 2, ('bois', 'rondin'))

# ---------------------------------------------------------------- cimenterie (7 × 5) : deux silos, four tournant sur le toit
# 18/12 : refaite d'après la planche de Nano Banana : silos sur pieds à trémie (échelle à crinoline, garde-corps),
# conduites des trémies vers la goulotte d'entrée du four ; four couché à bandages (vide « Rotor », qui tourne) et hotte
# de chauffe qui rougeoie au bout ; rambarde verte autour du toit ; fenêtres et portes devant, conduites au dos.
def cimenterie():
    B = socleC(6.86, 4.86); W, H, D = 4.6, 1.0, 3.0
    corps(W, H, D, 0, B, 0, 'vert', yb=.3)
    Y = B + H
    box(W - .3, .03, D - .3, 0, Y, 0, 'coqueF', .01, 'toitCi')
    for x in (-1.15, 0, 1.15):                                                        # poteaux graphite des façades
        for sz in (-1, 1): box(.12, H - .05, .06, x, B, sz * (D / 2 + .01), 'graphite', .01, 'poteauCi')
    # silos sur pieds, trémie, viroles vertes, toit, garde-corps et échelle
    for s_ in (-1, 1):
        x, z = -1.35, s_ * .72
        for k in range(4):
            a = k * math.pi / 2 + math.pi / 4; box(.08, .4, .08, x + .38 * math.cos(a), Y, z + .38 * math.sin(a), 'graphite', .01, 'piedSilo')
        cyl(.5, .3, x, Y + .32, z, 'coqueF', 28, .01, 'tremie', r2=.5); cyl(.16, .3, x, Y + .1, z, 'coqueF', 20, .01, 'cone', r2=.5)
        cyl(.52, 1.35, x, Y + .62, z, 'coque', 28, .02, 'silo')
        for y in (Y + 1.0, Y + 1.55): cyl(.53, .07, x, y, z, 'vert', 28, 0, 'cercleSilo')
        cyl(.52, .14, x, Y + 1.97, z, 'coque', 28, .02, 'toitSilo', r2=.3); cyl(.12, .1, x, Y + 2.1, z, 'graphite', 12, .01, 'eventSilo')
        garde_corps([(x + .5 * math.cos(k * math.pi / 6), z + .5 * math.sin(k * math.pi / 6)) for k in range(13)], Y + 1.97, .26, 'vert', .014)
        echelle(x - .56, z, Y, Y + 2.2, '-x', cage=True, m='vert')
    # goulotte d'entrée du four, conduites depuis les trémies
    box(.4, .5, .5, -.35, Y + .3, 0, 'graphite', .03, 'goulotteF')
    for s_ in (-1, 1): conduite([(-1.35, Y + .13, s_ * .72), (-1.35, Y + .05, s_ * .72), (-1.35, Y + .05, s_ * .22), (-.55, Y + .55, s_ * .22)], .07, 'acierC')
    # four tournant : berceaux, virole et bandages qui tournent, hotte de chauffe rougeoyante
    for x in (.3, 1.5):
        box(.36, .14, 1.0, x, Y, 0, 'graphite', .02, 'berceau')
        for sz in (-1, 1): cyl(.1, .14, x - .07, Y + .2, sz * .36, 'acierC', 14, .01, 'galetF', 'x')
    r = vide('Rotor', .9, Y + .62, 0)
    ps = [cyl(.46, 2.05, -.15, Y + .62, 0, 'coque', 32, .02, 'four', 'x')]
    for x in (.3, .9, 1.5): ps.append(cyl(.5, .14, x - .07, Y + .62, 0, 'orange', 32, .005, 'bandageF', 'x'))
    for k in range(8): ps.append(box(1.9, .02, .03, .87, Y + .62 + .46 * math.sin(k * math.pi / 4) - .01, .46 * math.cos(k * math.pi / 4), 'coqueF', 0, 'nervureFour', 0))
    for p_ in ps: enfant(p_, r)
    cyl(.56, .26, 1.9, Y + .62, 0, 'graphite', 32, .02, 'hotte', 'x')
    cyl(.34, .02, 2.16, Y + .62, 0, 'braise', 24, 0, 'feuHotte', 'x')
    box(.5, .62, .7, 1.97, Y, 0, 'graphite', .03, 'socleHotte')
    # cheminée
    cx, cz = 1.7, -1.1
    cyl(.22, .14, cx, Y, cz, 'graphite', 16, .02, 'baseCh'); cyl(.16, 1.0, cx, Y + .14, cz, 'coqueF', 16, .01, 'chemC'); grilleCh(cx, Y + 1.14, cz, .16, 12)
    cyl(.17, .07, cx, Y + .85, cz, 'vert', 16, 0, 'anneauCh')
    box(.6, .05, .45, .5, Y + .03, -1.05, 'graphite', .01, 'cadreOuieT')
    for k in range(4): box(.5, .03, .05, .5, Y + .08, -1.2 + k * .1, 'grille', 0, 'ouieT')
    # rambarde du toit (ouverte côté silos pour les échelles)
    e, f = W / 2 - .12, D / 2 - .12
    garde_corps([(-.7, f), (e, f), (e, -f), (-.7, -f)], Y + .03, .32, 'vert', .016)
    # devant : fenêtres, deux portes, ouïes, armoire ; derrière : conduites, ouïes
    Zf = D / 2 + .015
    for k in range(4):
        x = .15 + k * .42; box(.34, .2, .03, x, B + .5, Zf, 'graphite', .01, 'cadreFen'); box(.28, .14, .02, x, B + .53, Zf + .015, 'vitre', 0, 'fenetreCi')
    for x in (-1.65, 2.0):
        _percer(x, D / 2, 0, B - .01, B + .78, .46, noms=('bandeC', 'jupeC'))
        box(.42, .76, .05, x, B, Zf, 'graphite', .02, 'cadrePorte'); box(.32, .68, .04, x, B, Zf + .02, 'coqueF', .02, 'porteCi')
        box(.14, .1, .02, x, B + .48, Zf + .045, 'vitre', 0, 'hublotPorte'); box(.03, .1, .03, x + .11, B + .32, Zf + .05, 'jaune', 0, 'poigneePorte')
    box(.3, .34, .1, -.75, B + .2, Zf + .03, 'graphite', .02, 'armoireCi'); box(.1, .1, .02, -.75, B + .42, Zf + .085, 'jaune', 0, 'panneauDanger')
    for k in range(3): box(.3, .035, .03, -2.05, B + .3 + k * .08, Zf + .01, 'grille', 0, 'ouieCi')
    Zd = -D / 2 - .02
    conduite([(-1.9, B + .75, Zd), (-1.9, B + .75, Zd - .1), (.6, B + .75, Zd - .1), (.6, B + .01, Zd - .1)], .05)
    conduite([(-.6, B + .75, Zd - .1), (-.6, B + .35, Zd - .1), (-.1, B + .35, Zd - .1), (-.1, B + .01, Zd - .1)], .04)
    ouies(1.4, B + .55, Zd, 3, 'x', .8)
    voyant(W / 2 - .15, Y + .06, D / 2 - .15)
    # marquages (hachures aux coins) et relief cuits
    yp = B + .006; ex, ez = 3.13, 2.13
    for sx in (-1, 1):
        for sz in (-1, 1):
            hachures((sx * ex, sz * ez), (sx * (ex - 1.0), sz * ez), .16, yp); hachures((sx * ex, sz * (ez - .12)), (sx * ex, sz * (ez - .9)), .16, yp)
    dalles(6.16, 4.48, B)
    for k in range(19):
        t = -2.1 + k * .233
        if all(abs(t - x) > .3 for x in (-1.65, 2.0)): rivet(t, B + .7, D / 2, 'z')
        rivet(t, B + .7, -D / 2, 'z')
    bouche(-3.5, 0, '-x', True, 3.5 - W / 2, ('calcaire', 'roc'))
    bouche(3.5, 0, '+x', False, 3.5 - W / 2, ('betonC', 'bloc'))

# ---------------------------------------------------------------- éolienne (4 × 4)
def eolienne():
    # 18/12 : refaite d'après la planche de Nano Banana : mât à tronçons et bague sombre, porte à marches, chemin de
    # câbles au dos ; nacelle à grilles, trappe, anémomètre et feu rouge ; pales à manchette sombre et bout sarcelle ;
    # transformateur à ailettes et isolateurs relié au mât par une conduite au sol ; cercle de hachures.
    from batiments import pale
    from mathutils import Matrix
    B = socleC(3.86, 3.86)
    cyl(.9, .3, 0, B, 0, 'coque', 32, .03, 'fondationE'); cyl(.92, .06, 0, B + .2, 0, 'sarcelle', 32, 0, 'cercleE')
    cyl(.6, .08, 0, B + .3, 0, 'graphite', 28, .02, 'embaseE')
    HT = 6.4; Y = B + .3
    rm = lambda h: .3 - .14 * h / HT
    cyl(.3, HT, 0, Y, 0, 'coque', 24, .01, 'mat', r2=.16)
    cyl(.305, .05, 0, Y + .5, 0, 'lumBleu', 24, 0, 'feuMat', r2=.3)
    for h in (2.1, 4.2): cyl(rm(h) + .006, .02, 0, Y + h, 0, 'grille', 24, 0, 'jointMat', r2=rm(h) + .005)
    cyl(rm(4.0) + .012, .14, 0, Y + 4.0, 0, 'graphite', 24, .005, 'bagueMat', r2=rm(4.14) + .012)
    cyl(rm(HT - .2) + .02, .2, 0, Y + HT - .2, 0, 'graphite', 24, .01, 'colMat', r2=rm(HT) + .02)
    # porte à marches (côté +x) et chemin de câbles au dos (-x)
    box(.05, .62, .3, .3, Y + .08, 0, 'graphite', .01, 'cadrePorte'); box(.04, .56, .24, .315, Y + .1, 0, 'coqueF', .01, 'porteMat')
    box(.04, .04, .04, .34, Y + .38, .08, 'bleuV', 0, 'poigneeMat')
    for k in range(2): box(.2 - k * .08, .05, .36, .4 + .1 - k * .04, B + .3 + k * .05 - .05, 0, 'graphite', .01, 'marche')
    poutre((-.33, Y + .1, 0), (-.27, Y + 2.6, 0), .05, .12, 'graphite', 'cheminCables')
    box(.12, .3, .2, -.38, Y + .05, 0, 'coqueF', .02, 'coffretMat')
    NY = Y + HT
    vide('Nacelle', 0, NY, 0)
    cyl(.2, .12, 0, NY - .06, 0, 'graphite', 16, 0, 'pivotN')
    box(1.3, .48, .5, -.2, NY + .02, 0, 'coque', .1, 'nacelle', seg=3); box(1.32, .06, .52, -.2, NY + .3, 0, 'sarcelle', .01, 'bandeN')
    for sz in (-1, 1):
        box(.5, .2, .03, -.15, NY + .07, sz * .255, 'graphite', .01, 'panneauN')
        for k in range(4): box(.42, .025, .02, -.15, NY + .1 + k * .045, sz * .27, 'grille', 0, 'ouieN')
        box(.12, .1, .02, .25, NY + .14, sz * .26, 'cyan', 0, 'voyantN')
    box(.36, .03, .3, -.35, NY + .5, 0, 'coqueF', .01, 'trappeN'); box(.12, .1, .12, -.72, NY + .5, 0, 'feu', .02, 'feuN')
    cyl(.02, .3, -.55, NY + .5, .15, 'graphite', 6, 0, 'anemo')
    for k in range(3):
        a = k * 2 * math.pi / 3
        poutre((-.55, NY + .8, .15), (-.55 + .1 * math.cos(a), NY + .8, .15 + .1 * math.sin(a)), .015, .015, 'graphite', 'brasAnemo')
        sphere(.03, -.55 + .1 * math.cos(a), NY + .8, .15 + .1 * math.sin(a), 'graphite', 8, 4, 'coupelle')
    rot = vide('Rotor', .55, NY + .26, 0)
    enfant(sphere(.24, .55, NY + .26, 0, 'coque', 18, 10, 'moyeu', (1.4, 1, 1)), rot)
    enfant(cyl(.25, .06, .36, NY + .26, 0, 'graphite', 20, .01, 'bagueMoyeu', 'x'), rot)
    def sur_pale(o, i):
        o.data.transform(Matrix.Translation(o.location)); o.location = (0, 0, 0)
        o.parent = rot; o.location = (.05, 0, 0); o.rotation_euler = (math.radians(i * 120), math.radians(4), 0)
    for i in range(3):
        p = pale(2.8, .32); p.parent = rot; p.location = (.05, 0, 0); p.rotation_euler = (math.radians(i * 120), math.radians(4), 0)
        sur_pale(cyl(.075, .34, 0, .02, 0, 'graphite', 12, .01, 'manchette'), i)
        sur_pale(box(.05, .32, .1, .012, 2.46, 0, 'sarcelle', .01, 'boutPale'), i)
    # transformateur : cuve à ailettes, trois isolateurs, panneau d'alerte ; conduite au sol jusqu'au mât
    tx, tz = 1.15, 1.15
    box(.7, .55, .5, tx, B, tz, 'coqueF', .03, 'cuveT'); box(.74, .06, .54, tx, B + .55, tz, 'graphite', .01, 'couvercleT')
    for k in range(5):
        box(.03, .4, .14, tx - .37, B + .08, tz - .2 + k * .1, 'graphite', 0, 'ailette')
        box(.03, .4, .14, tx + .37, B + .08, tz - .2 + k * .1, 'graphite', 0, 'ailette')
    for k in range(3):
        x = tx - .2 + k * .2
        cyl(.04, .22, x, B + .61, tz, 'graphite', 10, .005, 'isolateur')
        for j in range(3): cyl(.065, .02, x, B + .65 + j * .06, tz, 'grille', 10, 0, 'disqueIso')
    box(.16, .14, .02, tx + .12, B + .25, tz + .26, 'jaune', 0, 'panneauDanger'); box(.3, .04, .02, tx - .15, B + .42, tz + .26, 'sarcelle', 0, 'feuT')
    yp = B + .006
    trait((.3, .3), (tx - .3, tz - .25), .16, yp, 'graphite')
    conduite([(.35, B + .06, .35), (tx - .38, B + .06, tz - .3), (tx - .38, B + .3, tz - .3)], .04)
    # cercle de hachures autour de la fondation, coins balisés
    n = 18; R = 1.1
    for k in range(n):
        a0, a1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
        if abs(math.cos((a0 + a1) / 2) - .7) < .25 and math.sin((a0 + a1) / 2) > .4: continue    # laisse passer la conduite
        hachures((R * math.cos(a0), R * math.sin(a0)), (R * math.cos(a1), R * math.sin(a1)), .14, yp, pas=.16)
    dalles(3.36, 3.36, B)

# ---------------------------------------------------------------- centrale au charbon (6 × 6)
def centrale():
    B = socleC(5.86, 5.86); W, H, D = 4.0, 1.3, 4.0
    corps(W, H, D, 0, B, 0, 'sarcelle')
    Y = B + H
    corps(1.8, 1.7, 1.8, -.8, Y, -.8, 'orange', yb=.3)                               # chaudière
    for s in (-1, 1): box(1.0, .12, .05, -.8, Y + .8, -.8 + s * .9, 'braise', 0, 'fenteCh')
    cyl(.52, .2, 1.0, Y, 1.0, 'graphite', 24, .02, 'baseCh'); cyl(.42, 4.6, 1.0, Y + .2, 1.0, 'coqueF', 24, .01, 'cheminee', r2=.3)
    for (f, m) in ((.78, 'sarcelle'), (.9, 'lumBleu')):
        r = .42 - .12 * f; cyl(r + .012, .12, 1.0, Y + .2 + 4.6 * f, 1.0, m, 24, 0, 'cercleCh')
    cyl(.34, .1, 1.0, Y + 4.8, 1.0, 'graphite', 24, .01, 'capCh', r2=.32) if False else None
    grilleCh(1.0, Y + 4.8, 1.0, .3, 20)
    vide('Fumee', 1.0, Y + 4.9, 1.0)
    # turbine et alternateur couchés
    for x in (-1.4, -.4): box(.25, .06, .7, x, Y, 1.0, 'graphite', .01, 'berceau')
    cyl(.45, 1.4, -1.6, Y + .51, 1.0, 'coqueF', 24, .02, 'turbine', 'x')
    for x in (-1.5, -.4): cyl(.47, .08, x, Y + .51, 1.0, 'sarcelle', 24, .005, 'cercleTu', 'x')
    tuyau([(-.8, Y + 1.2, .05), (-.8, Y + 1.2, 1.0), (-.8, Y + .9, 1.0)], .09, 'acierC', brides=False)
    tuyau([(.05, Y + 1.0, -.8), (1.0, Y + 1.0, -.8), (1.0, Y + 1.0, .65)], .1, 'acierC', brides=False)
    for x in (.75, 1.5):                                                               # transformateurs
        box(.55, .55, .5, x, Y, -1.4, 'coque', .03, 'transfo'); box(.4, .04, .03, x, Y + .35, -1.66, 'lumBleu', 0, 'feuTr')
        for dz in (-.12, .12): cyl(.03, .2, x, Y + .55, -1.4 + dz, 'blanc', 8, 0, 'isolateur')
    for k in range(3): box(.34, .22, .04, -1.0 + k * .45, B + .55, D / 2, 'ecran', 0, 'ecranCe')
    voyant(W / 2 - .15, Y + .06, D / 2 - .15)
    bouche(-3, .5, '-x', True, 3 - W / 2, ('charbon', 'roc'))

# ---------------------------------------------------------------- poteau (1 × 1) et pylône (1 × 1)
def poteau():
    """poteau électrique (1 × 1). 18/12 : retouché d'après la planche de Nano Banana : dalle de béton, platine boulonnée
    à goussets, boîtier de raccordement à voyant d'où monte un câble agrippé au mât jusqu'aux isolateurs de la traverse
    (mêmes points d'accroche des câbles du jeu), jambes de force sous la traverse, plaque de danger"""
    cyl(.3, .06, 0, 0, 0, 'betonC', 20, .015, 'dalleP')
    cyl(.17, .06, 0, .06, 0, 'graphite', 16, .01, 'piedP')
    for k in range(6):
        a = k * math.pi / 3; cyl(.02, .03, math.cos(a) * .13, .12, math.sin(a) * .13, 'acierC', 6, 0, 'boulonP')
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4; box(.1, .1, .015, math.cos(a) * .1, .12, math.sin(a) * .1, 'graphite', 0, 'gousset', -a)
    cyl(.07, 3.88, 0, .12, 0, 'coqueF', 12, .01, 'mat', r2=.055)
    cyl(.068, .06, 0, 2.2, 0, 'lumBleu', 12, 0, 'feuP')
    box(.1, .1, 1.0, 0, 3.9, 0, 'graphite', .01, 'traverse')
    for sz in (-1, 1): poutre((0, 3.55, 0), (0, 3.9, sz * .32), .04, .04, 'graphite', 'jambeForce')
    box(.08, .14, .1, 0, 3.78, 0, 'graphite', .01, 'collierT')
    for z in (-.42, 0, .42):
        cyl(.035, .12, 0, 4.0, z, 'coque', 10, .005, 'isolateur')
        for k in range(3): cyl(.06, .02, 0, 4.02 + k * .045, z, 'blanc', 12, 0, 'disque')
    # boîtier de raccordement et câble qui monte jusqu'aux isolateurs
    box(.08, .22, .14, .1, .8, 0, 'coqueF', .01, 'boitierP'); box(.01, .04, .06, .145, .96, 0, 'cyan', 0, 'voyantP')
    tube([(.1, .8, 0), (.09, .6, 0), (.06, .45, 0)], .016, 'noir', 'cableBas', 2)
    tube([(.1, 1.02, 0), (.085, 1.2, 0), (.075, 3.6, 0), (.075, 3.85, .04)], .016, 'noir', 'cableP', 2)
    for y in (1.5, 2.0, 2.6, 3.1, 3.5): cyl(.078, .03, 0, y, 0, 'graphite', 12, 0, 'collierC')
    for z in (-.42, .42): courbe([(.06, 3.95, .04 if z > 0 else -.04), (.06, 4.05, z * .6), (0, 4.08, z)], .012, 'noir', 'cableIso', 2, 8)
    box(.05, .14, .1, .065, 1.6, 0, 'jaune', 0, 'plaque'); box(.052, .04, .04, .067, 1.65, 0, 'noir', 0, 'eclairP')
def pylone():
    """pylône haute tension (1 × 1). 18/12 : retouché d'après la planche de Nano Banana : semelle de béton, platine à
    boulons d'ancrage et goussets, joints de panneaux, trappe de visite, jambes de force (échelle retirée à la demande de l'utilisateur) sous les
    consoles, chaînes d'isolateurs plus longues (mêmes points d'accroche des câbles du jeu), balise"""
    box(1.0, .08, 1.0, 0, 0, 0, 'betonC', .02, 'semelle')
    box(.84, .08, .84, 0, .08, 0, 'graphite', .02, 'socle')
    for sx in (-1, 1):
        for sz in (-1, 1):
            cyl(.025, .05, sx * .33, .16, sz * .33, 'acierC', 6, 0, 'boulonA'); cyl(.025, .05, sx * .33, .16, sz * .18, 'acierC', 6, 0, 'boulonA')
            cyl(.025, .05, sx * .18, .16, sz * .33, 'acierC', 6, 0, 'boulonA')
    R0, R1, Y0, HM = .28, .12, .15, 6.4
    rr = lambda y: R0 + (R1 - R0) * (y - Y0) / HM
    cyl(R0, HM, 0, Y0, 0, 'coque', 6, .02, 'mat', r2=R1, lisse=False)
    for k in range(6):
        a = k * math.pi / 3 + math.pi / 6; ap = R0 * math.cos(math.pi / 6)
        box(.03, .22, .2, math.cos(a) * (ap + .03), Y0, math.sin(a) * (ap + .03), 'graphite', .005, 'gousset', -a)
    for y in (2.0, 4.0): r = rr(y); cyl(r + .012, .1, 0, y, 0, 'sarcelle', 6, 0, 'cercleP', r2=r + .01, lisse=False)
    for y in (1.0, 3.0, 4.6): r = rr(y); cyl(r + .004, .015, 0, y, 0, 'graphite', 6, 0, 'jointP', lisse=False)
    # trappe de visite
    b = math.pi / 6; cos6 = math.cos(math.pi / 6)
    b2 = b + math.pi; box(.02, .4, .16, math.cos(b2) * (rr(.5) * cos6 + .005), .4, math.sin(b2) * (rr(.5) * cos6 + .005), 'coqueF', .005, 'trappeP', -b2)
    box(.022, .04, .04, math.cos(b2) * (rr(.6) * cos6 + .01), .62, math.sin(b2) * (rr(.6) * cos6 + .01), 'graphite', 0, 'serrureP', -b2)
    for (y, L) in ((5.0, 1.0), (5.9, .8)):
        box(.12, .12, 2 * L, 0, y, 0, 'graphite', .01, 'console')
        for s_ in (-1, 1):
            poutre((0, y - .55, s_ * rr(y - .55) * .9), (0, y, s_ * (L * .6)), .05, .05, 'graphite', 'jambeP')
            box(.1, .04, .08, 0, y - .04, s_ * (L - .08), 'graphite', .005, 'etrier')
            cyl(.012, .4, 0, y - .4, s_ * (L - .08), 'acierC', 6, 0, 'tige')
            for k in range(6): cyl(.05, .022, 0, y - .1 - k * .05, s_ * (L - .08), 'blanc', 12, 0, 'disqueP')
            cyl(.03, .04, 0, y - .44, s_ * (L - .08), 'graphite', 8, 0, 'pinceCable')
    cyl(.06, .6, 0, 6.55, 0, 'graphite', 8, .01, 'pointe'); sphere(.07, 0, 7.15, 0, 'feu', 8, 6, 'balise')
    cyl(.085, .03, 0, 7.06, 0, 'graphite', 10, 0, 'socleBalise')

# ---------------------------------------------------------------- entrepôt central / hangar (8 × 8) : huit trappes, aires de drones sur le toit
def hangar():
    """entrepôt central (8 × 8). 18/12 : retouché d'après la planche de Nano Banana : rideaux métalliques entre les
    bouches (sauf au dos), joints de panneaux, lampes murales, fenêtre de bureau, boîtiers ; au dos, échelle vers le toit
    et conduite ; sur le toit, rambarde, trois aires vides (les drones du jeu s'y posent ; le drone posé est retiré) avec
    feux de balisage, borne de recharge câblée aux aires, climatiseurs, trappe ; vigie à montants ; caisses sur le socle"""
    B = socleC(7.86, 7.86); W, H = 5.6, 2.6
    corps(W, H, W, 0, B, 0, 'bleuV', yb=.3)
    Y = B + H; h2 = W / 2
    for (sx, sz) in ((1, 1), (1, -1), (-1, 1), (-1, -1)): box(.05, H - .5, .05, sx * (h2 + .005), B + .25, sz * (h2 - .3), 'lumBleu', 0, 'feuAngle')
    for (a, b, x, z) in ((W, .12, 0, h2 - .06), (W, .12, 0, -h2 + .06), (.12, W - .24, h2 - .06, 0), (.12, W - .24, -h2 + .06, 0)):
        box(a, .14, b, x, Y, z, 'graphite', .01, 'acrotere')
    r_ = h2 - .12
    garde_corps([(-r_, -r_), (r_, -r_), (r_, r_), (-r_, r_), (-r_, -r_)], Y + .14, .38, 'graphite', .016)
    pads = ((-1.3, -1.3), (1.3, -1.3), (-1.3, 1.3))
    for (x, z) in pads:
        cyl(.9, .05, x, Y, z, 'graphite', 32, .01, 'aire'); tore(.78, .03, x, Y + .055, z, 'lumBleu', 32, 4, 'cercleAire')
        for s in (-1, 1): box(.08, .012, .5, x + s * .18, Y + .05, z, 'peinture', 0, 'marqueH')
        box(.36, .012, .08, x, Y + .05, z, 'peinture', 0, 'marqueH')
        for k in range(4):
            a = k * math.pi / 2 + math.pi / 4; sphere(.04, x + math.cos(a) * .96, Y + .03, z + math.sin(a) * .96, 'cyan', 8, 6, 'feuAire')
    # borne de recharge au milieu, câblée aux trois aires
    box(.5, .36, .34, .35, Y, .35, 'coqueF', .02, 'borne'); box(.3, .12, .02, .35, Y + .2, .53, 'ecran', 0, 'ecranBorne')
    box(.06, .06, .02, .52, Y + .1, .53, 'lumVerte', 0, 'voyantBorne')
    for (x, z) in pads:
        a = math.atan2(.35 - z, .35 - x); ex, ez = x + math.cos(a) * .88, z + math.sin(a) * .88
        poutre((.35, Y + .02, .35), (ex, Y + .02, ez), .05, .03, 'noir', 'cableAire')
    # climatiseurs, trappe de toit
    for x in (-2.25, 2.25):
        box(.5, .3, .6, x, Y, 0, 'coqueF', .02, 'clim')
        for z in (-.14, .14): cyl(.11, .012, x, Y + .3, z, 'grille', 16, 0, 'helClim'); grilleCh(x, Y + .3, z, .12, 12)
    box(.5, .06, .4, 0, Y, -2.25, 'graphite', .01, 'trappeToit'); box(.06, .03, .3, .18, Y + .06, -2.25, 'acierC', 0, 'poigneeTrappe')
    # tour de contrôle sur le coin libre : vigie à montants
    cyl(.45, 1.1, 1.3, Y, 1.3, 'coque', 20, .02, 'tourCtl'); cyl(.5, .35, 1.3, Y + 1.1, 1.3, 'vitre', 20, .01, 'vigie')
    for k in range(8):
        a = k * math.pi / 4; box(.04, .35, .04, 1.3 + math.cos(a) * .5, Y + 1.1, 1.3 + math.sin(a) * .5, 'graphite', 0, 'montantVigie')
    cyl(.55, .08, 1.3, Y + 1.45, 1.3, 'graphite', 20, .01, 'toitVigie'); cyl(.015, .6, 1.3, Y + 1.53, 1.3, 'graphite', 6, 0, 'antenne')
    sphere(.04, 1.3, Y + 2.15, 1.3, 'feu', 8, 6, 'baliseH')
    box(.3, .7, .03, 1.3 - .45 * math.cos(math.pi / 4) , Y, 1.3 - .45 * math.sin(math.pi / 4), 'graphite', .01, 'porteTour', math.pi / 4)
    # façades : rideau métallique au milieu (pas au dos), joints de panneaux, lampes au-dessus des bouches, boîtiers
    for face, (ux, uz) in (('+x', (1, 0)), ('-x', (-1, 0)), ('+z', (0, 1)), ('-z', (0, -1))):
        P = lambda u, v: (ux * u - uz * v, uz * u + ux * v)            # u : vers l'extérieur, v : le long du mur
        def R(w, h, d, u, v, y, m, n, bev=.01):                       # w le long du mur, d vers l'extérieur
            X_, Z_ = P(u, v)
            return box(d, h, w, X_, y, Z_, m, bev, n) if ux else box(w, h, d, X_, y, Z_, m, bev, n)
        e = h2 + .015
        for v in (-.72, .72): R(.015, H - .3, .012, e, v, B + .3, 'graphite', 'jointH', 0)
        R(W - .3, .015, .012, e, 0, B + 1.75, 'graphite', 'jointH', 0)
        for v in (-1.5, 1.5):
            R(.2, .07, .12, e + .05, v, B + 1.82, 'graphite', 'lampeMur'); R(.16, .02, .08, e + .06, v, B + 1.8, 'lampe', 'feuLampe', 0)
        if face != '-z':
            X_, Z_ = P(h2, 0); _percer(X_, Z_, ux, B - .01, B + 1.3, 1.06, noms=('bandeC', 'jupeC'))
            R(1.04, 1.26, .05, e, 0, B, 'graphite', 'cadreRideau')
            for k in range(10): R(.9, .09, .03, e + .02, 0, B + .04 + k * .11, 'acierC', 'lameRideau', 0)
            R(.98, .06, .04, e + .02, 0, B + 1.14, 'graphite', 'caissonRideau', 0)
            hachures(P(h2 + .3, -.45), P(h2 + .3, .45), .16, B + .006, pas=.16)
        R(.2, .3, .07, e + .02, .78 if face != '-z' else -.78, B + .45, 'coqueF', 'boitierH')
    # fenêtre de bureau (face avant, en haut à gauche)
    box(.6, .38, .04, -2.15, B + 1.95, h2 + .01, 'graphite', .01, 'cadreFenetre'); box(.52, .3, .02, -2.15, B + 1.99, h2 + .03, 'vitre', 0, 'fenetre')
    # dos : échelle vers le toit et conduite qui longe le mur
    echelle(0, -h2 - .02, B, Y + .5, '-z', True, 'graphite')
    conduite([(-2.4, B + 2.05, -h2 - .06), (-.4, B + 2.05, -h2 - .06), (-.4, B + .5, -h2 - .06)], .05, 'acierC', 'conduiteDos')
    box(.3, .4, .1, -.4, B + .1, -h2 - .06, 'coqueF', .02, 'armoireDos')
    # caisses empilées sur le socle (coins avant droit et arrière gauche)
    for (x, z) in ((3.3, 2.95), (-3.3, -2.95)):
        box(.8, .06, .6, x, B, z, 'ecorce', .01, 'palette')
        for (dx, dy, dz) in ((-.18, .06, 0), (.2, .06, -.05), (0, .46, -.02)): box(.38, .4, .38, x + dx, B + dy, z + dz, 'creme', .02, 'caisseH')
    charges = (('minFer', 'roc'), ('acierC', 'lingot'), ('bois', 'rondin'), ('betonC', 'bloc'))
    k = 0
    for face, (ux, uz) in (('+x', (1, 0)), ('-x', (-1, 0)), ('+z', (0, 1)), ('-z', (0, -1))):
        for o in (-1.5, 1.5):
            x, z = (ux * 4, o) if ux else (o, uz * 4)
            bouche(x, z, face, True, 4 - W / 2, charges[k % 4]); k += 1
    yp = B + .006; e = 3.55
    for sx in (-1, 1):
        for sz in (-1, 1):
            hachures((sx * e, sz * e), (sx * (e - .5), sz * e), .16, yp); hachures((sx * e, sz * (e - .12)), (sx * e, sz * (e - .45)), .16, yp)

# ---------------------------------------------------------------- hangar II (lot D4, 17/12) : même empreinte et mêmes trappes,
# plus haut ; quatre aires sur le toit et deux baies éclairées sur les flancs, avec un balcon où se pose un drone (6 drones)
H2_H = 3.9
def hangar2():
    B = socleC(7.86, 7.86); W, H = 5.6, H2_H
    corps(W, H, W, 0, B, 0, 'bleuV', yb=.3)
    box(W + .1, .1, W + .1, 0, B + 1.75, 0, 'bleuV', .02, 'bandeC')                    # second bandeau, à mi-hauteur
    Y = B + H
    for (sx, sz) in ((1, 1), (1, -1), (-1, 1), (-1, -1)): box(.05, H - .5, .05, sx * (W / 2 + .005), B + .25, sz * (W / 2 - .3), 'lumBleu', 0, 'feuAngle')
    for (a, b, x, z) in ((W, .12, 0, W / 2 - .06), (W, .12, 0, -W / 2 + .06), (.12, W - .24, W / 2 - .06, 0), (.12, W - .24, -W / 2 + .06, 0)):
        box(a, .14, b, x, Y, z, 'graphite', .01, 'acrotere')
    for (x, z) in ((-1.35, -1.35), (1.35, -1.35), (-1.35, 1.35), (1.35, 1.35)):
        cyl(.9, .05, x, Y, z, 'graphite', 32, .01, 'aire'); tore(.78, .03, x, Y + .055, z, 'lumBleu', 32, 4, 'cercleAire')
        for s_ in (-1, 1): box(.08, .012, .5, x + s_ * .18, Y + .05, z, 'peinture', 0, 'marqueH')
        box(.36, .012, .08, x, Y + .05, z, 'peinture', 0, 'marqueH')
    # mât central : antenne et balise
    cyl(.22, .9, 0, Y, 0, 'coque', 16, .02, 'mat'); cyl(.28, .1, 0, Y + .9, 0, 'graphite', 16, .01, 'chapeau')
    cyl(.015, .7, 0, Y + 1.0, 0, 'graphite', 6, 0, 'antenne'); sphere(.05, 0, Y + 1.72, 0, 'feu', 8, 6, 'baliseH')
    # deux baies sur les flancs (+z et -z) : ouverture éclairée, auvent, balcon avec son aire
    yb0, yb1 = B + 2.1, B + 3.45
    for sz in (1, -1):
        z = sz * W / 2
        box(2.3, yb1 - yb0, .06, 0, yb0, z + sz * .005, 'noir', 0, 'baie')                         # le fond sombre
        box(2.1, yb1 - yb0 - .2, .04, 0, yb0 + .1, z + sz * .03, 'lumBleu', 0, 'baieLum')           # l'intérieur éclairé
        for x in (-1.2, 1.2): box(.14, yb1 - yb0 + .1, .16, x, yb0 - .05, z + sz * .05, 'graphite', .01, 'montantBaie')
        box(2.6, .14, .7, 0, yb1, z + sz * .3, 'graphite', .02, 'auventBaie')
        box(1.9, .08, 1.0, 0, yb0 - .08, z + sz * .5, 'graphite', .02, 'balcon')
        cyl(.42, .03, 0, yb0, z + sz * .55, 'graphite', 28, .005, 'aireBaie'); tore(.36, .02, 0, yb0 + .03, z + sz * .55, 'lumBleu', 28, 4, 'cercleBaie')
        for x in (-.85, .85): poutre((x, yb0 - .08, z + sz * .95), (x, yb0 - .7, z + sz * .05), .06, .06, 'graphite', 'jambeBalcon')
        for x in (-.95, .95): sphere(.04, x, yb0 + .02, z + sz * .98, 'cyan', 8, 6, 'feuBalcon')
    avant = set(bpy.data.objects); poser(drone, -1.35, Y + .03, -1.35)
    dp = vide('DronePose', 0, 0, 0)
    for o in [o for o in bpy.data.objects if o not in avant and o is not dp and o.parent is None]: enfant(o, dp)
    charges = (('minFer', 'roc'), ('acierC', 'lingot'), ('bois', 'rondin'), ('betonC', 'bloc'))
    k = 0
    for face, (ux, uz) in (('+x', (1, 0)), ('-x', (-1, 0)), ('+z', (0, 1)), ('-z', (0, -1))):
        for o in (-1.5, 1.5):
            x, z = (ux * 4, o) if ux else (o, uz * 4)
            bouche(x, z, face, True, 4 - W / 2, charges[k % 4]); k += 1

# ---------------------------------------------------------------- tour logistique (5 × 5, lot D4) : socle à trappes, mât,
# plateforme à deux aires pour les vaisseaux de transport ; entrées à l'arrière et sur les côtés, sortie devant
TOUR_Y = None
def tourlog():
    B = socleC(4.86, 4.86); W, H = 3.0, 1.5
    corps(W, H, W, 0, B, 0, 'bleuV', yb=.3)
    Y = B + H
    box(W - .4, .06, W - .4, 0, Y, 0, 'graphite', .02, 'toitBase')
    # le mât : fût clair, anneaux lumineux, nervures
    cyl(.6, 3.0, 0, Y, 0, 'coque', 24, .03, 'fut')
    for h in (.6, 1.5, 2.4): tore(.62, .035, 0, Y + h, 0, 'lumBleu', 32, 4, 'anneauFut')
    for a in range(4):
        x, z = math.cos(a * math.pi / 2 + math.pi / 4) * .6, math.sin(a * math.pi / 2 + math.pi / 4) * .6
        box(.1, 3.0, .1, x, Y, z, 'graphite', .01, 'nervure')
    P = Y + 3.0
    cyl(1.15, .25, 0, P - .25, 0, 'graphite', 32, .02, 'coupelle', r2=.62)
    cyl(1.55, .12, 0, P, 0, 'graphite', 40, .02, 'plateforme')
    tore(1.52, .035, 0, P + .14, 0, 'lumBleu', 48, 4, 'bordPlateforme')
    # bras d'amarrage (17/12, vision de l'utilisateur) : les vaisseaux-cargos viennent s'accrocher par le dos sous chaque bras,
    # sur les deux côtés du haut de la tour (z = ±1,85, pince à P - 0,45) ; le dessus garde une petite cabine de contrôle
    for s_ in (-1, 1):
        box(.22, .16, 1.45, 0, P - .24, s_ * 1.2, 'graphite', .02, 'brasA')
        poutre((0, P - 1.0, s_ * .58), (0, P - .24, s_ * 1.5), .1, .1, 'graphite', 'jambeA')
        box(.3, .1, .3, 0, P - .34, s_ * 1.85, 'orange', .02, 'teteA')
        box(.12, .1, .12, 0, P - .44, s_ * 1.85, 'graphite', .01, 'pinceA')
        for dx in (-.11, .11): box(.04, .12, .2, dx, P - .46, s_ * 1.85, 'graphite', .005, 'machoireA')
        sphere(.04, 0, P - .2, s_ * 1.97, 'feu', 8, 6, 'feuA'); box(.02, .03, 1.1, 0, P - .1, s_ * 1.2, 'lumBleu', 0, 'filetA')
    corps(.9, .45, .7, 0, P + .12, 0, 'bleuV', yb=.1)
    box(.7, .14, .03, 0, P + .35, .36, 'vitre', 0, 'vitreC'); box(.7, .14, .03, 0, P + .35, -.36, 'vitre', 0, 'vitreC')
    for z in (-1.2, 1.2): cyl(.02, .6, 0, P + .12, z, 'graphite', 6, 0, 'antenneT'); sphere(.045, 0, P + .74, z, 'feu', 8, 6, 'baliseT')
    for z in (-1, 1): box(.9, .5, .06, W / 2 + .03 - .45, B + .6, z * .9, 'graphite', .01, 'ecran')     # écrans de façade
    bouche(-2.5, 0, '-x', True, 2.5 - W / 2, ('acierC', 'lingot'))
    bouche(0, 2.5, '+z', True, 2.5 - W / 2, ('acierC', 'lingot'))
    bouche(0, -2.5, '-z', True, 2.5 - W / 2, ('acierC', 'lingot'))
    bouche(2.5, 0, '+x', False, 2.5 - W / 2, ('acierC', 'lingot'))
    print('  plateforme de la tour à', round(P + .12, 3), ' pince à', round(P - .5, 3))

# ---------------------------------------------------------------- aire de stockage (5 × 4) : silo tampon et jauges
def stockage():
    B = socleC(4.86, 3.86); W, H, D = 3.0, 1.25, 2.6
    corps(W, H, D, 0, B, 0, 'bleuV')
    Y = B + H
    for i, f in enumerate((.85, .55, .3, .7)):                                      # jauges de remplissage
        x = -.9 + i * .6
        box(.2, .9, .04, x, B + .22, D / 2, 'graphite', .01, 'cadreJ'); box(.12, .84 * f, .04, x, B + .25, D / 2 + .01, 'lumBleu', 0, 'jauge')
    box(1.6, .06, 1.2, -.3, Y, 0, 'graphite', .02, 'trappeToit')
    for (x, z, y) in ((.95, -.65, 0), (.95, .3, 0), (.95, -.175, .4)): box(.5, .4, .7 if y else .45, x, Y + y, z, 'caisseB', .02, 'caisse')
    voyant(-W / 2 + .15, Y + .06, D / 2 - .15)
    bouche(-2.5, .5, '-x', True, 2.5 - W / 2, ('acierC', 'lingot'))
    bouche(2.5, .5, '+x', False, 2.5 - W / 2, ('acierC', 'lingot'))

# ---------------------------------------------------------------- canon de défense (3 × 3) : le tapis d'obus le traverse
def canon():
    B = socleC(2.9, 2.9); D = 1.15
    for s in (-1, 1): corps(2.0, D - B, .55, 0, B, s * .73, 'orange', yb=.28)
    box(2.3, .2, 2.2, 0, D, 0, 'graphite', .04, 'dalleC', seg=2)
    trappe(1.0, 0, '+x', False, prof=2.0, cadre=False)
    trappe(-1.5, 0, '-x', True, prof=.5, cadre=False); trappe(1.5, 0, '+x', False, prof=.5, cadre=False)
    if CHARGES: box(.26, .09, .14, -1.28, BH - .01, -.1, 'laiton', .015, 'chargeB')
    for (x, m) in ((-1.155, 'lumVerte'), (1.155, 'chaud')): box(.02, .05, .9, x, D + .075, 0, m, 0, 'liserePont')
    box(.5, .2, .6, 0, D - .2, 0, 'orange', .02, 'chargeur'); box(.3, .03, .5, 0, D - .23, 0, 'noir', 0, 'fenteC')
    cyl(.72, .1, 0, D + .2, 0, 'coqueF', 32, .01, 'couronne')
    Y = D + .3
    t = vide('Tourelle', 0, Y, 0)
    ps = [cyl(.62, .42, 0, Y, 0, 'coque', 8, .04, 'fut'), cyl(.5, .12, 0, Y + .42, 0, 'graphite', 8, .03, 'chapeau'),
          box(.5, .36, .5, .25, Y + .04, 0, 'coque', .04, 'mantelet', seg=2), cyl(.64, .07, 0, Y + .2, 0, 'orange', 8, 0, 'cercleT')]
    for s_ in (-.13, .13): ps += [cyl(.06, 1.3, .5, Y + .23, s_, 'graphite', 14, .005, 'tube', 'x'), cyl(.085, .14, 1.78, Y + .23, s_, 'orange', 12, .01, 'frein', 'x')]
    ps[0].rotation_euler[2] = math.pi / 8; ps[1].rotation_euler[2] = math.pi / 8; ps[3].rotation_euler[2] = math.pi / 8
    ps.append(sphere(.05, -.3, Y + .6, 0, 'cyan', 8, 6, 'oeilC'))
    for p in ps: enfant(p, t)
    cyl(.04, .8, -.9, D + .2, .85, 'graphite', 8, 0, 'matR')
    par = vide('Parabole', -.9, D + 1.0, .85)
    for p in (box(.08, .36, .55, -.9, D + .98, .85, 'coqueF', .01, 'antenne'), box(.1, .1, .1, -.9, D + .93, .85, 'graphite', 0, 'pivotR'),
              sphere(.05, -.9, D + 1.38, .85, 'feu', 8, 6, 'feuR')): enfant(p, par)

# ---------------------------------------------------------------- site de lancement (20 × 18) : la géométrie de batiments.site repeinte, et ses cinq trappes
def site():
    """site de lancement (20 × 18) refait dans la DA semi-futuriste : hall d'assemblage à coque claire avec trois bouches
       à l'arrière et une sur chaque côté (ports du jeu), rails jusqu'au pas de tir octogonal, tour de service épurée,
       deux réservoirs d'ergols, salle de contrôle à parabole ; la fusée garde ses six étages (Etage1 à 6) montrés au fil des livraisons"""
    B = socleC(19.86, 17.86)
    RX, RZ, PY = 4., -.5, B + .9 + .17
    # ---- hall d'assemblage
    hx0, hx1, hz0, hz1, HH = -8.6, -2.6, -7.6, 6.6, 6.4
    hx, hz = (hx0 + hx1) / 2, (hz0 + hz1) / 2
    corps(hx1 - hx0, HH, hz1 - hz0, hx, B, hz, 'bleuV', yb=.55)
    T = B + HH
    box(hx1 - hx0 - .6, .05, hz1 - hz0 - .6, hx, T, hz, 'graphite', .02, 'toitH')
    box(1.2, .25, hz1 - hz0 - 2.4, hx - .9, T + .05, hz, 'graphite', .03, 'lanterneau'); box(1.0, .03, hz1 - hz0 - 2.6, hx - .9, T + .3, hz, 'lumBleu', 0, 'verriereH')
    for k in range(3):
        z = hz0 + 2.5 + k * 1.3
        cyl(.24, .35, hx + 1.6, T + .05, z, 'coqueF', 16, .02, 'ventH'); cyl(.28, .05, hx + 1.6, T + .4, z, 'graphite', 16, .01, 'chapeauH')
    # grande porte face au pas de tir, panneau et enseigne au-dessus
    DW, DH = 3.2, 5.0
    box(.06, DH, DW, hx1 + .02, B + .2, RZ, 'noir', 0, 'porteH')
    for o in (-1, 1): box(.22, DH + .2, .24, hx1 + .08, B, RZ + o * (DW / 2 + .12), 'graphite', .02, 'montantP')
    box(.22, .24, DW + .48, hx1 + .08, B + DH + .2, RZ, 'graphite', .02, 'linteauP')
    box(.04, .06, DW, hx1 + .2, B + DH + .26, RZ, 'lumBleu', 0, 'feuPorte')
    for k in range(5): box(.03, .05, DW - .3, hx1 + .06, B + .6 + k * .9, RZ, 'graphite', 0, 'lamePorte')     # lames de la porte
    box(.06, .62, 5.6, hx1 + .03, B + DH + .5, RZ, 'graphite', .02, 'panneauE')
    texte('SITE DE LANCEMENT', .38, hx1 + .07, B + DH + .81, RZ, 'blanc', .02, 0, 'enseigne', .002)
    # emblème sur le flanc +z : disque, fusée stylisée
    cyl(1.15, .05, hx, B + 3.6, hz1, 'graphite', 32, .01, 'embleme', 'z'); cyl(1.0, .02, hx, B + 3.6, hz1 + .05, 'bleuV', 32, 0, 'emblemeF', 'z')
    e = prisme([(-.28, -.65), (.28, -.65), (.34, .28), (0, .95), (-.34, .28)], hz1 + .07, hz1 + .11, 'coque', 'fuseeE')
    e.location = G(hx, B + 3.6, 0)
    ouies(hx1 + .02, B + 2.0, hz0 + 1.6, 5, 'z', 1.4)
    ouies(hx1 + .02, B + 2.0, hz1 - 1.6, 5, 'z', 1.4)
    voyant(hx1 - .25, T + .05, hz1 - .25)
    # bouches : trois à l'arrière, une sur chaque côté
    ch = (('acierC', 'lingot'), ('caisseB', 'bloc'), ('cuivre', 'lingot'))
    for i, z in enumerate((-4.5, .5, 4.5)): bouche(-10, z, '-x', True, 10 + hx0, ch[i])
    bouche(-4.5, 9, '+z', True, 9 - hz1, ('cuivre', 'lingot')); bouche(-4.5, -9, '-z', True, 9 + hz0, ('acierC', 'lingot'))
    # ---- rails du hall au pas de tir
    x0, x1 = hx1 + .2, RX - 2.7
    for o in (-.75, .75): box(x1 - x0, .08, .14, (x0 + x1) / 2, B, RZ + o, 'graphite', .01, 'rail')
    t = box(.16, .03, 1.9, x0 + .3, B, RZ, 'coqueF', .005, 'traverse'); reseau(t, int((x1 - x0) / .55), dx=.55)
    # ---- pas de tir : socle octogonal, plateau, liseré lumineux, trou des flammes, anneau, crampons
    tore(4.3, .06, RX, B + .01, RZ, 'orange', 64, 4, 'cercle').scale = (1, 1, .25)
    o = cyl(3.0, .95, RX, B, RZ, 'graphite', 8, .05, 'pasDeTir'); o.rotation_euler[2] = math.pi / 8
    cyl(2.6, .17, RX, B + .9, RZ, 'coqueF', 40, .02, 'plateau')
    cyl(2.7, .06, RX, B + .95, RZ, 'lumBleu', 40, 0, 'lisere')   # dépasse franchement du plateau : pas de scintillement
    cyl(1.08, .02, RX, PY, RZ, 'noir', 24, 0, 'trou')
    cyl(1.1, .58, RX, PY, RZ, 'graphite', 40, .01, 'anneau', ouvert=True); cyl(1.0, .58, RX, PY, RZ, 'graphite', 40, 0, 'anneauI', ouvert=True)
    tore(1.05, .06, RX, PY + .58, RZ, 'coque', 40, 6, 'bordAnneau')
    for k in range(4):
        a = k * math.pi / 2; box(.42, .7, .26, RX + math.cos(a) * 1.27, PY, RZ + math.sin(a) * 1.27, 'graphite', .03, 'crampon', -a)
        sphere(.05, RX + math.cos(a) * 1.5, PY + .05, RZ + math.sin(a) * 1.5, 'cyan', 8, 6, 'feuCr')
    # sortie des flammes : bouche sous le pas de tir et carneau jusqu'au bord, déflecteur
    ap = 3.0 * math.cos(math.pi / 8)
    box(.06, .62, 1.9, RX + ap, B + .08, RZ, 'noir', 0, 'sortieFl')
    c0, c1 = RX + ap, 9.75
    box(c1 - c0, .03, 2.3, (c0 + c1) / 2, B, RZ, 'noir', 0, 'fondCarneau')
    for o in (-1.3, 1.3): box(c1 - c0, .5, .3, (c0 + c1) / 2, B, RZ + o, 'graphite', .03, 'muretC')
    prisme([(c0, B + .7), (c0, B), (c0 + 1.8, B)], RZ - 1.15, RZ + 1.15, 'coqueF', 'deflecteur', .02)
    # ---- tour de service : colonne claire à nervures graphite, bras vers la fusée
    TX, TZ, HT, s2 = RX, RZ - 3.95, 17.5, .85
    box(2.3, .4, 2.3, TX, B, TZ, 'graphite', .04, 'baseTour')
    box(2 * s2 - .1, HT, 2 * s2 - .1, TX, B + .4, TZ, 'coque', .05, 'tour')
    for (i, j) in ((1, 1), (1, -1), (-1, -1), (-1, 1)): box(.18, HT, .18, TX + i * s2, B + .4, TZ + j * s2, 'graphite', .02, 'nervureT')
    for k in range(1, 5): box(2 * s2 + .12, .14, 2 * s2 + .12, TX, B + .4 + HT * k / 5 - .07, TZ, 'graphite', .01, 'ceinture')
    box(.06, HT - 1.2, .14, TX + s2 - .05, B + 1.0, TZ, 'lumBleu', 0, 'filetT')
    box(2.1, .3, 2.1, TX, B + .4 + HT, TZ, 'graphite', .03, 'chapeauTour')
    cyl(.05, 1.6, TX + .6, B + .7 + HT, TZ + .6, 'graphite', 8, 0, 'matBalise'); sphere(.1, TX + .6, B + 2.35 + HT, TZ + .6, 'feu', 8, 6, 'balise')
    for h in (7.2, 11.8, 15.4):
        y = PY + h; z0, z1 = TZ + s2 - .12, RZ - 1.12
        box(.5, .35, z1 - z0, TX, y, (z0 + z1) / 2, 'graphite', .03, 'brasS')
        box(.52, .04, z1 - z0 - .3, TX, y + .35, (z0 + z1) / 2, 'lumBleu', 0, 'filetBras')
        box(.9, .7, .28, TX, y - .18, z1 - .14, 'coque', .04, 'cabineS'); box(.92, .1, .3, TX, y + .52, z1 - .14, 'bleuV', .01, 'cabineT')
    # ---- deux réservoirs d'ergols : sphères claires sur pieds graphite, conduites posées au sol jusqu'au pas de tir
    for (x, z, c, xa, zr) in ((8.2, 6.7, 'sarcelle', RX + 1.2, 3.4), (5.0, 7.0, 'orange', RX - .8, 3.0)):
        cyl(1.3, .12, x, B, z, 'graphite', 32, .02, 'baseErgol')
        for (a, o) in ((-.88, -.88), (.88, -.88), (.88, .88), (-.88, .88)): box(.14, 2.5, .14, x + a, B + .1, z + o, 'graphite', .01, 'piedErgol')
        sphere(1.25, x, B + 2.6, z, 'coque', 32, 16, 'sphereErgol'); cyl(1.27, .2, x, B + 2.5, z, c, 32, .005, 'bandeErgol')
        sphere(.06, x, B + 3.88, z, 'cyan', 8, 6, 'voyantE')
        yp = B + .11
        tuyau([(x, B + 1.4, z), (x, yp, z), (x, yp, zr), (xa, yp, zr), (xa, yp, RZ + ap - .05)], .1, 'acierC', brides=False)
    # ---- salle de contrôle et parabole de suivi sur le toit
    cx, cz, CW, CH, CD = -.2, 6.7, 4.0, 1.8, 2.4
    corps(CW, CH, CD, cx, B, cz, 'bleuV', yb=.3)
    box(2.5, .3, .05, cx - .45, B + 1.0, cz - CD / 2 - .01, 'ecran', 0, 'baieC')   # s'arrête avant la porte (plus de chevauchement qui clignote)
    box(.8, 1.1, .05, cx + 1.5, B + .2, cz - CD / 2 - .01, 'graphite', .01, 'porteC')
    box(CW - .4, .04, CD - .4, cx, B + CH, cz, 'graphite', .01, 'toitC')
    ax, az = cx + 1.0, cz + .2
    box(.7, .15, .7, ax, B + CH + .04, az, 'graphite', .02, 'socleAnt'); cyl(.11, .9, ax, B + CH + .19, az, 'coqueF', 14, .01, 'matAnt')
    box(.34, .2, .28, ax, B + CH + 1.09, az, 'graphite', .02, 'fourche')
    ea = vide('antenneSuivi', ax, B + CH + 1.29, az)
    prof = [(.06, 0), (.3, .04), (.55, .13), (.72, .26), (.7, .33), (.5, .21), (.27, .13), (.06, .1)]   # coupelle épaisse : pas de scintillement de loin
    pa = [tour(prof, 0, 0, 0, 'coque', 32, 'parabole'), cyl(.08, .06, 0, -.05, 0, 'graphite', 12, .01, 'moyeuAnt'), cyl(.02, .52, 0, .1, 0, 'graphite', 6, 0, 'source'),
          cyl(.05, .1, 0, .58, 0, 'graphite', 10, .01, 'cornet')]
    for k in range(3):
        a = k * 2 * math.pi / 3; pa.append(barre((.66 * math.cos(a), .31, .66 * math.sin(a)), (0, .6, 0), .018, 'graphite', 6, 'haubanAnt'))
    for o_ in pa: o_.parent = ea
    ea.rotation_euler[0] = math.radians(-35)
    voyant(cx - CW / 2 + .2, B + CH + .06, cz - CD / 2 + .2)
    # ---- mâts d'éclairage tournés vers le pas de tir
    for (x, z) in ((.6, -7.8), (9.2, -7.6), (9.3, 4.2)):
        box(.5, .12, .5, x, B, z, 'graphite', .02, 'pieMat'); cyl(.1, 7.6, x, B + .12, z, 'coqueF', 10, .01, 'matProj')
        ry = -math.atan2(RZ - z, RX - x)
        box(.3, .7, 1.2, x, B + 7.6, z, 'graphite', .03, 'rampeProj', ry)
        for o_ in (-.38, 0, .38): box(.05, .28, .3, x + .16 * math.cos(-ry) - o_ * math.sin(-ry), B + 7.8, z + .16 * math.sin(-ry) + o_ * math.cos(-ry), 'lampe', 0, 'projecteur', ry)
    # ---- marquage au sol
    for i in range(9): box(.9, .025, .22, -1.5 + i * 1.15, B, -8.35, 'orange' if i % 2 == 0 else 'graphite', 0, 'bande')
    t = texte('01', 1.2, -.4, B + .005, -6.3, 'graphite', .004, 0, 'numero', 0, 4); t.rotation_euler = (0, 0, math.pi / 2)
    fusee(RX, PY, RZ)

def fusee(RX, PY, RZ):
    """six étages (le jeu les montre au fil des livraisons), coque claire, bandes graphite, ailerons bleus ;
       posée sur l'anneau, les tuyères dans le vide au-dessus du trou des flammes"""
    fu = vide('Fusee', RX, PY, RZ)
    def etage(i):
        e = vide('Etage%d' % i, RX, PY, RZ); e.parent = fu; e.location = (0, 0, 0); return e
    def dans(e, objs):
        for o in objs: o.location = o.location - G(RX, PY, RZ); o.parent = e
    e = etage(1); L = [cyl(1.0, .25, RX, PY, RZ, 'graphite', 32, .01, 'jupe'), cyl(1.12, 1.0, RX, PY + .25, RZ, 'coque', 32, .01, 'jupe2', r2=1.0),
                       cyl(1.125, .06, RX, PY + .55, RZ, 'lumBleu', 32, 0, 'feuJupe')]
    for (dx, dz) in ((0, 0), (.5, 0), (-.25, .43), (-.25, -.43)):
        L.append(cyl(.34, .62, RX + dx, PY - .25, RZ + dz, 'graphite', 16, 0, 'tuyere', r2=.2, ouvert=True))
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        L.append(prisme([(0, 0), (.75, 0), (.75, .35), (0, 1.35)], -.035, .035, 'bleuV', 'aileron'))
        L[-1].location = G(RX + math.cos(a) * 1.0, PY, RZ + math.sin(a) * 1.0); L[-1].rotation_euler[2] = -a   # repère du jeu : z vers -Y de Blender
    dans(e, L)
    e = etage(2); L = [cyl(1.0, 4.5, RX, PY + 1.25, RZ, 'coque', 40, .01, 'reservoir1'), cyl(1.012, .3, RX, PY + 1.25, RZ, 'graphite', 40, 0, 'bande')]
    for k in range(2): a = k * math.pi; L.append(box(.04, 1.4, .7, RX + math.cos(a) * 1.0, PY + 3.0, RZ + math.sin(a) * 1.0, 'bleuV', 0, 'panneauF', -a))
    dans(e, L)
    e = etage(3); L = [cyl(1.0, 4.0, RX, PY + 5.75, RZ, 'coque', 40, .01, 'reservoir2'), box(.12, 4.0, .12, RX + 1.0, PY + 5.75, RZ, 'graphite', .01, 'gaine')]
    dans(e, L)
    e = etage(4); L = [cyl(1.0, .9, RX, PY + 9.75, RZ, 'graphite', 40, .01, 'interetage')] + [cyl(1.012, .05, RX, PY + 9.95 + i * .4, RZ, 'lumBleu', 40, 0, 'cerclage') for i in range(2)]
    dans(e, L)
    e = etage(5); L = [cyl(.95, 3.0, RX, PY + 10.65, RZ, 'coque', 40, .01, 'etageSup'), cyl(.962, .22, RX, PY + 12.9, RZ, 'bleuV', 40, 0, 'bande2')]
    dans(e, L)
    e = etage(6); prof = [(1.0, 0)] + [(max(.03, 1.0 * math.sqrt(1 - (f / 12) ** 2 * .98)), 1.3 + f / 12 * 2.3) for f in range(13)]
    L = [tour(prof, RX, PY + 13.65, RZ, 'coque', 40, 'coiffe')]
    dans(e, L)
    fu.location = G(RX, PY + .62, RZ)

# ---------------------------------------------------------------- rampe solaire (12 × 6, étape 5) : rampe électromagnétique
def rampe():
    """pas de tir des satellites solaires (16 × 6) : un hall de chargement à l'arrière (deux bouches), une rampe courbe
       qui part à plat et se redresse comme un tremplin, sur pylônes ; des anneaux accélérateurs qui s'allument l'un après
       l'autre (Anneau0..n) ; une capsule prête au départ, deux condensateurs ; rien à voir avec la grande fusée"""
    B = socleC(15.86, 5.86)
    # ---- hall de chargement, assez large pour ses deux bouches
    hx0, hx1 = -7.2, -4.2; HW, HH = 4.6, 1.9
    corps(hx1 - hx0, HH, HW, (hx0 + hx1) / 2, B, 0, 'sarcelle', yb=.35)
    box(hx1 - hx0 - .5, .04, HW - .5, (hx0 + hx1) / 2, B + HH, 0, 'graphite', .01, 'toitR')
    for k in range(3):                                     # capsules en attente sur le toit
        x = hx0 + .65 + k * .8
        box(.5, .08, .7, x, B + HH + .04, 0, 'graphite', .02, 'berceau')
        box(.36, .3, .56, x, B + HH + .12, 0, 'coque', .08, 'capsuleS', seg=2); box(.38, .06, .58, x, B + HH + .26, 0, 'sarcelle', .02, 'bandeCap')
    for s_ in (-1, 1): ouies((hx0 + hx1) / 2, B + 1.0, s_ * HW / 2, 4, 'x', 1.4)
    voyant(hx1 - .2, B + HH + .06, HW / 2 - .2)
    bouche(-8, -1.5, '-x', True, 8 + hx0, ('acierC', 'lingot')); bouche(-8, 1.5, '-x', True, 8 + hx0, ('cuivre', 'lingot'))
    # ---- la rampe courbe : y = y0 + H u², à plat au départ, raide au bout
    x0, x1, y0, H = hx1 - .3, 7.55, B + 1.25, 5.8
    L = x1 - x0
    def Y(x): u = (x - x0) / L; return y0 + H * u * u
    def Pu(u, dy=0): x = x0 + L * u; return (x, Y(x) + dy, 0)
    def th(u): return math.atan(2 * H * u / L)
    N = 18; us = [i / N for i in range(N + 1)]
    for (a_, b_) in zip(us, us[1:]):
        poutre(Pu(a_), Pu(b_), .6, .26, 'graphite', 'rail')
        poutre(Pu(a_, .16), Pu(b_, .16), .26, .08, 'coque', 'glissiere')
        for o in (-.22, .22):
            A, Bq = Pu(a_, .16), Pu(b_, .16); poutre((A[0], A[1], o), (Bq[0], Bq[1], o), .04, .05, 'lumBleu', 'filetRail')
    # pylônes : fût étroit (pris dans la poutre même où elle est raide), base, bague
    for x in (-2.2, .8, 3.6, 5.9):
        h = Y(x) - B
        box(.9, .18, .9, x, B, 0, 'graphite', .03, 'baseP'); box(.3, h - .18, .48, x, B + .18, 0, 'coque', .04, 'pylone')
        box(.34, .1, .52, x, B + .18 + (h - .18) * .45, 0, 'sarcelle', .01, 'bandeP')
    # anneaux accélérateurs le long de la courbe
    n = 8
    for k in range(n):
        u = .22 + k * .72 / (n - 1); c = Pu(u); t = th(u)
        poutre(Pu(u - .008), Pu(u + .008), .78, .46, 'coque', 'collier')
        e = vide('Anneau%d' % k, *c)
        r = tore(.47, .07, *c, 'lumBleu' if k < n - 1 else 'cyan', 32, 8, 'anneau'); r.rotation_euler = (0, math.pi / 2 - t, 0)
        g = tore(.5, .04, *c, 'graphite', 32, 6, 'cercleA'); g.rotation_euler = (0, math.pi / 2 - t, 0)
        enfant(r, e); enfant(g, e)
    # bouche de tir au bout, dans l'axe de la fin de la courbe
    poutre(Pu(.975), Pu(1), .9, .6, 'coque', 'canonR'); poutre(Pu(.988), Pu(1.002), .94, .64, 'sarcelle', 'bagueR')
    # capsule prête au départ, sur la partie plate, panneaux repliés
    c = Pu(.06, .2); t = th(.06)
    ec = vide('Capsule', *c)                               # nœud à part : la vitrine le fait partir le long du rail
    cap = box(.62, .3, .42, *c, 'coque', .08, 'capsule', seg=2); cap.rotation_euler = (0, -t, 0); enfant(cap, ec)
    for o in (-.22, .22):
        pn = box(.46, .2, .03, c[0], c[1] + .04, o, 'bleuV', 0, 'panneauS'); pn.rotation_euler = (0, -t, 0); enfant(pn, ec)
    # deux condensateurs reliés au premier pylône
    for s_ in (-1, 1):
        cx_, cz_ = -2.2, s_ * 1.95
        cyl(.5, .12, cx_, B, cz_, 'graphite', 24, .02, 'socleCo')
        cyl(.4, 1.5, cx_, B + .12, cz_, 'coque', 24, .03, 'condensateur')
        cyl(.41, .1, cx_, B + .95, cz_, 'sarcelle', 24, 0, 'bagueCo'); cyl(.3, .06, cx_, B + 1.62, cz_, 'graphite', 20, .01, 'capCo')
        tuyau([(cx_, B + 1.0, s_ * 1.56), (cx_, B + 1.0, s_ * .23)], .07, 'graphite', brides=False)

# ---------------------------------------------------------------- logistique (13/12) : châssis graphite sur un pied central, bords clairs
def _chassisSF(L, x=0, z=0, pieds=True):
    """tronçon droit le long de x : longerons graphite, bords en coque claire, bande à tasseaux ; un pied central et sa traverse"""
    for o in (-.43, .43):
        box(L, .14, .08, x, BH - .18, z + o, 'graphite', .02, 'longeron')
        box(L, .05, .07, x, BH - .04, z + o, 'coque', .015, 'rebord')
    box(L, .025, .76, x, BH - .035, z, 'caout', 0, 'bande')
    t = box(.03, .008, .72, x - L / 2 + .06, BH - .012, z, 'graphite', 0, 'tasseau'); reseau(t, max(1, int(L / .125)), dx=.125)
    r = cyl(.04, .78, x - L / 2 + .12, BH - .085, z - .39, 'acierC', 12, 0, 'rouleau', 'z'); reseau(r, max(1, int(L / .25)), dx=.25)
    if pieds:
        box(.22, .06, .96, x, BH - .24, z, 'graphite', .015, 'traverse')
        box(.2, BH - .24, .5, x, 0, z, 'graphite', .03, 'pied')
        box(.42, .04, .74, x, 0, z, 'coqueF', .015, 'semelle')
def tapis():
    """allégé le 15/12 (performances : 590 → ~90 triangles) : la bande, ses tasseaux et les rouleaux sont cachés sous la bande animée du jeu ;
       restent longerons, rebords clairs, traverse, pied et semelle, sans chanfreins"""
    for o in (-.43, .43):
        box(1.0, .14, .08, 0, BH - .18, o, 'graphite', 0, 'longeron')
        box(1.0, .05, .07, 0, BH - .04, o, 'coque', 0, 'rebord')
    box(.22, .06, .96, 0, BH - .24, 0, 'graphite', 0, 'traverse')
    box(.2, BH - .24, .5, 0, 0, 0, 'graphite', 0, 'pied')
    box(.42, .04, .74, 0, 0, 0, 'coqueF', 0, 'semelle')
def tapis_virage_detail():
    """quart de cercle : entre par -x, sort par +z (centre de l'arc au coin (-.5, .5))"""
    cx, cz = -.5, .5; N = 10
    def arc(r, y, h, w, m, nom, n=N):
        pts = [(cx + r * math.sin(i / n * math.pi / 2), cz - r * math.cos(i / n * math.pi / 2)) for i in range(n + 1)]
        for (a_, b_) in zip(pts, pts[1:]): poutre((a_[0], y, a_[1]), (b_[0], y, b_[1]), w, h, m, nom)
    arc(.93, BH - .11, .14, .08, 'graphite', 'longeron'); arc(.93, BH - .015, .05, .07, 'coque', 'rebord')
    arc(.08, BH - .11, .14, .06, 'graphite', 'longeron', 2); arc(.08, BH - .015, .05, .05, 'coque', 'rebord', 2)   # arc intérieur court : peu de segments
    bm = bmesh.new(); vs = []
    for i in range(N + 1):
        a_ = i / N * math.pi / 2
        for r in (.1, .9): vs.append(bm.verts.new(G(cx + r * math.sin(a_), BH - .015, cz - r * math.cos(a_))))
    for i in range(N): bm.faces.new((vs[i * 2], vs[i * 2 + 1], vs[i * 2 + 3], vs[i * 2 + 2]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        if f.normal.z < 0: f.normal_flip()
    o = obj_bm(bm, 'bandeV', M['caout']); m_ = o.modifiers.new('ep', 'SOLIDIFY'); m_.thickness = .03
    for k in range(5):
        a_ = (k + .5) / 5 * math.pi / 2
        barre((cx + .1 * math.sin(a_), BH - .085, cz - .1 * math.cos(a_)), (cx + .9 * math.sin(a_), BH - .085, cz - .9 * math.cos(a_)), .04, 'acierC', 10, 'rouleau')
    a_ = math.pi / 4; x0, z0 = cx + .03 * math.sin(a_), cz - .03 * math.cos(a_); x1, z1 = cx + .97 * math.sin(a_), cz - .97 * math.cos(a_)
    poutre((x0, BH - .21, z0), (x1, BH - .21, z1), .22, .06, 'graphite', 'traverse')
    px, pz = cx + .5 * math.sin(a_), cz - .5 * math.cos(a_)
    box(.3, BH - .24, .3, px, 0, pz, 'graphite', .03, 'pied'); box(.5, .04, .5, px, 0, pz, 'coqueF', .015, 'semelle')
def tapis_virage():
    """allégé le 15/12 (650 → ~200 triangles) : arcs à 6 pans, sans bande ni rouleaux (la bande du jeu est posée dessus), sans chanfreins"""
    cx, cz = -.5, .5; N = 6
    def arc(r, y, h, w, m, nom, n=N):
        pts = [(cx + r * math.sin(i / n * math.pi / 2), cz - r * math.cos(i / n * math.pi / 2)) for i in range(n + 1)]
        for (a_, b_) in zip(pts, pts[1:]): poutre((a_[0], y, a_[1]), (b_[0], y, b_[1]), w, h, m, nom)
    arc(.93, BH - .11, .14, .08, 'graphite', 'longeron'); arc(.93, BH - .015, .05, .07, 'coque', 'rebord')
    arc(.08, BH - .11, .14, .06, 'graphite', 'longeron', 1); arc(.08, BH - .015, .05, .05, 'coque', 'rebord', 1)
    a_ = math.pi / 4; x0, z0 = cx + .03 * math.sin(a_), cz - .03 * math.cos(a_); x1, z1 = cx + .97 * math.sin(a_), cz - .97 * math.cos(a_)
    poutre((x0, BH - .21, z0), (x1, BH - .21, z1), .22, .06, 'graphite', 'traverse')
    px, pz = cx + .5 * math.sin(a_), cz - .5 * math.cos(a_)
    box(.3, BH - .24, .3, px, 0, pz, 'graphite', 0, 'pied'); box(.5, .04, .5, px, 0, pz, 'coqueF', 0, 'semelle')
def _boitierSF(accent, entrees, sorties):
    """aiguillage 1 × 1 : carter arrondi traversé par le tapis, bouches sombres sur les quatre côtés, flèches sur le capot"""
    _chassisSF(1.0)
    for s_ in (-1, 1):
        z = s_ * .47; box(.76, .025, .08, 0, BH - .035, z, 'caout', 0, 'bandeC')
        for o in (-.43, .43): box(.07, .05, .08, o * .9, BH - .04, z, 'coque', .01, 'rebordC')
    y0, h = BH - .08, .44
    box(.8, h, .8, 0, y0, 0, 'coque', .08, 'carter', seg=3)
    box(.88, .2, .88, 0, y0 - .02, 0, 'graphite', .03, 'jupeA')
    box(.9, .07, .9, 0, y0 + h - .14, 0, accent, .02, 'bandeA')
    for (dx, dz) in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        if dx: box(.04, .26, .6, dx * .41, BH - .02, 0, 'noir', 0, 'boucheA')
        else: box(.6, .26, .04, 0, BH - .02, dz * .41, 'noir', 0, 'boucheA')
    Y = y0 + h
    box(.56, .04, .56, 0, Y, 0, 'graphite', .015, 'capot')
    def chevron(cx_, cz_, ux, uz):
        px_, pz_ = -uz, ux; tip = (cx_ + ux * .05, Y + .05, cz_ + uz * .05)
        for s_ in (-1, 1): poutre((cx_ - ux * .05 + px_ * s_ * .065, Y + .05, cz_ - uz * .05 + pz_ * s_ * .065), tip, .035, .015, accent, 'chevron')
    for (dx, dz) in entrees: chevron(dx * .17, dz * .17, -dx, -dz)
    for (dx, dz) in sorties: chevron(dx * .17, dz * .17, dx, dz)
    sphere(.045, 0, Y + .06, 0, 'cyan', 10, 6, 'voyant')
def fusionneur(): _boitierSF('vert', ((-1, 0), (0, 1), (0, -1)), ((1, 0),))
def separateur(): _boitierSF('orange', ((-1, 0),), ((1, 0), (0, 1), (0, -1)))
def _sm(t): t = max(0., min(1., t)); return t * t * (3 - 2 * t)
def _passage(yU, zs):
    """tablier du passage suivant le profil yU(z) (z de -.5 à .5, sens de la marche) ; pieds jusqu'au tablier aux deux bouts"""
    _chassisSF(1.0)
    for (a_, b_) in zip(zs, zs[1:]):
        for o in (-.43, .43): poutre((o, yU(a_) + .04, a_), (o, yU(b_) + .04, b_), .07, .1, 'coque', 'rebordH')
        poutre((0, yU(a_), a_), (0, yU(b_), b_), .8, .03, 'caout', 'bandeH'); poutre((0, yU(a_) - .06, a_), (0, yU(b_) - .06, b_), .86, .08, 'graphite', 'chassisH')
    for o in (-.46, .46):
        for (a_, b_) in zip(zs, zs[1:]): poutre((o, yU(a_) - .09, a_), (o, yU(b_) - .09, b_), .08, .12, 'graphite', 'longeronH')
        for zz in (-.48, .48):
            h = yU(zz) - .12
            box(.06, h, .04, o, 0, zz, 'graphite', .005, 'piedH'); box(.12, .02, .1, o, 0, zz, 'coqueF', 0, 'semelleH')
def passage():
    _passage(lambda z: BH + .5 * (1 - (abs(z) / .5) ** 2) ** .6 if abs(z) < .5 else BH, [-.5, -.35, -.18, 0, .18, .35, .5])
# 16/12 : plusieurs passages à la suite font un seul pont (retour « _/--\_ au lieu de _/-\/-\_ ») : rampe d'entrée, palier, rampe de sortie
ZR = [-.5, -.33, -.17, 0, .17, .33, .5]
def passage_debut(): _passage(lambda z: BH + .5 * _sm(z + .5), ZR)
def passage_milieu(): _passage(lambda z: BH + .5, [-.5, 0, .5])
def passage_fin(): _passage(lambda z: BH + .5 * _sm(.5 - z), ZR)

# ---------------------------------------------------------------- unités (13/12) : le drone à nous, clair et bleu ; l'ennemi graphite et rouge
def drone():
    box(.5, .16, .38, 0, .3, 0, 'coque', .07, 'corps', seg=3)
    box(.53, .05, .41, 0, .3, 0, 'graphite', .02, 'jupeD'); box(.53, .035, .41, 0, .4, 0, 'bleuV', .012, 'bandeD')
    box(.3, .06, .24, -.03, .46, 0, 'graphite', .03, 'dos', seg=2)
    box(.06, .07, .18, .26, .32, 0, 'graphite', .015, 'nez'); cyl(.04, .03, .29, .335, 0, 'lampe', 12, 0, 'phare', 'x')
    cyl(.09, .02, 0, .28, 0, 'lumBleu', 16, 0, 'feuDessous'); sphere(.03, -.05, .52, 0, 'cyan', 8, 6, 'balise')
    for i, (sx, sz) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))):
        x, z = sx * .38, sz * .36
        poutre((sx * .15, .38, sz * .12), (x, .4, z), .06, .045, 'graphite', 'bras')
        tore(.16, .026, x, .4, z, 'coque', 24, 8, 'carene'); tore(.135, .008, x, .4, z, 'lumBleu', 24, 4, 'feuCarene')
        cyl(.035, .07, x, .37, z, 'graphite', 10, .005, 'moteurR')
        h = vide('Helice%d' % i, x, .44, z)
        for k in range(2):
            p = box(.26, .008, .045, 0, 0, 0, 'graphite', 0, 'pale'); p.parent = h; p.location = (0, 0, 0); p.rotation_euler[2] = k * math.pi / 2 + .3
    for s_ in (-1, 1):
        poutre((.12, .3, s_ * .12), (.14, .04, s_ * .18), .03, .03, 'graphite', 'jambe'); poutre((-.12, .3, s_ * .12), (-.14, .04, s_ * .18), .03, .03, 'graphite', 'jambe')
        box(.42, .03, .04, 0, .02, s_ * .18, 'coqueF', .01, 'patin')
    for s_ in (-1, 1): poutre((.1, .3, s_ * .06), (.2, .16, s_ * .07), .035, .035, 'graphite', 'pince'); box(.025, .06, .025, .2, .12, s_ * .07, 'bleuV', 0, 'doigt')
def cargo(var='cvm'):
    """vaisseau-cargo des tours logistiques, d'après le croquis de l'utilisateur (18/12), vu de profil, nez vers +x :
       une longue coque à nez en coin (dessus plat, dessous qui remonte) avec deux antennes devant ; à l'arrière un gros
       bloc qui dépasse en haut (passerelle vitrée sur son avant) et en bas (ailerons de chaque côté : une plaque et trois
       ailettes en éventail) ; derrière lui le réacteur, avec un renfort en triangle ; un montant sous l'avant de la coque ;
       entre le bloc et le montant, la zone du conteneur (vide « Conteneur », teinté et montré par le jeu).
       Origine sous le conteneur, au droit de la pince d'accroche (dessus à 0,69)."""
    # variantes de comparaison (18/12) : 'c' contraste (dessous sombre, aplats jaunes), 'v' silhouette qui vole
    # (bloc et montant relevés, le conteneur pend le plus bas), 'm' gros réacteurs et arêtes plus franches
    C, V, Mx = 'c' in var, 'v' in var, 'm' in var
    bv = .015 if Mx else .04; DB = .13 if V else 0; mDes = 'graphite' if C else 'coque'
    W = .25                                                                          # demi-largeur de la coque
    YB, YT = .315, .63                                                               # bas et haut de la coque
    XR, XF, XN = -1.035, .615, 1.14                                                  # arrière et avant de la coque, pointe du nez
    box(XF - XR, YT - YB, 2 * W, (XR + XF) / 2, YB, 0, 'coque', bv, 'coqueC', seg=2)
    if C:
        box(XF - XR + .01, .06, 2 * W + .012, (XR + XF) / 2, YB, 0, 'graphite', .005, 'dessousC')
        for (x0, x1) in ((-.43, -.2), (.25, .52)): box(x1 - x0, YT - YB - .08, 2 * W + .014, (x0 + x1) / 2, YB + .065, 0, 'jaune', .005, 'aplatJ')
    box(XF - XR - .3, .03, 2 * W + .01, (XR + XF) / 2 + .15, YB + .05, 0, 'orange', .005, 'lisere')
    # nez en coin : dessus plat dans le prolongement, dessous qui remonte vers la pointe, un peu plus étroit au bout
    enveloppe([(XF, YB, -W), (XF, YB, W), (XF, YT, -W), (XF, YT, W), (XN, YT, -.07), (XN, YT, .07), (XN, YT - .05, -.07), (XN, YT - .05, .07)], 'coque', 'nezC', .015)
    enveloppe([(XF + .02, YT - .005, -W + .03), (XF + .02, YT - .005, W - .03), (XF + .3, YT - .005, -.17), (XF + .3, YT - .005, .17),
               (XF + .02, YT + .012, -W + .03), (XF + .02, YT + .012, W - .03), (XF + .3, YT + .012, -.17), (XF + .3, YT + .012, .17)], 'graphite', 'plaqueNez')
    for (y, z, L) in ((.5, .07, .78), (.46, -.07, .66)):                           # les deux antennes, qui sortent du dessous du nez
        cyl(.016, .06, .78, y, z, 'graphite', 10, 0, 'baseAnt', 'x', r2=.016); cyl(.011, L, .8, y, z, 'graphite', 8, 0, 'antenne', 'x')
        sphere(.02, .8 + L, y, z, 'feu', 8, 6, 'bouAntenne')
    # pince d'accroche sur le dos
    box(.27, .06, .2, 0, YT, 0, 'graphite', .015, 'socleP'); box(.12, .02, .12, 0, YT + .06, 0, 'orange', .005, 'anneauP')
    for s_ in (-1, 1): box(.5, .015, .015, .3, YT + .005, s_ * .16, 'lumBleu', 0, 'filetC')
    # gros bloc arrière : du sol (0) au-dessus de la coque (0,855)
    XB0, XB1 = -1.035, -.6
    box(XB1 - XB0, YB - DB, 2 * W + .04, (XB0 + XB1) / 2, DB, 0, mDes, bv, 'blocBas', seg=2)
    box(XB1 - XB0, YT - YB, 2 * W + .04, (XB0 + XB1) / 2, YB, 0, 'coque', bv, 'blocC', seg=2)
    XC = -.43                                                                        # le haut du bloc avance : c'est la cabine
    box(XC - XB0, .855 - YT, 2 * W + .04, (XB0 + XC) / 2, YT, 0, 'jaune' if C else 'coque', bv, 'cabineC', seg=2)
    box(XB1 - XB0 + .01, .05, 2 * W + .05, (XB0 + XB1) / 2, .6, 0, 'orange', .005, 'bandeBloc')
    for s_ in (-1, 1): box(.2, .1, .015, (XB0 + XB1) / 2, .4, s_ * (W + .025), 'graphite', 0, 'numeroC')
    # vitres de la cabine (face avant et côtés), dôme de capteurs et mât sur le toit
    box(.02, .09, .4, XC + .005, .72, 0, 'vitre', .005, 'vitreP')
    for s_ in (-1, 1):
        box(.22, .07, .015, XC - .14, .73, s_ * (W + .022), 'vitre', 0, 'vitrePc')
        box(.03, .03, .02, XC - .02, .66, s_ * (W + .025), 'lumVerte' if s_ > 0 else 'feu', 0, 'feuNav')
    sphere(.06, -.75, .855, 0, 'coqueF', 14, 8, 'dome'); cyl(.012, .22, -.95, .855, .12, 'graphite', 6, 0, 'mat'); sphere(.02, -.95, 1.08, .12, 'feu', 8, 6, 'baliseC')
    box(.18, .03, .16, -.6, .855, -.1, 'graphite', .01, 'trappeToit')
    # ailerons (18/12, croquis vu de derrière) : de chaque côté, une barre horizontale part du flanc vers une grande plaque
    # verticale ; de ses deux bouts, une ailette revient en biais vers le vaisseau (vers le haut et vers le bas), en « )( »
    xa, ca = (XB0 + XB1) / 2 - .02, .4                                              # milieu et corde, sur la longueur du bloc arrière
    ym, hp = (YB + YT) / 2, .4                                                      # hauteur de la barre, hauteur de la plaque
    for s_ in (-1, 1):
        z0, zp = s_ * (W + .02), s_ * (W + .4)
        box(.16, .045, abs(zp - z0), xa, ym - .022, (z0 + zp) / 2, 'graphite', .008, 'barreA')
        box(ca, hp, .03, xa, ym - hp / 2, zp, 'coque', .008, 'plaqueA')
        box(ca + .005, .05, .035, xa, ym - .025, zp, 'orange', .004, 'bandeA')
        for dy in (1, -1):
            yb = ym + dy * hp / 2; ty, tz = yb + dy * .2, zp - s_ * .12          # l'ailette revient vers le vaisseau
            ailette(xa - .02, ca - .06, (yb, zp), (ty, tz), .025, 'coque', 'ailetteA')
            poutre((xa - .02 - (ca - .06) / 2, ty, tz), (xa - .02 + (ca - .06) / 2, ty, tz), .03, .03, 'orange', 'boutA')
    # réacteur derrière le bloc, et son renfort en triangle
    if Mx:
        box(.5, .34, .44, XB0 - .25, .26, 0, 'graphite', .015, 'reacteur')
        for z in (-.12, .12):
            cyl(.13, .2, XB0 - .7, .43, z, 'coqueF', 22, .01, 'tuyereM', 'x', r2=.15); cyl(.115, .02, XB0 - .71, .43, z, 'chaud', 22, 0, 'feuR', 'x')
            box(.42, .03, .03, XB0 - .25, .5, z * 1.9, 'orange', .004, 'bandeR')
    else: box(.565, .165, .26, XB0 - .28, .33, 0, 'coqueF', .03, 'reacteur')
    for s_ in ((-1, 1) if not Mx else ()):
        cyl(.06, .36, XB0 - .36, .366, s_ * .17, 'coque', 16, .01, 'nacelle', 'x')
        cyl(.045, .02, XB0 - .37, .366, s_ * .17, 'chaud', 16, 0, 'feuN', 'x')
    if not Mx: cyl(.07, .04, XB0 - .6, .41, 0, 'graphite', 18, .005, 'tuyere', 'x'); cyl(.06, .01, XB0 - .605, .41, 0, 'chaud', 18, 0, 'feuR', 'x')
    enveloppe([(XB0 - .225, .495, -.08), (XB0 - .225, .495, .08), (XB0, .495, -.08), (XB0, .495, .08), (XB0, .735, -.08), (XB0, .735, .08)], 'coque', 'renfort', .01)
    # détails de coque : joints de panneaux, grilles, trappe, propulseurs d'attitude, attaches du conteneur
    for x in (-.35, .05, .4):
        for s_ in (-1, 1): box(.012, YT - YB - .04, .012, x, YB + .02, s_ * (W + .003), 'graphite', 0, 'joint')
    for s_ in (-1, 1):
        box(.16, .08, .012, .22, YB + .12, s_ * (W + .004), 'graphite', 0, 'grille')
        for k in range(3): box(.14, .008, .014, .22, YB + .135 + k * .02, s_ * (W + .006), 'acierC', 0, 'lame')
        box(.08, .1, .014, -.15, YB + .12, s_ * (W + .004), 'orange', 0, 'numeroCoque')
        for x in (XF - .08, XB0 + .06): box(.06, .05, .05, x, YT - .07, s_ * (W + .02), 'graphite', .01, 'rcs')
        box(.3, .015, .015, -.82, .34, s_ * (W + .022), 'lumBleu', 0, 'filetBloc')
    box(.22, .012, .2, .3, YT, 0, 'coqueF', .005, 'trappe'); box(.03, .02, .1, .2, YT + .012, 0, 'graphite', 0, 'poignee')
    for x in (XB1 + .05, XF - .17):
        box(.06, .05, 2 * W - .06, x, YB - .05, 0, 'graphite', .01, 'attache')
    # 18/12 : détails d'après la planche de Nano Banana : réacteurs bagués à cœur lumineux et leurs conduites, prises
    # d'air sous le nez, liseré lumineux sous la vitre, grilles du dos, moyeux et feux des ailerons, pinces du conteneur
    if Mx:
        for z in (-.12, .12):
            for dx in (.04, .14): cyl(.162, .035, XB0 - .7 + dx, .43, z, 'graphite', 22, .005, 'bagueR', 'x')
            cyl(.06, .012, XB0 - .722, .43, z, 'lampe', 18, 0, 'coeurR', 'x')
        for s_ in (-1, 1):
            conduite([(XB0 + .01, .3, s_ * .25), (XB0 - .42, .3, s_ * .25), (XB0 - .42, .3, s_ * .2)], .022, 'acierC', 'conduiteR')
            box(.36, .02, .015, XB0 - .25, .36, s_ * .222, 'orange', 0, 'bandeR2')
    for z in (-.14, .14):
        cyl(.055, .09, .73, .43, z, 'graphite', 14, .005, 'priseAir', 'x'); cyl(.04, .012, .815, .43, z, 'noir', 14, 0, 'fondPrise', 'x')
    box(.015, .02, .4, XC + .012, .665, 0, 'lumBleu', 0, 'lisereVitre')
    for s_ in (-1, 1): sphere(.022, XC - .03, .6, s_ * (W + .03), 'cyan', 8, 6, 'feuCabine')
    for x in (-.25, .5):
        box(.14, .012, .16, x, YT, 0, 'graphite', .003, 'grilleDos')
        for k in range(3): box(.12, .008, .02, x, YT + .01, -.05 + k * .05, 'acierC', 0, 'lameDos')
    for s_ in (-1, 1):
        zp = s_ * (W + .4)
        cyl(.05, .07, xa, ym - .002, zp - s_ * .05, 'graphite', 14, .005, 'moyeuA', 'z')
        for dy in (1, -1):
            yb = ym + dy * hp / 2; ty, tz = yb + dy * .2, zp - s_ * .12
            sphere(.024, xa - .02 + (ca - .06) / 2 + .01, ty, tz, 'feu' if dy < 0 else 'cyan', 8, 6, 'feuA')
    for s_ in (-1, 1):                                    # panneaux en relief et main courante sur les flancs
        for x in (-.05, .42): box(.16, .11, .01, x, YB + .16, s_ * (W + .006), 'coqueF', .003, 'panneauFlanc')
        poutre((-.4, YT - .035, s_ * (W + .025)), (.5, YT - .035, s_ * (W + .025)), .014, .014, 'acierC', 'mainCourante')
        for x in (-.4, .05, .5): box(.014, .02, .025, x, YT - .045, s_ * (W + .012), 'acierC', 0, 'pattePC')
    for x in (XB1 + .1, XF - .22):
        for s_ in (-1, 1):
            box(.07, YB - .12, .03, x, .12, s_ * .238, 'graphite', .006, 'pince')
            box(.07, .035, .06, x, .12, s_ * .218, 'orange', .004, 'piedPince')
    # montant sous l'avant de la coque
    box(.1, YB - DB, 2 * W - .04, XF - .05, DB, 0, mDes, .02, 'montant')
    box(.11, .03, 2 * W - .03, XF - .05, .08 + DB, 0, 'orange', .005, 'bandeM')
    # le conteneur, entre le bloc et le montant
    c = vide('Conteneur', 0, 0, 0)
    xc0, xc1 = XB1 + .03, XF - .12
    for p in [box(xc1 - xc0, .28, .42, (xc0 + xc1) / 2, .02, 0, 'creme', .015, 'caisse')] + \
             [box(.03, .3, .44, xc0 + (xc1 - xc0) * f, .01, 0, 'graphite', 0, 'nervureCt') for f in (.04, .35, .65, .96)]: enfant(p, c)
def saboteur():
    box(.8, .3, .52, -.02, .34, 0, 'graphite', .08, 'carapace', seg=3)
    box(.62, .1, .42, -.06, .64, 0, 'rouge', .05, 'dos', seg=2)
    box(.82, .04, .54, -.02, .5, 0, 'feu', .01, 'filetS')
    box(.16, .14, .24, .42, .42, 0, 'graphite', .04, 'tete', seg=2); sphere(.05, .5, .5, 0, 'feu', 10, 8, 'oeil')
    for s_ in (-.08, .08): sphere(.02, .5, .55, s_, 'feu', 6, 4, 'oeilS')
    cyl(.015, .25, -.2, .74, .1, 'graphite', 6, 0, 'antenne'); sphere(.02, -.2, .99, .1, 'feu', 6, 4, 'antenneF')
    for i in range(3):
        for s_ in (-1, 1):
            x = -.25 + i * .25; p = vide('Patte%d' % (i * 2 + (s_ > 0)), x, .42, s_ * .25)
            for o in (poutre((x, .42, s_ * .25), (x + .04, .52, s_ * .45), .08, .08, 'graphite', 'cuisse'), sphere(.055, x + .04, .52, s_ * .45, 'rouge', 8, 6, 'genou'),
                      poutre((x + .04, .52, s_ * .45), (x + .06, .0, s_ * .55), .06, .06, 'graphite', 'tibia'), cyl(.05, .04, x + .06, 0, s_ * .55, 'rouge', 8, 0, 'pied')):
                enfant(o, p)
    for s_ in (-1, 1): poutre((.3, .4, s_ * .14), (.64, .3, s_ * .2), .04, .04, 'graphite', 'pinceS'); box(.08, .03, .06, .66, .28, s_ * .2, 'rouge', .005, 'machoire')
    box(.2, .14, .3, -.38, .64, 0, 'graphite', .02, 'charge'); cyl(.04, .16, -.44, .78, .08, 'orange', 10, .005, 'bidonS')
def barge():
    prisme([(-2.0, -.1), (1.45, -.1), (1.75, .2), (1.75, .35), (-2.1, .35)], -.85, .85, 'graphite', 'coque', .03)
    box(3.9, .06, 1.72, -.18, .02, 0, 'noir', .01, 'flottaison')
    box(3.6, .06, 1.6, -.25, .35, 0, 'coqueF', .01, 'pont')
    for s_ in (-1, 1): box(3.6, .25, .08, -.25, .35, s_ * .82, 'graphite', .02, 'pavois'); box(3.62, .05, .1, -.25, .5, s_ * .82, 'rouge', .01, 'filetP')
    # rampe à part, pivot à sa charnière : le jeu l'abaisse au débarquement (retour du 13/12 : la barge avait deux portes)
    import bpy
    avant = set(bpy.data.objects)
    prisme([(1.62, .38), (1.78, .38), (1.86, 1.15), (1.74, 1.15)], -.75, .75, 'graphite', 'rampe', .02)
    for k in range(6): y = .48 + k * .12; box(.04, .03, 1.4, 1.62 + .12 * (y - .38) / .77 - .01, y, 0, 'rouge', 0, 'strie')
    rp = vide('Rampe', 1.7, .38, 0)
    for o in [o for o in bpy.data.objects if o not in avant and o is not rp]: enfant(o, rp)
    box(.7, .55, .9, -1.6, .41, 0, 'coqueF', .06, 'cabine', seg=2); box(.74, .06, .94, -1.6, .96, 0, 'graphite', .02, 'toitC')
    box(.72, .05, .92, -1.6, .78, 0, 'rouge', .01, 'bandeC')
    box(.03, .14, .6, -1.24, .6, 0, 'feu', 0, 'visiere')
    cyl(.04, .5, -1.8, .96, .25, 'graphite', 8, 0, 'mat'); sphere(.04, -1.8, 1.47, .25, 'feu', 8, 6, 'feuB')
    for i in range(5):
        tore(.1, .04, -1.6 + i * .7, .25, .9, 'caout', 14, 6, 'pneu', 'z'); tore(.1, .04, -1.6 + i * .7, .25, -.9, 'caout', 14, 6, 'pneu', 'z')
    for (x, z) in ((-.8, -.4), (.2, .4), (-.3, 0)): box(.5, .4, .5, x, .41, z, 'rouge' if z else 'graphite', .04, 'caisse')
    cyl(.07, .4, -1.82, .99, -.25, 'noir', 12, .01, 'echappement', r2=.06); cyl(.075, .05, -1.82, 1.36, -.25, 'graphite', 12, .005, 'bagueE')
    vide('Fumee', -1.82, 1.43, -.25)

# ---------------------------------------------------------------- base de chasseurs (7 × 7, retour du 15/12) : deux aires à l'avant,
# un bloc bas à l'arrière (bouches d'obus et de charbon côté -x, portes face aux aires), tour de contrôle à radar, cuves et caisses sur le toit
def basechasseurs():
    B = socleC(6.86, 6.86)
    box(3.9, .02, 6.2, 1.25, B, 0, 'graphite', .01, 'tarmac')
    W, H = 1.6, 1.5
    corps(W, H, 6.0, -2.0, B, 0, 'orange', yb=.34)
    Y = B + H
    for z in (-1.65, 1.65):                                                     # portes du hangar, face aux aires
        box(.04, 1.0, 1.5, -1.19, B + .05, z, 'noir', 0, 'porteCh')
        for k in range(5): box(.05, .03, 1.5, -1.17, B + .2 + k * .19, z, 'graphite', 0, 'lamePorte')
        box(.08, .1, 1.7, -1.17, B + 1.08, z, 'orange', .01, 'linteauPorte')
        box(2.4, .012, .1, .2, B + .005, z, 'peinture', 0, 'ligneRoulage')
    for (x, z) in ((1.4, -1.65), (1.4, 1.65)):                                  # les aires : disque graphite, cercle lumineux, H peint
        cyl(1.22, .05, x, B, z, 'graphite', 40, .01, 'aireCh'); tore(1.08, .03, x, B + .055, z, 'lumBleu', 40, 4, 'cercleAireCh')
        for s_ in (-1, 1): box(.1, .012, .62, x + s_ * .22, B + .05, z, 'peinture', 0, 'marqueH')
        box(.44, .012, .1, x, B + .05, z, 'peinture', 0, 'marqueH')
        for a in range(4):
            ang = a * math.pi / 2 + math.pi / 4
            box(.1, .06, .1, x + math.cos(ang) * 1.3, B, z + math.sin(ang) * 1.3, 'feu', 0, 'feuAire')
    for k in range(7): box(.12, .03, .12, 3.15, B, -2.7 + k * .9, 'lumBleu', 0, 'balisage')
    # toit du bloc : cuve de carburant (côté charbon), râtelier d'obus (côté obus), tour de contrôle au milieu
    for dz in (1.75, 2.45): cyl(.28, .9, -2.0, Y + .3, dz, 'orange', 18, .02, 'cuveCh')
    box(1.2, .3, 1.5, -2.0, Y, 2.1, 'graphite', .02, 'berceauCuve')
    box(1.1, .35, 1.3, -2.0, Y, -2.05, 'graphite', .02, 'ratelier')
    for i in range(3):
        for j in range(2): cyl(.07, .32, -2.3 + j * .55, Y + .35, -2.5 + i * .42, 'laiton', 10, .005, 'obusR')
    cyl(.32, 1.2, -2.0, Y, 0, 'coque', 20, .02, 'tourCh'); cyl(.42, .38, -2.0, Y + 1.2, 0, 'vitre', 20, .01, 'vigieCh')
    cyl(.48, .08, -2.0, Y + 1.58, 0, 'graphite', 20, .01, 'toitVigieCh')
    par = vide('Parabole', -2.0, Y + 1.66, 0)
    for o in (cyl(.04, .3, -2.0, Y + 1.66, 0, 'graphite', 8, 0, 'matRadar'), box(.14, .5, .9, -2.0, Y + 1.9, 0, 'coqueF', .02, 'radar'),
              box(.08, .08, .3, -1.9, Y + 2.1, 0, 'graphite', 0, 'cornet'), sphere(.04, -2.0, Y + 2.2, .45, 'feu', 8, 6, 'feuRadar')): enfant(o, par)
    voyant(-1.25, Y + .06, -2.85)
    bouche(-3.5, -2, '-x', True, 3.5 - 2.8, ('laiton', 'bloc'))
    bouche(-3.5, 2, '-x', True, 3.5 - 2.8, ('charbon', 'roc'))

# ---------------------------------------------------------------- chasseur (unité volante) : fuselage effilé vers +x, verrière, ailes en flèche
# percées de deux soufflantes (Helice0 et 1, que le jeu fait tourner), dérives orange, patins
def plaque(pts, y0, y1, m, nom='plaque', bev=0):
    """polygone (x, z) du jeu, épaisseur de y0 à y1 (ailes, empennages à plat)"""
    from lib import _obj, _m
    bm = bmesh.new(); a = [bm.verts.new(G(x, y0, z)) for (x, z) in pts]; b = [bm.verts.new(G(x, y1, z)) for (x, z) in pts]
    n = len(pts); bm.faces.new(a); bm.faces.new(list(reversed(b)))
    for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = _obj(bm, nom, _m(m))
    if bev: bevel(o, bev)
    return o

def chasseur():
    # 16/12 : refait (« ailes en plaques ») : fuselage effilé, ailes en flèche, deux dérives, entrées d'air, soufflantes de
    # décollage vertical noyées dans les ailes (nœuds Helice0/1, que le jeu fait tourner), nez vers +x
    Y = .32
    cyl(.12, .5, -.5, Y, 0, 'coque', 20, .005, 'fuselageAr', 'x', r2=.13)
    cyl(.13, .42, 0, Y, 0, 'coque', 20, .005, 'fuselage', 'x', r2=.12)
    cyl(.12, .33, .42, Y, 0, 'coque', 20, .005, 'nez', 'x', r2=.035)
    cyl(.035, .1, .75, Y, 0, 'graphite', 20, 0, 'pointe', 'x', r2=.004)        # 17/12 : la pointe prolonge le nez
    sphere(.1, .28, Y + .09, 0, 'vitre', 20, 10, 'verriere', ech=(2.4, .85, .9))
    box(.5, .015, .05, -.2, Y + .13, 0, 'orange', 0, 'bandeDos')
    for s_ in (-1, 1):
        # aile en flèche : bord d'attaque oblique, saumon court, bord de fuite droit
        plaque([(.22, s_ * .1), (-.32, s_ * .86), (-.5, s_ * .86), (-.5, s_ * .1)], Y - .03, Y + .015, 'coque', 'aile', .006)
        plaque([(-.29, s_ * .78), (-.32, s_ * .86), (-.5, s_ * .86), (-.5, s_ * .78)], Y + .015, Y + .022, 'orange', 'saumon')
        cyl(.012, .34, -.45, Y - .01, s_ * .86, 'graphite', 8, 0, 'canonCh', 'x')
        # soufflante dans l'aile
        z = s_ * .42
        tore(.15, .022, -.3, Y + .002, z, 'coqueF', 28, 8, 'carene'); tore(.13, .006, -.3, Y + .02, z, 'lumBleu', 28, 4, 'feuCarene')
        cyl(.035, .05, -.3, Y - .03, z, 'graphite', 10, .004, 'moyeu')
        h = vide('Helice%d' % (s_ > 0), -.3, Y, z)
        for k in range(3):
            p = box(.24, .006, .045, 0, 0, 0, 'graphite', 0, 'pale'); p.parent = h; p.location = (0, 0, 0); p.rotation_euler[2] = k * math.pi / 3 + .2
        # entrée d'air sur le flanc
        box(.3, .12, .07, .02, Y - .01, s_ * .14, 'coqueF', .02, 'entree')
        box(.02, .09, .05, .17, Y - .01, s_ * .14, 'graphite', 0, 'bouchEntree')
        # dérive inclinée vers l'extérieur et empennage
        prisme([(-.6, Y + .08), (-.4, Y + .08), (-.53, Y + .38), (-.62, Y + .38)], s_ * .1 - .012, s_ * .1 + .012, 'coqueF', 'derive', .004)
        box(.08, .02, .03, -.59, Y + .37, s_ * .1, 'orange', 0, 'deriveOr')
        plaque([(-.46, s_ * .12), (-.6, s_ * .34), (-.68, s_ * .34), (-.66, s_ * .12)], Y - .01, Y + .01, 'coque', 'empennage')
        poutre((.15, Y - .1, s_ * .07), (.16, .02, s_ * .15), .025, .025, 'graphite', 'jambe'); poutre((-.35, Y - .1, s_ * .07), (-.36, .02, s_ * .15), .025, .025, 'graphite', 'jambe')
        box(.62, .025, .035, -.1, .012, s_ * .15, 'coqueF', .008, 'patin')
    cyl(.1, .1, -.6, Y, 0, 'graphite', 16, .01, 'tuyere', 'x', r2=.09); cyl(.07, .02, -.62, Y, 0, 'lumBleu', 16, 0, 'flamme', 'x')
    sphere(.02, -.1, Y - .13, 0, 'feu', 8, 6, 'feuVentral')


# ---------------------------------------------------------------- lot D5 (17/12) : l'énergie
def centralebois():
    """centrale à bois (5 × 5). 18/12 : refaite d'après la planche de Nano Banana : le bois entre à gauche dans une trémie
    qui nourrit la chaudière couchée ; porte de foyer rougeoyante et bûches devant ; la vapeur va à la turbine (carter
    rond) et à l'alternateur, un câble au transformateur posé au sol ; carneau vers la cheminée (échelle, bague sombre)"""
    B = socleC(4.86, 4.86); W, H, D = 3.0, 1.25, 3.0; X0 = .2
    corps(W, H, D, X0, B, 0, 'orange')
    Y = B + H; Zf = D / 2 + .015
    # chaudière couchée (arrière), trémie à bois au bout gauche, au-dessus de la bouche d'entrée
    cyl(.55, 1.7, -.5, Y + .1, -.35, 'coqueF', 24, .02, 'chaudiereB', 'x')
    for x in (-.45, .55): cyl(.57, .08, x, Y + .1, -.35, 'orange', 24, .005, 'cercleB', 'x')
    for x in (-.3, .85): box(.2, .14, .8, x, Y, -.35, 'graphite', .01, 'berceauB')
    box(.6, .5, .8, -.95, Y, -.35, 'graphite', .03, 'tremieB'); box(.5, .03, .7, -.95, Y + .5, -.35, 'noir', 0, 'bouchTremie')
    for k in range(3): cyl(.06, .44, -1.17, Y + .52, -.6 + k * .2, 'ecorce', 8, .005, 'rondinTremie', 'x')
    box(.12, .32, .5, -1.3, Y - .3, -.35, 'graphite', .02, 'goulotteB')
    # turbine (carter rond) au bout droit de la chaudière, alternateur devant, vapeur entre les deux
    cyl(.5, .2, 1.22, Y + .1, -.35, 'graphite', 28, .02, 'carterTurbine', 'x'); cyl(.52, .05, 1.42, Y + .1, -.35, 'orange', 28, 0, 'jointTurbine', 'x')
    cyl(.14, .12, 1.42, Y + .46, -.35, 'acierC', 16, .01, 'moyeuTurbine', 'x')
    cyl(.3, .85, -.85, Y + .32, .78, 'coque', 20, .02, 'alternateurB', 'x'); cyl(.32, .06, -.85, Y + .32, .78, 'acierC', 20, .005, 'flasqueAlt', 'x')
    cyl(.32, .06, -.06, Y + .32, .78, 'acierC', 20, .005, 'flasqueAlt', 'x'); box(.06, .3, .1, -.45, Y + .55, .78, 'orange', 0, 'repereAlt')
    for x in (-.75, -.2): box(.16, .12, .5, x, Y, .78, 'graphite', .01, 'socleAlt')
    conduite([(1.32, Y + .9, -.35), (1.32, Y + 1.05, -.35), (1.32, Y + 1.05, .2), (-.06, Y + 1.05, .2), (-.06, Y + .9, .62)], .06, 'acierC')
    # cheminée : carneau depuis la chaudière, bague sombre, échelle
    cyl(.4, .18, .95, Y, .7, 'graphite', 20, .02, 'baseChB'); cyl(.3, 2.6, .95, Y + .18, .7, 'coqueF', 20, .01, 'chemineeB', r2=.24)
    cyl(.25, .1, .95, Y + 2.0, .7, 'orange', 20, 0, 'cercleChB'); cyl(.258, .16, .95, Y + 2.5, .7, 'graphite', 20, .01, 'bagueChB', r2=.248)
    grilleCh(.95, Y + 2.78, .7, .24, 16); vide('Fumee', .95, Y + 2.9, .7)
    conduite([(.45, Y + .55, -.35), (.45, Y + .85, -.35), (.45, Y + .85, .5), (.7, Y + .85, .6)], .1, 'graphite', 'carneauB')
    echelle(1.25, .7, Y + .2, Y + 2.7, 'x', False, 'graphite')
    # câble : alternateur → armoire du toit → transformateur au sol (arrière droit), isolateurs
    box(.4, .45, .35, 1.35, Y, -1.15, 'coqueF', .03, 'armoireB'); box(.25, .05, .02, 1.35, Y + .35, -.97, 'cyan', 0, 'voyantArm')
    courbe([(-.85, Y + .62, .78), (.3, Y + .2, 1.0), (1.35, Y + .3, -.95)], .025, 'noir', 'cableAlt', 2, 10)
    tx, tz = 1.35, -2.0
    box(.6, .45, .38, tx, B, tz, 'coqueF', .03, 'cuveT'); box(.64, .05, .42, tx, B + .45, tz, 'graphite', .01, 'couvercleT')
    for k in range(4):
        for sx in (-1, 1): box(.03, .32, .1, tx + sx * .32, B + .06, tz - .15 + k * .1, 'graphite', 0, 'ailette')
    for k in range(3):
        x = tx - .18 + k * .18; cyl(.035, .18, x, B + .5, tz, 'graphite', 10, .005, 'isolateur')
        for j in range(2): cyl(.055, .02, x, B + .54 + j * .06, tz, 'grille', 10, 0, 'disqueIso')
    courbe([(1.35, Y + .2, -1.33), (1.35, B + .9, -1.75), (tx, B + .7, tz)], .025, 'noir', 'cableT', 2, 8)
    # façade : porte du foyer rougeoyante, bûches devant, porte, écran, cendrier
    box(1.1, .5, .05, X0, B + .5, Zf, 'graphite', .02, 'cadreFoyer'); box(.9, .3, .03, X0, B + .6, Zf + .03, 'braise', 0, 'fenteB')
    for k in range(5): box(.03, .3, .02, X0 - .36 + k * .18, B + .6, Zf + .05, 'graphite', 0, 'barreFoyer')
    for k in range(3):
        for j in range(4 - k): cyl(.1, 1.2, X0 - .6, B + .11 + k * .17, D / 2 + .5 - .21 * j - .105 * k, 'ecorce', 10, .005, 'rondin', 'x')
    xp = -.95
    _percer(xp, D / 2, 0, B - .01, B + .86, .46, noms=('bandeC', 'jupeC'))
    box(.42, .84, .05, xp, B, Zf, 'graphite', .02, 'cadrePorte'); box(.32, .76, .04, xp, B, Zf + .02, 'coqueF', .02, 'porteB')
    box(.12, .1, .02, xp, B + .55, Zf + .045, 'vitre', 0, 'hublotPorte'); box(.18, .05, .04, xp, B + .9, Zf + .02, 'chaud', 0, 'lampePorte')
    box(.36, .3, .04, 1.3, B + .55, Zf, 'graphite', .01, 'cadreEcran'); box(.3, .22, .02, 1.3, B + .59, Zf + .02, 'ecran', 0, 'ecranB')
    box(.34, .34, .3, 1.35, B, Zf + .32, 'graphite', .03, 'cendrier'); box(.36, .04, .32, 1.35, B + .34, Zf + .32, 'acierC', .01, 'couvCendrier')
    # côté droit : porte, grille ; râtelier de bûches au coin avant droit
    Xd = X0 + W / 2 + .015
    _percer(Xd, .55, 1, B - .01, B + .86, .46, noms=('bandeC', 'jupeC'))
    box(.05, .84, .42, Xd, B, .55, 'graphite', .02, 'cadrePorte'); box(.04, .76, .32, Xd + .02, B, .55, 'coqueF', .02, 'porteD')
    box(.04, .3, .6, Xd, B + .45, -.65, 'graphite', .01, 'cadreGrilleD')
    for k in range(4): box(.03, .035, .52, Xd + .025, B + .5 + k * .065, -.65, 'grille', 0, 'ouieD')
    for k in range(2):
        for j in range(3 - k): cyl(.08, .5, 2.0 - .25, B + .1 + k * .14, 1.95 - .17 * j - .085 * k, 'ecorce', 8, .005, 'rondinR', 'x')
    for z in (1.4, 2.05): box(.05, .4, .05, 2.0, B, z, 'graphite', 0, 'poteauR')
    # dos : grille et conduite
    Zd = -D / 2 - .02
    box(1.0, .4, .04, -.3, B + .45, Zd, 'graphite', .01, 'cadreGrilleA')
    for k in range(5): box(.92, .035, .03, -.3, B + .49 + k * .065, Zd - .025, 'grille', 0, 'ouieA')
    voyant(X0 + W / 2 - .15, Y + .06, D / 2 - .15)
    bouche(-2.5, 0, '-x', True, 2.5 - W / 2 + .2)
    # marquages et relief cuits
    yp = B + .006; e = 2.13
    for sx in (-1, 1):
        for sz in (-1, 1):
            hachures((sx * e, sz * e), (sx * (e - .7), sz * e), .14, yp); hachures((sx * e, sz * (e - .1)), (sx * e, sz * (e - .6)), .14, yp)
    dalles(4.2, 4.2, B)
    for k in range(11):
        t_ = X0 - 1.25 + k * .25
        if abs(t_ - xp) > .3 and abs(t_ - X0) > .6: rivet(t_, B + .98, D / 2, 'z')
        rivet(t_, B + .98, -D / 2, 'z')

def pompe():
    """pompe à eau (3 × 3), refaite le 17/12 : on suit l'eau. La colonne d'aspiration plonge dans la mer derrière (-x),
       remonte et entre dans le corps de pompe (volute bleue) ; le moteur vertical l'entraîne par-dessus ; le refoulement
       sort devant (+x), passe une vanne et finit sur une bride à la hauteur des conduites du jeu."""
    B = socleC(2.86, 2.86); YC = .46
    box(1.3, .14, 1.1, -.15, B, 0, 'graphite', .02, 'massif')
    Y0 = B + .14
    cyl(.5, .5, -.15, Y0, 0, 'bleu', 28, .03, 'volute')                                     # corps de pompe
    cyl(.52, .05, -.15, Y0 + .25, 0, 'graphite', 28, 0, 'jointV')
    cyl(.22, .12, -.15, Y0 + .5, 0, 'graphite', 20, .01, 'lanterne')                         # accouplement
    cyl(.32, .75, -.15, Y0 + .62, 0, 'coque', 24, .02, 'moteurP')                            # moteur vertical
    for k in range(8):
        a_ = k / 8 * 2 * math.pi; box(.05, .6, .05, -.15 + .33 * math.cos(a_), Y0 + .7, .33 * math.sin(a_), 'coqueF', 0, 'ailette')
    cyl(.34, .06, -.15, Y0 + 1.37, 0, 'bleu', 24, .01, 'capotP'); voyant(-.15, Y0 + 1.43, 0)
    # aspiration : de la volute vers l'arrière, coude, descente dans l'eau, crépine
    YA = Y0 + .3
    tuyau([(-.55, YA, 0), (-1.65, YA, 0), (-1.65, B - 1.3, 0)], .15, 'acierC', brides=True)
    cyl(.2, .06, -.62, YA, 0, 'bleu', 16, 0, 'brideA', 'x')
    cyl(.24, .3, -1.65, B - 1.6, 0, 'graphite', 16, .01, 'crepine')
    for y in (B - .05, B - .7): cyl(.19, .05, -1.65, y, 0, 'graphite', 14, 0, 'collier')
    box(.12, .4, .5, -1.5, B - .3, 0, 'graphite', 0, 'patteFix')
    # refoulement : de la volute vers l'avant, vanne à volant, bride au bord de l'emprise
    cyl(.13, 1.12, .3, YA, 0, 'acierC', 16, .01, 'refoulement', 'x')                     # tout droit, sans coude
    cyl(.18, .14, .62, YA, 0, 'graphite', 16, .01, 'vanne', 'x'); cyl(.025, .3, .69, YA + .13, 0, 'graphite', 8, 0, 'tige')
    tore(.15, .018, .69, YA + .44, 0, 'orange', 20, 6, 'volant')
    cyl(.2, .06, 1.4, YA, 0, 'bleu', 16, 0, 'brideR', 'x')
    # 18/12 : détails d'après la planche de Nano Banana : capot de ventilateur et boîte à bornes du moteur, câble jusqu'à
    # l'armoire de commande, brides et boulons, manomètre, supports du refoulement, crépine à barreaux, rambarde côté mer
    grilleCh(-.15, Y0 + 1.43, 0, .24, 16)
    box(.2, .26, .14, -.15, Y0 + .9, .38, 'coqueF', .02, 'boiteBornes'); box(.12, .06, .02, -.15, Y0 + 1.06, .455, 'cyan', 0, 'voyantBornes')
    for k in range(10):
        a_ = k / 10 * 2 * math.pi; sphere(.03, -.15 + .51 * math.cos(a_), Y0 + .28, .51 * math.sin(a_), 'graphite', 6, 4, 'boulonV')
    for x in (-1.1, .15, 1.0): cyl(.18, .05, x, YA, 0, 'bleu', 16, 0, 'brideT', 'x')
    for x in (1.0,): box(.1, YA - B - .1, .22, x + .12, B, 0, 'graphite', .01, 'supportR'); box(.3, .04, .3, 1.12, B, 0, 'graphite', .01, 'semelleR')
    cyl(.02, .2, .95, YA + .1, 0, 'graphite', 8, 0, 'tigeMano'); cyl(.09, .04, .95, YA + .36, -.02, 'coqueF', 16, .005, 'manometre', 'z')
    cyl(.07, .01, .95, YA + .36, .02, 'blanc', 16, 0, 'cadranMano', 'z')
    cx, cz = .6, .85
    box(.42, .62, .24, cx, B, cz, 'coqueF', .03, 'armoireP'); box(.26, .16, .02, cx, B + .38, cz + .125, 'ecran', 0, 'ecranP')
    for k in range(3): box(.05, .05, .02, cx - .1 + k * .1, B + .22, cz + .125, ('vert', 'orange', 'rouge')[k], 0, 'boutonP')
    box(.36, .04, .28, cx, B + .62, cz, 'graphite', .01, 'toitArmoire')
    courbe([(-.15, Y0 + .9, .45), (.1, B + .3, .7), (cx - .2, B + .3, cz)], .022, 'noir', 'cableP', 2, 10)
    for k in range(12):
        a_ = k / 12 * 2 * math.pi; box(.045, .2, .045, -1.65 + .235 * math.cos(a_), B - 1.55, .235 * math.sin(a_), 'noir', 0, 'fenteCrep')
    cyl(.25, .04, -1.65, B - 1.34, 0, 'acierC', 16, .005, 'cercleCrep')
    for z0, z1 in ((-1.25, -.35), (.35, 1.25)): garde_corps([(-1.22, z0), (-1.22, z1)], B, .4, 'graphite', .016)
    for z in (-1.25, -.35, .35, 1.25): box(.05, .4, .05, -1.22, B, z, 'graphite', 0, 'poteauGC')
    yp = B + .006; e = 1.17
    for sx in (-1, 1):
        for sz in (-1, 1):
            hachures((sx * e, sz * e), (sx * (e - .45), sz * e), .12, yp, pas=.16); hachures((sx * e, sz * (e - .08)), (sx * e, sz * (e - .4)), .12, yp, pas=.16)
    dalles(2.5, 2.5, B)

def vapeur():
    """centrale à charbon à vapeur (7 × 7). 18/12 : refaite d'après la planche de Nano Banana : chaufferie haute (charbon par
       la bouche de gauche, trémie garnie sur le toit, escalier et rambarde, fentes du foyer), carneau coudé vers la cheminée
       (échelle à crinoline, bague sombre), deux tuyaux de vapeur calorifugés vers la salle des turbines (fenêtres éclairées,
       rideau, armoires, transformateur à isolateurs), eau en bleu : arrivées en bord d'emprise → cuve de traitement →
       condenseur à ventilateurs (fumée blanche) → retour à la chaufferie ; chaque tuyau entre dans un mur à ses deux bouts."""
    B = socleC(6.86, 6.86)
    # chaufferie : x -2.9..-0.3, z -1.4..1.4
    corps(2.6, 3.0, 2.8, -1.6, B, 0, 'orange', yb=.4)
    YT = B + 3.0
    bouche(-3.5, 0, '-x', True, 3.5 - 2.9)
    for sz in (-1, 1):
        box(1.5, .26, .05, -1.6, B + .92, sz * 1.41, 'graphite', .01, 'cadreFente'); box(1.36, .16, .03, -1.6, B + .97, sz * 1.43, 'braise', 0, 'fenteV')
        for k in range(7): box(.025, .16, .02, -2.2 + k * .2, B + .97, sz * 1.45, 'graphite', 0, 'barreFente')
        box(.42, .32, .04, -2.2, B + 2.1, sz * 1.41, 'graphite', .01, 'cadreOuieV')
        for k in range(4): box(.36, .03, .03, -2.2, B + 2.14 + k * .07, sz * 1.43, 'grille', 0, 'ouieV')
    # trémie à charbon garnie sur le toit, rambarde, escalier côté -z
    box(1.3, .12, 1.3, -1.9, YT, 0, 'graphite', .02, 'socleTremie'); box(1.4, .55, 1.4, -1.9, YT + .12, 0, 'graphite', .04, 'tremie')
    for sz in (-1, 1): box(1.48, .06, .1, -1.9, YT + .67, sz * .69, 'orange', .01, 'tremieB')
    for sx in (-1, 1): box(.1, .06, 1.28, -1.9 + sx * .69, YT + .67, 0, 'orange', .01, 'tremieB')
    box(1.26, .02, 1.26, -1.9, YT + .67, 0, 'charbon', 0, 'fondCharbon')
    for (dx, dz, r) in ((0, 0, .4), (-.3, .25, .28), (.3, -.2, .3), (.25, .3, .24), (-.25, -.3, .26)):
        sphere(r, -1.9 + dx, YT + .69, dz, 'charbon', 10, 6, 'tasCharbon', (1, .45, 1))
    garde_corps([(-2.85, -1.35), (-.35, -1.35), (-.35, 1.35), (-2.85, 1.35)], YT, .35, 'graphite', .018)
    echelle(-.25, 1.0, B, YT + .1, 'x', True, 'graphite')
    # panneau de commande et porte en façade (+z)
    Zf = 1.415
    for k in range(3): box(.3, .2, .03, -2.45 + k * .4, B + .5, Zf, 'ecran', 0, 'ecranV')
    xp = -1.0
    _percer(xp, 1.4, 0, B - .01, B + .86, .46, noms=('bandeC', 'jupeC'))
    box(.42, .84, .05, xp, B, Zf, 'graphite', .02, 'cadrePorte'); box(.32, .76, .04, xp, B, Zf + .02, 'coqueF', .02, 'porteV')
    box(.18, .05, .04, xp, B + .9, Zf + .02, 'chaud', 0, 'lampePorte')
    # cheminée (arrière gauche) et carneau coudé depuis le flanc -z de la chaufferie
    CX, CZ = -1.6, -2.75
    conduite([(-1.6, B + 2.3, -1.4), (-1.6, B + 2.3, -1.95), (CX, B + 1.7, -2.35)], .26, 'graphite', 'carneauV')
    cyl(.5, .3, CX, B, CZ, 'graphite', 24, .02, 'baseChV'); cyl(.38, 5.6, CX, B + .3, CZ, 'coqueF', 24, .01, 'chemineeV', r2=.27)
    for f, m in ((.6, 'orange'), (.75, 'orange')): r = .38 - .11 * f; cyl(r + .012, .14, CX, B + .3 + 5.6 * f, CZ, m, 24, 0, 'cercleChV')
    cyl(.285, .3, CX, B + 5.5, CZ, 'graphite', 24, .01, 'bagueChV', r2=.272)
    grilleCh(CX, B + 5.9, CZ, .27, 20); vide('Fumee', CX, B + 6.0, CZ)
    echelle(CX - .42, CZ, B + .3, B + 5.6, 'x', True, 'graphite')
    # salle des turbines : x 0.5..3, z -2.5..-0.1
    corps(2.5, 1.7, 2.4, 1.75, B, -1.3, 'sarcelle')
    for k in range(4): box(.42, .3, .04, .85 + k * .6, B + .85, -2.51, 'lumBleu', 0, 'fenetreT')
    for k in range(2): box(.42, .3, .04, 3.01, B + .85, -2.0 + k * .55, 'lumBleu', 0, 'fenetreT', math.pi / 2)
    box(2.0, .06, .9, 1.75, B + 1.7, -1.3, 'vitre', .01, 'verriere')
    for x in (1.0, 2.5): box(.35, .18, .3, x, B + 1.7, -1.3, 'graphite', .02, 'ventToit')
    # rideau métallique et porte (côté +x), armoires
    _percer(3.0, -.55, 1, B - .01, B + 1.0, .7, noms=('bandeC', 'jupeC'))
    box(.05, .95, .66, 3.015, B, -.55, 'graphite', .02, 'cadreRideau')
    for k in range(8): box(.03, .1, .56, 3.04, B + .04 + k * .11, -.55, 'acierC', 0, 'lameRideau')
    for k in range(3): box(.26, .4, .14, .9 + k * .32, B, -2.65, 'coqueF', .02, 'armoireT')
    # transformateur à isolateurs derrière la salle, câbles depuis le mur
    tx, tz = 2.35, -2.9
    box(.6, .42, .34, tx, B, tz, 'coqueF', .03, 'cuveT'); box(.64, .05, .38, tx, B + .42, tz, 'graphite', .01, 'couvercleT')
    for k in range(3):
        x = tx - .18 + k * .18; cyl(.035, .18, x, B + .47, tz, 'graphite', 10, .005, 'isolateur')
        for j in range(2): cyl(.055, .02, x, B + .51 + j * .06, tz, 'grille', 10, 0, 'disqueIso')
        courbe([(x, B + .66, tz), (x - .1, B + .9, tz + .2), (x - .3, B + 1.2, -2.5)], .018, 'noir', 'cableT', 2, 8)
    # vapeur : deux gros tuyaux calorifugés, du mur +x de la chaufferie (x = -0.3) au mur -x de la salle (x = 0.5)
    for z in (-.55, -1.0):
        conduite([(-.3, B + 2.3, z), (.12, B + 2.3, z), (.12, B + 1.1, z), (.5, B + 1.1, z)], .14, 'galva', 'vapeurT')
        for y in (2.0, 1.5): cyl(.17, .06, .12, B + y, z, 'graphite', 16, .005, 'collierV')
    # condenseur à ventilateurs : x 0..3, z 0.8..3.0
    corps(3.0, 1.1, 2.2, 1.5, B, 1.9, 'bleu', yb=.25)
    for i, x in enumerate((.8, 2.2)):
        cyl(.62, .3, x, B + 1.1, 1.9, 'coqueF', 28, .02, 'virole'); cyl(.56, .02, x, B + 1.38, 1.9, 'noir', 28, 0, 'fondVent')
        grilleCh(x, B + 1.4, 1.9, .56, 24)
        h = vide('Helice%d' % i, x, B + 1.33, 1.9)
        for k in range(4):
            p = box(.5, .015, .1, 0, 0, 0, 'graphite', 0, 'pale'); p.parent = h; p.location = (0, 0, 0); p.rotation_euler[2] = k * math.pi / 2
        vide('FumeeV%d' % i, x, B + 1.6, 1.9)
    for k in range(3): box(.22, .36, .1, 1.7 + k * .3, B + .1, 3.03, 'coqueF', .02, 'armoireC')
    # eau de refroidissement : du condenseur (z 0.8) à la salle (z -0.1), deux tuyaux bas
    for x in (2.2, 2.7):
        cyl(.1, 1.2, x, B + .55, -.25, 'bleu', 14, .01, 'eauT', 'z')
        for z in (-.1, .8): cyl(.14, .05, x, B + .55, z, 'graphite', 14, 0, 'brideE', 'z')
    # eau : arrivées en bord d'emprise (là où se branchent les conduites du jeu) → cuve de traitement → condenseur → chaufferie
    for (x, z, a) in ((-.3, 3.2, 'z'), (3.2, 1.9, 'x')):
        if a == 'z': conduite([(-.3, B + .3, 3.35), (-.3, B + .3, 2.84)], .09, 'bleu', 'arrivee')
        else: conduite([(3.35, B + .3, 1.9), (3.0, B + .3, 1.9)], .09, 'bleu', 'arrivee')
        cyl(.16, .06, x if a == 'z' else 3.36, B + .3, 3.36 if a == 'z' else z, 'graphite', 16, 0, 'brideArr', a)
    cyl(.3, .9, -.3, B, 2.55, 'coqueF', 20, .02, 'cuveEau'); cyl(.31, .06, -.3, B + .6, 2.55, 'bleu', 20, 0, 'cercleCuve')
    cyl(.32, .05, -.3, B + .9, 2.55, 'graphite', 20, .01, 'couvCuve')
    conduite([(-.3, B + .7, 2.25), (-.3, B + .7, 1.95), (0, B + .7, 1.95)], .08, 'bleu', 'eauCond')
    conduite([(-.47, B + .35, 2.32), (-.47, B + .35, 1.4)], .08, 'bleu', 'eauRetour')
    voyant(-.45, B + 3.06, 1.25)
    # marquages et relief cuits
    yp = B + .006; e = 3.13
    for sx in (-1, 1):
        for sz in (-1, 1):
            hachures((sx * e, sz * e), (sx * (e - .8), sz * e), .14, yp); hachures((sx * e, sz * (e - .1)), (sx * e, sz * (e - .7)), .14, yp)
    dalles(6.2, 6.2, B)

def panneau():
    """panneau solaire (2 × 2) d'un champ : table inclinée vers le sud sur deux paires de pieds, cellules bleu sombre"""
    import math as m_
    t = m_.radians(26); L = 1.5; y0 = .5; z0 = -L / 2 * m_.cos(t); z1 = L / 2 * m_.cos(t); y1 = y0 + L * m_.sin(t)
    for x in (-.6, .6):
        cyl(.045, y0 + .02, x, 0, z0 + .12, 'graphite', 8, 0, 'piedS'); cyl(.045, y1 - .08, x, 0, z1 - .12, 'graphite', 8, 0, 'piedS')
        cyl(.1, .04, x, 0, z0 + .12, 'graphite', 8, 0, 'semelle'); cyl(.1, .04, x, 0, z1 - .12, 'graphite', 8, 0, 'semelle')
    poutre((0, y0, z0), (0, y1, z1), 1.74, .05, 'graphite', 'cadreS')
    n = (0, m_.cos(t), -m_.sin(t)); e = .032
    P = lambda z, y, d=e: (0, y + n[1] * d, z + n[2] * d)
    poutre(P(z0 + .04, y0 + .04 * m_.tan(t)), P(z1 - .04, y1 - .04 * m_.tan(t)), 1.62, .02, 'bleuF', 'cellules')
    for k in range(1, 4):
        X = -.81 + k * .405; a, b_ = P(z0 + .04, y0 + .04 * m_.tan(t), e + .012), P(z1 - .04, y1 - .04 * m_.tan(t), e + .012)
        poutre((X, a[1], a[2]), (X, b_[1], b_[2]), .018, .012, 'coque', 'joint')
    for f in (1 / 3, 2 / 3):
        z = z0 + (z1 - z0) * f; y = y0 + (y1 - y0) * f; a = P(z, y, e + .012); box(1.62, .012, .018, 0, a[1] - .006, a[2], 'coque', 0, 'joint')

# ---------------------------------------------------------------- ascenseur orbital (maquette 21, 18/12) : deux directions
def _quais_asc(R, B):
    """quatre quais de livraison au pied de l'ascenseur (où arrivent les tapis), feux verts"""
    for k in range(4):
        a = k * math.pi / 2; c, s_ = math.cos(a), math.sin(a)
        x, z = c * R, s_ * R
        box(2.2 if s_ else 1.6, .9, 1.6 if s_ else 2.2, x, B, z, 'coqueF', .06, 'quai')
        box(2.3 if s_ else 1.7, .1, 1.7 if s_ else 2.3, x, B + .9, z, 'sarcelle', .02, 'bandeQuai')
        box(1.0 if s_ else .04, .5, .04 if s_ else 1.0, x + c * (.8 + .02), B + .15, z + s_ * (.8 + .02), 'noir', 0, 'trappeQuai')
        for d in (-1, 1): sphere(.06, x + c * .82 + (d * .6 if s_ else 0), B + .75, z + s_ * .82 + (0 if s_ else d * .6), 'lumVerte', 8, 6, 'feuQuai')

def ascenseurA():
    """ascenseur orbital, direction A « treillis et ruban » : socle octogonal, tour en treillis à six jambes qui
    se resserrent, tête d'ancrage d'où part le ruban (le ruban et sa montée sont dessinés par le jeu)"""
    cyl(9.4, .3, 0, 0, 0, 'betonC', 8, .05, 'socleA', lisse=False)
    cyl(8.6, .06, 0, .3, 0, 'coqueF', 8, .02, 'plateauA', lisse=False)
    tore(8.75, .05, 0, .34, 0, 'lumBleu', 8, 4, 'liseréA')
    B = .36
    _quais_asc(7.4, B)
    R0, R1, H = 6.0, 1.7, 15.0; N = 6
    pt = lambda k, y: (math.cos(k * 2 * math.pi / N + math.pi / 6) * (R0 + (R1 - R0) * y / H), B + y, math.sin(k * 2 * math.pi / N + math.pi / 6) * (R0 + (R1 - R0) * y / H))
    for k in range(N):
        x, y, z = pt(k, 0)
        box(1.1, .5, 1.1, x, B, z, 'betonC', .05, 'semelleA', -(k * 2 * math.pi / N + math.pi / 6))
        poutre(pt(k, .4), pt(k, H), .38, .38, 'coque', 'jambeA')
        for l in range(6):
            y0, y1 = l * H / 6 + .4, (l + 1) * H / 6
            a, b = pt(k, y0), pt((k + 1) % N, y1); poutre(a, b, .1, .1, 'graphite', 'diagA')
            a, b = pt((k + 1) % N, y0), pt(k, y1); poutre(a, b, .1, .1, 'graphite', 'diagA')
            poutre(pt(k, y1), pt((k + 1) % N, y1), .16, .16, 'sarcelle' if l % 2 else 'coque', 'ceintureA')
    # plate-forme de service à mi-hauteur
    ym = H / 2; r = R0 + (R1 - R0) * ym / H
    cyl(r + .9, .12, 0, B + ym, 0, 'acierC', 6, .01, 'passerelleA', lisse=False)
    _creuser_cyl(r - .2, B + ym - .1, B + ym + .3, ('passerelleA',), 0, 0)
    # tête d'ancrage
    cyl(2.4, .5, 0, B + H, 0, 'graphite', 12, .04, 'teteA', lisse=False)
    cyl(1.9, 1.4, 0, B + H + .5, 0, 'coque', 12, .06, 'treuilA', lisse=False)
    tore(1.95, .08, 0, B + H + 1.2, 0, 'lumBleu', 24, 6, 'anneauTete')
    cyl(.9, .6, 0, B + H + 1.9, 0, 'sarcelle', 12, .04, 'sortieA', lisse=False)
    cyl(.35, .5, 0, B + H + 2.5, 0, 'lampe', 12, 0, 'guideRuban')
    for k in range(N):
        x, y, z = pt(k, H); sphere(.14, x, y + .3, z, 'feu', 8, 6, 'baliseA')
    # cabine de contrôle au pied
    box(2.4, 1.6, 1.6, 0, B, 0, 'coque', .1, 'cabineA'); box(2.42, .4, 1.62, 0, B + 1.0, 0, 'ecran', .02, 'vitreA')
    box(2.5, .12, 1.7, 0, B + 1.6, 0, 'graphite', .02, 'toitCabine')

def ascenseurB():
    """ascenseur orbital, direction B « colonne d'ancrage » : socle rond à gradins, colonne de béton fuselée
    cerclée de six anneaux (un par phase, le jeu les allume), contreforts, chapiteau d'où part le câble"""
    cyl(9.2, .3, 0, 0, 0, 'betonC', 48, .05, 'socleB')
    cyl(8.2, .3, 0, .3, 0, 'betonC', 48, .05, 'gradinB')
    cyl(7.6, .04, 0, .6, 0, 'coqueF', 48, .01, 'plateauB')
    tore(7.7, .05, 0, .63, 0, 'lumBleu', 48, 4, 'liseréB')
    B = .64
    _quais_asc(6.6, B)
    R0, R1, H = 3.4, 1.9, 16.0
    cyl(R0, H, 0, B, 0, 'betonC', 32, .04, 'colonneB', r2=R1)
    rr = lambda y: R0 + (R1 - R0) * y / H
    for k in range(6):
        y = 1.6 + k * (H - 2.6) / 5; r = rr(y)
        cyl(r + .2, .55, 0, B + y - .27, 0, 'graphite', 32, .03, 'anneauB', r2=rr(y + .55) + .2)
        tore(r + .22, .07, 0, B + y, 0, 'lumBleu', 48, 6, 'feuAnneau')
    for k in range(6):
        a = k * math.pi / 3 + math.pi / 6; c, s_ = math.cos(a), math.sin(a)
        poutre((c * (R0 + 2.4), B, s_ * (R0 + 2.4)), (c * (rr(5) - .05), B + 5, s_ * (rr(5) - .05)), .7, .5, 'coque', 'contrefort')
        box(1.0, .3, 1.0, c * (R0 + 2.4), B, s_ * (R0 + 2.4), 'graphite', .04, 'piedContrefort', -a)
    # porte et escalier
    box(1.6, 2.2, .3, 0, B, R0 - .05, 'graphite', .05, 'porteB'); box(1.3, 1.9, .32, 0, B, R0 - .05, 'ecran', .02, 'vitrePorte')
    # chapiteau
    cyl(R1 + .6, .6, 0, B + H, 0, 'graphite', 32, .05, 'chapiteau')
    cyl(R1 + .2, 1.0, 0, B + H + .6, 0, 'coque', 32, .06, 'treuilB', r2=1.1)
    tore(R1 + .25, .1, 0, B + H + .9, 0, 'lumBleu', 48, 6, 'anneauChap')
    cyl(.45, .6, 0, B + H + 1.6, 0, 'lampe', 16, 0, 'guideCable')
    for k in range(8):
        a = k * math.pi / 4; sphere(.13, math.cos(a) * (R1 + .55), B + H + .65, math.sin(a) * (R1 + .55), 'feu', 8, 6, 'baliseB')

def ascenseur():
    """ascenseur orbital, station d'ancrage (18/12, d'après l'image de Nano Banana) : dalle carrée de béton, bâtiment
    rond à deux étages, quatre quais de livraison (un par face, les tapis y entrent), quatre contreforts en biais,
    noyau sombre d'où part le câble (le câble est dessiné par le jeu), halo à six segments de lumière (un par phase,
    allumés par le jeu) porté par quatre piliers"""
    W = 22.0
    box(W, .3, W, 0, 0, 0, 'betonC', .06, 'dalle', seg=2)
    dalles(W - .4, W - .4, .3, 2.2, .02)
    for sx in (-1, 1):
        for sz in (-1, 1):
            c = (sx * 9.6, sz * 9.6)
            hachures((c[0], c[1]), (c[0] - sx * 2.2, c[1]), .25, .3); hachures((c[0], c[1]), (c[0], c[1] - sz * 2.2), .25, .3)
    B = .3
    # étage 1 : tambour blanc, bandeau sarcelle et fenêtres
    R1, H1 = 6.4, 2.3
    cyl(R1 + .15, .25, 0, B, 0, 'graphite', 48, .04, 'jupeT')
    cyl(R1, H1, 0, B, 0, 'coque', 48, .1, 'tambour')
    tore(R1 + .02, .08, 0, B + 1.25, 0, 'sarcelle', 48, 6, 'bandeT')
    for k in range(16):
        a = (k + .5) * math.pi / 8
        if abs(math.sin(2 * a)) < .3: continue
        box(.9, .35, .06, math.cos(a) * (R1 + .01), B + 1.55, math.sin(a) * (R1 + .01), 'ecran', .01, 'fenetreT', -a + math.pi / 2)
    cyl(R1 + .1, .14, 0, B + H1, 0, 'graphite', 48, .02, 'corniche')
    _creuser_cyl(R1 - .35, B + H1 - .1, B + H1 + .3, ('corniche',), 0, 0)
    cyl(R1 - .3, .1, 0, B + H1, 0, 'coqueF', 48, .01, 'toitT')
    # étage 2 : tambour plus étroit, fenêtres turquoise
    R2, H2 = 4.5, 1.3
    Y2 = B + H1 + .14
    cyl(R2, H2, 0, Y2, 0, 'coqueF', 40, .08, 'tambour2')
    for k in range(12):
        a = k * math.pi / 6 + math.pi / 12
        box(1.1, .42, .06, math.cos(a) * (R2 + .01), Y2 + .55, math.sin(a) * (R2 + .01), 'lumBleu', .01, 'fenetre2', -a + math.pi / 2)
    cyl(R2 + .08, .12, 0, Y2 + H2, 0, 'graphite', 40, .02, 'corniche2')
    _creuser_cyl(R2 - .3, Y2 + H2 - .1, Y2 + H2 + .3, ('corniche2',), 0, 0)
    cyl(R2 - .25, .08, 0, Y2 + H2, 0, 'coqueF', 40, .01, 'toit2')
    # garde-corps sur le toit du premier étage
    pts = [(math.cos(k * math.pi / 20) * (R1 - .25), math.sin(k * math.pi / 20) * (R1 - .25)) for k in range(41)]
    garde_corps(pts, B + H1 + .14, .45, 'graphite', .02)
    # noyau : anneau sombre à rayons, moyeu et guide du câble
    Y3 = Y2 + H2 + .12
    cyl(3.3, .25, 0, Y3, 0, 'graphite', 40, .03, 'anneauNoyau')
    for k in range(8):
        a = k * math.pi / 4; box(.25, .12, 2.0, math.cos(a) * 2.2, Y3 + .25, math.sin(a) * 2.2, 'coque', .02, 'rayon', -a + math.pi / 2)
    cyl(1.6, .9, 0, Y3, 0, 'coque', 32, .06, 'moyeu')
    tore(1.62, .06, 0, Y3 + .6, 0, 'lumBleu', 32, 6, 'feuMoyeu')
    cyl(.75, .5, 0, Y3 + .9, 0, 'graphite', 24, .04, 'guideCable')
    cyl(.5, .2, 0, Y3 + 1.4, 0, 'noir', 24, 0, 'sortieCable')
    # quatre quais de livraison
    for k in range(4):
        a = k * math.pi / 2; c, s_ = round(math.cos(a)), round(math.sin(a))
        P = lambda u, v: (c * u - s_ * v, s_ * u + c * v)
        x, z = P(R1 + .9, 0)
        box(3.0 if s_ else 3.6, 2.7, 3.6 if s_ else 3.0, x, B, z, 'coque', .14, 'quai')
        box(3.1 if s_ else 3.7, .22, 3.7 if s_ else 3.1, x, B + 2.7, z, 'graphite', .04, 'toitQuai')
        box(2.6 if s_ else 3.2, .06, 3.2 if s_ else 2.6, x, B + 2.92, z, 'coqueF', .02, 'dessusQuai')
        xo, zo = P(R1 + 2.72, 0)
        box(2.2 if s_ else .1, 1.9, .1 if s_ else 2.2, xo, B + .05, zo, 'graphite', .04, 'cadreQuai')
        box(1.8 if s_ else .12, 1.6, .12 if s_ else 1.8, xo + c * .01, B + .1, zo + s_ * .01, 'noir', 0, 'porteQuai')
        for v in (-1.3, 1.3):
            xv, zv = P(R1 + 2.72, v); box(.3 if s_ else .14, .7, .14 if s_ else .3, xv + c * .02, B + 1.9, zv + s_ * .02, 'ecran', .01, 'ecranQuai')
        a1, a2 = P(R1 + 2.9, -1.4), P(R1 + 2.9, 1.4); hachures(a1, a2, .3, B)
        # tapis d'arrivée jusqu'au bord de la dalle
        xm, zm = P((R1 + 2.8 + W / 2) / 2, 0); L = W / 2 - R1 - 2.8
        box(1.0 if s_ else L, .22, L if s_ else 1.0, xm, B, zm, 'graphite', .02, 'tapisQuai')
        box(.8 if s_ else L, .05, L if s_ else .8, xm, B + .22, zm, 'caout', 0, 'bandeTapis')
    # quatre contreforts en biais entre les quais
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4; c, s_ = math.cos(a), math.sin(a)
        poutre((c * (R1 + 2.6), B, s_ * (R1 + 2.6)), (c * (R1 - .2), B + H1 - .1, s_ * (R1 - .2)), 1.5, .8, 'coque', 'contrefort')
        poutre((c * (R1 + 2.5), B + .45, s_ * (R1 + 2.5)), (c * (R1 - .1), B + H1 + .3, s_ * (R1 - .1)), .7, .3, 'graphite', 'arete')
        box(1.8, .3, 1.8, c * (R1 + 2.6), B, s_ * (R1 + 2.6), 'graphite', .04, 'pied', -a)
        for d in (-1, 1): sphere(.08, c * (R1 + 2.6) - s_ * d * .7, B + .4, s_ * (R1 + 2.6) + c * d * .7, 'feu', 8, 6, 'feuPied')
    # piliers et halo
    YH, RH = 7.2, 6.0
    for k in range(4):
        a = k * math.pi / 2; c, s_ = round(math.cos(a)), round(math.sin(a))
        box(.8 if s_ else .7, YH - (B + H1 + .14), .7 if s_ else .8, c * RH, B + H1 + .14, s_ * RH, 'graphite', .06, 'pilier')
        box(1.0 if s_ else .9, .5, .9 if s_ else 1.0, c * RH, B + H1 + .14, s_ * RH, 'coque', .05, 'piedPilier')
        box(1.3 if s_ else 1.3, 1.3, 1.3, c * RH, YH - .2, s_ * RH, 'coque', .1, 'noeudHalo')
    cyl(RH + .4, .9, 0, YH, 0, 'coque', 64, .08, 'halo', lisse=False)
    _creuser_cyl(RH - .4, YH - .1, YH + 1.0, ('halo',), 0, 0)
    cyl(RH + .42, .14, 0, YH + .38, 0, 'graphite', 64, 0, 'fenteHalo', lisse=False)
    _creuser_cyl(RH + .3, YH + .3, YH + .6, ('fenteHalo',), 0, 0)
    # échelle le long du noyau vers le guide
    echelle(0, -1.62, Y3, Y3 + 1.3, '-z', False, 'graphite')

MODELES = {
    'foreuse': (c_foreuse, dict(taille=2048, relief=True)),
    'forestiere': (forestiere, dict(taille=2048, relief=True)),
    'fonderie': (c_fonderie, dict(taille=2048, relief=True)),
    'fonderie2': (c_fonderie2, dict(taille=2048, relief=True)),
    'cimenterie': (cimenterie, dict(taille=2048, relief=True)),
    'assembleuse1': (c_assembleuse, dict(taille=2048, relief=True)),
    'assembleuse': (c_assembleuse2, dict(taille=2048, relief=True)),
    'eolienne': (eolienne, dict(taille=2048, relief=True)),
    'centrale': (centrale, dict(taille=1024)),
    'poteau': (poteau, dict(taille=512, relief=True)),
    'pylone': (pylone, dict(taille=512, relief=True)),
    'hangar': (hangar, dict(taille=2048, relief=True)), 'hangar2': (hangar2, dict(taille=1536)), 'tourlog': (tourlog, dict(taille=1024)),
    'centralebois': (centralebois, dict(taille=2048, relief=True)), 'pompe': (pompe, dict(taille=1024, relief=True)), 'vapeur': (vapeur, dict(taille=2048, relief=True)), 'panneau': (panneau, dict(taille=512)),
    'stockage': (stockage, dict(taille=1024)),
    'canon': (canon, dict(taille=1024)),
    'site': (site, dict(taille=2048, distance=1.6)),
    'rampe': (rampe, dict(taille=1024)),
    'tapis': (tapis, dict(taille=512)), 'tapis-virage': (tapis_virage, dict(taille=512)),
    'fusionneur': (fusionneur, dict(taille=512)),
    'separateur': (separateur, dict(taille=512)),
    'passage-debut': (passage_debut, dict(taille=512)), 'passage-milieu': (passage_milieu, dict(taille=512)), 'passage-fin': (passage_fin, dict(taille=512)),
    'passage': (passage, dict(taille=512)),
    'ascenseur': (ascenseur, dict(taille=2048, distance=3, relief=True)), 'ascenseurA': (ascenseurA, dict(taille=2048, distance=3)), 'ascenseurB': (ascenseurB, dict(taille=2048, distance=3)),
    'drone': (drone, dict(taille=512, distance=.3)), 'cargo': (cargo, dict(taille=1024, distance=.3, relief=True)), 'chasseur': (chasseur, dict(taille=512, distance=.3)), 'basechasseurs': (basechasseurs, dict(taille=1024)), 'saboteur': (saboteur, dict(taille=512, distance=.3)), 'barge': (barge, dict(taille=512)),
}
