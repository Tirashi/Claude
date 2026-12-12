# Bâtiments d'« Avant l'hiver » (repère du jeu, une case = 1, origine au centre de l'emprise ; +x = devant).
import math
from lib import *
from mathutils import Vector

def treillis(pieds, y0, y1, haut, m='jaune', s=.07, niveaux=5, croix=True):
    """tour en treillis à 4 pieds : pieds = demi-côté en bas, haut = demi-côté en haut"""
    def P(i, j, y):
        f = (y - y0) / (y1 - y0); c = pieds + (haut - pieds) * f
        return (i * c, y, j * c)
    C = ((1, 1), (1, -1), (-1, -1), (-1, 1))
    for (i, j) in C: poutre(P(i, j, y0), P(i, j, y1), s, s, m, 'pied')
    for k in range(niveaux + 1):
        y = y0 + (y1 - y0) * k / niveaux
        for a in range(4):
            (i, j), (i2, j2) = C[a], C[(a + 1) % 4]
            poutre(P(i, j, y), P(i2, j2, y), s * .7, s * .7, m, 'lisse')
            if croix and k < niveaux:
                yn = y0 + (y1 - y0) * (k + 1) / niveaux
                poutre(P(i, j, y), P(i2, j2, yn), s * .45, s * .45, m, 'diag'); poutre(P(i2, j2, y), P(i, j, yn), s * .45, s * .45, m, 'diag')
    return P

# ---------------------------------------------------------------- foreuse (4 × 4)
def foreuse():
    B = dalle(3.84, 3.84, joints=1.9)
    # plateforme de forage en caillebotis sur poteaux, rambarde, escalier
    PX, PY = -.35, .62
    for (x, z) in ((PX - .85, -.85), (PX - .85, .85), (PX + .85, -.85), (PX + .85, .85)): box(.12, PY - B, .12, x, B, z, 'acier', .01, 'poteauP')
    box(1.9, .08, 1.9, PX, PY, 0, 'gris', .01, 'plateforme')
    g = box(1.86, .02, .05, PX, PY + .08, -.88, 'acierC', 0, 'caillebotis'); reseau(g, 18, dz=.1035)
    garde_corps([(PX - .92, -.92), (PX - .92, .92), (PX + .92, .92)], PY + .08)
    garde_corps([(PX + .92, -.3), (PX + .92, -.92), (PX - .92, -.92)], PY + .08)
    for i in range(4): box(.26, .04, .5, PX + 1.12 + i * .2, B + (PY - B) * (1 - (i + 1) / 5), .3 + .0, 'acier', .005, 'marche')
    poutre((PX + .95, PY, .05), (PX + 1.8, B, .05), .05, .1, 'acier', 'limon'); poutre((PX + .95, PY, .55), (PX + 1.8, B, .55), .05, .1, 'acier', 'limon')
    # tour de forage en treillis jaune et sa tête (poulies)
    treillis(.72, PY + .08, 3.9, .2, 'jaune', .075, 5)
    T = 3.9
    box(.62, .22, .62, PX * 0, T, 0, 'acier', .02, 'couronne')
    for o in (-.12, .12): cyl(.13, .05, 0, T + .3, o, 'acierC', 18, .005, 'poulie', 'z')
    box(.08, .5, .08, 0, T + .2, 0, 'acier', 0, 'axe')
    lampe = sphere(.06, .2, T + .26, .2, 'feu', 10, 6, 'balise')
    # tige de forage (tourne) : moteur de tête, tige, mandrin
    rot = vide('Foret', 0, 0, 0)
    for o in (cyl(.07, T - PY - .12, 0, PY + .1, 0, 'acierC', 14, 0, 'tige'), cyl(.1, .14, 0, PY + .9, 0, 'acier', 14, .01, 'joint'),
              cyl(.1, .14, 0, PY + 1.9, 0, 'acier', 14, .01, 'joint'), cyl(.2, .12, 0, PY + .1, 0, 'acier', 6, .01, 'mandrin')):
        o.parent = rot
    box(.48, .42, .4, 0, 2.55, 0, 'jaune', .03, 'teteMoteur', seg=2); box(.5, .05, .42, 0, 2.97, 0, 'acier', .01, 'teteCapot')
    for o in (-.27, .27):  # glissières de la tête, de la plateforme à la couronne, et patins du moteur
        box(.06, T - PY - .08, .06, 0, PY + .08, o, 'acier', 0, 'glissiere'); box(.14, .3, .05, 0, 2.6, o * .85, 'acier', .01, 'patin')
        for y in (1.4, 2.6, 3.5): poutre((0, y, o), (.36, y, o * 1.33), .04, .04, 'acier', 'console'); poutre((0, y, o), (-.36, y, o * 1.33), .04, .04, 'acier', 'console')
    # trou et cuvelage au sol
    cyl(.32, .1, 0, B, 0, 'acier', 20, .01, 'cuvelage'); cyl(.22, .02, 0, B + .1, 0, 'noir', 20, 0, 'trou')
    # groupe hydraulique vert à l'arrière gauche : capot, grille de radiateur, échappement
    gx, gz = -1.35, 1.47
    box(1.0, .7, .9, gx, B, gz, 'vert', .04, 'groupe', seg=2); box(1.04, .06, .94, gx, B + .7, gz, 'vertF', .02, 'groupeToit')
    g = box(.02, .5, .05, gx + .51, B + .1, gz - .35, 'grille', 0, 'ailette'); reseau(g, 9, dz=.085)
    tube([(gx - .2, B + .76, gz + .2), (gx - .2, B + 1.25, gz + .2), (gx - .1, B + 1.38, gz + .2)], .04, 'acier', 'echappement')
    box(.4, .25, .03, gx + .1, B + .3, gz - .465, 'jaune', 0, 'plaqueG')
    courbe([(gx + .35, B + .5, gz - .45), (gx + .4, B + .3, .3), (PX - .4, PY - .1, .4)], .03, 'noir', 'flexible')
    courbe([(gx + .25, B + .5, gz - .45), (gx + .1, B + .2, .2), (PX - .6, PY - .1, .3)], .025, 'noir', 'flexible')
    # râtelier de tiges de rechange
    for x in (-1.55, -.4): box(.08, .35, .5, x, B, -1.3, 'acier', .01, 'chevalet')
    for k in range(3):
        for i in range(4 - k): cyl(.05, 1.6, -1.78, B + .4 + k * .085, -1.45 + i * .1 + k * .05, 'acierC', 10, 0, 'tigeR', 'x')
    # goulotte et petit tapis vers la sortie (devant)
    poutre((.3, PY - .05, 0), (1.85, .32, 0), .34, .08, 'acier', 'tapisF'); poutre((.3, PY + .0, 0), (1.85, .37, 0), .28, .02, 'caout', 'tapisB')
    for x in (.8, 1.4): box(.06, .45, .3, x, B, 0, 'acier', 0, 'piedT')
    box(.4, .3, .5, .35, PY - .1, 0, 'jaune', .02, 'tremie')
    tas(1.2, 1.2, .45, .4, 'minFer', 'tasMinerai', 4, 6, y=B)
    # armoire électrique, bidons, borne
    box(.5, .8, .25, 1.4, B, -1.55, 'gris', .02, 'armoire'); box(.08, .1, .02, 1.4, B + .6, -1.42, 'jaune', 0, 'signe')
    for i, z in enumerate((-.95, -.7)): cyl(.12, .36, 1.6, B, z, 'rouge' if i else 'bleu', 14, .01, 'bidon')
    borne(1.75, -.4, B); borne(1.75, .45, B)


def convoyeur(a, b, l=.36, m='acier', couvert=False, pieds=True):
    """tapis incliné de a à b (points du jeu) : châssis, bande, pieds (et galerie couverte)"""
    poutre(a, b, l, .12, m, 'chassisT'); A = (a[0], a[1] + .065, a[2]); B_ = (b[0], b[1] + .065, b[2]); poutre(A, B_, l * .8, .02, 'caout', 'bande')
    L = math.dist((a[0], a[2]), (b[0], b[2]))
    if pieds:
        n = max(1, int(L / 1.1))
        for i in range(1, n + 1):
            f = i / (n + 1); x = a[0] + (b[0] - a[0]) * f; z = a[2] + (b[2] - a[2]) * f; y = a[1] + (b[1] - a[1]) * f
            if y > .25: box(.07, y - .05, .07, x, .05, z, m, 0, 'piedT')
    if couvert:
        A = (a[0], a[1] + .1, a[2]); B_ = (b[0], b[1] + .1, b[2])
        for s_ in (-1, 1):
            d = (b[2] - a[2], b[0] - a[0]); n_ = math.hypot(*d) or 1; o = (d[0] / n_ * s_ * l * .55, -d[1] / n_ * s_ * l * .55)
            poutre((A[0] + o[0], A[1], A[2] + o[1]), (B_[0] + o[0], B_[1], B_[2] + o[1]), .03, .32, 'bardage', 'joue')
        poutre((A[0], A[1] + .23, A[2]), (B_[0], B_[1] + .23, B_[2]), l * 1.2, .05, 'bleu', 'capot')

def pile_rondins(x, z, n, L, r, axe='x', m='bois2', seed=1):
    R = rnd(seed)
    for k in range(n):
        for i in range(n - k):
            off = (i - (n - k - 1) / 2) * r * 2.02; y = .05 + r + k * r * 1.6
            rr = r * (.97 + R.random() * .06)
            if axe == 'x':
                o = cyl(rr, L, x - L / 2, y, z + off, m, 10, .01, 'rondin', 'x'); cyl(rr * .82, .01, x + L / 2, y, z + off, 'bois', 10, 0, 'cerne', 'x')
                cyl(rr * .82, .01, x - L / 2 - .01, y, z + off, 'bois', 10, 0, 'cerne', 'x')
            else:
                o = cyl(rr, L, x + off, y, z - L / 2, m, 10, .01, 'rondin', 'z')
                cyl(rr * .82, .01, x + off, y, z + L / 2 + .0, 'bois', 10, 0, 'cerne', 'z')

# ---------------------------------------------------------------- exploitation forestière (4 × 4)
def forestiere():
    box(3.86, .08, 3.86, 0, 0, 0, 'terre', .02, 'sol')
    box(2.1, .1, 1.7, -.5, .0, -.85, 'beton', .02, 'dalleScie')
    # auvent : poteaux, toit monopente en tôle ondulée
    x0, x1, z0, z1 = -1.5, .5, -1.65, -.05
    for (x, z, h) in ((x0, z0, 2.0), (x0, z1, 2.0), (x1, z0, 1.6), (x1, z1, 1.6), ((x0 + x1) / 2, z0, 1.8), ((x0 + x1) / 2, z1, 1.8)): box(.1, h, .1, x, .1, z, 'acier', .01, 'poteau')
    for z in (z0, z1): poutre((x0 - .1, 2.1, z), (x1 + .15, 1.7, z), .08, .14, 'acier', 'traverse')
    t = poutre((x0 - .25, 2.2, z0 - .2), (x1 + .3, 1.78, z0 - .2), .04, .03, 'rouille', 'onde'); reseau(t, 20, dz=.1)
    poutre((x0 - .25, 2.18, (z0 + z1) / 2), (x1 + .3, 1.76, (z0 + z1) / 2), 1.95, .02, 'rouille', 'tole')
    # table de sciage, lame (tourne), rouleaux d'amenée
    box(1.7, .5, .5, -.5, .1, -.85, 'vert', .03, 'table', seg=2); box(1.74, .05, .54, -.5, .6, -.85, 'acierC', .01, 'plateau')
    box(.4, .35, .3, -.4, .65, -1.12, 'jaune', .03, 'carter', seg=2)
    L = vide('Lame', -.4, .78, -.85)
    o = cyl(.3, .015, 0, 0, 0, 'galva', 32, 0, 'lame', 'z'); o.parent = L; o.location = (0, 0, 0)
    for i in range(8):
        a = i * math.pi / 4; d = box(.05, .05, .02, 0, 0, 0, 'acier', 0, 'dent'); d.parent = L; d.location = (math.cos(a) * .3, 0, math.sin(a) * .3); d.rotation_euler = (0, -a, 0)
    cyl(.05, .04, -.4, .76, -.84, 'acier', 10, 0, 'moyeu', 'z')
    for i in range(5): cyl(.05, .44, .55 + i * .22, .55, -1.07, 'galva', 10, 0, 'rouleau', 'z')
    poutre((.45, .5, -1.1), (1.55, .5, -1.1), .06, .1, 'acier', 'longeron'); poutre((.45, .5, -.62), (1.55, .5, -.62), .06, .1, 'acier', 'longeron')
    for x in (.55, 1.45):
        for z in (-1.08, -.64): box(.06, .45, .06, x, .05, z, 'acier', 0, 'piedR')
    cyl(.15, 1.2, .3, .74, -.85, 'bois2', 12, .01, 'grume', 'x'); cyl(.12, .01, 1.5, .74, -.85, 'bois', 12, 0, 'cerne', 'x')
    # planches sciées sur palettes (devant)
    for (x, z) in ((1.3, .7), (1.3, 1.5)):
        box(1.0, .1, .7, x, .08, z, 'bois', .01, 'paletteP')
        for k in range(5): box(.95, .05, .64, x, .18 + k * .052, z, 'bois' if k % 2 else 'bois2', .006, 'planches')
        for o in (-.35, .35): box(.02, .3, .66, x + o, .18, z, 'acier', 0, 'feuillard')
    # pile de grumes (arrière droit) avec piquets
    pile_rondins(-.6, 1.15, 4, 2.0, .16, 'x', 'bois2', 4)
    for x in (-1.65, .45):
        for z in (.55, 1.75): box(.07, .9, .07, x, .05, z, 'boisF', 0, 'piquet')
    # grue à grumes sur pivot (tourne lentement)
    box(.5, .2, .5, 1.3, .08, -.15, 'beton', .02, 'socleG'); cyl(.13, .9, 1.3, .28, -.15, 'jaune', 14, .01, 'futG')
    G_ = vide('Grue', 1.3, 1.18, -.15)
    for o in (cyl(.15, .18, 0, 0, 0, 'jaune', 14, .01, 'tourelleG'), poutre((0, .15, 0), (-.8, .8, .75), .07, .09, 'jaune', 'fleche'),
              poutre((-.8, .8, .75), (-1.3, .65, 1.15), .06, .07, 'jaune', 'bras'), cyl(.015, .3, -1.3, .35, 1.15, 'acier', 6, 0, 'cableG'),
              box(.16, .1, .1, -1.3, .25, 1.15, 'acier', .01, 'grappin')):
        o.location = o.location + G(1.3, 1.18, -.15)
        # repos tourné de 20° vers la pile : le balayage (±30°) ne touche jamais l'auvent
        P0 = G(1.3, 1.18, -.15); bpy.context.view_layer.update()
        o.matrix_world = Matrix.Translation(P0) @ Matrix.Rotation(math.radians(20), 4, 'Z') @ Matrix.Translation(-P0) @ o.matrix_world
        enfant(o, G_)
    # cabine du scieur (bois, fenêtre, auvent)
    # sciure, souches, outils
    tas(-1.0, .2, .35, .25, 'sable', 'sciure', 2, y=.08)
    cyl(.18, .25, 1.65, .08, -1.6, 'bois2', 12, .02, 'souche'); cyl(.15, .01, 1.65, .33, -1.6, 'bois', 12, 0, 'cerne')
    # hache plantée par le fer dans la souche, manche levé en biais
    box(.15, .1, .028, 1.6, .27, -1.6, 'acierC', .004, 'hache'); box(.05, .05, .045, 1.66, .33, -1.6, 'acier', .004, 'oeilHache')
    poutre((1.66, .355, -1.6), (1.95, .76, -1.52), .034, .034, 'boisF', 'manche')
    box(.42, .35, .3, -1.7 + .0, .1, -1.35, 'rouge', .02, 'bidonC')

# ---------------------------------------------------------------- fonderie (5 × 5)
def fonderie():
    B = dalle(4.86, 4.86, joints=1.6)
    fx, fz = -.55, -.45
    # haut fourneau : socle, cuve en briques cerclée, plate-forme du gueulard, descente de gaz
    cyl(1.0, .35, fx, B, fz, 'betonF', 24, .03, 'socleHF')
    cyl(.78, 2.6, fx, B + .35, fz, 'brique', 28, .02, 'cuveHF', r2=.6)
    for i in range(6):
        y = B + .55 + i * .42; r = .78 - (.18) * (y - B - .35) / 2.6
        cyl(r + .025, .06, fx, y, fz, 'acier', 28, .005, 'cercle')
    tore(.86, .07, fx, B + .9, fz, 'acier', 28, 8, 'portevent')
    for i in range(8):
        a = i * math.pi / 4; barre((fx + math.cos(a) * .86, B + .9, fz + math.sin(a) * .86), (fx + math.cos(a) * .7, B + .7, fz + math.sin(a) * .7), .035, 'acier', 6, 'tuyere')
    Y = B + .35 + 2.6
    cyl(.95, .08, fx, Y, fz, 'gris', 24, .01, 'gueulard'); # garde-corps ouvert là où le skip arrive (vers -35°)
    garde_corps([(fx + .95 * math.cos(math.radians(a)), fz + .95 * math.sin(math.radians(a))) for a in range(-8, 300, 22)], Y + .08, .36)
    cyl(.4, .6, fx, Y + .08, fz, 'acier', 18, .02, 'trappeHF', r2=.25)
    tuyau([(fx + .25, Y + .6, fz), (fx + .25, Y + 1.0, fz), (fx - 1.3, Y + 1.0, fz + .0), (fx - 1.3, B + 1.9, fz)], .1, 'rouille')
    cuve(fx - 1.3, fz, B, .32, 1.5, 'rouille', 2, 'cone', 'pot')
    # trou de coulée rougeoyant, rigole et poche
    box(.25, .22, .3, fx + .72, B + .45, fz, 'braise', 0, 'gueule')
    box(.5, .08, .2, fx + 1.05, B + .35, fz, 'briqueF', .01, 'rigole'); box(.48, .02, .1, fx + 1.05, B + .43, fz, 'braise', 0, 'fonte')
    cyl(.28, .45, fx + 1.5, B, fz, 'acier', 18, .02, 'poche', r2=.32); cyl(.25, .02, fx + 1.5, B + .44, fz, 'braise', 18, 0, 'bain')
    for s_ in (-1, 1): box(.05, .5, .05, fx + 1.5, B + .2, fz + s_ * .34, 'acier', 0, 'anse')
    # skip incliné : treillis du sol au gueulard, benne
    a, b = (1.95, B, -1.75), (fx + .5, Y + .6, fz - .35)
    for o in (-.18, .18): poutre((a[0], a[1], a[2] + o), (b[0], b[1], b[2] + o), .08, .1, 'jaune', 'rail')
    n = 7
    for i in range(1, n):
        f = i / n; p = [a[k] + (b[k] - a[k]) * f for k in range(3)]; poutre((p[0], p[1], p[2] - .18), (p[0], p[1], p[2] + .18), .05, .05, 'jaune', 'entretoise')
        if p[1] > .5 and i % 2 == 0: box(.08, p[1] - B, .08, p[0], B, p[2], 'acier', 0, 'chevalet')
    f = .55; p = [a[k] + (b[k] - a[k]) * f for k in range(3)]; box(.4, .3, .32, p[0], p[1] + .05, p[2], 'acier', .02, 'skip')
    box(.6, .5, .6, 1.95, B, -1.75, 'betonF', .02, 'fosseSkip')
    # cowpers (récupérateurs de chaleur) à l'arrière
    for z in (.95, 1.75): cuve(-1.75, z, B, .32, 2.6, 'acierC', 3, 'dome', 'cowper')
    # vent chaud : collecteur entre les deux cowpers, conduite jusqu'à la couronne de vent (portevent)
    tuyau([(-1.75, B + 2.2, .95), (-1.75, B + 2.2, 1.75)], .08, 'acierC')
    tuyau([(-1.75, B + 2.2, 1.35), (fx, B + 2.2, 1.35), (fx, B + 2.2, fz + .86), (fx, B + .93, fz + .86)], .08, 'acierC')
    # halle de coulée (devant à droite), ouverte sur l'avant
    hall(.75, 2.3, 1.0, 2.35, B, 1.5, ouvertures=(('+x', 1.2, 2.2, B, B + 1.1),), toitDetails=False)
    pal = [(1.95, 1.6, 'lingots'), (1.6, .45, 'lingots'), (2.1, -.4, 'lingots')]
    for (x, z, c) in pal: palette(x, B, z, c, int(x * 10 + z))
    # cheminée
    cheminee(-1.8, -1.8, B, .24, 3.6)
    lampe_murale(2.27, 1.55, 1.4, 'x'); borne(2.3, .55, B); borne(2.42, 2.27, B)
    box(.45, .75, .25, 2.2, B, -1.0, 'gris', .02, 'armoire')

# ---------------------------------------------------------------- cimenterie (7 × 5)
def cimenterie():
    """chaîne lisible de l'arrière (-x) vers l'avant (+x) :
       calcaire → concasseur → élévateur → tour de préchauffage (cyclones) → four rotatif → refroidisseur → presse à parpaings → palettes.
       Les fumées de la tour passent par un filtre avant la cheminée."""
    B = dalle(6.86, 4.86, joints=1.7)
    # 1. réception : tas de calcaire, trémie et concasseur
    tas(-1.55, -1.85, .42, .32, 'calcaire', 'tasCalc', 5, 5, y=B)
    cx, cz = -2.4, -1.6
    box(.8, .55, .7, cx, B, cz, 'jaune', .03, 'concasseur', seg=2)
    cyl(.42, .4, cx, B + .55, cz, 'acier', 4, .01, 'tremieC', r2=.22).rotation_euler[2] = math.pi / 4
    box(.3, .3, .2, cx + .5, B + .1, cz, 'vert', .02, 'moteurC'); cyl(.11, .06, cx + .4, B + .28, cz, 'noir', 14, 0, 'poulieC', 'x')
    # 2. tapis court jusqu'au pied de l'élévateur, élévateur à godets jusqu'en haut de la tour
    ex, ez = -2.4, -.16
    convoyeur((cx, B + .3, cz + .38), (ex, B + .42, ez - .2), .3, 'acier', False, True)
    box(.34, 4.15, .34, ex, B, ez, 'jaune', .02, 'elevateur'); box(.48, .38, .48, ex, B + 4.15, ez, 'jaune', .02, 'teteElev')
    for y in (1.0, 2.1, 3.2): poutre((ex, B + y, ez + .17), (ex, B + y, ez + .43), .05, .05, 'acier', 'attacheElev')
    tuyau([(ex, B + 4.3, ez + .2), (ex, B + 4.3, ez + .55), (ex, B + 3.75, ez + .78)], .07, 'acierC')
    # 3. tour de préchauffage : structure ouverte, trois planchers, cyclones en cascade, chambre d'entrée du four
    tx, tz = -2.4, .8
    for (dx, dz) in ((-.55, -.55), (.55, -.55), (-.55, .55), (.55, .55)): box(.1, 3.65, .1, tx + dx, B, tz + dz, 'acier', .01, 'poteauT')
    for y in (1.6, 2.6, 3.55):
        box(1.25, .07, 1.25, tx, B + y, tz, 'gris', .01, 'plancher'); garde_corps([(tx - .62, tz - .62), (tx + .62, tz - .62), (tx + .62, tz + .62), (tx - .62, tz + .62), (tx - .62, tz - .62)], B + y + .07, .3, 'jaune', .012)
    for (y, dz, r) in ((3.67, -.2, .2), (2.67, .18, .24), (1.67, -.15, .27)):  # chaque cyclone posé sur son plancher, cône sous le plancher
        cyl(r, .5, tx, B + y, tz + dz, 'acierC', 18, .01, 'cyclone'); cyl(r, .45, tx, B + y - .52, tz + dz, 'acierC', 18, .01, 'coneCy', r2=.06)
    tube([(tx + .15, B + 3.67 + .5, tz - .2), (tx + .15, B + 4.35, tz - .2)], .06, 'acierC', 'sortieCy')
    for (y0, z0, z1) in ((3.67, -.2, .18), (2.67, .18, -.15)): tube([(tx - .12, B + y0 - .5, tz + z0), (tx - .12, B + y0 - .75, tz + (z0 + z1) / 2), (tx - .12, B + y0 - .5 - .45, tz + z1)], .045, 'acierC', 'descente')
    box(.75, 1.15, .95, tx + .25, B, tz, 'betonF', .02, 'chambreFour')
    # 4. four rotatif incliné (descend vers l'avant) sur trois piles, bandages, couronne dentée et son moteur
    k0, k1 = (tx + .55, B + 1.12, tz), (1.62, B + .78, tz)
    for x in (-1.2, .05, 1.15):
        f = (x - k0[0]) / (k1[0] - k0[0]); y = k0[1] + (k1[1] - k0[1]) * f
        box(.5, y - B - .62, .72, x, B, tz, 'betonF', .03, 'pile')
        for o in (-.17, .17): cyl(.09, .14, x, y - .54, tz + o, 'acier', 12, .01, 'galet', 'x').location = G(x - .07, y - .54, tz + o)
    d = Vector(G(*k1)) - Vector(G(*k0)); L = d.length; q = d.to_track_quat('Z', 'Y').to_euler()
    o = cyl(.4, L, 0, 0, 0, 'orange', 28, .01, 'four'); o.location = G(*k0); o.rotation_euler = q
    for x in (-1.2, .05, 1.15):
        f = (x - k0[0]) / (k1[0] - k0[0]); p = [k0[i] + (k1[i] - k0[i]) * f for i in range(3)]
        tore(.43, .045, *p, 'acier', 28, 6, 'bandage').rotation_euler = q
    f = (.62 - k0[0]) / (k1[0] - k0[0]); p = [k0[i] + (k1[i] - k0[i]) * f for i in range(3)]
    tore(.46, .06, *p, 'acier', 36, 6, 'couronne').rotation_euler = q
    box(.45, .4, .4, p[0], B, tz - .78, 'vert', .02, 'moteurF')
    # 5. capot de sortie et refroidisseur à grilles (deux ventilateurs)
    box(.55, 1.35, 1.05, 1.78, B, tz, 'bardage', .02, 'capotS'); box(.6, .06, 1.1, 1.78, B + 1.35, tz, 'bleu', .01, 'capotT')
    box(1.0, .6, 1.0, 2.55, B, tz, 'gris', .02, 'refroidisseur'); box(1.04, .05, 1.04, 2.55, B + .6, tz, 'acierC', .01, 'refroidT')
    for z in (tz - .25, tz + .25): cyl(.17, .14, 2.65, B + .65, z, 'acier', 16, .01, 'ventilo'); cyl(.13, .02, 2.65, B + .79, z, 'grille', 16, 0, 'grilleV')
    # 6. tapis couvert du refroidisseur à la presse, halle de la presse à parpaings ouverte sur l'arrière
    convoyeur((2.6, B + .62, tz - .45), (2.65, B + 1.5, -1.05), .3, 'acier', True)
    hall(2.0, 3.3, -2.3, -1.0, B, 1.45, facade='bleu', ouvertures=(('-x', -2.05, -1.25, B, B + 1.0),), toitDetails=False)
    box(.6, .75, .5, 2.6, B, -1.65, 'jaune', .03, 'presse', seg=2); box(.24, .3, .24, 2.6, B + .75, -1.65, 'acier', .01, 'verin')
    tube([(2.65, B + 1.42, -1.1), (2.65, B + 1.1, -1.4), (2.6, B + 1.05, -1.6)], .06, 'acierC', 'goulotte')
    # 7. parpaings sur palettes, sortis de la presse
    for (x, z) in ((1.3, -1.95), (1.3, -1.1), (-.45, -.6)):
        box(.8, .1, .8, x, B, z, 'bois', .01, 'paletteB')
        for k in range(3):
            for i in range(3): box(.24, .18, .74, x - .26 + i * .26, B + .1 + k * .19, z, 'betonC', .01, 'parpaing')
    # fumées : de la tour vers un filtre à manches, puis la cheminée
    fx_, fz_ = -1.0, 1.95
    for (dx, dz) in ((-.3, -.25), (.3, -.25), (-.3, .25), (.3, .25)): box(.08, .6, .08, fx_ + dx, B, fz_ + dz, 'acier', 0, 'piedF')
    for dx in (-.2, .2): cyl(.2, .3, fx_ + dx, B + .3, fz_, 'gris', 4, .01, 'tremieF', r2=.32).rotation_euler[2] = math.pi / 4
    box(.85, 1.4, .7, fx_, B + .6, fz_, 'bardage', .02, 'filtre'); box(.9, .06, .75, fx_, B + 2.0, fz_, 'bleu', .01, 'filtreT')
    tuyau([(tx + .15, B + 4.35, tz - .2), (tx + .15, B + 4.35, fz_), (fx_, B + 4.35, fz_), (fx_, B + 2.06, fz_)], .1, 'acierC')
    tuyau([(fx_ + .43, B + 1.5, fz_), (-.1, B + 1.5, fz_)], .1, 'acierC')
    cheminee(.15, fz_, B, .22, 4.6, nom='chemC')
    # local de commande (vitré, face au four)
    hall(-.95, .3, -2.25, -1.35, B, 1.05, facade='bleu', toitDetails=False)
    for x in (-.65, 0.): box(.3, .32, .05, x, B + .5, -1.32, 'vitre', .01, 'fenetre')
    box(.05, .78, .38, -.98, B, -1.8, 'bleuF', .01, 'porte')
    lampe_murale(-.35, B + .9, -1.33, 'z')
    borne(3.3, -.6, B); borne(3.3, .1, B)


def sheds(x0, x1, z0, z1, top, n=3, h=.55):
    """toit en sheds : n dents, pente vers +x, vitrage vertical tourné vers -x"""
    w = (x1 - x0) / n
    for i in range(n):
        xa = x0 + i * w
        prisme([(xa, top), (xa + w, top), (xa, top + h)], z0 - .05, z1 + .05, 'toit', 'shed', .01)
        box(.04, h - .08, z1 - z0 - .1, xa - .005, top + .04, (z0 + z1) / 2, 'vitre', 0, 'vitrage')
        m = box(.05, h - .06, .04, xa - .02, top + .03, z0 + .3, 'acierC', 0, 'meneau'); reseau(m, max(1, int((z1 - z0 - .4) / .5)) + 1, dz=(z1 - z0 - .6) / max(1, int((z1 - z0 - .4) / .5)))
def bras_robot(x, z, y0, nom='Bras', angle=0, m='orange'):
    cyl(.2, .1, x, y0, z, 'acier', 16, .01, 'socleR')
    e = vide(nom, x, y0 + .1, z)
    pieces = [cyl(.15, .2, x, y0 + .1, z, m, 16, .015, 'tourR'), poutre((x, y0 + .25, z), (x + .15, y0 + .85, z), .12, .14, m, 'bras1', .02),
              sphere(.09, x + .15, y0 + .85, z, 'acier', 12, 6, 'coude'), poutre((x + .15, y0 + .85, z), (x + .62, y0 + .7, z), .1, .1, m, 'bras2', .02),
              cyl(.05, .18, x + .62, y0 + .52, z, 'acier', 10, 0, 'poignet'), box(.1, .06, .16, x + .62, y0 + .46, z, 'noir', .01, 'pince')]
    for o in pieces: enfant(o, e)
    e.rotation_euler[2] = angle
    return e
def obus(x, y, z, couche=False):
    if couche:
        cyl(.06, .3, x - .15, y + .06, z, 'laiton', 12, .005, 'douille', 'x'); cyl(.058, .1, x + .15, y + .06, z, 'vertF', 12, 0, 'ogive', 'x', r2=.015)
    else:
        cyl(.06, .3, x, y, z, 'laiton', 12, .005, 'douille'); cyl(.058, .12, x, y + .3, z, 'vertF', 12, 0, 'ogive', r2=.012)
def caisse_obus(x, y, z, ry=0):
    box(.5, .24, .32, x, y, z, 'vertF', .015, 'caisseO', ry); box(.52, .04, .34, x, y + .17, z, 'jaune', 0, 'bandeO', ry)

# ---------------------------------------------------------------- assembleuse I (6 × 5)
def assembleuse1():
    B = dalle(5.86, 4.86, joints=1.9)
    x0, x1, z0, z1 = -2.6, 1.0, -2.0, 1.6
    top = hall(x0, x1, z0, z1, B, 2.0, facade='vertF', ouvertures=(('+x', -.9, .5, B, B + 1.5),), toitDetails=False)
    sheds(x0, x1, z0, z1, top, 3, .55)
    # porte relevée à moitié et intérieur
    for o in (-.95, .55): box(.1, 1.6, .1, x1 + .05, B, o, 'jaune', .02, 'cadreP')
    box(.12, .16, 1.6, x1 + .05, B + 1.5, -.2, 'jaune', .02, 'linteau')
    for i in range(5): box(.04, .1, 1.4, x1 + .02, B + 1.0 + i * .1, -.2, 'lame', .01, 'lame')
    box(.9, .02, 1.4, x1 - .5, B, -.2, 'betonF', 0, 'solInt'); box(.05, 1.5, 1.4, x1 - .95, B, -.2, 'inter', 0, 'murInt')
    box(.5, .5, .9, x1 - .5, B, -.3, 'vert', .02, 'machineInt'); box(.7, .02, .5, x1 - .6, B + 1.45, -.2, 'lampe', 0, 'neon')
    # aire de travail : bras robot sur un établi, caisses d'obus, râtelier
    box(.9, .45, .55, 2.0, B, -.6, 'gris', .02, 'etabli'); box(.94, .04, .6, 2.0, B + .45, -.6, 'acierC', .01, 'plateauE')
    bras_robot(2.0, -1.05, B, 'Bras', .4)
    for k in range(3): obus(1.75 + k * .14, B + .49, -.6)
    for i, (x, z) in enumerate(((2.2, .5), (2.2, 1.05), (1.6, 1.6))):
        box(.8, .1, .8, x, B, z, 'bois', .01, 'palette')
        for k in range(2): caisse_obus(x, B + .1 + k * .25, z - .17); caisse_obus(x, B + .1 + k * .25, z + .17)
    # appentis du compresseur à l'arrière
    box(.9, .05, 1.5, -2.9 + .05, B + 1.3, -.8, 'toit', .01, 'appentis') if False else None
    cyl(.22, .9, -2.85 + .55, B + .32, 2.1, 'rouge', 16, .02, 'reservoir', 'x').location = G(-2.4, B + .32, 2.05)
    for x in (-2.25, -1.6): box(.06, .12, .3, x, B, 2.05, 'acier', 0, 'berceau')
    box(.45, .35, .35, -1.3, B, 2.05, 'vert', .02, 'compresseur')
    tuyau([(-1.3, B + .35, 2.05), (-1.3, B + 1.2, 2.05), (-1.3, B + 1.2, z1 + .04)], .025, 'acierC', False)
    # ventilations sur le toit, conduit, lampes
    for x in (-2.0, -.8): cyl(.14, .25, x + .3, top + .1, -1.4, 'acierC', 14, .01, 'ventil'); 
    lampe_murale(x1 + .1, B + 1.85, -1.4, 'x'); lampe_murale(x1 + .1, B + 1.85, 1.1, 'x')
    borne(x1 + .45, -1.15, B); borne(x1 + .45, .75, B)
    box(.5, .8, .25, -.4, B, z0 - .17, 'gris', .02, 'armoire')

# ---------------------------------------------------------------- assembleuse (6 × 6)
def assembleuse():
    B = dalle(5.86, 5.86, joints=1.95)
    x0, x1, z0, z1 = -2.7, .7, -2.7, 2.2
    top = hall(x0, x1, z0, z1, B, 2.5, facade='bleu', ouvertures=(('+x', -2.1, -.5, B, B + 1.9), ('+x', .5, 1.6, B + .9, B + 1.5)), toitDetails=False)
    sheds(x0, x1, z0, z1, top, 4, .6)
    for o in (-2.15, -.45): box(.12, 2.0, .12, x1 + .05, B, o, 'jaune', .02, 'cadreP')
    box(.14, .16, 1.85, x1 + .05, B + 1.9, -1.3, 'jaune', .02, 'linteau')
    box(1.0, .02, 1.6, x1 - .55, B, -1.3, 'betonF', 0, 'solInt'); box(.05, 1.9, 1.6, x1 - 1.05, B, -1.3, 'inter', 0, 'murInt')
    box(.8, .02, 1.4, x1 - .65, B + 1.86, -1.3, 'lampe', 0, 'neon')
    box(.6, .5, .5, x1 - .6, B, -1.65, 'caisseB', .02, 'chariot'); box(.4, .4, .4, x1 - .55, B, -.85, 'orange', .02, 'moteurInt')
    box(.05, .6, 1.1, x1 + .02, B + .9, 1.05, 'vitre', .01, 'vitreBureau')
    # baie extérieure : pont roulant (portique), bras robots, moteurs prêts
    for z in (-2.5, 1.9):
        for x in (1.05, 2.75): box(.14, 2.4, .14, x, B, z, 'jaune', .02, 'poteauPR')
        box(1.9, .2, .18, 1.9, B + 2.4, z, 'jaune', .02, 'pouttreRoul')
    box(.24, .22, 4.6, 1.9, B + 2.6, -.3, 'jaune', .02, 'poutrePont')
    cha = box(.4, .2, .3, 1.9, B + 2.45, -.6, 'acier', .02, 'chariotPont')
    co = vide('Coulisse', 1.9, B + 2.0, -.6)
    cyl(.015, 1.15, 1.9, B + 1.3, -.6, 'acier', 6, 0, 'cable')  # câble fixe : il entre dans le moufle à toutes les hauteurs
    for o in (box(.16, .1, .1, 1.9, B + 1.5, -.6, 'jaune', .01, 'moufle'),
              box(.5, .35, .5, 1.9, B + 1.1, -.6, 'orange', .02, 'moteurSusp'), cyl(.1, .3, 2.0, B + 1.2, -.6, 'acier', 12, .01, 'carterM', 'x')):
        enfant(o, co)
    for x in (1.1, 2.8): box(.4, .45, .4, x, B, .55, 'gris', .02, 'socleBras')
    bras_robot(1.1, .55, B + .45, 'Bras1', 0); bras_robot(2.8, .55, B + .45, 'Bras2', math.pi)
    box(.8, .5, .5, 1.95, B, .55, 'gris', .02, 'gabarit'); box(.45, .35, .4, 1.95, B + .5, .55, 'orange', .02, 'moteurG')
    for i, z in enumerate((-2.0, -1.2)):
        box(.8, .1, .8, 2.45, B, z, 'bois', .01, 'palette'); box(.55, .45, .5, 2.45, B + .1, z, 'orange', .03, 'moteur', seg=2)
        cyl(.14, .22, 2.7, B + .3, z, 'acier', 14, .01, 'arbre', 'x'); box(.6, .06, .55, 2.45, B + .55, z, 'vertF', .01, 'socleM')
    # bureau d'angle, climatiseurs sur le toit, lampes, bornes
    for (x, z) in ((-2.0, -1.8), (-.4, 1.4)): box(.6, .35, .45, x, top + .05, z, 'blanc', .03, 'clim'); cyl(.15, .02, x, top + .41, z, 'grille', 16, 0, 'helice')
    lampe_murale(x1 + .12, B + 2.3, .2, 'x'); lampe_murale(x1 + .12, B + 2.3, 1.9, 'x')
    for z in (-2.3, -.25, 2.4): borne(2.85, z, B)
    tuyau([(x0 - .04, B + 1.8, -.5), (x0 - .3, B + 1.8, -.5), (x0 - .3, B, -.5)], .04, 'acierC')
    cuve(-2.4, 2.55, B, .22, .9, 'blanc', 1, 'dome', 'cuveAir')

# ---------------------------------------------------------------- éolienne (4 × 4)
def pale(longueur, corde):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        t = v.co.z + .5   # 0 au pied, 1 au bout
        w = corde * (1 - .72 * t) * (.6 if t < .08 else 1); e = .06 * (1 - .7 * t)
        v.co = Vector((v.co.x * e + .03 * t * (v.co.y > 0), v.co.y * w, t * longueur))
    o = obj_bm(bm, 'pale', M['blanc']); bevel(o, .01); return o
def eolienne():
    B = .14
    cyl(1.75, .14, 0, 0, 0, 'beton', 32, .02, 'dalle'); cyl(.62, .38, 0, B, 0, 'betonF', 24, .02, 'massif')
    HT = 6.6; Y = B + .38
    cyl(.3, HT, 0, Y, 0, 'blanc', 24, .01, 'mat', r2=.16)
    for f in (.0, .33, .66): cyl(.3 - .14 * f + .006, .02, 0, Y + HT * f + .01, 0, 'peinture', 24, 0, 'bride', r2=.3 - .14 * f + .004)
    box(.05, .5, .26, .29, Y + .02, 0, 'gris', .01, 'porteMat'); box(.25, .04, .5, .45, Y - .02, 0, 'acierC', .01, 'marchePM')
    # escalier du massif : marches qui descendent vers l'extérieur, portées par deux limons
    for i in range(3): box(.2, .04, .45, .72 + i * .2, Y - .02 - (i + 1) * .12, 0, 'acierC', 0, 'marche')
    for s_ in (-.245, .245): poutre((.6, Y, s_), (1.28, B, s_), .03, .1, 'acier', 'limon')
    NY = Y + HT
    nac = vide('Nacelle', 0, NY, 0)
    cyl(.2, .12, 0, NY - .06, 0, 'acierC', 16, 0, 'pivotN')
    box(1.3, .48, .5, -.2, NY + .02, 0, 'blanc', .08, 'nacelle', seg=3); box(.5, .04, .3, -.45, NY + .5, 0, 'acierC', .01, 'trappeN')
    cyl(.025, .3, -.75, NY + .5, 0, 'acierC', 6, 0, 'anemo'); sphere(.035, -.75, NY + .82, 0, 'feu', 8, 6, 'feuN')
    rot = vide('Rotor', .55, NY + .26, 0)
    o = sphere(.24, .55, NY + .26, 0, 'blanc', 18, 10, 'moyeu', (1.4, 1, 1)); enfant(o, rot)
    for i in range(3):
        p = pale(2.8, .32); p.parent = rot; p.location = (.05, 0, 0); p.rotation_euler = (math.radians(i * 120), math.radians(4), 0)
    # transformateur élévateur au pied : socle, cuve à radiateurs, trois traversées isolées, câble enterré vers le mât
    tx_, tz_ = 1.0, 1.0
    box(.75, .1, .6, tx_, B, tz_, 'betonF', .02, 'socleT')
    box(.46, .5, .36, tx_, B + .1, tz_, 'vertF', .02, 'cuveT'); box(.5, .04, .4, tx_, B + .6, tz_, 'vertF', .01, 'couvercleT')
    for s_ in (-1, 1):
        box(.012, .4, .26, tx_ + s_ * .235, B + .15, tz_, 'vertF', 0, 'radiateur')
        for k in range(5): box(.08, .4, .012, tx_ + s_ * .27, B + .15, tz_ - .12 + k * .06, 'vertF', 0, 'ailetteT')
    for k in (-.12, 0, .12):
        cyl(.03, .08, tx_ + .08, B + .64, tz_ + k, 'acier', 8, 0, 'traversee')
        cyl(.02, .15, tx_ + .08, B + .7, tz_ + k, 'blanc', 8, 0, 'coeurT')
        for j in range(3): cyl(.045, .025, tx_ + .08, B + .72 + j * .04, tz_ + k, 'blanc', 10, 0, 'isolT')
    cyl(.07, .12, tx_ - .1, B + .64, tz_ + .08, 'acierC', 10, .005, 'conservateur', 'z')
    box(.14, .1, .012, tx_, B + .35, tz_ - .186, 'jaune', 0, 'danger')
    box(.02, .3, .26, tx_ + .32, B + .1, tz_ - .05, 'gris', .01, 'coffretT')
    tube([(tx_ - .1, B + .25, tz_ - .18), (tx_ - .1, B + .02, tz_ - .3), (.3, B + .02, .3)], .03, 'noir', 'cableT')
    for a in range(0, 360, 30):
        r = 1.65; x, z = r * math.cos(math.radians(a)), r * math.sin(math.radians(a))
        if 15 < a < 45 or (a == 0): continue
        cyl(.025, .5, x, B - .1, z, 'acierC', 6, 0, 'poteauC')
    garde_corps([(1.65 * math.cos(math.radians(a)), 1.65 * math.sin(math.radians(a))) for a in range(60, 361, 30)], B - .1, .45, 'acierC', .012)

# ---------------------------------------------------------------- centrale au charbon (6 × 6)
def centrale():
    B = dalle(5.86, 5.86, joints=1.95)
    # salle des chaudières en briques, grandes baies, toit à deux pans et lanterneau
    x0, x1, z0, z1, H = -2.5, .7, -2.5, .5, 2.9
    box(x1 - x0, .25, z1 - z0, (x0 + x1) / 2, B, (z0 + z1) / 2, 'betonF', .02, 'soubassement')
    box(x1 - x0, H - .25, z1 - z0, (x0 + x1) / 2, B + .25, (z0 + z1) / 2, 'brique', .01, 'murs')
    for (x, z) in ((x0, z0), (x0, z1), (x1, z0), (x1, z1)): box(.24, H + .05, .24, x, B, z, 'briqueF', .01, 'contrefort')
    for z in (-1.9, -1.0, -.1):
        box(.06, 1.5, .5, x1 + .01, B + .7, z, 'vitre', .01, 'baie'); box(.08, .1, .62, x1 + .02, B + .64, z, 'betonC', .01, 'appui')
        box(.08, .12, .6, x1 + .02, B + 2.22, z, 'betonC', .01, 'linteau'); box(.07, 1.5, .03, x1 + .03, B + .7, z, 'acier', 0, 'meneau')
        box(.07, .03, .5, x1 + .03, B + 1.45, z, 'acier', 0, 'traverse')
    for x in (-1.9, -.9, .1):
        box(.5, 1.5, .06, x, B + .7, z0 - .01, 'vitre', .01, 'baie'); box(.62, .1, .08, x, B + .64, z0 - .02, 'betonC', .01, 'appui'); box(.6, .12, .08, x, B + 2.22, z0 - .02, 'betonC', .01, 'linteau')
    prisme([(z0 - .15, B + H), (z1 + .15, B + H), ((z0 + z1) / 2, B + H + 1.0)], x0 - .15, x1 + .15, 'toit', 'toitCh', .01, 'x')
    prisme([((z0 + z1) / 2 - .35, B + H + .7), ((z0 + z1) / 2 + .35, B + H + .7), ((z0 + z1) / 2 + .35, B + H + 1.05), ((z0 + z1) / 2, B + H + 1.25), ((z0 + z1) / 2 - .35, B + H + 1.05)], x0 + .3, x1 - .3, 'acierC', 'lanterneau', .01, 'x')
    box(.05, .7, .38, x1 + .02, B, -.55 + .0, 'bleuF', .01, 'porte') if False else None
    # cheminée
    cheminee(-1.75, 1.75, B, .42, 6.3)
    tuyau([(-1.0, B + 2.2, .55), (-1.0, B + 2.2, 1.75), (-1.4, B + 2.2, 1.75)], .16, 'rouille')
    # trémie à charbon sur pieds, tas, tapis vers la chaudière
    hx, hz = 1.85, -1.6
    for (dx, dz) in ((-.45, -.45), (.45, -.45), (-.45, .45), (.45, .45)): box(.1, 1.5, .1, hx + dx, B, hz + dz, 'jaune', .01, 'pied')
    prisme([(-.55, B + 1.5), (.55, B + 1.5), (.15, B + 1.0), (-.15, B + 1.0)], hx - .55, hx + .55, 'jaune', 'tremie', .01, 'x') if False else None
    o = cyl(.6, .8, hx, B + 1.0, hz, 'jaune', 4, .01, 'tremie', r2=.75); o.rotation_euler[2] = math.pi / 4
    tas(hx, hz, .5, .32, 'charbon', 'charbonT', 2).location = G(hx, B + 1.8, hz)
    convoyeur((hx - .5, B + 1.0, hz), (x1 + .05, B + 2.4, hz), .3, 'acier', True, False)
    tas(2.2, -.3, .7, .5, 'charbon', 'tasCh', 7, 8, y=B)
    # salle des machines (bardage) à droite derrière, conduites
    top = hall(.9, 2.7, .55, 2.6, B, 2.2, facade='bleu')
    for z in (1.75, 2.3): box(.5, .3, .5, 2.2, top, z, 'blanc', .03, 'aero'); cyl(.18, .02, 2.2, top + .3, z, 'grille', 16, 0, 'grilleA')
    tuyau([(x1 + .05, B + 1.9, .3), (1.3, B + 1.9, .3), (1.3, B + 1.9, .6)], .1, 'acierC')
    tuyau([(x1 + .05, B + 1.5, .3), (1.8, B + 1.5, .3), (1.8, B + 1.5, .6)], .07, 'rouge')
    # transformateurs et isolateurs
    for z in (1.15, 1.95):
        box(.55, .6, .45, -.3, B, z, 'gris', .03, 'transfo'); g = box(.02, .45, .04, -.02, B + .08, z - .18, 'grille', 0, 'ailette'); reseau(g, 7, dz=.06)
        for dz in (-.13, 0, .13): cyl(.035, .25, -.3, B + .6, z + dz, 'blanc', 10, 0, 'isolateur'); sphere(.04, -.3, B + .87, z + dz, 'acierC', 8, 4, 'borne')
    for (x, z) in ((-.75, .75), (.15, .75), (.15, 2.45), (-.75, 2.45)): cyl(.03, .7, x, B, z, 'acierC', 6, 0, 'piquet')
    garde_corps([(-.75, .75), (.15, .75), (.15, 2.45), (-.75, 2.45), (-.75, .75)], B, .6, 'acierC', .01)
    box(.06, .9, .45, x1 + .02, B, .2, 'bleuF', .01, 'porteCh'); lampe_murale(x1 + .05, B + 1.2, .2, 'x')
    for z in (-2.3, .1): borne(2.6, z, B)

# ---------------------------------------------------------------- poteau électrique (1 × 1)
def poteau():
    cyl(.09, 4.2, 0, 0, 0, 'bois2', 12, .01, 'poteau', r2=.07)
    box(.1, .1, 1.1, 0, 3.85, 0, 'bois2', .01, 'traverse')
    for z in (-.45, 0, .45):
        cyl(.012, .1, 0, 3.95, z, 'acier', 6, 0, 'tige'); cyl(.045, .12, 0, 4.03, z, 'vitre', 12, .01, 'isolateur', r2=.03); cyl(.05, .02, 0, 4.07, z, 'vitre', 12, 0, 'jupe')
    poutre((0, 3.5, 0), (0, 3.85, .4), .03, .03, 'acier', 'jambe'); poutre((0, 3.5, 0), (0, 3.85, -.4), .03, .03, 'acier', 'jambe')
    box(.05, .12, .1, .08, 2.2, 0, 'jaune', 0, 'plaque')
    cyl(.15, .02, 0, 0, 0, 'terre', 12, 0, 'pied')

# ---------------------------------------------------------------- pylône haute tension (1 × 1)
def pylone():
    box(.95, .1, .95, 0, 0, 0, 'beton', .02, 'socle')
    P = treillis(.4, .1, 6.6, .12, 'galva', .055, 7)
    for (y, L) in ((5.2, 1.0), (6.1, .8)):
        for s_ in (-1, 1):
            poutre((0, y, -.15 * s_), (0, y, s_ * L), .05, .05, 'galva', 'console'); poutre((0, y + .35, -.12 * s_), (0, y, s_ * L), .04, .04, 'galva', 'tirant')
            for k in range(5): cyl(.04, .03, 0, y - .1 - k * .07, s_ * L, 'vitre', 12, 0, 'disque')
            cyl(.012, .45, 0, y - .45, s_ * L, 'acier', 6, 0, 'tige')
    box(.22, .05, .22, 0, 6.56, 0, 'galva', .01, 'chapeau'); poutre((0, 6.6, 0), (0, 7.3, 0), .05, .05, 'galva', 'pointe'); cyl(.03, .02, 0, 7.3, 0, 'galva', 6, 0, 'tete')
    box(.12, .16, .02, .3, 1.0, 0, 'rouge', 0, 'panneau'); box(.06, .06, .021, .3, 1.05, 0, 'jaune', 0, 'eclair')

# ---------------------------------------------------------------- aire de stockage (5 × 4)
def rayonnage(x, z, L, niveaux=3, h=.62):
    """rayonnage à palettes le long de x"""
    n = max(1, int(L / 1.0))
    for i in range(n + 1):
        xx = x - L / 2 + i * L / n
        for o in (-.32, .32): box(.06, niveaux * h + .2, .06, xx, .14, z + o, 'orange', .01, 'montant')
        for k in range(niveaux): poutre((xx, .14 + k * h * 0 + .3 + k * h, z - .32), (xx, .14 + .3 + k * h + .5, z + .32), .03, .03, 'orange', 'diag')
    for k in range(niveaux):
        y = .14 + .25 + k * h
        for o in (-.32, .32): box(L, .07, .05, x, y, z + o, 'bleu', .01, 'lisse')
    R = rnd(int(x * 7 + z * 3))
    for k in range(niveaux):
        for i in range(n):
            if R.random() < .2: continue
            xx = x - L / 2 + (i + .5) * L / n; palette(xx, .14 + .32 + k * h, z, R.choice(('caisse', 'caisse', 'tole', 'sacs', 'lingots')), R.randint(0, 99))
def stockage():
    B = dalle(4.86, 3.86, m='asphalte', joints=0)
    for x in (-2.0, -.6, .8): box(.05, .01, 3.5, x, B, 0, 'peinture', 0, 'marquage')
    box(4.6, .01, .06, 0, B, 1.85, 'jaune', 0, 'ligne'); box(4.6, .01, .06, 0, B, -1.85, 'jaune', 0, 'ligne')
    rayonnage(-.9, -1.35, 3.0); rayonnage(-.9, -.15, 3.0)
    # conteneurs
    def conteneur(x, z, m, y=B, ry=0):
        box(2.0, .8, .8, x, y, z, m, .02, 'conteneur', ry)
        o = box(.04, .7, .78, x - 1.0, y + .05, z, m, 0, 'ondes', ry)
        for k in range(18): box(.03, .7, .02, x - .9 + k * .1, y + .05, z + .41, m, 0, 'onde', ry)
        for o in (-.15, .15): box(.02, .72, .02, x + 1.01, y + .04, z + o, 'acier', 0, 'verrou', ry)
    conteneur(-.9, 1.25, 'rouge'); conteneur(-.9, 1.25, 'caisseB', B + .8)
    # chariot élévateur
    fx, fz = 1.4, .9
    box(.6, .3, .42, fx, B + .08, fz, 'jaune', .04, 'chassisF', seg=2); box(.35, .25, .4, fx - .15, B + .38, fz, 'jaune', .03, 'capotF')
    for (dx, dz) in ((-.2, -.21), (.2, -.21), (-.2, .21), (.2, .21)): cyl(.09, .07, fx + dx, B + .09, fz + dz * 1.05, 'caout', 14, .01, 'roue', 'z')
    for o in (-.18, .18): box(.04, 1.2, .04, fx + .32, B + .1, fz + o, 'acier', 0, 'cadreF'); box(.04, .04, .5, fx + .32, B + .1, fz + o * 0, 'acier', 0, 'traverseF') if o > 0 else None
    for o in (-.12, .12): box(.5, .03, .07, fx + .59, B + .15, fz + o, 'acier', 0, 'fourche')
    poutre((fx - .25, B + .55, fz - .18), (fx + .08, B + 1.1, fz - .18), .03, .03, 'acier', 'arceau'); poutre((fx - .25, B + .55, fz + .18), (fx + .08, B + 1.1, fz + .18), .03, .03, 'acier', 'arceau')
    box(.4, .03, .4, fx - .07, B + 1.1, fz, 'acier', 0, 'toitF'); box(.2, .08, .25, fx - .2, B + .63, fz, 'noir', .02, 'siege'); box(.05, .22, .25, fx - .3, B + .66, fz, 'noir', .02, 'dossier')
    palette(1.9, B, -.6, 'tole', 1); palette(1.9, B, -1.5, 'caisse', 2); palette(1.0, B, -.6, 'sacs', 3)
    # lampadaire, bornes, petite cabane
    cyl(.04, 2.6, 2.25, B, 1.6, 'acier', 8, 0, 'lampadaire'); box(.4, .07, .14, 2.12, B + 2.6, 1.6, 'acier', .01, 'tete'); box(.34, .015, .1, 2.12, B + 2.59, 1.6, 'lampe', 0, 'ampoule')
    for z in (-1.7, .3): borne(2.3, z, B)

# ---------------------------------------------------------------- canon de défense (3 × 3)
def canon():
    B = .14
    o = cyl(1.42, B, 0, 0, 0, 'beton', 8, .02, 'socle'); o.rotation_euler[2] = math.pi / 8
    o = cyl(1.0, .45, 0, B, 0, 'betonF', 8, .03, 'casemate'); o.rotation_euler[2] = math.pi / 8
    for i in range(8):
        a = i * math.pi / 4 + math.pi / 8; box(.32, .02, .1, math.cos(a) * 1.2, B, math.sin(a) * 1.2, 'jaune', 0, 'chevron', a)
    cyl(.72, .1, 0, B + .45, 0, 'acier', 32, .01, 'couronne')
    Y = B + .55
    tour = vide('Tourelle', 0, Y, 0)
    pieces = [prisme([(-.65, 0), (.45, 0), (.62, .28), (.35, .62), (-.55, .62), (-.7, .3)], -.5, .5, 'vertF', 'caisson', .03),
              box(.5, .05, .7, -.15, .62, 0, 'acier', .01, 'trappe'), cyl(.12, .1, -.25, .67, .2, 'acier', 12, .01, 'episcope')]
    for s_ in (-.16, .16):
        pieces += [cyl(.12, .35, .45, .35, s_, 'acier', 16, .01, 'mantelet', 'x'), cyl(.055, 1.4, .75, .35, s_, 'acier', 14, .005, 'tube', 'x'),
                   cyl(.08, .16, 2.12, .35, s_, 'noir', 12, .01, 'frein', 'x'), cyl(.065, .3, .75, .35, s_, 'acierC', 14, 0, 'manchon', 'x')]
    pieces += [box(.25, .12, .25, -.6, .62, -.25, 'acier', .01, 'boiteRadar')]
    for p in pieces: p.location = p.location + G(0, Y, 0); enfant(p, tour)
    # radar sur mât (tourne)
    cyl(.05, 1.2, -.95, B, -.95, 'acierC', 8, 0, 'matR')
    par = vide('Parabole', -.95, B + 1.2, -.95)
    for p in (box(.08, .5, .7, -.95, B + 1.15, -.95, 'gris', .01, 'antenne'), box(.1, .1, .1, -.95, B + 1.1, -.95, 'acier', 0, 'pivotR')): enfant(p, par)
    # sacs de sable et caisses d'obus
    # muret de sacs de sable en arc : sacs posés en long, rang du dessus décalé d'un demi-sac
    for i in range(7):
        a = math.radians(196 + i * 16); box(.34, .14, .2, math.cos(a) * 1.25, B, math.sin(a) * 1.25, 'creme', .05, 'sac', -a + math.pi / 2, 2)
    for i in range(6):
        a = math.radians(204 + i * 16); box(.34, .14, .2, math.cos(a) * 1.25, B + .13, math.sin(a) * 1.25, 'creme', .05, 'sac', -a + math.pi / 2, 2)
    caisse_obus(.9, B, -.9, .7); caisse_obus(.95, B + .25, -.85, .9); caisse_obus(1.25, B, -.3, 1.3)
    enfant(sphere(.05, -.95, B + 1.68, -.95, 'feu', 8, 6, 'feuR'), par)


# ---------------------------------------------------------------- site de lancement (20 × 18) et fusée en six étages
def tremie_site(x, z, ry, L, B):
    """trémie sur pieds et son petit tapis vers le hall (dans le repère tourné de ry)"""
    c, s_ = math.cos(ry), math.sin(ry)
    P = lambda u, v: (x + u * c - v * s_, z + u * s_ + v * c)
    for (a, b) in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)): px, pz = P(a, b); box(.1, 1.25, .1, px, B, pz, 'acier', .01, 'piedTr')
    box(1.15, .1, 1.15, x, B + 1.15, z, 'acier', .01, 'cadreTr', -ry)
    o = cyl(.82, .85, x, B + 1.25, z, 'galva', 4, .01, 'tremie', r2=.24); o.rotation_euler = (math.pi, 0, math.pi / 4 - ry); o.location = G(x, B + 2.1, z)
    box(1.18, .08, 1.18, x, B + 2.1, z, 'jaune', .01, 'bordTr', -ry)
    a0, a1 = P(.35, 0), P(.35 + L, 0); convoyeur((a0[0], B + .85, a0[1]), (a1[0], B + .85, a1[1]), .5, 'acier')
def site():
    B = dalle(19.9, 17.9, m='betonC', joints=2.5)
    RX, RZ, PY = 4., -.5, B + 1.12
    for i in range(9): box(.9, .02, .22, -1.5 + i * 1.15, B, -8.35, 'jaune' if i % 2 == 0 else 'noir', 0, 'bande')
    t = texte('01', 1.2, -.4, B + .005, -6.3, 'peinture', .004, 0, 'numero', 0, 4); t.rotation_euler = (0, 0, math.pi / 2)
    tore(4.3, .06, RX, B + .01, RZ, 'jaune', 64, 4, 'cercle').scale = (1, 1, .25)
    # hall d'assemblage, grande porte, emblème
    hx0, hx1, hz0, hz1 = -7.2, -2.4, -5.4, 3.6
    box(hx1 - hx0, .9, hz1 - hz0, (hx0 + hx1) / 2, B, (hz0 + hz1) / 2, 'betonF', .03, 'soubassement')
    top = hall(hx0, hx1, hz0, hz1, B + .9, 7.5, facade='bleu', bandeau=.7, ouvertures=(('+x', RZ - 1.45, RZ + 1.45, B + .9, B + 8.0),))
    for i in range(4): box(.08, .62, 2.8, hx1 + .03, B + 5.5 + i * .62, RZ, 'lame', .01, 'lamePorte')  # porte relevée : lames jointives sous le linteau
    box(.05, 5.2, 2.8, hx1 - .02, B + .3, RZ, 'inter', 0, 'fondPorte')
    for o in (-1.55, 1.55): box(.22, 8.0, .26, hx1 + .06, B, RZ + o, 'jaune', .02, 'cadreGP')
    box(.22, .3, 3.36, hx1 + .06, B + 7.95, RZ, 'jaune', .02, 'linteauGP')
    cyl(1.3, .05, (hx0 + hx1) / 2, B + 5.0, hz1 + .06, 'bleuF', 32, .01, 'embleme', 'z'); tore(1.3, .07, (hx0 + hx1) / 2, B + 5.0, hz1 + .1, 'jaune', 40, 6, 'emblemeB', 'z')
    prisme([(0, 1.0), (.35, .3), (.3, -.65), (-.3, -.65), (-.35, .3)], hz1 + .09, hz1 + .14, 'blanc', 'fuseeE') if False else None
    e = prisme([(-.3, -.7), (.3, -.7), (.36, .3), (0, 1.0), (-.36, .3)], 0, .06, 'blanc', 'fuseeE'); e.location = G((hx0 + hx1) / 2, B + 5.0, hz1 + .08); e.rotation_euler = (0, 0, 0)
    texte('SITE DE LANCEMENT', .42, (hx0 + hx1) / 2, top - .38, hz1 + .1, 'blanc', .02, -math.pi / 2, 'enseigne', .002)
    for k in range(4): cyl(.16, .3, hx0 + 1.0 + k * 1.0, top - .07, hz0 + 2.0, 'acierC', 14, .01, 'ventH'); cyl(.22, .04, hx0 + 1.0 + k * 1.0, top + .23, hz0 + 2.0, 'acierC', 14, .005, 'chapeauH')
    box(1.0, .6, .7, hx1 - 1.0, top - .07, hz1 - 1.5, 'blanc', .03, 'climH')
    # rails du hall au pas de tir
    for o in (-.7, .7): box(4.4, .07, .12, -.2, B, RZ + o, 'acierC', .01, 'rail')
    t = box(.18, .05, 1.8, -2.1, B, RZ, 'bois2', .01, 'traverse'); reseau(t, 9, dx=.5)
    # pas de tir octogonal, plateau, trou des flammes, crampons, escalier
    o = cyl(3.0, .95, RX, B, RZ, 'beton', 8, .04, 'pasDeTir'); o.rotation_euler[2] = math.pi / 8
    cyl(2.55, .17, RX, B + .95, RZ, 'acier', 32, .01, 'plateau'); cyl(1.08, .02, RX, PY, RZ, 'noir', 24, 0, 'trou')
    for k in range(4):
        a = k * math.pi / 2; box(.42, .42, .26, RX + math.cos(a) * 1.21, PY, RZ + math.sin(a) * 1.21, 'acier', .03, 'crampon', -a)  # entre les ailerons, serrés contre la jupe
    garde_corps([(RX - 2.4, RZ - 1.2), (RX - 2.4, RZ + 1.2)], PY, .45)
    for i in range(5): box(.3, .04, .9, RX - 2.95 - i * .26, B + .95 - (i + 1) * .19, RZ + 2.0, 'acier', .005, 'marche')
    for o in (-.47, .47): poutre((RX - 2.7, B + .95, RZ + 2.0 + o), (RX - 4.25, B, RZ + 2.0 + o), .04, .14, 'acier', 'limon')
    # carneau des flammes vers l'avant et déflecteur
    box(6.2, .03, 2.3, RX + 5.6, B, RZ, 'noir', 0, 'fondCarneau')
    for o in (-1.3, 1.3): box(6.2, .55, .3, RX + 5.6, B, RZ + o, 'betonF', .03, 'muretC')
    prisme([(RX + 2.6, B), (RX + 4.6, B), (RX + 2.6, B + .7)], RZ - 1.15, RZ + 1.15, 'acier', 'deflecteur', .02)
    # tour de lancement en treillis rouge, planchers, bras de service, grue
    TX, TZ, HT, s2 = RX, RZ - 3.95, 20.5, 1.1
    def P(i, j, y): return (TX + i * s2, y, TZ + j * s2)
    C4 = ((1, 1), (1, -1), (-1, -1), (-1, 1))
    for (i, j) in C4: poutre(P(i, j, B), P(i, j, B + HT), .2, .2, 'rouge', 'pied', .02)
    n = 10
    for k in range(n + 1):
        y = B + HT * k / n
        for a in range(4):
            (i, j), (i2, j2) = C4[a], C4[(a + 1) % 4]
            poutre(P(i, j, y), P(i2, j2, y), .1, .1, 'rouge', 'lisse')
            if k < n:
                yn = B + HT * (k + 1) / n
                if (k + a) % 2: poutre(P(i, j, y), P(i2, j2, yn), .07, .07, 'rouge', 'diag')
                else: poutre(P(i2, j2, y), P(i, j, yn), .07, .07, 'rouge', 'diag')
    for k in range(1, 5): box(2.5, .08, 2.5, TX, B + 4.1 * k, TZ, 'gris', .01, 'plancher')
    box(2.7, .3, 2.7, TX, B + HT, TZ, 'acier', .02, 'chapeauTour'); cyl(.04, 4.0, TX + .9, B + HT + .3, TZ + .9, 'acier', 6, 0, 'paratonnerre')
    sphere(.09, TX + .9, B + HT + 4.3, TZ + .9, 'feu', 8, 6, 'balise')
    box(.72, 1.15, .72, TX - s2 - .5, PY + 2, TZ, 'creme', .03, 'ascenseur'); box(.76, .08, .76, TX - s2 - .5, PY + 3.15, TZ, 'jaune', .01, 'ascenseurT')
    for o in (-.38, .38): poutre((TX - s2 - .5 + o, B, TZ - .4), (TX - s2 - .5 + o, B + HT, TZ - .4), .05, .05, 'acier', 'guide')
    for h in (7.2, 11.8, 15.4):
        y = PY + h; z0, z1 = TZ + s2, RZ - 1.05
        for (dx, dy) in ((-.25, 0), (.25, 0), (-.25, .4), (.25, .4)): poutre((TX + dx, y + dy, z0), (TX + dx, y + dy, z1), .07, .07, 'acierC', 'brasS')
        for k in range(4): z = z0 + (z1 - z0) * (k + .5) / 4; poutre((TX - .25, y, z), (TX + .25, y + .4, z), .04, .04, 'acierC', 'diagS')
        box(.8, .6, .22, TX, y - .1, z1 - .02, 'blanc', .02, 'cabineS'); box(.86, .08, .26, TX, y + .5, z1 - .02, 'jaune', .01, 'cabineT')
    gy = B + HT + .3
    box(.6, .7, .6, TX, gy, TZ, 'jaune', .02, 'pivotGrue'); box(.4, .3, .5, TX + .45, gy + .25, TZ, 'vitre', .01, 'cabineGrue')
    poutre((TX, gy + .75, TZ), (TX - 7.5, gy + .85, TZ), .22, .32, 'jaune', 'fleche'); poutre((TX, gy + .75, TZ), (TX + 2.4, gy + .75, TZ), .22, .32, 'jaune', 'contreFleche')
    box(1.0, .58, .7, TX + 2.4, gy + .02, TZ, 'betonF', .03, 'contrepoids'); box(.12, 1.6, .12, TX, gy + .7, TZ, 'jaune', 0, 'mat')
    barre((TX, gy + 2.3, TZ), (TX - 7.5, gy + .95, TZ), .02, 'acier', 6, 'tirant'); barre((TX, gy + 2.3, TZ), (TX + 2.4, gy + .95, TZ), .02, 'acier', 6, 'tirant')
    cyl(.02, 3.0, TX - 6.2, gy - 2.2, TZ, 'acier', 6, 0, 'cableGrue'); box(.3, .25, .3, TX - 6.2, gy - 2.45, TZ, 'jaune', .02, 'crochet')
    # sphères d'ergols, échelles et conduites
    for (x, z, c) in ((8.2, 6.7, 'bleu'), (5.0, 7.0, 'orange')):
        for (a, o) in ((-.88, -.88), (.88, -.88), (.88, .88), (-.88, .88)): box(.13, 2.6, .13, x + a, B, z + o, 'acier', .01, 'pied')  # pieds jusqu'à l'équateur
        sphere(1.25, x, B + 2.6, z, 'blanc', 32, 16, 'sphereErgol'); cyl(1.27, .18, x, B + 2.5, z, c, 32, .005, 'bandeErgol')
        echelle(x - 1.3, z, B, B + 3.6, '-x', True)
        tuyau([(x, B + 1.4, z), (x, B + .5, z), (x, B + .5, 2.4), (RX + (1.4 if x > 6 else -.6), B + .5, 2.4), (RX + (1.4 if x > 6 else -.6), B + .5, RZ + 2.6)], .11, 'galva')
    # bunker de contrôle
    box(4.2, 1.55, 2.6, -.5, B, 6.65, 'betonF', .04, 'bunker'); prisme([(5.35, B + 1.55), (7.95, B + 1.55), (7.95, B + 2.1), (5.35, B + 1.75)], -2.6, 1.6, 'beton', 'toitBunker', .03, 'x')
    box(3.0, .2, .05, -.5, B + 1.05, 5.33, 'ecran', 0, 'baieBunker'); box(.8, 1.1, .06, 1.15, B, 5.33, 'acier', .01, 'porteBunker')
    # antenne de suivi au sol, à côté du bunker : socle, mât, fourche, parabole inclinée vers le pas de tir
    ax, az = 2.55, 7.2
    box(.9, .2, .9, ax, B, az, 'betonF', .02, 'socleAnt'); cyl(.13, 1.1, ax, B + .2, az, 'gris', 14, .01, 'matAnt'); box(.36, .22, .3, ax, B + 1.3, az, 'gris', .02, 'fourche')
    ea = vide('antenneSuivi', ax, B + 1.5, az)
    prof = [(.06, 0), (.3, .04), (.55, .13), (.75, .27), (.72, .29), (.53, .16), (.29, .075), (.06, .04)]
    pa = [tour(prof, 0, 0, 0, 'blanc', 32, 'parabole'), cyl(.08, .06, 0, -.05, 0, 'gris', 12, .01, 'moyeuAnt'), cyl(.015, .6, 0, .04, 0, 'acier', 6, 0, 'source'), cyl(.05, .1, 0, .6, 0, 'gris', 10, .01, 'cornet')]
    for k in range(3):
        a = k * 2 * math.pi / 3; pa.append(barre((.7 * math.cos(a), .27, .7 * math.sin(a)), (0, .62, 0), .012, 'acier', 6, 'haubanAnt'))
    for o in pa: o.parent = ea
    ea.rotation_euler[0] = math.radians(-40)
    # projecteurs
    for (x, z) in ((.6, -7.8), (9.2, -7.6), (9.3, 4.2)):
        cyl(.1, 8, x, B, z, 'acier', 8, .01, 'matProj'); ry = -math.atan2(RZ - z, RX - x)
        box(.3, .9, 1.3, x, B + 7.9, z, 'acier', .02, 'rampeProj', ry)
        for o in (-.4, 0, .4): box(.05, .3, .3, x + .17 * math.cos(-ry) - o * math.sin(-ry), B + 8.1, z + .17 * math.sin(-ry) + o * math.cos(-ry), 'lampe', 0, 'projecteur', ry)
    # trémies (une par trappe) et tapis vers le hall
    for z in (-4.5, .5, 4.5): tremie_site(-8.7, z, 0, .9, B)
    tremie_site(-4.5, 7.9, -math.pi / 2, 3.4, B); tremie_site(-4.5, -7.9, math.pi / 2, 1.6, B)
    # la fusée, en six étages (le jeu les montre au fil des livraisons)
    fu = vide('Fusee', RX, PY, RZ)
    def etage(i):
        e = vide('Etage%d' % i, RX, PY, RZ); e.parent = fu; e.location = (0, 0, 0); return e
    def dans(e, objs):
        for o in objs: o.location = o.location - G(RX, PY, RZ); o.parent = e
    e = etage(1); L = [cyl(1.0, .25, RX, PY, RZ, 'noir', 32, .01, 'jupe'), cyl(1.12, 1.0, RX, PY + .25, RZ, 'blanc', 32, .01, 'jupe2', r2=1.0)]
    for (dx, dz) in ((0, 0), (.48, 0), (-.24, .42), (-.24, -.42), (0, 0)):
        L.append(cyl(.36, .62, RX + dx, PY - .25, RZ + dz, 'acier', 16, 0, 'tuyere', r2=.2, ouvert=True))
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        L.append(prisme([(0, 0), (.75, 0), (.75, .35), (0, 1.35)], -.035, .035, 'blanc', 'aileron'))
        L[-1].location = G(RX + math.cos(a) * 1.05, PY, RZ + math.sin(a) * 1.05); L[-1].rotation_euler[2] = a
    dans(e, L)
    e = etage(2); L = [cyl(1.0, 4.5, RX, PY + 1.25, RZ, 'blanc', 40, .01, 'reservoir1'), cyl(1.012, .38, RX, PY + 1.25, RZ, 'noir', 40, 0, 'bande')]
    for k in range(4): a = k * math.pi / 2; L.append(box(.04, 1.6, .75, RX + math.cos(a), PY + 3.4, RZ + math.sin(a), 'noir', 0, 'damier', -a))
    dans(e, L)
    e = etage(3); L = [cyl(1.0, 4.0, RX, PY + 5.75, RZ, 'blanc', 40, .01, 'reservoir2'), box(.14, 4.0, .14, RX + 1.0, PY + 5.75, RZ, 'peinture', .01, 'gaine'),
                       box(.03, .42, .62, RX - 1.0, PY + 8.6, RZ, 'rouge', 0, 'drapeau'), box(.035, .2, .62, RX - 1.0, PY + 8.6, RZ, 'blanc', 0, 'drapeauB')]
    dans(e, L)
    e = etage(4); L = [cyl(1.0, .9, RX, PY + 9.75, RZ, 'acier', 40, .01, 'interetage')] + [cyl(1.02, .04, RX, PY + 9.85 + i * .22, RZ, 'acierC', 40, 0, 'cerclage') for i in range(4)]
    dans(e, L)
    e = etage(5); L = [cyl(.95, 3.0, RX, PY + 10.65, RZ, 'blanc', 40, .01, 'etageSup'), cyl(.962, .22, RX, PY + 12.9, RZ, 'noir', 40, 0, 'bande2')]
    dans(e, L)
    e = etage(6); prof = [(1.0, 0)] + [(max(.03, 1.0 * math.sqrt(1 - (f / 12) ** 2 * .98)), 1.3 + f / 12 * 2.3) for f in range(13)]
    L = [tour(prof, RX, PY + 13.65, RZ, 'blanc', 40, 'coiffe'), box(.03, 1.25, .06, RX + 1.0, PY + 13.7, RZ, 'noir', 0, 'joint')]
    dans(e, L)
    fu.location = G(RX, PY + .3, RZ)  # la fusée repose sur les crampons, tuyères au-dessus du trou des flammes

MODELES = {
    'foreuse': (foreuse, dict(taille=1024)),
    'forestiere': (forestiere, dict(taille=1024)),
    'fonderie': (fonderie, dict(taille=1024)),
    'cimenterie': (cimenterie, dict(taille=1024)),
    'assembleuse1': (assembleuse1, {}),
    'assembleuse': (assembleuse, {}),
    'eolienne': (eolienne, {}),
    'centrale': (centrale, dict(taille=1536)),
    'poteau': (poteau, dict(taille=512)),
    'pylone': (pylone, dict(taille=512)),
    'stockage': (stockage, {}),
    'canon': (canon, {}),
    'site': (site, dict(taille=2048, distance=1.6)),
}
