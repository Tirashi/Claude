# Monture des cavaliers : le petit cheval du Medieval Hexagon Pack (KayKit, CC0) retouché, articulé et animé dans Blender.
# <python avec bpy 5.3> outils/ages/cheval.py <dossier kaykit à plat> <dossier de sortie>   (specs/ages.md, « Cavalerie »)
# Repère de travail : celui du modèle d'origine (x côté, y haut, z avant) ; Blender = (x, -z, y) × K.
import bpy, bmesh, math, os, sys
from mathutils import Vector
W, S = sys.argv[1:3]; K = 3.6
pas = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
B = lambda x, y, z: Vector((x, -z, y)) * K
haut = lambda y: y + .3 * min(y, .17)          # jambes allongées de 30 %
tete = lambda y, z: pas(.40, .47, y + max(0, z - .27) * .9) if z > .03 else 0
def forme(x, y, z):                            # tête plus large, flancs un peu plus étroits
    t = tete(y, z); return B(x * (.9 + .75 * t * pas(.05, .3, z)), haut(y), z)
OS = {'corps': (None, .30, 0), 'cou': ('corps', .42, .12), 'queue': ('corps', .39, -.21)}
for c, x in (('g', 1), ('d', -1)):
    for n, z in (('av', .19), ('ar', -.19)): OS[f'{n}_{c}'] = ('corps', .24, z); OS[f'{n}_bas_{c}'] = (f'{n}_{c}', .095, z)
def poids(x, y, z):                            # x, y, z d'origine -> {os: poids}
    if z < -.17 and abs(x) < .036: return {'queue': pas(.42, .34, y) * .9 + .1 if y > .3 else 1}
    t = tete(y, z)
    if t: return {'cou': t, 'corps': 1 - t}
    if abs(z) > .1 and y < .27:
        c = 'g' if x > 0 else 'd'; n = 'av' if z > 0 else 'ar'; l = pas(.27, .165, y); b = pas(.115, .075, y); return {'corps': 1 - l, f'{n}_{c}': l * (1 - b), f'{n}_bas_{c}': l * b}
    return {'corps': 1}
def charger(f):
    avant = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(W, f)); o = next(o for o in bpy.data.objects if o not in avant and o.type == 'MESH'); b = bmesh.new(); b.from_mesh(o.data)
    for v in b.verts: v.co = Vector((v.co.x, v.co.z, -v.co.y))   # retour au repère d'origine
    m = o.data.materials[0]; bpy.data.objects.remove(o); return b, m
def morceau(b, garder):                        # sépare les îlots
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); vu = set()
    for v in list(b.verts):
        if v in vu: continue
        ile, pile = {v}, [v]
        while pile:
            for e in pile.pop().link_edges:
                for q in e.verts:
                    if q not in ile: ile.add(q); pile.append(q)
        vu |= ile
        if not garder(ile): bmesh.ops.delete(b, geom=list(ile), context='VERTS')
def coupe(b, co, no): bmesh.ops.bisect_plane(b, geom=list(b.verts) + list(b.edges) + list(b.faces), dist=1e-5, plane_co=co, plane_no=no)
class Cheval:
    def __init__(s, robe, criniere, sabot='#4a3b36'):
        bpy.ops.wm.read_factory_settings(use_empty=True); s.b, s.m = charger(robe + '.gltf'); s.crin = criniere; im = next(n.image for n in s.m.node_tree.nodes if n.type == 'TEX_IMAGE'); s.iw, s.ih = im.size; s.px = im.pixels[:]; s.uvs = {}
        morceau(s.b, lambda i: True); s.uv = s.b.loops.layers.uv.active; s.pw = {}
        for y in (.035, .075, .095, .115, .2, .235): coupe(s.b, (0, y, 0), (0, 1, 0))
        for z in (.1, -.1): coupe(s.b, (0, 0, z), (0, 0, 1))
        coupe(s.b, (0, .4, .385), (0, -.35, 1)); coupe(s.b, (0, .47, 0), (0, 1, 0))
        for v in s.b.verts:                    # l'oreille en bloc est rabaissée, deux vraies oreilles la remplacent
            if v.co.y > .58 and v.co.z > .33: v.co.y = .572; v.co.z = .335
        for f in s.b.faces:
            c = f.calc_center_median()
            if c.y < .035: s.teint([f], sabot)
            elif c.z - .35 * (c.y - .4) > .385: s.teint([f], '#5b4a45' if sabot != '#e8d9c5' else '#d9a79a')
            elif c.z < -.17 and max(abs(v.co.x) for v in f.verts) < .036: s.teint([f], criniere)
        s.base = s.b.copy(); s.fini(s.b); s.pieces = [s.b]
        for x in (1, -1): s.oreille(x); s.oeil(x)
        s.criniere()
    def couleur(s, h):
        if h not in s.uvs:
            c = [((int(h[i:i + 2], 16) / 255)) for i in (1, 3, 5)]; best = (9, 0, 0)
            for y in range(4, s.ih, 12):
                for x in range(4, s.iw, 12):
                    k = (y * s.iw + x) * 4; d = sum((s.px[k + i] - c[i]) ** 2 for i in range(3))
                    if d < best[0] and s.px[k + 3] > .9: best = (d, x, y)
            s.uvs[h] = ((best[1] + .5) / s.iw, (best[2] + .5) / s.ih); print(h, 'écart', round(best[0] ** .5, 3))
        return s.uvs[h]
    def teint(s, faces, h, b=None):
        uv = (b or s.b).loops.layers.uv.active
        for f in faces:
            for l in f.loops: l[uv].uv = s.couleur(h)
    def fini(s, b, w=None):                    # poids d'après la place d'origine, puis mise en forme
        s.pw[id(b)] = [w(v.co) if w else poids(*v.co) for v in b.verts]
        for v in b.verts: v.co = forme(*v.co)
    def solide(s, pts, faces, h, w='corps', brut=False):   # pts dans le repère d'origine (brut = sans la mise en forme de la tête)
        b = bmesh.new(); b.loops.layers.uv.new('UVMap'); V = [b.verts.new(p) for p in pts]
        for f in faces: b.faces.new([V[i] for i in f])
        bmesh.ops.recalc_face_normals(b, faces=b.faces); s.teint(b.faces, h, b); b.verts.index_update()
        s.pw[id(b)] = [w(v.co) if callable(w) else {w: 1} for v in b.verts]
        for v in b.verts: v.co = B(v.co.x, haut(v.co.y), v.co.z) if brut else forme(*v.co)
        s.pieces.append(b); return b
    def prisme(s, profil, x0, x1, h, w='corps', brut=True, serre=1):   # profil (y, z) épaissi entre x0 et x1
        n = len(profil); m = (sum(p[0] for p in profil) / n, sum(p[1] for p in profil) / n); P = [(x0, m[0] + (y - m[0]) * serre, m[1] + (z - m[1]) * serre) for y, z in profil] + [(x1, y, z) for y, z in profil]
        s.solide(P, [list(range(n)), list(range(n, 2 * n))] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)], h, w, brut)
    def boite(s, c, d, h, w='corps', a=0):
        P = [(sx * d[0], sy * d[1], sz * d[2]) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]; ca, sa = math.cos(a), math.sin(a)
        s.solide([(c[0] + x, c[1] + y * ca - z * sa, c[2] + y * sa + z * ca) for x, y, z in P], [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], h, w, True)
    def oreille(s, x):
        P = [(x * .018, .565, .30), (x * .056, .555, .30), (x * .056, .555, .335), (x * .018, .565, .335), (x * .042, .632, .325)]; s.solide(P, [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], s.crin, 'cou', True)
    def oeil(s, x):
        n = 10; c = (.497, .338); P = [(x * .0655, c[0] + .021 * math.cos(i * 2 * math.pi / n), c[1] + .0135 * math.sin(i * 2 * math.pi / n)) for i in range(n)] + [(x * .0745, c[0] + .015 * math.cos(i * 2 * math.pi / n), c[1] + .009 * math.sin(i * 2 * math.pi / n)) for i in range(n)]
        s.solide(P, [list(range(n)), list(range(n, 2 * n))] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)], '#23262e', 'cou', True)
    def criniere(s):                           # mèches épaisses le long de l'encolure
        L = [(.425, .055), (.47, .085), (.515, .125), (.555, .17), (.58, .225), (.59, .28), (.578, .325)]
        for i in range(6):
            (y, z), (y2, z2) = L[i], L[i + 1]; d = math.hypot(y2 - y, z2 - z); n = ((z2 - z) / d, -(y2 - y) / d)
            if n[0] < 0: n = (-n[0], -n[1])
            e = .042 if i < 5 else .03; p = [(y - n[0] * .03, z - n[1] * .03), (y2 - n[0] * .03, z2 - n[1] * .03), (y2 + n[0] * e * .75, z2 + n[1] * e * .75), (y + n[0] * e - (y2 - y) * .25, z + n[1] * e - (z2 - z) * .25)]
            s.prisme(p, -.026 - .003 * (i % 2), .026 + .003 * (i % 2), s.crin, lambda v: {'cou': pas(.40, .47, v.y), 'corps': 1 - pas(.40, .47, v.y)})
        s.prisme([(.59, .325), (.585, .37), (.52, .385), (.555, .345)], -.022, .022, s.crin, 'cou')
    def housse(s, garder, ep, h, liseré=None, bas=0):      # tissu ou métal : copie du corps, gonflée
        b = s.base.copy(); uv = b.loops.layers.uv.active
        for co, no in garder: bmesh.ops.bisect_plane(b, geom=list(b.verts) + list(b.edges) + list(b.faces), dist=1e-5, plane_co=co, plane_no=no, clear_inner=True)
        if liseré: coupe(b, (0, bas, 0), (0, 1, 0))
        bmesh.ops.delete(b, geom=[f for f in b.faces if f.calc_center_median().z < -.17 and max(abs(v.co.x) for v in f.verts) < .036], context='FACES'); b.normal_update()
        s.teint(b.faces, h, b)
        if liseré: s.teint([f for f in b.faces if f.calc_center_median().y < bas], liseré, b)
        N = [v.normal.copy() for v in b.verts]; b.verts.index_update(); s.pw[id(b)] = [poids(*v.co) for v in b.verts]
        for v, n in zip(b.verts, N): v.co = forme(*(v.co + n * ep))
        s.pieces.append(b)
    def tapis(s, h, liseré):                   # la couverture de selle d'origine
        b, _ = charger('horse_red_accent.gltf'); morceau(b, lambda i: max(v.co.y for v in i) < .45); s.teint(b.faces, h, b)
        if liseré: coupe(b, (0, .245, 0), (0, 1, 0)); s.teint([f for f in b.faces if f.calc_center_median().y < .245], liseré, b)
        s.fini(b, lambda c: {'corps': 1}); s.pieces.append(b)
    def selle(s, cuir='#7a4a34', metal='#c9ccd6', paquet=None):
        s.prisme([(.415, -.125), (.415, .05), (.47, .055), (.445, .02), (.44, -.07), (.485, -.12), (.48, -.14)], -.055, .055, cuir)
        for x in (1, -1):
            s.prisme([(.43, -.085), (.43, .02), (.375, .005), (.375, -.07)], x * .098, x * .139, cuir)
            s.boite((x * .146, .335, .022), (.004, .05, .008), cuir); s.boite((x * .16, .28, .022), (.024, .006, .022), metal); s.boite((x * .16, .297, .045), (.022, .02, .004), metal); s.boite((x * .16, .297, -.001), (.022, .02, .004), metal)
        if paquet: n = 8; s.solide([(x, .465 + .034 * math.cos(i * math.pi / 4), -.185 + .034 * math.sin(i * math.pi / 4)) for x in (-.085, .085) for i in range(n)], [list(range(n)), list(range(n, 2 * n))] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)], paquet, 'corps', True)
    def bride(s, cuir='#5a3528'):
        for y, z, dy, dz, a in ((.435, .372, .052, .007, .35), (.52, .318, .06, .007, .25)):
            for x in (1, -1): s.boite((x * .069, y, z), (.004, dy, dz), cuir, 'cou', a)
        for x in (1, -1):
            s.boite((x * .07, .475, .352), (.004, .007, .035), cuir, 'cou', 0)
            P = []; A, Z = (x * .074, .425, .365), (x * .03, .475, .045)
            for k in range(6):
                t = k / 5; c = [A[i] + (Z[i] - A[i]) * t for i in range(3)]; c[1] -= .045 * math.sin(math.pi * t); c[0] += x * .03 * math.sin(math.pi * t); P += [(c[0] + a, c[1] + b, c[2]) for a, b in ((-.004, -.006), (.004, -.006), (.004, .006), (-.004, .006))]
            s.solide(P, [[0, 1, 2, 3], [20, 21, 22, 23]] + [[4 * k + i, 4 * k + (i + 1) % 4, 4 * k + 4 + (i + 1) % 4, 4 * k + 4 + i] for k in range(5) for i in range(4)], cuir, lambda v: {'cou': pas(.06, .3, v.z), 'corps': 1 - pas(.06, .3, v.z)}, True)
    def sortie(s, nom):
        a = bpy.data.armatures.new('cheval'); A = bpy.data.objects.new('cheval', a); bpy.context.scene.collection.objects.link(A); bpy.context.view_layer.objects.active = A; bpy.ops.object.mode_set(mode='EDIT')
        for n, (p, y, z) in OS.items():
            e = a.edit_bones.new(n); x = 0 if n in ('corps', 'cou', 'queue') else (.06 if n[-1] == 'g' else -.06); e.head = B(x, haut(y), z); e.tail = e.head + Vector((0, 0, .2)); e.roll = 0
            if p: e.parent = a.edit_bones[p]
        bpy.ops.object.mode_set(mode='OBJECT'); objs = []
        for b in s.pieces:
            me = bpy.data.meshes.new('peau'); b.verts.index_update(); pw = s.pw[id(b)]; assert len(pw) == len(b.verts), nom; b.to_mesh(me); o = bpy.data.objects.new('peau', me); bpy.context.scene.collection.objects.link(o); me.materials.append(s.m)
            if me.uv_layers: me.uv_layers[0].name = 'UVMap'
            for i, w in enumerate(pw):
                for k, q in w.items():
                    if q > 1e-3: (o.vertex_groups.get(k) or o.vertex_groups.new(name=k)).add([i], q, 'REPLACE')
            objs.append(o)
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; bpy.ops.object.shade_smooth_by_angle(angle=math.radians(28)); o.modifiers.new('os', 'ARMATURE').object = A; o.parent = A
        for t in list(o.modifiers):
            if t.type == 'NODES': o.modifiers.remove(t)
        gestes(A); bpy.ops.object.select_all(action='SELECT'); f = os.path.join(S, nom + '.glb')
        bpy.ops.export_scene.gltf(filepath=f, export_animation_mode='ACTIONS', export_force_sampling=True, export_optimize_animation_size=True, export_yup=True, export_image_format='AUTO'); print(nom, os.path.getsize(f) // 1024, 'Ko', sum(len(p.vertices) - 2 for p in o.data.polygons), 'triangles')
# Allures. Angles en radians autour de l'axe des côtés : jambe négatif = vers l'avant, corps positif = nez vers le bas.
def gestes(A):
    si = lambda t: math.sin(2 * math.pi * t); J = {'ar_g': 0, 'ar_d': .12, 'av_g': .47, 'av_d': .6}
    def galop(t):
        P = {'corps': (.10 * si(t + .05), 0, .30 * max(-.35, si(t + .78)) * .5), 'cou': (.16 * si(t + .5) + .1, 0, 0), 'queue': (.45 + .15 * si(t), .1 * si(t), 0)}
        for k, f in J.items(): a, c = k.split('_'); P[k] = (.72 * si(t + f) - (.08 if a == 'av' else -.05), 0, 0); P[f'{a}_bas_{c}'] = (.12 + 1.0 * max(0, si(t + f + .72)), 0, 0)
        return P
    def marche(t):
        P = {'corps': (.02 * si(2 * t), .025 * si(t), .02 * si(2 * t + .2)), 'cou': (.07 * si(2 * t + .3), 0, 0), 'queue': (.12, .15 * si(t), 0)}
        for k, f in {'ar_g': 0, 'av_g': .25, 'ar_d': .5, 'av_d': .75}.items(): a, c = k.split('_'); P[k] = (.36 * si(t + f), 0, 0); P[f'{a}_bas_{c}'] = (.55 * max(0, si(t + f + .74)), 0, 0)
        return P
    def attente(t): return {'corps': (.008 * si(t), 0, .008 * si(t)), 'cou': (.05 * si(t) + .22 * max(0, si(t * 1 + .6)) ** 3, .06 * si(t + .3), 0), 'queue': (.08, .22 * si(3 * t), 0), 'av_g': (-.25 * max(0, si(t + .1)) ** 6, 0, 0), 'av_bas_g': (.9 * max(0, si(t + .1)) ** 6, 0, 0)}
    def cabre(t):                              # se dresse, bat des antérieurs, retombe
        h = pas(0, .3, t) * (1 - pas(.62, .86, t)); r = -.72 * h + .1 * pas(.8, .88, t) * (1 - pas(.9, 1, t)); g = h * si(t * 4) * .35
        return {'corps': (r, 0, .52 * h), 'cou': (.35 * h, 0, 0), 'queue': (.5 * h + .1, 0, 0), 'ar_g': (-r, 0, 0), 'ar_d': (-r, 0, 0), 'av_g': (-.7 * h + g, 0, 0), 'av_d': (-.7 * h - g, 0, 0), 'av_bas_g': (1.3 * h - g, 0, 0), 'av_bas_d': (1.3 * h + g, 0, 0)}
    def chute(t):
        k = pas(.05, .55, t); reb = .06 * math.sin(math.pi * pas(.55, .8, t)); return {'corps': (.15 * math.sin(math.pi * k), (1.5 - reb) * k, -.8 * K / 3.6 * k ** 1.5), 'cou': (.25 * k, 0, 0), 'queue': (.1, 0, 0), 'av_g': (-.5 * k, 0, 0), 'av_d': (-.2 * k, 0, 0), 'ar_g': (.4 * k, 0, 0), 'ar_d': (.15 * k, 0, 0), 'av_bas_g': (.9 * k, 0, 0), 'ar_bas_g': (.5 * k, 0, 0)}
    bpy.context.scene.render.fps = 30; A.animation_data_create()
    for nom, f, n in (('Attente', attente, 120), ('Pas', marche, 32), ('Galop', galop, 16), ('Cabre', cabre, 48), ('Chute', chute, 32)):
        act = bpy.data.actions.new(nom); act.use_fake_user = True; A.animation_data.action = act
        for i in range(0, n + 1, 1 if n < 20 else 2):
            P = f(i / n)
            for b in A.pose.bones:
                b.rotation_mode = 'XYZ'; rx, ry, dy = P.get(b.name, (0, 0, 0)); b.rotation_euler = (rx, 0, ry); b.keyframe_insert('rotation_euler', frame=i)
                if b.name == 'corps': b.location = (0, dy, 0); b.keyframe_insert('location', frame=i)
    A.animation_data.action = bpy.data.actions['Attente']
def lance():                                   # lance de joute : fût conique, rondelle, pointe
    bpy.ops.wm.read_factory_settings(use_empty=True); L = [(-.75, .045), (-.45, .06), (-.44, .035), (-.12, .035), (-.11, .07), (.02, .17), (.05, .17), (.1, .075), (2.7, .035), (2.72, .055), (3.0, .0)]; n = 10; b = bmesh.new(); M = []
    for nom, c in (('bois', (.62, .40, .24, 1)), ('camp', (.62, .012, .02, 1)), ('metal', (.62, .65, .72, 1))): m = bpy.data.materials.new(nom); m.use_nodes = True; q = m.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value = c; q.inputs['Roughness'].default_value = .8; M.append(m)
    R = [[b.verts.new((r * math.cos(i * 2 * math.pi / n), -z, r * math.sin(i * 2 * math.pi / n))) for i in range(n)] for z, r in L]
    for k in range(len(L) - 1):
        for i in range(n): b.faces.new([R[k][i], R[k][(i + 1) % n], R[k + 1][(i + 1) % n], R[k + 1][i]]).material_index = 2 if k in (4, 5, 6, 8, 9) else (1 if k in (0, 1, 7) else 0)
    b.faces.new(R[0]).material_index = 1; bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.recalc_face_normals(b, faces=b.faces); me = bpy.data.meshes.new('lance'); b.to_mesh(me); [me.materials.append(m) for m in M]; bpy.context.scene.collection.objects.link(bpy.data.objects.new('lance', me)); bpy.ops.export_scene.gltf(filepath=os.path.join(S, 'lance.glb'), export_yup=True)
if __name__ == '__main__':
    os.makedirs(S, exist_ok=True)
    c = Cheval('horse_A', '#f3ead9', '#e8d9c5'); c.selle(); c.bride(); c.sortie('cheval-leger')
    c = Cheval('horse_C', '#3b3036'); c.tapis('#c8323c', '#f0e6d2'); c.selle(paquet='#c9b48e'); c.bride(); c.sortie('cheval-guerre')
    c = Cheval('horse_E', '#e9e4dc'); c.housse([((0, .125, 0), (0, 1, 0)), ((0, .47, 0), (0, -1, 0)), ((0, 0, .262), (0, 0, -1))], .013, '#c8323c', '#f0e6d2', .15); c.housse([((0, .44, .27), (0, .9, .45))], .009, '#aeb4c4'); c.selle('#5a3528'); c.bride('#8a8f9e'); c.sortie('cheval-caparacon')
    lance()
