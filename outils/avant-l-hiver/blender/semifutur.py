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
    box(w + .04, .2, d + .04, x, y, z, 'graphite', .04, 'jupeC')
    box(w + .03, .1, d + .03, x, y + h - (yb or .32), z, accent, .02, 'bandeC')

def bouche(x, z, face, entree, mur, charge=None, fond=True):
    """trappe intégrée : le tapis va du bord de l'empreinte (x, z) jusqu'à la coque, à mur de distance ;
       dans la coque, une bouche sombre sous un auvent, liseré vert (entrée) ou orange (sortie) ;
       charge : (matière, forme) de la ressource posée sur le tapis"""
    trappe(x, z, face, entree, prof=mur, cadre=False)
    ux, uz = {'+x': (1, 0), '-x': (-1, 0), '+z': (0, 1), '-z': (0, -1)}[face]; vx, vz = -uz, ux
    P = lambda d, v: (x - ux * d + vx * v, z - uz * d + vz * v)
    def bx(lu, h, lv, d, v, y, m, n, bev=.01):
        X, Z = P(d, v)
        return box(lu, h, lv, X, y, Z, m, bev, n) if ux else box(lv, h, lu, X, y, Z, m, bev, n)
    lum = 'lumVerte' if entree else 'chaud'
    if fond: bx(.05, .66, .94, mur - .02, 0, BH - .16, 'noir', 'fondBouche', 0)            # l'ouverture
    for v in (-.53, .53): bx(.12, BH + .5 - .2, .12, mur - .04, v, .2, 'graphite', 'montantB')
    bx(.14, .14, 1.18, mur - .05, 0, BH + .5, 'graphite', 'linteauB')
    bx(.36, .05, 1.26, mur - .18, 0, BH + .64, 'graphite', 'auventB')
    bx(.02, .04, .9, mur - .125, 0, BH + .55, lum, 'lisereB', 0)
    for v in (-.53, .53): bx(.02, .3, .03, mur - .105, v, BH + .1, lum, 'feuB', 0)
    if charge:
        m, f = charge
        for k, d in enumerate((.3, mur - .35)):
            if d < .2: continue
            X, Z = P(d, (-.12, .14)[k])
            if f == 'roc': roc(.12, X, BH - .01, Z, m, seed=k + 3, sub=1, nom='chargeB')
            elif f == 'rondin':
                if ux: cyl(.07, .3, X - .15, BH + .06, Z, m, 12, .005, 'chargeB', 'x')
                else: cyl(.07, .3, X, BH + .06, Z - .15, m, 12, .005, 'chargeB', 'z')
            else: box(.26 if ux else .14, .09, .14 if ux else .26, X, BH - .01, Z, m, .015, 'chargeB')

def voyant(x, y, z): sphere(.06, x, y, z, 'cyan', 10, 6, 'voyantC')

def ouies(x, y, z, n, axe='x', l=.7, m='grille'):
    """grille d'aération : lames parallèles"""
    for k in range(n):
        o = (k - (n - 1) / 2) * .11
        box(l, .04, .06, x, y + o, z, m, .005, 'ouie') if axe == 'x' else box(.06, .04, l, x, y + o, z, m, .005, 'ouie')

# ---------------------------------------------------------------- fonderie I (5 × 5) : un four fermé, trapu
def c_fonderie():
    B = socleC(4.86, 4.86); W, H = 2.6, 1.5
    corps(W, H, W, 0, B, 0, 'orange')
    for s in (-1, 1): box(1.5, .12, .05, 0, B + .78, s * W / 2, 'braise', 0, 'fenteF')   # fente rougeoyante : ça chauffe dedans
    box(W - .5, .03, W - .5, 0, B + H, 0, 'graphite', .01, 'toitF')
    for k in range(4): box(.9, .05, .07, .5, B + H + .03, -.85 + k * .17, 'grille', .005, 'ouieT')
    # cheminée courte à anneau de chaleur
    cyl(.42, .18, -.45, B + H + .03, .45, 'graphite', 24, .02, 'colC')
    cyl(.32, .85, -.45, B + H + .21, .45, 'coqueF', 24, .02, 'futC')
    cyl(.335, .08, -.45, B + H + .72, .45, 'braise', 24, 0, 'anneauC')
    cyl(.37, .07, -.45, B + H + 1.06, .45, 'graphite', 24, .01, 'capC')
    voyant(W / 2 - .15, B + H + .06, W / 2 - .15)
    bouche(-2.5, 0, '-x', True, 2.5 - W / 2, ('minFer', 'roc'))
    bouche(2.5, 0, '+x', False, 2.5 - W / 2, ('acierC', 'lingot'))

# ---------------------------------------------------------------- fonderie II (5 × 5) : tour octogonale haute
def c_fonderie2():
    B = socleC(4.86, 4.86); W, H = 3.2, 1.35
    corps(W, H, W, 0, B, 0, 'orange', yb=.2)
    Y = B + H; R, HT = 1.2, 2.2
    cyl(R + .1, .14, 0, Y, 0, 'graphite', 8, .02, 'baseTour')
    t = cyl(R, HT, 0, Y + .14, 0, 'coque', 8, .03, 'tour', lisse=False)
    for k in range(8):                                    # nervures aux arêtes, fentes rougeoyantes une face sur deux
        a = k * math.pi / 4
        box(.1, HT, .1, math.cos(a) * R, Y + .14, math.sin(a) * R, 'graphite', .01, 'nervure', -a)
        if k % 2 == 0:
            b = a + math.pi / 8; r = R * math.cos(math.pi / 8)
            box(.06, 1.3, .16, math.cos(b) * r, Y + .5, math.sin(b) * r, 'braise', 0, 'fenteT', -b)
    cyl(R + .02, .14, 0, Y + .14 + HT - .45, 0, 'orange', 8, .01, 'cercleT', lisse=False)
    Y2 = Y + .14 + HT
    cyl(R + .12, .22, 0, Y2, 0, 'graphite', 8, .02, 'couronneT')
    cyl(.95, .5, 0, Y2 + .22, 0, 'coqueF', 24, .02, 'domeT', r2=.55)
    for s in (-1, 1):
        cyl(.18, 1.1, s * .32, Y2 + .3, 0, 'graphite', 16, .01, 'chemT')
        cyl(.19, .07, s * .32, Y2 + 1.25, 0, 'braise', 16, 0, 'anneauT')
    # échangeur de chaleur et tuyau
    box(.45, .8, .45, -1.22, Y, -1.22, 'coqueF', .05, 'echangeur', seg=2)
    ouies(-1.22, Y + .4, -1.45, 4, 'x', .34)
    tuyau([(-1.22, Y + .75, -1.22), (-1.22, Y + 1.4, -1.22), (-.8, Y + 1.4, -.8)], .08, 'acierC', brides=False)
    voyant(W / 2 - .15, Y + .06, W / 2 - .15); voyant(-W / 2 + .15, Y + .06, W / 2 - .15)
    bouche(-2.5, 0, '-x', True, 2.5 - W / 2, ('minFer', 'roc'))
    bouche(2.5, 0, '+x', False, 2.5 - W / 2, ('acierC', 'lingot'))

# ---------------------------------------------------------------- assembleuse I (6 × 5) : boîte vitrée, presse qui va et vient
def c_assembleuse():
    B = socleC(5.86, 4.86); W, H, D = 3.6, 1.3, 2.8
    corps(W, H, D, 0, B, 0, 'bleuV')
    Y = B + H
    box(2.5, .08, 1.9, 0, Y, 0, 'graphite', .02, 'cadreVerriere')
    box(2.3, .04, 1.7, 0, Y + .08, 0, 'lumBleu', 0, 'verriere')          # lumière de l'atelier, vue d'en haut
    for (x, z) in ((-1.45, -1.15), (1.45, -1.15), (1.45, 1.15), (-1.45, 1.15)): box(.14, 1.0, .14, x, Y, z, 'graphite', .02, 'poteauP')
    for z in (-1.15, 1.15): poutre((-1.52, Y + 1.0, z), (1.52, Y + 1.0, z), .14, .14, 'bleuV', 'railP')
    poutre((0, Y + 1.02, -1.2), (0, Y + 1.02, 1.2), .2, .16, 'graphite', 'pontP')
    cyl(.11, .2, 0, Y + .76, 0, 'graphite', 14, .01, 'fourreauP')     # fourreau fixe sous le pont : la tige y coulisse
    c = vide('Coulisse', 0, Y + .9, 0)
    for p in (box(.5, .28, .5, 0, Y + .45, 0, 'coque', .04, 'teteP', seg=2), cyl(.07, .36, 0, Y + .73, 0, 'acierC', 12, .01, 'tigeP'),
              box(.42, .03, .42, 0, Y + .43, 0, 'lumBleu', 0, 'semelleP')):
        enfant(p, c)
    for k in range(3): box(.34, .22, .04, -.9 + k * .45, B + .55, D / 2, 'ecran', 0, 'ecranA')
    ouies(1.2, B + .7, -D / 2, 4, 'x', .9)
    voyant(W / 2 - .15, Y + .06, D / 2 - .15)
    bouche(-3, 0, '-x', True, 3 - W / 2, ('acierC', 'lingot'))
    bouche(3, 0, '+x', False, 3 - W / 2, ('caisseB', 'caisse'))

# ---------------------------------------------------------------- assembleuse II (6 × 6) : socle, tambour et tête qui tourne
def c_assembleuse2():
    B = socleC(5.86, 5.86); W, H, D = 4.0, 1.4, 4.4
    corps(W, H, D, 0, B, 0, 'bleuV', yb=.22)
    Y = B + H
    cyl(1.6, .12, 0, Y, 0, 'graphite', 32, .02, 'baseTambour')
    cyl(1.45, 1.1, 0, Y + .12, 0, 'coqueF', 32, .02, 'tambour')
    cyl(1.47, .08, 0, Y + .62, 0, 'lumBleu', 32, 0, 'joint')
    cyl(1.55, .15, 0, Y + 1.22, 0, 'graphite', 32, .02, 'chapeauT')
    t = vide('Tete', 0, Y + 1.37, 0)
    ps = [cyl(.55, .35, 0, Y + 1.37, 0, 'coque', 24, .03, 'moyeu'), cyl(.3, .12, 0, Y + 1.72, 0, 'bleuV', 20, .01, 'capT')]
    for k in range(3):
        a = k * 2 * math.pi / 3
        ps.append(poutre((math.cos(a) * .5, Y + 1.62, math.sin(a) * .5), (math.cos(a) * 1.25, Y + 1.62, math.sin(a) * 1.25), .18, .14, 'graphite', 'brasT'))
        ps.append(box(.26, .25, .26, math.cos(a) * 1.25, Y + 1.42, math.sin(a) * 1.25, 'bleuV', .03, 'outilT', -a))
        ps.append(sphere(.05, math.cos(a) * 1.25, Y + 1.74, math.sin(a) * 1.25, 'cyan', 8, 6, 'feuT'))
    for p in ps: enfant(p, t)
    # deux colonnes techniques aux coins arrière, reliées au tambour
    for s in (-1, 1):
        x, z = -1.6, s * 1.8
        cyl(.24, 1.6, x, Y, z, 'coque', 20, .02, 'colonne'); cyl(.25, .06, x, Y + 1.0, z, 'lumBleu', 20, 0, 'bagueCol')
        cyl(.27, .1, x, Y + 1.6, z, 'graphite', 20, .01, 'capCol')
        tuyau([(x + .2, Y + .95, z * .9), (-.9, Y + .95, z * .6)], .07, 'acierC', brides=False)
    for k in range(3): box(.34, .22, .04, .4 + k * .45, B + .55, D / 2, 'ecran', 0, 'ecranA')
    ouies(.9, B + .7, -D / 2, 4, 'x', 1.2)
    voyant(W / 2 - .15, Y + .06, D / 2 - .15)
    bouche(-3, -1.5, '-x', True, 3 - W / 2, ('acierC', 'lingot')); bouche(-3, 1.5, '-x', True, 3 - W / 2, ('cuivre', 'lingot'))
    bouche(3, .5, '+x', False, 3 - W / 2, ('caisseB', 'caisse'))

# ---------------------------------------------------------------- foreuse I (4 × 4) : boîtier posé sur le gisement, tête qui tourne
def c_foreuse():
    B = socleC(3.86, 3.86); W, H = 2.4, 1.1
    corps(W, H, W, 0, B, 0, 'jaune')
    Y = B + H
    cyl(.8, .2, -.15, Y, -.1, 'graphite', 24, .02, 'bagueF')
    f = vide('Foret', -.15, Y + .2, -.1)
    ps = [cyl(.62, .45, -.15, Y + .2, -.1, 'coqueF', 8, .03, 'couronneF', lisse=False), cyl(.35, .2, -.15, Y + .65, -.1, 'graphite', 16, .02, 'capF')]
    for k in range(4):
        a = k * math.pi / 2
        ps.append(box(.34, .4, .08, -.15 + math.cos(a) * .62, Y + .22, -.1 + math.sin(a) * .62, 'jaune', .01, 'aileF', -a))
    for p in ps: enfant(p, f)
    # fenêtre sur le minerai remonté
    box(.8, .3, .05, -.2, B + .45, W / 2, 'graphite', .01, 'cadreM'); box(.7, .22, .04, -.2, B + .49, W / 2 + .01, 'minFer', 0, 'mineraiM')
    voyant(W / 2 - .15, Y + .06, -W / 2 + .15)
    bouche(2, .5, '+x', False, 2 - W / 2, ('minFer', 'roc'))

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

# ---------------------------------------------------------------- forestière (4 × 4) : scie fermée, grappin, pile de grumes
def forestiere():
    B = socleC(3.86, 3.86); W, H, D = 2.4, 1.0, 2.6
    corps(W, H, D, 0, B, 0, 'jaune')
    Y = B + H
    for z in (-.36, -.04): box(1.2, .2, .1, .1, Y, z, 'graphite', .02, 'jouePlateau')    # fente de la scie
    L = vide('Lame', .1, Y + .05, -.2)
    for p in (cyl(.42, .03, .1, Y + .05, -.215, 'lame', 32, 0, 'disque', 'z'), cyl(.09, .07, .1, Y + .05, -.235, 'graphite', 14, .005, 'moyeuL', 'z')): enfant(p, L)
    # grappin sur colonne, qui tient une grume
    cyl(.24, .12, -.6, Y, .7, 'graphite', 18, .02, 'semelleG'); cyl(.16, .75, -.6, Y + .12, .7, 'coqueF', 18, .02, 'colonneG')
    g = vide('Grue', -.6, Y + .87, .7)
    ps = [cyl(.2, .16, -.6, Y + .87, .7, 'graphite', 16, .02, 'pivotG'), poutre((-.6, Y + 1.0, .7), (.45, Y + 1.12, .7), .14, .16, 'jaune', 'brasG', .02),
          cyl(.02, .25, .45, Y + .87, .7, 'acierC', 6, 0, 'cableG'), box(.16, .1, .5, .45, Y + .77, .7, 'graphite', .01, 'pinceG'),
          cyl(.1, .8, .45, Y + .67, .3, 'bois', 14, .01, 'grume', 'z')]
    for p in ps: enfant(p, g)
    # pile de grumes contre la coque, côté -z
    for (y, z) in ((.1, -1.48), (.1, -1.7), (.265, -1.59)): cyl(.1, 1.6, -.9, B + y, z, 'bois2', 14, .01, 'grumeP', 'x')
    for x in (-.97, .77): box(.06, .45, .5, x, B, -1.6, 'graphite', .01, 'butee')
    voyant(W / 2 - .15, Y + .06, -D / 2 + .15)
    bouche(2, .5, '+x', False, 2 - W / 2, ('bois', 'rondin'))

# ---------------------------------------------------------------- cimenterie (7 × 5) : deux silos, four tournant sur le toit
def cimenterie():
    B = socleC(6.86, 4.86); W, H, D = 4.6, 1.2, 3.0
    corps(W, H, D, 0, B, 0, 'vert')
    Y = B + H
    for s in (-1, 1):
        x, z = -1.3, s * .75
        cyl(.6, .14, x, Y, z, 'graphite', 28, .02, 'baseSilo'); cyl(.55, 1.6, x, Y + .14, z, 'coqueF', 28, .02, 'silo')
        cyl(.56, .07, x, Y + 1.2, z, 'vert', 28, 0, 'cercleSilo'); cyl(.55, .3, x, Y + 1.74, z, 'coque', 28, .02, 'toitSilo', r2=.16)
    tuyau([(-1.3, Y + 1.0, .25), (-1.3, Y + 1.0, 0), (-.45, Y + 1.0, 0), (-.45, Y + .55, 0), (-.13, Y + .55, 0)], .08, 'acierC', brides=False)
    for x in (.25, 1.55): box(.3, .1, .9, x, Y, 0, 'graphite', .02, 'berceau')
    r = vide('Rotor', .9, Y + .55, 0)
    ps = [cyl(.42, 2.0, -.1, Y + .55, 0, 'coque', 28, .02, 'four', 'x')]
    for x in (.25, .9, 1.55): ps.append(cyl(.445, .1, x - .05, Y + .55, 0, 'orange', 28, .005, 'bandageF', 'x'))
    for p in ps: enfant(p, r)
    cyl(.2, .14, 1.7, Y, -1.05, 'graphite', 16, .02, 'baseCh'); cyl(.15, .95, 1.7, Y + .14, -1.05, 'coqueF', 16, .01, 'chemC')
    cyl(.16, .07, 1.7, Y + .8, -1.05, 'chaud', 16, 0, 'anneauCh')
    for k in range(3): box(.34, .22, .04, .2 + k * .45, B + .55, D / 2, 'ecran', 0, 'ecranC')
    ouies(-1.1, B + .7, -D / 2, 4, 'x', 1.0)
    voyant(W / 2 - .15, Y + .06, D / 2 - .15)
    bouche(-3.5, 0, '-x', True, 3.5 - W / 2, ('calcaire', 'roc'))
    bouche(3.5, 0, '+x', False, 3.5 - W / 2, ('betonC', 'bloc'))

# ---------------------------------------------------------------- éolienne (4 × 4)
def eolienne():
    from batiments import pale
    B = socleC(3.86, 3.86)
    cyl(.9, .3, 0, B, 0, 'coque', 32, .03, 'fondationE'); cyl(.92, .06, 0, B + .2, 0, 'sarcelle', 32, 0, 'cercleE')
    HT = 6.4; Y = B + .3
    cyl(.3, HT, 0, Y, 0, 'coque', 24, .01, 'mat', r2=.16)
    cyl(.305, .05, 0, Y + .5, 0, 'lumBleu', 24, 0, 'feuMat', r2=.3)
    box(.03, .36, .22, .3, Y + .1, 0, 'graphite', .005, 'trappeMat')
    NY = Y + HT
    vide('Nacelle', 0, NY, 0)
    cyl(.2, .12, 0, NY - .06, 0, 'graphite', 16, 0, 'pivotN')
    box(1.3, .48, .5, -.2, NY + .02, 0, 'coque', .1, 'nacelle', seg=3); box(1.32, .06, .52, -.2, NY + .3, 0, 'sarcelle', .01, 'bandeN')
    cyl(.025, .3, -.75, NY + .5, 0, 'graphite', 6, 0, 'anemo'); sphere(.035, -.75, NY + .82, 0, 'feu', 8, 6, 'feuN')
    rot = vide('Rotor', .55, NY + .26, 0)
    enfant(sphere(.24, .55, NY + .26, 0, 'coque', 18, 10, 'moyeu', (1.4, 1, 1)), rot)
    for i in range(3):
        p = pale(2.8, .32); p.parent = rot; p.location = (.05, 0, 0); p.rotation_euler = (math.radians(i * 120), math.radians(4), 0)
    # transformateur au pied, câble vers le mât
    corps(.8, .7, .6, 1.15, B, 1.15, 'sarcelle', yb=.22)
    box(.5, .06, .03, 1.15, B + .4, 1.46, 'lumBleu', 0, 'feuT')
    tube([(.85, B + .12, 1.0), (.4, B + .12, .55), (.25, B + .12, .4)], .04, 'graphite', 'cableT')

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
    cyl(.17, .12, 0, 0, 0, 'graphite', 12, .02, 'piedP')
    cyl(.07, 4.0, 0, .12, 0, 'coqueF', 12, .01, 'mat', r2=.055)
    cyl(.068, .06, 0, 2.2, 0, 'lumBleu', 12, 0, 'feuP')
    box(.1, .1, 1.0, 0, 3.9, 0, 'graphite', .01, 'traverse')
    for z in (-.42, 0, .42):
        cyl(.035, .12, 0, 4.0, z, 'coque', 10, .005, 'isolateur')
        for k in range(2): cyl(.06, .02, 0, 4.03 + k * .05, z, 'blanc', 12, 0, 'disque')
    box(.05, .12, .1, .07, 1.6, 0, 'jaune', 0, 'plaque')

def pylone():
    box(.9, .15, .9, 0, 0, 0, 'graphite', .03, 'socle')
    cyl(.28, 6.4, 0, .15, 0, 'coque', 6, .02, 'mat', r2=.12, lisse=False)
    for y in (2.0, 4.0): r = .28 - .16 * (y - .15) / 6.4; cyl(r + .012, .1, 0, y, 0, 'sarcelle', 6, 0, 'cercleP', r2=r + .01, lisse=False)
    for (y, L) in ((5.0, 1.0), (5.9, .8)):
        box(.12, .12, 2 * L, 0, y, 0, 'graphite', .01, 'console')
        for s_ in (-1, 1):
            cyl(.012, .4, 0, y - .4, s_ * (L - .08), 'acierC', 6, 0, 'tige')
            for k in range(4): cyl(.05, .03, 0, y - .12 - k * .07, s_ * (L - .08), 'blanc', 12, 0, 'disqueP')
    cyl(.06, .6, 0, 6.55, 0, 'graphite', 8, .01, 'pointe'); sphere(.07, 0, 7.15, 0, 'feu', 8, 6, 'balise')

# ---------------------------------------------------------------- entrepôt central / hangar (8 × 8) : huit trappes, aires de drones sur le toit
def hangar():
    B = socleC(7.86, 7.86); W, H = 5.6, 2.6
    corps(W, H, W, 0, B, 0, 'bleuV', yb=.3)
    Y = B + H
    for (sx, sz) in ((1, 1), (1, -1), (-1, 1), (-1, -1)): box(.05, H - .5, .05, sx * (W / 2 + .005), B + .25, sz * (W / 2 - .3), 'lumBleu', 0, 'feuAngle')
    for (a, b, x, z) in ((W, .12, 0, W / 2 - .06), (W, .12, 0, -W / 2 + .06), (.12, W - .24, W / 2 - .06, 0), (.12, W - .24, -W / 2 + .06, 0)):
        box(a, .14, b, x, Y, z, 'graphite', .01, 'acrotere')
    pads = ((-1.3, -1.3), (1.3, -1.3), (-1.3, 1.3))
    for (x, z) in pads:
        cyl(.9, .05, x, Y, z, 'graphite', 32, .01, 'aire'); tore(.78, .03, x, Y + .055, z, 'lumBleu', 32, 4, 'cercleAire')
        for s in (-1, 1): box(.08, .012, .5, x + s * .18, Y + .05, z, 'peinture', 0, 'marqueH')
        box(.36, .012, .08, x, Y + .05, z, 'peinture', 0, 'marqueH')
    # tour de contrôle sur le coin libre
    cyl(.45, 1.1, 1.3, Y, 1.3, 'coque', 20, .02, 'tourCtl'); cyl(.5, .35, 1.3, Y + 1.1, 1.3, 'vitre', 20, .01, 'vigie')
    cyl(.55, .08, 1.3, Y + 1.45, 1.3, 'graphite', 20, .01, 'toitVigie'); cyl(.015, .6, 1.3, Y + 1.53, 1.3, 'graphite', 6, 0, 'antenne')
    sphere(.04, 1.3, Y + 2.15, 1.3, 'feu', 8, 6, 'baliseH')
    poser(drone, -1.3, Y + .03, -1.3)
    charges = (('minFer', 'roc'), ('acierC', 'lingot'), ('bois', 'rondin'), ('betonC', 'bloc'))
    k = 0
    for face, (ux, uz) in (('+x', (1, 0)), ('-x', (-1, 0)), ('+z', (0, 1)), ('-z', (0, -1))):
        for o in (-1.5, 1.5):
            x, z = (ux * 4, o) if ux else (o, uz * 4)
            bouche(x, z, face, True, 4 - W / 2, charges[k % 4]); k += 1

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
    box(.26, .09, .14, -1.28, BH - .01, -.1, 'laiton', .015, 'chargeB')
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
    import batiments
    d0, t0 = batiments.dalle, batiments.tremie_site
    def dalle_(w, d, **k): return socleC(w, d)
    batiments.dalle, batiments.tremie_site = dalle_, (lambda *a, **k: None)
    try: batiments.site()
    finally: batiments.dalle, batiments.tremie_site = d0, t0
    repeindre(dict(beton='coqueF', betonF='graphite', betonC='coqueF', bardage='coque', bleu='bleuV', bleuF='graphite', rouge='graphite',
                   jaune='orange', acier='graphite', gris='coqueF', lame='coqueF', bois2='graphite', creme='coque', galva='acierC', toit='graphite',
                   asphalte='graphite', inter='noir'), sauf='Fusee')
    B = .22
    corps(1.6, 2.2, 10.6, -8.0, B, -.1, 'bleuV', yb=.3)                                # réception à l'arrière du hall
    for z in (-4.5, .5, 4.5): bouche(-10, z, '-x', True, 10 - 8.8, (('acierC', 'lingot'), ('caisseB', 'bloc'), ('cuivre', 'lingot'))[int((z + 4.5) / 4.5) % 3])
    for s in (-1, 1):                                                                  # deux kiosques sur les côtés, gaine vers le hall
        corps(1.6, 1.6, 1.4, -4.5, B, s * 7.6, 'bleuV', yb=.28)
        bouche(-4.5, s * 9, '+z' if s > 0 else '-z', True, 9 - 8.3, ('acierC', 'lingot'))
        z0, z1 = (6.9, 3.6) if s > 0 else (-6.9, -5.4)
        box(.6, .5, abs(z0 - z1), -4.5, B + 1.0, (z0 + z1) / 2, 'graphite', .03, 'gaine')
        box(.12, 1.0, .12, -4.5, B, (z0 + z1) / 2, 'graphite', .01, 'pied')

# ---------------------------------------------------------------- logistique et unités : mêmes formes, nouvelles couleurs
DRONE = dict(jaune='coque', gris='graphite', acier='graphite', acierC='coqueF')
def _tapis(f, extra=None):
    def g():
        avant = set(bpy.data.objects); f(); nv = [o for o in bpy.data.objects if o not in avant]
        t = dict(gris='graphite', acier='graphite', jaune='coque', galva='acierC'); t.update(extra or {})
        repeindre(t, nv)
    return g
def drone():
    import objets
    avant = set(bpy.data.objects); objets.drone(); nv = [o for o in bpy.data.objects if o not in avant]
    repeindre(DRONE, nv)
    box(.52, .04, .38, 0, .37, 0, 'bleuV', .01, 'bandeD'); cyl(.08, .02, 0, .28, 0, 'lumBleu', 16, 0, 'feuDessous')
def saboteur():
    import objets
    avant = set(bpy.data.objects); objets.saboteur(); nv = [o for o in bpy.data.objects if o not in avant]
    repeindre(dict(acier='graphite', rouille='rouge', jaune='orange'), nv)
def barge():
    import objets
    avant = set(bpy.data.objects); objets.barge(); nv = [o for o in bpy.data.objects if o not in avant]
    repeindre(dict(rouille='graphite', acier='coqueF', blanc='coque', jaune='orange', gris='graphite', caisseB='bleuV'), nv)

import objets as _o
MODELES = {
    'foreuse': (c_foreuse, dict(taille=1024)),
    'forestiere': (forestiere, dict(taille=1024)),
    'fonderie': (c_fonderie, dict(taille=1024)),
    'fonderie2': (c_fonderie2, dict(taille=1024)),
    'cimenterie': (cimenterie, dict(taille=1024)),
    'assembleuse1': (c_assembleuse, dict(taille=1024)),
    'assembleuse': (c_assembleuse2, dict(taille=1024)),
    'eolienne': (eolienne, dict(taille=1024)),
    'centrale': (centrale, dict(taille=1024)),
    'poteau': (poteau, dict(taille=512)),
    'pylone': (pylone, dict(taille=512)),
    'hangar': (hangar, dict(taille=1536)),
    'stockage': (stockage, dict(taille=1024)),
    'canon': (canon, dict(taille=1024)),
    'site': (site, dict(taille=2048, distance=1.6)),
    'tapis': (_tapis(_o.tapis), dict(taille=512)), 'tapis-virage': (_tapis(_o.tapis_virage), dict(taille=512)),
    'fusionneur': (_tapis(_o.fusionneur, dict(grille='graphite', inter='noir', acierC='coqueF')), dict(taille=512)),
    'separateur': (_tapis(_o.separateur, dict(grille='graphite', inter='noir', acierC='coqueF')), dict(taille=512)),
    'passage': (_tapis(_o.passage), dict(taille=512)),
    'drone': (drone, dict(taille=512, distance=.3)), 'saboteur': (saboteur, dict(taille=512, distance=.3)), 'barge': (barge, dict(taille=512)),
}
