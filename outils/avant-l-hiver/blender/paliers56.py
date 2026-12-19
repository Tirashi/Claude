# Orbital Corp, lot 5 (19/12) : les machines des paliers 5 (Grimpeurs) et 6 (Station), même style que paliers.py.
# Provisoires comme ceux du lot 4 (à reprendre avec Nano Banana). Palier 5 : enrichisseur (uranium + eau → combustible),
# centrale à fission (combustible + eau). Palier 6 : centrale à fusion (eau seule), un tokamak sous une halle ouverte.
# La mine d'uranium et l'extracteur de terres rares reprennent le modèle de la foreuse.
import math
from lib import *
from semifutur import socleC, corps, bouche, grilleCh, voyant, ouies, conduite, dalles, hachures
from paliers import coins, porte, fenetres, bride

# ================================================================ enrichisseur (5 × 5) : salle des centrifugeuses
def enrichisseur():
    B = socleC(4.86, 4.86); W, H, D = 3.0, 1.2, 3.0
    corps(W, H, D, 0, B, 0, 'vert', yb=.3)
    Y = B + H
    box(W - .3, .03, D - .3, 0, Y, 0, 'coqueF', .01, 'toitE')
    # une verrière sur le toit : trois rangées de centrifugeuses vertes qui dépassent
    box(2.3, .05, 2.3, 0, Y + .03, 0, 'graphite', .01, 'cadreE')
    for i in range(3):
        for j in range(3):
            x, z = -.7 + i * .7, -.7 + j * .7
            cyl(.17, .9, x, Y + .05, z, 'coque', 18, .02, 'centrif'); cyl(.18, .06, x, Y + .7, z, 'vert', 18, 0, 'bagueC')
            cyl(.12, .04, x, Y + .95, z, 'lumVerte', 14, 0, 'capotC')
    conduite([(-1.05, Y + .3, -1.05), (1.05, Y + .3, -1.05), (1.05, Y + .3, 1.05)], .04, 'vert', 'collecteurE')
    # cuve d'eau et d'hexafluorure à l'arrière, symbole jaune
    cyl(.45, 1.0, -1.6, B, -1.6, 'coqueF', 24, .03, 'cuveE'); tore(.46, .04, -1.6, B + .8, -1.6, 'vert', 24, 6, 'cercleE')
    cyl(.3, .02, -1.6, B + 1.0, -1.6, 'jaune', 20, 0, 'symboleE')
    bride(2.43, B + .4, -1.6)
    conduite([(2.4, B + .4, -1.6), (1.6, B + .4, -1.6), (1.6, B + .4, -1.2)], .06, 'bleu', 'eauE')
    Zf = D / 2 + .015
    fenetres(-.7, 3, .42, B + .55, Zf); porte(1.0, B, Zf)
    ouies(0, B + .7, -D / 2 - .02, 4, 'x', .9)
    voyant(W / 2 - .15, Y + .06, D / 2 - .15)
    coins(2.13, 2.13, B + .006, .8, .7); dalles(4.48, 4.48, B)
    bouche(-2.5, 0, '-x', True, 2.5 - W / 2, ('a', 'bloc')); bouche(2.5, 0, '+x', False, 2.5 - W / 2, ('b', 'bloc'))

# ================================================================ centrale à fission (7 × 7) : enceinte, turbine, tour
def fission():
    B = socleC(6.86, 6.86)
    # enceinte de confinement : cylindre et dôme, bandeau jaune
    cx, cz, R = -1.1, -.6, 1.55
    cyl(R, 1.5, cx, B, cz, 'coque', 40, .02, 'enceinte')
    sphere(R, cx, B + 1.5, cz, 'coque', 40, 16, 'dome', (1, .62, 1))
    cyl(R + .04, .14, cx, B + 1.0, cz, 'jaune', 40, 0, 'bandeF')
    cyl(R + .06, .2, cx, B, cz, 'graphite', 40, 0, 'jupeF')
    box(.7, .9, .3, cx, B, cz + R - .05, 'graphite', .02, 'sasF'); box(.5, .7, .04, cx, B, cz + R + .1, 'coqueF', .01, 'porteSas')
    vide('Lueur', cx, B + 2.4, cz)
    # salle des turbines et transformateurs
    tx, tz = 1.6, 1.4; W, H, D = 2.6, 1.15, 2.0
    corps(W, H, D, tx, B, tz, 'jaune', yb=.3)
    Yt = B + H
    box(W - .3, .03, D - .3, tx, Yt, tz, 'coqueF', .01, 'toitTF')
    cyl(.3, 1.5, tx, Yt + .36, tz, 'coqueF', 24, .02, 'turbineF', 'x'); box(1.6, .36, .6, tx, Yt, tz, 'graphite', .02, 'socleTF')
    fenetres(tx - .8, 4, .42, B + .5, tz + D / 2 + .015)
    conduite([(cx + R, B + .9, cz + .3), (tx - W / 2 - .1, B + .9, cz + .3), (tx - W / 2 - .1, B + .9, tz)], .1, 'acierC', 'vapeurF')
    # tour de refroidissement
    rx, rz, R0 = 1.75, -1.55, 1.15
    tour([(R0, 0), (R0 * .84, .7), (R0 * .66, 1.7), (R0 * .62, 2.2), (R0 * .66, 2.8), (R0 * .62, 2.8)], rx, B, rz, 'coque', 40, 'tourF')
    tore(R0 * .66, .05, rx, B + 2.8, rz, 'jaune', 40, 6, 'levreF'); cyl(R0 * .6, .02, rx, B + 2.7, rz, 'noir', 32, 0, 'fondF')
    for k in range(14):
        a = k / 14 * 2 * math.pi; box(.09, .36, .09, rx + (R0 + .02) * math.cos(a), B, rz + (R0 + .02) * math.sin(a), 'graphite', 0, 'pieF')
    vide('FumeeV', rx, B + 2.9, rz)
    # eau de refroidissement : bride au bord est
    bride(3.43, B + .4, .2); conduite([(3.4, B + .4, .2), (rx, B + .4, .2), (rx, B + .4, rz + R0)], .07, 'bleu', 'eauF')
    # entrée du combustible (tapis par l'ouest) jusqu'à un petit bâtiment de manutention
    box(1.2, .9, 1.0, -2.4, B, 0, 'coque', .05, 'manutF'); box(1.24, .1, 1.04, -2.4, B + .62, 0, 'jaune', .01, 'bandeM')
    for k in range(3): box(.4, .02, .4, -2.6 + k * .45, B + .006, 2.4, 'jaune', 0, 'trefle')
    garde_corps([(-3.2, 2.0), (-.2, 2.0)], B, .32, 'jaune', .015)
    coins(3.13, 3.13, B + .006); dalles(6.48, 6.48, B)
    bouche(-3.5, 0, '-x', True, .5, ('a', 'bloc'))

# ================================================================ centrale à fusion (8 × 8) : tokamak sous un portique
def fusion():
    B = socleC(7.86, 7.86)
    # plateforme ronde, anneau du tokamak, aimants en D, plasma (vide « Plasma » qui tourne)
    cyl(2.6, .25, 0, B, 0, 'graphite', 48, .02, 'plateformeT')
    cyl(2.5, .02, 0, B + .25, 0, 'coqueF', 48, 0, 'dessusT')
    Yc = B + 1.15
    tore(1.55, .62, 0, Yc, 0, 'coque', 48, 20, 'tokamak')
    for k in range(16):
        a = k / 16 * 2 * math.pi; x, z = 1.55 * math.cos(a), 1.55 * math.sin(a)
        b = box(.2, 1.7, .5, x, Yc - .85, z, 'bleuV', .04, 'aimantD'); b.rotation_euler[1] = -a
    p = vide('Plasma', 0, Yc, 0)
    enfant(tore(1.55, .16, 0, Yc, 0, 'cyan', 48, 10, 'plasma'), p)
    for k in range(4):
        a = k / 4 * 2 * math.pi + .4; enfant(sphere(.12, 1.55 * math.cos(a), Yc, 1.55 * math.sin(a), 'lumBleu', 10, 6, 'eclatP'), p)
    cyl(.55, 1.9, 0, B + .25, 0, 'graphite', 24, .02, 'solenoide'); cyl(.58, .08, 0, B + 2.1, 0, 'cyan', 24, 0, 'coiffeS')
    # portique de maintenance au-dessus
    for sx in (-1, 1):
        for sz in (-1, 1): box(.22, 3.2, .22, sx * 2.9, B, sz * 2.9, 'graphite', .02, 'pilierP')
    for s in (-1, 1):
        box(6.0, .22, .22, 0, B + 3.2, s * 2.9, 'bleuV', .02, 'poutreP'); box(.22, .22, 6.0, s * 2.9, B + 3.2, 0, 'bleuV', .02, 'poutreP2')
    box(.5, .3, 6.0, .4, B + 3.0, 0, 'jaune', .02, 'pontRoulant'); box(.4, .4, .4, .4, B + 2.6, .8, 'graphite', .02, 'treuil')
    # bâtiments auxiliaires : cryogénie, alimentation, salle de contrôle
    box(1.4, 1.0, 1.0, -2.9, B, -2.9 + .6, 'coque', .06, 'cryo'); box(1.44, .1, 1.04, -2.9, B + .7, -2.3, 'bleuV', .01, 'bandeCryo')
    for k in range(3): cyl(.18, .9, -3.3 + k * .4, B + 1.0, -2.3, 'coqueF', 14, .01, 'cuveCryo')
    box(1.6, .9, 1.1, 2.7, B, 2.9 - .5, 'coque', .06, 'controle'); box(1.4, .25, .02, 2.7, B + .45, 2.96, 'vitre', 0, 'baieCtl')
    voyant(3.3, B + .95, 2.6)
    box(1.2, .8, .9, 2.8, B, -2.6, 'coqueF', .04, 'alimT')
    for k in range(5): box(.03, .55, .98, 2.3 + k * .24, B + .1, -2.6, 'graphite', 0, 'ailetteT')
    conduite([(-2.2, B + .5, -2.3), (-1.2, B + .5, -1.2)], .08, 'bleuV', 'cryoT')
    conduite([(2.1, B + .4, -2.6), (1.3, B + .4, -1.5)], .07, 'jaune', 'alimC')
    bride(3.93, B + .4, 0); conduite([(3.9, B + .4, 0), (2.6, B + .4, 0)], .07, 'bleu', 'eauT')
    garde_corps([(-3.6, 3.6), (1.6, 3.6)], B, .32, 'bleuV', .015)
    coins(3.63, 3.63, B + .006); dalles(7.48, 7.48, B)

MODELES = {
    'enrichisseur': (enrichisseur, dict(taille=2048, relief=True)),
    'fission': (fission, dict(taille=2048, relief=True)),
    'fusion': (fusion, dict(taille=2048, relief=True)),
}
