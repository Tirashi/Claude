# Camion de chantier d'Usine 2D, rendu sous 8 directions (pas de repeinture : les 8 vues restent identiques).
# blender -b --python camion.py -- <dossier de sortie>
# Repère : x vers l'est, y vers le nord, z en haut ; 1 case = 1 unité. Direction k : 0 est, 1 sud-est, 2 sud… (sens horaire à l'écran).
import bpy, math, sys, os, json
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rendu as R

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '/tmp/camion'
R.PPU = 48; R.TAILLE = 4; R.SS = 3

R.debut()
M = R.materiaux()
B = R.boite
# châssis et roues (le camion regarde vers +x)
B('chassis', (0, 0, .2), (1.9, .62, .12), M['fer'])
for x in (-.62, -.25, .6):
    for y in (-.34, .34):
        o = R.cylindre('roue', (x, y, .16), .16, .14, M['caoutchouc'], v=16); o.rotation_euler = (math.pi / 2, 0, 0)
        o = R.cylindre('jante', (x, y * 1.06, .16), .07, .03, M['acier'], v=12); o.rotation_euler = (math.pi / 2, 0, 0)
# cabine jaune
B('cabine', (.6, 0, .55), (.55, .78, .6), M['jaune'])
B('pare-brise', (.88, 0, .66), (.02, .66, .26), M['vitre'])
for y in (-.392, .392): B('vitre-lat', (.62, y, .68), (.3, .01, .22), M['vitre'])
B('toit-cab', (.6, 0, .87), (.5, .72, .04), M['jaune'])
B('gyro', (.6, 0, .93), (.08, .08, .07), M['orange'])
B('pare-choc', (.9, 0, .27), (.06, .8, .1), M['danger'])
B('phare', (.93, -.28, .36), (.02, .1, .06), M['vitre'])
B('phare', (.93, .28, .36), (.02, .1, .06), M['vitre'])
# plateau chargé : caisses, poutrelles et petite grue
B('plateau', (-.4, 0, .31), (1.2, .8, .08), M['acier'])
for y in (-.39, .39): B('ridelle', (-.4, y, .4), (1.2, .03, .12), M['rouille'])
B('caisse', (-.65, -.15, .52), (.42, .38, .34), M['porte'])
B('caisse', (-.2, .18, .48), (.32, .3, .26), M['acier'])
for k in range(3): B('poutre', (-.35, -.05 + k * .1 - .25 + .25, .42 + k * .0), (.9, .07, .07), M['rouille'])
B('grue-pied', (.18, -.25, .55), (.1, .1, .45), M['jaune'])
o = B('grue-bras', (-.15, -.25, .8), (.75, .07, .07), M['jaune']); o.rotation_euler = (0, math.radians(-8), 0)

sc, cam = R._scene()
racine = bpy.data.objects.new('racine', None); sc.collection.objects.link(racine)
for o in R.OBJETS:
    if o.parent is None: o.parent = racine
from bpy_extras.object_utils import world_to_camera_view
os.makedirs(OUT, exist_ok=True)
info = {'elev': R.ELEV, 'ppu': R.PPU, 'ss': R.SS, 'taille': R.TAILLE}
v = world_to_camera_view(sc, cam, Vector((0, 0, 0)))
info['centre'] = [v.x * sc.render.resolution_x, (1 - v.y) * sc.render.resolution_y]
for k in range(8):
    racine.rotation_euler = (0, 0, -k * math.pi / 4)
    sc.render.filepath = os.path.join(OUT, 'camion-%d.png' % k)
    bpy.ops.render.render(write_still=True)
    print('rendu', k, flush=True)
json.dump(info, open(os.path.join(OUT, 'camion.json'), 'w'))
