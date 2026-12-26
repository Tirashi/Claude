# Bâtiments d'Usine 2D rendus façon Factorio (maquette 8), même atelier que le haut fourneau (hf7.py).
# blender -b --python batiments7.py -- <nom> <dossier de sortie> [images] [échantillons]
# nom : concasseur, centrale, entrepot, chevalement, garage, camion.
# Repère : x vers l'est, y vers le nord, z en haut ; 1 case = 1 unité ; emprise centrée sur l'origine.
import bpy, math, sys, os
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rendu as R
import atelier7 as A

argv = sys.argv[sys.argv.index('--') + 1:]
NOM, OUT = argv[0], argv[1]
NIMG = int(argv[2]) if len(argv) > 2 and argv[2] else None
ECH = int(argv[3]) if len(argv) > 3 else 40
M = A.debut()
B, C, V = R.boite, R.cylindre, Vector

def toit_plat(c, dim, z, mat):
    B('toit', (c[0], c[1], z), (dim[0] + .06, dim[1] + .06, .06), mat)
    for sx in (-1, 1): B('acrotere', (c[0] + sx * (dim[0] / 2 + .03), c[1], z + .06), (.05, dim[1] + .1, .08), M['fer'])
    for sy in (-1, 1): B('acrotere', (c[0], c[1] + sy * (dim[1] / 2 + .03), z + .06), (dim[0] + .1, .05, .08), M['fer'])

def fenetres(x0, x1, y, z, n, mat, h=.18, w=.3):
    for i in range(n): B('fenetre', (x0 + (x1 - x0) * (i + .5) / n, y, z), (w, .02, h), mat)

# ------------------------------------------------------------------ concasseur 4 × 3
def concasseur():
    A.dalle(4, 3, M)
    B('maison', (-.45, .3, .85), (1.7, 1.6, 1.5), M['bardage'])
    R.toit2('maison-toit', (-.45, .3, 1.6), (1.8, 1.7), .3, M['tole'])
    fenetres(-1.1, .2, -.51, 1.15, 3, M['fen'])
    B('porte', (-.95, -.51, .45), (.4, .02, .6), M['porte'])
    # trémie d'alimentation sur le toit (pyramide renversée pleine de minerai)
    R.cone('tremie', (-.45, .45, 2.05), .38, .15, .42, M['rouille'], v=4).rotation_euler = (0, 0, math.pi / 4)
    B('tas-tremie', (-.45, .45, 2.26), (.5, .5, .03), M['minerai'])
    A.convoyeur('entree', V((-1.9, -1.2, .25)), V((-.75, .45, 2.2)), .3, M)
    # broyeur à mâchoires et volant au sud-est
    B('broyeur', (.85, -.25, .45), (.8, .7, .7), M['acier'])
    B('broyeur-haut', (.85, -.25, .85), (.55, .5, .1), M['jaune'])
    A.volant((.85, -.68, .55), .3, M, rayons=6)
    A.volant((.85, .18, .55), .3, M, rayons=6)
    B('moteur', (1.55, -.25, .3), (.35, .3, .3), M['vert'] if False else M['porte'])
    R.tube('courroie', [(1.4, -.68, .35), (.85, -.72, .85), (.6, -.72, .3), (1.4, -.68, .35)], .02, M['caoutchouc'])
    # sortie : convoyeur vers un tas de minerai concassé
    A.convoyeur('sortie', V((.95, .5, .5)), V((1.55, 1.05, 1.0)), .25, M)
    R.cone('tas', (1.45, .95, .2), .04, .55, .32, M['minerai'], v=24)
    B('cabine', (1.55, -1.05, .35), (.5, .4, .5), M['tole-claire'])
    B('cabine-fen', (1.55, -1.26, .42), (.3, .02, .16), M['fen'])
    return dict(emprise=(4, 3), hmax=2.4, nimg=12, points={'fumees': [(-.45, .45, 2.3, 'poussiere'), (1.45, .95, .55, 'poussiere')]})

# ------------------------------------------------------------------ centrale 5 × 4
def centrale():
    A.dalle(5, 4, M)
    B('chaudieres', (-.85, .45, 1.0), (2.5, 2.2, 1.8), M['brique'])
    A.MATA.append(lambda ph: None)
    toit_plat((-.85, .45), (2.5, 2.2), 1.93, M['fer'])
    for x in (-1.6, -.85, -.1): B('lanterneau', (x, .45, 2.05), (.45, 1.6, .12), M['tole-claire'])
    fenetres(-2.0, .3, -.66, 1.3, 4, M['fen'], h=.35, w=.32)
    fenetres(-2.0, .3, -.66, .55, 4, M['fen'], h=.25, w=.32)
    C('cheminee', (-1.9, 1.55, 1.75), .24, 3.4, M['brique'], v=16)
    for z in (2.9, 3.25): R.tore('bague', (-1.9, 1.55, z), .25, .03, M['fer'])
    R.tore('bague-rouge', (-1.9, 1.55, 3.4), .25, .05, M['tole'])
    B('salle', (1.35, .55, .6), (1.8, 2.0, 1.1), M['bardage'])
    R.toit2('salle-toit', (1.35, .55, 1.15), (1.9, 2.1), .3, M['tole'])
    A.helice((1.0, .55, 1.42), .16, M); A.helice((1.7, .55, 1.42), .16, M)
    C('event', (.75, 1.15, 1.5), .06, .7, M['fer'], v=10)
    A.convoyeur('charbon', V((-2.35, -1.75, .25)), V((-1.6, -.7, 1.7)), .3, M)
    for x in (.9, 1.75):                                          # transformateurs
        B('transfo', (x, -1.25, .4), (.55, .4, .55), M['vert'] if False else M['tole-verte'])
        for k in range(5): B('ailette', (x - .2 + k * .1, -1.47, .38), (.03, .06, .45), M['fer'])
        for dx in (-.15, 0, .15): C('isolateur', (x + dx, -1.2, .8), .035, .18, M['brique'], v=8)
    B('cloture', (1.33, -1.85, .2), (1.6, .02, .3), M['fer'])
    B('voyant', (2.2, -1.25, .55), (.06, .06, .06), M['balise']); A.clignote(M['balise'], 14, 3)
    return dict(emprise=(5, 4), hmax=3.5, nimg=12,
                points={'fumees': [(-1.9, 1.55, 3.5, 'noire'), (.75, 1.15, 1.88, 'vapeur')], 'arcs': [(1.33, -1.2, .95)]})

# ------------------------------------------------------------------ entrepôt 6 × 3
def entrepot():
    A.dalle(6, 3, M, bornes=False)
    B('quai', (0, -1.15, .18), (5.8, .55, .36), M['beton'])
    B('hall', (0, .35, .7), (5.6, 2.1, 1.3), M['tole-verte'])
    R.toit2('hall-toit', (0, .35, 1.35), (5.75, 2.25), .38, M['tole-claire'])
    for x in (-1.8, 0, 1.8): A.helice((x, .7, 1.62), .17, M, tours=1)
    for x in (-2.4, -.9, .9, 2.4): B('verriere', (x, .05, 1.52), (.5, .4, .02), M['vitre'])
    portes = []
    for x in (-1.85, 0, 1.85):
        B('cadre', (x, -.76, .62), (1.0, .04, .95), M['danger'])
        B('rideau', (x, -.78, .6), (.86, .02, .86), M['porte'])
        B('lampe', (x, -.8, 1.15), (.12, .06, .05), M['fen'])
        portes.append([(x - .43, -.78, 1.03), (x + .43, -.78, .17)])
    for x, y in ((-2.7, -1.15), (-1.0, -1.2), (.9, -1.1), (2.7, -1.2)):          # palettes et caisses sur le quai
        B('palette', (x, y, .4), (.36, .3, .06), M['acier']); B('caisse', (x, y, .53), (.3, .26, .22), M['porte'])
    return dict(emprise=(6, 3), hmax=1.8, nimg=8, points={'portes': portes, 'lampes': [(x, -.8, 1.15) for x in (-1.85, 0, 1.85)]})

# ------------------------------------------------------------------ puits de mine (chevalement) 5 × 4
def chevalement():
    A.dalle(5, 4, M)
    B('machine', (-1.55, .4, .65), (1.5, 2.2, 1.2), M['brique'])
    R.toit2('machine-toit', (-1.55, .4, 1.25), (1.6, 2.3), .32, M['tole'])
    fenetres(-2.1, -1.0, -.71, .75, 3, M['fen'])
    # tour : quatre montants qui se resserrent, croisillons, deux molettes en haut
    X, Y, H = .6, .4, 2.5
    for sx in (-1, 1):
        for sy in (-1, 1):
            R.tube('montant', [(X + sx * .5, Y + sy * .45, .1), (X + sx * .28, Y + sy * .3, H)], .045, M['rouille'])
    for z0, z1 in ((.2, 1.0), (1.0, 1.75), (1.75, H)):
        f = lambda z: (.5 - (.5 - .28) * z / H, .45 - .15 * z / H)
        for sy in (-1, 1):
            (a, b), (c, d) = f(z0), f(z1)
            R.tube('croix', [(X - a, Y + sy * b, z0), (X + c, Y + sy * d, z1)], .02, M['fer'])
            R.tube('croix', [(X + a, Y + sy * b, z0), (X - c, Y + sy * d, z1)], .02, M['fer'])
    for sy in (-1, 1): R.tube('contrefiche', [(X - .25, Y + sy * .3, H), (-.7, Y + sy * .5, .15)], .04, M['rouille'])
    B('passerelle', (X, Y, H), (.7, .75, .05), M['fer'])
    for dy in (-.2, .2):
        A.volant((X, Y + dy, H + .3), .32, M, rayons=6)
        R.tube('cable', [(X - .32, Y + dy, H + .3), (-.85, Y + dy, 1.05)], .012, M['noir'])
    cage = B('cage', (X, Y - .2, 1.0), (.28, .28, .32), M['jaune'])
    cable = B('cable-cage', (X + .32, Y - .2, 1.6), (.015, .015, 1.0), M['noir'])
    def anime(ph):
        z = .45 + 1.5 * (1 - math.cos(ph * math.tau)) / 2
        cage.location.z = z; top = H + .3; cable.location.z = (z + .16 + top) / 2; cable.scale.z = top - z - .16
        cable.location.x = X + .32
    A.ANIM.append(anime)
    # trémie et goulotte vers le tapis à l'est (rangée h-2 du jeu : y entre -1 et 0)
    B('tremie-pieds', (1.85, -.5, .45), (.6, .6, .9), M['fer'])
    R.cone('tremie', (1.85, -.5, 1.15), .4, .12, .5, M['rouille'], v=4).rotation_euler = (0, 0, math.pi / 4)
    C('tas', (1.85, -.5, 1.38), .28, .04, M['minerai'], v=4).rotation_euler = (0, 0, math.pi / 4)
    o = B('goulotte', (2.25, -.5, .55), (.6, .25, .04), M['acier']); o.rotation_euler = (0, .5, 0)
    B('voyant', (.15, -.95, .3), (.06, .06, .06), M['balise']); A.clignote(M['balise'], 12, 2)
    for x in (-.4, .1): B('wagonnet', (x, -1.45, .25), (.35, .25, .2), M['rouille'])
    B('rail', (0, -1.45, .11), (2.2, .03, .02), M['fer']); B('rail', (0, -1.6, .11), (2.2, .03, .02), M['fer'])
    return dict(emprise=(5, 4), hmax=3.0, nimg=24, points={})

# ------------------------------------------------------------------ garage 4 × 4 (bâtiment sur 3 rangées, parking devant)
def garage():
    B('dalle', (0, .5, .05), (3.9, 2.9, .1), M['beton'])
    B('atelier', (0, .62, .75), (3.7, 2.55, 1.4), M['tole-claire'])
    toit_plat((0, .62), (3.7, 2.55), 1.48, M['fer'])
    for x in (-1.2, 0, 1.2): B('lanterneau', (x, .8, 1.58), (.6, 1.8, .1), M['vitre'])
    portes = []
    for x in (-.75, .85):
        B('cadre', (x, -.67, .58), (1.12, .04, 1.02), M['danger'])
        B('rideau', (x, -.69, .55), (.98, .02, .92), M['porte'])
        portes.append([(x - .49, -.69, 1.01), (x + .49, -.69, .09)])
    B('enseigne', (0.05, -.68, 1.25), (.6, .02, .14), M['jaune'])
    C('gyro', (1.5, .2, 1.65), .07, .1, M['orange'], v=12)
    for x in (-1.7, -1.55): C('fut', (x, -.82, .2), .08, .3, M['tole'], v=12)
    B('pompe', (1.75, -.85, .35), (.2, .15, .55), M['tole'])
    return dict(emprise=(4, 4), hmax=1.8, nimg=1, points={'portes': portes, 'gyro': [(1.5, .2, 1.72)]})

# ------------------------------------------------------------------ camion de chantier (8 directions, une image chacune)
def camion():
    racine = bpy.data.objects.new('camion', None); bpy.context.collection.objects.link(racine)
    debut = len(R.OBJETS)
    B('chassis', (0, 0, .2), (1.9, .62, .12), M['fer'])
    for x in (-.62, -.25, .6):
        for y in (-.34, .34):
            o = C('roue', (x, y, .16), .16, .14, M['caoutchouc'], v=16); o.rotation_euler = (math.pi / 2, 0, 0)
            o = C('jante', (x, y * 1.06, .16), .07, .03, M['acier'], v=12); o.rotation_euler = (math.pi / 2, 0, 0)
    B('cabine', (.6, 0, .55), (.55, .78, .6), M['jaune'])
    B('pare-brise', (.88, 0, .66), (.02, .66, .26), M['vitre'])
    for y in (-.392, .392): B('vitre-lat', (.62, y, .68), (.3, .01, .22), M['vitre'])
    B('toit-cab', (.6, 0, .87), (.5, .72, .04), M['jaune'])
    B('gyro', (.6, 0, .93), (.08, .08, .07), M['orange'])
    B('pare-choc', (.9, 0, .27), (.06, .8, .1), M['danger'])
    B('plateau', (-.4, 0, .31), (1.2, .8, .08), M['acier'])
    for y in (-.39, .39): B('ridelle', (-.4, y, .4), (1.2, .03, .12), M['rouille'])
    B('caisse', (-.65, -.15, .52), (.42, .38, .34), M['porte'])
    B('caisse', (-.2, .18, .48), (.32, .3, .26), M['acier'])
    for k in range(3): B('poutre', (-.35, -.25 + k * .1, .42), (.9, .07, .07), M['rouille'])
    B('grue-pied', (.18, -.25, .55), (.1, .1, .45), M['jaune'])
    o = B('grue-bras', (-.15, -.25, .8), (.75, .07, .07), M['jaune']); o.rotation_euler = (0, math.radians(-8), 0)
    for o in R.OBJETS[debut:]:
        if o.parent is None: o.parent = racine
    racine.scale = (.72, .72, .72)
    def anime(ph): racine.rotation_euler = (0, 0, -round(ph * 8) * math.pi / 4)      # k = 0 est, puis sens horaire à l'écran
    A.ANIM.append(anime)
    return dict(emprise=(2, 2), hmax=1.0, nimg=8, points={'centre': [(0, 0, 0)]}, est=.6)

d = globals()[NOM]()
A.rendre(OUT, NOM, d['emprise'], d['hmax'], NIMG or d['nimg'], ECH, d['points'], d.get('est', 1.4))
