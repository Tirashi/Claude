# 19/12, troisième essai Nano Banana 3 → Blender, avec la méthode retenue : images faites d'après les bâtiments validés
# (fonderie, cimenterie, centrale à vapeur, centrale à bois) et une consigne qui décrit la fonction réelle, choisies par
# l'utilisateur avant la modélisation (specs/avant-l-hiver/nb5/) : aciérie B, géothermie B, fission A, raffinerie B.
# Mêmes empreintes et trappes que le jeu ; les conduites d'arrivée (pétrole, eau) arrivent au bord de l'empreinte à la
# hauteur des conduites du jeu (YC = 0,46), où le jeu pose sa bride bleue.
import math
from lib import *
from semifutur import _percer, socleC, corps, bouche, grilleCh, voyant, ouies, conduite, rivet, dalles, peinture
from paliers import coins, porte, fenetres, bride
from nb3 import grille_toit

YC = .46   # hauteur des conduites du jeu (energie.js)

def arrivee(x_bord, z, x_fin, nom, vanne=True):
    """conduite d'arrivée le long de x : du bord de l'empreinte (bride bleue, là où le jeu branche sa conduite)
       jusqu'au mur du bâtiment en x_fin, sur un petit support ; volant de vanne bleu au milieu"""
    conduite([(x_bord, YC, z), (x_fin, YC, z)], .09, 'acierC', nom)
    bride(x_bord, YC, z)
    xm = (x_bord + x_fin) / 2
    box(.14, YC - .2 - .09, .14, xm, .2, z, 'graphite', .01, 'supportArr')
    if vanne:
        cyl(.13, .14, xm - .07, YC, z, 'graphite', 14, .01, 'corpsVanne', 'x')
        cyl(.03, .28, xm, YC, z, 'acierC', 8, 0, 'tigeVanne'); tore(.13, .022, xm, YC + .29, z, 'bleu', 18, 6, 'volantVanne')
        for k in range(3): poutre((xm, YC + .29, z), (xm + .12 * math.cos(k * 2.09), YC + .29, z + .12 * math.sin(k * 2.09)), .02, .02, 'bleu', 'rayonVanne')

def treillis(x, z, y0, y1, w, axe='x', m='graphite', nom='treillis'):
    """portique en treillis : deux montants écartés de w (le long de axe), croisillons, traverse en haut"""
    ux, uz = (1, 0) if axe == 'x' else (0, 1)
    a = (x - ux * w / 2, z - uz * w / 2); b = (x + ux * w / 2, z + uz * w / 2)
    for p in (a, b): poutre((p[0], y0, p[1]), (p[0], y1, p[1]), .08, .08, m, nom + 'M')
    n = max(1, int((y1 - y0) / .5))
    for k in range(n):
        ya, yb = y0 + k * (y1 - y0) / n, y0 + (k + 1) * (y1 - y0) / n
        poutre((a[0], ya, a[1]), (b[0], yb, b[1]), .035, .035, m, nom + 'X'); poutre((b[0], ya, b[1]), (a[0], yb, a[1]), .035, .035, m, nom + 'X')
    poutre((a[0], y1, a[1]), (b[0], y1, b[1]), .1, .1, m, nom + 'T')

def plateforme(cx, cz, R, y, m_rambarde='graphite', ouverture=None):
    """passerelle circulaire autour d'une colonne : plancher grillagé, rambarde (ouverte là où arrive l'échelle)"""
    cyl(R, .05, cx, y, cz, 'graphite', 28, 0, 'passerelle')
    n = 24; pts = []
    for k in range(n + 1):
        a = k / n * 2 * math.pi
        if ouverture is not None and abs(((a - ouverture + math.pi) % (2 * math.pi)) - math.pi) < .3:
            if pts: garde_corps(pts, y + .05, .3, m_rambarde, .013); pts = []
            continue
        pts.append((cx + (R - .03) * math.cos(a), cz + (R - .03) * math.sin(a)))
    if len(pts) > 1: garde_corps(pts, y + .05, .3, m_rambarde, .013)

def colonne(cx, cz, R, y0, H, accent, nom='colonne'):
    cyl(R + .1, .22, cx, y0, cz, 'graphite', 24, .02, nom + 'Jupe')
    cyl(R, H, cx, y0 + .22, cz, 'coque', 28, .02, nom)
    sphere(R, cx, y0 + .22 + H, cz, 'coque', 28, 10, nom + 'Dome', (1, .45, 1))
    for y in (y0 + .22 + H * .82, y0 + .22 + H * .3): cyl(R + .015, .08, cx, y, cz, accent, 28, 0, nom + 'Bande')
    for k in range(4):
        y = y0 + .45 + k * H / 4.2
        for j in range(12): rivet(cx + R * math.cos(j * math.pi / 6), y, cz + R * math.sin(j * math.pi / 6), 'y', .02)
    return y0 + .22 + H

# ================================================================ aciérie (6 × 5) : trémie, tour du convertisseur, hall de coulée
def n_acierie():
    B = socleC(5.86, 4.86)
    # 1. bâtiment de chargement (les deux tapis d'entrée) et sa trémie
    lx, lw, ld, lh = -1.65, 1.7, 2.6, 1.05
    corps(lw, lh, ld, lx, B, 0, 'orange', yb=.32); Yl = B + lh
    box(lw - .12, .06, ld - .12, lx, Yl - .02, 0, 'graphite', .02, 'toitCharg')
    hx, hz = lx - .1, -.35
    for sx in (-1, 1):
        for sz in (-1, 1): poutre((hx + sx * .45, Yl + .04, hz + sz * .45), (hx + sx * .45, Yl + 1.0, hz + sz * .45), .08, .08, 'graphite', 'pieTremie')
        poutre((hx + sx * .45, Yl + .1, hz - .45), (hx + sx * .45, Yl + .95, hz + .45), .035, .035, 'graphite', 'croixTremie')
    tr = tour([(.12, 0), (.62, .7), (.66, .76), (.6, .76)], 0, Yl + .55, 0, 'graphite', 4, 'tremie'); tr.rotation_euler[2] = math.pi / 4; tr.location = G(hx, 0, hz) + tr.location
    for (dx_, dz_, w_, d_) in ((0, -.46, .98, .06), (0, .46, .98, .06), (-.46, 0, .06, .98), (.46, 0, .06, .98)): box(w_, .08, d_, hx + dx_, Yl + 1.27, hz + dz_, 'orange', .01, 'levreTremie')
    box(.8, .06, .8, hx, Yl + 1.16, hz, 'charbon', .01, 'tasTremie')                                    # le tas dans la trémie
    for k in range(5): roc(.09, hx - .25 + k * .12, Yl + 1.22, hz + (-.15, .1, -.05, .18, -.2)[k], 'charbon' if k % 2 else 'rocheF', seed=k + 4, sub=1, nom='chargeTremie')
    # bande inclinée de la trémie jusqu'au gueulard de la tour
    tx, tz, tw, td, th = .0, .25, 1.45, 1.7, 2.75
    poutre((hx + .2, Yl + .65, hz + .1), (tx - tw / 2 + .02, B + 2.15, hz + .3), .32, .12, 'graphite', 'skip', .01)
    poutre((hx + .2, Yl + .73, hz + .1), (tx - tw / 2 + .02, B + 2.23, hz + .3), .26, .03, 'noir', 'bandeSkip')
    for k in range(4):
        t = (k + .5) / 4; xa = hx + .2 + t * (tx - tw / 2 - hx - .2)
        roc(.06, xa, Yl + .75 + t * (B + 2.15 - Yl - .65), hz + .1 + t * .2, 'charbon', seed=k + 9, sub=1, nom='chargeSkip')
    poutre((hx + .9, Yl, hz + .2), (hx + .9, Yl + .95, hz + .2), .07, .07, 'graphite', 'appuiSkip')
    echelle(lx + lw / 2 - .3, ld / 2 + .02, B, Yl, 'z', cage=False, m='graphite')
    garde_corps([(lx - lw / 2 + .1, .4), (lx - lw / 2 + .1, 1.2), (lx + .3, 1.2)], Yl + .04, .32, 'graphite', .015)
    fenetres(lx - .2, 2, .42, B + .45, ld / 2 + .015)
    # 2. tour du convertisseur, haute, à pans coupés ; grande baie où l'on voit la coulée
    corps(tw, th, td, tx, B, tz, 'orange', yb=.3); Yt = B + th
    box(tw - .1, .08, td - .1, tx, Yt - .02, tz, 'graphite', .02, 'toitTour')
    for sx in (-1, 1):
        for sz in (-1, 1): box(.12, th, .12, tx + sx * (tw / 2 + .01), B, tz + sz * (td / 2 + .01), 'graphite', .02, 'pilierTour')
    Zf = tz + td / 2
    by0, by1 = B + 1.05, B + 2.15
    _percer(tx, Zf, 0, by0, by1, .95, ep=.9, noms=('coqueC', 'bandeC', 'jupeC'))                         # la baie creusée dans la coque
    box(.95, by1 - by0, .04, tx, by0, Zf - .45, 'noir', 0, 'fondBaie')
    box(.9, .5, .04, tx, by0 + .05, Zf - .45, 'chaud', 0, 'lueurBaie')                                # la lueur de la coulée au fond
    for sx in (-1, 1): box(.1, by1 - by0 + .1, .14, tx + sx * .52, by0 - .05, Zf + .02, 'graphite', .01, 'cadreBaie')
    for y in (by0 - .08, by1 - .02): box(1.14, .1, .14, tx, y, Zf + .02, 'graphite', .01, 'cadreBaie')
    cv = vide('Convertisseur', tx - .1, by0 + .62, Zf - .2)
    _ = None
    for o in (tour([(0, -.35), (.2, -.33), (.3, -.15), (.31, .05), (.22, .25), (.14, .32), (0, .32)], tx - .1, by0 + .62, Zf - .2, 'graphite', 20, 'cuveConv'),
              tore(.15, .03, tx - .1, by0 + .94, Zf - .2, 'acierC', 16, 5, 'levreConv'), cyl(.12, .01, tx - .1, by0 + .945, Zf - .2, 'braise', 16, 0, 'gueuleConv')):
        enfant(o, cv)
    cv.rotation_euler[1] = math.radians(35)
    tour([(0, 0), (.2, 0), (.24, .3), (.26, .34), (0, .34)], tx + .25, by0 + .02, Zf - .18, 'graphite', 18, 'poche')
    cyl(.22, .01, tx + .25, by0 + .35, Zf - .18, 'braise', 18, 0, 'acierPoche')
    poutre((tx + .06, by0 + .88, Zf - .2), (tx + .24, by0 + .36, Zf - .18), .05, .05, 'braise', 'jetAcier')            # le jet d'acier fondu
    # balcon sous la baie, échelle depuis le sol
    box(1.2, .05, .5, tx, by0 - .2, Zf + .25, 'graphite', .01, 'balcon')
    for sx in (-1, 1): poutre((tx + sx * .55, by0 - .2, Zf + .05), (tx + sx * .55, by0 - .55, Zf + .02), .05, .05, 'graphite', 'consoleBalcon')
    garde_corps([(tx - .58, Zf + .05), (tx - .58, Zf + .47), (tx + .4, Zf + .47)], by0 - .15, .3, 'graphite', .013)
    echelle(tx + .52, Zf + .3, B, by0 - .15, 'x', cage=False, m='graphite')
    porte(tx - .35, B, Zf + .015); ouies(tx + .3, Yt - .5, Zf + .02, 3, 'x', .4)
    box(.22, .55, .16, tx + .45, B, Zf + .1, 'graphite', .02, 'armoireTour'); box(.22, .55, .16, tx + .2, B, Zf + .1, 'graphite', .02, 'armoireTour')
    # hotte, gaine coudée, cheminée derrière la tour
    cyl(.32, .12, tx, Yt + .06, tz, 'graphite', 20, .01, 'colHotte'); cyl(.26, .06, tx, Yt + .18, tz, 'orange', 20, 0, 'bagueHotte')
    cx, cz = tx + .55, tz - 1.35
    conduite([(tx, Yt + .2, tz), (tx, Yt + .75, tz), (tx, Yt + .75, cz + .45), (cx, Yt + .75, cz + .45), (cx, Yt + .75, cz + .2)], .14, 'graphite', 'gaineFumees')
    cyl(.34, .2, cx, B, cz, 'graphite', 20, .02, 'baseCh'); cyl(.27, 4.3, cx, B + .2, cz, 'coque', 22, .01, 'chemA', r2=.24)
    for y in (B + 1.6, B + 4.0): cyl(.275 - (y - B) * .007, .09, cx, y, cz, 'orange', 22, 0, 'anneauCh')
    grilleCh(cx, B + 4.5, cz, .24, 14); vide('Fumee', cx, B + 4.55, cz)
    echelle(cx + .28, cz, B, B + 4.4, 'x', cage=False, m='graphite')
    # 3. hall de coulée : la bande d'acier rougeoyante file sur ses rouleaux vers la sortie
    rx, rw, rd, rh = 1.62, 1.75, 2.3, 1.1
    corps(rw, rh, rd, rx, B, .2, 'orange', yb=.32); Yr = B + rh
    box(rw - .1, .07, rd - .1, rx, Yr - .02, .2, 'graphite', .02, 'toitCoulee')
    for x in (rx - .4, rx + .35): grille_toit(x, Yr + .05, .05, .5, .5, 4)
    for x in (rx - .55, rx + .55): conduite([(x, Yr + .02, .9), (x, Yr + .35, .9), (x + .2, Yr + .35, .9), (x + .2, Yr + .2, .9)], .05, 'graphite', 'eventCoulee')
    Zr = .2 + rd / 2
    _percer(rx - .05, Zr, 0, B + .35, B + .8, 1.25, ep=.8, noms=('coqueC', 'bandeC', 'jupeC'))
    box(1.25, .45, .04, rx - .05, B + .35, Zr - .4, 'chaud', 0, 'fondVitre')
    box(1.35, .08, .12, rx - .05, B + .3, Zr + .02, 'graphite', .01, 'cadreVitre'); box(1.35, .08, .12, rx - .05, B + .8, Zr + .02, 'graphite', .01, 'cadreVitre')
    box(1.25, .1, .36, rx - .05, B + .35, Zr - .2, 'graphite', 0, 'litRouleaux')
    for k in range(5): cyl(.06, .3, rx - .55 + k * .25, B + .5, Zr - .35, 'acierC', 12, 0, 'rouleau', 'z')
    box(1.15, .04, .26, rx - .05, B + .56, Zr - .2, 'braise', 0, 'bandeAcier')
    box(1.3, .4, .02, rx - .05, B + .37, Zr + .01, 'vitre', 0, 'vitreCoulee')
    voyant(rx + rw / 2 - .15, Yr + .05, .2 + rd / 2 - .15)
    coins(2.63, 2.13, B + .006); dalles(5.16, 4.48, B)
    bouche(-3, -1, '-x', True, 3 - (-lx + lw / 2), ('lingot', 'bloc')); bouche(-3, 1, '-x', True, 3 - (-lx + lw / 2), ('charbon', 'roc'))
    bouche(3, 0, '+x', False, 3 - (rx + rw / 2), ('acier', 'bloc'))

# ================================================================ géothermie (5 × 5) : puits, séparateur, turbine vitrée, aérocondenseur
def tete_puits(x, z, B, k):
    cyl(.28, .06, x, B, z, 'graphite', 18, .01, 'dallePuits')
    for i, (r, h) in enumerate(((.15, .22), (.12, .2), (.15, .1), (.11, .22), (.13, .08))):
        y = B + .06 + sum(hh for _, hh in ((.15, .22), (.12, .2), (.15, .1), (.11, .22), (.13, .08))[:i])
        cyl(r, h, x, y, z, 'graphite', 16, .005, 'corpsPuits')
    for s in (-1, 1):
        cyl(.06, .27, x + (.08 if s > 0 else -.35), B + .38, z, 'graphite', 10, 0, 'brasPuits', 'x')
        tore(.075, .018, x + s * .3, B + .38, z, 'graphite', 14, 5, 'volantPuits', 'x')
    cyl(.025, .14, x, B + .88, z, 'acierC', 8, 0, 'tigeMano'); cyl(.07, .03, x, B + 1.02, z - .015, 'blanc', 14, .004, 'manometre', 'z')
    vide('FumeeV%d' % k, x, B + 1.1, z)

def n_geothermie():
    B = socleC(4.86, 4.86)
    # source chaude bordée de pierres (devant à gauche), où retourne l'eau
    px, pz = -1.05, 1.0
    peinture([(px + .78 * math.cos(a) * (1 + .1 * math.sin(3 * a)), pz + .62 * math.sin(a) * (1 + .08 * math.cos(2 * a))) for a in [k * math.pi / 14 for k in range(28)]], B + .008, 'eau', 'peintSource')
    cyl(.7, .02, px, B + .005, pz, 'eau', 28, 0, 'eauSource'); vide('FumeeV9', px, B + .3, pz)
    for k in range(16):
        a = k / 16 * 2 * math.pi
        roc(.13 + .03 * (k % 3), px + .82 * math.cos(a), B, pz + .68 * math.sin(a), 'rocheC', seed=k + 20, sub=1, nom='pierreSource')
    # deux têtes de puits derrière la source, rejet dans la source
    w1, w2 = (-1.95, -.15), (-1.15, -.55)
    tete_puits(*w1, B, 0); tete_puits(*w2, B, 1)
    conduite([(w1[0] + .3, B + .38, w1[1]), (w1[0] + .55, B + .38, w1[1]), (w1[0] + .55, B + .1, w1[1] + .6)], .045, 'acierC', 'rejetSource')
    # collecteur de vapeur (blanc, bagues sarcelle) sur portiques, avec sa boucle de dilatation, jusqu'au séparateur
    yv = B + .95
    conduite([(w1[0], B + 1.04, w1[1]), (w1[0], yv + .25, w1[1]), (w1[0], yv + .25, -1.0), (w2[0], yv + .25, -1.0)], .08, 'blanc', 'vapeur1')
    conduite([(w2[0], B + 1.04, w2[1]), (w2[0], yv + .25, w2[1]), (w2[0], yv + .25, -1.0)], .08, 'blanc', 'vapeur2')
    pts = [(w2[0], yv + .25, -1.0), (-.6, yv + .25, -1.0), (-.6, yv + .25, -1.7), (-.15, yv + .25, -1.7), (-.15, yv + .25, -1.0), (.05, yv + .25, -1.0)]
    conduite(pts, .1, 'blanc', 'collecteur')
    for x in (-.6, -.15):
        cyl(.105, .07, x, yv + .25 - .035, -1.35, 'sarcelle', 14, 0, 'bagueBoucle', 'z')
    for (x, z) in ((-1.55, -1.0), (-.6, -1.35), (-.15, -1.35), (-.6, -1.0)):
        poutre((x - .25, B, z), (x - .25, yv + .15, z), .07, .07, 'graphite', 'portique'); poutre((x + .25, B, z), (x + .25, yv + .15, z), .07, .07, 'graphite', 'portique')
        poutre((x - .3, yv + .15, z), (x + .3, yv + .15, z), .09, .09, 'graphite', 'portique')
    # séparateur horizontal sur berceaux, puis la turbine
    sx, sz = .55, -.55
    for x in (sx - .35, sx + .35): box(.12, .38, .5, x, B, sz, 'graphite', .01, 'berceauSep')
    cyl(.3, 1.0, sx - .5, B + .62, sz, 'coque', 24, .02, 'separateur', 'x')
    for x in (sx - .5, sx + .5): sphere(.3, x, B + .62, sz, 'coque', 24, 10, 'fondSep', (.45, 1, 1))
    for x in (sx - .25, sx + .2): cyl(.31, .06, x, B + .62, sz, 'sarcelle', 24, 0, 'bagueSep', 'x')
    tore(.1, .018, sx, B + .62, sz + .32, 'graphite', 14, 5, 'trouHomme', 'z')
    conduite([(.05, yv + .25, -1.0), (.05, yv + .25, sz), (sx - .7, yv + .25, sz), (sx - .7, B + .7, sz)], .1, 'blanc', 'arriveeSep')
    conduite([(sx + .3, B + .9, sz), (sx + .3, B + 1.25, sz), (sx + .3, B + 1.25, -1.0)], .09, 'blanc', 'versTurbine')
    conduite([(sx, B + .32, sz), (sx, B + .1, sz), (sx - .9, B + .1, sz + .9), (px + .6, B + .1, pz)], .04, 'acierC', 'purgeSep')
    # salle de la turbine : grande vitre, turbine et alternateur dedans, toit à rambarde, groupe de ventilation
    bx, bz, bw, bd, bh = 1.15, -1.45, 2.1, 1.65, 1.55
    corps(bw, bh, bd, bx, B, bz, 'sarcelle', yb=.3); Yb = B + bh
    box(bw - .06, .1, bd - .06, bx, Yb - .02, bz, 'graphite', .02, 'toitTurb')
    Zb = bz + bd / 2
    box(1.5, .75, .06, bx - .1, B + .45, Zb - .02, 'noir', 0, 'fondVitreT')
    cyl(.22, .9, bx - .65, B + .82, Zb - .35, 'acierC', 20, .02, 'turbineV', 'x'); box(.45, .45, .45, bx + .45, B + .6, Zb - .35, 'sarcelle', .03, 'alternateurV')
    for k in range(4): cyl(.24, .03, bx - .55 + k * .2, B + .82, Zb - .35, 'graphite', 20, 0, 'aubesV', 'x')
    box(.9, .3, .5, bx - .2, B + .3, Zb - .35, 'graphite', .02, 'socleTurbV')
    box(1.55, .06, .1, bx - .1, B + .4, Zb + .01, 'graphite', .01, 'cadreV'); box(1.55, .06, .1, bx - .1, B + 1.22, Zb + .01, 'graphite', .01, 'cadreV')
    for x in (bx - .85, bx - .35, bx + .15, bx + .65): box(.06, .86, .1, x, B + .4, Zb + .01, 'graphite', .01, 'meneauV')
    box(1.5, .76, .02, bx - .1, B + .44, Zb + .01, 'vitre', 0, 'vitreTurb')
    garde_corps([(bx - bw / 2 + .08, bz - bd / 2 + .08), (bx + bw / 2 - .08, bz - bd / 2 + .08), (bx + bw / 2 - .08, bz + bd / 2 - .08), (bx - bw / 2 + .08, bz + bd / 2 - .08), (bx - bw / 2 + .08, bz - bd / 2 + .08)], Yb + .08, .3, 'graphite', .014)
    echelle(bx + bw / 2 + .02, bz + .3, B, Yb + .08, 'x', cage=False, m='graphite')
    box(.7, .4, .45, bx - .2, Yb + .08, bz - .2, 'coque', .04, 'groupeVent')
    for x in (bx - .37, bx - .03): cyl(.13, .02, x, Yb + .48, bz - .2, 'noir', 16, 0, 'fondVentT'); tore(.13, .02, x, Yb + .5, bz - .2, 'graphite', 16, 5, 'bagueVentT')
    grille_toit(bx + .55, Yb + .08, bz + .3, .45, .3, 3)
    # aérocondenseur sur pieds (devant à droite) : la vapeur sortie de la turbine y redevient eau, qui retourne au puits
    ax, az, aw, ad, ah = 1.0, 1.1, 1.45, 1.05, .6
    for sx_ in (-1, 1):
        for sz_ in (-1, 1): poutre((ax + sx_ * (aw / 2 - .08), B, az + sz_ * (ad / 2 - .08)), (ax + sx_ * (aw / 2 - .08), B + ah, az + sz_ * (ad / 2 - .08)), .08, .08, 'graphite', 'pieAero')
    box(aw, .25, ad, ax, B + ah, az, 'coque', .03, 'caissonAero'); box(aw + .02, .05, ad + .02, ax, B + ah + .12, az, 'sarcelle', .01, 'bandeAero')
    for i in range(3):
        for j in range(2):
            fx, fz = ax - .45 + i * .45, az - .24 + j * .48
            tore(.17, .03, fx, B + ah + .27, fz, 'graphite', 20, 6, 'viroleAero'); cyl(.16, .01, fx, B + ah + .25, fz, 'noir', 18, 0, 'fondAero')
            h = vide('Helice%d' % (i * 2 + j), fx, B + ah + .28, fz)
            enfant(cyl(.04, .04, fx, B + ah + .25, fz, 'acierC', 10, 0, 'moyeuAero'), h)
            for k in range(4): enfant(poutre((fx, B + ah + .28, fz), (fx + .14 * math.cos(k * math.pi / 2 + .4), B + ah + .28, fz + .14 * math.sin(k * math.pi / 2 + .4)), .05, .012, 'acierC', 'paleAero'), h)
    conduite([(bx - .6, B + .5, Zb), (bx - .6, B + .5, az - ad / 2 - .15), (ax - .4, B + .5, az - ad / 2 - .15), (ax - .4, B + ah + .05, az - ad / 2 - .15), (ax - .4, B + ah + .05, az - ad / 2 + .02)], .07, 'blanc', 'versAero')
    conduite([(ax - aw / 2 - .02, B + ah + .12, az + .2), (ax - aw / 2 - .25, B + ah + .12, az + .2), (ax - aw / 2 - .25, B + .1, az + .2), (px + .75, B + .1, az + .2)], .06, 'blanc', 'retourEau')
    # transformateur clôturé, câbles depuis la salle
    tx_, tz_ = 2.0, .1
    box(.55, .55, .45, tx_, B, tz_, 'coqueF', .03, 'transfo')
    for k in range(5): box(.03, .42, .5, tx_ - .22 + k * .11, B + .06, tz_, 'graphite', 0, 'ailetteTr')
    for k in range(3): cyl(.035, .3, tx_ - .15 + k * .15, B + .55, tz_, 'cuivre', 10, .004, 'borneTr')
    for k in range(3): courbe([(tx_ - .15 + k * .15, B + .85, tz_), (tx_ - .15 + k * .15, B + 1.0, tz_ - .3), (bx + .73 + k * .1, B + 1.1, Zb + .02)], .015, 'noir', 'cableTr', n=6)
    garde_corps([(tx_ - .4, tz_ + .4), (tx_ + .35, tz_ + .4), (tx_ + .35, tz_ - .4)], B, .42, 'graphite', .012)
    coins(2.13, 2.13, B + .006, .8, .7); dalles(4.48, 4.48, B)

# ================================================================ centrale à fission (7 × 7) : enceinte, salle des turbines, tour, poste électrique
def n_fission():
    B = socleC(6.86, 6.86)
    # bâtiment du combustible (le tapis d'entrée), ventilation sur le toit
    fx, fw, fd, fh = -2.45, 1.3, 1.4, 1.0
    corps(fw, fh, fd, fx, B, 0, 'jaune', yb=.3); Yf = B + fh
    box(fw - .1, .06, fd - .1, fx, Yf - .02, 0, 'graphite', .02, 'toitComb')
    box(.55, .2, .4, fx + .1, Yf + .04, -.15, 'coque', .02, 'ventComb')
    for z in (-.25, -.05): cyl(.08, .02, fx + .1, Yf + .24, z, 'noir', 14, 0, 'fondVentC')
    porte(fx + .2, B, fd / 2 + .015)
    # enceinte du réacteur : cylindre à panneaux, dôme, bandeau jaune, pilastres, coursive et échelles
    cx, cz, R, H = -.75, -.8, 1.35, 1.75
    cyl(R + .07, .22, cx, B, cz, 'graphite', 40, 0, 'jupeEnc')
    cyl(R, H, cx, B + .22, cz, 'coque', 40, .02, 'enceinte')
    for y in (B + .7, B + 1.2): cyl(R + .008, .02, cx, y, cz, 'graphite', 40, 0, 'jointEnc')
    yd = B + .22 + H
    sphere(R, cx, yd, cz, 'coque', 40, 16, 'dome', (1, .72, 1))
    cyl(R + .04, .16, cx, yd - .3, cz, 'jaune', 40, 0, 'bandeEnc')
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        box(.14, H - .1, .14, cx + (R + .03) * math.cos(a), B + .22, cz + (R + .03) * math.sin(a), 'graphite', .01, 'pilastre', -a)
    yc = B + 1.25; ac = math.pi * .75                                        # coursive à mi-hauteur, côté ouest
    pts = [(cx + (R + .3) * math.cos(a), cz + (R + .3) * math.sin(a)) for a in [ac - .9 + i * .15 for i in range(13)]]
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]): poutre((x0, yc, z0), (x1, yc, z1), .36, .05, 'graphite', 'coursive')
    garde_corps(pts, yc + .03, .3, 'graphite', .013)
    for (x0, z0) in pts[::4]: poutre((x0, yc, z0), ((x0 + cx) / 2 + (x0 - cx) * .35, yc - .4, (z0 + cz) / 2 + (z0 - cz) * .35), .05, .05, 'graphite', 'consoleC')
    ex, ez = pts[-1]
    echelle(ex, ez + .05, B, yc + .03, 'z', cage=False, m='graphite')
    box(.6, .75, .3, cx, B, cz + R - .02, 'graphite', .02, 'sasEnc'); box(.42, .62, .04, cx, B, cz + R + .14, 'coqueF', .01, 'porteSas')
    box(.24, .2, .02, cx + .55, B + .9, cz + R - .25, 'jaune', 0, 'panneauDanger')
    vide('Lueur', cx, yd + R * .72 + .3, cz)
    conduite([(fx + fw / 2, B + .55, -.3), (cx - R * .7, B + .55, -.3)], .09, 'graphite', 'transfertComb')
    # salle des turbines : toit sombre à grilles, portique électrique, fenêtres, piliers hachurés
    tx, tz, tw, td, th = 1.15, 1.05, 2.9, 1.7, 1.15
    corps(tw, th, td, tx, B, tz, 'jaune', yb=.3); Yt = B + th
    box(tw - .08, .08, td - .08, tx, Yt - .02, tz, 'graphite', .02, 'toitTurb')
    for x in (tx - .5, tx + .1): grille_toit(x, Yt + .06, tz - .3, .5, .35, 4)
    treillis(tx + .85, tz - .2, Yt + .06, Yt + .75, .7, 'x', 'graphite', 'portiqueRoof')
    for k in range(3): cyl(.03, .25, tx + .6 + k * .25, Yt + .75, tz - .2, 'blanc', 8, .003, 'isolRoof')
    fenetres(tx + .2, 4, .42, B + .55, tz + td / 2 + .015)
    porte(tx - 1.0, B, tz + td / 2 + .015)
    for sx in (-1, 1):
        x = tx + sx * (tw / 2 + .02)
        for k in range(4): box(.1, .2, .1, x, B + .2 + k * .2, tz + td / 2 + .02, ('jaune', 'graphite')[k % 2], 0, 'hachurePilier')
    # vapeur du réacteur vers les turbines ; l'eau chaude des turbines vers la tour
    conduite([(cx + R * .8, B + 1.0, cz + .75), (tx - tw / 2 - .25, B + 1.0, cz + .75), (tx - tw / 2 - .25, B + 1.0, tz - .3), (tx - tw / 2 + .02, B + 1.0, tz - .3)], .14, 'coque', 'vapeurPrinc')
    # tour de refroidissement creuse, bande jaune, échelle, pieds
    rx, rz, R0 = 1.55, -1.75, 1.2; hp = .42; yt = B + hp
    tour([(R0, 0), (R0 * .84, .7), (R0 * .68, 1.6), (R0 * .64, 2.1), (R0 * .7, 2.75), (R0 * .63, 2.75), (R0 * .58, 2.1), (R0 * .62, 1.6), (R0 * .78, .7), (R0 * .93, .18), (0, .18)], rx, yt, rz, 'coque', 40, 'tourF')
    cyl(R0 * .9, .015, rx, yt + .18, rz, 'eau', 36, 0, 'bassinF')
    tore(R0 * .665, .045, rx, yt + 2.75, rz, 'graphite', 40, 6, 'levreF')
    tour([(R0 * .705 + .005, 0), (R0 * .7 + .005, .16)], rx, yt + 1.75, rz, 'jaune', 40, 'bandeTour')
    cyl(R0 + .05, .06, rx, yt - .02, rz, 'graphite', 40, 0, 'anneauBaseF')
    n = 14
    for k in range(n):
        a = k / n * 2 * math.pi; x0, z0 = rx + (R0 - .03) * math.cos(a), rz + (R0 - .03) * math.sin(a)
        a2 = (k + 1) / n * 2 * math.pi; x1, z1 = rx + (R0 - .03) * math.cos(a2), rz + (R0 - .03) * math.sin(a2)
        poutre((x0, B, z0), (x0, yt, z0), .07, .07, 'graphite', 'pieF'); poutre((x0, B + .02, z0), (x1, yt - .02, z1), .035, .035, 'graphite', 'croixF')
    al = math.pi * .3                                                         # échelle collée à la coque, côté sud-est
    pts = [(rx + (R0 * f + .06) * math.cos(al), yt + h, rz + (R0 * f + .06) * math.sin(al)) for f, h in ((1, 0), (.84, .7), (.68, 1.6), (.64, 2.1), (.7, 2.75))]
    for s in (-1, 1):
        tube([(p[0] - s * .12 * math.sin(al), p[1], p[2] + s * .12 * math.cos(al)) for p in pts], .018, 'graphite', 'montantEchT', 2)
    for i in range(16):
        t = i / 15; j = min(3, int(t * 4)); u = t * 4 - j; p = [pts[j][q] + (pts[j + 1][q] - pts[j][q]) * u for q in range(3)]
        barre((p[0] - .12 * math.sin(al), p[1], p[2] + .12 * math.cos(al)), (p[0] + .12 * math.sin(al), p[1], p[2] - .12 * math.cos(al)), .012, 'acierC', 6, 'barreauEchT')
    vide('FumeeV', rx, yt + 2.85, rz)
    conduite([(tx + .7, Yt - .3, tz - td / 2 + .02), (tx + .7, Yt - .3, -.3), (rx + .1, Yt - .3, -.3), (rx + .1, Yt - .3, rz + R0 * .72)], .1, 'coque', 'eauChaude')
    # arrivée de l'eau de refroidissement : bord est, jusqu'à la salle des turbines (condenseur)
    arrivee(3.43, 1.0, tx + tw / 2 - .02, 'arriveeEau')
    # poste électrique : dalle, trois transformateurs, petit pylône, câbles depuis la salle
    px, pz = 2.1, 2.55
    box(2.0, .08, .8, px, B, pz, 'graphite', .01, 'dallePoste')
    for k in range(3):
        x = px - .6 + k * .45
        box(.34, .38, .34, x, B + .08, pz, 'coqueF', .02, 'transfoP')
        for j in range(3): cyl(.025, .22, x - .1 + j * .1, B + .46, pz, 'cuivre', 8, .003, 'borneP')
        courbe([(x, B + .68, pz), (x, Yt + .9, (pz + tz) / 2), (tx + .6 + k * .25, Yt + 1.0, tz - .2)], .014, 'noir', 'cableP', n=6)
    for s in (-1, 1): poutre((px + .85 + s * .18, B + .08, pz - .18), (px + .85, B + 1.6, pz), .04, .04, 'graphite', 'pylone'); poutre((px + .85 + s * .18, B + .08, pz + .18), (px + .85, B + 1.6, pz), .04, .04, 'graphite', 'pylone')
    poutre((px + .55, B + 1.3, pz), (px + 1.15, B + 1.3, pz), .05, .05, 'graphite', 'brasPylone')
    for k in range(3): courbe([(px - .6 + k * .45, B + .68, pz), (px + .1, B + 1.1, pz + .05), (px + .55, B + 1.25, pz)], .012, 'noir', 'ligneP', n=6)
    # trèfle radioactif peint au sol
    tx_, tz_ = -1.7, 1.9
    peinture([(tx_ + .45 * math.cos(k * math.pi / 16), tz_ + .45 * math.sin(k * math.pi / 16)) for k in range(32)], B + .006, 'jaune', 'peintTrefleFond')
    for j in range(3):
        a0 = j * 2 * math.pi / 3 + math.pi / 2 - math.pi / 6
        pts = [(tx_ + .1 * math.cos(a0), tz_ + .1 * math.sin(a0))] + [(tx_ + .38 * math.cos(a0 + i * math.pi / 18), tz_ + .38 * math.sin(a0 + i * math.pi / 18)) for i in range(7)] + [(tx_ + .1 * math.cos(a0 + math.pi / 3), tz_ + .1 * math.sin(a0 + math.pi / 3))]
        peinture(pts, B + .008, 'noir', 'peintTrefle')
    peinture([(tx_ + .07 * math.cos(k * math.pi / 6), tz_ + .07 * math.sin(k * math.pi / 6)) for k in range(12)], B + .008, 'noir', 'peintTrefleC')
    coins(3.13, 3.13, B + .006); dalles(6.48, 6.48, B)
    bouche(-3.5, 0, '-x', True, 3.5 - (-fx + fw / 2), ('a', 'bloc'))

# ================================================================ raffinerie (7 × 5) : four, deux colonnes, rack, atelier à sheds
def n_raffinerie():
    B = socleC(6.86, 4.86)
    # atelier de polymères à toit en sheds : les deux sorties (plastique, résine)
    ax, aw, ad, ah = 1.55, 2.1, 3.7, 1.15
    corps(aw, ah, ad, ax, B, -.1, 'vertF', yb=.3); Ya = B + ah
    n = 3; pas = aw / n
    for i in range(n):
        x0 = ax - aw / 2 + i * pas
        prisme([(x0, Ya - .02), (x0 + pas, Ya - .02), (x0, Ya + .5)], -.1 - ad / 2 + .02, -.1 + ad / 2 - .02, 'coque', 'shed', .01)
        box(.05, .5, ad - .04, x0 + .02, Ya - .02, -.1, 'graphite', 0, 'vitrageShed')
        poutre((x0, Ya + .5, -.1 - ad / 2), (x0, Ya + .5, -.1 + ad / 2), .06, .06, 'graphite', 'faitageShed')
        for z in (-.9, .7):
            xm, ym = x0 + pas * .55, Ya + .5 * .45
            cyl(.13, .03, xm, ym + .02, z, 'graphite', 16, 0, 'ventShed')
    for z in (-.1 - ad / 2, -.1 + ad / 2):
        poutre((ax - aw / 2, Ya, z), (ax + aw / 2, Ya, z), .07, .07, 'graphite', 'riveShed')
    Zf = -.1 + ad / 2
    porte(ax - .4, B, Zf + .015); ouies(ax + .4, B + .6, Zf + .02, 3, 'x', .5)
    voyant(ax + aw / 2 - .1, Ya + .02, Zf - .1)
    # four de chauffe : le pétrole arrive par le bord ouest ; ailettes rougeoyantes, cheminée
    hx, hz = -2.55, 1.0
    box(.95, .95, .85, hx, B, hz, 'coque', .05, 'four'); box(.99, .1, .89, hx, B + .7, hz, 'vertF', .01, 'bandeFour')
    box(.08, .62, .7, hx + .48, B + .15, hz, 'graphite', .01, 'cadreFeu')
    for k in range(5): box(.04, .5, .08, hx + .5, B + .21, hz - .26 + k * .13, 'braise', .01, 'ailetteFeu')
    cyl(.15, .9, hx - .15, B + .95, hz - .15, 'coque', 16, .01, 'chemFour'); cyl(.155, .07, hx - .15, B + 1.55, hz - .15, 'vertF', 16, 0, 'bandeChem')
    grilleCh(hx - .15, B + 1.85, hz - .15, .15, 10)
    arrivee(-3.43, hz, hx - .475, 'arriveePetrole')
    # colonnes de distillation, passerelle commune
    c1x, c1z, R1 = -1.75, -1.2, .5
    c2x, c2z, R2 = -.5, -.75, .4
    top1 = colonne(c1x, c1z, R1, B, 3.9, 'vertF', 'colonne')
    top2 = colonne(c2x, c2z, R2, B, 2.6, 'vertF', 'colonne2')
    yp = B + 2.25
    plateforme(c1x, c1z, R1 + .38, yp, ouverture=math.pi)
    plateforme(c2x, c2z, R2 + .35, yp, ouverture=0)
    plateforme(c1x, c1z, R1 + .3, B + 3.6, ouverture=math.pi)
    dx, dz = c2x - c1x, c2z - c1z; L = math.hypot(dx, dz); ux, uz = dx / L, dz / L
    a = (c1x + ux * (R1 + .3), c1z + uz * (R1 + .3)); b = (c2x - ux * (R2 + .28), c2z - uz * (R2 + .28))
    poutre((a[0], yp, a[1]), (b[0], yp, b[1]), .4, .05, 'graphite', 'pontPasserelle')
    for s in (-1, 1): garde_corps([(a[0] - uz * s * .18, a[1] + ux * s * .18), (b[0] - uz * s * .18, b[1] + ux * s * .18)], yp + .05, .3, 'graphite', .013)
    echelle(c1x - R1 - .05, c1z, B + .22, yp + .05, '-x', cage=True, m='graphite')
    echelle(c1x - R1 - .05, c1z + .0, yp + .05, B + 3.65, '-x', cage=True, m='graphite')
    # cols de cygne : la vapeur de tête redescend vers le rack
    for (x, z, R, top) in ((c1x, c1z, R1, top1), (c2x, c2z, R2, top2)):
        conduite([(x, top + R * .35, z), (x, top + .35, z), (x + R + .15, top + .35, z), (x + R + .15, B + 1.25, z)], .06, 'graphite', 'colCygne')
    # transfert four → colonne
    conduite([(hx + .1, B + .95, hz - .3), (hx + .1, B + 1.2, hz - .3), (c1x, B + 1.2, hz - .3), (c1x, B + 1.2, c1z + R1 - .05)], .08, 'coque', 'transfertFour')
    # rack de conduites en L sur portiques en treillis, jusqu'au mur de l'atelier
    yr = B + 1.25
    for (x, z) in ((-1.1, .55), (-.1, .55)): treillis(x, z, B, yr, .5, 'z', 'graphite', 'portiqueRack')
    treillis(-1.1, -.35, B, yr, .5, 'x', 'graphite', 'portiqueRack')
    for k, o in enumerate((-.12, 0, .12)):
        tube([(c1x + R1 + .15, yr + .06 + .0, c1z), (-1.1 + o, yr + .06, c1z), (-1.1 + o, yr + .06, .55 + o), (ax - aw / 2 + .02, yr + .06, .55 + o)], .05, 'coque', 'rackR', 2)
    conduite([(c2x + R2 + .15, B + 1.25, c2z), (c2x + R2 + .15, yr + .06, -.4), (ax - aw / 2 + .02, yr + .06, -.4)], .05, 'coque', 'rack2')
    # torchère en treillis derrière l'atelier, alimentée depuis la petite colonne
    fx_, fz_ = .35, -1.95
    for s in (-1, 1):
        for t in (-1, 1): poutre((fx_ + s * .22, B, fz_ + t * .22), (fx_ + s * .05, B + 2.6, fz_ + t * .05), .05, .05, 'graphite', 'pieTorche')
    for k in range(5):
        y = B + .3 + k * .5; r = .22 - (.17 * (y - B) / 2.6)
        for (p, q) in (((-r, -r), (r, -r)), ((r, -r), (r, r)), ((r, r), (-r, r)), ((-r, r), (-r, -r))):
            poutre((fx_ + p[0], y, fz_ + p[1]), (fx_ + q[0], y, fz_ + q[1]), .03, .03, 'graphite', 'ceintureTorche')
    cyl(.05, 2.75, fx_, B, fz_, 'acierC', 10, 0, 'tubeTorche'); cyl(.07, .08, fx_, B + 2.75, fz_, 'graphite', 12, 0, 'becTorche')
    cyl(.05, .18, fx_, B + 2.83, fz_, 'braise', 10, 0, 'flammeTorche', r2=.005); vide('Fumee', fx_, B + 3.0, fz_)
    conduite([(c2x, B + .35, c2z - R2 + .03), (c2x, B + .35, fz_), (fx_ - .05, B + .35, fz_)], .04, 'acierC', 'versTorche')
    coins(3.13, 2.13, B + .006); dalles(6.16, 4.48, B)
    bouche(3.5, -1, '+x', False, 3.5 - (ax + aw / 2), ('plastique', 'bloc')); bouche(3.5, 1, '+x', False, 3.5 - (ax + aw / 2), ('resine', 'bloc'))

MODELES = {
    'acierie': (n_acierie, dict(taille=2048, relief=True)),
    'geothermie': (n_geothermie, dict(taille=2048, relief=True)),
    'fission': (n_fission, dict(taille=2048, relief=True)),
    'raffinerie': (n_raffinerie, dict(taille=2048, relief=True, distance=1.6)),
}
