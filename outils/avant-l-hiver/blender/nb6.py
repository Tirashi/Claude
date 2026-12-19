# 19/12, quatrième essai Nano Banana 3 → Blender, même méthode que nb5.py (images faites d'après les bâtiments
# validés, consigne sur le fonctionnement, choix de l'utilisateur avant la modélisation : specs/avant-l-hiver/nb8/) :
# four à arc A, puits de pétrole A, fabricateur B, enrichisseur B, centrale à fusion A.
# Mêmes empreintes, trappes et nœuds animés que le jeu (Balancier, Manivelle, Plasma, Helice*) ; conduites d'eau et
# de pétrole au bord de l'empreinte à la hauteur des conduites du jeu (YC).
import math
from lib import *
from semifutur import _percer, socleC, corps, bouche, grilleCh, voyant, ouies, conduite, rivet, dalles, peinture
from paliers import coins, porte, fenetres, bride
from nb3 import grille_toit
from nb5 import YC, arrivee, treillis

PAL.update(violet=('#7a5bd0', .45, .1), plasma=('#d9c8ff', .3, 0, '#9a68ff', 7.),
           vertJ=('#b9d43c', .45, .1), lueurV=('#efffb0', .3, 0, '#b8f03a', 4.))

def arriveeZ(z_bord, x, z_fin, nom, vanne=True):
    """comme arrivee, mais le long de z (bride au bord avant ou arrière)"""
    conduite([(x, YC, z_bord), (x, YC, z_fin)], .09, 'acierC', nom)
    cyl(.2, .06, x, YC, z_bord, 'bleu', 16, 0, 'brideC', 'z')
    for k in range(6):
        a = k / 6 * 2 * math.pi; sphere(.025, x + .15 * math.cos(a), YC + .15 * math.sin(a), z_bord - math.copysign(.035, z_bord), 'graphite', 6, 4, 'boulonB')
    zm = (z_bord + z_fin) / 2
    box(.14, YC - .2 - .09, .14, x, .2, zm, 'graphite', .01, 'supportArr')
    if vanne:
        cyl(.13, .14, x, YC, zm - .07, 'graphite', 14, .01, 'corpsVanne', 'z')
        cyl(.03, .28, x, YC, zm, 'acierC', 8, 0, 'tigeVanne'); tore(.13, .022, x, YC + .29, zm, 'bleu', 18, 6, 'volantVanne')
        for k in range(3): poutre((x, YC + .29, zm), (x + .12 * math.cos(k * 2.09), YC + .29, zm + .12 * math.sin(k * 2.09)), .02, .02, 'bleu', 'rayonVanne')

def ventilo(x, y, z, r, k, nom='ventilo'):
    """caisson de ventilateur posé en y : grille ronde et hélice (vide Helice<k>, qui tourne)"""
    box(r * 2.3, .22, r * 2.3, x, y, z, 'coqueF', .03, nom + 'Caisson')
    tore(r, .025, x, y + .24, z, 'graphite', 20, 5, nom + 'Bague')
    h = vide('Helice%d' % k, x, y + .2, z)
    cyl(.06, .04, x, y + .2, z, 'graphite', 10, 0, nom + 'Moyeu')
    for j in range(5):
        a = j / 5 * 2 * math.pi
        p = box(r * .8, .015, .09, x + r * .45 * math.cos(a), y + .2, z + r * .45 * math.sin(a), 'graphite', 0, nom + 'Pale', ry=-a)
        enfant(p, h)
    for j in range(4): poutre((x - r, y + .24, z + (j - 1.5) * r * .5), (x + r, y + .24, z + (j - 1.5) * r * .5), .012, .012, 'graphite', nom + 'Grille')

# ================================================================ four à arc (5 × 5) : trémie, four rond à trois électrodes
def n_fourarc():
    B = socleC(4.86, 4.86)
    # bâtiment d'arrivée (les deux tapis de gauche)
    lx, lw, ld, lh = -1.6, 1.5, 3.3, 1.0
    corps(lw, lh, ld, lx, B, 0, 'orange', yb=.3); Yl = B + lh
    box(lw - .1, .05, ld - .1, lx, Yl - .02, 0, 'graphite', .02, 'toitArr')
    fenetres(lx, 1, .4, B + .45, ld / 2 + .015)
    # trémie surélevée au fond, sur quatre pieds, remplie de sable et de charbon
    hx, hz, Yh = -1.45, -1.25, Yl + 1.45
    for sx in (-1, 1):
        for sz in (-1, 1): poutre((hx + sx * .55, Yl, hz + sz * .38), (hx + sx * .55, Yh + .48, hz + sz * .38), .08, .08, 'graphite', 'pieTremie')
    for sz in (-1, 1): poutre((hx - .55, Yh + .1, hz + sz * .38), (hx + .55, Yh + .1, hz + sz * .38), .06, .06, 'graphite', 'cadreTremie')
    enveloppe([(hx + sx * .57, Yh + .48, hz + sz * .33) for sx in (-1, 1) for sz in (-1, 1)] + [(hx + sx * .12, Yh - .1, hz + sz * .12) for sx in (-1, 1) for sz in (-1, 1)], 'coque', 'tremie', .01)
    # goulotte : du bas de la trémie au couvercle du four
    conduite([(hx, Yh - .05, hz), (hx, Yh - .2, hz), (-.45, B + 2.16, .45), (-.45, B + 2.06, .45)], .09, 'graphite', 'goulotte')
    for (dx_, dz_, w_, d_) in ((0, -.33, 1.2, .06), (0, .33, 1.2, .06), (-.6, 0, .06, .72), (.6, 0, .06, .72)): box(w_, .1, d_, hx + dx_, Yh + .48, hz + dz_, 'orange', .01, 'levreTremie')
    box(1.1, .05, .62, hx, Yh + .42, hz, 'sable', .01, 'tasTremie')
    for k in range(5): roc(.08, hx - .35 + k * .17, Yh + .45, hz + (-.1, .12, -.05, .1, -.12)[k], 'charbon', seed=k + 3, sub=1, nom='chargeTremie')
    # deux bandes inclinées du toit d'arrivée jusqu'au bord de la trémie
    for k, bx in enumerate((-1.85, -1.25)):
        y0, y1, z0, z1 = Yl + .05, Yh + .66, .95, hz + .15
        poutre((bx, y0, z0), (bx, y1, z1), .28, .1, 'graphite', 'bandeIncl', .01)
        poutre((bx, y0 + .07, z0), (bx, y1 + .07, z1), .22, .03, 'noir', 'tapisIncl')
        box(.34, .12, .3, bx, Yl, 1.0, 'graphite', .01, 'piedBande')
        t = (z0 - .1) / (z0 - z1); poutre((bx, Yl, .1), (bx, y0 + t * (y1 - y0) - .04, .1), .06, .06, 'graphite', 'appuiBande')
        for j in range(3):
            t = (j + .5) / 3; roc(.05, bx, y0 + .1 + t * (y1 - y0), z0 + t * (z1 - z0), ('sable', 'charbon')[k], seed=j + 8, sub=1, nom='chargeBande')
    # le four : cuve ronde cerclée d'orange, rivets, couvercle, trois électrodes
    fx, fz, R, Hf = .1, .45, 1.0, 1.45
    cyl(R + .12, .22, fx, B, fz, 'graphite', 32, .02, 'jupeFour')
    cyl(R, Hf, fx, B + .22, fz, 'coque', 36, .02, 'cuveFour')
    for y in (B + .55, B + 1.25): cyl(R + .015, .08, fx, y, fz, 'orange', 36, 0, 'bandeFour')
    for k in range(10):
        a = k / 10 * 2 * math.pi
        box(.08, Hf - .1, .08, fx + (R + .01) * math.cos(a), B + .27, fz + (R + .01) * math.sin(a), 'graphite', 0, 'nervureFour', ry=-a)
    Yf = B + .22 + Hf
    cyl(R + .05, .1, fx, Yf, fz, 'graphite', 36, .02, 'bordFour')
    cyl(.75, .3, fx, Yf + .1, fz, 'graphite', 32, .02, 'couvercle', r2=.6)
    cyl(.5, .12, fx, Yf + .4, fz, 'coqueF', 28, .02, 'collierElec')
    # rambarde sur le bord (on y monte par l'échelle)
    garde_corps([(fx + (R - .05) * math.cos(a), fz + (R - .05) * math.sin(a)) for a in [math.pi * .65 + k * math.pi / 12 for k in range(21)]], Yf + .1, .3, 'graphite', .013)
    echelle(fx + R * math.cos(math.pi * .58) , fz + R * math.sin(math.pi * .58) + .05, B, Yf + .1, 'z', cage=False, m='graphite')
    # électrodes en graphite, colliers, mât porte-électrodes
    ys = Yf + .52; elec = [(fx + .26 * math.cos(a), fz + .26 * math.sin(a)) for a in (math.pi / 2, math.pi / 2 + 2.09, math.pi / 2 - 2.09)]
    for (ex, ez) in elec:
        cyl(.13, 1.3, ex, Yf + .3, ez, 'graphite', 16, .01, 'electrode')
        cyl(.17, .14, ex, Yf + 1.2, ez, 'acierC', 16, .01, 'pinceElec')
    mx, mz = fx - .1, fz - .85
    poutre((mx, B + .2, mz - .15), (mx, Yf + 1.75, mz - .15), .16, .16, 'graphite', 'matElec')
    box(.3, .22, 1.05, mx, Yf + 1.6, mz + .35, 'graphite', .02, 'brasMat')
    for (ex, ez) in elec: poutre((mx, Yf + 1.6, mz + .35), (ex, Yf + 1.34, ez), .06, .06, 'graphite', 'tirantMat')
    # maison du transformateur (derrière), barres de cuivre jusqu'aux pinces
    tx, tz, tw, td, th = .55, -1.55, 1.7, 1.1, 1.35
    corps(tw, th, td, tx, B, tz, 'orange', yb=.28); Yt = B + th
    box(tw - .1, .05, td - .1, tx, Yt - .02, tz, 'graphite', .02, 'toitTransfo')
    ouies(tx - .3, B + .55, tz + td / 2 + .02, 3, 'x', .5)
    for k in range(3):
        ix = tx - .25 + k * .25
        cyl(.06, .3, ix, Yt + .03, tz + .1, 'creme', 10, .005, 'isolateur')
        for j in range(3): cyl(.085, .025, ix, Yt + .08 + j * .08, tz + .1, 'creme', 12, 0, 'jupeIso')
        ex, ez = elec[k]
        poutre((ix, Yt + .33, tz + .1), (ix, Yt + .6, tz + .45), .09, .05, 'cuivre', 'barreCuivre')
        poutre((ix, Yt + .6, tz + .45), (ex, Yf + 1.24, ez), .09, .05, 'cuivre', 'barreCuivre')
    for k in range(2): box(.3, .25, .3, tx + .5 + k * .1, Yt, tz - .25, 'graphite', .02, 'armoireToit')
    # trou de coulée rougeoyant devant, rigole jusqu'au moule, près de la sortie
    a0 = math.pi * .2; ox, oz = fx + R * math.cos(a0), fz + R * math.sin(a0)
    box(.42, .34, .2, ox, B + .3, oz, 'graphite', .02, 'cadreCoulee', ry=-a0)
    box(.3, .22, .08, ox + .04 * math.cos(a0), B + .36, oz + .04 * math.sin(a0), 'braise', 0, 'trouCoulee', ry=-a0)
    rg = (ox + .1, oz + .1); mo = (1.35, 1.75)
    poutre((rg[0], B + .3, rg[1]), (mo[0] - .3, B + .26, mo[1]), .26, .14, 'graphite', 'rigole', .01)
    poutre((rg[0], B + .41, rg[1]), (mo[0] - .3, B + .37, mo[1]), .16, .02, 'braise', 'metalRigole')
    box(.7, .34, .5, mo[0], B, mo[1], 'coqueF', .03, 'moule'); box(.56, .02, .36, mo[0], B + .34, mo[1], 'chaud', 0, 'siliciumMoule')
    box(.24, .3, .42, mo[0] + .5, B, mo[1], 'graphite', .02, 'refroidMoule')
    # table à rouleaux : les blocs de silicium du moule entrent dans le hall de sortie
    box(.5, .24, .47, mo[0], B, 1.28, 'graphite', .02, 'tableRouleaux')
    for k in range(4): cyl(.04, .44, mo[0] - .22, B + .26, 1.1 + k * .12, 'acierC', 10, 0, 'rouleau', 'x')
    box(.56, .42, .03, mo[0], B, 1.06, 'noir', 0, 'portailHall')
    # hall de sortie (droite), gaine des fumées vers le filtre et la cheminée
    rx, rw, rd, rh = 1.75, 1.3, 2.4, 1.05
    corps(rw, rh, rd, rx, B, -.15, 'orange', yb=.3); Yr = B + rh
    box(rw - .1, .05, rd - .1, rx, Yr - .02, -.15, 'graphite', .02, 'toitSortie')
    ouies(rx - .1, B + .5, -.15 + rd / 2 + .02, 3, 'x', .45)
    box(.85, .6, .8, rx, Yr, -.55, 'coqueF', .04, 'filtre'); box(.87, .08, .82, rx, Yr + .45, -.55, 'orange', .01, 'bandeFiltre')
    ouies(rx, Yr + .25, -.55 + .41, 3, 'x', .5)
    for sx in (-1, 1): box(.08, .02, .7, rx + sx * .35, Yr, -.55, 'graphite', 0, 'pieFiltre')
    conduite([(fx - .3, Yf + .25, fz - .45), (fx - .3, Yf + .95, fz - .45), (fx + .95, Yf + .95, fz - .45), (rx - .43, Yr + .3, -.55)], .13, 'graphite', 'gaineFumees')
    cx, cz = 1.95, -1.75
    cyl(.28, .18, cx, B, cz, 'graphite', 20, .02, 'baseCh'); cyl(.2, 2.6, cx, B + .18, cz, 'coque', 20, .01, 'cheminee', r2=.18)
    for y in (B + 1.5, B + 2.4): cyl(.205 - (y - B) * .008, .08, cx, y, cz, 'orange', 20, 0, 'anneauCh')
    grilleCh(cx, B + 2.78, cz, .18, 12); vide('Fumee', cx, B + 2.84, cz)
    conduite([(rx + .43, Yr + .3, -.55), (cx, Yr + .3, -.55), (cx, Yr + .3, cz + .2)], .1, 'graphite', 'versCheminee')
    voyant(rx + rw / 2 - .12, Yr + .05, -.15 + rd / 2 - .12)
    coins(2.13, 2.13, B + .006, .8, .7); dalles(4.48, 4.48, B)
    bouche(-2.5, -1, '-x', True, 2.5 - (-lx + lw / 2), ('sable', 'roc')); bouche(-2.5, 1, '-x', True, 2.5 - (-lx + lw / 2), ('charbon', 'roc'))
    bouche(2.5, 0, '+x', False, 2.5 - (rx + rw / 2), ('silicium', 'bloc'))

# ================================================================ puits de pétrole (4 × 4) : chevalet de pompage
def n_puits():
    B = socleC(3.86, 3.86)
    # châssis du chevalet
    box(2.9, .14, 1.1, -.15, B, 0, 'graphite', .02, 'chassis')
    for x in (-1.4, .1, 1.0): box(.12, .06, 1.12, x, B + .14, 0, 'graphite', .01, 'traverseCh')
    wx = 1.2   # tête de puits, sous la tête de cheval
    # tache de pétrole, tête de puits en croix à volants, manomètre
    peinture([(wx + .55 * math.cos(a) * (1 + .18 * math.sin(3 * a)), .35 + .45 * math.sin(a) * (1 + .12 * math.cos(2 * a))) for a in [k * math.pi / 12 for k in range(24)]], B + .008, 'charbon', 'peintTache')
    cyl(.24, .1, wx, B, 0, 'graphite', 16, .01, 'dalleTete')
    cyl(.1, .5, wx, B + .1, 0, 'graphite', 14, .01, 'corpsTete')
    for y in (B + .26, B + .5): cyl(.15, .05, wx, y, 0, 'graphite', 14, 0, 'brideTete')
    box(.42, .16, .16, wx, B + .34, 0, 'coque', .02, 'croixTete'); box(.16, .16, .42, wx, B + .34, 0, 'coque', .02, 'croixTete')
    for s in (-1, 1):
        poutre((wx, B + .42, s * .18), (wx, B + .42, s * .3), .03, .03, 'acierC', 'tigeVolant')
        tore(.08, .018, wx, B + .42, s * .28, 'graphite', 14, 5, 'volantTete', 'z')
        for d in ((1, 0), (0, 1)): poutre((wx - .08 * d[0], B + .42 - .08 * d[1], s * .28), (wx + .08 * d[0], B + .42 + .08 * d[1], s * .28), .02, .02, 'graphite', 'rayonVolant')
    cyl(.06, .26, wx, B + .6, 0, 'graphite', 12, .01, 'presseEtoupe'); cyl(.06, .03, wx + .1, B + .55, 0, 'blanc', 12, .003, 'manometre', 'x')
    cyl(.025, .1, wx + .05, B + .5, 0, 'acierC', 8, 0, 'tigeMano', 'x')
    # plateforme de service au-dessus de la tête de puits, échelle et rambarde verte
    px0, px1, pz0, pz1, Yp = .55, 1.0, -.55, .55, B + .95
    for (x, z) in ((px0, pz0), (px0, pz1), (px1, pz0), (px1, pz1)): box(.07, Yp - B - .14, .07, x, B + .14, z, 'graphite', 0, 'pieP')
    box(px1 - px0 + .1, .05, pz1 - pz0 + .1, (px0 + px1) / 2, Yp, 0, 'graphite', .01, 'plancherP')
    garde_corps([(px0 + .37, pz1), (px1, pz1), (px1, pz0), (px0, pz0), (px0, pz1), (px0 + .03, pz1)], Yp + .05, .3, 'vert', .013)
    echelle(px0 + .2, pz1 + .06, B, Yp, 'z', cage=False, m='graphite')
    # le chevalet (samson) blanc à bandes vertes
    sx = .05; mx = -1.05
    for sz in (-1, 1):
        for dx in (-.55, .5):
            poutre((sx + dx, B + .14, sz * .42), (sx, B + 1.75, sz * .1), .12, .12, 'coque', 'jambeS')
            t = .55; poutre((sx + dx * (1 - t), B + .14 + t * 1.61 + .0, sz * (.42 * (1 - t) + .1 * t)), (sx + dx * (1 - t), B + .14 + t * 1.61 + .1, sz * (.42 * (1 - t) + .1 * t)), .13, .13, 'vert', 'bandeS')
        poutre((sx - .45, B + .3, sz * .38), (sx + .4, B + 1.1, sz * .2), .05, .05, 'graphite', 'croixS')
        poutre((sx + .4, B + .3, sz * .38), (sx - .45, B + 1.1, sz * .2), .05, .05, 'graphite', 'croixS')
    box(.34, .16, .34, sx, B + 1.7, 0, 'graphite', .02, 'palierS')
    # balancier et tête de cheval verte (vide « Balancier », oscille autour de z)
    r = vide('Balancier', sx, B + 1.88, 0)
    ps = [box(1.95, .22, .2, sx + .0, B + 1.88, 0, 'graphite', .02, 'balancier'),
          box(1.4, .08, .21, sx + .1, B + 1.95, 0, 'vert', 0, 'bandeBal'),
          cyl(.1, .3, sx, B + 1.99, 0, 'acierC', 14, .01, 'axeBal', 'z')]
    for s in (-1, 1): ps.append(prisme([(wx - .32, B + 2.3), (wx - .04, B + 2.1), (wx, B + 1.85), (wx - .04, B + 1.6), (wx - .32, B + 1.66)], s * .13 - .03, s * .13 + .03, 'vert', 'teteCheval'))
    ex_ = mx + .225                                      # l'égaliseur au-dessus du maneton des manivelles
    ps.append(box(.2, .2, .9, ex_, B + 1.66, 0, 'graphite', .02, 'equilibreur'))
    ps.append(box(.12, .1, .1, ex_, B + 1.76, 0, 'graphite', .01, 'attacheEq'))
    for s in (-1, 1): ps.append(cyl(.05, .06, ex_, B + 1.66, s * .42, 'acierC', 10, 0, 'axeEq', 'z'))
    for p_ in ps: enfant(p_, r)
    # bride : câbles, étrier et tige polie restent verticaux (le jeu fait contre-tourner « Bride ») ; la tige coulisse dans la tête de puits
    bd = vide('Bride', wx, B + 1.85, 0); enfant(bd, r)
    for s in (-1, 1): enfant(box(.02, .55, .02, wx + .02, B + 1.32, s * .04, 'acierC', 0, 'cableBride'), bd)
    enfant(box(.12, .1, .14, wx + .02, B + 1.26, 0, 'graphite', .01, 'etrier'), bd)
    enfant(cyl(.03, .7, wx, B + .6, 0, 'acierC', 8, 0, 'tigePolie'), bd)
    # réducteur, manivelles à contrepoids (vide « Manivelle »), bielles
    box(.6, .66, .52, mx - .1, B + .14, 0, 'coque', .04, 'reducteur'); box(.62, .07, .54, mx - .1, B + .6, 0, 'vert', .01, 'bandeRed')
    cyl(.07, .7, mx, B + .55, 0, 'graphite', 12, .01, 'arbreRed', 'z')
    # manivelles : bras vers +x, contrepoids au bout, maneton à .225 de l'axe ; bielles (le jeu les tend du maneton à l'égaliseur)
    m_ = vide('Manivelle', mx, B + .55, 0)
    for k, sz in enumerate((-1, 1)):
        enfant(prisme([(mx - .06, B + .62), (mx + .2, B + .6), (mx + .2, B + .5), (mx - .06, B + .48)], sz * .32 - .04, sz * .32 + .04, 'graphite', 'brasManiv'), m_)
        enfant(prisme([(mx + .16, B + .7), (mx + .35, B + .73), (mx + .35, B + .37), (mx + .16, B + .4)], sz * .32 - .05, sz * .32 + .05, 'graphite', 'contrepoids'), m_)
        enfant(cyl(.035, .08, mx + .225, B + .55, sz * .37, 'acierC', 10, 0, 'maneton', 'z'), m_)
        pm = vide('PinM%d' % k, mx + .225, B + .55, sz * .42); enfant(pm, m_)
        pb = vide('PinB%d' % k, ex_, B + 1.66, sz * .42); enfant(pb, r)
        bl = vide('Bielle%d' % k, mx + .225, B + .55, sz * .42)
        enfant(poutre((mx + .225, B + .55, sz * .42), (mx + .225, B + 1.66, sz * .42), .06, .06, 'acierC', 'bielle'), bl)
    # moteur derrière le réducteur (hors du cercle des manivelles), courroie sous carter entre les deux, armoire et câbles
    Mx, Mz = -1.7, -.5
    box(.45, .5, .45, Mx, B, Mz, 'coque', .04, 'moteur'); box(.47, .06, .47, Mx, B + .4, Mz, 'vert', .01, 'bandeMot')
    for k in range(3): box(.02, .26, .1, Mx - .23, B + .1, Mz - .12 + k * .12, 'graphite', 0, 'ailetteMot')
    box(.36, .38, .12, Mx + .2, B + .2, -.24, 'graphite', .02, 'carterCourroie')
    box(.5, .55, .32, .95, B, -1.4, 'coque', .03, 'armoire'); box(.52, .05, .34, .95, B + .48, -1.4, 'vert', .01, 'bandeArm')
    box(.16, .1, .02, .95, B + .3, -1.23, 'ecran', 0, 'ecranArm')
    for k in range(3):
        z = -1.4 + (k - 1) * .06; x = Mx + (k - 1) * .08
        tube([(.7, B + .25, z), (.3, B + .03, z), (x, B + .03, z), (x, B + .03, Mz - .3), (x, B + .25, Mz - .2)], .025, 'noir', 'cable', 2)
    # séparateur couché sur berceaux, conduites, sortie au bord gauche
    tz = 1.25
    for x in (-.65, .25): box(.12, .32, .45, x, B, tz, 'graphite', .01, 'berceauSep')
    cyl(.3, 1.2, -.8, B + .55, tz, 'coque', 22, .02, 'separateur', 'x')
    for x in (-.8, .4): sphere(.3, x, B + .55, tz, 'coque', 22, 8, 'fondSep', (.4, 1, 1))
    for x in (-.55, .15): cyl(.305, .07, x, B + .52, tz, 'vert', 22, 0, 'bandeSep', 'x')
    cyl(.04, .2, -.2, B + .85, tz, 'acierC', 8, 0, 'eventSep'); cyl(.06, .04, -.2, B + 1.05, tz, 'graphite', 10, 0, 'capotEvent')
    conduite([(wx + .15, B + .34, 0), (wx + .35, B + .34, 0), (wx + .35, B + .34, tz), (wx + .35, B + .55, tz), (.45, B + .55, tz)], .07, 'graphite', 'versSep')
    conduite([(-.88, B + .55, tz), (-1.3, B + .55, tz), (-1.3, YC, tz)], .09, 'acierC', 'sortieSep')
    arrivee(-1.93, tz, -1.3, 'sortiePetrole', vanne=False)
    coins(1.63, 1.63, B + .006, .6, .5, .12, .16); dalles(3.5, 3.5, B)

# ================================================================ fabricateur (7 × 5) : aile d'entrée, salle blanche vitrée, aile de sortie
def n_fabricateur():
    B = socleC(6.86, 4.86)
    # aile d'entrée basse : les trois tapis
    lx, lw, ld, lh = -2.35, 1.3, 4.7, 1.0
    corps(lw, lh, ld, lx, B, 0, 'bleuV', yb=.3); Yl = B + lh
    box(lw - .1, .05, ld - .1, lx, Yl - .02, 0, 'graphite', .02, 'toitEntree')
    for z in (-1.0, 1.0): box(.4, .25, .35, lx + .1, Yl, z, 'coqueF', .03, 'climEntree')
    # salle blanche, haute, rangée de baies sur la ligne bleue
    cx, cw, cd, ch = .05, 2.9, 3.5, 2.0
    corps(cw, ch, cd, cx, B, -.2, 'bleuV', yb=.25); Yc = B + ch
    box(cw - .1, .06, cd - .1, cx, Yc - .02, -.2, 'graphite', .02, 'toitSalle')
    Zf = -.2 + cd / 2
    _percer(cx, Zf, 0, B + .85, B + 1.5, 2.5, ep=.9, noms=('coqueC', 'bandeC', 'jupeC'))
    box(2.5, .02, .45, cx, B + .85, Zf - .22, 'coqueF', 0, 'solSalle')
    box(2.5, .65, .04, cx, B + .85, Zf - .43, 'lumBleu', 0, 'fondSalle')
    box(2.3, .2, .22, cx, B + .87, Zf - .2, 'graphite', .01, 'ligne')
    for k in range(5):
        x = cx - 1.0 + k * .5
        box(.3, .04, .16, x, B + 1.07, Zf - .2, 'acierC', 0, 'carte')
        s_ = 1 if k % 2 else -1; bx_ = x + .15 * s_; ay = B + 1.36 - .05 * (k % 2)
        cyl(.07, .07, bx_, B + 1.07, Zf - .33, 'graphite', 12, .01, 'socleRobot')
        poutre((bx_, B + 1.13, Zf - .33), (bx_ - .06 * s_, ay, Zf - .3), .06, .06, 'coque', 'brasRobot')
        sphere(.045, bx_ - .06 * s_, ay, Zf - .3, 'graphite', 10, 6, 'couddeRobot')
        poutre((bx_ - .06 * s_, ay, Zf - .3), (x, B + 1.2, Zf - .2), .05, .05, 'coque', 'brasRobot')
        box(.06, .06, .06, x, B + 1.14, Zf - .2, 'bleuV', 0, 'pinceRobot')
    for k in range(6): box(.06, .7, .1, cx - 1.25 + k * .5, B + .82, Zf - .02, 'graphite', .01, 'meneau')
    box(2.6, .08, .12, cx, B + .8, Zf, 'graphite', .01, 'cadreBaie'); box(2.6, .08, .12, cx, B + 1.5, Zf, 'graphite', .01, 'cadreBaie')
    for sx in (-1, 1): box(.16, ch + .1, .16, cx + sx * (cw / 2 + .02), B, Zf + .02, 'graphite', .02, 'pilier')
    # toit : chemin de câbles, deux grilles, centrale de traitement d'air reliée au toit
    conduite([(cx - .6, Yc + .25, -.27), (cx - .6, Yc + .25, .2), (cx - .6, Yc, .2)], .1, 'coqueF', 'gaineCta')
    box(.9, .45, .6, cx - .6, Yc + .02, -.55, 'coqueF', .04, 'cta'); box(.92, .06, .62, cx - .6, Yc + .35, -.55, 'bleuV', .01, 'bandeCta')
    ouies(cx - .6, Yc + .12, -.55 + .31, 3, 'x', .6)
    for x in (cx + .5, cx + 1.05): grille_toit(x, Yc + .04, .7, .45, .4, 4)
    # aile de sortie à toit-terrasse (rambarde, échelle jusqu'au grand toit)
    rx, rw, rd, rh = 2.35, 1.3, 2.4, 1.15
    corps(rw, rh, rd, rx, B, .1, 'bleuV', yb=.3); Yr = B + rh
    box(rw - .1, .05, rd - .1, rx, Yr - .02, .1, 'graphite', .02, 'toitSortie')
    grille_toit(rx + .1, Yr + .03, .6, .5, .4, 4)
    porte(rx - .1, B, .1 + rd / 2 + .015); box(.3, .2, .03, rx + .38, B + .55, .1 + rd / 2 + .015, 'ecran', 0, 'ecranSortie')
    # groupe froid à deux ventilateurs, conduites jusqu'à la salle blanche
    gx, gz = -.4, 2.05
    box(1.1, .55, .62, gx, B, gz, 'coque', .04, 'groupeFroid'); box(1.12, .06, .64, gx, B + .4, gz, 'bleuV', .01, 'bandeGF')
    ouies(gx, B + .2, gz + .32, 3, 'x', .7)
    for k, x in enumerate((gx - .27, gx + .27)): ventilo(x, B + .55, gz, .2, k, 'ventGF')
    for x in (gx - .3, gx + .3): conduite([(x, B + .3, gz - .3), (x, B + .3, Zf + .1), (x, B + .7, Zf + .1), (x, B + .7, Zf + .01)], .07, 'acierC', 'eauGlacee')
    voyant(cx + cw / 2 - .12, Yc + .05, Zf - .12)
    coins(3.13, 2.13, B + .006); dalles(6.16, 4.48, B)
    for z in (-2, 0, 2): bouche(-3.5, z, '-x', True, 3.5 - (-lx + lw / 2), ('a', 'bloc'))
    bouche(3.5, 0, '+x', False, 3.5 - (rx + rw / 2), ('d', 'bloc'))

# ================================================================ enrichisseur (5 × 5) : bloc blindé ouvert sur la cascade de centrifugeuses
def n_enrichisseur():
    B = socleC(4.86, 4.86)
    W, H, D = 3.3, 1.35, 3.3
    corps(W, H, D, 0, B, 0, 'jaune', yb=.32); Y = B + H
    _percer(0, 0, 0, Y - .85, Y + .3, W - .6, ep=D - .6, noms=('coqueC', 'bandeC'))      # le toit ouvert : la fosse des centrifugeuses
    # montants blindés aux angles et au milieu des faces, feux bleus
    for sx in (-1, 0, 1):
        for sz in (-1, 0, 1):
            if sx == 0 and sz == 0: continue
            if sx and sz: box(.3, H + .06, .3, sx * W / 2, B, sz * D / 2, 'graphite', .05, 'angleBlinde')
            elif sz: box(.22, H + .06, .14, 0, B, sz * (D / 2 + .02), 'graphite', .03, 'montantBlinde')
    for sx in (-1, 1):
        for sz in (-1, 1): sphere(.06, sx * W / 2, Y + .08, sz * D / 2, 'lumBleu', 10, 6, 'feuAngle')
    box(W - .5, .06, .06, 0, Y - .03, D / 2 - .3, 'graphite', 0, 'bordFosse'); box(W - .5, .06, .06, 0, Y - .03, -D / 2 + .3, 'graphite', 0, 'bordFosse')
    # la cascade : centrifugeuses cerclées, collecteurs entre leurs têtes
    Yf = Y - .85
    pos = [(-.95 + i * .48, -.95 + j * .63) for i in range(5) for j in range(4)]
    for (x, z) in pos:
        cyl(.14, .06, x, Yf, z, 'graphite', 14, .005, 'pieCentri')
        cyl(.12, .66, x, Yf + .06, z, 'coque', 16, .01, 'centrifugeuse')
        for y in (Yf + .25, Yf + .5): cyl(.125, .04, x, y, z, 'graphite', 16, 0, 'cercleCentri')
        cyl(.07, .06, x, Yf + .72, z, 'graphite', 12, 0, 'teteCentri')
    for j in range(4):
        z = -.95 + j * .63
        tube([(-1.15, Yf + .8, z), (-.95 + 4 * .48, Yf + .8, z)], .03, 'acierC', 'collecteur')
    tube([(-1.15, Yf + .01, -.95), (-1.15, Yf + .8, -.95), (-1.15, Yf + .8, .94), (-1.15, Yf + .01, .94)], .04, 'acierC', 'collecteurPrinc')
    # passerelle au-dessus d'un angle de la fosse, échelle depuis le sol (face avant)
    px, pz, Yp = 1.05, 1.05, Y + .02
    box(1.2, .05, 1.2, px, Yp, pz, 'graphite', .01, 'passerelle')
    garde_corps([(.5, 1.6), (.5, .5), (1.6, .5)], Yp + .05, .3, 'graphite', .013)
    echelle(px + .2, D / 2 + .08, B, Yp, 'z', cage=False, m='graphite')
    # ventilation : caisson filtrant et cheminée au fond à gauche
    vx, vz = -.8, -1.5
    box(.55, .5, .28, vx, Y, vz, 'coqueF', .04, 'caissonFiltre'); ouies(vx, Y + .18, vz + .15, 3, 'x', .45)
    cyl(.16, 1.5, vx, Y + .5, vz, 'coque', 18, .01, 'chemineeV', r2=.15); cyl(.17, .08, vx, Y + 1.6, vz, 'graphite', 18, 0, 'bagueCh')
    grilleCh(vx, Y + 2.0, vz, .15, 12)
    conduite([(vx, Y + .25, vz + .1), (vx, Y + .25, -1.22), (vx, Yf, -1.22)], .07, 'acierC', 'aspiration')
    # eau : arrivée au bord gauche (bride bleue, vanne), groupe de refroidissement à ventilateur, entrée dans le bloc
    wz, wx = -1.1, -2.05
    box(.7, .55, .7, wx, B, wz, 'coque', .04, 'refroidisseur'); box(.72, .06, .72, wx, B + .42, wz, 'jaune', .01, 'bandeRef')
    ventilo(wx, B + .55, wz, .2, 0, 'ventRef')
    arrivee(-2.43, wz - .5, wx, 'arriveeEau', vanne=False); conduite([(wx, YC, wz - .5), (wx, YC, wz - .34)], .09, 'acierC', 'eauRef')
    conduite([(wx + .35, B + .3, wz), (-W / 2 + .02, B + .3, wz)], .07, 'acierC', 'eauBloc')
    # presse à pastilles (lueur jaune-vert) et pupitre, devant à droite, reliés au bloc
    qx, qz = .2, D / 2 + .38
    box(.55, .75, .5, qx, B, qz, 'vertJ', .04, 'presse'); box(.4, .35, .02, qx, B + .25, qz + .26, 'lueurV', 0, 'hublotPresse')
    for sx in (-1, 1): box(.06, .8, .06, qx + sx * .26, B, qz + .23, 'graphite', 0, 'montantPresse')
    box(.6, .08, .55, qx, B + .75, qz, 'graphite', .01, 'capotPresse')
    conduite([(qx, B + .83, qz - .05), (qx, B + 1.0, qz - .05), (qx, B + 1.0, D / 2 + .02)], .05, 'acierC', 'versPresse')
    box(.3, .55, .22, qx - .55, B, D / 2 + .13, 'coqueF', .03, 'pupitre'); box(.2, .14, .02, qx - .55, B + .4, D / 2 + .25, 'ecran', 0, 'ecranP')
    porte(-.7, B, D / 2 + .015)
    coins(2.13, 2.13, B + .006, .8, .7); dalles(4.48, 4.48, B)
    bouche(-2.5, 0, '-x', True, 2.5 - W / 2, ('a', 'bloc')); bouche(2.5, 0, '+x', False, 2.5 - W / 2, ('b', 'bloc'))

# ================================================================ centrale à fusion (8 × 8) : tokamak en anneau, salle des turbines, aéroréfrigérants
def n_fusion():
    B = socleC(7.86, 7.86)
    # socle rond du tokamak, escalier
    tx, tz, Rt, rt = -1.2, -.7, 1.55, .72
    cyl(2.45, .3, tx, B, tz, 'graphite', 48, .02, 'socleTok')
    cyl(2.35, .02, tx, B + .3, tz, 'coqueF', 48, 0, 'dessusSocle')
    Yc = B + .3 + rt + .05
    tore(Rt, rt, tx, Yc, tz, 'coque', 48, 20, 'tokamak')
    # fenêtres sur le plasma (le tore est creusé : on voit l'anneau de plasma, vide « Plasma », qui ne luit qu'en marche)
    for a in (0.0, math.pi * .6):
        X, Z = tx + (Rt + rt) * math.cos(a), tz + (Rt + rt) * math.sin(a)
        c = box(1.7, .5, 1.2, X, Yc - .25, Z, 'noir', 0, '_coupe', ry=-a)
        import bpy
        bpy.context.view_layer.update()
        o = bpy.data.objects['tokamak']
        m = o.modifiers.new('creuse', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
        dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
        bpy.data.objects.remove(c, do_unlink=True)
        for s in (-1, 1):
            u = (math.cos(a + math.pi / 2), math.sin(a + math.pi / 2))
            box(.1, .6, .1, X - .12 * math.cos(a) + s * .55 * u[0], Yc - .3, Z - .12 * math.sin(a) + s * .55 * u[1], 'graphite', .01, 'cadreFenetre', ry=-a)
        for dy in (-.3, .27): box(.1, .06, 1.2, X - .12 * math.cos(a), Yc + dy, Z - .12 * math.sin(a), 'graphite', .01, 'cadreFenetre', ry=-a)
    p = vide('Plasma', tx, Yc, tz)
    enfant(tore(Rt, .2, tx, Yc, tz, 'plasma', 48, 10, 'plasma'), p)
    for k in range(5):
        a = k / 5 * 2 * math.pi; enfant(sphere(.1, tx + Rt * math.cos(a), Yc, tz + Rt * math.sin(a), 'lumBleu', 10, 6, 'eclatP'), p)
    # bobines : douze nervures graphite à bande violette autour du tore
    for k in range(12):
        a = k / 12 * 2 * math.pi + math.pi / 12
        if min(abs(((a - b + math.pi) % (2 * math.pi)) - math.pi) for b in (0.0, math.pi * .6)) < .32: continue
        X, Z = tx + Rt * math.cos(a), tz + Rt * math.sin(a)
        t_ = tore(rt + .03, .07, X, Yc, Z, 'graphite', 24, 6, 'bobine'); t_.rotation_euler = (math.pi / 2, 0, -a)
        X2, Z2 = tx + Rt * math.cos(a + .12), tz + Rt * math.sin(a + .12)
        t2 = tore(rt + .02, .035, X2, Yc, Z2, 'violet', 24, 5, 'bandeBobine'); t2.rotation_euler = (math.pi / 2, 0, -(a + .12))
    cyl(.5, 1.9, tx, B + .3, tz, 'graphite', 24, .02, 'solenoide'); cyl(.52, .08, tx, B + 1.9, tz, 'violet', 24, 0, 'bagueSol')
    for s in (-1, 1):
        cyl(.13, Yc - rt - B - .3 + .05, tx + s * 1.0, B + .3, tz + 1.3, 'coque', 14, .01, 'pieTok')
    # escalier et passerelle d'accès au socle
    for k in range(4): box(.6, .08 * (k + 1), .2, tx - 1.6, B, tz + 1.85 - k * .2, 'graphite', .01, 'marche')
    # cuves cryogéniques à crinoline (gauche), reliées au tore
    for k, z in enumerate((-1.2, -.1)):
        x = -3.35
        cyl(.36, 1.9, x, B, z, 'coque', 22, .02, 'cuveCryo'); sphere(.36, x, B + 1.9, z, 'coque', 22, 8, 'domeCryo', (1, .4, 1))
        for y in (B + .6, B + 1.5): cyl(.365, .06, x, y, z, 'violet', 22, 0, 'bandeCryo')
        echelle(x - .36, z, B, B + 2.0, '-x', cage=True, m='graphite')
        conduite([(x + .36, B + 1.0, z), (tx - Rt - rt + .1, B + 1.0, z if k else -.95)], .07, 'coque', 'cryoT')
    # salle des turbines et échangeur (devant à droite) : fenêtres, porte, balcon
    hx, hz, hw, hd, hh = 1.55, 1.75, 2.4, 2.1, 1.55
    corps(hw, hh, hd, hx, B, hz, 'violet', yb=.3); Yh = B + hh
    box(hw - .1, .06, hd - .1, hx, Yh - .02, hz, 'graphite', .02, 'toitTurb')
    grille_toit(hx - .5, Yh + .04, hz, .6, .5, 4); box(.35, .25, .35, hx + .6, Yh + .04, hz - .4, 'coqueF', .03, 'climTurb')
    Zf = hz + hd / 2 + .015
    fenetres(hx + .35, 3, .33, B + .9, Zf); porte(hx - .6, B, Zf)
    ouies(hx - .1, B + .5, Zf, 3, 'x', .4)
    for k in range(3): conduite([(tx + Rt * .7 + k * .0, Yc - .2 + k * .2, tz + Rt * .7), (hx - hw / 2 - .02, Yc - .2 + k * .2, hz - .3 + k * .3)], .09, 'coque', 'vapeurTurb')
    # aéroréfrigérants : bâtiment bas au fond à droite, six ventilateurs sur le toit (rambarde, échelle)
    ax, az, aw, ad, ah = 2.6, -2.2, 2.6, 2.2, 1.0
    corps(aw, ah, ad, ax, B, az, 'violet', yb=.25); Ya = B + ah
    box(aw - .1, .05, ad - .1, ax, Ya - .02, az, 'graphite', .02, 'toitAero')
    for i in range(3):
        for j in range(2): ventilo(ax - .85 + i * .85, Ya + .03, az - .5 + j * 1.0, .26, i * 2 + j, 'ventAero')
    garde_corps([(ax - aw / 2 + .1, az - ad / 2 + .1), (ax + aw / 2 - .1, az - ad / 2 + .1), (ax + aw / 2 - .1, az + ad / 2 - .1), (ax - aw / 2 + .5, az + ad / 2 - .1)], Ya + .03, .3, 'graphite', .013)
    echelle(ax - aw / 2 + .3, az + ad / 2 + .06, B, Ya, 'z', cage=False, m='graphite')
    for k in range(2): conduite([(hx - .3 + k * .5, Yh - .3, hz - hd / 2 - .02), (hx - .3 + k * .5, Yh - .3, az + ad / 2 + .02)], .08, 'coque', 'eauAero')
    # poste de transformateurs (à droite), câbles depuis la salle des turbines
    for k, z in enumerate((-.15, .65)):
        x = 3.35
        box(.6, .6, .6, x, B, z, 'coqueF', .03, 'transfo')
        for j in range(5): box(.03, .45, .62, x - .28 + j * .14, B + .08, z, 'graphite', 0, 'ailetteTr')
        for j in range(3):
            iz = z - .18 + j * .18
            cyl(.04, .35, x, B + .6, iz, 'rouge', 10, .005, 'isolateur')
            for q in range(3): cyl(.065, .02, x, B + .65 + q * .1, iz, 'rouge', 12, 0, 'jupeIso')
        tube([(hx + hw / 2 + .02, Yh - .2, hz - .5 + k * .3), (2.95, Yh - .2, hz - .5 + k * .3), (2.95, B + .95, z), (x, B + .95, z)], .025, 'noir', 'cableTr', 2)
    garde_corps([(3.0, -.65), (3.7, -.65), (3.7, 1.15)], B, .5, 'graphite', .013)
    # eau : deux arrivées au bord avant (brides bleues, vannes), pompes, échangeur, conduites vers le tore et la turbine
    for k, x in enumerate((-1.5, -.7)):
        arriveeZ(3.93, x, 3.0, 'arriveeEau%d' % k)
        box(.42, .3, .35, x, B, 2.75, 'coqueF', .03, 'pompe'); cyl(.13, .3, x, B + .3, 2.75, 'graphite', 14, .01, 'moteurPompe', 'z')
        conduite([(x, YC, 2.58), (x, YC, 2.2)], .08, 'acierC', 'versEchangeur')
    ex_, ez_ = -1.1, 1.95
    box(1.3, .7, .55, ex_, B, ez_, 'coque', .04, 'echangeur'); box(1.32, .06, .57, ex_, B + .55, ez_, 'violet', .01, 'bandeEch')
    conduite([(ex_ + .67, B + .4, ez_), (hx - hw / 2 - .02, B + .4, ez_)], .09, 'coque', 'eauTurb')
    conduite([(ex_, B + .7, ez_ - .1), (ex_, Yc - .4, ez_ - .1), (ex_, Yc - .4, tz + Rt + .3)], .08, 'coque', 'eauTok')
    voyant(hx + hw / 2 - .12, Yh + .05, hz + hd / 2 - .12)
    coins(3.63, 3.63, B + .006); dalles(7.48, 7.48, B)

MODELES = {
    'fourarc': (n_fourarc, dict(taille=2048, relief=True)),
    'puits': (n_puits, dict(taille=2048, relief=True)),
    'fabricateur': (n_fabricateur, dict(taille=2048, relief=True)),
    'enrichisseur': (n_enrichisseur, dict(taille=2048, relief=True)),
    'fusion': (n_fusion, dict(taille=2048, relief=True)),
}
