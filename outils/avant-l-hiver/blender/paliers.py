# Orbital Corp, lot 4 (19/12) : les machines des paliers 3 (Tour) et 4 (Câble), dans le style semi-futuriste validé
# le 12/12 (coque claire, socle graphite, une couleur d'accent par famille, bouches de tapis intégrées à la coque).
# Palier 3 : aciérie (lingot + charbon → acier), four à arc (sable + charbon → silicium), centrale géothermique posée
# sur une source chaude (et la source elle-même, gisement de la carte). Palier 4 : puits de pétrole (vers les
# conduites), raffinerie (pétrole → plastique + résine, tour de distillation), fabricateur (trois entrées).
# Mêmes conventions que semifutur.py : x vers la droite, z vers le sud (bas de l'écran), origine au centre de l'empreinte.
import math
from lib import *
from semifutur import socleC, corps, bouche, _percer, grilleCh, voyant, ouies, conduite, rivet, dalles, hachures, trait

def coins(ex, ez, yp, l=1.0, l2=.9, larg=.16, pas=.2):
    for sx in (-1, 1):
        for sz in (-1, 1):
            hachures((sx * ex, sz * ez), (sx * (ex - l), sz * ez), larg, yp, pas); hachures((sx * ex, sz * (ez - .12)), (sx * ex, sz * (ez - l2)), larg, yp, pas)

def porte(x, B, Zf, sz=1):
    _percer(x, Zf - sz * .015, 0, B - .01, B + .78, .46, noms=('bandeC', 'jupeC'))
    box(.42, .76, .05, x, B, Zf, 'graphite', .02, 'cadrePorte'); box(.32, .68, .04, x, B, Zf + sz * .02, 'coqueF', .02, 'porteP')
    box(.14, .1, .02, x, B + .48, Zf + sz * .045, 'vitre', 0, 'hublotPorte')

def fenetres(x0, n, pas, y, Zf, sz=1):
    for k in range(n):
        x = x0 + k * pas; box(.34, .2, .03, x, y, Zf, 'graphite', .01, 'cadreFen'); box(.28, .14, .02, x, y + .03, Zf + sz * .015, 'vitre', 0, 'fenetreP')

def bride(x, y, z, axe='x'):
    """bride bleue au bord de l'emprise : là où se branche une conduite du jeu"""
    cyl(.2, .06, x, y, z, 'bleu', 16, 0, 'brideC', axe)
    for k in range(6):
        a = k / 6 * 2 * math.pi
        if axe == 'x': sphere(.025, x + .035, y + .15 * math.cos(a), z + .15 * math.sin(a), 'graphite', 6, 4, 'boulonB')
        else: sphere(.025, x + .15 * math.cos(a), y + .15 * math.sin(a), z + .035, 'graphite', 6, 4, 'boulonB')

# ================================================================ aciérie (6 × 5) : convertisseur basculant, poche de coulée
def acierie():
    B = socleC(5.86, 4.86); W, H, D = 3.8, 1.25, 3.1
    corps(W, H, D, 0, B, 0, 'orange', yb=.32)
    Y = B + H
    box(W - .3, .03, D - .3, 0, Y, 0, 'coqueF', .01, 'toitA')
    for x in (-1.3, 0, 1.3):
        for sz in (-1, 1): box(.12, H - .05, .06, x, B, sz * (D / 2 + .01), 'graphite', .01, 'poteauA')
    # le convertisseur : cuve en poire sur deux tourillons, dans un portique ; gueule qui rougeoie, inclinée vers la poche
    px = -.55
    for sz in (-1, 1):
        box(.22, 1.5, .22, px, Y, sz * .95, 'graphite', .02, 'piliersConv'); box(.5, .12, .4, px, Y + 1.5, sz * .95, 'graphite', .02, 'paliersConv')
        cyl(.13, .25, px, Y + 1.25, sz * .78, 'acierC', 14, .01, 'tourillon', 'z')
    box(.3, .14, 2.1, px, Y + 1.62, 0, 'orange', .02, 'traverseConv')
    r = vide('Convertisseur', px, Y + 1.25, 0)
    ps = [tour([(.0, -.75), (.34, -.72), (.6, -.45), (.66, -.05), (.62, .25), (.42, .55), (.3, .7), (.0, .7)], px, Y + 1.25, 0, 'graphite', 28, 'cuveConv')]
    ps.append(tore(.64, .05, px, Y + 1.15, 0, 'orange', 28, 6, 'cercleConv')); ps.append(tore(.55, .045, px, Y + 1.55, 0, 'orange', 28, 6, 'cercleConv2'))
    ps.append(tore(.3, .05, px, Y + 1.95, 0, 'acierC', 20, 6, 'levreConv')); ps.append(cyl(.24, .02, px, Y + 1.955, 0, 'braise', 20, 0, 'gueuleConv'))
    for p_ in ps: enfant(p_, r)
    r.rotation_euler[1] = math.radians(-22)                                         # incliné vers la poche (+x)
    # la poche de coulée sur son chariot, rail au toit
    for sz in (-.35, .35): box(2.0, .05, .07, .75, Y + .03, sz, 'acierC', 0, 'railPoche')
    box(.9, .16, .9, .75, Y + .08, 0, 'graphite', .02, 'chariotPoche')
    for sx in (-1, 1):
        for sz in (-1, 1): cyl(.07, .06, .75 + sx * .32, Y + .1, sz * .35, 'noir', 12, 0, 'roueP', 'z')
    tour([(.0, 0), (.3, 0), (.38, .5), (.4, .58), (.0, .58)], .75, Y + .24, 0, 'graphite', 24, 'poche')
    cyl(.34, .015, .75, Y + .8, 0, 'braise', 20, 0, 'acierFondu'); tore(.4, .035, .75, Y + .8, 0, 'orange', 24, 6, 'levrePoche')
    for sz in (-1, 1): box(.06, .45, .06, .75, Y + .6, sz * .42, 'graphite', 0, 'ansePoche')
    box(.06, .06, .9, .75, Y + 1.05, 0, 'graphite', 0, 'anseHaut')
    # hotte d'aspiration au-dessus du convertisseur, conduite vers la cheminée
    box(1.0, .35, .9, px + .55, Y + 2.15, 0, 'coqueF', .04, 'hotteA'); box(1.04, .08, .94, px + .55, Y + 2.15, 0, 'orange', .01, 'bandeHotte')
    cx, cz = 1.4, -1.05
    conduite([(px + 1.05, Y + 2.35, 0), (1.4, Y + 2.35, 0), (cx, Y + 2.35, cz + .25)], .16, 'coqueF', 'gaineA')
    cyl(.3, .16, cx, Y, cz, 'graphite', 18, .02, 'baseCh'); cyl(.24, 2.9, cx, Y + .16, cz, 'coqueF', 18, .01, 'chemA', r2=.2)
    for y in (Y + 1.2, Y + 2.6): cyl(.245 - (y - Y) * .015, .08, cx, y, cz, 'orange', 18, 0, 'anneauCh')
    grilleCh(cx, Y + 3.06, cz, .2, 14); vide('Fumee', cx, Y + 3.1, cz)
    # réserve d'oxygène (bleue) et sa conduite vers la lance
    cyl(.32, 1.3, -1.45, Y, -1.05, 'bleu', 22, .02, 'cuveO2'); sphere(.32, -1.45, Y + 1.3, -1.05, 'bleu', 22, 8, 'domeO2', (1, .45, 1))
    for y in (Y + .35, Y + .95): cyl(.33, .04, -1.45, y, -1.05, 'graphite', 22, 0, 'cerclO2')
    conduite([(-1.45, Y + 1.0, -.75), (-1.45, Y + 2.45, -.75), (px, Y + 2.45, -.2), (px, Y + 2.0, -.2)], .035, 'acierC', 'lanceO2')
    garde_corps([(-1.75, 1.4), (1.75, 1.4), (1.75, .5)], Y + .03, .32, 'orange', .016)
    echelle(W / 2 + .06, 1.1, B, Y, 'x', cage=False, m='graphite')
    Zf = D / 2 + .015
    fenetres(-.6, 4, .42, B + .5, Zf); porte(-1.5, B, Zf)
    ouies(1.4, B + .6, -D / 2 - .02, 3, 'x', .8)
    box(.3, .34, .1, 1.35, B + .2, Zf + .03, 'graphite', .02, 'armoireA'); box(.1, .1, .02, 1.35, B + .42, Zf + .085, 'jaune', 0, 'panneauDanger')
    voyant(W / 2 - .15, Y + .06, D / 2 - .15)
    coins(2.63, 2.13, B + .006); dalles(5.16, 4.48, B)
    for k in range(15):
        t = -1.7 + k * .245
        rivet(t, B + .82, -D / 2, 'z')
        if abs(t + 1.5) > .3: rivet(t, B + .82, D / 2, 'z')
    bouche(-3, -1, '-x', True, 3 - W / 2, ('lingot', 'bloc')); bouche(-3, 1, '-x', True, 3 - W / 2, ('charbon', 'roc'))
    bouche(3, 0, '+x', False, 3 - W / 2, ('acier', 'bloc'))

# ================================================================ four à arc (5 × 5) : trois électrodes dans un couvercle
def fourarc():
    B = socleC(4.86, 4.86)
    box(3.0, .55, 2.9, 0, B, 0, 'coque', .1, 'massifF', seg=3); box(3.08, .16, 2.98, 0, B, 0, 'graphite', .03, 'jupeC')
    box(3.1, .08, 3.0, 0, B + .45, 0, 'orange', .02, 'bandeC')
    Y = B + .55
    # la cuve : virole d'acier à cerclages, bec de coulée, couvercle bombé
    cx = -.3
    cyl(1.05, .85, cx, Y, 0, 'graphite', 32, .03, 'cuveF')
    for y in (Y + .2, Y + .6): cyl(1.07, .06, cx, y, 0, 'orange', 32, 0, 'cerclF')
    box(.45, .16, .3, cx + 1.15, Y + .55, 0, 'graphite', .02, 'becF'); box(.3, .02, .16, cx + 1.25, Y + .71, 0, 'braise', 0, 'coulee')
    cyl(1.1, .14, cx, Y + .85, 0, 'coqueF', 32, .02, 'bordCouv')
    sphere(1.0, cx, Y + .99, 0, 'coque', 32, 10, 'couvercle', (1, .32, 1))
    tore(1.02, .03, cx, Y + .9, 0, 'cyan', 40, 6, 'arcF')                             # la lueur de l'arc sous le couvercle
    # les trois électrodes, leurs bras et la colonne qui les porte
    mx = cx - 1.0
    for k in range(3):
        a = math.pi / 2 + (k - 1) * 2 * math.pi / 3 + math.pi / 6; ex, ez = cx + .42 * math.cos(a), .42 * math.sin(a)
        cyl(.11, .4, ex, Y + 1.15, ez, 'cuivre', 14, .01, 'manchon')
        cyl(.085, 1.6, ex, Y + 1.2, ez, 'noir', 14, .01, 'electrode')
        cyl(.09, .05, ex, Y + 2.8, ez, 'graphite', 14, 0, 'tetElec')
        yb = Y + 2.15 + k * .12
        poutre((mx + .1, yb, ez * .3), (ex, yb, ez), .14, .16, 'orange', 'brasElec')
        box(.22, .2, .22, ex, yb - .1, ez, 'graphite', .02, 'pinceElec')
        courbe([(mx - .15, B + .9, -.9 + k * .25), (mx - .5, yb - .3, ez * .3), (ex, yb + .25, ez)], .045, 'cuivreFil', 'cableArc', 2, 12)
    box(.36, 2.9, .44, mx, Y, 0, 'graphite', .03, 'colonneF'); box(.4, .1, .48, mx, Y + 2.9, 0, 'orange', .01, 'chapColonne')
    # transformateur à ailettes et isolateurs, à l'arrière
    tx, tz = -1.6, -1.25
    box(.9, .8, .7, tx, B, tz, 'coqueF', .04, 'transfo')
    for k in range(7): box(.03, .6, .78, tx - .4 + k * .133, B + .1, tz, 'graphite', 0, 'ailetteT')
    for k in range(3):
        x = tx - .25 + k * .25; cyl(.05, .3, x, B + .8, tz, 'blanc', 10, .005, 'isolateur')
        for j in range(3): cyl(.075, .025, x, B + .85 + j * .08, tz, 'blanc', 12, 0, 'jupeIso')
    box(.2, .08, .2, tx + .35, B + .82, tz + .2, 'jaune', 0, 'panneauHT')
    # hotte et cheminée de fumées
    hx, hz = 1.1, -1.05
    conduite([(cx + .3, Y + 1.25, -.4), (cx + .3, Y + 1.6, -.6), (hx, Y + 1.6, hz)], .13, 'coqueF', 'gaineF')
    cyl(.26, .14, hx, Y, hz, 'graphite', 16, .02, 'baseCh'); cyl(.2, 2.3, hx, Y + .14, hz, 'coqueF', 16, .01, 'chemF')
    cyl(.205, .08, hx, Y + 1.9, hz, 'orange', 16, 0, 'anneauCh'); grilleCh(hx, Y + 2.44, hz, .2, 12); vide('Fumee', hx, Y + 2.5, hz)
    # devant : pupitre, écran, hublot de surveillance
    Zf = 1.45 + .015
    box(.5, .36, .3, .9, Y, 1.0, 'coqueF', .03, 'pupitre'); box(.36, .16, .02, .9, Y + .3, 1.16, 'ecran', 0, 'ecranF')
    box(.36, .22, .03, -.7, B + .2, Zf, 'graphite', .01, 'cadreFen'); box(.3, .16, .02, -.7, B + .23, Zf + .015, 'vitre', 0, 'fenetreF')
    garde_corps([(1.45, 1.4), (1.45, .2)], Y, .3, 'orange', .015)
    voyant(1.35, Y + .05, 1.35)
    coins(2.13, 2.13, B + .006, .8, .7); dalles(4.48, 4.48, B)
    bouche(-2.5, -1, '-x', True, 2.5 - 1.5, ('sable', 'roc')); bouche(-2.5, 1, '-x', True, 2.5 - 1.5, ('charbon', 'roc'))
    bouche(2.5, 0, '+x', False, 2.5 - 1.5, ('silicium', 'bloc'))

# ================================================================ source chaude (gisement, 4 × 4) : bassin fumant, croûte minérale
def nappe(r, y, h, m, seed, nom, bosse=.22, n=40, dx=0, dz=0):
    """plaque horizontale aux bords irréguliers (concrétion, bassin), de y à y + h"""
    import bmesh
    R = rnd(seed); ph = [R.uniform(0, 6.3) for _ in range(3)]
    rr = [r * (1 + bosse * (.5 * math.sin(2 * a + ph[0]) + .3 * math.sin(3 * a + ph[1]) + .2 * math.sin(5 * a + ph[2])))
          for a in (k / n * 2 * math.pi for k in range(n))]
    bm = bmesh.new()
    bas = [bm.verts.new(G(dx + rr[k] * math.cos(k / n * 2 * math.pi), y, dz + rr[k] * math.sin(k / n * 2 * math.pi))) for k in range(n)]
    haut = [bm.verts.new(G(dx + rr[k] * .97 * math.cos(k / n * 2 * math.pi), y + h, dz + rr[k] * .97 * math.sin(k / n * 2 * math.pi))) for k in range(n)]
    bm.faces.new(haut); bm.faces.new(list(reversed(bas)))
    for k in range(n): bm.faces.new((bas[k], bas[(k + 1) % n], haut[(k + 1) % n], haut[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_bm(bm, nom, M[m] if isinstance(m, str) else m)

def source():
    nappe(1.9, -.05, .1, 'rocheNue', 3, 'croute', .12)
    for k, (r, m, dx, dz) in enumerate(((1.55, 'calcaire', .05, .05), (1.25, 'creme', .1, -.05), (1.05, 'rouille', .02, .08), (.92, 'sable', .06, 0))):
        nappe(r, .05 + k * .025, .025, m, 20 + k, 'concretion%d' % k, .2, dx=dx, dz=dz)
    nappe(.82, .14, .02, 'eau', 31, 'bassin', .16, dx=.05, dz=.02)
    nappe(.3, .155, .012, 'cyan', 32, 'griffon', .2, dx=.15, dz=-.05)
    for k, (x, z, r) in enumerate(((-.9, .7, .28), (.85, -.75, .22), (1.1, .5, .18))):           # petites vasques en terrasse
        nappe(r + .08, .05, .06, 'calcaire', 40 + k, 'terrasse', .2, dx=x, dz=z); nappe(r, .1, .02, 'eau', 50 + k, 'vasque', .2, dx=x, dz=z)
    R = rnd(7)
    for k in range(12):
        a = k / 12 * 2 * math.pi + R.uniform(-.25, .25); d = R.uniform(1.45, 1.85)
        roc(R.uniform(.1, .24), d * math.cos(a), .03, d * math.sin(a), 'rocheC' if k % 3 else 'roche', seed=k + 11, sub=1)
    for x, z in ((.15, -.05), (-.35, .3), (.45, .35)): vide('Fumee', x, .2, z)

# ================================================================ centrale géothermique (5 × 5), posée sur la source
def geothermie():
    B = socleC(4.86, 4.86)
    # tête de puits au centre de la source : vannes en sapin de Noël, fumerolle
    wx, wz = -1.15, .95
    cyl(.4, .08, wx, B, wz, 'graphite', 20, .01, 'dallePuits'); cyl(.16, .45, wx, B + .08, wz, 'sarcelle', 16, .01, 'tetePuits')
    for y in (B + .25, B + .45): cyl(.22, .07, wx, y, wz, 'graphite', 16, .005, 'bridePuits')
    for s in (-1, 1): cyl(.07, .25, wx + (.2 if s > 0 else -.45), B + .37, wz, 'acierC', 10, 0, 'branchePuits', 'x'); tore(.09, .015, wx + s * .34, B + .37, wz, 'orange', 14, 5, 'volantPuits', 'x')
    cyl(.06, .3, wx, B + .53, wz, 'acierC', 10, 0, 'tigePuits'); vide('Fumee', wx, B + .9, wz)
    # salle des turbines
    W, H, D = 2.4, 1.1, 1.7; tx, tz = .65, .85
    corps(W, H, D, tx, B, tz, 'sarcelle', yb=.3)
    Yt = B + H
    box(W - .3, .03, D - .3, tx, Yt, tz, 'coqueF', .01, 'toitT')
    cyl(.32, 1.4, tx - .1, Yt + .38, tz, 'coqueF', 24, .02, 'turbine', 'x'); box(1.5, .38, .6, tx - .1, Yt, tz, 'graphite', .02, 'socleTurb')
    cyl(.36, .1, tx - .8, Yt + .38, tz, 'sarcelle', 24, 0, 'bagueT', 'x'); cyl(.36, .1, tx + .55, Yt + .38, tz, 'sarcelle', 24, 0, 'bagueT', 'x')
    box(.55, .55, .55, tx + .85, Yt, tz, 'coque', .04, 'alternateur'); voyant(tx + .85, Yt + .58, tz)
    Zf = tz + D / 2 + .015
    fenetres(tx - .6, 3, .42, B + .5, Zf); porte(tx + .85, B, Zf)
    conduite([(wx + .34, B + .37, wz), (wx + .7, B + .37, wz), (wx + .7, Yt + .38, wz), (tx - .9, Yt + .38, tz)], .08, 'acierC', 'vapeurT')
    # aérocondenseur (19/12 : pas de tour de refroidissement hors du nucléaire) : batterie d'ailettes en toit, trois ventilateurs
    rx, rz = -.85, -1.05; L, P = 2.1, 1.1; ha = .75
    for sx in (-1, 1):
        for sz in (-1, 1): poutre((rx + sx * (L / 2 - .08), B, rz + sz * (P / 2 - .08)), (rx + sx * (L / 2 - .08), B + ha, rz + sz * (P / 2 - .08)), .09, .09, 'graphite', 'pieAero')
        poutre((rx + sx * (L / 2 - .08), B + .05, rz - P / 2 + .08), (rx + sx * (L / 2 - .08), B + ha - .05, rz + P / 2 - .08), .04, .04, 'graphite', 'croixAero')
    box(L, .12, P, rx, B + ha, rz, 'graphite', .02, 'cadreAero')
    for k in range(9): box(L - .1, .22, .035, rx, B + ha + .12, rz - P / 2 + .1 + k * (P - .2) / 8, 'grille', 0, 'ailetteAero')
    box(L, .14, P, rx, B + ha + .34, rz, 'coque', .03, 'capotAero'); box(L + .02, .05, P + .02, rx, B + ha + .4, rz, 'sarcelle', .01, 'bandeAero')
    for k in range(3):
        fx = rx - .66 + k * .66
        cyl(.27, .14, fx, B + ha + .47, rz, 'graphite', 24, 0, 'viroleAero', ouvert=True); cyl(.26, .02, fx, B + ha + .475, rz, 'noir', 20, 0, 'fondAero')
        cyl(.07, .07, fx, B + ha + .48, rz, 'graphite', 12, .005, 'moteurAero')
        h = vide('Helice%d' % k, fx, B + ha + .56, rz)
        enfant(cyl(.05, .05, fx, B + ha + .54, rz, 'acierC', 10, 0, 'moyeuAero'), h)
        for j in range(4): enfant(poutre((fx, B + ha + .565, rz), (fx + .21 * math.cos(j * math.pi / 2), B + ha + .565, rz + .21 * math.sin(j * math.pi / 2)), .07, .015, 'acierC', 'paleAero'), h)
    vide('FumeeV', rx, B + ha + .7, rz)
    conduite([(tx - 1.0, B + .5, tz - .5), (tx - 1.0, B + .5, rz), (rx + L / 2 - .1, B + .5, rz), (rx + L / 2 - .1, B + ha, rz)], .07, 'sarcelle', 'eauR')
    # transformateur de sortie et isolateurs
    ex, ez = 1.45, -1.15
    box(.8, .7, .6, ex, B, ez, 'coqueF', .04, 'transfoG')
    for k in range(6): box(.03, .5, .68, ex - .35 + k * .14, B + .1, ez, 'graphite', 0, 'ailetteG')
    for k in range(3): cyl(.045, .35, ex - .25 + k * .25, B + .7, ez, 'blanc', 10, .005, 'isolG')
    garde_corps([(.3, -2.2), (2.2, -2.2), (2.2, -.25)], B, .32, 'sarcelle', .015)
    coins(2.13, 2.13, B + .006, .8, .7); dalles(4.48, 4.48, B)

# ================================================================ puits de pétrole (4 × 4) : chevalet de pompage
def puits():
    B = socleC(3.86, 3.86)
    box(2.9, .12, 1.0, -.1, B, 0, 'graphite', .02, 'longrine')
    # tête de puits et presse-étoupe
    wx = 1.15
    cyl(.22, .12, wx, B, 0, 'graphite', 16, .01, 'baseTete'); cyl(.1, .55, wx, B + .12, 0, 'jaune', 14, .01, 'teteP')
    for y in (B + .3, B + .55): cyl(.15, .05, wx, y, 0, 'graphite', 14, 0, 'brideTete')
    cyl(.03, .9, wx, B + .62, 0, 'acierC', 8, 0, 'tigeP')
    conduite([(wx, B + .4, .1), (wx, B + .4, .9), (1.92, B + .4, .9)], .07, 'acierC', 'sortieP'); bride(1.9, B + .4, .9)
    # le chevalet (samson) en A
    sx = .05
    for sz in (-1, 1):
        poutre((sx - .55, B + .12, sz * .38), (sx, B + 1.75, sz * .08), .1, .1, 'graphite', 'jambeS')
        poutre((sx + .5, B + .12, sz * .38), (sx, B + 1.75, sz * .08), .1, .1, 'graphite', 'jambeS')
    box(.3, .14, .3, sx, B + 1.72, 0, 'graphite', .02, 'palierS')
    # le balancier et sa tête de cheval (vide « Balancier », qui oscille autour de z)
    r = vide('Balancier', sx, B + 1.86, 0)
    ps = [box(2.3, .2, .16, sx + .2, B + 1.86, 0, 'jaune', .02, 'balancier')]
    ps.append(prisme([(wx - .05, B + 2.24), (wx + .22, B + 2.05), (wx + .22, B + 1.6), (wx - .05, B + 1.7)], -.12, .12, 'jaune', 'teteCheval'))
    ps.append(box(.04, .7, .04, wx + .2, B + 1.05, 0, 'acierC', 0, 'cableBride'))
    ps.append(box(.2, .26, .2, sx - .85, B + 1.62, 0, 'graphite', .02, 'equilibreur'))
    for p_ in ps: enfant(p_, r)
    # manivelles et contrepoids (vide « Manivelle », qui tourne), bielles
    mx = -1.05
    box(.55, .7, .5, mx - .1, B + .12, 0, 'coqueF', .03, 'reducteur'); box(.57, .08, .52, mx - .1, B + .6, 0, 'jaune', .01, 'bandeRed')
    m_ = vide('Manivelle', mx, B + .55, 0)
    for sz in (-1, 1):
        q = [prisme([(mx - .1, B + .5), (mx + .1, B + .5), (mx + .42, B + .05), (mx - .42, B + .05)], sz * .3 - .05, sz * .3 + .05, 'graphite', 'contrepoids')]
        for p_ in q: enfant(p_, m_)
        poutre((mx, B + .5, sz * .3), (sx - .85, B + 1.6, sz * .14), .06, .06, 'acierC', 'bielle')
    box(.8, .5, .7, -1.25, B + .12, 1.0, 'coque', .04, 'moteurP'); box(.82, .07, .72, -1.25, B + .52, 1.0, 'jaune', .01, 'bandeMot')
    ouies(-1.25, B + .35, 1.36, 3, 'x', .6)
    # petite cuve tampon et armoire
    cyl(.38, .9, .55, B, -1.05, 'coqueF', 22, .02, 'cuveP'); sphere(.38, .55, B + .9, -1.05, 'coqueF', 22, 8, 'domeP', (1, .35, 1))
    for y in (B + .3, B + .62): cyl(.39, .04, .55, y, -1.05, 'jaune', 22, 0, 'cerclP')
    box(.36, .52, .22, -1.2, B, -1.2, 'coqueF', .03, 'armoireP'); box(.22, .14, .02, -1.2, B + .34, -1.08, 'ecran', 0, 'ecranP')
    tas(.3, 1.3, .22, .06, 'charbon', 'flaque', seed=4, y=B)
    coins(1.63, 1.63, B + .006, .6, .5, .12, .16); dalles(3.5, 3.5, B)

# ================================================================ raffinerie (7 × 5) : tour de distillation, deux sorties
def raffinerie():
    B = socleC(6.86, 4.86)
    W, H, D = 2.6, .9, 2.2
    corps(W, H, D, 1.2, B, .3, 'vertF', yb=.28)
    Y = B + H
    box(W - .3, .03, D - .3, 1.2, Y, .3, 'coqueF', .01, 'toitR')
    # four de chauffe (rougeoie) et conduite vers la tour
    box(1.0, .9, .9, -1.55, B, 1.2, 'graphite', .04, 'fourR'); box(.5, .14, .02, -1.55, B + .35, 1.66, 'braise', 0, 'feuR')
    cyl(.14, .9, -1.85, B + .9, 1.2, 'coqueF', 12, .01, 'chemR'); grilleCh(-1.85, B + 1.8, 1.2, .14, 10)
    # la tour de distillation : colonne haute à plateaux, passerelles, échelle
    cx, cz = -1.2, -.55; Rc = .48; Hc = 5.2
    cyl(Rc + .12, .2, cx, B, cz, 'graphite', 24, .02, 'jupeCol')
    cyl(Rc, Hc, cx, B + .2, cz, 'coque', 28, .02, 'colonne')
    sphere(Rc, cx, B + .2 + Hc, cz, 'coque', 28, 10, 'domeCol', (1, .4, 1))
    for k in range(6): cyl(Rc + .015, .05, cx, B + .7 + k * .78, cz, 'vertF', 28, 0, 'plateau')
    for y in (B + 1.9, B + 3.6, B + 5.1):
        cyl(Rc + .38, .04, cx, y, cz, 'graphite', 28, 0, 'passerelle')
        garde_corps([(cx + (Rc + .36) * math.cos(k * math.pi / 8), cz + (Rc + .36) * math.sin(k * math.pi / 8)) for k in range(17)], y + .04, .28, 'jaune', .012)
    echelle(cx + Rc + .05, cz, B + .2, B + 5.1, 'x', cage=True, m='graphite')
    cyl(.07, .7, cx, B + 5.6, cz, 'graphite', 10, 0, 'eventCol'); voyant(cx, B + 6.32, cz)
    # seconde colonne (strippeur), plus basse
    sx_, sz_ = .05, -1.4
    cyl(.28, 2.6, sx_, B, sz_, 'coque', 24, .02, 'colonne2'); sphere(.28, sx_, B + 2.6, sz_, 'coque', 24, 8, 'dome2', (1, .4, 1))
    for k in range(3): cyl(.295, .04, sx_, B + .6 + k * .75, sz_, 'vertF', 24, 0, 'plateau2')
    # sphères de stockage et rack de conduites
    for k, x in enumerate((1.75, 2.75)):
        for j in range(4):
            a = j * math.pi / 2 + math.pi / 4; box(.07, .5, .07, x + .3 * math.cos(a), B, -1.55 + .3 * math.sin(a), 'graphite', 0, 'pieSph')
        sphere(.5, x, B + .95, -1.55, 'blanc' if k else 'creme', 24, 12, 'sphereR'); cyl(.51, .05, x, B + .95, -1.55, ('jaune', 'vert')[k], 24, 0, 'ceintureSph')
    for y in (B + 1.2, B + 1.45):
        tube([(cx + Rc, y, cz + .1), (sx_ - .3, y, cz + .1), (sx_ - .3, y, sz_ + .2), (1.75, y, -1.1)], .05, 'acierC', 'rackR', 2)
    for x in (-.3, .5): box(.08, 1.5, .08, x, B, cz + .1, 'graphite', 0, 'poteauRack')
    conduite([(cx, B + 3.6, cz + Rc), (cx, B + 3.6, .3), (.05, Y + .3, .3)], .06, 'acierC', 'sortieHaut')
    conduite([(cx, B + 1.2, cz + Rc), (-.4, B + 1.2, .9), (-.4, B + .5, .9), (-.1, B + .5, .9)], .06, 'acierC', 'sortieBas')
    conduite([(-2.1, B + .45, 1.2), (-2.95, B + .45, 1.2)], .07, 'acierC', 'entreeR'); bride(-3.4, B + .45, 1.2)
    conduite([(-3.38, B + .45, 1.2), (-3.0, B + .45, 1.2)], .07, 'acierC', 'entreeR2')
    Zf = .3 + D / 2 + .015
    fenetres(.7, 3, .42, B + .45, Zf); porte(2.15, B, Zf)
    voyant(2.35, Y + .05, 1.25)
    coins(3.13, 2.13, B + .006); dalles(6.16, 4.48, B)
    bouche(3.5, -1, '+x', False, 3.5 - (1.2 + W / 2), ('plastique', 'bloc')); bouche(3.5, 1, '+x', False, 3.5 - (1.2 + W / 2), ('resine', 'bloc'))

# ================================================================ fabricateur (7 × 5) : trois entrées, hall vitré, portique
def fabricateur():
    B = socleC(6.86, 4.86); W, H, D = 4.4, 1.7, 3.2
    corps(W, H, D, 0, B, 0, 'bleuV', yb=.34)
    Y = B + H
    box(W - .3, .04, D - .3, 0, Y, 0, 'coqueF', .01, 'toitFab')
    # verrière : grande baie sur le toit, à travers laquelle on voit le portique
    box(2.6, .06, 2.0, .2, Y + .04, 0, 'graphite', .01, 'cadreVerriere')
    box(2.4, .5, 1.8, .2, Y + .1, 0, 'vitre', .02, 'verriere')
    for k in range(5): box(.04, .54, 1.84, -.9 + k * .55, Y + .1, 0, 'graphite', 0, 'meneauV')
    # dans la verrière : rails, chariot et tête (vide « Coulisse », qui monte et descend)
    for sz in (-.8, .8): box(2.3, .06, .08, .2, Y + .52, sz, 'jaune', 0, 'railPort')
    box(.2, .1, 1.7, .5, Y + .5, 0, 'jaune', .01, 'pontPort')
    c = vide('Coulisse', .5, Y + .3, 0)
    for p_ in (box(.16, .25, .16, .5, Y + .25, 0, 'graphite', .01, 'teteFab'), cyl(.05, .1, .5, Y + .15, 0, 'cyan', 10, 0, 'outilFab')): enfant(p_, c)
    # tour de contrôle et antenne
    box(1.0, .9, 1.0, -1.55, Y, -.85, 'coque', .06, 'tourCtl'); box(1.04, .1, 1.04, -1.55, Y + .7, -.85, 'bleuV', .01, 'bandeCtl')
    box(.9, .25, .02, -1.55, Y + .4, -.34, 'vitre', 0, 'baieCtl')
    cyl(.04, .9, -1.85, Y + .9, -1.1, 'graphite', 8, 0, 'antenne'); voyant(-1.85, Y + 1.82, -1.1)
    box(.6, .3, .6, -1.55, Y, .8, 'graphite', .03, 'clim'); grilleCh(-1.55, Y + .3, .8, .22, 16)
    # façades : fenêtres, porte, bandes lumineuses, conduites
    Zf = D / 2 + .015
    fenetres(-.2, 5, .42, B + .9, Zf); porte(-1.6, B, Zf)
    for k in range(4): box(.03, .9, .02, -1.1 + k * .2, B + .4, Zf + .01, 'lumBleu', 0, 'bandeLum')
    ouies(1.5, B + 1.0, -D / 2 - .02, 4, 'x', 1.0)
    conduite([(-1.0, Y + .05, -D / 2 - .1), (-1.0, B + .05, -D / 2 - .1)], .05)
    conduite([(.3, Y - .3, -D / 2 - .1), (1.0, Y - .3, -D / 2 - .1), (1.0, B + .05, -D / 2 - .1)], .04)
    voyant(W / 2 - .15, Y + .06, D / 2 - .15)
    coins(3.13, 2.13, B + .006); dalles(6.16, 4.48, B)
    for k in range(19):
        t = -2.0 + k * .222
        rivet(t, B + 1.35, -D / 2, 'z')
    bouche(-3.5, -2, '-x', True, 3.5 - W / 2, ('a', 'bloc')); bouche(-3.5, 0, '-x', True, 3.5 - W / 2, ('b', 'bloc')); bouche(-3.5, 2, '-x', True, 3.5 - W / 2, ('c', 'bloc'))
    bouche(3.5, 0, '+x', False, 3.5 - W / 2, ('d', 'bloc'))

MODELES = {
    'acierie': (acierie, dict(taille=2048, relief=True)),
    'fourarc': (fourarc, dict(taille=2048, relief=True)),
    'source': (source, dict(taille=1024)),
    'geothermie': (geothermie, dict(taille=2048, relief=True)),
    'puits': (puits, dict(taille=1024, relief=True)),
    'raffinerie': (raffinerie, dict(taille=2048, relief=True, distance=1.6)),
    'fabricateur': (fabricateur, dict(taille=2048, relief=True)),
}
