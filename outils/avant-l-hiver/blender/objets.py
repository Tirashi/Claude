# Logistique (tapis), ressources (objets transportés) et unités (drone, saboteur, barge) d'« Avant l'hiver ».
import math
from mathutils import Vector
from lib import *
BH = .78   # dessus des tapis dans le jeu

# ---------------------------------------------------------------- tapis
def _chassis(L, x=0, z=0, pieds=True):
    """tronçon droit le long de x, centré en (x, z), longueur L : longerons en U, rouleaux visibles, bande à tasseaux, pieds en A"""
    for o in (-.43, .43):
        box(L, .05, .07, x, BH - .17, z + o, 'gris', .008, 'semelleU'); box(L, .17, .025, x, BH - .17, z + o * 1.03, 'gris', .006, 'ameU')
        box(L, .04, .06, x, BH + .0, z + o, 'jaune', .008, 'rebord')
    box(L, .025, .76, x, BH - .035, z, 'caout', 0, 'bande')
    t = box(.03, .008, .72, x - L / 2 + .06, BH - .012, z, 'noir', 0, 'tasseau'); reseau(t, max(1, int(L / .125)), dx=.125)
    r = cyl(.04, .86, x - L / 2 + .12, BH - .075, z - .43, 'galva', 12, 0, 'rouleau', 'z'); reseau(r, max(1, int(L / .25)), dx=.25)
    if pieds:
        for o in (-.36, .36):
            poutre((x - .14, 0, z + o), (x, BH - .17, z + o), .05, .05, 'gris', 'jambe'); poutre((x + .14, 0, z + o), (x, BH - .17, z + o), .05, .05, 'gris', 'jambe')
            box(.36, .02, .1, x, 0, z + o, 'acier', 0, 'semelle')
        for e in (-.067, .067): box(.04, .04, .76, x + e, .32, z, 'gris', 0, 'entretoise')   # une par jambe : touche les deux pieds en A
def tapis():
    _chassis(1.0)
def tapis_virage():
    """quart de cercle : entre par -x, sort par +z (centre de l'arc au coin (-.5, .5))"""
    cx, cz = -.5, .5; N = 10
    def arc(r, y, h, w, m, nom):
        pts = [(cx + r * math.sin(i / N * math.pi / 2), cz - r * math.cos(i / N * math.pi / 2)) for i in range(N + 1)]
        for (a, b) in zip(pts, pts[1:]): poutre((a[0], y, a[1]), (b[0], y, b[1]), w, h, m, nom)
    for r in (.07, .93): arc(r, BH - .17, .17, .03, 'gris', 'longeron'); arc(r, BH + .0, .04, .06, 'jaune', 'rebord')
    for i in range(N):
        a0, a1 = i / N * math.pi / 2, (i + 1) / N * math.pi / 2
        prisme([(.1, 0), (.9, 0), (.9, .03), (.1, .03)], 0, 1, 'caout', 'bandeV') if False else None
    # bande : éventail de secteurs
    bm = bmesh.new(); vs = []
    for i in range(N + 1):
        a = i / N * math.pi / 2
        for r in (.1, .9): vs.append(bm.verts.new(G(cx + r * math.sin(a), BH - .015, cz - r * math.cos(a))))
    for i in range(N): bm.faces.new((vs[i * 2], vs[i * 2 + 1], vs[i * 2 + 3], vs[i * 2 + 2]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        if f.normal.z < 0: f.normal_flip()
    o = obj_bm(bm, 'bandeV', M['caout']); s = o.modifiers.new('ep', 'SOLIDIFY'); s.thickness = .03
    for k in range(5):
        a = (k + .5) / 5 * math.pi / 2; x0, z0 = cx + .1 * math.sin(a), cz - .1 * math.cos(a); x1, z1 = cx + .9 * math.sin(a), cz - .9 * math.cos(a)
        barre((x0, BH - .085, z0), (x1, BH - .085, z1), .04, 'galva', 10, 'rouleau')
    for (r, a) in ((.12, math.pi / 4), (.88, math.pi / 4)):
        x, z = cx + r * math.sin(a), cz - r * math.cos(a); box(.05, BH - .17, .05, x, 0, z, 'gris', .005, 'pied'); box(.14, .02, .14, x, 0, z, 'acier', 0, 'semelle')
def _boitier(m, entrees, sorties):
    """aiguillage 1 × 1 : tapis qui traverse, tronçons de bande sur les côtés, tambour octogonal coloré,
       un rideau en caoutchouc par côté et des chevrons peints sur le dessus qui montrent le sens"""
    _chassis(1.0, pieds=True)
    for s_ in (-1, 1):  # bouts de bande des côtés ±z, du tambour au bord de la case
        z = s_ * .47; box(.76, .025, .08, 0, BH - .035, z, 'caout', 0, 'bandeC')
        for o in (-.43, .43): box(.06, .04, .08, o * .9, BH, z, 'jaune', .006, 'rebordC')
    y0, h = BH - .05, .36
    t = cyl(.47, h, 0, y0, 0, m, 8, .02, 'tambour'); t.rotation_euler[2] = math.radians(22.5)
    c = cyl(.45, .05, 0, y0 + h, 0, 'gris', 8, .01, 'couronneB'); c.rotation_euler[2] = math.radians(22.5)
    k = cyl(.4, .08, 0, y0 + h + .05, 0, 'grille', 8, .01, 'capot', r2=.33); k.rotation_euler[2] = math.radians(22.5)
    for (dx, dz) in ((1, 0), (-1, 0), (0, 1), (0, -1)):  # rideaux à lanières dans un cadre jaune
        a_ = .438; px, pz = dx * a_, dz * a_
        if dx: box(.02, .27, .46, px, y0 + .02, 0, 'inter', 0, 'bouche'); box(.04, .04, .52, px + dx * .01, y0 + .29, 0, 'jaune', .006, 'cadreB')
        else: box(.46, .27, .02, 0, y0 + .02, pz, 'inter', 0, 'bouche'); box(.52, .04, .04, 0, y0 + .29, pz + dz * .01, 'jaune', .006, 'cadreB')
        for i in range(6):
            u = -.2 + i * .08
            if dx: box(.012, .25, .065, px + dx * .015, y0 + .04, u, 'caout', 0, 'laniere')
            else: box(.065, .25, .012, u, y0 + .04, pz + dz * .015, 'caout', 0, 'laniere')
    Y = y0 + h + .13
    def chevron(cx, cz, ux, uz):
        px_, pz_ = -uz, ux
        tip = (cx + ux * .055, Y, cz + uz * .055)
        for s_ in (-1, 1): poutre((cx - ux * .055 + px_ * s_ * .07, Y, cz - uz * .055 + pz_ * s_ * .07), tip, .035, .012, 'peinture', 'chevron')
    for (dx, dz) in entrees: chevron(dx * .2, dz * .2, -dx, -dz)
    for (dx, dz) in sorties: chevron(dx * .2, dz * .2, dx, dz)
    cyl(.09, .1, 0, Y - .01, 0, 'acierC', 14, .01, 'moteurB'); cyl(.012, .14, 0, Y + .09, 0, 'acier', 6, 0, 'mat'); sphere(.04, 0, Y + .25, 0, 'cyan', 10, 6, 'voyant')
def fusionneur(): _boitier('vert', ((-1, 0), (0, 1), (0, -1)), ((1, 0),))
def separateur(): _boitier('orange', ((-1, 0),), ((1, 0), (0, 1), (0, -1)))
def passage():
    _chassis(1.0)
    # tapis du dessus : rampe douce le long de z
    yU = lambda z: BH + .5 * (1 - (abs(z) / .5) ** 2) ** .6 if abs(z) < .5 else BH
    zs = [-.5, -.35, -.18, 0, .18, .35, .5]
    for (a, b) in zip(zs, zs[1:]):
        for o in (-.43, .43):
            poutre((o, yU(a) + .04, a), (o, yU(b) + .04, b), .07, .1, 'jaune', 'rebordH')
        poutre((0, yU(a), a), (0, yU(b), b), .8, .03, 'caout', 'bandeH'); poutre((0, yU(a) - .06, a), (0, yU(b) - .06, b), .86, .08, 'gris', 'chassisH')
    # le tapis du dessus repose sur deux longerons cintrés, hors du tapis du dessous, posés sur quatre pieds aux coins
    for o in (-.46, .46):
        for (a, b) in zip(zs, zs[1:]):
            poutre((o, yU(a) - .09, a), (o, yU(b) - .09, b), .08, .12, 'gris', 'longeronH')
        for zz in (-.48, .48):
            box(.06, BH - .03, .04, o, 0, zz, 'gris', .005, 'piedH'); box(.12, .02, .1, o, 0, zz, 'acier', 0, 'semelleH')

# ---------------------------------------------------------------- ressources (objets sur les tapis, ~0,3 case)
def r_bois():
    for (y, z) in ((.06, -.065), (.06, .065), (.17, 0)): cyl(.06, .34, -.17, y, z, 'bois2', 10, .008, 'rondin', 'x'); cyl(.05, .005, .171, y, z, 'bois', 10, 0, 'cerne', 'x'); cyl(.05, .005, -.176, y, z, 'bois', 10, 0, 'cerne', 'x')
    for x in (-.09, .09): tore(.12, .008, x, .1, 0, 'acier', 16, 4, 'lien', 'x').scale = (1.0, 1.0, 1.0)
def _morceaux(m, n, seed, r=.08, m2=None, y0=0, ex=1):
    R = rnd(seed)
    for i in range(n):
        a = i / n * 6.28 + R.random(); d = (.05 + R.random() * .05) * ex
        roc(r * (.7 + R.random() * .5), math.cos(a) * d * 1.2, y0, math.sin(a) * d, m2 if (m2 and i % 2) else m, seed * 10 + i, 1, (1, .75, 1), 'morceau', .35)
    roc(r * 1.1, 0, y0 + .06, 0, m, seed + 99, 1, (1, .8, 1), 'morceau', .35)
# retour du 14/12 : le minerai se voyait mal sur le tapis ; il voyage dans une caissette jaune, en tas qui dépasse du bord
def _caisse(L=.36, P=.28, H=.1, e=.022):
    box(L, .02, P, 0, 0, 0, 'jaune', .006, 'fondC')
    for z in (-1, 1): box(L, H, e, 0, 0, z * (P - e) / 2, 'jaune', .006, 'bordC')
    for x in (-1, 1): box(e, H, P - 2 * e, x * (L - e) / 2, 0, 0, 'jaune', .006, 'bordC')
    for x in (-1, 1): box(.02, .03, P + .01, x * (L / 2 - .07), .03, 0, 'graphite', .004, 'nervureC')
def r_fer(): _caisse(); _morceaux('minFer', 6, 3, .07, 'rocheF', .05)
def r_cuivre(): _caisse(); _morceaux('minCuivre', 6, 5, .07, 'cuivreBrut', .05)
def r_charbon(): _caisse(); _morceaux('charbon', 7, 7, .07, None, .05)
def r_calcaire():
    _caisse()
    for (x, z, ry) in ((-.07, -.04, .2), (.07, .04, -.4)): box(.13, .09, .1, x, .03, z, 'calcaire', .02, 'bloc', ry)
    box(.11, .07, .09, 0, .11, 0, 'calcaire', .02, 'bloc', .9)
# icônes (16/12) : le minerai seul, en tas, sans sa caisse jaune (dans une caisse, les quatre minerais se ressemblaient en petit)
def _tas(m, m2, seed): _morceaux(m, 6, seed, .08, m2, 0, 1.25); _morceaux(m, 3, seed + 1, .075, None, .075, .5)
def i_fer(): _tas('minFer', None, 3)
def i_cuivre(): _tas('minCuivre', 'cuivreBrut', 5)
def i_charbon(): _tas('charbon', None, 7)
def i_calcaire():
    for (x, z, ry) in ((-.07, -.04, .2), (.07, .04, -.4)): box(.13, .09, .1, x, 0, z, 'calcaire', .02, 'bloc', ry)
    box(.11, .07, .09, 0, .085, 0, 'calcaire', .02, 'bloc', .9)
def _lingot(m):
    prisme([(-.15, 0), (.15, 0), (.12, .08), (-.12, .08)], -.07, .07, m, 'lingot', .01)
    box(.1, .005, .05, 0, .08, 0, 'acier' if m == 'acierC' else 'bois2', 0, 'poincon')
def r_lingot(): _lingot('acierC')
def r_lcuivre(): _lingot('cuivre')
def r_plaque():
    for i in range(3): box(.32, .025, .24, 0, i * .028, 0, 'galva', .004, 'plaque', i * .06)
def r_fil():
    """touret peint en bleu (flasques, moyeu), fil de cuivre enroulé en spires bien parallèles aux flasques"""
    for y in (0, .18):
        cyl(.105, .022, 0, y, 0, 'caisseB', 18, .004, 'flasque'); cyl(.03, .03, 0, y - .004, 0, 'acierC', 10, .002, 'moyeuF')
        for k in range(4): a = k * math.pi / 2 + .4; box(.012, .024, .012, math.cos(a) * .085, y, math.sin(a) * .085, 'acierC', 0, 'boulon')
    cyl(.068, .16, 0, .02, 0, 'cuivreFil', 24, 0, 'enroulement')
    for i in range(11): tore(.069, .0072, 0, .028 + i * .0144, 0, 'cuivreFil', 24, 6, 'spire')
def r_moteur():
    box(.26, .03, .18, 0, 0, 0, 'acier', .005, 'socle')
    cyl(.08, .22, -.12, .1, 0, 'vert', 16, .01, 'carcasse', 'x')
    for i in range(6): box(.2, .012, .01, 0, .1, 0, 'vertF', 0, 'ailette').rotation_euler = (i * math.pi / 6, 0, 0)
    cyl(.02, .08, .1, .1, 0, 'galva', 8, 0, 'arbre', 'x'); box(.08, .06, .07, -.02, .18, 0, 'noir', .01, 'bornier')
    for x in (-.08, .08): box(.03, .07, .17, x, .03, 0, 'vertF', .005, 'patte')
def r_beton():
    for (x, y) in ((-.08, 0), (.08, 0), (0, .11)):
        box(.15, .1, .2, x, y, 0, 'betonC', .008, 'parpaing')
        for dz in (-.05, .05): box(.07, .102, .06, x, y - .001, dz, 'betonF', 0, 'alveole')
def r_obus():
    """munitions (retour du 15/12 : « obus » renommé) : la caissette jaune des minerais, pleine de cartouches debout
       (douille laiton, pointe cuivre), rangées serrées qui dépassent du bord, une bande graphite qui les tient"""
    _caisse()
    for i in range(4):
        for j in range(2):
            x, z = -.105 + i * .07, -.05 + j * .1
            cyl(.03, .11, x, .02, z, 'laiton', 6, 0, 'douille', lisse=False); cyl(.03, .05, x, .13, z, 'cuivre', 6, 0, 'pointe', r2=.007, lisse=False)
    box(.3, .022, .22, 0, .065, 0, 'graphite', .003, 'bandeM')

# ---------------------------------------------------------------- unités
def drone():
    box(.5, .16, .36, 0, .3, 0, 'jaune', .05, 'corps', seg=2); box(.36, .08, .26, -.02, .46, 0, 'gris', .03, 'dos', seg=2)
    box(.06, .06, .18, .26, .32, 0, 'noir', .01, 'nez'); cyl(.04, .03, .29, .34, 0, 'lampe', 12, 0, 'phare', 'x')
    sphere(.025, -.05, .52, 0, 'cyan', 8, 6, 'balise')
    for i, (sx, sz) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))):
        x, z = sx * .38, sz * .36
        poutre((sx * .15, .38, sz * .12), (x, .4, z), .05, .04, 'acier', 'bras')
        tore(.16, .018, x, .4, z, 'gris', 24, 6, 'carene'); cyl(.025, .06, x, .38, z, 'acier', 8, 0, 'moteurR')
        h = vide('Helice%d' % i, x, .43, z)
        for k in range(2):
            p = box(.28, .006, .04, 0, 0, 0, 'noir', 0, 'pale'); p.parent = h; p.location = (0, 0, 0); p.rotation_euler[2] = k * math.pi / 2 + .3
    for s_ in (-1, 1):
        poutre((.12, .3, s_ * .12), (.14, .04, s_ * .18), .025, .025, 'acier', 'jambe'); poutre((-.12, .3, s_ * .12), (-.14, .04, s_ * .18), .025, .025, 'acier', 'jambe')
        box(.42, .025, .03, 0, .02, s_ * .18, 'acier', .008, 'patin')
    for s_ in (-1, 1): poutre((.1, .3, s_ * .06), (.2, .16, s_ * .07), .03, .03, 'acierC', 'pince'); box(.02, .06, .02, .2, .12, s_ * .07, 'acier', 0, 'doigt')
def saboteur():
    prisme([(-.35, .35), (.3, .35), (.42, .5), (.25, .68), (-.3, .66), (-.45, .5)], -.26, .26, 'acier', 'carapace', .02)
    prisme([(-.25, .66), (.2, .67), (.3, .72), (-.2, .72)], -.2, .2, 'rouille', 'plaque', .01)
    box(.5, .06, .4, -.02, .3, 0, 'noir', .01, 'ventre')
    box(.12, .1, .2, .4, .48, 0, 'noir', .02, 'tete'); sphere(.05, .47, .52, 0, 'feu', 10, 8, 'oeil')
    for s_ in (-.075, .075): sphere(.02, .46, .55, s_, 'feu', 6, 4, 'oeilS')
    cyl(.015, .25, -.2, .68, .1, 'acier', 6, 0, 'antenne'); sphere(.02, -.2, .93, .1, 'feu', 6, 4, 'antenneF')
    for i in range(3):
        for s_ in (-1, 1):
            x = -.25 + i * .25; p = vide('Patte%d' % (i * 2 + (s_ > 0)), x, .42, s_ * .25)
            for o in (poutre((x, .42, s_ * .25), (x + .04, .52, s_ * .45), .08, .08, 'rouille', 'cuisse'), sphere(.055, x + .04, .52, s_ * .45, 'noir', 8, 6, 'genou'),
                      poutre((x + .04, .52, s_ * .45), (x + .06, .0, s_ * .55), .06, .06, 'acier', 'tibia'), cyl(.05, .04, x + .06, 0, s_ * .55, 'noir', 8, 0, 'pied')):
                enfant(o, p)
    for s_ in (-1, 1): poutre((.35, .4, s_ * .15), (.6, .3, s_ * .2), .04, .04, 'acier', 'pinceS'); box(.08, .03, .06, .62, .28, s_ * .2, 'noir', .005, 'machoire')
    box(.2, .14, .3, -.42, .45, 0, 'acier', .02, 'charge'); box(.06, .16, .06, -.5, .46, .1, 'jaune', 0, 'bidonS')
def barge():
    prisme([(-2.0, -.1), (1.45, -.1), (1.75, .2), (1.75, .35), (-2.1, .35)], -.85, .85, 'rouille', 'coque', .03)
    box(3.9, .06, 1.72, -.18, .02, 0, 'noir', .01, 'flottaison')
    box(3.6, .06, 1.6, -.25, .35, 0, 'acier', .01, 'pont')
    for s_ in (-1, 1): box(3.6, .25, .08, -.25, .35, s_ * .82, 'rouille', .01, 'pavois')
    prisme([(0, 0), (.08, 0), (.6, .55), (.52, .58)], -.75, .75, 'acier', 'rampe', .02) if False else None
    prisme([(1.62, .38), (1.78, .38), (1.86, 1.15), (1.74, 1.15)], -.75, .75, 'gris', 'rampe', .02)
    for k in range(6): y = .48 + k * .12; box(.04, .03, 1.4, 1.62 + .12 * (y - .38) / .77 - .01, y, 0, 'jaune', 0, 'strie')  # sur la face intérieure de la rampe
    for s_ in (-.72, .72): barre((1.0, .41, s_), (1.8, 1.1, s_), .02, 'acier', 6, 'chaine')
    box(.7, .55, .9, -1.6, .41, 0, 'blanc', .03, 'cabine'); box(.72, .06, .92, -1.6, .96, 0, 'acier', .01, 'toitC')
    for z in (-.25, .1): box(.03, .2, .25, -1.24, .65, z, 'vitre', 0, 'hublot')
    cyl(.04, .5, -1.8, .96, .25, 'acier', 8, 0, 'mat'); sphere(.04, -1.8, 1.47, .25, 'feu', 8, 6, 'feuB')
    for i in range(5):
        tore(.1, .04, -1.6 + i * .7, .25, .9, 'caout', 14, 6, 'pneu', 'z'); tore(.1, .04, -1.6 + i * .7, .25, -.9, 'caout', 14, 6, 'pneu', 'z')
    for (x, z) in ((-.8, -.4), (.2, .4), (-.3, 0)): box(.5, .4, .5, x, .41, z, 'caisseB' if z else 'noir', .02, 'caisse')
    # cheminée d'échappement du moteur sur le toit de la cabine : la fumée sort par là
    cyl(.07, .4, -1.82, .99, -.25, 'noir', 12, .01, 'echappement', r2=.06); cyl(.075, .05, -1.82, 1.36, -.25, 'acier', 12, .005, 'bagueE')
    vide('Fumee', -1.82, 1.43, -.25)

MODELES = {
    'tapis': (tapis, dict(taille=512)), 'tapis-virage': (tapis_virage, dict(taille=512)), 'fusionneur': (fusionneur, dict(taille=512)),
    'separateur': (separateur, dict(taille=512)), 'passage': (passage, dict(taille=512)),
    'i-fer': (i_fer, dict(taille=256, distance=.1)), 'i-cuivre': (i_cuivre, dict(taille=256, distance=.1)), 'i-charbon': (i_charbon, dict(taille=256, distance=.1)), 'i-calcaire': (i_calcaire, dict(taille=256, distance=.1)),
    'r-bois': (r_bois, dict(taille=256, distance=.1)), 'r-fer': (r_fer, dict(taille=256, distance=.1)), 'r-cuivre': (r_cuivre, dict(taille=256, distance=.1)),
    'r-charbon': (r_charbon, dict(taille=256, distance=.1)), 'r-calcaire': (r_calcaire, dict(taille=256, distance=.1)), 'r-lingot': (r_lingot, dict(taille=256, distance=.1)),
    'r-lcuivre': (r_lcuivre, dict(taille=256, distance=.1)), 'r-plaque': (r_plaque, dict(taille=256, distance=.1)), 'r-fil': (r_fil, dict(taille=256, distance=.1)),
    'r-moteur': (r_moteur, dict(taille=256, distance=.1)), 'r-beton': (r_beton, dict(taille=256, distance=.1)), 'r-obus': (r_obus, dict(taille=256, distance=.1)),
    'drone': (drone, dict(taille=512, distance=.3)), 'saboteur': (saboteur, dict(taille=512, distance=.3)), 'barge': (barge, dict(taille=512)),
}
