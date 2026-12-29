# 19/12, quatrième essai Nano Banana 3 → Blender, même méthode que nb5.py (images faites d'après les bâtiments
# validés, consigne sur le fonctionnement, choix de l'utilisateur avant la modélisation : specs/avant-l-hiver/nb8/) :
# four à arc A, puits de pétrole A, fabricateur B, enrichisseur B, centrale à fusion A.
# Mêmes empreintes, trappes et nœuds animés que le jeu (Balancier, Manivelle, Plasma, Helice*) ; conduites d'eau et
# de pétrole au bord de l'empreinte à la hauteur des conduites du jeu (YC).
import math
import mathutils
from lib import *
from semifutur import _creuser_cyl, hachures, trait, _percer, socleC, corps, bouche, grilleCh, voyant, ouies, conduite, rivet, dalles, peinture, vis_sans_fin
from paliers import coins, porte, fenetres, bride
from nb3 import grille_toit, manometre, echelleN
from nb5 import YC, arrivee, treillis

PAL.update(violet=('#7a5bd0', .45, .1), plasma=('#d9c8ff', .3, 0, '#9a68ff', 7.),
           vertJ=('#b9d43c', .45, .1), lueurV=('#efffb0', .3, 0, '#b8f03a', 4.))

def arriveeZ(z_bord, x, z_fin, nom, vanne=True):
    """comme arrivee, mais le long de z (bride au bord avant ou arrière)"""
    conduite([(x, YC, z_bord + math.copysign(.03, z_fin - z_bord)), (x, YC, z_fin)], .09, 'acierC', nom)
    cyl(.2, .06, x, YC, z_bord, 'bleu', 16, 0, 'brideC', 'z')
    for k in range(6):
        a = k / 6 * 2 * math.pi; sphere(.025, x + .15 * math.cos(a), YC + .15 * math.sin(a), z_bord - math.copysign(.035, z_bord), 'graphite', 6, 4, 'boulonB')
    zm = (z_bord + z_fin) / 2
    box(.14, YC - .2 - .09, .1, x, .2, zm, 'graphite', .01, 'supportArr')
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
def n_fourarc_v1():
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

# ================================================================ four à arc détaillé (20/12, d'après les volumes simples validés)
def n_fourarc():
    from semifutur import hachures
    B = socleC(4.86, 4.86)
    # ---- A. hall d'arrivée (deux trappes à gauche), têtes des tapis sur le toit, tapis couverts, trémie haute
    hx0, hx1, hh = -2.35, -.95, 1.25; hxc = (hx0 + hx1) / 2; Ya = B + hh
    corps(hx1 - hx0, hh, 3.4, hxc, B, 0, 'orange', yb=.3)
    box(hx1 - hx0 - .1, .05, 3.3, hxc, Ya - .02, 0, 'graphite', .02, 'toitArr')
    fenetres(hxc - .25, 2, .5, B + .62, 1.7 + .015)
    porte(hxc, B, -1.7 - .015, -1)
    tx_, tz_, Yt = -1.62, -1.15, B + 2.4
    # charpente de la trémie : quatre poteaux sur le toit, cadre haut où se posent les têtes des tapis
    Yk = Yt + .95
    for sx in (-1, 1):
        for sz in (-1, 1): box(.09, Yk - Ya, .09, tx_ + sx * .52, Ya, tz_ + sz * .42, 'graphite', 0, 'poteauTremie')
    # poutres un peu plus minces que les poteaux et en retrait de leur sommet : aucune face confondue
    for sz in (-1, 1): box(1.0, .07, .07, tx_, Yk - .1, tz_ + sz * .42, 'graphite', .01, 'longeronTremie')
    for sx in (-1, 1): box(.06, .06, .9, tx_ + sx * .52, Yk - .075, tz_, 'graphite', .01, 'traverseTremie')
    for sz in (-1, 1): box(1.0, .06, .07, tx_, Yt + .25, tz_ + sz * .42, 'graphite', .01, 'ceintureTremie')
    enveloppe([(tx_ + sx * .5, Yt + .6, tz_ + sz * .38) for sx in (-1, 1) for sz in (-1, 1)] + [(tx_ + sx * .12, Yt, tz_ + sz * .12) for sx in (-1, 1) for sz in (-1, 1)], 'coque', 'tremie', .01)
    for (dx_, dz_, w_, d_) in ((0, -.4, 1.06, .05), (0, .4, 1.06, .05), (-.52, 0, .05, .84), (.52, 0, .05, .84)): box(w_, .08, d_, tx_ + dx_, Yt + .58, tz_ + dz_, 'orange', .01, 'levreTremie')
    box(.92, .04, .7, tx_, Yt + .55, tz_, 'sable', .01, 'tasTremie')
    for k in range(5): roc(.07, tx_ - .3 + k * .15, Yt + .58, tz_ + (-.1, .12, -.05, .1, -.12)[k], 'charbon', seed=k + 3, sub=1, nom='chargeTremie')
    for k, bx in enumerate((-1.88, -1.36)):
        z0, z1 = 1.25, tz_ + .05; y0, y1 = Ya + .3, Yk + .06
        box(.44, .36, .5, bx, Ya, z0 + .1, 'coque', .03, 'teteTapisBas')                    # le tapis sort du hall par ici
        box(.46, .06, .52, bx, Ya + .36, z0 + .1, 'graphite', .01, 'capotTeteBas')
        poutre((bx, y0, z0), (bx, y1, z1), .3, .2, 'coqueF', 'galerieTapis', .01)
        poutre((bx, y0 - .12, z0), (bx, y1 - .12, z1), .34, .05, 'graphite', 'semelleGalerie')
        for sv in (-1, 1): poutre((bx + sv * .152, y0 + .02, z0), (bx + sv * .152, y1 + .02, z1), .01, .07, 'vitre', 'jourGalerie')
        box(.42, .28, .44, bx, Yk, z1 - .05, 'coque', .02, 'teteTapisHaut')                  # tête motrice posée sur le cadre
        box(.2, .18, .2, bx, Yk - .18, z1 - .05, 'graphite', .01, 'trompeTapis')             # verse dans la trémie
        t = (z0 - .1) / (z0 - z1); ym = y0 + t * (y1 - y0)
        box(.3, ym - .15 - Ya, .08, bx, Ya, .1, 'graphite', 0, 'potenceTapis')
        box(.4, .06, .14, bx, ym - .17, .1, 'graphite', .01, 'traversePotence')
    # ---- B. le four : cuve cerclée, couvercle, plancher des électrodes à vérins
    fx, fz, R = .25, .3, .95
    cyl(R + .1, .18, fx, B, fz, 'graphite', 36, .02, 'jupeFour')
    cyl(R, 1.1, fx, B + .18, fz, 'coque', 36, .02, 'cuveFour')
    for y in (B + .45, B + .95): cyl(R + .02, .07, fx, y, fz, 'orange', 36, 0, 'bandeFour')
    for k in range(12):
        a = (k + .5) / 12 * 2 * math.pi
        box(.06, .97, .06, fx + (R + .01) * math.cos(a), B + .2, fz + (R + .01) * math.sin(a), 'graphite', 0, 'nervureFour', ry=-a)
    Yc = B + 1.28
    cyl(R + .04, .08, fx, Yc, fz, 'graphite', 36, .02, 'bordFour')
    cyl(R - .05, .3, fx, Yc + .08, fz, 'graphite', 32, .02, 'couvercle', r2=.5)
    Yp = B + 2.7
    for sx in (-1, 1):
        for sz in (-1, 1): box(.12, Yp - .07 - B, .12, fx + sx * .82, B, fz + sz * .82, 'graphite', 0, 'poteauElec')
    for sz in (-1, 1): box(1.6, .08, .08, fx, Yp - .5, fz + sz * .82, 'graphite', 0, 'entretoiseElec')
    box(1.82, .1, 1.82, fx, Yp, fz, 'graphite', .01, 'plancherElec')
    box(1.86, .05, 1.86, fx, Yp - .05, fz, 'orange', .01, 'rivePlancher')
    garde_corps([(fx - .86, fz + .86), (fx - .86, fz - .86), (fx + .86, fz - .86), (fx + .86, fz + .86), (fx + .3, fz + .86)], Yp + .1, .3, 'orange', .013)
    echelle(fx - .65, fz + .94, B, Yp + .1, 'z', cage=False, m='graphite')
    el = [(fx + .3 * math.cos(a), fz + .3 * math.sin(a)) for a in (math.pi * .5, math.pi * .5 + 2.094, math.pi * .5 - 2.094)]
    for (ex, ez) in el:
        cyl(.09, .33, ex + .17, Yp - .38, ez, 'coqueF', 12, .01, 'corpsVerin')                # vérin pendu sous le plancher
        cyl(.13, .06, ex, Yp + .1, ez, 'graphite', 14, .01, 'bagueTraversee')
    g = vide('Electrodes', fx, Yp, fz)
    for (ex, ez) in el:
        enfant(cyl(.075, Yp + .75 - (B + .75), ex, B + .75, ez, 'noir', 12, 0, 'electrode'), g)
        enfant(cyl(.09, .1, ex, Yp + .6, ez, 'graphite', 12, .01, 'teteElectrode'), g)
        enfant(cyl(.13, .2, ex, Yc + .55, ez, 'cuivre', 14, .01, 'machoire'), g)
        enfant(box(.3, .1, .14, ex + .1, Yc + .75, ez, 'graphite', .01, 'portMachoire'), g)
        enfant(cyl(.035, Yp - .2 - (Yc + .85), ex + .17, Yc + .85, ez, 'acierC', 8, 0, 'tigeVerin'), g)   # reste dans le vérin sur ±0,15
    # ---- C. transformateur derrière le four, barres de cuivre vers des gaines où coulissent les câbles souples
    Tz = -1.75
    box(1.0, 1.0, .9, .25, B, Tz, 'graphite', .03, 'cuveTransfo')
    for sx in (-1, 1):
        for k in range(6): box(.18, .78, .03, .25 + sx * .59, B + .1, Tz - .3 + k * .12, 'coqueF', 0, 'ailetteTransfo')
    cyl(.14, .8, -.15, B + 1.12, Tz - .3, 'coque', 14, .01, 'conservateur', 'x')
    for sx in (-1, 1): box(.08, .14, .08, .25 + sx * .3, B + 1.0, Tz - .3, 'graphite', 0, 'pieConserv')
    xbs = [.25, -.05, .55]
    for k, (ex, ez) in enumerate(el):
        xb = xbs[k]
        for j in range(3): cyl(.075 - j * .008, .08, xb, B + 1.0 + j * .09, Tz + .2, 'creme', 12, .005, 'isolateur')
        Yj = Yc + .35
        poutre((xb, B + 1.3, Tz + .2), (xb, Yj, Tz + .2), .05, .05, 'cuivre', 'barreCuivre')
        poutre((xb, Yj, Tz + .2), (xb, Yj, -.86), .05, .05, 'cuivre', 'barreCuivre')
        box(.12, .62, .12, xb, Yj - .04, -.8, 'graphite', .01, 'gaineJonction')          # le câble souple y coulisse (±0,15)
        zj = -.8; d = math.hypot(ex + .1 - xb, ez - zj); ux, uz = (ex - xb) / max(d, 1e-6), (ez - zj) / max(d, 1e-6)
        enfant(poutre((xb, Yc + .7, zj), (ex - ux * .13, Yc + .7, ez - uz * .13), .045, .045, 'cuivre', 'cableSouple'), g)
    for xb in xbs: box(.08, Yj - .04 - B, .08, xb, B, -.8, 'graphite', 0, 'pieJonction')
    # ---- D. fumées : prise sur le couvercle, gaine sur supports, filtre à manches sur trémies, cheminée
    hx_, hz_ = fx + .5 * math.cos(math.radians(30)), fz + .5 * math.sin(math.radians(30))
    cyl(.22, .22, hx_, Yc + .2, hz_, 'coqueF', 16, .02, 'hotte', r2=.14)
    Yg = Yc + 1.0
    conduite([(hx_, Yc + .4, hz_), (hx_, Yg, hz_), (1.8, Yg, hz_), (1.8, Yg, -1.15), (1.8, B + 1.95, -1.15)], .12, 'graphite', 'gaineFumees')
    box(.1, Yg - .12 - (B + hh), .1, 1.8, B + hh, hz_, 'graphite', 0, 'supportGaine')
    fxF, fzF = 1.82, -1.65
    for sx in (-1, 1):
        for sz in (-1, 1): box(.08, .5, .08, fxF + sx * .4, B, fzF + sz * .55, 'graphite', 0, 'pieFiltre')
    for k in (-1, 1): enveloppe([(fxF + sx * .44, B + .55, fzF + k * .32 + sz * .3) for sx in (-1, 1) for sz in (-1, 1)] + [(fxF + sx * .08, B + .25, fzF + k * .32 + sz * .08) for sx in (-1, 1) for sz in (-1, 1)], 'graphite', 'tremieFiltre', .01)
    box(.95, 1.4, 1.3, fxF, B + .55, fzF, 'coque', .03, 'caissonFiltre')
    for k in range(5): box(.03, 1.3, .04, fxF - .4 + k * .2, B + .6, fzF + .66, 'graphite', 0, 'nervureFiltre')
    box(.99, .08, 1.34, fxF, B + 1.6, fzF, 'orange', .01, 'bandeFiltre')
    cyl(.14, 1.55, 2.12, B + 1.95, -2.12, 'coque', 16, .01, 'cheminee')
    for y in (B + 2.6, B + 3.3): cyl(.15, .07, 2.12, y, -2.12, 'orange', 16, 0, 'bandeCheminee')
    grilleCh(2.12, B + 3.5, -2.12, .14)
    # ---- E. coulée : trou de coulée, rigole, lingotière sur chariot, rails jusque dans le hall de sortie (porte)
    corps(.9, hh, 2.85, 1.9, B, .675, 'orange', yb=.3)                                     # va jusqu'à l'avant : la porte tombe en plein mur
    box(.8, .05, 2.75, 1.9, B + hh - .02, .675, 'graphite', .02, 'toitSortie')
    _percer(1.45, 1.55, 1, B - .01, B + .62, .72, ep=1.0, noms=('coqueC', 'jupeC', 'bandeC'))   # le chariot entre en entier
    box(.04, .6, .7, 1.93, B, 1.55, 'noir', 0, 'fondPorte')
    box(.08, .66, .08, 1.43, B, 1.92, 'graphite', 0, 'montantPorte'); box(.08, .66, .08, 1.43, B, 1.18, 'graphite', 0, 'montantPorte')
    box(.1, .08, .8, 1.43, B + .62, 1.55, 'graphite', .01, 'linteauPorte')
    cyl(.09, .04, fx, B + .4, fz + R - .02, 'braise', 12, 0, 'trouCoulee', 'z')
    box(.18, .08, .38, fx, B + .42, fz + R + .21, 'graphite', .01, 'rigole')               # en porte-à-faux depuis la cuve, au-dessus du chariot
    box(.08, .02, .34, fx, B + .5, fz + R + .21, 'braise', 0, 'filetCoulee')
    poutre((fx - .07, B + .28, fz + R - .02), (fx - .07, B + .42, fz + R + .2), .04, .04, 'graphite', 'consoleRigole'); poutre((fx + .07, B + .28, fz + R - .02), (fx + .07, B + .42, fz + R + .2), .04, .04, 'graphite', 'consoleRigole')
    for dz in (-.15, .15): box(2.0, .04, .04, .9, B, 1.55 + dz, 'acierC', 0, 'rail')
    for k in range(7): box(.06, .02, .42, .05 + k * .25, B, 1.55, 'graphite', 0, 'traverseRail')
    c = vide('Chariot', fx + .1, B, 1.55)
    for dx in (-.17, .17):
        for dz in (-.15, .15): enfant(cyl(.05, .04, fx + .1 + dx, B + .09, 1.55 + dz - .02, 'graphite', 10, 0, 'roue', 'z'), c)
    enfant(box(.5, .1, .26, fx + .1, B + .1, 1.55, 'graphite', .01, 'chassisChariot'), c)
    enfant(box(.42, .12, .26, fx + .1, B + .2, 1.55, 'graphite', .01, 'lingotiere'), c)
    enfant(box(.34, .02, .18, fx + .1, B + .32, 1.55, 'braise', 0, 'siliciumFondu'), c)
    # poste de coulée devant à gauche : l'opérateur surveille le trou de coulée
    corps(.62, .75, .55, -.6, B, 1.75, 'orange', yb=.22)
    box(.5, .22, .03, -.6, B + .38, 1.75 - .29, 'vitre', 0, 'vitrePoste')
    box(.08, .25, .08, -.6, B + .75, 1.75, 'graphite', 0, 'matPoste'); voyant(-.6, B + 1.03, 1.75)
    # ---- F. sol
    coins(2.13, 2.13, B + .006, .8, .7); dalles(4.48, 4.48, B)
    hachures((fx - .2, 1.3), (fx + .45, 1.3), .1, B + .006, .2)
    bouche(-2.5, -1, '-x', True, 2.5 - (-hx0), ('sable', 'roc')); bouche(-2.5, 1, '-x', True, 2.5 - (-hx0), ('charbon', 'roc'))
    bouche(2.5, 0, '+x', False, 2.5 - 2.35, ('silicium', 'bloc'))

# ================================================================ four à arc, volumes simples (20/12, méthode des modèles)
# Fonctionnement (fiche) : le sable et le charbon arrivent par deux trappes dans le hall de gauche, montent par deux tapis
# couverts jusqu'à la trémie haute, puis une goulotte les verse dans le four. Trois électrodes traversent le couvercle,
# tenues par des mâchoires sous le plancher des électrodes (quatre poteaux) et réglées par des vérins (vide « Electrodes »,
# monte et descend). Le transformateur, collé derrière le four, les alimente par trois barres de cuivre. Une hotte
# aspire les fumées vers le filtre à manches et sa cheminée. Le silicium sort par le trou de coulée dans une lingotière
# sur chariot (vide « Chariot », qui roule jusqu'au hall de sortie et sa trappe).
def n_fourarc_bloc():
    B = socleC(4.86, 4.86)
    # hall d'arrivée : deux trappes à gauche (sable z = -1, charbon z = +1)
    hx0, hx1, hh = -2.35, -.95, .9
    box(hx1 - hx0, hh, 3.4, (hx0 + hx1) / 2, B, 0, 'coque', .02, 'hallArr')
    # trémie haute sur quatre pieds posés sur le toit du hall
    tx_, tz_, Yt = -1.62, -1.15, B + 2.35
    for sx in (-1, 1):
        for sz in (-1, 1): box(.08, Yt + .55 - (B + hh), .08, tx_ + sx * .5, B + hh, tz_ + sz * .4, 'graphite', 0, 'pieTremie')
    enveloppe([(tx_ + sx * .55, Yt + .6, tz_ + sz * .45) for sx in (-1, 1) for sz in (-1, 1)] + [(tx_ + sx * .12, Yt, tz_ + sz * .12) for sx in (-1, 1) for sz in (-1, 1)], 'coque', 'tremie', .01)
    # deux tapis couverts du toit du hall (devant) jusqu'au-dessus de la trémie (derrière)
    for k, bx in enumerate((-1.88, -1.36)):
        a_ = (bx, B + hh + .05, 1.4); b_ = (bx, Yt + .75, tz_ + .1)
        poutre(a_, b_, .3, .22, 'graphite', 'galerieTapis')
        t = (1.4 - .1) / (1.4 - (tz_ + .1)); ym = a_[1] + t * (b_[1] - a_[1])
        box(.34, ym - .13 - (B + hh), .1, bx, B + hh, .1, 'graphite', 0, 'potenceTapis')   # à mi-course, sous la galerie
    # goulotte : bas de la trémie -> bouche de chargement sur le couvercle
    fx, fz, R = .25, .3, .95
    gx, gz = fx + .5 * math.cos(math.radians(150)), fz + .5 * math.sin(math.radians(150))   # entre deux électrodes
    conduite([(tx_, Yt, tz_), (tx_, Yt - .25, tz_), (gx - .1, B + 1.6, gz), (gx, B + 1.3, gz)], .09, 'graphite', 'goulotte')
    # le four : cuve basse et large, couvercle bombé
    cyl(R, 1.1, fx, B, fz, 'coque', 32, .02, 'cuveFour')
    cyl(R + .02, .08, fx, B + .5, fz, 'orange', 32, 0, 'bandeFour')
    Yc = B + 1.1
    cyl(R - .02, .3, fx, Yc, fz, 'graphite', 32, .02, 'couvercle', r2=.55)
    # plancher des électrodes sur quatre poteaux, vérins dessus
    Yp = B + 2.55
    for sx in (-1, 1):
        for sz in (-1, 1): box(.1, Yp - B, .1, fx + sx * .78, B, fz + sz * .78, 'graphite', 0, 'poteauElec')
    box(1.7, .1, 1.7, fx, Yp, fz, 'graphite', .01, 'plancherElec')
    el = [(fx + .3 * math.cos(a), fz + .3 * math.sin(a)) for a in (math.pi * .5, math.pi * .5 + 2.094, math.pi * .5 - 2.094)]
    for (ex, ez) in el: cyl(.1, .35, ex, Yp + .1, ez, 'coqueF', 12, .01, 'corpsVerin')
    xbs = [.25, -.05, .55]                          # barre de cuivre de chaque électrode (pas de croisement)
    g = vide('Electrodes', fx, Yp, fz)
    for (ex, ez) in el:
        enfant(cyl(.075, Yp + .65 - (B + .6), ex, B + .6, ez, 'noir', 12, 0, 'electrode'), g)        # plonge dans la charge, traverse le couvercle
        enfant(cyl(.12, .14, ex, Yc + .55, ez, 'cuivre', 12, .01, 'machoire'), g)
        enfant(cyl(.035, .45, ex, Yp + .3, ez, 'acierC', 8, 0, 'tigeVerin'), g)
    # transformateur collé derrière le four, trois barres de cuivre jusqu'aux mâchoires
    box(1.1, 1.2, 1.05, .25, B, -1.75, 'coque', .02, 'transfo')
    for k, (ex, ez) in enumerate(el):
        xb = xbs[k]
        poutre((xb, B + 1.2, -1.3), (xb, Yc + .62, -1.0), .06, .06, 'cuivre', 'barreCuivre')
        d = math.hypot(ex - xb, ez + 1.0); ux, uz = (ex - xb) / d, (ez + 1.0) / d
        enfant(poutre((xb, Yc + .62 + .015 * k, -1.0), (ex - ux * .12, Yc + .62 + .015 * k, ez - uz * .12), .05, .05, 'cuivre', 'souple'), g)   # câble souple : suit la mâchoire
    # hotte au-dessus du four, gaine vers le filtre à manches, cheminée
    hx_, hz_ = fx + .52 * math.cos(math.radians(30)), fz + .52 * math.sin(math.radians(30))   # prise des fumées entre deux électrodes
    cyl(.22, .25, hx_, Yc + .15, hz_, 'coqueF', 16, .02, 'hotte', r2=.15)
    conduite([(hx_, Yc + .4, hz_), (hx_, Yc + 1.0, hz_), (1.8, Yc + 1.0, hz_), (1.8, Yc + 1.0, -1.1), (1.8, B + 1.7, -1.1)], .12, 'graphite', 'gaineFumees')
    box(.95, 1.7, 1.3, 1.82, B, -1.65, 'coque', .02, 'filtre')
    cyl(.14, 1.7, 2.1, B + 1.7, -2.1, 'coque', 14, .01, 'cheminee')
    # coulée : trou de coulée devant, rigole, lingotière sur chariot, rails jusqu'au hall de sortie (trappe à droite)
    box(.9, .85, 2.5, 1.9, B, .5, 'coque', .02, 'hallSortie')
    box(.2, .1, .4, fx, B + .35, fz + R + .15, 'graphite', 0, 'rigole')
    for dz in (-.15, .15): box(1.4, .04, .04, .95, B, 1.55 + dz, 'acierC', 0, 'rail')
    c = vide('Chariot', fx + .1, B, 1.55)
    for dx in (-.17, .17):
        for dz in (-.15, .15): enfant(cyl(.05, .04, fx + .1 + dx, B + .09, 1.55 + dz - .02, 'graphite', 10, 0, 'roue', 'z'), c)   # roues posées sur les rails
    enfant(box(.5, .1, .26, fx + .1, B + .1, 1.55, 'graphite', .01, 'chassisChariot'), c)
    enfant(box(.42, .12, .26, fx + .1, B + .2, 1.55, 'braise', .01, 'lingotiere'), c)
    dalles(4.48, 4.48, B)
    bouche(-2.5, -1, '-x', True, 2.5 - (-hx0), ('sable', 'roc')); bouche(-2.5, 1, '-x', True, 2.5 - (-hx0), ('charbon', 'roc'))
    bouche(2.5, 0, '+x', False, 2.5 - 2.35, ('silicium', 'bloc'))

# ================================================================ puits de pétrole (4 × 4) : chevalet de pompage
# 20/12, refait d'après la planche 2K de Nano Banana (specs/avant-l-hiver/image-3d/puits-planche-2k.jpg), mesurée au
# quadrillage : la ligne du chevalet en z = -.35, tête de puits à gauche sous la tête de cheval, réducteur et moteur à
# droite, séparateur et armoire devant, transformateur derrière ; le pétrole sort par la bride bleue du bord gauche.
def n_puits():
    B = socleC(3.86, 3.86); Z = -.35
    # châssis du chevalet (le réducteur et le chevalet y sont boulonnés)
    Yc = B + .22
    box(2.3, .22, .9, .7, B, Z, 'graphite', .03, 'chassis')
    for x in (-.35, .3, 1.0, 1.65): box(.1, .04, .92, x, Yc, Z, 'graphite', .01, 'traverseCh')
    # tête de puits sous la tête de cheval, dans sa tache de pétrole
    wx = -1.42
    peinture([(wx + .5 * math.cos(a) * (1 + .15 * math.sin(3 * a)), Z + .42 * math.sin(a) * (1 + .12 * math.cos(2 * a))) for a in [k * math.pi / 12 for k in range(24)]], B + .008, 'charbon', 'peintTache')
    cyl(.22, .1, wx, B, Z, 'graphite', 16, .01, 'dalleTete')
    cyl(.13, .75, wx, B + .1, Z, 'graphite', 14, .01, 'corpsTete')
    for y in (B + .3, B + .62): cyl(.19, .06, wx, y, Z, 'graphite', 14, 0, 'brideTete')
    box(.2, .2, .56, wx, B + .38, Z, 'coque', .02, 'croixTete'); box(.36, .17, .17, wx + .12, B + .395, Z, 'coque', .02, 'croixTete')
    for s_ in (-1, 1):
        poutre((wx, B + .48, Z + s_ * .28), (wx, B + .48, Z + s_ * .38), .03, .03, 'acierC', 'tigeVolant')
        tore(.1, .02, wx, B + .48, Z + s_ * .38, 'graphite', 16, 5, 'volantTete', 'z')
        for d in ((1, 0), (0, 1)): poutre((wx - .1 * d[0], B + .48 - .1 * d[1], Z + s_ * .38), (wx + .1 * d[0], B + .48 + .1 * d[1], Z + s_ * .38), .02, .02, 'graphite', 'rayonVolant')
    cyl(.025, .1, wx - .1, B + .6, Z, 'acierC', 8, 0, 'tigeMano', 'x'); cyl(.06, .03, wx - .14, B + .6, Z, 'blanc', 12, .003, 'manometre', 'x')
    cyl(.065, .3, wx, B + .85, Z, 'graphite', 12, .01, 'presseEtoupe')
    # chevalet (samson) blanc à bandes vertes : quatre jambes vers le palier, entretoises
    px, Yp = .15, B + 2.33                          # axe du balancier en px, Yp + .2
    for sz in (-1, 1):
        for x0 in (-.4, .62):
            poutre((x0, Yc, Z + sz * .4), (px + (x0 - px) * .12, Yp, Z + sz * .12), .12, .12, 'coque', 'jambeS')
            t = .6; poutre((x0 + (px - x0) * .88 * t, Yc + t * (Yp - Yc), Z + sz * (.4 - .28 * t)), (x0 + (px - x0) * .88 * t, Yc + t * (Yp - Yc) + .1, Z + sz * (.4 - .28 * t)), .13, .13, 'vert', 'bandeS')
        t = .35; xa, xb = -.4 + (px + .4) * .88 * t, .62 + (px - .62) * .88 * t; za = Z + sz * (.4 - .28 * t)
        poutre((xa, Yc + t * (Yp - Yc), za), (xb, Yc + t * (Yp - Yc), za), .06, .06, 'graphite', 'entretoiseS')
        poutre((-.4, Yc + .05, Z + sz * .4), (xb, Yc + t * (Yp - Yc), za), .05, .05, 'graphite', 'croixS')
        poutre((.62, Yc + .05, Z + sz * .4), (xa, Yc + t * (Yp - Yc), za), .05, .05, 'graphite', 'croixS')
    # palier du chevalet : semelle sur les jambes et deux paliers à semelle de part et d'autre du balancier (l'axe les traverse)
    box(.3, .1, .46, px, Yp - .1, Z, 'graphite', .02, 'palierS')
    for sz in (-1, 1): box(.26, .23, .08, px, Yp, Z + sz * .185, 'graphite', .015, 'palierBloc')
    # plateforme de service autour du chevalet, côté avant, échelle depuis le sol (passage dans la rambarde)
    x0p, x1p, z0p, z1p, Yf = -.5, .55, Z + .12, Z + .8, B + 1.25
    for (x, z) in ((x0p, z1p), (x1p, z1p), (x0p, z0p), (x1p, z0p)): box(.07, Yf - Yc, .07, x, Yc, z, 'graphite', 0, 'pieP')
    poutre((x0p, Yc, z1p), (x1p, Yf, z1p), .04, .04, 'graphite', 'croixP'); poutre((x1p, Yc, z1p), (x0p, Yf, z1p), .04, .04, 'graphite', 'croixP')
    box(x1p - x0p + .1, .05, z1p - z0p + .1, (x0p + x1p) / 2, Yf, (z0p + z1p) / 2, 'graphite', .01, 'plancherP')
    garde_corps([(x0p + .4, z1p), (x1p, z1p), (x1p, z0p), (x0p, z0p), (x0p, z1p), (x0p + .06, z1p)], Yf + .05, .3, 'vert', .013)
    echelle(x0p + .23, z1p + .06, B, Yf, 'z', cage=False, m='graphite')
    # balancier et tête de cheval (vide « Balancier », oscille autour de z) ; égaliseur au-dessus de l'axe des manivelles
    mx, my = 1.05, B + .8                           # axe des manivelles
    r = vide('Balancier', px, Yp + .2, Z); Yb = Yp + .2
    ps = [box(2.3, .3, .24, .2, Yb - .15, Z, 'graphite', .03, 'balancier'),
          cyl(.07, .56, px, Yb, Z - .28, 'acierC', 16, .01, 'axeBal', 'z')]
    for s_ in (-1, 1): ps.append(cyl(.09, .04, px, Yb, Z + s_ * .3 - .02, 'graphite', 6, .005, 'ecrouBal', 'z'))
    for s_ in (-1, 1): ps.append(box(1.95, .18, .01, .2, Yb - .09, Z + s_ * .125, 'vert', 0, 'panneauBal'))
    hc, Rt = -.62, -.62 - wx                         # tête de cheval : arc bombé dont l'avant passe à l'aplomb de la tête de puits
    pt = lambda R, t: (hc - R * math.cos(t), Yb + R * math.sin(t))
    ps.append(prisme([pt(Rt, -1.15 + 2.3 * k / 14) for k in range(15)] + [(-.85, Yb + .6), (-.85, Yb - .6)], Z - .11, Z + .11, 'vert', 'teteCheval'))
    for s_ in (-1, 1):
        for (a0, a1) in ((-.95, -.4), (-.27, .27), (.4, .95)):
            ps.append(prisme([pt(Rt - .13, a0 + (a1 - a0) * k / 4) for k in range(5)] + [pt(.18, (a0 + a1) / 2)], Z + s_ * .11 - .006, Z + s_ * .11 + .006, 'graphite', 'jourTete'))
    # câbles enroulés sur la face de la tête (dans sa gorge) jusqu'au serre-câble du haut
    for s_ in (-1, 1): ps.append(tube([pt(Rt + .012, a) + (Z + s_ * .05,) for a in [-.05 + 1.1 * k / 12 for k in range(13)]], .014, 'acierC', 'cableTete'))
    ps.append(cyl(.035, .2, *pt(Rt + .03, 1.06), Z - .1, 'graphite', 10, .005, 'serreCable', 'z'))
    ps.append(box(.2, .2, .76, mx, Yb - .33, Z, 'graphite', .02, 'equilibreur'))   # s'arrête avant les bielles
    ps.append(box(.12, .14, .1, mx, Yb - .2, Z, 'graphite', .01, 'attacheEq'))
    for s_ in (-1, 1): ps.append(cyl(.04, .14, mx, Yb - .25, Z + s_ * .42 - .07, 'acierC', 10, 0, 'axeEq', 'z'))   # traverse la bielle
    for p_ in ps: enfant(p_, r)
    # bride : câbles, étrier et tige polie restent verticaux (le jeu fait contre-tourner « Bride ») ; la tige coulisse dans la tête de puits
    bd = vide('Bride', wx, Yb, Z); enfant(bd, r)
    for s_ in (-1, 1): enfant(cyl(.014, Yb - .1 - (B + 1.74), wx - .012, B + 1.74, Z + s_ * .05, 'acierC', 8, 0, 'cableBride'), bd)   # brin qui pend, tangent à la tête
    # chape de suspension contre la face de la tête : cache le point où le câble quitte l'arc quand le balancier bascule
    enfant(box(.1, .14, .2, wx - .03, Yb - .12, Z, 'graphite', .02, 'chapeCable'), bd)
    enfant(cyl(.025, .26, wx - .03, Yb - .05, Z - .13, 'acierC', 10, .004, 'axeChape', 'z'), bd)
    enfant(box(.12, .08, .16, wx, B + 1.7, Z, 'graphite', .01, 'etrier'), bd)
    enfant(cyl(.03, 1.55, wx, B + .2, Z, 'acierC', 8, 0, 'tigePolie'), bd)   # course ±0,4 : toujours engagée dans le presse-étoupe
    # réducteur, manivelles à contrepoids (vide « Manivelle »), bielles tendues par le jeu du maneton à l'égaliseur
    box(.62, my - Yc, .5, mx, Yc, Z, 'coque', .04, 'reducteur'); cyl(.31, .54, mx, my, Z - .27, 'coque', 24, .02, 'carterRed', 'z')
    cyl(.315, .08, mx, my, Z - .04, 'vert', 24, 0, 'bandeRed', 'z')
    cyl(.07, .76, mx, my, Z - .38, 'graphite', 12, .01, 'arbreRed', 'z')
    m_ = vide('Manivelle', mx, my, Z)
    for k, sz in enumerate((-1, 1)):
        zc = Z + sz * .32
        enfant(cyl(.34, .07, mx, my, zc - .035, 'graphite', 28, .01, 'disqueManiv', 'z'), m_)
        enfant(prisme([(mx + .34 * math.cos(t), my + .34 * math.sin(t)) for t in [-1.0 + k * .25 for k in range(9)]] + [(mx + .1, my)], zc + sz * .035, zc + sz * .085, 'coque', 'contrepoids'), m_)
        enfant(cyl(.09, .1, mx, my, zc - .05, 'acierC', 12, .01, 'moyeuManiv', 'z'), m_)
        enfant(cyl(.045, .12, mx - .234, my, Z + sz * .4 - .06, 'acierC', 10, 0, 'maneton', 'z'), m_)   # traverse la bielle des deux côtés
        enfant(vide('PinM%d' % k, mx - .234, my, Z + sz * .42), m_)
        enfant(vide('PinB%d' % k, mx, Yb - .25, Z + sz * .42), r)
        bl = vide('Bielle%d' % k, mx - .234, my, Z + sz * .42)
        enfant(poutre((mx - .234, my, Z + sz * .42), (mx, Yb - .25, Z + sz * .42), .06, .06, 'acierC', 'bielle'), bl)
    # moteur accouplé au réducteur (entre les plans des manivelles), carter d'accouplement
    box(.36, .06, .36, 1.62, Yc, Z, 'graphite', .01, 'piedMot'); cyl(.2, .42, 1.41, Yc + .26, Z, 'coque', 20, .02, 'moteur', 'x')
    cyl(.205, .06, 1.7, Yc + .26, Z, 'vert', 20, 0, 'bandeMot', 'x'); box(.16, .12, .14, 1.52, Yc + .44, Z, 'coque', .02, 'boiteMot')
    for k in range(4): cyl(.215, .02, 1.44 + k * .075, Yc + .26, Z, 'graphite', 20, 0, 'ailetteMot', 'x')
    cyl(.09, .06, 1.35, Yc + .26, Z, 'graphite', 14, .01, 'accouplement', 'x')
    # transformateur au fond (le courant arrive là), armoire de commande devant ; câbles au sol jusqu'au moteur
    box(1.1, .55, .62, .4, B, -1.33, 'coque', .04, 'transfo'); box(1.12, .06, .64, .4, B + .48, -1.33, 'vert', .01, 'bandeTransfo')
    for k in range(7): box(.04, .36, .02, -.05 + k * .15, B + .08, -1.33 + .32, 'graphite', 0, 'ailetteTr')
    for k in range(2): cyl(.05, .14, .1 + k * .6, B + .55, -1.33, 'creme', 10, .005, 'borneTr')
    box(.62, .75, .55, 1.12, B, 1.25, 'coque', .04, 'armoire'); box(.64, .06, .57, 1.12, B + .67, 1.25, 'vert', .01, 'bandeArm')
    box(.16, .1, .02, 1.0, B + .45, 1.25 + .28, 'ecran', 0, 'ecranArm'); box(.2, .26, .02, 1.25, B + .25, 1.25 + .28, 'graphite', 0, 'porteArm')
    for k in range(3):
        x = 1.5 + (k - 1) * .07
        tube([(x - .7, B + .3, -1.0), (x - .7, B + .03, -.96 - k * .06), (x, B + .03, -.96 - k * .06), (x, B + .03, -.62), (x, Yc + .2, -.54)], .025, 'noir', 'cableTr', 2)
        x = 1.0 + (k - 1) * .07
        tube([(x, B + .3, .97), (x, B + .03, .93), (x, B + .03, .2 + k * .06), (1.5 + (k - 1) * .06, B + .03, .2 + k * .06), (1.5 + (k - 1) * .06, Yc + .15, -.14)], .025, 'noir', 'cableArm', 2)
    # séparateur couché devant, sur berceaux ; la tête de puits le remplit par le haut, il se vide par le bout gauche
    sz_, sy = 1.25, B + .42
    for x in (-1.0, -.3): box(.12, sy - B, .45, x, B, sz_, 'graphite', .01, 'berceauSep')
    cyl(.3, 1.3, -1.3, sy, sz_, 'coque', 22, .02, 'separateur', 'x')
    for x in (-1.3, 0.): sphere(.3, x, sy, sz_, 'coque', 22, 8, 'fondSep', (.4, 1, 1))
    for x in (-1.1, -.2): cyl(.32, .07, x, sy, sz_, 'vert', 22, 0, 'bandeSep', 'x')
    cyl(.04, .2, -.4, sy + .28, sz_, 'acierC', 8, 0, 'eventSep'); cyl(.06, .04, -.4, sy + .48, sz_, 'graphite', 10, 0, 'capotEvent')
    conduite([(wx + .1, B + .85, Z), (-1.1, B + .85, Z), (-1.1, B + .85, sz_), (-1.1, sy + .25, sz_)], .07, 'graphite', 'versSep')
    conduite([(-1.42, sy, sz_), (-1.62, sy, sz_), (-1.62, YC, sz_ - .2), (-1.62, YC, -.1)], .08, 'acierC', 'sortieSep')
    arrivee(-1.93, -.1, -1.62, 'sortiePetrole', vanne=False)
    tube([(.1, sy, sz_), (.4, B + .2, sz_), (.81, B + .3, sz_)], .02, 'noir', 'cableSep', 2)
    coins(1.63, 1.63, B + .006, .6, .5, .12, .16); dalles(3.5, 3.5, B)

# ================================================================ fabricateur (7 × 5) : aile d'entrée, salle blanche vitrée, aile de sortie
def n_fabricateur_v1():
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

# ================================================================ fabricateur (7 × 5), détaillé le 20/12 d'après les volumes validés :
# la chaîne de cartes électroniques derrière la baie (magasin, robots de placement, four de refusion, presse d'enrobage)
def n_fabricateur():
    B = socleC(6.86, 4.86)
    # ---- A. aile d'entrée : trois trappes à gauche, toit-terrasse à rambarde, petite centrale de climatisation
    lx, lw, ld, lh = -2.35, 1.3, 4.84, 1.0
    corps(lw, lh, ld, lx, B, 0, 'bleuV', yb=.3); Yl = B + lh
    box(lw - .1, .05, ld - .1, lx, Yl - .02, 0, 'graphite', .02, 'toitEntree')
    garde_corps([(lx - .55, -2.25), (lx - .55, 2.25), (lx + .55, 2.25)], Yl + .03, .35, 'graphite')
    box(.5, .3, .4, lx + .05, Yl + .03, -1.2, 'coqueF', .03, 'climEntree'); box(.52, .05, .42, lx + .05, Yl + .25, -1.2, 'bleuV', .01, 'bandeClim')
    ouies(lx + .05, Yl + .17, -1.2 + .21, 3, 'x', .38)
    # ---- B. salle blanche : coque haute, baie ouverte sur la chaîne, fond lumineux
    cx, cw, cd, ch = .05, 2.9, 3.5, 2.0
    corps(cw, ch, cd, cx, B, -.2, 'bleuV', yb=.25); Yc = B + ch; Zf = -.2 + cd / 2
    box(cw - .1, .06, cd - .1, cx, Yc - .02, -.2, 'graphite', .02, 'toitSalle')
    _percer(cx, Zf, 0, B + .78, B + 1.72, cw - .1, ep=1.7, noms=('coqueC', 'bandeC', 'jupeC'))   # sous le bandeau
    box(cw - .14, .94, .04, cx, B + .78, Zf - .83, 'lumBleu', 0, 'fondSalle')                 # mur du fond, éclairé
    box(cw - .14, .03, .8, cx, B + .76, Zf - .43, 'coqueF', 0, 'solSalle')                       # plancher technique
    box(cw - .1, .1, .14, cx, B + .7, Zf - .02, 'graphite', .01, 'cadreBaie'); box(cw - .1, .1, .14, cx, B + 1.68, Zf - .02, 'graphite', .01, 'cadreBaie')
    for k in range(5): box(.05, .9, .06, cx - 1.1 + k * .55, B + .8, Zf - .02, 'graphite', 0, 'meneau')
    for sx in (-1, 1): box(.16, ch + .1, .16, cx + sx * (cw / 2 + .02), B, Zf + .02, 'graphite', .02, 'pilier')
    voyant(cx + cw / 2 - .12, Yc + .05, Zf - .12)
    # ---- C. la chaîne : convoyeur sur pieds, magasin, robots et bobines, four de refusion, presse
    zl, yl = Zf - .2, B + .79; yt = yl + .2
    box(cw - .1, .11, .2, cx, yl + .08, zl, 'graphite', .01, 'convoyeur')
    box(cw - .1, .02, .14, cx, yt - .02, zl, 'caout', 0, 'bandeConv')
    for sz in (-1, 1): box(cw - .1, .03, .02, cx, yt - .01, zl + sz * .11, 'acierC', 0, 'rebordConv')
    for k in range(6): box(.04, .08, .16, cx - 1.25 + k * .5, yl, zl, 'graphite', 0, 'piedConv')
    box(.3, .55, .3, cx - 1.52, yl, zl, 'bleuV', .02, 'magasinCartes'); box(.015, .05, .2, cx - 1.3725, yt, zl, 'noir', 0, 'sortieMagasin')   # les cartes sortent côté chaîne
    for k in range(3):
        x = cx - .7 + k * .42                                     # le bras tourne par la gauche (sens négatif) sans toucher le four
        box(.08, .17, .06, x, yl, zl - .36, 'graphite', 0, 'supportBobine'); cyl(.02, .14, x, yt + .05, zl - .43, 'acierC', 8, 0, 'axeBobine', 'z')
        cyl(.12, .1, x, yt + .05, zl - .41, 'coqueF', 16, .005, 'bobine', 'z'); cyl(.125, .012, x, yt + .05, zl - .315, 'bleuV', 16, 0, 'joueBobine', 'z')
        cyl(.07, .04, x, yl, zl - .16, 'graphite', 12, .005, 'semelleBras')
        box(.08, .56, .08, x, yl + .04, zl - .16, 'coque', .01, 'colonneBras'); box(.09, .03, .09, x, yl + .44, zl - .16, 'bleuV', 0, 'bagueBras')
        r = vide('Robot%d' % k, x, yl + .56, zl - .16)
        enfant(poutre((x, yl + .56, zl - .16), (x, yl + .56, zl), .06, .06, 'coque', 'brasPlacement'), r)
        enfant(cyl(.035, .07, x, yl + .5, zl, 'graphite', 10, 0, 'teteBras'), r)
        enfant(box(.03, .06, .03, x, yl + .44, zl, 'bleuV', 0, 'buse'), r)
    fxr = cx + .55
    box(.5, .45, .08, fxr, yl, zl - .16, 'graphite', .01, 'dosFour'); box(.48, .14, .3, fxr, yt + .1, zl - .03, 'graphite', .01, 'fourRefusion')
    box(.4, .03, .02, fxr, yt + .15, zl + .13, 'braise', 0, 'lueurFour')
    for k in range(3): box(.1, .02, .3, fxr - .15 + k * .15, yt + .25, zl - .03, 'acierC', 0, 'ailetteFour')
    pxr = cx + 1.1
    box(.3, .68, .08, pxr, yl, zl - .16, 'coque', .01, 'dosPresse'); box(.3, .1, .3, pxr, yl + .6, zl - .04, 'coque', .01, 'traversePresse')
    box(.2, .1, .14, pxr, yl + .7, zl - .1, 'graphite', .01, 'verinPresse')
    p = vide('Presse', pxr, yl + .6, zl)
    enfant(box(.18, .1, .18, pxr, yt + .16, zl, 'acierC', .01, 'coulisseau'), p)
    enfant(cyl(.03, yl + .68 - (yt + .26), pxr, yt + .26, zl, 'acierC', 8, 0, 'tigePresse'), p)
    c = vide('Cartes', cx - 1.25, yt, zl)
    for k in range(5):
        x = cx - 1.25 + k * .5
        enfant(box(.22, .02, .16, x, yt + .005, zl, 'vert', 0, 'carte'), c)
        enfant(box(.06, .015, .06, x, yt + .025, zl, 'noir', 0, 'puce'), c)
    # ---- D. toit : centrale de traitement d'air et sa gaine, chemin de câbles en échelle sur plots, grilles
    box(.9, .45, .6, cx - .6, Yc, -.6, 'coqueF', .04, 'cta'); box(.92, .06, .62, cx - .6, Yc + .35, -.6, 'bleuV', .01, 'bandeCta')
    ouies(cx - .6, Yc + .12, -.6 + .31, 3, 'x', .6)
    conduite([(cx - .6, Yc + .25, -.3), (cx - .6, Yc + .25, .3), (cx - .6, Yc, .3)], .1, 'coqueF', 'gaineCta')
    for (a, b) in (((cx - 1.2, -1.4), (cx + 1.2, -1.4)), ((cx + 1.2, -1.4), (cx + 1.2, .5))):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); ux_, uz_ = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        for s_ in (-1, 1): poutre((a[0] - uz_ * s_ * .08, Yc + .09, a[1] + ux_ * s_ * .08), (b[0] - uz_ * s_ * .08, Yc + .09, b[1] + ux_ * s_ * .08), .02, .05, 'graphite', 'longeronCC')
        for i in range(1 if a[1] == -1.4 and b[1] == .5 else 0, int(L / .25) + 1):   # le coin n'a qu'un plot
            f = i / int(L / .25); X, Z = a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f
            poutre((X - uz_ * .08, Yc + .075, Z + ux_ * .08), (X + uz_ * .08, Yc + .075, Z - ux_ * .08), .02, .015, 'graphite', 'barreauCC')
            if i % 3 == 0: box(.06, .055, .06, X, Yc + .01, Z, 'graphite', 0, 'plotCC')
    for x in (cx + .2, cx + .75): grille_toit(x, Yc + .04, .55, .45, .4, 4)
    # ---- E. aile de sortie : terrasse à rambarde, échelle vers le grand toit, porte et écran
    rx, rw, rd, rh = 2.35, 1.3, 2.4, 1.15
    corps(rw, rh, rd, rx, B, .1, 'bleuV', yb=.3); Yr = B + rh
    box(rw - .1, .05, rd - .1, rx, Yr - .02, .1, 'graphite', .02, 'toitSortie')
    garde_corps([(rx - .55, 1.25), (rx + .55, 1.25), (rx + .55, -1.05)], Yr + .03, .35, 'graphite')
    grille_toit(rx + .15, Yr + .03, .3, .5, .4, 4)
    echelle(cx + cw / 2 + .03, .6, Yr + .03, Yc + .3, 'x', False, 'graphite')
    porte(rx - .1, B, .1 + rd / 2 + .015); box(.3, .2, .03, rx + .38, B + .55, .1 + rd / 2 + .015, 'ecran', 0, 'ecranSortie')
    # ---- F. groupe froid : deux ventilateurs, eau glacée qui entre dans le mur par des colliers
    gx, gz = -.4, 2.05
    box(1.1, .55, .62, gx, B, gz, 'coque', .04, 'groupeFroid'); box(1.12, .06, .64, gx, B + .4, gz, 'bleuV', .01, 'bandeGF')
    ouies(gx, B + .2, gz + .32, 3, 'x', .7)
    for k, x in enumerate((gx - .27, gx + .27)): ventilo(x, B + .55, gz, .2, k, 'ventGF')
    for x in (gx - .3, gx + .3):
        conduite([(x, B + .3, gz - .3), (x, B + .3, Zf + .2), (x, B + .45, Zf + .2), (x, B + .45, Zf - .1)], .07, 'acierC', 'eauGlacee')
        cyl(.1, .04, x, B + .45, Zf + .005, 'graphite', 14, 0, 'collierMur', 'z')
    # ---- G. sol et trappes (les deux du bord rognées pour ne pas dépasser du socle)
    coins(3.13, 2.13, B + .006); dalles(6.16, 4.48, B)
    for z in (-2, 0, 2): bouche(-3.5, z, '-x', True, 3.5 - (-lx + lw / 2), ('a', 'bloc'), bord=(.43 if z < 0 else -.43) if z else None)
    bouche(3.5, 0, '+x', False, 3.5 - (rx + rw / 2), ('d', 'bloc'))

# ================================================================ fabricateur, volumes (20/12, méthode des modèles) : la chaîne de montage traverse le bâtiment
# Comme une vraie ligne de cartes électroniques : magasin de cartes nues (circuit, trappe du haut) -> robots de placement qui
# piquent les puces sur leurs bobines (semi-conducteurs, trappe du milieu) -> four de refusion -> presse d'enrobage (plastique,
# trappe du bas) -> test -> microcontrôleur à la trappe de droite. Salle blanche : air filtré (centrale de traitement d'air
# sur le toit, gaines), eau glacée du groupe froid, câbles sur leur chemin de câbles.
def n_fabricateur_bloc():
    B = socleC(6.86, 4.86)
    lx, lw, ld, lh = -2.35, 1.3, 4.7, 1.0                         # aile d'entrée, toit-terrasse
    box(lw, lh, ld, lx, B, 0, 'coque', .02, 'aileEntree'); Yl = B + lh
    garde_corps([(lx - .55, -2.2), (lx - .55, 2.2), (lx + .55, 2.2)], Yl, .35, 'graphite')
    cx, cw, cd, ch = .05, 2.9, 3.5, 2.0                           # salle blanche haute
    box(cw, ch, cd, cx, B, -.2, 'coque', .02, 'salle'); Yc = B + ch; Zf = -.2 + cd / 2
    _percer(cx, Zf, 0, B + .78, B + 1.85, cw - .1, ep=1.7, noms=('salle',))     # la baie ouverte sur la chaîne (vitrée plus tard)
    rx, rw, rd, rh = 2.35, 1.3, 2.4, 1.15                         # aile de sortie, terrasse et échelle vers le grand toit
    box(rw, rh, rd, rx, B, .1, 'coque', .02, 'aileSortie'); Yr = B + rh
    garde_corps([(rx - .55, 1.25), (rx + .55, 1.25), (rx + .55, -1.05)], Yr, .35, 'graphite')
    echelle(cx + cw / 2 + .03, .6, Yr, Yc + .3, 'x', False, 'graphite')
    # la chaîne derrière la baie (z = Zf - .25) : les cartes passent sous le four et la presse, les robots se tiennent derrière
    zl, yl = Zf - .2, B + .8; yt = yl + .2                      # yt : dessus du convoyeur
    box(cw - .1, .2, .2, cx, yl, zl, 'graphite', 0, 'convoyeur')
    box(cw - .1, .03, .75, cx, yl - .03, zl - .2, 'coqueF', 0, 'solSalle')       # plancher technique à hauteur de la baie
    box(.3, .55, .3, cx - 1.52, yl, zl, 'bleuV', 0, 'magasinCartes')          # dans le mur : les cartes nues viennent de l'aile d'entrée
    for k in range(3):
        x = cx - .65 + k * .45
        box(.08, .17, .1, x, yl, zl - .36, 'graphite', 0, 'supportBobine'); cyl(.12, .12, x, yt + .05, zl - .42, 'coqueF', 12, 0, 'bobine', 'z')   # bobine de puces, derrière le robot
        box(.08, .6, .08, x, yl, zl - .16, 'coque', 0, 'colonneBras')
        r = vide('Robot%d' % k, x, yl + .56, zl - .16)               # tourne autour de la colonne : bobine -> carte
        enfant(poutre((x, yl + .56, zl - .16), (x, yl + .56, zl), .06, .06, 'coque', 'brasPlacement'), r)
        enfant(box(.04, .08, .04, x, yl + .45, zl, 'bleuV', 0, 'buse'), r)
    fxr = cx + .55                                                # four de refusion : tunnel au-dessus des cartes
    box(.5, .45, .08, fxr, yl, zl - .16, 'graphite', 0, 'dosFour'); box(.48, .14, .3, fxr, yt + .1, zl - .03, 'graphite', 0, 'fourRefusion')
    box(.4, .03, .02, fxr, yt + .15, zl + .13, 'braise', 0, 'lueurFour')
    pxr = cx + 1.1                                                # presse d'enrobage : portique, coulisseau qui descend sur la carte
    box(.3, .68, .08, pxr, yl, zl - .16, 'coque', 0, 'dosPresse'); box(.3, .1, .3, pxr, yl + .6, zl - .04, 'coque', 0, 'traversePresse')
    p = vide('Presse', pxr, yl + .6, zl)
    enfant(box(.18, .1, .18, pxr, yt + .16, zl, 'acierC', 0, 'coulisseau'), p)
    enfant(cyl(.03, yl + .68 - (yt + .26), pxr, yt + .26, zl, 'acierC', 8, 0, 'tigePresse'), p)   # toujours engagée dans la traverse
    c = vide('Cartes', cx - 1.25, yt, zl)                         # cartes au pas de 0,5 : le jeu les fait glisser d'un pas en boucle
    for k in range(5): enfant(box(.22, .02, .16, cx - 1.25 + k * .5, yt + .005, zl, 'vert', 0, 'carte'), c)
    # toit : centrale de traitement d'air, gaine qui plonge dans la salle, chemin de câbles jusqu'à l'aile de sortie
    box(.9, .45, .6, cx - .6, Yc, -.6, 'coqueF', .02, 'cta')
    conduite([(cx - .6, Yc + .25, -.3), (cx - .6, Yc + .25, .3), (cx - .6, Yc, .3)], .1, 'coqueF', 'gaineCta')
    poutre((cx - 1.2, Yc + .02, -1.4), (cx + 1.3, Yc + .02, -1.4), .18, .04, 'graphite', 'cheminCables')
    poutre((cx + 1.2, Yc + .02, -1.31), (cx + 1.2, Yc + .02, .5), .18, .04, 'graphite', 'cheminCables')
    # groupe froid devant, eau glacée jusqu'au mur de la salle
    gx, gz = -.4, 2.05
    box(1.1, .55, .62, gx, B, gz, 'coque', .02, 'groupeFroid')
    for k, x in enumerate((gx - .27, gx + .27)): ventilo(x, B + .55, gz, .2, k, 'ventGF')
    for x in (gx - .3, gx + .3): conduite([(x, B + .3, gz - .3), (x, B + .3, Zf + .1), (x, B + .4, Zf + .1), (x, B + .4, Zf)], .07, 'acierC', 'eauGlacee')
    dalles(6.16, 4.48, B)
    for z in (-2, 0, 2): bouche(-3.5, z, '-x', True, 3.5 - (-lx + lw / 2), ('a', 'bloc'))
    bouche(3.5, 0, '+x', False, 3.5 - (rx + rw / 2), ('d', 'bloc'))

# ================================================================ enrichisseur (5 × 5) : bloc blindé ouvert sur la cascade de centrifugeuses
def n_enrichisseur_v1():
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

# ================================================================ enrichisseur (5 × 5), détaillé le 20/12 d'après les volumes validés
def n_enrichisseur():
    B = socleC(4.86, 4.86)
    W, H, D = 3.3, 1.35, 3.3; Y = B + H
    # ---- A. bloc blindé : coque jaune, montants d'angle et feux, panneaux
    corps(W, H, D, 0, B, 0, 'jaune', yb=.32)
    px0, px1, pz = -.9, .9, 1.35
    _percer(0, 0, 0, Y - 1.1, Y + .3, px1 - px0, ep=2 * pz, noms=('coqueC', 'jupeC'))
    _percer(0, 0, 0, Y - 1.1, Y + .3, px1 - px0 + .04, ep=2 * pz + .04, noms=('bandeC',))   # le bandeau en retrait : pas de faces confondues dans la fosse
    Yf = Y - 1.1
    box(px1 - px0 - .02, .03, 2 * pz - .02, 0, Yf, 0, 'graphite', 0, 'fondFosse')
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(.3, H + .06, .3, sx * W / 2, B, sz * D / 2, 'graphite', .05, 'angleBlinde')
            sphere(.06, sx * W / 2, Y + .1, sz * D / 2, 'lumBleu', 10, 6, 'feuAngle')
    for x in (-1.0, 0, 1.0): box(.5, .5, .02, x, B + .55, -D / 2 - .01, 'coqueF', .01, 'panneauDos')
    for sz in (-1, 1): box(px1 - px0 + .14, .05, .05, 0, Y - .03, sz * (pz + .035), 'graphite', 0, 'bordFosse')
    for sx in (-1, 1): box(.05, .05, 2 * pz + .02, sx * (px1 + .035), Y - .03, 0, 'graphite', 0, 'bordFosse')
    # ---- B. la cascade : douze centrifugeuses cerclées, têtes de rotor qui tournent, piquages vers les collecteurs
    for k, x in enumerate((-.5, 0, .5)):
        for j, z in enumerate((-.95, -.32, .32, .95)):
            cyl(.15, .06, x, Yf + .03, z, 'graphite', 16, .005, 'pieCentri')
            cyl(.13, .76, x, Yf + .09, z, 'coque', 18, .01, 'centrifugeuse')
            for y in (Yf + .3, Yf + .6): cyl(.135, .04, x, y, z, 'jaune', 18, 0, 'cercleCentri')
            sphere(.02, x - .1, Yf + .45, z + .09, 'lumVerte', 6, 4, 'voyantCentri')
            t = vide('Toupie%d' % (k * 4 + j), x, Yf + .85, z)
            enfant(cyl(.08, .04, x, Yf + .85, z, 'graphite', 12, 0, 'teteRotor'), t)
            enfant(box(.12, .02, .02, x, Yf + .89, z, 'jaune', 0, 'repereRotor'), t)
            cyl(.02, .15, x + .1, Yf + .85, z, 'acierC', 6, 0, 'piquage')
    for z in (-.95, -.32, .32, .95):
        tube([(px0 - .01, Yf + 1.0, z), (px1 + .01, Yf + 1.0, z)], .035, 'acierC', 'collecteur')
        for sx in (-1, 1): cyl(.06, .03, sx * (px1 - .015) - .015, Yf + 1.0, z, 'graphite', 12, 0, 'collierCollect', 'x')
    # aspiration de la fosse vers le caisson filtrant et la cheminée (aile gauche, derrière)
    vx, vz = -1.25, -1.25
    box(.55, .5, .4, vx, Y, vz, 'coqueF', .04, 'caissonFiltre'); ouies(vx, Y + .18, vz + .21, 3, 'x', .45)
    cyl(.16, 1.5, vx, Y + .5, vz, 'coque', 18, .01, 'cheminee'); cyl(.17, .08, vx, Y + 1.5, vz, 'jaune', 18, 0, 'bagueCh'); cyl(.17, .08, vx, Y + 1.1, vz, 'graphite', 18, 0, 'bagueCh')
    grilleCh(vx, Y + 2.0, vz, .16, 12)
    conduite([(vx + .27, Y + .3, vz), (-.75, Y + .3, vz), (-.75, Yf + .5, vz)], .06, 'acierC', 'aspiration')
    # ---- C. aile gauche : cylindres de gaz couchés sur berceaux, alimentation de la cascade
    for z in (1.15, 1.75):
        for dz in (-.18, .18): box(.38, .12, .08, -2.05, B, z + dz, 'graphite', .01, 'berceau')
        cyl(.17, .5, -2.05, B + .25, z - .25, 'jaune', 18, .02, 'cylindreGaz', 'z')
        cyl(.03, .06, -2.05, B + .42, z + .1, 'acierC', 8, 0, 'robinetGaz')
    conduite([(-2.05, B + .48, 1.25), (-2.05, B + .7, 1.25), (-W / 2 - .15, B + .7, 1.25)], .04, 'acierC', 'alimentation')
    conduite([(-2.05, B + .48, 1.85), (-2.05, B + .7, 1.85), (-2.05, B + .7, 1.25)], .04, 'acierC', 'alimentation')
    cyl(.07, .04, -1.95, B + .7, 1.25, 'graphite', 12, 0, 'vanneGaz', 'x')
    # ---- D. eau : bride au bord gauche, groupe froid à ventilateur, eau glacée dans le bloc
    wz, wx = -1.25, -2.05
    box(.7, .55, .7, wx, B, wz, 'coque', .04, 'groupeFroid'); box(.72, .06, .72, wx, B + .42, wz, 'jaune', .01, 'bandeGF')
    ouies(wx, B + .2, wz + .36, 3, 'x', .5)
    ventilo(wx, B + .55, wz, .2, 0, 'ventRef')
    arrivee(-2.43, wz + .5, wx, 'arriveeEau', vanne=False); conduite([(wx, YC, wz + .5), (wx, YC, wz + .34)], .09, 'acierC', 'eauRef')
    conduite([(wx + .33, B + .3, wz), (-W / 2 - .15, B + .3, wz)], .06, 'acierC', 'eauGlacee')
    # ---- E. presse à pastilles devant à droite : poudre venue du bloc, pastilles renvoyées par la goulotte
    qx, qz = .85, D / 2 + .38
    box(.55, .75, .5, qx, B, qz, 'vertJ', .04, 'presse'); box(.4, .35, .02, qx, B + .25, qz + .26, 'lueurV', 0, 'hublotPresse')
    for sx in (-1, 1): box(.06, .8, .06, qx + sx * .26, B, qz + .23, 'graphite', 0, 'montantPresse')
    box(.6, .06, .55, qx, B + .75, qz, 'graphite', .01, 'capotPresse')
    pr = vide('Piston', qx, B + .75, qz)
    enfant(cyl(.05, .4, qx, B + .75, qz, 'acierC', 10, 0, 'tigePiston'), pr)
    box(.3, .12, .16, qx, B + 1.05, qz, 'graphite', .01, 'verin')
    for sx in (-1, 1): box(.04, .26, .04, qx + sx * .13, B + .81, qz + .1, 'graphite', 0, 'jambeVerin')
    conduite([(qx - .17, B + 1.3, D / 2 + .1), (qx - .17, B + 1.3, qz - .12), (qx - .17, B + .81, qz - .12)], .04, 'acierC', 'poudre')
    box(.2, .14, .2, qx + .17, B + .4, D / 2 + .07, 'graphite', .01, 'goulotte')
    # pupitre et porte devant à gauche
    box(.3, .55, .22, -.5, B, D / 2 + .13, 'coqueF', .03, 'pupitre'); box(.2, .14, .02, -.5, B + .4, D / 2 + .25, 'ecran', 0, 'ecranP')
    porte(-1.05, B, D / 2 + .015)
    # ---- F. plateforme sur l'aile droite, échelle sur le flanc droit
    garde_corps([(.95, -1.45), (1.45, -1.45), (1.45, 1.45), (.95, 1.45)], Y, .3, 'graphite', .013)
    grille_toit(1.25, Y, .3, .4, .5, 4)
    echelle(W / 2 + .05, -1.05, B, Y + .3, 'x', False, 'graphite')
    # ---- G. sol et trappes
    coins(2.13, 2.13, B + .006, .8, .7); dalles(4.48, 4.48, B)
    bouche(-2.5, 0, '-x', True, 2.5 - W / 2, ('a', 'bloc')); bouche(2.5, 0, '+x', False, 2.5 - W / 2, ('b', 'bloc'))

# ================================================================ enrichisseur, volumes (20/12, méthode des modèles) : de gauche à droite
# Comme une vraie usine d'enrichissement : l'uranium (trappe de gauche) est converti en gaz dans l'aile gauche et stocké dans
# des cylindres couchés sur berceaux ; la cascade de centrifugeuses, dans la fosse, sépare le gaz (trois collecteurs par rangée :
# alimentation venue de l'aile gauche, produit vers l'aile droite) ; l'eau (bride bleue à gauche) refroidit les centrifugeuses par le
# groupe froid ; la poudre enrichie descend à la presse à pastilles devant, les pastilles repartent dans l'aile droite où l'on monte
# les crayons : combustible à la trappe de droite. Air de la fosse filtré et rejeté par la cheminée.
def n_enrichisseur_bloc():
    B = socleC(4.86, 4.86)
    W, H, D = 3.3, 1.35, 3.3; Y = B + H
    box(W, H, D, 0, B, 0, 'coque', .02, 'bloc')
    px0, px1, pz = -.9, .9, 1.35                                  # la fosse ouverte entre les deux ailes couvertes
    _percer(0, 0, 0, Y - 1.1, Y + .3, px1 - px0, ep=2 * pz, noms=('bloc',))
    Yf = Y - 1.1
    for k, x in enumerate((-.5, 0, .5)):
        for j, z in enumerate((-.95, -.32, .32, .95)):
            cyl(.13, .85, x, Yf, z, 'coque', 16, .01, 'centrifugeuse')
            t = vide('Toupie%d' % (k * 4 + j), x, Yf + .85, z)     # tête du rotor : tourne vite
            enfant(cyl(.08, .04, x, Yf + .85, z, 'graphite', 10, 0, 'teteRotor'), t)
            enfant(box(.12, .02, .02, x, Yf + .89, z, 'jaune', 0, 'repereRotor'), t)
            cyl(.02, .15, x + .1, Yf + .85, z, 'acierC', 6, 0, 'piquage')         # de la tête au collecteur
    for z in (-.95, -.32, .32, .95):                              # collecteur de chaque rangée : de l'aile gauche à l'aile droite
        tube([(px0 - .01, Yf + 1.0, z), (px1 + .01, Yf + 1.0, z)], .035, 'acierC', 'collecteur')
    # aile gauche : conversion en gaz ; cylindres couchés sur berceaux dehors, devant à gauche
    for k, z in enumerate((1.15, 1.75)):
        for dz in (-.2, .2): box(.36, .12, .08, -2.05, B, z + dz, 'graphite', 0, 'berceau')
        cyl(.17, .5, -2.05, B + .25, z - .25, 'jaune', 16, .02, 'cylindreGaz', 'z')
    conduite([(-2.05, B + .42, 1.15), (-2.05, B + .7, 1.15), (-W / 2, B + .7, 1.15)], .04, 'acierC', 'alimentation')
    # cheminée sur l'aile gauche, derrière
    box(.55, .5, .4, -1.25, Y, -1.25, 'coqueF', .02, 'caissonFiltre')
    cyl(.16, 1.6, -1.25, Y + .5, -1.25, 'coque', 16, .01, 'cheminee')
    # eau : bride au bord gauche, groupe froid derrière à gauche, eau glacée vers la fosse
    wz, wx = -1.25, -2.05
    box(.7, .55, .7, wx, B, wz, 'coque', .02, 'groupeFroid'); ventilo(wx, B + .55, wz, .2, 0, 'ventRef')
    arrivee(-2.43, wz + .5, wx, 'arriveeEau', vanne=False)
    conduite([(wx + .35, B + .3, wz), (-W / 2, B + .3, wz)], .06, 'acierC', 'eauGlacee')
    # presse à pastilles devant à droite : la poudre descend du bloc, les pastilles y retournent par une goulotte
    qx, qz = .9, D / 2 + .38
    box(.55, .75, .5, qx, B, qz, 'vertJ', .02, 'presse'); box(.4, .35, .02, qx, B + .25, qz + .26, 'lueurV', 0, 'hublotPresse')
    pr = vide('Piston', qx, B + .75, qz)
    enfant(cyl(.05, .4, qx, B + .75, qz, 'acierC', 10, 0, 'tigePiston'), pr)   # toujours engagée dans le vérin
    box(.3, .12, .16, qx, B + 1.05, qz, 'graphite', 0, 'verin')
    conduite([(qx - .15, B + 1.3, D / 2), (qx - .15, B + 1.3, qz - .1), (qx - .15, B + .75, qz - .1)], .04, 'acierC', 'poudre')
    box(.2, .14, .2, qx + .15, B + .4, D / 2 + .07, 'graphite', 0, 'goulotte')
    # plateforme sur l'aile droite, échelle devant ; pupitre et porte devant à gauche
    garde_corps([(.95, -1.5), (1.55, -1.5), (1.55, 1.5)], Y, .3, 'graphite')
    echelle(1.35, D / 2 + .03, B, Y, 'z', False, 'graphite')
    box(.3, .55, .22, -.2, B, D / 2 + .13, 'coqueF', .02, 'pupitre')
    dalles(4.48, 4.48, B)
    bouche(-2.5, 0, '-x', True, 2.5 - W / 2, ('a', 'bloc')); bouche(2.5, 0, '+x', False, 2.5 - W / 2, ('b', 'bloc'))

# ================================================================ centrale à fusion (8 × 8) : tokamak en anneau, salle des turbines, aéroréfrigérants
def n_fusion_v1():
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

# ================================================================ centrale à fusion détaillée (méthode des modèles, 20/12)
def _port(tx, tz, a, Yp, R0, R1, hublot, lu):
    """port radial de la chambre : conduit de R0 à R1, bride au bout ; hublot sur le plasma ou bride pleine"""
    ry = -a - math.pi / 2; c, s = math.cos(a), math.sin(a)
    P = lambda r: (tx + r * c, tz + r * s)
    w, h = (.55, .42) if hublot else (.34, .3)
    X, Z = P((R0 + R1) / 2); box(w, h, R1 - R0, X, Yp - h / 2, Z, 'coqueF', .015, 'conduitPort', ry=ry)
    X, Z = P(R1 + .03); box(w + .2, h + .18, .06, X, Yp - h / 2 - .09, Z, 'graphite', .01, 'bridePort', ry=ry)
    for k in range(4):                                             # boulons aux coins de la bride
        u = (-1 if k % 2 else 1) * (w / 2 + .05); v = Yp + (-1 if k < 2 else 1) * (h / 2 + .04)
        X, Z = P(R1 + .07); sphere(.022, X - s * u, v, Z + c * u, 'acierC', 6, 4, 'boulonPort')
    if hublot:
        X, Z = P(R1 + .075); box(w, h - .02, .03, X, Yp - h / 2 + .01, Z, 'noir', 0, 'vitrePort', ry=ry)
        X, Z = P(R1 + .085); enfant(box(w - .06, h - .08, .02, X, Yp - h / 2 + .04, Z, 'plasma', 0, 'lueurPort', ry=ry), lu)
    else:
        X, Z = P(R1 + (.05 if max(c, s) > .7 else .11)); cyl(.07, .06, X, Yp, Z, 'violet', 12, .005, 'bossePort', 'x' if abs(c) > .7 else 'z')

def n_fusion():
    B = socleC(7.86, 7.86)
    # ---- A. tokamak : socle du cryostat, chambre torique sur huit pieds, seize bobines toroïdales posées sur le socle,
    #      solénoïde central, bobine poloïdale qui repose sur les bobines, ports (deux hublots, quatre brides pleines)
    tx, tz, Rt, rt, ey = -1.4, -1.0, 1.45, .72, 1.2
    cyl(2.3, .33, tx, B, tz, 'graphite', 48, .02, 'socleTok')
    cyl(2.24, .02, tx, B + .33, tz, 'coqueF', 48, 0, 'plancherTok'); Yb = B + .35
    for k in range(12):                                            # bandes lumineuses au pied du socle
        a = k / 12 * 2 * math.pi + .26
        box(.3, .05, .02, tx + 2.31 * math.cos(a), B + .14, tz + 2.31 * math.sin(a), 'lumBleu', 0, 'lumSocle', ry=-a - math.pi / 2)
    rc = rt * 1.08                                                 # rayon des bobines autour du tube
    Yc = Yb + rc * ey + .07
    t = tore(Rt, rt, tx, Yc, tz, 'coque', 56, 18, 'chambre'); t.scale = (1, 1, ey)
    for k in range(8):                                             # pieds de la chambre, entre les bobines
        a = k / 8 * 2 * math.pi
        cyl(.1, Yc - rt * ey - Yb + .05, tx + Rt * math.cos(a), Yb, tz + Rt * math.sin(a), 'graphite', 12, .01, 'piedChambre')
    INJ = 5.42
    for k in range(16):
        a = (k + .5) / 16 * 2 * math.pi
        o = tore(rc, .06, tx + Rt * math.cos(a), Yc, tz + Rt * math.sin(a), 'violet', 28, 6, 'bobineTor')
        o.scale = (1, ey, 1); o.rotation_euler = (math.pi / 2, 0, -a)
        box(.16, .06, .16, tx + Rt * math.cos(a), Yb, tz + Rt * math.sin(a), 'graphite', 0, 'piedBobine', ry=-a)
    cyl(.45, Yc + rt * ey + .2 - Yb, tx, Yb, tz, 'graphite', 28, .02, 'solenoide')
    for y in (Yc - .3, Yc + .3): cyl(.46, .06, tx, y, tz, 'violet', 28, 0, 'bagueSol')
    cyl(.5, .06, tx, Yc + rt * ey + .2, tz, 'coqueF', 28, .01, 'chapeauSol')
    tore(1.75, .05, tx, Yc + rc * ey * math.sqrt(1 - (.3 / rc) ** 2) + .1, tz, 'graphite', 64, 6, 'bobinePol')        # posée sur le haut des bobines
    lu = vide('Lueur', tx, Yc, tz)                                 # ne luit qu'en marche
    for a in (0.0, math.pi * .75): _port(tx, tz, a, Yc - .02, 1.95, 2.4, True, lu)
    for a in (math.pi * .5, math.pi, math.pi * 1.5, math.pi * .25): _port(tx, tz, a, Yc - .3, 1.9, 2.3, False, lu)
    # garde-corps du plancher, ouvert devant l'escalier
    gc = [(tx + 2.16 * math.cos(math.pi / 2 + .2 + i / 24 * (2 * math.pi - .4)), tz + 2.16 * math.sin(math.pi / 2 + .2 + i / 24 * (2 * math.pi - .4))) for i in range(25)]
    garde_corps(gc, Yb, .3, 'graphite', .012)
    for k in range(4): box(.7, .35 * (k + 1) / 4, .22, tx, B, tz + 2.42 + .66 - k * .22, 'graphite', .01, 'marche')
    for s in (-1, 1): poutre((tx + s * .37, B + .45, tz + 3.19), (tx + s * .37, Yb + .3, tz + 2.33), .03, .03, 'graphite', 'rampe')
    # injecteur de neutres (derrière) : chauffe le plasma, entre en tangente dans la chambre
    yi = Yc - .25
    box(.95, .5, .4, .775, yi, -2.6, 'coqueF', .03, 'injecteur'); box(.97, .06, .42, .775, yi + .32, -2.6, 'violet', 0, 'bandeInj')
    cyl(.14, .4, -.08, Yc, -2.6, 'graphite', 14, .01, 'buseInj', 'x')
    cyl(.19, .05, .2, Yc, -2.6, 'graphite', 16, .005, 'brideInj', 'x')
    for x in (.5, 1.05): box(.12, yi - B, .34, x, B, -2.6, 'graphite', .005, 'pieInj')
    cyl(.16, .3, .85, yi + .5, -2.6, 'graphite', 14, .01, 'pompeVide')                     # pompe à vide sur le dos
    for k in range(3): cyl(.17, .03, .85, yi + .56 + k * .08, -2.6, 'acierC', 14, 0, 'ailettePV')
    tube([(1.0, yi + .25, -2.39), (1.0, B + .05, -2.0), (1.0, B + .05, .4), (1.0, B + .5, .4), (1.0, B + .5, .62)], .025, 'noir', 'cableInj', 2)
    # ---- B. cryogénie (gauche) : hélium liquide pour les aimants supraconducteurs, boîte froide, ligne vers le cryostat
    for k, (z, f) in enumerate(((1.75, '-z'), (2.65, 'z'))):
        x = -3.35
        cyl(.34, 1.7, x, B, z, 'coque', 24, .02, 'cuveCryo'); sphere(.34, x, B + 1.7, z, 'coque', 24, 8, 'domeCryo', (1, .4, 1))
        for y in (B + .5, B + 1.35): cyl(.345, .06, x, y, z, 'violet', 24, 0, 'bandeCryo')
        echelle(x, z + (.36 if f == 'z' else -.36), B, B + 1.85, f, cage=True, m='graphite')
        conduite([(x + .33, B + 1.2, z), (-2.75, B + 1.2, z)], .045, 'acierC', 'heliumCuve')
    box(.6, 1.1, .6, -2.45, B, 2.2, 'coqueF', .03, 'boiteFroide'); box(.62, .06, .62, -2.45, B + .85, 2.2, 'violet', 0, 'bandeBF')
    ouies(-2.45, B + .35, 2.51, 2, 'x', .4); voyant(-2.2, B + 1.13, 2.45)
    conduite([(-2.45, B + .2, 1.9), (-2.45, B + .2, 1.0)], .06, 'acierC', 'heliumTok')
    # ---- C. eau : deux arrivées au bord avant, pompes, traitement (deutérium et appoint), générateur de vapeur
    for k, x in enumerate((-1.5, -.7)):
        arriveeZ(3.93, x, 3.08, 'arriveeEau%d' % k)
        box(.42, .3, .35, x, B, 2.95, 'coqueF', .03, 'pompe'); cyl(.11, .2, x + .2, B + .15, 2.95, 'graphite', 14, .01, 'moteurPompe', 'x')
    ty_ = B + .62
    box(1.4, .6, .5, -1.1, B, 2.45, 'coqueF', .03, 'traitement'); box(1.42, .06, .52, -1.1, B + .45, 2.45, 'violet', 0, 'bandeTr')
    for x in (-1.6, -.65): cyl(.12, .45, x, ty_ - .02, 2.45, 'coque', 14, .01, 'colonneTr')
    voyant(-.5, ty_ + .03, 2.62)
    tube([(-1.4, ty_ - .03, 2.3), (-1.4, Yc - .3, 2.3), (-1.4, Yc - .3, tz + 2.45)], .03, 'acierC', 'deuterium', 2)
    gx, gz = -.15, 1.55
    cyl(.32, 1.8, gx, B, gz, 'coque', 22, .02, 'generateurVapeur'); sphere(.32, gx, B + 1.8, gz, 'coque', 22, 8, 'domeGV', (1, .35, 1))
    for y in (B + .4, B + 1.3): cyl(.325, .06, gx, y, gz, 'violet', 22, 0, 'bandeGV')
    conduite([(-.4, B + .3, 2.45), (gx, B + .3, 2.45), (gx, B + .3, gz + .26)], .05, 'acierC', 'eauGV')
    for k, dy in enumerate((-.15, .15)):                           # boucle primaire : de la chambre au générateur et retour
        pe = (tx + 1.95 * math.cos(1.178), tz + 1.95 * math.sin(1.178))
        conduite([(gx - .1, Yc + dy, gz - .22), (pe[0], Yc + dy, pe[1])], .07, 'coque', 'primaire')
    conduite([(gx + .27, B + 1.2, gz), (.38, B + 1.2, gz)], .09, 'coque', 'vapeur')
    conduite([(gx + .27, B + .6, gz + .12), (.38, B + .6, gz + .12)], .06, 'coque', 'retourCond')
    # ---- D. salle des turbines (devant à droite) : vitres, porte, ouïes, toit, climatiseur
    hx, hz, hw, hd, hh = 1.6, 1.65, 2.4, 2.1, 1.55
    corps(hw, hh, hd, hx, B, hz, 'violet', yb=.3); Yh = B + hh
    box(hw - .1, .06, hd - .1, hx, Yh - .02, hz, 'graphite', .02, 'toitTurb')
    grille_toit(hx - .5, Yh + .04, hz, .6, .5, 4); box(.35, .25, .35, hx + .6, Yh + .04, hz - .4, 'coqueF', .03, 'climTurb')
    Zf = hz + hd / 2 + .015
    fenetres(hx + .35, 3, .33, B + .9, Zf); porte(hx - .6, B, Zf)
    ouies(hx - .1, B + .5, Zf, 3, 'x', .4); voyant(hx + hw / 2 - .12, Yh + .05, hz + hd / 2 - .12)
    # ---- E. aéroréfrigérants (fond à droite) : condensent la vapeur de la turbine, six ventilateurs, garde-corps, échelle
    ax, az, aw, ad, ah = 2.5, -2.25, 2.4, 2.2, 1.0
    corps(aw, ah, ad, ax, B, az, 'violet', yb=.25); Ya = B + ah
    box(aw - .1, .05, ad - .1, ax, Ya - .02, az, 'graphite', .02, 'toitAero')
    for i in range(3):
        for j in range(2): ventilo(ax - .8 + i * .8, Ya + .03, az - .5 + j * 1.0, .26, i * 2 + j, 'ventAero')
    garde_corps([(ax - aw / 2 + .1, az - ad / 2 + .1), (ax + aw / 2 - .1, az - ad / 2 + .1), (ax + aw / 2 - .1, az + ad / 2 - .1), (ax - aw / 2 + .5, az + ad / 2 - .1)], Ya + .03, .3, 'graphite', .013)
    echelle(ax - aw / 2 + .3, az + ad / 2 + .06, B, Ya + .3, 'z', cage=False, m='graphite')
    for k in range(2): conduite([(1.75 + k * .5, B + .5, hz - hd / 2 - .02), (1.75 + k * .5, B + .5, az + ad / 2 + .02)], .08, 'coque', 'condensat')
    # ---- F. transformateurs (à droite) : la salle des turbines y envoie le courant
    for k, z in enumerate((-.25, .55)):
        x = 3.35
        box(.6, .6, .6, x, B, z, 'coqueF', .03, 'transfo')
        for j in range(5): box(.03, .45, .62, x - .28 + j * .14, B + .08, z, 'graphite', 0, 'ailetteTr')
        for j in range(3):
            iz = z - .18 + j * .18
            cyl(.04, .35, x, B + .6, iz, 'rouge', 10, .005, 'isolateur')
            for q in range(3): cyl(.065, .02, x, B + .65 + q * .1, iz, 'rouge', 12, 0, 'jupeIso')
        yk = B + (1.25 if k == 0 else 1.1)
        tube([(hx + hw / 2 + .01, yk, hz - .7 + k * .3), (x, yk, hz - .7 + k * .3), (x, yk, z + .18), (x, B + .94, z + .18)], .025, 'noir', 'cableTr', 2)
    garde_corps([(3.0, -.7), (3.75, -.7), (3.75, 1.0)], B, .5, 'graphite', .013)
    coins(3.63, 3.63, B + .006); dalles(7.48, 7.48, B)

# ================================================================ centrale à fusion, ébauche (volumes simples, 20/12)
def n_fusion_bloc():
    B = socleC(7.86, 7.86)
    # A. tokamak : socle du cryostat, chambre torique, bobines toroïdales, solénoïde central, deux hublots sur le plasma
    tx, tz, Rt, rt = -1.4, -1.0, 1.45, .72
    cyl(2.3, .35, tx, B, tz, 'graphite', 48, .02, 'socleTok')
    Yb = B + .35; Yc = Yb + rt * 1.2 + .02
    t = tore(Rt, rt, tx, Yc, tz, 'coque', 48, 16, 'chambre'); t.scale = (1, 1, 1.2)
    cyl(.45, 2 * rt * 1.2 + .25, tx, Yb, tz, 'graphite', 24, .02, 'solenoide')
    HUB = (0.0, math.pi * .72)
    for k in range(16):
        a = k / 16 * 2 * math.pi
        if min(abs(((a - b + math.pi) % (2 * math.pi)) - math.pi) for b in HUB) < .36: continue
        o = tore(rt * 1.08, .06, tx + Rt * math.cos(a), Yc, tz + Rt * math.sin(a), 'violet', 24, 6, 'bobineTor')
        o.scale = (1, 1.2, 1); o.rotation_euler = (math.pi / 2, 0, -a)
    cyl(Rt + rt + .04, .7, tx, Yc - .35, tz, 'coqueF', 48, .01, 'ceinture')   # bande à l'équateur : porte les hublots
    lu = vide('Lueur', tx, Yc, tz)                                 # ne luit qu'en marche
    for a in HUB:
        X, Z = tx + (Rt + rt + .05) * math.cos(a), tz + (Rt + rt + .05) * math.sin(a)
        box(.95, .55, .08, X, Yc - .275, Z, 'noir', 0, 'hublot', ry=-a - math.pi / 2)
        enfant(box(.85, .45, .09, X, Yc - .225, Z, 'plasma', 0, 'lueurHublot', ry=-a - math.pi / 2), lu)
    for k in range(4): box(.7, .087 * (k + 1), .22, tx, B, tz + 2.3 + .66 - k * .22, 'graphite', .01, 'marche')
    # injecteur de neutres (derrière) : chauffe le plasma, entre en tangente dans la chambre
    box(1.0, .5, .5, .65, Yc - .25, -2.6, 'coqueF', .02, 'injecteur')
    cyl(.14, .35, .15, Yc, -2.6, 'graphite', 12, .01, 'buseInj', 'x')
    for x in (.35, .95): box(.12, Yc - .25 - B, .4, x, B, -2.6, 'graphite', 0, 'pieInj')
    # B. cryogénie (gauche) : hélium liquide pour les aimants supraconducteurs
    for k, z in enumerate((1.75, 2.65)):
        cyl(.34, 1.7, -3.35, B, z, 'coque', 22, .02, 'cuveCryo'); sphere(.34, -3.35, B + 1.7, z, 'coque', 22, 8, 'domeCryo', (1, .4, 1))
    box(.6, 1.1, .6, -2.45, B, 2.2, 'coqueF', .02, 'boiteFroide')
    conduite([(-2.45, B + .9, 1.9), (-2.45, B + .9, .45)], .06, 'acierC', 'heliumTor')
    # C. eau : deux arrivées au bord avant, pompes, traitement (deutérium et appoint), générateur de vapeur
    for k, x in enumerate((-1.5, -.7)):
        arriveeZ(3.93, x, 3.15, 'arriveeEau%d' % k)
        box(.42, .3, .35, x, B, 2.9, 'coqueF', .03, 'pompe')
    box(1.4, .6, .5, -1.1, B, 2.35, 'coqueF', .02, 'traitement')
    gx, gz = -.15, 1.55
    cyl(.32, 1.4, gx, B, gz, 'coque', 20, .02, 'generateurVapeur')
    conduite([(-.4, B + .3, 2.35), (gx - .2, B + .3, 2.35), (gx - .2, B + .3, gz + .2)], .06, 'acierC', 'eauGV')
    conduite([(gx - .25, B + 1.1, gz - .2), (-.55, B + 1.1, .25)], .08, 'coque', 'primaire')
    # D. salle des turbines (devant à droite)
    hx, hz, hw, hd, hh = 1.6, 1.65, 2.4, 2.1, 1.55
    box(hw, hh, hd, hx, B, hz, 'coque', .02, 'salleTurb'); Yh = B + hh
    conduite([(gx + .3, B + 1.2, gz), (hx - hw / 2 - .02, B + 1.2, gz)], .09, 'coque', 'vapeur')
    porte(hx - .6, B, hz + hd / 2 + .015)
    # E. aéroréfrigérants (fond à droite) : condensent la vapeur de la turbine, six ventilateurs
    ax, az, aw, ad, ah = 2.5, -2.25, 2.4, 2.2, 1.0
    box(aw, ah, ad, ax, B, az, 'coque', .02, 'aero'); Ya = B + ah
    for i in range(3):
        for j in range(2): ventilo(ax - .8 + i * .8, Ya, az - .5 + j * 1.0, .26, i * 2 + j, 'ventAero')
    for k in range(2): conduite([(1.7 + k * .5, B + .5, hz - hd / 2 - .02), (1.7 + k * .5, B + .5, az + ad / 2 + .02)], .08, 'coque', 'condensat')
    # F. transformateurs (à droite) : la salle des turbines y envoie le courant
    for k, z in enumerate((-.25, .55)):
        box(.6, .6, .6, 3.35, B, z, 'coqueF', .03, 'transfo')
        for j in range(3): cyl(.04, .35, 3.35, B + .6, z - .18 + j * .18, 'rouge', 10, .005, 'isolateur')
        tube([(hx + hw / 2 + .02, B + 1.1, hz - .7 + k * .3), (3.35, B + 1.1, hz - .7 + k * .3), (3.35, B + 1.1, z + .32)], .025, 'noir', 'cableTr', 2)
    dalles(7.48, 7.48, B)

# ================================================================ aciérie détaillée (méthode des modèles, 22/12) : four fixe, poche sur pont roulant, coulée continue
def n_acierie():
    B = socleC(5.86, 4.86)
    # ---- A. hall d'arrivée (gauche) : vitres, porte, toit, élévateur à godets fermé, goulotte ouverte vers le four
    lx, lw, ld, lh = -1.85, 1.3, 3.2, 1.05; Yl = B + lh; Zl = ld / 2 + .015
    corps(lw, lh, ld, lx, B, 0, 'orange', yb=.3)
    box(lw - .14, .06, ld - .14, lx, Yl - .02, 0, 'graphite', .02, 'toitArrivee')
    fenetres(lx - .32, 1, .4, B + .42, Zl); porte(lx + .2, B, Zl)
    grille_toit(lx - .1, Yl + .04, -.75, .6, .5, 4); box(.36, .2, .36, lx - .15, Yl + .04, 1.1, 'coqueF', .03, 'climArrivee'); voyant(lx - lw / 2 + .16, Yl + .05, ld / 2 - .16)
    ex, ez = -1.38, .5
    box(.4, 2.7, .6, ex, B + .3, ez, 'coqueF', .02, 'elevateur')
    for y in (1.35, 1.95, 2.8): box(.44, .06, .64, ex, B + y, ez, 'graphite', .005, 'cadreElev')
    box(.46, .06, .66, ex, B + 2.98, ez, 'graphite', .01, 'capotElev'); cyl(.11, .16, ex, B + 2.62, ez + .3, 'graphite', 14, .01, 'moteurElev', 'z')
    ga, gb = (-1.24, B + 2.84, ez), (-.76, B + 2.45, ez)
    poutre(ga, gb, .3, .05, 'orange', 'goulotte')
    for s in (-1, 1): poutre((ga[0], ga[1] + .06, ez + s * .15), (gb[0], gb[1] + .06, ez + s * .15), .03, .15, 'orange', 'joueGoulotte')
    for k in range(5):
        t = .14 + k * .17; roc(.05, ga[0] + t * (gb[0] - ga[0]), ga[1] + t * (gb[1] - ga[1]) + .06, ez + (-.07, .06, -.02, .08, -.06)[k], 'charbon' if k % 2 else 'acierC', seed=k + 3, sub=1, nom='chargeGoulotte')
    # ---- B. four fixe : coque cerclée, regard à volet, trou de coulée en briques, rigole ; toit avec trémie, lance et garde-corps
    fx, fz, fw, fd, fh = -.6, .1, 1.1, 2.0, 2.5; ox = fx + fw / 2; Yf = B + fh; Zf = fz + fd / 2
    box(fw, fh, fd, fx, B, fz, 'coque', .05, 'four'); box(fw + .08, .22, fd + .08, fx, B, fz, 'graphite', .03, 'jupeFour')
    for y in (.75, 1.95): box(fw + .06, .1, fd + .06, fx, B + y, fz, 'orange', .01, 'cercleFour')
    for z in (-.55, .1, .75): box(.05, 1.1, .1, ox + .02, B + .85, z + (0 if z > 0 else .15), 'graphite', .01, 'raidisseur')
    box(fw - .1, .05, fd - .1, fx, Yf - .02, fz, 'graphite', .02, 'toitFour')
    ry_ = B + 1.05
    box(.62, .62, .06, fx, ry_, Zf + .01, 'graphite', .015, 'cadreRegard'); box(.44, .44, .05, fx, ry_ + .09, Zf + .025, 'braise', 0, 'regardFour')
    for k in (-1, 0, 1): box(.03, .46, .03, fx + k * .13, ry_ + .08, Zf + .05, 'graphite', 0, 'barreauRegard')
    box(.74, .05, .14, fx, ry_ + .66, Zf + .06, 'graphite', .01, 'auventRegard')
    for sx in (-1, 1):
        for sy in (-1, 1): sphere(.022, fx + sx * .265, ry_ + .31 + sy * .265, Zf + .042, 'acierC', 6, 4, 'boulonRegard')
    ouies(fx, B + .5, Zf + .01, 3, 'x', .5)
    box(.26, .5, .15, fx + .38, B, Zf + .13, 'coqueF', .02, 'armoireFour'); box(.16, .1, .02, fx + .38, B + .34, Zf + .21, 'cyan', 0, 'ecranFour')
    zA, zB, px = -.35, 1.05, .5                                    # poche : sous la rigole, puis au-dessus du répartiteur
    box(.1, .4, .5, ox, B + 1.78, zA, 'graphite', .01, 'trouCoulee')
    for s in (-1, 1): box(.12, .32, .06, ox + .015, B + 1.82, zA + s * .19, 'orange', .005, 'jambageCoulee')
    r0, r1 = (ox + .02, B + 1.97, zA), (px - .16, B + 1.87, zA)
    poutre(r0, r1, .24, .06, 'graphite', 'rigole')
    for s in (-1, 1): poutre((r0[0], r0[1] + .05, zA + s * .098), (r1[0], r1[1] + .05, zA + s * .098), .03, .1, 'graphite', 'joueRigole')
    poutre((ox + .04, B + 2.02, zA), (px - .15, B + 1.922, zA), .17, .03, 'braise', 'acierRigole')
    poutre((ox + .02, B + 1.62, zA), (px - .28, B + 1.87, zA), .06, .06, 'graphite', 'bequilleRigole')
    gc = [(fx - fw / 2 + .08, -.25), (fx - fw / 2 + .08, fz - fd / 2 + .08), (fx - .1, fz - fd / 2 + .08)]
    garde_corps(gc, Yf + .02, .3, 'graphite', .013)
    garde_corps([(fx - fw / 2 + .08, .9), (fx - fw / 2 + .08, Zf - .08), (fx + .2, Zf - .08)], Yf + .02, .3, 'graphite', .013)
    # lance à oxygène : mât, chariot, joint sur le toit ; réservoir et conduite
    vx, vz = fx + .1, .05
    box(.1, 1.45, .1, vx - .3, Yf - .02, vz, 'graphite', .01, 'matLance'); box(.24, .04, .24, vx - .3, Yf + .02, vz, 'graphite', .01, 'platineMat')
    box(.18, .08, .16, vx - .3, Yf + 1.42, vz, 'orange', .01, 'teteMat')
    la = vide('Lance', vx, B + 2.3, vz)
    enfant(cyl(.045, 1.54, vx, B + 2.3, vz, 'acierC', 14, 0, 'tubeLance'), la); enfant(box(.42, .14, .16, vx - .13, B + 3.62, vz, 'bleu', .01, 'chariotLance'), la)
    enfant(cyl(.065, .08, vx, B + 3.5, vz, 'bleu', 14, .005, 'colLance'), la)
    cyl(.12, .1, vx, Yf - .02, vz, 'graphite', 16, .01, 'presseEtoupe'); cyl(.135, .03, vx, Yf + .03, vz, 'orange', 16, 0, 'bagueLance')
    rx_, rz_ = -1.9, -2.0
    cyl(.28, 1.75, rx_, B + .1, rz_, 'bleu', 24, .02, 'reservoirO2'); sphere(.28, rx_, B + 1.85, rz_, 'bleu', 24, 8, 'domeO2', (1, .4, 1))
    for a in range(3): box(.07, .2, .07, rx_ + .2 * math.cos(a * 2.09 + .5), B, rz_ + .2 * math.sin(a * 2.09 + .5), 'graphite', 0, 'piedO2')
    for y in (.5, 1.45): cyl(.287, .05, rx_, B + y, rz_, 'coque', 24, 0, 'bandeO2')
    conduite([(rx_, B + 1.92, rz_), (rx_, B + 2.2, rz_), (vx - .3, B + 2.2, rz_), (vx - .3, B + 2.2, -1.08), (vx - .3, B + 2.64, -1.08), (vx - .3, B + 2.64, vz - .04)], .04, 'bleu', 'oxygene')
    # ---- C. fumées : gaine, dépoussiéreur à manches (portes, trémies de poussière), ventilateur, cheminée
    dx, dz = .95, -1.75
    box(1.0, 1.2, .8, dx, B + .3, dz, 'coqueF', .03, 'depoussiereur'); box(1.04, .07, .84, dx, B + 1.28, dz, 'orange', .01, 'bandeDep')
    box(.94, .05, .74, dx, B + 1.49, dz, 'graphite', .01, 'toitDep')
    for sx in (-1, 1):
        for sz in (-1, 1): box(.08, .36, .08, dx + sx * .43, B, dz + sz * .33, 'graphite', 0, 'piedDep')
        tour([(.05, 0), (.05, .06), (.2, .26)], dx + sx * .22, B + .06, dz, 'graphite', 14, 'tremieDep')
    for k in (-1, 0, 1): box(.24, .6, .03, dx + k * .3, B + .5, dz + .4, 'coque', .01, 'porteDep'); box(.03, .1, .03, dx + k * .3 + .08, B + .76, dz + .42, 'graphite', 0, 'poigneeDep')
    conduite([(fx + .25, Yf - .02, -.6), (fx + .25, B + 2.95, -.6), (fx + .25, B + 2.95, dz), (dx, B + 2.95, dz), (dx, B + 1.5, dz)], .15, 'graphite', 'gaineFumees')
    for x in (.15, .6): cyl(.165, .05, x, B + 2.95, dz, 'orange', 18, 0, 'bagueGaine', 'x')
    cx = 2.05
    cyl(.32, .2, cx, B, dz, 'graphite', 22, .02, 'baseCheminee'); cyl(.25, 4.0, cx, B + .18, dz, 'coque', 24, .01, 'cheminee', r2=.22)
    for y in (1.6, 3.8): cyl(.262 - (y - .2) * .0075, .09, cx, B + y, dz, 'orange', 24, 0, 'anneauCh')
    grilleCh(cx, B + 4.18, dz, .22, 14); vide('Fumee', cx, B + 4.25, dz)
    conduite([(1.44, B + .7, dz), (1.84, B + .7, dz)], .13, 'graphite', 'versCheminee')
    echelle(cx + .29, dz, B, B + 3.6, 'x', cage=False, m='graphite')
    for y in (.44, 1.84, 2.96):
        for s in (-1, 1): box(.16, .03, .03, cx + .24, B + y, dz + s * .165, 'graphite', 0, 'patteEchelle')
    # ---- D. pont roulant : rails et butoirs, consoles, deux poteaux ; poutres jumelles, treuil à tambour ; la poche pend au palonnier
    yr, x2 = B + 2.62, 1.0
    for x in (ox + .06, x2):
        box(.1, .12, 2.55, x, yr, .3, 'graphite', .01, 'railPont'); box(.03, .02, 2.5, x, yr + .115, .3, 'acierC', 0, 'champignonRail')
        for z in (-.93, 1.53): box(.12, .2, .06, x, yr + .06, z, 'orange', .01, 'butoir')
    for z in (-.8, .95): box(.12, .3, .12, ox + .03, yr - .28, z, 'graphite', .01, 'consoleRail')
    for z in (-.75, .55):
        box(.12, 2.63, .12, x2, B, z, 'graphite', .01, 'poteauPont'); box(.19, .05, .22, x2, B, z, 'acierC', .01, 'platinePont')
        for s in (-1, 1): poutre((x2, yr - .32, z + s * .03), (x2, yr + .02, z + s * .32), .06, .06, 'graphite', 'jambette')
    p = vide('Poche', px, yr, zA); E = lambda o: enfant(o, p)
    for dz_ in (-.16, .16):
        E(box(x2 - ox + .04, .12, .1, (x2 + ox + .06) / 2, yr + .17, zA + dz_, 'orange', .01, 'poutrePont'))
        for x in (ox + .06, x2): E(cyl(.045, .05, x - .025, yr + .165, zA + dz_, 'acierC', 12, 0, 'galet', 'x'))
    E(box(.34, .05, .46, px, yr + .285, zA, 'graphite', .01, 'chassisTreuil')); E(cyl(.09, .34, px, yr + .42, zA - .17, 'acierC', 16, .005, 'tambour', 'z'))
    for s in (-1, 1): E(box(.22, .22, .04, px, yr + .33, zA + s * .19, 'graphite', .01, 'flasqueTreuil'))
    E(box(.13, .13, .16, px + .13, yr + .335, zA, 'orange', .01, 'moteurTreuil'))
    y0, hp = B + 1.2, .55
    for s in (-1, 1):
        E(box(.03, .36, .03, px, yr + .02, zA + s * .08, 'acierC', 0, 'cable'))
        E(cyl(.05, .12, px, y0 + .335, zA + s * .4 - .06, 'acierC', 12, 0, 'tourillon', 'z'))
        E(box(.08, yr - y0 - .26, .05, px, y0 + .28, zA + s * .42, 'graphite', .01, 'crochet')); E(cyl(.075, .06, px, y0 + .335, zA + s * .42 - .03, 'graphite', 14, .005, 'oeilCrochet', 'z'))
    E(box(.12, .1, .94, px, yr - .05, zA, 'orange', .015, 'palonnier'))
    E(tour([(.26, 0), (.33, hp), (.27, hp), (.21, .1), (0, .1)], px, y0, zA, 'graphite', 32, 'poche'))
    E(tore(.302, .032, px, y0 + hp, zA, 'acierC', 32, 6, 'levrePoche'))
    E(cyl(.345, .07, px, y0 + .3, zA, 'orange', 32, .005, 'cerclePoche')); E(cyl(.295, .04, px, y0 + .1, zA, 'acierC', 32, 0, 'cercleBas'))
    for k in range(8):
        a = k * math.pi / 4 + .39; E(poutre((px + .27 * math.cos(a), y0 + .04, zA + .27 * math.sin(a)), (px + .328 * math.cos(a), y0 + .5, zA + .328 * math.sin(a)), .035, .03, 'graphite', 'nervurePoche'))
    E(cyl(.07, .08, px, y0 - .07, zA, 'graphite', 14, .005, 'busette')); E(box(.2, .05, .1, px + .1, y0 - .045, zA, 'acierC', .005, 'tiroirPoche'))
    bn = vide('Bain', px, y0 + .46, zA); enfant(cyl(.255, .02, px, y0 + .44, zA, 'braise', 28, 0, 'bainPoche'), bn); enfant(bn, p)
    ja = vide('JetFour', px - .1, B + 1.9, zA); enfant(cyl(.035, .62, px - .12, B + 1.3, zA, 'braise', 10, 0, 'jetFour'), ja)
    jb = vide('JetPoche', px, B + 1.12, zB); enfant(cyl(.03, .33, px, B + .81, zB, 'braise', 10, 0, 'jetPoche'), jb)
    # ---- E. coulée continue : répartiteur, lingotière refroidie, rouleaux, portique de coupe à deux chalumeaux, pupitre
    lz = zB
    box(.62, .28, .5, px, B + .56, lz, 'graphite', .03, 'repartiteur'); box(.5, .02, .38, px, B + .835, lz, 'braise', 0, 'bainRepartiteur')
    for s in (-1, 1): box(.66, .06, .05, px, B + .82, lz + s * .23, 'acierC', .01, 'levreRep'); box(.05, .06, .4, px + s * .305, B + .82, lz, 'acierC', .01, 'levreRepC')
    for x in (px - .24, px + .24):
        for z in (lz - .19, lz + .19): box(.08, .58, .08, x, B, z, 'graphite', 0, 'piedRep')
    box(.3, .24, .3, px + .1, B + .38, lz, 'coqueF', .01, 'lingotiere')
    conduite([(px + .1, B + .46, lz - .14), (px + .1, B + .46, lz - .34), (px + .1, B + .02, lz - .34)], .03, 'bleu', 'eauLingotiere')
    for k in range(9): cyl(.06, .4, .9 + k * .18, B + .42, lz - .2, 'acierC', 14, .005, 'rouleau', 'z')
    for s in (-1, 1):
        box(1.62, .1, .04, 1.62, B + .37, lz + s * .22, 'graphite', .005, 'longeron')
        for x in (.95, 2.36): box(.07, .38, .07, x, B, lz + s * .22, 'graphite', 0, 'pied')
        for k in range(9): cyl(.028, .03, .9 + k * .18, B + .42, lz + s * .245 - .015, 'orange', 8, 0, 'boutRouleau', 'z')
    box(.75, .07, .24, 1.1, B + .485, lz, 'braise', 0, 'barreAcier')
    for s in (-1, 1): box(.1, .81, .08, 1.52, B, lz + s * .3, 'orange', .01, 'portiqueCoupe'); cyl(.025, .2, 1.52, B + .61, lz + s * .07, 'acierC', 10, 0, 'chalumeau')
    box(.13, .13, .74, 1.52, B + .8, lz, 'orange', .015, 'traverseCoupe'); box(.16, .1, .3, 1.52, B + .92, lz, 'graphite', .01, 'chariotCoupe')
    b = vide('Brame', 1.76, B + .5, lz); enfant(box(.36, .07, .24, 1.76, B + .485, lz, 'braise', .01, 'brame'), b)
    box(.3, .42, .2, 1.15, B, 1.82, 'coqueF', .02, 'pupitre'); box(.34, .05, .26, 1.15, B + .41, 1.82, 'graphite', .01, 'tablettePupitre'); box(.2, .015, .13, 1.15, B + .455, 1.82, 'cyan', 0, 'ecranPupitre')
    # ---- F. hall de sortie : contient toute la bouche ; ouverture encadrée pour la brame, toit, vitre
    rx, rw, rh = 1.83, 1.34, 1.1; z0, z1 = -1.0, .7; Yr = B + rh; rm = (z0 + z1) / 2
    corps(rw, rh, z1 - z0, rx, B, rm, 'orange', yb=.26)
    _percer(2.1, z1, 0, B + .36, B + .72, .545, ep=.8, noms=('coqueC',))
    for s in (-1, 1): box(.05, .44, .08, 2.1 + s * .285, B + .32, z1 + .01, 'graphite', .008, 'cadreBrame')
    for y in (.29, .72): box(.66, .05, .09, 2.1, B + y, z1 + .012, 'graphite', .008, 'cadreBrameH')
    for k in range(3): cyl(.045, .5, 1.92 + k * .16, B + .4, z1 - .38, 'acierC', 10, 0, 'rouleauHall', 'z')
    fenetres(1.42, 1, .4, B + .42, z1 + .015)
    box(rw - .14, .06, z1 - z0 - .14, rx, Yr - .02, rm, 'graphite', .02, 'toitSortie')
    grille_toit(rx - .3, Yr + .04, rm - .3, .5, .5, 4); ventilo(rx + .3, Yr + .04, rm - .3, .2, 0, 'ventSortie'); voyant(rx + rw / 2 - .16, Yr + .05, z1 - .16)
    coins(2.63, 2.13, B + .006); dalles(5.16, 4.48, B)
    bouche(-3, -1, '-x', True, .5, ('lingot', 'bloc')); bouche(-3, 1, '-x', True, .5, ('charbon', 'roc'))
    bouche(3, 0, '+x', False, .5, ('acier', 'bloc'))

# ================================================================ aciérie, ébauche 2 (volumes simples, 22/12) : four à oxygène fixe, poche de coulée sur pont roulant, coulée continue
# cycle : 1. l'acier coule du four dans la poche ; 2. le pont roulant l'amène à l'avant ; 3. elle se vide par le fond dans le répartiteur ;
#         4. la barre rouge est coupée, la brame part dans le hall ; pendant ce temps la lance souffle l'oxygène dans le four
#         (la 1re ébauche avait une cuve basculante : refusée, elle ressemblait à une toupie de béton)
def n_acierie_bloc():
    B = socleC(5.86, 4.86)
    # A. hall d'arrivée (gauche), élévateur à godets, goulotte vers le toit du four
    lx, lw, ld, lh = -1.85, 1.3, 3.2, 1.05
    box(lw, lh, ld, lx, B, 0, 'coque', .02, 'hallArrivee')
    fx, fz, fw, fd, fh = -.6, .1, 1.1, 2.0, 2.5; ox = fx + fw / 2          # four ; ox : sa face droite
    box(.4, 3.0, .6, -1.38, B, .5, 'coqueF', .02, 'elevateur')
    poutre((-1.25, B + 2.85, .5), (-.75, B + 2.46, .5), .3, .16, 'orange', 'goulotte')
    # B. four fixe : bloc cerclé, regard rougeoyant devant, trou de coulée et rigole à droite
    box(fw, fh, fd, fx, B, fz, 'coque', .02, 'four')
    for y in (.75, 1.95): box(fw + .06, .1, fd + .06, fx, B + y, fz, 'orange', 0, 'cercleFour')
    box(.62, .62, .06, fx, B + 1.05, fz + fd / 2 + .01, 'graphite', 0, 'cadreRegard'); box(.46, .46, .06, fx, B + 1.13, fz + fd / 2 + .03, 'braise', 0, 'regardFour')
    zA, zB, px = -.35, 1.05, .5                                    # poche : sous la rigole, puis au-dessus du répartiteur
    box(.1, .4, .5, ox, B + 1.78, zA, 'graphite', 0, 'trouCoulee')
    poutre((ox + .02, B + 1.97, zA), (px - .16, B + 1.87, zA), .22, .1, 'graphite', 'rigole'); poutre((ox + .04, B + 2.02, zA), (px - .15, B + 1.925, zA), .14, .03, 'braise', 'acierRigole')
    # lance à oxygène sur le toit, réservoir derrière à gauche
    vx, vz = fx + .1, .05
    box(.1, 1.45, .1, vx - .3, B + fh - .02, vz, 'graphite', 0, 'matLance')
    la = vide('Lance', vx, B + 2.3, vz)
    enfant(cyl(.045, 1.54, vx, B + 2.3, vz, 'acierC', 12, 0, 'tubeLance'), la); enfant(box(.4, .14, .16, vx - .13, B + 3.66, vz, 'bleu', .01, 'chariotLance'), la)
    cyl(.1, .08, vx, B + fh - .02, vz, 'graphite', 14, 0, 'presseEtoupe')
    cyl(.28, 1.9, -1.9, B, -2.0, 'bleu', 20, .02, 'reservoirO2')
    conduite([(-1.9, B + 1.85, -2.0), (-1.9, B + 2.2, -2.0), (vx - .3, B + 2.2, -2.0), (vx - .3, B + 2.2, -1.08), (vx - .3, B + 2.62, -1.08), (vx - .3, B + 2.62, vz - .04)], .04, 'bleu', 'oxygene')
    # C. fumées : du toit du four au dépoussiéreur, puis à la cheminée
    box(1.0, 1.5, .8, .95, B, -1.75, 'coqueF', .02, 'depoussiereur')
    conduite([(fx + .25, B + fh - .02, -.6), (fx + .25, B + 2.95, -.6), (fx + .25, B + 2.95, -1.75), (.95, B + 2.95, -1.75), (.95, B + 1.45, -1.75)], .15, 'graphite', 'gaineFumees')
    cyl(.24, 4.2, 2.05, B, -1.75, 'coque', 20, .01, 'cheminee'); vide('Fumee', 2.05, B + 4.25, -1.75)
    conduite([(1.44, B + .6, -1.75), (1.84, B + .6, -1.75)], .13, 'graphite', 'versCheminee')
    # D. pont roulant : un rail sur consoles contre le four, l'autre sur deux poteaux ; la poche pend à ses deux crochets
    yr, x2 = B + 2.62, 1.0
    for x in (ox + .06, x2): box(.1, .12, 2.55, x, yr, .3, 'graphite', 0, 'railPont')
    for z in (-.8, .95): box(.12, .3, .12, ox + .03, yr - .28, z, 'graphite', 0, 'consoleRail')
    for z in (-.75, .55): box(.12, 2.63, .12, x2, B, z, 'graphite', .01, 'poteauPont')
    p = vide('Poche', px, yr, zA)
    for dz in (-.16, .16): enfant(box(x2 - ox + .02, .12, .1, (x2 + ox + .06) / 2, yr + .13, zA + dz, 'orange', 0, 'poutrePont'), p)
    enfant(box(.3, .16, .5, px, yr + .25, zA, 'graphite', 0, 'treuil'), p)
    y0, hp = B + 1.2, .55                                          # poche : fond et hauteur
    enfant(tour([(.26, 0), (.33, hp), (.27, hp), (.21, .1), (0, .1)], px, y0, zA, 'graphite', 28, 'poche'), p)
    enfant(cyl(.345, .07, px, y0 + .3, zA, 'orange', 28, 0, 'cerclePoche'), p)
    for s in (-1, 1):
        enfant(cyl(.05, .12, px, y0 + .335, zA + s * .39 - .06, 'acierC', 10, 0, 'tourillon', 'z'), p)
        enfant(box(.07, yr - y0 - .26, .05, px, y0 + .28, zA + s * .42, 'graphite', 0, 'crochet'), p)
    enfant(box(.1, .08, .92, px, yr - .03, zA, 'graphite', 0, 'palonnier'), p)
    for s in (-1, 1): enfant(box(.03, .1, .03, px, yr + .04, zA + s * .18, 'acierC', 0, 'cable'), p)
    enfant(cyl(.06, .08, px, y0 - .07, zA, 'graphite', 12, 0, 'busette'), p)
    bn = vide('Bain', px, y0 + .46, zA); enfant(cyl(.255, .02, px, y0 + .44, zA, 'braise', 24, 0, 'bainPoche'), bn); enfant(bn, p)
    ja = vide('JetFour', px - .1, B + 1.9, zA); enfant(cyl(.035, .62, px - .12, B + 1.3, zA, 'braise', 10, 0, 'jetFour'), ja)
    jb = vide('JetPoche', px, B + 1.12, zB); enfant(cyl(.03, .33, px, B + .81, zB, 'braise', 10, 0, 'jetPoche'), jb)
    # E. coulée continue devant à droite : répartiteur sur pieds, lingotière, barre rouge sur rouleaux, coupe, brame
    lz = zB
    box(.62, .3, .5, px, B + .56, lz, 'graphite', .02, 'repartiteur'); box(.5, .02, .38, px, B + .85, lz, 'braise', 0, 'bainRepartiteur')
    for x in (px - .24, px + .24):
        for z in (lz - .19, lz + .19): box(.08, .58, .08, x, B, z, 'graphite', 0, 'piedRep')
    box(.3, .24, .3, px + .1, B + .4, lz, 'coqueF', 0, 'lingotiere')
    for k in range(9): cyl(.06, .4, .9 + k * .18, B + .42, lz - .2, 'acierC', 10, 0, 'rouleau', 'z')
    for z in (lz - .22, lz + .22): box(1.62, .1, .04, 1.62, B + .37, z, 'graphite', 0, 'longeron')
    for x in (.95, 2.36):
        for z in (lz - .22, lz + .22): box(.07, .38, .07, x, B, z, 'graphite', 0, 'pied')
    box(.75, .07, .24, 1.1, B + .485, lz, 'braise', 0, 'barreAcier')
    for z in (lz - .3, lz + .3): box(.1, .81, .08, 1.52, B, z, 'orange', 0, 'portiqueCoupe')
    box(.12, .12, .72, 1.52, B + .8, lz, 'orange', 0, 'traverseCoupe')
    b = vide('Brame', 1.76, B + .5, lz)
    enfant(box(.36, .07, .24, 1.76, B + .485, lz, 'braise', 0, 'brame'), b)
    # F. hall de sortie, assez large pour toute la bouche (son cadre pendait dans le vide) ; la brame y entre par l'avant
    rx, rw, rh = 1.78, 1.44, 1.1; z0, z1 = -1.0, .7
    box(rw, rh, z1 - z0, rx, B, (z0 + z1) / 2, 'coque', .02, 'hallSortie')
    _percer(2.1, z1, 0, B + .36, B + .75, .55, ep=.8, noms=('hallSortie',))
    dalles(5.16, 4.48, B)
    bouche(-3, -1, '-x', True, .5, ('lingot', 'bloc')); bouche(-3, 1, '-x', True, .5, ('charbon', 'roc'))
    bouche(3, 0, '+x', False, .5, ('acier', 'bloc'))

# ================================================================ raffinerie détaillée (méthode des modèles, 22/12) : four, colonne, deux réacteurs, presse à bobines, carrousel de pots, torchère
def n_raffinerie():
    from nb5 import plateforme
    B = socleC(6.86, 4.86); V = 'vertF'
    # ---- A. four : coque cerclée, regard à barreaux, armoire de brûleur, cheminée à grille
    fx, fz, fh = -2.3, 1.0, 1.15; Yt = B + fh; Zf = fz + .65
    arrivee(-3.43, fz, fx - .56, 'arriveePetrole')
    box(1.15, fh, 1.3, fx, B, fz, 'coque', .06, 'four'); box(1.23, .2, 1.38, fx, B, fz, 'graphite', .03, 'jupeFour'); box(1.21, .1, 1.36, fx, B + .85, fz, V, .01, 'bandeFour')
    box(1.03, .05, 1.18, fx, Yt - .02, fz, 'graphite', .02, 'toitFour')
    box(.74, .52, .06, fx - .1, B + .25, Zf + .01, 'graphite', .015, 'cadreFeu'); box(.56, .34, .05, fx - .1, B + .34, Zf + .025, 'braise', 0, 'feu')
    for k in range(-2, 3): box(.03, .36, .03, fx - .1 + k * .11, B + .33, Zf + .05, 'graphite', 0, 'barreauFeu')
    box(.84, .05, .13, fx - .1, B + .78, Zf + .05, 'graphite', .01, 'auventFeu')
    ouies(fx + .575 + .005, B + .5, fz + .25, 3, 'z', .45)
    box(.24, .46, .16, fx + .44, B, Zf + .13, 'coqueF', .02, 'armoireFour'); box(.15, .1, .02, fx + .44, B + .31, Zf + .215, 'cyan', 0, 'ecranFour')
    hx_, hz_ = fx - .25, fz - .2
    cyl(.24, .12, hx_, Yt + .02, hz_, 'graphite', 20, .01, 'baseCheminee'); cyl(.17, 1.4, hx_, Yt + .1, hz_, 'coque', 20, .005, 'chemineeFour')
    for y in (.45, 1.2): cyl(.182, .07, hx_, Yt + y, hz_, V, 20, 0, 'anneauCh')
    grilleCh(hx_, Yt + 1.5, hz_, .17, 14); vide('Fumee', hx_, Yt + 1.56, hz_); voyant(fx + .4, Yt + .05, fz + .48)
    # ---- B. colonne : cerclages, deux passerelles à garde-corps, échelle, hublots de niveau
    cx, cz, cr, ch = -2.0, -1.15, .55, 4.3; top = B + .23 + ch + cr * .45
    cyl(cr + .1, .25, cx, B, cz, 'graphite', 28, .02, 'jupeColonne'); cyl(cr, ch, cx, B + .23, cz, 'coque', 32, 0, 'colonne'); sphere(cr, cx, B + .23 + ch, cz, 'coque', 32, 8, 'domeColonne', (1, .45, 1))
    for y in (1.0, 2.2, 3.35, 4.35): cyl(cr + .03, .09, cx, B + y, cz, V, 32, .008, 'cercleColonne')
    for y in (2.85, 3.95):
        plateforme(cx, cz, .85, B + y, 'graphite', math.pi)
        for a in (.5, 1.5, 2.5, 3.5): poutre((cx + (cr - .02) * math.cos(a * math.pi / 2), B + y - .3, cz + (cr - .02) * math.sin(a * math.pi / 2)), (cx + .8 * math.cos(a * math.pi / 2), B + y + .01, cz + .8 * math.sin(a * math.pi / 2)), .045, .045, 'graphite', 'consolePass')
    ex = cx - .9
    echelle(ex, cz, B, B + 4.3, '-x', cage=False, m='graphite')
    for y in (.52, 1.64, 2.44):
        for s in (-1, 1): box(cx - cr - ex + .1, .03, .03, (ex + cx - cr) / 2 + .05, B + y, cz + s * .165, 'graphite', 0, 'patteEchelle')
    a = .62                                                        # hublots de niveau, face à la caméra : un par produit
    for y, m in ((1.6, 'resine'), (2.42, 'plastique'), (3.55, 'cyan')):
        x, z = cx + cr * math.cos(a), cz + cr * math.sin(a)
        o = box(.06, .34, .16, cx + (cr + .005) * math.cos(a), B + y - .14, cz + (cr + .005) * math.sin(a), 'graphite', .01, 'cadreNiveau', ry=-a); box(.03, .24, .07, cx + (cr + .03) * math.cos(a), B + y - .09, cz + (cr + .03) * math.sin(a), m, 0, 'niveau', ry=-a)
    conduite([(fx + .25, Yt, hz_), (fx + .25, B + 1.75, hz_), (fx + .25, B + 1.75, cz + cr - .04)], .09, 'acierC', 'petroleChaud')
    cyl(.125, .06, fx + .25, B + 1.75, .1, V, 16, 0, 'bagueChaud', 'z')
    conduite([(cx - .3, B + .5, cz + cr - .12), (cx - .3, B + .5, fz - .63)], .06, 'graphite', 'fondColonne')
    # ---- C. torchère : pylône contreventé, ligne de gaz, siphon au pied
    tx, tz = .75, -2.0; pt = lambda k, y: (tx + (.24 - .17 * y / 3.3) * (1 if k in (0, 1) else -1), B + y, tz + (.24 - .17 * y / 3.3) * (1 if k in (1, 2) else -1))
    for k in range(4):
        poutre(pt(k, 0), pt(k, 3.3), .06, .06, 'graphite', 'mat'); box(.13, .04, .13, *[pt(k, 0)[i] for i in range(3)], 'acierC', .005, 'platineMat')
        for y0, y1 in ((.75, 1.6), (1.6, 2.4), (2.4, 3.1)): poutre(pt(k, y0), pt((k + 1) % 4, y1), .028, .028, 'graphite', 'croisillonMat')
        for y in (.75, 1.6, 2.4, 3.1): poutre(pt(k, y), pt((k + 1) % 4, y), .035, .035, 'graphite', 'ceintureMat')
    cyl(.06, 3.6, tx, B, tz, 'acierC', 12, 0, 'tubeTorchere'); cyl(.11, .16, tx, B + 3.55, tz, 'graphite', 16, .01, 'nezTorchere'); cyl(.13, .05, tx, B + 3.48, tz, V, 16, .005, 'bagueTorchere')
    cyl(.12, .34, tx, B + .1, tz, 'graphite', 16, .02, 'siphon')
    f = vide('Flamme', tx, B + 3.7, tz); enfant(tour([(.0, 0), (.09, .06), (.1, .16), (.05, .36), (0, .52)], tx, B + 3.69, tz, 'braise', 16, 'flamme'), f)
    conduite([(cx, top - .03, cz), (cx, top + .3, cz), (cx, top + .3, tz), (cx + 1.0, top + .3, tz), (cx + 1.0, B + .3, tz), (tx - .1, B + .3, tz)], .07, 'acierC', 'gazTorchere')
    for y in (1.2, 3.1): cyl(.1, .06, cx + 1.0, B + y, tz, V, 14, 0, 'bagueGaz')
    poutre((cx + 1.0, B + 2.2, tz), (cx + .36, B + 2.2, cz - .36), .05, .05, 'graphite', 'supportGaz')
    for x in (-.55, .2): box(.08, .24, .08, x, B, tz, 'graphite', 0, 'supportLigne')
    # ---- D. réacteur à plastique : sphère, plaques boulonnées, pieds contreventés, agitateur
    px, pz, py = -.3, -1.0, B + 1.75
    sphere(.52, px, py, pz, 'coque', 32, 16, 'spherePlastique'); cyl(.55, .1, px, py - .05, pz, V, 32, .01, 'ceintureSphere')
    for k in range(12): sphere(.022, px + .55 * math.cos(k * math.pi / 6 + .26), py, pz + .55 * math.sin(k * math.pi / 6 + .26), 'acierC', 6, 4, 'boulonSphere')
    pp = [(px + .4 * math.cos(k * math.pi / 2 + .78), pz + .4 * math.sin(k * math.pi / 2 + .78)) for k in range(4)]
    for k, (x, z) in enumerate(pp):
        cyl(.05, 1.62, x, B, z, 'graphite', 12, 0, 'piedSphere'); cyl(.09, .04, x, B, z, 'acierC', 12, 0, 'platineSphere')
        if k != 0: q = pp[(k + 1) % 4]; poutre((x, B + .95, z), (q[0], B + 1.32, q[1]), .03, .03, 'graphite', 'tirantSphere')
    cyl(.1, .16, px, py + .48, pz, 'graphite', 16, 0, 'colSphere')
    def agit(k, x, y, z):
        box(.68, .06, .26, x, y - .06, z, 'graphite', .01, 'plaqueMoteur')
        g = vide('Agitateur%d' % k, x, y, z); enfant(cyl(.035, .3, x, y - .02, z, 'acierC', 12, 0, 'arbre'), g); enfant(cyl(.075, .1, x, y + .055, z, 'orange', 14, .005, 'moyeuAgit'), g)
        for s in (0, 1): enfant(box(.54 if s else .08, .06, .08 if s else .54, x, y + .075, z, 'orange', .01, 'croisillon'), g)
        for s in (-1, 1): box(.04, .32, .1, x + s * .31, y - .03, z, 'graphite', 0, 'montantMoteur')
        box(.7, .05, .26, x, y + .27, z, 'graphite', .01, 'ponceau'); cyl(.13, .26, x, y + .31, z, 'coqueF', 18, .015, 'moteurAgit'); cyl(.137, .04, x, y + .42, z, V, 18, 0, 'bagueMoteur')
        for j in range(8): b_ = j * math.pi / 4 + .39; box(.02, .1, .02, x + .135 * math.cos(b_), y + .325, z + .135 * math.sin(b_), 'graphite', 0, 'ailetteMoteur')
    agit(0, px, py + .66, pz)
    conduite([(cx + cr - .03, B + 2.55, cz), (px - .62, B + 2.55, cz), (px - .62, py, cz), (px - .44, py, cz)], .07, 'acierC', 'coupeMoyenne')
    cyl(.1, .06, -1.2, B + 2.55, cz, V, 14, 0, 'bagueMoyenne', 'x')
    # ---- E. extrudeuse à vis chauffée, presse à deux colonnes, tapis des bobines
    lz = -1.0; mx = .85
    conduite([(px, py - .5, pz), (px, B + .72, pz)], .1, 'graphite', 'descentePlastique')
    box(.42, .42, .42, px, B + .34, lz, 'graphite', .02, 'teteVis'); cyl(.13, .75, px + .2, B + .56, lz, 'orange', 20, 0, 'fourreauVis', 'x')
    for k in range(3): cyl(.15, .07, px + .3 + k * .17, B + .56, lz, 'graphite', 20, .005, 'collierChauffant', 'x')
    for x in (px, px + .7): box(.12, .4, .3, x, B, lz, 'graphite', .01, 'piedVis')
    cyl(.12, .3, px - .5, B + .55, lz, 'coqueF', 16, .01, 'moteurVis', 'x'); box(.2, .45, .16, px - .36, B, lz, 'graphite', .01, 'piedMoteurVis')
    box(.5, .4, .62, mx, B, lz, 'graphite', .02, 'tableMoule'); cyl(.18, .03, mx, B + .39, lz, 'acierC', 20, 0, 'plateauMoule')
    for s in (-1, 1): cyl(.055, 1.3, mx, B + .3, lz + s * .3, 'acierC', 14, 0, 'colonnePresse'); cyl(.085, .1, mx, B + .39, lz + s * .3, 'graphite', 14, .005, 'embasePresse')
    box(.5, .28, .8, mx, B + 1.5, lz, 'coqueF', .03, 'tetePresse'); box(.54, .06, .84, mx, B + 1.58, lz, V, .01, 'bandePresse'); cyl(.12, .2, mx, B + 1.76, lz, 'graphite', 16, .01, 'pompePresse')
    cyl(.07, .34, mx, B + 1.2, lz, 'acierC', 14, 0, 'verinPresse')
    m = vide('Moule', mx, B + 1.0, lz); enfant(box(.4, .2, .46, mx, B + .99, lz, V, .02, 'moule'), m); enfant(cyl(.175, .04, mx, B + .96, lz, 'acierC', 20, 0, 'empreinteMoule'), m); enfant(cyl(.045, .3, mx, B + 1.18, lz, 'acierC', 12, 0, 'tigeMoule'), m)
    for s in (-1, 1): enfant(cyl(.075, .16, mx, B + 1.01, lz + s * .3, 'graphite', 14, .005, 'guideMoule'), m)
    def tapis(x0, x1, y, z, n):                                    # tapis court : bande, longerons, rouleaux de bout, pieds
        xm, L = (x0 + x1) / 2, x1 - x0
        box(L, .05, .36, xm, y - .05, z, 'graphite', 0, 'bandeTapis')
        for s in (-1, 1):
            box(L + .02, .1, .035, xm, y - .085, z + s * .2, 'acierC', .005, 'longeronTapis')
            for k in range(n): box(.05, y - B - .06, .05, x0 + .12 + k * (L - .45) / max(1, n - 1), B, z + s * .2, 'graphite', 0, 'piedTapis')
        cyl(.045, .33, x0 + .01, y - .05, z - .165, 'acierC', 12, 0, 'rouleauTapis', 'z')
    tapis(1.12, 2.3, B + .42, lz, 2)
    b = vide('Bobines', mx, B + .42, lz)
    for k in range(3): enfant(cyl(.15, .22, mx + k * .5, B + .425, lz, 'plastique', 20, .015, 'bobine'), b)
    # ---- F. réacteur à résine : cuve à dôme, trappe, hublot ambré, agitateur, buse ; magasin de pots et carrousel
    rx, rz, rr = -.45, .75, .45
    cyl(rr, 1.2, rx, B + .3, rz, 'coque', 30, .01, 'cuveResine'); sphere(rr, rx, B + 1.5, rz, 'coque', 30, 8, 'domeResine', (1, .3, 1))
    for y in (.42, 1.2): cyl(rr + .03, .09, rx, B + y, rz, V if y > 1 else 'graphite', 30, .008, 'cercleResine')
    for k in range(4): b_ = k * math.pi / 2 + .78; box(.09, .34, .09, rx + .34 * math.cos(b_), B, rz + .34 * math.sin(b_), 'graphite', .01, 'piedResine'); box(.15, .03, .15, rx + .34 * math.cos(b_), B, rz + .34 * math.sin(b_), 'acierC', 0, 'platineResine')
    cyl(.16, .05, rx - .06, B + .82, rz + rr - .03, 'graphite', 20, .01, 'cadreHublot', 'z'); cyl(.115, .04, rx - .06, B + .82, rz + rr, 'resine', 20, 0, 'hublotResine', 'z')
    for k in range(6): b_ = k * math.pi / 3; sphere(.016, rx - .06 + .138 * math.cos(b_), B + .82 + .138 * math.sin(b_), rz + rr + .022, 'acierC', 6, 4, 'boulonHublot')
    cyl(.12, .14, rx, B + 1.56, rz, 'graphite', 16, 0, 'colResine'); agit(1, rx, B + 1.74, rz)
    conduite([(cx + cr - .04, B + 1.35, cz + .15), (-1.25, B + 1.35, cz + .15), (-1.25, B + 1.35, rz), (rx - rr + .03, B + 1.35, rz)], .07, 'acierC', 'coupeLourde')
    box(.07, 1.3, .07, -1.25, B, -.1, 'graphite', 0, 'supportLourde'); cyl(.1, .06, -1.25, B + 1.35, -.13, V, 14, 0, 'bagueLourde', 'z')
    kx, kz, kr = .85, 1.1, .43; y = B + .46
    ang = lambda s: math.radians((4 - s) * 60); P = lambda s: (kx + kr * math.cos(ang(s)), kz - kr * math.sin(ang(s)))
    cyl(.2, .08, kx, B, kz, 'graphite', 20, .01, 'embaseCarrousel'); cyl(.14, .4, kx, B, kz, 'graphite', 20, 0, 'piedCarrousel')
    c = vide('Carrousel', kx, y, kz); enfant(cyl(.62, .06, kx, B + .4, kz, 'coqueF', 40, .01, 'plateau'), c); enfant(cyl(.628, .025, kx, B + .417, kz, V, 40, 0, 'chantPlateau'), c)
    enfant(cyl(.13, .08, kx, B + .45, kz, 'orange', 6, .01, 'moyeu'), c); enfant(cyl(.06, .05, kx, B + .52, kz, 'graphite', 14, .005, 'ecrouMoyeu'), c)
    pot = [(.11, 0), (.14, .24), (.115, .24), (.1, .03), (0, .03)]
    for s in range(6):
        x, z = P(s); enfant(cyl(.145, .015, x, B + .455, z, 'graphite', 18, 0, 'logement'), c); p = vide('Pot%d' % s, x, y, z)
        enfant(tour(pot, x, y + .012, z, 'acierC', 18, 'pot'), p)
        r = vide('Resine%d' % s, x, y + .2, z); enfant(cyl(.112, .02, x, y + .2, z, 'resine', 18, 0, 'resinePot'), r); enfant(r, p); enfant(p, c)
    x, z = P(0); cyl(.17, .7, x, y + .42, z, 'coqueF', 20, .01, 'magasinPots'); cyl(.155, .03, x, y + .41, z, 'graphite', 20, 0, 'boucheMagasin'); cyl(.185, .05, x, y + 1.1, z, 'graphite', 20, .01, 'couvercleMagasin')
    for h in (.5, .92): cyl(.185, .06, x, y + h, z, V, 20, .005, 'cercleMagasin')
    box(.08, 1.4, .08, x - .36, B, z, 'graphite', .01, 'poteauMagasin'); box(.16, .04, .16, x - .36, B, z, 'acierC', .005, 'platineMagasin')
    for h in (.99, 1.31): box(.22, .05, .06, x - .24, B + h, z, 'graphite', 0, 'brasMagasin')
    x, z = P(2); conduite([(rx + rr - .03, B + 1.05, rz), (x, B + 1.05, rz)], .055, 'acierC', 'versBuse')
    cyl(.09, .2, x, B + .97, z, 'graphite', 16, .01, 'corpsBuse'); cyl(.05, .1, x, B + 1.17, z, 'orange', 12, .005, 'vanneBuse'); cyl(.085, .05, .15, B + 1.05, rz, V, 14, 0, 'bagueBuse', 'x')
    u = vide('Buse', x, B + .95, z); enfant(cyl(.04, .24, x, B + .86, z, 'acierC', 12, 0, 'buse'), u)
    j = vide('JetResine', x, B + .86, z); enfant(cyl(.022, .3, x, B + .56, z, 'resine', 10, 0, 'jetResine'), j)
    x4, z4 = P(4); tapis(1.52, 2.3, B + .46, kz, 1)
    q = vide('PotSortie', x4, y, z4); enfant(tour([(.108, 0), (.138, .245), (.113, .245), (.1, .03), (0, .03)], x4, y + .018, z4, 'acierC', 18, 'pot'), q); enfant(cyl(.11, .02, x4, y + .208, z4, 'resine', 18, 0, 'resinePot'), q)
    box(.26, .4, .18, .45, B, 2.1, 'coqueF', .02, 'pupitre'); box(.3, .05, .24, .45, B + .39, 2.1, 'graphite', .01, 'tablettePupitre'); box(.18, .015, .12, .45, B + .435, 2.1, 'cyan', 0, 'ecranPupitre')
    # ---- G. hall de sortie : plus large que les deux bouches ; deux ouvertures encadrées, toit équipé
    hx, hw, hh, hd = 2.55, .9, 1.05, 3.7; xg = hx - hw / 2; Yh = B + hh
    corps(hw, hh, hd, hx, B, 0, V, yb=.28)
    for z in (lz, kz):
        _percer(xg, z, 1, B + .36, B + .765, .5, ep=.96, noms=('coqueC',))
        for s in (-1, 1): box(.09, .5, .05, xg - .01, B + .33, z + s * .265, 'graphite', .008, 'cadreOuv')
        box(.1, .05, .6, xg - .012, B + .755, z, 'graphite', .008, 'linteauOuv')
    box(hw - .14, .06, hd - .14, hx, Yh - .02, 0, 'graphite', .02, 'toitHall')
    grille_toit(hx, Yh + .04, -1.2, .5, .6, 5); ventilo(hx, Yh + .04, 0, .2, 0, 'ventHall'); box(.4, .18, .5, hx, Yh + .04, 1.1, 'coqueF', .03, 'climHall'); ouies(hx, Yh + .13, 1.355, 2, 'x', .28)
    for z in (-1.65, 1.65): voyant(hx + .28, Yh + .05, z)
    porte(hx - .1, B, hd / 2 + .015)
    coins(3.13, 2.13, B + .006); dalles(6.16, 4.48, B)
    bouche(3.5, -1, '+x', False, .5, ('plastique', 'bloc')); bouche(3.5, 1, '+x', False, .5, ('resine', 'bloc'))

# ================================================================ raffinerie, ébauche (volumes simples, 22/12)
# comment ça marche : le pétrole arrive par la conduite, le four le chauffe, la colonne le sépare par hauteur (lourd en bas, gaz en haut) ;
# la coupe du milieu va au réacteur à plastique (sphère) puis à la presse, celle du bas au réacteur à résine puis au carrousel de pots ;
# les gaz du haut brûlent à la torchère, le fond de colonne retourne au four comme combustible
def n_raffinerie_bloc():
    B = socleC(6.86, 4.86); V = 'vertF'
    # A. four (avant gauche) : regard rougeoyant devant, cheminée
    fx, fz, fh = -2.3, 1.0, 1.15
    arrivee(-3.43, fz, fx - .56, 'arriveePetrole')
    box(1.15, fh, 1.3, fx, B, fz, 'coque', .02, 'four'); box(1.21, .1, 1.36, fx, B + .85, fz, V, 0, 'bandeFour')
    box(.7, .5, .06, fx, B + .2, fz + .66, 'graphite', 0, 'cadreFeu'); box(.54, .34, .06, fx, B + .28, fz + .68, 'braise', 0, 'feu')
    cyl(.17, 1.5, fx - .25, B + fh - .02, fz - .2, 'coque', 18, 0, 'chemineeFour'); vide('Fumee', fx - .25, B + fh + 1.5, fz - .2)
    # B. colonne de distillation (arrière gauche), cerclée aux hauteurs de soutirage
    cx, cz, cr, ch = -2.0, -1.15, .55, 4.3
    cyl(cr + .1, .25, cx, B, cz, 'graphite', 24, 0, 'jupeColonne'); cyl(cr, ch, cx, B + .23, cz, 'coque', 28, 0, 'colonne'); sphere(cr, cx, B + .23 + ch, cz, 'coque', 28, 8, 'domeColonne', (1, .45, 1))
    for y in (1.3, 2.5, 3.7): cyl(cr + .03, .09, cx, B + y, cz, V, 28, 0, 'cercleColonne')
    conduite([(fx + .25, B + fh - .02, fz - .2), (fx + .25, B + 1.75, fz - .2), (fx + .25, B + 1.75, cz + cr - .04)], .09, 'acierC', 'petroleChaud')
    conduite([(cx - .3, B + .5, cz + cr - .12), (cx - .3, B + .5, fz - .63)], .06, 'graphite', 'fondColonne')
    # C. torchère (arrière) : gaz du sommet de la colonne
    tx, tz = .75, -2.0
    for a in range(4): poutre((tx + (.24 if a in (0, 1) else -.24), B, tz + (.24 if a in (1, 2) else -.24)), (tx + (.07 if a in (0, 1) else -.07), B + 3.3, tz + (.07 if a in (1, 2) else -.07)), .06, .06, 'graphite', 'mat')
    cyl(.06, 3.6, tx, B, tz, 'acierC', 12, 0, 'tubeTorchere'); cyl(.11, .16, tx, B + 3.55, tz, 'graphite', 14, 0, 'nezTorchere')
    f = vide('Flamme', tx, B + 3.7, tz); enfant(tour([(.0, 0), (.09, .06), (.1, .16), (.05, .36), (0, .52)], tx, B + 3.69, tz, 'braise', 14, 'flamme'), f)
    top = B + .23 + ch + cr * .45
    conduite([(cx, top - .03, cz), (cx, top + .3, cz), (cx, top + .3, tz), (cx + 1.0, top + .3, tz), (cx + 1.0, B + .3, tz), (tx - .05, B + .3, tz)], .07, 'acierC', 'gazTorchere')
    # D. réacteur à plastique : sphère sur pieds, moteur d'agitation dessus
    px, pz, py = -.3, -1.0, B + 1.75
    sphere(.52, px, py, pz, 'coque', 28, 16, 'spherePlastique'); cyl(.545, .09, px, py - .045, pz, V, 28, 0, 'ceintureSphere')
    for a in range(4): x, z = px + .4 * math.cos(a * math.pi / 2 + .78), pz + .4 * math.sin(a * math.pi / 2 + .78); cyl(.05, 1.62, x, B, z, 'graphite', 10, 0, 'piedSphere')
    cyl(.1, .16, px, py + .48, pz, 'graphite', 14, 0, 'colSphere')
    def agit(k, x, y, z):
        g = vide('Agitateur%d' % k, x, y, z); enfant(cyl(.035, .3, x, y - .02, z, 'acierC', 10, 0, 'arbre'), g)
        for s in (0, 1): enfant(box(.54 if s else .09, .07, .09 if s else .54, x, y + .07, z, 'orange', 0, 'croisillon'), g)
        for s in (-1, 1): box(.04, .36, .04, x + s * .31, y - .06, z, 'graphite', 0, 'montantMoteur')
        box(.68, .05, .24, x, y + .27, z, 'graphite', 0, 'ponceau'); cyl(.13, .26, x, y + .31, z, 'graphite', 16, 0, 'moteurAgit')
    box(.68, .06, .24, px, py + .6, pz, 'graphite', 0, 'plaqueMoteur'); agit(0, px, py + .66, pz)
    conduite([(cx + cr - .03, B + 2.55, cz), (px - .62, B + 2.55, cz), (px - .62, py, cz), (px - .44, py, cz)], .07, 'acierC', 'coupeMoyenne')
    # E. extrudeuse et presse : la vis pousse le plastique dans le moule, qui forme des bobines blanches ; un tapis les emmène
    lz = -1.0
    conduite([(px, py - .5, pz), (px, B + .72, pz)], .1, 'graphite', 'descentePlastique')
    box(.42, .42, .42, px, B + .34, lz, 'graphite', 0, 'teteVis'); cyl(.13, .75, px + .2, B + .56, lz, 'orange', 18, 0, 'fourreauVis', 'x')
    for x in (px, px + .7): box(.12, .4, .3, x, B, lz, 'graphite', 0, 'piedVis')
    mx = .85
    box(.5, .4, .62, mx, B, lz, 'graphite', 0, 'tableMoule')
    for s in (-1, 1): box(.12, 1.35, .1, mx, B + .3, lz + s * .3, 'coqueF', 0, 'colonnePresse')
    box(.46, .3, .74, mx, B + 1.5, lz, 'coqueF', 0, 'tetePresse'); cyl(.07, .34, mx, B + 1.2, lz, 'acierC', 12, 0, 'verinPresse')
    m = vide('Moule', mx, B + 1.0, lz); enfant(box(.4, .22, .46, mx, B + .98, lz, V, 0, 'moule'), m); enfant(cyl(.045, .3, mx, B + 1.18, lz, 'acierC', 12, 0, 'tigeMoule'), m)
    box(1.1, .06, .42, 1.6, B + .36, lz, 'graphite', 0, 'tapisPlastique')
    for x in (1.25, 1.85):
        for s in (-1, 1): box(.06, .37, .06, x, B, lz + s * .16, 'graphite', 0, 'piedTapis')
    b = vide('Bobines', mx, B + .42, lz)
    for k in range(3): enfant(cyl(.15, .22, mx + k * .5, B + .425, lz, 'plastique', 16, 0, 'bobine'), b)
    # F. réacteur à résine : cuve droite, agitateur, buse au-dessus du carrousel
    rx, rz, rr = -.45, .75, .45
    cyl(rr, 1.3, rx, B + .3, rz, 'coque', 26, 0, 'cuveResine'); cyl(rr + .03, .09, rx, B + 1.2, rz, V, 26, 0, 'cercleResine')
    for a in range(4): box(.09, .34, .09, rx + .32 * math.cos(a * math.pi / 2 + .78), B, rz + .32 * math.sin(a * math.pi / 2 + .78), 'graphite', 0, 'piedResine')
    box(.68, .06, .24, rx, B + 1.58, rz, 'graphite', 0, 'plaqueMoteur'); agit(1, rx, B + 1.64, rz)
    conduite([(cx + cr - .03, B + 1.35, cz + .15), (-1.25, B + 1.35, cz + .15), (-1.25, B + 1.35, rz), (rx - rr + .03, B + 1.35, rz)], .07, 'acierC', 'coupeLourde')
    # carrousel : 6 places ; 0 le magasin lâche un pot vide, 2 la buse le remplit, 4 il part vers le hall, 5 reste vide
    kx, kz, kr = .85, 1.1, .43; y = B + .46
    ang = lambda s: math.radians((4 - s) * 60); P = lambda s: (kx + kr * math.cos(ang(s)), kz - kr * math.sin(ang(s)))
    cyl(.14, .4, kx, B, kz, 'graphite', 18, 0, 'piedCarrousel')
    c = vide('Carrousel', kx, y, kz); enfant(cyl(.62, .06, kx, B + .4, kz, 'coqueF', 36, 0, 'plateau'), c); enfant(cyl(.1, .1, kx, B + .45, kz, 'orange', 6, 0, 'moyeu'), c)
    for s in range(6):
        x, z = P(s); p = vide('Pot%d' % s, x, y, z)
        enfant(tour([(.11, 0), (.14, .24), (.115, .24), (.1, .03), (0, .03)], x, y + .002, z, 'acierC', 16, 'pot'), p)
        r = vide('Resine%d' % s, x, y + .2, z); enfant(cyl(.112, .02, x, y + .19, z, 'resine', 16, 0, 'resinePot'), r); enfant(r, p); enfant(p, c)
    x, z = P(0); cyl(.17, .75, x, y + .42, z, 'coqueF', 18, 0, 'magasinPots'); cyl(.185, .07, x, y + .5, z, V, 18, 0, 'cercleMagasin')
    box(.08, 1.2, .08, x - .36, B, z, 'graphite', 0, 'poteauMagasin'); box(.22, .06, .07, x - .23, B + 1.1, z, 'graphite', 0, 'brasMagasin')
    x, z = P(2); conduite([(rx + rr - .03, B + 1.15, rz), (x, B + 1.15, rz), (x, B + 1.15, z)] if abs(z - rz) > .05 else [(rx + rr - .03, B + 1.15, rz), (x, B + 1.15, rz)], .06, 'acierC', 'versBuse')
    cyl(.09, .16, x, B + 1.03, z, 'graphite', 14, 0, 'corpsBuse')
    u = vide('Buse', x, B + .95, z); enfant(cyl(.04, .24, x, B + .86, z, 'acierC', 12, 0, 'buse'), u)
    j = vide('JetResine', x, B + .86, z); enfant(cyl(.022, .3, x, B + .56, z, 'resine', 10, 0, 'jetResine'), j)
    # tapis de sortie des pots et pot en route vers le hall
    x4, z4 = P(4)
    box(.75, .06, .4, 1.88, B + .4, kz, 'graphite', 0, 'tapisResine')
    for s in (-1, 1): box(.06, .41, .06, 1.7, B, kz + s * .15, 'graphite', 0, 'piedTapis')
    q = vide('PotSortie', x4, y, z4); enfant(tour([(.108, 0), (.138, .245), (.113, .245), (.1, .03), (0, .03)], x4, y + .004, z4, 'acierC', 16, 'pot'), q); enfant(cyl(.112, .02, x4, y + .195, z4, 'resine', 16, 0, 'resinePot'), q)
    # G. hall de sortie : contient les deux bouches, les deux tapis y entrent par la gauche
    hx, hw, hh, hd = 2.55, .9, 1.05, 3.7
    box(hw, hh, hd, hx, B, 0, 'coque', .02, 'hallSortie'); box(hw + .06, .1, hd + .06, hx, B + .78, 0, V, 0, 'bandeHall')
    for z in (lz, kz): _percer(hx - hw / 2, z, 1, B + .34, B + .76, .5, ep=.96, noms=('hallSortie',))
    dalles(6.16, 4.48, B)
    bouche(3.5, -1, '+x', False, .5, ('plastique', 'bloc')); bouche(3.5, 1, '+x', False, .5, ('resine', 'bloc'))

# ================================================================ foreuse détaillée (méthode des modèles, 22/12) : portique, tête coulissante, vis visible, bac, tapis incliné
# machine la plus nombreuse : boulons en normal map (rivet), mottes du tapis en un seul vide « MineraiTapis » qui avance d'un cran (TAPIS_FOR) et revient
def n_foreuse():
    B = socleC(3.86, 3.86); J = 'jaune'; ax, az = -.75, .3; zp = .78; H = 3.2
    # ---- A. cratère : terre retournée, fond sombre, éclats de minerai
    tour([(.6, 0), (.7, .05), (.6, .13), (.44, .06), (.4, .01), (0, .01)], ax, B - .003, az, 'terre', 20, 'cratere'); cyl(.41, .012, ax, B + .012, az, 'noir', 18, 0, 'fondCratere')
    for k, a in enumerate((.9, 2.2, 3.5, 5.1)): roc(.1, ax + .6 * math.cos(a), B + .07, az + .6 * math.sin(a), 'rocheF', seed=k + 60, sub=1, nom='roche')
    s = vide('MineraiSol', ax, B, az)
    for k in range(7): a = k * .9 + .3; enfant(roc((.09, .065, .08)[k % 3], ax + .57 * math.cos(a), B + .1, az + .57 * math.sin(a), 'minFer', seed=k + 2, sub=1, nom='eclat'), s)
    # ---- B. portique : montants boulonnés, crémaillères, jambes de force, traverse à projecteurs, rail conducteur (la tête y prend son courant)
    for sz in (-1, 1):
        z = az + sz * zp; f = z + sz * .08
        box(.2, H, .16, ax, B, z, 'coque', .02, 'montant'); box(.42, .12, .34, ax, B, z, 'graphite', .015, 'piedMontant'); box(.26, .14, .22, ax, B + .1, z, 'graphite', .01, 'sabotMontant')
        for y in (1.32, 2.95): box(.24, .12, .2, ax, B + y, z, 'graphite', .01, 'manchon')
        for y in (.5, .9, 1.8, 2.3, 2.7): rivet(ax - .05, B + y, f, 'z', .022); rivet(ax + .05, B + y, f, 'z', .022)
        poutre((ax - .75, B + .08, z), (ax - .08, B + 1.4, z), .1, .1, 'graphite', 'jambeForce'); box(.26, .1, .22, ax - .75, B, z, 'graphite', .01, 'piedForce')
        box(.04, 1.7, .08, ax + .11, B + 1.45, z, 'acierC', 0, 'cremaillere')
        o = box(.05, .035, .07, ax + .142, B + 1.49, z, 'acierC', 0, 'dentCrem'); reseau(o, 23, dy=.072)
        box(.06, .07, .16, ax + .19, B + H + .02, z - sz * .2, 'graphite', .005, 'projecteur'); box(.015, .045, .13, ax + .225, B + H + .032, z - sz * .2, 'chaud', 0, 'lampeProj')
    box(.34, .24, 2 * zp + .3, ax, B + H, az, 'graphite', .025, 'traverse'); box(.37, .07, 2 * zp + .33, ax, B + H + .14, az, J, .008, 'bandeTraverse')
    box(.24, .14, .4, ax, B + H + .23, az, 'coqueF', .02, 'pompeVerins'); voyant(ax, B + H + .25, az + .62)
    for sz in (-1, 1): conduite([(ax, B + H + .29, az + sz * .17), (ax, B + H + .29, az + sz * .4), (ax, B + H + .2, az + sz * .4)], .025, 'graphite', 'flexVerin')
    box(.05, 1.7, .05, ax - .125, B + 1.45, az - zp, 'cuivreBrut', 0, 'railConducteur')
    # ---- C. tête (vide Forage : descend de .5) et vis (vide Vis : tourne)
    y = B + 2.35; f = vide('Forage', ax, y, az); E = lambda o: enfant(o, f)
    E(box(.42, .3, 2 * zp - .2, ax, y - .08, az, 'graphite', .025, 'chariotTete')); E(box(.45, .09, 2 * zp - .3, ax, y + .02, az, J, .008, 'bandeTete'))
    E(cyl(.22, .46, ax, y + .22, az, 'coque', 22, .02, 'moteurTete')); E(cyl(.15, .06, ax, y + .67, az, 'graphite', 18, .01, 'capotMoteur'))
    for k in range(4): E(cyl(.237, .028, ax, y + .3 + k * .085, az, 'graphite', 22, 0, 'ailetteTete'))
    E(box(.12, .16, .14, ax + .25, y + .3, az, 'graphite', .01, 'boiteBornes')); E(cyl(.2, .1, ax, y - .17, az, 'graphite', 20, .01, 'mandrin')); E(cyl(.14, .1, ax, y - .26, az, J, 18, .008, 'bagueMandrin'))
    for sz in (-1, 1):
        E(box(.32, .26, .1, ax + .02, y - .06, az + sz * (zp - .135), 'acierC', .008, 'patin')); E(cyl(.032, .72, ax - .02, y + .2, az + sz * .4, 'acierC', 12, 0, 'verinTige'))
        E(cyl(.055, .05, ax - .02, y + .21, az + sz * .4, 'graphite', 12, .005, 'piedVerin')); cyl(.055, .6, ax - .02, B + H - .58, az + sz * .4, 'coqueF', 14, 0, 'verinCorps'); cyl(.066, .05, ax - .02, B + H - .6, az + sz * .4, 'graphite', 14, .005, 'nezVerin')
    E(box(.1, .1, .26, ax - .2, y + .03, az - zp + .19, 'graphite', .008, 'brasFrotteur')); E(box(.09, .12, .09, ax - .2, y + .02, az - zp + .02, 'cuivreBrut', .008, 'frotteur'))
    v = vide('Vis', ax, B, az); W = lambda o: enfant(o, v)
    W(cyl(.075, y - B - .33, ax, B + .1, az, 'acierC', 14, 0, 'arbreVis')); W(vis_sans_fin(ax, az, B + .1, B + 1.78, .06, .34, 4.25, 'acierC'))
    W(tour([(0, -.04), (.05, .04), (.1, .12), (.1, .17), (0, .17)], ax, B, az, 'graphite', 12, 'pointeVis'))
    for k in range(3): a = k * 2.094; W(poutre((ax + .17 * math.cos(a) * .4, B + .1, az + .17 * math.sin(a) * .4), (ax + .2 * math.cos(a), B + .02, az + .2 * math.sin(a)), .06, .05, 'orange', 'dentVis'))
    enfant(v, f)
    # ---- D. bac de collecte : anneau autour de la vis, tenu aux montants ; goulotte à joues
    yb = B + 1.12
    tour([(.4, 0), (.4, .02), (.54, .3), (.5, .3), (.37, .05), (.37, 0)], ax, yb, az, J, 26, 'bacCollecte'); tore(.52, .022, ax, yb + .3, az, 'graphite', 26, 5, 'levreBac'); tore(.4, .025, ax, yb + .012, az, 'graphite', 26, 5, 'levreBas')
    for sz in (-1, 1): box(.14, .1, zp - .42, ax, yb + .08, az + sz * (zp + .42) / 2, 'graphite', .01, 'brasBac')
    g = vide('MineraiBac', ax, yb, az)
    for k in range(10): a = k * .628; enfant(roc(.06, ax + .41 * math.cos(a), yb + .24, az + .41 * math.sin(a), 'minFer', seed=k + 20, sub=1, nom='grainBac'), g)
    bz = .5; A = (-.12, B + .98, bz); Z = (1.18, BH + .02, bz); g0, g1 = (ax + .42, yb + .11, az + .1), (A[0] + .1, A[1] + .13, bz)
    poutre(g0, g1, .28, .035, J, 'goulotte')
    for s_ in (-1, 1): poutre((g0[0] - .012, g0[1] + .056, g0[2] + s_ * .135), (g1[0], g1[1] + .05, g1[2] + s_ * .135), .025, .11, J, 'joueGoulotte')
    # ---- E. tapis incliné : longerons, rouleaux, moteur, pieds ; mottes
    poutre((A[0], A[1] - .04, bz), (Z[0], Z[1] - .04, bz), .4, .05, 'graphite', 'bandeInclinee')
    for s_ in (-1, 1): poutre((A[0], A[1] - .02, bz + s_ * .235), (Z[0], Z[1] - .02, bz + s_ * .235), .045, .15, 'coque', 'longeron')
    cyl(.05, .56, A[0] - .01, A[1] - .045, bz - .28, 'acierC', 14, 0, 'rouleauTete', 'z'); cyl(.075, .14, A[0] - .01, A[1] - .045, bz + .27, 'graphite', 14, .01, 'moteurTapis', 'z')
    for x in (.1, .55):
        h = A[1] - .1 - (x - A[0]) * .4 / 1.3 - B
        for s_ in (-1, 1): box(.07, h, .07, x, B, bz + s_ * .2, 'graphite', 0, 'piedTapis')
        box(.05, .05, .4, x, B + .2, bz, 'graphite', 0, 'traversePied')
    m = vide('MineraiTapis', A[0], A[1], bz)
    for k in range(5):                                             # mottes toutes pareilles : un cran plus loin, l'image est la même
        t = k / 5; x, yy = A[0] + t * (Z[0] - A[0]), A[1] + t * (Z[1] - A[1])
        for j, (dx_, dz, r) in enumerate(((0, .03, .095), (.09, -.08, .07), (-.08, -.06, .065))): enfant(roc(r, x + dx_, yy + .025 - dx_ * .3, bz + dz, 'minFer', seed=j + 40, sub=1, nom='motte'), m)
    # ---- F. caisson de sortie : plus large que la bouche ; ouverture encadrée, toit équipé
    hx, hw, hh = 1.2, .6, 1.12; xg = hx - hw / 2; Yh = B + hh
    corps(hw, hh, 1.6, hx, B, bz, J, yb=.24)
    _percer(xg, bz, 1, B + .45, B + .86, .54, ep=.7, noms=('coqueC',))
    for s_ in (-1, 1): box(.08, .5, .05, xg - .01, B + .41, bz + s_ * .285, 'graphite', .008, 'cadreOuv')
    box(.09, .05, .64, xg - .014, B + .845, bz, 'graphite', .008, 'linteauOuv')
    box(hw - .14, .05, 1.46, hx, Yh - .015, bz, 'graphite', .015, 'toitCaisson'); grille_toit(hx, Yh + .03, bz - .35, .34, .5, 4); box(.3, .13, .34, hx, Yh + .03, bz + .3, 'coqueF', .02, 'boitierToit'); voyant(hx - .1, Yh + .04, bz + .62)
    ouies(hx, B + .5, bz + .81, 3, 'x', .3)
    # ---- G. groupe électrique : porte, écran, ventilateur, chemin de câble jusqu'au rail conducteur ; tiges de rechange
    gx, gz = -.55, -1.35; gh = .95; Yg = B + gh; Zg = gz + .375
    corps(1.5, gh, .75, gx, B, gz, J, yb=.24)
    box(1.36, .05, .61, gx, Yg - .015, gz, 'graphite', .015, 'toitGroupe'); ventilo(gx - .4, Yg + .03, gz, .19, 0, 'ventGroupe'); grille_toit(gx + .45, Yg + .03, gz, .4, .4, 4)
    box(.34, .4, .03, gx + .5, B + .24, Zg + .01, 'coqueF', .008, 'porteGroupe'); box(.03, .1, .03, gx + .38, B + .4, Zg + .03, 'graphite', 0, 'poigneeGroupe'); box(.2, .12, .02, gx + .5, B + .47, Zg + .03, 'cyan', 0, 'ecranGroupe')
    ouies(gx, B + .45, gz - .38, 3, 'x', .8)
    ouies(gx + .755, B + .48, gz, 3, 'z', .4)
    conduite([(ax + .02, Yg - .02, gz), (ax + .02, B + 1.24, gz), (ax + .02, B + 1.24, az - zp - .06)], .045, 'graphite', 'cablePuissance')
    for x in (.62, 1.5): box(.08, .5, .5, x, B, -1.35, 'graphite', .01, 'ratelier'); box(.05, .1, .06, x, B + .49, -1.35, J, .005, 'cale')
    for z in (-1.48, -1.22): cyl(.05, 1.05, .5, B + .56, z, 'acierC', 14, 0, 'tigeRechange', 'x'); cyl(.066, .11, .49, B + .56, z, 'graphite', 14, .005, 'embout', 'x'); cyl(.066, .11, 1.45, B + .56, z, 'graphite', 14, .005, 'emboutB', 'x')
    garde_corps([(-1.68, 1.5), (-.15, 1.5)], B, .38, J, .018)
    coins(1.63, 1.63, B + .006, l=.7, l2=.6); dalles(3.3, 3.3, B)
    bouche(2, .5, '+x', False, .5, ('minFer', 'roc'))

# ================================================================ foreuse, ébauche (volumes simples, 22/12) : on voit enfin la vis forer
# comment ça marche : la tête coulisse le long de deux montants et fait tourner la vis, qui descend dans le gisement ; les spires remontent
# le minerai jusqu'au bac de collecte ; il glisse sur le tapis incliné et entre dans le caisson de sortie. Le groupe électrique, derrière, alimente la tête.
# Tout le minerai est en 'minFer' dans des vides « Minerai… » : le jeu le teinte selon le gisement (b.res).
def n_foreuse_bloc():
    B = socleC(3.86, 3.86); J = 'jaune'
    ax, az = -.75, .3
    # A. cratère : terre retournée, fond sombre, éclats de minerai
    tour([(.62, 0), (.7, .05), (.58, .12), (.44, .06), (.4, .01), (0, .01)], ax, B - .003, az, 'terre', 22, 'cratere'); cyl(.41, .012, ax, B + .012, az, 'noir', 20, 0, 'fondCratere')
    s = vide('MineraiSol', ax, B, az)
    for k in range(8): a = k * .785 + .3; enfant(roc((.09, .065, .08)[k % 3], ax + .58 * math.cos(a), B + .1, az + .58 * math.sin(a), 'minFer', seed=k + 2, sub=1, nom='eclat'), s)
    # B. montants, traverse, pieds
    zp = .78; H = 3.2
    for sz in (-1, 1):
        box(.2, H, .16, ax, B, az + sz * zp, 'coque', .02, 'montant'); box(.4, .12, .32, ax, B, az + sz * zp, 'graphite', .01, 'piedMontant')
        poutre((ax - .75, B + .05, az + sz * zp), (ax - .08, B + 1.5, az + sz * zp), .1, .1, 'graphite', 'jambeForce'); box(.24, .1, .2, ax - .75, B, az + sz * zp, 'graphite', 0, 'piedForce')
        box(.05, 1.75, .06, ax + .11, B + 1.4, az + sz * zp, 'acierC', 0, 'rail')
    box(.34, .24, 2 * zp + .3, ax, B + H, az, 'graphite', .02, 'traverse'); box(.36, .08, 2 * zp + .32, ax, B + H + .08, az, J, 0, 'bandeTraverse')
    # C. tête de forage (vide Forage, descend de .5) et vis (vide Vis, tourne)
    y = B + 2.35; f = vide('Forage', ax, y, az)
    enfant(box(.42, .34, 2 * zp - .2, ax, y - .1, az, 'graphite', .02, 'chariotTete'), f); enfant(box(.46, .1, 2 * zp - .22, ax, y + .02, az, J, 0, 'bandeTete'), f)
    enfant(cyl(.24, .5, ax, y + .24, az, 'coqueF', 22, .02, 'moteurTete'), f); enfant(cyl(.2, .14, ax, y - .24, az, 'graphite', 20, 0, 'mandrin'), f)
    for sz in (-1, 1): enfant(box(.3, .26, .1, ax + .02, y - .06, az + sz * (zp - .13), 'acierC', 0, 'patin'), f)
    v = vide('Vis', ax, B, az)
    enfant(cyl(.075, y - B + .04, ax, B - .2, az, 'acierC', 14, 0, 'arbreVis'), v); enfant(vis_sans_fin(ax, az, B - .15, B + 1.75, .06, .34, 4.5, 'acierC'), v); enfant(v, f)
    for sz in (-1, 1): cyl(.055, .6, ax - .02, B + H - .58, az + sz * .4, 'graphite', 12, 0, 'verinCorps'); enfant(cyl(.032, .72, ax - .02, y + .2, az + sz * .4, 'acierC', 10, 0, 'verinTige'), f)
    # D. bac de collecte : anneau ouvert autour de la vis, tenu aux montants ; goulotte vers le tapis
    yb = B + 1.12
    tour([(.4, 0), (.4, .02), (.54, .3), (.5, .3), (.37, .05), (.37, 0)], ax, yb, az, J, 26, 'bacCollecte')
    for sz in (-1, 1): box(.12, .1, zp - .42, ax, yb + .08, az + sz * (zp + .42) / 2, 'graphite', 0, 'brasBac')
    g = vide('MineraiBac', ax, yb, az)
    for k in range(9): a = k * .698; enfant(roc(.085, ax + .44 * math.cos(a), yb + .19, az + .44 * math.sin(a), 'minFer', seed=k + 20, sub=1, nom='grainBac'), g)
    bz = .5; A = (-.12, B + .98, bz); Z = (1.18, BH + .02, bz)
    poutre((ax + .42, yb + .13, az + .1), (A[0] + .1, A[1] + .12, bz), .3, .05, J, 'goulotte')
    # E. tapis incliné et ses mottes
    poutre((A[0], A[1] - .04, bz), (Z[0], Z[1] - .04, bz), .42, .06, 'graphite', 'bandeInclinee')
    for sz in (-1, 1): poutre((A[0], A[1] - .02, bz + sz * .24), (Z[0], Z[1] - .02, bz + sz * .24), .05, .16, 'coque', 'longeron')
    for sz in (-1, 1): box(.08, A[1] - B - .15, .08, .1, B, bz + sz * .2, 'graphite', 0, 'piedTapis')
    for k in range(5):
        t = k / 5; x, yy = A[0] + t * (Z[0] - A[0]), A[1] + t * (Z[1] - A[1]); m = vide('Minerai%d' % k, x, yy, bz)
        for j, (dx, dz, r) in enumerate(((0, .03, .095), (.09, -.07, .07), (-.07, -.05, .065))): enfant(roc(r, x + dx, yy + .025 - dx * .28, bz + dz, 'minFer', seed=k * 3 + j + 40, sub=1, nom='motte'), m)
    # F. caisson de sortie : plus large que la bouche, ouvert à gauche pour le tapis
    hx, hw = 1.2, .6; hh = 1.12
    box(hw, hh, 1.6, hx, B, bz, 'coque', .02, 'caissonSortie'); box(hw + .06, .1, 1.66, hx, B + .86, bz, J, 0, 'bandeCaisson')
    _percer(hx - hw / 2, bz, 1, B + .45, B + .855, .52, ep=.7, noms=('caissonSortie',))
    # G. groupe électrique derrière, câble en chaîne jusqu'à la tête ; tiges de rechange au râtelier
    gx, gz = -.55, -1.35
    box(1.5, .95, .75, gx, B, gz, 'coque', .02, 'groupe'); box(1.56, .1, .81, gx, B + .66, gz, J, 0, 'bandeGroupe'); box(.5, .16, .4, gx - .3, B + .94, gz, 'graphite', 0, 'grilleGroupe')
    conduite([(ax + .02, B + .93, gz), (ax + .02, B + 1.3, gz), (ax + .02, B + 1.3, az - zp - .06)], .05, 'graphite', 'cablePuissance')
    for x in (.62, 1.5): box(.08, .5, .5, x, B, -1.35, 'graphite', 0, 'ratelier')
    for z in (-1.48, -1.22): cyl(.05, 1.15, .5, B + .56, z, 'acierC', 12, 0, 'tigeRechange', 'x')
    dalles(3.3, 3.3, B)
    bouche(2, .5, '+x', False, .5, ('minFer', 'roc'))

# ================================================================ géothermie détaillée (méthode des modèles, 23/12) : puits, séparateur, turbine sous verrière, aérocondenseur, réinjection
def arrondi(pts, R=.16, n=4):
    """coins d'une conduite remplacés par des coudes : n segments par coude, R au plus la moitié du plus court côté"""
    out = [pts[0]]
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        u, v = Vector(a) - Vector(b), Vector(c) - Vector(b); r = min(R, u.length * .48, v.length * .48)
        p, q = Vector(b) + u.normalized() * r, Vector(b) + v.normalized() * r
        for k in range(n + 1): t = k / n; out.append(tuple(p * (1 - t) ** 2 + Vector(b) * 2 * t * (1 - t) + q * t ** 2))
    return out + [pts[-1]]

def volantV(x, y, z, axe='y', r=.12):
    """volant de vanne orange : tige, jante, deux rayons (y : tige verticale ; x : tige vers la droite)"""
    if axe == 'y':
        cyl(.022, .175, x, y, z, 'acierC', 8, 0, 'tigeVolant'); tore(r, .02, x, y + .15, z, 'orange', 16, 5, 'volant')
        box(r * 2, .022, .03, x, y + .139, z, 'orange', 0, 'rayon'); box(.03, .018, r * 2, x, y + .141, z, 'orange', 0, 'rayon')
    else:
        cyl(.022, .213, x, y, z, 'acierC', 8, 0, 'tigeVolant', 'x'); tore(r, .02, x + .19, y, z, 'orange', 16, 5, 'volant', 'x')
        box(.022, r * 2, .03, x + .19, y - r, z, 'orange', 0, 'rayon'); box(.018, .03, r * 2, x + .19, y - .015, z, 'orange', 0, 'rayon')

def n_geothermie():
    B = socleC(4.86, 4.86); J = 'sarcelle'
    # ---- A. source chaude, puits de production planté dedans : massif, brides boulonnées, vanne, manomètre
    px, pz = -1.55, 1.2
    cyl(.6, .03, px, B - .005, pz, 'eau', 28, 0, 'eauSource')
    for k in range(13): a = k * 2 * math.pi / 13; roc(.14 + .03 * (k % 3), px + .64 * math.cos(a), B + .03, pz + .64 * math.sin(a), 'rocheC', seed=k + 20, sub=1, nom='pierreSource')
    tour([(.27, 0), (.27, .1), (.2, .18), (0, .18)], px, B, pz, 'graphite', 20, 'massifPuits')
    tour([(.12, 0), (.12, .22), (.15, .28), (.15, .4), (.12, .46), (.1, .9)], px, B + .15, pz, 'coqueF', 18, 'fut')
    for y in (.27, .64, .93):
        cyl(.175, .07, px, B + y, pz, 'graphite', 18, .006, 'brideFut')
        for k in range(8): a = k * math.pi / 4; sphere(.018, px + .15 * math.cos(a), B + y + .072, pz + .15 * math.sin(a), 'acierC', 6, 4, 'detBoulon')
    volantV(px + .1, B + .5, pz, 'x'); manometre(px, B + .8, pz + .1, '+z'); cyl(.07, .012, px, B + .8, pz + .155, 'blanc', 16, 0, 'cadran', 'z'); box(.012, .05, .008, px + .012, B + .8, pz + .168, 'orange', 0, 'aiguille'); vide('FumeeV0', px, B + .3, pz)
    # ---- B. mélange d'eau et de vapeur vers le séparateur
    sx, sz = -1.55, -1.35; ye = B + 1.17
    conduite(arrondi([(px, B + .98, pz), (px, ye, pz), (px, ye, sz + .3)], .17), .1, 'coque', 'melange')
    for z in (.95, -.82): cyl(.112, .07, px, ye, z, J, 18, 0, 'bagueMel', 'z')
    for z in (.45, -.45):
        box(.2, .04, .2, px, B, z, 'graphite', 0, 'platine'); box(.08, ye - B - .13, .08, px, B + .03, z, 'graphite', 0, 'piedConduite'); box(.26, .05, .12, px, ye - .125, z, 'graphite', .006, 'selle')
    # ---- C. séparateur : jupe à quatre pieds, trou d'homme, niveau, balcon et échelle
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2; x, z = sx + .33 * math.cos(a), sz + .33 * math.sin(a)
        poutre((x, B, z), (x, B + .9, z), .08, .08, 'graphite', 'piedSep'); box(.18, .035, .18, x, B, z, 'graphite', 0, 'platineSep')
    for k in range(4):
        a, b = math.pi / 4 + k * math.pi / 2, math.pi / 4 + (k + 1) * math.pi / 2
        poutre((sx + .33 * math.cos(a), B + .36, sz + .33 * math.sin(a)), (sx + .33 * math.cos(b), B + .36, sz + .33 * math.sin(b)), .04, .04, 'graphite', 'ceintureSep')
    tour([(0, 0), (.12, 0), (.12, .12), (.42, .5), (.42, 1.75), (.39, 1.84), (.3, 1.93), (.12, 2.0), (.12, 2.06), (0, 2.06)], sx, B + .2, sz, 'coque', 30, 'separateur')
    cyl(.434, .13, sx, B + 1.7, sz, J, 30, 0, 'bandeSep')
    for y in (.72, 1.35): cyl(.428, .025, sx, B + y, sz, 'graphite', 30, 0, 'cercleSep')
    cyl(.15, .08, sx - .47, B + 1.52, sz, 'graphite', 18, .008, 'trouHomme', 'x'); box(.03, .04, .2, sx - .485, B + 1.5, sz, 'acierC', 0, 'poigneeTH')
    a = .9; nx, nz = sx + .455 * math.cos(a), sz + .455 * math.sin(a)                       # niveau d'eau : tube et sa partie pleine
    cyl(.026, .5, nx, B + .8, nz, 'blanc', 10, 0, 'niveau'); cyl(.03, .2, nx, B + .8, nz, 'bleu', 10, 0, 'niveauEau')
    for y in (.8, 1.28): box(.09, .05, .09, nx - .012, B + y, nz - .012, 'graphite', 0, 'attacheNiveau', ry=-a)
    bx = -2.2; yb = B + 1.22
    box(.44, .05, .72, bx, yb, sz, 'graphite', .006, 'balcon')
    for z in (sz - .3, sz + .3): poutre((bx - .19, B, z), (bx - .19, yb, z), .055, .055, 'graphite', 'piedBalcon')
    garde_corps([(bx + .2, sz - .34), (bx - .2, sz - .34), (bx - .2, sz + .32)], yb + .05, .36, 'jaune', .014)
    echelle(bx + .01, sz + .39, B, yb + .1, 'z', cage=False, m='acierC')
    # ---- D. vapeur sèche : du haut du séparateur au coffre de la turbine, vanne d'admission
    ty, tz = B + .98, .05; yv = B + 1.75; vx = -.88
    conduite(arrondi([(sx, B + 2.2, sz), (sx, B + 2.5, sz), (vx, B + 2.5, sz), (vx, yv, sz), (vx, yv, tz), (-.12, yv, tz), (-.12, B + 1.4, tz)], .2), .1, 'coque', 'vapeur')
    for z in (-1.0, -.3): cyl(.112, .07, vx, yv, z, J, 18, 0, 'bagueVap', 'z')
    box(.2, .04, .2, vx, B, -.55, 'graphite', 0, 'platine'); box(.08, yv - B - .13, .08, vx, B + .03, -.55, 'graphite', 0, 'piedVapeur'); box(.26, .05, .12, vx, yv - .125, -.55, 'graphite', .006, 'selle')
    cyl(.15, .14, -.62, yv, tz, 'graphite', 18, .01, 'corpsVanne', 'x'); volantV(-.55, yv + .13, tz)
    # ---- E. turbine : massif, demi-carter à bride, coffre à vapeur, rotor (vide Turbine), arceaux et verrière (vide Verriere : transparente dans le jeu)
    box(2.45, .32, 1.15, .95, B, tz, 'coqueF', .02, 'massifTurbine'); box(2.5, .06, 1.2, .95, B + .31, tz, 'graphite', .01, 'chapeMassif')
    box(1.42, .47, 1.08, .62, B + .36, tz, 'coque', .03, 'carterBas'); box(1.46, .08, 1.18, .62, B + .8, tz, J, .008, 'bandeCarter')
    for k in range(8):
        for s in (-1, 1): rivet(-.02 + k * .183, B + .88, tz + s * .56, 'y', .02)
    for x in (.12, .62, 1.12): box(.05, .42, .06, x, B + .37, tz + .55, 'graphite', .005, 'nervure')
    ouies(.37, B + .58, tz + .545, 3, 'x', .3); ouies(.87, B + .58, tz + .545, 3, 'x', .3)
    box(.3, .54, .5, -.12, B + .86, tz, 'coque', .03, 'coffreVapeur'); box(.33, .06, .53, -.12, B + 1.14, tz, 'graphite', .006, 'bandeCoffre')
    t = vide('Turbine', .7, ty, tz); W = lambda o: enfant(o, t)
    W(cyl(.075, 1.6, -.02, ty, tz, 'acierC', 14, 0, 'arbreTurbine', 'x'))
    for k in range(5):
        r = .24 + k * .06; x = .2 + k * .24
        W(cyl(r * .74, .07, x - .035, ty, tz, 'graphite', 22, 0, 'disque', 'x')); W(cyl(r * .45, .12, x - .06, ty, tz, 'acierC', 16, 0, 'moyeu', 'x'))
        for j in range(16):                                         # aubes vrillées : inclinées sur l'axe comme celles d'une vraie turbine
            a = j * math.pi / 8; c, s = math.cos(a), math.sin(a); e = .035
            P = [(x + d, ty + q * r * c - d * e / .045 * s * .9 + w * -s * .008, tz + q * r * s + d * e / .045 * c * .9 + w * c * .008) for q in (.7, 1) for d in (-.045, .045) for w in (-1, 1)]
            W(enveloppe(P, 'acierC', 'aube'))
    A = [(B + .87, tz - .54), (B + 1.2, tz - .53), (B + 1.45, tz - .4), (B + 1.6, tz - .17), (B + 1.6, tz + .17), (B + 1.45, tz + .4), (B + 1.2, tz + .53), (B + .87, tz + .54)]
    for x in (.1, .72, 1.31):
        tube([(x, y, z) for y, z in A], .032, 'graphite', 'arceau', 1)
        for z in (-.54, .54): box(.13, .04, .1, x, B + .875, tz + z * .99, 'graphite', 0, 'piedArceau')
    g = vide('Verriere', .7, B + .87, tz)
    for x in (.41, 1.015):
        for p, q in zip(A, A[1:]): enfant(ailette(x, .54 if x < .5 else .51, p, q, .012, 'vitre', 'verre'), g)
    # ---- F. alternateur : paliers, carcasse à ailettes, bandeau, boîte à bornes
    box(.09, .3, .3, 1.38, B + .84, tz, 'graphite', .01, 'palier')
    cyl(.4, .62, 1.47, ty, tz, 'coque', 28, .03, 'alternateur', 'x'); cyl(.3, .05, 2.08, ty, tz, 'graphite', 24, .01, 'flasqueAlt', 'x')
    for k in range(3): cyl(.418, .025, 1.56 + k * .07, ty, tz, 'graphite', 28, 0, 'ailetteAlt', 'x')
    cyl(.416, .13, 1.82, ty, tz, J, 28, 0, 'bandeAlt', 'x')
    for k in range(3): box(.02, .03, .4 - .1 * abs(k - 1), 2.135, ty - .115 + k * .1, tz, 'grille', 0, 'grilleAlt')
    box(.56, .28, .62, 1.78, B + .36, tz, 'graphite', .015, 'berceauAlt'); box(.6, .3, .14, 1.62, B + .86, tz + .4, 'graphite', .015, 'boiteBornes')
    # ---- G. aérocondenseur : pieds contreventés, faisceau à ailettes, deux ventilateurs, échelle ; la vapeur détendue arrive par dessous
    ax, az, ah = 1.05, -1.5, 1.35
    for x in (-.98, .98):
        for z in (-.5, .5): box(.1, ah, .1, ax + x, B, az + z, 'graphite', 0, 'piedAero'); box(.2, .04, .2, ax + x, B, az + z, 'graphite', 0, 'platineAero')
        poutre((ax + x, B + .25, az - .45), (ax + x, B + ah - .1, az + .45), .045, .045, 'graphite', 'contrevent')
    poutre((ax - .93, B + ah - .45, az - .5), (ax - .5, B + ah + .01, az - .5), .05, .05, 'graphite', 'jambette'); poutre((ax + .93, B + ah - .45, az - .5), (ax + .5, B + ah + .01, az - .5), .05, .05, 'graphite', 'jambette')
    box(2.2, .42, 1.2, ax, B + ah, az, 'coque', .025, 'caissonAero'); box(2.25, .09, 1.25, ax, B + ah + .3, az, J, .008, 'bandeAero')
    for s in (-1, 1):
        box(2.0, .24, .02, ax, B + ah + .035, az + s * .602, 'noir', 0, 'fondFaisceau'); o = box(.03, .23, .035, ax - .96, B + ah + .04, az + s * .618, 'acierC', 0, 'ailetteAero'); reseau(o, 25, dx=.08)
    for k in range(2): ventilo(ax - .53 + k * 1.06, B + ah + .41, az, .42, k, 'aero')
    conduite(arrondi([(1.05, B + .6, tz - .52), (1.05, B + .6, az), (1.05, B + ah + .02, az)], .3), .19, 'coque', 'echappement'); cyl(.205, .08, 1.05, B + .6, -.85, J, 22, 0, 'bagueEch', 'z')
    echelle(ax + 1.14, az, B, B + ah + .42, 'x', cage=False, m='acierC')
    # ---- H. l'eau, en bleu : fond du séparateur et condenseur, pompe, puits de réinjection
    ry = B + .13; wx = -.56; qx, qz = .12, 1.75
    conduite(arrondi([(sx, B + .24, sz), (sx, ry, sz), (wx, ry, sz), (wx, ry, qz), (qx - .1, ry, qz)], .14), .06, 'bleu', 'eauReinjection')
    conduite(arrondi([(.2, B + ah + .02, -1.2), (.2, ry, -1.2), (wx + .04, ry, -1.2)], .14), .05, 'bleu', 'eauCondenseur'); cyl(.085, .13, wx, ry, -1.265, 'graphite', 14, .006, 'teReinj', 'z')
    for z in (-.7, 1.2): box(.2, .08, .08, wx, B, z, 'graphite', 0, 'supportEau')
    box(.24, .05, .62, wx, B, .42, 'graphite', .006, 'chassisPompe'); cyl(.125, .16, wx, ry + .03, .14, 'bleu', 20, .01, 'pompe', 'z'); cyl(.1, .3, wx, ry + .03, .32, 'coqueF', 18, .01, 'moteurPompe', 'z')
    for k in range(3): cyl(.108, .02, wx, ry + .03, .38 + k * .08, 'graphite', 18, 0, 'ailettePompe', 'z')
    cyl(.26, .07, qx, B, qz, 'graphite', 20, .008, 'dalleReinj'); tour([(.12, 0), (.12, .2), (.145, .26), (.145, .36), (.12, .42), (.12, .6)], qx, B + .06, qz, 'bleu', 18, 'futReinj')
    for y in (.26, .63):
        cyl(.17, .06, qx, B + y, qz, 'graphite', 18, .006, 'brideReinj')
        for k in range(8): a = k * math.pi / 4; sphere(.018, qx + .145 * math.cos(a), B + y + .062, qz + .145 * math.sin(a), 'acierC', 6, 4, 'detBoulon')
    volantV(qx, B + .68, qz); manometre(qx, B + .46, qz + .125, '+z'); cyl(.07, .012, qx, B + .46, qz + .18, 'blanc', 16, 0, 'cadran', 'z'); box(.012, .05, .008, qx + .012, B + .46, qz + .193, 'orange', 0, 'aiguille')
    # ---- I. transformateur : cuve à ailettes, conservateur, isolateurs, câbles ; clôture ; armoire de commande
    gx, gz = 1.55, 1.5
    box(.8, .06, .55, gx, B, gz, 'graphite', .008, 'chassisTr'); box(.72, .54, .4, gx, B + .05, gz, 'coqueF', .02, 'transfo'); box(.78, .05, .46, gx, B + .58, gz, 'graphite', .01, 'couvercleTr')
    for s in (-1, 1): o = box(.03, .4, .09, gx - .3, B + .1, gz + s * .235, 'graphite', 0, 'ailetteTr'); reseau(o, 9, dx=.075)
    for x in (-.28, .28): box(.05, .1, .08, gx + x, B + .62, gz - .13, 'graphite', 0, 'supportCons')
    cyl(.075, .7, gx - .35, B + .77, gz - .13, 'coque', 16, .01, 'conservateur', 'x')
    for k in range(3):
        x = gx - .22 + k * .22; cyl(.03, .3, x, B + .62, gz + .08, 'cuivre', 10, 0, 'borneTr')
        for j in range(3): cyl(.058 - j * .006, .03, x, B + .66 + j * .065, gz + .08, 'cuivre', 12, 0, 'jupeIsolateur')
        conduite(arrondi([(x, B + .9, gz + .08), (x, B + 1.06, gz + .08), (x, B + 1.06, tz + .45)], .1, 3), .017, 'noir', 'cableTr')
    garde_corps([(gx - .55, gz + .42), (gx + .55, gz + .42), (gx + .55, gz - .5)], B, .42, 'jaune', .016)
    box(.36, .72, .26, .72, B, 1.78, 'coque', .02, 'armoire'); box(.4, .05, .3, .72, B + .71, 1.78, 'graphite', .008, 'toitArmoire'); box(.22, .14, .02, .72, B + .46, 1.912, 'cyan', 0, 'ecranArmoire'); box(.03, .1, .03, .84, B + .28, 1.92, 'graphite', 0, 'poigneeArmoire')
    voyant(sx + .2, B + 2.13, sz + .15); voyant(.72, B + .76, 1.78)
    coins(2.13, 2.13, B + .006, .6, .5); dalles(4.3, 4.3, B)

# ================================================================ géothermie, ébauche (5 × 5) : puits dans la source, séparateur, turbine à découvert, aérocondenseur, réinjection
def n_geothermie_bloc():
    B = socleC(4.86, 4.86); J = 'sarcelle'
    # A. source chaude et puits de production planté dedans
    px, pz = -1.55, 1.2
    cyl(.6, .03, px, B - .005, pz, 'eau', 24, 0, 'eauSource')
    for k in range(13): a = k * 2 * math.pi / 13; roc(.14 + .03 * (k % 3), px + .64 * math.cos(a), B + .03, pz + .64 * math.sin(a), 'rocheC', seed=k + 20, sub=1, nom='pierreSource')
    cyl(.24, .16, px, B, pz, 'graphite', 18, 0, 'massifPuits'); cyl(.11, .96, px, B + .15, pz, 'graphite', 16, 0, 'fut')
    for y in (.3, .62, .94): cyl(.16, .07, px, B + y, pz, 'graphite', 16, 0, 'brideFut')
    cyl(.03, .2, px + .1, B + .8, pz, 'acierC', 10, 0, 'axeVolant', 'x'); tore(.13, .022, px + .3, B + .8, pz, 'orange', 16, 5, 'volant', 'x'); box(.03, .26, .03, px + .29, B + .67, pz, 'orange', 0, 'rayonVolant')
    vide('FumeeV0', px, B + .3, pz)
    # B. eau et vapeur mêlées vers le séparateur (cyclone vertical) : la vapeur sort en haut, l'eau en bas
    sx, sz = -1.55, -1.35; ye = B + 1.17
    conduite([(px, B + 1.0, pz), (px, ye, pz), (px, ye, sz + .3)], .1, 'coque', 'melange')
    for z in (.45, -.45): poutre((px, B, z), (px, ye - .08, z), .08, .08, 'graphite', 'piedConduite')
    for k in range(4): a = math.pi / 4 + k * math.pi / 2; poutre((sx + .33 * math.cos(a), B, sz + .33 * math.sin(a)), (sx + .33 * math.cos(a), B + .9, sz + .33 * math.sin(a)), .08, .08, 'graphite', 'piedSep')
    tour([(0, 0), (.12, 0), (.12, .12), (.42, .5), (.42, 1.75), (.3, 1.95), (.12, 2.03), (0, 2.03)], sx, B + .2, sz, 'coque', 26, 'separateur'); cyl(.435, .12, sx, B + 1.6, sz, J, 26, 0, 'bandeSep')
    # C. vapeur sèche : du haut du séparateur au coffre de la turbine
    ty, tz = B + .98, .05; yv = B + 1.75
    conduite([(sx, B + 2.18, sz), (sx, B + 2.45, sz), (-.95, B + 2.45, sz), (-.95, yv, sz), (-.95, yv, tz), (-.12, yv, tz), (-.12, B + 1.38, tz)], .1, 'coque', 'vapeur')
    poutre((-.95, B, -.5), (-.95, yv - .08, -.5), .08, .08, 'graphite', 'piedVapeur')
    # D. turbine : massif, demi-carter bas, rotor à découvert (vide Turbine, tourne autour de x), arceaux ; alternateur au bout de l'arbre
    box(2.45, .36, 1.15, .95, B, tz, 'coqueF', .02, 'massifTurbine')
    box(1.42, .52, 1.12, .62, B + .35, tz, 'coque', .02, 'carterBas'); box(1.46, .08, 1.16, .62, B + .8, tz, J, 0, 'bandeCarter'); box(.3, .56, .5, -.12, B + .84, tz, 'coque', .02, 'coffreVapeur')
    t = vide('Turbine', .7, ty, tz); W = lambda o: enfant(o, t)
    W(cyl(.075, 1.6, -.02, ty, tz, 'acierC', 14, 0, 'arbreTurbine', 'x'))
    for k in range(5):
        r = .24 + k * .06; x = .2 + k * .24
        W(cyl(r * .74, .07, x - .035, ty, tz, 'graphite', 24, 0, 'disque', 'x'))
        for j in range(16): a = j * math.pi / 8; W(poutre((x, ty + r * .7 * math.cos(a), tz + r * .7 * math.sin(a)), (x, ty + r * math.cos(a), tz + r * math.sin(a)), .09, .055, 'acierC', 'aube'))
    for x in (.32, .8, 1.28):
        P = [(x, B + .85, tz - .54), (x, B + 1.25, tz - .52), (x, B + 1.55, tz - .28), (x, B + 1.63, tz), (x, B + 1.55, tz + .28), (x, B + 1.25, tz + .52), (x, B + .85, tz + .54)]
        for a, b in zip(P, P[1:]): poutre(a, b, .06, .06, 'graphite', 'arceau')
    cyl(.4, .7, 1.45, ty, tz, 'coque', 24, .03, 'alternateur', 'x'); cyl(.415, .12, 1.72, ty, tz, J, 24, 0, 'bandeAlt', 'x'); box(.6, .3, .6, 1.8, B + .34, tz, 'graphite', .01, 'berceauAlt')
    # E. aérocondenseur sur pieds derrière : la vapeur détendue y redevient eau
    ax, az, ah = 1.05, -1.5, 1.35
    for x in (-1, 1):
        for z in (-1, 1): poutre((ax + x * .98, B, az + z * .5), (ax + x * .98, B + ah, az + z * .5), .1, .1, 'graphite', 'piedAero')
    box(2.2, .42, 1.2, ax, B + ah, az, 'coque', .02, 'caissonAero'); box(2.24, .1, 1.24, ax, B + ah + .12, az, J, 0, 'bandeAero')
    for k in range(2): ventilo(ax - .53 + k * 1.06, B + ah + .41, az, .42, k, 'aero')
    conduite([(1.05, B + .6, tz - .54), (1.05, B + .6, az), (1.05, B + ah + .02, az)], .2, 'coque', 'echappement')
    # F. l'eau (bleu) : celle du séparateur et celle du condenseur vont au puits de réinjection
    ry = B + .13
    conduite([(sx, B + .24, sz), (sx, ry, sz), (-.56, ry, sz), (-.56, ry, 1.75), (-.02, ry, 1.75)], .06, 'bleu', 'eauReinjection')
    conduite([(.2, B + ah + .02, -1.2), (.2, ry, -1.2), (-.53, ry, -1.2)], .05, 'bleu', 'eauCondenseur')
    cyl(.24, .08, .12, B, 1.75, 'graphite', 18, 0, 'dalleReinj'); cyl(.12, .62, .12, B + .06, 1.75, 'bleu', 16, 0, 'futReinj')
    for y in (.3, .62): cyl(.17, .07, .12, B + y, 1.75, 'graphite', 16, 0, 'brideReinj')
    # G. transformateur, câbles de l'alternateur
    gx, gz = 1.55, 1.5
    box(.8, .62, .55, gx, B, gz, 'coqueF', .02, 'transfo')
    for k in range(3): x = gx - .22 + k * .22; cyl(.045, .3, x, B + .61, gz, 'cuivre', 10, 0, 'borneTr'); box(.6, .3, .1, 1.6, B + .9, tz + .37, 'graphite', .01, 'boiteBornes') if k == 0 else None; conduite([(x, B + .88, gz), (x, B + 1.05, gz), (x, B + 1.05, tz + .4)], .018, 'noir', 'cableTr')
    dalles(4.3, 4.3, B)

# ================================================================ fission, ébauche (7 × 7) : enceinte à tranche vitrée (piscine du cœur, barres de contrôle, générateurs de vapeur), turbine, tour
PAL.update(coeurB=('#2f9cff', .3, 0, '#3fb4ff', 5.))

def secteur(cx, cz, y0, profil, a0, a1, m, nom, n=24):
    """profil fermé [(rayon, hauteur), ...] tourné de a0 à a1 (radians, 0 = droite, pi/2 = devant), bouts fermés"""
    import bmesh
    bm = bmesh.new(); R = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n; R.append([bm.verts.new(G(cx + r * math.cos(a), y0 + h, cz + r * math.sin(a))) for r, h in profil])
    k = len(profil)
    for A, C in zip(R, R[1:]):
        for j in range(k): bm.faces.new((A[j], A[(j + 1) % k], C[(j + 1) % k], C[j]))
    bm.faces.new(R[0]); bm.faces.new(list(reversed(R[-1]))); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_bm(bm, nom, m)

def n_fission_bloc():
    B = socleC(6.86, 6.86); J = 'jaune'; rd = math.radians
    # A. combustible : le tapis entre dans un petit bâtiment, un conduit de transfert le mène à l'enceinte
    box(.92, 1.05, 1.45, -2.54, B, 0, 'coque', .02, 'halleComb'); box(.97, .1, 1.51, -2.545, B + .8, 0, J, 0, 'bandeComb')
    cx, cz, R, H = -.65, -.55, 1.38, 1.75
    box(.7, .34, .4, -2.0, B + .3, -.35, 'graphite', 0, 'transfert')
    # B. enceinte : béton sur les deux tiers, tranche vitrée devant à droite, dôme compris
    dome = lambda r, e: [(max(.02, (r - e) * math.cos(t)), H + (r - e) * .72 * math.sin(t)) for t in [k * math.pi / 16 for k in range(9)]]
    a0, a1 = rd(8), rd(118)
    secteur(cx, cz, B, [(R, 0)] + dome(R, 0) + dome(R, .13)[::-1] + [(R - .13, 0)], a1, a0 + 2 * math.pi, 'coque', 'enceinte', 34)
    secteur(cx, cz, B + H - .1, [(R + .04, 0), (R + .04, .16), (R - .02, .16), (R - .02, 0)], a1 + .015, a0 + 2 * math.pi - .015, J, 'bandeEnc', 34)
    secteur(cx, cz, B, [(R + .06, 0), (R + .06, .16), (R - .13, .16), (R - .13, 0)], a0, a1, 'graphite', 'seuil', 14)
    g = vide('Verriere', cx, B + .16, cz)
    enfant(secteur(cx, cz, B, [(R - .04, .16)] + dome(R, .04) + dome(R, .055)[::-1] + [(R - .055, .16)], a0 + .01, a1 - .01, 'vitre', 'verre', 16), g)
    for k in range(5):
        a = a0 + (a1 - a0) * k / 4; P = [(R, 0)] + dome(R, .02); tube([(cx + r * math.cos(a), B + h, cz + r * math.sin(a)) for r, h in P], .04, 'graphite', 'arete', 1)
    secteur(cx, cz, B + H - .03, [(R + .02, 0), (R + .02, .06), (R - .08, .06), (R - .08, 0)], a0, a1, 'graphite', 'lisse', 14)
    # C. piscine du cœur (lueur bleue), assemblages, barres de contrôle (vide Barres : monte = plus de puissance), portique
    qx, qz = cx + .2, cz + .3; yq = B + .62
    tour([(.6, 0), (.6, .62), (.66, .62), (.66, .72), (.52, .72), (.52, .56), (0, .56)], qx, B, qz, 'coque', 28, 'cuve'); tore(.6, .035, qx, B + .72, qz, J, 28, 6, 'levreCuve')
    cyl(.52, .02, qx, yq, qz, 'coeurB', 28, 0, 'eauCoeur')
    vide('LueurCoeur', qx, yq + .3, qz)
    b = vide('Barres', qx, B + 1.3, qz); W = lambda o: enfant(o, b)
    for i in range(-1, 2):
        for j in range(-1, 2):
            x, z = qx + i * .23, qz + j * .23; box(.15, .1, .15, x, yq - .02, z, 'graphite', 0, 'assemblage'); W(cyl(.03, .85, x, B + .6, z, 'acierC', 8, 0, 'barre'))
    W(box(.64, .08, .64, qx, B + 1.4, qz, 'graphite', .01, 'araignee')); W(box(.7, .05, .2, qx, B + 1.48, qz, J, 0, 'traverseBarres'))
    for s in (-1, 1): cyl(.035, 1.75, qx + s * .5 * .72, B + .7, qz - s * .5 * .72, 'acierC', 10, 0, 'guide')
    # D. deux générateurs de vapeur dans l'enceinte ; l'eau du cœur y monte (orange), la vapeur en sort
    G1, G2 = (cx - .72, cz - .1), (cx + .62, cz - .62)
    for x, z in (G1, G2):
        tour([(.2, 0), (.2, .85), (.27, 1.05), (.27, 1.55), (.12, 1.75), (0, 1.75)], x, B, z, 'coque', 20, 'genVap'); cyl(.28, .1, x, B + 1.25, z, J, 20, 0, 'bandeGV')
    conduite([(qx - .55, B + .4, qz - .1), (G1[0], B + .4, qz - .1), (G1[0], B + .4, G1[1] + .18)], .07, 'orange', 'boucle1'); conduite([(qx + .2, B + .4, qz - .55), (qx + .2, B + .4, G2[1]), (G2[0] - .18, B + .4, G2[1])], .07, 'orange', 'boucle2')
    yv = B + 1.95; tz = 1.15
    conduite(arrondi([(G2[0], B + 1.7, G2[1]), (G2[0], yv, G2[1]), (1.0, yv, G2[1]), (1.0, yv, tz), (1.0, B + 1.5, tz)], .2), .11, 'coque', 'vapeur')
    # E. turbine sur son condenseur : corps haute pression, corps basse pression vitré (vide Turbine), alternateur
    ty = B + 1.12
    box(2.65, .55, 1.25, 1.8, B, tz, 'coqueF', .02, 'condenseur'); box(2.7, .08, 1.3, 1.8, B + .54, tz, 'graphite', 0, 'tableTurb')
    box(.62, .78, .8, 1.0, B + .61, tz, 'coque', .05, 'corpsHP'); box(.66, .09, .84, 1.0, B + 1.1, tz, J, 0, 'bandeHP')
    box(1.02, .4, 1.1, 1.86, B + .61, tz, 'coque', .02, 'carterBP'); box(1.06, .07, 1.16, 1.86, B + .98, tz, J, 0, 'bandeBP')
    t = vide('Turbine', 1.86, ty, tz); X = lambda o: enfant(o, t)
    X(cyl(.075, 1.25, 1.3, ty, tz, 'acierC', 14, 0, 'arbre', 'x'))
    for k in range(6):                                                      # double flux : les roues grandissent du milieu vers les bouts
        r = (.46, .38, .3, .3, .38, .46)[k]; x = 1.46 + k * .16
        X(cyl(r * .72, .06, x - .03, ty, tz, 'graphite', 20, 0, 'disque', 'x'))
        for j in range(16): a = j * math.pi / 8; X(poutre((x, ty + r * .7 * math.cos(a), tz + r * .7 * math.sin(a)), (x, ty + r * math.cos(a), tz + r * math.sin(a)), .07, .05, 'acierC', 'aube'))
    A = [(B + 1.04, tz - .54), (B + 1.35, tz - .52), (B + 1.58, tz - .38), (B + 1.7, tz - .16), (B + 1.7, tz + .16), (B + 1.58, tz + .38), (B + 1.35, tz + .52), (B + 1.04, tz + .54)]
    for x in (1.38, 1.86, 2.34): tube([(x, y, z) for y, z in A], .032, 'graphite', 'arceau', 1)
    for x in (1.62, 2.1):
        for p, q in zip(A, A[1:]): enfant(ailette(x, .42, p, q, .012, 'vitre', 'verreT'), g)
    cyl(.4, .6, 2.48, ty, tz, 'coque', 26, .03, 'alternateur', 'x'); cyl(.415, .12, 2.7, ty, tz, J, 26, 0, 'bandeAlt', 'x'); box(.55, .22, .6, 2.78, B + .61, tz, 'graphite', .01, 'berceauAlt')
    # F. tour de refroidissement sur pieds, bassin ; eau tiède (bague orange) vers la tour, eau froide (bleu) par les pompes vers le condenseur
    rx, rz, R0 = 1.95, -1.95, 1.25; yt = B + .4
    secteur(rx, rz, yt, [(R0, 0), (R0 * .84, .7), (R0 * .68, 1.6), (R0 * .64, 2.1), (R0 * .7, 2.8), (R0 * .64, 2.8), (R0 * .58, 2.1), (R0 * .62, 1.6), (R0 * .78, .7), (R0 * .94, 0)], 0, 2 * math.pi, 'coque', 'tourRef', 36)
    tore(R0 * .67, .06, rx, yt + 2.4, rz, J, 36, 6, 'bandeTour')
    tour([(R0 + .06, 0), (R0 + .06, .2), (R0 - .04, .2), (R0 - .04, .12), (0, .12)], rx, B, rz, 'graphite', 32, 'bassin'); cyl(R0 - .05, .04, rx, B + .12, rz, 'eau', 32, 0, 'eauBassin')
    for k in range(14):
        a, c = k / 14 * 2 * math.pi, (k + .5) / 14 * 2 * math.pi; r = R0 - .06
        poutre((rx + r * math.cos(a), B + .15, rz + r * math.sin(a)), (rx + r * math.cos(c), yt + .03, rz + r * math.sin(c)), .06, .06, 'coqueF', 'piedTour'); poutre((rx + r * math.cos(c), yt + .03, rz + r * math.sin(c)), (rx + r * math.cos(a + 2 * math.pi / 14), B + .15, rz + r * math.sin(a + 2 * math.pi / 14)), .06, .06, 'coqueF', 'piedTour')
    vide('FumeeV', rx, yt + 2.85, rz)
    conduite(arrondi([(1.35, B + .32, tz - .61), (1.35, B + .32, -.12), (1.35, B + 1.0, -.12), (1.35, B + 1.0, -1.12)], .16), .1, 'coque', 'eauTiede'); cyl(.115, .08, 1.35, B + .6, -.12, 'orange', 18, 0, 'bagueTiede')
    ex, ez = 2.4, -.2
    box(.9, .1, .62, ex, B, ez, 'graphite', 0, 'dallePompes')
    for s in (-1, 1): cyl(.15, .2, ex + s * .22, B + .1, ez, 'bleu', 18, 0, 'pompe'); cyl(.11, .34, ex + s * .22, B + .3, ez, 'coqueF', 16, 0, 'moteurPompe'); conduite([(ex + s * .22, B + .18, rz + R0 - .02), (ex + s * .22, B + .18, tz - .61)], .065, 'bleu', 'eauFroide')
    arrivee(3.43, ez, ex + .3, 'arriveeEau', vanne=False)
    # G. l'eau condensée repart vers l'enceinte (bleu)
    conduite(arrondi([(.485, B + .2, 1.35), (.05, B + .2, 1.35), (.05, B + .2, .35)], .14), .06, 'bleu', 'retourEau')
    # H. transformateurs, câbles de l'alternateur ; salle de commande
    gx, gz = 2.55, 2.75
    box(1.1, .6, .55, gx, B, gz, 'coqueF', .02, 'transfo'); box(.7, .3, .14, 2.72, B + 1.0, tz + .4, 'graphite', .01, 'boiteBornes')
    for k in range(3): x = gx - .1 + k * .25; cyl(.045, .3, x, B + .59, gz, 'cuivre', 10, 0, 'borneTr'); conduite(arrondi([(x, B + .87, gz), (x, B + 1.15, gz), (x, B + 1.15, tz + .45)], .12, 3), .018, 'noir', 'cableTr')
    box(1.7, .85, 1.15, -2.2, B, 2.35, 'coque', .02, 'salleCommande'); box(1.76, .1, 1.21, -2.2, B + .62, 2.35, J, 0, 'bandeCommande'); box(1.3, .24, .03, -2.2, B + .32, 2.93, 'cyan', 0, 'baieCommande'); box(1.4, .08, .9, -2.2, B + .84, 2.35, 'graphite', 0, 'toitCommande')
    dalles(6.2, 6.2, B)
    bouche(-3.5, 0, '-x', True, .5, ('combustible', 'bloc'))

def n_fission():
    B = socleC(6.86, 6.86); J = 'jaune'; rd = math.radians
    # ---- A. combustible : halle plus haute que la trappe, conduit blindé jusqu'à la piscine
    hx = -2.54; hh = 1.42
    corps(.92, hh, 1.5, hx, B, 0, J, yb=.3); box(.8, .06, 1.38, hx, B + hh - .015, 0, 'graphite', .01, 'toitHalle')
    grille_toit(hx, B + hh + .04, -.3, .5, .4, 4); box(.4, .2, .36, hx, B + hh + .04, .38, 'coqueF', .02, 'caissonAir'); ouies(hx, B + hh + .13, .565, 3, 'x', .28)
    porte(hx, B, .765)
    box(1.36, .26, .3, -1.7, B + .36, .05, 'graphite', .01, 'transfert')
    for x in (-2.05, -1.12): box(.07, .34, .38, x, B + .32, .05, J, .006, 'collierTransfert')
    # ---- B. enceinte : béton nervuré, bandeau, tranche vitrée, calotte
    cx, cz, R, H = -.65, -.55, 1.38, 1.75
    dome = lambda r, e: [(max(.02, (r - e) * math.cos(t)), H + (r - e) * .72 * math.sin(t)) for t in [k * math.pi / 16 for k in range(9)]]
    a0, a1 = rd(8), rd(118); a2 = a0 + 2 * math.pi
    secteur(cx, cz, B, [(R, 0)] + dome(R, 0) + dome(R, .13)[::-1] + [(R - .13, 0)], a1, a2, 'coque', 'enceinte', 32)
    secteur(cx, cz, B + H - .1, [(R + .05, 0), (R + .05, .16), (R - .02, .16), (R - .02, 0)], a1 + .015, a2 - .015, J, 'bandeEnc', 32)
    secteur(cx, cz, B, [(R + .06, .0), (R + .06, .14), (R - .02, .14), (R - .02, 0)], a1 + .015, a2 - .015, 'graphite', 'plintheEnc', 32)
    for d in (133, 205, 228, 250, 290, 312, 335, 355):
        a = rd(d); box(.09, H - .22, .15, cx + (R + .02) * math.cos(a), B + .13, cz + (R + .02) * math.sin(a), 'coqueF', .012, 'nervureEnc', -a)
    for t in (.5, .95):
        q = (R + .006) * math.cos(t); tube([(cx + q * math.cos(a), B + H + (R + .006) * .72 * math.sin(t), cz + q * math.sin(a)) for a in [a1 + .02 + (a2 - a1 - .04) * k / 20 for k in range(21)]], .018, 'graphite', 'jointDome', 1)
    yd = B + H + R * .72
    tour([(.24, -.06), (.24, .05), (.16, .1), (0, .1)], cx, yd, cz, 'graphite', 20, 'calotte'); voyant(cx, yd + .13, cz)
    echelle(cx, cz - R - .13, B, B + H + .05, 'z', cage=False, m='acierC')
    secteur(cx, cz, B, [(R + .06, 0), (R + .06, .16), (R - .13, .16), (R - .13, 0)], a0, a1, 'graphite', 'seuil', 14)
    g = vide('Verriere', cx, B + .16, cz)
    enfant(secteur(cx, cz, B, [(R - .04, .16)] + dome(R, .04) + dome(R, .055)[::-1] + [(R - .055, .16)], a0 + .01, a1 - .01, 'vitre', 'verre', 16), g)
    for k in range(5):
        a = a0 + (a1 - a0) * k / 4; P = [(R, .1)] + dome(R, .02); tube([(cx + r * math.cos(a), B + h, cz + r * math.sin(a)) for r, h in P], .036, 'graphite', 'arete', 1)
        rivet(cx + (R + .02) * math.cos(a), B + .165, cz + (R + .02) * math.sin(a), 'y', .035)
    secteur(cx, cz, B + H - .03, [(R + .02, 0), (R + .02, .06), (R - .08, .06), (R - .08, 0)], a0, a1, 'graphite', 'lisse', 14)
    # ---- C. piscine du cœur, assemblages, barres de contrôle et leurs moteurs (vide Barres), portique
    qx, qz = cx + .2, cz + .3; yq = B + .62
    tour([(.6, 0), (.6, .62), (.66, .62), (.66, .72), (.52, .72), (.52, .56), (0, .56)], qx, B, qz, 'coque', 32, 'cuve'); tore(.655, .025, qx, B + .72, qz, J, 32, 6, 'levreCuve')
    for y in (.14, .38): cyl(.61, .03, qx, B + y, qz, 'graphite', 32, 0, 'cercleCuve')
    for k in range(12): a = (k + .5) * math.pi / 6; sphere(.02, qx + .57 * math.cos(a), B + .722, qz + .57 * math.sin(a), 'graphite', 6, 4, 'detBoulon')
    cyl(.52, .02, qx, yq, qz, 'coeurB', 28, 0, 'eauCoeur'); vide('LueurCoeur', qx, yq + .3, qz)
    b = vide('Barres', qx, B + 1.3, qz); W = lambda o: enfant(o, b); e = .417
    for i in range(-1, 2):
        for j in range(-1, 2):
            x, z = qx + i * .23, qz + j * .23; box(.15, .1, .15, x, yq - .02, z, 'graphite', 0, 'assemblage')
            W(cyl(.028, .85, x, B + .6, z, 'acierC', 8, 0, 'barre')); W(cyl(.045, .13, x, B + 1.47, z, 'coqueF', 10, 0, 'moteurBarre'))
    W(box(.64, .07, .64, qx, B + 1.41, qz, 'graphite', .01, 'araignee')); W(poutre((qx - e, B + 1.63, qz + e), (qx + e, B + 1.63, qz - e), .13, .06, J, 'traverseBarres'))
    for s in (-1, 1):
        x, z = qx + s * e, qz - s * e; cyl(.03, 1.72, x, B + .71, z, 'acierC', 10, 0, 'guide'); W(cyl(.06, .16, x, B + 1.55, z, 'graphite', 12, 0, 'coulisseau'))
    poutre((qx - e - .05, B + 2.41, qz + e + .05), (qx + e + .05, B + 2.41, qz - e - .05), .09, .07, 'graphite', 'portique')
    # ---- D. générateurs de vapeur : pieds, viroles ; eau du cœur (orange) avec ses pompes ; les deux vapeurs se rejoignent
    G1, G2 = (cx - .72, cz - .1), (cx + .62, cz - .62)
    for x, z in (G1, G2):
        tour([(.26, 0), (.26, .06), (.2, .08), (.2, .85), (.27, 1.05), (.27, 1.55), (.22, 1.67), (.12, 1.75), (0, 1.75)], x, B, z, 'coque', 22, 'genVap'); cyl(.28, .09, x, B + 1.25, z, J, 22, 0, 'bandeGV')
        cyl(.215, .04, x, B + .68, z, 'graphite', 20, 0, 'brideGV'); cyl(.278, .025, x, B + 1.5, z, 'graphite', 22, 0, 'virole')
    conduite(arrondi([(qx - .55, B + .4, qz - .1), (G1[0], B + .4, qz - .1), (G1[0], B + .4, G1[1] + .15)], .12), .065, 'orange', 'boucle1'); conduite(arrondi([(qx + .2, B + .4, qz - .5), (qx + .2, B + .4, G2[1]), (G2[0] - .15, B + .4, G2[1])], .1), .065, 'orange', 'boucle2')
    yv = B + 1.95; tz = 1.15; vx = 1.0
    conduite(arrondi([(G1[0], B + 1.7, G1[1]), (G1[0], yv, G1[1]), (G1[0], yv, G2[1]), (vx, yv, G2[1]), (vx, yv, tz), (vx, B + 1.36, tz)], .2), .1, 'coque', 'vapeur')
    cyl(.1, .3, G2[0], B + 1.68, G2[1], 'coque', 18, 0, 'piquageGV'); cyl(.125, .24, G2[0] - .12, yv, G2[1], 'graphite', 18, .008, 'teVapeur', 'x')
    cyl(.19, .16, .47, yv, G2[1], 'graphite', 20, .01, 'collierDome', 'x')
    for z in (-.75, .1): cyl(.112, .07, vx, yv, z, J, 18, 0, 'bagueVap', 'z')
    box(.2, .04, .2, vx, B, -.2, 'graphite', 0, 'platine'); box(.08, yv - B - .13, .08, vx, B + .03, -.2, 'graphite', 0, 'piedVapeur'); box(.26, .05, .12, vx, yv - .125, -.2, 'graphite', .006, 'selle')
    cyl(.15, .14, vx, yv, .43, 'graphite', 18, .01, 'corpsVanneV', 'z'); volantV(vx, yv + .13, .5)
    cyl(.17, .05, vx, B + 1.4, tz, 'graphite', 18, .006, 'brideHP')
    for k in range(8): a = k * math.pi / 4; sphere(.018, vx + .14 * math.cos(a), B + 1.452, tz + .14 * math.sin(a), 'acierC', 6, 4, 'detBoulon')
    # ---- E. condenseur nervuré, corps haute pression, corps basse pression vitré (vide Turbine), alternateur
    ty = B + 1.12
    box(2.65, .55, 1.25, 1.8, B, tz, 'coqueF', .02, 'condenseur'); box(2.72, .08, 1.32, 1.8, B + .54, tz, 'graphite', .01, 'tableTurb'); box(2.7, .07, 1.3, 1.8, B - .005, tz, 'graphite', .008, 'piedCond')
    o = box(.05, .47, .05, .62, B + .06, tz + .64, 'graphite', .005, 'nervureCond'); reseau(o, 8, dx=.337)
    for k in range(3): ouies(.79 + k * .674, B + .3, tz + .63, 3, 'x', .2)
    box(.62, .78, .8, vx, B + .61, tz, 'coque', .05, 'corpsHP'); box(.66, .08, .84, vx, B + 1.1, tz, J, .006, 'bandeHP')
    for k in range(4):
        for s in (-1, 1): rivet(vx - .24 + k * .16, B + 1.18, tz + s * .4, 'y', .02)
    manometre(vx, B + .88, tz + .375, '+z'); cyl(.07, .012, vx, B + .88, tz + .43, 'blanc', 16, 0, 'cadran', 'z'); box(.012, .05, .008, vx + .012, B + .88, tz + .443, 'orange', 0, 'aiguille')
    box(1.02, .4, 1.1, 1.86, B + .61, tz, 'coque', .02, 'carterBP'); box(1.05, .07, 1.18, 1.86, B + .98, tz, J, .006, 'bandeBP')
    for k in range(6):
        for s in (-1, 1): rivet(1.45 + k * .164, B + 1.05, tz + s * .56, 'y', .02)
    for x in (1.42, 1.86, 2.3): box(.05, .35, .05, x, B + .62, tz + .56, 'graphite', .005, 'nervureBP')
    for x in (1.64, 2.08): ouies(x, B + .8, tz + .555, 3, 'x', .26)
    t = vide('Turbine', 1.86, ty, tz); X = lambda o: enfant(o, t)
    X(cyl(.07, 1.25, 1.3, ty, tz, 'acierC', 14, 0, 'arbre', 'x'))
    for k in range(6):                                                      # double flux : les roues grandissent du milieu vers les bouts, aubes vrillées
        r = (.46, .38, .3, .3, .38, .46)[k]; x = 1.46 + k * .16; v = 1 if k > 2 else -1
        X(cyl(r * .72, .05, x - .025, ty, tz, 'graphite', 20, 0, 'disque', 'x'))
        for j in range(16):
            a = j * math.pi / 8; c, s = math.cos(a), math.sin(a); f = .7 * v
            X(enveloppe([(x + d, ty + q * r * c - d * f * s + w * -s * .008, tz + q * r * s + d * f * c + w * c * .008) for q in (.7, 1) for d in (-.04, .04) for w in (-1, 1)], 'acierC', 'aube'))
    A = [(B + 1.04, tz - .54), (B + 1.35, tz - .52), (B + 1.58, tz - .38), (B + 1.7, tz - .16), (B + 1.7, tz + .16), (B + 1.58, tz + .38), (B + 1.35, tz + .52), (B + 1.04, tz + .54)]
    for x in (1.39, 1.86, 2.33):
        tube([(x, y, z) for y, z in A], .03, 'graphite', 'arceau', 1)
        for z in (-.535, .535): box(.1, .035, .1, x, B + 1.045, tz + z, 'graphite', 0, 'piedArceau')
    for x in (1.625, 2.095):
        for p, q in zip(A, A[1:]): enfant(ailette(x, .41, p, q, .012, 'vitre', 'verreT'), g)
    box(.08, .5, .3, 2.43, B + .61, tz, 'graphite', .01, 'palier')
    cyl(.4, .58, 2.48, ty, tz, 'coque', 28, .03, 'alternateur', 'x'); cyl(.3, .05, 3.05, ty, tz, 'graphite', 24, .01, 'flasqueAlt', 'x')
    for k in range(3): cyl(.418, .025, 2.56 + k * .07, ty, tz, 'graphite', 28, 0, 'ailetteAlt', 'x')
    cyl(.416, .12, 2.83, ty, tz, J, 28, 0, 'bandeAlt', 'x')
    for k in range(3): box(.02, .03, .4 - .1 * abs(k - 1), 3.105, ty - .115 + k * .1, tz, 'grille', 0, 'grilleAlt')
    box(.55, .22, .6, 2.78, B + .61, tz, 'graphite', .01, 'berceauAlt'); box(.7, .3, .14, 2.72, B + 1.0, tz + .4, 'graphite', .015, 'boiteBornes')
    # ---- F. tour de refroidissement : voile, lèvre, pieds croisés, garnissage, bassin, échelle
    rx, rz, R0 = 1.95, -1.95, 1.25; yt = B + .4
    PT = [(R0, 0), (R0 * .84, .7), (R0 * .74, 1.15), (R0 * .68, 1.6), (R0 * .64, 2.1), (R0 * .66, 2.45), (R0 * .7, 2.8)]
    secteur(rx, rz, yt, PT + [(r - .07, h) for r, h in PT[::-1]], 0, 2 * math.pi - 1e-4, 'coque', 'tourRef', 34)
    tore(R0 * .7 - .035, .05, rx, yt + 2.8, rz, 'graphite', 34, 6, 'levreTour'); tore(R0, .04, rx, yt + .02, rz, 'graphite', 34, 6, 'ceintureTour'); tore(R0 * .66, .06, rx, yt + 2.4, rz, J, 34, 6, 'bandeTour')
    for r, h in PT[1:4]: secteur(rx, rz, yt + h, [(r + .014, -.016), (r + .014, .016), (r - .03, .016), (r - .03, -.016)], math.pi / 17, 2 * math.pi + math.pi / 17 - 1e-4, 'coqueF', 'jointTour', 34)
    for k in range(-4, 5): L = math.sqrt(1.0 - (k * .2) ** 2); box(.05, .05, 2 * L, rx + k * .2, yt + .66, rz, 'graphite', 0, 'garnissage')
    box(1.9, .07, .1, rx, yt + .7, rz, 'bleu', 0, 'rampeEau')
    tour([(R0 + .06, 0), (R0 + .06, .2), (R0 - .04, .2), (R0 - .04, .12), (0, .12)], rx, B, rz, 'graphite', 40, 'bassin'); cyl(R0 - .05, .04, rx, B + .12, rz, 'eau', 36, 0, 'eauBassin')
    for k in range(14):
        a, c, d = [k2 / 14 * 2 * math.pi for k2 in (k, k + .5, k + 1)]; r = R0 - .06; q = lambda u, y: (rx + r * math.cos(u), y, rz + r * math.sin(u))
        poutre(q(a, B + .15), q(c, yt + .03), .06, .06, 'coqueF', 'piedTour'); poutre(q(c, yt + .03), q(d, B + .15), .06, .06, 'coqueF', 'piedTour')
    vide('FumeeV', rx, yt + 2.85, rz)
    al = math.pi * .15; E = [(R0 + .09, -.21)] + [(r + .09, h) for r, h in PT]; E3 = [(rx + r * math.cos(al), yt + h, rz + r * math.sin(al)) for r, h in E]; nx, nz = -math.sin(al) * .11, math.cos(al) * .11
    for s in (-1, 1): tube([(x + s * nx, y, z + s * nz) for x, y, z in E3], .017, 'graphite', 'montantTour', 1)
    for (x, y, z), (r, h) in list(zip(E3, E))[1:]: poutre((x, y - .05, z), (x - .12 * math.cos(al), y - .05, z - .12 * math.sin(al)), .24, .025, 'graphite', 'attacheTour')
    for i in range(18):
        h = -.115 + i * .1665; j = max(k for k in range(len(E) - 1) if E[k][1] <= h); u = (h - E[j][1]) / (E[j + 1][1] - E[j][1]); x, y, z = [E3[j][m] * (1 - u) + E3[j + 1][m] * u for m in range(3)]
        poutre((x - nx, y, z - nz), (x + nx, y, z + nz), .02, .02, 'acierC', 'barreauTour')
    # ---- G. circuit de refroidissement : eau tiède (bague orange) vers la tour, deux pompes, arrivée d'eau du jeu
    ut = 1.35
    conduite(arrondi([(ut, B + .32, tz - .61), (ut, B + .32, -.12), (ut, B + 1.0, -.12), (ut, B + 1.0, -1.12)], .18), .1, 'coque', 'eauTiede'); cyl(.116, .08, ut, B + .62, -.12, 'orange', 18, 0, 'bagueTiede'); cyl(.14, .1, ut, B + 1.0, -1.06, 'graphite', 18, .008, 'collierTour', 'z')
    box(.24, .16, .1, ut, B, .15, 'graphite', 0, 'supportTiede'); box(.08, .1, .08, ut, B + .15, .15, 'graphite', 0, 'supportTiede2')
    ex, ez = 2.4, -.2
    box(.9, .09, .62, ex, B, ez, 'graphite', .008, 'dallePompes')
    for s in (-1, 1):
        x = ex + s * .22
        cyl(.15, .2, x, B + .1, ez, 'bleu', 20, .01, 'pompe'); cyl(.17, .04, x, B + .29, ez, 'graphite', 20, .005, 'bridePompe'); cyl(.11, .3, x, B + .32, ez, 'coqueF', 18, .01, 'moteurPompe'); cyl(.12, .04, x, B + .61, ez, 'graphite', 18, .006, 'capotPompe')
        for k in range(3): cyl(.118, .018, x, B + .39 + k * .06, ez, 'graphite', 18, 0, 'ailettePompe')
        conduite([(x, B + .18, rz + 1.07), (x, B + .18, tz - .61)], .065, 'bleu', 'eauFroide')
        cyl(.1, .1, x, B + .18, .2, 'graphite', 14, .006, 'corpsVanneF', 'z'); volantV(x, B + .27, .25, r=.09)
    arrivee(3.43, ez, ex - .3, 'arriveeEau')
    # ---- H. l'eau condensée retourne aux deux générateurs de vapeur (bleu)
    wx = .3
    conduite(arrondi([(.485, B + .2, 1.35), (wx, B + .2, 1.35), (wx, B + .2, G2[1]), (G1[0], B + .2, G2[1]), (G1[0], B + .2, G1[1] - .12)], .14), .055, 'bleu', 'retourEau')
    box(.2, .06, .5, wx, B, .92, 'graphite', .006, 'chassisRetour'); cyl(.11, .14, wx, B + .2, .7, 'bleu', 18, .01, 'pompeRetour', 'z'); cyl(.09, .22, wx, B + .2, .86, 'coqueF', 16, .01, 'moteurRetour', 'z')
    for z in (.76, 1.02): box(.08, .1, .05, wx, B + .05, z, 'graphite', 0, 'patteRetour')
    box(.2, .2, .22, wx, B + .13, .43, 'graphite', .01, 'passeParoi')
    # ---- I. transformateur clôturé
    gx, gz = 2.72, 2.65
    box(.8, .06, .55, gx, B, gz, 'graphite', .008, 'chassisTr'); box(.72, .54, .4, gx, B + .05, gz, 'coqueF', .02, 'transfo'); box(.78, .05, .46, gx, B + .58, gz, 'graphite', .01, 'couvercleTr')
    for s in (-1, 1): o = box(.03, .4, .09, gx - .3, B + .1, gz + s * .235, 'graphite', 0, 'ailetteTr'); reseau(o, 9, dx=.075)
    for x in (-.28, .28): box(.05, .1, .08, gx + x, B + .62, gz - .13, 'graphite', 0, 'supportCons')
    cyl(.075, .7, gx - .35, B + .77, gz - .13, 'coque', 16, .01, 'conservateur', 'x')
    for k in range(3):
        x = gx - .22 + k * .22; cyl(.03, .3, x, B + .62, gz + .08, 'cuivre', 10, 0, 'borneTr')
        for j in range(3): cyl(.058 - j * .006, .03, x, B + .66 + j * .065, gz + .08, 'cuivre', 12, 0, 'jupeIsolateur')
        conduite(arrondi([(x, B + .9, gz + .08), (x, B + 1.15, gz + .08), (x, B + 1.15, tz + .45)], .12, 3), .017, 'noir', 'cableTr')
    garde_corps([(gx - .55, gz - .5), (gx - .55, gz + .42), (gx + .55, gz + .42), (gx + .55, gz - .5)], B, .42, 'jaune', .016)
    # ---- J. salle de commande : baie vitrée, porte, climatisation, antenne ; caniveau de câbles jusqu'à l'enceinte
    kx, kz = -2.2, 2.3; kf = kz + .575
    corps(1.7, .95, 1.15, kx, B, kz, J, yb=.22); box(1.56, .06, 1.01, kx, B + .935, kz, 'graphite', .01, 'toitCommande')
    box(1.0, .3, .03, kx - .2, B + .36, kf + .01, 'cyan', 0, 'baieCommande')
    for k in range(4): box(.035, .34, .045, kx - .7 + k * .333, B + .34, kf + .015, 'graphite', 0, 'montantBaie')
    for y in (.32, .66): box(1.09, .035, .055, kx - .2, B + y, kf + .015, 'graphite', 0, 'traverseBaie')
    porte(kx + .58, B, kf + .015, .8)
    ventilo(kx - .4, B + .99, kz, .26, 0, 'clim'); cyl(.05, .06, kx + .5, B + .99, kz - .2, 'graphite', 12, 0, 'piedAntenne'); cyl(.014, .55, kx + .5, B + 1.04, kz - .2, 'acierC', 8, 0, 'antenne'); voyant(kx + .5, B + 1.62, kz - .2)
    box(.2, .035, 1.3, -1.5, B - .005, 1.1, 'graphite', .004, 'caniveau')
    # ---- K. trèfle peint devant le réacteur, coins
    fx, fz = -.35, 1.95
    cyl(.44, .036, fx, B - .008, fz, J, 32, 0, 'fondTrefle'); cyl(.075, .046, fx, B - .008, fz, 'graphite', 16, 0, 'coeurTrefle')
    for k in range(3): secteur(fx, fz, B - .008, [(.13, 0), (.13, .046), (.37, .046), (.37, 0)], rd(60 + k * 120), rd(120 + k * 120), 'graphite', 'pale', 6)
    for sx, sz in ((-1, -1), (1, -1), (1, 1)):                               # pas de hachures sous la salle de commande
        hachures((sx * 3.18, sz * 3.12), (sx * 2.38, sz * 3.12), .22, B + .012, .27); hachures((sx * 3.12, sz * 2.98), (sx * 3.12, sz * 2.45), .22, B + .012, .27)
    
    dalles(6.2, 6.2, B)
    bouche(-3.5, 0, '-x', True, .5, ('a', 'bloc'))

# ================================================================ ascenseur orbital, ébauche (23 × 23) : allure du 18/12 (station ronde, quatre quais, halo) ; cœur ouvert où l'on voit l'ancrage du câble et le grimpeur qu'on charge
def n_ascenseur_bloc():
    B = socleC(22.86, 22.86); J = 'sarcelle'; pi = math.pi; D4 = [pi / 4 + k * pi / 2 for k in range(4)]
    dalles(21.6, 21.6, B, 2.2, .02)
    R1, H1, RP = 6.4, 2.3, 1.95; Y2 = B + H1                                   # tambour, puits central
    # A. tambour du bas percé d'un puits
    secteur(0, 0, B, [(R1, 0), (R1, H1), (RP, H1), (RP, .02), (0.02, .02), (0.02, 0)], 0, 2 * pi - 1e-4, 'coque', 'tambour', 64)
    AN = lambda y, r0, r1, h, m, nom: secteur(0, 0, y, [(r1, 0), (r1, h), (r0, h), (r0, 0)], .01, 2 * pi + .0099, m, nom, 64)      # anneau plein
    AN(B, R1 - .1, R1 + .15, .25, 'graphite', 'jupeT'); AN(Y2 - .02, R1 - .3, R1 + .1, .16, 'graphite', 'corniche')
    AN(B + 1.5, R1 - .05, R1 + .06, .14, J, 'bandeT')
    AN(Y2 - .01, RP + .03, RP + .12, .04, 'lumBleu', 'margelle')
    # B. fond du puits : massif d'ancrage, mâchoire du câble, quatre vérins qui le tendent
    cyl(1.6, .1, 0, B + .02, 0, 'graphite', 40, 0, 'fondPuits'); tour([(1.1, 0), (1.1, .5), (.7, .8), (.7, 1.25), (0, 1.25)], 0, B + .1, 0, 'coqueF', 32, 'massifAncrage'); cyl(.8, .16, 0, B + 1.3, 0, 'orange', 28, 0, 'machoire')
    for a in D4:
        c, s = math.cos(a), math.sin(a); p, q = (1.42 * c, B + .1, 1.42 * s), (.78 * c, B + 1.4, .78 * s); m = tuple((u + v) / 2 for u, v in zip(p, q))
        tube([p, m], .13, 'graphite', 'verin', 1); tube([m, q], .075, 'acierC', 'tigeVerin', 1)
    # C. couronne du haut en quatre arcs, ouverte devant chaque quai ; baies turquoise
    H2 = 1.1; g = pi / 11
    for k in range(4):
        a0, a1 = k * pi / 2 + g, (k + 1) * pi / 2 - g
        secteur(0, 0, Y2 - .02, [(4.5, 0), (4.5, H2), (3.0, H2), (3.0, 0)], a0, a1, 'coque', 'couronne', 14); secteur(0, 0, Y2 + H2 - .1, [(4.6, 0), (4.6, .16), (2.9, .16), (2.9, 0)], a0 - .02, a1 + .02, 'graphite', 'toitCouronne', 14)
        secteur(0, 0, Y2 + .44, [(4.54, 0), (4.54, .38), (4.4, .38), (4.4, 0)], a0 + .12, a1 - .12, 'lumBleu', 'baie', 12); secteur(0, 0, Y2 + .2, [(4.55, 0), (4.55, .12), (4.4, .12), (4.4, 0)], a0 + .01, a1 - .01, J, 'bandeCour', 14)
    # D. quais : entrée du tapis, monte-charge, rail, chariot et sa caisse (vides Chariot0-3, Caisse0-3)
    for k in range(4):
        c, s = ((1, 0), (0, 1), (-1, 0), (0, -1))[k]; P = lambda u, v=0: (c * u - s * v, s * u + c * v)
        def bx(u, y, lr, h, lt, m, nom, v=0, bev=0): x, z = P(u, v); return box(lt if s else lr, h, lr if s else lt, x, y, z, m, bev, nom)
        bx(7.55, B, 3.1, 2.75, 3.0, 'coque', 'quai', bev=.1); bx(7.55, B + 2.73, 3.2, .16, 3.1, 'graphite', 'toitQuai'); bx(7.55, B + 1.95, 3.18, .16, 3.08, J, 'bandeQuai')
        bx(5.95, Y2 - .02, 1.5, 1.6, 1.9, 'coque', 'monteCharge', bev=.05); bx(5.95, Y2 + 1.56, 1.6, .12, 2.0, 'graphite', 'toitMonte'); bx(5.19, Y2 + .02, .04, 1.25, 1.4, 'noir', 'porteMonte')
        for v in (-.32, .32): bx(3.62, Y2 - .01, 3.1, .1, .09, 'acierC', 'rail', v)
        ch = vide('Chariot%d' % k, *[P(5.75)[0], Y2 + .1, P(5.75)[1]]); enfant(bx(5.75, Y2 + .12, .8, .14, 1.0, 'graphite', 'chassisCh'), ch)
        ca = vide('Caisse%d' % k, *[P(5.75)[0], Y2 + .26, P(5.75)[1]]); enfant(bx(5.75, Y2 + .26, .6, .55, .8, 'orange', 'caisse', bev=.03), ca)
        bouche(*[round(v, 3) for v in P(11.5)], ('+x', '+z', '-x', '-z')[k], True, 2.4, None)
    # E. grimpeur (vide Grimpeur) : deux coques autour du câble, galets, anneau récepteur d'énergie dessous
    gr = vide('Grimpeur', 0, Y2 + .35, 0); G_ = lambda o: enfant(o, gr); y = Y2 + .35
    for a in (0, pi):
        G_(secteur(0, 0, y, [(.62, 0), (1.05, 0), (1.28, .25), (1.28, 1.75), (1.05, 2.15), (.62, 2.3)], a + .24, a + pi - .24, 'coque', 'coqueGr', 14))
        for h in (.4, 1.5): G_(secteur(0, 0, y + h, [(1.33, 0), (1.33, .2), (1.1, .2), (1.1, 0)], a + .22, a + pi - .22, 'jaune', 'bandeGr', 14))
        G_(secteur(0, 0, y + .8, [(1.31, 0), (1.31, .5), (1.1, .5), (1.1, 0)], a + .6, a + pi - .6, 'lumBleu', 'baieGr', 10))
    for h in (.45, 1.15, 1.85):
        for sx in (-1, 1): G_(cyl(.27, .3, sx * .72, y + h, -.15, 'graphite', 16, 0, 'galet', 'z'))
    G_(secteur(0, 0, y - .14, [(1.42, 0), (1.42, .15), (.55, .15), (.55, 0)], 0, 2 * pi - 1e-4, 'graphite', 'recepteur', 32)); G_(tore(1.2, .06, 0, y - .14, 0, 'cyan', 32, 6, 'feuRecepteur'))
    # F. phase 2 (vide Phase2) : contreforts ancrés dans la roche par des tirants
    p2 = vide('Phase2', 0, B, 0)
    for a in D4:
        c, s = math.cos(a), math.sin(a); Q = lambda r, h, v=0: (c * r - s * v, B + h, s * r + c * v); E = lambda o: enfant(o, p2)
        E(enveloppe([Q(r, h, v) for v in (-.7, .7) for r, h in ((6.0, 0), (6.0, 2.1), (6.7, 2.1), (9.9, .5), (9.9, 0))], 'coque', 'contrefort')); E(poutre(Q(10.0, .55), Q(6.35, 2.32), .7, .22, 'graphite', 'arete'))
        E(box(1.7, .3, 2.2, c * 9.8, B, s * 9.8, 'graphite', .04, 'semelle', -a))
        for v in (-.8, .8): E(cyl(.2, .5, c * 9.9 - s * v, B + .28, s * 9.9 + c * v, 'orange', 14, 0, 'tirant'))
    # G. halo sur quatre piliers, dans l'axe des contreforts (rainure du jeu : rayon 6,45 à 7,65 de haut)
    YH = 7.2
    for k in range(4):                                                      # les piliers partent du toit des monte-charges, au-dessus de la porte des chariots
        a = k * pi / 2; c, s = math.cos(a), math.sin(a)
        box(.7, YH - Y2 - 1.6, .8, c * 5.95, Y2 + 1.67, s * 5.95, 'graphite', .04, 'pilier', -a); box(1.0, .4, 1.1, c * 5.95, Y2 + 1.67, s * 5.95, 'coque', .05, 'piedPilier', -a); box(1.1, 1.2, 1.3, c * 5.75, YH - .15, s * 5.75, 'coque', .08, 'noeudHalo', -a)
    secteur(0, 0, YH, [(6.4, 0), (6.4, .2), (6.3, .2), (6.3, .7), (6.4, .7), (6.4, .9), (5.65, .9), (5.65, 0)], 0, 2 * pi - 1e-4, 'coque', 'halo', 72)
    # H. phase 3 (vide Phase3) : tour de guidage du câble, tenue par quatre bras au halo
    p3 = vide('Phase3', 0, Y2, 0); T_ = lambda o: enfant(o, p3); yg = YH + .15; yb = Y2 + H2 + .05
    for k in range(4):
        a = k * pi / 2; c, s = math.cos(a), math.sin(a); T_(poutre((1.75 * c, yg + .3, 1.75 * s), (5.3 * c, yg + .3, 5.3 * s), .34, .3, 'graphite', 'bras'))
        for d in (-1, 1):                                                   # deux jambes de part et d'autre de chaque passage de chariot
            u, w = a + d * (g + .1), a + d * .3; T_(poutre((3.5 * math.cos(u), yb, 3.5 * math.sin(u)), (1.8 * math.cos(w), yg + .1, 1.8 * math.sin(w)), .16, .16, 'coque', 'jambe')); T_(box(.5, .12, .4, 3.5 * math.cos(u), yb, 3.5 * math.sin(u), 'graphite', 0, 'piedJambe', -u))
    T_(secteur(0, 0, yg, [(1.95, 0), (1.95, .6), (1.52, .6), (1.52, 0)], 0, 2 * pi - 1e-4, 'coque', 'anneauGuide', 36)); T_(secteur(0, 0, yg + .22, [(2.0, 0), (2.0, .16), (1.85, .16), (1.85, 0)], .05, 2 * pi + .049, J, 'bandeGuide', 36))
    for sx in (-1, 1):
        for sz in (-1, 1): hachures((sx * 10.9, sz * 10.8), (sx * 8.9, sz * 10.8), .3, B + .012, .4); hachures((sx * 10.8, sz * 10.6), (sx * 10.8, sz * 8.9), .3, B + .012, .4)

def n_ascenseur():
    """ascenseur orbital détaillé ; les pièces marquées phase = 2 ou 3 sont cuites avec le corps puis séparées (lib.finir) : Phase2 (contreforts), Phase3 (tour de guidage), enfants de Corps"""
    import bpy
    B = socleC(22.86, 22.86); J = 'sarcelle'; pi = math.pi; rd = math.radians; D4 = [pi / 4 + k * pi / 2 for k in range(4)]
    dalles(21.6, 21.6, B, 1.35, .03)
    R1, H1, RP = 6.4, 2.3, 1.95; Y2 = B + H1; TT = 2 * pi
    joint = [0.]
    def AN(y, r0, r1, h, m, nom, n=64):                                       # anneau plein ; chaque jointure décalée, sinon leurs bouts se superposent
        joint[0] += .013; return secteur(0, 0, y, [(r1, 0), (r1, h), (r0, h), (r0, 0)], joint[0], TT + joint[0] - 1e-4, m, nom, n)
    AR = lambda y, r0, r1, h, a, b, m, nom, n=12: secteur(0, 0, y, [(r1, 0), (r1, h), (r0, h), (r0, 0)], a, b, m, nom, n)          # arc
    RB = lambda a, r, y, lr, h, lt, m, nom, bev=0: box(lr, h, lt, r * math.cos(a), y, r * math.sin(a), m, bev, nom, ry=-a)          # pavé tourné vers le centre
    PC = lambda a, r: (r * math.cos(a), r * math.sin(a))
    def marque(n, avant):
        for o in bpy.data.objects:
            if o not in avant: o['phase'] = n
    # ---- A. tambour : jupe, bandeau, corniche, fenêtres entre montants, garde-corps du toit
    secteur(0, 0, B, [(R1, 0), (R1, H1), (RP, H1), (RP, .02), (0.02, .02), (0.02, 0)], 0, TT - 1e-4, 'coque', 'tambour', 64)
    AN(B, R1 - .1, R1 + .15, .25, 'graphite', 'jupeT'); AN(Y2 - .02, R1 - .3, R1 + .1, .16, 'graphite', 'corniche'); AN(B + 1.5, R1 - .05, R1 + .06, .14, J, 'bandeT')
    for k in range(4):
        for d in (-1, 1):
            for j, e in enumerate((20.5, 32)): a = k * pi / 2 + d * rd(e); RB(a, R1 - .01, B + .62, .1, .56, .92, 'graphite', 'cadreFen', .01); RB(a, R1 + .02, B + .68, .08, .44, .8, 'lumBleu', 'fenetreT'); RB(a, R1 + .045, B + .66, .06, .48, .05, 'graphite', 'meneau')
            for e in (14.8, 26.2, 37.6): RB(k * pi / 2 + d * rd(e), R1 + .02, B + .24, .12, H1 - .28, .16, 'coqueF', 'montantT')
        a0 = k * pi / 2; pts = [PC(a0 + rd(15 + i * 6), R1 - .13) for i in range(11)]; garde_corps(pts, Y2 + .13, .42, 'jaune', .02)
    # ---- B. puits : margelle lumineuse, rambardes, échelle, massif boulonné, mâchoire, vérins et leurs flexibles
    AN(Y2 - .01, RP + .03, RP + .12, .04, 'lumBleu', 'margelle', 48); AN(Y2 - .01, RP + .12, RP + .34, .025, 'graphite', 'bordPuits', 48)
    for a in D4: garde_corps([PC(a + rd(e), RP + .24) for e in (-22, -11, 0, 11, 22)], Y2 + .01, .34, 'jaune', .016)
    AN(B + .75, RP - .06, RP + .02, .06, 'lumBleu', 'feuPuits', 40)
    cyl(1.75, .1, 0, B + .02, 0, 'graphite', 40, 0, 'fondPuits'); tour([(1.1, 0), (1.1, .5), (.7, .8), (.7, 1.25), (0, 1.25)], 0, B + .1, 0, 'coqueF', 32, 'massifAncrage'); cyl(1.13, .1, 0, B + .3, 0, 'graphite', 32, 0, 'cercleMassif')
    cyl(.82, .16, 0, B + 1.3, 0, 'orange', 28, .01, 'machoire'); cyl(.6, .22, 0, B + 1.44, 0, 'graphite', 24, .01, 'collierCable')
    for k in range(10): x, z = PC(k * pi / 5 + .15, .71); cyl(.045, .05, x, B + 1.45, z, 'acierC', 6, 0, 'ecrouM')
    for a in D4:
        c, s = math.cos(a), math.sin(a); p, q = (1.55 * c, B + .1, 1.55 * s), (.8 * c, B + 1.38, .8 * s); L = lambda t: tuple(u + (v - u) * t for u, v in zip(p, q))
        tube([L(0), L(.52)], .14, 'graphite', 'verin', 1); tube([L(.48), L(.56)], .165, J, 'bagueVerin', 1); tube([L(.5), q], .075, 'acierC', 'tigeVerin', 1); RB(a, 1.55, B + .1, .42, .12, .42, 'orange', 'piedVerin', .01)
        w = a + .32; courbe([(1.45 * c, B + .3, 1.45 * s), (1.62 * math.cos(w), B + .25, 1.62 * math.sin(w)), (1.7 * math.cos(w), B + .9, 1.7 * math.sin(w)), (1.93 * math.cos(w), B + 1.3, 1.93 * math.sin(w))], .03, 'noir', 'flexible', n=4)
    # ---- C. couronne en quatre arcs : baies à meneaux, bandeau, toits équipés
    H2 = 1.1; g = pi / 11
    for k in range(4):
        a0, a1 = k * pi / 2 + g, (k + 1) * pi / 2 - g; am = (a0 + a1) / 2
        AR(Y2 - .02, 3.0, 4.5, H2, a0, a1, 'coque', 'couronne', 14); AR(Y2 + H2 - .1, 2.9, 4.6, .16, a0 - .02, a1 + .02, 'graphite', 'toitCouronne', 14); AR(Y2 + H2 + .05, 3.12, 4.38, .03, a0 + .05, a1 - .05, 'coqueF', 'dessusCouronne', 14)
        AR(Y2 + .42, 4.4, 4.53, .42, a0 + .1, a1 - .1, 'graphite', 'cadreBaie', 12); AR(Y2 + .47, 4.43, 4.56, .32, a0 + .12, a1 - .12, 'lumBleu', 'baie', 12)
        for j in range(5): RB(a0 + .12 + (a1 - a0 - .24) * j / 4, 4.54, Y2 + .43, .07, .4, .05, 'graphite', 'meneauC')
        AR(Y2 + .2, 4.4, 4.55, .12, a0 + .01, a1 - .01, J, 'bandeCour', 14); AR(Y2 + .13, 4.4, 4.58, .06, a0 - .01, a1 + .01, 'graphite', 'plintheCour', 14)
        for d, a in ((-1, a0), (1, a1)): RB(a, 3.75, Y2 + .12, 1.2, .8, .06, 'graphite', 'jouePassage', .01)
        yt = Y2 + H2 + .08
        if k in (1, 2): RB(am, 3.75, yt, .75, .3, .95, 'coqueF', 'groupeAir', .03); [RB(am, 3.75 - .24 + i * .16, yt + .3, .07, .02, .75, 'grille', 'lameAir') for i in range(4)]
        elif k == 0: RB(am, 3.75, yt, .7, .07, .7, 'graphite', 'trappeToit', .01); RB(am, 3.75, yt + .06, .5, .04, .5, 'jaune', 'dessusTrappe', .01)
        else: x, z = PC(am, 3.75); cyl(.18, .1, x, yt, z, 'graphite', 16, .01, 'piedAntenne'); cyl(.025, 1.3, x, yt + .08, z, 'acierC', 8, 0, 'antenne'); voyant(x, yt + 1.42, z); RB(am, 3.45, yt, .3, .22, .8, 'coqueF', 'coffretRadio', .02)
    # ---- D. quais
    for k in range(4):
        c, s = ((1, 0), (0, 1), (-1, 0), (0, -1))[k]; P = lambda u, v=0: (c * u - s * v, s * u + c * v); a = k * pi / 2; X3 = lambda u, y, v=0: (P(u, v)[0], y, P(u, v)[1])
        def bx(u, y, lr, h, lt, m, nom, v=0, bev=0): x, z = P(u, v); return box(lt if s else lr, h, lr if s else lt, x, y, z, m, bev, nom)
        bx(7.55, B, 3.1, 2.75, 3.0, 'coque', 'quai', bev=.1); bx(7.55, B - .01, 3.22, .24, 3.12, 'graphite', 'jupeQuai', bev=.02); bx(7.55, B + 2.73, 3.2, .16, 3.1, 'graphite', 'toitQuai', bev=.02); bx(7.55, B + 2.87, 2.9, .04, 2.8, 'coqueF', 'dessusQuai'); bx(7.55, B + 1.95, 3.18, .16, 3.08, J, 'bandeQuai')
        for v in (-1.46, 1.46): bx(9.05, B + .2, .16, 2.55, .2, 'graphite', 'angleQuai', v, .02)
        for v in (-1, 1):
            bx(9.12, B + 1.5, .05, .34, .62, 'graphite', 'cadreEcran', v * .82); bx(9.14, B + 1.55, .04, .24, .5, 'lumVerte', 'ecranQuai', v * .82)
            for u in (6.95, 8.15): bx(u, B + .7, .8, .5, .04, 'graphite', 'cadreGrille', v * 1.51); [bx(u, B + .78 + i * .13, .66, .05, .04, 'grille', 'lameGrille', v * 1.53) for i in range(3)]
            for i in range(5): x, z = P(6.5 + i * .55, v * 1.51); rivet(x, B + 2.4, z, 'x' if s else 'z', .035)
        x, z = P(7.55, -1.62); echelle(x, z, B, B + 2.95, ('-z', 'x', 'z', '-x')[k], cage=False, m='acierC')
        garde_corps([P(8.9, -1.35), P(8.9, 1.35), P(6.85, 1.35)], B + 2.9, .4, 'jaune', .018)
        bx(8.1, B + 2.9, .9, .3, 1.1, 'coqueF', 'groupeQuai', .5, .03); [bx(7.8 + i * .2, B + 3.2, .09, .02, .9, 'grille', 'lameQuai', .5) for i in range(4)]
        x, z = P(8.55, -1.05); cyl(.07, .12, x, B + 2.9, z, 'graphite', 10, 0, 'piedGyro'); sphere(.09, x, B + 3.08, z, 'orange', 12, 8, 'gyro')
        # monte-charge et passage du chariot
        bx(5.95, Y2 - .02, 1.5, 1.6, 1.9, 'coque', 'monteCharge', bev=.05); bx(5.95, Y2 + 1.56, 1.6, .12, 2.0, 'graphite', 'toitMonte', bev=.015); bx(5.95, Y2 + 1.3, 1.56, .1, 1.96, J, 'bandeMonte')
        bx(5.19, Y2 + .1, .06, 1.22, 1.5, 'graphite', 'cadrePorte'); bx(5.165, Y2 + .1, .06, 1.12, 1.24, 'noir', 'porteMonte'); bx(5.15, Y2 + 1.24, .06, .06, 1.1, 'lumVerte', 'feuPorte')
        for v in (-.68, .68): [bx(5.155, Y2 + .14 + i * .22, .05, .11, .1, 'jaune', 'hachurePorte', v) for i in range(5)]
        for v in (-1, 1): [bx(5.95, Y2 + .35 + i * .17, .8, .06, .05, 'graphite', 'ouieMonte', v * .96) for i in range(4)]
        for v in (-.32, .32): bx(3.36, Y2 + .035, 3.62, .07, .09, 'acierC', 'rail', v)
        for i in range(8): bx(2.45 + i * .36, Y2 - .01, .14, .05, .95, 'graphite', 'traverse')
        bx(1.94, Y2 - .06, .82, .1, 1.1, 'graphite', 'passerelle', bev=.01); bx(1.94, Y2 + .035, .8, .015, .36, 'jaune', 'milieuPasserelle')
        for v in (-.32, .32): bx(1.565, Y2 + .03, .07, .22, .14, 'orange', 'butoir', v); poutre(X3(1.62, Y2 - .05, v), X3(1.99, Y2 - .45, v), .07, .07, 'graphite', 'consolePass')
        xc, zc = P(5.75); ch = vide('Chariot%d' % k, xc, Y2 + .1, zc); V = lambda o: enfant(o, ch)
        V(bx(5.75, Y2 + .19, .86, .1, 1.0, 'graphite', 'chassisCh')); [V(bx(5.75 + u, Y2 + .27, .08, .09, 1.0, 'jaune', 'butee')) for u in (-.38, .38)]
        for u in (-.28, .28):
            for v in (-.32, .32): x, z = P(5.75 + u, v); V(cyl(.1, .08, x - (.04 if s else 0), Y2 + .2, z - (0 if s else .04), 'acierC', 14, 0, 'roue', 'x' if s else 'z'))
        ca = vide('Caisse%d' % k, xc, Y2 + .29, zc); V = lambda o: enfant(o, ca)
        V(bx(5.75, Y2 + .3, .6, .55, .8, 'orange', 'caisse', bev=.03)); [V(bx(5.75, Y2 + .29, .64, .58, .07, 'graphite', 'cerclage', v)) for v in (-.24, .24)]; V(bx(5.75, Y2 + .85, .3, .03, .3, 'coque', 'etiquette'))
        x, z = P(11.5); bouche(round(x, 3), round(z, 3), ('+x', '+z', '-x', '-z')[k], True, 2.4, None)
        # ---- halo : pilier, socle, nœud, émetteur d'énergie du grimpeur
        YH = 7.2
        RB(a, 5.95, Y2 + 1.67, .7, YH - Y2 - 1.6, .8, 'graphite', 'pilier', .04); RB(a, 5.95, Y2 + 1.67, 1.0, .4, 1.1, 'coque', 'piedPilier', .05); RB(a, 5.95, Y2 + 2.02, .8, .1, .9, J, 'baguePilier', .01)
        for v in (-1, 1): bx(5.95, Y2 + 2.25, .36, 1.75, .06, 'coqueF', 'flancPilier', v * .4, .01); [rivet(*(lambda q: (q[0], Y2 + 1.85, q[1]))(P(5.95 + u, v * .555)), 'x' if s else 'z', .04) for u in (-.35, .35)]
        tube([X3(6.33, Y2 + 2.0, .2), X3(6.33, YH - .1, .2)], .04, 'noir', 'cablePilier', 1); tube([X3(6.33, Y2 + 2.0, .05), X3(6.33, YH - .1, .05)], .04, 'orange', 'cablePilier', 1)
        RB(a, 5.75, YH - .15, 1.1, 1.2, 1.3, 'coque', 'noeudHalo', .08); RB(a, 5.75, YH + 1.04, .9, .06, 1.1, 'graphite', 'dessusNoeud', .01); RB(a, 5.18, YH + .5, .06, .14, .8, 'lumBleu', 'feuNoeud')
        x, z = P(5.75); cyl(.13, .2, x, YH + 1.08, z, 'graphite', 14, 0, 'piedEmetteur'); tour([(.08, 0), (.4, .26), (.42, .3), (.36, .28), (.06, .08), (0, .08)], x, YH + 1.26, z, 'coqueF', 24, 'emetteur'); cyl(.025, .34, x, YH + 1.32, z, 'acierC', 8, 0, 'mireEmetteur'); sphere(.05, x, YH + 1.68, z, 'cyan', 10, 6, 'voyantC')
        # projecteurs aux coins de la dalle
        a = D4[k]; x, z = PC(a, 14.3); cyl(.28, .14, x, B, z, 'graphite', 16, .01, 'piedMat'); cyl(.07, 3.14, x, B + .1, z, 'coqueF', 12, 0, 'mat'); RB(a, 14.2, B + 3.2, .26, .1, 1.1, 'graphite', 'traverseMat', .01); [box(.2, .24, .4, x - .16 * math.cos(a) - v * math.sin(a), B + 3.02, z - .16 * math.sin(a) + v * math.cos(a), 'graphite', .02, 'projecteur', ry=-a) or box(.03, .17, .32, x - .275 * math.cos(a) - v * math.sin(a), B + 3.055, z - .275 * math.sin(a) + v * math.cos(a), 'blanc', 0, 'lampe', ry=-a) for v in (-.32, .32)]
    secteur(0, 0, YH, [(6.4, 0), (6.4, .2), (6.3, .2), (6.3, .7), (6.4, .7), (6.4, .9), (5.65, .9), (5.65, 0)], 0, TT - 1e-4, 'coque', 'halo', 72)
    AN(YH + .88, 5.8, 6.25, .04, 'graphite', 'dessusHalo', 72); AN(YH + .38, 5.62, 5.7, .14, J, 'bandeHalo', 72)
    for k in range(24):
        a = (k + .5) * pi / 12
        if min(abs((a - q * pi / 2 + pi) % TT - pi) for q in range(4)) > .15: RB(a, 6.02, YH + .9, .5, .045, .09, 'coqueF', 'jointHalo'); RB(a, 6.02, YH - .03, .5, .05, .2, 'lumBleu', 'feuHalo')
    # ---- E. grimpeur (vide Grimpeur)
    gr = vide('Grimpeur', 0, Y2 + .35, 0); G_ = lambda o: enfant(o, gr); y = Y2 + .35
    for a in (0, pi):
        G_(secteur(0, 0, y, [(.62, 0), (1.05, 0), (1.28, .25), (1.28, 1.75), (1.05, 2.15), (.62, 2.3)], a + .24, a + pi - .24, 'coque', 'coqueGr', 16))
        for h in (.4, 1.5): G_(secteur(0, 0, y + h, [(1.33, 0), (1.33, .2), (1.1, .2), (1.1, 0)], a + .22, a + pi - .22, 'jaune', 'bandeGr', 16))
        G_(secteur(0, 0, y + .76, [(1.31, 0), (1.31, .58), (1.1, .58), (1.1, 0)], a + .56, a + pi - .56, 'graphite', 'cadreGr', 12)); G_(secteur(0, 0, y + .82, [(1.33, 0), (1.33, .46), (1.14, .46), (1.14, 0)], a + .6, a + pi - .6, 'lumBleu', 'baieGr', 12))
        for j in range(1, 4): G_(RB(a + .6 + (pi - 1.2) * j / 4, 1.32, y + .8, .08, .5, .05, 'graphite', 'meneauGr'))
        x, z = PC(a + pi / 2, .9); G_(cyl(.1, .16, x, y + 2.2, z, 'graphite', 12, 0, 'piedFeuGr')); G_(sphere(.1, x, y + 2.4, z, 'orange', 12, 8, 'feuGr'))
    for h in (.45, 1.15, 1.85):
        for sx in (-1, 1): G_(cyl(.27, .3, sx * .72, y + h, -.15, 'graphite', 18, 0, 'galet', 'z')); G_(cyl(.13, .38, sx * .72, y + h, -.19, 'acierC', 12, 0, 'moyeuGalet', 'z'))
    for sx in (-1, 1): [G_(box(.12, 1.85, .05, sx * .72, y + .22, sz * .235, 'coqueF', .01, 'chape')) for sz in (-1, 1)]
    G_(secteur(0, 0, y - .14, [(1.42, 0), (1.42, .15), (.55, .15), (.55, 0)], 0, TT - 1e-4, 'graphite', 'recepteur', 36)); G_(tore(1.2, .06, 0, y - .14, 0, 'cyan', 36, 6, 'feuRecepteur'))
    # semelles et tirants : la partie basse des contreforts attend dès la phase 1
    for a in D4:
        RB(a, 9.8, B, 1.7, .3, 2.2, 'graphite', 'semelle', .04); RB(a, 9.8, B + .28, 1.5, .03, 2.0, 'coqueF', 'dessusSemelle')
    # ---- F. phase 2 : contreforts, arête, nervures, tirants serrés dans la roche
    av = set(bpy.data.objects)
    for a in D4:
        c, s = math.cos(a), math.sin(a); Q = lambda r, h, v=0: (c * r - s * v, B + h, s * r + c * v)
        enveloppe([Q(r, h, v) for v in (-.7, .7) for r, h in ((6.0, .02), (6.0, 2.1), (6.7, 2.1), (9.85, .5), (9.85, .02))], 'coque', 'contrefort'); poutre(Q(10.0, .55), Q(6.35, 2.32), .7, .22, 'graphite', 'arete'); poutre(Q(9.6, .74), Q(6.75, 2.13), .3, .3, J, 'filetArete')
        for v in (-1, 1):
            for r in (7.4, 8.1, 8.8): poutre(Q(r, .3, v * .72), Q(r, 2.15 - (r - 6.7) * .508 - .14, v * .72), .12, .1, 'coqueF', 'nervureC')
            poutre(Q(6.75, .3, v * .72), Q(9.75, .3, v * .72), .1, .12, 'graphite', 'lisseC')
            x, _, z = Q(9.95, 0, v * .86)
            cyl(.27, .07, x, B + .3, z, 'graphite', 18, 0, 'plaqueTirant'); cyl(.17, .4, x, B + .36, z, 'orange', 18, .01, 'tirant'); cyl(.1, .16, x, B + .74, z, 'acierC', 6, 0, 'ecrouTirant')
            x, _, z = Q(9.2, 0, v * .95); cyl(.09, .16, x, B + .3, z, 'acierC', 6, 0, 'ecrouSem')
        x, _, z = Q(10.35, 0); cyl(.06, .3, x, B + .3, z, 'graphite', 10, 0, 'piedFeu'); sphere(.09, x, B + .66, z, 'orange', 10, 6, 'feuPied')
    marque(2, av)
    # ---- G. phase 3 : tour de guidage, huit jambes, anneau et quatre bras haubanés
    av = set(bpy.data.objects); yg = YH + .15; yb = Y2 + H2 + .07
    for k in range(4):
        a = k * pi / 2; c, s = math.cos(a), math.sin(a); poutre((1.75 * c, yg + .3, 1.75 * s), (5.3 * c, yg + .3, 5.3 * s), .34, .3, 'graphite', 'bras'); poutre((2.0 * c, yg + .47, 2.0 * s), (5.15 * c, yg + .47, 5.15 * s), .16, .08, J, 'dessusBras')
        for d in (-1, 1):
            u, w = a + d * (g + .1), a + d * .3; p, q = (3.5 * math.cos(u), yb, 3.5 * math.sin(u)), (1.8 * math.cos(w), yg + .1, 1.8 * math.sin(w)); L = lambda t: tuple(m + (n - m) * t for m, n in zip(p, q))
            poutre(p, q, .16, .16, 'coque', 'jambe'); RB(u, 3.5, yb, .55, .1, .45, 'graphite', 'piedJambe', .01); poutre(L(.05), L(.13), .24, .24, 'graphite', 'gaineJambe'); poutre(L(.5), L(.55), .22, .22, J, 'bagueJambe')
            for e in (-.2, .2): x, z = PC(u + e * .28, 3.5 + e * .8); cyl(.045, .05, x, yb + .1, z, 'acierC', 6, 0, 'ecrouJ')
    AN(yb + (yg + .1 - yb) * .55, 2.5, 2.62, .1, 'graphite', 'ceintureTour', 48)
    AN(yg, 1.52, 1.95, .6, 'coque', 'anneauGuide', 40); AN(yg + .22, 1.85, 2.0, .16, J, 'bandeGuide', 40); AN(yg + .58, 1.6, 1.88, .05, 'graphite', 'dessusGuide', 40); AN(yg - .04, 1.6, 1.88, .05, 'lumBleu', 'feuGuide', 40)
    for a in D4: x, z = PC(a, 1.74); cyl(.05, .1, x, yg + .62, z, 'graphite', 10, 0, 'piedVG'); sphere(.07, x, yg + .77, z, 'cyan', 10, 6, 'voyantC'); RB(a, 1.98, yg + .08, .12, .44, .4, 'graphite', 'boitierGuide', .015)
    marque(3, av)
    # ---- H. sol : bandes de danger en vraies pièces (la peinture cuite bave sur une dalle aussi grande)
    def bandes(a, b, larg=.36, pas=.5):
        L = math.dist(a, b); ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L; q = larg / 2; cl = lambda u: max(.02, min(L - .02, u))
        W = lambda u, v, y: (a[0] + ux * u - uz * v, y, a[1] + uz * u + ux * v)
        enveloppe([W(u, v, y) for u in (0, L) for v in (-q, q) for y in (B - .01, B + .02)], 'graphite', 'fondBande')
        n = int((L + larg) / pas) + 1
        for i in range(n):
            u = i * pas - larg; U = [cl(u), cl(u + pas / 2), cl(u + pas / 2 + larg), cl(u + larg)]
            if U[2] - U[3] < .03 and U[1] - U[0] < .03: continue
            enveloppe([W(m, v, y) for m, v in zip(U, (-q + .02, -q + .02, q - .02, q - .02)) for y in (B, B + .032)], 'jaune', 'bandeJaune')
    for sx in (-1, 1):
        for sz in (-1, 1): bandes((sx * 10.9, sz * 10.8), (sx * 8.4, sz * 10.8)); bandes((sx * 10.8, sz * 10.58), (sx * 10.8, sz * 8.4))
    for k in range(4):
        c, s = ((1, 0), (0, 1), (-1, 0), (0, -1))[k]; P = lambda u, v=0: (c * u - s * v, s * u + c * v)
        for v in (-1, 1): bandes(P(9.45, v * .85), P(9.45, v * 2.35)); (x0, z0), w = P(10.3, v * .78), (.1, 1.6); box(w[0] if s else w[1], .035, w[1] if s else w[0], x0, B - .005, z0, 'jaune', 0, 'ligneQuai')

LAB_E = 1.3                                                                      # hauteur d'un étage du laboratoire (la même dans le jeu)
def n_laboratoire_bloc():
    """laboratoire empilable, volumes : Corps = rez-de-chaussée, Phase2 = module d'étage (cloné par le jeu tous les LAB_E), Phase3 = toit"""
    import bpy
    B = socleC(3.86, 3.86); J = 'sarcelle'; pi = math.pi; E = LAB_E
    PAL.update(paqI=('#d64a3a', .4, .05), paqII=('#2f74d0', .4, .05)); cx, zs, xs = .425, -.5, -1.175     # centre du carrousel, axe du monte-charge (z, x)
    F0 = B + .42                                                                   # plancher du rez-de-chaussée
    def marque(n, avant):
        for o in bpy.data.objects:
            if o not in avant: o['phase'] = n
    def niveau(F, k):
        """un niveau posé sur le plancher F : poteaux, allèges, analyseurs, chambre ; vides Carrousel<k> et Verriere<k>"""
        h = E - .2
        for x in (-.72, 1.57):
            for z in (-1.47, 1.47): box(.34, h, .34, x, F, z, 'coque', .04, 'poteau')
        for z in (-1, 1): box(1.96, .14, .12, cx, F, z * 1.54, 'coque', .01, 'allege'); box(.06, h, .1, cx, F, z * 1.54, 'graphite', 0, 'meneau')
        box(.12, .14, 1.4, -.78, F, .6, 'coque', .01, 'allege')
        box(.2, h, 2.62, 1.6, F, 0, 'coque', .02, 'murArriere'); ouies(1.71, F + .4, .75, 4, 'z', .7); box(.12, h + .2, .5, 1.75, F - .2, -.6, 'graphite', .02, 'gaine')
        # table du carrousel, chambre de mesure au centre
        secteur(cx, 0, F, [(1.02, 0), (1.02, .24), (.62, .24), (.62, 0)], .02, 2 * pi + .0199, 'graphite', 'tableCarrousel', 40)
        cyl(.5, .3, cx, F, 0, 'coque', 28, .02, 'baseChambre'); cyl(.36, h - .36, cx, F + .3, 0, 'cyan', 28, 0, 'chambre'); secteur(cx, 0, F + h - .24, [(.5, 0), (.5, .17), (.35, .17), (.35, 0)], .03, 2 * pi + .0299, 'coque', 'teteChambre', 28)
        for y in (.48, .66): tore(.385, .03, cx, F + y, 0, 'graphite', 28, 6, 'bagueChambre')
        # quatre analyseurs en portique au-dessus de la piste
        for i in range(4):
            a = -.35 + i * pi / 2; c, s = math.cos(a), math.sin(a); P = lambda r, y: (cx + r * c, F + y, r * s)
            poutre(P(1.07, 0), P(1.07, .67), .12, .12, 'coque', 'piedAnalyseur'); poutre(P(1.13, .74), P(.6, .74), .2, .13, 'coque', 'brasAnalyseur'); poutre(P(1.0, .665), P(.7, .665), .1, .05, 'lumBleu', 'lampeAnalyseur')
        box(.34, .27, .42, -.74, F, zs, 'graphite', .01, 'transfert')
        g = vide('Carrousel%d' % k, cx, F, 0); enfant(secteur(cx, 0, F + .25, [(1.0, 0), (1.0, .04), (.64, .04), (.64, 0)], .02, 2 * pi + .0199, 'acierC', 'plateau', 40), g)
        for i in range(8):
            a = i * pi / 4; enfant(box(.2, .2, .2, cx + .82 * math.cos(a), F + .29, .82 * math.sin(a), ('paqI', 'paqII')[i % 2], .02, 'paquet', ry=-a), g)
        v = vide('Verriere%d' % k, cx, F, 0)
        for z in (-1, 1): enfant(box(1.95, h - .14, .03, cx, F + .14, z * 1.54, 'lumBleu', 0, 'vitre'), v)
        enfant(box(.03, h - .14, 1.4, -.78, F + .14, .6, 'lumBleu', 0, 'vitre'), v)
        return v
    def puits(y0, y1, v):
        """monte-charge devant les étages : quatre montants, une ceinture, trois vitres"""
        for x in (xs - .24, xs + .24):
            for z in (zs - .3, zs + .3): box(.07, y1 - y0, .07, x, y0, z, 'graphite', 0, 'montantMC')
        for z in (-.3, .3): box(.41, .06, .05, xs, y1 - .06, zs + z, 'graphite', 0, 'ceintureMC')
        box(.05, .06, .53, xs - .24, y1 - .06, zs, 'graphite', 0, 'ceintureMC')
        enfant(box(.02, y1 - y0 - .06, .53, xs - .24, y0, zs, 'lumBleu', 0, 'vitre'), v)
        for z in (-.3, .3): enfant(box(.41, y1 - y0 - .06, .02, xs, y0, zs + z, 'lumBleu', 0, 'vitre'), v)
    plancher = lambda F: (box(2.65, .2, 3.3, cx, F - .2, 0, 'graphite', .02, 'plancher'), box(2.7, .09, 3.35, cx, F - .145, 0, J, .01, 'bandePlancher'))
    # ---- rez-de-chaussée : soubassement, sas d'arrivée des paquets
    box(2.65, .42, 3.3, cx, B, 0, 'coque', .03, 'soubassement'); box(2.72, .1, 3.37, cx, B, 0, 'graphite', .01, 'plinthe'); box(2.69, .08, 3.34, cx, B + .26, 0, J, 0, 'bandeSoub')
    zm = 1.72; X0 = -1.45
    for z in (zs - .58, zs + .58): box(.55, zm, .34, -1.175, B, z, 'coque', .02, 'sas')
    box(.12, zm - 1.3 + .02, .84, X0 + .06, B + 1.28, zs, 'coque', 0, 'frontSas')
    bouche(-2, zs, '-x', True, 2 + X0, None)
    v = niveau(F0, 1); puits(B + .3, F0 + E - .2, v)
    # ---- module d'étage
    av = set(bpy.data.objects); F = F0 + E; plancher(F); v = niveau(F, 2); puits(F - .2, F + E - .2, v); marque(2, av)
    # ---- toit : dalle percée, coupole sur le carrousel du dernier étage, tête du monte-charge, parabole, ventilation
    av = set(bpy.data.objects); F = F0 + 2 * E; plancher(F); dessus = box(2.45, .03, 3.1, cx, F - .005, 0, 'coqueF', .01, 'dessusToit'); _creuser_cyl(1.0, F - .5, F + .5, ('plancher.001', 'dessusToit'), cx, 0); _creuser_cyl(1.05, F - .5, F + .5, ('bandePlancher.001',), cx, 0)
    secteur(cx, 0, F - .02, [(1.14, 0), (1.14, .14), (.99, .14), (.99, 0)], .03, 2 * pi + .0299, 'coque', 'margelle', 40)
    v = vide('Verriere3', cx, F, 0); enfant(tour([(1.04, 0), (.98, .16), (.78, .32), (.45, .42), (0, .45)], cx, F + .1, 0, 'lumBleu', 32, 'coupole'), v)
    for i in range(4):
        a = pi / 4 + i * pi / 2; pts = [(1.05, .1), (.99, .27), (.79, .43), (.45, .53), (.0, .56)]
        for (r, y), (q, w) in zip(pts, pts[1:]): poutre((cx + r * math.cos(a), F + y, r * math.sin(a)), (cx + q * math.cos(a), F + w, q * math.sin(a)), .05, .05, 'graphite', 'nervure')
    box(.62, .5, .74, xs, F - .2, zs, 'coque', .03, 'teteMC'); box(.66, .08, .78, xs, F + .3, zs, 'graphite', .01, 'toitMC'); box(.64, .08, .76, xs, F + .1, zs, J, 0, 'bandeMC')
    cyl(.16, .1, 1.45, F, 1.36, 'graphite', 16, 0, 'piedParabole'); cyl(.05, .55, 1.45, F + .08, 1.36, 'coqueF', 12, 0, 'matParabole')
    box(.5, .3, .5, 1.45, F, -1.32, 'coqueF', .03, 'groupeAir')
    marque(3, av)
    p = vide('Parabole', 1.45, F + .66, 1.36)
    for o in (tour([(.05, 0), (.3, .12), (.38, .24), (.34, .23), (.05, .06), (0, .06)], 1.45, F + .66, 1.36, 'coque', 24, 'reflecteur'), cyl(.02, .34, 1.45, F + .7, 1.36, 'acierC', 8, 0, 'mire'), sphere(.05, 1.45, F + 1.06, 1.36, 'orange', 10, 6, 'tetemire')): enfant(o, p)
    p.rotation_euler = (math.radians(28), 0, 0)
    # ---- cabine du monte-charge et son paquet (vide Cabine)
    c = vide('Cabine', xs, B + .56, zs)
    for o in (box(.38, .05, .48, xs, B + .56, zs, 'jaune', .01, 'plateauMC'), box(.38, .04, .48, xs, B + .98, zs, 'jaune', .01, 'cielMC'), *[box(.04, .4, .04, xs + sx * .17, B + .6, zs + sz * .22, 'graphite', 0, 'coinMC') for sx in (-1, 1) for sz in (-1, 1)]): enfant(o, c)
    q = vide('PaquetMC', xs, B + .61, zs); enfant(box(.22, .22, .22, xs, B + .61, zs, 'paqI', .02, 'paquet'), q)

def fondre(objs, nom):
    """réunit des pièces en un seul objet (un maillage par matière dans le jeu) ; les chanfreins sont appliqués d'abord"""
    import bpy
    dg = bpy.context.evaluated_depsgraph_get()
    objs = list(objs)
    for i, o in enumerate(objs):
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        if o.type == 'MESH': o.modifiers.clear(); o.data = me
        else:  # un tube (courbe) devient un maillage
            q = bpy.data.objects.new(o.name, me); bpy.context.scene.collection.objects.link(q); q.matrix_world = o.matrix_world.copy(); bpy.data.objects.remove(o); objs[i] = q
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = nom; return objs[0]

def n_laboratoire():
    """laboratoire empilable détaillé : Corps = rez-de-chaussée, Phase2 = module d'étage (cloné par le jeu tous les LAB_E), Phase3 = toit ;
       vides Carrousel1-2, Verriere1-3 (verre), Cabine, PaquetMC, Parabole, Helice0 ; matière lueurLab = chambres de mesure (le jeu les éteint à l'arrêt)"""
    import bpy
    B = socleC(3.86, 3.86); J = 'sarcelle'; pi = math.pi; E = LAB_E; TT = 2 * pi
    PAL.update(paqI=('#d64a3a', .4, .05), paqII=('#2f74d0', .4, .05), lueurLab=('#8fe6ff', .3, 0, '#4cc8ff', 2.2)); cx, zs, xs = .425, -.5, -1.175
    F0 = B + .42; dalles(3.6, 3.6, B, .9, .02); jt = [0.]
    def AN(x, y, z, r0, r1, h, m, nom, n=32):
        jt[0] += .017; return secteur(x, z, y, [(r1, 0), (r1, h), (r0, h), (r0, 0)], jt[0], TT + jt[0] - 1e-4, m, nom, n)
    def marque(n, avant):
        for o in bpy.data.objects:
            if o not in avant: o['phase'] = n
    def niveau(F, k):
        h = E - .2
        for x in (-.72, 1.57):
            for z in (-1.47, 1.47):
                box(.34, h, .34, x, F, z, 'coque', .04, 'poteau'); box(.36, .07, .36, x, F, z, 'graphite', .01, 'piedPoteau')
                for y in (.2, .95): rivet(x + .08, F + y, z + math.copysign(.172, z), 'z', .022); rivet(x - .08, F + y, z + math.copysign(.172, z), 'z', .022)
        for z in (-1, 1):
            box(1.96, .14, .12, cx, F, z * 1.54, 'coque', .01, 'allege'); box(1.94, .03, .07, cx, F + h - .03, z * 1.54, 'graphite', 0, 'cadreHaut'); box(1.94, .025, .13, cx, F + .14, z * 1.54, 'graphite', 0, 'appui')
            for x in (-.23, .425, 1.08): box(.045, h - .185, .08, x, F + .165, z * 1.54, 'graphite', 0, 'meneau')
        box(.12, .14, 1.4, -.78, F, .6, 'coque', .01, 'allege'); box(.13, .025, 1.4, -.78, F + .14, .6, 'graphite', 0, 'appui'); box(.07, .03, 1.4, -.78, F + h - .03, .6, 'graphite', 0, 'cadreHaut'); box(.08, h - .185, .045, -.78, F + .165, .6, 'graphite', 0, 'meneau')
        # mur technique : panneaux, ouïes, gaine à colliers, pupitre à écrans côté intérieur
        box(.2, h, 2.62, 1.6, F, 0, 'coque', .02, 'murArriere')
        for z in (-.98, -.22, .3): box(.012, h - .16, .02, 1.7, F + .08, z, 'graphite', 0, 'detJointMur')
        box(.12, h + .2, .5, 1.75, F - .2, -.6, 'graphite', .02, 'gaine')
        for y in (.1, .8): box(.14, .06, .56, 1.75, F + y, -.6, 'coqueF', .008, 'collierGaine')
        box(.02, .34, .3, 1.815, F + .3, -.6, 'coqueF', .005, 'trappeGaine'); rivet(1.826, F + .47, -.5, 'x', .02)
        ouies(1.71, F + .4, .75, 4, 'z', .7)
        box(.2, .34, 1.1, 1.4, F, 0, 'graphite', .02, 'pupitre')
        for z, m in ((-.34, 'lumVerte'), (0, 'lumBleu'), (.34, 'lumVerte')): box(.03, .2, .28, 1.485, F + .4, z, 'graphite', 0, 'cadreEcranL'); box(.02, .15, .22, 1.465, F + .425, z, m, 0, 'ecranL')
        # table du carrousel, chambre de mesure
        AN(cx, F, 0, .62, 1.02, .22, 'graphite', 'tableCarrousel', 36); AN(cx, F + .05, 0, 1.0, 1.035, .04, J, 'lisereTable', 36)
        cyl(.5, .3, cx, F, 0, 'coque', 28, .02, 'baseChambre'); cyl(.36, h - .36, cx, F + .3, 0, 'lueurLab', 24, 0, 'chambre'); AN(cx, F + h - .24, 0, .35, .5, .17, 'coque', 'teteChambre', 28); AN(cx, F + h - .17, 0, .45, .515, .05, J, 'bagueTete', 28)
        for y in (.46, .62): AN(cx, F + y, 0, .355, .4, .035, 'graphite', 'bagueChambre', 24)
        for i in range(4): a = pi / 4 + i * pi / 2 + .2; cyl(.022, h - .5, cx + .43 * math.cos(a), F + .28, .43 * math.sin(a), 'acierC', 8, 0, 'tirantCh')
        # quatre analyseurs : portique sur pied, tête à objectif, câble vers la chambre
        for i in range(4):
            a = -.35 + i * pi / 2; c, s = math.cos(a), math.sin(a); P = lambda r, y, v=0: (cx + r * c - v * s, F + y, r * s + v * c)
            x, y, z = P(1.09, 0); box(.14, .04, .24, x, F, z, 'graphite', 0, 'semelleAn', ry=-a); poutre(P(1.09, .03), P(1.09, .66), .11, .11, 'coque', 'piedAnalyseur')
            poutre(P(1.16, .73), P(.52, .73), .2, .13, 'coque', 'brasAnalyseur'); poutre(P(.94, .8), P(.7, .8), .12, .03, J, 'capotAn')
            x, y, z = P(.82, 0); cyl(.075, .09, x, F + .585, z, 'graphite', 14, 0, 'objectif'); cyl(.05, .012, x, F + .575, z, 'lumBleu', 12, 0, 'lentille')
            box(.02, .02, .05, P(1.152, 0)[0], F + .5, P(1.152, 0)[2], 'lumVerte', 0, 'voyantAn', ry=-a)
            tube([P(1.0, .8, .07), P(.75, .86, .07), P(.46, .84, .07)], .016, 'noir', 'cableAn', 1)
        # passage du monte-charge à la table : petit convoyeur à rouleaux
        box(.32, .2, .4, -.74, F, zs, 'graphite', .01, 'transfert')
        for i in range(4): cyl(.026, .34, -.87 + i * .085, F + .215, zs - .17, 'acierC', 10, 0, 'rouleau', 'z')
        for v in (-.19, .19): box(.32, .09, .02, -.74, F + .19, zs + v, 'jaune', 0, 'joueTransfert')
        box(.05, .07, .07, -.885, F + .72, zs + .3, 'lumVerte', 0, 'feuEtage')
        g = vide('Carrousel%d' % k, cx, F, 0); L = [secteur(cx, 0, F + .25, [(1.0, 0), (1.0, .035), (.64, .035), (.64, 0)], .02, TT + .0199, 'acierC', 'plateau', 36)]
        for i in range(8):
            a = i * pi / 4; x, z = cx + .82 * math.cos(a), .82 * math.sin(a)
            L.append(box(.26, .02, .26, x, F + .285, z, 'graphite', 0, 'support', ry=-a)); L += _cellule(i % 2 + 1, x, F + .305, z, .66, ('paqI', 'paqII')[i % 2], True)
        enfant(fondre(L, 'plateauC%d' % k), g)
        L = [box(1.95, h - .19, .02, cx, F + .16, z * 1.54, 'lumBleu', 0, 'vitre') for z in (-1, 1)] + [box(.02, h - .19, 1.4, -.78, F + .16, .6, 'lumBleu', 0, 'vitre')]
        return L
    def puits(y0, y1, L):
        for x in (xs - .24, xs + .24):
            for z in (zs - .3, zs + .3): box(.06, y1 - y0, .06, x, y0, z, 'graphite', 0, 'montantMC')
        for y in (y1 - .06, *((y0 + (y1 - y0) * .47,) if y1 - y0 < 1.5 else ())):
            for z in (-.3, .3): box(.42, .05, .045, xs, y, zs + z, 'graphite', 0, 'ceintureMC')
            box(.045, .05, .54, xs - .24, y, zs, 'graphite', 0, 'ceintureMC')
        for z in (-.255, .255): box(.05, y1 - y0, .025, xs, y0, zs + z, 'acierC', 0, 'railMC')
        L.append(box(.014, y1 - y0 - .06, .54, xs - .24, y0, zs, 'lumBleu', 0, 'vitre'))
        for z in (-.3, .3): L.append(box(.42, y1 - y0 - .06, .014, xs, y0, zs + z, 'lumBleu', 0, 'vitre'))
    def plancher(F):
        a = box(2.65, .2, 3.3, cx, F - .2, 0, 'graphite', .02, 'plancher'); b = box(2.7, .09, 3.35, cx, F - .145, 0, J, .01, 'bandePlancher')
        for z in (-1, 1):
            for x in (-.6, 1.45): box(.16, .035, .03, x, F - .118, z * 1.68, 'lumBleu', 0, 'feuPlancher')
        return a, b
    def vitrage(k, L, F): enfant(fondre(L, 'vitres%d' % k), vide('Verriere%d' % k, cx, F, 0))
    # ---- A. rez-de-chaussée : soubassement, sas des paquets, porte de service, gaz et courant
    box(2.65, .42, 3.3, cx, B, 0, 'coque', .03, 'soubassement'); box(2.72, .1, 3.37, cx, B, 0, 'graphite', .01, 'plinthe'); box(2.69, .08, 3.34, cx, B + .26, 0, J, 0, 'bandeSoub')
    for z in (-1, 1):
        for x in (-.35, 1.2): ouies(x, B + .13, z * 1.66, 2, 'x', .5)
        for x in (.1, .75): box(.02, .3, .012, x, B + .11, z * 1.65, 'graphite', 0, 'detJointSoub')
    zm = 1.72; X0 = -1.45
    for v in (-.58, .58):
        z = zs + v; box(.55, zm, .34, -1.175, B, z, 'coque', .02, 'sas'); box(.58, .1, .37, -1.175, B, z, 'graphite', .01, 'plintheSas'); box(.59, .07, .38, -1.175, B + zm - .03, z, 'graphite', .01, 'coiffeSas'); box(.565, .08, .355, -1.175, B + 1.42, z, J, 0, 'bandeSas')
        for y in (.4, 1.1): rivet(X0 - .002, B + y, z + math.copysign(.09, v), 'x', .022)
    box(.12, zm - 1.28, .84, X0 + .06, B + 1.28, zs, 'coque', 0, 'frontSas'); box(.04, .13, .5, X0 - .005, B + 1.47, zs, 'graphite', 0, 'enseigne')
    for i in range(3): box(.02, .07, .1, X0 - .03, B + 1.5, zs - .15 + i * .15, ('paqI', 'coque', 'paqII')[i], 0, 'pastille')
    bouche(-2, zs, '-x', True, 2 + X0, None)
    L = niveau(F0, 1); puits(B + .3, F0 + E - .2, L); vitrage(1, L, F0)
    # deux bouteilles d'azote des analyseurs, et le coffret électrique de l'autre côté du sas
    box(.34, .06, .78, -1.2, B, 1.1, 'graphite', .01, 'socleGaz')
    for z in (.9, 1.3): cyl(.13, .72, -1.22, B + .05, z, 'coque', 18, .03, 'bouteille'); cyl(.134, .1, -1.22, B + .56, z, 'bleu', 18, 0, 'bandeBouteille'); cyl(.045, .1, -1.22, B + .76, z, 'acierC', 10, 0, 'robinet')
    box(.05, .05, .7, -1.05, B + .4, 1.1, 'graphite', 0, 'ratelier'); conduite([(-1.22, B + .87, 1.3), (-1.22, B + .92, 1.3), (-1.22, B + .92, .9), (-1.22, B + .92, .72), (-1.05, B + .92, .72), (-1.05, B + .34, .72), (-.88, B + .34, .72)], .025, 'acierC', 'azote'); tube([(-1.22, B + .84, .9), (-1.22, B + .93, .9)], .024, 'acierC', 'azote', 1)
    box(.4, .85, .3, -1.2, B, -1.52, 'coqueF', .02, 'coffretElec'); box(.42, .06, .32, -1.2, B + .84, -1.52, 'graphite', .01, 'toitCoffret'); box(.02, .6, .24, -1.405, B + .12, -1.52, 'coque', 0, 'porteCoffret'); box(.02, .13, .1, -1.415, B + .5, -1.52, 'jaune', 0, 'panneauDanger'); sphere(.025, -1.42, B + .3, -1.46, 'lumVerte', 8, 5, 'voyantCoffret')
    tube([(-1.0, B + .2, -1.52), (-.88, B + .2, -1.52)], .05, 'noir', 'cableCoffret', 1)
    for v in (-.72, .72): trait((-1.9, zs + v), (-1.5, zs + v), .05, B + .025)
    # ---- B. module d'étage
    av = set(bpy.data.objects); F = F0 + E; plancher(F); L = niveau(F, 2); puits(F - .2, F + E - .2, L); marque(2, av); vitrage(2, L, F)
    # ---- C. toit
    av = set(bpy.data.objects); F = F0 + 2 * E; pl, bd = plancher(F); d = box(2.45, .03, 3.1, cx, F - .005, 0, 'coqueF', .01, 'dessusToit'); _creuser_cyl(1.0, F - .5, F + .5, (pl.name, d.name), cx, 0); _creuser_cyl(1.05, F - .5, F + .5, (bd.name,), cx, 0)
    AN(cx, F - .02, 0, .99, 1.14, .14, 'coque', 'margelle', 40); AN(cx, F + .115, 0, 1.0, 1.1, .025, 'graphite', 'jointCoupole', 40)
    for i in range(16): a = (i + .5) * pi / 8; sphere(.02, cx + 1.145 * math.cos(a), F + .06, 1.145 * math.sin(a), 'acierC', 6, 4, 'detBoulonC')
    for i in range(4):
        a = pi / 4 + i * pi / 2; pts = [(1.05, .1), (.99, .27), (.79, .43), (.45, .53), (.0, .56)]
        for (r, y), (q, w) in zip(pts, pts[1:]): poutre((cx + r * math.cos(a), F + y, r * math.sin(a)), (cx + q * math.cos(a), F + w, q * math.sin(a)), .045, .045, 'graphite', 'nervure')
    cyl(.09, .06, cx, F + .53, 0, 'graphite', 16, .01, 'clefCoupole'); sphere(.045, cx, F + .61, 0, 'lumBleu', 10, 6, 'feuCoupole')
    box(.62, .5, .74, xs, F - .2, zs, 'coque', .03, 'teteMC'); box(.66, .07, .78, xs, F + .3, zs, 'graphite', .01, 'toitMC'); box(.64, .08, .76, xs, F + .12, zs, J, 0, 'bandeMC'); ouies(xs, F - .1, zs + .375, 2, 'x', .4)
    cyl(.13, .34, xs + .02, F + .5, zs - .17, 'coqueF', 16, .01, 'moteurMC', 'z'); cyl(.05, .1, xs + .02, F + .5, zs + .17, 'orange', 12, 0, 'freinMC', 'z'); box(.34, .08, .5, xs, F + .36, zs, 'graphite', .01, 'chassisMC')
    cyl(.14, .1, 1.42, F, 1.33, 'graphite', 16, 0, 'piedParabole'); cyl(.05, .58, 1.42, F + .08, 1.33, 'coqueF', 12, 0, 'matParabole'); tube([(1.36, F + .5, 1.33), (1.3, F + .1, 1.33), (1.24, F + .03, 1.2)], .02, 'noir', 'cablePar', 2)
    ventilo(1.38, F, -1.3, .17, 0, 'ventL'); box(.4, .02, .36, .7, F + .02, 1.36, 'graphite', .005, 'cadreTrappeL'); box(.32, .03, .28, .7, F + .03, 1.36, 'coque', .01, 'trappeL'); box(.1, .02, .03, .7, F + .06, 1.44, 'acierC', 0, 'poigneeT')
    conduite([(1.1, F + .1, -1.3), (.7, F + .1, -1.3), (.7, F + .02, -1.3)], .045, 'acierC', 'gaineAir')
    for P in ([(-.84, 0), (-.84, 1.58), (1.68, 1.58), (1.68, -1.58), (-.84, -1.58), (-.84, -1.0)],): garde_corps(P, F + .01, .26, 'jaune', .014)
    cyl(.045, .08, -.66, F + .02, 1.38, 'graphite', 10, 0, 'piedGyroL'); sphere(.06, -.66, F + .14, 1.38, 'orange', 10, 6, 'gyroL')
    marque(3, av)
    enfant(tour([(1.04, 0), (.98, .16), (.78, .32), (.45, .42), (0, .45)], cx, F + .1, 0, 'lumBleu', 32, 'coupole'), vide('Verriere3', cx, F, 0))
    p = vide('Parabole', 1.42, F + .68, 1.33); y = F + .68
    pc = [tour([(.05, 0), (.27, .1), (.35, .22), (.32, .215), (.05, .055), (0, .055)], 1.42, y, 1.33, 'coque', 24, 'reflecteur'), cyl(.02, .32, 1.42, y + .04, 1.33, 'acierC', 8, 0, 'mire'), cyl(.045, .06, 1.42, y + .34, 1.33, 'orange', 10, 0, 'tetemire'), box(.12, .1, .12, 1.42, y - .07, 1.33, 'graphite', .01, 'rotule')]
    for i in range(3): a = i * TT / 3; pc.append(poutre((1.42 + .3 * math.cos(a), y + .17, 1.33 + .3 * math.sin(a)), (1.42, y + .36, 1.33), .016, .016, 'graphite', 'jambeMire'))
    o = fondre(pc, 'parabole'); bpy.context.view_layer.update()                    # inclinée d'abord : le vide tourne autour de la verticale
    c = G(1.42, y, 1.33); o.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(math.radians(38), 4, 'X') @ Matrix.Translation(-c) @ o.matrix_world; bpy.context.view_layer.update(); enfant(o, p)
    # ---- D. cabine du monte-charge et son paquet
    c = vide('Cabine', xs, B + .56, zs)
    enfant(fondre([box(.38, .05, .44, xs, B + .56, zs, 'jaune', .01, 'plateauMC'), box(.38, .04, .44, xs, B + .98, zs, 'jaune', .01, 'cielMC'), box(.18, .06, .2, xs, B + 1.02, zs, 'graphite', .01, 'attache'), *[box(.035, .4, .035, xs + sx * .17, B + .6, zs + sz * .2, 'graphite', 0, 'coinMC') for sx in (-1, 1) for sz in (-1, 1)]], 'cabine'), c)
    enfant(fondre(_cellule(1, xs, B + .61, zs, .75, 'paqI', True), 'paquetMC'), vide('PaquetMC', xs, B + .61, zs))

FON_P = .32   # pas des moules de la chaîne de coulée (vide Moules)
FON_X = (.18, .5, .82, 1.14, 1.46)
def n_fonderie_bloc():
    """fonderie, ébauche : le minerai entre à l'ouest, une benne le monte et le verse dans la trémie du four à induction (creuset rouge dans sa bobine
       de cuivre) ; le métal coule par la rigole dans une chaîne de moules, qui passe sous le caisson de refroidissement ; les lingots sortent à l'est.
       vides : Benne (monte puis pivote, axe à son bord droit), Moules (avance d'un pas FON_P), Lingot0-4 (dans les moules), Coulee (le jet), Fumee"""
    B = socleC(4.86, 4.86); O = 'orange'; fx = -.45; y0 = B + .72; pi = math.pi
    # A. sas du minerai et tour de la benne
    wx = -1.6; hs = 1.72
    box(.7, hs, 1.5, wx, B, 0, 'coque', .03, 'sas'); box(.74, .14, 1.54, wx, B, 0, 'graphite', .01, 'plintheSas'); box(.74, .08, 1.54, wx, B + hs - .06, 0, 'graphite', .01, 'coiffeSas'); box(.72, .08, 1.52, wx, B + 1.5, 0, O, 0, 'bandeSas')
    bouche(-2.5, 0, '-x', True, 2.5 - 1.95, None)
    for z in (-.36, .36): box(.09, 1.75, .09, -1.72, B + hs, z, 'graphite', .01, 'railBenne')
    box(.2, .1, .84, -1.72, B + hs + 1.72, 0, 'graphite', .01, 'teteBenne'); cyl(.1, .3, -1.72, B + hs + 1.82, -.15, 'coqueF', 14, .01, 'treuil', 'z')
    # B. four : embase, creuset dans sa bobine, culasses, couronne, trémie
    box(1.3, .72, 1.5, fx, B, 0, 'coque', .04, 'embaseFour'); box(1.34, .14, 1.54, fx, B, 0, 'graphite', .02, 'jupeFour'); box(1.32, .08, 1.52, fx, B + .5, 0, O, 0, 'bandeFour')
    cyl(.74, .1, fx, y0 - .02, 0, 'graphite', 28, .02, 'soleFour'); cyl(.5, 1.2, fx, y0 + .05, 0, 'braise', 28, 0, 'creuset')
    for i in range(5): tore(.57, .055, fx, y0 + .48 + i * .165, 0, 'cuivre', 32, 8, 'bobine')
    for i in range(4): a = pi / 4 + i * pi / 2; box(.16, 1.2, .2, fx + .7 * math.cos(a), y0 + .05, .7 * math.sin(a), 'graphite', .02, 'culasse', ry=-a)
    cyl(.8, .24, fx, y0 + 1.22, 0, 'coque', 28, .03, 'couronne'); cyl(.82, .07, fx, y0 + 1.3, 0, O, 28, 0, 'cercleCouronne')
    yt = y0 + 1.46
    # trémie ouverte : quatre pans inclinés, le minerai dedans
    tx, a, b, h = -.72, .24, .42, .42
    for q in range(4):
        A, C = q * pi / 2, (q + 1) * pi / 2; d = pi / 4; pt = lambda r, an, y: (tx + r * math.sqrt(2) * math.cos(an - d), y, r * math.sqrt(2) * math.sin(an - d))
        ep = .035; p = [pt(r, an, y) for r, y in ((a, yt - .02), (b, yt + h)) for an in (A, C)] + [pt(r - ep, an, y) for r, y in ((a, yt - .02), (b, yt + h)) for an in (A, C)]; enveloppe(p, 'jaune', 'panTremie')
    for k, (dx, dz) in enumerate(((0, 0), (.13, .12), (-.12, .1), (.1, -.13), (-.13, -.1))): roc(.12, tx + dx, yt + .2 + (k == 0) * .06, dz, 'minFer', seed=k + 3, sub=1, nom='minerai')
    # C. coulée : trou, rigole, chaîne de moules, caisson de refroidissement et de démoulage
    yc = B + 1.02
    box(.34, .34, .42, fx + .66, yc - .1, 0, 'graphite', .02, 'trouCoulee'); poutre((fx + .8, yc + .1, 0), (.46, yc + .02, 0), .26, .07, 'graphite', 'rigole'); poutre((fx + .8, yc + .145, 0), (.47, yc + .065, 0), .14, .03, 'braise', 'filRigole')
    box(1.4, B + .5 - .22, .5, .8, .22, 0, 'graphite', .02, 'batiChaine')
    for z in (-.29, .29): box(1.45, .2, .06, .85, .86, z, O, .01, 'joueChaine')
    box(.2, .3, .5, .2, .82, 0, 'graphite', .01, 'carterRenvoi')
    m = vide('Moules', 0, 0, 0); ym = .92
    for i, x in enumerate(FON_X):
        for w, d, dx, dz, H in ((.25, .42, 0, 0, .04), (.03, .44, -.12, 0, .13), (.03, .44, .12, 0, .13), (.21, .03, 0, -.205, .13), (.21, .03, 0, .205, .13)): enfant(box(w, H, d, x + dx, ym, dz, 'coqueF', 0, 'moule'), m)
        l = vide('Lingot%d' % i, x, ym + .04, 0); enfant(box(.2, .075, .37, x, ym + .04, 0, 'braise' if i < 4 else 'acierC', 0, 'metal'), l); enfant(l, m)
    enfant(cyl(.045, .2, .5, 1.0, 0, 'braise', 12, 0, 'jet'), vide('Coulee', .5, 1.0, 0))
    ex, ew = 1.7, .5
    box(ew, 1.62, 1.4, ex, B, 0, 'coque', .03, 'caissonFroid'); box(ew + .04, .14, 1.44, ex, B, 0, 'graphite', .01, 'plintheFroid'); box(ew + .04, .08, 1.44, ex, B + 1.56, 0, 'graphite', .01, 'coiffeFroid'); box(ew + .02, .07, 1.42, ex, B + 1.44, 0, O, 0, 'bandeFroid')
    box(.03, .42, .54, ex - ew / 2 - .005, .9, 0, 'noir', 0, 'entreeTunnel'); box(.12, .06, .7, ex - ew / 2 - .05, 1.34, 0, 'graphite', .01, 'auventTunnel')
    bouche(2.5, 0, '+x', False, 2.5 - ex - ew / 2, None)
    ventilo(ex, B + 1.64, -.36, .19, 0, 'extracteur')
    # D. eau en circuit fermé : groupe froid derrière, vers la bobine et vers le caisson
    gx, gz = 1.35, -1.7
    box(1.3, .7, .8, gx, B, gz, 'coque', .04, 'groupeFroid'); box(1.32, .07, .82, gx, B + .5, gz, O, 0, 'bandeGF')
    for k in (0, 1): ventilo(gx - .32 + k * .64, B + .7, gz, .22, k + 1, 'ventGF')
    conduite([(gx + .3, B + .35, gz + .4), (gx + .3, B + .35, -.7)], .06, 'bleu', 'eauCaisson')
    for y, xx in ((B + .2, .5), (B + .42, .5)): conduite([(gx - .65, y, gz + .1), (.11, y, gz + .1), (.11, y, -.75)], .05, 'bleu' if y < B + .3 else 'acierC', 'eauBobine')
    # E. fumées : hotte de la couronne, filtre, cheminée
    cx, cz = -.45, -1.75
    box(.9, 1.1, .75, cx, B, cz, 'coqueF', .03, 'filtre'); box(.94, .07, .79, cx, B + 1.1, cz, 'graphite', .01, 'toitFiltre')
    conduite([(cx, y0 + 1.34, -.74), (cx, y0 + 1.34, -1.2), (cx, B + .8, -1.2), (cx, B + .8, -1.375)], .13, 'coqueF', 'gaineFumees')
    cyl(.24, 2.1, cx, B + 1.17, cz, 'graphite', 22, .02, 'cheminee'); cyl(.25, .1, cx, B + 2.7, cz, O, 22, 0, 'bagueCh'); cyl(.29, .08, cx, B + 3.24, cz, 'graphite', 22, .01, 'capCh'); grilleCh(cx, B + 3.33, cz, .26); vide('Fumee', cx, B + 3.4, cz)
    # F. courant : armoire de puissance devant, barres de cuivre vers la bobine
    ax, az = -.45, 1.65
    box(1.3, 1.0, .7, ax, B, az, 'coqueF', .03, 'armoire'); box(1.34, .07, .74, ax, B + 1.0, az, 'graphite', .01, 'toitArmoire')
    for x in (-.42, 0, .42): box(.36, .74, .03, ax + x, B + .14, az + .36, 'coque', .01, 'porteArmoire')
    for x in (-.1, .1): conduite([(ax + x, B + 1.05, az - .1), (ax + x, B + 1.45, az - .1), (ax + x, B + 1.45, .6)], .05, 'cuivre', 'barreCuivre')
    # G. benne
    e = vide('Benne', -1.32, B + hs + .1, 0); yb = B + hs + .06
    pc = [box(.35, .05, .54, -1.53, yb + .01, 0, 'jaune', 0, 'fondBenne'), box(.04, .3, .56, -1.7, yb, 0, 'jaune', 0, 'dosBenne'), box(.04, .22, .56, -1.36, yb, 0, 'jaune', 0, 'bordBenne')] + [box(.34, .28, .04, -1.53, yb, z, 'jaune', 0, 'joueBenne') for z in (-.27, .27)]
    for o in pc: enfant(o, e)
    ch = vide('MineraiBenne', -1.53, yb + .2, 0)
    for k, (dx, dz) in enumerate(((.05, 0), (-.06, .13), (-.05, -.13))): enfant(roc(.11, -1.53 + dx, yb + .14, dz, 'minFer', seed=k + 11, sub=1, nom='rocBenne'), ch)
    enfant(ch, e)

def n_fonderie():
    """fonderie détaillée (même principe que l'ébauche) ; vides pour le jeu : Benne (monte de .98, bascule), MineraiBenne, MineraiTremie (couleur du minerai),
       Moules (avance de FON_P par lingot), Lingot1-3, Coulee (jet et rigole), Creuset (matière lueurFon), Helice0-1, Fumee"""
    B = socleC(4.86, 4.86); O = 'orange'; fx = -.45; y0 = B + .72; pi = math.pi; dalles(4.6, 4.6, B, 1.1, .02)
    PAL.update(lueurFon=('#ff8a2a', .5, 0, '#ff5a10', 6.))
    # ---- A. sas du minerai, fosse de la benne, tour à rails et treuil
    wx = -1.6; hs = 1.72; Ys = B + hs
    box(.7, hs, 1.5, wx, B, 0, 'coque', .03, 'sas'); box(.74, .14, 1.54, wx, B, 0, 'graphite', .01, 'plintheSas'); box(.74, .08, 1.54, wx, Ys - .06, 0, 'graphite', .01, 'coiffeSas'); box(.72, .08, 1.52, wx, B + 1.5, 0, O, 0, 'bandeSas')
    bouche(-2.5, 0, '-x', True, 2.5 - 1.95, None)
    box(.46, .02, .66, -1.53, Ys + .015, 0, 'noir', 0, 'fosseBenne')
    for z in (-.36, .36): box(.5, .05, .06, -1.53, Ys + .015, z, 'jaune', .005, 'rebordFosse')
    for z in (-.36, .36):
        box(.09, 1.75, .09, -1.78, Ys, z, 'graphite', .01, 'railBenne'); box(.03, 1.7, .03, -1.725, Ys + .02, z, 'acierC', 0, 'glissiere'); box(.17, .05, .17, -1.78, Ys + .015, z, 'graphite', .005, 'platineRail')
        for x, a in ((-1.845, z), (-1.715, z)): rivet(x, Ys + .07, a, 'x', .02)
    for y in (.6, 1.2): box(.05, .06, .64, -1.79, Ys + y, 0, 'graphite', 0, 'traverseRail')
    box(.2, .1, .86, -1.76, Ys + 1.72, 0, 'graphite', .01, 'teteBenne'); cyl(.1, .3, -1.76, Ys + 1.92, -.1, 'acierC', 16, .01, 'tambourTreuil', 'z'); cyl(.13, .03, -1.76, Ys + 1.92, -.13, O, 16, 0, 'joueTreuil', 'z'); cyl(.13, .03, -1.76, Ys + 1.92, .2, O, 16, 0, 'joueTreuil', 'z')
    box(.2, .22, .2, -1.76, Ys + 1.81, .32, 'coqueF', .02, 'moteurTreuil'); box(.012, 1.7, .012, -1.7, Ys + .05, 0, 'noir', 0, 'cableTreuil')
    box(.08, .07, .08, -1.76, Ys + 1.82, -.33, 'lumVerte', .01, 'feuTreuil')
    garde_corps([(-1.9, -.42), (-1.9, -.7), (-1.3, -.7)], Ys + .02, .28, 'jaune', .014); garde_corps([(-1.9, .42), (-1.9, .7)], Ys + .02, .28, 'jaune', .014)
    echelle(-1.55, .79, B, Ys + .25, 'z', False, 'graphite')
    for y in (.45, 1.2):
        for z in (-.62, .62): rivet(-1.952, B + y, z, 'x', .022)
    ouies(-1.6, B + .75, -.76, 3, 'x', .4)
    # ---- B. four : embase, creuset dans sa bobine refroidie, culasses, couronne boulonnée, trémie
    box(1.3, .72, 1.5, fx, B, 0, 'coque', .04, 'embaseFour'); box(1.34, .14, 1.54, fx, B, 0, 'graphite', .02, 'jupeFour'); box(1.32, .08, 1.52, fx, B + .5, 0, O, 0, 'bandeFour')
    for z in (-1, 1):
        for x in (-.32, .32): box(.02, .28, .012, fx + x, B + .18, z * .752, 'graphite', 0, 'detJointF')
    manometre(fx + .5, B + .33, .74, '+z')
    cyl(.74, .1, fx, y0 - .02, 0, 'graphite', 28, .02, 'soleFour')
    enfant(cyl(.5, 1.2, fx, y0 + .05, 0, 'lueurFon', 24, 0, 'creuset'), vide('Creuset', fx, y0, 0))
    for y in (.09, .4): secteur(fx, 0, y0 + y, [(.545, 0), (.545, .05), (.48, .05), (.48, 0)], .03 + y, 2 * pi + .0299 + y, 'graphite', 'cercleCreuset', 24)
    for i in range(5): tore(.57, .055, fx, y0 + .53 + i * .155, 0, 'cuivre', 26, 6, 'bobine')
    for i in range(4):
        a = pi / 4 + i * pi / 2; c, s = math.cos(a), math.sin(a)
        box(.16, 1.2, .2, fx + .7 * c, y0 + .05, .7 * s, 'graphite', .02, 'culasse', ry=-a)
        for y in (.16, 1.02): box(.2, .06, .24, fx + .7 * c, y0 + y, .7 * s, O if y > 1 else 'coqueF', .005, 'brideCulasse', ry=-a)
        for y in (.35, .6, .85): rivet(fx + .78 * c, y0 + y, .78 * s, 'x', .022)
    for dx in (-.13, .13): cyl(.028, .82, fx + dx, y0 + .5, -.655, 'bleu', 10, 0, 'collecteurEau')                  # collecteurs d'eau de la bobine
    cyl(.8, .24, fx, y0 + 1.22, 0, 'coque', 28, .03, 'couronne'); cyl(.82, .07, fx, y0 + 1.3, 0, O, 28, 0, 'cercleCouronne')
    yt = y0 + 1.46
    for k in range(14): a = k * pi / 7 + .1; rivet(fx + .73 * math.cos(a), yt, .73 * math.sin(a), 'y', .028)
    box(.24, .04, .3, fx + .52, yt - .01, .14, 'coqueF', .01, 'trappeCouronne'); box(.03, .05, .14, fx + .52, yt + .03, .14, 'graphite', 0, 'poigneeCouronne'); voyant(fx + .5, yt + .03, -.3)
    tx, a, b, h = -.72, .24, .42, .42
    for q in range(4):
        A, C = q * pi / 2, (q + 1) * pi / 2; d = pi / 4; pt = lambda r, an, y: (tx + r * math.sqrt(2) * math.cos(an - d), y, r * math.sqrt(2) * math.sin(an - d))
        ep = .035; enveloppe([pt(r - e, an, y) for e in (0, ep) for r, y in ((a, yt - .02), (b, yt + h)) for an in (A, C)], 'jaune', 'panTremie')
    box(.56, .07, .56, tx, yt - .01, 0, 'graphite', .01, 'colTremie')
    for v in (-1, 1): box(.045, .05, .9, tx + v * .425, yt + h - .025, 0, 'graphite', .005, 'cadreTremie'); box(.8, .05, .045, tx, yt + h - .025, v * .425, 'graphite', .005, 'cadreTremie')
    for v in (-1, 1): box(.05, h, .05, tx + .42, yt - .02, v * .42, 'graphite', 0, 'jambeTremie')
    enfant(fondre([roc(.12, tx + dx, yt + .2 + (k == 0) * .06, dz, 'minFer', seed=k + 3, sub=1, nom='minerai') for k, (dx, dz) in enumerate(((0, 0), (.14, .13), (-.13, .11), (.12, -.14), (-.14, -.12)))], 'mineraiT'), vide('MineraiTremie', tx, yt, 0))
    # ---- C. coulée : trou et volet, rigole en briques, chaîne de moules sur galets, caisson de refroidissement
    yc = B + 1.02
    box(.34, .36, .44, fx + .66, yc - .1, 0, 'graphite', .02, 'trouCoulee'); box(.06, .1, .5, fx + .8, yc + .22, 0, O, .005, 'linteauCoulee'); cyl(.035, .3, fx + .7, yc + .26, 0, 'acierC', 12, 0, 'verinVolet')
    poutre((fx + .8, yc + .1, 0), (.46, yc + .02, 0), .28, .07, 'graphite', 'rigole')
    for v in (-.115, .115): poutre((fx + .82, yc + .16, v), (.46, yc + .08, v), .045, .06, 'briqueF', 'joueRigole')
    enfant(fondre([poutre((fx + .82, yc + .145, 0), (.48, yc + .068, 0), .17, .025, 'lueurFon', 'filRigole'), cyl(.045, .27, .5, 1.0, 0, 'lueurFon', 10, 0, 'jet')], 'coulee'), vide('Coulee', .5, 1.0, 0))
    box(1.4, B + .5 - .22, .5, .8, .22, 0, 'graphite', .02, 'batiChaine')
    for x in (.42, 1.2): box(.12, .62, .62, x, B, 0, 'coqueF', .01, 'piedChaine')
    for z in (-1, 1):
        box(1.3, .2, .06, .8, .86, z * .29, O, .01, 'joueChaine'); box(1.1, .03, .05, .85, 1.06, z * .29, 'graphite', 0, 'lisseChaine')
        for x in (.36, .68, 1.0, 1.32): cyl(.05, .03, x, .94, z * .32 - (.03 if z < 0 else 0) + (.0 if z > 0 else .015), 'acierC', 12, 0, 'galet', 'z')
    box(.22, .3, .56, .19, .8, 0, 'coqueF', .02, 'carterRenvoi')
    cyl(.14, .1, .3, .72, .29, 'graphite', 16, .01, 'moteurChaine', 'z'); cyl(.07, .03, .3, .72, .39, O, 12, 0, 'arbreMoteur', 'z')
    m = vide('Moules', 0, 0, 0); ym = .92; L = []
    for x in FON_X:
        for w, d, dx, dz, H in ((.25, .42, 0, 0, .04), (.03, .44, -.12, 0, .13), (.03, .44, .12, 0, .13), (.21, .03, 0, -.205, .13), (.21, .03, 0, .205, .13)): L.append(box(w, H, d, x + dx, ym, dz, 'coqueF', 0, 'moule'))
        L.append(box(.07, .03, .52, x, ym - .03, 0, 'acierC', 0, 'maillon'))
    enfant(fondre(L, 'moules'), m)
    for i in (1, 2, 3):
        x = FON_X[i]; l = vide('Lingot%d' % i, x, ym + .04, 0); enfant(box(.2, .075, .37, x, ym + .04, 0, 'lueurFon', 0, 'metal'), l); enfant(l, m)
    ex, ew = 1.7, .5; Ye = B + 1.62; xe = ex - ew / 2
    box(ew, 1.62, 1.4, ex, B, 0, 'coque', .03, 'caissonFroid'); box(ew + .04, .14, 1.44, ex, B, 0, 'graphite', .01, 'plintheFroid'); box(ew + .04, .08, 1.44, ex, B + 1.56, 0, 'graphite', .01, 'coiffeFroid'); box(ew + .02, .07, 1.42, ex, B + 1.44, 0, O, 0, 'bandeFroid')
    box(.03, .42, .54, xe - .005, .9, 0, 'noir', 0, 'entreeTunnel'); box(.14, .06, .72, xe - .06, 1.34, 0, 'graphite', .01, 'auventTunnel')
    for v in (-.31, .31): box(.07, .5, .08, xe - .02, .86, v, 'graphite', .005, 'montantTunnel')
    tube([(xe - .01, 1.44, -.24), (xe - .1, 1.44, -.24), (xe - .1, 1.44, .24), (xe - .01, 1.44, .24)], .025, 'bleu', 'rampeEau', 1)
    for z in (-.18, 0, .18): cyl(.018, .05, xe - .1, 1.385, z, 'acierC', 8, 0, 'buse')
    bouche(2.5, 0, '+x', False, 2.5 - ex - ew / 2, None)
    grille_toit(ex, Ye + .03, -.3, .4, .5, 4, 'z'); box(.3, .16, .36, ex, Ye + .02, .34, 'coqueF', .03, 'coffretFroid'); sphere(.05, ex, Ye + .2, .34, 'orange', 10, 6, 'gyroFon')
    ouies(ex, B + .7, .71, 4, 'x', .34); ouies(ex, B + .7, -.71, 3, 'x', .34)
    for z in (-.6, .6):
        for y in (.4, 1.2): rivet(1.952, B + y, z, 'x', .022)
    # ---- D. eau en circuit fermé : groupe froid, vers la bobine et vers le caisson
    gx, gz = 1.35, -1.7
    box(1.3, .7, .8, gx, B, gz, 'coque', .04, 'groupeFroid'); box(1.32, .07, .82, gx, B + .55, gz, O, 0, 'bandeGF'); box(1.34, .1, .84, gx, B, gz, 'graphite', .01, 'plintheGF')
    for k in (0, 1): ventilo(gx - .32 + k * .64, B + .7, gz, .22, k, 'ventGF')
    ouies(gx, B + .2, gz - .41, 3, 'x', 1.0); ouies(gx + .66, B + .2, gz, 3, 'z', .5); manometre(gx - .3, B + .33, gz + .39, '+z')
    conduite([(gx + .3, B + .35, gz + .4), (gx + .3, B + .35, -.7)], .06, 'bleu', 'eauCaisson')
    for y, dx, m_ in ((B + .2, .13, 'bleu'), (B + .42, -.13, 'acierC')): conduite([(gx - .65, y, gz + .1), (.11 + (dx < 0) * .16, y, gz + .1), (.11 + (dx < 0) * .16, y, -.75)], .05, m_, 'eauBobine')
    # ---- E. fumées : gaine, filtre à portes et tiroir à poussière, cheminée cerclée
    cx, cz = -.45, -1.75; zf = cz - .375
    box(.9, 1.1, .75, cx, B, cz, 'coqueF', .03, 'filtre'); box(.94, .07, .79, cx, B + 1.1, cz, 'graphite', .01, 'toitFiltre'); box(.94, .1, .79, cx, B, cz, 'graphite', .01, 'plintheFiltre'); box(.92, .06, .77, cx, B + .96, cz, O, 0, 'bandeFiltre')
    for v in (-.21, .21): box(.38, .5, .03, cx + v, B + .4, zf - .005, 'coque', .01, 'porteFiltre'); box(.03, .14, .03, cx + v * .3, B + .58, zf - .03, 'graphite', 0, 'poigneeFiltre')
    box(.6, .2, .05, cx, B + .14, zf - .01, 'graphite', .01, 'tiroirPoussiere'); box(.24, .03, .04, cx, B + .23, zf - .045, 'jaune', 0, 'poigneeTiroir')
    ouies(cx - .46, B + .4, cz, 4, 'z', .4)
    conduite([(cx, y0 + 1.34, -.74), (cx, y0 + 1.34, -1.2), (cx, B + .8, -1.2), (cx, B + .8, -1.375)], .13, 'coqueF', 'gaineFumees')
    cyl(.24, 2.1, cx, B + 1.17, cz, 'graphite', 22, .02, 'cheminee'); cyl(.3, .06, cx, B + 1.17, cz, 'coqueF', 22, .005, 'embaseCh')
    for y, mm, r in ((1.75, 'coqueF', .25), (2.7, O, .25), (2.83, 'coque', .247)): cyl(r, .08, cx, B + y, cz, mm, 22, 0, 'bagueCh')
    for k in range(8): a = k * pi / 4; rivet(cx + .27 * math.cos(a), B + 1.23, cz + .27 * math.sin(a), 'y', .02)
    cyl(.29, .08, cx, B + 3.24, cz, 'graphite', 22, .01, 'capCh'); grilleCh(cx, B + 3.33, cz, .26, 14); vide('Fumee', cx, B + 3.4, cz)
    # ---- F. courant : armoire de puissance, barres de cuivre sur isolateurs
    ax, az = -.45, 1.65; zp = az + .35
    box(1.3, 1.0, .7, ax, B, az, 'coqueF', .03, 'armoire'); box(1.34, .07, .74, ax, B + 1.0, az, 'graphite', .01, 'toitArmoire'); box(1.34, .1, .74, ax, B, az, 'graphite', .01, 'plintheArmoire')
    for i, x in enumerate((-.42, 0, .42)):
        box(.36, .74, .03, ax + x, B + .16, zp + .01, 'coque', .01, 'porteArmoire'); box(.025, .14, .03, ax + x + .13, B + .45, zp + .035, 'graphite', 0, 'poigneeArmoire')
        if i == 1: box(.2, .13, .012, ax + x - .03, B + .68, zp + .028, 'cyan', 0, 'ecranArmoire')
        else: box(.12, .12, .012, ax + x - .04, B + .68, zp + .028, 'jaune', 0, 'panneauDanger')
        ouies(ax + x - .02, B + .24, zp + .027, 2, 'x', .2)
    for x in (-.1, .1):
        conduite([(ax + x, B + 1.05, az - .1), (ax + x, B + 1.45, az - .1), (ax + x, B + 1.45, .6)], .05, 'cuivre', 'barreCuivre')
        for y in (1.07, 1.15): cyl(.085, .04, ax + x, B + y, az - .1, 'blanc', 12, 0, 'isolateur')
    grille_toit(ax + .42, B + 1.08, az, .34, .46, 4)
    # ---- G. coin avant droit : pupitre du fondeur et râtelier de moules de rechange ; marquage de la zone chaude
    px, pz = 1.75, 1.75
    box(.46, .62, .3, px - .85, B, pz, 'graphite', .02, 'pupitreF'); enveloppe([(px - .85 + sx * .25, B + y, pz + z) for sx in (-1, 1) for y, z in ((.62, -.17), (.62, .17), (.84, -.17), (.7, .17))], 'coque', 'tetePupitre')
    poutre((px - .85, B + .806, pz - .07), (px - .85, B + .736, pz + .1), .34, .015, 'cyan', 'ecranPupitre'); sphere(.028, px - .64, B + .77, pz + .06, 'rouge', 8, 5, 'arretUrgence')
    for v in (-.3, .3): box(.05, .74, .34, px + v, B, pz, 'graphite', .005, 'montantRatelier')
    for k in range(2):
        y = B + .1 + k * .33; box(.6, .035, .36, px, y, pz, 'coqueF', 0, 'tablette')
        for v in (-.14, .14): box(.22, .13, .3, px + v, y + .035, pz, 'coqueF', .01, 'mouleRechange'); box(.16, .012, .24, px + v, y + .16, pz, 'noir', 0, 'creuxMoule')
    hachures((.28, .82), (1.4, .82), .13, B + .006)
    for x in (.28, 1.4): trait((x, .4), (x, .74), .04, B + .006)
    # ---- H. benne
    e = vide('Benne', -1.32, Ys + .1, 0); yb = Ys + .06
    enfant(fondre([box(.35, .05, .54, -1.53, yb + .01, 0, 'jaune', 0, 'fondBenne'), box(.04, .3, .56, -1.7, yb, 0, 'jaune', 0, 'dosBenne'), box(.04, .22, .56, -1.36, yb, 0, 'jaune', 0, 'bordBenne'), box(.36, .04, .62, -1.53, yb + .13, 0, 'graphite', 0, 'ceintureBenne')]
        + [box(.32, .28, .04, -1.53, yb, z, 'jaune', 0, 'joueBenne') for z in (-.27, .27)], 'benne'), e)
    ch = vide('MineraiBenne', -1.53, yb + .2, 0)
    enfant(fondre([roc(.11, -1.53 + dx, yb + .19, dz, 'minFer', seed=k + 11, sub=1, nom='rocBenne') for k, (dx, dz) in enumerate(((.05, 0), (-.06, .13), (-.05, -.13)))], 'mineraiB'), ch); enfant(ch, e)

ASM_P, ASM_X = .7, (-1.1, -.4, .3, 1.0)  # pas du transfert et postes : arrivée, presse, attente, finition


def n_assembleuse1_bloc():
    """assembleuse I, ébauche : un atelier de presse. Le lingot sort du sas ouest ; deux barres à doigts (transfert) le prennent et le passent de poste
       en poste : presse à volant, attente, fraisage, puis caisson de contrôle et sortie à l'est.
       vides : Volant (tourne, axe z), Poulie, Coulisseau (descend de .45), Fraiseuse (descend de .36) et sa Broche, BarreA / BarreB (devant / derrière),
       Lingot0-1, Ebauche1-3, Piece3"""
    B = socleC(5.86, 4.86); A = 'bleu'; yb = .95; yp = .99; X0, X1, X2, X3 = ASM_X
    # A. sas d'arrivée et caisson de contrôle, bouches
    for x0, x1, h, nom in ((-2.45, -1.4, 1.6, 'sas'), (1.45, 2.45, 1.36, 'controle')):
        x, w = (x0 + x1) / 2, x1 - x0
        box(w, h, 1.6, x, B, 0, 'coque', .04, nom); box(w + .04, .14, 1.64, x, B, 0, 'graphite', .01, 'plinthe'); box(w + .04, .08, 1.64, x, B + h - .06, 0, 'graphite', .01, 'coiffe'); box(w + .02, .08, 1.62, x, B + h - .2, 0, A, 0, 'bande')
    for x in (-1.39, 1.44): box(.03, .44, .96, x, yb - .01, 0, 'noir', 0, 'ouverture')
    bouche(-3, 0, '-x', True, .55, None); bouche(3, 0, '+x', False, .55, None)
    box(.5, .36, .03, 1.95, B + .66, .81, 'vitre', 0, 'hublotControle')
    # B. banc et sièges des quatre postes
    box(2.85, yb - B, 1.0, .025, B, 0, 'graphite', .02, 'banc'); box(2.82, .06, 1.04, .025, yb - .16, 0, A, 0, 'filetBanc')
    for x in ASM_X: box(.46, yp - yb, .5, x, yb, 0, 'acierC', 0, 'siege')
    # C. presse : sommier, quatre colonnes, chapeau, coulisseau, volant et moteur
    box(1.16, yb - B - .02, 1.66, X1, B, 0, 'coque', .03, 'sommier'); box(1.2, .14, 1.7, X1, B, 0, 'graphite', .01, 'plintheP')
    yc = 2.4
    for dx in (-.44, .44):
        for dz in (-.66, .66): cyl(.07, yc - yb + .1, X1 + dx, yb - .05, dz, 'acierC', 16, 0, 'colonne'); cyl(.12, .1, X1 + dx, yb - .02, dz, 'graphite', 16, .01, 'embase')
    box(1.16, .72, 1.6, X1, yc, 0, 'coque', .05, 'chapeau'); box(1.2, .1, 1.64, X1, yc, 0, 'graphite', .01, 'jupe'); box(1.18, .07, 1.62, X1, yc + .18, 0, A, 0, 'bandeP')
    c = vide('Coulisseau', X1, 1.7, 0)
    for o in [box(1.0, .28, 1.46, X1, 1.72, 0, 'jaune', .02, 'coulisseau'), box(.44, .22, .48, X1, 1.5, 0, 'graphite', .01, 'matrice')] + [cyl(.13, 1.0, X1, 1.98, dz, 'acierC', 16, 0, 'bielle') for dz in (-.38, .38)] + [cyl(.115, .4, X1 + dx, 1.66, dz, 'graphite', 16, .01, 'bague') for dx in (-.44, .44) for dz in (-.66, .66)]: enfant(o, c)
    yv, zv, R = 2.8, .98, .6; mx, my = .07, 3.44
    cyl(.13, .5, X1, yv, .72, 'graphite', 18, .01, 'palierVolant', 'z')
    v = vide('Volant', X1, yv, zv)
    jante = tore(R - .06, .085, X1, yv, zv, A, 40, 10, 'jante'); jante.rotation_euler = (math.pi / 2, 0, 0)
    for o in [jante, cyl(.17, .24, X1, yv, zv - .12, 'graphite', 20, .01, 'moyeu', 'z')] + [poutre((X1, yv, zv), (X1 + (R - .08) * math.cos(a), yv + (R - .08) * math.sin(a), zv), .1, .07, 'coque', 'rayon') for a in [k * math.pi * 2 / 5 for k in range(5)]]: enfant(o, v)
    box(.5, .13, .8, mx - .1, 3.12, .25, 'graphite', .01, 'chaise'); cyl(.19, .66, mx, my, -.12, 'coqueF', 20, .02, 'moteur', 'z')
    pl = vide('Poulie', mx, my, zv); enfant(cyl(.12, .16, mx, my, zv - .08, 'graphite', 18, .01, 'poulie', 'z'), pl); cyl(.04, .5, mx, my, .5, 'acierC', 10, 0, 'arbre', 'z')
    # courroie : les deux tangentes communes
    d = math.hypot(mx - X1, my - yv); a0 = math.atan2(my - yv, mx - X1); r1, r2 = R + .03, .13; g = math.acos((r1 - r2) / d)
    for q in (g, -g): poutre((X1 + r1 * math.cos(a0 + q), yv + r1 * math.sin(a0 + q), zv), (mx + r2 * math.cos(a0 + q), my + r2 * math.sin(a0 + q), zv), .1, .02, 'noir', 'courroie')
    # D. fraiseuse de finition : colonne derrière, tête qui descend, broche qui tourne
    box(.5, 2.0, .42, X3, B, -.86, 'coque', .03, 'colonneF'); box(.54, .14, .46, X3, B, -.86, 'graphite', .01, 'plintheF'); box(.54, .08, .46, X3, B + 2.0, -.86, 'graphite', .01, 'coiffeF'); box(.52, .07, .44, X3, B + 1.8, -.86, A, 0, 'bandeF')
    for dx in (-.14, .14): box(.06, .95, .05, X3 + dx, 1.2, -.63, 'acierC', 0, 'glissiere')
    t = vide('Fraiseuse', X3, 1.7, 0)
    for o in (box(.4, .36, .16, X3, 1.6, -.54, 'graphite', .01, 'chariot'), box(.36, .3, .62, X3, 1.63, -.16, 'jaune', .02, 'tete'), cyl(.13, .26, X3, 1.93, 0, 'coqueF', 18, .01, 'moteurBroche')): enfant(o, t)
    br = vide('Broche', X3, 1.5, 0); enfant(cyl(.08, .14, X3, 1.5, 0, 'acierC', 14, 0, 'mandrin'), br)
    for a in (0, math.pi / 2): enfant(box(.2, .12, .035, X3, 1.4, 0, 'graphite', 0, 'fraise', ry=a), br)
    enfant(br, t)
    # E. transfert : deux barres à doigts, posées sur leurs patins
    for sg, nom in ((1, 'BarreA'), (-1, 'BarreB')):
        e = vide(nom, 0, 0, 0); z = .42 * sg
        enfant(box(3.7, .07, .07, -.55, 1.01, z, 'jaune', 0, 'barre'), e)
        for x in ASM_X:
            for dx in (-.07, .07): enfant(box(.05, .05, .1, x + dx, 1.015, z - .08 * sg, 'graphite', 0, 'doigt'), e)
        for x in (-.75, -.05, .65): box(.1, .06, .14, x, yb, z, 'graphite', 0, 'patin')
    # F. pièces : lingot, ébauche pressée, engrenage fini
    for k, x in ((0, X0), (1, X1)): enfant(box(.22, .09, .37, x, yp, 0, 'acierC', .01, 'lingot'), vide('Lingot%d' % k, x, yp, 0))
    for k, x in ((1, X1), (2, X2), (3, X3)): enfant(cyl(.19, .05, x, yp, 0, 'acierC', 24, .008, 'galette'), vide('Ebauche%d' % k, x, yp, 0))
    pc = vide('Piece3', X3, yp, 0); enfant(cyl(.15, .045, X3, yp, 0, 'acierC', 24, .006, 'roue'), pc); enfant(cyl(.055, .05, X3, yp, 0, 'noir', 14, 0, 'alesage'), pc)
    for k in range(10): a = k * math.pi / 5; enfant(box(.07, .05, .05, X3 + .165 * math.cos(a), yp, .165 * math.sin(a), 'acierC', 0, 'dent', ry=-a), pc)
    # G. autour : chutes de métal, matrices de rechange, pupitre, armoire, air comprimé
    enveloppe([(X3 - .22, .86, .5), (X3 + .22, .86, .5), (X3 - .22, .62, .98), (X3 + .22, .62, .98), (X3 - .22, .82, .5), (X3 + .22, .82, .5), (X3 - .22, .58, .98), (X3 + .22, .58, .98)], 'coqueF', 'glissoire')
    box(.72, .06, .6, X3, B, 1.3, 'jaune', 0, 'fondBac')
    for dz in (-.3, .3): box(.76, .37, .04, X3, B, 1.3 + dz, 'jaune', 0, 'paroiBac')
    for dx in (-.36, .36): box(.04, .36, .57, X3 + dx * .97, B, 1.3, 'jaune', 0, 'paroiBac')
    box(.66, .2, .54, X3, B + .06, 1.3, 'acierC', .06, 'copeaux')
    rx, rz = -.4, 1.95
    for x in (-.85, .85): box(.07, .8, .5, rx + x, B, rz, 'graphite', 0, 'montantR')
    for y in (.12, .5): box(1.7, .05, .48, rx, B + y, rz, 'graphite', 0, 'tabletteR')
    for k in range(3):
        for y in (.17, .55): box(.4, .2, .38, rx - .54 + k * .54, B + y, rz, ('acierC', 'coqueF')[(k + (y > .3)) % 2], .01, 'matriceR')
    box(.5, .8, .4, -2.1, B, 1.5, 'coqueF', .02, 'pupitre'); poutre((-2.1, B + .82, 1.42), (-2.1, B + 1.1, 1.3), .5, .06, 'graphite', 'ecranDos'); box(.4, .03, .2, -2.1, B + .8, 1.58, 'graphite', 0, 'clavier')
    ax, az = -1.9, -1.75
    box(1.3, 1.5, .6, ax, B, az, 'coqueF', .03, 'armoire'); box(1.34, .07, .64, ax, B + 1.5, az, 'graphite', .01, 'toitArmoire')
    for dx in (-.32, .32): box(.56, 1.2, .03, ax + dx, B + .16, az - .31, 'coque', .01, 'porteArmoire')
    conduite([(ax + .4, B + 1.55, az), (ax + .4, 2.8, az), (X1 - .3, 2.8, az), (X1 - .3, 2.8, -.79)], .05, 'graphite', 'cablePresse')
    conduite([(mx, 3.1, -.5), (mx, my, -.5), (mx, my, -.1)], .05, 'graphite', 'cableMoteur')
    cx, cz = 1.0, -1.85
    cyl(.3, 1.3, cx - .65, B + .42, cz, 'coque', 22, .06, 'reservoir', 'x')
    for dx in (-.4, .4): box(.1, .2, .5, cx + dx, B, cz, 'graphite', 0, 'berceau')
    box(.7, .1, .4, cx, B + .7, cz, 'graphite', .01, 'platine'); cyl(.16, .4, cx - .3, B + .95, cz, 'coqueF', 16, .01, 'moteurC', 'x'); box(.24, .3, .3, cx + .22, B + .8, cz, A, .02, 'compresseur')
    conduite([(cx, B + .42, cz + .25), (cx, B + .42, -1.06)], .045, 'acierC', 'airFraiseuse')
    conduite([(cx - .62, B + .42, cz), (X2 - .02, B + .42, cz), (X2 - .02, B + .42, -.49)], .045, 'acierC', 'airTransfert')


ASM_F = ('lingot', 'galette', 'engrenage', 'plat', 'plaque', 'rond', 'fil', 'bloc', 'poutre', 'aimant', 'plateau', 'paquet1')


def _cellule(*a):
    import ressources
    return ressources.cellule(*a)

def _formes_asm():
    """les pièces de toutes les recettes de l'assembleuse I ; matières : metalP (le jeu lui donne la couleur du métal) et une couleur d'appoint.
       renvoie {nom: fonction(x, y, z) -> liste d'objets} ; au plus deux matières par forme"""
    M_ = 'metalP'; pi = math.pi
    def engr(x, y, z):
        pts = []
        for k in range(10):
            a = k * pi / 5
            for da, r in ((-.17, .155), (-.1, .2), (.1, .2), (.17, .155)): pts.append((x + r * math.cos(a + da), z + r * math.sin(a + da)))
        return [prisme(pts, y, y + .05, M_, 'roueDentee', 0, 'y'), cyl(.085, .066, x, y, z, M_, 12, .006, 'moyeuR'), cyl(.04, .07, x, y, z, 'noir', 10, 0, 'alesage')]
    return {
        'lingot': lambda x, y, z: [box(.22, .09, .37, x, y, z, M_, .015, 'lingotF'), box(.14, .012, .27, x, y + .086, z, M_, 0, 'dessusL')],
        'galette': lambda x, y, z: [cyl(.19, .05, x, y, z, M_, 20, .008, 'galetteF')],
        'engrenage': engr,
        'plat': lambda x, y, z: [box(.32, .05, .36, x, y, z, M_, .008, 'platF')],
        'plaque': lambda x, y, z: [box(.38, .03, .38, x, y, z, M_, .005, 'plaqueF')] + [cyl(.022, .034, x + a, y, z + b, 'noir', 8, 0, 'trouP') for a in (-.14, .14) for b in (-.14, .14)],
        'rond': lambda x, y, z: [cyl(.045, .38, x + a, y + .045, z - .19, M_, 10, .006, 'rondF', 'z') for a in (-.055, .055)],
        'fil': lambda x, y, z: [cyl(.13, .13, x, y + .02, z, M_, 18, 0, 'bobineF')] + [cyl(.165, .02, x, y + h, z, 'graphite', 18, 0, 'flasqueF') for h in (0, .15)] + [cyl(.05, .03, x, y + .16, z, 'graphite', 10, 0, 'axeF')],
        'bloc': lambda x, y, z: [box(.17, .11, .38, x, y, z, M_, .01, 'blocF')],
        'poutre': lambda x, y, z: [box(.18, .025, .39, x, y + h, z, M_, 0, 'aileP') for h in (0, .125)] + [box(.03, .1, .385, x, y + .025, z, M_, 0, 'ameP')],
        # 29/12 : mêmes silhouettes que les marchandises des tapis (ressources.py) : fer à cheval arrondi, cellule lumineuse
        'aimant': lambda x, y, z: [prisme([(x + r * math.cos(pi * i / 10), z - .02 + r * math.sin(pi * i / 10)) for r, S in ((.165, range(11)), (.085, range(10, -1, -1))) for i in S], y, y + .075, 'rouge', 'arcA', 0, 'y')]
            + [box(.08, .075, .1, x + v, y, z - .07, 'rouge', 0, 'brancheA') for v in (-.125, .125)] + [box(.08, .075, .06, x + v, y, z - .15, M_, 0, 'poleA') for v in (-.125, .125)] + [box(.104, .095, .06, x + v, y, z - .07, 'cuivre', 0, 'bobineA') for v in (-.125, .125)],
        'plateau': lambda x, y, z: [box(.32, .05, .32, x, y, z, 'graphite', .008, 'plateauP'), cyl(.09, .04, x, y + .045, z, M_, 14, 0, 'rouesP')],
        'paquet1': lambda x, y, z: _cellule(1, x, y, z, .8, 'paqI', True),
    }


def n_assembleuse1():
    """assembleuse I détaillée (même principe que l'ébauche) : atelier de presse. Vides pour le jeu : Volant, Poulie (tournent, axe z), Coulisseau (descend
       de .45), Fraiseuse (descend de .36) et sa Broche, BarreA / BarreB (devant / derrière, avancent de ASM_P), Poste0-3 (pièces aux quatre postes),
       Forme_<nom> (ASM_F : les pièces de toutes les recettes, rangées dans le caisson de sortie, cachées par le jeu qui en reprend la géométrie)"""
    PAL.update(metalP=('#a9b2ba', .35, .6), paqI=('#d64a3a', .4, .05))
    B = socleC(5.86, 4.86); A = 'bleu'; yb = .95; yp = .99; X0, X1, X2, X3 = ASM_X; pi = math.pi; dalles(5.6, 4.6, B, 1.1, .02)
    # ---- A. sas d'arrivée et caisson de contrôle
    for x0, x1, h, nom in ((-2.45, -1.4, 1.6, 'sas'), (1.45, 2.45, 1.36, 'controle')):
        x, w, s = (x0 + x1) / 2, x1 - x0, -1 if x0 < 0 else 1; Yh = B + h
        box(w, h, 1.6, x, B, 0, 'coque', .04, nom); box(w + .04, .14, 1.64, x, B, 0, 'graphite', .01, 'plinthe'); box(w + .02, .08, 1.62, x, Yh - .2, 0, A, 0, 'bande')
        for v in (-1, 1): box(w + .04, .09, .07, x, Yh - .05, v * .785, 'graphite', 0, 'acrotere'); box(.07, .09, 1.5, x + v * (w / 2 - .015), Yh - .05, 0, 'graphite', 0, 'acrotere')
        # encadrement de l'ouverture vers le banc
        xo = x1 if s < 0 else x0; box(.03, .42, .9, xo - s * .002, yb, 0, 'noir', 0, 'ouverture'); box(.12, .07, 1.08, xo - s * .03, yb + .42, 0, A, .01, 'linteauO')
        for v in (-.49, .49): box(.1, .46, .08, xo - s * .02, yb - .02, v, 'graphite', 0, 'montantO')
        voyant(xo - s * .05, yb + .56, .3)
        for v in (-.25, .25): box(.012, h - .5, .012, x + v * w, B + .2, .802, 'graphite', 0, 'detJoint')
        for v in (-.68, .68):
            for y in (.3, h - .3): rivet(x + s * w / 2, B + y, v, 'x', .022)
    bouche(-3, 0, '-x', True, .55, None); bouche(3, 0, '+x', False, .55, None)
    Ys = B + 1.6; grille_toit(-2.15, Ys, .35, .42, .5, 4, 'z'); box(.44, .04, .44, -1.72, Ys, -.38, 'coqueF', .01, 'trappeToit'); box(.16, .05, .03, -1.72, Ys + .035, -.26, 'graphite', 0, 'poigneeToit'); ouies(-1.92, B + .5, .8, 4, 'x', .5)
    box(.34, .2, .4, -2.15, Ys, -.38, 'coqueF', .03, 'coffretSas'); conduite([(-1.98, Ys + .1, -.38), (-1.94, Ys + .1, -.38), (-1.94, Ys - .02, -.38)], .025, 'graphite', 'cableSas')
    # contrôle : hublot éclairé, caméra de mesure sur le toit, balise
    box(.62, .46, .03, 1.95, B + .56, .806, 'graphite', .01, 'cadreHublot'); box(.5, .34, .02, 1.95, B + .62, .82, 'cyan', 0, 'hublotControle')
    for v in (-.14, .14): box(.02, .34, .015, 1.95 + v, B + .62, .832, 'graphite', 0, 'meneau')
    Yc = B + 1.36; box(.42, .14, .5, 1.85, Yc, .3, 'coqueF', .03, 'tourControle'); cyl(.11, .1, 1.85, Yc + .14, .3, 'graphite', 16, .01, 'objectif'); cyl(.05, .28, 2.24, Yc, -.55, 'graphite', 10, 0, 'matBalise')
    for k, m in enumerate(('lumVerte', 'jaune')): cyl(.065, .07, 2.24, Yc + .28 + k * .08, -.55, m, 12, 0, 'feuBalise')
    grille_toit(1.8, Yc, -.35, .4, .5, 4, 'z'); ouies(2.0, B + .4, -.8, 4, 'x', .5)
    # ---- B. banc, sièges boulonnés, chemin de câbles
    box(2.85, yb - B, 1.0, .025, B, 0, 'graphite', .02, 'banc'); box(2.82, .06, 1.04, .025, yb - .16, 0, A, 0, 'filetBanc')
    for z in (-1, 1):
        for x in (-1.12, .98): box(.34, .4, .02, x, B + .12, z * .505, 'coqueF', 0, 'panneauBanc')
    ouies(-1.12, B + .22, .52, 2, 'x', .22)
    for x in ASM_X:
        box(.5, .02, .54, x, yb, 0, 'coqueF', 0, 'semelle'); box(.44, yp - yb, .48, x, yb, 0, 'acierC', .005, 'siege')
        for a in (-.225, .225):
            for b in (-.25, .25): rivet(x + a, yb + .02, b, 'y', .014)
    # ---- C. presse : sommier, colonnes écrouées, chapeau, volant, moteur, échelle
    box(1.16, yb - B - .02, 1.66, X1, B, 0, 'coque', .03, 'sommier'); box(1.2, .14, 1.7, X1, B, 0, 'graphite', .01, 'plintheP')
    for z in (-1, 1):
        box(.6, .3, .02, X1, B + .25, z * .835, 'coqueF', .01, 'trappeSommier')
        for v in (-.24, .24): rivet(X1 + v, B + .4, z * .846, 'z', .02)
    yc = 2.4; Yt = yc + .72
    for dx in (-.44, .44):
        for dz in (-.66, .66):
            cyl(.07, yc - yb + .1, X1 + dx, yb - .05, dz, 'acierC', 14, 0, 'colonne'); cyl(.12, .1, X1 + dx, yb - .02, dz, 'graphite', 14, 0, 'embase')
            cyl(.12, .035, X1 + dx, Yt, dz, 'graphite', 12, 0, 'rondelleC'); cyl(.095, .1, X1 + dx, Yt + .03, dz, 'acierC', 6, .008, 'ecrouC'); cyl(.05, .06, X1 + dx, Yt + .12, dz, 'acierC', 8, 0, 'boutC')
    box(1.16, .72, 1.6, X1, yc, 0, 'coque', .05, 'chapeau'); box(1.2, .1, 1.64, X1, yc, 0, 'graphite', .01, 'jupe'); box(1.18, .07, 1.62, X1, yc + .18, 0, A, 0, 'bandeP')
    for s in (-1, 1):
        box(.02, .34, .7, X1 + s * .585, yc + .3, 0, 'coqueF', .01, 'capotVilebrequin')
        for a in (-.29, .29):
            for y in (.35, .59): rivet(X1 + s * .598, yc + y, a, 'x', .02)
    box(.012, .3, .012, X1 - .3, yc + .32, .802, 'graphite', 0, 'detJointP')
    for dz in (-.38, .38): cyl(.17, .06, X1, yc - .05, dz, 'graphite', 14, 0, 'guideBielle')
    # coulisseau
    c = vide('Coulisseau', X1, 1.7, 0)
    enfant(fondre([box(1.0, .28, 1.46, X1, 1.72, 0, 'jaune', .02, 'coulisseau'), box(1.02, .05, 1.48, X1, 1.83, 0, 'graphite', 0, 'nervureC'), box(.56, .05, .6, X1, 1.68, 0, 'graphite', .005, 'porteMatrice'), box(.44, .2, .48, X1, 1.5, 0, 'coqueF', .015, 'matrice'), box(.46, .04, .5, X1, 1.6, 0, 'graphite', 0, 'brideMatrice')]
        + [cyl(.13, 1.0, X1, 1.98, dz, 'acierC', 14, 0, 'bielle') for dz in (-.38, .38)] + [cyl(.17, .06, X1, 1.99, dz, 'graphite', 14, .008, 'piedBielle') for dz in (-.38, .38)]
        + [cyl(.115, .4, X1 + dx, 1.66, dz, 'graphite', 14, 0, 'bague') for dx in (-.44, .44) for dz in (-.66, .66)], 'coulisseauC'), c)
    # volant : palier, jante, rayons, moyeu boulonné ; moteur à courroie sur le chapeau
    yv, zv, R = 2.8, .98, .6; mx, my = .07, 3.44
    cyl(.2, .06, X1, yv, .79, 'graphite', 18, .01, 'flasquePalier', 'z'); cyl(.13, .1, X1, yv, .84, 'coqueF', 16, .01, 'palierVolant', 'z')
    for k in range(6): a = k * pi / 3; rivet(X1 + .165 * math.cos(a), yv + .165 * math.sin(a), .852, 'z', .018)
    v = vide('Volant', X1, yv, zv)
    jante = tore(R - .06, .085, X1, yv, zv, A, 36, 8, 'jante'); jante.rotation_euler = (pi / 2, 0, 0)
    enfant(fondre([jante, cyl(.17, .2, X1, yv, zv - .08, 'graphite', 18, .01, 'moyeu', 'z'), cyl(.08, .07, X1, yv, zv + .11, 'acierC', 6, .008, 'ecrouVolant', 'z')]
        + [poutre((X1 + .12 * math.cos(a), yv + .12 * math.sin(a), zv), (X1 + (R - .1) * math.cos(a), yv + (R - .1) * math.sin(a), zv), .1, .07, 'coque', 'rayon') for a in [k * pi * 2 / 5 for k in range(5)]]
        + [box(.09, .05, .18, X1, yv + R - .145, zv, 'jaune', 0, 'repere')], 'volantC'), v)
    box(.5, .05, .84, mx - .1, Yt, .25, 'graphite', .01, 'chaise'); box(.36, .16, .5, mx - .02, Yt + .04, .18, 'coqueF', .01, 'berceauM')
    cyl(.19, .6, mx, my, -.1, 'coqueF', 18, .02, 'moteur', 'z'); cyl(.2, .04, mx, my, .36, 'graphite', 18, .005, 'flasqueM', 'z'); cyl(.2, .1, mx, my, -.16, 'graphite', 18, .01, 'capotVent', 'z')
    for k in range(7): a = pi * (.02 + k * .16); box(.05, .018, .4, mx + .19 * math.cos(a), my + .19 * math.sin(a) - .009, .12, 'coqueF', 0, 'ailetteM')
    box(.14, .1, .16, mx, my + .17, .12, 'graphite', .01, 'boiteM')
    pl = vide('Poulie', mx, my, zv); enfant(fondre([cyl(.12, .16, mx, my, zv - .08, 'graphite', 16, .01, 'poulie', 'z'), cyl(.05, .05, mx, my, zv + .07, 'acierC', 6, 0, 'ecrouPoulie', 'z'), box(.03, .17, .02, mx, my - .085, zv + .078, 'jaune', 0, 'reperePoulie')], 'poulieC'), pl); cyl(.04, .52, mx, my, .39, 'acierC', 10, 0, 'arbre', 'z')
    d = math.hypot(mx - X1, my - yv); a0 = math.atan2(my - yv, mx - X1); r1, r2 = R + .03, .13; g = math.acos((r1 - r2) / d)
    for q in (g, -g): poutre((X1 + r1 * math.cos(a0 + q), yv + r1 * math.sin(a0 + q), zv), (mx + r2 * math.cos(a0 + q), my + r2 * math.sin(a0 + q), zv), .1, .02, 'noir', 'courroie')
    echelle(X1 + .22, -.86, B, Yt + .3, 'z', False, 'graphite'); garde_corps([(X1 - .02, -.74), (X1 - .52, -.74), (X1 - .52, .7)], Yt, .3, 'jaune', .014)
    # graissage centralisé : pompe sur le sommier, un tube par colonne arrière
    box(.2, .26, .16, X1 - .1, yb - .02, -.72, 'coqueF', .015, 'pompeGraisse'); cyl(.06, .12, X1 - .1, yb + .24, -.72, 'jaune', 12, .005, 'potGraisse')
    for s in (-1, 1): tube([(X1 - .1 + s * .1, yb + .06, -.72), (X1 + s * .33, yb + .06, -.72)], .014, 'cuivre', 'tubeGraisse', 1)
    # barrière immatérielle devant la presse
    for dx in (-.66, .66): box(.07, .95, .07, X1 + dx, B, 1.0, 'jaune', .008, 'poteauBarriere'); box(.16, .03, .16, X1 + dx, B, 1.0, 'graphite', 0, 'pied'); box(.02, .6, .03, X1 + dx * .94, B + .28, 1.0, 'rouge', 0, 'lentille')
    # ---- D. fraiseuse
    box(.5, 2.0, .42, X3, B, -.86, 'coque', .03, 'colonneF'); box(.54, .14, .46, X3, B, -.86, 'graphite', .01, 'plintheF'); box(.54, .08, .46, X3, B + 2.0, -.86, 'graphite', .01, 'coiffeF'); box(.52, .07, .44, X3, B + 1.8, -.86, A, 0, 'bandeF')
    for dx in (-.14, .14): box(.06, .95, .05, X3 + dx, 1.2, -.63, 'acierC', 0, 'glissiere')
    cyl(.028, .95, X3, 1.2, -.625, 'cuivre', 10, 0, 'visTete')
    for y in (1.17, 2.13): box(.42, .06, .08, X3, y, -.62, 'graphite', .005, 'butee')
    ouies(X3, B + .5, -1.075, 4, 'x', .3); box(.012, .5, .2, X3 + .254, B + .9, -.86, 'coqueF', 0, 'trappeF'); box(.2, .14, .02, X3 - .1, B + 1.45, -1.075, 'jaune', 0, 'panneauF')
    t = vide('Fraiseuse', X3, 1.7, 0)
    enfant(fondre([box(.4, .34, .14, X3, 1.6, -.53, 'graphite', .01, 'chariot'), box(.36, .3, .6, X3, 1.63, -.16, 'jaune', .03, 'tete'), box(.37, .05, .5, X3, 1.7, -.15, 'graphite', 0, 'bandeTete'), cyl(.13, .22, X3, 1.93, 0, 'coqueF', 16, .01, 'moteurBroche'), cyl(.14, .05, X3, 2.13, 0, 'graphite', 16, .01, 'capotBroche'), cyl(.1, .05, X3, 1.59, 0, 'graphite', 14, .005, 'nezBroche'),
        box(.12, .1, .16, X3, 1.93, -.28, 'coqueF', .01, 'boiteBroche'), tube([(X3 - .2, 1.72, .02), (X3 - .24, 1.66, .04), (X3 - .24, 1.5, .06), (X3 - .13, 1.42, .04)], .016, 'bleu', 'buseArrosage', 1)], 'teteC'), t)
    br = vide('Broche', X3, 1.5, 0)
    enfant(fondre([cyl(.075, .1, X3, 1.5, 0, 'acierC', 12, 0, 'mandrin'), cyl(.03, .13, X3, 1.4, 0, 'graphite', 8, 0, 'tigeFraise')] + [box(.2, .07, .03, X3, 1.39, 0, 'graphite', 0, 'fraise', ry=a) for a in (0, pi / 3, 2 * pi / 3)], 'brocheC'), br); enfant(br, t)
    # ---- E. transfert à doigts
    for sg, nom in ((1, 'BarreA'), (-1, 'BarreB')):
        z = .42 * sg; L = [box(3.7, .06, .06, -.55, 1.015, z, 'jaune', 0, 'barre')]
        for x in ASM_X:
            L.append(box(.24, .04, .05, x, 1.0, z - .04 * sg, 'graphite', 0, 'porteDoigts'))
            for dx in (-.08, .08): L.append(box(.045, .05, .07, x + dx, 1.0, z - .09 * sg, 'acierC', 0, 'doigt'))
        enfant(fondre(L, 'barreC'), vide(nom, 0, 0, 0))
        for x in (-.75, -.05, .65): box(.12, .05, .2, x, yb, z, 'graphite', 0, 'patin'); box(.1, .14, .03, x, yb, z + .105 * sg, 'coqueF', 0, 'joueP')
    # ---- F. pièces aux postes (l'engrenage par défaut) et formes de toutes les recettes, rangées dans le caisson
    F = _formes_asm()
    for k, n in enumerate(('lingot', 'galette', 'galette', 'engrenage')): o = fondre(F[n](ASM_X[k], yp, 0), 'piece%d' % k); o['sansAO'] = 1; enfant(o, vide('Poste%d' % k, ASM_X[k], yp, 0))
    for k, n in enumerate(ASM_F): x, y, z = 1.8 + (k % 2) * .42, B + .2 + (k // 4) * .32, -.5 + (k // 2 % 2) * .5; o = fondre(F[n](x, y, z), 'forme_' + n); o['sansAO'] = 1; enfant(o, vide('Forme_' + n, x, y, z))
    # ---- G. devant : chutes de métal, râtelier de matrices, pupitre
    enveloppe([(X3 + sx * .22, y + e, z) for sx in (-1, 1) for y, z in ((.8, .5), (.58, 1.02)) for e in (0, .035)], 'coqueF', 'glissoire')
    for s in (-1, 1): poutre((X3 + s * .22, .85, .5), (X3 + s * .22, .63, 1.02), .03, .1, 'graphite', 'joueGlissoire')
    bz = 1.36
    for dx in (-.28, .28):
        for dz in (-.2, .2): cyl(.05, .05, X3 + dx, B + .05, bz + dz - .025, 'graphite', 10, 0, 'roueBac', 'z')
    box(.62, .04, .57, X3, B + .09, bz, 'jaune', 0, 'fondBac')
    for dz in (-.3, .3): box(.76, .34, .04, X3, B + .08, bz + dz, 'jaune', .005, 'paroiBac')
    for dx in (-.36, .36): box(.04, .3, .57, X3 + dx * .9, B + .08, bz, 'jaune', 0, 'paroiBac'); box(.05, .05, .24, X3 + dx * .98, B + .3, bz, 'graphite', 0, 'poigneeBac')
    for dz in (-.3, .3): box(.8, .035, .06, X3, B + .41, bz + dz, 'graphite', 0, 'rebordBac')
    r_ = rnd(4); cop = []
    for k in range(13): cop.append(tore(.05 + r_.random() * .03, .012, X3 - .26 + r_.random() * .52, B + .3 + r_.random() * .05, bz - .2 + r_.random() * .4, 'acierC', 7, 3, 'copeau')); cop[-1].rotation_euler = (r_.random() * 1.6, r_.random() * 1.6, r_.random() * 3)
    fondre(cop, 'copeaux'); box(.6, .2, .55, X3, B + .12, bz, 'coqueF', 0, 'lit')
    rx, rz = -.4, 1.95
    for x in (-.85, .85): box(.07, .84, .5, rx + x, B, rz, 'graphite', .005, 'montantR')
    box(1.7, .06, .03, rx, B + .74, rz - .22, 'graphite', 0, 'traverseR')
    MO = [('galette', A), ('plat', 'jaune'), ('rond', 'cuivre'), ('bloc', 'acierC'), ('aimant', 'rouge'), ('plateau', 'cyan')]
    for k in range(6):
        i, y = k % 3, B + (.55 if k < 3 else .12)
        if not i: box(1.7, .05, .48, rx, y - .05, rz, 'coqueF', 0, 'tabletteR'); box(1.7, .06, .02, rx, y - .055, rz + .25, A, 0, 'lisseR')
        x = rx - .54 + i * .54; box(.42, .12, .38, x, y, rz, 'coqueF', .015, 'matriceR'); box(.36, .05, .32, x, y + .12, rz, 'graphite', 0, 'empreinteR'); box(.1, .05, .012, x - .1, y + .04, rz + .196, MO[k][1], 0, 'etiquetteR')
        for s in (-1, 1): box(.02, .03, .14, x + s * .22, y + .05, rz, 'graphite', 0, 'poigneeR')
        if k == 0: cyl(.11, .012, x, y + .165, rz, 'acierC', 14, 0, 'reliefR')
        if k == 1: box(.24, .012, .2, x, y + .165, rz, 'acierC', 0, 'reliefR')
        if k == 2:
            for s in (-.05, .05): box(.05, .012, .24, x + s, y + .165, rz, 'cuivre', 0, 'reliefR')
    px, pz = -2.1, 1.55
    box(.46, .62, .3, px, B, pz, 'graphite', .02, 'pupitreF'); enveloppe([(px + sx * .27, B + y, pz + z) for sx in (-1, 1) for y, z in ((.62, -.17), (.62, .2), (.86, -.17), (.7, .2))], 'coque', 'tetePupitre')
    poutre((px - .04, B + .826, pz - .08), (px - .04, B + .741, pz + .12), .3, .015, 'cyan', 'ecranPupitre'); sphere(.03, px + .19, B + .78, pz + .06, 'rouge', 8, 5, 'arretUrgence')
    # ---- H. derrière : armoire électrique, câbles, air comprimé
    ax, az = -1.9, -1.75; zp = az - .3
    box(1.3, 1.5, .6, ax, B, az, 'coqueF', .03, 'armoire'); box(1.34, .07, .64, ax, B + 1.5, az, 'graphite', .01, 'toitArmoire'); box(1.34, .1, .64, ax, B, az, 'graphite', .01, 'plintheArmoire')
    for i, dx in enumerate((-.32, .32)):
        box(.58, 1.24, .03, ax + dx, B + .16, zp - .01, 'coque', .01, 'porteArmoire'); box(.03, .2, .03, ax + dx * .25, B + .7, zp - .035, 'graphite', 0, 'poigneeArmoire'); ouies(ax + dx, B + .3, zp - .032, 3, 'x', .34)
        box(.16, .16, .012, ax + dx, B + 1.08, zp - .03, ('jaune', 'cyan')[i], 0, 'plaqueArmoire')
    ouies(ax, B + .8, az + .3, 5, 'x', .7); grille_toit(ax - .3, B + 1.57, az, .4, .4, 4)
    conduite([(ax + .4, B + 1.55, az), (ax + .4, 2.8, az), (X1 - .3, 2.8, az), (X1 - .3, 2.8, -.79)], .05, 'graphite', 'cablePresse')
    conduite([(mx, Yt - .02, -.5), (mx, my, -.5), (mx, my, -.1)], .05, 'graphite', 'cableMoteur')
    cx, cz = 1.0, -1.85
    cyl(.3, 1.3, cx - .65, B + .42, cz, 'coque', 22, .06, 'reservoir', 'x')
    for dx in (-.42, .42): cyl(.306, .06, cx + dx - .03, B + .42, cz, A, 22, 0, 'cercleReservoir', 'x'); box(.1, .2, .5, cx + dx, B, cz, 'graphite', 0, 'berceau')
    box(.8, .06, .42, cx, B + .71, cz, 'graphite', .01, 'platine'); cyl(.16, .36, cx - .36, B + .95, cz, 'coqueF', 16, .01, 'moteurC', 'x'); cyl(.17, .05, cx - .38, B + .95, cz, 'graphite', 16, .005, 'capotMC', 'x'); cyl(.04, .14, cx, B + .95, cz, 'acierC', 8, 0, 'arbreC', 'x')
    box(.24, .26, .3, cx + .24, B + .77, cz, A, .02, 'compresseur')
    for k in range(4): box(.3, .025, .34, cx + .24, B + 1.05 + k * .05, cz, 'coqueF', 0, 'ailetteC')
    cyl(.1, .2, cx + .24, B + 1.02, cz, 'graphite', 12, .005, 'culasseC'); conduite([(cx + .36, B + .95, cz), (cx + .5, B + .95, cz), (cx + .5, B + .66, cz)], .03, 'cuivre', 'refoulement')
    conduite([(cx, B + .42, cz + .25), (cx, B + .42, -1.06)], .045, 'acierC', 'airFraiseuse')
    conduite([(cx - .62, B + .42, cz), (X2 - .02, B + .42, cz), (X2 - .02, B + .42, -.49)], .045, 'acierC', 'airTransfert')
    hachures((X1 - .7, 1.2), (X1 + .7, 1.2), .13, B + .006); trait((-2.6, 2.25), (2.6, 2.25), .04, B + .006)


# assembleuse II : les deux robots (x, z du pied), hauteur d'épaule, longueur des deux segments ; postes du convoyeur (pas AS2_P)
AS2_R = {'A': (.15, -.95), 'B': (.15, 1.95)}; AS2_Y, AS2_L, AS2_P = 1.0, .95, .9
AS2_X, AS2_Z, AS2_YP = (-.75, .15, 1.05), .5, .98                    # palettes : cachée dans le carter, dépose, assemblage


def _robot(k, mat_='jaune'):
    """bras à deux segments, modelé tout droit vers le haut : vides Robot (tourne, axe y), Epaule, Coude, Poignet (axe z) ; la main pend sous le poignet"""
    x, z = AS2_R[k]; Y, L = AS2_Y, AS2_L; B = .22
    cyl(.36, .12, x, B, z, 'graphite', 24, .02, 'embaseR'); cyl(.28, .22, x, B + .12, z, 'coqueF', 24, .02, 'piedR')
    r = vide('Robot' + k, x, B + .34, z); e = vide('Epaule' + k, x, Y, z); c = vide('Coude' + k, x, Y + L, z); p = vide('Poignet' + k, x, Y + 2 * L, z)
    P = lambda objs, v: [enfant(o, v) for o in objs]
    P([cyl(.27, .16, x, B + .34, z, mat_, 24, .02, 'tourelleR'), box(.3, .42, .12, x, .66, z - .17, mat_, .02, 'joueR'), box(.3, .42, .12, x, .66, z + .17, mat_, .02, 'joueR'), cyl(.1, .5, x, Y, z - .25, 'graphite', 18, .01, 'axeEpaule', 'z')], r)
    P([box(.2, L, .18, x, Y, z, mat_, .04, 'segment1'), cyl(.15, .2, x, Y, z - .1, mat_, 18, .01, 'rotule1', 'z')], e)
    P([cyl(.14, .32, x, Y + L, z - .16, 'graphite', 18, .01, 'rotule2', 'z'), box(.15, L, .13, x, Y + L, z, mat_, .03, 'segment2'), box(.24, .2, .2, x - .1, Y + L - .02, z, 'coqueF', .03, 'moteurCoude')], c)
    y = Y + 2 * L
    P([cyl(.09, .24, x, y, z - .12, 'graphite', 16, .01, 'rotule3', 'z'), cyl(.06, .16, x, y - .18, z, 'acierC', 14, 0, 'tigeMain'), box(.26, .05, .26, x, y - .23, z, 'graphite', .01, 'platineMain')]
      + [cyl(.045, .07, x + a, y - .3, z + b, 'noir', 10, 0, 'ventouse') for a in (-.09, .09) for b in (-.09, .09)], p)
    enfant(p, c); enfant(c, e); enfant(e, r)
    return r, e, c, p


def _pose_robot(k, R, tx, ty, tz):
    """place le poignet du robot en (tx, ty, tz) (mêmes formules que le jeu et la vitrine)"""
    x, z = AS2_R[k]; L = AS2_L; h, v = math.hypot(tx - x, tz - z), ty - AS2_Y; d = min(math.hypot(h, v), 2 * L - .01); f, q = math.atan2(h, v), math.acos(d / (2 * L)); t1, t2 = f - q, f + q
    R[0].rotation_euler = (0, 0, math.atan2(-(tz - z), tx - x))
    for o, a in ((R[1], t1), (R[2], t2 - t1), (R[3], -t2)): o.rotation_euler = (0, a, 0)


def n_assembleuse_bloc():
    """assembleuse II, ébauche : cellule robotisée. Deux matières sortent du magasin (ouest), chacune sur sa table ; deux robots les posent sur la même
       palette ; le convoyeur avance d'un pas, la tête de montage les assemble, la pièce part au contrôle et sort à l'est.
       vides : RobotA/B, EpauleA/B, CoudeA/B, PoignetA/B, Palettes (avance de AS2_P), Monteur (descend de .36), Eclair, PieceA/B (tables et mains),
       PieceA2/B2 (posées), PieceA3/B3 (sous la tête), Produit"""
    B = socleC(5.86, 5.86); A = 'bleu'; X0, X1, X2 = AS2_X; Z, yp = AS2_Z, AS2_YP
    # A. magasin à deux entrées, cabine au-dessus
    box(.75, 1.5, 4.5, -2.075, B, 0, 'coque', .04, 'magasin'); box(.79, .14, 4.54, -2.075, B, 0, 'graphite', .01, 'plinthe'); box(.79, .08, 4.54, -2.075, B + 1.44, 0, 'graphite', .01, 'coiffe'); box(.77, .08, 4.52, -2.075, B + 1.3, 0, A, 0, 'bande')
    box(.66, .72, 1.5, -2.075, B + 1.52, 0, 'coque', .04, 'cabine'); box(.7, .07, 1.54, -2.075, B + 2.22, 0, 'graphite', .01, 'toitCabine'); box(.03, .36, 1.2, -1.74, B + 1.72, 0, 'cyan', 0, 'vitreCabine')
    for z in (-1.5, 1.5):
        bouche(-3, z, '-x', True, .55, None); box(.03, .46, .8, -1.695, .9, z, 'noir', 0, 'ouverture'); box(.1, .07, .96, -1.66, 1.36, z, A, .01, 'linteauO')
        # table à rouleaux et butée
        box(.95, .1, .66, -1.24, .8, z, 'graphite', .01, 'table')
        for x in (-1.55, -.88): box(.08, .6, .5, x, B, z, 'graphite', 0, 'piedTable')
        for k in range(6): cyl(.045, .52, -1.6 + k * .15, .9, z - .26, 'acierC', 10, 0, 'rouleau', 'z')
        for v in (-.31, .31): box(.93, .12, .04, -1.24, .86, z + v * 1.05, A, 0, 'joueTable')
        box(.05, .16, .5, -.79, .9, z, 'jaune', 0, 'butee')
    # B. convoyeur à palettes : carter de renvoi, bâti, palettes
    box(.64, 1.02, .8, -.76, B, Z, 'coque', .03, 'carter'); box(.66, .07, .82, -.76, B + .84, Z, A, 0, 'bandeCarter')
    box(2.1, .5, .5, .55, B, Z, 'graphite', .02, 'batiConv')
    for v in (-.33, .33): box(2.1, .16, .06, .55, .8, Z + v, A, .01, 'joueConv')
    box(2.1, .06, .56, .55, .82, Z, 'noir', 0, 'bandeConv')
    m = vide('Palettes', 0, 0, 0)
    for x in (X0, X1, X2): enfant(box(.56, .09, .54, x, .885, Z, 'coqueF', .01, 'palette'), m)
    # C. les deux robots
    RA, RB = _robot('A'), _robot('B')
    # D. tête de montage : col de cygne derrière le convoyeur, tête, éclair
    box(.36, 2.3, .34, X2, B, Z - .62, 'coque', .03, 'montant'); box(.42, .14, .4, X2, B, Z - .62, 'graphite', .01, 'piedM')
    box(.32, .3, .84, X2, B + 2.0, Z - .06, 'coque', .03, 'potence'); box(.34, .07, .86, X2, B + 2.06, Z - .06, A, 0, 'bandeP')
    t = vide('Monteur', X2, 1.75, Z)
    for o in (cyl(.07, .75, X2, 1.75, Z, 'acierC', 14, 0, 'verin'), cyl(.24, .14, X2, 1.64, Z, 'jaune', 22, .02, 'teteM'), cyl(.2, .05, X2, 1.6, Z, 'graphite', 22, 0, 'porteOutils')): enfant(o, t)
    for k in range(4): a = math.pi / 4 + k * math.pi / 2; enfant(cyl(.025, .1, X2 + .13 * math.cos(a), 1.51, Z + .13 * math.sin(a), 'acierC', 8, 0, 'visseuse'), t)
    enfant(cyl(.05, .12, X2, 1.5, Z, 'cyan', 10, 0, 'eclair'), vide('Eclair', X2, 1.5, Z))
    # E. contrôle et sortie
    box(.9, 1.4, 1.5, 2.0, B, Z, 'coque', .04, 'controle'); box(.94, .14, 1.54, 2.0, B, Z, 'graphite', .01, 'plinthe'); box(.94, .08, 1.54, 2.0, B + 1.34, Z, 'graphite', .01, 'coiffe'); box(.92, .08, 1.52, 2.0, B + 1.2, Z, A, 0, 'bande')
    box(.03, .5, .7, 1.545, .84, Z, 'noir', 0, 'ouverture'); box(.1, .07, .86, 1.52, 1.34, Z, A, .01, 'linteauO'); bouche(3, .5, '+x', False, .55, None)
    # F. pièces : plaque et bobine, puis le circuit
    pa = lambda x, y, z: [box(.36, .04, .36, x, y, z, 'acierC', 0, 'plaque')]
    pb = lambda x, y, z: [cyl(.1, .13, x, y, z, 'cuivre', 16, 0, 'bobine'), cyl(.13, .02, x, y, z, 'graphite', 16, 0, 'flasque'), cyl(.13, .02, x, y + .13, z, 'graphite', 16, 0, 'flasque')]
    for n, f, x, y, z in (('PieceA', pa, -1.1, .945, -1.5), ('PieceB', pb, -1.1, .945, 1.5), ('PieceA2', pa, X1, yp, Z), ('PieceB2', pb, X1, yp + .04, Z), ('PieceA3', pa, X2, yp, Z), ('PieceB3', pb, X2, yp + .04, Z)):
        v = vide(n, x, y, z); [enfant(o, v) for o in f(x, y, z)]
    v = vide('Produit', X2, yp, Z); [enfant(o, v) for o in [box(.355, .05, .355, X2, yp, Z, 'vert', 0, 'carte'), box(.14, .05, .14, X2 - .04, yp + .05, Z, 'noir', 0, 'puce')] + [box(.05, .06, .1, X2 + .12, yp + .05, Z + a, 'cuivre', 0, 'composant') for a in (-.1, .08)]]
    # G. autour : baies des robots et pompe à vide derrière, pupitre et clôture basse devant
    ax, az = 1.75, -1.95
    for k in (0, 1): box(.68, 1.5, .62, ax - .36 + k * .72, B, az, 'coqueF', .03, 'baie'); box(.56, 1.2, .03, ax - .36 + k * .72, B + .16, az + .32, 'coque', .01, 'porteBaie')
    box(1.44, .07, .66, ax, B + 1.5, az, 'graphite', .01, 'toitBaies')
    conduite([(ax - .72, B + .3, az + .1), (AS2_R['A'][0], B + .3, az + .1), (AS2_R['A'][0], B + .3, AS2_R['A'][1] - .27)], .05, 'graphite', 'cableA')
    for z0, z1 in ((-.62, .27), (.73, 1.62)): box(.24, .06, z1 - z0, AS2_R['A'][0], B, (z0 + z1) / 2, 'graphite', .01, 'cheminCables')   # sous le convoyeur, vers le robot B
    vx, vz = -.55, -2.3
    conduite([(vx, B + .36, vz + .22), (vx, B + .36, AS2_R['A'][1]), (AS2_R['A'][0] - .26, B + .36, AS2_R['A'][1])], .04, 'acierC', 'tuyauVide')
    cyl(.24, .8, vx - .4, B + .36, vz, 'coque', 20, .05, 'cuveVide', 'x'); box(.4, .2, .34, vx, B + .6, vz, A, .02, 'pompeVide')
    for d in (-.25, .25): box(.08, .16, .4, vx + d, B, vz, 'graphite', 0, 'berceau')
    for a, b in (((-1.6, 2.7), (2.7, 2.7)), ((2.7, 1.45), (2.7, 1.46)), ((-1.6, -2.72), (2.7, -2.72))):
        n = max(1, round(math.dist(a, b) / 1.1)) if a[0] != b[0] else 0
        for i in range(n + 1): box(.07, .8, .07, a[0] + (b[0] - a[0]) * i / max(1, n), B, a[1], 'jaune', .005, 'poteauCl')
        for y in (.3, .74): poutre((a[0], B + y, a[1]), (b[0], B + y, b[1] if n else 2.7), .035, .045, 'graphite', 'lisseCl')
    box(.5, .8, .4, 1.9, B, 2.05, 'coqueF', .02, 'pupitre'); poutre((1.9, B + .78, 2.0), (1.9, B + 1.08, 1.88), .5, .05, 'graphite', 'ecran')
    # pose de départ : A dépose, B attend au-dessus de sa table
    _pose_robot('A', RA, X1, yp + .34 + .3, Z); _pose_robot('B', RB, -1.1, 1.75, 1.5)


AS2_F = ('lingot', 'plaque', 'fil', 'bloc', 'poutre', 'aimant', 'engrenage', 'carte', 'puce', 'tas', 'bidon', 'moteur', 'batterie', 'paquet2', 'paquet3', 'paquet4', 'paquet5', 'paquet6')


def _formes_asm2():
    """pièces des recettes de l'assembleuse II : celles de l'assembleuse I et sept nouvelles. metalP prend la couleur de la ressource dans le jeu, l'autre matière est fixe"""
    M_ = 'metalP'; F = _formes_asm(); r_ = rnd(7)
    def tas(x, y, z):
        L = [box(.38, .03, .38, x, y, z, 'graphite', 0, 'fondT')] + [box(.38, .1, .025, x, y, z + v, 'graphite', 0, 'bordT') for v in (-.178, .178)] + [box(.025, .1, .33, x + v, y, z, 'graphite', 0, 'bordT') for v in (-.178, .178)]
        return L + [roc(.075, x + a, y + .085 + (.05 if not (a or b) else 0), z + b, M_, seed=k + 2, sub=1, nom='rocT') for k, (a, b) in enumerate(((-.09, -.09), (.09, -.08), (-.08, .09), (.09, .09), (0, 0)))]
    F.update({
        'carte': lambda x, y, z: [box(.36, .03, .36, x, y, z, M_, 0, 'carteF'), box(.14, .035, .14, x - .05, y + .028, z - .03, 'noir', 0, 'puceF')] + [box(.05, .05, .09, x + .12, y + .028, z + b, 'noir', 0, 'compF') for b in (-.1, .06)] + [box(.2, .025, .04, x - .04, y + .028, z + .13, 'noir', 0, 'connecteurF')],
        'puce': lambda x, y, z: [box(.24, .05, .24, x, y + .015, z, M_, .008, 'corpsPuce'), box(.13, .012, .13, x, y + .064, z, 'cuivre', 0, 'dessusPuce')] + [box(.035, .02, .3, x + (k - 1.5) * .06, y, z, 'cuivre', 0, 'brochesP') for k in range(4)] + [box(.3, .02, .035, x, y + .002, z + (k - 1.5) * .06, 'cuivre', 0, 'brochesP') for k in range(4)],
        'tas': tas,
        'bidon': lambda x, y, z: [cyl(.13, .2, x, y, z, M_, 18, .015, 'bidonF')] + [cyl(.137, .02, x, y + h, z, 'graphite', 18, 0, 'cercleB') for h in (.02, .16)] + [cyl(.045, .035, x + .05, y + .195, z, 'graphite', 10, 0, 'bouchonB')],
        'moteur': lambda x, y, z: [cyl(.095, .22, x, y + .1, z - .1, M_, 16, .008, 'statorF', 'z'), cyl(.1, .04, x, y + .1, z + .11, 'graphite', 16, 0, 'flasqueF', 'z'), cyl(.1, .05, x, y + .1, z - .15, 'graphite', 16, 0, 'flasqueF', 'z'), cyl(.025, .08, x, y + .1, z + .15, 'graphite', 8, 0, 'arbreF', 'z'), box(.2, .025, .2, x, y, z, 'graphite', 0, 'semelleF')],
        'batterie': lambda x, y, z: [box(.29, .05, .29, x, y, z, 'graphite', 0, 'bacF'), box(.29, .03, .29, x, y + .15, z, 'graphite', 0, 'barretteF')] + [cyl(.064, .21, x + a, y + .03, z + b, M_, 12, 0, 'celluleF') for a in (-.068, .068) for b in (-.068, .068)] + [box(.19, .014, .04, x, y + .24, z + b, 'cuivre', 0, 'barreF') for b in (-.068, .068)],
        **{'paquet%d' % n: (lambda n: lambda x, y, z: _cellule(n, x, y, z, .8, M_, True))(n) for n in range(2, 7)},
    })
    return F


def _robot2(k):
    """robot détaillé, mêmes articulations que _robot ; deux matières par partie mobile, une seule maille chacune"""
    x, z = AS2_R[k]; Y, L = AS2_Y, AS2_L; B = .22; J, N = 'jaune', 'graphite'; pi = math.pi; T = Y + L; W = Y + 2 * L
    cyl(.38, .06, x, B, z, N, 28, .01, 'embaseR'); cyl(.29, .28, x, B + .06, z, 'coqueF', 24, .02, 'piedR'); cyl(.3, .03, x, B + .2, z, 'bleu', 24, 0, 'filetR')
    for a in range(8): rivet(x + .335 * math.cos(a * pi / 4 + .39), B + .06, z + .335 * math.sin(a * pi / 4 + .39), 'y', .025)
    r = vide('Robot' + k, x, B + .34, z); e = vide('Epaule' + k, x, Y, z); c = vide('Coude' + k, x, T, z); p = vide('Poignet' + k, x, W, z)
    def fut(w0, d0, w1, d1, y0, y1, m, nom): return enveloppe([(x + sx * w / 2, y, z + sz * d / 2) for w, d, y in ((w0, d0, y0), (w1, d1, y1)) for sx in (-1, 1) for sz in (-1, 1)], m, nom, .02)
    def lot(objs, v, nom): o = fondre(objs, nom); o['sansAO'] = 1; enfant(o, v)
    lot([cyl(.28, .14, x, B + .34, z, J, 24, .02, 'tourelleR'), box(.3, .3, .36, x - .1, B + .46, z, J, .03, 'corpsR')]
        + [enveloppe([(x + a, y, z + s * v) for a, y in ((-.17, .68), (.15, .68), (.12, Y + .09), (-.12, Y + .09)) for v in (.12, .2)], J, 'joueR') for s in (-1, 1)]
        + [cyl(.12, .08, x, Y, z + (.2 if s > 0 else -.28), N, 16, .01, 'moteurEpaule', 'z') for s in (-1, 1)] + [box(.14, .2, .2, x - .3, B + .5, z, N, .01, 'boitierR')], r, 'robotT')
    lot([fut(.24, .18, .17, .14, Y + .06, T - .08, J, 'segment1'), cyl(.15, .22, x, Y, z - .11, J, 18, .01, 'rotule1', 'z'), cyl(.12, .16, x, T, z - .08, J, 16, .01, 'chape1', 'z'),
        box(.25, .06, .19, x, Y + .22, z, N, 0, 'bague1'), tube([(x - .12, Y + .1, z), (x - .16, Y + .2, z), (x - .15, T - .25, z), (x - .1, T - .12, z)], .028, N, 'gaine1', 1)], e, 'robotE')
    lot([cyl(.14, .1, x, T, z + s, N, 16, .01, 'rotule2', 'z') for s in (-.17, .07)] + [box(.2, .22, .3, x, T - .04, z, J, .03, 'corpsCoude'), box(.18, .17, .17, x - .17, T - .02, z, N, .02, 'moteurCoude'), fut(.16, .14, .11, .1, T + .1, W - .06, J, 'segment2'), cyl(.085, .12, x, W, z - .06, J, 14, .01, 'chape2', 'z'),
        box(.17, .05, .15, x, T + .3, z, N, 0, 'bague2'), tube([(x - .1, T + .1, z), (x - .12, T + .2, z), (x - .1, W - .28, z), (x - .05, W - .2, z)], .022, N, 'gaine2', 1)], c, 'robotC')
    lot([cyl(.075, .07, x, W, z + s, N, 14, .008, 'rotule3', 'z') for s in (-.135, .065)] + [box(.13, .1, .13, x, W - .12, z, N, .01, 'corpsMain'), cyl(.05, .1, x, W - .19, z, 'acierC', 12, 0, 'tigeMain'), box(.28, .035, .07, x, W - .215, z, 'acierC', 0, 'platine'), box(.07, .035, .28, x, W - .214, z, 'acierC', 0, 'platine')]
        + [cyl(.02, .06, x + a, W - .26, z + b, 'acierC', 8, 0, 'ressort') for a, b in ((-.11, 0), (.11, 0), (0, -.11), (0, .11))] + [cyl(.045, .04, x + a, W - .3, z + b, N, 10, 0, 'ventouse') for a, b in ((-.11, 0), (.11, 0), (0, -.11), (0, .11))], p, 'robotP')
    enfant(p, c); enfant(c, e); enfant(e, r)
    return r, e, c, p


def n_assembleuse():
    """assembleuse II détaillée (même principe et mêmes vides que l'ébauche) : RobotA/B, EpauleA/B, CoudeA/B, PoignetA/B, Palettes (avance de AS2_P), Monteur
       (descend selon la hauteur des pièces), Eclair, PieceA/B (tables et mains), PieceA2/B2 (posées), PieceA3/B3 (sous la tête ; A3 devient la pièce finie),
       Forme_<nom> (AS2_F, rangées dans le contrôle, cachées par le jeu qui en reprend la géométrie)"""
    PAL.update(metalP=('#a9b2ba', .35, .6), paqI=('#d64a3a', .4, .05))
    B = socleC(5.86, 5.86); A = 'bleu'; N = 'graphite'; X0, X1, X2 = AS2_X; Z, yp = AS2_Z, AS2_YP; pi = math.pi; dalles(5.6, 5.6, B, 1.1, .02)
    def acroteres(x, z, w, d, y):
        for v in (-1, 1): box(w + .04, .09, .07, x, y - .05, z + v * (d / 2 - .015), N, 0, 'acrotere'); box(.07, .09, d - .1, x + v * (w / 2 - .015), y - .05, z, N, 0, 'acrotere')
    # ---- A. magasin à deux entrées ; toit : cabine au milieu, climatiseur au nord, accès au sud
    mx, Ym = -2.075, B + 1.5; xe = mx + .375
    box(.75, 1.5, 4.5, mx, B, 0, 'coque', .04, 'magasin'); box(.79, .14, 4.54, mx, B, 0, N, .01, 'plinthe'); box(.77, .08, 4.52, mx, Ym - .2, 0, A, 0, 'bande'); acroteres(mx, 0, .75, 4.5, Ym)
    for z in (-1.5, 1.5):
        bouche(-3, z, '-x', True, .55, None); box(.03, .46, .8, xe + .002, .9, z, 'noir', 0, 'ouverture'); box(.12, .07, 1.0, xe + .03, 1.36, z, A, .01, 'linteauO'); voyant(xe + .05, 1.5, z + .3)
        for v in (-.44, .44): box(.1, .5, .08, xe + .02, .87, z + v, N, 0, 'montantO')
        # table à rouleaux : cadre, moteur, butée, cellule
        box(.95, .1, .62, -1.24, .8, z, N, .01, 'table')
        for x in (-1.55, -.88):
            for v in (-.22, .22): box(.07, .6, .07, x, B, z + v, N, 0, 'piedTable')
            box(.05, .05, .4, x, B + .18, z, N, 0, 'entretoise')
        for k in range(6): cyl(.045, .54, -1.6 + k * .15, .9, z - .27, 'acierC', 10, 0, 'rouleau', 'z')
        for v in (-.33, .33): box(.93, .13, .04, -1.24, .85, z + v, A, 0, 'joueTable')
        cyl(.08, .3, -1.35, .7, z - .15, 'coqueF', 14, .01, 'moteurTable', 'z'); box(.12, .06, .14, -1.35, .75, z, N, 0, 'supportMoteur')
        box(.05, .16, .56, -.79, .9, z, 'jaune', .005, 'butee')
        s = 1 if z > 0 else -1; box(.05, .2, .05, -.95, .95, z + s * .37, N, 0, 'potelet'); sphere(.028, -.95, 1.17, z + s * .37, 'rouge', 8, 5, 'celluleT')
    for z in (-.62, .62): ouies(xe + .01, B + .5, z, 4, 'z', .5)
    box(.02, .7, .46, xe + .005, B + .34, 0, 'coqueF', .008, 'trappeMag'); box(.03, .14, .03, xe + .02, B + .62, .15, N, 0, 'poigneeMag')
    for z in (-2.0, -1.0, 1.0, 2.0):
        for y in (.3, 1.18): rivet(xe, B + y, z, 'x', .022)
    # cabine : vitres sur trois côtés, porte au sud, projecteur
    yc = Ym
    box(.62, .74, 1.4, mx, yc, 0, 'coque', .03, 'cabine'); box(.72, .07, 1.5, mx, yc + .74, 0, N, .01, 'toitCabine'); box(.64, .07, 1.42, mx, yc, 0, N, 0, 'plintheCab')
    box(.02, .36, 1.16, mx + .312, yc + .24, 0, 'cyan', 0, 'vitreCabine')
    for z in (-.6, -.2, .2, .6): box(.03, .4, .035, mx + .322, yc + .22, z, N, 0, 'meneau')
    for y in (.2, .6): box(.04, .036, 1.24, mx + .322, yc + y, 0, N, 0, 'traverse')
    box(.34, .3, .02, mx, yc + .28, -.702, 'cyan', 0, 'vitreCote'); box(.4, .035, .03, mx, yc + .245, -.707, N, 0, 'appui'); box(.4, .035, .03, mx, yc + .58, -.707, N, 0, 'appui')
    box(.34, .6, .025, mx, yc + .08, .708, 'coqueF', .005, 'porteCabine'); box(.2, .2, .015, mx, yc + .4, .722, 'cyan', 0, 'hublotPorte'); box(.03, .1, .03, mx + .12, yc + .28, .73, N, 0, 'poigneePorte')
    box(.3, .12, .4, mx - .1, yc + .81, .3, 'coqueF', .02, 'climCabine'); cyl(.02, .5, mx + .1, yc + .81, -.45, N, 8, 0, 'antenne'); sphere(.03, mx + .1, yc + 1.33, -.45, 'rouge', 8, 5, 'feuAntenne')
    box(.1, .08, .3, mx + .33, yc + .82, 0, N, .005, 'projecteur'); box(.02, .05, .24, mx + .385, yc + .835, 0, 'cyan', 0, 'lampe'); box(.06, .05, .1, mx + .28, yc + .8, 0, N, 0, 'patteProj')
    # toit nord : climatiseur raccordé ; toit sud : échelle, rambarde, trappe
    ventilo(mx, Ym, -1.55, .24, 1, 'clim'); grille_toit(mx, Ym, -2.0, .5, .3, 3); conduite([(mx, Ym + .12, -1.28), (mx, Ym + .12, -.96), (mx, Ym - .02, -.96)], .04, N, 'cableClim')
    echelle(mx, 2.31, B, Ym + .4, 'z', False, N); [box(.026, .036, .1, mx + v, B + y, 2.29, N, 0, 'patteEch') for v in (-.18, .18) for y in (.3, 1.3)]; garde_corps([(mx + .33, .78), (mx + .33, 2.18)], Ym, .4, 'jaune', .015); garde_corps([(mx - .33, 2.18), (mx - .33, .78)], Ym, .4, 'jaune', .015)
    box(.4, .04, .4, mx, Ym, 1.35, 'coqueF', .01, 'trappeToit'); box(.16, .05, .03, mx, Ym + .035, 1.47, N, 0, 'poigneeToit')
    # ---- B. convoyeur à palettes
    box(.64, 1.02, .8, -.76, B, Z, 'coque', .03, 'carter'); box(.66, .07, .82, -.76, B + .84, Z, A, 0, 'bandeCarter'); box(.68, .1, .84, -.76, B, Z, N, .005, 'plintheC')
    box(.4, .03, .5, -.76, B + 1.02, Z, 'coqueF', .008, 'capotCarter'); box(.16, .04, .03, -.76, B + 1.05, Z + .16, N, 0, 'poigneeCarter'); ouies(-.76, B + .45, Z + .4, 4, 'x', .4)
    box(.01, .24, .6, -.437, .87, Z, 'noir', 0, 'sortiePalette')
    box(2.1, .5, .5, .55, B, Z, N, .02, 'batiConv'); box(2.0, .1, .6, .55, B, Z, N, .005, 'semelleConv')
    for v in (-1, 1):
        box(2.1, .16, .06, .55, .8, Z + v * .33, A, .01, 'joueConv')
        for x in (-.1, .55, 1.2): box(.5, .3, .02, x, B + .14, Z + v * .255, 'coqueF', .005, 'panneauConv'); box(.06, .12, .08, x, .7, Z + v * .29, N, 0, 'consoleConv')
        for k in range(9): rivet(-.3 + k * .2, .88, Z + v * .362, 'z', .014)
    box(2.1, .06, .6, .55, .82, Z, 'noir', 0, 'bandeConv')
    for v in (-.14, .14): box(2.06, .012, .05, .55, .88, Z + v, 'acierC', 0, 'chaineConv')
    cyl(.11, .34, .62, .42, Z + .26, 'coqueF', 16, .01, 'moteurConv', 'z'); cyl(.115, .05, .62, .42, Z + .58, N, 16, .005, 'capotMoteurC', 'z'); box(.3, .1, .3, .62, B, Z + .42, N, .005, 'berceauMC')
    m = vide('Palettes', 0, 0, 0); L = []
    for x in (X0, X1, X2):
        L.append(box(.54, .075, .52, x, .9, Z, 'coqueF', .008, 'palette'))
        for a in (-.225, .225):
            for b in (-.215, .215): L.append(cyl(.022, .035, x + a, .97, Z + b, 'jaune', 8, 0, 'pion'))
    o = fondre(L, 'palettesC'); o['sansAO'] = 1; enfant(o, m)
    # ---- C. robots
    RA, RB = _robot2('A'), _robot2('B')
    # ---- D. tête de montage : col de cygne, tête à quatre visseuses, distributeur de vis
    zm = Z - .62; Yp = B + 2.3
    box(.36, 2.3, .34, X2, B, zm, 'coque', .03, 'montant'); box(.42, .14, .4, X2, B, zm, N, .01, 'piedM'); ouies(X2, B + .55, zm - .175, 4, 'x', .24); box(.012, .7, .2, X2 - .183, B + 1.0, zm, 'coqueF', 0, 'trappeM')
    for y in (1.06, 1.64): rivet(X2 - .19, B + y, zm + .07, 'x', .014)
    box(.32, .3, .84, X2, B + 2.0, Z - .06, 'coque', .03, 'potence'); box(.34, .07, .86, X2, B + 2.06, Z - .06, A, 0, 'bandeP')
    box(.3, .1, .2, X2, Yp - .02, zm + .02, N, .01, 'boiteP'); cyl(.13, .34, X2, Yp - .02, Z, 'coqueF', 18, .015, 'moteurTete'); cyl(.14, .05, X2, Yp + .3, Z, N, 18, .008, 'capotTete')
    for k in range(6): a = k * pi / 3; box(.02, .2, .05, X2 + .135 * math.cos(a), Yp + .05, Z + .135 * math.sin(a), 'coqueF', 0, 'ailetteT', ry=-a + pi / 2)
    conduite([(X2, Yp + .03, zm + .08), (X2, Yp + .03, Z - .12)], .03, N, 'cableTete'); cyl(.13, .08, X2, B + 1.94, Z, N, 18, .01, 'guideTete')
    t = vide('Monteur', X2, 1.75, Z)
    o = fondre([cyl(.07, .76, X2, 1.72, Z, 'acierC', 14, 0, 'verin'), cyl(.23, .1, X2, 1.66, Z, 'jaune', 22, .02, 'teteM'), cyl(.2, .05, X2, 1.61, Z, N, 22, 0, 'porteOutils'), cyl(.11, .05, X2, 1.76, Z, N, 16, .01, 'collierTete')]
        + [cyl(.045, .1, X2 + .15 * math.cos(a), 1.75, Z + .15 * math.sin(a), N, 10, 0, 'moteurVis') for a in [pi / 4 + k * pi / 2 for k in range(4)]]
        + [cyl(.022, .1, X2 + .15 * math.cos(a), 1.51, Z + .15 * math.sin(a), 'acierC', 8, 0, 'visseuse') for a in [pi / 4 + k * pi / 2 for k in range(4)]] + [cyl(.03, .06, X2, 1.55, Z, 'acierC', 8, 0, 'buseSoudure')], 'monteurC'); o['sansAO'] = 1; enfant(o, t)
    o = sphere(.06, X2, 1.5, Z, 'cyan', 10, 6, 'eclair'); o['sansAO'] = 1; enfant(o, vide('Eclair', X2, 1.5, Z))
    box(.34, .05, .3, X2 + .34, B + 1.72, zm, N, .005, 'consoleVis'); cyl(.16, .14, X2 + .36, B + 1.77, zm, 'acierC', 18, .01, 'bolVis'); cyl(.13, .02, X2 + .36, B + 1.905, zm, N, 18, 0, 'fondBol')
    courbe([(X2 + .36, B + 1.84, zm + .14), (X2 + .34, B + 1.92, Z - .3), (X2 + .1, B + 1.98, Z)], .02, 'bleu', 'tubeVis', 1, 4)
    # ---- E. contrôle et sortie, rebuts
    kx, Yk = 2.0, B + 1.4; xo = 1.55
    box(.9, 1.4, 1.5, kx, B, Z, 'coque', .04, 'controle'); box(.94, .14, 1.54, kx, B, Z, N, .01, 'plinthe'); box(.92, .08, 1.52, kx, Yk - .2, Z, A, 0, 'bande'); acroteres(kx, Z, .9, 1.5, Yk)
    box(.03, .5, .7, xo - .002, .84, Z, 'noir', 0, 'ouverture'); box(.12, .07, .9, xo - .03, 1.34, Z, A, .01, 'linteauO'); voyant(xo - .05, 1.47, Z + .3); bouche(3, .5, '+x', False, .55, None)
    for v in (-.39, .39): box(.1, .52, .08, xo - .02, .83, Z + v, N, 0, 'montantO')
    zf = Z + .75; box(.46, .42, .03, 1.82, B + .6, zf + .005, N, .008, 'cadreHublot'); box(.36, .32, .02, 1.82, B + .65, zf + .018, 'cyan', 0, 'hublotControle'); box(.02, .32, .012, 1.82, B + .65, zf + .03, N, 0, 'meneauH')
    ouies(kx, B + .5, Z - .755, 4, 'x', .5)
    box(.44, .14, .5, 1.88, Yk, Z + .28, 'coqueF', .03, 'tourControle'); cyl(.11, .1, 1.88, Yk + .14, Z + .28, N, 16, .01, 'objectif'); grille_toit(1.84, Yk, Z - .38, .42, .46, 4, 'z')
    cyl(.05, .28, 2.27, Yk, Z - .52, N, 10, 0, 'matBalise')
    for k, mm in enumerate(('lumVerte', 'jaune')): cyl(.065, .07, 2.27, Yk + .28 + k * .08, Z - .52, mm, 12, 0, 'feuBalise')
    bx, bz = 2.2, 1.86
    enveloppe([(bx + sx * .15, y + e, z) for sx in (-1, 1) for y, z in ((.74, zf - .02), (.6, bz - .12)) for e in (0, .03)], 'acierC', 'glissoire')
    for s in (-1, 1): poutre((bx + s * .15, .78, zf - .01), (bx + s * .15, .64, bz - .12), .03, .09, N, 'joueGlissoire')
    box(.36, .05, .1, bx, B + .72, zf + .04, N, .005, 'auventRebuts'); box(.3, .16, .01, bx, B + .56, zf + .004, 'noir', 0, 'boucheRebuts')
    for dz in (-.24, .24): box(.54, .3, .035, bx, B + .05, bz + dz, 'rouge', .005, 'paroiBac')
    for dx in (-.24, .24): box(.035, .28, .445, bx + dx, B + .05, bz, 'rouge', 0, 'paroiBac')
    box(.44, .16, .44, bx, B + .02, bz, 'coqueF', 0, 'litBac'); box(.2, .03, .2, bx - .08, B + .18, bz + .06, 'vert', 0, 'rebut', ry=.5); box(.18, .03, .18, bx + .09, B + .185, bz - .07, 'acierC', 0, 'rebut', ry=1.1)
    # ---- F. pièces (circuit par défaut) et formes de toutes les recettes, rangées dans le contrôle
    F = _formes_asm2(); H = .03
    for n, f, x, y, z in (('PieceA', 'plaque', -1.1, .945, -1.5), ('PieceB', 'fil', -1.1, .945, 1.5), ('PieceA2', 'plaque', X1, yp, Z), ('PieceB2', 'fil', X1, yp + H, Z), ('PieceA3', 'plaque', X2, yp, Z), ('PieceB3', 'fil', X2, yp + H, Z)):
        o = fondre(F[f](x, y, z), 'piece' + n[5:]); o['sansAO'] = 1; enfant(o, vide(n, x, y, z))
    for k, n in enumerate(AS2_F): x, y, z = 1.8 + (k % 2) * .4, B + .2 + (k // 6) * .33, Z - .48 + (k // 2 % 3) * .48; o = fondre(F[n](x, y, z), 'forme_' + n); o['sansAO'] = 1; enfant(o, vide('Forme_' + n, x, y, z))
    # ---- G. derrière : armoires des robots, pompe à vide
    ax, az = 1.75, -1.95; zp = az - .31
    box(1.4, 1.5, .62, ax, B, az, 'coqueF', .03, 'baies'); box(1.44, .1, .66, ax, B, az, N, .01, 'plintheBaies'); box(1.44, .07, .66, ax, B + 1.5, az, N, .01, 'toitBaies')
    for i, dx in enumerate((-.35, .35)):
        box(.62, 1.24, .03, ax + dx, B + .16, zp - .008, 'coque', .01, 'porteBaie'); box(.03, .2, .03, ax + dx * .3, B + .7, zp - .035, N, 0, 'poigneeBaie'); ouies(ax + dx, B + .3, zp - .03, 3, 'x', .34); box(.16, .16, .012, ax + dx, B + 1.08, zp - .028, ('jaune', 'cyan')[i], 0, 'plaqueBaie')
        ouies(ax + dx, B + .75, az + .31, 5, 'x', .46); box(.2, .1, .02, ax + dx, B + 1.2, az + .312, ('jaune', 'cyan')[i], 0, 'plaqueBaie')
        ventilo(ax + dx, B + 1.57, az, .2, 2 + i, 'ventBaie')
    zA = AS2_R['A'][1]; xr = AS2_R['A'][0]
    conduite([(ax - .7, B + .3, az + .15), (.72, B + .3, az + .15), (.72, B + .3, zA), (xr + .27, B + .3, zA)], .05, N, 'cableA')
    conduite([(X2, B + .28, az + .31), (X2, B + .28, zm - .17)], .045, N, 'cableMontage')
    for z0, z1 in ((zA + .37, Z - .29), (Z + .29, AS2_R['B'][1] - .37)): box(.26, .06, z1 - z0, xr, B, (z0 + z1) / 2, N, .008, 'cheminCables'); [box(.28, .012, .03, xr, B + .058, z0 + .1 + i * (z1 - z0 - .2) / 3, 'coqueF', 0, 'attache') for i in range(4)]
    vx, vz = -.55, -2.25
    cyl(.25, 1.0, vx - .75, B + .4, vz, 'coque', 22, .06, 'cuveVide', 'x')
    for d in (-.3, .3): cyl(.256, .06, vx - .25 + d - .03, B + .4, vz, A, 22, 0, 'cercleCuve', 'x'); box(.09, .2, .42, vx - .25 + d, B, vz, N, 0, 'berceau')
    box(.66, .05, .36, vx - .25, B + .64, vz, N, .008, 'platineV'); cyl(.13, .3, vx - .54, B + .84, vz, 'coqueF', 16, .01, 'moteurVide', 'x'); cyl(.14, .04, vx - .56, B + .84, vz, N, 16, .005, 'capotMV', 'x'); box(.24, .28, .28, vx - .08, B + .69, vz, A, .02, 'pompeVide')
    for k in range(3): box(.28, .02, .32, vx - .08, B + .99 + k * .045, vz, 'coqueF', 0, 'ailetteV')
    box(.1, .15, .1, vx - .08, B + .96, vz, N, 0, 'culasseV'); manometre(vx + .012, B + .84, vz, '+x')
    conduite([(vx, B + .4, vz + .22), (vx, B + .4, zA), (xr - .26, B + .4, zA)], .04, 'acierC', 'tuyauVide'); cyl(.075, .2, vx, B + .3, -1.62, A, 14, .01, 'filtreVide')
    # ---- H. clôture basse (ouverte côté magasin), portillon, pupitre
    def cloture(a, b, n, bout=True):
        for i in range(n + (1 if bout else 0)): x, z = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n; box(.06, .8, .06, x, B, z, 'jaune', .005, 'poteauCl'); box(.14, .025, .14, x, B, z, N, 0, 'piedCl')
        for y in (.28, .72): poutre((a[0], B + y, a[1]), (b[0], B + y, b[1]), .03, .045, N, 'lisseCl')
    cloture((-1.35, 2.7), (2.7, 2.7), 4); cloture((2.7, 1.5), (2.7, 2.7), 1, False); cloture((.95, -2.7), (-1.6, -2.7), 3)
    box(.4, .5, .02, -.84, B + .25, 2.722, 'jaune', 0, 'panneauDanger'); box(.05, .1, .012, -.84, B + .5, 2.735, 'noir', 0, 'signe'); box(.05, .03, .012, -.84, B + .44, 2.735, 'noir', 0, 'signe')
    hachures((-2.35, 2.7), (-1.5, 2.7), .13, B + .006); trait((-1.35, 2.5), (2.5, 2.5), .04, B + .006)
    px, pz = 1.15, 2.25
    box(.46, .62, .3, px, B, pz, N, .02, 'pupitreF'); enveloppe([(px + sx * .27, B + y, pz + z) for sx in (-1, 1) for y, z in ((.62, -.17), (.62, .2), (.86, -.17), (.7, .2))], 'coque', 'tetePupitre')
    poutre((px - .04, B + .826, pz - .08), (px - .04, B + .741, pz + .12), .3, .015, 'cyan', 'ecranPupitre'); sphere(.03, px + .19, B + .78, pz + .06, 'rouge', 8, 5, 'arretUrgence')
    _pose_robot('A', RA, -1.1, 1.95, -1.5); _pose_robot('B', RB, -1.1, 1.95, 1.5)


CIM_P, CIM_X, CIM_Y = .8, (-.7, .1, .9, 1.7), .92                 # coffrages : pas ; carter, attente, remplissage, prise ; hauteur


def n_cimenterie_bloc():
    """cimenterie, ébauche : la pierre tombe entre deux rouleaux dentés (ouest), un élévateur à godets la monte au silo, le four tournant la cuit, le malaxeur la
       mêle à l'eau et remplit les coffrages, qui passent au démoulage et sortent à l'est.
       vides : Broyeur1/2 (axe z), Pierres, Godets (montent de .4), Tambour (axe x), Malaxe1/2 (axe x), Gachee (coulée), Coffrages (avancent de CIM_P), Dose (béton qui monte), Dose2 (béton coulé)"""
    PAL.update(calcP=('#d8d2c0', .85, 0), betonP=('#8f918d', .8, 0), betonM=('#62665f', .45, 0))
    B = socleC(6.86, 4.86); A, N = 'vert', 'graphite'; pi = math.pi
    # A. arrivée et broyeur ouvert
    box(.5, 1.4, 1.5, -2.62, B, 0, 'coque', .04, 'sas'); box(.54, .14, 1.54, -2.62, B, 0, N, .01, 'plinthe'); box(.54, .08, 1.54, -2.62, B + 1.34, 0, N, .01, 'coiffe'); box(.52, .08, 1.52, -2.62, B + 1.18, 0, A, 0, 'bande')
    bouche(-3.5, 0, '-x', True, .63, None)
    for z in (-.56, .56): box(1.1, 1.0, .1, -1.83, B, z, 'coque', .02, 'paroiBroyeur'); box(1.12, .06, .14, -1.83, B + .98, z, A, .01, 'rebord')
    box(.1, 1.0, 1.02, -1.33, B, 0, 'coque', .02, 'paroiBroyeur'); box(.14, .06, 1.0, -1.33, B + .98, 0, A, .01, 'rebord'); box(1.0, .3, 1.02, -1.87, B, 0, N, 0, 'fondBroyeur'); box(.03, .4, .8, -2.36, .8, 0, 'noir', 0, 'ouverture')
    for k, x in ((1, -2.1), (2, -1.62)):
        v = vide('Broyeur%d' % k, x, .84, 0); enfant(cyl(.17, .98, x, .84, -.49, N, 18, 0, 'rouleauB', 'z'), v)
        for j in range(5):
            for i in range(4): a = i * pi / 2 + j * .5; enfant(box(.1, .1, .1, x + .19 * math.cos(a), .79 + .19 * math.sin(a), -.38 + j * .19, 'acierC', 0, 'dent'), v)
    v = vide('Pierres', -1.86, 1.05, 0)
    for k, (x, z) in enumerate(((-2.0, -.3), (-1.8, .05), (-1.95, .32), (-1.72, -.2), (-2.15, .08))): enfant(roc(.12, x, 1.08, z, 'calcP', seed=k + 2, sub=1, nom='pierre'), v)
    box(.3, .3, .3, -1.6, B + .1, .76, 'coqueF', .02, 'moteurB')
    # B. élévateur à godets contre le sas, silo à pierre broyée
    ex, ez = -2.62, -.96; H = 4.75
    for s in (-1, 1): box(.06, H - B, .4, ex + s * .19, B, ez, 'coque', .01, 'gaineE')
    box(.34, H - B, .06, ex, B, ez - .17, N, 0, 'fondE'); box(.34, 1.45, .05, ex, B, ez + .175, 'coque', 0, 'avantE'); box(.5, .5, .5, ex, H - .1, ez, 'coqueF', .03, 'teteE'); box(.52, .07, .52, ex, H, ez, A, 0, 'bandeE')
    v = vide('Godets', ex, 0, ez)
    for k in range(9): y = 1.35 + k * .4; enfant(box(.26, .14, .18, ex, y, ez + .06, 'jaune', .01, 'godet'), v); enfant(box(.2, .06, .13, ex, y + .11, ez + .06, 'calcP', 0, 'charge'), v)
    sx, sz, r = -1.55, -1.45, .6
    cyl(r, 1.2, sx, 3.05, sz, 'coque', 32, .02, 'silo'); tour([(.02, .32), (r * .6, .24), (r, 0)], sx, 4.25, sz, 'coqueF', 32, 'domeSilo'); tour([(r, .42), (.2, 0)], sx, 2.63, sz, N, 32, 'coneSilo')
    for y in (3.05, 4.13): cyl(r + .02, .08, sx, y, sz, A, 32, 0, 'cercleSilo')
    for a in (45, 135, 225, 315): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); cyl(.05, 2.95, sx + c * r * .93, B, sz + s * r * .93, N, 10, 0, 'piedSilo')
    poutre((ex + .2, H + .1, ez - .05), (sx - .1, 4.45, sz + .1), .22, .2, N, 'goulotteE')
    # C. four tournant : boîte d'entrée et cheminée, tambour, galets, tête de chauffe
    y, R = 2.3, .44
    box(.5, .95, .8, -1.25, y - .5, sz, 'coqueF', .03, 'boiteEntree'); cyl(.2, .3, sx, 2.36, sz, N, 16, 0, 'colSilo'); box(.4, .5, .5, sx - .02, 1.86, sz, N, .02, 'sasPierre')
    cyl(.15, 1.7, -.95, B + 2.35, -2.12, 'coque', 18, .01, 'cheminee'); cyl(.17, .1, -.95, B + 4.0, -2.12, N, 18, 0, 'colCheminee'); cyl(.16, .35, -.95, B + 2.02, -2.12, N, 18, 0, 'piedCheminee'); box(.3, .3, .5, -1.1, y - .1, -1.95, N, .01, 'gaineFumee')
    t = vide('Tambour', 0, y, sz)
    P = [cyl(R, 1.95, -1.0, y, sz, 'coque', 28, 0, 'tambour', 'x')]
    for x in (-.65, .5): P.append(cyl(R + .06, .14, x - .07, y, sz, N, 28, .01, 'bandage', 'x'))
    P.append(cyl(R + .05, .1, -.1, y, sz, 'jaune', 28, 0, 'couronne', 'x'))
    for x in (-.4, .2): P += [box(.34, .06, .12, x, y + math.sin(a) * R - .03, sz + math.cos(a) * R, 'orange', 0, 'repereT') for a in (0, 2 * pi / 3, 4 * pi / 3)]
    for o in P: enfant(o, t)
    for x in (-.65, .5):
        box(.4, y - R - .26 - B, .9, x, B, sz, 'coqueF', .03, 'massif'); box(.44, .1, .94, x, y - R - .28, sz, N, .01, 'chapeauM')
        for s in (-1, 1): cyl(.1, .16, x - .08, y - .52, sz + s * .3, 'acierC', 14, 0, 'galet', 'x')
    box(.3, .3, .36, -.1, 1.45, sz + .5, 'coqueF', .02, 'moteurT'); box(.24, 1.45 - B, .24, -.1, B, sz + .5, N, .01, 'piedMoteurT')
    hx = 1.3; box(.66, 1.95, 1.1, hx, B + .85, sz, 'coque', .04, 'teteFour'); box(.7, .1, 1.14, hx, B + 2.78, sz, N, .01, 'coiffeF'); box(.68, .08, 1.12, hx, B + 2.55, sz, A, 0, 'bandeF'); box(.6, .9, .9, hx, B, sz, N, .02, 'piedTete')
    cyl(.24, .04, hx + .32, y, sz, N, 20, .01, 'cadreFeu', 'x'); cyl(.18, .05, hx + .325, y, sz, 'chaud', 20, 0, 'hublotFeu', 'x')
    poutre((hx - .05, 2.02, sz + .5), (1.0, 1.74, -.36), .4, .28, N, 'goulotteF')
    # D. malaxeur ouvert sur pieds, au-dessus des coffrages ; cuve d'eau
    mx = CIM_X[2]
    for z in (-.46, .46): box(.96, .46, .06, mx, 1.24, z, 'jaune', .01, 'cuveM')
    for x in (-.45, .45): box(.06, .46, .86, mx + x, 1.24, 0, 'jaune', .01, 'cuveM')
    box(.86, .3, .86, mx, 1.24, 0, 'betonM', 0, 'melange')
    for x in (-.4, .4):
        for z in (-.52, .52): box(.09, 1.1, .09, mx + x, B, z, N, 0, 'piedMal')
    for k, z in ((1, -.2), (2, .2)):
        v = vide('Malaxe%d' % k, mx, 1.56, z); enfant(cyl(.035, .84, mx - .42, 1.56, z, 'acierC', 10, 0, 'axeM', 'x'), v)
        for j in range(5): a = j * 1.26; enfant(box(.06, .34, .1, mx - .32 + j * .16, 1.39, z, 'acierC', 0, 'pale'), v)
    box(.3, .3, .7, mx - .62, 1.32, 0, 'coqueF', .02, 'moteurM')
    cx, cz = .25, 1.6; cyl(.42, 1.3, cx, B + .25, cz, 'coque', 26, .04, 'cuveEau'); cyl(.44, .08, cx, B + 1.2, cz, 'bleu', 26, 0, 'cercleEau')
    for a in (45, 135, 225, 315): cyl(.04, .3, cx + .33 * math.cos(math.radians(a)), B, cz + .33 * math.sin(math.radians(a)), N, 8, 0, 'piedEau')
    conduite([(cx + .42, B + .45, cz), (mx, B + .45, cz), (mx, 1.85, cz), (mx, 1.85, .3), (mx, 1.6, .3)], .05, 'bleu', 'tuyauEau')
    # E. coffrages : carter, table, démoulage
    yb = CIM_Y; box(.62, 1.05, .9, -.7, B, 0, 'coque', .03, 'carter'); box(.64, .07, .92, -.7, B + .85, 0, A, 0, 'bandeC')
    box(2.62, .46, .5, .9, B, 0, N, .02, 'batiC'); box(2.62, .06, .62, .9, .86, 0, 'noir', 0, 'bandeC')
    for z in (-.35, .35): box(2.62, .16, .06, .9, .8, z, A, .01, 'joueC')
    v = vide('Coffrages', 0, 0, 0)
    for x in CIM_X:
        for z in (-.23, .23): enfant(box(.52, .2, .04, x, yb, z, 'acierC', 0, 'coffrage'), v)
        for q in (-.24, .24): enfant(box(.04, .2, .42, x + q, yb, 0, 'acierC', 0, 'coffrage'), v)
    [enfant(box(.44, .17, .42, x, yb, 0, 'betonM', 0, 'dose'), vide(n, x, yb, 0)) for n, x in (('Dose', mx), ('Dose2', CIM_X[3]))]; enfant(box(.2, .14, .3, mx, 1.12, 0, 'betonM', 0, 'gachee'), vide('Gachee', mx, 1.24, 0))
    dx = 2.54; box(.78, 1.4, 1.5, dx, B, 0, 'coque', .04, 'demoulage'); box(.82, .14, 1.54, dx, B, 0, N, .01, 'plinthe'); box(.82, .08, 1.54, dx, B + 1.34, 0, N, .01, 'coiffe'); box(.8, .08, 1.52, dx, B + 1.18, 0, A, 0, 'bande')
    box(.03, .36, .7, 2.145, .84, 0, 'noir', 0, 'ouverture'); bouche(3.5, 0, '+x', False, .6, None)
    # F. devant : blocs finis sur palette, pupitre
    box(.9, .1, .7, 2.3, B, 1.75, 'bois', 0, 'palette')
    for i in range(2):
        for j in range(2):
            for k in range(2): box(.4, .2, .3, 2.08 + i * .43, B + .1 + k * .21, 1.59 + j * .33, 'betonP', .01, 'blocFini')
    box(.5, .8, .4, -1.5, B, 1.75, 'coqueF', .02, 'pupitre'); poutre((-1.5, B + .78, 1.7), (-1.5, B + 1.08, 1.58), .5, .05, N, 'ecran')


def n_cimenterie():
    """cimenterie détaillée (même principe et mêmes vides que l'ébauche), gardée légère : posée tôt et souvent"""
    PAL.update(calcP=('#d8d2c0', .85, 0), betonP=('#8f918d', .8, 0), betonM=('#62665f', .45, 0))
    B = socleC(6.86, 4.86); A, N = 'vert', 'graphite'; pi = math.pi; dalles(6.6, 4.6, B, 1.1, .02)
    def lot(objs, v, nom): o = fondre(objs, nom); o['sansAO'] = 1; enfant(o, v)
    def caisson(x, w, d, h, nom):
        box(w, h, d, x, B, 0, 'coque', .04, nom); box(w + .04, .14, d + .04, x, B, 0, N, .01, 'plinthe'); box(w + .02, .08, d + .02, x, B + h - .2, 0, A, 0, 'bande')
        for v in (-1, 1): box(w + .04, .09, .07, x, B + h - .05, v * (d / 2 - .015), N, 0, 'acrotere'); box(.07, .09, d - .1, x + v * (w / 2 - .015), B + h - .05, 0, N, 0, 'acrotere')
        for z in (-.62, .62):
            for y in (.3, h - .3): rivet(x + (w / 2 if x < 0 else -w / 2), B + y, z, 'x', .022)
    # ---- A. arrivée, broyeur ouvert à deux rouleaux dentés
    caisson(-2.62, .5, 1.5, 1.4, 'sas'); bouche(-3.5, 0, '-x', True, .63, None); Ys = B + 1.4
    grille_toit(-2.62, Ys, .3, .3, .6, 4, 'z'); box(.26, .14, .34, -2.62, Ys, -.38, 'coqueF', .02, 'coffretSas'); ouies(-2.62, B + .5, .76, 4, 'x', .34)
    box(.03, .42, .8, -2.362, .8, 0, 'noir', 0, 'ouverture'); box(.05, .06, .92, -2.35, 1.23, 0, A, 0, 'linteauO')
    for z in (-1, 1):
        box(1.1, 1.0, .1, -1.83, B, z * .56, 'coque', .02, 'paroiBroyeur'); box(1.12, .06, .14, -1.83, B + .98, z * .56, A, .01, 'rebord'); box(1.06, .12, .03, -1.83, B, z * .62, N, 0, 'plintheB')
        for x in (-2.1, -1.62): cyl(.15, .05, x, .84, z * .62 - (.0 if z > 0 else .05), N, 16, .01, 'palierB', 'z'); cyl(.06, .04, x, .84, z * .67 - (0 if z > 0 else .04), 'acierC', 6, 0, 'ecrouB', 'z')
        for x in (-2.3, -1.4):
            for y in (.25, .85): rivet(x, B + y, z * .611, 'z', .02)
    box(.1, 1.0, 1.02, -1.33, B, 0, 'coque', .02, 'paroiBroyeur'); box(.14, .06, 1.0, -1.33, B + .98, 0, A, .01, 'rebord'); box(1.0, .3, 1.02, -1.87, B, 0, N, 0, 'fondBroyeur'); box(.02, .5, .6, -1.272, B + .25, 0, 'coqueF', .006, 'trappeB'); box(.03, .04, .16, -1.258, B + .62, 0, N, 0, 'poigneeB')
    for k, x in ((1, -2.1), (2, -1.62)):
        L = [cyl(.17, .98, x, .84, -.49, N, 16, 0, 'rouleauB', 'z')]
        for j in range(5):
            for i in range(4): a = i * pi / 2 + j * .5; L.append(box(.1, .1, .1, x + .19 * math.cos(a), .79 + .19 * math.sin(a), -.38 + j * .19, 'acierC', 0, 'dent'))
        lot(L, vide('Broyeur%d' % k, x, .84, 0), 'broyeurC')
    lot([roc(.12, x, 1.08, z, 'calcP', seed=k + 2, sub=1, nom='pierre') for k, (x, z) in enumerate(((-2.0, -.3), (-1.8, .05), (-1.95, .32), (-1.72, -.2), (-2.15, .08), (-1.65, .28)))], vide('Pierres', -1.86, 1.05, 0), 'pierresC')
    cyl(.14, .36, -1.62, .84, .72, 'coqueF', 16, .01, 'moteurB', 'z'); cyl(.145, .05, -1.62, .84, 1.06, N, 16, 0, 'capotMB', 'z'); box(.24, .5, .3, -1.62, B, .92, N, .01, 'berceauMB')
    # ---- B. élévateur à godets, silo sur pieds
    ex, ez, H = -2.62, -.96, 4.75
    for s in (-1, 1): box(.06, H - B, .4, ex + s * .19, B, ez, 'coque', .01, 'gaineE')
    box(.34, H - B, .06, ex, B, ez - .17, N, 0, 'fondE'); box(.34, 1.45, .05, ex, B, ez + .175, 'coque', 0, 'avantE'); box(.5, .16, .46, ex, B, ez - .01, N, .01, 'piedE')
    for y in (1.72, 2.72, 3.72): box(.48, .06, .06, ex, y, ez - .19, A, 0, 'ceinture'); [box(.05, .06, .42, ex + s * .225, y, ez, A, 0, 'ceinture') for s in (-1, 1)]
    box(.5, .5, .5, ex, H - .1, ez, 'coqueF', .03, 'teteE'); box(.52, .07, .52, ex, H, ez, A, 0, 'bandeE'); box(.54, .05, .54, ex, H + .39, ez, N, .01, 'toitE'); cyl(.12, .26, ex - .02, H + .16, ez - .5, 'coqueF', 14, .01, 'moteurE', 'z'); cyl(.125, .04, ex - .02, H + .16, ez - .52, N, 14, 0, 'capotME', 'z')
    L = [box(.05, 3.3, .02, ex, 1.35, ez - .1, N, 0, 'sangle')]
    for k in range(9): y = 1.35 + k * .4; L += [box(.26, .14, .18, ex, y, ez + .06, 'jaune', 0, 'godet'), box(.2, .05, .13, ex, y + .115, ez + .06, 'calcP', 0, 'charge')]
    lot(L, vide('Godets', ex, 0, ez), 'godetsC')
    sx, sz, r = -1.55, -1.45, .6; ang = [math.radians(a) for a in (45, 135, 225, 315)]
    cyl(r, 1.2, sx, 3.05, sz, 'coque', 28, .02, 'silo'); tour([(r, 0), (r * .6, .24), (.02, .32)][::-1], sx, 4.25, sz, 'coqueF', 28, 'domeSilo'); tour([(r, .42), (.2, 0)], sx, 2.63, sz, N, 28, 'coneSilo')
    for y in (3.05, 3.6, 4.13): cyl(r + .02, .07, sx, y, sz, A, 28, 0, 'cercleSilo')
    for k in range(12): a = k * pi / 6; rivet(sx + (r + .01) * math.cos(a), 3.4, sz + (r + .01) * math.sin(a), 'y', .018)
    P4 = [(sx + math.cos(a) * r * .93, sz + math.sin(a) * r * .93) for a in ang]
    for x, z in P4: cyl(.05, 2.95, x, B, z, N, 8, 0, 'piedSilo'); box(.2, .04, .2, x, B, z, N, 0, 'platineS')
    for i in (1, 2): (xa, za), (xb, zb) = P4[i], P4[(i + 1) % 4]; poutre((xa, .5, za), (xb, 1.7, zb), .035, .035, N, 'croix'); poutre((xa, 1.7, za), (xb, .5, zb), .035, .035, N, 'croix')
    poutre((ex + .2, H + .1, ez - .05), (sx - .1, 4.45, sz + .1), .22, .2, N, 'goulotteE'); cyl(.16, .1, sx - .1, 4.44, sz + .1, N, 14, .01, 'bouchonSilo')
    garde_corps([(sx + .5 * math.cos(a), sz + .5 * math.sin(a)) for a in [math.radians(q) for q in range(-60, 121, 45)]], 4.36, .3, 'jaune', .014)
    echelle(sx + .02, sz - r - .06, B + .02, 4.6, '-z', False, N); [box(.03, .03, .1, sx + v, y, sz - r - .02, N, 0, 'patteEch') for v in (-.16, .2) for y in (3.09, 4.16)]
    # indicateur de niveau
    box(.1, .9, .05, sx, 3.17, sz + r + .01, N, 0, 'niveauS'); box(.05, .55, .05, sx, 3.21, sz + r + .02, 'cyan', 0, 'niveauV')
    # ---- C. four tournant
    y, R = 2.3, .44
    box(.5, .95, .8, -1.25, y - .5, sz, 'coqueF', .03, 'boiteEntree'); box(.54, .06, .82, -1.25, y + .27, sz, A, 0, 'bandeBE'); cyl(.2, .3, sx, 2.36, sz, N, 16, 0, 'colSilo'); box(.4, .5, .5, sx - .02, 1.86, sz, N, .02, 'sasPierre'); cyl(R + .04, .05, -1.02, y, sz, N, 28, 0, 'jointFour', 'x')
    box(.4, 1.6, .5, -1.27, B, sz, N, .01, 'piedBE')
    cyl(.15, 1.7, -.95, B + 2.35, -2.12, 'coque', 16, .01, 'cheminee'); cyl(.17, .1, -.95, B + 4.0, -2.12, N, 16, 0, 'colCheminee'); cyl(.16, .35, -.95, B + 2.02, -2.12, N, 16, 0, 'piedCheminee'); box(.36, .32, .5, -1.1, y - .1, -1.95, N, .01, 'gaineFumee')
    for yy in (2.95, 3.6): cyl(.16, .06, -.95, yy, -2.12, A, 16, 0, 'cercleCh')
    cyl(.09, .012, -.95, B + 4.095, -2.12, 'noir', 12, 0, 'trouCh'); vide('Fumee', -.95, B + 4.2, -2.12)
    L = [cyl(R, 1.95, -1.0, y, sz, 'coque', 24, 0, 'tambour', 'x')] + [cyl(R + .06, .14, x - .07, y, sz, N, 28, .01, 'bandage', 'x') for x in (-.65, .5)] + [cyl(R + .04, .1, -.1, y, sz, 'jaune', 24, 0, 'couronne', 'x')]
    for k in range(16): a = k * pi / 8; L.append(box(.09, .06, .07, -.05, y + math.sin(a) * (R + .055) - .03, sz + math.cos(a) * (R + .055), 'jaune', 0, 'dentC'))
    for x in (-.36, .22, .78): L += [cyl(R + .012, .035, x - .017, y, sz, 'orange', 24, 0, 'virole', 'x')]
    for x in (-.36, .22): L += [box(.2, .06, .12, x + .02, y + math.sin(a) * (R + .005) - .03, sz + math.cos(a) * (R + .005), 'orange', 0, 'repereT') for a in (0, 2 * pi / 3, 4 * pi / 3)]
    lot(L, vide('Tambour', 0, y, sz), 'tambourC')
    for x in (-.65, .5):
        box(.4, y - R - .26 - B, .9, x, B, sz, 'coqueF', .03, 'massif'); box(.44, .1, .94, x, y - R - .28, sz, N, .01, 'chapeauM'); box(.44, .12, .94, x, B, sz, N, .01, 'semelleM')
        for s in (-1, 1): cyl(.1, .16, x - .08, y - .52, sz + s * .3, 'acierC', 14, 0, 'galet', 'x'); [box(.04, .22, .12, x + v, y - .64, sz + s * .3, N, 0, 'palierG') for v in (-.13, .13)]
        for v in (-.3, .3): rivet(x + .2, .9, sz + v, 'x', .02)
    box(.24, 1.25 - B, .24, -.05, B, sz + .52, N, .01, 'piedMoteurT'); box(.34, .05, .4, -.05, 1.25, sz + .52, N, .005, 'platineMT'); cyl(.13, .3, .02, 1.45, sz + .52, 'coqueF', 14, .01, 'moteurT', 'x'); cyl(.13, .1, -.1, 1.7, sz + .36, 'acierC', 12, 0, 'pignon', 'x'); box(.16, .5, .16, -.17, 1.3, sz + .46, 'coqueF', .01, 'reducteur')
    hx = 1.3; Yh = B + 2.8
    box(.66, 1.95, 1.1, hx, B + .85, sz, 'coque', .04, 'teteFour'); box(.68, .08, 1.12, hx, B + 2.55, sz, A, 0, 'bandeF'); box(.6, .9, .9, hx, B, sz, N, .02, 'piedTete'); cyl(R + .05, .05, hx - .37, y, sz, N, 28, 0, 'jointFour', 'x')
    for v in (-1, 1): box(.7, .09, .07, hx, Yh - .05, sz + v * .535, N, 0, 'acrotere'); box(.07, .09, 1.0, hx + v * .315, Yh - .05, sz, N, 0, 'acrotere')
    grille_toit(hx, Yh, sz - .24, .42, .42, 4); box(.3, .18, .3, hx, Yh, sz + .26, 'coqueF', .02, 'coffretF')
    cyl(.24, .04, hx + .32, y, sz, N, 18, .01, 'cadreFeu', 'x'); cyl(.18, .05, hx + .325, y, sz, 'chaud', 18, 0, 'hublotFeu', 'x')
    for a in range(8): rivet(hx + .362, y + .21 * math.sin(a * pi / 4), sz + .21 * math.cos(a * pi / 4), 'x', .016)
    box(.02, .5, .5, hx + .332, B + .98, sz, 'coqueF', .006, 'porteCendres'); box(.04, .05, .2, hx + .35, B + 1.24, sz, N, 0, 'poigneeF'); ouies(hx, B + 1.15, sz - .56, 4, 'x', .4)
    # brûleur : souffleur relié à la tête
    bx, bz = 2.25, -1.45; box(.5, .06, .6, bx, B, bz, N, .01, 'socleS'); cyl(.25, .22, bx, B + .33, bz - .11, 'coqueF', 20, .02, 'volute', 'z'); cyl(.12, .2, bx, B + .33, bz - .31, N, 14, .01, 'moteurS', 'z'); box(.3, .14, .2, bx, B + .05, bz, N, 0, 'piedS'); cyl(.1, .02, bx, B + .33, bz + .115, N, 14, 0, 'aspiration', 'z')
    conduite([(bx - .2, B + .45, bz), (bx - .3, B + .45, bz), (bx - .3, B + .78, bz), (hx + .3, B + .78, bz)], .06, 'orange', 'airFour')
    poutre((hx - .05, 2.02, sz + .5), (1.0, 1.74, -.36), .4, .28, N, 'goulotteF'); poutre((hx - .05 - .02, 2.165, sz + .52), (1.03, 1.9, -.34), .3, .02, 'coqueF', 'trappeG')
    # ---- D. malaxeur ouvert, cuve d'eau
    mx = CIM_X[2]
    for z in (-.46, .46): box(.96, .46, .06, mx, 1.24, z, 'jaune', .01, 'cuveM'); box(1.0, .05, .1, mx, 1.68, z, N, 0, 'rebordM')
    for x in (-.45, .45): box(.06, .46, .86, mx + x, 1.24, 0, 'jaune', .01, 'cuveM'); box(.1, .05, .82, mx + x, 1.68, 0, N, 0, 'rebordM')
    box(.86, .3, .86, mx, 1.24, 0, 'betonM', 0, 'melange'); box(.5, .08, .5, mx, 1.17, 0, N, 0, 'tremieM')
    for x in (-.4, .4):
        for z in (-.52, .52): box(.09, 1.3, .06, mx + x, B, z, N, 0, 'piedMal'); box(.18, .04, .16, mx + x, B, z, N, 0, 'platinePM')
    for z in (-.2, .2): cyl(.08, .05, mx + .48, 1.56, z, N, 12, 0, 'palierM', 'x')
    for k, z in ((1, -.2), (2, .2)):
        L = [cyl(.035, .84, mx - .42, 1.56, z, 'acierC', 8, 0, 'axeM', 'x')]
        for j in range(5): a = j * 2 * pi / 5; q = box(.07, .34, .09, mx - .32 + j * .16, 1.39, z, 'acierC', 0, 'pale'); L.append(q)
        lot(L, vide('Malaxe%d' % k, mx, 1.56, z), 'malaxeC')
    box(.24, .34, .7, mx - .6, 1.32, 0, 'coqueF', .02, 'moteurM'); ouies(mx - .725, 1.49, 0, 2, 'z', .4)
    cx, cz = .25, 1.6; cyl(.42, 1.25, cx, B + .25, cz, 'coque', 24, .03, 'cuveEau'); tour([(.02, .12), (.3, .08), (.41, 0)], cx, B + 1.49, cz, 'coqueF', 24, 'domeEau'); cyl(.1, .05, cx, B + 1.59, cz, N, 12, .005, 'bouchonEau')
    for yy in (.5, 1.2): cyl(.43, .07, cx, B + yy, cz, 'bleu', 24, 0, 'cercleEau')
    for a in ang: cyl(.04, .3, cx + .33 * math.cos(a), B, cz + .33 * math.sin(a), N, 8, 0, 'piedEau')
    box(.05, .5, .02, cx + .1, B + .63, cz + .417, N, 0, 'jaugeEau'); box(.03, .34, .02, cx + .1, B + .65, cz + .424, 'cyan', 0, 'jaugeV')
    conduite([(cx + .42, B + .36, cz), (mx, B + .36, cz), (mx, 1.87, cz), (mx, 1.87, .3), (mx, 1.62, .3)], .045, 'bleu', 'tuyauEau'); cyl(.11, .24, mx - .24, B + .36, cz, N, 14, .01, 'pompeEau', 'x'); box(.2, .26, .16, mx - .12, B, cz, N, .005, 'piedPompe'); box(.06, .7, .06, mx, B, cz + .07, N, 0, 'poteauTuyau')
    # ---- E. coffrages et démoulage
    yb = CIM_Y; box(.62, 1.05, .9, -.7, B, 0, 'coque', .03, 'carter'); box(.64, .07, .92, -.7, B + .85, 0, A, 0, 'bandeC'); box(.66, .1, .94, -.7, B, 0, N, .005, 'plintheC'); box(.4, .03, .5, -.7, B + 1.05, 0, 'coqueF', .008, 'capotC'); box(.16, .04, .03, -.7, B + 1.08, .16, N, 0, 'poigneeC'); ouies(-.7, B + .45, .455, 4, 'x', .36); box(.02, .15, .6, -.385, .905, 0, 'noir', 0, 'sortieC')
    box(2.62, .46, .5, .9, B, 0, N, .02, 'batiC'); box(2.62, .06, .62, .9, .86, 0, 'noir', 0, 'bandeC')
    for z in (-1, 1):
        box(2.62, .16, .06, .9, .8, z * .35, A, .01, 'joueC'); box(2.5, .03, .05, .9, .905, z * .26, 'acierC', 0, 'railC')
        for x in (.1, .9, 1.7): box(.6, .28, .02, x, B + .12, z * .255, 'coqueF', .005, 'panneauC')
        for k in range(9): rivet(.0 + k * .24, .88, z * .382, 'z', .014)
    L = []
    for x in CIM_X:
        for z in (-.23, .23): L.append(box(.52, .2, .04, x, yb, z, 'acierC', 0, 'coffrage')); L.append(box(.04, .22, .05, x, yb - .004, z * 1.12, N, 0, 'raidisseur'))
        for q in (-.24, .24): L.append(box(.04, .195, .42, x + q, yb, 0, 'acierC', 0, 'coffrage'))
        L.append(box(.44, .02, .42, x, yb, 0, N, 0, 'fondCf'))
    lot(L, vide('Coffrages', 0, 0, 0), 'coffragesC')
    for n, x in (('Dose', mx), ('Dose2', CIM_X[3])): lot([box(.435, .15, .415, x, yb + .021, 0, 'betonM', 0, 'dose')], vide(n, x, yb, 0), 'doseC')
    lot([box(.2, .14, .3, mx, 1.1, 0, 'betonM', 0, 'gachee')], vide('Gachee', mx, 1.24, 0), 'gacheeC')
    dx = 2.54; Yd = B + 1.4; caisson(dx, .78, 1.5, 1.4, 'demoulage'); bouche(3.5, 0, '+x', False, .6, None)
    box(.03, .36, .7, 2.145, .84, 0, 'noir', 0, 'ouverture'); box(.08, .06, .84, 2.12, 1.2, 0, A, 0, 'linteauO'); [box(.06, .38, .07, 2.13, .83, v, N, 0, 'montantO') for v in (-.385, .385)]; voyant(2.12, 1.33, .3)
    grille_toit(2.42, Yd, -.36, .4, .46, 4, 'z'); cyl(.13, .22, 2.5, Yd, .32, 'coqueF', 16, .015, 'verinD'); cyl(.14, .04, 2.5, Yd + .21, .32, N, 16, .005, 'capotVD'); box(.34, .05, .34, 2.5, Yd, .32, N, .005, 'platineVD'); cyl(.045, .28, 2.8, Yd, -.55, N, 8, 0, 'matBalise')
    for k, mm in enumerate(('lumVerte', 'jaune')): cyl(.06, .07, 2.8, Yd + .28 + k * .08, -.55, mm, 10, 0, 'feuBalise')
    box(.4, .36, .02, 2.54, B + .66, .757, N, .006, 'cadreHublot'); box(.32, .28, .02, 2.54, B + .7, .766, 'cyan', 0, 'hublotD')
    # ---- F. devant : blocs finis, pupitre, câbles
    for z in (-.28, 0, .28): box(.9, .03, .16, 2.3, B + .08, 1.75 + z, 'bois', 0, 'lattePal')
    for x in (-.36, 0, .36): box(.1, .08, .7, 2.3 + x, B, 1.75, 'bois', 0, 'dePal')
    for i in range(2):
        for j in range(2):
            for k in range(2 if i + j else 1): box(.4, .2, .3, 2.08 + i * .43, B + .11 + k * .205, 1.59 + j * .33, 'betonP', .012, 'blocFini')
    px, pz = -1.5, 1.85
    box(.46, .62, .3, px, B, pz, N, .02, 'pupitreF'); enveloppe([(px + ax * .27, B + yy, pz + z) for ax in (-1, 1) for yy, z in ((.62, -.17), (.62, .2), (.86, -.17), (.7, .2))], 'coque', 'tetePupitre')
    poutre((px - .04, B + .826, pz - .08), (px - .04, B + .741, pz + .12), .3, .015, 'cyan', 'ecranPupitre'); sphere(.03, px + .19, B + .78, pz + .06, 'rouge', 8, 5, 'arretUrgence')
    conduite([(px, B + .06, pz - .15), (px, B + .06, 1.07)], .035, N, 'cablePupitre')
    hachures((1.75, 2.2), (2.85, 2.2), .12, B + .006)


# ---- port et navire (24/12) : origine du terminal au milieu de l'emprise 14 x 10 (terre z = -5, bord du quai z = +5) ;
# origine du navire à la ligne de flottaison, poupe à z = -10 ; à quai, il est en (0, -.9, 15.9) dans le repère du terminal
PORT_CT = ('#3f7fbf', .55, .15)
def _conteneur(x, y, z, ouvert=False, nom='ct'):
    """conteneur 1,1 x 1,1 x 2,4 posé sur y ; ouvert : portes absentes côté terre"""
    if ouvert:
        L = [box(1.1, .06, 2.4, x, y, z, 'ctB', 0, nom), box(1.1, .06, 2.4, x, y + 1.04, z, 'ctB', 0, nom), box(.98, .98, .05, x, y + .06, z + 1.175, 'ctB', 0, nom)]
        L += [box(.06, .98, 2.4, x + s * .52, y + .06, z, 'ctB', 0, nom) for s in (-1, 1)]
    else: L = [box(1.1, 1.1, 2.4, x, y, z, 'ctB', 0, nom)]
    for q in (-1.18, 1.18): L += [box(.1, 1.14, .1, x + s * .52, y - .01, z + q, 'graphite', 0, nom) for s in (-1, 1)]
    for s in (-1, 1): L += [box(.03, .86, .08, x + s * .56, y + .12, z + q, 'ctB', 0, nom) for q in (-.8, -.4, 0, .4, .8)]
    return L

def n_port_bloc():
    """terminal du port, ébauche : trappes, tapis collecteur, empoteuse, chemin de rouleaux, portique de quai sur rails"""
    PAL.update(ctB=PORT_CT, betonQ=('#a7a59d', .9, 0)); A, N = 'bleu', 'graphite'
    box(13.86, .2, 9.86, 0, 0, 0, N, .06, 'socleC', seg=2); box(13.56, .02, 9.56, 0, .2, 0, 'coqueF', .01, 'plateauC'); B = .22
    def lot(objs, v, nom): o = fondre(objs, nom); o['sansAO'] = 1; enfant(o, v)
    # A. réception : quatre trappes côté terre, sorties sur le tapis collecteur
    box(11.6, 1.75, 1.3, 0, B, -3.7, 'coque', .05, 'reception'); box(11.64, .1, 1.34, 0, B + 1.45, -3.7, A, 0, 'bandeR'); box(11.8, .1, 1.5, 0, B + 1.75, -3.7, N, .02, 'toitR')
    for x in (-4.5, -1.5, 1.5, 4.5): bouche(x, -5, '-z', True, .65, None)
    for x in (-4.5, -1.5, 1.5, 4.5): box(.8, .5, .04, x, .62, -3.04, 'noir', 0, 'sortieR'); box(.94, .08, .2, x, 1.14, -3.0, A, 0, 'linteauR')
    for s in (-1, 1):
        box(4.8, .3, .56, s * 3.2, B, -2.62, N, .01, 'batiTapis'); box(4.8, .05, .5, s * 3.2, B + .3, -2.62, 'noir', 0, 'tapisC'); [box(4.8, .12, .05, s * 3.2, B + .28, -2.62 + q * .29, A, 0, 'joueT') for q in (-1, 1)]
        lot([box(.36, .28, .34, s * (1.1 + k * .75), B + .355, -2.62, ('bois', 'orange')[k % 2], .01, 'lot') for k in range(6)], vide('LotsG' if s < 0 else 'LotsD', 0, 0, 0), 'lotsP')
    # B. empoteuse : elle pousse les lots dans le conteneur ouvert
    box(1.7, 1.9, .9, 0, B, -2.55, 'jaune', .05, 'empoteuse'); box(1.74, .12, .94, 0, B + 1.9, -2.55, N, .01, 'toitE'); box(.96, .9, .06, 0, .62, -2.09, 'noir', 0, 'gueuleE')
    lot([box(.8, .7, .1, 0, .72, -2.0, 'acierC', 0, 'plateau'), box(.12, .12, .9, 0, 1.0, -2.55, 'acierC', 0, 'tige'), box(.6, .5, .4, 0, .74, -1.82, 'bois', 0, 'lot')], vide('PoussoirQ', 0, 0, -2.05), 'poussoirP')
    # C. conteneurs vides : abri à gauche, rangée qui avance de 1,6 ; plein : chemin de rouleaux jusque sous la grue
    T = .5
    box(2.5, .1, 2.9, -5.45, B + 1.75, -.4, N, .02, 'toitAbri'); box(.1, 1.75, 2.8, -6.65, B, -.4, 'coque', .02, 'murAbri'); [box(2.4, 1.75, .1, -5.45, B, -.4 + q * 1.36, 'coque', .02, 'murAbri') for q in (-1, 1)]; box(.08, .14, 2.9, -4.2, B + 1.62, -.4, A, 0, 'bandeAbri')
    for q in (-.8, .8): box(5.0, T - B - .02, .16, -3.1, B, -.4 + q, N, 0, 'longeronV')
    for s in (-1, 1): box(.14, T - B - .02, 5.75, s * .42, B, 1.27, N, 0, 'longeronP')
    for k in range(14): cyl(.05, .74, -.37, T - .06, -1.4 + k * .42, 'acierC', 8, 0, 'rouleau', 'x')
    L = []
    for k in (1, 2, 3): L += _conteneur(-1.6 * k, T, -.4, True)
    lot(L, vide('VidesQ', 0, 0, 0), 'videsP')
    c = vide('CaisseQ', 0, T, -.4); lot(_conteneur(0, T, -.4, True), c, 'caisseP')
    p = vide('PortesQ', 0, T, -1.6); lot([box(.98, .98, .05, 0, T + .06, -1.58, 'ctB', 0, 'porteCt'), box(.04, .9, .03, 0, T + .1, -1.62, 'acierC', 0, 'barreCt')], p, 'portesP'); enfant(p, c)
    # D. à droite : deux conteneurs en attente, pupitre ; bord du quai : bollards, défenses
    for x, y in ((4.4, B), (5.9, B), (5.15, B + 1.12)): _conteneur(x, y, -.6)
    box(.46, .7, .3, 2.2, B, -.9, N, .02, 'pupitreF'); box(.5, .16, .36, 2.2, B + .7, -.9, 'coque', .02, 'tetePupitre')
    for x in (-6.2, -3.6, 3.6, 6.2): cyl(.13, .3, x, B, 4.72, N, 12, .01, 'bollard'); cyl(.19, .08, x, B + .3, 4.72, 'jaune', 12, .01, 'bollard')
    for z in (1.25, 4.35): box(12.6, .05, .12, 0, B, z, 'acierC', 0, 'railP')
    # E. portique : il roule en x, le chariot roule sous la flèche
    H = 7.2; pq = vide('PontQ', 0, 0, 2.8); L = []; J = 'jaune'
    for s in (-1, 1):
        for z in (1.25, 4.35): L += [box(.36, H - 1.13, .36, s * 3.2, .7, z, J, 0, 'jambe'), box(.9, .4, .34, s * 3.2, .32, z, N, 0, 'bogie')] + [cyl(.13, .2, s * 3.2 + q, B + .16, z - .1, 'acierC', 10, 0, 'roue', 'z') for q in (-.28, .28)]
        L += [box(.3, .4, 2.8, s * 3.2, 2.1, 2.8, J, 0, 'traverse'), poutre((s * 3.2, 2.4, 1.3), (s * 3.2, 6.9, 4.3), .16, .16, J, 'contrefiche')]
    for z in (1.25, 4.35): L.append(box(6.8, .45, .4, 0, H - .45, z, J, 0, 'sommier'))
    for s in (-1, 1):
        L += [box(.22, .42, 15.3, s * .75, 6.3, 6.45, J, 0, 'fleche'), poutre((s * .75, H, 4.35), (s * .3, 9.9, 4.0), .2, .2, J, 'mat'), poutre((s * .75, H, 1.25), (s * .3, 9.9, 4.0), .14, .14, J, 'mat')]
        for z in (8.8, 13.6): L.append(poutre((s * .3, 9.85, 4.0), (s * .75, 6.7, z), .07, .07, N, 'hauban'))
        L.append(poutre((s * .3, 9.85, 4.0), (s * .75, 6.7, -.9), .07, .07, N, 'hauban'))
    for z in (-1.1, 6.6, 9.2, 11.8, 14.0): L.append(box(1.5, .2, .2, 0, 6.45, z, J, 0, 'entretoise'))
    L += [box(.9, .2, .3, 0, 9.8, 4.0, J, 0, 'teteMat'), box(2.0, 1.2, 1.9, 0, 6.74, 0, 'coque', 0, 'treuils'), box(2.1, .1, 2.0, 0, 7.94, 0, N, 0, 'toitTreuils')]
    lot(L, pq, 'portiqueP')
    ch = vide('TrolleyQ', 0, 6.2, 2.9); lot([box(1.24, .22, 1.5, 0, 6.1, 2.9, N, 0, 'trolley'), box(.7, .75, .7, .97, 5.3, 3.3, 'coque', 0, 'cabineG'), box(.8, .1, .5, .8, 6.03, 3.3, N, 0, 'attacheCab'), box(.72, .35, .72, .97, 5.45, 3.3, 'cyan', 0, 'vitreG')], ch, 'trolleyP')
    sp = vide('SpreaderQ', 0, 1.6, 2.9); lot([box(.3, .14, 2.3, 0, 1.62, 2.9, 'orange', 0, 'palonnier')] + [box(1.1, .12, .16, 0, 1.62, 2.9 + q, 'orange', 0, 'palonnier') for q in (-1.1, 1.1)], sp, 'spreaderP')
    ca = vide('CablesQ', 0, 6.1, 2.9); lot([box(.035, 4.36, .035, sx * .13, 1.74, 2.9 + sz * .6, N, 0, 'cableQ') for sx in (-1, 1) for sz in (-1, 1)], ca, 'cablesP')
    for q in (sp, ca): enfant(q, ch)
    enfant(ch, pq)

def n_navire_bloc():
    """navire ravitailleur, ébauche : pont dégagé à l'arrière (dix-huit conteneurs), château à l'avant"""
    PAL.update(ctB=PORT_CT, marine=('#27425f', .5, .15), sousmarin=('#a63d2f', .6, 0), pontN=('#5f7a6c', .85, 0)); N = 'graphite'
    def niv(y, b, zb, zp=-10.0, z0=None):
        """contour de la coque au niveau y : demi-largeur b, étrave en zb"""
        z1 = 2.5; P = [(-b, zp if z0 is None else z0), (b, zp if z0 is None else z0)] + [(s * b * math.cos(t * math.pi / 2) ** .8, max(z1, z0 or z1) + (zb - max(z1, z0 or z1)) * math.sin(t * math.pi / 2)) for t in (0, .2, .4, .6, .8, .93) for s in (-1, 1)] + [(0, zb)]
        return [(x, y, z) for x, z in P]
    enveloppe(niv(-1.3, 2.5, 7.6, -9.4) + niv(.12, 3.0, 8.6), 'sousmarin', 'carene'); enveloppe(niv(.12, 3.0, 8.6) + niv(1.75, 3.15, 9.7), 'marine', 'coqueN')
    enveloppe(niv(1.75, 3.17, 9.72) + niv(1.9, 3.17, 9.8), 'coque', 'liston'); enveloppe(niv(1.9, 3.15, 9.8, z0=3.6) + niv(2.9, 3.2, 10.3, z0=3.6), 'marine', 'gaillard'); enveloppe(niv(2.9, 3.05, 10.1, z0=3.62) + niv(2.94, 3.05, 10.1, z0=3.62), 'pontN', 'pontGaillard')
    box(5.7, .06, 8.1, 0, 1.9, -5.85, 'pontN', 0, 'pontAr')
    for s in (-1, 1): box(.14, .75, 13.35, s * 3.06, 1.9, -3.1, 'marine', 0, 'pavois'); box(.2, .07, 13.35, s * 3.06, 2.65, -3.1, 'coque', 0, 'lisseP')
    # dix-huit emplacements : trois en largeur, trois rangs, deux couches ; Fret01 à Fret18, du château vers la poupe
    for i in range(18):
        x, z, y = (i % 3 - 1) * 1.95, -3.3 - 2.55 * (i % 9 // 3), 1.965 + 1.12 * (i // 9); lot = fondre(_conteneur(x, y, z), 'fretP'); lot['sansAO'] = 1; enfant(lot, vide('Fret%02d' % (i + 1), x, y, z))
    for q in (-2, -1, 0, 1): [box(.12, 1.2, .12, .975 + 1.95 * q, 1.95, z, 'jaune', 0, 'guideCt') for z in (-2.02, -4.575, -7.125)]
    # château : quatre niveaux, passerelle vitrée, cheminées, radar, canots
    box(5.6, 1.4, 4.6, 0, 1.9, 1.0, 'coque', .06, 'chateau'); box(5.0, 1.1, 4.0, 0, 3.3, 1.2, 'coque', .06, 'chateau'); box(4.4, 1.0, 3.3, 0, 4.4, 1.35, 'coque', .06, 'chateau')
    enveloppe([(sx * 2.7, 5.4, z) for sx in (-1, 1) for z in (.2, 2.7)] + [(sx * 2.8, 6.3, z) for sx in (-1, 1) for z in (.1, 3.0)], 'coque', 'passerelle'); box(5.72, .12, 3.1, 0, 6.3, 1.55, N, .02, 'toitPass')
    enveloppe([(sx * 2.76, 5.62, z) for sx in (-1, 1) for z in (.16, 2.8)] + [(sx * 2.83, 6.12, z) for sx in (-1, 1) for z in (.1, 2.98)], 'cyan', 'vitresPass')
    for y in (3.95, 5.0): [cyl(.13, .04, x, y, 3.2 if y < 4.5 else 3.0, N, 12, 0, 'hublotN', 'z') for x in (-1.6, -.55, .55, 1.6)]
    for s in (-1, 1):
        box(.6, 2.6, .8, s * 1.9, 3.3, -.95, 'marine', .04, 'cheminee'); box(.64, .3, .84, s * 1.9, 5.3, -.95, 'orange', 0, 'bandeCh'); cyl(.16, .34, s * 1.9, 5.86, -.95, N, 12, 0, 'potCh')
        enveloppe([(s * 2.86 + a, 3.55, 1.4 + b) for a in (-.15, .15) for b in (-.8, .8)] + [(s * 2.86 + a, 3.9, 1.4 + b) for a in (-.3, .3) for b in (-1.05, 1.05)] + [(s * 2.86, 4.15, 1.4 + b) for b in (-.6, .6)], 'orange', 'canot')
        for z in (.75, 2.05): box(.1, .32, .1, s * 2.7, 3.3, z, N, 0, 'bossoir')
    vide('Fumee', 1.9, 6.3, -.95)
    cyl(.1, 1.7, 0, 6.42, 1.2, 'coque', 10, 0, 'matN'); box(1.6, .06, .08, 0, 7.4, 1.2, N, 0, 'vergue'); r = vide('RadarN', 0, 8.15, 1.2); lot = fondre([box(1.5, .14, .12, 0, 8.14, 1.2, 'coque', 0, 'radar')], 'radarP'); lot['sansAO'] = 1; enfant(lot, r)
    # plage avant : guindeau, mât, ancres
    cyl(.24, 1.3, -.65, 3.25, 5.6, N, 14, 0, 'guindeau', 'x'); box(1.7, .3, .7, 0, 2.94, 5.6, 'jaune', .02, 'baseGuind'); cyl(.08, 2.4, 0, 2.94, 7.4, 'coque', 8, 0, 'matAv'); garde_corps([(-2.95, 3.9), (-2.75, 5.6), (-1.9, 7.8), (-.9, 9.2), (0, 9.8), (.9, 9.2), (1.9, 7.8), (2.75, 5.6), (2.95, 3.9)], 2.94, .5, 'coque', .02)
    # amarres (cachées quand il part) : de la poupe aux bollards du quai
    am = vide('AmarresN', 0, 0, -10); lot = fondre([poutre((s * 2.7, 2.0, -9.8), (s * x, 1.36, -11.18), .05, .05, 'bois', 'amarre') for s in (-1, 1) for x in (3.6,)], 'amarresP'); lot['sansAO'] = 1; enfant(lot, am)
    for s in (-1, 1): cyl(.12, .3, s * 2.7, 1.9, -9.8, 'jaune', 10, 0, 'bitte')


def _ct(x, y, z, ouvert=False):
    """conteneur détaillé (même gabarit que l'ébauche) : tôle nervurée, coins de levage, longerons ; ouvert : sans portes côté terre"""
    N = 'graphite'; L = []
    if ouvert:
        L = [box(1.04, .05, 2.34, x, y + .03, z, 'ctB', 0, 'ct'), box(1.04, .04, 2.34, x, y + 1.04, z, 'ctB', 0, 'ct'), box(.98, .96, .04, x, y + .07, z + 1.15, 'ctB', 0, 'ct')]
        L += [box(.04, .96, 2.3, x + s * .5, y + .07, z, 'ctB', 0, 'ct') for s in (-1, 1)] + [box(.96, .02, 2.2, x, y + .082, z, 'bois', 0, 'ct')]
    else: L = [box(1.04, 1.04, 2.34, x, y + .03, z, 'ctB', 0, 'ct')]
    for q in (-1.165, 1.165):
        L += [box(.07, 1.0, .07, x + s * .515, y + .05, z + q, 'ctB', 0, 'ct') for s in (-1, 1)]
        L += [box(.1, .1, .1, x + s * .505, y + v, z + q, N, 0, 'ct') for s in (-1, 1) for v in (0, 1.0)]
    for s in (-1, 1):
        L += [box(.03, .82, .1, x + s * .53, y + .14, z - .9 + k * .3, 'ctB', 0, 'ct') for k in range(7)]
        L += [box(.05, .07, 2.24, x + s * .525, y + v, z, 'ctB', 0, 'ct') for v in (.03, 1.0)]
    L += [box(.88, .02, .09, x, y + 1.075, z - .9 + k * .3, 'ctB', 0, 'ct') for k in range(7)]
    L += [box(.1, .82, .03, x - .33 + k * .22, y + .14, z + 1.18, 'ctB', 0, 'ct') for k in range(4)]
    return L
def _lotM(objs, v, nom):
    o = fondre(objs, nom); o['sansAO'] = 1; enfant(o, v); return o

def n_port():
    """terminal du port : emprise 14 x 10, terre en z = -5, bord du quai en z = +5 (même agencement et mêmes vides que l'ébauche)"""
    PAL.update(ctB=PORT_CT, betonQ=('#a7a59d', .9, 0)); A, N, J = 'bleu', 'graphite', 'jaune'; pi = math.pi; lot = _lotM
    box(13.86, .2, 9.86, 0, 0, 0, N, .06, 'socleC', seg=2); box(13.56, .02, 9.56, 0, .2, 0, 'coqueF', .01, 'plateauC'); B = .22; dalles(13.4, 9.4, B, 1.6, .02)
    for sx in (-1, 1):
        for sz in (-1, 1): box(.24, .02, .24, sx * 6.5, B, sz * 4.5, 'cyan', 0, 'feuCoin')
    # ---- A. réception
    box(11.6, 1.75, 1.3, 0, B, -3.7, 'coque', .05, 'reception'); box(11.64, .1, 1.34, 0, B + 1.42, -3.7, A, 0, 'bandeR'); box(11.66, .14, 1.36, 0, B, -3.7, N, .01, 'plintheR'); Yr = B + 1.75
    for v in (-1, 1): box(11.7, .1, .08, 0, Yr - .05, -3.7 + v * .635, N, 0, 'acrotere'); box(.08, .1, 1.2, v * 5.8, Yr - .05, -3.7, N, 0, 'acrotere')
    for x in (-4.5, -1.5, 1.5, 4.5):
        bouche(x, -5, '-z', True, .65, None); box(.8, .5, .04, x, .62, -3.04, 'noir', 0, 'sortieR'); box(.94, .08, .2, x, 1.14, -3.0, A, 0, 'linteauR'); [box(.07, .54, .06, x + s * .435, .6, -3.03, N, 0, 'montantR') for s in (-1, 1)]
        for k in range(4): box(.17, .34, .012, x - .29 + k * .193, .77, -3.012, 'grille', 0, 'laniere')
        voyant(x, B + 1.27, -3.03)
    for x in (-3.0, 0, 3.0):
        box(1.0, .34, .03, x, B + .85, -4.352, N, .006, 'cadreF'); box(.9, .24, .03, x, B + .9, -4.36, 'cyan', 0, 'vitreF')
    for x in (-3.0, 3.0): box(1.1, .34, .03, x, B + .85, -3.048, N, .006, 'cadreF'); box(1.0, .24, .03, x, B + .9, -3.04, 'cyan', 0, 'vitreF'); ouies(x, B + .4, -3.04, 3, 'x', .7)
    for k, x in enumerate((-4.6, 4.6)): box(.8, .12, .8, x, Yr, -3.7, N, .02, 'embaseV'); ventilo(x, Yr + .12, -3.7, .32, k + 1)
    for x in (-2.6, 2.6): box(1.5, .1, .7, x, Yr, -3.7, N, .02, 'cadreLant'); box(1.36, .05, .56, x, Yr + .09, -3.7, 'cyan', .02, 'lanterneau'); [box(.04, .06, .6, x + q, Yr + .1, -3.7, N, 0, 'meneau') for q in (-.34, 0, .34)]
    box(.9, .32, .6, 0, Yr, -3.75, 'coqueF', .03, 'groupeAir'); grille_toit(0, Yr + .32, -3.75, .7, .4, 4)
    for s in (-1, 1): conduite([(s * .45, Yr + .1, -3.95), (s * 5.5, Yr + .1, -3.95)], .04, N, 'cheminCable')
    box(.03, .9, .5, -5.815, B + .14, -3.7, 'coqueF', .006, 'porteR'); box(.03, .05, .1, -5.835, B + .6, -3.55, N, 0, 'poigneeR')
    for x in range(-5, 6, 2): rivet(x + .05, B + 1.6, -3.045, 'z', .022)
    for s in (-1, 1):
        box(4.8, .3, .5, s * 3.2, B, -2.62, N, .01, 'batiTapis'); box(4.8, .05, .5, s * 3.2, B + .3, -2.62, 'noir', 0, 'tapisC'); [box(4.8, .12, .05, s * 3.2, B + .28, -2.62 + q * .29, A, .01, 'joueT') for q in (-1, 1)]
        for k in range(5): box(.7, .18, .02, s * (1.35 + k * .92), B + .06, -2.365, 'coqueF', .004, 'panneauT')
        cyl(.11, .26, s * 5.35, B + .2, -2.36, 'coqueF', 12, .01, 'moteurT', 'z'); cyl(.115, .04, s * 5.35, B + .2, -2.12, N, 12, 0, 'capotMT', 'z'); box(.06, .3, .56, s * 5.62, B + .16, -2.62, N, .01, 'butoirT')
        lot([box(.36, .28, .34, s * (1.1 + k * .75), B + .355, -2.62, ('bois', 'orange')[k % 2], .01, 'lot') for k in range(6)] + [box(.37, .03, .1, s * (1.1 + k * .75), B + .61, -2.62, 'coque', 0, 'ruban') for k in range(6)], vide('LotsG' if s < 0 else 'LotsD', 0, 0, 0), 'lotsP')
    # ---- B. empoteuse
    box(1.7, 1.9, .9, 0, B, -2.55, J, .05, 'empoteuse'); box(1.74, .14, .94, 0, B, -2.55, N, .01, 'plintheE'); Ye = B + 1.9
    for v in (-1, 1): box(1.76, .1, .08, 0, Ye - .05, -2.55 + v * .435, N, 0, 'acrotere'); box(.08, .1, .8, v * .84, Ye - .05, -2.55, N, 0, 'acrotere')
    box(.98, .92, .05, 0, .6, -2.09, 'noir', 0, 'gueuleE'); box(1.14, .09, .16, 0, 1.52, -2.05, N, .01, 'auventE'); [box(.08, .92, .12, s * .53, .6, -2.06, N, .01, 'montantE') for s in (-1, 1)]
    hachures((-.52, -1.95), (.52, -1.95), .1, B + .006)
    for s in (-1, 1):
        box(.03, .52, .5, s * .855, .6, -2.62, 'noir', 0, 'entreeE'); box(.12, .06, .6, s * .88, 1.12, -2.62, N, 0, 'linteauE'); cyl(.07, .5, s * .7, 1.7, -2.12, 'acierC', 10, 0, 'verinE', 'z'); cyl(.09, .1, s * .7, 1.7, -2.11, N, 10, .01, 'brideE', 'z')
    for x, m in ((-.3, 'lumVerte'), (0, 'jaune'), (.3, 'orange')): cyl(.045, .03, x, 1.86, -2.1, m, 10, 0, 'voyantE', 'z')
    cyl(.2, .34, -.35, Ye, -2.55, 'coqueF', 16, .02, 'groupeE'); cyl(.21, .05, -.35, Ye + .33, -2.55, N, 16, .01, 'capotGE'); box(.6, .22, .5, .35, Ye, -2.55, N, .02, 'centraleHy'); ouies(.35, Ye + .11, -2.29, 2, 'x', .4)
    conduite([(-.15, Ye + .12, -2.55), (.06, Ye + .12, -2.55)], .035, 'orange', 'flexibleE')
    lot([box(.8, .7, .08, 0, .72, -1.98, 'acierC', 0, 'plateau'), box(.12, .12, .5, 0, 1.0, -2.28, 'acierC', 0, 'tige'), box(.6, .5, .36, 0, .74, -1.75, 'bois', 0, 'lot'), box(.62, .52, .06, 0, .735, -1.75, 'coque', 0, 'sangleL')], vide('PoussoirQ', 0, 0, -2.05), 'poussoirP')
    # ---- C. abri des vides, chemins de rouleaux
    T = .5; Ya = B + 1.75
    box(2.6, .1, 3.0, -5.45, Ya, -.4, N, .02, 'toitAbri'); [box(.1, .07, 2.8, -6.4 + k * .48, Ya + .1, -.4, 'coqueF', .01, 'nervureA') for k in range(5)]; box(.08, .14, 3.0, -4.13, Ya - .12, -.4, A, 0, 'bandeAbri')
    box(.1, 1.75, 2.8, -6.65, B, -.4, 'coque', .02, 'murAbri'); box(.14, .14, 2.86, -6.65, B, -.4, N, 0, 'plintheA')
    for q in (-1, 1): box(2.4, 1.75, .1, -5.45, B, -.4 + q * 1.36, 'coque', .02, 'murAbri'); box(2.28, .13, .14, -5.4, B, -.4 + q * 1.36, N, 0, 'plintheA'); box(.16, 1.74, .16, -4.24, B, -.4 + q * 1.36, N, .01, 'poteauA')
    box(1.4, .5, .03, -5.45, B + .8, 1.015, N, .006, 'cadreA'); box(1.3, .4, .03, -5.45, B + .85, 1.022, 'cyan', 0, 'vitreA')
    box(.1, .1, .5, -4.45, Ya - .09, -.4, 'lumVerte', 0, 'lampeA')
    for q in (-.8, .8):
        box(5.0, .14, .14, -3.1, T - .16, -.4 + q, A, .01, 'longeronV')
        for x in (-5.4, -4.0, -2.6, -1.2): box(.12, T - .16 - B, .12, x, B, -.4 + q, N, 0, 'piedV')
    for k in range(11): cyl(.045, 1.5, -5.4 + k * .46, T - .075, -1.15, 'acierC', 8, 0, 'rouleauV', 'z')
    for s in (-1, 1):
        box(.12, .16, 5.75, s * .46, T - .19, 1.27, A, .01, 'longeronP')
        for z in (-1.4, .2, 1.8, 3.4): box(.12, T - .19 - B, .14, s * .46, B, z, N, 0, 'piedP')
        for z in (-.6, 2.9): box(.05, .2, 1.2, s * .62, T - .06, z, J, .01, 'guideP'); box(.1, .08, .14, s * .56, T - .12, z, N, 0, 'patteG')
    for k in range(14): cyl(.05, .8, -.4, T - .06, -1.4 + k * .42, 'acierC', 8, 0, 'rouleau', 'x')
    box(.9, .3, .1, 0, T - .1, 4.2, J, .01, 'butee'); cyl(.13, .3, .52, .4, 2.3, 'coqueF', 12, .01, 'moteurR', 'x'); cyl(.135, .05, .8, .4, 2.3, N, 12, 0, 'capotMR', 'x'); box(.2, .16, .22, .68, B, 2.3, N, 0, 'berceauR')
    c = vide('CaisseQ', 0, T, -.4); lot(_ct(0, T, -.4, True), c, 'caisseP')
    p = vide('PortesQ', 0, T, -1.6); lot([box(.485, .96, .04, s * .247, T + .07, -1.575, 'ctB', 0, 'porteCt') for s in (-1, 1)] + [box(.03, .9, .03, s * q, T + .1, -1.605, 'acierC', 0, 'barreCt') for s in (-1, 1) for q in (.12, .36)], p, 'portesP'); enfant(p, c)
    # ---- D. pile en attente, pupitre, bord du quai
    q = vide('PileQ', 0, 0, 0); lot(sum((_ct(x, y, -.6) for x, y in ((4.4, B + .04), (5.9, B + .04), (5.15, B + 1.15))), []), q, 'pileP')
    for x in (4.4, 5.9): [box(1.14, .04, .16, x, B, -.6 + z, 'bois', 0, 'cale') for z in (-.9, .9)]
    for a, b in (((3.62, -1.95), (6.7, -1.95)), ((3.62, .78), (6.7, .78))): hachures(a, b, .18, B + .006)
    px, pz = 2.3, -.7
    box(.5, .62, .32, px, B, pz, N, .02, 'pupitreF'); enveloppe([(px + ax * .29, B + yy, pz + z) for ax in (-1, 1) for yy, z in ((.62, -.18), (.62, .22), (.88, -.18), (.7, .22))], 'coque', 'tetePupitre'); poutre((px, B + .842, pz - .1), (px, B + .752, pz + .13), .42, .015, 'cyan', 'ecranPupitre'); sphere(.03, px + .25, B + .78, pz + .1, 'rouge', 8, 5, 'arretU')
    conduite([(px, B + .05, pz - .16), (px, B + .05, -2.36)], .035, N, 'cablePupitre')
    for x in (-6.2, -3.6, 3.6, 6.2): cyl(.15, .04, x, B, 4.7, N, 12, .01, 'platineB'); cyl(.11, .3, x, B, 4.7, J, 12, .01, 'bollard'); cyl(.17, .08, x, B + .28, 4.7, J, 12, .02, 'bollard')
    for x in (-5, -2.5, 0, 2.5, 5): cyl(.14, .9, x, -.75, 5.05, 'noir', 12, .02, 'defense'); box(.36, .16, .06, x, .02, 4.96, N, .01, 'platineD')
    box(13.2, .02, .12, 0, B, 4.88, J, 0, 'liseréQuai')
    for z in (1.25, 4.35): box(12.6, .02, .4, 0, B, z, N, 0, 'semelleR'); box(12.6, .06, .1, 0, B + .02, z, 'acierC', 0, 'railP'); [box(.12, .26, .3, s * 6.36, B, z, J, .02, 'butoirR') for s in (-1, 1)]
    for s in (-1, 1): box(.26, .06, .26, s * 6.55, B, 2.8, N, 0, 'embaseMat'); cyl(.05, 4.4, s * 6.55, B, 2.8, N, 8, 0, 'matQuai'); box(.5, .1, .24, s * 6.38, 4.6, 2.8, N, .01, 'projecteur'); box(.4, .02, .18, s * 6.38, 4.585, 2.8, 'lumVerte', 0, 'lampeQ')
    # ---- E. portique
    H = 7.2; pq = vide('PontQ', 0, 0, 2.8); L = []
    for s in (-1, 1):
        for z in (1.25, 4.35):
            L += [box(.36, H - 1.13, .36, s * 3.2, .7, z, J, .02, 'jambe'), box(1.0, .3, .3, s * 3.2, .42, z, N, .02, 'bogie'), box(.44, .06, .44, s * 3.2, .72, z, N, 0, 'brideJ'), box(.44, .06, .44, s * 3.2, 3.6, z, N, 0, 'brideJ'), box(.1, .14, .2, s * 3.2 + .54, .48, z, 'rouge', 0, 'tampon'), box(.1, .14, .2, s * 3.2 - .54, .48, z, 'rouge', 0, 'tampon')]
            L += [cyl(.13, .16, s * 3.2 + q, B + .21, z - .08, 'acierC', 12, 0, 'roue', 'z') for q in (-.3, .3)]
            for k in range(3): L.append(box(.372, .13, .372, s * 3.2, .95 + k * .3, z, N, 0, 'bandeJ'))
        L += [box(.28, .42, 2.76, s * 3.2, 2.1, 2.8, J, .02, 'traverse'), poutre((s * 3.2, 2.5, 1.4), (s * 3.2, 6.6, 4.2), .15, .15, J, 'contrefiche'), box(.3, .5, .3, s * 3.42, 1.3, 1.25, 'coqueF', .02, 'armoireP')]
        L.append(cyl(.1, .3, s * 3.2 - .15, .62, 1.6, 'coqueF', 10, 0, 'moteurB', 'x'))
    for z in (1.25, 4.35): L += [box(6.8, .45, .4, 0, H - .45, z, J, .03, 'sommier'), box(6.84, .05, .46, 0, H, z, N, 0, 'coursiveS')]
    # échelle de la jambe avant gauche et palier
    for q in (-.13, .13): L.append(box(.03, 6.1, .03, -3.2 + q, .95, 4.66, N, 0, 'montantEch'))
    L += [box(.24, .025, .025, -3.2, 1.1 + k * .34, 4.66, N, 0, 'barreau') for k in range(17)] + [box(.05, .05, .14, -3.2 + q, y, 4.59, N, 0, 'patteE') for q in (-.13, .13) for y in (1.3, 3.8, 6.3)]
    for s in (-1, 1):
        L += [box(.2, .42, 15.3, s * .75, 6.3, 6.45, J, .02, 'fleche'), poutre((s * .75, H, 4.35), (s * .3, 9.9, 4.0), .18, .18, J, 'mat'), poutre((s * .75, H, 1.25), (s * .3, 9.9, 4.0), .13, .13, J, 'mat')]
        for z in (8.8, 13.6, -.75): L += [poutre((s * .3, 9.85, 4.0), (s * .75, 6.78, z), .055, .055, N, 'hauban'), box(.14, .14, .24, s * .75, 6.7, z, N, 0, 'chape')]
        # coursive de la flèche : garde-corps extérieur
        L.append(box(.32, .03, 9.2, s * 1.03, 6.4, 9.3, 'coqueF', 0, 'coursiveF')); L.append(box(.025, .025, 9.2, s * 1.2, 6.88, 9.3, 'coque', 0, 'lisseF')); L += [box(.025, .46, .025, s * 1.2, 6.43, 4.75 + k * 1.3, 'coque', 0, 'potelet') for k in range(8)]
        L += [box(.3, .1, .2, s * .75, 6.2, z, N, 0, 'feuF') for z in (6.0, 12.0)] + [box(.22, .02, .14, s * .75, 6.19, z, 'lumVerte', 0, 'lampeF') for z in (6.0, 12.0)]
    for z in (-1.1, 6.6, 9.2, 11.8, 14.0): L.append(box(1.4, .2, .2, 0, 6.45, z, J, 0, 'entretoise'))
    for a, b, s in ((6.7, 9.1, 1), (9.3, 11.7, -1), (11.9, 13.9, 1)): L.append(poutre((-.66 * s, 6.6, a), (.66 * s, 6.6, b), .07, .07, J, 'croixF'))
    L += [box(.9, .2, .3, 0, 9.8, 4.0, J, .02, 'teteMat'), box(.1, .3, .1, 0, 10.0, 4.0, N, 0, 'pied'), cyl(.08, .12, 0, 10.3, 4.0, 'rouge', 10, 0, 'feuMat'), poutre((-.55, 8.6, 4.17), (.55, 8.6, 4.17), .1, .1, J, 'traverseM')]
    L += [box(2.0, 1.2, 1.9, 0, 6.74, 0, 'coque', .03, 'treuils'), box(2.1, .1, 2.0, 0, 7.94, 0, N, .02, 'toitTreuils'), box(2.02, .1, 1.92, 0, 7.6, 0, A, 0, 'bandeTr'), box(.6, .2, .6, -.4, 8.04, 0, 'coqueF', .02, 'groupeTr'), box(.03, .8, .5, 1.01, 6.8, .4, 'coqueF', 0, 'porteTr'), box(.7, .32, .03, 0, 7.1, .955, N, 0, 'cadreTr'), box(.6, .22, .03, 0, 7.15, .965, 'cyan', 0, 'vitreTr')] + [box(.03, .04, .7, -1.01, 6.95 + k * .12, 0, 'grille', 0, 'ouieTr') for k in range(4)]
    lot(L, pq, 'portiqueP')
    ch = vide('TrolleyQ', 0, 6.2, 2.9); L = [box(1.24, .16, 1.5, 0, 6.1, 2.9, N, 0, 'trolley'), box(.5, .12, .9, 0, 6.24, 2.9, 'coqueF', 0, 'dosT')] + [cyl(.1, .1, sx * .13 - .05, 6.12, 2.9 + sz * .6, 'acierC', 10, 0, 'poulie', 'x') for sx in (-1, 1) for sz in (-1, 1)]
    L += [box(.7, .22, .7, .98, 5.3, 3.3, 'coque', 0, 'cabineG'), box(.7, .16, .7, .98, 5.87, 3.3, 'coque', 0, 'cabineG'), box(.64, .36, .64, .98, 5.52, 3.3, 'cyan', 0, 'vitreG'), box(.8, .08, .5, .84, 6.03, 3.3, N, 0, 'attacheCab')] + [box(.05, .36, .05, .98 + a * .325, 5.52, 3.3 + b * .325, N, 0, 'montantG') for a in (-1, 1) for b in (-1, 1)]
    lot(L, ch, 'trolleyP')
    sp = vide('SpreaderQ', 0, 1.6, 2.9); L = [box(.34, .13, 2.2, 0, 1.63, 2.9, 'orange', 0, 'palonnier'), box(.5, .16, .8, 0, 1.68, 2.9, N, 0, 'coffretS')]
    for q in (-1.12, 1.12): L += [box(1.12, .12, .16, 0, 1.63, 2.9 + q, 'orange', 0, 'palonnier')] + [box(.12, .2, .18, s * .5, 1.6, 2.9 + q, N, 0, 'verrou') for s in (-1, 1)]
    lot(L, sp, 'spreaderP')
    ca = vide('CablesQ', 0, 6.1, 2.9); lot([box(.03, 4.36, .03, sx * .13, 1.74, 2.9 + sz * .6, N, 0, 'cableQ') for sx in (-1, 1) for sz in (-1, 1)], ca, 'cablesP')
    for q in (sp, ca): enfant(q, ch)
    enfant(ch, pq)

def n_navire():
    """navire ravitailleur : origine à la ligne de flottaison, poupe en z = -10 ; FretQ = le conteneur de la première place, recopié par le code"""
    PAL.update(ctB=PORT_CT, marine=('#27425f', .5, .15), sousmarin=('#a63d2f', .6, 0), pontN=('#5f7a6c', .85, 0)); N, J, C = 'graphite', 'jaune', 'coque'; pi = math.pi
    def niv(y, b, zb, zp=-10.0, z0=None):
        z1 = 2.5; za = max(z1, z0 or z1); P = [(-b, zp if z0 is None else z0), (b, zp if z0 is None else z0)] + [(s * b * math.cos(t * pi / 2) ** .8, za + (zb - za) * math.sin(t * pi / 2)) for t in (0, .15, .3, .45, .6, .75, .88, .96) for s in (-1, 1)] + [(0, zb)]
        return [(x, y, z) for x, z in P]
    enveloppe(niv(-1.3, 2.5, 7.6, -9.4) + niv(.12, 3.0, 8.6), 'sousmarin', 'carene'); enveloppe(niv(.12, 3.0, 8.6) + niv(1.75, 3.15, 9.7), 'marine', 'coqueN'); enveloppe(niv(.1, 3.015, 8.62, -10.02) + niv(.2, 3.02, 8.68, -10.02), C, 'flottaison')
    enveloppe(niv(1.75, 3.17, 9.72) + niv(1.9, 3.17, 9.8), C, 'liston'); enveloppe(niv(1.9, 3.15, 9.8, z0=3.6) + niv(2.9, 3.2, 10.3, z0=3.6), 'marine', 'gaillard'); enveloppe(niv(2.9, 3.05, 10.1, z0=3.62) + niv(2.94, 3.05, 10.1, z0=3.62), 'pontN', 'pontGaillard')
    box(5.96, .06, 13.4, 0, 1.9, -3.2, 'pontN', 0, 'pontAr'); Y = 1.96
    for s in (-1, 1):
        box(.12, .75, 13.35, s * 3.06, 1.9, -3.1, 'marine', 0, 'pavois'); box(.2, .07, 13.35, s * 3.06, 2.65, -3.1, C, .01, 'lisseP')
        for k in range(11): box(.1, .6, .06, s * 2.96, Y, -9.3 + k * 1.1, 'marine', 0, 'jambetteP')
        for k in range(6): box(.02, .14, .5, s * 3.125, 2.05, -8.8 + k * 1.7, 'noir', 0, 'sabord')
        box(.08, .16, 12, s * 3.12, 1.2, -3.6, 'noir', .02, 'bourrelet'); cyl(.17, .3, s * 2.72 - .15, 2.32, 7.0, N, 12, 0, 'ecubier', 'x'); poutre((s * 2.85, 2.3, 7.0), (s * 2.68, 1.35, 7.0), .13, .13, N, 'ancre'); poutre((s * 2.76, 1.42, 6.7), (s * 2.64, 1.42, 7.3), .12, .12, N, 'ancre')
    for s in (-1, 1): box(.4, .75, .12, s * 2.8, 1.9, -9.94, 'marine', .01, 'pavoisAr'); cyl(.12, .28, s * 2.62, Y, -9.7, J, 10, .01, 'bitte'); cyl(.16, .06, s * 2.62, Y + .26, -9.7, J, 10, .01, 'bitte')
    box(5.0, .06, .12, 0, Y, -9.86, J, 0, 'lisereAr'); box(5.6, .26, .1, 0, 1.25, -10.02, 'noir', .02, 'defenseAr')
    for s in (-1, 1): box(.1, 1.2, .5, s * 1.1, -1.2, -9.55, 'sousmarin', .01, 'safran'); cyl(.36, .06, s * 1.1, -.75, -9.28, J, 14, 0, 'helice', 'z')
    # places des conteneurs : cadres au pont, guides ; FretQ à la place 1
    for i in range(9):
        x, z = (i % 3 - 1) * 1.95, -3.3 - 2.55 * (i // 3); [box(1.14, .008, .06, x, Y, z + v * 1.2, C, 0, 'place') for v in (-1, 1)]
    for q in (-2, -1, 0, 1):
        for z in (-2.02, -4.575, -7.125): box(.12, 1.3, .1, .975 + 1.95 * q, Y, z, J, 0, 'guideCt'); box(.2, .05, .2, .975 + 1.95 * q, Y, z, N, 0, 'piedGuide')
    fq = vide('FretQ', -1.95, 1.965, -3.3); _lotM(_ct(-1.95, 1.965, -3.3), fq, 'fretP')
    # ---- château
    def pont(w, h, d, y, z, k):
        box(w, h, d, 0, y, z, C, .05, 'chateau'); box(w + .12, .06, d + .12, 0, y + h - .04, z, N, .01, 'rebordCh')
    pont(5.5, 1.4, 4.5, 1.9, 1.05, 0); pont(4.9, 1.1, 3.9, 3.3, 1.2, 1); pont(4.3, 1.0, 3.3, 4.4, 1.35, 2)
    box(5.52, .12, 4.52, 0, 2.95, 1.05, 'bleu', 0, 'bandeCh1')
    enveloppe([(sx * 2.7, 5.4, z) for sx in (-1, 1) for z in (.2, 2.7)] + [(sx * 2.8, 6.3, z) for sx in (-1, 1) for z in (.1, 3.0)], C, 'passerelle')
    enveloppe([(sx * 2.75, 5.62, z) for sx in (-1, 1) for z in (.16, 2.79)] + [(sx * 2.805, 6.1, z) for sx in (-1, 1) for z in (.1, 2.955)], 'cyan', 'vitresPass'); box(5.76, .12, 3.14, 0, 6.3, 1.55, N, .02, 'toitPass')
    for k in range(8): x = -2.45 + k * .7; poutre((x, 5.6, 2.79), (x, 6.12, 2.965), .06, .05, C, 'montantV')
    for s in (-1, 1):
        for z in (.75, 1.45, 2.15): poutre((s * 2.755, 5.6, z), (s * 2.81, 6.12, z), .05, .06, C, 'montantV')
    for x in (-1.6, -.55, .55, 1.6):
        for y, z in ((3.95, 3.15), (4.95, 3.0)): cyl(.15, .03, x, y, z, N, 12, 0, 'cadreHub', 'z'); cyl(.1, .035, x, y, z + .008, 'cyan', 12, 0, 'hublotN', 'z')
    for s in (-1, 1):
        for z in (0, .7, 1.4, 2.1): cyl(.13, .03, s * 2.75 - (.03 if s < 0 else 0), 2.45, z, N, 12, 0, 'cadreHub', 'x'); cyl(.09, .035, s * 2.758 - (.035 if s < 0 else 0), 2.45, z, 'cyan', 12, 0, 'hublotN', 'x')
        box(.03, .8, .44, s * 2.755, 1.98, 2.8, 'coqueF', .006, 'porteN'); box(.03, .7, .4, s * 2.455, 3.38, .1, 'coqueF', .006, 'porteN')
        for zz in (.62, 1.9): cyl(.14, .06, s * 2.13 - (.06 if s < 0 else 0), 4.9, zz, 'orange', 12, 0, 'bouee', 'x')
    garde_corps([(-2.72, 3.25), (2.72, 3.25)], 3.3, .4, C, .016)
    for s in (-1, 1): garde_corps([(s * 2.42, -.68), (s * 2.42, 3.1)], 4.42, .36, C, .016)
    for s in (-1, 1):
        box(.58, 2.55, .76, s * 1.9, 3.32, -.95, 'marine', .04, 'cheminee'); box(.6, .28, .78, s * 1.9, 5.3, -.95, 'orange', 0, 'bandeCh'); box(.64, .06, .82, s * 1.9, 5.85, -.95, N, .01, 'colCh'); ouies(s * 1.9, 4.6, -1.34, 3, 'x', .34)
        for z in (-1.1, -.8): cyl(.09, .32, s * 1.9, 5.88, z, N, 10, 0, 'potCh'); cyl(.065, .02, s * 1.9, 6.19, z, 'noir', 10, 0, 'trouCh')
        enveloppe([(s * 2.86 + a, 3.62, 1.4 + b) for a in (-.15, .15) for b in (-.8, .8)] + [(s * 2.86 + a, 3.95, 1.4 + b) for a in (-.3, .3) for b in (-1.05, 1.05)] + [(s * 2.86, 4.2, 1.4 + b) for b in (-.6, .6)], 'orange', 'canot'); box(.64, .05, 1.9, s * 2.86, 3.93, 1.4, C, 0, 'lissCanot')
        for z in (.6, 2.2): poutre((s * 2.7, 3.32, z), (s * 2.7, 3.64, z), .1, .1, N, 'bossoir'); poutre((s * 2.52, 3.4, z), (s * 2.52, 4.44, z), .08, .08, N, 'bossoir'); poutre((s * 2.52, 4.46, z), (s * 2.9, 4.46, z), .07, .07, N, 'bossoir'); poutre((s * 2.86, 4.45, z), (s * 2.86, 4.02, z), .03, .03, N, 'garant')
        cyl(.05, .1, s * 2.86 - (.0 if s > 0 else .1), 6.36, 2.6, 'lumVerte' if s > 0 else 'rouge', 10, 0, 'feuRoute', 'x')
    vide('Fumee', 1.9, 6.35, -.95)
    # toit de la passerelle : mât, radar, dôme, antennes, projecteur
    cyl(.1, 1.72, 0, 6.42, 1.2, C, 10, 0, 'matN'); box(1.6, .06, .08, 0, 7.4, 1.2, N, 0, 'vergue'); [cyl(.02, .6, x, 7.46, 1.2, N, 6, 0, 'antenne') for x in (-.7, .7)]; _lotM([box(1.5, .14, .12, 0, 8.16, 1.2, C, 0, 'radar'), cyl(.07, .06, 0, 8.12, 1.2, N, 10, 0, 'axeRad')], vide('RadarN', 0, 8.15, 1.2), 'radarP')
    cyl(.3, .16, -1.6, 6.42, 1.0, C, 14, .01, 'piedDome'); sphere(.36, -1.6, 6.78, 1.0, C, 14, 8, 'dome'); box(.7, .26, .6, 1.5, 6.42, 1.0, 'coqueF', .03, 'climN'); ouies(1.5, 6.55, 1.31, 2, 'x', .5); cyl(.05, .24, 0, 6.42, 2.7, N, 8, 0, 'piedProj'); cyl(.13, .2, 0, 6.76, 2.62, N, 12, .01, 'projN', 'z'); cyl(.1, .02, 0, 6.76, 2.81, 'lumVerte', 12, 0, 'projV', 'z')
    # ---- plage avant
    G_ = 2.94; box(1.9, .1, .8, 0, G_, 5.5, N, .02, 'baseGuind'); cyl(.2, 1.3, -.65, G_ + .36, 5.5, J, 14, .01, 'guindeau', 'x'); [cyl(.28, .08, x - .04, G_ + .36, 5.5, N, 16, 0, 'flasque', 'x') for x in (-.6, 0, .6)]; box(.4, .4, .4, .95, G_ + .1, 5.5, 'coqueF', .02, 'moteurG')
    for s in (-1, 1): poutre((s * .3, G_ + .5, 5.65), (s * .75, G_ + .05, 6.9), .07, .07, N, 'chaine'); cyl(.13, .06, s * .75, G_, 6.95, N, 10, 0, 'puitsCh'); cyl(.09, .24, s * 1.7, G_, 6.6, J, 8, 0, 'bitteAv'); cyl(.09, .24, s * 1.7, G_, 6.95, J, 8, 0, 'bitteAv')
    box(1.2, .12, .9, 0, G_, 4.35, 'coqueF', .02, 'ecoutille'); box(.5, .05, .06, 0, G_ + .12, 4.35, N, 0, 'poigneeEc'); cyl(.08, 2.4, 0, G_, 7.9, C, 8, 0, 'matAv'); cyl(.06, .1, 0, G_ + 2.4, 7.9, 'lumVerte', 8, 0, 'feuAv')
    garde_corps([(-2.98, 3.75), (-2.8, 5.6), (-2.0, 7.8), (-.95, 9.3), (0, 9.95), (.95, 9.3), (2.0, 7.8), (2.8, 5.6), (2.98, 3.75)], G_, .46, C, .018)
    _lotM([poutre((s * 2.62, Y + .22, -9.7), (s * 3.6, 1.38, -11.2), .05, .05, 'bois', 'amarre') for s in (-1, 1)], vide('AmarresN', 0, 0, -10), 'amarresP')


# ---- mine d'uranium et extracteur de terres rares (24/12) : 4 x 4, sortie en (2, .5) côté est, comme la foreuse
MU_X, MT_ROUE = -1.05, (-1.0, 1.12, 1.0)
def n_mineuranium_bloc():
    """mine d'uranium, ébauche : chevalement à molettes, benne basculante, trémie, tapis sous portique de mesure, ventilation du puits"""
    PAL.update(uraP=('#7fbf3a', .7, 0), betonP=('#a7a59d', .85, 0)); B = socleC(3.86, 3.86); J, N, C = 'jaune', 'graphite', 'coque'; x0, z0 = MU_X, .5
    # A. puits : margelle en béton, fond noir
    for s in (-1, 1): box(1.3, .34, .16, x0, B, z0 + s * .57, 'betonP', .02, 'margelle'); box(.16, .34, .98, x0 + s * .57, B, z0, 'betonP', .02, 'margelle')
    box(.98, .02, .98, x0, B, z0, 'noir', 0, 'fondPuits')
    # B. chevalement : quatre pieds, jambes de force vers le treuil, deux molettes
    H = 4.1
    for sx in (-1, 1):
        for sz in (-1, 1): poutre((x0 + sx * .56, B + .34, z0 + sz * .57), (x0 + sx * .3, H, z0 + sz * .3), .12, .12, J, 'piedCh')
        poutre((x0 + sx * .42, B, -1.62), (x0 + sx * .3, H, z0 - .3), .14, .14, J, 'jambeForce')
        for k in range(3 if sx < 0 else 2): y = 1.35 + k * .95; f = .56 - .26 * (y - .56) / 3.54; poutre((x0 + sx * f, y, z0 - f), (x0 + sx * f, y, z0 + f), .07, .07, J, 'traverseCh')
    for k in range(3): y = 1.35 + k * .95; f = .56 - .26 * (y - .56) / 3.54; poutre((x0 - f, y, z0 - f), (x0 + f, y, z0 - f), .07, .07, J, 'traverseCh')
    box(.9, .1, .9, x0, H, z0, N, .02, 'plateauCh'); [box(.08, .5, .3, x0 + s * .32, H + .1, z0, N, 0, 'palierMo') for s in (-1, 1)]
    m = vide('MoletteU', x0, H + .55, z0 - .1); L = []
    for s in (-1, 1): L += [tore(.42, .035, x0 + s * .12, H + .55, z0 - .1, J, 24, 6, 'jante', 'x')] + [box(.03, .8, .05, x0 + s * .12, H + .15, z0 - .1, J, 0, 'rayon'), box(.03, .05, .8, x0 + s * .12, H + .525, z0 - .1, J, 0, 'rayon')]
    L.append(cyl(.05, .7, x0 - .35, H + .55, z0 - .1, N, 10, 0, 'axeMo', 'x')); _lotM(L, m, 'moletteP')
    # C. treuil derrière, moteur
    t = vide('TreuilU', x0, .72, -1.3); _lotM([cyl(.26, .7, x0 - .35, .72, -1.3, N, 18, 0, 'tambourTr', 'x')] + [cyl(.36, .06, x0 + s * .36 - .03, .72, -1.3, J, 18, 0, 'joueTr', 'x') for s in (-1, 1)] + [box(.05, .6, .06, x0 + .4, .42, -1.3, N, 0, 'repereTr')], t, 'treuilP')
    for s in (-1, 1): box(.1, .55, .4, x0 + s * .52, B, -1.3, N, .01, 'palierTr')
    box(.7, .5, .5, x0 + .98, B, -1.3, 'coqueF', .04, 'moteurTr')
    for s in (-1, 1): poutre((x0 + s * .12, .95, -1.42), (x0 + s * .12, H + .5, z0 - .52), .025, .025, N, 'cableTr')
    # D. benne (charnière côté trémie) et son câble
    hx, hy = x0 + .28, .3
    b = vide('SkipU', hx, hy, z0); _lotM([box(.52, .05, .52, x0, hy, z0, 'orange', 0, 'fondB')] + [box(.04, .62, .52, x0 + s * .24, hy, z0, 'orange', 0, 'paroiB') for s in (-1, 1)] + [box(.5, .62, .04, x0, hy, z0 + s * .24, 'orange', 0, 'paroiB') for s in (-1, 1)], b, 'benneP')
    _lotM([box(.05, .62, .05, x0, hy + .3, z0 + s * .285, N, 0, 'etrier') for s in (-1, 1)] + [box(.06, .05, .62, x0, hy + .88, z0, N, 0, 'etrier')], vide('EtrierU', x0, hy, z0), 'etrierP')
    c = vide('ChargeU', x0, hy + .5, z0); _lotM([roc(.13, x0 + dx, hy + .58, z0 + dz, 'uraP', seed=k + 3, sub=1, nom='minerai') for k, (dx, dz) in enumerate(((-.1, -.1), (.1, .08), (-.08, .12), (.1, -.12)))], c, 'chargeP'); enfant(c, b)
    k_ = vide('CableU', x0, H + .15, z0); _lotM([box(.03, H + .15 - 1.2, .03, x0 + s * .06, 1.2, z0, N, 0, 'cableB') for s in (-1, 1)], k_, 'cableP')
    # E. trémie, tapis, portique de mesure, caisson de sortie
    tx = -.08; Yt = 2.45
    enveloppe([(tx + a * .4, Yt, z0 + b_ * .45) for a in (-1, 1) for b_ in (-1, 1)] + [(tx + a * .16, 1.5, z0 + b_ * .18) for a in (-1, 1) for b_ in (-1, 1)], C, 'tremie'); box(.7, .02, .8, tx, Yt, z0, 'noir', 0, 'gueuleT'); [box(.86, .1, .06, tx, Yt - .02, z0 + s * .45, J, 0, 'bordT') for s in (-1, 1)]; [box(.06, .1, .84, tx + s * .4, Yt - .02, z0, J, 0, 'bordT') for s in (-1, 1)]
    for sx in (-1, 1):
        for sz in (-1, 1): box(.08, 2.1, .08, tx + sx * .34, B, z0 + sz * .42, N, 0, 'piedT')
    box(1.4, .14, .5, .42, .86, z0, N, .01, 'chassisTa'); box(1.4, .03, .42, .42, 1.0, z0, 'noir', 0, 'bandeTa'); [box(.08, .64, .4, x, B, z0, N, 0, 'piedTa') for x in (-.15, .62)]
    _lotM([roc(.11, -.2 + k * .35, 1.09, z0 + (.06 if k % 2 else -.06), 'uraP', seed=k + 11, sub=1, nom='minerai') for k in range(4)], vide('MineraiU', 0, 0, 0), 'mineraiP')
    for s in (-1, 1): box(.26, 1.74, .1, .62, B, z0 + s * .36, J, .02, 'portiqueM')
    box(.3, .2, .84, .62, 1.9, z0, J, .02, 'portiqueM'); box(.02, .1, .4, .775, 1.95, z0, 'cyan', 0, 'ecranM')
    box(.5, 1.5, 1.4, 1.25, B, z0, C, .04, 'sas'); box(.52, .1, 1.42, 1.25, B + 1.25, z0, J, 0, 'bandeSas'); box(.02, .46, .56, .99, .95, z0, 'noir', 0, 'entreeSas'); bouche(2, z0, '+x', False, .5, None)
    # F. ventilation du puits : gaine depuis la margelle, cheminée et son hélice
    conduite([(x0, B + .2, z0 - .6), (x0, B + .2, -.55), (.62, B + .2, -.55), (.62, B + .2, -1.1)], .13, 'bleu', 'gaineV'); cyl(.36, 1.5, .62, B, -1.25, C, 20, .02, 'corpsV'); cyl(.4, .1, .62, B + 1.1, -1.25, 'bleu', 20, 0, 'cercleV'); ventilo(.62, B + 1.5, -1.25, .3, 1)
    box(.5, .95, .4, 1.5, B, -1.4, 'coqueF', .03, 'armoireE')

def n_extracteurterres_bloc():
    """extracteur de terres rares, ébauche : roue à godets, tapis, tambour magnétique qui garde les grains, retour du stérile"""
    PAL.update(terP=('#9a62cc', .6, .1), solP=('#8c7560', .95, 0)); B = socleC(3.86, 3.86); V, N, C = 'violet', 'graphite', 'coque'; rx, ry, rz = MT_ROUE
    # A. fosse : terre brune, veines violettes
    for a, b, w, d in ((-1.0, .34, 1.66, .08), (-1.0, 1.78, 1.66, .08), (-1.8, 1.06, .08, 1.4), (-.2, 1.06, .08, 1.4)): box(w, .16, d, a, B, b, N, .01, 'bordF')
    box(1.54, .06, 1.38, -1.0, B, 1.06, 'solP', 0, 'terre')
    for k, (a, b, r_) in enumerate(((-1.6, .62, .2), (-1.62, 1.5, .24), (-.42, 1.55, .22), (-.45, .6, .18), (-1.05, 1.62, .15), (-1.05, .5, .13))): roc(r_, a, B + .08, b, 'solP', seed=k + 5, sub=1, nom='motte')
    for k, (a, b) in enumerate(((-1.45, 1.0), (-1.35, 1.6), (-.6, 1.35), (-.6, .8), (-1.5, .75))): roc(.09, a, B + .1, b, 'terP', seed=k + 21, sub=1, nom='veine')
    # B. roue à godets
    w = vide('RoueT', rx, ry, rz); L = [tore(.62, .05, rx, ry, rz + s * .13, V, 28, 6, 'couronne', 'z') for s in (-1, 1)] + [cyl(.16, .4, rx, ry, rz - .2, N, 16, 0, 'moyeu', 'z')]
    for k in range(8):
        a = k * math.pi / 4; c, s = math.cos(a), math.sin(a); L.append(poutre((rx + c * .12, ry + s * .12, rz), (rx + c * .62, ry + s * .62, rz), .06, .2, V, 'rayonR'))
        P = lambda r_, d_, z_: (rx + c * r_ - s * d_, ry + s * r_ + c * d_, rz + z_)
        L.append(enveloppe([P(.6, .14, q) for q in (-.17, .17)] + [P(.6, -.12, q) for q in (-.17, .17)] + [P(.86, .16, q) for q in (-.17, .17)] + [P(.78, -.08, q) for q in (-.17, .17)], 'jaune', 'godetR'))
    _lotM(L, w, 'roueP')
    # C. bras, portique, mât et haubans
    px = -.02
    for s in (-1, 1):
        z = rz + s * .36
        box(.14, 1.9, .14, px, B, z, C, .02, 'poteauP'); poutre((px, 1.75, z), (rx - .05, ry, z), .12, .16, C, 'brasR'); cyl(.13, .08, rx, ry, z - .04, N, 14, 0, 'palierR', 'z')
        poutre((px, B + 1.9, z), (px, 3.35, rz + s * .1), .1, .1, V, 'matR'); poutre((px, 3.3, rz + s * .1), (rx, ry + .16, z), .035, .035, N, 'haubanR'); poutre((px, 3.3, rz + s * .1), (1.25, 1.66, z), .035, .035, N, 'haubanR')
    box(.2, .14, .9, px, B + 1.86, rz, C, .02, 'traverseP'); box(.16, .12, .34, px, 3.3, rz, V, .02, 'teteMat')
    cyl(.17, .3, rx, ry, rz + .4, 'coqueF', 14, .02, 'moteurR', 'z')
    # D. goulotte de la roue, tapis montant
    A, Z = (-1.0, 1.42, .32), (.32, 2.02, .32); poutre((rx + .05, 1.62, .82), (rx + .05, 1.5, .4), .4, .05, N, 'goulotteR')
    poutre(A, Z, .46, .1, N, 'chassisTa'); poutre((A[0], A[1] + .065, A[2]), (Z[0], Z[1] + .065, Z[2]), .38, .03, 'noir', 'bandeTa')
    for s in (-1, 1): poutre((A[0], A[1] + .07, A[2] + s * .22), (Z[0], Z[1] + .07, Z[2] + s * .22), .04, .1, V, 'joueTa')
    for x, y in ((-.8, 1.45), (.1, 1.86)): box(.1, y - B, .3, x, B, .3, N, 0, 'piedTa')
    L = [];
    for k in range(4): x = A[0] + .1 + k * .33; y = A[1] + (x - A[0]) * .4545 + .13; L.append(roc(.1, x, y, .32 + (.05 if k % 2 else -.05), 'terP' if k % 2 else 'solP', seed=k + 31, sub=1, nom='motteT'))
    _lotM(L, vide('MotteT', 0, 0, 0), 'motteP')
    # E. tambour magnétique : les grains violets y collent, le stérile retourne à la fosse
    dx, dy, dz = .64, 1.56, .4; d = vide('TambourM', dx, dy, dz)
    L = [cyl(.3, .7, dx, dy, dz - .35, 'acierC', 22, 0, 'fut', 'z')] + [cyl(.32, .05, dx, dy, dz + q, V, 22, 0, 'cercleTM', 'z') for q in (-.36, .31)]
    for k in range(9): a = k * 2 * math.pi / 9; L.append(roc(.065, dx + .33 * math.cos(a), dy + .33 * math.sin(a), dz - .2 + (k * 5 % 9) * .05, 'terP', seed=k + 41, sub=1, nom='grain'))
    _lotM(L, d, 'tambourM')
    for s in (-1, 1): box(.5, 1.5, .06, dx, B, dz + s * .44, C, .02, 'flasqueTM'); cyl(.09, .05, dx, dy, dz + s * .47 - (.0 if s > 0 else .05), N, 12, 0, 'palierTM', 'z')
    poutre((.42, 1.22, dz), (-.22, .5, .72), .5, .05, 'orange', 'goulotteS'); poutre((.84, 1.36, dz), (1.1, 1.2, .5), .56, .05, V, 'goulotteG')
    box(.5, 1.35, 1.4, 1.25, B, .5, C, .04, 'sas'); box(.52, .1, 1.42, 1.25, B + 1.12, .5, V, 0, 'bandeSas'); box(.02, .34, .6, .99, 1.02, .45, 'noir', 0, 'entreeSas'); bouche(2, .5, '+x', False, .5, None)
    for s in (-1, 1): box(.12, .12, .12, 1.25, B + 1.35, rz + s * .36 if s < 0 else 1.1, N, 0, 'ancrageH')
    # F. arrière : salle des machines, alimentation de l'aimant
    box(1.7, 1.15, 1.0, -.85, B, -1.15, C, .05, 'salle'); box(1.72, .1, 1.02, -.85, B + .9, -1.15, V, 0, 'bandeSalle'); box(1.78, .08, 1.08, -.85, B + 1.15, -1.15, N, .02, 'toitSalle'); box(.8, .4, .03, -1.05, B + .4, -.64, 'cyan', 0, 'vitreSalle'); ventilo(-.5, B + 1.23, -1.15, .28, 1)
    box(.8, .7, .7, .75, B, -1.2, 'coqueF', .04, 'transfo'); [cyl(.09, .3, .5 + k * .25, B + .7, -1.2, 'orange', 12, .01, 'isolant') for k in range(3)]
    conduite([(.75, B + .5, -.86), (.75, B + .5, -.35), (.75, dy, -.35), (.75, dy, -.08)], .045, 'orange', 'cableAimant')


def n_mineuranium():
    """mine d'uranium (même agencement et mêmes vides que l'ébauche) + tri : le minerai pauvre est poussé dans un bac"""
    PAL.update(uraP=('#7fbf3a', .7, 0), betonP=('#a7a59d', .85, 0), steriP=('#8b8d8f', .9, 0)); B = socleC(3.86, 3.86); J, N, C, F = 'jaune', 'graphite', 'coque', 'coqueF'; x0, z0 = MU_X, .5; pi = math.pi; lot = _lotM; dalles(3.5, 3.5, B, .9, .02)
    # ---- A. puits
    for s in (-1, 1):
        box(1.3, .34, .16, x0, B, z0 + s * .57, 'betonP', .025, 'margelle'); box(.16, .34, .98, x0 + s * .57, B, z0, 'betonP', .025, 'margelle')
        box(1.34, .04, .05, x0, B + .3, z0 + s * .66, J, 0, 'lisereP')
    box(.98, .02, .98, x0, B, z0, 'noir', 0, 'fondPuits')
    for sx in (-1, 1):
        for sz in (-1, 1): box(.2, .05, .2, x0 + sx * .56, B + .34, z0 + sz * .57, N, 0, 'platineCh'); [rivet(x0 + sx * .56 + a, B + .39, z0 + sz * .57 + b, 'y', .02) for a, b in ((-.075, -.075), (.075, .075))]
    # ---- B. chevalement
    H = 4.1; larg = lambda y: .56 - .26 * (y - .56) / 3.54
    for sx in (-1, 1):
        for sz in (-1, 1): poutre((x0 + sx * .56, B + .36, z0 + sz * .57), (x0 + sx * .3, H, z0 + sz * .3), .12, .12, J, 'piedCh')
        poutre((x0 + sx * .42, B, -1.62), (x0 + sx * .3, H, z0 - .3), .14, .14, J, 'jambeForce'); box(.26, .05, .26, x0 + sx * .42, B, -1.62, N, 0, 'platineCh')
        for k in range(3 if sx < 0 else 2): y = 1.35 + k * .95; f = larg(y); poutre((x0 + sx * f, y, z0 - f), (x0 + sx * f, y, z0 + f), .07, .07, J, 'traverseCh')
    for k in range(3): y = 1.35 + k * .95; f = larg(y); poutre((x0 - f, y, z0 - f), (x0 + f, y, z0 - f), .07, .07, J, 'traverseCh')
    for k in range(2):
        y, y2 = 1.35 + k * .95, 2.3 + k * .95; a, b = larg(y), larg(y2); s = 1 if k % 2 else -1
        poutre((x0 - a, y, z0 + s * a), (x0 - b, y2, z0 - s * b), .045, .045, J, 'diagonale'); poutre((x0 + s * a, y, z0 - a), (x0 - s * b, y2, z0 - b), .045, .045, J, 'diagonale')
    for y, z, y2, z2 in ((1.6, -.98, 1.6, -.98), (2.7, -.38, 2.7, -.38)): q = .42 - .12 * (y - B) / 3.9; poutre((x0 - q, y, -1.62 + 1.82 * (y - B) / 3.88), (x0 + q, y, -1.62 + 1.82 * (y - B) / 3.88), .07, .07, J, 'traverseJ')
    # guides de la benne, came de bascule côté trémie
    for s in (-1, 1): box(.05, 3.45, .04, x0 - .16, B + .36, z0 + s * .335, 'acierC', 0, 'guideB'); poutre((x0 + .28, 2.3, z0 + s * .335), (x0 + .28, 2.62, z0 + s * .335), .06, .05, 'acierC', 'came'); poutre((x0 + .28, 2.34, z0 + s * .335), (x0 + .43, 2.34, z0 + s * .39), .05, .05, N, 'pattecame')
    box(.98, .1, .98, x0, H, z0, N, .02, 'plateauCh'); garde_corps([(x0 - .45, z0 - .1), (x0 - .45, z0 + .45), (x0 + .45, z0 + .45), (x0 + .45, z0 - .1)], H + .1, .3, C, .014)
    for s in (-1, 1): box(.08, .5, .3, x0 + s * .32, H + .1, z0 - .1, N, .01, 'palierMo'); cyl(.09, .05, x0 + s * .38 - .025, H + .55, z0 - .1, 'acierC', 10, 0, 'boutMo', 'x')
    sphere(.05, x0 - .4, H + .5, z0 + .4, 'rouge', 8, 5, 'feuCh'); cyl(.015, .36, x0 - .4, H + .1, z0 + .4, N, 6, 0, 'matFeu')
    m = vide('MoletteU', x0, H + .55, z0 - .1); L = []
    for s in (-1, 1):
        L += [tore(.42, .035, x0 + s * .12, H + .55, z0 - .1, J, 24, 6, 'jante', 'x'), cyl(.09, .1, x0 + s * .12 - .05, H + .55, z0 - .1, N, 12, 0, 'moyeuMo', 'x')]
        for k in range(6): a = k * pi / 3; L.append(poutre((x0 + s * .12, H + .55, z0 - .1), (x0 + s * .12, H + .55 + .41 * math.sin(a), z0 - .1 + .41 * math.cos(a)), .035, .035, J, 'rayon'))
    L.append(cyl(.05, .7, x0 - .35, H + .55, z0 - .1, N, 10, 0, 'axeMo', 'x')); lot(L, m, 'moletteP')
    echelle(x0 - .5, z0 - .1, B + .02, B + .34, '-x', False, N)
    # ---- C. treuil
    t = vide('TreuilU', x0, .72, -1.3); L = [cyl(.26, .7, x0 - .35, .72, -1.3, N, 18, 0, 'tambourTr', 'x')] + [cyl(.36, .06, x0 + s * .36 - .03, .72, -1.3, J, 18, 0, 'joueTr', 'x') for s in (-1, 1)]
    L += [cyl(.275, .025, x0 - .3 + k * .1, .72, -1.3, 'acierC', 18, 0, 'spireC', 'x') for k in range(7)] + [box(.02, .52, .09, x0 + s * .4, .46, -1.3, N, 0, 'repereTr') for s in (-1, 1)]; lot(L, t, 'treuilP')
    box(1.24, .06, .7, x0, B, -1.3, N, .01, 'chassisTr')
    for s in (-1, 1): box(.1, .5, .34, x0 + s * .52, B + .06, -1.3, F, .02, 'palierTr'); cyl(.08, .03, x0 + s * .585 - .015, .72, -1.3, 'acierC', 10, 0, 'boutTr', 'x')
    box(.34, .5, .4, x0 + .8, B, -1.3, F, .04, 'reducteurTr'); cyl(.17, .36, x0 + .96, .5, -1.3, 'bleu', 16, .02, 'moteurTr', 'x'); cyl(.175, .05, x0 + 1.31, .5, -1.3, N, 16, .005, 'capotTr', 'x'); box(.24, .14, .28, x0 + 1.14, B, -1.3, N, 0, 'berceauTr')
    for s in (-1, 1): poutre((x0 + s * .12, .95, -1.42), (x0 + s * .12, H + .5, z0 - .52), .025, .025, N, 'cableTr')
    # ---- D. benne, étrier, câble
    hx, hy = x0 + .28, .3
    b = vide('SkipU', hx, hy, z0); L = [box(.52, .05, .52, x0, hy, z0, 'orange', 0, 'fondB')] + [box(.04, .62, .52, x0 + s * .24, hy, z0, 'orange', 0, 'paroiB') for s in (-1, 1)] + [box(.5, .62, .04, x0, hy, z0 + s * .24, 'orange', 0, 'paroiB') for s in (-1, 1)]
    L += [box(.56, .06, .05, x0, hy + .57, z0 + s * .255, N, 0, 'rebordB') for s in (-1, 1)] + [box(.05, .06, .5, x0 + s * .255, hy + .57, z0, N, 0, 'rebordB') for s in (-1, 1)] + [box(.05, .5, .03, x0 + q, hy + .05, z0 + s * .265, 'orange', 0, 'nervureB') for q in (-.12, .12) for s in (-1, 1)] + [cyl(.05, .6, hx, hy + .02, z0 - .3, 'acierC', 10, 0, 'charniereB', 'z')]
    lot(L, b, 'benneP')
    lot([box(.05, .62, .04, x0, hy + .3, z0 + s * .285, N, 0, 'etrier') for s in (-1, 1)] + [box(.08, .06, .61, x0, hy + .88, z0, N, 0, 'etrier'), box(.42, .05, .04, x0 + .1, hy + .02, z0 - .285, N, 0, 'etrier'), box(.42, .05, .04, x0 + .1, hy + .02, z0 + .285, N, 0, 'etrier')] + [box(.05, .3, .04, x0, hy + .02, z0 + s * .285, N, 0, 'etrier') for s in (-1, 1)] + [cyl(.05, .08, x0 - .16, hy + y, z0 + s * .3 - .04, 'acierC', 8, 0, 'galetE', 'z') for s in (-1, 1) for y in (.1, .84)], vide('EtrierU', x0, hy, z0), 'etrierP')
    c = vide('ChargeU', x0, hy + .5, z0); lot([roc(.13, x0 + dx, hy + .58, z0 + dz, 'uraP', seed=k + 3, sub=1, nom='minerai') for k, (dx, dz) in enumerate(((-.1, -.1), (.1, .08), (-.08, .12), (.1, -.12), (0, 0)))], c, 'chargeP'); enfant(c, b)
    lot([box(.03, H + .15 - 1.2, .03, x0 + s * .06, 1.2, z0, N, 0, 'cableB') for s in (-1, 1)], vide('CableU', x0, H + .15, z0), 'cableP')
    # ---- E. trémie, tapis, mesure, tri, sortie
    tx = -.08; Yt = 2.45
    enveloppe([(tx + a * .4, Yt, z0 + b_ * .45) for a in (-1, 1) for b_ in (-1, 1)] + [(tx + a * .16, 1.5, z0 + b_ * .18) for a in (-1, 1) for b_ in (-1, 1)], C, 'tremie'); box(.7, .02, .8, tx, Yt, z0, 'noir', 0, 'gueuleT'); box(.36, .12, .4, tx, 1.4, z0, N, 0, 'colT')
    for s in (-1, 1): box(.9, .1, .06, tx, Yt - .02, z0 + s * .45, J, .01, 'bordT'); box(.06, .1, .84, tx + s * .42, Yt - .02, z0, J, .01, 'bordT'); poutre((tx, 1.55, z0 + s * .21), (tx, 2.4, z0 + s * .45), .06, .05, F, 'nervureT')
    for k, (a, b_) in enumerate(((-.16, -.14), (.12, .1), (-.05, .24), (.18, -.22), (-.2, .12), (.02, -.05))): roc(.13, tx + a, Yt + .03, z0 + b_, 'uraP', seed=k + 51, sub=1, nom='mineraiT')
    for sx in (-1, 1):
        for sz in (-1, 1): box(.08, 2.1, .08, tx + sx * .36, B, z0 + sz * .44, N, 0, 'piedT'); box(.16, .03, .16, tx + sx * .36, B, z0 + sz * .44, N, 0, 'platineT')
        poutre((tx + sx * .36, .6, z0 - .44), (tx + sx * .36, 1.4, z0 + .44), .04, .04, N, 'croixT')
    box(.14, .3, .1, tx, 1.82, z0 + .4, 'bleu', .02, 'vibreur')
    box(1.4, .12, .46, .42, .87, z0, N, .01, 'chassisTa'); box(1.4, .03, .4, .42, .99, z0, 'noir', 0, 'bandeTa'); [box(.09, .65, .36, x, B, z0, N, 0, 'piedTa') for x in (-.15, .8)]
    box(.96, .1, .04, .2, .97, z0 + .235, J, 0, 'joueTa'); box(1.4, .1, .04, .42, .97, z0 - .235, J, 0, 'joueTa'); cyl(.1, .24, -.12, .87, z0 + .2, F, 12, .01, 'moteurTa', 'z')
    lot([roc(.1, .1, 1.08, z0, 'uraP', seed=11, sub=1, nom='minerai')], vide('MineraiU', .1, 1.08, z0), 'mineraiP')  # un seul morceau : le jeu en fait des copies qui suivent chacune leur trajet
    gx = .44
    for s in (-1, 1): box(.26, 1.74, .1, gx, B, z0 + s * .36, J, .02, 'portiqueM'); box(.3, .06, .16, gx, B, z0 + s * .36, N, 0, 'embaseM'); box(.16, .3, .02, gx, 1.2, z0 + s * .3, N, 0, 'capteurM')
    box(.32, .24, .86, gx, 1.92, z0, J, .03, 'portiqueM'); box(.02, .12, .4, gx + .165, 1.98, z0, N, 0, 'cadreM'); box(.02, .08, .34, gx + .172, 2.0, z0, 'cyan', 0, 'ecranM'); cyl(.05, .1, gx, 2.16, z0, 'lumVerte', 10, 0, 'feuM')
    # trèfle radioactif sur la face avant du portique
    cyl(.045, .02, gx, 1.72, z0 + .41, N, 10, 0, 'trefle', 'z')
    for k in range(3): a = pi / 2 + k * 2 * pi / 3; enveloppe([(gx + r_ * math.cos(a + d), 1.72 + r_ * math.sin(a + d), z0 + zz) for zz in (.41, .425) for r_, d in ((.065, -.5), (.065, .5), (.115, -.5), (.115, .5), (.12, 0))], N, 'trefle')
    # tri : poussoir au fond, goulotte et bac de rebut devant
    vx = .82; box(.18, .2, .3, vx, .96, z0 - .42, F, .02, 'verinTri'); box(.1, .74, .1, vx, B, z0 - .42, N, 0, 'piedTri')
    lot([box(.2, .14, .03, vx, 1.03, z0 - .2, 'orange', 0, 'pelle'), box(.05, .05, .3, vx, 1.07, z0 - .36, 'acierC', 0, 'tigeTri')], vide('PoussoirU', vx, 1.03, z0 - .2), 'poussoirU')
    lot([roc(.1, gx, 1.08, z0, 'steriP', seed=71, sub=1, nom='rebut')], vide('RebutU', gx, 1.08, z0), 'rebutP')
    poutre((vx, .98, z0 + .22), (vx, .7, z0 + .72), .28, .04, 'orange', 'goulotteR'); [poutre((vx + s * .14, 1.02, z0 + .24), (vx + s * .14, .74, z0 + .72), .03, .12, 'orange', 'joueG') for s in (-1, 1)]
    rx, rz = .62, 1.5
    box(.78, .06, .54, rx, B + .065, rz, N, 0, 'fondR'); [box(.8, .4, .05, rx, B + .06, rz + s * .27, N, .01, 'paroiR') for s in (-1, 1)]; [box(.05, .4, .54, rx + s * .39, B + .06, rz, N, .01, 'paroiR') for s in (-1, 1)]; box(.86, .05, .07, rx, B + .45, rz + .28, J, 0, 'bordR'); box(.86, .05, .07, rx, B + .45, rz - .28, J, 0, 'bordR'); [box(.12, .08, .5, rx + s * .28, B, rz, 'bois', 0, 'calesR') for s in (-1, 1)]
    for k, (a, b_) in enumerate(((-.22, -.1), (.05, .08), (.24, -.08), (-.1, .13), (.2, .14), (-.26, .12), (.02, -.14))): roc(.13, rx + a, B + .38, rz + b_, 'steriP', seed=k + 61, sub=1, nom='sterile')
    Ys = B + 1.5; box(.5, 1.5, 1.4, 1.25, B, z0, C, .04, 'sas'); box(.52, .1, 1.42, 1.25, B + 1.22, z0, J, 0, 'bandeSas'); box(.53, .12, 1.43, 1.25, B, z0, N, 0, 'plintheS'); box(.02, .46, .56, .99, .95, z0, 'noir', 0, 'entreeSas'); box(.05, .06, .7, .98, 1.41, z0, J, 0, 'linteauS'); bouche(2, z0, '+x', False, .5, None)
    for s in (-1, 1): box(.54, .09, .06, 1.25, Ys - .05, z0 + s * .69, N, 0, 'acrotere'); box(.06, .09, 1.34, 1.25 + s * .24, Ys - .05, z0, N, 0, 'acrotere')
    grille_toit(1.25, Ys, z0 + .3, .32, .5, 4, 'z'); box(.28, .16, .36, 1.25, Ys, z0 - .3, F, .02, 'coffretS'); box(.3, .7, .02, 1.25, B + .2, z0 + .705, F, .006, 'porteS'); box(.05, .05, .02, 1.35, B + .55, z0 + .72, N, 0, 'poigneeS')
    # ---- F. ventilation du puits, armoire, pupitre
    fx, fz = .62, -1.25; conduite([(x0, B + .2, z0 - .62), (x0, B + .2, -.5), (fx, B + .2, -.5), (fx, B + .2, fz + .3)], .13, 'bleu', 'gaineV')
    cyl(.42, .08, fx, B, fz, N, 20, .01, 'embaseV'); cyl(.36, 1.42, fx, B + .08, fz, C, 22, .02, 'corpsV'); [cyl(.38, .07, fx, B + y, fz, 'bleu', 22, 0, 'cercleV') for y in (.5, 1.12)]; ventilo(fx, B + 1.5, fz, .3, 1); box(.26, .34, .06, fx, B + .68, fz + .35, F, .01, 'trappeV'); manometre(fx + .17, B + .34, fz + .34, '+z')
    for k in range(8): a = k * pi / 4; rivet(fx + .365 * math.cos(a), B + .95, fz + .365 * math.sin(a), 'x', .018)
    ex, ez = 1.5, -1.4; box(.5, .95, .4, ex, B, ez, F, .03, 'armoireE'); box(.52, .08, .42, ex, B, ez, N, 0, 'plintheE'); box(.54, .05, .44, ex, B + .95, ez, N, .01, 'toitE'); ouies(ex, B + .7, ez + .205, 3, 'x', .32); box(.02, .6, .015, ex, B + .15, ez + .203, N, 0, 'jointE'); voyant(ex + .14, B + .5, ez + .2)
    conduite([(ex - .25, B + .06, ez - .1), (x0 + 1.34, B + .06, ez - .1)], .035, N, 'cableE'); conduite([(ex, B + .06, ez + .2), (ex, B + .06, -.21)], .035, N, 'cableE')
    px, pz = -.62, 1.62; box(.4, .58, .26, px, B, pz, N, .02, 'pupitreF'); enveloppe([(px + ax * .24, B + yy, pz + z) for ax in (-1, 1) for yy, z in ((.58, -.15), (.58, .18), (.82, -.15), (.66, .18))], C, 'tetePupitre'); poutre((px, B + .785, pz - .08), (px, B + .71, pz + .1), .34, .015, 'cyan', 'ecranPupitre'); sphere(.028, px + .2, B + .73, pz + .08, 'rouge', 8, 5, 'arretU')
    hachures((-1.75, 1.42), (-1.0, 1.42), .16, B + .006)

def n_extracteurterres():
    """extracteur de terres rares (même agencement et mêmes vides que l'ébauche)"""
    PAL.update(terP=('#9a62cc', .6, .1), solP=('#8c7560', .95, 0)); B = socleC(3.86, 3.86); V, N, C, F = 'violet', 'graphite', 'coque', 'coqueF'; rx, ry, rz = MT_ROUE; pi = math.pi; lot = _lotM; dalles(3.5, 3.5, B, .9, .02)
    # ---- A. fosse
    for a, b, w, d in ((-1.0, .34, 1.68, .08), (-1.0, 1.78, 1.68, .08), (-1.8, 1.06, .08, 1.36), (-.2, 1.06, .08, 1.36)): box(w, .16, d, a, B, b, N, .01, 'bordF'); box(w, .03, d + .02, a, B + .16, b, 'jaune', 0, 'lisereF')
    box(1.54, .06, 1.38, -1.0, B, 1.06, 'solP', 0, 'terre')
    for k, (a, b, r_) in enumerate(((-1.6, .62, .2), (-1.6, 1.5, .24), (-.42, 1.53, .22), (-.42, .6, .17), (-1.05, 1.62, .15), (-1.05, .5, .13), (-1.3, 1.2, .1), (-.7, 1.0, .1), (-1.35, .85, .12), (-.75, 1.5, .13))): roc(r_, a, B + .05, b, 'solP', seed=k + 5, sub=1, nom='motte')
    for k, (a, b) in enumerate(((-1.45, 1.0), (-1.35, 1.6), (-.6, 1.3), (-.6, .8), (-1.5, .8), (-.95, 1.35), (-1.65, 1.2))): roc(.09, a, B + .07, b, 'terP', seed=k + 21, sub=1, nom='veine')
    # ---- B. roue à godets
    w = vide('RoueT', rx, ry, rz); L = [tore(.62, .045, rx, ry, rz + s * .15, V, 28, 6, 'couronne', 'z') for s in (-1, 1)] + [cyl(.16, .5, rx, ry, rz - .25, N, 16, 0, 'moyeu', 'z'), cyl(.24, .3, rx, ry, rz - .15, V, 18, 0, 'moyeu', 'z')]
    for k in range(8):
        a = k * pi / 4; c, s = math.cos(a), math.sin(a); L += [poutre((rx + c * .2, ry + s * .2, rz + q), (rx + c * .6, ry + s * .6, rz + q), .05, .05, V, 'rayonR') for q in (-.15, .15)]; L.append(box(.05, .05, .3, rx + c * .62, ry + s * .62 - .025, rz, N, 0, 'entretR'))
        P = lambda r_, d_, z_: (rx + c * r_ - s * d_, ry + s * r_ + c * d_, rz + z_)
        L.append(enveloppe([P(r_, d_, q) for q in (-.17, .17) for r_, d_ in ((.6, .13), (.6, -.12), (.84, .15), (.78, -.08))], 'jaune', 'godetR'))
        L.append(enveloppe([P(r_, d_, q) for q in (-.14, .14) for r_, d_ in ((.63, .1), (.63, .155), (.81, .165), (.81, .12))], 'solP', 'terreG'))
        L += [enveloppe([P(r_, d_, q + e) for e in (-.03, .03) for r_, d_ in ((.8, .1), (.86, .14), (.9, .24))], 'acierC', 'dentG') for q in (-.12, 0, .12)]
    lot(L, w, 'roueP')
    # ---- C. bras, portique, mât, haubans
    px = -.02
    for s in (-1, 1):
        z = rz + s * .36
        box(.14, 1.9, .14, px, B, z, C, .02, 'poteauP'); box(.26, .05, .24, px, B, z, N, .005, 'platineP'); poutre((px, 1.75, z), (rx - .05, ry, z), .1, .18, C, 'brasR'); cyl(.14, .13, rx, ry, z - .065, N, 14, .01, 'palierR', 'z'); cyl(.1, .18, px, 1.75, z - .09, N, 12, 0, 'pivotR', 'z')
        poutre((px, B + 1.9, z), (px, 3.35, rz + s * .1), .1, .1, V, 'matR'); zt = rz + s * .1
        poutre((px, 3.3, zt), (rx, ry + .16, z), .035, .035, N, 'haubanR'); poutre((px, 3.3, zt), (1.25, 1.68, z), .035, .035, N, 'haubanR'); box(.12, .14, .08, rx, ry + .1, z, N, 0, 'chapeR')
    box(.2, .14, .9, px, B + 1.86, rz, C, .02, 'traverseP'); box(.16, .12, .34, px, 3.3, rz, V, .02, 'teteMat'); poutre((px, 2.7, rz - .19), (px, 2.7, rz + .19), .06, .06, V, 'barreMat'); cyl(.05, .09, px, 3.42, rz, 'rouge', 10, 0, 'feuMat')
    cyl(.18, .16, rx, ry, rz + .42, N, 16, .01, 'reducteurR', 'z'); cyl(.14, .2, rx, ry, rz + .58, F, 14, .02, 'moteurR', 'z'); conduite([(rx, ry + .13, rz + .68), (rx, ry + .26, rz + .68), (rx, ry + .26, rz + .44)], .025, 'orange', 'cableR')
    # ---- D. goulotte de la roue, tapis montant
    A, Z = (-1.0, 1.42, .32), (.32, 2.02, .32); poutre((rx + .05, 1.62, .8), (rx + .05, 1.5, .42), .4, .05, N, 'goulotteR'); [poutre((rx + .05 + s * .2, 1.67, .8), (rx + .05 + s * .2, 1.55, .42), .03, .14, N, 'joueGR') for s in (-1, 1)]
    poutre(A, Z, .46, .1, N, 'chassisTa'); poutre((A[0], A[1] + .065, A[2]), (Z[0], Z[1] + .065, Z[2]), .38, .03, 'noir', 'bandeTa')
    for s in (-1, 1): poutre((A[0], A[1] + .07, A[2] + s * .22), (Z[0], Z[1] + .07, Z[2] + s * .22), .04, .1, V, 'joueTa')
    for p in (A, Z): cyl(.075, .4, p[0], p[1] + .005, p[2] - .2, 'acierC', 12, 0, 'rouleauT', 'z')
    for x, y in ((-.8, 1.45), (.1, 1.86)): [box(.08, y - B, .07, x, B, .32 + q * .2, N, 0, 'piedTa') for q in (-1, 1)]; box(.06, .06, .33, x, B + .32, .32, N, 0, 'entretTa'); box(.18, .03, .5, x, B, .32, N, 0, 'platineTa')
    cyl(.09, .2, .3, 2.02, .06 - .12, F, 12, .01, 'moteurTa', 'z')
    # un morceau de chaque sorte : le jeu en fait des copies qui suivent chacune leur trajet
    lot([roc(.085, -.6, 1.742, .32, 'terP', seed=32, sub=1, nom='motteT')], vide('GrainT', -.6, 1.742, .32), 'grainP'); lot([roc(.085, -.2, 1.924, .32, 'solP', seed=31, sub=1, nom='motteT')], vide('MotteT', -.2, 1.924, .32), 'motteP')
    # ---- E. tambour magnétique
    dx, dy, dz = .64, 1.56, .4; d = vide('TambourM', dx, dy, dz)
    L = [cyl(.3, .7, dx, dy, dz - .35, 'acierC', 24, 0, 'fut', 'z')] + [cyl(.33, .05, dx, dy, dz + q, V, 24, 0, 'cercleTM', 'z') for q in (-.37, .32)] + [cyl(.306, .03, dx, dy, dz + q, N, 24, 0, 'poleTM', 'z') for q in (-.2, -.015, .17)]
    for k in range(12): a = k * 2 * pi / 12; L.append(roc(.06, dx + .33 * math.cos(a), dy + .33 * math.sin(a), dz - .27 + (k * 5 % 12) * .047, 'terP', seed=k + 41, sub=1, nom='grain'))
    lot(L, d, 'tambourM')
    for s in (-1, 1): box(.5, 1.46, .06, dx, B, dz + s * .44, C, .02, 'flasqueTM'); box(.56, .06, .12, dx, B, dz + s * .44, N, 0, 'plintheTM'); cyl(.11, .05, dx, dy, dz + s * .49 - .025, N, 14, .005, 'palierTM', 'z'); [rivet(dx + a, 1.42 + b, dz + s * .47, 'z', .02) for a in (-.19, .19) for b in (-.9, -.3, .16)]
    cyl(.16, .24, dx, dy, dz + .51, F, 14, .02, 'moteurTM', 'z'); cyl(.165, .04, dx, dy, dz + .75, N, 14, 0, 'capotTM', 'z')
    poutre((.42, 1.2, .32), (-.24, .48, .4), .24, .05, 'orange', 'goulotteS'); poutre((.86, 1.34, dz), (1.1, 1.2, .5), .54, .05, V, 'goulotteG')
    Ys = B + 1.35; box(.5, 1.35, 1.4, 1.25, B, .5, C, .04, 'sas'); box(.52, .1, 1.42, 1.25, B + 1.09, .5, V, 0, 'bandeSas'); box(.53, .12, 1.43, 1.25, B, .5, N, 0, 'plintheS'); box(.02, .34, .6, .99, 1.02, .45, 'noir', 0, 'entreeSas'); box(.05, .05, .7, .98, 1.36, .45, V, 0, 'linteauS'); bouche(2, .5, '+x', False, .5, None)
    for s in (-1, 1): box(.54, .09, .06, 1.25, Ys - .05, .5 + s * .69, N, 0, 'acrotere'); box(.06, .09, 1.34, 1.25 + s * .24, Ys - .05, .5, N, 0, 'acrotere'); box(.16, .14, .1, 1.25, Ys, rz + s * .36 if s < 0 else 1.1, N, 0, 'ancrageH')
    box(.1, .06, .3, 1.25, 1.66, 1.24, N, 0, 'ancrageH'); grille_toit(1.25, Ys, .12, .32, .46, 4, 'z'); box(.3, .7, .02, 1.25, B + .2, 1.205, F, .006, 'porteS'); box(.05, .05, .02, 1.35, B + .55, 1.22, N, 0, 'poigneeS')
    # ---- F. arrière : salle des machines, alimentation de l'aimant
    Yr = B + 1.15; box(1.7, 1.15, 1.0, -.85, B, -1.15, C, .05, 'salle'); box(1.72, .1, 1.02, -.85, B + .86, -1.15, V, 0, 'bandeSalle'); box(1.74, .12, 1.04, -.85, B, -1.15, N, 0, 'plintheM'); box(1.74, .02, 1.04, -.85, Yr, -1.15, N, 0, 'toitSalle')
    for s in (-1, 1): box(1.78, .12, .07, -.85, Yr - .02, -1.15 + s * .5, N, 0, 'acrotere'); box(.07, .12, .96, -.85 + s * .855, Yr - .02, -1.15, N, 0, 'acrotere')
    ventilo(-.42, Yr + .02, -1.15, .28, 1); box(.5, .2, .5, -1.25, Yr + .02, -1.15, F, .03, 'groupeS'); ouies(-1.25, Yr + .12, -.89, 2, 'x', .36)
    box(.86, .46, .03, -1.05, B + .34, -.645, N, .006, 'cadreVs'); box(.78, .38, .03, -1.05, B + .38, -.638, 'cyan', 0, 'vitreSalle'); [box(.035, .4, .035, -1.05 + q, B + .37, -.63, N, 0, 'meneauS') for q in (-.13, .13)]; box(.36, .74, .02, -.3, B + .1, -.64, F, .006, 'porteM'); box(.05, .05, .03, -.2, B + .46, -.63, N, 0, 'poigneeM'); ouies(-.85, B + .5, -1.655, 4, 'x', .9)
    tx, tz = .75, -1.2; box(.86, .06, .76, tx, B, tz, N, .01, 'socleTr'); box(.8, .64, .5, tx, B + .06, tz, F, .04, 'transfo'); [box(.03, .5, .7, tx - .33 + k * .11, B + .12, tz, N, 0, 'ailetteTr') for k in range(7)]
    for k in range(3): x = tx - .25 + k * .25; cyl(.05, .3, x, B + .7, tz, 'orange', 10, .005, 'isolant'); [cyl(.085, .035, x, B + .74 + j * .08, tz, 'orange', 12, 0, 'jupeI') for j in range(3)]; cyl(.025, .08, x, B + 1.0, tz, 'acierC', 8, 0, 'borneI')
    conduite([(tx, B + .5, tz + .35), (tx, B + .5, -.35), (tx, dy, -.35), (tx, dy, -.08)], .045, 'orange', 'cableAimant'); conduite([(0, B + .3, -1.2), (.36, B + .3, -1.2)], .04, N, 'cableSalle'); voyant(tx + .2, B + .55, tz + .26)
    hachures((.3, .98), (.92, .98), .1, B + .006)
    qx, qz = .5, 1.6; box(.4, .58, .26, qx, B, qz, N, .02, 'pupitreF'); enveloppe([(qx + ax * .24, B + yy, qz + z) for ax in (-1, 1) for yy, z in ((.58, -.15), (.58, .18), (.82, -.15), (.66, .18))], C, 'tetePupitre'); poutre((qx, B + .785, qz - .08), (qx, B + .71, qz + .1), .34, .015, 'cyan', 'ecranPupitre'); sphere(.028, qx + .2, B + .73, qz + .08, 'rouge', 8, 5, 'arretU')


# ---- banc de batteries (24/12) : 3 x 3 ; mât de raccordement au centre exact, là où le jeu attache le câble
def n_batteries_bloc():
    """banc de batteries, ébauche : deux baies de cellules, jauges, barres de cuivre, onduleur, transformateur, mât"""
    B = socleC(2.86, 2.86); J, N, C, F = 'jaune', 'graphite', 'coque', 'coqueF'; lot = _lotM; H = 1.62; zr = .46
    for s in (-1, 1):
        x = s * .78
        for q in (-1, 1): box(.07, H - .1, 1.38, x + q * .54, B, zr, C, 0, 'flancB')
        box(1.16, .1, 1.4, x, B + H - .1, zr, C, .02, 'toitB'); box(1.18, .07, 1.42, x, B + H - .24, zr, J, 0, 'bandeB'); box(1.02, H - .1, .5, x, B, zr - .42, N, 0, 'fondB')
        for k in range(4):
            y = B + .06 + k * .33; box(1.02, .04, .8, x, y - .04, zr + .2, N, 0, 'etagere')
            for i in range(5): cyl(.085, .23, x - .4 + i * .2, y, zr + .46, J, 12, .01, 'cellule'); cyl(.035, .025, x - .4 + i * .2, y + .23, zr + .46, 'acierC', 8, 0, 'borne')
        xl = s * .235; box(.07, 1.32, .03, xl, B + .04, zr + .71, N, 0, 'fondJauge')
        for k in range(4): lot([box(.045, .26, .02, xl, B + .07 + k * .33, zr + .735, 'lumVerte', 0, 'segJauge')], vide('NiveauB%d' % (k + (0 if s < 0 else 4)), xl, B + .07 + k * .33, zr + .735), 'jaugeP')
        ventilo(x, B + H, zr + .3, .27, 1 if s < 0 else 2)
        box(.05, .05, .5, x, B + H + .1, .06, 'cuivre', 0, 'barreB'); box(.1, .12, .1, x, B + H, .22, N, 0, 'isolB')
    yb = B + H + .1
    box(1.62, .05, .05, 0, yb, -.17, 'cuivre', 0, 'collecteur'); box(.044, .6, .044, -.72, yb - .57, -.17, 'cuivre', 0, 'descente'); box(.05, .05, .5, -.72, yb - .6, -.4, 'cuivre', 0, 'descente')
    # arrière : onduleur, gaine, transformateur
    box(1.2, 1.2, .8, -.72, B, -.93, C, .04, 'onduleur'); box(1.22, .07, .82, -.72, B + .95, -.93, 'bleu', 0, 'bandeO'); box(.5, .3, .02, -.72, B + .5, -1.34, 'cyan', 0, 'ecranO')
    box(.4, .16, .2, .04, B + .2, -.93, N, 0, 'gaineO'); box(.96, .74, .66, .74, B, -.93, F, .04, 'transfoB')
    for k in range(3): cyl(.07, .28, .48 + k * .26, B + .74, -.93, 'orange', 12, .01, 'isolantT'); tube([(.48 + k * .26, B + 1.02, -.93), (.3 + k * .13, 1.75, -.5), ((k - 1) * .22, 2.44, 0)], .018, N, 'cableT')
    # mât
    cyl(.055, 2.2, 0, B, 0, N, 12, 0, 'mat'); box(.62, .07, .08, 0, 2.3, 0, N, 0, 'traverseM'); [cyl(.045, .14, k * .22, 2.37, 0, 'orange', 10, 0, 'isolantM') for k in (-1, 0, 1)]
    box(.26, .5, .2, 0, B, 1.12, N, .02, 'pupitreB'); poutre((0, .8, 1.02), (0, .7, 1.24), .24, .03, 'cyan', 'ecranB')
    for k in range(4): lot([box(.1, .1, .1, 0, yb - .025, -.17, 'cyan', .02, 'impulsion')], vide('FluxB%d' % k, 0, yb + .025, -.17), 'fluxP')

SOL_T = .4538; SOL_L = 1.7
def _sol(u, d=0, x=0, z=0, y=0):
    """point de la table d'un panneau : u de 0 (bord bas, devant) à 1 (bord haut, derrière), d au-dessus de la surface"""
    c, s = math.cos(SOL_T), math.sin(SOL_T); return (x, y + .42 + u * SOL_L * s + d * c, z + SOL_L * c * (.5 - u) + d * s)
def _table_sol(x, z, y):
    N, C = 'graphite', 'coque'
    for q in (-.55, .55):
        a, b = _sol(.12, 0, x + q, z, y), _sol(.86, 0, x + q, z, y)
        for p in (a, b): box(.08, p[1] - y, .08, x + q, y, p[2], N, 0, 'piedS'); box(.22, .05, .22, x + q, y, p[2], C, 0, 'plotS')
        poutre((x + q, y + .1, a[2]), (x + q, b[1] - .1, b[2]), .05, .05, N, 'jambeS')
    for u in (.2, .8): p = _sol(u, 0, x, z, y); box(1.98, .06, .06, x, p[1] - .005, p[2], N, 0, 'panneS')
    for q in (-.495, .495):
        poutre(_sol(.01, .06, x + q, z, y), _sol(.99, .06, x + q, z, y), .95, .05, C, 'cadreS'); poutre(_sol(.035, .09, x + q, z, y), _sol(.965, .09, x + q, z, y), .87, .02, 'bleuF', 'cellules')
        poutre(_sol(.035, .102, x + q, z, y), _sol(.965, .102, x + q, z, y), .02, .012, C, 'joint')
        for u in (.265, .5, .735): poutre(_sol(u - .006, .102, x + q, z, y), _sol(u + .006, .102, x + q, z, y), .87, .012, C, 'joint')

def n_solaire_bloc():
    """champ solaire, ébauche : échantillon de 6 x 5 (deux rangées de trois panneaux), face au soleil du jeu (+z)"""
    N, C, J = 'graphite', 'coque', 'jaune'; y = .1; box(5.9, .1, 4.9, 0, 0, 0, 'beton', .03, 'sol')
    for r, z in enumerate((-1.5, 1.5)):
        for x in (-2, 0, 2): _table_sol(x, z, y)
        # chemin de câbles, coffret de rangée
        box(5.6, .1, .16, .1, y, z - .9, N, 0, 'cheminC'); box(.62, .75, .26, -2.5, y + .1, z - .86, C, .03, 'coffretR'); box(.64, .06, .28, -2.5, y + .68, z - .86, 'bleu', 0, 'bandeR')
        # robot de nettoyage : poutre en travers de la table, brosse, moteur ; il roule sur les deux bords
        o = []
        a, b = _sol(-.02, .2, -2.8, z, y), _sol(1.02, .2, -2.8, z, y); o += [poutre(a, b, .2, .1, J, 'corpsN')]; o += [poutre(_sol(.02, .16, -2.62, z, y), _sol(.98, .16, -2.62, z, y), .12, .12, 'bleu', 'brosseN')]
        for u in (-.02, 1.02): p = _sol(u, .13, -2.8, z, y); o += [box(.3, .2, .14, -2.76, p[1] - .1, p[2], N, .02, 'chariotN')]
        _lotM(o, vide('NettoieS%d' % r, -2.8, y, z), 'nettoieP')
    box(.16, .1, 3.0, -2.8, y, -.9, N, 0, 'collecteurS'); cyl(.05, 2.2, -2.8, y, -2.3, N, 10, 0, 'matS'); box(.08, .07, .5, -2.8, 2.2, -2.3 + .1, N, 0, 'traverseMS'); [cyl(.045, .14, -2.8, 2.27, -2.38 + k * .17, 'orange', 10, 0, 'isolantS') for k in range(3)]


def n_batteries():
    """banc de batteries (même agencement que l'ébauche) ; un segment de jauge (NiveauB0) et une impulsion (FluxB0), copiés par le jeu"""
    PAL.update(jaugeV=('#35d863', .4, 0, '#12b044', .9)); B = socleC(2.86, 2.86); J, N, C, F = 'jaune', 'graphite', 'coque', 'coqueF'; lot = _lotM; H = 1.62; zr = .46
    for s in (-1, 1):
        x = s * .78
        for q in (-1, 1): box(.07, H - .1, 1.38, x + q * .54, B, zr, C, 0, 'flancB'); [box(.012, 1.0, .1, x + q * .58, B + .2, zr - .4 + j * .3, F, 0, 'nervureB') for j in range(4)]
        box(1.16, .1, 1.4, x, B + H - .1, zr, C, .02, 'toitB'); box(1.18, .07, 1.42, x, B + H - .24, zr, J, 0, 'bandeB'); box(1.02, H - .1, .5, x, B, zr - .42, N, 0, 'fondB'); box(1.17, .06, 1.41, x, B, zr, N, 0, 'plintheB')
        for k in range(4):
            y = B + .06 + k * .33; box(1.02, .04, .8, x, y - .02, zr + .2, N, 0, 'etagere')
            for i in range(5): xc = x - .4 + i * .2; cyl(.085, .22, xc, y + .02, zr + .46, J, 10, 0, 'cellule'); cyl(.095, .03, xc, y + .04, zr + .46, N, 10, 0, 'bagueC'); cyl(.035, .025, xc, y + .24, zr + .46, 'acierC', 6, 0, 'borne')
            box(.9, .012, .03, x, y + .262, zr + .46, 'cuivre', 0, 'barrette')
        # grille de protection : cadre, barreaux, serrure
        zg = zr + .655
        for q in (-1, 1): box(.04, 1.27, .04, x + q * .48, B + .07, zg, N, 0, 'cadreG')
        [box(.96, .035, .035, x, y, zg, N, 0, 'traverseG') for y in (B + .07, B + 1.3)]; [cyl(.011, 1.24, x - .3 + i * .2, B + .08, zg, 'acierC', 6, 0, 'barreau') for i in range(4)]
        xl = s * .235; box(.075, 1.31, .03, xl, B + .06, zr + .705, N, 0, 'fondJauge'); [box(.085, .012, .046, xl, B + .06 + k * .327, zr + .71, C, 0, 'cranJ') for k in range(5)]
        ventilo(x, B + H, zr + .3, .27, 1 if s < 0 else 2)
        box(.042, .042, .42, x, B + H + .104, .05, 'cuivre', 0, 'barreB'); box(.15, .17, .15, x, B + H, .24, N, .01, 'isolB'); ouies(x, B + .9, zr - .7, 3, 'x', .7)
    lot([box(.05, .25, .02, -.235, B + .1, zr + .73, 'jaugeV', 0, 'segJauge')], vide('NiveauB0', -.235, B + .1, zr + .73), 'jaugeP')
    yb = B + H + .1
    box(1.62, .05, .05, 0, yb, -.17, 'cuivre', 0, 'collecteur'); box(.044, .6, .044, -.72, yb - .57, -.17, 'cuivre', 0, 'descente'); box(.05, .05, .5, -.72, yb - .6, -.4, 'cuivre', 0, 'descente'); box(.12, .1, .06, -.72, yb - .5, -.215, N, 0, 'isolB'); [box(.09, .1, .09, q * .38, yb - .1, -.17, N, 0, 'isolB') for q in (-1, 1)]
    # onduleur
    ox, oz = -.72, -.93; box(1.2, 1.2, .8, ox, B, oz, C, .04, 'onduleur'); box(1.22, .07, .82, ox, B + .95, oz, 'bleu', 0, 'bandeO'); box(1.21, .08, .81, ox, B, oz, N, 0, 'plintheO'); box(.54, .34, .02, ox - .2, B + .48, oz - .405, N, 0, 'cadreO'); box(.46, .26, .02, ox - .2, B + .52, oz - .415, 'cyan', 0, 'ecranO'); ouies(ox + .32, B + .62, oz - .4, 4, 'x', .34); ouies(ox - .6, B + .55, oz, 4, 'z', .5); box(.8, .05, .5, ox, B + 1.2, oz - .08, N, .01, 'grilleO'); [voyant(ox - .4 + k * .16, B + .36, oz - .38) for k in range(2)]
    # gaine, transformateur, câbles, mât
    box(.4, .16, .2, .04, B + .2, oz, N, 0, 'gaineO'); tx = .74; box(.96, .06, .74, tx, B, oz, N, .01, 'socleT'); box(.9, .68, .5, tx, B + .06, oz, F, .04, 'transfoB'); [box(.03, .52, .66, tx - .36 + k * .12, B + .13, oz, N, 0, 'ailetteT') for k in range(7)]
    for k in range(3):
        x = .48 + k * .26; cyl(.045, .28, x, B + .74, oz, 'orange', 8, 0, 'isolantT'); [cyl(.075, .03, x, B + .77 + j * .075, oz, 'orange', 10, 0, 'jupeT') for j in range(3)]; tube([(x, B + 1.02, oz), (.3 + k * .13, 1.75, -.5), ((k - 1) * .22, 2.36, -.03)], .018, N, 'cableT')
    cyl(.055, 2.1, 0, B, 0, N, 12, 0, 'mat'); cyl(.11, .05, 0, B, 0, 'acierC', 12, 0, 'embaseMat'); box(.62, .07, .08, 0, 2.3, 0, N, 0, 'traverseM')
    for k in (-1, 0, 1): cyl(.03, .16, k * .22, 2.37, 0, 'orange', 8, 0, 'isolantM'); [cyl(.055, .025, k * .22, 2.39 + j * .06, 0, 'orange', 10, 0, 'jupeM') for j in range(2)]
    box(.26, .5, .2, 0, B, 1.1, N, .02, 'pupitreB'); poutre((0, .8, 1.0), (0, .7, 1.22), .24, .03, 'cyan', 'ecranB')
    lot([box(.09, .09, .09, 0, yb - .02, -.17, 'cyan', .015, 'impulsion')], vide('FluxB0', 0, yb + .025, -.17), 'fluxP')
    hachures((-1.2, 1.3), (-.35, 1.3), .12, B + .006); hachures((.35, 1.3), (1.2, 1.3), .12, B + .006)

def n_panneau():
    """panneau solaire 2 x 2 répété par le champ : deux modules face au soleil (+z), pieds, chemin de câbles continu d'un panneau au suivant"""
    N, C = 'graphite', 'coque'
    for q in (-.55, .55):
        a, b = _sol(.12, 0, q), _sol(.86, 0, q)
        for p in (a, b): box(.08, p[1], .08, q, 0, p[2], N, 0, 'piedS'); box(.22, .05, .22, q, 0, p[2], C, .01, 'plotS')
        poutre((q, .1, a[2]), (q, b[1] - .1, b[2]), .05, .05, N, 'jambeS')
    for u in (.2, .8): p = _sol(u); box(1.98, .06, .06, 0, p[1] - .005, p[2], N, 0, 'panneS')
    for q in (-.495, .495):
        poutre(_sol(.01, .06, q), _sol(.99, .06, q), .95, .05, C, 'cadreS'); poutre(_sol(.035, .09, q), _sol(.965, .09, q), .87, .02, 'bleuF', 'cellules'); poutre(_sol(.035, .102, q), _sol(.965, .102, q), .018, .01, C, 'joint')
        for u in (.19, .345, .5, .655, .81): poutre(_sol(u - .005, .099, q), _sol(u + .005, .099, q), .872, .01, C, 'joint')
        p = _sol(.7, .0, q); box(.2, .1, .12, q, p[1] - .06, p[2], N, 0, 'boiteJ'); tube([(q + .06, p[1] - .02, p[2]), (q + .06, .5, -.62), (q + .06, .08, -.7)], .014, N, 'cableJ')
    box(2.0, .1, .14, 0, 0, -.74, N, 0, 'cheminC'); [box(.03, .11, .15, x, 0, -.74, F_, 0, 'attacheC') for x in (-.7, 0, .7) for F_ in ('coqueF',)]

def n_solcoffret():
    """coffret de rangée, dans le repère du premier panneau de la rangée"""
    x, z = -.45, -.88; box(.66, .06, .3, x, 0, z, 'graphite', 0, 'socleR'); box(.62, .74, .24, x, .06, z, 'coque', .03, 'coffretR'); box(.64, .06, .26, x, .64, z, 'bleu', 0, 'bandeR'); box(.68, .04, .3, x, .8, z, 'graphite', .01, 'toitR'); ouies(x - .12, .4, z - .12, 3, 'x', .26); box(.012, .5, .01, x + .08, .1, z - .123, 'graphite', 0, 'jointR'); box(.03, .1, .03, x + .14, .34, z - .125, 'graphite', 0, 'poigneeR'); voyant(x + .22, .54, z - .1); tube([(x - .2, .2, z + .1), (x - .2, .12, z + .16)], .03, 'orange', 'cableR')

def n_solmat():
    """mât de raccordement du champ, dans le repère du premier panneau ; isolateur du milieu en (-.78, 2.36, -.95)"""
    x, z = -.78, -.95; N = 'graphite'; cyl(.1, .05, x, 0, z, 'acierC', 12, 0, 'embaseS'); cyl(.045, 2.15, x, 0, z, N, 12, 0, 'matS'); box(.4, .06, .07, x, 2.13, z, N, 0, 'traverseMS'); poutre((x, 1.9, z), (x + .16, 2.14, z), .03, .03, N, 'jambeMS')
    for k in (-1, 0, 1): cyl(.028, .16, x + k * .15, 2.19, z, 'orange', 8, 0, 'isolantS'); [cyl(.05, .025, x + k * .15, 2.21 + j * .06, z, 'orange', 10, 0, 'jupeS') for j in range(2)]
    tube([(x + .045, 2.1, z), (x + .06, 1.2, z), (x + .09, .72, z + .02), (x + .14, .62, z + .05)], .02, 'orange', 'cableMS')

def n_solrobot():
    """robot de nettoyage : origine au bord gauche de la rangée (x = 0), z au centre du panneau ; il avance en +x"""
    N, J = 'graphite', 'jaune'; poutre(_sol(-.02, .24), _sol(1.02, .24), .2, .09, J, 'corpsN'); poutre(_sol(.3, .295), _sol(.7, .295), .15, .02, 'bleuF', 'celluleN'); poutre(_sol(.02, .172, .19), _sol(.98, .172, .19), .1, .1, 'bleu', 'brosseN')
    for k in range(9): poutre(_sol(.05 + k * .108, .172, .19), _sol(.07 + k * .108, .172, .19), .125, .125, 'coque', 'poilsN')
    for u in (-.02, 1.02):
        p = _sol(u, .17); box(.36, .17, .1, .06, p[1] - .085, p[2], N, .02, 'chariotN'); [cyl(.05, .11, x, p[1] - .1, p[2] - .055, 'acierC', 10, 0, 'galetN', 'z') for x in (-.06, .18)]
    p = _sol(1.0, .3); cyl(.035, .06, 0, p[1], p[2], 'orange', 8, 0, 'feuN')


# ================================================================ centrale à vapeur, ébauche (7 × 7) : chaudière à grille mobile, ballon, turbine, condenseur, filtre à fumées
def n_vapeur_bloc():
    """charbon à l'ouest -> sas -> grille mobile dans le foyer vitré -> cendres dans la benne ; l'eau (bleu) monte par les tubes au ballon,
       la vapeur descend à la turbine, se condense et repart ; les fumées passent le filtre puis la cheminée. Vides : GrainF (NoirF, BraiseF, CendreF), GrilleF, FlammeF0..4, Turbine, Helice1/2"""
    PAL.update(cendre=('#8f8b84', .95, 0)); B = socleC(6.86, 6.86); C, F, N, J = 'coque', 'coqueF', 'graphite', 'orange'; lot = _lotM; Yg = .72; zc = -.575; dalles(6.3, 6.3, B)
    # A. sas : le charbon entre au niveau du tapis et passe droit sur la grille
    box(.94, 1.62, 1.6, -2.45, B, 0, C, .04, 'sas'); box(.96, .1, 1.62, -2.45, B + 1.36, 0, J, 0, 'bandeSas'); bouche(-3.5, 0, '-x', True, .6, None)
    # B. foyer : murs, sole, fenêtre en façade ; briques au fond
    box(3.2, .3, 1.85, -.4, B, zc, N, .02, 'soubassement'); box(3.2, 1.33, .12, -.4, B + .3, -1.44, C, 0, 'murFond'); box(2.96, 1.2, .06, -.4, B + .32, -1.35, 'briqueF', 0, 'briques')
    box(.12, 1.33, 1.73, -1.94, B + .3, -.515, C, 0, 'murG'); box(.12, .95, 1.73, 1.14, B + .68, -.515, C, 0, 'murD'); [box(.12, .38, .35, 1.14, B + .3, z, C, 0, 'murDb') for z in (-1.205, .175)]
    box(3.24, .28, 1.9, -.4, 1.85, zc, C, .03, 'voute'); box(3.28, .09, 1.94, -.4, 1.93, zc, J, 0, 'bandeF')
    box(3.08, .12, .1, -.4, B + .3, .3, C, 0, 'allege'); [box(.09, 1.2, .1, x, B + .42, .3, N, 0, 'montantF') for x in (-1.84, -1.12, -.4, .32, 1.04)]
    # grille mobile : deux tambours, barreaux (GrilleF avance d'un pas de 0,2 et recommence : tous pareils, bouts cachés)
    for x in (-1.8, 1.0): cyl(.1, 1.5, x, Yg - .13, -1.3, N, 14, 0, 'tambourG', 'z')
    lot([box(.15, .05, 1.52, -1.72 + k * .2, Yg - .05, -.54, 'acier', 0, 'barreau') for k in range(14)], vide('GrilleF', 0, 0, 0), 'grilleP')
    g = vide('GrainF', -1.7, Yg + .07, 0)
    for n, m in (('NoirF', 'charbon'), ('BraiseF', 'braise'), ('CendreF', 'cendre')): v = vide(n, -1.7, Yg + .07, 0); lot([roc(.12 if n != 'CendreF' else .085, -1.7, Yg + .07, 0, m, seed=5, sub=1, nom='grain')], v, 'g' + n); enfant(v, g)
    for k in range(5): x, z = -.95 + k * .38, (-.95, -.6, -.85, -.5, -.9)[k]; lot([tour([(0, 0), (.13, .1), (.1, .3), (0, .72)], x, Yg + .02, z, 'braise', 7, 'flammeE'), tour([(0, 0), (.07, .08), (.05, .2), (0, .45)], x + .07, Yg + .02, z + .09, 'chaud', 6, 'flammeI')], vide('FlammeF%d' % k, x, Yg + .02, z), 'flammeP')
    # cendres : goulotte et benne sur roues
    poutre((1.05, Yg - .06, zc + .06), (1.62, .58, zc + .06), .9, .04, N, 'goulotte')
    bx, bz = 1.92, zc + .06; box(.76, .05, .94, bx, .31, bz, J, 0, 'fondBenne'); [box(.05, .3, 1.0, bx + s * .39, .3, bz, J, 0, 'paroiBenne') for s in (-1, 1)]; [box(.74, .3, .05, bx, .3, bz + s * .475, J, 0, 'paroiBenne') for s in (-1, 1)]
    box(.72, .16, .89, bx, .345, bz, 'cendre', 0, 'tasCendre'); [cyl(.08, .06, bx + sx * .25, .3, bz + sz * .56 - .03, N, 12, 0, 'roueBenne', 'z') for sx in (-1, 1) for sz in (-1, 1)]
    # C. chaudière au-dessus du foyer : corps, tubes d'eau en façade, ballon
    box(2.2, 1.4, 1.35, -.4, 2.1, -.8, C, .04, 'corpsCh'); box(2.24, .09, 1.39, -.4, 3.2, -.8, J, 0, 'bandeCh'); cyl(.09, 2.3, -1.55, 2.24, .1, 'bleu', 14, 0, 'collecteurE', 'x')
    for k in range(9): x = -1.36 + k * .24; conduite([(x, 2.24, .1), (x, 3.45, .1), (x, 3.76, -.22)], .05, 'bleu', 'tubeE')
    cyl(.38, 2.9, -1.85, 3.88, -.42, C, 24, .04, 'ballon', 'x'); [cyl(.4, .1, x, 3.88, -.42, N, 24, 0, 'cercleB', 'x') for x in (-1.5, -.45, .6)]; [box(.2, .4, .6, x, 3.45, -.55, N, 0, 'berceauB') for x in (-1.2, .4)]
    # D. vapeur : du ballon à la turbine
    conduite([(.7, 4.2, -.42), (.7, 4.55, -.42), (1.45, 4.55, -.42), (1.45, 2.05, -.42), (1.45, 2.05, 2.1), (1.45, 1.55, 2.1)], .11, C, 'vapeur'); poutre((1.45, B, .85), (1.45, 1.96, .85), .1, .1, N, 'piedV'); cyl(.17, .08, 1.45, 3.0, -.42, J, 16, 0, 'brideV'); tore(.17, .025, 1.45, 2.05, 1.3, J, 16, 5, 'volantV', 'z')
    # E. turbine (rotor visible par le dessus et l'avant), alternateur, transformateur
    ty, tz = B + .95, 2.1; box(3.7, .38, 1.15, .95, B, tz, F, .02, 'massif'); box(2.3, .5, 1.1, .5, B + .37, tz, C, .02, 'carterBas'); box(2.34, .07, 1.14, .5, B + .78, tz, J, 0, 'bandeT')
    t = vide('Turbine', .5, ty, tz); L = [cyl(.075, 2.75, -.75, ty, tz, 'acierC', 12, 0, 'arbre', 'x')]
    for k in range(7):
        r = .47 - k * .04; x = -.4 + k * .27; L.append(cyl(r * .72, .08, x - .04, ty, tz, N, 20, 0, 'disque', 'x'))
        for j in range(14): a = j * math.pi / 7; L.append(poutre((x, ty + r * .66 * math.cos(a), tz + r * .66 * math.sin(a)), (x, ty + r * math.cos(a), tz + r * math.sin(a)), .1, .06, 'acierC', 'aube'))
    lot(L, t, 'rotorT')
    for a0, a1 in ((90, 118), (118, 146), (146, 174)):                    # quart arrière du carter
        P = lambda a: (tz + .53 * math.cos(math.radians(a)), ty + .53 * math.sin(math.radians(a))); (z0, y0), (z1, y1) = P(a0), P(a1); poutre((.5, y0, z0), (.5, y1, z1), 2.26, .05, C, 'carterHaut')
    box(.32, .3, .32, 1.45, ty + .4, tz, C, .02, 'admission')
    cyl(.42, .85, 1.85, ty, tz, C, 24, .03, 'alternateur', 'x'); cyl(.435, .12, 2.4, ty, tz, J, 24, 0, 'bandeAlt', 'x'); box(.7, .34, .62, 2.27, B + .37, tz, N, 0, 'berceauAlt')
    gx, gz = 2.75, .55; box(.85, .75, .6, gx, B, gz, F, .03, 'transfo'); box(.4, .2, .3, 2.3, ty + .34, tz, N, 0, 'boiteAlt')
    for k in range(3): x = gx - .26 + k * .26; cyl(.045, .3, x, B + .74, gz, J, 10, 0, 'borne'); tube([(x, B + 1.03, gz), (x - .1, 1.75, 1.2), (2.2 + k * .1, ty + .5, tz)], .02, N, 'cableT')
    # F. condenseur : la vapeur détendue y redevient eau ; bassin et arrivées d'eau en bleu, deux ventilateurs
    cx, cz = -2.2, 2.2; box(1.95, .3, 1.95, cx, B, cz, 'bleu', .02, 'bassin'); box(1.75, 1.15, 1.75, cx, B + .29, cz, C, .03, 'condenseur'); box(1.79, .09, 1.79, cx, B + 1.2, cz, 'bleu', 0, 'bandeC')
    for k in (1, 2): z = cz - 1.29 + k * .86; ventilo(cx, B + 1.43, z, .36, k); vide('FumeeV%d' % k, cx, B + 1.75, z)
    cyl(.3, .66, -1.35, ty, tz, C, 20, 0, 'echappement', 'x'); cyl(.35, .08, -.98, ty, tz, N, 20, 0, 'brideEch', 'x')
    for a, b in (((cx, YC, cz + .9), (cx, YC, 3.46)), ((cx - .9, YC, cz), (-3.46, YC, cz))): conduite([a, b], .1, 'bleu', 'arriveeE')
    cyl(.17, .08, cx, YC, 3.42, 'bleu', 16, 0, 'brideE', 'z'); cyl(.17, .08, -3.5, YC, cz, 'bleu', 16, 0, 'brideE', 'x')
    # pompe : l'eau condensée remonte au ballon
    box(.5, .1, .36, -1.75, B, .98, N, 0, 'socleP'); cyl(.14, .46, -1.98, .47, .98, 'bleu', 16, 0, 'pompeV', 'x'); conduite([(-1.62, .47, 1.34), (-1.62, .47, .98)], .07, 'bleu', 'eauP')
    conduite([(-1.95, .47, .98), (-2.2, .47, .98), (-2.2, 2.2, .98), (-2.2, 2.2, -.42), (-2.2, 3.88, -.42), (-1.8, 3.88, -.42)], .07, 'bleu', 'eauRetour')
    # G. fumées : filtre à poussières sur pieds, ventilateur, cheminée
    fx, fz = -.5, -2.55; box(.8, .6, .75, -.4, 2.45, -1.7, N, 0, 'carneau'); box(2.1, 1.5, 1.1, fx, 1.35, fz, C, .03, 'filtre'); box(2.14, .09, 1.14, fx, 2.55, fz, J, 0, 'bandeFi')
    for s in (-1, 1):
        enveloppe([(fx + s * .5 + a * .48, 1.36, fz + b * .5) for a in (-1, 1) for b in (-1, 1)] + [(fx + s * .5 + a * .12, .75, fz + b * .12) for a in (-1, 1) for b in (-1, 1)], F, 'tremieFi'); cyl(.13, .55, fx + s * .5, B, fz, N, 12, 0, 'futPoussiere')
        for q in (-1, 1): box(.1, 1.16, .1, fx + s * .98, B, fz + q * .48, N, 0, 'piedFi')
    conduite([(.5, 2.1, fz), (2.35, 2.1, fz)], .2, N, 'gaineF')
    tour([(0, 0), (.6, 0), (.6, .3), (.48, .36), (.36, 6.0), (.3, 6.0), (.3, 5.8), (0, 5.8)], 2.35, B, fz, C, 26, 'cheminee'); cyl(.385, .5, 2.35, B + 5.4, fz, N, 24, 0, 'bagueCh'); [cyl(r, .1, 2.35, B + y, fz, J, 24, 0, 'cercleCh') for r, y in ((.42, 4.2), (.44, 3.5))]
    vide('Fumee0', 2.35, B + 6.05, fz)


def n_vapeur():
    """centrale à vapeur : même agencement et mêmes vides que l'ébauche (Verriere en plus : les vitres du foyer)"""
    PAL.update(cendre=('#8f8b84', .95, 0)); B = socleC(6.86, 6.86); C, F, N, J = 'coque', 'coqueF', 'graphite', 'orange'; lot = _lotM; Yg = .72; zc = -.575; dalles(6.4, 6.4, B, .9, .02); pi = math.pi; A = arrondi
    def cadran(x, y, z): cyl(.09, .07, x, y, z - .02, N, 18, .005, 'boitierC', 'z'); cyl(.074, .012, x, y, z + .045, 'blanc', 18, 0, 'cadranC', 'z'); poutre((x - .02, y - .02, z + .059), (x + .035, y + .035, z + .059), .012, .006, 'rouge', 'aiguilleC')
    def bride(x, y, z, r, axe, m='graphite', n=8):
        cyl(r, .05, x - (.025 if axe == 'x' else 0), y - (.025 if axe == 'y' else 0), z - (.025 if axe == 'z' else 0), m, 20, .006, 'brideV', axe)
    # A. sas : le charbon entre au niveau du tapis et passe droit sur la grille
    box(.94, 1.62, 1.6, -2.45, B, 0, C, .04, 'sas'); box(.96, .1, 1.62, -2.45, B + 1.36, 0, J, 0, 'bandeSas'); bouche(-3.5, 0, '-x', True, .6, None)
    # B. foyer : murs, sole, fenêtre en façade ; briques au fond
    box(3.2, .3, 1.85, -.4, B, zc, N, .02, 'soubassement'); box(3.2, 1.33, .12, -.4, B + .3, -1.44, C, 0, 'murFond'); box(2.96, 1.2, .06, -.4, B + .32, -1.35, 'briqueF', 0, 'briques')
    box(.12, 1.33, 1.73, -1.94, B + .3, -.515, C, 0, 'murG'); box(.12, .95, 1.73, 1.14, B + .68, -.515, C, 0, 'murD'); [box(.12, .38, .35, 1.14, B + .3, z, C, 0, 'murDb') for z in (-1.205, .175)]
    box(3.24, .28, 1.9, -.4, 1.85, zc, C, .03, 'voute'); box(3.28, .09, 1.94, -.4, 1.93, zc, J, 0, 'bandeF')
    box(3.08, .12, .1, -.4, B + .3, .3, C, 0, 'allege'); [box(.09, 1.2, .1, x, B + .42, .3, N, 0, 'montantF') for x in (-1.84, -1.12, -.4, .32, 1.04)]
    # grille mobile : deux tambours, barreaux (GrilleF avance d'un pas de 0,2 et recommence : tous pareils, bouts cachés)
    for x in (-1.8, 1.0): cyl(.1, 1.5, x, Yg - .13, -1.3, N, 14, 0, 'tambourG', 'z')
    lot([box(.15, .05, 1.52, -1.72 + k * .2, Yg - .05, -.54, 'acier', 0, 'barreau') for k in range(14)], vide('GrilleF', 0, 0, 0), 'grilleP')
    g = vide('GrainF', -1.7, Yg + .07, 0)
    for n, m in (('NoirF', 'charbon'), ('BraiseF', 'braise'), ('CendreF', 'cendre')): v = vide(n, -1.7, Yg + .07, 0); lot([roc(.12 if n != 'CendreF' else .085, -1.7, Yg + .07, 0, m, seed=5, sub=1, nom='grain')], v, 'g' + n); enfant(v, g)
    for k in range(5): x, z = -.95 + k * .38, (-.45, -.08, -.3, -.02, -.4)[k]; lot([tour([(0, 0), (.13, .1), (.1, .3), (0, .72)], x, Yg + .02, z, 'braise', 7, 'flammeE'), tour([(0, 0), (.07, .08), (.05, .2), (0, .45)], x + .07, Yg + .02, z + .09, 'chaud', 6, 'flammeI')], vide('FlammeF%d' % k, x, Yg + .02, z), 'flammeP')
    # cendres : goulotte et benne sur roues
    poutre((1.05, Yg - .06, zc + .06), (1.62, .58, zc + .06), .9, .04, N, 'goulotte')
    bx, bz = 1.92, zc + .06; box(.76, .05, .94, bx, .31, bz, J, 0, 'fondBenne'); [box(.05, .3, 1.0, bx + s * .39, .3, bz, J, 0, 'paroiBenne') for s in (-1, 1)]; [box(.74, .3, .05, bx, .3, bz + s * .475, J, 0, 'paroiBenne') for s in (-1, 1)]
    box(.72, .16, .89, bx, .345, bz, 'cendre', 0, 'tasCendre'); [cyl(.08, .06, bx + sx * .25, .3, bz + sz * .56 - .03, N, 12, 0, 'roueBenne', 'z') for sx in (-1, 1) for sz in (-1, 1)]
    # C. chaudière au-dessus du foyer : corps, tubes d'eau en façade, ballon
    box(2.2, 1.4, 1.35, -.4, 2.1, -.8, C, .04, 'corpsCh'); box(2.24, .09, 1.39, -.4, 3.2, -.8, J, 0, 'bandeCh'); cyl(.09, 2.3, -1.55, 2.24, .1, 'bleu', 14, 0, 'collecteurE', 'x')
    for k in range(9): x = -1.36 + k * .24; conduite([(x, 2.24, .1), (x, 3.45, .1), (x, 3.76, -.22)], .05, 'bleu', 'tubeE')
    cyl(.38, 2.7, -1.75, 3.88, -.42, C, 28, 0, 'ballon', 'x'); [sphere(.379, x, 3.88, -.42, C, 24, 12, 'fondBallon', (.5, 1, 1)) for x in (-1.75, .95)]; [cyl(.4, .1, x, 3.88, -.42, N, 24, 0, 'cercleB', 'x') for x in (-1.45, -.45, .55)]; [box(.2, .4, .6, x, 3.45, -.55, N, 0, 'berceauB') for x in (-1.2, .4)]
    # D. vapeur : du ballon à la turbine
    conduite(A([(.7, 4.2, -.42), (.7, 4.55, -.42), (1.45, 4.55, -.42), (1.45, 2.05, -.42), (1.45, 2.05, 2.1), (1.45, 1.55, 2.1)], .22), .11, C, 'vapeur'); poutre((1.45, B, .85), (1.45, 1.96, .85), .1, .1, N, 'piedV'); cyl(.17, .08, 1.45, 3.0, -.42, J, 16, 0, 'brideV'); cyl(.16, .2, 1.45, 2.05, 1.2, N, 18, .01, 'corpsVanne', 'z'); bride(1.45, 2.05, 1.17, .19, 'z'); bride(1.45, 2.05, 1.43, .19, 'z'); volantV(1.45, 2.18, 1.3)
    # E. turbine (rotor visible par le dessus et l'avant), alternateur, transformateur
    ty, tz = B + .95, 2.1; box(3.7, .38, 1.15, .95, B, tz, F, .02, 'massif'); box(2.3, .5, 1.1, .5, B + .37, tz, C, .02, 'carterBas'); box(2.34, .07, 1.14, .5, B + .78, tz, J, 0, 'bandeT')
    t = vide('Turbine', .5, ty, tz); L = [cyl(.075, 2.75, -.75, ty, tz, 'acierC', 12, 0, 'arbre', 'x')]
    for k in range(7):
        r = .47 - k * .04; x = -.4 + k * .27; L.append(cyl(r * .72, .08, x - .04, ty, tz, N, 20, 0, 'disque', 'x'))
        for j in range(16): a = j * pi / 8; c, q = math.cos(a), math.sin(a); L.append(enveloppe([(x + d, ty + h * r * c - d * e / .05 * q * .9 - w * q * .008, tz + h * r * q + d * e / .05 * c * .9 + w * c * .008) for h, e in ((.68, .02), (1, .045)) for d in (-.05, .05) for w in (-1, 1)], 'acierC', 'aube'))
    lot(L, t, 'rotorT')
    for a0, a1 in ((90, 118), (118, 146), (146, 174)):                    # quart arrière du carter
        P = lambda a: (tz + .53 * math.cos(math.radians(a)), ty + .53 * math.sin(math.radians(a))); (z0, y0), (z1, y1) = P(a0), P(a1); poutre((.5, y0, z0), (.5, y1, z1), 2.26, .05, C, 'carterHaut')
    box(.32, .3, .32, 1.45, ty + .4, tz, C, .02, 'admission')
    cyl(.42, .85, 1.85, ty, tz, C, 24, .03, 'alternateur', 'x'); cyl(.435, .12, 2.4, ty, tz, J, 24, 0, 'bandeAlt', 'x'); box(.7, .34, .62, 2.27, B + .37, tz, N, 0, 'berceauAlt')
    gx, gz = 2.75, .55; box(.6, .72, .5, gx, B + .06, gz, F, .03, 'transfo'); box(.4, .2, .3, 2.3, ty + .34, tz, N, 0, 'boiteAlt')
    for k in range(3): x = gx - .26 + k * .26; cyl(.035, .3, x, B + .74, gz, J, 12, 0, 'borne'); [cyl(.06, .03, x, B + .8 + q * .08, gz, J, 12, 0, 'jupeBorne') for q in range(3)]; tube([(x, B + 1.03, gz), (x - .1, 1.75, 1.2), (2.2 + k * .1, ty + .5, tz)], .02, N, 'cableT')
    # F. condenseur : la vapeur détendue y redevient eau ; bassin et arrivées d'eau en bleu, deux ventilateurs
    cx, cz = -2.2, 2.2; box(1.95, .3, 1.95, cx, B, cz, 'bleu', .02, 'bassin'); box(1.75, 1.15, 1.75, cx, B + .29, cz, C, .03, 'condenseur'); box(1.79, .09, 1.79, cx, B + 1.2, cz, 'bleu', 0, 'bandeC')
    for k in (1, 2): z = cz - 1.29 + k * .86; ventilo(cx, B + 1.43, z, .36, k); vide('FumeeV%d' % k, cx, B + 1.75, z)
    cyl(.3, .66, -1.35, ty, tz, C, 20, 0, 'echappement', 'x'); cyl(.35, .08, -.98, ty, tz, N, 20, 0, 'brideEch', 'x')
    for a, b in (((cx, YC, cz + .84), (cx, YC, 3.46)), ((cx - .9, YC, cz), (-3.46, YC, cz))): conduite([a, b], .1, 'bleu', 'arriveeE')
    cyl(.17, .08, cx, YC, 3.42, 'bleu', 16, 0, 'brideE', 'z'); cyl(.17, .08, -3.5, YC, cz, 'bleu', 16, 0, 'brideE', 'x')
    # pompe : l'eau condensée remonte au ballon
    box(.5, .1, .36, -1.75, B, .98, N, 0, 'socleP'); cyl(.14, .46, -1.98, .47, .98, 'bleu', 16, 0, 'pompeV', 'x'); conduite([(-1.62, .47, 1.34), (-1.62, .47, .98)], .07, 'bleu', 'eauP')
    conduite(A([(-1.95, .47, .98), (-2.2, .47, .98), (-2.2, 2.2, .98), (-2.2, 2.2, -.42), (-2.2, 3.88, -.42), (-1.95, 3.88, -.42)], .14), .07, 'bleu', 'eauRetour')
    # G. fumées : filtre à poussières sur pieds, ventilateur, cheminée
    fx, fz = -.5, -2.55; box(.8, .6, .75, -.4, 2.45, -1.7, N, 0, 'carneau'); box(2.1, 1.5, 1.1, fx, 1.35, fz, C, .03, 'filtre'); box(2.14, .09, 1.14, fx, 2.55, fz, J, 0, 'bandeFi')
    for s in (-1, 1):
        enveloppe([(fx + s * .5 + a * .48, 1.36, fz + b * .5) for a in (-1, 1) for b in (-1, 1)] + [(fx + s * .5 + a * .12, .75, fz + b * .12) for a in (-1, 1) for b in (-1, 1)], F, 'tremieFi'); cyl(.13, .5, fx + s * .5, B, fz, N, 12, 0, 'futPoussiere')
        for q in (-1, 1): box(.1, 1.16, .1, fx + s * .98, B, fz + q * .48, N, 0, 'piedFi')
    conduite([(.5, 2.1, fz), (2.35, 2.1, fz)], .2, N, 'gaineF')
    tour([(0, 0), (.6, 0), (.6, .3), (.48, .36), (.36, 6.0), (.3, 6.0), (.3, 5.8), (0, 5.8)], 2.35, B, fz, C, 26, 'cheminee'); cyl(.385, .5, 2.35, B + 5.4, fz, N, 24, 0, 'bagueCh'); [cyl(r, .1, 2.35, B + y, fz, J, 24, 0, 'cercleCh') for r, y in ((.42, 4.2), (.44, 3.5))]
    vide('Fumee0', 2.35, B + 6.05, fz)

    # ================ détails
    # A. sas : écluse rotative et son moteur, regard sur le toit, tôles rivetées
    box(.7, .05, 1.2, -2.45, B + 1.62, 0, N, .01, 'toitSas'); box(.4, .05, .5, -2.45, B + 1.67, -.2, F, .01, 'regardSas'); [cyl(.03, .04, -2.45 + a * .15, B + 1.71, -.2 + b * .2, N, 8, 0, 'ecrouSas') for a in (-1, 1) for b in (-1, 1)]
    cyl(.24, .12, -2.45, B + .72, -.91, N, 22, .01, 'flasqueEcl', 'z'); cyl(.15, .3, -2.45, B + .72, -1.2, 'bleu', 18, .015, 'moteurEcl', 'z'); cyl(.155, .05, -2.45, B + .72, -1.24, N, 18, 0, 'capotEcl', 'z'); box(.2, .5, .16, -2.45, B, -1.04, N, 0, 'consoleEcl')
    for z in (-.803, .803): [rivet(-2.85 + k * .2, B + y, z, 'z', .022) for k in range(5) for y in (.12, 1.28)]; box(.03, 1.2, .03, -2.15, B + .1, z, N, 0, 'nervureSas')
    ouies(-2.55, B + .75, .81, 4, 'x', .36)
    # B. foyer : vitres (vide Verriere), porte de décrassage, regards, jambages, soufflante sous la grille
    g = vide('Verriere', -.4, 1.2, .33); [enfant(box(.6, 1.17, .02, x, .65, .325, 'vitre', 0, 'verre'), g) for x in (-1.48, -.76, -.04, .68)]
    for x in (-1.84, -1.12, -.4, .32, 1.04): [cyl(.022, .03, x, y, .35, 'acierC', 8, 0, 'boulonF', 'z') for y in (.74, 1.24, 1.74)]
    box(3.1, .06, .05, -.4, 1.79, .33, N, 0, 'linteauF'); [rivet(-1.9 + k * .2, B + .36, .352, 'z', .02) for k in range(16)]
    for k in range(5): box(.09, 1.55, .08, -1.8 + k * .7, B + .02, -1.53, F, 0, 'jambageF')
    for z in (-1.2, -.3): cyl(.11, .06, 1.2, 1.42, z, N, 16, .008, 'regardF', 'x'); cyl(.075, .015, 1.255, 1.42, z, 'braise', 16, 0, 'verreRegard', 'x')
    box(.05, .06, 1.0, 1.215, 1.1, zc + .06, N, 0, 'linteauCendre'); [box(.05, .42, .05, 1.215, B + .3, zc + .06 + q * .49, N, 0, 'jambageCendre') for q in (-1, 1)]
    for q in (-1, 1): poutre((1.2, Yg + .02, zc + .06 + q * .44), (1.6, .68, zc + .06 + q * .44), .04, .14, N, 'joueGoulotte')
    box(.3, .3, .26, 1.0, B + .2, -1.6, F, .02, 'reducteurG'); cyl(.1, .26, .98, .57, -1.98, 'bleu', 16, .01, 'moteurG', 'z')
    sx, sz = -2.55, -1.95; cyl(.4, .3, sx - .15, B + .52, sz, F, 28, .015, 'volute', 'x'); cyl(.42, .05, sx - .17, B + .52, sz, N, 28, 0, 'joueVol', 'x'); cyl(.42, .05, sx + .12, B + .52, sz, N, 28, 0, 'joueVol', 'x')
    cyl(.24, .06, sx - .22, B + .52, sz, J, 22, 0, 'ouieVol', 'x'); cyl(.19, .02, sx - .235, B + .52, sz, 'noir', 22, 0, 'gueuleVol', 'x'); [box(.015, .025, .4, sx - .245, B + .43 + k * .08, sz, 'acierC', 0, 'grilleVol') for k in range(3)]
    cyl(.15, .34, sx + .2, B + .52, sz, 'bleu', 18, .015, 'moteurVol', 'x'); box(.8, .14, .5, sx + .1, B, sz, N, .01, 'socleVol'); box(.2, .24, .22, sx + .37, B + .13, sz, N, 0, 'berceauVol')
    conduite(A([(sx, B + .52, sz + .3), (sx, B + .52, -1.42), (-2.18, .66, -1.42), (-2.18, .66, -1.2), (-1.98, .66, -1.2)], .1), .1, F, 'airG')
    # benne : nervures, rebord, poignée
    for q in (-1, 1): box(.84, .04, .05, bx, .59, bz + q * .5, N, 0, 'rebordBenne'); box(.05, .038, .94, bx + q * .415, .59, bz, N, 0, 'rebordBenne'); [box(.04, .27, .03, bx + k * .2, .31, bz + q * .512, J, 0, 'nervureBenne') for k in (-1, 0, 1)]
    tube([(bx + .42, .5, bz - .2), (bx + .52, .5, bz - .2), (bx + .52, .5, bz + .2), (bx + .42, .5, bz + .2)], .02, N, 'poigneeBenne'); [roc(.1, bx + a, .5, bz + b, 'cendre', seed=k + 7, sub=1, nom='cendreB') for k, (a, b) in enumerate(((-.12, -.2), (.1, .06), (-.08, .24), (.16, -.3)))]
    # C. chaudière : passerelle et garde-corps, échelles, raidisseurs, trou d'homme, soupapes, niveau d'eau
    garde_corps([(1.18, -.98), (1.18, .33), (-1.98, .33)], 2.13, .42, J, .016); echelle(1.24, -1.24, B, 2.4, 'x', False, 'acierC'); echelle(.72, -1.16, 2.13, 3.62, 'x', False, 'acierC'); garde_corps([(-1.46, -.95), (-1.46, -1.43), (.66, -1.43)], 3.5, .36, J, .014)
    for y in (2.66, 3.08): box(2.24, .06, 1.39, -.4, y, -.8, N, 0, 'raidisseurCh')
    box(2.16, .05, .05, -.4, 2.86, .1, N, 0, 'lisseTubes'); cyl(.06, .05, -1.6, 2.24, .1, N, 14, 0, 'bouchonC', 'x'); bride(.72, 2.24, .1, .12, 'x'); [box(.08, .1, .1, x, 2.1, .1, N, 0, 'supportC') for x in (-1.45, -.4, .65)]
    cyl(.13, .05, 1.115, 3.88, -.42, N, 18, .006, 'trouHomme', 'x'); [cyl(.018, .02, 1.165, 3.88 + .095 * math.cos(a), -.42 + .095 * math.sin(a), 'acierC', 8, 0, 'boulonH', 'x') for a in [k * pi / 3 for k in range(6)]]
    for x in (-1.1, -.75): cyl(.05, .16, x, 4.24, -.42, N, 12, 0, 'piedSoupape'); cyl(.075, .2, x, 4.4, -.42, J, 14, .01, 'soupape'); conduite([(x, 4.48, -.46), (x, 4.48, -.7)], .035, N, 'echapSoupape')
    [box(.05, .05, .06, x, 3.88 + y, -.03, N, 0, 'priseNiveau') for x in (-.12,) for y in (-.16, .1)]; cyl(.03, .3, -.12, 3.7, .01, 'cyan', 12, 0, 'niveauEau'); cadran(.2, 3.92, -.04); bride(.7, 4.32, -.42, .17, 'y'); cyl(.13, .1, .7, 4.22, -.42, N, 16, 0, 'piquageV')
    bride(-2.2, 3.0, -.42, .11, 'y'); bride(-2.2, 1.95, .98, .11, 'y')
    # D. vapeur : brides et suspentes
    for y in (4.1, 2.45): bride(1.45, y, -.42, .16, 'y')
    box(.34, .05, .16, 1.45, 1.92, .85, N, 0, 'selleV'); box(.24, .04, .24, 1.45, B, .85, N, 0, 'platineV'); bride(1.45, 1.72, tz, .17, 'y')
    # E. turbine : boulons du plan de joint, nervures, paliers, manomètres ; alternateur à ailettes, bornes ; pupitre
    for k in range(9):
        for q in (-1, 1): cyl(.022, .03, -.5 + k * .25, B + .85, tz + q * .545, 'acierC', 8, 0, 'boulonT') if q > 0 else None
    for x in (-.5, .0, .5, 1.0, 1.5): box(.05, .4, .06, x, B + .38, tz + .56, F, 0, 'nervureT')
    for x in (-.25, .25): ouies(x, B + .56, tz + .555, 3, 'x', .3)
    cadran(.75, B + .6, tz + .55); cadran(1.25, B + .6, tz + .55)
    for x in (-.78, 1.66): box(.12, .42, .3, x, B + .38, tz, N, .015, 'palierT'); cyl(.17, .14, x - .07, ty, tz, N, 18, 0, 'chapeauPalier', 'x')
    for k in range(5): cyl(.436, .03, 1.95 + k * .08, ty, tz, N, 28, 0, 'ailetteAlt', 'x')
    cyl(.3, .06, 2.69, ty, tz, N, 24, .01, 'flasqueAlt', 'x'); [box(.02, .03, .4 - .12 * abs(k - 1), 2.755, ty - .115 + k * .1, tz, 'acierC', 0, 'grilleAlt') for k in range(3)]
    for k in range(6): [rivet(-.75 + k * .62, B + .3, tz + .577, 'z', .022)]
    px, pz = 3.0, 2.95; box(.34, .62, .5, px, B, pz, F, .02, 'pupitre'); enveloppe([(px - .17, B + .62, pz - .25), (px - .17, B + .62, pz + .25), (px + .17, B + .62, pz - .25), (px + .17, B + .62, pz + .25), (px - .17, B + .84, pz - .25), (px - .17, B + .84, pz + .25)], N, 'visiere'); poutre((px - .1, B + .806, pz), (px + .1, B + .677, pz), .36, .014, 'cyan', 'ecranP')
    # transformateur : châssis, radiateurs, conservateur, mât du réseau (le câble du jeu arrive à la traverse)
    box(.9, .07, .74, gx, B, gz, N, .01, 'chassisTr')
    for q in (-1, 1): [box(.05, .54, .09, gx - .22 + k * .11, B + .14, gz + q * .29, N, 0, 'radiateurTr') for k in range(5)]
    mx, mz = gx, .1; box(.3, .06, .3, mx, B, mz, N, 0, 'platineMat'); cyl(.07, 3.3, mx, B, mz, F, 14, 0, 'matR', r2=.05); box(.86, .08, .08, mx, B + 3.05, mz, N, 0, 'traverseMat')
    for k in range(3): x = mx - .34 + k * .34; cyl(.03, .2, x, B + 3.12, mz, J, 10, 0, 'isolMat'); [cyl(.055, .025, x, B + 3.16 + q * .07, mz, J, 12, 0, 'jupeMat') for q in range(2)]; tube([(gx - .26 + k * .26, B + 1.03, gz), (gx - .3 + k * .3, B + 2.1, gz - .12), (x, B + 3.31, mz)], .014, N, 'cableMat')
    # F. condenseur : bassin à margelle, persiennes d'entrée d'air, ailettes, brides d'eau
    for q in (-1, 1): box(2.0, .05, .08, cx, B + .255, cz + q * .94, C, 0, 'margelleB'); box(.08, .05, 1.8, cx + q * .96, B + .28, cz, C, 0, 'margelleB')
    box(1.5, .62, .02, cx, B + .46, cz + .88, 'noir', 0, 'fondPers'); [poutre((cx - .75, B + .54 + k * .12, cz + .915), (cx + .75, B + .54 + k * .12, cz + .915), .05, .03, F, 'persienne') for k in range(5)]; [box(.04, .64, .06, cx + x, B + .45, cz + .915, N, 0, 'montantPers') for x in (-.75, 0, .75)]
    box(.02, .62, 1.5, cx - .88, B + .46, cz, 'noir', 0, 'fondPers'); [poutre((cx - .915, B + .54 + k * .12, cz - .75), (cx - .915, B + .54 + k * .12, cz + .75), .05, .03, F, 'persienne') for k in range(5)]; [box(.06, .64, .04, cx - .915, B + .45, cz + z, N, 0, 'montantPers') for z in (-.75, 0, .75)]
    for k in range(3): cyl(.335, .05, -1.27 + k * .1, ty, tz, N, 24, 0, 'souffletE', 'x')
    for x, z, ax in ((cx, 3.32, 'z'), (-3.38, cz, 'x')): bride(x, YC, z, .16, ax, N)
    cyl(.05, .24, -1.6, .47, .98, N, 12, 0, 'arbreP', 'x'); cyl(.13, .3, -1.42, .47, .98, 'bleu', 16, .01, 'moteurP', 'x'); cyl(.135, .05, -1.14, .47, .98, N, 16, 0, 'capotP', 'x'); box(.24, .14, .22, -1.28, B, .98, N, 0, 'berceauP')
    # G. filtre : nervures, brides des trémies, rampe d'air pulsé, échelle, fûts ; ventilateur de tirage
    for x in (-1.2, -.5, .2): box(.06, 1.24, .05, x, 1.38, fz - .565, F, 0, 'nervureFi')
    for x in (-.85, -.15): box(.5, .8, .03, x, 1.55, fz - .56, F, .01, 'porteFi'); box(.04, .16, .05, x + .19, 1.9, fz - .585, N, 0, 'poigneeFi')
    cyl(.07, 1.9, fx - .95, 2.98, fz + .36, 'acierC', 14, 0, 'rampeAir', 'x'); [box(.08, .1, .1, fx + a * .8, 2.84, fz + .36, N, 0, 'pattesR') for a in (-1, 1)]
    for k in range(6): x = fx - .75 + k * .3; conduite(A([(x, 2.98, fz + .32), (x, 2.98, fz), (x, 2.84, fz)], .08), .022, N, 'soufflette'); cyl(.045, .1, x, 2.93, fz + .22, J, 10, 0, 'electrovanne')
    echelle(fx - 1.08, fz - .1, B, 3.1, '-x', False, 'acierC'); garde_corps([(fx - 1.0, fz - .5), (fx + 1.0, fz - .5), (fx + 1.0, fz + .1)], 2.85, .36, J, .014)
    for q in (-1, 1): box(1.0, .06, 1.08, fx + q * .505, 1.33, fz, N, 0, 'brideFi') if q < 0 else None
    for q in (-1, 1): cyl(.15, .05, fx + q * .5, B + .49, fz, J, 14, 0, 'couvercleFut'); cyl(.135, .03, fx + q * .5, B + .22, fz, F, 14, 0, 'cercleFut')
    for z in (-1.52, -1.95): box(.86, .66, .05, -.4, 2.42, z, F, 0, 'brideCarneau')
    cyl(.4, .3, 1.15, 2.1, fz, F, 28, .015, 'voluteT', 'x'); [cyl(.42, .05, x, 2.1, fz, N, 28, 0, 'joueT', 'x') for x in (1.12, 1.43)]; cyl(.13, .34, 1.3, 2.1, fz - .72, 'bleu', 16, .01, 'moteurTi', 'z'); box(.2, .3, .3, 1.3, 1.72, fz - .56, N, 0, 'consoleTi')
    for z in (-.3, .3): poutre((1.3, B, fz + z), (1.3, 1.8, fz + z * .7), .09, .09, N, 'piedTirage'); box(.2, .04, .2, 1.3, B, fz + z, N, 0, 'platineTi')
    bride(.62, 2.1, fz, .27, 'x'); bride(1.86, 2.1, fz, .27, 'x')
    # cheminée : embase boulonnée, porte, passerelle, échelle, feux
    kx = 2.35; [cyl(.03, .05, kx + .54 * math.cos(a), B + .29, fz + .54 * math.sin(a), 'acierC', 8, 0, 'boulonCh') for a in [k * pi / 5 for k in range(10)]]
    box(.34, .5, .1, kx, B + .32, fz + .43, N, .01, 'porteCh'); cyl(.68, .05, kx, B + 4.55, fz, N, 26, 0, 'passerelleCh'); [tore(.65, .016, kx, B + 4.6 + h, fz, J, 26, 5, 'lisseCh') for h in (.2, .38)]
    [poutre((kx + .65 * math.cos(a), B + 4.58, fz + .65 * math.sin(a)), (kx + .65 * math.cos(a), B + 4.98, fz + .65 * math.sin(a)), .025, .025, J, 'potelet') for a in [k * pi / 4 + .39 for k in range(8)]]
    [poutre((kx + .4 * math.cos(a), B + 4.2, fz + .4 * math.sin(a)), (kx + .62 * math.cos(a), B + 4.55, fz + .62 * math.sin(a)), .04, .04, N, 'consoleCh') for a in [k * pi / 2 + .78 for k in range(4)]]
    for q in (-.15, .15): poutre((kx + .52, B, fz + q), (kx + .42, B + 5.0, fz + q), .035, .035, 'acierC', 'montantCh')
    for k in range(24): y = .3 + k * .19; poutre((kx + .52 - y * .02, B + y, fz - .15), (kx + .52 - y * .02, B + y, fz + .15), .022, .022, 'acierC', 'barreauCh')
    for y in (1.27, 2.41, 3.55): poutre((kx + .38, B + y + .05, fz), (kx + .52 - y * .02, B + y + .05, fz), .26, .03, N, 'attacheCh')
    for a in (.8, 2.4, 3.9, 5.5): sphere(.05, kx + .385 * math.cos(a), B + 5.65, fz + .385 * math.sin(a), 'rouge', 8, 6, 'feuCh')
    hachures((1.4, .12), (2.35, .12), .1, B + .002)


# ================================================================ éolienne, ébauche (4 × 4)
def pale_e(L, r0, x, a, y, m='coque', mb='orange', n=9):
    """pale vrillée et effilée, attachée à r0 de l'axe (axe x), tournée de l'angle a ; bord d'attaque dans le sens de la rotation. Rend [pale, bout]"""
    import bmesh
    PROF = [(.3, 0), (.24, .5), (.08, .95), (-.15, .85), (-.42, .45), (-.7, 0), (-.42, -.2), (-.15, -.42), (.08, -.5), (.24, -.3)]; out = []
    def sec(t):
        c = .2 + (.46 - .2) * min(1, t / .2) ** 1.5 if t < .2 else .46 - .34 * ((t - .2) / .8) ** .8; q = max(0, 1 - t / .16)        # rond au pied, profil ensuite
        e = c * (.17 - .09 * t); th = math.radians(28 * (1 - t) ** 1.6 + 2); r = r0 + L * t; P = []
        for k, (u, w) in enumerate(PROF):
            b = math.pi * 2 * k / 10; cu, ew = u * c * (1 - q) + .1 * math.cos(b) * q, w * e * (1 - q) + .1 * math.sin(b) * q
            z, X = cu * math.cos(th) - -ew * math.sin(th), cu * math.sin(th) - ew * math.cos(th); P.append((x + X, y + r * math.cos(a) - z * math.sin(a), r * math.sin(a) + z * math.cos(a)))
        return P
    for t0, t1, k, mm in ((0, .86, n, m), (.86, .93, 1, mb), (.93, 1, 2, m)):
        bm = bmesh.new(); S = [[bm.verts.new(G(*p)) for p in sec(t0 + (t1 - t0) * i / k)] for i in range(k + 1)]
        for A, C in zip(S, S[1:]):
            for i in range(10): bm.faces.new((A[i], A[(i + 1) % 10], C[(i + 1) % 10], C[i]))
        bm.faces.new(S[0]); bm.faces.new(S[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); out.append(obj_bm(bm, 'paleE', mm))
    return out

EO_Y, EO_HT = .52, 6.3        # pied et hauteur du mât
def n_eolienne_bloc():
    """vent -> pales -> nacelle fermée (alternateur dedans) -> câble dans le mât -> transformateur -> mât du réseau. Pas de vitre ni d'engrenage
       (retour du 24/12 : on en pose beaucoup). Deux vides seulement : TeteE (toute la tête), Rotor (moyeu et pales d'un seul tenant)"""
    B = socleC(3.86, 3.86); C, F, N, J = 'coque', 'coqueF', 'graphite', 'orange'; lot = _lotM; pi = math.pi; dalles(3.4, 3.4, B, .9, .02); Y = EO_Y; NY = Y + EO_HT
    # A. fondation et mât
    cyl(1.0, .2, 0, B, 0, F, 32, .02, 'massif'); cyl(.62, .1, 0, B + .2, 0, N, 28, .01, 'embase'); [cyl(.03, .07, .52 * math.cos(a), B + .3, .52 * math.sin(a), 'acierC', 8, 0, 'tigeA') for a in [k * pi / 6 for k in range(12)]]
    cyl(.36, EO_HT, 0, Y, 0, C, 28, 0, 'mat', r2=.2)
    for h in (2.1, 4.2): r = .36 - .16 * h / EO_HT; cyl(r + .02, .07, 0, Y + h, 0, N, 28, 0, 'bagueMat')
    cyl(.375, .12, 0, Y + .02, 0, J, 28, 0, 'bandeMat'); box(.1, .66, .34, .33, Y + .06, 0, N, .01, 'porte')
    # B. couronne d'orientation (fixe) : la tête tourne dessus
    cyl(.3, .08, 0, NY - .1, 0, N, 26, 0, 'plateauMat'); cyl(.34, .11, 0, NY - .02, 0, 'acierC', 28, 0, 'couronne')
    # C. tête : nacelle fermée, effilée à l'arrière ; radiateur, girouette et feu sur le toit
    t = vide('TeteE', 0, NY + .1, 0); y0 = NY + .1; ya = y0 + .46
    sec = lambda x, b, h, w: [(x, y0 + yy, s * z) for yy, z in ((b, w * .72), (b + (h - b) * .22, w), (b + (h - b) * .75, w), (h, w * .66)) for s in (-1, 1)]
    L = [enveloppe(sec(.78, .14, .78, .33) + sec(.55, 0, .88, .45) + sec(-.8, 0, .88, .45) + sec(-1.55, .2, .8, .3), C, 'nacelle', .025)]
    L += [box(1.3, .07, .03, -.13, y0 + .3, s * .447, J, 0, 'bandeN') for s in (-1, 1)] + [box(.5, .16, .44, -.62, y0 + .84, 0, N, .02, 'radiateurN'), cyl(.02, .34, -.1, y0 + .84, .12, N, 8, 0, 'matVent'), poutre((-.26, y0 + 1.14, .12), (.06, y0 + 1.14, .12), .02, .03, N, 'girouetteT'), box(.16, .12, .015, -.26, y0 + 1.09, .12, J, 0, 'aileron'), sphere(.05, -1.2, y0 + .86, 0, 'rouge', 8, 5, 'feuN')]
    lot(L, t, 'nacelleP')
    r = vide('Rotor', 1.02, ya, 0); R = [sphere(.3, 1.08, ya, 0, C, 18, 10, 'moyeuE', (1.25, 1, 1)), cyl(.31, .09, .76, ya, 0, N, 20, 0, 'bagueMoyeu', 'x')]
    for i in range(3): a = i * 2 * pi / 3; R += [tube([(1.06, ya + .2 * math.cos(a), .2 * math.sin(a)), (1.06, ya + .36 * math.cos(a), .36 * math.sin(a))], .13, N, 'piedPale')] + pale_e(2.6, .3, 1.06, a, ya)
    lot(R, r, 'rotorP'); enfant(r, t)
    # D. pied : transformateur et mât du réseau
    gx, gz = 1.2, 1.25; box(.86, .07, .7, gx, B, gz, N, .01, 'chassisTr'); box(.56, .62, .46, gx, B + .06, gz, F, .03, 'transfo'); mz = gz - .42; cyl(.06, 2.2, gx, B, mz, F, 14, 0, 'matR'); box(.8, .07, .07, gx, B + 2.0, mz, N, 0, 'traverseMat')
    for k in (-1, 0, 1): cyl(.045, .24, gx + k * .17, B + .66, gz, J, 12, 0, 'borne'); cyl(.045, .2, gx + k * .32, B + 2.06, mz, J, 12, 0, 'isolMat'); tube([(gx + k * .17, B + .88, gz), (gx + k * .27, B + 1.5, gz - .1), (gx + k * .32, B + 2.24, mz)], .014, N, 'cableMat')
    conduite([(.3, .32, .3), (gx - .25, .32, gz - .28), (gx - .25, .4, gz - .15)], .05, N, 'cableSol')


def n_eolienne():
    """éolienne détaillée et légère : on en pose beaucoup. Les détails (boulons, joints, grilles) sont cuits dans la texture de relief (det*) ;
       deux pièces mobiles, chacune d'un seul tenant : TeteE et Rotor. Haut du mât du réseau en (1.2, 2.44, .83) : PW.wind.mat dans energie.js"""
    B = socleC(3.86, 3.86); C, F, N, J, A = 'coque', 'coqueF', 'graphite', 'orange', 'acierC'; lot = _lotM; pi = math.pi; dalles(3.4, 3.4, B, .85, .02); Y = EO_Y; NY = Y + EO_HT
    co = lambda k, n: (math.cos((k + .5) * 2 * pi / n), math.sin((k + .5) * 2 * pi / n)); bou = lambda x, y, z, r=.02, m=A: sphere(r, x, y, z, m, 6, 4, 'detBoulonE')
    # A. fondation : massif de béton, embase boulonnée, mât en trois tronçons bridés
    tour([(1.0, 0), (1.0, .15), (.95, .2), (.6, .2)], 0, B, 0, F, 28, 'massif'); cyl(.6, .1, 0, B + .2, 0, N, 24, 0, 'embase'); [cyl(.03, .05, .49 * c, B + .3, .49 * d, A, 6, 0, 'tigeA') for c, d in [co(k, 12) for k in range(12)]]
    for k in range(4): c, d = co(k, 4); poutre((.62 * c, B + .19, .62 * d), (.98 * c, B + .19, .98 * d), .03, .03, N, 'detJointB')
    cyl(.36, EO_HT, 0, Y, 0, C, 24, 0, 'mat', r2=.2); ray = lambda h: .36 - .16 * h / EO_HT
    for h in (2.1, 4.2):
        r = ray(h); cyl(r + .025, .1, 0, Y + h, 0, N, 24, 0, 'bagueMat'); cyl(r + .045, .012, 0, Y + h + .044, 0, A, 24, 0, 'detBride')
        for k in range(12): c, d = co(k, 12); bou((r + .03) * c, Y + h + .1, (r + .03) * d, .016)
    for h in (.9, 1.5, 3.1, 5.2): cyl(ray(h) + .008, .02, 0, Y + h, 0, F, 24, 0, 'detSoudure')
    cyl(.378, .12, 0, Y + .02, 0, J, 24, 0, 'bandeMat')
    # porte de service, seuil, lampe et marchepied
    box(.1, .74, .4, .32, Y + .0, 0, N, .01, 'porteCadre'); box(.03, .6, .28, .366, Y + .07, 0, F, 0, 'porte'); box(.12, .05, .24, .36, Y + .8, 0, N, 0, 'casquette'); box(.03, .022, .14, .392, Y + .778, 0, 'jaune', 0, 'lampePorte'); box(.03, .1, .02, .386, Y + .34, .09, A, 0, 'poignee')
    for y in (.16, .56): box(.012, .05, .04, .383, Y + y, -.13, A, 0, 'detGond')
    for y in range(4): box(.012, .012, .16, .383, Y + .46 + y * .035, .0, N, 0, 'detGrilleP')
    box(.24, .2, .44, .7, B + .1, 0, N, .01, 'marche')
    # B. couronne d'orientation, fixe : la tête tourne dessus
    cyl(.3, .08, 0, NY - .1, 0, N, 24, 0, 'plateauMat'); cyl(.34, .11, 0, NY - .02, 0, A, 24, 0, 'couronne')
    for k in range(24): c, d = co(k, 24); box(.03, .07, .03, .342 * c, NY, .342 * d, N, 0, 'detDentC')
    # C. tête : coque fermée, bandeau, ouïes à l'arrière, radiateur, girouette et feu
    t = vide('TeteE', 0, NY + .1, 0); y0 = NY + .1; ya = y0 + .46
    sec = lambda x, b, h, w: [(x, y0 + yy, s * z) for yy, z in ((b, w * .72), (b + (h - b) * .22, w), (b + (h - b) * .75, w), (h, w * .66)) for s in (-1, 1)]
    L = [enveloppe(sec(.78, .14, .78, .33) + sec(.55, 0, .88, .45) + sec(-.8, 0, .88, .45) + sec(-1.55, .2, .8, .3), C, 'nacelle', .025)]
    for s in (-1, 1):
        L += [box(1.3, .07, .03, -.13, y0 + .3, s * .447, J, 0, 'bandeN'), box(.42, .2, .02, -.5, y0 + .44, s * .452, N, 0, 'ouieN')]
        L += [box(.4, .02, .03, -.5, y0 + .465 + i * .06, s * .46, F, 0, 'lameN') for i in range(3)] + [box(.02, .3, .012, .36, y0 + .42, s * .449, 'acierC', 0, 'jointN')]
    L += [box(.42, .02, .4, .24, y0 + .875, 0, F, 0, 'trappeN'), box(.1, .03, .04, .36, y0 + .89, 0, N, 0, 'poigneeN')]    # la tête bouge : pas de texture dans le jeu, donc rien en det*
    L += [box(.05, .3, .34, -1.545, y0 + .35, 0, N, .01, 'grilleAr')] + [box(.03, .025, .3, -1.56, y0 + .4 + i * .08, 0, F, 0, 'lameN') for i in range(3)]
    L += [box(.5, .17, .44, -.62, y0 + .85, 0, N, .015, 'radiateurN')] + [box(.03, .05, .4, -.8 + i * .09, y0 + 1.01, 0, A, 0, 'ailetteN') for i in range(5)]
    L += [cyl(.018, .34, -.1, y0 + .85, .14, N, 6, 0, 'matVent'), poutre((-.26, y0 + 1.15, .14), (.08, y0 + 1.15, .14), .02, .03, N, 'girouetteT'), box(.16, .13, .015, -.26, y0 + 1.09, .14, J, 0, 'aileron'), cyl(.035, .03, -1.2, y0 + .81, 0, N, 8, 0, 'piedFeu'), sphere(.05, -1.2, y0 + .86, 0, 'rouge', 8, 5, 'feuN')]
    lot(L, t, 'nacelleP')
    r = vide('Rotor', 1.02, ya, 0); R = [sphere(.3, 1.08, ya, 0, C, 16, 10, 'moyeuE', (1.25, 1, 1)), cyl(.31, .09, .76, ya, 0, N, 20, 0, 'bagueMoyeu', 'x')]
    for i in range(3):
        a = i * 2 * pi / 3; ca, sa = math.cos(a), math.sin(a); R += [tube([(1.06, ya + .2 * ca, .2 * sa), (1.06, ya + .37 * ca, .37 * sa)], .13, N, 'piedPale'), tube([(1.06, ya + .31 * ca, .31 * sa), (1.06, ya + .35 * ca, .35 * sa)], .15, A, 'bridePale')] + pale_e(2.6, .3, 1.06, a, ya, n=7)
    lot(R, r, 'rotorP'); enfant(r, t)
    # D. pied : transformateur à ailettes, câble venu du mât, petit mât du réseau
    gx, gz = 1.2, 1.25; box(.86, .07, .7, gx, B, gz, N, .01, 'chassisTr'); box(.52, .6, .42, gx, B + .06, gz, F, .02, 'transfo'); box(.6, .05, .5, gx, B + .64, gz, N, .01, 'couvTr')
    for i in range(5):
        for s in (-1, 1): box(.03, .42, .07, gx - .2 + i * .1, B + .13, gz + s * .24, N, 0, 'ailetteT')
    box(.012, .16, .16, gx + .266, B + .36, gz, 'jaune', 0, 'plaqueT'); [bou(gx + .27, B + y, gz + z, .012) for y in (.12, .6) for z in (-.16, .16)]
    mz = gz - .42; cyl(.1, .08, gx, B, mz, N, 12, 0, 'piedR'); cyl(.06, 2.2, gx, B, mz, F, 12, 0, 'matR'); box(.8, .07, .07, gx, B + 2.0, mz, N, 0, 'traverseMat'); cyl(.066, .1, gx, B + 1.2, mz, J, 12, 0, 'bagueR')
    for k in (-1, 0, 1):
        x1, x2 = gx + k * .17, gx + k * .32; cyl(.045, .2, x1, B + .68, gz, J, 8, 0, 'borne'); cyl(.06, .025, x1, B + .76, gz, J, 8, 0, 'jupeB')
        if k: cyl(.045, .2, x2, B + 2.06, mz, J, 8, 0, 'isolMat'); cyl(.06, .025, x2, B + 2.14, mz, J, 8, 0, 'jupeI')
        else: cyl(.03, .06, gx, B + 2.18, mz, A, 8, 0, 'teteR')
        tube([(x1, B + .87, gz), (gx + k * .27, B + 1.5, gz - .1), (x2, B + 2.24, mz)], .014, N, 'cableMat')
    conduite([(.3, .32, .3), (gx - .25, .32, gz - .28), (gx - .25, .32, gz - .2)], .05, N, 'cableSol')


PO_YC, PO_Z = .46, .44        # pompe : axe de la sortie (hauteur des conduites du jeu), écart des deux pompes
def n_pompe_bloc():
    """station de prise d'eau (3 × 3), ébauche : mer (-x) -> tuyau de prise -> bassin -> tamis rotatif -> deux pompes verticales plongées dans l'eau propre
       -> collecteur -> vanne -> bride de sortie (+x). Vides : TamisP (tourne autour de z), ArbreP0 et ArbreP1 (autour de y, même forme : un seul dessin)"""
    B = socleC(2.86, 2.86); C, F, N, A, J, M = 'coque', 'coqueF', 'graphite', 'acierC', 'jaune', 'bleu'; lot = _lotM; pi = math.pi; PAL.update(eauP=('#3fb2d6', .12, 0))
    # A. bassin : quatre murs bas, l'eau presque au niveau du sol
    x0, x1, zb, h, e = -1.38, .08, 1.02, .34, .1; xm = (x0 + x1) / 2; L = x1 - x0
    for v in (-1, 1): box(L, h, e, xm, B, v * (zb - e / 2), F, .015, 'murB')
    for x in (x0 + e / 2, x1 - e / 2): box(e, h - .004, 2 * zb - 2 * e, x, B, 0, F, .015, 'murB')
    box(L - 2 * e, .17, 2 * zb - 2 * e, xm, B, 0, 'eauP', 0, 'eauB')
    # B. prise d'eau : bride à l'arrière, côté mer
    cyl(.17, .2, -1.34, B + .17, 0, N, 18, 0, 'prise', 'x'); cyl(.22, .05, -1.4, B + .17, 0, M, 18, 0, 'bridePrise', 'x')
    # C. tamis rotatif à demi plongé, ses paliers sur les murs, son motoréducteur
    tx, ty, r = -.99, B + .38, .27; t = vide('TamisP', tx, ty, 0); zl = zb - e - .06
    O = [cyl(r - .03, 2 * zl - .06, tx, ty, -zl + .03, N, 20, 0, 'tambourT', 'z')] + [cyl(r + .02, .05, tx, ty, z, M, 20, 0, 'jante', 'z') for z in (-zl, zl - .05)]
    for k in range(10): a = k * pi / 5; O.append(poutre((tx + r * math.cos(a), ty + r * math.sin(a), -zl + .04), (tx + r * math.cos(a), ty + r * math.sin(a), zl - .04), .035, .035, A, 'barreT'))
    lot(O, t, 'tamis')
    for v in (-1, 1): box(.22, .16, .14, tx, B + h - .004, v * (zb - .05), N, .01, 'palierT')
    cyl(.045, 2 * zb + .1, tx, ty, -zb + .02, A, 12, 0, 'axeT', 'z'); box(.26, .3, .2, tx, B + .2, zb + .16, C, .02, 'reducteur'); box(.2, .2, .16, tx, B, zb + .16, N, 0, 'piedRed'); cyl(.09, .26, tx + .13, ty, zb + .16, M, 14, 0, 'moteurT', 'x')
    # D. dalle au-dessus de l'eau propre, deux pompes verticales
    px = -.16; box(.46, .07, 2 * zb - .06, px, B + h, 0, N, .01, 'dalleP')
    for i, z in enumerate((-PO_Z, PO_Z)):
        cyl(.12, h - .02, px, B + .03, z, A, 16, 0, 'colonne'); y = B + h + .07
        cyl(.22, .06, px, y, z, N, 20, 0, 'semelle'); cyl(.17, .34, px, y + .06, z, M, 20, .015, 'corpsP'); cyl(.2, .05, px, y + .4, z, N, 20, 0, 'brideP')
        for k in range(3): a = k * 2 * pi / 3 + pi / 3; box(.05, .22, .05, px + .15 * math.cos(a), y + .45, z + .15 * math.sin(a), N, 0, 'montantL')
        v = vide('ArbreP%d' % i, px, y + .45, z); lot([cyl(.04, .22, px, y + .45, z, A, 12, 0, 'arbreP'), cyl(.09, .07, px, y + .52, z, J, 6, 0, 'accouplement')], v, 'arbreT')
        cyl(.2, .05, px, y + .67, z, N, 20, 0, 'platineM'); cyl(.19, .56, px, y + .72, z, C, 20, .02, 'moteurP'); cyl(.2, .09, px, y + 1.28, z, M, 20, .015, 'capotM')
        for k in range(8): a = (k + .5) * pi / 4; box(.03, .44, .03, px + .19 * math.cos(a), y + .78, z + .19 * math.sin(a), F, 0, 'ailetteM')
        box(.14, .16, .1, px, y + .92, z + .22 * (1 if i else -1), N, .01, 'boiteB')
        # refoulement : sort du corps, passe le clapet, descend au collecteur
        yr = y + .23; tube(arrondi([(px + .12, yr, z), (.6, yr, z), (.6, PO_YC, z)], .12), .085, A, 'refoulement'); cyl(.13, .14, .2, yr, z, M, 16, 0, 'clapet', 'x')
    # E. collecteur, vanne à volant, bride de sortie au bord
    cyl(.12, 2 * PO_Z + .3, .6, PO_YC, -PO_Z - .15, A, 18, 0, 'collecteur', 'z'); [cyl(.15, .05, .6, PO_YC, z, M, 18, 0, 'brideC', 'z') for z in (-PO_Z - .19, PO_Z + .14)]
    cyl(.12, .76, .64, PO_YC, 0, A, 18, 0, 'sortie', 'x'); cyl(.17, .16, .9, PO_YC, 0, M, 18, .01, 'vanne', 'x'); cyl(.025, .3, .98, PO_YC + .14, 0, N, 8, 0, 'tigeV'); tore(.13, .02, .98, PO_YC + .43, 0, 'orange', 18, 6, 'volantP'); box(.24, .025, .03, .98, PO_YC + .42, 0, 'orange', 0, 'rayonV')
    cyl(.18, .05, 1.38, PO_YC, 0, M, 18, 0, 'brideS', 'x')
    for x, z in ((.6, -.3), (.6, .3), (1.2, 0)): box(.16, PO_YC - B - .1, .12, x, B, z, N, 0, 'support')
    # F. coffret de commande et son chemin de câbles vers les moteurs
    box(.44, .78, .26, .72, B, 1.08, C, .02, 'coffret'); box(.48, .05, .3, .72, B + .78, 1.08, N, .01, 'toitC'); box(.3, .2, .02, .72, B + .46, 1.215, 'cyan', 0, 'ecranC')
    box(.42, .05, .1, .3, B, 1.16, N, 0, 'cheminC'); poutre((.13, B, 1.16), (.13, B + h + .09, 1.16), .044, .08, N, 'cheminC'); box(.1, .05, 1.92, .13, B + h + .07, .25, N, 0, 'cheminC')
    for z in (PO_Z, -PO_Z): q = z + (.27 if z > 0 else -.27); tube([(.13, B + h + .1, q), (.1, B + h + .5, q), (px + .04, B + h + 1.0, q - (.02 if z > 0 else -.02))], .022, N, 'cableM')


def n_pompe():
    """station de prise d'eau (3 × 3) : mer (-x) -> tuyau de prise -> bassin -> tamis rotatif -> deux pompes verticales plongées dans l'eau propre
       -> collecteur -> vanne -> bride de sortie (+x). Vides : TamisP (tourne autour de z), ArbreP0 et ArbreP1 (autour de y, même forme : un seul dessin).
       Le tuyau jusqu'à la mer est tracé par le jeu (energie.js, priseMer) à partir de la bride arrière (x = -1.45, y = .16)"""
    B = socleC(2.86, 2.86); C, F, N, A, J, M = 'coque', 'coqueF', 'graphite', 'acierC', 'jaune', 'bleu'; lot = _lotM; pi = math.pi; PAL.update(eauP=('#3fb2d6', .12, 0))
    bx = lambda x, y, z, R, n, k=6, q=.018: [rivet(x, y + R * math.cos(a), z + R * math.sin(a), n, q) for a in [(i + .5) * 2 * pi / k for i in range(k)]]     # boulons d'une bride d'axe x
    by = lambda x, y, z, R, k=6, q=.018: [rivet(x + R * math.cos(a), y, z + R * math.sin(a), 'y', q) for a in [(i + .5) * 2 * pi / k for i in range(k)]]
    # A. bassin : quatre murs bas, l'eau presque au niveau du sol
    x0, x1, zb, h, e = -1.38, .08, 1.02, .34, .1; xm = (x0 + x1) / 2; L = x1 - x0
    for v in (-1, 1): box(L, h, e, xm, B, v * (zb - e / 2), F, .015, 'murB')
    for x in (x0 + e / 2, x1 - e / 2): box(e, h - .004, 2 * zb - 2 * e, x, B, 0, F, .015, 'murB')
    box(L - 2 * e, .17, 2 * zb - 2 * e, xm, B, 0, 'eauP', 0, 'eauB')
    # margelle, joints des murs, règle de niveau peinte
    for v in (-1, 1): box(L + .04, .04, .13, xm, B + h - .002, v * (zb - e / 2), N, .008, 'margelle')
    for x in (x0 + e / 2, x1 - e / 2): box(.13, .038, 2 * zb - 2 * e, x, B + h - .002, 0, N, .008, 'margelle')
    for v in (-1, 1): [box(.012, h, .012, x, B, v * zb, N, 0, 'detJointM') for x in (-1.0, -.5, -.05)]
    box(.012, h, .012, x1, B, 0, N, 0, 'detJointM'); box(.07, h - .06, .012, -.62, B + .03, zb + .002, 'blanc', 0, 'regle'); [box(.05 if k % 2 else .035, .012, .008, -.62, B + .06 + k * .045, zb + .01, N, 0, 'peintGrad') for k in range(6)]
    # B. prise d'eau : la conduite de la mer arrive par la tranche du socle, sous le bassin
    cyl(.14, .1, -1.445, .16, 0, N, 18, 0, 'prise', 'x'); cyl(.17, .05, -1.47, .16, 0, M, 18, 0, 'bridePrise', 'x'); bx(-1.47, .16, 0, .145, 'x', 8)
    # C. tamis rotatif à demi plongé, ses paliers sur les murs, son motoréducteur
    tx, ty, r = -.99, B + .38, .27; t = vide('TamisP', tx, ty, 0); zl = zb - e - .06
    O = [cyl(r - .03, 2 * zl - .06, tx, ty, -zl + .03, N, 20, 0, 'tambourT', 'z')] + [cyl(r + .02, .05, tx, ty, z, M, 20, 0, 'jante', 'z') for z in (-zl, zl - .05)]
    for k in range(10): a = k * pi / 5; O.append(poutre((tx + r * math.cos(a), ty + r * math.sin(a), -zl + .04), (tx + r * math.cos(a), ty + r * math.sin(a), zl - .04), .035, .035, A, 'barreT'))
    lot(O, t, 'tamis')
    for v in (-1, 1): box(.22, .16, .14, tx, B + h - .004, v * (zb - .05), N, .01, 'palierT')
    cyl(.045, 2 * zb + .1, tx, ty, -zb + .02, A, 12, 0, 'axeT', 'z'); box(.26, .3, .2, tx, B + .2, zb + .16, C, .02, 'reducteur'); box(.2, .2, .16, tx, B, zb + .16, N, 0, 'piedRed'); cyl(.09, .26, tx + .13, ty, zb + .16, M, 14, 0, 'moteurT', 'x')
    by(tx, B + h + .155, zb - .05, .07, 4, .014); by(tx, B + h + .155, -zb + .05, .07, 4, .014); box(.16, .012, .12, tx, B + .5, zb + .16, N, 0, 'couvRed'); [box(.24, .012, .012, tx + .26, ty + .085 * math.sin(a), zb + .16 + .085 * math.cos(a), N, 0, 'detAilRed') for a in (0, .5, 1, 1.6, 2.1, 2.6)]
    # rampe de rinçage : un tuyau à buses au-dessus du tamis, nourri par le collecteur
    yr = ty + r + .13; tube(arrondi([(tx + .02, yr, zb - .05), (tx + .02, yr, -zb + .05), (.36, yr, -zb + .05), (.36, PO_YC, -zb + .05), (.6, PO_YC, -zb + .05), (.6, PO_YC, -PO_Z - .16)], .07), .026, A, 'rampeR')
    for v in (-1, 1): box(.035, yr - B - h - .12, .035, tx + .02, B + h + .14, v * (zb - .07) if v < 0 else zb - .15 + .07, N, 0, 'potenceR')
    for k in range(6): cyl(.018, .05, tx + .02, yr - .065, -.7 + k * .28, N, 6, 0, 'buse')
    # D. dalle au-dessus de l'eau propre, deux pompes verticales
    px = -.16; box(.46, .07, 2 * zb - .06, px, B + h, 0, N, .01, 'dalleP')
    for i, z in enumerate((-PO_Z, PO_Z)):
        cyl(.12, h - .02, px, B + .03, z, A, 16, 0, 'colonne'); y = B + h + .07
        cyl(.22, .06, px, y, z, N, 20, 0, 'semelle'); cyl(.17, .34, px, y + .06, z, M, 20, .015, 'corpsP'); cyl(.2, .05, px, y + .4, z, N, 20, 0, 'brideP')
        for k in range(3): a = k * 2 * pi / 3 + pi / 3; box(.05, .22, .05, px + .15 * math.cos(a), y + .45, z + .15 * math.sin(a), N, 0, 'montantL')
        v = vide('ArbreP%d' % i, px, y + .45, z); lot([cyl(.04, .22, px, y + .45, z, A, 12, 0, 'arbreP'), cyl(.09, .07, px, y + .52, z, J, 6, 0, 'accouplement')], v, 'arbreT')
        by(px, y + .06, z, .197, 6, .016); by(px, y + .45, z, .18, 6, .014); box(.012, .1, .14, px - .172, y + .17, z, A, 0, 'plaqueP')
        cyl(.2, .05, px, y + .67, z, N, 20, 0, 'platineM'); cyl(.19, .56, px, y + .72, z, C, 20, .02, 'moteurP'); cyl(.2, .09, px, y + 1.28, z, M, 20, .015, 'capotM'); cyl(.13, .012, px, y + 1.37, z, N, 18, 0, 'grilleM'); [tore(q, .008, px, y + 1.386, z, A, 16, 4, 'cercleM') for q in (.055, .105)]; [box(.23, .009 + k * .001, .012, px, y + 1.38, z, A, 0, 'rayonM', ry=k * pi / 3) for k in range(3)]
        for q in (-1, 1): tore(.032, .01, px + q * .165, y + 1.395, z, N, 10, 4, 'anneauLev', 'z')
        for k in range(8): a = (k + .5) * pi / 4; box(.03, .44, .03, px + .19 * math.cos(a), y + .78, z + .19 * math.sin(a), F, 0, 'ailetteM')
        box(.06, .03, .012, px, y + 1.02, z + (.272 if i else -.272), 'cyan', 0, 'temoinM')
        box(.14, .16, .1, px, y + .92, z + .22 * (1 if i else -1), N, .01, 'boiteB')
        # refoulement : sort du corps, passe le clapet, descend au collecteur
        yr = y + .23; tube(arrondi([(px + .12, yr, z), (.6, yr, z), (.6, PO_YC, z)], .12), .085, A, 'refoulement'); cyl(.13, .14, .2, yr, z, M, 16, 0, 'clapet', 'x'); [cyl(.155, .025, x, yr, z, N, 16, 0, 'brideCl', 'x') for x in (.175, .34)]; bx(.175, yr, z, .137, 'x', 6, .014); cyl(.05, .05, .27, yr + .11, z, N, 10, 0, 'bouchonCl')
    # E. collecteur, vanne à volant, bride de sortie au bord
    cyl(.12, 2 * PO_Z + .3, .6, PO_YC, -PO_Z - .15, A, 18, 0, 'collecteur', 'z'); [cyl(.15, .05, .6, PO_YC, z, M, 18, 0, 'brideC', 'z') for z in (-PO_Z - .19, PO_Z + .14)]; [rivet(.6 + .125 * math.cos(a), PO_YC + .125 * math.sin(a), PO_Z + .19, 'z', .014) for a in [k * pi / 3 for k in range(6)]]
    cyl(.12, .76, .64, PO_YC, 0, A, 18, 0, 'sortie', 'x'); cyl(.15, .16, .9, PO_YC, 0, M, 18, .01, 'vanne', 'x'); [cyl(.175, .03, x, PO_YC, 0, N, 18, 0, 'brideV', 'x') for x in (.86, 1.07)]; bx(1.1, PO_YC, 0, .152, 'x', 8, .015); cyl(.07, .05, .98, PO_YC + .13, 0, N, 12, 0, 'chapeauV'); cyl(.025, .3, .98, PO_YC + .14, 0, N, 8, 0, 'tigeV'); tore(.13, .02, .98, PO_YC + .43, 0, 'orange', 18, 6, 'volantP'); box(.24, .025, .03, .98, PO_YC + .42, 0, 'orange', 0, 'rayonV'); box(.03, .021, .24, .98, PO_YC + .422, 0, 'orange', 0, 'rayonV')
    cyl(.18, .05, 1.38, PO_YC, 0, M, 18, 0, 'brideS', 'x'); bx(1.43, PO_YC, 0, .15, 'x', 8, .015)
    # manomètre, tourné vers la caméra
    cyl(.02, .2, 1.24, PO_YC + .1, 0, N, 8, 0, 'piquageM'); cyl(.085, .05, 1.24, PO_YC + .36, -.025, N, 16, 0, 'boitierM', 'z'); cyl(.07, .01, 1.24, PO_YC + .36, .025, 'blanc', 16, 0, 'cadranM', 'z'); poutre((1.22, PO_YC + .34, .039), (1.27, PO_YC + .4, .039), .012, .006, 'rouge', 'aiguilleM')
    for x, z in ((.6, -.3), (.6, .3), (1.2, 0)): box(.16, PO_YC - B - .1, .12, x, B, z, N, 0, 'support')
    # F. coffret de commande et son chemin de câbles vers les moteurs
    box(.44, .78, .26, .72, B, 1.08, C, .02, 'coffret'); box(.48, .05, .3, .72, B + .78, 1.08, N, .01, 'toitC'); box(.3, .2, .02, .72, B + .46, 1.215, 'cyan', 0, 'ecranC'); box(.4, .7, .012, .72, B + .04, 1.206, N, 0, 'detPorte'); box(.025, .12, .03, .9, B + .28, 1.22, N, 0, 'poignee')
    for k, m in enumerate(('lumVerte', 'orange', 'rouge')): cyl(.024, .02, .6 + k * .08, B + .34, 1.208, m, 8, 0, 'bouton', 'z')
    ouies(.945, B + .4, 1.08, 3, 'z', .16, N)
    dalles(2.6, 2.6, B); hachures((1.33, .3), (1.33, 1.25), .1, B + .006); hachures((1.33, -1.25), (1.33, -.3), .1, B + .006); hachures((.25, -1.33), (1.25, -1.33), .1, B + .006)
    box(.42, .05, .1, .3, B, 1.16, N, 0, 'cheminC'); poutre((.13, B, 1.16), (.13, B + h + .09, 1.16), .044, .08, N, 'cheminC'); box(.1, .05, 1.92, .13, B + h + .07, .25, N, 0, 'cheminC')
    for z in (PO_Z, -PO_Z): q = z + (.27 if z > 0 else -.27); tube([(.13, B + h + .1, q), (.1, B + h + .5, q), (px + .04, B + h + 1.0, q - (.02 if z > 0 else -.02))], .022, N, 'cableM')


# exploitation forestière : axe de la ligne (y, z), milieu d'une grume posée, mât de la grue, lame, rayon d'une grume, tas
FO = dict(y=.84, z=.5, x=-1.1, mz=-.45, xs=.05, r=.135, zt=-1.4, py=1.12, pz=1.36)
def n_forestiere_bloc():
    """exploitation forestière (4 × 4), ébauche : tas de grumes (arrière) -> grue à pince -> ligne à rouleaux -> scie qui descend et coupe trois billots -> sas -> trappe (+x).
       Vides : GrueF (tourne en y autour du mât), GrappinF (coulisse en y, contre-tourne), MachF0/MachF1 (mâchoires, en x), BrasS (bras de scie, en x), LameF (tourne en x),
       Billot0..2 (la grume : trois billots bout à bout, 0 devant). Pose de base : la pince fermée sur une grume posée sur la ligne"""
    B = socleC(3.86, 3.86); C, F, N, A, J = 'coque', 'coqueF', 'graphite', 'acierC', 'jaune'; lot = _lotM; pi = math.pi
    y, z, xc, mz, xs, r, zt, py, pz = [FO[k] for k in ('y', 'z', 'x', 'mz', 'xs', 'r', 'zt', 'py', 'pz')]
    # A. tas de grumes, tenu par quatre ranchers
    for x in (xc - .4, xc + .4): box(.12, .08, .98, x, B, zt, N, 0, 'longrine'); [box(.07, .52, .07, x, B + .06, zt + s * .465, N, 0, 'rancher') for s in (-1, 1)]
    q = r + .005; dy = q * 3 ** .5; y0 = B + .08 + q
    for n, L in enumerate(((-2, 0, 2), (-1, 1), (0,))):
        for k in L: X = xc + (.03 if (k + n) % 3 else -.02) * (n < 2); cyl(q, 1.2, X - .6, y0 + n * dy, zt + k * q, 'bois', 14, 0, 'grumeT', 'x'); cyl(q - .03, 1.206, X - .603, y0 + n * dy, zt + k * q, 'boisF', 14, 0, 'coeurT', 'x')
    # B. grue : mât fixe, flèche tournante, tige qui coulisse, pince à deux mâchoires
    cyl(.27, .1, xc, B, mz, N, 20, .01, 'piedGrue'); cyl(.13, 2.1, xc, B + .1, mz, F, 18, 0, 'matGrue'); yb = B + 2.2
    g = vide('GrueF', xc, yb, mz)
    lot([cyl(.19, .3, xc, yb, mz, J, 18, .015, 'tourelle'), box(.2, .22, .97, xc, yb + .06, mz + .475, J, .02, 'fleche'), box(.24, .26, .34, xc, yb + .04, mz - .3, N, .02, 'contrepoids'), box(.28, .34, .28, xc, yb, z, N, .02, 'coulisseau')], g, 'grueP')
    h = vide('GrappinF', xc, y, z); lot([cyl(.05, 1.78, xc, y + .28, z, A, 12, 0, 'tige'), box(.3, .1, .24, xc, y + .2, z, N, .01, 'tetePince')], h, 'grappinP')
    for i, s in enumerate((-1, 1)):
        m = vide('MachF%d' % i, xc, y + .22, z + s * .08)
        lot([poutre((xc, y + .22, z + s * .08), (xc, y + .06, z + s * .21), .2, .05, J, 'macho'), poutre((xc, y + .08, z + s * .208), (xc, y - .07, z + s * .165), .2, .05, J, 'macho'), poutre((xc, y - .055, z + s * .17), (xc, y - .125, z + s * .09), .2, .045, J, 'macho')], m, 'machoireP'); enfant(m, h)
    enfant(h, g)
    # C. ligne à rouleaux jusqu'au sas
    for s in (-1, 1): box(2.86, .1, .06, -.37, y - .28, z + s * .25, N, 0, 'railL')
    for x in (-1.72, -1.45, -.75, -.48, -.21, .34, .62, .9): cyl(.05, .46, x, y - r - .05, z - .23, A, 10, 0, 'rouleauL', 'z')
    for x in (-1.6, -.55, .75): box(.08, y - .28 - B, .56, x, B, z, N, 0, 'piedL')
    box(.06, .3, .5, -1.8, y - .24, z, J, .01, 'butee')
    # D. scie : poteau, bras qui descend, lame et son carter, moteur au bout du bras ; bac à sciure dessous
    for s in (-1, 1): box(.1, py - B + .08, .22, xs + s * .2, B, pz, C, .015, 'poteauS')
    cyl(.05, .56, xs - .28, py, pz, N, 12, 0, 'axeS', 'x'); a = vide('BrasS', xs, py, pz); by_ = y + .6
    P = [poutre((xs + .07, py, pz + .12), (xs + .07, by_, z), .1, .16, J, 'brasS'), cyl(.1, .24, xs + .06, by_, z, N, 16, .01, 'moteurS', 'x'), cyl(.09, .24, xs - .12, py, pz, J, 14, 0, 'moyeuB', 'x')]
    P += [poutre((xs, by_ + .47 * math.sin(b), z + .47 * math.cos(b)), (xs, by_ + .47 * math.sin(b + pi / 6), z + .47 * math.cos(b + pi / 6)), .14, .05, 'orange', 'carterS') for b in [pi * k / 6 for k in range(6)]]
    lot(P, a, 'brasP'); l = vide('LameF', xs, by_, z)
    lot([cyl(.39, .025, xs - .0125, by_, z, 'lame', 30, 0, 'disqueS', 'x'), cyl(.09, .06, xs - .04, by_, z, N, 12, 0, 'flasqueL', 'x')] + [poutre((xs, by_ + .37 * math.sin(k * pi / 8), z + .37 * math.cos(k * pi / 8)), (xs, by_ + .42 * math.sin(k * pi / 8 + .1), z + .42 * math.cos(k * pi / 8 + .1)), .03, .05, N, 'dentL') for k in range(16)], l, 'lameP'); enfant(l, a)
    box(.34, .2, .44, xs, B, z, N, .01, 'bacS'); box(.28, .04, .38, xs, B + .18, z, 'sable', 0, 'sciureB')
    # E. la grume : trois billots bout à bout (0 devant)
    for i in range(3): x = xc + .4 * (1 - i); v = vide('Billot%d' % i, x, y, z); lot([cyl(r, .398, x - .199, y, z, 'bois', 14, 0, 'billot', 'x'), cyl(r - .03, .404, x - .202, y, z, 'boisF', 14, 0, 'coeurB', 'x')], v, 'billotP')
    # F. sas de sortie et trappe
    box(.44, .16, 1.36, 1.28, B, z, C, .02, 'basSas'); box(.44, .22, 1.36, 1.28, y + .46, z, C, .03, 'hautSas'); [box(.44, y + .48 - B - .12, .4, 1.28, B + .14, z + s * .48, C, .02, 'joueSas') for s in (-1, 1)]
    for k in range(5): box(.02, y + .47 - B - .32, .108, 1.068 + .004 * (k % 2), B + .32, z - .224 + k * .112, 'noir', 0, 'laniere')     # rideau : les billots disparaissent derrière
    box(.02, y + .36 - B, .56, 1.482, B + .15, z, 'noir', 0, 'fondSas'); box(.46, .07, 1.38, 1.28, y + .55, z, 'orange', 0, 'bandeSas'); bouche(2, .5, '+x', False, .5, None)
    # G. chaudière à sciure : l'aspiration de la scie la nourrit, elle fait la pression d'huile de la grue et de la scie (pas de courant)
    hx, hz = 1.02, -1.05; box(1.3, 1.0, 1.3, hx, B, hz, C, .05, 'salle'); box(1.32, .1, 1.32, hx, B + .72, hz, 'orange', 0, 'bandeSalle'); box(1.38, .07, 1.38, hx, B + 1.0, hz, N, .02, 'toitSalle')
    cyl(.17, 1.3, 1.36, B + 1.07, -1.42, F, 16, 0, 'cheminee'); cyl(.2, .08, 1.36, B + 2.3, -1.42, N, 16, 0, 'chapeau'); vide('Fumee1', 1.36, B + 2.45, -1.42)
    box(.5, .4, .03, .8, B + .16, hz + .66, N, 0, 'porteFoyer'); box(.3, .1, .02, .8, B + .3, hz + .68, 'chaud', 0, 'lueurFoyer')
    tube(arrondi([(xs, B + .1, z - .2), (xs, B + .1, -.12), (.62, B + .1, -.12), (.62, B + .5, -.12), (.62, B + .5, hz + .62)], .1), .07, A, 'aspiration')
    for o in (-.05, .05): tube(arrondi([(.42, B + .3 + o, hz - .1), (-.1, B + .3 + o, hz - .1), (-.1, B + .3 + o, mz + o), (xc + .1, B + .3 + o, mz + o)], .1), .025, N, 'huileG')


def n_forestiere():
    """exploitation forestière (4 × 4) : tas de grumes (arrière) -> grue à pince -> ligne à rouleaux -> scie qui descend et coupe trois billots -> sas -> trappe (+x).
       Vides : GrueF (tourne en y autour du mât), GrappinF (coulisse en y, contre-tourne), MachF0/MachF1 (mâchoires, en x), BrasS (bras de scie, en x), LameF (tourne en x),
       Billot0..2 (la grume : trois billots bout à bout, 0 devant). Pose de base : la pince fermée sur une grume posée sur la ligne"""
    B = socleC(3.86, 3.86); C, F, N, A, J = 'coque', 'coqueF', 'graphite', 'acierC', 'jaune'; lot = _lotM; pi = math.pi
    y, z, xc, mz, xs, r, zt, py, pz = [FO[k] for k in ('y', 'z', 'x', 'mz', 'xs', 'r', 'zt', 'py', 'pz')]; PAL.update(ecorceF=('#7d5233', .9, 0), coeurF=('#e2b87c', .8, 0))
    by = lambda x, y, z, R, k=6, q=.018: [rivet(x + R * math.cos(a), y, z + R * math.sin(a), 'y', q) for a in [(i + .5) * 2 * pi / k for i in range(k)]]
    # A. tas de grumes, tenu par quatre ranchers
    for x in (xc - .4, xc + .4): box(.12, .08, .98, x, B, zt, N, 0, 'longrine'); [box(.07, .52, .07, x, B + .06, zt + s * .465, N, 0, 'rancher') for s in (-1, 1)]; [box(.09, .05, .09, x, B + .56, zt + s * .465, J, 0, 'capRancher') for s in (-1, 1)]
    q = r + .005; dy = q * 3 ** .5; y0 = B + .08 + q
    for n, L in enumerate(((-2, 0, 2), (-1, 1), (0,))):
        for k in L: X = xc + (.03 if (k + n) % 3 else -.02) * (n < 2); cyl(q, 1.2, X - .6, y0 + n * dy, zt + k * q, 'ecorceF', 14, 0, 'grumeT', 'x'); cyl(q - .03, 1.206, X - .603, y0 + n * dy, zt + k * q, 'coeurF', 14, 0, 'coeurT', 'x')
    [tore(.055, .006, xc + .604 + (.03 if (k + n) % 3 else -.02) * (n < 2), y0 + n * dy, zt + k * q, 'ecorceF', 12, 4, 'detCerne', 'x') for n, L in enumerate(((-2, 0, 2), (-1, 1), (0,))) for k in L]
    # B. grue : mât fixe, flèche tournante, tige qui coulisse, pince à deux mâchoires
    cyl(.27, .1, xc, B, mz, N, 20, .01, 'piedGrue'); cyl(.13, 2.1, xc, B + .1, mz, F, 18, 0, 'matGrue');
    by(xc, B + .1, mz, .215, 8, .022); [poutre((xc + .12 * math.cos(b), B + .1, mz + .12 * math.sin(b)), (xc + .12 * math.cos(b), B + .3, mz + .12 * math.sin(b)), .025, .16 if k % 2 else .16, N, 'gousset') for k, b in enumerate((0, pi / 2, pi, 3 * pi / 2))]
    cyl(.155, .06, xc, B + 1.1, mz, N, 18, 0, 'bagueMat'); cyl(.175, .08, xc, B + 2.13, mz, N, 18, .01, 'couronneMat')
    for o in (-.04, .04): tube([(xc + .15, B + .38, mz + o), (xc + .15, B + 2.12, mz + o)], .018, N, 'huileMat')
    [box(.06, .04, .14, xc + .15, B + v, mz, F, 0, 'collierH') for v in (.7, 1.5, 1.95)]
    yb = B + 2.2
    g = vide('GrueF', xc, yb, mz)
    lot([cyl(.19, .3, xc, yb, mz, J, 18, .015, 'tourelle'), box(.2, .22, .97, xc, yb + .06, mz + .475, J, .02, 'fleche'), box(.24, .26, .34, xc, yb + .04, mz - .3, N, .02, 'contrepoids'), box(.28, .34, .28, xc, yb, z, N, .02, 'coulisseau'), cyl(.11, .06, xc, yb + .3, mz, N, 14, 0, 'capTour'), box(.12, .05, .5, xc, yb + .28, mz + .46, N, 0, 'cheminH'), cyl(.075, .16, xc + .13, yb + .17, z, F, 12, 0, 'moteurCoul', 'x'),
         box(.215, .06, .06, xc, yb + .14, mz + .3, 'noir', 0, 'zebre'), box(.215, .06, .06, xc, yb + .14, mz + .5, 'noir', 0, 'zebre'), box(.215, .06, .06, xc, yb + .14, mz + .7, 'noir', 0, 'zebre'), cyl(.075, .05, xc, yb + .34, z, J, 12, 0, 'bagueCoul')], g, 'grueP')
    h = vide('GrappinF', xc, y, z); lot([cyl(.05, 1.78, xc, y + .28, z, A, 12, 0, 'tige'), box(.3, .1, .24, xc, y + .2, z, N, .01, 'tetePince'), cyl(.085, .06, xc, y + .3, z, J, 12, 0, 'rotateur'), cyl(.03, .34, xc - .17, y + .22, z - .08, A, 8, 0, 'axePince', 'x'), cyl(.03, .34, xc - .17, y + .22, z + .08, A, 8, 0, 'axePince', 'x'), cyl(.075, .03, xc, y + 2.05, z, N, 12, 0, 'buteeTige')], h, 'grappinP')
    for i, s in enumerate((-1, 1)):
        m = vide('MachF%d' % i, xc, y + .22, z + s * .08)
        lot([poutre((xc, y + .22, z + s * .08), (xc, y + .06, z + s * .21), .2, .05, J, 'macho'), poutre((xc, y + .08, z + s * .208), (xc, y - .07, z + s * .165), .2, .05, J, 'macho'), poutre((xc, y - .055, z + s * .17), (xc, y - .125, z + s * .09), .2, .045, J, 'macho')], m, 'machoireP'); enfant(m, h)
    enfant(h, g)
    # C. ligne à rouleaux jusqu'au sas
    for s in (-1, 1): box(2.86, .1, .06, -.37, y - .28, z + s * .25, N, 0, 'railL')
    for x in (-1.72, -1.45, -.75, -.48, -.21, .34, .62, .9): cyl(.05, .46, x, y - r - .05, z - .23, A, 10, 0, 'rouleauL', 'z')
    for x in (-1.6, -.55, .75): box(.08, y - .28 - B, .56, x, B, z, N, 0, 'piedL')
    box(.06, .3, .5, -1.8, y - .24, z, J, .01, 'butee'); box(.012, .12, .4, -1.764, y - .06, z, 'noir', 0, 'tampon')
    box(2.7, .13, .07, -.37, y - .3, z + .315, F, .01, 'carterChaine'); [rivet(x, y - .235, z + .35, 'z', .018) for x in (-1.6, -1.1, -.6, -.1, .4, .85)]        # la chaîne qui entraîne les rouleaux
    box(.2, .2, .16, -1.45, B + .06, z + .36, N, .01, 'reducteurL'); cyl(.075, .24, -1.35, B + .16, z + .36, 'bleu', 14, .01, 'moteurL', 'x'); box(.3, .06, .16, -1.38, B, z + .36, N, 0, 'socleL')
    for s in (-1, 1): [poutre((x, y - .2, z + s * .27), (x, y + .02, z + s * .3), .05, .04, J, 'guideG') for x in (-1.6, -.62, .5)]
    # D. scie : poteau, bras qui descend, lame et son carter, moteur au bout du bras ; bac à sciure dessous
    for s in (-1, 1): box(.1, py - B + .08, .22, xs + s * .2, B, pz, C, .015, 'poteauS')
    for s in (-1, 1): box(.18, .05, .32, xs + s * .2, B, pz, N, 0, 'semelleS'); [rivet(xs + s * .2 + q, B + .05, pz + v, 'y', .018) for q in (-.06, .06) for v in (-.13, .13)]; box(.06, .1, .3, xs + s * .2, B + .3, pz, N, 0, 'renfortS')
    box(.3, .08, .1, xs, B + .3, pz, N, 0, 'entretoiseS')
    cyl(.13, .16, xs - .42, py, pz, 'bleu', 18, .01, 'verinRotatif', 'x'); cyl(.145, .03, xs - .285, py, pz, N, 18, 0, 'brideVR', 'x')        # vérin rotatif : lève et baisse le bras
    cyl(.05, .56, xs - .28, py, pz, N, 12, 0, 'axeS', 'x'); a = vide('BrasS', xs, py, pz); by_ = y + .6
    P = [poutre((xs + .07, py, pz + .12), (xs + .07, by_, z), .1, .16, J, 'brasS'), cyl(.1, .24, xs + .06, by_, z, N, 16, .01, 'moteurS', 'x'), cyl(.09, .24, xs - .12, py, pz, J, 14, 0, 'moyeuB', 'x'), box(.12, .22, .22, xs + .06, py - .2, pz + .24, N, .01, 'contrepoidsS'), poutre((xs + .06, py - .02, pz + .08), (xs + .06, py - .1, pz + .26), .08, .1, J, 'queueS')]
    P += [cyl(.108, .02, xs + q, by_, z, F, 16, 0, 'ailetteMS', 'x') for q in (.13, .18, .23)] + [box(.09, .1, .1, xs + .19, by_ + .07, z, F, 0, 'bornesMS')]
    P += [poutre((xs, by_ + .47 * math.sin(b), z + .47 * math.cos(b)), (xs, by_ + .47 * math.sin(b + pi / 6), z + .47 * math.cos(b + pi / 6)), .14, .05, 'orange', 'carterS') for b in [pi * k / 6 for k in range(6)]]
    lot(P, a, 'brasP'); l = vide('LameF', xs, by_, z)
    lot([cyl(.39, .025, xs - .0125, by_, z, 'lame', 30, 0, 'disqueS', 'x'), cyl(.09, .06, xs - .04, by_, z, N, 12, 0, 'flasqueL', 'x')] + [poutre((xs, by_ + .37 * math.sin(k * pi / 8), z + .37 * math.cos(k * pi / 8)), (xs, by_ + .42 * math.sin(k * pi / 8 + .1), z + .42 * math.cos(k * pi / 8 + .1)), .03, .05, N, 'dentL') for k in range(16)], l, 'lameP'); enfant(l, a)
    box(.34, .2, .44, xs, B, z, N, .01, 'bacS'); box(.28, .04, .38, xs, B + .18, z, 'sable', 0, 'sciureB'); [box(.05, .1, .46, xs + q * .19, B + .16, z, F, 0, 'bavetteS') for q in (-1, 1)]
    # E. la grume : trois billots bout à bout (0 devant)
    for i in range(3): x = xc + .4 * (1 - i); v = vide('Billot%d' % i, x, y, z); lot([cyl(r, .398, x - .199, y, z, 'ecorceF', 14, 0, 'billot', 'x'), cyl(r - .03, .404, x - .202, y, z, 'coeurF', 14, 0, 'coeurB', 'x')], v, 'billotP')
    # F. sas de sortie et trappe
    box(.44, .16, 1.36, 1.28, B, z, C, .02, 'basSas'); box(.44, .22, 1.36, 1.28, y + .46, z, C, .03, 'hautSas'); [box(.44, y + .48 - B - .12, .4, 1.28, B + .14, z + s * .48, C, .02, 'joueSas') for s in (-1, 1)]
    for k in range(5): box(.02, y + .47 - B - .32, .108, 1.068 + .004 * (k % 2), B + .32, z - .224 + k * .112, 'noir', 0, 'laniere')     # rideau : les billots disparaissent derrière
    box(.02, y + .36 - B, .56, 1.482, B + .15, z, 'noir', 0, 'fondSas'); box(.46, .07, 1.38, 1.28, y + .55, z, 'orange', 0, 'bandeSas'); bouche(2, .5, '+x', False, .5, None)
    [box(.45, .012, .012, 1.28, B + v, z + .682, N, 0, 'detJointSas') for v in (.4, .75)]; [rivet(1.28 + q, B + v, z + .682, 'z', .02) for q in (-.17, .17) for v in (.24, .56, .92)]; box(.05, .06, .62, 1.05, y + .4, z, N, 0, 'tringleR')
    # G. chaudière à sciure : l'aspiration de la scie la nourrit, elle fait la pression d'huile de la grue et de la scie (pas de courant)
    hx, hz = 1.02, -1.05; box(1.3, 1.0, 1.3, hx, B, hz, C, .05, 'salle'); box(1.32, .1, 1.32, hx, B + .72, hz, 'orange', 0, 'bandeSalle'); box(1.38, .07, 1.38, hx, B + 1.0, hz, N, .02, 'toitSalle')
    cyl(.17, 1.3, 1.36, B + 1.07, -1.42, F, 16, 0, 'cheminee'); cyl(.2, .08, 1.36, B + 2.3, -1.42, N, 16, 0, 'chapeau'); vide('Fumee1', 1.36, B + 2.45, -1.42)
    cyl(.23, .06, 1.36, B + 1.06, -1.42, N, 16, 0, 'solin'); [cyl(.182, .035, 1.36, B + v, -1.42, N, 16, 0, 'cerclage') for v in (1.5, 1.95)]
    [poutre((1.36 - .17, B + 1.95, -1.42), (.62, B + 1.07, -1.42), .02, .02, N, 'hauban'), poutre((1.36, B + 1.95, -1.42 + .17), (1.36, B + 1.07, -.62), .02, .02, N, 'hauban')]
    box(.52, .07, .42, .78, B + 1.07, -.82, F, .01, 'trappeToit'); box(.2, .03, .04, .78, B + 1.14, -.68, J, 0, 'poigneeToit')
    for v in (-.5, .5): box(.012, .7, .012, hx + .652, B, hz + v, N, 0, 'detJointCh')
    ouies(hx + .66, B + .42, hz + .2, 4, 'z', .5, N)
    box(.5, .4, .03, .8, B + .16, hz + .66, N, 0, 'porteFoyer'); box(.3, .1, .02, .8, B + .3, hz + .68, 'chaud', 0, 'lueurFoyer'); [box(.32, .016, .02, .8, B + v, hz + .69, N, 0, 'barreauF') for v in (.325, .36)]; box(.03, .18, .04, 1.0, B + .27, hz + .69, J, 0, 'poigneeF'); [cyl(.025, .07, .56, B + v, hz + .68, N, 8, 0, 'gond') for v in (.2, .46)]
    cyl(.085, .05, 1.36, B + .56, hz + .65, N, 16, 0, 'boitierM', 'z'); cyl(.07, .01, 1.36, B + .56, hz + .7, 'blanc', 16, 0, 'cadranM', 'z'); poutre((1.34, B + .54, hz + .714), (1.39, B + .6, hz + .714), .012, .006, 'rouge', 'aiguilleM')
    tube(arrondi([(xs, B + .1, z - .2), (xs, B + .1, -.12), (.62, B + .1, -.12), (.62, B + .5, -.12), (.62, B + .5, hz + .62)], .1), .07, A, 'aspiration'); cyl(.095, .04, .62, B + .5, hz + .67, N, 14, 0, 'brideAsp', 'z'); cyl(.095, .04, xs, B + .1, z - .26, N, 14, 0, 'brideAsp', 'z'); cyl(.09, .05, .62, B + .28, -.12, N, 14, 0, 'brideAsp')
    for o in (-.05, .05): tube(arrondi([(.42, B + .3 + o, hz - .1), (-.1, B + .3 + o, hz - .1), (-.1, B + .3 + o, mz + o), (xc + .1, B + .3 + o, mz + o)], .1), .025, N, 'huileG')
    # groupe hydraulique contre la chaudière : cuve, accumulateur ; les deux tuyaux partent vers la grue
    box(.2, .42, .5, .28, B, hz - .1, 'coqueF', .02, 'cuveH'); box(.22, .04, .52, .28, B + .42, hz - .1, N, .005, 'couvH'); cyl(.06, .3, .28, B + .46, hz + .02, 'bleu', 12, .02, 'accuH'); cyl(.03, .05, .28, B + .46, hz - .2, J, 10, 0, 'bouchonH')
    # huile de la scie : sous la ligne, jusqu'au vérin rotatif
    tube(arrondi([(.28, B + .06, hz + .14), (.28, B + .06, -.3), (-.36, B + .06, -.3), (-.36, B + .06, pz), (-.36, py - .1, pz)], .1), .025, N, 'huileS')
    # pupitre et sol
    box(.4, .637, .24, -.95, B, 1.5, C, .02, 'pupitre'); poutre((-1.17, B + .66, 1.5), (-.73, B + .66, 1.5), .3, .05, N, 'plateauP'); box(.24, .012, .13, -1.0, B + .684, 1.5, 'cyan', 0, 'ecranP'); cyl(.035, .03, -.81, B + .684, 1.5, 'rouge', 10, 0, 'arretU')
    box(.36, .5, .012, -.95, B + .06, 1.626, N, 0, 'detPorteP')
    dalles(3.6, 3.6, B); hachures((1.72, -1.7), (1.72, -.35), .1, B + .006); hachures((-1.72, 1.74), (1.72, 1.74), .1, B + .006)


# hangar à drones : casiers (pas en x, premier, hauteur du premier niveau, pas en y), milieu des casiers, allée ; caisses mobiles : casiers laissés vides
HG = dict(px=.46, x0=-1.61, y0=.5, py=.5, zr=-1.1, z=.02, ya=.95, xi=1.75, xo=-1.65, vides={1: ((6, 3), (2, 2), (4, 3)), 2: ((6, 5), (2, 2), (4, 6))})
def n_hangar_bloc(niv=1):
    """hangar à drones (8 × 8), ébauche. Les huit trappes amènent les pièces -> elles arrivent en caisses par le sas d'entrée (+x) -> le transtockeur les range dans les casiers
       -> il en ressort une et la pousse dans le monte-charge (-x) -> les drones la prennent sur les aires. Niveau I : trois aires sur la terrasse avant ; niveau II : trois niveaux
       de casiers de plus et trois aires de plus sur le toit arrière. Vides : TranslH (glisse en x), NacelleH (en y), FourcheH (en z), CaisseM0..2, StockH1..4 (remplissage)"""
    PAL.update(caiO=('#e08a3a', .7, 0), caiB=('#4f8fc4', .7, 0), caiJ=('#e3bb48', .7, 0), caiV=('#6fa36a', .7, 0)); B = socleC(7.86, 7.86); C, F, N, A, J, M = 'coque', 'coqueF', 'graphite', 'acierC', 'jaune', 'bleu'; lot = _lotM; pi = math.pi
    px, x0, y0, py, zr, z, ya, xi, xo = [HG[k] for k in ('px', 'x0', 'y0', 'py', 'zr', 'z', 'ya', 'xi', 'xo')]; nl = 4 if niv == 1 else 7; X = lambda i: x0 + i * px; Y = lambda k: y0 + k * py
    za, zb, W = .75, -.82, 2.8; h1 = 1.66; h2 = y0 + nl * py + .22           # bords de l'allée, demi-largeur ; hauteur de la terrasse, du corps arrière
    # A. terrasse avant, corps arrière (creusé pour les casiers), murets aux deux bouts de l'allée
    box(2 * W, h1 - B, W - za, 0, B, (W + za) / 2, C, .05, 'terrasse'); box(2 * W + .06, .1, W - za + .06, 0, h1 - .15, (W + za) / 2, M, 0, 'bandeT'); box(2 * W - .3, .04, W - za - .3, 0, h1 - .01, (W + za) / 2, N, .01, 'solT')
    zf = zr - .24; box(2 * W, h2 - B, W + zf, 0, B, (zf - W) / 2, C, .05, 'corpsA'); xr = X(8) - px / 2 + .03
    for a, b in ((-W + .025, x0 - px / 2 - .03), (xr, W - .025)): box(b - a, h2 - B - .21, zb - zf + .1, (a + b) / 2, B, (zf + zb) / 2 - .05, C, .03, 'montantC')
    box(2 * W, .22, zb - zf + .1, 0, h2 - .22, (zf + zb) / 2 - .05, C, .03, 'linteau'); box(2 * W + .06, .1, W + zb + .06, 0, h2 - .34, (zb - W) / 2, M, 0, 'bandeA'); box(2 * W - .3, .04, W + zb - .3, 0, h2 - .01, (zb - W) / 2, N, .01, 'solA')
    if niv > 1: box(2 * W + .06, .1, W + zf + .03, 0, 2.38, (zf - W) / 2 - .03, M, 0, 'bandeA2')
    # B. casiers : fond sombre, montants, tablettes ; les caisses en quatre groupes, montrés selon le stock
    box(8 * px, h2 - B - .22, .03, X(3.5), B, zf + .02, 'noir', 0, 'fondC')
    for i in range(9): box(.04, nl * py + .12, .4, X(i) - px / 2, y0 - .12, zr + .02, A, 0, 'montantR')
    for i in range(9):                                                         # une cornière par montant et par niveau : la fourche passe entre deux
        for k in range(nl): box(.15 if 0 < i < 8 else .11, .035, .38, X(i) - px / 2 + (.03 if i == 0 else -.03 if i == 8 else 0), Y(k) - .045, zr + .02, A, 0, 'corniere')
    box(8 * px, y0 - .14 - B, .4, X(3.5), B, zr + .02, N, 0, 'socleR')
    R = random.Random(5); G4 = [[], [], [], []]; cs = [(i, k) for k in range(nl) for i in range(8) if (i, k) not in HG['vides'][niv]]; R.shuffle(cs)
    for n, (i, k) in enumerate(cs[:int(len(cs) * .86)]): G4[n % 4].append(box(.36, .3, .32, X(i), Y(k) - .01, zr + .02, ('caiO', 'caiB', 'caiJ', 'caiV')[R.randrange(4)], .015, 'caisseR'))
    for n, L in enumerate(G4): lot(L, vide('StockH%d' % (n + 1), 0, 0, 0), 'stock')
    # C. allée : sol, rails
    box(2 * W - .06, .06, za - zb + .02, 0, B - .01, (za + zb) / 2, N, 0, 'solAllee'); [box(3.9, .06, .06, .05, B + .04, z + v, A, 0, 'railT') for v in (.18, .48)]
    # D. transtockeur : chariot et mât, nacelle, fourche (pose de base : devant le sas d'entrée)
    hm = h2 - .1; t = vide('TranslH', xi, B, z); lot([box(.62, .14, .5, xi, B + .11, z + .33, J, .02, 'chariotT'), box(.08, hm - B - .2, .1, xi - .16, B + .2, z + .42, J, .01, 'matT'), box(.08, hm - B - .2, .1, xi + .16, B + .2, z + .42, J, .01, 'matT'), box(.5, .14, .2, xi, hm - .05, z + .42, N, .02, 'teteT'), box(.2, .3, .16, xi, B + .25, z + .42, N, .01, 'treuilT')], t, 'transl')
    n = vide('NacelleH', xi, ya, z); lot([box(.5, .06, .46, xi, ya - .12, z + .04, N, .01, 'plateauN'), box(.5, .34, .06, xi, ya - .12, z + .31, 'orange', .01, 'dosN')], n, 'nacelle'); enfant(n, t)
    f = vide('FourcheH', xi, ya, z); lot([box(.26, .03, .42, xi, ya - .058, z - .02, A, 0, 'fourche')], f, 'fourcheP'); enfant(f, n)
    for i, m in enumerate(('caiO', 'caiB', 'caiJ')): a, k = HG['vides'][niv][i]; v = vide('CaisseM%d' % i, X(a), Y(k) + .015, zr + .02); lot([box(.36, .3, .32, X(a), Y(k) - .01, zr + .02, m, .015, 'caisseM')], v, 'caisseMo')
    # E. sas d'entrée (+x) et monte-charge (-x), rideaux noirs, tables à rouleaux
    for s, x, w, hh in ((1, 2.45, .7, 1.78), (-1, -2.4, .8, h2 + .35)):
        xf = x - s * w / 2; zz = z; box(w, hh - 1.42, 1.1, x, 1.42, z + .12, C, .03, 'hautS'); box(w, ya - .2 - B, 1.1, x, B, z + .12, C, .02, 'basS'); [box(w, 1.5 - ya + .2, d, x, ya - .22, v, C, .02, 'joueS') for v, d in ((z - .345, .17), (z + .455, .43))]
        box(.1, 1.54 - ya, .4, x + s * (w / 2 - .06), ya - .21, z - .02, C, 0, 'fondS')
        for k in range(4): box(.02, .66, .108, xf + s * (.02 + .004 * (k % 2)), ya - .2, z - .17 + k * .113, 'noir', 0, 'rideauS')
        box(w + .04, .09, 1.14, x, hh - .22, z + .12, 'orange' if s < 0 else 'vert', 0, 'bandeS'); box(.1, .07, .44, xf - s * .05, ya - .16, z, A, 0, 'seuilS')
    # F. monte-charge : porte vers la terrasse (et vers le toit arrière au niveau II), vigie, antenne
    box(.56, .5, .03, -2.4, h1 + .03, z + .68, N, 0, 'porteM'); box(.5, .06, .3, -2.4, h1 + .02, z + .82, J, 0, 'seuilM')
    if niv > 1: box(.56, .32, .03, -2.4, h2 + .02, z - .44, N, 0, 'porteM')
    yt = h2 + .35; box(.66, .34, .8, -2.4, yt, z + .12, N, .03, 'vigie'); box(.68, .16, .82, -2.4, yt + .1, z + .12, 'cyan', 0, 'vitreV'); box(.8, .06, .94, -2.4, yt + .34, z + .12, C, .02, 'toitV'); cyl(.02, .7, -2.55, yt + .4, z - .1, N, 8, 0, 'antenne'); sphere(.05, -2.55, yt + 1.12, z - .1, 'rouge', 8, 6, 'feuA')
    # G. aires des drones : disque, cercle lumineux, borne de recharge
    P = [(x, h1 + .03, 1.8) for x in (-1.85, 0, 1.85)] + ([(x, h2 + .03, -1.86) for x in (-1.85, 0, 1.85)] if niv > 1 else [])
    for x, y, v in P: cyl(.8, .05, x, y, v, F, 32, 0, 'aire'); tore(.7, .025, x, y + .05, v, 'cyan', 32, 5, 'cercleA'); [box(.07, .012, .42, x + q, y + .045, v, M, 0, 'lettreH') for q in (-.13, .13)]; box(.2, .012, .07, x, y + .045, v, M, 0, 'lettreH')
    if niv == 1: box(1.3, .5, .9, -1.6, h2 + .03, -1.95, F, .03, 'groupeFroid'); ventilo(-1.6, h2 + .53, -1.95, .3, 1); box(1.2, .28, .8, .2, h2 + .03, -1.95, C, .03, 'trappeToit')
    # H. les huit trappes
    for q in (-1.5, 1.5):
        for a in ((4, q, '+x'), (-4, q, '-x'), (q, 4, '+z'), (q, -4, '-z')): bouche(a[0], a[1], a[2], True, 1.2, None)


def n_hangar(niv=1):
    """hangar à drones (8 × 8), détaillé. Les huit trappes amènent les pièces -> elles arrivent en caisses par le sas d'entrée (+x) -> le transtockeur les range dans les casiers
       -> il en ressort une et la pousse dans le monte-charge (-x) -> les drones la prennent sur les aires. Niveau I : trois aires sur la terrasse avant ; niveau II : trois niveaux
       de casiers de plus et trois aires de plus sur le toit arrière. Vides : TranslH (glisse en x), NacelleH (en y), FourcheH (en z), CaisseM0..2, StockH1..4 (remplissage)"""
    PAL.update(caiO=('#e08a3a', .7, 0), caiB=('#4f8fc4', .7, 0), caiJ=('#e3bb48', .7, 0), caiV=('#6fa36a', .7, 0), caiS=('#e9e4d6', .8, 0), lampeH=('#fff3d6', .4, 0, '#ffe2a8', 1.6)); B = socleC(7.86, 7.86); C, F, N, A, J, M = 'coque', 'coqueF', 'graphite', 'acierC', 'jaune', 'bleu'; lot = _lotM; pi = math.pi
    px, x0, y0, py, zr, z, ya, xi, xo = [HG[k] for k in ('px', 'x0', 'y0', 'py', 'zr', 'z', 'ya', 'xi', 'xo')]; nl = 4 if niv == 1 else 7; X = lambda i: x0 + i * px; Y = lambda k: y0 + k * py
    za, zb, W = .75, -.82, 2.8; h1 = 1.66; h2 = y0 + nl * py + .22           # bords de l'allée, demi-largeur ; hauteur de la terrasse, du corps arrière
    # A. terrasse avant, corps arrière (creusé pour les casiers), murets aux deux bouts de l'allée
    box(2 * W, h1 - B, W - za, 0, B, (W + za) / 2, C, .05, 'terrasse'); box(2 * W + .06, .1, W - za + .06, 0, h1 - .15, (W + za) / 2, M, 0, 'bandeT'); box(2 * W - .3, .04, W - za - .3, 0, h1 - .01, (W + za) / 2, N, .01, 'solT')
    zf = zr - .24; box(2 * W, h2 - B, W + zf, 0, B, (zf - W) / 2, C, .05, 'corpsA'); xr = X(8) - px / 2 + .03
    for a, b in ((-W + .025, x0 - px / 2 - .03), (xr, W - .025)): box(b - a, h2 - B - .21, zb - zf + .1, (a + b) / 2, B, (zf + zb) / 2 - .05, C, .03, 'montantC')
    box(2 * W, .22, zb - zf + .1, 0, h2 - .22, (zf + zb) / 2 - .05, C, .03, 'linteau'); box(2 * W + .06, .1, W + zb + .06, 0, h2 - .34, (zb - W) / 2, M, 0, 'bandeA'); box(2 * W - .3, .04, W + zb - .3, 0, h2 - .01, (zb - W) / 2, N, .01, 'solA')
    if niv > 1: box(2 * W + .06, .1, W + zf + .03, 0, 2.38, (zf - W) / 2 - .03, M, 0, 'bandeA2')
    # B. casiers : fond sombre, montants, tablettes ; les caisses en quatre groupes, montrés selon le stock
    box(8 * px, h2 - B - .22, .03, X(3.5), B, zf + .02, 'noir', 0, 'fondC')
    for i in range(9): box(.04, nl * py + .12, .4, X(i) - px / 2, y0 - .12, zr + .02, A, 0, 'montantR')
    for i in range(9):                                                         # une cornière par montant et par niveau : la fourche passe entre deux
        for k in range(nl): box(.15 if 0 < i < 8 else .11, .035, .38, X(i) - px / 2 + (.03 if i == 0 else -.03 if i == 8 else 0), Y(k) - .045, zr + .02, A, 0, 'corniere')
    box(8 * px, y0 - .14 - B, .4, X(3.5), B, zr + .02, N, 0, 'socleR')
    cai = lambda x, yb, zc, m, nom: [box(.35, .26, .31, x, yb, zc, m, 0, nom), box(.37, .045, .33, x, yb + .255, zc, m, 0, nom), box(.13, .09, .012, x + .07, yb + .1, zc + .157, 'caiS', 0, nom)]
    R = random.Random(5); G4 = [[], [], [], []]; cs = [(i, k) for k in range(nl) for i in range(8) if (i, k) not in HG['vides'][niv]]; R.shuffle(cs)
    for n, (i, k) in enumerate(cs[:int(len(cs) * .86)]): G4[n % 4].extend(cai(X(i), Y(k) - .01, zr + .02, ('caiO', 'caiB', 'caiJ', 'caiV')[R.randrange(4)], 'caisseR'))
    for n, L in enumerate(G4): lot(L, vide('StockH%d' % (n + 1), 0, 0, 0), 'stock')
    # C. allée : sol, rails
    box(2 * W - .06, .06, za - zb + .02, 0, B - .01, (za + zb) / 2, N, 0, 'solAllee'); [box(3.9, .06, .06, .05, B + .04, z + v, A, 0, 'railT') for v in (.18, .48)]
    # D. transtockeur : chariot et mât, nacelle, fourche (pose de base : devant le sas d'entrée)
    hm = h2 - .1; t = vide('TranslH', xi, B, z); lot([box(.62, .14, .5, xi, B + .11, z + .33, J, .02, 'chariotT'), box(.08, hm - B - .2, .1, xi - .16, B + .2, z + .42, J, .01, 'matT'), box(.08, hm - B - .2, .1, xi + .16, B + .2, z + .42, J, .01, 'matT'), box(.5, .14, .2, xi, hm - .05, z + .42, N, .02, 'teteT'), box(.18, .24, .2, xi, B + .25, z + .46, N, .01, 'treuilT'), cyl(.07, .2, xi - .1, B + .56, z + .46, 'bleu', 12, 0, 'moteurT', 'x'), box(.014, hm - B - .7, .014, xi - .04, B + .6, z + .4, 'noir', 0, 'cableT'), box(.014, hm - B - .7, .014, xi + .04, B + .6, z + .4, 'noir', 0, 'cableT'),
         *[cyl(.055, .05, xi + q, B + .115, z + v - .025, N, 12, 0, 'galetT', 'z') for q in (-.22, .22) for v in (.18, .48)], *[box(.26, .04, .06, xi, B + .95 + k * .62, z + .43, J, 0, 'entretoiseT') for k in range(int((hm - B - 1.) / .62) + 1)], box(.04, .06, .14, xi, B + .3, z + .61, 'orange', 0, 'frotteurT')], t, 'transl')
    n = vide('NacelleH', xi, ya, z); lot([box(.5, .06, .46, xi, ya - .12, z + .04, N, .01, 'plateauN'), box(.5, .34, .06, xi, ya - .12, z + .31, 'orange', .01, 'dosN'), *[box(.05, .4, .07, xi + q, ya - .15, z + .355, N, 0, 'patinN') for q in (-.16, .16)], *[box(.03, .05, .36, xi + q, ya - .06, z - .0, N, 0, 'glissiereN') for q in (-.19, .19)]], n, 'nacelle'); enfant(n, t)
    f = vide('FourcheH', xi, ya, z); lot([box(.26, .03, .42, xi, ya - .058, z - .02, A, 0, 'fourche')], f, 'fourcheP'); enfant(f, n)
    for i, m in enumerate(('caiO', 'caiB', 'caiJ')): a, k = HG['vides'][niv][i]; v = vide('CaisseM%d' % i, X(a), Y(k) + .015, zr + .02); lot(cai(X(a), Y(k) - .01, zr + .02, m, 'caisseM'), v, 'caisseMo')
    # E. sas d'entrée (+x) et monte-charge (-x), rideaux noirs, tables à rouleaux
    for s, x, w, hh in ((1, 2.45, .7, 1.78), (-1, -2.4, .8, h2 + .35)):
        xf = x - s * w / 2; zz = z; box(w, hh - 1.42, 1.1, x, 1.42, z + .12, C, .03, 'hautS'); box(w, ya - .2 - B, 1.1, x, B, z + .12, C, .02, 'basS'); [box(w, 1.5 - ya + .2, d, x, ya - .22, v, C, .02, 'joueS') for v, d in ((z - .345, .17), (z + .455, .43))]
        box(.1, hh - .045 - B, 1.124, x + s * (w / 2 - .037), B, z + .12, C, .012, 'murS')      # mur extérieur d'un seul tenant (avant le 26/12, une plaque trop étroite laissait deux fentes)
        for k in range(4): box(.02, .66, .108, xf + s * (.02 + .004 * (k % 2)), ya - .2, z - .17 + k * .113, 'noir', 0, 'rideauS')
        box(w + .04, .09, 1.14, x, hh - .22, z + .12, 'orange' if s < 0 else 'vert', 0, 'bandeS'); box(.1, .07, .44, xf - s * .05, ya - .16, z, A, 0, 'seuilS')
    # F. monte-charge : porte vers la terrasse (et vers le toit arrière au niveau II), vigie, antenne
    box(.6, .56, .03, -2.4, h1 + .03, z + .68, N, 0, 'cadreM'); box(.5, .06, .3, -2.4, h1 + .02, z + .82, J, 0, 'seuilM')
    if niv > 1: box(.56, .32, .03, -2.4, h2 + .02, z - .44, N, 0, 'cadreM')
    yt = h2 + .35; box(.66, .34, .8, -2.4, yt, z + .12, N, .03, 'vigie'); box(.68, .16, .82, -2.4, yt + .1, z + .12, 'cyan', 0, 'vitreV'); box(.8, .06, .94, -2.4, yt + .34, z + .12, C, .02, 'toitV'); cyl(.02, .7, -2.55, yt + .4, z - .1, N, 8, 0, 'antenne'); sphere(.05, -2.55, yt + 1.12, z - .1, 'rouge', 8, 6, 'feuA')
    # G. aires des drones : disque, cercle lumineux, borne de recharge
    P = [(x, h1 + .03, 1.8) for x in (-1.85, 0, 1.85)] + ([(x, h2 + .03, -1.86) for x in (-1.85, 0, 1.85)] if niv > 1 else [])
    for x, y, v in P: cyl(.8, .05, x, y, v, F, 32, 0, 'aire'); tore(.7, .025, x, y + .05, v, 'cyan', 32, 5, 'cercleA'); [box(.07, .012, .42, x + q, y + .045, v, M, 0, 'lettreH') for q in (-.13, .13)]; box(.2, .012, .07, x, y + .045, v, M, 0, 'lettreH')
    # H. les huit trappes
    for q in (-1.5, 1.5):
        for a in ((4, q, '+x'), (-4, q, '-x'), (q, 4, '+z'), (q, -4, '-z')): bouche(a[0], a[1], a[2], True, 1.2, None)
    # I. détails. Casiers : sabots orange au pied des montants, lampes sous le linteau
    [box(.07, .16, .05, X(i) - px / 2, B + .02, zr + .245, 'orange', 0, 'sabotR') for i in range(9)]
    for q in (-1.2, 0, 1.2): box(.7, .03, .08, q, h2 - .245, zb - .02, 'lampeH', 0, 'lampeR')
    # allée du robot : butoirs en bout de rails, rail d'alimentation, barrières aux deux bouts (personne n'entre quand il roule)
    for q, v in ((1.99, 1), (-1.93, -1)): box(.08, .16, .42, q, B + .05, z + .33, J, 0, 'butoirT')
    box(3.8, .05, .03, .05, B + .31, za - .03, 'orange', 0, 'railCourant'); [box(.05, .1, .05, q, B + .285, za - .012, N, 0, 'isolateur') for q in (-1.7, -.55, .6, 1.75)]
    for q in (-2.72, 2.72): [box(.045, .5, .045, q, B, v, J, 0, 'poteauB') for v in (-.78, -.5)]; [box(.03, .035, .3, q, B + v, -.64, J, 0, 'lisseB') for v in (.22, .44)]
    # sas d'entrée : porte de visite et sa poignée ; monte-charge : deux battants, feu vert, joints de panneaux
    box(.03, .5, .4, 2.815, B + .16, z + .2, F, .01, 'porteVisite'); box(.03, .1, .03, 2.84, B + .4, z + .33, N, 0, 'poigneeV'); [box(.03, .05, .06, 2.825, B + v, z + .02, N, 0, 'gondV') for v in (.24, .52)]
    [box(.25, .48, .03, -2.4 + q, h1 + .05, z + .69, A, 0, 'battantM') for q in (-.13, .13)]; box(.12, .05, .04, -2.4, h1 + .62, z + .685, 'vert', 0, 'feuM')
    if niv > 1: [box(.25, .26, .03, -2.4 + q, h2 + .04, z - .45, A, 0, 'battantM') for q in (-.13, .13)]
    for v in [.9 + .62 * k for k in range(1, int((h2 - .9) / .62) + 1)]: box(.012, .014, 1.08, -2.812, v, z + .12, N, 0, 'detJointM')
    cai(-2.4, h1 + .08, z + .87, 'caiB', 'caisseP')                              # la caisse qui vient de monter, prête pour un drone
    # vigie des drones : montants, projecteur
    for q in (-.33, .33): [box(.05, .2, .05, -2.4 + q, yt + .08, z + v, N, 0, 'montantV') for v in (-.28, .12, .52)]
    [box(.05, .2, .05, -2.4, yt + .08, z + v, N, 0, 'montantV') for v in (-.28, .52)]; cyl(.045, .05, -2.55, yt + .4, z - .1, N, 10, 0, 'piedA')
    # J. aires : bornes de recharge entre deux aires, câble vers chacune, balises
    for x, y, v in P: [cyl(.03, .05, x + .74 * math.cos(a), y + .03, v + .74 * math.sin(a), 'orange', 8, 0, 'balise') for a in (pi / 4, 3 * pi / 4, 5 * pi / 4, 7 * pi / 4)]
    for yq, v, s in [(h1 + .03, 2.42, 1)] + ([(h2 + .03, -2.48, -1)] if niv > 1 else []):
        for q in (-.925, .925):
            box(.2, .34, .14, q, yq - .005, v, F, .015, 'borneR'); box(.12, .1, .02, q, yq + .19, v - s * .075, 'vert', 0, 'ecranR'); box(.22, .03, .16, q, yq + .335, v, N, 0, 'capR')
            for d in (-1, 1): tube(arrondi([(q + d * .08, yq + .06, v), (q + d * .22, yq + .06, v), (q + d * .3, yq + .03, v - s * .16)], .06), .018, 'noir', 'cableR')
    # K. rambarde de la terrasse (trois côtés), échelle et trappe du toit arrière, grilles d'aération
    garde_corps([(-2.7, .86), (-2.7, 2.7), (2.7, 2.7), (2.7, .86)], h1 - .015, .28, N, .014)
    echelleN(0, -2.8, B, h2, '-z')
    if niv == 1:
        box(.6, .09, .55, 0, h2 + .02, -2.3, F, .015, 'trappeT'); box(.2, .035, .05, 0, h2 + .11, -2.12, J, 0, 'poigneeT')
        for q in (-1.6, 1.6): grille_toit(q, h2 + .02, -1.85, 1.1, .8, 6)
    # L. murs : joints, porte du personnel, boulons des socles ; sol : dalles, bandes de danger devant les trappes
    for q in (-2.45, -.55, .55, 2.45): box(.014, h1 - B - .3, .012, q, B + .06, 2.802, N, 0, 'detJoint'); box(.014, h2 - B - .5, .012, q, B + .06, -2.802, N, 0, 'detJoint')
    for q in (-1, 1):
        box(.012, h1 - B - .3, .014, q * 2.802, B + .06, 2.4, N, 0, 'detJoint')
    if niv > 1: [box(4.8, .014, .012, 0, v, -2.802, N, 0, 'detJoint') for v in (1.9, 3.2)]
    box(.5, .82, .04, 0, B, 2.81, N, .01, 'cadrePorte'); box(.4, .74, .04, 0, B + .02, 2.825, F, .01, 'portePers'); box(.03, .1, .03, .13, B + .36, 2.855, J, 0, 'poigneeP'); box(.62, .04, .22, 0, B + .9, 2.9, N, .005, 'auventP'); box(.3, .02, .06, 0, B + .885, 2.9, 'lampeH', 0, 'lampeP')
    dalles(7.4, 7.4, B); q = 3.6
    for a, b in (((-.7, q), (.7, q)), ((q, -.7), (q, .7)), ((-q, -.7), (-q, .7)), ((-.7, -q), (.7, -q))): hachures(a, b, .12, B + .006)


# tour logistique : côté des vaisseaux (z), fond des puits, hauteur du toit, course de l'élévateur (le conteneur du cargo pend à 3,56), dessus du mât
TL6 = dict(dz=1.5, yf=1.41, yt=1.72, course=2.15, P=4.72)
def n_tourlog_bloc():
    """tour logistique (5 × 5), ébauche. Trois trappes amènent la ressource -> le magasin du bas en remplit un conteneur dans un puits du toit -> les deux volets s'ouvrent -> l'élévateur
       du mât le monte jusque sous le cargo accroché au bras. En demande, tout se fait à l'envers et la trappe avant (+x) sort la ressource. Un poste par côté (0 : -z, 1 : +z).
       Vides : Elev0/1 (en y), ContT0/1 (conteneur), VoletT0..3 (en x : 0 et 1 côté -z, 2 et 3 côté +z, le pair vers -x), JaugeT (échelle en y : 0 à 200)"""
    PAL.update(jaugeV=('#7de08f', .4, 0, '#4fd070', 1.4)); B = socleC(4.86, 4.86); C, F, N, A, J = 'coque', 'coqueF', 'graphite', 'acierC', 'jaune'; lot = _lotM; dz, yf, yt, co, P = [TL6[k] for k in ('dz', 'yf', 'yt', 'course', 'P')]
    X, Z, px, pz = 1.5, 1.9, .67, .28                                          # demi-largeurs du magasin et d'un puits
    # A. magasin : bas plein, dessus en couronne autour des deux puits et de leur fente vers le mât
    box(2 * X, yf - .03 - B, 2 * Z, 0, B, 0, C, .04, 'magasin'); e = yt - yf + .05; y0 = yf - .05
    for s in (-1, 1):
        box(X - px, e, 2 * Z, s * (X + px) / 2, y0, 0, C, 0, 'toitM'); box(2 * px, e, Z - dz - pz, 0, y0, s * (Z + dz + pz) / 2, C, 0, 'toitM')
        for q in (-1, 1): box(px - .3, e, dz - pz - .5, q * (px + .3) / 2, y0, s * (dz - pz + .5) / 2, C, 0, 'toitM')
        box(2 * px - .03, .02, Z - .53, 0, yf - .035, s * (Z + .5) / 2 - s * .06, 'noir', 0, 'fondPuits')
        for q in (-1, 1): box(.05, .03, 2 * pz + .05, q * (px + .025), yt, s * (dz - .025), J, 0, 'cadreP')
        box(2 * px + .1, .03, .05, 0, yt, s * (dz + pz + .025), J, 0, 'cadreP')
    box(2 * px, e, 1., 0, y0, 0, C, 0, 'toitM'); [box(2 * X + .06, .1, .04, 0, yt - .18, s * (Z + .012), 'bleu', 0, 'bandeM') for s in (-1, 1)]; [box(.04, .1, 2 * Z - .02, s * (X + .012), yt - .18, 0, 'bleu', 0, 'bandeM') for s in (-1, 1)]
    # B. mât : fût, anneaux lumineux, deux rails par côté ; jauge du contenu devant et derrière
    cyl(.42, P - yt + .03, 0, yt, 0, C, 28, 0, 'fut'); cyl(.56, .1, 0, yt, 0, N, 28, .01, 'embase')
    for h in (.75, 1.5, 2.25): tore(.43, .03, 0, yt + h, 0, 'lumBleu', 32, 5, 'anneauF')
    for s in (-1, 1):
        for q in (-.2, .2): box(.06, P - yf - .19, .1, q, yf, s * .46, N, 0, 'railE')
        box(.05, 2.6, .2, s * .42, yt + .2, 0, N, .01, 'fondJ')
    v = vide('JaugeT', 0, yt + .25, 0); lot([box(.03, 2.4, .1, s * .45, yt + .25, 0, 'jaugeV', 0, 'barreJ') for s in (-1, 1)], v, 'jauge')
    # C. élévateurs : chariot sur les rails, deux bras de fourche ; conteneurs (même forme que celui du cargo)
    for n, s in enumerate((-1, 1)):
        v = vide('Elev%d' % n, 0, yf, s * dz); lot([box(.52, .3, .05, 0, yf - .01, s * .54, J, .01, 'chariotE'), *[box(.08, .035, 1.2, q, yf - .035 + .02, s * 1.14, J, 0, 'brasE') for q in (-.18, .18)]], v, 'elev')
        v = vide('ContT%d' % n, 0, yf, s * dz); lot([box(1.07, .28, .42, -.035, yf + .012, s * dz, 'creme', .01, 'caisseT'), *[box(.03, .3, .44, q, yf + .006, s * dz, N, 0, 'nervureT') for q in (-.525, -.195, .125, .455)]], v, 'cont')
        for q in (-1, 1): v = vide('VoletT%d' % (2 * n + (q > 0)), q * px / 2, yt, s * dz); lot([box(px - .005, .025, 2 * pz + .02, q * px / 2, yt + .002, s * dz, A, 0, 'volet'), box(.05, .012, 2 * pz, q * .06, yt + .027, s * dz, J, 0, 'bordV')], v, 'voletP')
    # D. tête : petite plateforme, bras d'amarrage tenus par un hauban, poste de contrôle, antenne
    cyl(.72, .1, 0, P, 0, N, 32, .01, 'plateforme'); cyl(.45, .24, 0, P - .24, 0, N, 28, 0, 'coupelle', r2=.68); tore(.71, .03, 0, P + .1, 0, 'lumBleu', 40, 5, 'bordP')
    for s in (-1, 1):
        box(.2, .16, 1.25, 0, P - .24, s * .975, N, .02, 'brasA'); box(.3, .1, .3, 0, P - .34, s * dz, 'orange', .02, 'teteA'); box(.12, .1, .12, 0, P - .44, s * dz, N, 0, 'pinceA'); [box(.04, .12, .2, q, P - .46, s * dz, N, 0, 'machoireA') for q in (-.11, .11)]
        poutre((0, P + .84, s * .04), (0, P - .1, s * 1.45), .05, .05, N, 'hauban'); sphere(.04, 0, P - .06, s * 1.58, 'feu', 8, 6, 'feuA')
    cyl(.46, .16, 0, P + .1, 0, C, 8, 0, 'posteB'); cyl(.43, .2, 0, P + .26, 0, 'vitre', 8, 0, 'vitreP'); cyl(.5, .07, 0, P + .46, 0, C, 8, 0, 'toitP'); cyl(.07, .38, 0, P + .53, 0, N, 10, 0, 'piedAnt'); cyl(.02, .5, 0, P + .9, 0, N, 6, 0, 'antenneT'); sphere(.045, 0, P + 1.42, 0, 'feu', 8, 6, 'baliseT')
    # E. trappes
    bouche(-2.5, 0, '-x', True, 2.5 - X, None); bouche(0, 2.5, '+z', True, 2.5 - Z, None); bouche(0, -2.5, '-z', True, 2.5 - Z, None); bouche(2.5, 0, '+x', False, 2.5 - X, None)


def _fuseau(secs, m, nom, n=24):
    """fuselage : anneaux (x, demi-largeur, bas, haut) à section arrondie, reliés d'avant en arrière"""
    import bmesh
    from lib import _obj
    bm = bmesh.new(); an = []; f = lambda v: math.copysign(abs(v) ** .72, v)
    for (x, w, a, b) in secs:
        an.append([bm.verts.new(G(x, (a + b) / 2 + (b - a) / 2 * f(math.sin(i / n * 2 * math.pi)), w * f(math.cos(i / n * 2 * math.pi)))) for i in range(n)])
    for A, B in zip(an, an[1:]):
        for i in range(n): bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i])).smooth = True
    bm.faces.new(an[0]); bm.faces.new(list(reversed(an[-1]))); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(bm, nom, m)
def _tranche(secs, x0, x1, e, m, nom):
    """bague qui suit le fuselage de x0 à x1, plus grosse de e"""
    def en(x):
        for A, B in zip(secs, secs[1:]):
            if min(A[0], B[0]) <= x <= max(A[0], B[0]): k = (x - A[0]) / (B[0] - A[0]); return [a + (b - a) * k for a, b in zip(A, B)]
    P = [en(x0)] + [list(q) for q in secs if min(x0, x1) < q[0] < max(x0, x1)] + [en(x1)]
    return _fuseau([(q[0], q[1] + e, q[2] - e, q[3] + e) for q in P], m, nom)
def n_cargo2():
    """cargo des tours, deuxième proposition (26/12) : une petite navette. Fuselage effilé, verrière du pilote à l'avant, ailes en flèche à bouts relevés, double dérive, trois réacteurs.
       Le conteneur est encastré sous le ventre, entre deux carénages. Mêmes repères que `cargo` : pince à 0,71 au-dessus de l'origine, vide « Conteneur » """
    C, N, A, O = 'coque', 'graphite', 'acierC', 'orange'
    F = [(-1.2, .19, .35, .6), (-1.0, .27, .325, .65), (-.6, .3, .315, .66), (.3, .3, .315, .66), (.6, .27, .32, .63), (.95, .19, .335, .55), (1.3, .1, .365, .475), (1.55, .035, .395, .44)]
    _fuseau(F, C, 'fuselage'); _fuseau([(1.3, .106, .359, .481), (1.52, .046, .388, .447), (1.57, .018, .404, .43)], N, 'coiffe')
    _tranche(F, -.42, -.3, .005, 'bleu', 'bandeF'); _tranche(F, -.26, -.23, .005, 'bleu', 'bandeF')
    for x in (-.8, .22, .5): _tranche(F, x, x + .01, .006, N, 'joint')
    # carénages du ventre, avant et arrière du conteneur ; longerons et pinces qui le tiennent
    _fuseau([(.53, .2, .08, .42), (.74, .18, .13, .42), (1.02, .07, .3, .4)], N, 'careneAv'); _fuseau([(-.6, .2, .08, .42), (-.85, .18, .16, .42), (-1.12, .1, .33, .42)], N, 'careneAr')
    for s in (-1, 1):
        box(1.12, .05, .04, -.035, .285, s * .235, N, .005, 'longeron')
        for x in (-.37, .3): box(.08, .2, .025, x, .13, s * .236, N, .004, 'pince'); box(.09, .03, .05, x, .125, s * .226, O, .003, 'piedPince')
    v = vide('Conteneur', 0, 0, 0); _lotM([box(1.07, .28, .42, -.035, .02, 0, 'creme', .01, 'caisse'), *[box(.03, .3, .44, q, .01, 0, N, 0, 'nervureCt') for q in (-.525, -.195, .125, .455)]], v, 'caisseC')
    # verrière du pilote et ses arceaux
    V = [(.36, .1, .5, .655), (.52, .165, .5, .765), (.72, .165, .47, .775), (.98, .105, .43, .64), (1.16, .04, .4, .53)]
    _fuseau(V, 'vitre', 'verriere')
    for (a, b) in ((.38, .46), (.6, .63), (.86, .885)): _tranche(V, a, b, .007, C if a < .4 else N, 'arceau')
    # dos : pince d'accroche, prise d'air, grilles, feu
    box(.27, .06, .2, 0, .63, 0, N, .015, 'socleP'); box(.12, .02, .12, 0, .69, 0, O, .005, 'anneauP')
    box(.3, .05, .14, -.6, .64, 0, N, .015, 'echine')
    for k in range(4): box(.03, .012, .11, -.7 + k * .065, .69, 0, A, 0, 'lameE')
    for s in (-1, 1):
        # aile en flèche, bord d'attaque sombre, bout relevé, feux de position
        L = lambda x0, z0, x1, z1, y0, y1, e0, e1: [(x, y + q * e, s * z) for (x, z, y, e) in ((x0, z0, y0, e0), (x1, z1, y1, e1)) for q in (-1, 1)]
        enveloppe(L(.3, .27, -.52, .9, .42, .38, .03, .014) + L(-.98, .27, -.98, .9, .42, .38, .02, .012), C, 'aile', .004)
        enveloppe(L(.36, .26, -.46, .906, .42, .38, .037, .02) + L(.26, .26, -.55, .906, .42, .38, .037, .02), N, 'bordAile')
        enveloppe(L(-.8, .58, -.8, .85, .4015, .3825, .028, .022) + L(-1.01, .58, -1.01, .85, .4015, .3825, .024, .019), 'bleu', 'volet')
        enveloppe([(x, .36, s * z) for x in (-.5, -1.) for z in (.895, .925)] + [(x, .64, s * z) for x in (-.82, -1.1) for z in (.96, .98)], O, 'boutAile', .004)
        sphere(.022, -.5, .385, s * .925, 'feu' if s < 0 else 'cyan', 8, 6, 'feuPos')
        # réacteur à la racine de l'aile
        z = s * .43; cyl(.125, .62, -1.08, .43, z, C, 24, .01, 'nacelle', 'x', r2=.135); cyl(.137, .07, -.47, .43, z, N, 24, .008, 'levreR', 'x', r2=.12); cyl(.095, .01, -.405, .43, z, 'noir', 20, 0, 'fondPrise', 'x')
        cyl(.128, .05, -.86, .43, z, 'bleu', 24, 0, 'bagueN', 'x'); cyl(.09, .2, -1.27, .43, z, N, 24, .006, 'tuyere', 'x', r2=.12); cyl(.075, .012, -1.279, .43, z, 'chaud', 20, 0, 'feuR', 'x')
        # dérive inclinée
        enveloppe([(x, .58, s * z) for x in (-.68, -1.16) for z in (.15, .185)] + [(x, .98, s * z) for x in (-1.08, -1.32) for z in (.335, .35)], C, 'derive', .004)
        enveloppe([(x, y, s * z) for (x, y, z) in ((-1.04, .94, .315), (-1.04, .94, .345), (-1.3, .94, .315), (-1.3, .94, .345), (-1.09, 1.02, .345), (-1.09, 1.02, .37), (-1.35, 1.02, .345), (-1.35, 1.02, .37))], 'bleu', 'boutDerive')
        box(.07, .045, .03, 1.0, .43, s * .175, N, .006, 'rcs')
    # réacteur central
    cyl(.13, .16, -1.34, .475, 0, N, 26, .008, 'tuyereC', 'x', r2=.15); cyl(.11, .012, -1.349, .475, 0, 'chaud', 22, 0, 'feuC', 'x'); sphere(.02, -.44, .675, 0, 'feu', 8, 6, 'baliseC')


def _pans(secs, m, nom, bev=.008):
    """coque à pans coupés : sections (x, demi-largeur, bas, haut, pan) reliées d'arrière en avant"""
    import bmesh
    from lib import _obj
    bm = bmesh.new(); an = []
    for (x, w, a, b, c) in secs: an.append([bm.verts.new(G(x, y, z)) for (y, z) in ((a, w - c), (a + c, w), (b - c, w), (b, w - c), (b, c - w), (b - c, -w), (a + c, -w), (a, c - w))])
    for A, B in zip(an, an[1:]):
        for i in range(8): bm.faces.new((A[i], A[(i + 1) % 8], B[(i + 1) % 8], B[i]))
    bm.faces.new(an[0]); bm.faces.new(list(reversed(an[-1]))); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = _obj(bm, nom, m)
    if bev: bevel(o, bev, 2, 20)
    return o
def n_cargo3():
    """cargo des tours, troisième proposition (26/12) : un camion de l'espace. Cabine carrée à grand pare-brise devant, gros bloc moteur à deux tuyères derrière, et entre les deux une poutre
       étroite : le conteneur pend dessous, tenu par deux étriers, et se voit d'en haut de chaque côté. Mêmes repères que `cargo` : pince à 0,71 au-dessus de l'origine, vide « Conteneur » """
    C, N, A, O = 'coque', 'graphite', 'acierC', 'orange'
    # cabine
    _pans([(.55, .33, .07, .7, .06), (.9, .33, .07, .7, .06), (1.2, .28, .1, .44, .06), (1.34, .22, .16, .38, .05)], C, 'cabine')
    _pans([(.5, .29, .1, .66, .05), (.56, .29, .1, .66, .05)], N, 'dosCabine', 0)
    P = lambda t, q, e: (.9 + .3 * t + .655 * e, .7 - .26 * t + .755 * e, q * (.27 - .05 * t))
    enveloppe([P(t, q, e) for t in (.1, .86) for q in (-.93, .93) for e in (-.01, .008)], 'vitre', 'pareBrise')
    enveloppe([P(t, q, e) for t in (.06, .9) for q in (-.07, .07) for e in (-.015, .016)], N, 'montantPB')
    for (a, b) in ((.04, .11), (.85, .92)): enveloppe([P(t, q, e) for t in (a, b) for q in (-1, 1) for e in (-.01, .016)], N, 'cadrePB')
    box(.1, .03, .5, .87, .705, 0, N, .006, 'casquette')
    for s in (-1, 1):
        W = lambda x: .33 - max(0, x - .9) * .1667
        for pan in (((.7, .43), (.7, .62), (.86, .62), (.888, .59), (.888, .43)), ((.912, .43), (.912, .565), (1.045, .43))):
            enveloppe([(x, y, s * (W(x) + e)) for (x, y) in pan for e in (-.01, .007)], 'vitre', 'vitreCote')
        for x0, x1 in ((.68, .9), (.9, 1.07)): enveloppe([(x, y, s * (W(x) + e)) for x in (x0, x1) for y in (.405, .428) for e in (-.01, .012)], N, 'appuiV')
        box(.1, .07, .04, .74, .22, s * .335, N, .006, 'rcsC'); [cyl(.016, .012, q, .255, s * .356 - .006, A, 10, 0, 'buseC', 'z') for q in (.715, .765)]
        box(.02, .05, .13, 1.336, .275, s * .125, N, .004, 'cadrePhare'); box(.02, .02, .11, 1.342, .29, s * .125, 'lampe', 0, 'phare')
        sphere(.02, .6, .55, s * .335, 'feu' if s < 0 else 'cyan', 8, 6, 'feuPos')
    _pans([(1.06, .31, .04, .16, .03), (1.24, .29, .06, .18, .03), (1.4, .2, .1, .2, .03)], N, 'parechoc'); box(.02, .03, .26, 1.4, .135, 0, O, .003, 'bandePC')
    _pans([(.578, .337, .063, .707, .063), (.622, .337, .063, .707, .063)], 'bleu', 'bandeCab', 0)
    cyl(.01, .2, .64, .7, -.2, N, 6, 0, 'antenne'); sphere(.018, .64, .91, -.2, 'feu', 8, 6, 'boutAnt')
    # poutre : deux semelles, treillis, deux conduites (carburant et courant) de la cabine au moteur
    box(1.27, .045, .15, -.035, .585, 0, N, .005, 'semelleH'); box(1.27, .04, .15, -.035, .315, 0, N, .005, 'semelleB')
    X = [-.6 + k * .1925 for k in range(7)]
    for k in range(6):
        a, b = (.35, .59) if k % 2 == 0 else (.59, .35); poutre((X[k], a, 0), (X[k + 1], b, 0), .05, .035, C, 'treillis')
    for z, m in ((.055, O), (-.055, 'bleu')): cyl(.018, 1.26, -.65, .375, z, m, 10, 0, 'conduiteP', 'x')
    box(.27, .06, .2, 0, .63, 0, N, .015, 'socleP'); box(.12, .02, .12, 0, .69, 0, O, .005, 'anneauP')
    # étriers qui tiennent le conteneur
    for x in (-.36, .29):
        box(.07, .045, .53, x, .305, 0, N, .005, 'traverse')
        for s in (-1, 1): box(.066, .22, .03, x, .11, s * .24, N, .004, 'etrier'); box(.09, .035, .055, x, .1, s * .23, O, .004, 'piedE'); poutre((x, .34, s * .24), (x, .56, s * .05), .045, .035, N, 'jambe')
    v = vide('Conteneur', 0, 0, 0); _lotM([box(1.07, .28, .42, -.035, .02, 0, 'creme', .01, 'caisse'), *[box(.03, .3, .44, q, .01, 0, N, 0, 'nervureCt') for q in (-.525, -.195, .125, .455)]], v, 'caisseC')
    # bloc moteur
    M = [(-1.3, .34, .17, .64, .08), (-1.14, .43, .07, .76, .09), (-.76, .43, .06, .76, .09), (-.61, .35, .06, .66, .07)]
    _pans(M, C, 'blocMoteur')
    _pans([(-.86, .438, .052, .768, .093), (-.8, .438, .052, .768, .093)], 'bleu', 'bandeM', 0); _pans([(-1.11, .435, .055, .765, .092), (-1.095, .435, .055, .765, .092)], N, 'jointM', 0)
    box(.19, .025, .5, -.98, .755, 0, N, .005, 'radiateur')
    for k in range(5): box(.02, .02, .46, -1.055 + k * .037, .775, 0, A, 0, 'lameR')
    box(.06, .34, .36, -1.315, .24, 0, N, .01, 'platineT')
    for s in (-1, 1):
        z = s * .195; cyl(.12, .1, -1.42, .41, z, N, 26, 0, 'colT', 'x'); cyl(.185, .26, -1.66, .41, z, N, 28, .008, 'tuyere', 'x', r2=.125)
        for x, r in ((-1.62, .19), (-1.53, .172)): tore(r, .013, x, .41, z, A, 26, 5, 'bagueT', 'x')
        cyl(.165, .012, -1.668, .41, z, 'chaud', 24, 0, 'feuT', 'x'); cyl(.08, .012, -1.676, .41, z, 'lampe', 18, 0, 'coeurT', 'x')
        # réservoir de flanc, sur deux berceaux
        zr = s * .56; cyl(.115, .5, -1.2, .36, zr, C, 22, 0, 'reservoir', 'x')
        for x in (-1.2, -.7): sphere(.115, x, .36, zr, C, 22, 10, 'fondR', (.5, 1, 1))
        for x in (-1.09, -.85): cyl(.122, .035, x, .36, zr, O, 22, 0, 'sangle', 'x'); box(.05, .1, .14, x + .0175, .31, s * .455, N, .004, 'berceau')
        # dérive basse et propulseurs d'orientation
        enveloppe([(x, .7, s * z_) for x in (-.88, -1.24) for z_ in (.27, .31)] + [(x, .93, s * z_) for x in (-1.12, -1.36) for z_ in (.335, .36)], C, 'derive', .004)
        enveloppe([(x, .905, s * z_) for x in (-1.08, -1.36) for z_ in (.323, .368)] + [(x, .955, s * z_) for x in (-1.13, -1.4) for z_ in (.333, .374)], O, 'boutDerive')
        box(.09, .07, .04, -.7, .52, s * .405, N, .006, 'rcs')
    sphere(.022, -.72, .765, 0, 'feu', 8, 6, 'baliseC')


def n_cargo():
    """cargo des tours, silhouette retenue par l'utilisateur (A), retravaillée le 26/12 : réacteurs d'un tiers plus petits, grand pare-brise incliné, flancs simplifiés, plus de faces confondues.
       Longue coque à nez en coin et deux antennes, gros bloc arrière dont le haut forme la cabine, ailerons en « )( ». Pince à 0,71 au-dessus de l'origine, vide « Conteneur » """
    C, N, A, O, J = 'coque', 'graphite', 'acierC', 'orange', 'jaune'
    W, YB, YT, XF, XN, X0, X1 = .25, .315, .63, .615, 1.14, -1.035, -.6                # coque : demi-largeur, bas, haut, avant, pointe du nez ; bloc arrière de X0 à X1
    # coque, dessous sombre, liseré, aplats jaunes, joints
    box(XF - X0 - .1, YT - YB, 2 * W, (X0 + .1 + XF) / 2, YB, 0, C, .015, 'coqueC', seg=2)
    box(XF - X1 + .03, .06, 2 * W + .016, (XF + X1) / 2 - .02, YB - .004, 0, N, .004, 'dessousC'); box(XF - X1 + .02, .026, 2 * W + .026, (XF + X1) / 2 - .02, YB + .052, 0, O, .004, 'lisere')
    for x0, x1 in ((-.5, -.27), (.27, .52)): box(x1 - x0, .19, 2 * W + .014, (x0 + x1) / 2, YB + .095, 0, J, .004, 'aplatJ')
    for x in (-.24, .24): box(.012, .21, 2 * W + .01, x, YB + .08, 0, N, 0, 'joint')
    for s in (-1, 1):
        box(.24, .1, .014, 0, YB + .14, s * W, N, .003, 'grille')
        for k in range(3): box(.21, .012, .012, 0, YB + .158 + k * .027, s * (W + .008), A, 0, 'lame')
        for x in (XF - .06, X1 + .06): box(.07, .06, .05, x, YT - .085, s * (W + .02), N, .008, 'rcs')
    # nez en coin, plaque sombre, deux antennes sur leur embase
    enveloppe([(XF, YB, z) for z in (-W, W)] + [(XF, YT, z) for z in (-W, W)] + [(XN, y, z) for y in (YT, YT - .05) for z in (-.07, .07)], C, 'nezC', .015)
    enveloppe([(x, y, q * z) for (x, z) in ((XF + .05, W - .045), (XF + .32, .155)) for y in (YT - .01, YT + .01) for q in (-1, 1)], N, 'plaqueNez')
    enveloppe([(x, y, z) for (x, y) in ((XF + .1, .36), (XF + .3, .455), (XF + .1, .5), (XF + .3, .56)) for z in (-.1, .1)], N, 'embaseAnt')
    for z, L in ((.055, .66), (-.055, .54)): cyl(.018, .1, .86, .5, z, N, 10, 0, 'baseAnt', 'x'); cyl(.011, L, .9, .5, z, N, 8, 0, 'antenne', 'x'); sphere(.02, .9 + L, .5, z, 'feu', 8, 6, 'bouAntenne')
    # dos : pince d'accroche, grilles, filets lumineux
    box(.27, .06, .2, 0, YT, 0, N, .015, 'socleP'); box(.12, .02, .12, 0, YT + .06, 0, O, .005, 'anneauP')
    for x in (-.26, .42):
        box(.15, .014, .2, x, YT, 0, N, .003, 'grilleDos')
        for k in range(3): box(.13, .008, .025, x, YT + .012, -.06 + k * .06, A, 0, 'lameDos')
    for s in (-1, 1): box(.62, .014, .016, .22, YT - .002, s * .19, 'lumBleu', 0, 'filetC')
    # bloc arrière : bas sombre, haut clair, bande orange ; la cabine jaune avance au-dessus, pare-brise incliné
    XM = (X0 + X1) / 2; box(X1 - X0, YB - .13 + .01, 2 * W + .04, XM, .13, 0, N, .015, 'blocBas', seg=2); box(X1 - X0 + .01, YT - YB - .01, 2 * W + .05, XM, YB, 0, C, .015, 'blocC', seg=2)
    Z = W + .02; Y0, Y1, XA, XH = YT, .87, -.4, -.5                                     # cabine : bas, haut, pied et haut du pare-brise
    enveloppe([(X0, y, q * Z) for y in (Y0, Y1) for q in (-1, 1)] + [(XA, y, q * Z) for y in (Y0, Y0 + .04) for q in (-1, 1)] + [(XH, Y1, q * (Z - .02)) for q in (-1, 1)], J, 'cabineC', .015)
    box(X1 - X0 + .02, .045, 2 * Z + .02, XM, YT - .03, 0, O, .004, 'bandeBloc')
    P = lambda t, z, e: (XA + (XH - XA) * t + .886 * e, Y0 + .04 + (Y1 - Y0 - .04) * t + .464 * e, z)
    enveloppe([P(t, z, e) for t in (.1, .86) for z in (-.215, .215) for e in (-.01, .008)], 'vitre', 'pareBrise')
    for z in (0,): enveloppe([P(t, z + q, e) for t in (.06, .9) for q in (-.012, .012) for e in (-.015, .015)], N, 'montantPB')
    for t in (.06, .9): enveloppe([P(t + q, z, e) for q in (-.045, .045) for z in (-.23, .23) for e in (-.015, .013)], N, 'cadrePB')
    for s in (-1, 1):
        enveloppe([(x, y, s * (Z + e)) for (x, y) in ((-.76, .7), (-.76, .82), (-.55, .82), (-.5, .7)) for e in (-.03, .007)], 'vitre', 'vitreCote')
        enveloppe([(x, y, s * (Z + e)) for (x, y) in ((-.78, .677), (-.78, .7), (-.47, .7), (-.46, .677)) for e in (-.03, .012)], N, 'appuiV')
        sphere(.02, -.86, .76, s * (Z + .008), 'lumVerte' if s > 0 else 'feu', 8, 6, 'feuNav')
    box(.2, .03, .26, -.8, Y1 - .005, 0, N, .008, 'trappeToit'); cyl(.012, .2, -.96, Y1 - .01, .15, N, 6, 0, 'mat'); sphere(.02, -.96, Y1 + .2, .15, 'feu', 8, 6, 'baliseC')
    # ailerons en « )( » : barre, grande plaque, deux ailettes qui reviennent vers le vaisseau
    xa, ca, ym, hp = XM - .02, .4, (YB + YT) / 2, .4
    for s in (-1, 1):
        zp = s * (W + .4); box(.16, .05, .4, xa, ym - .025, s * (W + .2), N, .008, 'barreA'); box(ca, hp, .03, xa, ym - hp / 2, zp, C, .006, 'plaqueA'); box(ca + .012, .05, .042, xa, ym - .025, zp, O, .004, 'bandeA')
        box(.2, .11, .07, xa, ym - .055, s * (W + .355), N, .01, 'moyeuA')
        for d in (1, -1):
            yb = ym + d * (hp / 2 - .006); ty, tz = ym + d * (hp / 2 + .19), zp - s * .12
            ailette(xa - .02, ca - .06, (yb, zp), (ty, tz), .025, C, 'ailetteA'); poutre((xa - .198, ty, tz), (xa + .158, ty, tz), .036, .036, O, 'boutA'); sphere(.022, xa + .165, ty, tz, 'feu' if d < 0 else 'cyan', 8, 6, 'feuA')
    # réacteurs : carter court, deux tuyères écartées
    enveloppe([(X0 + .01, y, z) for y in (.3, .58) for z in (-.2, .2)] + [(X0 - .26, y, z) for y in (.335, .545) for z in (-.19, .19)], N, 'reacteur', .012)
    for s in (-1, 1):
        z = s * .1; cyl(.075, .05, X0 - .3, .44, z, A, 20, 0, 'colT', 'x'); cyl(.092, .13, X0 - .41, .44, z, 'coqueF', 22, .005, 'tuyereM', 'x', r2=.078); tore(.092, .009, X0 - .385, .44, z, N, 22, 5, 'bagueR', 'x')
        cyl(.078, .01, X0 - .415, .44, z, 'chaud', 20, 0, 'feuR', 'x'); cyl(.04, .01, X0 - .42, .44, z, 'lampe', 16, 0, 'coeurR', 'x'); box(.17, .03, .02, X0 - .115, .425, s * .197, O, .003, 'bandeR')
    # attaches du conteneur : deux traverses, quatre pinces ; montant sous l'avant de la coque
    for x in (-.36, .29):
        box(.07, .05, 2 * W - .02, x, YB - .045, 0, N, .006, 'traverse')
        for s in (-1, 1): box(.066, .19, .028, x, .12, s * .238, N, .005, 'pince'); box(.08, .035, .055, x, .112, s * .228, O, .004, 'piedPince')
    box(.1, YB - .13, 2 * W - .04, XF - .05, .13, 0, N, .015, 'montant'); box(.11, .03, 2 * W - .025, XF - .05, .21, 0, O, .004, 'bandeMt')
    v = vide('Conteneur', 0, 0, 0); _lotM([box(1.07, .28, .42, -.035, .02, 0, 'creme', .01, 'caisse'), *[box(.03, .3, .44, q, .01, 0, N, 0, 'nervureCt') for q in (-.525, -.195, .125, .455)]], v, 'caisseC')


def n_tourlog():
    """tour logistique, modèle détaillé (26/12) : l'ébauche validée et ses finitions"""
    n_tourlog_bloc(); B = .22; C, F, N, A, J = 'coque', 'coqueF', 'graphite', 'acierC', 'jaune'; dz, yf, yt, co, P = [TL6[k] for k in ('dz', 'yf', 'yt', 'course', 'P')]; X, Z, px, pz = 1.5, 1.9, .67, .28
    # sol : dalles, bandes de danger devant les trappes, coffret électrique relié au magasin
    dalles(4.6, 4.6, B); q = 2.28
    for a, b in (((-.7, q), (.7, q)), ((q, -.7), (q, .7)), ((-q, -.7), (-q, .7)), ((-.7, -q), (.7, -q))): hachures(a, b, .12, B + .006)
    box(.34, .62, .5, 1.98, B, 1.45, C, .02, 'coffretE'); box(.38, .05, .54, 1.98, B + .62, 1.45, N, .01, 'toitCE'); box(.012, .5, .38, 2.152, B + .06, 1.45, N, 0, 'detPorteE'); box(.02, .14, .03, 2.166, B + .28, 1.58, A, .004, 'poigneeE'); conduite([(1.82, B + .38, 1.45), (X - .01, B + .38, 1.45)], .045, N, 'cableE')
    # magasin : porte du personnel, échelle du toit, ouïes, joints, boulons, rambarde
    box(.07, .86, .54, -X - .01, B, 1.25, N, .01, 'cadreP'); box(.03, .8, .44, -X - .03, B, 1.25, F, .008, 'porteP'); box(.02, .14, .2, -X - .04, B + .56, 1.25, 'vitre', 0, 'hublotP'); box(.03, .1, .03, -X - .05, B + .38, 1.41, A, 0, 'poigneeP'); box(.03, .04, .18, -X - .02, B + .93, 1.25, 'lampe', 0, 'lampePorte'); echelleN(X, -1.4, B, yt - .09, '+x'); ouies(-X - .012, 1.05, -1.3, 4, 'z', .62); ouies(X + .012, 1.05, 1.0, 4, 'z', .4)
    for s in (-1, 1):
        for v in (-.85, .85): box(.014, yt - B - .24, .012, v, B + .02, s * (Z + .001), N, 0, 'detJoint'); box(.012, yt - B - .24, .014, s * (X + .001), B + .02, v, N, 0, 'detJoint')
        box(2 * X, .012, .012, 0, .75, s * (Z + .001), N, 0, 'detJoint')
        box(2 * X + .07, .08, .04, 0, B, s * (Z + .01), N, .006, 'plinthe'); box(.04, .08, 2 * Z - .02, s * (X + .01), B, 0, N, .006, 'plinthe')
        for v in (-1.15, 1.15): rivet(v, B + .5, s * Z, 'z', .025); rivet(v, B + 1.0, s * Z, 'z', .025)
        grille_toit(s * 1.06, yt, 0, .5, .9, 5, 'z')
        box(1.1, .03, .014, 0, yf + .13, s * (dz + pz - .006), 'lampe', 0, 'lampePuits')
        for k in (-1, 1):
            for r in (-1, 1): box(.62, .012, .03, k * (px + .37), yt - .002, s * dz + r * (pz - .03), N, 0, 'glissiere')
        hachures((-px - .02, s * (dz - pz - .06)), (-.34, s * (dz - pz - .06)), .06, yt + .004, .1); hachures((.34, s * (dz - pz - .06)), (px + .02, s * (dz - pz - .06)), .06, yt + .004, .1)
    garde_corps([(1.45, -1.14), (1.45, 1.85), (-1.45, 1.85), (-1.45, -1.85), (1.45, -1.85), (1.45, -1.66)], yt - .01, .26, N, .012)
    # mât : viroles, attaches des rails, graduations de la jauge, boulons du pied
    for v in (.38, 1.12, 1.87, 2.62): cyl(.424, .014, 0, yt + v, 0, N, 28, 0, 'virole')
    for s in (-1, 1):
        for v in (.38, 1.12, 1.87, 2.62): box(.52, .05, .05, 0, yt + v - .018, s * .425, N, .005, 'attacheR')
        for k in range(5):
            for r in (-1, 1): box(.012, .014, .035, s * .447, yt + .245 + .6 * k, r * .075, 'blanc', 0, 'graduation')
        box(.03, .06, .24, s * .438, yt + 2.72, 0, N, .004, 'chapeauJ')
    for k in range(12): a = (k + .5) * math.pi / 6; cyl(.016, .02, .5 * math.cos(a), yt + .1, .5 * math.sin(a), A, 6, 0, 'boulonP')
    # tête : rambarde, nervures et câble des bras, éclairage sous les bras, montants de la vigie
    garde_corps([(.66 * math.cos(a), .66 * math.sin(a)) for a in [k * math.pi / 8 for k in range(16)] + [2 * math.pi - .05]], P + .1, .2, N, .009)
    for s in (-1, 1):
        for v in (.78, 1.15): box(.24, .2, .04, 0, P - .262, s * v, N, .006, 'nervureB')
        for r in (-1, 1): cyl(.018, 1.0, r * .115, P - .13, .4 if s > 0 else -1.4, 'orange' if r > 0 else N, 8, 0, 'cableB', 'z'); box(.03, .02, .3, r * .05, P - .256, s * .97, 'lampe', 0, 'lampeB')
        box(.07, .06, .06, 0, P - .12, s * 1.45, N, .005, 'chapeH')
    for k in range(8): a = k * math.pi / 4 + math.pi / 8; box(.03, .2, .03, .415 * math.cos(a), P + .26, .415 * math.sin(a), N, 0, 'montantV')


# aire de stockage : bâtiment fermé (choix de l'utilisateur, 26/12, après un rayonnage ouvert) ; W x D x yt = coque, ye = dessus de l'écran, E = côté de l'écran, jauges en z = ±zj
SK6 = dict(W=3.4, D=3.0, yt=1.72, ye=2.0, E=1.54, zj=.98, L=2.3)
def n_stockage_bloc():
    """aire de stockage (5 × 4), ébauche : un grand conteneur fermé. Le tapis entre par la gauche (-x) et ressort par la droite (+x) ; sur le toit, un grand écran carré où le jeu
       affiche l'icône de la ressource, entre deux jauges de remplissage qui avancent de l'entrée vers la sortie. Ni vitre ni mécanisme.
       Vide : JaugeS (les deux barres, origine à leur bout côté entrée ; échelle x = remplissage)"""
    PAL.update(jaugeV=('#2fd05c', .4, 0, '#12b044', .6))
    B = socleC(4.86, 3.86); C, N = 'coque', 'graphite'; W, D, yt, ye, E, zj, L = [SK6[k] for k in ('W', 'D', 'yt', 'ye', 'E', 'zj', 'L')]
    # A. la coque : cadre de conteneur (montants, longerons) et panneaux nervurés sur les deux longs côtés
    box(W, yt - B, D, 0, B, 0, C, .04, 'coqueS'); box(W + .08, .14, D + .08, 0, B, 0, N, .02, 'plintheS')
    for x in (-1, 1):
        for z in (-1, 1): box(.24, yt - B + .03, .24, x * (W / 2 - .07), B, z * (D / 2 - .07), N, .02, 'montant')
    for z in (-1, 1):
        box(W - .3, .14, .1, 0, yt - .13, z * D / 2, N, .01, 'longeronH')
        box(W - .4, yt - B - .27, .05, 0, B + .13, z * D / 2, 'bleu', 0, 'fondPanneau')
        for k in range(11): box(.13, yt - B - .35, .06, -1.35 + k * .27, B + .17, z * (D / 2 + .045), 'bleu', .02, 'nervure')
    for x in (-1, 1): box(.1, .14, D - .3, x * W / 2, yt - .13, 0, N, .01, 'longeronV')
    # B. le toit : socle aux flancs inclinés, écran carré au milieu, deux jauges de part et d'autre
    a, b, c, d = 1.4, 1.31, 1.27, 1.18
    enveloppe([(sx * a, yt - .01, sz * b) for sx in (-1, 1) for sz in (-1, 1)] + [(sx * c, ye - .06, sz * d) for sx in (-1, 1) for sz in (-1, 1)], C, 'socleEcran', .02)
    box(E + .16, .07, E + .16, 0, ye - .065, 0, N, .015, 'cadreEcran'); box(E, .012, E, 0, ye + .003, 0, 'noir', 0, 'ecran')
    for z in (-zj, zj): box(L + .1, .05, .2, 0, ye - .065, z, N, .012, 'goulotteJ')
    v = vide('JaugeS', -L / 2, ye - .015, 0); _lotM([box(L, .02, .11, 0, ye - .015, z, 'jaugeV', 0, 'barreJ') for z in (-zj, zj)], v, 'jaugeS')
    # C. trappes
    bouche(-2.5, .5, '-x', True, 2.5 - W / 2, None); bouche(2.5, .5, '+x', False, 2.5 - W / 2, None)


def n_stockage():
    """aire de stockage, modèle détaillé (26/12) : l'ébauche validée et ses finitions"""
    n_stockage_bloc(); B = .22; C, F, N, A = 'coque', 'coqueF', 'graphite', 'acierC'; W, D, yt, ye, E, zj, L = [SK6[k] for k in ('W', 'D', 'yt', 'ye', 'E', 'zj', 'L')]; X, Z = W / 2, D / 2
    # sol : dalles, bandes de danger devant les trappes
    dalles(4.6, 3.6, B)
    for s in (-1, 1): hachures((s * 2.28, -.2), (s * 2.28, 1.2), .12, B + .006)
    # coins de conteneur : pièces d'angle moulées, avec leurs trous de levage
    for x in (-1, 1):
        for z in (-1, 1):
            cx, cz = x * (X - .07), z * (Z - .07)
            for y in (B, yt - .17):
                box(.29, .21, .29, cx, y, cz, A, .02, 'coin'); box(.012, .09, .13, cx + x * .146, y + .06, cz, 'noir', 0, 'trouCoin'); box(.13, .09, .012, cx, y + .06, cz + z * .146, 'noir', 0, 'trouCoin')
            box(.1, .012, .13, cx, yt + .041, cz, 'noir', 0, 'trouCoin')
    # pignons : porte du personnel côté entrée, échelle du toit côté sortie, ouïes, joints et boulons
    box(.07, .92, .54, -X - .01, B, -.62, N, .01, 'cadreP'); box(.03, .84, .44, -X - .035, B + .02, -.62, F, .008, 'porteP'); box(.03, .1, .03, -X - .055, B + .42, -.46, A, 0, 'poigneeP'); box(.05, .04, .18, -X - .02, B + 1.0, -.62, 'lampe', 0, 'lampePorte')
    for k in range(4): box(.012, .022, .26, -X - .052, B + .6 + k * .05, -.62, N, 0, 'detOuieP')
    echelleN(X, -.55, B, yt - .03, '+x'); ouies(X + .012, 1.12, -1.0, 4, 'z', .4)
    for s in (-1, 1):
        box(.012, yt - B - .28, .014, s * (X + .001), B + .14, -.24, N, 0, 'detJoint')
        for k in range(12): rivet(-1.485 + k * .27, yt - .06, s * (Z + .05), 'z', .018)
    # toit : équerres de l'écran, graduations des jauges (0, 50, 100, 150, 200)
    for z in (-1, 1):
        for x in (-1, 1): box(.1, .05, .1, x * (E / 2 + .11), ye - .062, z * (E / 2 - .2), A, .01, 'equerreE'); cyl(.018, .015, x * (E / 2 + .125), ye - .012, z * (E / 2 - .2), N, 6, 0, 'visE')
        for k in range(5): box(.022, .012, .05, -L / 2 + L * k / 4, ye - .06, z * (zj + .135), N, 0, 'graduation')


# poteau et pylône : posés en très grand nombre, donc peu de pièces. Points d'accroche des câbles (repère du modèle, x = sens de la ligne) : poteau (0, ya, ±za), pylône (0, Ya, ±Za)
PO6 = dict(ya=4.12, za=.42, Ya=6.42, Za=1.05)
def _emetteur(y, r, h):
    """transformateur en tambour autour du mât, anneau bleu : c'est lui qui alimente les machines alentour"""
    PAL.update(bleuVif=('#1f8fff', .4, 0, '#0a63d8', .8))
    cyl(r, h, 0, y, 0, 'graphite', 12, .015, 'tambour'); v = vide('LueurE', 0, y + h / 2, 0); _lotM([cyl(r + .012, h * .34, 0, y + h * .33, 0, 'bleuVif', 12, 0, 'anneauB')], v, 'lueurE')
def n_poteau_bloc():
    """poteau électrique (1 × 1), ébauche : mât effilé, une traverse, deux isolateurs (un par câble) reliés au transformateur à anneau bleu"""
    C, N = 'coque', 'graphite'; ya, za = PO6['ya'], PO6['za']
    cyl(.3, .07, 0, 0, 0, 'betonC', 8, .015, 'dalle', lisse=False); cyl(.17, .3, 0, .06, 0, N, 8, 0, 'pied', r2=.1, lisse=False)
    cyl(.088, 3.62, 0, .3, 0, C, 8, 0, 'mat', r2=.055, lisse=False)
    _emetteur(3.1, .15, .36)
    enveloppe([(sx * .05, y, z) for sx in (-1, 1) for (y, z) in ((3.99, -.56), (3.99, .56), (3.93, -.56), (3.93, .56), (3.78, -.09), (3.78, .09))], N, 'traverse', .008)
    for s in (-1, 1):
        cyl(.05, .1, 0, 3.98, s * za, 'blanc', 8, 0, 'isolateur', r2=.036); cyl(.022, .06, 0, ya - .05, s * za, N, 6, 0, 'pince')
        tube([(0, ya - .02, s * (za - .02)), (.09, 3.86, s * .3), (.08, 3.56, s * .13), (.05, 3.44, s * .06)], .011, 'noir', 'cableD', 1)
def n_pylone_bloc():
    """pylône haute tension (1 × 1), ébauche : deux jambes qui se rejoignent, un cou, une grande console et deux chaînes d'isolateurs (une par câble) reliées au transformateur"""
    C, N = 'coque', 'graphite'; Ya, Za = PO6['Ya'], PO6['Za']; J = 4.7; z0 = .36
    box(.62, .08, 1.0, 0, 0, 0, 'betonC', .02, 'semelle')
    zj = lambda y: z0 + (.07 - z0) * (y - .08) / (J - .08)
    for s in (-1, 1):
        box(.34, .16, .26, 0, .07, s * z0, N, .02, 'sabot')
        enveloppe([(sx * .11, .2, s * z0 + q * .075) for sx in (-1, 1) for q in (-1, 1)] + [(sx * .08, J + .1, s * .07 + q * .055) for sx in (-1, 1) for q in (-1, 1)], C, 'jambe', .015)
    for y in (1.3, 2.6): box(.1, .1, 2 * zj(y), 0, y, 0, N, .01, 'entretoise')
    poutre((0, 1.4, -zj(1.4) + .03), (0, 2.62, zj(2.62) - .03), .045, .045, N, 'croisillon'); poutre((0, 1.4, zj(1.4) - .03), (0, 2.62, -zj(2.62) + .03), .045, .045, N, 'croisillon')
    cyl(.125, 2.6, 0, J - .1, 0, C, 8, 0, 'cou', r2=.075, lisse=False)
    _emetteur(J - .02, .25, .52)
    enveloppe([(sx * .065, y, z) for sx in (-1, 1) for (y, z) in ((7.02, -Za - .1), (7.02, Za + .1), (6.94, -Za - .1), (6.94, Za + .1), (6.62, -.12), (6.62, .12))], N, 'console', .01)
    for s in (-1, 1):
        cyl(.018, .52, 0, Ya, s * Za, 'acierC', 6, 0, 'tige')
        for k in range(4): cyl(.065, .035, 0, Ya + .14 + k * .09, s * Za, 'blanc', 8, 0, 'disque', r2=.045)
        cyl(.034, .08, 0, Ya - .04, s * Za, N, 6, 0, 'pince')
        tube([(0, Ya, s * (Za - .02)), (.1, 6.0, s * .72), (.1, 5.6, s * .36), (.06, 5.3, s * .16), (.05, 5.14, s * .12)], .016, 'noir', 'cableD', 1)
    cyl(.03, .3, 0, 7.18, 0, N, 6, 0, 'pointe'); v = vide('BaliseE', 0, 7.52, 0); _lotM([sphere(.07, 0, 7.52, 0, 'feu', 8, 6, 'balise')], v, 'baliseE')


def _ailettes(y, r, h, n):
    """ailettes de refroidissement du transformateur, au-dessus et au-dessous de l'anneau"""
    for k in range(n):
        a = 2 * math.pi * (k + .5) / n
        for (q, l) in ((.04, .25), (.71, .25)): box(.035, h * l, .02, math.cos(a) * (r + .012), y + h * q, math.sin(a) * (r + .012), 'graphite', 0, 'ailetteT', -a)
def n_poteau():
    """poteau électrique, modèle détaillé (26/12) : l'ébauche validée et ses finitions, presque toutes dans la texture"""
    n_poteau_bloc(); N, A = 'graphite', 'acierC'; za = PO6['za']; _ailettes(3.1, .15, .36, 6)
    for k in range(4):
        a = k * math.pi / 2; box(.11, .16, .022, math.cos(a) * .165, .07, math.sin(a) * .165, N, 0, 'gousset', -a)
        a += math.pi / 4; cyl(.02, .03, math.cos(a) * .23, .07, math.sin(a) * .23, A, 6, 0, 'boulonP')
    for y in (1.2, 2.2): cyl(.088 - .033 * (y - .3) / 3.62 + .004, .02, 0, y, 0, N, 8, 0, 'detVirole', lisse=False)
    box(.012, .17, .11, .081, 1.62, 0, 'jaune', 0, 'plaqueD'); prisme_eclair(.089, 1.705, 0, .055)
    for s in (-1, 1):
        cyl(.062, .018, 0, 4.0, s * za, 'blanc', 8, 0, 'jupeI')
    for q in (-1, 1): box(.02, .12, .14, q * .058, 3.82, 0, N, 0, 'platineT'); cyl(.016, .012, q * .066, 3.88, 0, A, 6, 0, 'detBoulon', 'x')
def prisme_eclair(x, y, z, t):
    """éclair noir de la plaque de danger (face +x)"""
    P = ((y + t, z + t * .15), (y - t * .1, z - t * .4), (y + t * .12, z + t * .4), (y - t, z - t * .15))
    for a, b in zip(P, P[1:]): poutre((x, a[0], a[1]), (x, b[0], b[1]), .008, .02, 'noir', 'eclairP')
def n_pylone():
    """pylône haute tension, modèle détaillé (26/12)"""
    n_pylone_bloc(); N, A = 'graphite', 'acierC'; Ya, Za = PO6['Ya'], PO6['Za']; J, z0 = 4.7, .36; _ailettes(J - .02, .25, .52, 8); zj = lambda y: z0 + (.07 - z0) * (y - .08) / (J - .08)
    for s in (-1, 1):
        for q in (-1, 1): cyl(.022, .035, q * .135, .225, s * z0 + s * .1, A, 6, 0, 'boulonA'); box(.018, .16, .1, q * .118, .22, s * z0, N, 0, 'goussetJ')
        for y in (1.3, 2.6): box(.225 - .013 * y, .16, .012, 0, y - .03, s * (zj(y) + .084 - .0045 * y), N, 0, 'platineE')
        for y in (.95, 2.0, 3.3): box(.226 - .0135 * y, .014, .155 - .009 * y, 0, y, s * zj(y), N, 0, 'detJointJ')
        box(.16, .05, .1, 0, 6.93, s * Za, A, 0, 'etrierC')
    box(.02, .3, .2, .1, 1.95, 0, 'jaune', 0, 'plaqueD'); prisme_eclair(.112, 2.1, 0, .1)
    for y in (1.9, 2.22): box(.035, .035, 2 * zj(y) - .02, .08, y, 0, N, 0, 'barrettePl')
    for q in (-1, 1): box(.02, .3, .26, q * .083, 6.64, 0, N, 0, 'platineT'); cyl(.024, .014, q * .099, 6.88, 0, A, 6, 0, 'boulonT', 'x'); cyl(.024, .014, q * .099, 6.7, 0, A, 6, 0, 'boulonT', 'x')
    for y in (5.6, 6.2): cyl(.125 - .05 * (y - J + .1) / 2.6 + .005, .025, 0, y, 0, N, 8, 0, 'viroleC', lisse=False)


# drone de construction : moteurs en (±m, ±m), rayon des hélices, hauteur du plan des hélices ; ventre ; tête d'impression (x, y)
DR6 = dict(m=.41, r=.225, yh=.66, yv=.45, tx=.4, ty=.47)
def n_drone_bloc():
    """drone de construction, ébauche. Posé sur ses quatre longues jambes, il enjambe la caisse sortie du monte-charge -> deux doigts la serrent sous son ventre -> il l'emporte au chantier
       -> la tête d'impression, sous le nez, bâtit la pièce au rayon bleu -> il revient se recharger. Il coupe aussi les arbres au rayon et rapporte les rondins dans la même pince.
       Origine au sol, nez vers +x. Vides : Helice0-3, DoigtD0-1 (s'ouvrent en tournant autour de x), TeteD, CaisseD"""
    PAL.update(bleuVif=('#1f8fff', .4, 0, '#0a63d8', .8))
    C, N, A, O, J = 'coque', 'graphite', 'acierC', 'orange', 'jaune'; m, r, yh, yv = DR6['m'], DR6['r'], DR6['yh'], DR6['yv']
    # coque : dessous sombre, corps clair à nez biseauté, liseré orange, batterie sur le dos avec son voyant
    box(.5, .06, .3, -.03, yv, 0, N, .01, 'dessousD')
    enveloppe([(x, y, q * z) for (x, y, z) in ((-.3, yv + .05, .16), (-.3, .62, .16), (-.26, .67, .13), (.2, .67, .13), (.24, .62, .16), (.24, yv + .05, .16), (.36, yv + .07, .1), (.34, .58, .1)) for q in (-1, 1)], C, 'coqueD', .012)
    box(.46, .025, .335, -.04, .53, 0, O, .004, 'lisereD'); box(.3, .07, .2, -.09, .66, 0, N, .015, 'batterie'); box(.18, .012, .035, -.09, .728, 0, 'bleuVif', 0, 'voyantB')
    box(.1, .012, .2, .13, .667, 0, J, 0, 'aplatD')
    for q in (-1, 1): box(.02, .035, .05, -.302, .57, q * .09, 'feu', 0, 'feuAR'); box(.02, .035, .05, .345, .55, q * .055, 'lampe', 0, 'phareD')
    # quatre bras : moteur au bout, anneau de protection, hélice, jambe
    for i, (a, b) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))):
        x, z = a * m, b * m
        poutre((a * .17, .59, b * .12), (x, .59, z), .06, .045, N, 'brasD'); cyl(.05, .1, x, .545, z, N, 8, .006, 'moteurD')
        tore(r + .02, .016, x, yh, z, J if a > 0 else C, 14, 4, 'anneauH')
        for k in range(2): t = math.atan2(b, a) + (k - .5) * 1.9; poutre((x + math.cos(t) * .04, .61, z + math.sin(t) * .04), (x + math.cos(t) * (r + .02), yh, z + math.sin(t) * (r + .02)), .016, .016, N, 'rayonH')
        v = vide('Helice%d' % i, x, yh, z); _lotM([cyl(.022, .06, x, yh - .012, z, N, 6, 0, 'moyeuH')] + [box(2 * r - .02, .008, .042, x, yh + .026, z, N, 0, 'pale', math.pi / 4)], v, 'helice')
        poutre((x, .55, z), (a * (m - .05), .04, b * (m - .05)), .032, .032, N, 'jambeD'); cyl(.045, .04, a * (m - .05), 0, b * (m - .05), O, 8, 0, 'piedD')
    # pince : platine sous le ventre, deux doigts à crochet
    box(.26, .05, .2, 0, yv - .045, 0, A, .008, 'platineP')
    for i, q in enumerate((1, -1)):
        v = vide('DoigtD%d' % i, 0, yv - .03, q * .125)
        _lotM([poutre((0, yv - .025, q * .085), (0, yv - .06, q * .2), .16, .025, N, 'doigtH'), box(.16, .11, .022, 0, yv - .16, q * .2, N, 0, 'doigtB'), box(.16, .024, .055, 0, yv - .1525, q * .1845, O, 0, 'crochet')], v, 'doigtD')
    # charges : la caisse du hangar, ou trois rondins
    v = vide('CaisseD', 0, .05, 0); y = .07
    _lotM([box(.35, .26, .31, 0, y, 0, J, 0, 'caisseD'), box(.37, .045, .33, 0, y + .255, 0, N, 0, 'couvercleD')], v, 'caisseD')
    # tête d'impression sous le nez : fourche, boule, buse bleue vers le bas
    X, Y = DR6['tx'], DR6['ty']; box(.12, .04, .1, X - .07, Y + .055, 0, N, .006, 'fourche')
    v = vide('TeteD', X, Y, 0); _lotM([sphere(.07, X, Y, 0, C, 10, 8, 'bouleT'), cyl(.03, .07, X, Y - .12, 0, N, 8, 0, 'buse', r2=.045), cyl(.024, .012, X, Y - .13, 0, 'bleuVif', 8, 0, 'lentille')], v, 'teteD')


def n_drone():
    """drone de construction, détaillé (proposition A, choisie le 26/12). Posé sur ses quatre longues jambes, il enjambe la caisse sortie du monte-charge -> deux doigts la serrent sous le rebord du couvercle
       -> il l'emporte au chantier -> la tête d'impression, sous le nez, bâtit la pièce au rayon bleu -> il revient se recharger. Il coupe aussi les arbres au rayon et rapporte les rondins dans la même pince.
       Posés par dizaines : peu de triangles, les joints et la visserie sont en relief seulement. Origine au sol, nez vers +x. Vides : Helice0-3, DoigtD0-1 (autour de x), TeteD, CaisseD, RondinsD"""
    PAL.update(bleuVif=('#1f8fff', .4, 0, '#0a63d8', .8), caiS=('#e9e4d6', .8, 0), ecorceD=('#7a5334', .9, 0), coupeD=('#d9b07a', .8, 0), visiere=('#10202c', .15, .3))
    C, F, N, A, O, J = 'coque', 'coqueF', 'graphite', 'acierC', 'orange', 'jaune'; m, r, yh, yv = DR6['m'], DR6['r'], DR6['yh'], DR6['yv']
    # A. coque : dessous sombre, corps clair à nez biseauté, liseré ; joints de panneaux et ouïes en relief
    box(.5, .06, .3, -.03, yv, 0, N, 0, 'dessousD')
    enveloppe([(x, y, q * z) for (x, y, z) in ((-.3, yv + .05, .16), (-.3, .62, .16), (-.26, .67, .13), (.2, .67, .13), (.24, .62, .16), (.24, yv + .05, .16), (.36, yv + .07, .1), (.34, .58, .1)) for q in (-1, 1)], C, 'coqueD', .012)
    box(.46, .025, .335, -.04, .53, 0, O, 0, 'lisereD'); box(.012, .01, .25, .1, .667, 0, N, 0, 'detJoint'); box(.012, .06, .325, .1, .56, 0, N, 0, 'detJoint')
    for q in (-1, 1):
        for k in range(4): box(.03, .045, .008, -.24 + k * .045, .565, q * .162, N, 0, 'detOuie')
        for x in (-.28, .08, .13, .2): box(.014, .014, .006, x, .592, q * .162, N, 0, 'detVis')
    # nez : visière de la caméra, deux phares ; arrière : feux, prises de recharge en laiton
    enveloppe([(x, y, q * z) for (x, y) in ((.33, .585), (.352, .53), (.362, .532), (.345, .592)) for q in (-1, 1) for z in (.062,)], 'visiere', 'visiereD', 0); cyl(.017, .012, .352, .561, 0, 'bleuVif', 8, 0, 'oeilD', 'x')
    for q in (-1, 1): box(.02, .035, .05, -.302, .57, q * .115, 'feu', 0, 'feuAR'); box(.02, .03, .024, .347, .543, q * .084, 'lampe', 0, 'phareD'); box(.024, .03, .03, -.302, .575, q * .03, J, 0, 'contactD')
    # batterie : bac, poignée, deux sangles, jauge (sombre, le jeu y dessine la charge) ; antenne
    box(.3, .07, .2, -.09, .66, 0, N, .012, 'batterie'); box(.19, .008, .044, -.09, .729, 0, 'noir', 0, 'jaugeB')
    for x in (-.215, .035): box(.022, .078, .212, x, .656, 0, A, 0, 'sangleB')
    tube([(-.15, .725, .078), (-.15, .757, .078), (-.03, .757, .078), (-.03, .725, .078)], .008, A, 'poigneeB', 5); cyl(.007, .13, .15, .668, -.08, N, 5, 0, 'antenneD'); cyl(.012, .016, .15, .795, -.08, O, 6, 0, 'boutA')
    box(.08, .008, .16, .155, .667, .015, J, 0, 'aplatD')
    # B. quatre bras : câble, moteur à chapeau, anneau de protection à trois rayons, hélice, jambe à amortisseur
    for i, (a, b) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))):
        x, z = a * m, b * m; poutre((a * .17, .59, b * .12), (x, .59, z), .06, .045, N, 'brasD'); poutre((a * .2, .6165, b * .152), (a * .36, .6165, b * .352), .014, .014, O, 'cableB')
        cyl(.05, .1, x, .545, z, N, 8, 0, 'moteurD'); cyl(.054, .018, x, .56, z, A, 8, 0, 'bagueM')
        tore(r + .02, .016, x, yh, z, J if a > 0 else C, 14, 4, 'anneauH')
        for k in range(3): t = math.atan2(b, a) + (k - 1) * 1.15; poutre((x + math.cos(t) * .04, .61, z + math.sin(t) * .04), (x + math.cos(t) * (r + .02), yh, z + math.sin(t) * (r + .02)), .014, .014, N, 'rayonH')
        t = math.atan2(b, a); box(.026, .035, .034, x + math.cos(t) * (r + .026), yh - .0175, z + math.sin(t) * (r + .026), 'bleuVif' if a > 0 else 'feu', 0, 'feuH', -t)
        v = vide('Helice%d' % i, x, yh, z); s = 1 if i in (0, 3) else -1
        _lotM([cyl(.022, .05, x, yh - .012, z, N, 6, 0, 'moyeuH'), cyl(.014, .014, x, yh + .038, z, N, 6, 0, 'ecrouH')] + [enveloppe([(x + d * (.015 * ca) - e * sa, y, z + d * (.015 * sa) + e * ca) for (d, e, y) in ((1, -.018, yh + .018), (1, .018, yh + .03), (13.8, -.013 * s, yh + .02), (13.8, .016 * s, yh + .03), (7, -.026 * s, yh + .014), (7, .026 * s, yh + .034))], N, 'pale', 0) for ca, sa in ((math.cos(.78), math.sin(.78)), (-math.cos(.78), -math.sin(.78)))], v, 'helice')
        P, Q = (x, .55, z), (a * (m - .05), .04, b * (m - .05)); L = lambda t: tuple(P[k] + (Q[k] - P[k]) * t for k in range(3))
        poutre(P, L(.55), .038, .038, N, 'jambeD'); poutre(L(.53), Q, .022, .022, A, 'tigeJ'); poutre(L(.5), L(.56), .048, .048, O, 'bagueJ'); cyl(.045, .03, Q[0], .012, Q[2], N, 8, 0, 'piedD'); cyl(.05, .014, Q[0], 0, Q[2], 'noir', 8, 0, 'semelle')
    # C. pince : platine sous le ventre, deux vérins, deux doigts à crochet qui prennent le rebord du couvercle
    box(.26, .05, .2, 0, yv - .045, 0, A, 0, 'platineP'); [cyl(.016, .2, .0 - .1, yv - .03, q * .117, J, 8, 0, 'axeP', 'x') for q in (-1, 1)]
    for i, q in enumerate((1, -1)):
        v = vide('DoigtD%d' % i, 0, yv - .03, q * .125)
        _lotM([poutre((k, yv - .025, q * .085), (k, yv - .06, q * .2), .045, .025, N, 'doigtH') for k in (-.056, .056)] + [box(.16, .1, .02, 0, yv - .155, q * .2, N, 0, 'doigtB'), box(.17, .022, .028, 0, yv - .1, q * .2, O, 0, 'traverseP'), box(.16, .024, .055, 0, yv - .1525, q * .1845, O, 0, 'crochet')], v, 'doigtD')
    # D. charges : une caisse du hangar (corps, couvercle, étiquette, deux cornières), ou trois rondins sanglés
    v = vide('CaisseD', 0, .05, 0); y = .07
    _lotM([box(.35, .26, .31, 0, y, 0, J, 0, 'caisseD'), box(.37, .045, .33, 0, y + .255, 0, N, 0, 'couvercleD')] + [box(.13, .09, .006, .07, y + .1, q * .157, 'caiS', 0, 'etiquetteD') for q in (-1, 1)] + [box(.034, .254, .034, q * .162, y - .004, w * .142, N, 0, 'corniereD') for q in (-1, 1) for w in (-1, 1)], v, 'caisseD')
    v = vide('RondinsD', 0, .335, 0); L = []
    for (yy, zz, lg, dx) in ((.332, .083, .5, .01), (.332, -.083, .46, -.02), (.196, 0, .54, 0)): L += [cyl(.074, lg, dx - lg / 2, yy, zz, 'ecorceD', 9, 0, 'rondinD', 'x'), cyl(.062, lg + .008, dx - lg / 2 - .004, yy, zz, 'coupeD', 9, 0, 'coupeR', 'x')]
    c = [(.408, .083), (.36, .16), (.3, .155), (.13, .035), (.13, -.035), (.3, -.155), (.36, -.16), (.408, -.083)]
    for x in (-.14, .14): L += [poutre((x, *c[k]), (x, *c[(k + 1) % 8]), .03, .008, O, 'sangleR') for k in range(8)]
    _lotM(L, v, 'rondins')
    # E. tête d'impression sous le nez : fourche, boule, bague, buse bleue vers le bas, câble
    X, Y = DR6['tx'], DR6['ty']; box(.12, .04, .1, X - .07, Y + .055, 0, N, .006, 'fourche'); [box(.05, .075, .012, X, Y - .012, q * .0765, N, 0, 'jouesT') for q in (-1, 1)]; box(.03, .012, .165, X - .035, Y + .05, 0, N, 0, 'traverseT')
    v = vide('TeteD', X, Y, 0); _lotM([sphere(.066, X, Y, 0, C, 10, 6, 'bouleT'), cyl(.03, .07, X, Y - .12, 0, N, 10, 0, 'buse', r2=.045), cyl(.047, .014, X, Y - .075, 0, O, 10, 0, 'bagueT'), cyl(.024, .012, X, Y - .13, 0, 'bleuVif', 8, 0, 'lentille')], v, 'teteD')


# drone, proposition B : turbines (z, rayon intérieur, hauteur de l'axe), épaule du bras, coude, tête
DB6 = dict(z=.57, r=.235, y=.56, ep=(.2, .73), co=(.5, .86), te=(.62, .6))
def _perce(o):
    """retire les deux disques que tour() pose aux extrémités : un profil fermé donne alors un vrai anneau"""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if len(f.verts) > 4], context='FACES_ONLY')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def n_drone2_bloc():
    """drone de construction, proposition B, ébauche : un portique volant. Deux flancs-patins et un toit forment un U retourné -> la caisse y entre par l'arrière, deux mâchoires la prennent sous le couvercle
       -> deux grosses turbines, une de chaque côté, basculent vers l'avant pour voler -> au chantier, le bras replié sur le toit se déplie et sa tête bâtit la pièce au rayon bleu.
       Origine au sol, nez vers +x. Vides : NacelleD0-1 (basculent autour de z), Helice0-1 (dans les nacelles), MachD0-1 (glissent en z), BrasD (autour de z, à l'épaule), BuseD (bout de la tête), CaisseD"""
    PAL.update(bleuVif=('#1f8fff', .4, 0, '#0a63d8', .8))
    C, N, A, O, J = 'coque', 'graphite', 'acierC', 'orange', 'jaune'; Z, r, Y = DB6['z'], DB6['r'], DB6['y']
    # toit du portique : dessous sombre, coque à avant incliné, liseré, batterie à l'arrière avec son voyant
    box(.58, .05, .485, -.02, .45, 0, N, .008, 'plafondD')
    enveloppe([(x, y, q * z) for (x, y, z) in ((-.33, .49, .255), (-.33, .62, .255), (-.29, .67, .2), (.16, .67, .2), (.22, .62, .255), (.33, .49, .255), (.3, .55, .22)) for q in (-1, 1)], C, 'coqueD', .012)
    box(.56, .024, .522, -.035, .515, 0, O, .004, 'lisereD'); box(.24, .1, .3, -.2, .655, 0, N, .015, 'batterie'); box(.035, .012, .2, -.2, .752, 0, 'bleuVif', 0, 'voyantB')
    for q in (-1, 1): box(.02, .04, .08, -.332, .56, q * .16, 'feu', 0, 'feuAR'); box(.1, .012, .09, .06, .667, q * .13, J, 0, 'aplatD')
    # flancs-patins : la caisse passe entre les deux
    for q in (-1, 1):
        enveloppe([(x, y, q * z) for (x, y) in ((-.24, .485), (.2, .485), (-.19, .12), (.15, .12)) for z in (.215, .25)], C, 'flancD', .008)
        box(.42, .035, .05, -.02, .09, q * .2325, N, .006, 'basFlanc'); box(.56, .035, .07, -.02, .0, q * .2325, N, .01, 'patinD')
        for x in (-.18, .14): box(.05, .07, .035, x, .03, q * .2325, O, 0, 'piedD')
        cyl(.05, .07, 0, Y, .24 if q > 0 else -.31, N, 10, 0, 'pivotT', 'z')
    # turbines : carène épaisse, trois montants, moyeu, hélice à trois pales
    for i, q in enumerate((1, -1)):
        z = q * Z; v = vide('NacelleD%d' % i, 0, Y, z)
        P = [(r, Y - .07), (r + .035, Y - .085), (r + .05, Y - .03), (r + .05, Y + .05), (r + .025, Y + .08), (r, Y + .06), (r, Y - .07)]
        L = [_perce(tour(P, 0, 0, z, C, 20, 'careneT'))]; L += [cyl(.045, .11, 0, Y - .06, z, N, 8, .008, 'moyeuT')]
        for k in range(3): t = 2 * math.pi * k / 3 + (0 if q > 0 else math.pi) + math.pi / 2; L.append(poutre((math.cos(t) * .03, Y - .03, z + math.sin(t) * .03), (math.cos(t) * (r + .012), Y - .03, z + math.sin(t) * (r + .012)), .03, .022, N, 'montantT'))
        L.append(tore(r + .05, .012, 0, Y + .01, z, J, 20, 4, 'cercleT')); _lotM(L, v, 'nacelleT')
        h = vide('Helice%d' % i, 0, Y + .035, z); H = [cyl(.03, .035, 0, Y + .02, z, A, 8, 0, 'moyeuH')]
        for k in range(3): t = 2 * math.pi * k / 3; H.append(box(r - .035, .008, .06, math.cos(t) * (r / 2 + .005), Y + .033, z + math.sin(t) * (r / 2 + .005), N, 0, 'pale', -t))
        _lotM(H, h, 'helice'); enfant(h, v)
    # mâchoires sous le rebord du couvercle, caisse
    for i, q in enumerate((1, -1)):
        v = vide('MachD%d' % i, 0, .29, q * .2); _lotM([box(.2, .024, .055, 0, .2965, q * .1845, O, 0, 'machoire')], v, 'machD')
    v = vide('CaisseD', 0, .05, 0); y = .07; _lotM([box(.35, .26, .31, 0, y, 0, J, 0, 'caisseD'), box(.37, .045, .33, 0, y + .255, 0, N, 0, 'couvercleD')], v, 'caisseD')
    # bras d'impression : épaule sur le toit, deux segments, tête et buse
    (ex, ey), (cx, cy), (tx, ty) = DB6['ep'], DB6['co'], DB6['te']; box(.12, .07, .14, ex, .665, 0, N, .01, 'socleB')
    v = vide('BrasD', ex, ey, 0)
    _lotM([cyl(.05, .13, ex, ey, -.065, O, 10, 0, 'epaule', 'z'), poutre((ex, ey, 0), (cx, cy, 0), .055, .07, C, 'brasH'), cyl(.04, .1, cx, cy, -.05, N, 10, 0, 'coude', 'z'), poutre((cx, cy, 0), (tx, ty + .05, 0), .045, .055, C, 'avantBras'),
           sphere(.065, tx, ty, 0, N, 10, 8, 'teteI'), cyl(.03, .06, tx, ty - .105, 0, A, 8, 0, 'buse', r2=.045), cyl(.024, .012, tx, ty - .115, 0, 'bleuVif', 8, 0, 'lentille')], v, 'brasD')
    b = vide('BuseD', tx, ty - .12, 0); enfant(b, v)


# ---------------------------------------------------------------- tapis roulant (26/12) : posé par centaines, donc très peu de triangles. Pièces séparées, assemblées par le jeu et la vitrine
# dessus de la bande, axe des tambours de bout, écart des rails
TP6 = dict(yb=.775, r=.1, rail=.43)
def _balaye(P, C, m, nom):
    """fait glisser un profil ouvert P [(écart à droite du sens de marche, y)] le long du chemin C [(x, z, nx, nz)] (n : vers la droite) : un seul ruban continu, sans fente aux angles"""
    bm = bmesh.new(); L = [[bm.verts.new(G(x + nx * o, y, z + nz * o)) for (o, y) in P] for (x, z, nx, nz) in C]
    for a, b in zip(L, L[1:]):
        for k in range(len(P) - 1): bm.faces.new((a[k], b[k], b[k + 1], a[k + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj_bm(bm, nom, M[m]); return o
def _rails(ch):
    """les deux côtés du tapis le long du chemin ch(écart) : longeron sombre, rebord clair au bord intérieur biseauté"""
    y = .78
    for q in (-1, 1):
        r = q * TP6['rail']; C = ch(r)
        _oriente(_balaye([(-q * .035, y - .06), (-q * .035, y - .2), (q * .035, y - .2), (q * .035, y - .04)], C, 'graphite', 'longeronT'), C, y - .12)
        _oriente(_balaye([(-q * .045, y - .06), (-q * .045, y + .005), (-q * .015, y + .035), (q * .045, y + .035), (q * .045, y - .045), (q * .035, y - .045)], C, 'coque', 'rebordT'), C, y - .01)
def _oriente(o, C, yc):
    """normales vers l'extérieur du profil : comparées à l'axe du rail"""
    me = o.data
    for f in me.polygons:
        c = f.center; d = min(C, key=lambda t: (G(t[0], yc, t[1])[0] - c[0]) ** 2 + (G(t[0], yc, t[1])[1] - c[1]) ** 2); g = G(d[0], yc, d[1]); n = G(d[2], 0, d[3]); e = (c[0] - g[0]) * n[0] + (c[1] - g[1]) * n[1]
        v = (n[0] * e, n[1] * e, c[2] - g[2])
        if sum(v[k] * f.normal[k] for k in range(3)) < 0: f.flip()
    me.update(); return o
def n_tapis_bloc():
    """une case droite, le long de x (sans pied) : deux rails ; la bande est posée dessus par le jeu"""
    _rails(lambda r: [(-.5, r, 0, 1), (.5, r, 0, 1)])
def n_tapisv_bloc():
    """virage : entre par -x, sort par +z, centre au coin (-.5, .5). Rails d'un seul tenant"""
    def ch(r):
        R = .5 - r; n = 10 if R > .5 else 5; return [(-.5 + R * math.sin(i / n * math.pi / 2), .5 - R * math.cos(i / n * math.pi / 2), -math.sin(i / n * math.pi / 2), math.cos(i / n * math.pi / 2)) for i in range(n + 1)]
    _rails(ch)
def n_tapisp_bloc():
    """le pied, une case sur deux : un portique à deux jambes écartées sous les rails, sa traverse et ses deux semelles"""
    y = .78; N = 'graphite'
    box(.1, .06, .9, 0, y - .255, 0, N, 0, 'traverseT')
    for q in (-1, 1): poutre((0, y - .24, q * .33), (0, .03, q * .4), .075, .075, N, 'jambeT'); box(.2, .035, .17, 0, 0, q * .4, 'coqueF', 0, 'semelleT')
    box(.045, .045, .72, 0, .26, 0, N, 0, 'entretoiseT')
def n_tapisb_bloc():
    """le bout d'une ligne (ouvert vers +x) : la bande tourne autour du tambour et revient dessous. Vide MoteurT : le moteur qui la tire, seulement à l'arrivée"""
    y = .78; N, A, O = 'graphite', 'acierC', 'orange'; ya = TP6['yb'] - TP6['r']; x = .5 - TP6['r'] - .015
    cyl(TP6['r'] - .008, .76, x, ya, -.38, A, 12, 0, 'tambourT', 'z')
    for q in (-1, 1): cyl(.05, .03, x, ya, .465 if q > 0 else -.495, O, 8, 0, 'palierT', 'z'); box(.036, .25, .1, .486, y - .208, q * .43, N, 0, 'boutRail')
    v = vide('MoteurT', .1, .42, 0)
    _lotM([box(.26, .16, .3, .06, .34, .02, O, 0, 'moteurT'), box(.2, .06, .1, .06, .5, .02, N, 0, 'supportM'), poutre((.1, .42, .24), (x, ya - .0, .24), .1, .05, N, 'carterT'), box(.1, .1, .1, .06, .37, .2, N, 0, 'reducteurT')], v, 'moteur')


def _flanc(x, z, a, y=.66):
    """bout d'axe d'un rouleau sur le flanc du longeron (peint et en relief : aucun triangle). a : angle de la normale vers l'extérieur, dans le plan du sol"""
    c, s_ = math.cos(a), math.sin(a)
    for nom, r, e in (('peintAxe', .0245, .004), ('detAxe', .024, .012), ('detEcrou', .011, .02)): barre((x - c * (.003 + e * .1), y, z - s_ * (.003 + e * .1)), (x + c * e, y, z + s_ * e), r * 2, 'acierC', 8, nom)
def n_tapis():
    """case droite : les rails de l'ébauche, avec les bouts d'axe des rouleaux et la plaque de raccord entre deux cases, en relief"""
    n_tapis_bloc()
    for q in (-1, 1):
        for x in (-.25, 0, .25): _flanc(x, q * .465, q * math.pi / 2)
        for x in (-.46, .46): box(.08, .1, .008, x, .61, q * .467, 'graphite', 0, 'detRaccord'); [box(.018, .018, .014, x, .63 + k * .045, q * .468, 'acierC', 0, 'detBoulon') for k in (0, 1)]
def n_tapis_virage():
    """virage : bouts d'axe sur le grand rayon (.965)"""
    n_tapisv_bloc()
    for k in range(5): a = (k + .5) / 5 * math.pi / 2; _flanc(-.5 + .965 * math.sin(a), .5 - .965 * math.cos(a), a - math.pi / 2)
def n_tapis_pied():
    """le pied : portique de l'ébauche, deux goussets sous la traverse, boulons des semelles en relief"""
    n_tapisp_bloc(); N = 'graphite'
    for q in (-1, 1):
        poutre((0, .5, q * .16), (0, .39, q * .345), .04, .04, N, 'goussetT')
        for x in (-.07, .07): [cyl(.014, .02, x, .03, q * .4 + v, 'acierC', 6, 0, 'detBoulon') for v in (-.06, .06)]
def n_tapis_bout(moteur=False):
    """bout de ligne : tambour et ses paliers, vis de tension, embouts à bande de danger ; à l'arrivée, le moteur orange à ailettes et sa chaîne sous carter"""
    n_tapisb_bloc(); L = bpy.data.objects['MoteurT']
    for o in list(L.children): bpy.data.objects.remove(o)
    bpy.data.objects.remove(L); y = .78; N, A, O = 'graphite', 'acierC', 'orange'; ya = TP6['yb'] - TP6['r']; x = .5 - TP6['r'] - .015
    for q in (-1, 1):
        box(.13, .022, .022, x - .11, ya - .011, q * .478, A, 0, 'visT'); box(.03, .06, .034, x - .175, ya - .03, q * .475, N, 0, 'butoirV')
        for k in range(3): box(.006, .03, .1, .505, y - .17 + k * .07, q * .43, 'jaune', 0, 'peintDanger')
        for v in (-.03, .03): box(.012, .012, .014, x + v, ya + .036, q * .496, A, 0, 'detBoulon')
    if moteur:
        box(.24, .15, .3, .06, .345, .02, O, 0, 'moteurT'); box(.2, .07, .1, .06, .49, .02, N, 0, 'supportM'); [box(.246, .012, .2, .06, .365 + k * .035, .02, O, 0, 'detAilette') for k in range(4)]
        box(.08, .06, .1, .06, .37, -.17, N, 0, 'boiteM'); cyl(.05, .05, .06, .42, .17, N, 10, 0, 'arbreM', 'z')
        a, b = (.06, .42), (x, ya); enveloppe([(c[0] + .062 * math.cos(t), c[1] + .062 * math.sin(t), z) for c in (a, b) for t in [k * math.pi / 4 for k in range(8)] for z in (.22, .27)], N, 'carterT')


# ---------------------------------------------------------------- fusionneur et séparateur (26/12) : une case, ouverts, dans la ligne des tapis (mêmes rails, même hauteur TP6)
def _croix():
    """châssis à quatre ouvertures : un rail en quart de rond à chaque coin (il prolonge ceux des tapis voisins), caisson, quatre pieds fins"""
    y = .78; N = 'graphite'
    for cx in (-.5, .5):
        for cz in (-.5, .5):
            C = [(cx - math.copysign(.07 * math.sin(a), cx), cz - math.copysign(.07 * math.cos(a), cz), -math.copysign(math.sin(a), cx), -math.copysign(math.cos(a), cz)) for a in [i / 3 * math.pi / 2 for i in range(4)]]
            _oriente(_balaye([(-.035, y - .04), (-.035, y - .2), (.035, y - .2), (.035, y - .06)], C, N, 'longeronC'), C, y - .12)
            _oriente(_balaye([(-.035, y - .045), (-.045, y - .045), (-.045, y + .035), (.015, y + .035), (.045, y + .005), (.045, y - .06)], C, 'coque', 'rebordC'), C, y - .01)
            poutre((cx * .72, y - .2, cz * .72), (cx * .8, .03, cz * .8), .07, .07, N, 'jambeC'); box(.15, .035, .15, cx * .8, 0, cz * .8, 'coqueF', 0, 'semelleC')
    box(1., .16, .8, 0, y - .185, 0, N, 0, 'caissonX'); box(.8, .16, 1., 0, y - .1865, 0, N, 0, 'caissonZ')
def n_fusionneur_bloc():
    """trois entrées, une sortie (+x) : la bande file vers la sortie (posée par le jeu), des rouleaux amènent les deux côtés, portique vert au-dessus de la sortie avec son plan : trois voies qui n'en font qu'une"""
    _croix(); V, A = 'vert', 'acierC'
    for q in (-1, 1):
        for z in (.41, .475): cyl(.03, .72, -.36, .747, q * z, A, 6, 0, 'rouleauF', 'x')
        box(.1, .66, .1, .45, .78, q * .45, V, .012, 'montantF'); poutre((.44, 1.16, q * .45), (.2, 1.44, q * .45), .06, .06, V, 'consoleF')
    box(.46, .09, 1., .27, 1.42, 0, V, .02, 'linteauF')
    h = 1.512
    for k, (a, b) in enumerate((((.09, 0), (.43, 0)), ((.09, -.36), (.25, -.02)), ((.09, .36), (.25, .02)), ((.33, -.13), (.455, .005)), ((.33, .13), (.455, -.005)))): poutre((a[0], h, a[1]), (b[0], h, b[1]), .05, .014 + .003 * k, 'coque', 'voieF')
def n_separateur_bloc():
    """une entrée (-x), trois sorties : un plateau tournant à rouleaux, cerclé d'orange. Vide PlateauS : le bout de voie qui pivote vers la sortie choisie"""
    _croix(); O, A, N = 'orange', 'acierC', 'graphite'; y = .775
    cyl(.462, .03, 0, y - .034, 0, O, 24, 0, 'couronneS')
    v = vide('PlateauS', 0, 0, 0); L = [cyl(.42, .035, 0, y - .03, 0, N, 20, 0, 'disqueS')]
    for k in range(5): x = (k - 2) * .145; L.append(cyl(.022, .54 if abs(k - 2) < 2 else .5, x, y - .008, -.27 if abs(k - 2) < 2 else -.25, A, 6, 0, 'rouleauS', 'z'))
    for q in (-1, 1): L.append(box(.46, .012, .06, 0, y - .006, q * .325, O, 0, 'guideS'))
    _lotM(L, v, 'plateau')


def _fleche(x0, x1, w, y, m, nom):
    """grosse flèche à plat vers +x : tige et pointe d'un seul tenant"""
    xm = x1 - w * .95; t = w * .36
    prisme([(x0, -t), (xm, -t), (xm, -w), (x1, 0), (xm, w), (xm, t), (x0, t)], y - .02, y, m, nom, 0, 'y')
def n_fusionneur2_bloc():
    """proposition B, la table à billes : les marchandises glissent dans tous les sens ; deux grosses roues vertes, debout aux coins de la sortie (+x), guident ce qui vient des côtés ; flèche blanche"""
    _croix(); V, A = 'vert', 'acierC'; y = .778
    box(.86, .02, .86, 0, y - .028, 0, 'graphite', 0, 'tableB')
    for q in (-1, 1): cyl(.135, .2, .405, .755, q * .405, V, 16, .015, 'roueB'); cyl(.075, .02, .405, .955, q * .405, 'coque', 10, 0, 'moyeuB'); cyl(.05, .1, .405, .66, q * .405, A, 8, 0, 'axeB')
    _fleche(-.12, .33, .19, y, 'coque', 'flecheB')
    for i in range(5):
        for k in range(5):
            x, z = -.36 + i * .15, -.32 + k * .16
            if x > -.15 and abs(z) < .2 or x > .2 and abs(z) > .1: continue
            cyl(.034, .016, x, y - .012, z, A, 6, 0, 'bille', r2=.016)
def n_fusionneur3_bloc():
    """proposition C, le jumeau du séparateur : un plateau rond fixe cerclé de vert, trois voies blanches qui n'en font qu'une"""
    _croix(); y = .778
    cyl(.462, .03, 0, y - .036, 0, 'vert', 24, 0, 'couronneC'); cyl(.395, .03, 0, y - .032, 0, 'graphite', 20, 0, 'disqueC')
    _fleche(-.36, .38, .2, y + .004, 'coque', 'flecheC')
    for q in (-1, 1): poutre((-.2, y - .006, q * .3), (.08, y - .006, q * .03), .12, .016, 'coque', 'voieC')


def _croixD():
    """détails communs, en relief : boulons des semelles, plaques de renfort sous les rails de coin, joints de la table"""
    for cx in (-1, 1):
        for cz in (-1, 1):
            for v in (-.05, .05): cyl(.013, .02, cx * .4 + v, .03, cz * .4 + v, 'acierC', 6, 0, 'detBoulon')
    for q in (-1, 1):
        for v in (-.28, 0, .28): cyl(.022, .012, v, .66, q * .5, 'acierC', 8, 0, 'detVis', 'z'); cyl(.022, .012, q * .5, .66, v, 'acierC', 8, 0, 'detVis', 'x')
def n_fusionneur():
    """la table à billes retenue le 26/12 : billes en relief et en peinture, deux roues vertes à gorge sur leur potence, flèche blanche"""
    _croix(); _croixD(); V, A, N = 'vert', 'acierC', 'graphite'; y = .778
    box(.86, .02, .86, 0, y - .028, 0, N, 0, 'tableB')
    for q in (-1, 1):
        cyl(.135, .2, .405, .757, q * .405, V, 16, .015, 'roueB'); cyl(.075, .02, .405, .957, q * .405, 'coque', 10, 0, 'moyeuB'); cyl(.05, .1, .405, .66, q * .405, A, 8, 0, 'axeB')
        for h in (.8, .905): cyl(.139, .016, .405, h, q * .405, N, 16, 0, 'peintGorge')
        for k in range(5): a = k / 5 * math.tau; cyl(.009, .012, .405 + .05 * math.cos(a), .974, q * .405 + .05 * math.sin(a), A, 6, 0, 'detVisR')
        cyl(.022, .02, .405, .972, q * .405, A, 6, 0, 'detEcrouR')
    _fleche(-.12, .33, .19, y, 'coque', 'flecheB')
    for i in range(6):
        for k in range(7):
            x, z = -.38 + i * .125, -.375 + k * .125
            if x > -.15 and abs(z) < .2 or x > .2 and abs(z) > .1: continue
            cyl(.042, .003, x, y - .0085, z, 'noir', 16, 0, 'peintCage'); cyl(.027, .005, x, y - .0085, z, A, 16, 0, 'peintBille'); tour([(0, 0), (.03, 0), (.027, .008), (.017, .014), (0, .017)], x, y - .008, z, A, 16, 'detBille')
def _separateur(plateau):
    O, A, N = 'orange', 'acierC', 'graphite'; y = .775
    if not plateau:
        _croix(); _croixD(); cyl(.462, .03, 0, y - .034, 0, O, 24, 0, 'couronneS')
        for k in range(12): a = (k + .5) / 12 * math.tau; cyl(.011, .012, .441 * math.cos(a), y - .006, .441 * math.sin(a), A, 6, 0, 'detBoulonC')
        # l'entraînement : moteur pendu sous le châssis, au centre du plateau
        cyl(.15, .06, 0, .53, 0, N, 12, 0, 'brideM'); cyl(.115, .2, 0, .335, 0, O, 12, .012, 'moteurS'); cyl(.06, .03, 0, .308, 0, N, 8, 0, 'capotM')
        for k in range(4): cyl(.12, .012, 0, .365 + k * .042, 0, O, 12, 0, 'detAilette')
        return
    cyl(.42, .035, 0, y - .03, 0, N, 20, 0, 'disqueS'); tore(.405, .008, 0, y + .004, 0, A, 24, 6, 'detCercle')
    for k in range(5): x = (k - 2) * .145; l = .54 if abs(k - 2) < 2 else .5; [box(.012, .003, l, x + v, y + .0035, 0, 'noir', 0, 'peintLogement') for v in (-.029, .029)]; cyl(.022, l, x, y - .008, -l / 2, A, 6, 0, 'rouleauS', 'z')
    for q in (-1, 1): box(.46, .012, .06, 0, y - .001, q * .325, O, 0, 'guideS'); [cyl(.01, .01, x, y + .01, q * .325, A, 6, 0, 'detVisG') for x in (-.18, 0, .18)]
def n_separateur():
    """châssis, couronne orange et moteur ; le plateau est un modèle à part, dessiné en une fois pour toutes les pièces (palier56.js)"""
    _separateur(False)
def n_separateur_plateau(): _separateur(True)


# ---------------------------------------------------------------- passage (26/12) : le tapis du dessus monte sur les cases voisines (tapis-rampe), le pont reste plat ; version courte quand un voisin n'est pas un tapis droit
PS6 = dict(H=.6, a=.25)                                                                     # montée du pont ; arrondi des deux bouts de la rampe (mêmes nombres dans le jeu et la vitrine)
def _montee(s):
    """hauteur de la rampe, s de 0 à 1 : pente constante, arrondie aux deux bouts"""
    a = PS6['a']; k = PS6['H'] / (1 - a); s = max(0, min(1, s))
    return k * s * s / (2 * a) if s < a else PS6['H'] - k * (1 - s) ** 2 / (2 * a) if s > 1 - a else k * (s - a / 2)
def _voieY(xs, h, ep, m='graphite'):
    """les deux rails d'une voie le long de x qui suit la hauteur h(x) ; ep(x) : hauteur du longeron (.2 sur un tapis, plus mince sur le pont)"""
    for q in (-1, 1):
        for P, mt, nom in (([(-.035, -.06), (-.035, None), (.035, None), (.035, -.04)], m, 'longeronP'), ([(-.045, -.06), (-.045, .005), (-.015, .035), (.045, .035), (.045, -.045), (.035, -.045)], 'coque', 'rebordP')):
            bm = bmesh.new(); L = [[bm.verts.new(G(x, .78 + h(x) + (-ep(x) if v is None else v), q * (.43 + o))) for (o, v) in P] for x in xs]
            for a, b in zip(L, L[1:]):
                for k in range(len(P) - 1): bm.faces.new((a[k], b[k], b[k + 1], a[k + 1]) if q > 0 else (a[k], a[k + 1], b[k + 1], b[k]))
            o = obj_bm(bm, nom, M[mt]); me = o.data                                          # normales vers l'extérieur du profil
            for f in me.polygons:
                gx = f.center[0]; yc = .78 + h(gx) - (.12 if mt == m else .01); c = G(gx, yc, q * .43); d = f.center - mathutils.Vector(c)
                if d.dot(f.normal) < 0: f.flip()
            me.update()
def _dessous():
    """la voie du dessous, le long de z : un tapis ordinaire"""
    _rails(lambda r: [(r, -.5, 1, 0), (r, .5, 1, 0)])
def _portiqueP(y):
    """portique haut d'une case levée : traverse à y, jambes écartées, entretoise, goussets, semelles boulonnées"""
    N = 'graphite'; box(.09, .07, .9, 0, y - .07, 0, N, 0, 'traverseR'); box(.045, .045, .76, 0, .4, 0, N, 0, 'entretoiseR')
    for q in (-1, 1):
        poutre((0, y - .05, q * .34), (0, .03, q * .42), .075, .075, N, 'jambeR'); box(.2, .035, .17, 0, 0, q * .42, 'coqueF', 0, 'semelleR'); poutre((0, y - .06, q * .17), (0, y - .2, q * .35), .04, .04, N, 'goussetR')
        for x in (-.07, .07): [cyl(.014, .02, x, .03, q * .42 + v, 'acierC', 6, 0, 'detBoulon') for v in (-.06, .06)]
def n_rampe():
    """rampe détaillée : bouts d'axe des rouleaux le long de la pente, plaque de raccord en bas"""
    N = 'graphite'; n = 10; h = lambda x: _montee(x + .5); _voieY([-.5 + i / n for i in range(n + 1)], h, lambda x: .2 - .08 * _montee(x + .5) / PS6['H']); _portiqueP(.78 + h(0) - .16)
    for q in (-1, 1):
        for x in (-.32, -.12, .08, .28, .44): _flanc(x, q * .465, q * math.pi / 2, .78 + h(x) - .1)
        box(.08, .1, .008, -.46, .61, q * .467, N, 0, 'detRaccord'); [box(.018, .018, .014, -.46, .63 + k * .045, q * .468, 'acierC', 0, 'detBoulon') for k in (0, 1)]
def _hautP():
    """la voie levée : longerons jaunes, plancher mince, bouts d'axe"""
    H = PS6['H']; _voieY([-.5, .5], lambda x: H, lambda x: .12, 'jaune'); box(1., .035, .8, 0, .78 + H - .06, 0, 'graphite', 0, 'tablierP')
    for q in (-1, 1):
        for x in (-.25, 0, .25): _flanc(x, q * .465, q * math.pi / 2, .78 + H - .082)
def n_haut():
    """case levée entre deux ponts séparés d'une case"""
    _hautP(); _portiqueP(.78 + PS6['H'] - .05)
def n_passage():
    """le pont : la voie levée sur quatre poteaux à goussets, un tapis ordinaire dessous"""
    n_passage_bloc_bas(); _hautP(); N, H = 'graphite', PS6['H']
    for a in (-1, 1):
        for q in (-1, 1):
            box(.105, .78 + H - .1, .085, a * .447, .012, q * .43, N, 0, 'poteauP'); box(.18, .035, .17, a * .4, 0, q * .41, 'coqueF', 0, 'semelleP'); poutre((a * .4, 1.13, q * .43), (a * .27, 1.285, q * .43), .035, .035, N, 'goussetP')
            for v in (-.055, .055): cyl(.013, .02, a * .345, .03, q * .41 + v, 'acierC', 6, 0, 'detBoulon')
            for y in (.92, 1.2): cyl(.014, .012, a * .447, y, q * .4725, 'acierC', 6, 0, 'detBoulonP', 'z')
def n_passage_bloc_bas():
    _dessous()
    for q in (-1, 1):
        for z in (-.25, 0, .25): _flanc(q * .465, z, 0 if q > 0 else math.pi)


# ================================================================ source chaude (4 × 4), ébauche. Comment ça marche : la chaleur du sous-sol pousse l'eau dans un conduit ;
# elle remplit le bassin (bleu au-dessus du conduit, plus clair au bord, où il y a peu de fond), déborde par une encoche et refroidit en descendant les vasques. En refroidissant elle
# dépose sa silice : c'est ce qui a bâti la butte, les vasques et le cône du geyser. Autour, les bactéries colorent le sol selon la chaleur : jaune, orange, brun. Le geyser est un second
# conduit, plus étroit : la pression y monte, puis il jaillit.
import bmesh
SO6 = dict(px=-.42, pz=-.12, yw=.33, gx=1.02, gz=-1.02, gh=.52)
def _solS(px, pz, C):
    """surface de la butte : (r, angle) -> (x, y, z) ; C = couronnes (rayon, hauteur, ondulation), la dernière touche le sol ; tout tient dans l'empreinte"""
    R = rnd(5); ph = [R.uniform(0, 6.3) for _ in range(4)]; rm = C[-1][0]
    def surf(r, a, dy=0):
        i = next((k for k in range(1, len(C)) if C[k][0] >= r), len(C) - 1); A, Z_ = C[i - 1], C[i]; t = max(0, min(1, (r - A[0]) / (Z_[0] - A[0]))); y = A[1] + (Z_[1] - A[1]) * t; w = A[2] + (Z_[2] - A[2]) * t
        q = 1 + .1 * math.sin(2 * a + ph[0]) + .06 * math.sin(3 * a + ph[1]) + w * (math.sin(7 * a + ph[2]) + .7 * math.sin(11 * a + ph[3])); X, Z = px + rm * q * math.cos(a), pz + rm * q * math.sin(a)
        # les couronnes se resserrent d'autant plus qu'elles sont loin du centre (elles ne s'écrasent pas l'une sur l'autre)
        k = min([1] + [(1.93 - c * (1 if V > 0 else -1)) / max(1e-6, abs(V - c)) for c, V in ((px, X), (pz, Z)) if abs(V) > 1.93])
        f = r * q * (1 - (1 - k) * (r / rm) ** 2); return px + f * math.cos(a), y + dy, pz + f * math.sin(a)
    return surf
def _butteD(px, pz, C, n=64):
    """butte minérale et eau du bassin d'un seul tenant ; l'attribut rsource (distance au conduit) porte la couleur"""
    S_ = _solS(px, pz, C); bm = bmesh.new(); at = bm.verts.layers.float.new('rsource')
    def som(r, a): v = bm.verts.new(G(*S_(r, a))); v[at] = r; return v
    L = [[som(c[0], k / n * math.tau) for k in range(n)] for c in C]; c = bm.verts.new(G(px, C[0][1], pz)); c[at] = 0
    for k in range(n):
        F = [(bm.faces.new((c, L[0][(k + 1) % n], L[0][k])), 0)] + [(bm.faces.new((L[i][k], L[i][(k + 1) % n], L[i + 1][(k + 1) % n], L[i + 1][k])), 0 if C[i + 1][0] <= .8 else 1) for i in range(len(L) - 1)]
        for f, m in F: f.material_index = m; f.smooth = True
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj_bm(bm, 'butte', M['srcEau']); o.data.materials.append(M['srcSol']); return S_
def _bourrelet(S_, r, w, m, seed, a0=0, a1=math.tau, n=110):
    """bourrelet minéral (relief) : petit cordon qui serpente sur la pente, là où l'eau a laissé son dépôt"""
    R = rnd(seed); p = [R.uniform(0, 6.3) for _ in range(3)]; bm = bmesh.new(); L = []; f = a1 - a0 >= math.tau - .01; N_ = n if f else n + 1
    for k in range(N_):
        a = a0 + (a1 - a0) * k / n; q = r + .022 * math.sin(13 * a + p[0]) + .016 * math.sin(23 * a + p[1]) + .02 * math.sin(5 * a + p[2]); e = w * (1 if f else math.sin(math.pi * min(1, max(.02, k / n))) ** .5)
        L.append([bm.verts.new(G(*S_(q + e * u, a, h * e))) for u, h in ((-1.6, -.35), (-.5, .75), (.5, .85), (1.1, -.35))])
    for i in range(n if f else n):
        A, B_ = L[i], L[(i + 1) % N_]
        for k in range(3): bm.faces.new((A[k], A[k + 1], B_[k + 1], B_[k])).smooth = True
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); obj_bm(bm, 'detBourrelet', M[m])
def _vasque(x, z, r, y, seed, nom, dx, dz):
    """vasque de débordement, plus large que profonde, tournée vers (dx, dz) : dehors en talus, rebord mince en feston, eau presque à ras"""
    n = 32; R = rnd(seed); p = [R.uniform(0, 6.3) for _ in range(2)]; P = [k / n * 2 * math.pi for k in range(n)]; q = [1 + .05 * math.sin(3 * a + p[0]) + .035 * math.sin(7 * a + p[1]) for a in P]
    def pt(f, k): u, v = .72 * r * f * q[k] * math.cos(P[k]), 1.3 * r * f * q[k] * math.sin(P[k]); return x + u * dx - v * dz, z + u * dz + v * dx
    def lisse(bm): bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm = bmesh.new(); L = [[bm.verts.new(G(pt(f, k)[0], h, pt(f, k)[1])) for k in range(n)] for (f, h) in ((1.34, -.03), (1.16, y * .45), (1.04, y - .025), (.99, y), (.93, y - .005), (.9, y - .03))]
    for A, B_ in zip(L, L[1:]):
        for k in range(n): bm.faces.new((A[k], A[(k + 1) % n], B_[(k + 1) % n], B_[k])).smooth = True
    lisse(bm); obj_bm(bm, 'rebord' + nom, M['silice'])
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new(G(pt(.925, k)[0], y - .018, pt(.925, k)[1])) for k in range(n)]); f.normal_update()
    if f.normal.z < 0: f.normal_flip()
    obj_bm(bm, 'eau' + nom, M['eauB'])
def _nappeEau(P, w):
    """lame d'eau qui passe par-dessus un rebord : ruban le long des points P (x, y, z), évasé vers le bas"""
    bm = bmesh.new(); L = []
    for i, (x, y, z) in enumerate(P):
        a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]; l = math.hypot(b[0] - a[0], b[2] - a[2]) or 1; nx, nz = -(b[2] - a[2]) / l, (b[0] - a[0]) / l; h = w * (.8 + .4 * i / (len(P) - 1))
        L.append([bm.verts.new(G(x + nx * h * e, y - .012 * abs(e), z + nz * h * e)) for e in (-1, 0, 1)])
    for A, B_ in zip(L, L[1:]):
        for k in (0, 1): f = bm.faces.new((A[k], A[k + 1], B_[k + 1], B_[k])); f.smooth = True
    for f in bm.faces:
        f.normal_update()
        if f.normal.z < 0: f.normal_flip()
    obj_bm(bm, 'lameEau', M['eauT'])
def _cone(x, z, h):
    """cône de geyser : tas de silice bas et bosselé, bord ébréché, trou sombre au sommet ; au pied, les mêmes bactéries que sur la butte (l'eau qui retombe y ruisselle)"""
    n = 36; R = rnd(3); p = [R.uniform(0, 6.3) for _ in range(4)]; bm = bmesh.new(); L = []; at = bm.verts.layers.float.new('rsource')
    P = ((.8, -.03, 1.6), (.7, .03, 1.42), (.6, .09, 1.24), (.5, .17, 1.08), (.41, .26, .97), (.33, .36, .9), (.26, .44, .88), (.21, .5, .86), (.16, .52, .85), (.11, .49, .85), (.085, .36, .85))
    def surf(r, a, dy=0):
        i = next((k for k in range(1, 9) if P[k][0] <= r), 8); A, Z = P[i - 1], P[i]; t = max(0, min(1, (r - A[0]) / (Z[0] - A[0]))); return pt(r, A[1] + (Z[1] - A[1]) * t, i, a, dy)
    def pt(r, y, i, a, dy=0):
        w = 1 if r > .2 else .3; f = r * (1 + w * (.12 * math.sin(2 * a + p[0]) + .07 * math.sin(5 * a + p[1] + r * 3) + .04 * math.sin(9 * a + p[2])))
        return x + f * math.cos(a), (y / .52 * h if y > 0 else y) * (1 + (.1 * math.sin(3 * a + p[3]) * max(0, min(1, (.45 - r) / .2)))) + dy, z + f * math.sin(a)
    for i, (r, y, t) in enumerate(P):
        L.append([])
        for k in range(n): v = bm.verts.new(G(*pt(r, y, i, k / n * math.tau))); v[at] = t; L[-1].append(v)
    for i, (A, B_) in enumerate(zip(L, L[1:])):
        for k in range(n): f = bm.faces.new((A[k], A[(k + 1) % n], B_[(k + 1) % n], B_[k])); f.smooth = True; f.material_index = 1 if i > 7 else 0
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = obj_bm(bm, 'cone', M['srcSol']); o.data.materials.append(M['silF'])
    cyl(.095, .01, x, h * .7, z, 'eauF', 14, 0, 'fondGeyser'); return surf
def n_source():
    s = SO6; px, pz, yw = s['px'], s['pz'], s['yw']; gx, gz, h = s['gx'], s['gz'], s['gh']; c = math.sqrt(.5)
    S_ = _butteD(px, pz, ((.24, yw, 0), (.5, yw, .012), (.8, yw, 0), (.83, yw + .035, .004), (.87, yw + .055, .006), (.93, yw + .045, .006), (1.05, yw - .02, .02), (1.2, yw - .11, .03), (1.33, yw - .19, .036), (1.55, .08, .03), (1.72, .02, .035), (1.86, -.05, .02)))
    # terrasses minérales : un cordon à chaque niveau où l'eau a débordé
    for k, r in enumerate((.98, 1.06, 1.14, 1.22, 1.3, 1.39, 1.49, 1.6)): _bourrelet(S_, r, .016 if k < 5 else .013, 'silice', 80 + k)
    # débordement : trois vasques, l'eau passe par-dessus chaque rebord ; dessous, les coulures de dépôt
    V = ((.42, .72, .42, .24), (.8, 1.1, .38, .15), (1.16, 1.46, .32, .075)); F = []
    for k, (x, z, r, y) in enumerate(V):
        _vasque(x, z, r, y, 60 + k, 'V%d' % k, c, c)
        if y > .1:  # anciens niveaux de l'eau sur la paroi
            def paroi(r_, a, dy=0, x=x, z=z, r=r, y=y): t = (r_ - 1.04) / .3; u, v = .72 * r * r_ * math.cos(a), 1.3 * r * r_ * math.sin(a); return x + u * c - v * c, (y - .025) * (1 - t) - .03 * t + dy, z + u * c + v * c
            for q, r_ in enumerate((1.1, 1.17, 1.24)): _bourrelet(paroi, r_, .011, 'silice', 120 + 5 * k + q, -1.9, 1.9, 60)
    def lame(x, z, D, w): P = [(x + d * c, y, z + d * c) for (d, y) in D]; _nappeEau(P, w); F.extend(P)
    lame(px, pz, ((.72, yw + .004), (.8, yw + .05), (.88, yw + .066), (.95, yw + .05), (1.03, yw + .0), (1.13, .24)), .11)
    for (x, z, r, y), (_, _, _, y2) in zip(V, V[1:]): lame(x, z, ((.62 * r, y - .012), (.7 * r, y + .008), (.76 * r, y - .01), (.86 * r, y2 + .02), (.95 * r, y2 - .012)), .1)
    x, z, r, y = V[2]; F.append((x + .3 * r * c, y - .014, z + .3 * r * c))
    # geyser : les mêmes cordons, déposés à chaque jaillissement
    SC = _cone(gx, gz, h)
    for k, r in enumerate((.29, .36, .43, .5, .57, .64)): _bourrelet(SC, r, .013, 'silice', 150 + k, n=80)
    # rochers : blocs de la croûte soulevés, à moitié enfouis
    for k, (x, z, r) in enumerate(((-1.5, -1.2, .27), (-1.22, -1.5, .2), (-1.72, -.86, .15), (-1.42, 1.38, .22), (-1.1, 1.6, .14))): roc(r, x, .04, z, 'rocheC' if k % 2 else 'roche', seed=k + 11, sub=1, nom='rocher')
    # repères pour l'animation (orbital/js/source.js) : conduit, bouche du geyser, trajet de l'eau
    vide('Griffon', px, yw + .004, pz); vide('JetBas', gx, h - .14, gz)
    for k, (x, y, z) in enumerate(F): vide('Flot%02d' % k, x, y + .008, z)


MODELES = {
    'source': (n_source, dict(taille=1024, relief=True, distance=.3)),
    'tapis-rampe': (n_rampe, dict(taille=512, relief=True, distance=.3)), 'tapis-haut': (n_haut, dict(taille=512, relief=True, distance=.3)), 'passage': (n_passage, dict(taille=1024, relief=True, distance=.3)),
    'fusionneur': (n_fusionneur, dict(taille=1024, distance=.3, relief=True)),
    'separateur': (n_separateur, dict(taille=512, distance=.3, relief=True)),
    'separateur-plateau': (n_separateur_plateau, dict(taille=512, distance=.3, relief=True)),
    'fusionneur2-bloc': (n_fusionneur2_bloc, dict(taille=512, distance=.3)),
    'fusionneur3-bloc': (n_fusionneur3_bloc, dict(taille=512, distance=.3)),
    'fusionneur-bloc': (n_fusionneur_bloc, dict(taille=512, distance=.3)),
    'separateur-bloc': (n_separateur_bloc, dict(taille=512, distance=.3)),
    'tapis': (n_tapis, dict(taille=512, distance=.3, relief=True)),
    'tapis-virage': (n_tapis_virage, dict(taille=512, distance=.3, relief=True)),
    'tapis-pied': (n_tapis_pied, dict(taille=512, distance=.3, relief=True)),
    'tapis-bout': (n_tapis_bout, dict(taille=512, distance=.3, relief=True)),
    'tapis-moteur': (lambda: n_tapis_bout(True), dict(taille=512, distance=.3, relief=True)),
    'tapis-bloc': (n_tapis_bloc, dict(taille=512, distance=.3)),
    'tapisv-bloc': (n_tapisv_bloc, dict(taille=512, distance=.3)),
    'tapisp-bloc': (n_tapisp_bloc, dict(taille=512, distance=.3)),
    'tapisb-bloc': (n_tapisb_bloc, dict(taille=512, distance=.3)),
    'drone2-bloc': (n_drone2_bloc, dict(taille=512, distance=.3)),
    'drone': (n_drone, dict(taille=1024, distance=.3, relief=True)),
    'drone-bloc': (n_drone_bloc, dict(taille=512, distance=.3)),
    'poteau': (n_poteau, dict(taille=1024, relief=True)), 'pylone': (n_pylone, dict(taille=1024, relief=True)),
    'poteau-bloc': (n_poteau_bloc, dict(taille=512)), 'pylone-bloc': (n_pylone_bloc, dict(taille=512)),
    'stockage': (n_stockage, dict(taille=2048, relief=True)),
    'stockage-bloc': (n_stockage_bloc, dict(taille=1024)),
    'tourlog': (n_tourlog, dict(taille=2048, relief=True)), 'cargo': (n_cargo, dict(taille=1024, distance=.3, relief=True)),
    'cargo4': (n_cargo, dict(taille=1024, distance=.3, relief=True)),
    'cargo3': (n_cargo3, dict(taille=1024, distance=.3, relief=True)),
    'cargo2': (n_cargo2, dict(taille=1024, distance=.3, relief=True)),
    'tourlog-bloc': (n_tourlog_bloc, dict(taille=1024)),
    'hangar': (n_hangar, dict(taille=2048, relief=True)), 'hangar2': (lambda: n_hangar(2), dict(taille=2048, relief=True)),
    'hangar-bloc': (n_hangar_bloc, dict(taille=1024)), 'hangar2-bloc': (lambda: n_hangar_bloc(2), dict(taille=1024)),
    'forestiere': (n_forestiere, dict(taille=2048, relief=True)),
    'forestiere-bloc': (n_forestiere_bloc, dict(taille=1024)),
    'pompe-bloc': (n_pompe_bloc, dict(taille=1024)),
    'pompe': (n_pompe, dict(taille=2048, relief=True)),
    'eolienne': (n_eolienne, dict(taille=2048, relief=True)),
    'eolienne-bloc': (n_eolienne_bloc, dict(taille=1024)),
    'vapeur-bloc': (n_vapeur_bloc, dict(taille=1024)), 'vapeur': (n_vapeur, dict(taille=2048, relief=True)),
    'batteries': (n_batteries, dict(taille=2048, relief=True)), 'panneau': (n_panneau, dict(taille=1024)), 'solcoffret': (n_solcoffret, dict(taille=512)),
    'solmat': (n_solmat, dict(taille=512)), 'solrobot': (n_solrobot, dict(taille=512)),
    'batteries-bloc': (n_batteries_bloc, dict(taille=1024)), 'solaire-bloc': (n_solaire_bloc, dict(taille=1024)),
    'mineuranium': (n_mineuranium, dict(taille=2048, relief=True)), 'extracteurterres': (n_extracteurterres, dict(taille=2048, relief=True)),
    'mineuranium-bloc': (n_mineuranium_bloc, dict(taille=1024)), 'extracteurterres-bloc': (n_extracteurterres_bloc, dict(taille=1024)),
    'port': (n_port, dict(taille=2048, relief=True)), 'navire': (n_navire, dict(taille=2048, relief=True)),
    'port-bloc': (n_port_bloc, dict(taille=1024)), 'navire-bloc': (n_navire_bloc, dict(taille=1024)),
    'cimenterie': (n_cimenterie, dict(taille=2048, relief=True)),
    'cimenterie-bloc': (n_cimenterie_bloc, dict(taille=1024, relief=False)),
    'assembleuse': (n_assembleuse, dict(taille=2048, relief=True)),
    'assembleuse-bloc': (n_assembleuse_bloc, dict(taille=1024, relief=False)),
    'assembleuse1': (n_assembleuse1, dict(taille=2048, relief=True)),
    'assembleuse1-bloc': (n_assembleuse1_bloc, dict(taille=1024, relief=False)),
    'fonderie': (n_fonderie, dict(taille=2048, relief=True)),
    'fonderie-bloc': (n_fonderie_bloc, dict(taille=1024, relief=False)),
    'laboratoire': (n_laboratoire, dict(taille=2048, relief=True)),
    'laboratoire-bloc': (n_laboratoire_bloc, dict(taille=1024, relief=False)),
    'ascenseur': (n_ascenseur, dict(taille=3072, relief=True, distance=3)),
    'ascenseur-bloc': (n_ascenseur_bloc, dict(taille=1024, relief=False, distance=3)),
    'fission': (n_fission, dict(taille=2048, relief=True)),
    'fission-bloc': (n_fission_bloc, dict(taille=1024, relief=False)),
    'geothermie': (n_geothermie, dict(taille=2048, relief=True)),
    'geothermie-bloc': (n_geothermie_bloc, dict(taille=1024, relief=False)),
    'fourarc': (n_fourarc, dict(taille=2048, relief=True)),
    'fourarc-bloc': (n_fourarc_bloc, dict(taille=1024, relief=False)),
    'puits': (n_puits, dict(taille=2048, relief=True)),
    'fabricateur': (n_fabricateur, dict(taille=2048, relief=True)),
    'fabricateur-bloc': (n_fabricateur_bloc, dict(taille=1024, relief=False)),
    'enrichisseur': (n_enrichisseur, dict(taille=2048, relief=True)),
    'foreuse': (n_foreuse, dict(taille=2048, relief=True)),
    'foreuse-bloc': (n_foreuse_bloc, dict(taille=1024, relief=False)),
    'raffinerie': (n_raffinerie, dict(taille=2048, relief=True, distance=1.6)),
    'raffinerie-bloc': (n_raffinerie_bloc, dict(taille=1024, relief=False)),
    'acierie': (n_acierie, dict(taille=2048, relief=True)),
    'acierie-bloc': (n_acierie_bloc, dict(taille=1024, relief=False)),
    'fusion-bloc': (n_fusion_bloc, dict(taille=1024, relief=False)),
    'enrichisseur-bloc': (n_enrichisseur_bloc, dict(taille=1024, relief=False)),
    'fusion': (n_fusion, dict(taille=2048, relief=True)),
}
