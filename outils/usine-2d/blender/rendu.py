# Briques de modélisation et rendu en 4 orientations pour les sprites d'Usine 2D (Blender 4.0, sans écran).
# Caméra orthographique fixe, inclinée de ELEV degrés, qui regarde le nord ; soleil d'après-midi venu du nord-ouest.
# L'image est ensuite étirée verticalement (sprites.py) pour que le sol garde des cases carrées.
import bpy, math, json, os
from mathutils import Vector, Matrix

ELEV = 42          # angle de la caméra au-dessus de l'horizon
PPU = 32           # pixels par case dans le jeu
SS = 3             # suréchantillonnage du rendu
TAILLE = 10        # largeur vue par la caméra (cases)
OBJETS = []

def debut():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    OBJETS.clear()

def _lie(o):
    bpy.context.collection.objects.link(o); OBJETS.append(o); return o

# ---------------- matériaux ----------------
def _mat(nom, base, rugo=.7, metal=0., salete=.35, echelle=6., bosse=0., emission=None, rayures=None, ondes=None):
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    bsdf = N['Principled BSDF']; bsdf.inputs['Roughness'].default_value = rugo; bsdf.inputs['Metallic'].default_value = metal
    coord = N.new('ShaderNodeTexCoord')
    bruit = N.new('ShaderNodeTexNoise'); bruit.inputs['Scale'].default_value = echelle; bruit.inputs['Detail'].default_value = 8
    L.new(coord.outputs['Object'], bruit.inputs['Vector'])
    rampe = N.new('ShaderNodeValToRGB'); r = rampe.color_ramp
    r.elements[0].position = .35; r.elements[0].color = (*[c * (1 - salete) for c in base], 1)
    r.elements[1].position = .75; r.elements[1].color = (*base, 1)
    L.new(bruit.outputs['Fac'], rampe.inputs['Fac'])
    couleur = rampe.outputs['Color']
    if rayures:                                                     # bandes de danger jaunes et noires
        onde = N.new('ShaderNodeTexWave'); onde.wave_type = 'BANDS'; onde.bands_direction = 'DIAGONAL'; onde.inputs['Scale'].default_value = rayures
        L.new(coord.outputs['Object'], onde.inputs['Vector'])
        seuil = N.new('ShaderNodeMath'); seuil.operation = 'GREATER_THAN'; seuil.inputs[1].default_value = .5
        L.new(onde.outputs['Fac'], seuil.inputs[0])
        mel = N.new('ShaderNodeMix'); mel.data_type = 'RGBA'; mel.inputs[7].default_value = (.03, .03, .03, 1)
        L.new(seuil.outputs[0], mel.inputs['Factor']); L.new(couleur, mel.inputs[6]); couleur = mel.outputs[2]
    L.new(couleur, bsdf.inputs['Base Color'])
    if ondes:                                                       # tôle nervurée
        onde = N.new('ShaderNodeTexWave'); onde.wave_type = 'BANDS'; onde.inputs['Scale'].default_value = ondes
        onde.bands_direction = 'X'; L.new(coord.outputs['Object'], onde.inputs['Vector'])
        bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .5
        L.new(onde.outputs['Fac'], bump.inputs['Height']); L.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    elif bosse:
        bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = bosse
        L.new(bruit.outputs['Fac'], bump.inputs['Height']); L.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    if emission:
        bsdf.inputs['Emission Color'].default_value = (*emission, 1); bsdf.inputs['Emission Strength'].default_value = 8
    return m

def materiaux():
    return {
        'beton':   _mat('beton', (.36, .33, .29), .9, salete=.35, echelle=3, bosse=.15),
        'acier':   _mat('acier', (.30, .24, .20), .7, .25, salete=.5, echelle=4, bosse=.15),
        'rouille': _mat('rouille', (.36, .19, .11), .85, .15, salete=.55, echelle=5, bosse=.25),
        'fer':     _mat('fer', (.12, .115, .11), .6, .6, salete=.3),
        'bardage': _mat('bardage', (.27, .31, .33), .7, .2, salete=.45, echelle=3, ondes=40),
        'toit':    _mat('toit', (.36, .37, .36), .7, .25, salete=.5, echelle=2.5, ondes=46),
        'brique':  _mat('brique', (.45, .2, .13), .9, salete=.35, echelle=9, bosse=.3),
        'jaune':   _mat('jaune', (.85, .62, .12), .5, salete=.3),
        'danger':  _mat('danger', (.85, .62, .12), .5, salete=.2, rayures=8),
        'noir':    _mat('noir', (.02, .02, .02), .9, salete=0),
        'vitre':   _mat('vitre', (.12, .16, .18), .2, .3, salete=.2),
        'porte':   _mat('porte', (.30, .34, .30), .6, .3, salete=.35, ondes=30),
        'caoutchouc': _mat('caoutchouc', (.05, .05, .05), .9, salete=0),
        'tapis':   _mat('tapis', (.16, .16, .17), .8, salete=.2),
        'vert':    _mat('vert', (.25, .7, .3), .4, salete=.1, emission=(.3, 1, .4)),
        'orange':  _mat('orange', (.9, .5, .1), .4, salete=.1, emission=(1, .55, .1)),
        'lueur':   _mat('lueur', (1, .45, .1), .4, salete=0, emission=(1, .45, .08)),
    }

def lueur_force(m, f): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = f

# ---------------- formes ----------------
def _maille(nom, ops, loc, mat):
    ops(); o = bpy.context.active_object; o.name = nom; o.location = loc
    if mat: o.data.materials.append(mat)
    OBJETS.append(o); return o

def boite(nom, loc, dim, mat):
    o = _maille(nom, lambda: bpy.ops.mesh.primitive_cube_add(size=1), loc, mat); o.scale = dim; return o
def cylindre(nom, loc, r, h, mat, v=24):
    o = _maille(nom, lambda: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h), loc, mat)
    bpy.ops.object.shade_smooth(); return o
def cone(nom, loc, r1, r2, h, mat, v=24):
    o = _maille(nom, lambda: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r2, radius2=r1, depth=h), loc, mat)
    bpy.ops.object.shade_smooth(); return o
def tore(nom, loc, R, r, mat):
    return _maille(nom, lambda: bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=40, minor_segments=8), loc, mat)
def dome(nom, loc, r, mat):
    o = _maille(nom, lambda: bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=24, ring_count=12), loc, mat)
    bpy.ops.object.shade_smooth(); o.scale = (1, 1, .75); return o
def tube(nom, pts, r, mat):
    cu = bpy.data.curves.new(nom, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new(nom, cu); cu.materials.append(mat); return _lie(o)
def toit2(nom, loc, dim, h, mat):                                   # toit à deux pans, faîtage est-ouest
    w, d = dim; x, y, z = loc
    me = bpy.data.meshes.new(nom)
    v = [(-w/2, -d/2, 0), (w/2, -d/2, 0), (w/2, d/2, 0), (-w/2, d/2, 0), (-w/2, 0, h), (w/2, 0, h)]
    f = [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (3, 2, 1, 0)]
    me.from_pydata(v, [], f); me.materials.append(mat)
    o = bpy.data.objects.new(nom, me); o.location = loc; return _lie(o)
def plateforme(loc, r, M):
    x, y, z = loc
    cylindre('plancher', (x, y, z), r, .05, M['fer'], v=24)
    for a in range(16):
        t = a / 16 * math.tau
        boite('montant', (x + math.cos(t) * r, y + math.sin(t) * r, z + .15), (.025, .025, .3), M['jaune'])
    tore('garde-corps', (x, y, z + .3), r, .015, M['jaune'])
def echelle(loc, h, mat):
    x, y, z = loc
    for dx in (-.08, .08): boite('limon', (x + dx, y, z + h / 2), (.02, .02, h), mat)
    k = 0
    while k < h: boite('barreau', (x, y, z + k), (.16, .015, .015), mat); k += .15
def pont_incline(nom, a, b, larg, M):
    d = b - a; L = d.length; ang = math.atan2(d.z, Vector((d.x, d.y)).length); azi = math.atan2(d.y, d.x)
    for dy in (-larg / 2, larg / 2):
        o = boite(nom + '-poutre', tuple((a + b) / 2 + Vector((0, dy, 0))), (L, .05, .08), M['fer'])
        o.rotation_euler = (0, -ang, azi)
    n = int(L / .35)
    for i in range(n + 1):
        p = a.lerp(b, i / n)
        if p.z > .3: boite(nom + '-pile', (p.x, p.y, p.z / 2), (.04, .04, p.z), M['fer'])
        boite(nom + '-traverse', tuple(p), (.04, larg, .04), M['fer'])
def bouche(nom, port, cote, sens, M, contre=None):
    """Trappe de tapis : le tapis entre par le port (bord de l'emprise) dans une ouverture sombre sous un auvent,
    cadre à bandes de danger, rideau de lanières, voyant vert (entrée) ou orange (sortie)."""
    px_, py_ = port
    rot = {'S': 0, 'E': math.pi / 2, 'N': math.pi, 'W': -math.pi / 2}[cote]
    ext = Vector({'S': (0, -1, 0), 'E': (1, 0, 0), 'N': (0, 1, 0), 'W': (-1, 0, 0)}[cote])
    lat = Vector((-ext.y, ext.x, 0))
    fond = .35 if contre is None else abs((px_ if cote in 'EW' else py_) - contre)
    base = Vector((px_, py_, 0)) - ext * fond                          # mur où se trouve l'ouverture
    def B(n, c, dim, mat):
        o = boite(nom + '-' + n, tuple(c), dim, mat); o.rotation_euler = (0, 0, rot); return o
    B('tapis', base + ext * (fond / 2) + Vector((0, 0, .2)), (.62, fond + .05, .06), M['tapis'])
    B('cadre', base + ext * .03 + Vector((0, 0, .32)), (.74, .06, .56), M['danger'])
    B('trou', base + ext * .05 + Vector((0, 0, .3)), (.54, .04, .4), M['noir'])
    for i in range(6):
        B('laniere', base + ext * .07 + lat * (-.22 + i * .088) + Vector((0, 0, .3)), (.06, .015, .38), M['caoutchouc'])
    B('auvent', base + ext * .12 + Vector((0, 0, .64)), (.82, .26, .04), M['fer'])
    B('voyant', base + ext * .07 + lat * .3 + Vector((0, 0, .64)), (.06, .06, .06), M['vert' if sens == 'in' else 'orange'])

# ---------------- scène et rendu ----------------
def _scene():
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 48; sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 4
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = TAILLE * PPU * SS; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'Filmic'; sc.view_settings.look = 'Medium High Contrast'; sc.view_settings.exposure = .25
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('ciel'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (.55, .6, .68, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = .45
    soleil = bpy.data.lights.new('soleil', 'SUN'); soleil.energy = 3.4; soleil.angle = math.radians(2)
    so = bpy.data.objects.new('soleil', soleil); sc.collection.objects.link(so)
    so.rotation_euler = (math.radians(34), 0, math.radians(-135))    # venu du nord-ouest, ombre vers le sud-est
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); sol = bpy.context.active_object; sol.is_shadow_catcher = True
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = TAILLE
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    e = math.radians(ELEV); co.rotation_euler = (math.pi / 2 - e, 0, 0); co.location = (0, -30 * math.cos(e), 30 * math.sin(e))
    sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = 1.6
    ls = sc.view_layers[0].freestyle_settings.linesets[0]; ls.select_by_visibility = True
    ls.select_silhouette = True; ls.select_border = True; ls.select_crease = False
    if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new('trait')
    ls.linestyle.color = (.07, .055, .045); ls.linestyle.alpha = .85
    return sc, co

def rendre_orientations(nom, dossier, emprise, anims, nimg):
    os.makedirs(dossier, exist_ok=True)
    sc, cam = _scene()
    racine = bpy.data.objects.new('racine', None); sc.collection.objects.link(racine)
    for o in OBJETS:
        if o.parent is None: o.parent = racine
    from bpy_extras.object_utils import world_to_camera_view
    info = {'elev': ELEV, 'ppu': PPU, 'ss': SS, 'taille': TAILLE, 'emprise': emprise, 'images': nimg, 'coins': {}}
    for o in [int(c) for c in os.environ.get('ORIENTS', '0123')]:
        racine.rotation_euler = (0, 0, -o * math.pi / 2)
        w, d = emprise if o % 2 == 0 else emprise[::-1]
        bpy.context.view_layer.update()
        coins = []
        for cx, cy in ((-w / 2, d / 2), (w / 2, -d / 2)):          # coin nord-ouest et coin sud-est de l'emprise, au sol
            v = world_to_camera_view(sc, cam, Vector((cx, cy, 0)))
            coins.append([v.x * sc.render.resolution_x, (1 - v.y) * sc.render.resolution_y])
        info['coins'][o] = coins
        for f in range(nimg):
            for ob, fn in anims: fn(f / nimg)
            sc.render.filepath = os.path.join(dossier, '%s-%d-%d.png' % (nom, o, f))
            bpy.ops.render.render(write_still=True)
            print('rendu', nom, o, f, flush=True)
    json.dump(info, open(os.path.join(dossier, nom + '.json'), 'w'))
