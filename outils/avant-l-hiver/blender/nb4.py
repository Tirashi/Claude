# 19/12, second essai Nano Banana 3 → Blender, sur des modèles encore provisoires (lot 4-5) : aciérie, raffinerie,
# centrale à fission. Images de référence dans specs/avant-l-hiver/nb4/ (consigne : garder empreinte et trappes,
# matières de la fonderie). Mêmes empreintes, mêmes trappes et mêmes nœuds (Fumee, FumeeV, Lueur) que paliers.py.
# Règle de l'utilisateur (19/12) : pas de tour de refroidissement sur les bâtiments d'énergie, sauf la centrale nucléaire.
import math
from lib import *
from nb3 import grille_toit
from semifutur import socleC, corps, bouche, grilleCh, voyant, ouies, conduite, rivet, dalles, peinture
from paliers import coins, porte, fenetres, bride

def dents(R, x, y, z, n, m='graphite', nom='dentR'):
    """dents d'une roue dentée verticale dans le plan x-y (axe z) : petites boîtes tournées autour du moyeu"""
    for k in range(n):
        a = k / n * 2 * math.pi
        box(.08, .08, .08, x + R * math.cos(a), y + R * math.sin(a) - .04, z, m, .005, nom)

# ================================================================ aciérie (6 × 5) : convertisseur sur chevalets, roue de basculement
def n_acierie():
    B = socleC(5.86, 4.86); W, H, D = 3.8, 1.05, 3.1
    corps(W, H, D, 0, B, 0, 'orange', yb=.32)
    Y = B + H
    box(W - .12, .08, D - .12, 0, Y - .02, 0, 'graphite', .02, 'pontA'); Ya = Y + .06          # pont d'acier sombre sur le toit
    for x in (-1.3, 0, 1.3):
        for sz in (-1, 1): box(.12, H - .05, .06, x, B, sz * (D / 2 + .01), 'graphite', .01, 'poteauA')
    for sz in (-1, 1): box(W + .02, .05, .03, 0, B + .62, sz * (D / 2 + .005), 'orange', 0, 'filetA')   # filet orange à mi-hauteur
    # convertisseur : cuve sombre sur deux chevalets en A, tourillons, grande roue dentée et son moteur
    px, py = -.6, Ya + 1.05
    for sz in (-1, 1):
        z = sz * .95
        for dx in (-.5, .5): poutre((px + dx, Ya, z), (px, py + .05, z), .14, .14, 'graphite', 'chevaletA', .01)
        poutre((px - .38, Ya + .3, z), (px + .38, Ya + .3, z), .1, .1, 'graphite', 'entretoiseA', .01)
        box(.34, .24, .3, px, py - .04, z, 'graphite', .02, 'palierA'); box(.7, .05, .36, px, Ya, z, 'graphite', .01, 'semelleA')
        cyl(.13, .36, px, py + .08, sz * .62 if sz > 0 else -.98, 'acierC', 16, .01, 'tourillon', 'z')
    gz = 1.12
    cyl(.48, .06, px, py + .08, gz, 'graphite', 32, .01, 'roueA', 'z'); cyl(.16, .1, px, py + .08, gz - .02, 'acierC', 16, .01, 'moyeuA', 'z')
    dents(.5, px, py + .08, gz + .03, 22)
    for k in range(4):
        a = k * math.pi / 4; poutre((px - .42 * math.cos(a), py + .08 - .42 * math.sin(a), gz + .07), (px + .42 * math.cos(a), py + .08 + .42 * math.sin(a), gz + .07), .05, .03, 'orange', 'rayonA')
    mx = px + .78
    box(.36, .5, .3, mx, Ya, gz, 'graphite', .02, 'socleMot'); cyl(.13, .18, mx, Ya + .62, gz - .05, 'acierC', 14, .01, 'pignonA', 'z')
    box(.3, .3, .5, mx + .05, Ya + .5, gz - .55, 'coqueF', .03, 'moteurA'); voyant(mx + .05, Ya + .8, gz - .55)
    r = vide('Convertisseur', px, py, 0)
    k_ = 1.15
    ps = [tour([(r_ * k_, h * k_) for r_, h in [(.0, -.75), (.34, -.72), (.6, -.45), (.66, -.05), (.62, .25), (.42, .55), (.3, .7), (.0, .7)]], px, py, 0, 'graphite', 32, 'cuveConv')]
    ps.append(tore(.76, .05, px, py - .06, 0, 'graphite', 32, 6, 'cercleConv')); ps.append(tore(.63, .05, px, py + .34, 0, 'orange', 32, 6, 'cercleConv2'))
    ps.append(tore(.36, .06, px, py + .8, 0, 'acierC', 24, 6, 'levreConv')); ps.append(cyl(.3, .02, px, py + .805, 0, 'braise', 24, 0, 'gueuleConv'))
    for p_ in ps:
        if p_ is not None: enfant(p_, r)
    r.rotation_euler[1] = math.radians(24)                                           # gueule tournée vers la poche
    # poche de coulée rougeoyante sur son chariot à rails
    lx = .75
    for sz in (-.35, .35): box(1.9, .05, .07, lx + .1, Ya, sz, 'acierC', 0, 'railPoche')
    box(.9, .16, .9, lx, Ya + .05, 0, 'graphite', .02, 'chariotPoche')
    for sx in (-1, 1):
        for sz in (-1, 1): cyl(.07, .06, lx + sx * .32, Ya + .07, sz * .35 - (.06 if sz > 0 else 0), 'noir', 12, 0, 'roueP', 'z')
    tour([(.0, 0), (.32, 0), (.4, .52), (.42, .6), (.0, .6)], lx, Ya + .21, 0, 'graphite', 28, 'poche')
    cyl(.36, .015, lx, Ya + .79, 0, 'braise', 24, 0, 'acierFondu'); tore(.42, .045, lx, Ya + .8, 0, 'orange', 28, 6, 'levrePoche')
    for sz in (-1, 1): box(.06, .5, .06, lx, Ya + .55, sz * .44, 'graphite', 0, 'ansePoche')
    box(.06, .06, .94, lx, Ya + 1.05, 0, 'graphite', 0, 'anseHaut')
    # hotte suspendue à sa gaine, qui va jusqu'à la cheminée
    hx = px + .4
    box(1.0, .3, .9, hx, Ya + 2.15, 0, 'graphite', .03, 'hotteA'); box(.5, .2, .45, hx, Ya + 2.45, 0, 'graphite', .02, 'colHotte')
    cx, cz = 1.4, -1.05
    conduite([(hx, Ya + 2.6, 0), (hx, Ya + 2.9, 0), (1.05, Ya + 2.9, 0), (cx, Ya + 2.9, cz + .2)], .14, 'graphite', 'gaineA')
    cyl(.32, .18, cx, Ya, cz, 'graphite', 18, .02, 'baseCh'); cyl(.25, 3.5, cx, Ya + .18, cz, 'graphite', 20, .01, 'chemA', r2=.22)
    for y in (Ya + 1.3, Ya + 3.2): cyl(.255 - (y - Ya) * .009, .08, cx, y, cz, 'orange', 20, 0, 'anneauCh')
    box(.06, 1.2, .03, cx, Ya + .5, cz + .245, 'braise', 0, 'fenteCh')
    grilleCh(cx, Ya + 3.68, cz, .22, 14); vide('Fumee', cx, Ya + 3.72, cz)
    garde_corps([(-1.8, 1.45), (1.8, 1.45), (1.8, .55)], Ya, .32, 'graphite', .016)
    garde_corps([(-1.8, -.6), (-1.8, -1.45), (.9, -1.45)], Ya, .32, 'graphite', .016)
    echelle(W / 2 + .06, 1.1, B, Ya, 'x', cage=False, m='graphite')
    grille_toit(.3, Ya + .02, -1.0, .8, .5)
    Zf = D / 2 + .015
    fenetres(-.6, 4, .42, B + .38, Zf); porte(-1.5, B, Zf)
    ouies(1.4, B + .6, -D / 2 - .02, 3, 'x', .8)
    box(.3, .34, .1, 1.35, B + .2, Zf + .03, 'graphite', .02, 'armoireA'); box(.1, .1, .02, 1.35, B + .42, Zf + .085, 'jaune', 0, 'panneauDanger')
    voyant(W / 2 - .15, Ya + .02, D / 2 - .15)
    coins(2.63, 2.13, B + .006); dalles(5.16, 4.48, B)
    for k in range(15):
        t = -1.7 + k * .245
        rivet(t, B + .82, -D / 2, 'z')
        if abs(t + 1.5) > .3 and abs(t - 1.35) > .25: rivet(t, B + .82, D / 2, 'z')
    bouche(-3, -1, '-x', True, 3 - W / 2, ('lingot', 'bloc')); bouche(-3, 1, '-x', True, 3 - W / 2, ('charbon', 'roc'))
    bouche(3, 0, '+x', False, 3 - W / 2, ('acier', 'bloc'))

# ================================================================ raffinerie (7 × 5) : colonne cerclée de vert, four à ailettes rougeoyantes
def n_raffinerie():
    B = socleC(6.86, 4.86)
    W, H, D = 2.6, .9, 2.2; bx, bz = 1.2, .3
    corps(W, H, D, bx, B, bz, 'vertF', yb=.28)
    Y = B + H
    box(W - .3, .03, D - .3, bx, Y, bz, 'coqueF', .01, 'toitR')
    for x in (.6, 1.5): grille_toit(x, Y + .03, bz - .2, .46, .34, 3)
    # four de chauffe : caisson graphite, ailettes rougeoyantes en façade, cheminée
    fx, fz = -1.75, 1.2
    box(1.0, 1.0, .9, fx, B, fz, 'graphite', .04, 'fourR')
    for k in range(5): box(.08, .5, .04, fx - .3 + k * .15, B + .25, fz + .46, 'braise', .01, 'ailetteFeu')
    box(.86, .06, .06, fx, B + .2, fz + .46, 'graphite', .01, 'cadreFeu'); box(.86, .06, .06, fx, B + .78, fz + .46, 'graphite', .01, 'cadreFeu')
    cyl(.15, 1.0, fx - .2, B + 1.0, fz - .1, 'graphite', 14, .01, 'chemR'); grilleCh(fx - .2, B + 2.0, fz - .1, .15, 10)
    # arrivée du pétrole : bride au bord, vanne à volant bleu
    conduite([(-3.38, B + .45, fz), (fx - .5, B + .45, fz)], .07, 'acierC', 'entreeR'); bride(-3.4, B + .45, fz)
    cyl(.05, .34, -2.75, B + .45, fz, 'acierC', 10, 0, 'tigeVanne'); tore(.14, .025, -2.75, B + .78, fz, 'bleu', 18, 6, 'volantVanne')
    for k in range(3): poutre((-2.75, B + .78, fz), (-2.75 + .13 * math.cos(k * 2.09), B + .78, fz + .13 * math.sin(k * 2.09)), .02, .02, 'bleu', 'rayonVanne')
    # colonne de distillation : panneaux rivetés, cerclages verts, trois passerelles
    cx, cz = -1.2, -.55; Rc = .48; Hc = 5.0
    cyl(Rc + .12, .2, cx, B, cz, 'graphite', 24, .02, 'jupeCol')
    cyl(Rc, Hc, cx, B + .2, cz, 'coque', 28, .02, 'colonne')
    sphere(Rc, cx, B + .2 + Hc, cz, 'coque', 28, 10, 'domeCol', (1, .4, 1))
    for k in range(7): cyl(Rc + .02, .07, cx, B + .55 + k * .7, cz, 'vertF', 28, 0, 'cerclageCol')
    for k in range(7):
        for j in range(10):
            a = j / 10 * 2 * math.pi; rivet(cx + Rc * math.cos(a), B + .9 + k * .7, cz + Rc * math.sin(a), 'y', .022)
    for y in (B + 1.8, B + 3.5, B + 5.0):
        cyl(Rc + .38, .05, cx, y, cz, 'graphite', 28, 0, 'passerelle')
        garde_corps([(cx + (Rc + .36) * math.cos(k * math.pi / 8), cz + (Rc + .36) * math.sin(k * math.pi / 8)) for k in range(17)], y + .05, .28, 'jaune', .012)
    echelle(cx + Rc + .05, cz, B + .2, B + 5.0, 'x', cage=True, m='graphite')
    cyl(.07, .6, cx, B + 5.4, cz, 'graphite', 10, 0, 'eventCol'); voyant(cx, B + 6.0, cz)
    # strippeur cerclé de vert
    sx_, sz_ = .05, -1.4
    cyl(.28, 2.6, sx_, B, sz_, 'coque', 24, .02, 'colonne2'); sphere(.28, sx_, B + 2.6, sz_, 'coque', 24, 8, 'dome2', (1, .4, 1))
    for k in range(4): cyl(.3, .06, sx_, B + .45 + k * .6, sz_, 'vertF', 24, 0, 'cerclage2')
    conduite([(cx, B + 2.3, cz), (sx_, B + 2.3, sz_)], .05, 'acierC', 'liaisonCol')                                  # soutirage vers le strippeur
    # sphères de stockage (hors du passage des tapis) : le strippeur les remplit, elles alimentent l'atelier
    sy, sr = -1.98, .42
    for k, x in enumerate((1.6, 2.5)):
        for j in range(4):
            a = j * math.pi / 2 + math.pi / 4; box(.07, .45, .07, x + .26 * math.cos(a), B, sy + .26 * math.sin(a), 'graphite', 0, 'pieSph')
        sphere(sr, x, B + .85, sy, 'coque', 24, 12, 'sphereR'); cyl(sr + .01, .06, x, B + .82, sy, 'vertF', 24, 0, 'ceintureSph')
        conduite([(x, B + .9, -1.4), (x, B + .9, sy + sr - .03)], .045, 'acierC', 'brancheSph')                 # remplissage
        conduite([(x - .2, B + .6, sy + sr - .08), (x - .2, B + .6, bz - D / 2 + .02)], .05, 'acierC', 'versAtelier')  # vers l'atelier
    conduite([(sx_ + .27, B + .9, sz_), (2.5, B + .9, -1.4)], .06, 'acierC', 'collecteurSph')
    for x in (1.05, 2.05): poutre((x, B, -1.4), (x, B + .86, -1.4), .08, .08, 'graphite', 'poteauRack')
    conduite([(cx + .3, B + 1.6, cz + .3), (bx - W / 2 - .25, B + 1.6, cz + .3), (bx - W / 2 - .25, B + .65, cz + .3), (bx - W / 2 + .02, B + .65, cz + .3)], .06, 'acierC', 'sortieHaut')
    conduite([(cx, B + 1.2, cz + Rc), (-.4, B + 1.2, .9), (-.4, B + .5, .9), (bx - W / 2, B + .5, .9)], .06, 'acierC', 'sortieBas')
    conduite([(fx + .5, B + .6, fz - .2), (cx + .1, B + .6, fz - .2), (cx + .1, B + .6, cz + Rc)], .06, 'acierC', 'versColonne')
    Zf = bz + D / 2 + .015
    fenetres(.7, 3, .42, B + .45, Zf); porte(2.15, B, Zf)
    voyant(2.35, Y + .05, 1.25)
    coins(3.13, 2.13, B + .006); dalles(6.16, 4.48, B)
    bouche(3.5, -1, '+x', False, 3.5 - (bx + W / 2), ('plastique', 'bloc')); bouche(3.5, 1, '+x', False, 3.5 - (bx + W / 2), ('resine', 'bloc'))

# ================================================================ centrale à fission (7 × 7) : dôme à nervures, tour de refroidissement
def n_fission():
    B = socleC(6.86, 6.86)
    cx, cz, R = -1.0, -.6, 1.5
    cyl(R + .06, .2, cx, B, cz, 'graphite', 40, 0, 'jupeF')
    cyl(R, 1.4, cx, B + .2, cz, 'coque', 40, .02, 'enceinte')
    Hd = R * .7; yd = B + 1.6
    sphere(R, cx, yd, cz, 'coque', 40, 16, 'dome', (1, .7, 1))
    cyl(R + .05, .16, cx, B + 1.4, cz, 'jaune', 40, 0, 'bandeF')
    for k in range(8):                                                                    # nervures du dôme jusqu'à la couronne
        a = k / 8 * 2 * math.pi; pts = []
        for i in range(9):
            t = i / 8 * math.radians(78); rr = (R + .02) * math.cos(t); pts.append((cx + rr * math.cos(a), yd + (Hd + .015) * math.sin(t), cz + rr * math.sin(a)))
        tube(pts, .05, 'graphite', 'nervureF', 2)
        box(.12, .35, .12, cx + (R + .03) * math.cos(a), B + .2, cz + (R + .03) * math.sin(a), 'graphite', .01, 'contrefortF', -a)
    tore(R * math.cos(math.radians(78)) + .02, .07, cx, yd + Hd * math.sin(math.radians(78)) + .01, cz, 'graphite', 24, 6, 'couronneF')
    cyl(.22, .12, cx, yd + Hd - .02, cz, 'graphite', 16, .01, 'capF')
    box(.8, 1.0, .35, cx, B, cz + R - .1, 'graphite', .02, 'sasF'); box(.5, .75, .04, cx, B, cz + R + .1, 'coqueF', .01, 'porteSas')
    box(.6, .08, .04, cx, B + .82, cz + R + .1, 'jaune', 0, 'bandeSas')
    vide('Lueur', cx, yd + Hd + .4, cz)
    # salle des turbines : réservoir couché sur le toit, conduites jaunes
    tx, tz = 1.55, 1.45; W, H, D = 2.6, 1.1, 1.9
    corps(W, H, D, tx, B, tz, 'jaune', yb=.3)
    Yt = B + H
    box(W - .2, .06, D - .2, tx, Yt - .02, tz, 'graphite', .02, 'toitTF')
    for x in (tx - .7, tx + .5): box(.12, .25, .7, x, Yt + .04, tz - .1, 'graphite', .01, 'berceauTF')
    cyl(.36, 1.7, tx - .95, Yt + .45, tz - .1, 'coque', 28, .03, 'reservoirTF', 'x')
    for x in (tx - .7, tx + .5): cyl(.375, .06, x - .03, Yt + .45, tz - .1, 'jaune', 28, 0, 'cerclageTF', 'x')
    grille_toit(tx + .2, Yt + .04, tz + .55, .5, .4, 3)
    fenetres(tx - .8, 4, .42, B + .5, tz + D / 2 + .015)
    conduite([(cx + R - .05, B + .9, cz + .4), (tx - W / 2 - .15, B + .9, cz + .4), (tx - W / 2 - .15, B + .9, tz), (tx - W / 2 + .02, B + .9, tz)], .1, 'jaune', 'vapeurF')
    conduite([(tx + .75, Yt + .45, tz - .1), (tx + 1.05, Yt + .45, tz - .1), (tx + 1.05, B + .5, tz - .1), (tx + W / 2 - .02, B + .5, tz - .1)], .06, 'jaune', 'retourTF')
    # tour de refroidissement : coque hyperbolique cerclée, lèvre jaune, pieds en treillis
    rx, rz, R0 = 1.75, -1.55, 1.15; hp = .42; yt = B + hp
    # coque creuse : on monte par l'extérieur, lèvre, on redescend par l'intérieur jusqu'au bassin
    tour([(R0, 0), (R0 * .84, .7), (R0 * .68, 1.6), (R0 * .64, 2.1), (R0 * .7, 2.6), (R0 * .63, 2.6), (R0 * .58, 2.1), (R0 * .62, 1.6), (R0 * .78, .7), (R0 * .93, .18), (0, .18)], rx, yt, rz, 'coque', 40, 'tourF')
    cyl(R0 * .9, .015, rx, yt + .18, rz, 'eau', 36, 0, 'bassinF')
    for h, rr in ((.35, R0 * .92), (1.0, R0 * .77), (1.7, R0 * .675), (2.25, R0 * .655)):
        tore(rr + .015, .035, rx, yt + h, rz, 'graphite', 40, 6, 'cercleTour')
    tore(R0 * .665, .05, rx, yt + 2.6, rz, 'jaune', 40, 6, 'levreF')
    cyl(R0 + .05, .06, rx, yt - .02, rz, 'graphite', 40, 0, 'anneauBaseF')
    n = 12; pp = [(rx + (R0 - .02) * math.cos(k / n * 2 * math.pi), rz + (R0 - .02) * math.sin(k / n * 2 * math.pi)) for k in range(n)]
    for k in range(n):
        (x0, z0), (x1, z1) = pp[k], pp[(k + 1) % n]
        poutre((x0, B, z0), (x0, yt, z0), .07, .07, 'graphite', 'pieF')
        poutre((x0, B + .02, z0), (x1, yt - .02, z1), .035, .035, 'graphite', 'croixF'); poutre((x1, B + .02, z1), (x0, yt - .02, z0), .035, .035, 'graphite', 'croixF')
    vide('FumeeV', rx, yt + 2.7, rz)
    # eau de refroidissement : bride au bord est
    bride(3.43, B + .4, .2); conduite([(3.4, B + .4, .2), (rx, B + .4, .2), (rx, B + .4, rz + R0 - .05)], .07, 'bleu', 'eauF')
    # bâtiment de manutention du combustible, ouvert sur le tapis
    corps(1.3, .95, 1.1, -2.35, B, 0, 'jaune', yb=.28)
    box(1.1, .04, .9, -2.35, B + .95, 0, 'graphite', .01, 'toitM'); voyant(-2.0, B + 1.0, .3)
    conduite([(-1.7, B + .5, 0), (cx - R + .05, B + .5, 0)], .09, 'graphite', 'transfertF')
    garde_corps([(-3.2, 2.0), (-.2, 2.0)], B, .32, 'jaune', .015)
    # trèfle radioactif peint au sol
    tx_, tz_ = -1.6, 2.55
    peinture([(tx_ + .42 * math.cos(k * math.pi / 16), tz_ + .42 * math.sin(k * math.pi / 16)) for k in range(32)], B + .006, 'jaune', 'peintTrefleFond')
    for j in range(3):
        a0 = j * 2 * math.pi / 3 + math.pi / 2 - math.pi / 6
        pts = [(tx_ + .1 * math.cos(a0), tz_ + .1 * math.sin(a0))] + [(tx_ + .36 * math.cos(a0 + i * math.pi / 3 / 6), tz_ + .36 * math.sin(a0 + i * math.pi / 3 / 6)) for i in range(7)] + [(tx_ + .1 * math.cos(a0 + math.pi / 3), tz_ + .1 * math.sin(a0 + math.pi / 3))]
        peinture(pts, B + .008, 'noir', 'peintTrefle')
    peinture([(tx_ + .07 * math.cos(k * math.pi / 6), tz_ + .07 * math.sin(k * math.pi / 6)) for k in range(12)], B + .008, 'noir', 'peintTrefleC')
    coins(3.13, 3.13, B + .006); dalles(6.48, 6.48, B)
    bouche(-3.5, 0, '-x', True, .5, ('a', 'bloc'))

MODELES = {
    'acierie': (n_acierie, dict(taille=2048, relief=True)),
    'raffinerie': (n_raffinerie, dict(taille=2048, relief=True, distance=1.6)),
    'fission': (n_fission, dict(taille=2048, relief=True)),
}
