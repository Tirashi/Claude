# Tapis roulants d'Usine 2D, méthode Factorio (maquette 7) : chaque variante est un vrai modèle rendu image par image.
# blender -b --python tapis7.py -- <dossier de sortie> [images par période] [échantillons]
# Variantes : droit dans les 4 directions du jeu (d = 0 nord, 1 est, 2 sud, 3 ouest) et virage pour chaque direction
# et chaque côté d'arrivée (« cote » du jeu). Même caméra, même soleil et même étirement que hf7.py.
import bpy, math, sys, os, json, bmesh
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rendu as R

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '/tmp/tapis7'
NF = int(argv[1]) if len(argv) > 1 else 8
ECH = int(argv[2]) if len(argv) > 2 else 32
R.PPU = 96; SS = 2
K = 1 / math.tan(math.radians(R.ELEV))
CADRE = (-.75, .75, -.72, .62 + K * .2)
PAS = .25                                   # écart entre deux nervures (le tapis avance de V cases par seconde)
DXg, DYg = [0, 1, 0, -1], [-1, 0, 1, 0]

R.debut()
M = R.materiaux()
BANDE = R._mat('bande', (.035, .035, .038), .85, salete=.15, echelle=8)
NERV = R._mat('nervure', (.2, .2, .21), .6, .2, salete=.1)
CADREM = R._mat('cadre', (.3, .3, .31), .55, .55, salete=.25, echelle=5)
JAUNE = R._mat('liseré', (.7, .48, .1), .5, salete=.25)
sc, cam = R._scene()
sc.cycles.samples = ECH; sc.render.line_thickness = 1.0 * SS
sc.render.use_freestyle = False             # pas de contour : il marquait la jointure entre deux cases
e = math.radians(R.ELEV); u = Vector((0, math.sin(e), math.cos(e))); fw = Vector((0, math.cos(e), -math.sin(e)))
X0, X1, Y0, Y1 = CADRE; Wg, Hg = X1 - X0, Y1 - Y0
cam.data.sensor_fit = 'HORIZONTAL'; cam.data.ortho_scale = Wg
cam.location = Vector(((X0 + X1) / 2, 0, 0)) + u * ((Y0 + Y1) / 2 * math.sin(e)) - fw * 40
cam.rotation_euler = (math.pi / 2 - e, 0, 0)
sc.render.resolution_x = round(Wg * R.PPU * SS); sc.render.resolution_y = round(Hg * math.sin(e) * R.PPU * SS)

def secteur(nom, c, r0, r1, z0, z1, a0, a1, mat, n=18):
    """Morceau d'anneau plein (virage) autour du point c, angles en radians."""
    bm = bmesh.new(); vs = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n; ca, sa = math.cos(a), math.sin(a)
        vs.append([bm.verts.new((c[0] + ca * r, c[1] + sa * r, z)) for r, z in ((r0, z0), (r1, z0), (r1, z1), (r0, z1))])
    for i in range(n):
        for k in range(4): bm.faces.new((vs[i][k], vs[i][(k + 1) % 4], vs[i + 1][(k + 1) % 4], vs[i + 1][k]))
    bm.faces.new(vs[0][::-1]); bm.faces.new(vs[-1])
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); me.materials.append(mat)
    o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o); R.OBJETS.append(o); return o

def droit():
    """Tapis droit qui avance vers +y ; renvoie la fonction qui place les nervures pour la phase f."""
    R.boite('bande', (0, 0, .05), (.64, 1.0, .06), BANDE)
    for sx in (-1, 1):
        R.boite('rebord', (sx * .38, 0, .07), (.12, 1.0, .14), CADREM)
        R.boite('liseré', (sx * .415, 0, .145), (.045, 1.0, .012), JAUNE)
        for y in (-.25, .25): R.cylindre('boulon', (sx * .36, y, .145), .02, .012, M['fer'], v=8)
    nerv = [R.boite('nervure', (0, 0, .085), (.6, .035, .014), NERV) for _ in range(5)]
    def phase(f):
        for k, o in enumerate(nerv):
            y = -.5 + (k + f) * PAS; o.location.y = y; o.hide_render = abs(y) > .5 - .018
    return phase

def virage():
    """Virage canonique : entre par l'ouest, sort au nord (centre du virage au coin nord-ouest)."""
    c = (-.5, .5); a0, a1 = -math.pi / 2, 0
    secteur('bande', c, .18, .82, .02, .08, a0, a1, BANDE)
    for r0, r1, l0, l1 in ((.06, .18, .06, .105), (.82, .94, .895, .94)):
        secteur('rebord', c, r0, r1, 0, .14, a0, a1, CADREM)
        secteur('liseré', c, l0, l1, .14, .152, a0, a1, JAUNE)
    nerv = [R.boite('nervure', (0, 0, .085), (.6, .035, .014), NERV) for _ in range(4)]
    da = (a1 - a0) / 3
    def phase(f):
        for k, o in enumerate(nerv):
            a = a0 + (k + f) * da; o.location = (c[0] + math.cos(a) * .5, c[1] + math.sin(a) * .5, .085)
            o.rotation_euler = (0, 0, a); o.hide_render = not (a0 + .03 < a < a1 - .03)
    return phase

ROT = {0: 0, 1: -math.pi / 2, 2: math.pi, 3: math.pi / 2}       # direction du jeu → rotation (le modèle avance vers +y)
os.makedirs(OUT, exist_ok=True)
variantes = [('d%d' % d, d, None) for d in range(4)]
for d in range(4):
    for s in ((d + 1) % 4, (d + 3) % 4): variantes.append(('c%d%d' % (d, s), d, s))
for nom, d, s in variantes:
    for o in R.OBJETS: bpy.data.objects.remove(o, do_unlink=True)
    R.OBJETS.clear()
    phase = droit() if s is None else virage()
    racine = bpy.data.objects.new('racine', None); sc.collection.objects.link(racine)
    for o in R.OBJETS: o.parent = racine
    miroir = s is not None and s == (d + 1) % 4                    # arrivée par la droite : virage canonique retourné
    racine.matrix_world = Matrix.Rotation(ROT[d], 4, 'Z') @ Matrix.Scale(-1 if miroir else 1, 4, (1, 0, 0))
    R.OBJETS.append(racine)
    for f in range(NF):
        phase(f / NF)
        sc.render.filepath = os.path.join(OUT, 'brut-%s-%d.png' % (nom, f))
        bpy.ops.render.render(write_still=True)
    print('rendu', nom, flush=True)
def px(x, y, z): return [round((x - X0) * R.PPU, 1), round((Y1 - (y + K * z)) * R.PPU, 1)]
json.dump({'images': NF, 'pas': PAS, 'ppu': R.PPU, 'taille': [round(Wg * R.PPU), round(Hg * R.PPU)], 'ss': SS,
           'variantes': [v[0] for v in variantes], 'nw': px(-.5, .5, 0)}, open(os.path.join(OUT, 'tapis.json'), 'w'))
