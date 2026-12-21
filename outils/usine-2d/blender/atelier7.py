# Atelier commun des rendus « façon Factorio » d'Usine 2D (maquettes 7 et 8) : matériaux, pièces animées, rendu.
# Chaque modèle est rendu image par image par une caméra orthographique inclinée de ELEV ; l'image est étirée
# ensuite de 1/sin(ELEV) (prepare8.py) : cases carrées, hauteur × K, éclairage juste. 96 px par case.
import bpy, math, os, json
from mathutils import Vector, Matrix
import rendu as R

R.PPU = 96; SS = 1.5
K = 1 / math.tan(math.radians(R.ELEV))
ANIM, MATA = [], []            # fonctions(phase) appelées avant chaque image : pièces qui bougent, matériaux qui changent

def debut():
    R.debut(); ANIM.clear(); MATA.clear()
    M = R.materiaux()
    for m in M.values():                       # salissure plus douce et plus fine : moins de grain une fois réduit
        for n in m.node_tree.nodes:
            if n.type == 'VALTORGB':
                a, b = n.color_ramp.elements[0], n.color_ramp.elements[1]; a.color = [x * .45 + y * .55 for x, y in zip(a.color, b.color)]
            if n.type == 'TEX_NOISE': n.inputs['Scale'].default_value *= 1.6
    teinte(M['beton'], (.16, .15, .14)); teinte(M['acier'], (.25, .22, .2))
    M['tole'] = R._mat('tole-rouge', (.36, .14, .1), .7, .2, salete=.25, echelle=4, ondes=46)
    M['tole-verte'] = R._mat('tole-verte', (.2, .27, .23), .7, .2, salete=.3, echelle=4, ondes=46)
    M['tole-claire'] = R._mat('tole-claire', (.42, .43, .42), .7, .2, salete=.3, echelle=3, ondes=46)
    M['fen'] = R._mat('fenetres', (1, .6, .25), .4, salete=.3, emission=(1, .55, .2)); R.lueur_force(M['fen'], 2.5)
    M['balise'] = R._mat('balise', (1, .1, .05), .4, salete=0, emission=(1, .12, .05))
    M['minerai'] = R._mat('minerai', (.42, .2, .12), .95, salete=.5, echelle=14, bosse=.6)
    M['charbon'] = R._mat('charbon', (.05, .05, .055), .6, .1, salete=.4, echelle=14, bosse=.6)
    M['gravier'] = R._mat('gravier', (.3, .27, .23), .95, salete=.5, echelle=12, bosse=.4)
    return M

def teinte(m, c):
    r = [n for n in m.node_tree.nodes if n.type == 'VALTORGB'][0].color_ramp.elements
    r[1].color = (*c, 1); r[0].color = (*[x * .8 for x in c], 1)

def clignote(m, force, frequence=2):
    MATA.append(lambda ph: R.lueur_force(m, force if (ph * frequence) % 1 < .5 else 0))

def bande(longueur, tours=2):
    """Bande de convoyeur qui défile : nervures claires sur caoutchouc, qui avancent de `tours` périodes par boucle."""
    m = bpy.data.materials.new('bande'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    bs = N['Principled BSDF']; bs.inputs['Roughness'].default_value = .8
    co = N.new('ShaderNodeTexCoord'); onde = N.new('ShaderNodeTexWave'); onde.bands_direction = 'X'
    onde.inputs['Scale'].default_value = longueur * 1.6; L.new(co.outputs['Object'], onde.inputs['Vector'])
    s = N.new('ShaderNodeMath'); s.operation = 'GREATER_THAN'; s.inputs[1].default_value = .8; L.new(onde.outputs['Fac'], s.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (.03, .03, .035, 1); mx.inputs[7].default_value = (.2, .2, .21, 1)
    L.new(s.outputs[0], mx.inputs['Factor']); L.new(mx.outputs[2], bs.inputs['Base Color'])
    MATA.append(lambda ph: onde.inputs['Phase Offset'].__setattr__('default_value', -ph * math.tau * tours))
    return m

def convoyeur(nom, a, b, larg, M, piles=True, capot=False):
    """Convoyeur incliné de a vers b (Vector) : poutres, bande qui défile, piles, capot éventuel."""
    d = b - a; L = d.length; azi = math.atan2(d.y, d.x); ang = math.atan2(d.z, Vector((d.x, d.y)).length)
    mil = (a + b) / 2; rot = (0, -ang, azi)
    o = R.boite(nom + '-chassis', tuple(mil), (L, larg + .08, .1), M['acier']); o.rotation_euler = rot
    o = R.boite(nom + '-bande', tuple(mil + Vector((0, 0, .055))), (L, larg, .012), bande(L)); o.rotation_euler = rot
    if capot:
        o = R.boite(nom + '-capot', tuple(mil + Vector((0, 0, .16))), (L * .9, larg + .12, .02), M['tole-claire']); o.rotation_euler = rot
    if piles:
        n = max(1, int(L / .7))
        for i in range(1, n + 1):
            p = a.lerp(b, i / (n + 1))
            if p.z > .25: R.boite(nom + '-pile', (p.x, p.y, p.z / 2), (.06, .06, p.z), M['fer'])

def helice(c, r, M, pales=4, tours=1, z=None, buse=True):
    """Ventilateur de toit vu d'au-dessus ; `pales` symétriques donc une boucle = 1/pales de tour × tours."""
    x, y, zz = c
    if buse: R.tore('buse', (x, y, zz), r * 1.05, .025, M['fer']); R.cylindre('fond', (x, y, zz - .03), r, .02, M['noir'], v=20)
    R.cylindre('moyeu', (x, y, zz + .02), r * .18, .05, M['jaune'], v=10)
    ps = []
    for k in range(pales):
        p = R.boite('pale', (x, y, zz + .01), (r * 1.8, r * .28, .012), M['acier']); ps.append(p)
    def anime(ph):
        for k, p in enumerate(ps): p.rotation_euler = (0, .3, k * math.pi / pales * 2 / 2 + ph * math.tau / pales * tours)
    ANIM.append(anime)

def volant(c, r, M, rayons=6, tours=1, axe='Y'):
    """Roue verticale qui tourne (volant de concasseur, molette de chevalement)."""
    x, y, z = c
    rx = Matrix.Rotation(math.pi / 2, 4, 'X') if axe == 'Y' else Matrix.Rotation(math.pi / 2, 4, 'Y')
    t = R.tore('jante', c, r, .035, M['fer']); t.rotation_euler = rx.to_euler()
    R.cylindre('axe', c, .05, .12, M['jaune'], v=10).rotation_euler = rx.to_euler()
    rs = [R.boite('rayon', c, (r * 2, .03, .03), M['fer']) for _ in range(rayons // 2)]
    def anime(ph):
        for k, o in enumerate(rs):
            a = k * math.pi / (rayons // 2) + ph * math.tau / rayons * tours
            o.rotation_euler = (0, a, 0) if axe == 'Y' else (a, 0, math.pi / 2)
    ANIM.append(anime)

def dalle(w, h, M, bornes=True):
    R.boite('dalle', (0, 0, .05), (w - .1, h - .1, .1), M['beton'])
    if bornes:
        for x in (-w / 2 + .15, w / 2 - .15):
            for y in (-h / 2 + .15, h / 2 - .15): R.boite('borne', (x, y, .2), (.1, .1, .2), M['jaune'])
    for k in range(int(w * 2)): R.boite('ligne', (-w / 2 + .35 + k * .5, -h / 2 + .07, .101), (.22, .04, .004), M['jaune'])

def rendre(out, nom, emprise, hmax, nimg, ech=40, points=None, est=1.4):
    """Rend `nimg` images de la scène dans out/brut-<f>.png et écrit out/<nom>.json (place de l'emprise et des points)."""
    w, h = emprise
    X0, X1, Y0, Y1 = -w / 2 - .35, w / 2 + est, -h / 2 - .45, h / 2 + K * hmax + .25
    for o in list(bpy.context.scene.objects):
        if o.type == 'CURVE':
            bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o.select_set(False)
    sc, cam = R._scene()
    sc.cycles.samples = ech; sc.render.line_thickness = 1.1 * SS
    sc.view_layers[0].freestyle_settings.linesets[0].linestyle.alpha = .6
    e = math.radians(R.ELEV); u = Vector((0, math.sin(e), math.cos(e))); fw = Vector((0, math.cos(e), -math.sin(e)))
    Wg, Hg = X1 - X0, Y1 - Y0
    cam.data.sensor_fit = 'HORIZONTAL'; cam.data.ortho_scale = Wg
    cam.location = Vector(((X0 + X1) / 2, 0, 0)) + u * ((Y0 + Y1) / 2 * math.sin(e)) - fw * 40
    cam.rotation_euler = (math.pi / 2 - e, 0, 0)
    sc.render.resolution_x = round(Wg * R.PPU * SS); sc.render.resolution_y = round(Hg * math.sin(e) * R.PPU * SS)
    os.makedirs(out, exist_ok=True)
    for f in range(nimg):
        ph = f / nimg
        for fn in ANIM: fn(ph)
        for fn in MATA: fn(ph)
        sc.render.filepath = os.path.join(out, 'brut-%d.png' % f)
        bpy.ops.render.render(write_still=True)
        print('rendu', nom, f, flush=True)
    px = lambda x, y, z: [round((x - X0) * R.PPU, 1), round((Y1 - (y + K * z)) * R.PPU, 1)]
    pts = {}
    for k, v in (points or {}).items():
        pts[k] = [px(*p[:3]) + list(p[3:]) if len(p) >= 3 and not isinstance(p[0], (list, tuple)) else [c for q in p for c in px(*q)] for p in v]
    json.dump({'nom': nom, 'images': nimg, 'taille': [round(Wg * R.PPU), round(Hg * R.PPU)], 'emprise': emprise,
               'nw': px(-w / 2, h / 2, 0), 'points': pts}, open(os.path.join(out, nom + '.json'), 'w'))
    return sc, cam
