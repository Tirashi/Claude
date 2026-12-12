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

def bouche(x, z, face, entree, mur, charge=None):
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
    bx(.05, .66, .94, mur - .02, 0, BH - .16, 'noir', 'fondBouche', 0)            # l'ouverture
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
    c = vide('Coulisse', 0, Y + .9, 0)
    for p in (box(.5, .28, .5, 0, Y + .45, 0, 'coque', .04, 'teteP', seg=2), cyl(.08, .2, 0, Y + .73, 0, 'acierC', 12, .01, 'tigeP'),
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

MODELES = {
    'c-fonderie': (c_fonderie, dict(taille=1024)),
    'c-fonderie2': (c_fonderie2, dict(taille=1024)),
    'c-assembleuse': (c_assembleuse, dict(taille=1024)),
    'c-assembleuse2': (c_assembleuse2, dict(taille=1024)),
    'c-foreuse': (c_foreuse, dict(taille=1024)),
}
