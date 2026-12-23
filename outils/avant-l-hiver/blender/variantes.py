# Maquette 15, direction B : machines simples façon Dyson Sphere Program (une silhouette forte par machine,
# socle net, la mécanique à l'air libre, trappes lisibles). Mêmes empreintes et mêmes trappes que le jeu.
import math
from mathutils import Vector
from lib import *
from batiments import bras_robot, obus

def socle(w, d, h=.22, m='gris'):
    """socle à pans coupés avec liseré jaune"""
    box(w, h, d, 0, 0, 0, m, .06, 'socleB', seg=2)
    for (lx, lz, x, z) in ((w - .3, .05, 0, d / 2 - .06), (w - .3, .05, 0, -d / 2 + .06), (.05, d - .3, w / 2 - .06, 0), (.05, d - .3, -w / 2 + .06, 0)):
        box(lx, .015, lz, x, h, z, 'jaune', 0, 'lisere')
    return h

def tapis_x(x0, x1, z, nom='tapisB'):
    """bout de tapis le long de x, à la hauteur des tapis du jeu"""
    L = x1 - x0; c = (x0 + x1) / 2
    box(L, .1, .86, c, BH - .14, z, 'gris', .005, 'chassis' + nom); box(L, .03, .74, c, BH - .04, z, 'caout', 0, 'bande' + nom)
    for v in (-.43, .43): box(L, .05, .06, c, BH - .02, z + v, 'jaune', .005, 'rebord' + nom)

# ---------------------------------------------------------------- fonderie (5 × 5) : un four rond à trois électrodes
def b_fonderie():
    B = socle(4.86, 4.86)
    cyl(1.45, .3, 0, B, 0, 'acier', 36, .02, 'semelleF')
    cyl(1.3, 1.25, 0, B + .3, 0, 'acierC', 36, .02, 'cuveF')
    cyl(1.33, .14, 0, B + .95, 0, 'braise', 36, 0, 'fenteF')            # bandeau rougeoyant : on voit qu'il chauffe
    sphere(1.3, 0, B + 1.55, 0, 'gris', 36, 12, 'voute', (1, .32, 1))
    for k in range(3):                                                  # trois électrodes et leurs bras
        a = k * 2 * math.pi / 3 + math.pi / 2; x, z = math.cos(a) * .45, math.sin(a) * .45
        cyl(.13, 1.3, x, B + 1.6, z, 'noir', 14, .01, 'electrode'); cyl(.18, .14, x, B + 2.5, z, 'cuivre', 14, .01, 'pince')
        poutre((x, B + 2.57, z), (math.cos(a) * 1.6, B + 2.57, math.sin(a) * 1.6), .12, .12, 'orange', 'brasE')
    cyl(.16, 2.6, -1.6 * 0 - 1.1, B, -1.6, 'orange', 14, .01, 'matE') if False else None
    # entrée (arrière) : goulotte du tapis jusque dans la cuve ; sortie (avant) : lingotière et lingots
    trappe(-2.5, 0, '-x', True, prof=.9)
    poutre((-1.6, BH, 0), (-1.15, B + 1.2, 0), .5, .12, 'acier', 'goulotte')
    trappe(2.5, 0, '+x', False, prof=1.2)
    box(.4, .35, .5, 1.3, B, 0, 'acier', .02, 'lingotiere'); box(.36, .02, .44, 1.3, B + .35, 0, 'braise', 0, 'coulee')
    for k in range(3): box(.12, .07, .3, 1.6 + k * .2, BH, 0, 'acierC', .01, 'lingot')
    # transformateur au coin, câbles vers les bras
    box(.8, .9, .7, -1.7, B, 1.75, 'vertF', .03, 'transfoF', seg=2)
    for k in range(3): cyl(.04, .3, -1.9 + k * .2, B + .9, 1.75, 'blanc', 8, 0, 'isolF')

# ---------------------------------------------------------------- assembleuse (6 × 6) : une plateforme et quatre bras
def b_assembleuse():
    B = socle(5.86, 5.86)
    # deux tapis d'entrée (arrière, rangs 1 et 4) vers la table, un tapis de sortie (avant, rang 3)
    trappe(-3, -1.5, '-x', True, prof=.7); trappe(-3, 1.5, '-x', True, prof=.7); tapis_x(-2.3, -1.25, -1.5); tapis_x(-2.3, -1.25, 1.5)
    trappe(3, .5, '+x', False, prof=.7); tapis_x(1.25, 2.3, .5)
    # table tournante au centre, pièces dessus
    cyl(.95, .55, 0, B, 0, 'acier', 32, .02, 'piedTable'); cyl(1.25, .12, 0, B + .55, 0, 'gris', 40, .02, 'table')
    tore(1.2, .03, 0, B + .67, 0, 'jaune', 40, 6, 'bordTable')
    box(.55, .4, .45, 0, B + .67, 0, 'orange', .03, 'moteurA', seg=2); cyl(.12, .3, .22, B + .87, 0, 'acier', 12, .01, 'arbreA', 'x')
    for k in range(4): a = k * math.pi / 2 + math.pi / 4; box(.25, .04, .25, math.cos(a) * .8, B + .67, math.sin(a) * .8, 'acierC', .01, 'plaqueA', a)
    # quatre bras robots jaunes sur leurs piédestaux, tournés vers la table
    for i, (x, z) in enumerate(((-.7, -1.95), (1.75, -1.75), (1.75, 1.75), (-.7, 1.95))):
        cyl(.3, .5, x, B, z, 'gris', 20, .02, 'piedestal')
        a = math.atan2(-z, -x); bras_robot(x, z, B + .5, 'Bras%d' % (i + 1), -a, 'jaune')
    # portique lumineux au-dessus (la silhouette qu'on reconnaît de loin)
    H = 3.0
    for (x, z) in ((-2.6, -2.6), (2.6, -2.6), (2.6, 2.6), (-2.6, 2.6)): box(.16, H, .16, x, B, z, 'acier', .02, 'poteauA')
    for (a, b) in (((-2.6, -2.6), (2.6, -2.6)), ((2.6, -2.6), (2.6, 2.6)), ((2.6, 2.6), (-2.6, 2.6)), ((-2.6, 2.6), (-2.6, -2.6))):
        poutre((a[0], B + H, a[1]), (b[0], B + H, b[1]), .16, .22, 'jaune', 'ceinture')
    for z in (-1.0, 1.0): poutre((-2.6, B + H + .05, z), (2.6, B + H + .05, z), .1, .14, 'acier', 'traverseA'); box(3.2, .03, .14, 0, B + H - .05, z, 'lampe', 0, 'rampeA')

# ---------------------------------------------------------------- canon (3 × 3) : tourelle sur un pont, le tapis passe dessous
def b_canon():
    B = socle(2.9, 2.9)
    trappe(1.5, 0, '+x', False, prof=3.0, cadre=False)
    trappe(-1.5, 0, '-x', True, prof=.45); trappe(1.5, 0, '+x', False, prof=.45)
    D = 1.15
    for (x, z) in ((-.95, -.9), (.95, -.9), (.95, .9), (-.95, .9)): box(.32, D - B, .32, x, B, z, 'acierC', .03, 'pilier')
    box(2.3, .2, 2.2, 0, D, 0, 'gris', .04, 'pont', seg=2)
    box(.4, .25, .5, 0, D - .25, 0, 'jaune', .02, 'chargeur')
    cyl(.7, .12, 0, D + .2, 0, 'acier', 32, .01, 'couronne')
    Y = D + .32
    t = vide('Tourelle', 0, Y, 0)
    pieces = [cyl(.62, .45, 0, 0, 0, 'blanc', 8, .04, 'fut'), cyl(.5, .14, 0, .45, 0, 'gris', 8, .03, 'chapeau'),
              box(.5, .38, .5, .25, .05, 0, 'blanc', .04, 'mantelet', seg=2)]
    for s_ in (-.13, .13): pieces += [cyl(.06, 1.3, .5, .25, s_, 'acier', 14, .005, 'tube', 'x'), cyl(.085, .14, 1.78, .25, s_, 'orange', 12, .01, 'frein', 'x')]
    pieces[0].rotation_euler[2] = math.pi / 8; pieces[1].rotation_euler[2] = math.pi / 8
    for p in pieces: p.location = p.location + G(0, Y, 0); enfant(p, t)
    enfant(sphere(.05, -.3, Y + .65, 0, 'cyan', 8, 6, 'oeilC'), t)

MODELES = {
    'b-fonderie': (b_fonderie, dict(taille=1024)),
    'b-assembleuse': (b_assembleuse, dict(taille=1024)),
    'b-canon': (b_canon, dict(taille=1024)),
}
