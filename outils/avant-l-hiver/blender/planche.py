# Planche de vues d'un modèle (pour s'en servir de base dans un générateur d'images) :
#   blender -b --python planche.py -- fonderie [dossier] [couleur|gris|pieces]
#   VUES=face,34 pour choisir les vues ; ZOOM=x,y,z,taille (repère du jeu) pour un gros plan
# Rend face, côtés, dos, dessus (orthogonales) et 3/4, en couleurs et en gris (matière unique), en Cycles,
# dans <dossier>/<nom>-<vue>-<mode>.png ; outils/avant-l-hiver/planche-assembler.py les assemble.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, lib, batiments, nature, objets, variantes, semifutur, paliers, paliers56, nb3, nb4, nb5, nb6, ressources
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index('--') + 1:]
nom = argv[0]; sortie = argv[1] if len(argv) > 1 else '/tmp'
os.makedirs(sortie, exist_ok=True)
TOUS = {}
for mod in (batiments, nature, objets, variantes, semifutur, paliers, paliers56, nb3, nb4, nb5, nb6, ressources): TOUS.update(mod.MODELES)
for k, v in semifutur.MODELES.items(): TOUS['ancien-' + k] = v   # les versions d'avant nb3, pour comparer
lib.debut(); TOUS[nom][0]()
sc = bpy.context.scene
# ce que le jeu cache (le drone posé du hangar : ses vrais drones se posent sur les aires) n'est pas rendu
for o in list(sc.objects):
    p_ = o
    while p_.parent: p_ = p_.parent
    if p_ is not o and p_.name.startswith('DronePose'): bpy.data.objects.remove(o, do_unlink=True)
# pose des pièces animées : POSE="Electrodes=tz:-0.08;Chariot=tx:0.4" (repère Blender, translation tx/ty/tz ou rotation rx/ry/rz en degrés)
# pièces cachées : CACHE=Verriere retire les enfants des vides dont le nom commence ainsi (voir l'intérieur derrière le verre)
if os.environ.get('CACHE'):
    for o in list(bpy.data.objects):
        if o.parent and o.parent.name.startswith(tuple(os.environ['CACHE'].split(','))): bpy.data.objects.remove(o, do_unlink=True)
if os.environ.get('POSE'):
    for item in os.environ['POSE'].split(';'):
        n_, kv = item.split('='); k_, v_ = kv.split(':'); o_ = bpy.data.objects[n_]; v_ = float(v_)
        if k_[0] == 't': o_.location['xyz'.index(k_[1])] += v_
        else: o_.rotation_euler['xyz'.index(k_[1])] += math.radians(v_)
    bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
lo = Vector((1e9,) * 3); hi = Vector((-1e9,) * 3)
for o in sc.objects:
    if o.type != 'MESH': continue
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c); lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
ctr = (lo + hi) / 2; tail = max(hi - lo) * 1.12
# gros plan : ZOOM=x,y,z,taille (repère du jeu, en mètres) cadre ce point au lieu du bâtiment entier
if os.environ.get('ZOOM'):
    zx, zy, zz, zt = map(float, os.environ['ZOOM'].split(',')); ctr = lib.G(zx, zy, zz); tail = zt
# sol gris clair
bpy.ops.mesh.primitive_plane_add(size=tail * 4, location=(ctr.x, ctr.y, lo.z - .002))
sol = bpy.context.object; ms = bpy.data.materials.new('sol'); ms.use_nodes = True
ms.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.55, .57, .6, 1); sol.data.materials.append(ms)
# lumières
w = bpy.data.worlds.new('m'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (.75, .78, .82, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .9
ld = bpy.data.lights.new('soleil', 'SUN'); ld.energy = 3.2; ld.angle = .2
lo_ = bpy.data.objects.new('soleil', ld); sc.collection.objects.link(lo_); lo_.rotation_euler = (math.radians(40), math.radians(15), math.radians(35))
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
sc.render.resolution_x = sc.render.resolution_y = int(os.environ.get('TAILLE', 640)); sc.render.film_transparent = False
# vues : (nom, direction depuis laquelle on regarde, en coordonnées Blender ; ortho ?)
VUES = [('face', (0, -1, 0), True), ('droite', (1, 0, 0), True), ('dos', (0, 1, 0), True),
        ('gauche', (-1, 0, 0), True), ('dessus', (0, 0, 1), True), ('34', (1.2, -1.5, 1.1), True), ('entree', (-1, -1, .8), True)]
if os.environ.get('VUES'): VUES = [v for v in VUES if v[0] in os.environ['VUES'].split(',')]
def poser(d, ortho):
    d = Vector(d).normalized(); co.location = ctr + d * tail * 3
    f = -d; up = Vector((0, 1, 0)) if abs(d.z) > .9 else Vector((0, 0, 1))
    r = f.cross(up).normalized(); u = r.cross(f)                      # caméra : x = droite, y = haut, -z = visée
    co.rotation_euler = Matrix((r, u, -f)).transposed().to_euler()
    cam.type = 'ORTHO' if ortho else 'PERSP'; cam.ortho_scale = tail; cam.lens = 70
    cam.clip_end = tail * 10
for mode in (argv[2:] or ['couleur', 'gris']):
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = False
    if mode == 'gris':                                   # Workbench plante sans carte graphique : matière grise unique
        mg = bpy.data.materials.new('argile'); mg.use_nodes = True
        pg = mg.node_tree.nodes['Principled BSDF']; pg.inputs['Base Color'].default_value = (.62, .62, .62, 1); pg.inputs['Roughness'].default_value = .8
        sc.view_layers[0].material_override = mg
    if mode == 'pieces':                                 # une couleur franche par pièce : encastrements et pièces flottantes sautent aux yeux
        import colorsys
        for i, o in enumerate(o for o in sc.objects if o.type in ('MESH', 'CURVE') and o is not sol):
            m = bpy.data.materials.new('p%d' % i); m.use_nodes = True
            m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*colorsys.hsv_to_rgb((i * .618) % 1, .65, .9), 1)
            m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .7
            o.data.materials.clear(); o.data.materials.append(m)
    for v, d, ortho in VUES:
        poser(d, ortho); sc.render.filepath = os.path.join(sortie, '%s-%s-%s.png' % (nom, v, mode))
        bpy.ops.render.render(write_still=True); print('  vue', v, mode)
