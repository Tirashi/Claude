# Haut fourneau d'Usine 2D, méthode Factorio (maquette 7) : modèle 3D rendu image par image, sans repeinture.
# blender -b --python hf7.py -- <dossier de sortie> [images] [échantillons]
# Repère : x vers l'est, y vers le nord, z en haut ; 1 case = 1 unité ; emprise 6 × 4 centrée sur l'origine.
# Projection du jeu : le modèle est cisaillé (y += K·z) puis vu exactement d'au-dessus, à 96 px par case
# (le jeu l'affiche à moitié, 48 px par case, et le garde net quand on zoome).
# Sortie : hf-<f>.png et hf.json (centre de l'image, K, points d'émission des fumées et de la lueur).
import bpy, math, sys, os, json
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rendu as R

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '/tmp/hf7'
NIMG = int(argv[1]) if len(argv) > 1 else 24
ECH = int(argv[2]) if len(argv) > 2 else 40
R.PPU = 96; SS = 1.5
K = 1 / math.tan(math.radians(R.ELEV))
Z = .8                                     # le modèle est tassé en hauteur : moins de « saucisses » vues d'en haut
CADRE = (-3.3, 4.6, -2.45, 2.2 + K * 4.2 * Z)

R.debut()
M = R.materiaux()
for m in M.values():                       # salissure plus douce et plus fine : moins de grain une fois réduit
    N = m.node_tree.nodes
    for n in N:
        if n.type == 'VALTORGB':
            a, b = n.color_ramp.elements[0], n.color_ramp.elements[1]; a.color = [x * .45 + y * .55 for x, y in zip(a.color, b.color)]
        if n.type == 'TEX_NOISE': n.inputs['Scale'].default_value *= 1.6
def teinte(m, c):
    r = [n for n in m.node_tree.nodes if n.type == 'VALTORGB'][0].color_ramp.elements
    r[1].color = (*c, 1); r[0].color = (*[x * .8 for x in c], 1)
teinte(M['beton'], (.27, .25, .22))
TOLE = R._mat('tole-rouge', (.36, .14, .1), .7, .2, salete=.25, echelle=4, ondes=46)
teinte(M['acier'], (.25, .22, .2))
B, C = R.boite, R.cylindre
ANIM = []          # (objet, fonction(phase)) : pièces qui bougent
MATA = []          # fonction(phase) : matériaux qui changent

def mat_coulee():
    """Fonte liquide qui coule : bandes émissives qui avancent (phase de la texture d'ondes)."""
    m = bpy.data.materials.new('coulee'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    bs = N['Principled BSDF']; coord = N.new('ShaderNodeTexCoord')
    onde = N.new('ShaderNodeTexWave'); onde.bands_direction = 'Y'; onde.inputs['Scale'].default_value = 3
    onde.inputs['Distortion'].default_value = 2; L.new(coord.outputs['Object'], onde.inputs['Vector'])
    rp = N.new('ShaderNodeValToRGB'); r = rp.color_ramp
    r.elements[0].color = (1, .25, .02, 1); r.elements[1].color = (1, .85, .35, 1)
    L.new(onde.outputs['Fac'], rp.inputs['Fac'])
    L.new(rp.outputs['Color'], bs.inputs['Base Color']); L.new(rp.outputs['Color'], bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value = 9
    MATA.append(lambda ph: onde.inputs['Phase Offset'].__setattr__('default_value', -ph * math.tau * 2))
    return m
COULEE = mat_coulee()
FEN = R._mat('fenetres', (1, .6, .25), .4, salete=.3, emission=(1, .55, .2))
BALISE = R._mat('balise', (1, .1, .05), .4, salete=0, emission=(1, .12, .05))
MATA.append(lambda ph: R.lueur_force(FEN, 2.2 + 1.2 * math.sin(ph * math.tau * 3) ** 2))
MATA.append(lambda ph: R.lueur_force(BALISE, 14 if (ph * 2) % 1 < .5 else 0))
MATA.append(lambda ph: R.lueur_force(M['lueur'], 7 + 4 * math.sin(ph * math.tau * 4) ** 2))

# ---------------- dalle ----------------
B('dalle', (0, 0, .05), (5.9, 3.9, .1), M['beton'])
for x in (-2.85, 2.85):
    for y in (-1.85, 1.85): B('borne', (x, y, .2), (.1, .1, .2), M['jaune'])
for k in range(12): B('ligne', (-2.6 + k * .47, -1.93, .101), (.22, .04, .004), M['jaune'])

# ---------------- le fourneau ----------------
FX, FY = -1.2, .35
C('creuset', (FX, FY, .5), .88, .8, M['brique'], v=12)
B('trou-de-coulee', (FX, FY - .87, .32), (.3, .06, .22), M['lueur'])
R.tore('anneau-vent', (FX, FY, 1.0), 1.02, .09, M['rouille'])
for a in range(10):
    t = a / 10 * math.tau
    R.tube('tuyere', [(FX + math.cos(t) * 1.0, FY + math.sin(t) * 1.0, 1.0), (FX + math.cos(t) * .8, FY + math.sin(t) * .8, .84)], .035, M['fer'])
R.cone('etalages', (FX, FY, 1.25), .82, .9, .5, M['rouille'])
R.cone('cuve', (FX, FY, 2.25), .52, .82, 1.5, M['rouille'])
for z in (1.6, 2.0, 2.4, 2.8): R.tore('cerclage', (FX, FY, z), .82 - (z - 1.5) * .21, .022, M['fer'])
R.plateforme((FX, FY, .92), 1.22, M)
R.plateforme((FX, FY, 3.0), .78, M)
B('gueulard', (FX, FY, 3.27), (.62, .62, .5), M['bardage'])
R.toit2('gueulard-toit', (FX, FY, 3.52), (.72, .72), .16, M['toit'])
for dx, dy in ((-.24, -.18), (.24, -.18), (-.24, .2), (.24, .2)):       # prises de gaz qui se rejoignent en haut
    R.tube('prise', [(FX + dx, FY + dy, 3.3), (FX + dx, FY + dy, 3.75), (FX, FY + .05, 4.0)], .06, M['rouille'])
C('purgeur', (FX, FY + .05, 4.1), .08, .22, M['fer'], v=12)
R.tube('descente', [(FX, FY + .05, 3.95), (FX + .45, FY + .6, 3.6), (-.1, 1.45, 2.45)], .1, M['rouille'])
C('pot-a-poussiere', (-.1, 1.45, 1.75), .34, 1.2, M['acier'], v=16)
R.cone('pot-cone', (-.1, 1.45, .95), .08, .34, .4, M['acier'])
for dx in (-.26, .26):
    for dy in (-.26, .26): B('pied', (-.1 + dx, 1.45 + dy, .6), (.05, .05, 1.0), M['fer'])
R.echelle((FX - .92, FY + .35, .1), 2.9, M['fer'])
balise = B('balise', (FX + .25, FY - .25, 3.6), (.07, .07, .07), BALISE)

# ---------------- monte-charge incliné ----------------
pied, tete = Vector((-2.75, -1.6, .3)), Vector((FX - .3, FY - .2, 3.15))
R.pont_incline('skip', pied, tete, .4, M)
B('recette', (-2.62, -1.5, .42), (.62, .62, .64), M['bardage'])
R.toit2('recette-toit', (-2.62, -1.5, .74), (.72, .72), .14, M['toit'])
benne = B('benne', tuple(pied), (.3, .26, .2), M['jaune'])
d = tete - pied; azi = math.atan2(d.y, d.x); ang = math.atan2(d.z, Vector((d.x, d.y)).length)
def anime_benne(ph):
    s = (1 - math.cos(ph * math.tau)) / 2
    benne.location = pied.lerp(tete, .1 + .82 * s) + Vector((0, 0, .17)); benne.rotation_euler = (0, -ang, azi)
ANIM.append(anime_benne)

# ---------------- cowpers et cheminée ----------------
for x in (.4, 1.25, 2.1):
    C('cowper', (x, 1.25, 1.4), .4, 2.6, M['acier'], v=24)
    R.dome('cowper-dome', (x, 1.25, 2.7), .4, M['acier'])
    for z in (.7, 1.9): R.tore('cerclage', (x, 1.25, z), .405, .018, M['fer'])
    R.tube('vent', [(x, .85, 1.6), (x, .62, 1.6)], .07, M['rouille'])
    B('vanne', (x, .74, 1.6), (.12, .06, .16), M['jaune'])
R.tube('vent-chaud', [(2.3, .62, 1.6), (-.3, .62, 1.6), (FX + .55, FY + .3, 1.05)], .09, M['rouille'])
C('cheminee', (2.7, 1.55, 1.85), .19, 3.6, M['brique'], v=14)
R.tore('bague', (2.7, 1.55, 3.6), .2, .03, M['fer'])
R.tore('bague', (2.7, 1.55, 2.6), .2, .02, M['fer'])
R.tube('carneau', [(2.25, 1.25, .35), (2.7, 1.55, .35)], .09, M['fer'])

# ---------------- soufflante (ventilateur sur le toit) ----------------
B('soufflante', (2.4, .0, .45), (.95, .8, .7), M['bardage'])
B('soufflante-toit', (2.4, .0, .82), (1.0, .85, .05), M['fer'])
C('buse', (2.4, .0, .9), .3, .1, M['fer'], v=20)
helice = C('moyeu', (2.4, .0, 1.03), .06, .06, M['jaune'], v=10)
pales = []
for k in range(4):
    p = B('pale', (2.4, .0, 1.02), (.5, .08, .015), M['acier']); p.rotation_euler = (0, .25, k * math.pi / 4); pales.append((p, k))
def anime_helice(ph):
    for p, k in pales: p.rotation_euler = (0, .25, k * math.pi / 4 + ph * math.pi / 2 * 3)
ANIM.append(anime_helice)

# ---------------- halle de coulée, en façade ----------------
HX, HY = 1.22, -1.22
B('halle', (HX, HY, .58), (3.0, 1.3, 1.0), M['bardage'])
R.toit2('halle-toit', (HX, HY, 1.08), (3.12, 1.42), .34, TOLE)
B('lanterneau', (HX, HY, 1.48), (2.4, .28, .14), M['toit'])
for x in (-.25, .5, 1.25, 2.0, 2.7): B('poteau', (x, -1.88, .58), (.06, .04, 1.0), M['fer'])
for x in (.12, .87, 2.35): B('fenetre', (x, -1.885, .78), (.42, .02, .22), FEN)
B('porte', (1.62, -1.885, .4), (.55, .02, .62), M['porte'])
B('auvent', (1.62, -1.98, .76), (.7, .12, .03), M['fer'])

# ---------------- rigole et poche de fonte ----------------
B('rigole-bord', (FX, -1.0, .14), (.3, 1.25, .1), M['fer'])
B('rigole', (FX, -1.0, .195), (.18, 1.2, .01), COULEE)
C('poche', (FX, -1.7, .3), .24, .42, M['fer'], v=16)
C('poche-fonte', (FX, -1.7, .515), .2, .01, COULEE, v=16)
for dx in (-.32, .32): B('rail', (FX + dx * 2, -1.7, .03), (1.4, .04, .03), M['fer'])


for o in bpy.context.scene.objects:          # tassement en hauteur (les pièces animées le reprennent à chaque image)
    if o.parent is None: o.matrix_world = Matrix.Scale(Z, 4, (0, 0, 1)) @ o.matrix_world
_b = anime_benne
def anime_benne(ph):
    _b(ph); benne.matrix_world = Matrix.Scale(Z, 4, (0, 0, 1)) @ benne.matrix_world
_h = anime_helice
def anime_helice(ph):
    _h(ph)
    for p, k in pales: p.matrix_world = Matrix.Scale(Z, 4, (0, 0, 1)) @ p.matrix_world
ANIM[:] = [anime_benne, anime_helice]
FUMEES = [((FX, FY + .05, 4.22 * Z), 'blanche'), ((2.7, 1.55, 3.68 * Z), 'noire')]
LUEUR = (FX, -1.7, .52 * Z)

# ---------------- rendu : vraie caméra inclinée, image étirée ensuite ----------------
# Une caméra orthographique inclinée de ELEV puis une image étirée de 1/sin(ELEV) donnent exactement la projection
# du jeu (cases carrées, hauteur × K) avec un éclairage juste (le cisaillement du modèle faussait les ombres).
sc, cam = R._scene()
sc.cycles.samples = ECH; sc.render.line_thickness = 1.1 * SS
sc.view_layers[0].freestyle_settings.linesets[0].linestyle.alpha = .6
e = math.radians(R.ELEV); u = Vector((0, math.sin(e), math.cos(e))); fw = Vector((0, math.cos(e), -math.sin(e)))
X0, X1, Y0, Y1 = CADRE                                   # cadre de l'image, en cases du jeu (y vers le nord, hauteur comprise)
Wg, Hg = X1 - X0, Y1 - Y0
cam.data.sensor_fit = 'HORIZONTAL'; cam.data.ortho_scale = Wg
centre = Vector(((X0 + X1) / 2, 0, 0)) + u * ((Y0 + Y1) / 2 * math.sin(e))
cam.location = centre - fw * 40; cam.rotation_euler = (math.pi / 2 - e, 0, 0)
sc.render.resolution_x = round(Wg * R.PPU * SS); sc.render.resolution_y = round(Hg * math.sin(e) * R.PPU * SS)
os.makedirs(OUT, exist_ok=True)
for f in range(NIMG):
    ph = f / NIMG
    for fn in ANIM: fn(ph)
    for fn in MATA: fn(ph)
    sc.render.filepath = os.path.join(OUT, 'brut-%d.png' % f)
    bpy.ops.render.render(write_still=True)
    print('rendu', f, flush=True)
def px(x, y, z): return [round((x - X0) * R.PPU, 1), round((Y1 - (y + K * z)) * R.PPU, 1)]
json.dump({'images': NIMG, 'ppu': R.PPU, 'taille': [round(Wg * R.PPU), round(Hg * R.PPU)], 'ss': SS,
           'nw': px(-3, 2, 0), 'se': px(3, -2, 0),
           'fumees': [px(*p) + [k] for p, k in FUMEES], 'lueur': px(*LUEUR)}, open(os.path.join(OUT, 'hf.json'), 'w'))
