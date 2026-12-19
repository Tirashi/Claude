# 19/12 : fonderie, assembleuse I et foreuse refaites d'après les images de Nano Banana 3 (premier essai du flux
# « API Nano Banana → images de référence → modèle Blender ») : coque trapue aux arêtes coupées, plaques d'angle en
# pointe bordées de couleur, piliers graphite aux joints, bandeau d'accent avec un pan hachuré, pieds d'ancrage aux
# coins, socle à rebord. Une couleur par famille (orange : chaleur, bleu : assemblage, jaune : extraction).
# Mêmes empreintes, mêmes trappes (bouche() de semifutur) et mêmes nœuds animés que les modèles d'avant.
# Images de référence : specs/avant-l-hiver/nb3/ (vue de trois quarts + planche de vues par bâtiment).
import math, bmesh
from lib import *
from semifutur import socleC, bouche, conduite, rivet, dalles, hachures, trait, grilleCh, voyant, vis_sans_fin, peinture

def octo(W, D, c, y0, y1, m, nom, bev=.02):
    """prisme vertical à pans coupés : rectangle W × D dont les quatre arêtes verticales sont chanfreinées de c"""
    a, b = W / 2, D / 2
    pts = [(-a + c, -b), (a - c, -b), (a, -b + c), (a, b - c), (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c)]
    bm = bmesh.new(); bas = [bm.verts.new(G(x, y0, z)) for x, z in pts]; haut = [bm.verts.new(G(x, y1, z)) for x, z in pts]
    bm.faces.new(bas); bm.faces.new(list(reversed(haut)))
    for i in range(8): bm.faces.new((bas[i], bas[(i + 1) % 8], haut[(i + 1) % 8], haut[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_bm(bm, nom, M[m] if isinstance(m, str) else m)
    if bev: bevel(o, bev)
    return o

def coque(W, D, H, B, acc, sauf=()):
    """la coque commune. sauf : faces ('+x', '-x', '+z', '-z') percées d'une bouche (pas de hachures au milieu).
       Renvoie (a, b, T) : demi-largeur, demi-profondeur, hauteur du toit."""
    a, b, c = W / 2, D / 2, .34
    y0 = B + .2; T = y0 + H
    octo(W + .14, D + .14, c + .06, B, y0, 'graphite', 'jupeN', .03)                        # soubassement graphite
    octo(W, D, c, y0, T, 'coque', 'coqueN', .035)                                            # coque claire
    octo(W + .04, D + .04, c + .02, T - .06, T + .06, 'graphite', 'rebordN', .02)            # rebord du toit
    octo(W - .3, D - .3, c - .1, T + .06, T + .09, 'coqueF', 'toitN', .01)                   # dalle du toit
    yb = y0 + H * .52                                                                        # bandeau d'accent
    octo(W + .05, D + .05, c + .02, yb, yb + .09, acc, 'bandeN', .01)
    # plaques d'angle en pointe : sur chaque pan coupé, une plaque graphite bordée de couleur, coiffée en haut
    for sx in (-1, 1):
        for sz in (-1, 1):
            cx, cz = sx * (a - c / 2), sz * (b - c / 2); ry = -sx * sz * math.pi / 4
            L = c * 1.414
            box(L * .62, H - .16, .05, cx + sx * .02, y0 + .06, cz + sz * .02, 'graphite', .01, 'plaqueAngle', ry)
            for k in (-1, 1):                                                                # liserés d'accent
                ox, oz = math.cos(ry) * k * L * .36, -math.sin(ry) * k * L * .36
                box(.07, H - .1, .07, cx + ox + sx * .025, y0 + .03, cz + oz + sz * .025, acc, .01, 'lisereAngle', ry)
            box(L * .85, .12, .09, cx + sx * .03, T - .2, cz + sz * .03, acc, .02, 'capeAngle', ry)
            box(L * .85, .1, .09, cx + sx * .03, y0 + .02, cz + sz * .03, acc, .02, 'piedAngle', ry)
            # pied d'ancrage : gousset et platine au pied du pan coupé
            gx, gz = sx * (a - c / 2 + .14), sz * (b - c / 2 + .14)
            box(.34, .05, .34, gx, B, gz, 'graphite', .01, 'platineN', ry)
            box(.08, .3, .26, gx, B + .05, gz, 'graphite', .01, 'goussetN', ry)
    # piliers graphite aux joints des panneaux, sur les quatre faces
    for sz in (-1, 1):
        for x in (-a + c + .32, a - c - .32): box(.12, H - .02, .06, x, y0, sz * (b + .02), 'graphite', .015, 'pilierN')
    for sx in (-1, 1):
        for z in (-b + c + .32, b - c - .32): box(.06, H - .02, .12, sx * (a + .02), y0, z, 'graphite', .015, 'pilierN')
    # pans hachurés dans le bandeau, au milieu des faces sans bouche ; petites plaques d'accent sous le rebord
    for f, (ux, uz, L) in {'+z': (0, 1, W), '-z': (0, -1, W), '+x': (1, 0, D), '-x': (-1, 0, D)}.items():
        e = (b if uz else a) + .045; X, Z = ux * e, uz * e; Lm = L - 2 * c - .9
        if f not in sauf:
            box(Lm if uz else .02, .07, .02 if uz else Lm, X, yb + .01, Z, 'noir', 0, 'hachFond')
            n = int(Lm / .16)
            for k in range(n):
                t = -Lm / 2 + (k + .5) * Lm / n
                box(.06 if uz else .022, .07, .022 if uz else .06, X + (t if uz else 0), yb + .01, Z + (0 if uz else t), 'jaune', 0, 'hachJaune', math.pi / 5 * (1 if uz else -1))
        for t in (-.42, .42):
            d = t * (L - 2 * c)
            box(.36 if uz else .02, .05, .02 if uz else .36, X + (d if uz else 0), T - .36, Z + (0 if uz else d), acc, 0, 'plaqueAcc')
    # relief cuit : rivets le long des joints, panneaux
    for y in (y0 + .14, yb + .2, T - .14):
        for sz in (-1, 1):
            for k in range(int((W - 2 * c) / .2)): rivet(-a + c + .1 + k * .2, y, sz * b, 'z', .035)
        for sx in (-1, 1):
            for k in range(int((D - 2 * c) / .2)): rivet(sx * a, y, -b + c + .1 + k * .2, 'x', .035)
    return a, b, T

def lanieres(x, z, face, mur):
    """rideau à lanières au fond d'une bouche d'entrée (comme sur l'image)"""
    ux, uz = {'+x': (1, 0), '-x': (-1, 0), '+z': (0, 1), '-z': (0, -1)}[face]
    d = mur - .06; X, Z = x - ux * d, z - uz * d
    for i in range(9):
        v = -.4 + i * .1
        box(.015 if ux else .09, .5, .09 if ux else .015, X - uz * 0 + (0 if ux else v), BH + .02, Z + (v if ux else 0), 'caout', 0, 'laniereN')

def rouleaux(x, z, face, mur):
    """rouleaux de sortie au seuil d'une bouche de sortie"""
    ux, uz = {'+x': (1, 0), '-x': (-1, 0), '+z': (0, 1), '-z': (0, -1)}[face]
    for k in range(4):
        d = mur - .1 - k * .12; X, Z = x - ux * d, z - uz * d
        cyl(.04, .78, X, BH + .02, Z, 'acierC', 12, .004, 'rouleauN', 'z' if ux else 'x')

def manometre(x, y, z, face):
    ax = 'x' if face in ('+x', '-x') else 'z'; s = 1 if face[0] == '+' else -1
    if ax == 'x': cyl(.09, .04, x + s * .02, y, z, 'graphite', 16, .005, 'manoN', 'x'); cyl(.07, .01, x + s * .045, y, z, 'blanc', 16, 0, 'cadranN', 'x')
    else: cyl(.09, .04, x, y, z + s * .02, 'graphite', 16, .005, 'manoN', 'z'); cyl(.07, .01, x, y, z + s * .045, 'blanc', 16, 0, 'cadranN', 'z')

def poignees(x, y, z, face, ecart=.5):
    """porte de service : deux poignées en U"""
    ux, uz = {'+x': (1, 0), '-x': (-1, 0), '+z': (0, 1), '-z': (0, -1)}[face]
    for dy in (-ecart / 2, ecart / 2):
        X, Z = x + ux * .06, z + uz * .06
        if ux: barre((X, y + dy, z - .1), (X, y + dy, z + .1), .018, 'graphite'); [barre((x, y + dy, z + s), (X, y + dy, z + s), .018, 'graphite') for s in (-.1, .1)]
        else: barre((x - .1, y + dy, Z), (x + .1, y + dy, Z), .018, 'graphite'); [barre((x + s, y + dy, z), (x + s, y + dy, Z), .018, 'graphite') for s in (-.1, .1)]

def porte(x, z, face, y0, h, l=.62):
    ux, uz = {'+x': (1, 0), '-x': (-1, 0), '+z': (0, 1), '-z': (0, -1)}[face]
    box(.04 if ux else l, h, l if ux else .04, x + ux * .02, y0, z + uz * .02, 'coqueF', .015, 'porteN')
    box(.02 if ux else l + .08, .06, l + .08 if ux else .02, x + ux * .04, y0 + h, z + uz * .04, 'graphite', 0, 'linteauPorte')
    poignees(x + ux * .04 + (0 if ux else l * .32), y0 + h * .5, z + uz * .04 + (l * .32 if ux else 0), face, .3)

def echelleN(x, z, y0, y1, face):
    ux, uz = {'+x': (1, 0), '-x': (-1, 0), '+z': (0, 1), '-z': (0, -1)}[face]
    X, Z = x + ux * .1, z + uz * .1
    for s in (-.13, .13):
        a = (X + (0 if ux else s), Z + (s if ux else 0)); poutre((a[0], y0, a[1]), (a[0], y1 + .28, a[1]), .035, .035, 'graphite', 'montantEch')
    n = int((y1 - y0) / .16)
    for k in range(n + 1):
        y = y0 + .1 + k * .16
        barre((X - (0 if ux else .13), y, Z - (.13 if ux else 0)), (X + (0 if ux else .13), y, Z + (.13 if ux else 0)), .014, 'acierC', 6, 'barreauEch')
    for s in (-.13, .13):                                                                    # crosse au-dessus du toit
        a = (X + (0 if ux else s), Z + (s if ux else 0))
        courbe([(a[0], y1 + .25, a[1]), (a[0] - ux * .12, y1 + .38, a[1] - uz * .12), (a[0] - ux * .3, y1 + .07, a[1] - uz * .3)], .02, 'graphite', 'crosseEch')

def grille_toit(x, y, z, w, d, n=5, axe='x'):
    box(w, .06, d, x, y, z, 'graphite', .012, 'cadreGrille')
    for k in range(n):
        t = (k - (n - 1) / 2) * ((d if axe == 'x' else w) - .08) / n
        box(w - .08 if axe == 'x' else .035, .03, .035 if axe == 'x' else d - .08, x + (0 if axe == 'x' else t), y + .05, z + (t if axe == 'x' else 0), 'grille', 0, 'lameGrille')

def poignee_toit(x, y, z, axe='x'):
    """anse tubulaire sur le toit (les « agrafes » de l'image)"""
    if axe == 'x': courbe([(x - .12, y, z), (x - .12, y + .16, z), (x + .12, y + .16, z), (x + .12, y, z)], .022, 'graphite', 'anseN', n=4)
    else: courbe([(x, y, z - .12), (x, y + .16, z - .12), (x, y + .16, z + .12), (x, y, z + .12)], .022, 'graphite', 'anseN', n=4)

# ================================================================= fonderie I (5 × 5)
def n_fonderie():
    B = socleC(4.86, 4.86); W = 2.9; H = 1.45
    a, b, T = coque(W, W, H, B, 'orange', sauf=('+x', '-x'))
    # cheminée trapue sur le toit, vers l'avant gauche : embase carrée, fût, bague, gueule rougeoyante
    cx, cz = -.42, .3
    box(.86, .12, .86, cx, T + .06, cz, 'graphite', .03, 'embaseCh')
    for sx in (-1, 1):
        for sz in (-1, 1): box(.12, .2, .12, cx + sx * .36, T + .1, cz + sz * .36, 'orange', .02, 'griffeCh')
    cyl(.36, .8, cx, T + .18, cz, 'graphite', 28, .02, 'futCh')
    cyl(.39, .09, cx, T + .55, cz, 'orange', 28, .015, 'bagueCh')
    cyl(.41, .18, cx, T + .96, cz, 'graphite', 28, .02, 'levreCh')
    cyl(.31, .02, cx, T + 1.12, cz, 'braise', 24, 0, 'gueuleCh'); grilleCh(cx, T + 1.13, cz, .33, 20)
    vide('Fumee', cx, T + 1.25, cz)
    # toit : deux grilles d'aération, boîte de raccordement et câble, anses
    grille_toit(.45, T + .09, -.45, .55, .42, 5)
    grille_toit(.55, T + .09, .45, .42, .32, 4)
    box(.3, .14, .2, -.55, T + .09, -.6, 'graphite', .02, 'boiteRacc')
    courbe([(-.4, T + .16, -.6), (-.1, T + .2, -.5), (.2, T + .14, -.45)], .02, 'cuivre', 'cableN')
    poignee_toit(.6, T + .09, -.95); poignee_toit(.95, T + .09, -.6, 'z')
    voyant(a - .3, T + .12, b - .3)
    # devant (+z) : porte de service, échelle à droite, manomètre, conduites
    porte(-.25, b, '+z', B + .28, 1.0)
    echelleN(.75, b, B + .2, T, '+z')
    manometre(.3, B + .95, b + .02, '+z')
    for x in (-.85, .35):
        conduite([(x, B + .75, b + .02), (x, B + .75, b + .14), (x, B + .24, b + .14)], .045)
    # derrière (-z) : boîtiers électriques, conduites qui montent au toit, ouïe
    for x, y in ((-.5, B + .75), (.35, B + 1.05)): box(.34, .3, .1, x, y, -b - .05, 'coqueF', .02, 'boitierN')
    courbe([(-.5, B + .75, -b - .1), (-.2, B + .6, -b - .12), (.1, B + 1.0, -b - .12), (.35, B + 1.05, -b - .1)], .02, 'cuivre', 'cableN')
    for x in (.75, .9):
        conduite([(x, B + .25, -b - .02), (x, B + .25, -b - .14), (x, T + .25, -b - .14), (x, T + .25, -b + .25), (x, T + .09, -b + .25)], .04)
    box(.34, .2, .03, -.8, B + 1.2, -b - .02, 'graphite', .005, 'cadreOuie')
    for k in range(3): box(.28, .03, .02, -.8, B + 1.24 + k * .055, -b - .035, 'grille', 0, 'ouieN')
    # côtés : manomètre et conduite de part et d'autre des bouches
    manometre(a + .02, B + 1.0, .62, '+x'); conduite([(a + .02, B + .9, -.62), (a + .14, B + .9, -.62), (a + .14, B + .24, -.62)], .04)
    conduite([(-a - .02, B + .9, .62), (-a - .14, B + .9, .62), (-a - .14, B + .24, .62)], .04)
    # marquages au sol
    yp = B + .006; e = a + .38
    for sx in (-1, 1):
        for sz in (-1, 1): hachures((sx * (a + .1), sz * .66), (sx * 2.3, sz * .66), .14, yp)
    trait((-e, -e), (e, -e), .05, yp); trait((-e, e), (e, e), .05, yp)
    for sx in (-1, 1): trait((sx * e, -e), (sx * e, -.8), .05, yp); trait((sx * e, .8), (sx * e, e), .05, yp)
    dalles(4.48, 4.48, B)
    mur = 2.5 - a
    bouche(-2.5, 0, '-x', True, mur); lanieres(-2.5, 0, '-x', mur)
    bouche(2.5, 0, '+x', False, mur)

# ================================================================= assembleuse I (6 × 5)
def n_assembleuse1():
    B = socleC(5.86, 4.86); W, D, H = 3.7, 2.9, 1.4
    a, b, T = coque(W, D, H, B, 'bleuV', sauf=('+x', '-x'))
    # verrière : cadre en tronc de pyramide, montants graphite, vitres ; dedans, bras jaunes et pièce qui brille
    Y = T + .09; L0, P0, L1, P1, hv = 1.5, 1.1, 1.1, .7, .42
    box(L0 + .16, .1, P0 + .16, 0, Y, 0, 'graphite', .02, 'cadreVerriere')
    box(L0 - .1, .02, P0 - .1, 0, Y + .02, 0, 'graphite', 0, 'fondVerriere')
    for sx in (-1, 1):
        for sz in (-1, 1): poutre((sx * L0 / 2, Y + .1, sz * P0 / 2), (sx * L1 / 2, Y + .1 + hv, sz * P1 / 2), .05, .05, 'graphite', 'aretierV')
    box(L1 + .06, .05, P1 + .06, 0, Y + .08 + hv, 0, 'graphite', .01, 'faiteV')
    box(L1 - .04, .02, P1 - .04, 0, Y + .1 + hv, 0, 'vitre', 0, 'vitreHaut')
    for sz in (-1, 1): prisme([(-L0 / 2 + .03, Y + .1), (L0 / 2 - .03, Y + .1), (L1 / 2 - .02, Y + .08 + hv), (-L1 / 2 + .02, Y + .08 + hv)],
                              sz * (P0 / 2 - .02 - (P0 - P1) / 2 * 0), sz * (P0 / 2 - .03), 'vitre', 'vitreV')
    for x in (-.22, .22): poutre((x, Y + .1, P0 / 2), (x * L1 / L0, Y + .1 + hv, P1 / 2), .03, .03, 'graphite', 'meneauV'); poutre((x, Y + .1, -P0 / 2), (x * L1 / L0, Y + .1 + hv, -P1 / 2), .03, .03, 'graphite', 'meneauV')
    # dedans : quatre bras jaunes vers la pièce, et une tête de presse qui descend (vide « Coulisse »)
    for sx in (-1, 1):
        for sz in (-1, 1):
            x0, z0 = sx * .5, sz * .32
            cyl(.07, .06, x0, Y + .04, z0, 'graphite', 12, .005, 'baseBras')
            poutre((x0, Y + .08, z0), (x0 * .7, Y + .3, z0 * .8), .06, .06, 'jaune', 'brasA')
            poutre((x0 * .7, Y + .3, z0 * .8), (sx * .14, Y + .18, sz * .08), .05, .05, 'jaune', 'brasB')
            sphere(.04, x0 * .7, Y + .3, z0 * .8, 'graphite', 10, 6, 'coudeBras')
    box(.26, .06, .18, 0, Y + .04, 0, 'graphite', .01, 'etabli')
    box(.14, .05, .1, 0, Y + .1, 0, 'chaud', 0, 'pieceN'); sphere(.05, 0, Y + .17, 0, 'lampe', 10, 6, 'etincelle')
    c = vide('Coulisse', 0, Y + .4, 0)
    for o in (cyl(.05, .1, 0, Y + .4, 0, 'acierC', 12, .005, 'tigeP'), box(.18, .05, .14, 0, Y + .36, 0, 'graphite', .01, 'teteP')): enfant(o, c)
    # toit : double ventilateur, ouïe, câble, anses
    box(.62, .16, .34, -1.2, Y, -.95, 'graphite', .02, 'blocVentil')
    for k in range(2):
        x = -1.35 + k * .3
        cyl(.12, .01, x, Y + .16, -.95, 'noir', 16, 0, 'fondVentil')
        for j in range(4): box(.2, .01, .04, x, Y + .17, -.95, 'acierC', 0, 'paleVentil', j * math.pi / 4 + .3)
    courbe([(-.9, Y + .1, -.95), (-.6, Y + .18, -.75), (-.4, Y + .1, -.6)], .02, 'cuivre', 'cableN')
    grille_toit(-1.25, Y, .25, .42, .32, 4)
    poignee_toit(1.05, Y, -1.05); poignee_toit(1.3, Y, -.85, 'z')
    conduite([(1.4, Y, .3), (1.4, Y + .14, .3), (1.4, Y + .14, b + .05), (1.4, B + 1.1, b + .05)], .04)
    voyant(a - .3, Y + .06, b - .3)
    # devant (+z) : deux écrans bleus, manomètre, porte de service, conduites
    for x in (-1.1, .65):
        box(.3, .24, .05, x, B + 1.15, b + .02, 'graphite', .015, 'cadreEcran'); box(.24, .16, .02, x, B + 1.19, b + .05, 'lumBleu', 0, 'ecranN')
        for k, m in enumerate(('feu', 'ecran')): box(.04, .04, .02, x - .06 + k * .12, B + 1.08, b + .05, m, 0, 'boutonN')
    porte(-.2, b, '+z', B + .28, .95, .7)
    manometre(.6, B + .75, b + .02, '+z')
    for x in (-1.45, 1.15): conduite([(x, B + .8, b + .02), (x, B + .8, b + .14), (x, B + .24, b + .14)], .045)
    # derrière (-z) : échelle, panneau d'accès, conduites
    echelleN(-.95, -b, B + .2, T, '-z')
    box(.8, .6, .03, .35, B + .45, -b - .02, 'coqueF', .015, 'panneauAcces')
    for x in (1.2, 1.35): conduite([(x, B + .24, -b - .02), (x, B + .24, -b - .14), (x, B + 1.2, -b - .14), (x, B + 1.2, -b - .02)], .035)
    box(.3, .2, .03, .35, B + 1.25, -b - .02, 'graphite', .005, 'cadreOuie')
    for k in range(3): box(.24, .03, .02, .35, B + 1.29 + k * .05, -b - .035, 'grille', 0, 'ouieN')
    # côtés
    manometre(a + .02, B + 1.0, .7, '+x'); manometre(-a - .02, B + 1.0, -.7, '-x')
    conduite([(-a - .02, B + .9, .7), (-a - .14, B + .9, .7), (-a - .14, B + .24, .7)], .04)
    # marquages au sol
    yp = B + .006; ex, ez = a + .4, b + .38
    for sx in (-1, 1):
        for sz in (-1, 1): hachures((sx * (a + .1), sz * .66), (sx * 2.8, sz * .66), .14, yp)
    trait((-ex, -ez), (ex, -ez), .05, yp); trait((-ex, ez), (ex, ez), .05, yp)
    for sx in (-1, 1): trait((sx * ex, -ez), (sx * ex, -.8), .05, yp); trait((sx * ex, .8), (sx * ex, ez), .05, yp)
    dalles(5.48, 4.48, B)
    mur = 3 - a
    bouche(-3, 0, '-x', True, mur); lanieres(-3, 0, '-x', mur)
    bouche(3, 0, '+x', False, mur)

# ================================================================= foreuse (4 × 4)
def jambe(sx, sz, a, b, y0, B):
    """jambe articulée : rotule sous le caisson, cuisse, genou, tibia, pied à platine au coin de l'empreinte"""
    hx, hz = sx * (a - .25), sz * (b - .25)                 # attache sous le caisson
    kx, kz = sx * (a + .32), sz * (b + .32)                 # genou
    fx, fz = sx * 1.55, sz * 1.55                           # pied
    yk = y0 + .05; yf = B
    box(.3, .12, .3, hx, y0 - .12, hz, 'graphite', .02, 'rotuleJ', -sx * sz * math.pi / 4)
    for o in (-.07, .07):
        ox, oz = -sz * o * .7, sx * o * .7
        poutre((hx + ox, y0 - .06, hz + oz), (kx + ox, yk, kz + oz), .07, .12, 'graphite', 'cuisseJ', .01)
    cyl(.09, .26, kx - sz * .13 * .7, yk, kz + sx * .13 * .7, 'acierC', 14, .01, 'genouJ', 'x' if False else 'y')
    sphere(.1, kx, yk, kz, 'graphite', 12, 8, 'genouS')
    poutre((kx, yk, kz), (fx, yf + .2, fz), .12, .14, 'coqueF', 'tibiaJ', .02)
    poutre((kx * .98, yk - .02, kz * .98), (fx, yf + .25, fz), .05, .05, 'jaune', 'verinJ')
    box(.44, .06, .44, fx, yf, fz, 'graphite', .015, 'piedJ', -sx * sz * math.pi / 4)
    box(.22, .16, .22, fx, yf + .05, fz, 'graphite', .015, 'chevilleJ', -sx * sz * math.pi / 4)
    for k in (-1, 1):
        rivet(fx + k * .14, yf + .07, fz, 'y', .03); rivet(fx, yf + .07, fz + k * .14, 'y', .03)

def n_foreuse():
    B = socleC(3.86, 3.86); W = 2.2; H = .9; Y0 = B + 1.2
    # caisson suspendu : même coque que les usines, posée en l'air sur ses jambes
    a, b, T = coque(W, W, H, Y0 - .2, 'jaune', sauf=('+x',))
    box(W - .5, .1, W - .5, 0, Y0 - .3, 0, 'graphite', .02, 'dessousN')
    for sx in (-1, 1):
        for sz in (-1, 1): jambe(sx, sz, a, b, Y0 - .2, B)
    # poignées sous le caisson (devant et derrière)
    for sz in (-1, 1):
        barre((-.25, Y0 - .32, sz * (b - .1)), (.25, Y0 - .32, sz * (b - .1)), .025, 'graphite')
        for x in (-.25, .25): box(.06, .16, .06, x, Y0 - .34, sz * (b - .1), 'graphite', .01, 'patteBarre')   # pattes jusque sous la coque
    # vis sans fin sous le caisson (vide « Vis » : elle tourne), cratère et gravats
    xv, zv = 0, 0
    cyl(.32, .16, xv, Y0 - .46, zv, 'graphite', 20, .02, 'reducteurV')
    cyl(.22, .1, xv, Y0 - .56, zv, 'jaune', 20, .01, 'bagueV')
    cyl(.13, .14, xv, Y0 - .7, zv, 'graphite', 16, .01, 'fourreauV')       # palier sous la bague : l'arbre y entre
    v = vide('Vis', xv, B, zv)
    for o in (cyl(.07, Y0 - B - .38, xv, B - .12, zv, 'acierC', 12, .005, 'arbreV'), vis_sans_fin(xv, zv, B - .1, Y0 - .6, .06, .3, 3.0, 'acierC')):
        enfant(o, v)
    peinture([(xv + .62 * math.cos(k * math.pi / 8), zv + .55 * math.sin(k * math.pi / 8)) for k in range(16)], B + .006, 'terre', 'peintTerre')
    for k, (dx, dz, r) in enumerate(((.5, .15, .08), (-.48, .22, .07), (.3, -.42, .06), (-.38, -.35, .07), (.42, .42, .05), (-.1, .55, .06))):
        roc(r, xv + dx, B, zv + dz, 'rocheF' if k % 2 else 'minFer', seed=k + 2, sub=1, nom='gravatV')
    # toit : moteur couché sur son réducteur, échappement, grille, anses
    Y = T + .09
    box(.9, .1, .5, -.35, Y, -.25, 'graphite', .02, 'socleMoteur')
    cyl(.22, .6, -.85, Y + .3, -.25, 'acierC', 24, .02, 'moteurN', 'x')
    for k in range(6): cyl(.235, .025, -.79 + k * .08, Y + .3, -.25, 'graphite', 24, .003, 'ailetteM', 'x')
    cyl(.17, .04, -.88, Y + .3, -.25, 'graphite', 20, .005, 'flasqueM', 'x')
    for x in (-.75, -.4): box(.08, .2, .46, x, Y + .08, -.25, 'graphite', .01, 'berceauM')   # berceaux sous le moteur
    box(.38, .42, .4, -.06, Y + .08, -.25, 'graphite', .04, 'reducteurM')
    box(.14, .1, .12, -.55, Y + .52, -.25, 'graphite', .01, 'boiteBornesM')                  # boîte à bornes sur le moteur
    box(.2, .16, .16, -.3, Y, .35, 'graphite', .015, 'jonctionN'); cyl(.04, .04, -.3, Y + .16, .35, 'cuivre', 10, .003, 'presseEtoupe')
    courbe([(-.55, Y + .56, -.2), (-.5, Y + .66, .0), (-.35, Y + .45, .25), (-.3, Y + .18, .35)], .025, 'cuivre', 'cableN')
    cyl(.08, .45, .55, Y, -.65, 'graphite', 14, .01, 'echappement'); cyl(.09, .06, .55, Y + .45, -.65, 'cuivre', 14, .005, 'boutEch')
    vide('Fumee', .55, Y + .55, -.65)
    grille_toit(.45, Y, .5, .48, .34, 4)
    poignee_toit(.75, Y, -.95, 'x'); poignee_toit(.95, Y, -.75, 'z')
    voyant(-a + .3, Y + .06, b - .3)
    # côtés : échelle sur la face droite (à côté de la bouche), conduites sur la face arrière, plaque avant
    echelleN(a, -.65, Y0 - .1, T, '+x')
    for x in (-.4, .4): conduite([(x, Y0 + .7, -b - .02), (x, Y0 + .7, -b - .12), (x, Y0 + .1, -b - .12), (x * 2, Y0 + .1, -b - .12)], .035)
    box(.7, .32, .03, 0, Y0 + .1, b + .02, 'coqueF', .015, 'plaqueAv')
    manometre(-a - .02, Y0 + .6, .5, '-x')
    # sortie : la bouche est au niveau des tapis (BH) : une goulotte descend du caisson jusqu'à elle
    mur = 2 - a
    bouche(2, .5, '+x', False, mur, fond=False)
    box(.5, Y0 - BH - .1, .7, a - .15, BH + .1, .5, 'graphite', .03, 'goulotte')
    box(.04, .5, .62, a + .12, BH + .02, .5, 'noir', 0, 'fondGoulotte')
    yp = B + .006; e = 1.75
    hachures((-e, -e), (e, -e), .14, yp); hachures((-e, e), (e, e), .14, yp); hachures((-e, -e + .1), (-e, e - .1), .14, yp)
    hachures((e, -e + .1), (e, -.05), .14, yp); hachures((e, 1.05), (e, e - .1), .14, yp)

MODELES = {
    'fonderie': (n_fonderie, dict(taille=2048, relief=True)),
    'assembleuse1': (n_assembleuse1, dict(taille=2048, relief=True)),
    'foreuse': (n_foreuse, dict(taille=2048, relief=True)),
}
