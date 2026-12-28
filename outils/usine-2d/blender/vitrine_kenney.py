# Vitrine des packs de Kenney (Factory Kit, City Kit Industrial, Car Kit, CC0) sous l'angle d'Usine 2D.
# blender -b --python vitrine_kenney.py -- <dossier d'un pack (Models/GLB format)> <sortie> [px par unité] [échantillons]
# Chaque modèle est importé seul, rendu par la caméra inclinée de rendu.py (même soleil), puis noté dans vitrine.json
# avec son cadre ; l'étirement vertical (1/sin ELEV) est fait ensuite par vitrine_kenney.py --prepare côté Python.
import bpy, math, sys, os, json
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rendu as R

argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = argv[0], argv[1]
PPU = int(argv[2]) if len(argv) > 2 else 64
ECH = int(argv[3]) if len(argv) > 3 else 16
os.makedirs(OUT, exist_ok=True)
e = math.radians(R.ELEV); K = 1 / math.tan(e)
noms = sorted(f[:-4] for f in os.listdir(SRC) if f.endswith('.glb'))
R.debut()
sc, cam = R._scene()
sc.render.use_freestyle = False; sc.cycles.samples = ECH
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = -.15   # couleurs de Kenney fidèles
fixes = set(sc.objects)
u = Vector((0, math.sin(e), math.cos(e))); fw = Vector((0, math.cos(e), -math.sin(e)))
info = {}
for n in noms:
    for o in list(sc.objects):
        if o not in fixes: bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, n + '.glb'))
    pts = [o.matrix_world @ Vector(c) for o in sc.objects if o not in fixes and o.type == 'MESH' for c in o.bound_box]
    if not pts: continue
    x0 = min(p.x for p in pts) - .15; x1 = max(p.x for p in pts) + .2 + .9 * max(p.z for p in pts)            # ombre vers l'est
    v = [p.y * math.sin(e) + p.z * math.cos(e) for p in pts]
    v0 = min(v) - .45 * math.sin(e); v1 = max(v) + .1
    W, Hv = x1 - x0, v1 - v0
    cam.data.sensor_fit = 'HORIZONTAL'; cam.data.ortho_scale = W
    cam.location = Vector(((x0 + x1) / 2, 0, 0)) + u * ((v0 + v1) / 2) - fw * 40; cam.rotation_euler = (math.pi / 2 - e, 0, 0)
    sc.render.resolution_x = max(8, round(W * PPU)); sc.render.resolution_y = max(8, round(Hv * PPU))
    sc.render.filepath = os.path.join(OUT, n + '.png')
    bpy.ops.render.render(write_still=True)
    dims = [max(p.x for p in pts) - min(p.x for p in pts), max(p.y for p in pts) - min(p.y for p in pts), max(p.z for p in pts)]
    info[n] = {'taille': [round(W * PPU), round(Hv / math.sin(e) * PPU)], 'dim': [round(d, 2) for d in dims]}
    print('vitrine', n, flush=True)
json.dump(info, open(os.path.join(OUT, 'vitrine.json'), 'w'))
