# Essai : un personnage de jeu fait entièrement par script (Blender 5.3, module bpy, sans écran).
# L'allumeur de réverbères : un seul maillage pesé sur un squelette, budget de 5 000 à 10 000 triangles.
# Usage : python allumeur.py <dossier de sortie> [vues: face,trois,dos,tete] [largeur] [échantillons]
import bpy, bmesh, math, random, sys, os
from mathutils import Vector as V, Matrix as M, Quaternion as Q
SORTIE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
VUES = (sys.argv[2] if len(sys.argv) > 2 else 'trois').split(',')
LARGE = int(sys.argv[3]) if len(sys.argv) > 3 else 600
ECH = int(sys.argv[4]) if len(sys.argv) > 4 else 32
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sin, cos, pi = math.sin, math.cos, math.pi
def mix(a, b, t): return a + (b - a) * t
def lisse(a, b, x):
    t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)

# ---------- matières ----------
def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x < .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def matiere(nom, coul, rug=.8, metal=0, grain=(40, .12), usure=None, emis=0, relief=.0, etire=None):
    m = bpy.data.materials.new(nom); nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if emis:
        b.inputs['Base Color'].default_value = srgb(coul)
        b.inputs['Emission Color'].default_value = srgb(coul); b.inputs['Emission Strength'].default_value = emis; return m
    co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); L(co.outputs['Object'], mp.inputs[0])
    if etire: mp.inputs['Scale'].default_value = etire
    def bruit(e, d=4):
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = e; n.inputs['Detail'].default_value = d; L(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
    def fonce(c, k): return [x * k for x in c[:3]] + [1]
    base = srgb(coul)
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
    r.color_ramp.elements[0].color = fonce(base, 1 - grain[1] * 2.2); r.color_ramp.elements[1].color = fonce(base, 1 + grain[1])
    L(bruit(grain[0]), r.inputs[0]); sortie = r.outputs[0]
    # grandes taches douces, pour casser l'aplat
    r2 = nt.nodes.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .35; r2.color_ramp.elements[1].position = .65
    r2.color_ramp.elements[0].color = (.72, .72, .8, 1); r2.color_ramp.elements[1].color = (1.08, 1.05, 1, 1); L(bruit(5, 2), r2.inputs[0])
    def melange(mode, a, bb, f=1.):
        x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode
        fs = [s for s in x.inputs if s.enabled]
        if hasattr(f, 'links'): L(f, fs[0])
        else: fs[0].default_value = f
        for s, val in ((fs[1], a), (fs[2], bb)):
            if hasattr(val, 'links'): L(val, s)
            else: s.default_value = val
        return [s for s in x.outputs if s.enabled][0]
    sortie = melange('MULTIPLY', sortie, r2.outputs[0])
    g = nt.nodes.new('ShaderNodeNewGeometry')
    if usure:   # arêtes éclaircies
        p = nt.nodes.new('ShaderNodeValToRGB'); p.color_ramp.elements[0].position = .52; p.color_ramp.elements[1].position = .62
        L(g.outputs['Pointiness'], p.inputs[0]); sortie = melange('MIX', sortie, srgb(usure), p.outputs[0])
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .08; ao.samples = 6
    ra = nt.nodes.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].color = (.3, .28, .36, 1); ra.color_ramp.elements[1].position = .8
    L(ao.outputs['AO'], ra.inputs[0]); sortie = melange('MULTIPLY', sortie, ra.outputs[0])
    L(sortie, b.inputs['Base Color'])
    if relief:
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = relief; bu.inputs['Distance'].default_value = .004
        L(bruit(grain[0] * 2), bu.inputs['Height']); L(bu.outputs[0], b.inputs['Normal'])
    return m
MT = {
    'laine':   matiere('laine', '2f5262', .92, grain=(60, .16), usure='5d8290', relief=.5),
    'cape':    matiere('cape', '223b4c', .92, grain=(60, .16), usure='4b6c7e', relief=.5),
    'doublure': matiere('doublure', 'c08a35', .85),
    'echarpe': matiere('echarpe', 'b4442c', .95, grain=(70, .2), relief=.8),
    'chapeau': matiere('chapeau', '2c2a33', .75, usure='5d5866', relief=.3),
    'peau':    matiere('peau', 'd89a78', .6, grain=(12, .06)),
    'nez':     matiere('nez', 'd07b62', .5, grain=(12, .06)),
    'poil':    matiere('poil', 'e4ddd0', .85, grain=(30, .1), etire=(3, 3, .6), relief=.6),
    'cuir':    matiere('cuir', '6b4229', .55, usure='a87449', relief=.35),
    'botte':   matiere('botte', '3d2a20', .5, usure='7a5338', relief=.35),
    'pantalon': matiere('pantalon', '5b5348', .95, relief=.5),
    'laiton':  matiere('laiton', 'c5923f', .32, .9, grain=(18, .16), usure='f0cf86'),
    'cuivre':  matiere('cuivre', 'b0643c', .34, .9, grain=(14, .2), usure='e8a57c'),
    'bois':    matiere('bois', '6a4a30', .7, grain=(20, .22), usure='9a7450', etire=(4, 4, .5), relief=.5),
    'oeil':    matiere('oeil', '15110f', .08, grain=(5, 0)),
    'reflet':  matiere('reflet', 'fff4dd', emis=1.5),
    'flamme':  matiere('flamme', 'ffb347', emis=26),
    'verre':   matiere('verre', 'ffc56b', emis=5),
    'allumette': matiere('allumette', 'e3c48d', .8), 'souffre': matiere('souffre', 'c23a2a', .6),
}

# ---------- squelette (face vers -Y, gauche du personnage en +X) ----------
OS = {'racine': ((0, 0, 0), (0, 0, .2), None),
      'bassin': ((0, 0, .78), (0, 0, .92), 'racine'), 'dos': ((0, 0, .92), (0, 0, 1.10), 'bassin'), 'torse': ((0, 0, 1.10), (0, 0, 1.32), 'dos'),
      'cou': ((0, 0, 1.32), (0, 0, 1.42), 'torse'), 'tete': ((0, 0, 1.42), (0, 0, 1.80), 'cou'),
      'basque': ((0, .14, .86), (0, .2, .5), 'bassin'),
      'echarpe1': ((.06, .12, 1.36), (.12, .2, 1.16), 'torse'), 'echarpe2': ((.12, .2, 1.16), (.15, .24, .92), 'echarpe1'),
      'perche': ((-.46, -.2, 0), (-.46, -.2, .4), 'racine')}
for c, s in (('G', 1), ('D', -1)):
    OS.update({f'cuisse.{c}': ((s * .1, 0, .78), (s * .115, -.015, .43), 'bassin'), f'tibia.{c}': ((s * .115, -.015, .43), (s * .12, .015, .1), f'cuisse.{c}'),
               f'pied.{c}': ((s * .12, .015, .1), (s * .13, -.15, .03), f'tibia.{c}'),
               f'epaule.{c}': ((s * .04, 0, 1.28), (s * .18, 0, 1.27), 'torse'), f'bras.{c}': ((s * .18, 0, 1.27), (s * .36, .01, 1.06), f'epaule.{c}'),
               f'avant.{c}': ((s * .36, .01, 1.06), (s * .53, -.03, .86), f'bras.{c}'), f'main.{c}': ((s * .53, -.03, .86), (s * .6, -.05, .775), f'avant.{c}')})
CROCHET = V((-.665, -.29, 1.955))
OS['lanterne'] = (tuple(CROCHET), tuple(CROCHET - V((0, 0, .2))), 'perche')
OS['flamme'] = (tuple(CROCHET - V((-.016, -.007, .3))), tuple(CROCHET - V((-.016, -.007, .2))), 'lanterne')
arm = bpy.data.armatures.new('squelette'); rig = bpy.data.objects.new('Squelette', arm); sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
for n, (a, b, p) in OS.items():
    e = arm.edit_bones.new(n); e.head = a; e.tail = b
    if p: e.parent = arm.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')

# ---------- construction ----------
PIECES = []
def objet(nom, pts, faces, mat, poids, lisse_=True, angle=50, epais=0, doublure=None):
    """poids : nom d'os, ou fonction (point) -> {os: poids}"""
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(p) for p in pts], [], faces)
    o = bpy.data.objects.new(nom, me); sc.collection.objects.link(o); me.materials.append(MT[mat])
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    if not epais: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    if epais:
        s = o.modifiers.new('ep', 'SOLIDIFY'); s.thickness = epais; s.offset = -1
        if doublure: me.materials.append(MT[doublure]); s.material_offset = 1
        dg = bpy.context.evaluated_depsgraph_get(); n = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me = n
    if lisse_:
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(angle))
    f = poids if callable(poids) else (lambda p: {poids: 1})
    gr = {}
    for v in me.vertices:
        w = f(v.co); t = sum(w.values())
        for b, x in w.items():
            if x > .004:
                if b not in gr: gr[b] = o.vertex_groups.new(name=b)
                gr[b].add([v.index], x / t, 'REPLACE')
    if poids == 'tete':
        for v in me.vertices: v.co = V((0, 0, 1.44)) + (v.co - V((0, 0, 1.44))) * 1.14
    PIECES.append(o); return o
def grille(n, m, f, ferme_u=True, bout=(False, False), retourne=False):
    """n points par anneau, m anneaux, f(i, j) -> point"""
    pts = [f(i, j) for j in range(m) for i in range(n)]; fa = []
    for j in range(m - 1):
        for i in range(n if ferme_u else n - 1):
            q = (j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i); fa.append(q[::-1] if retourne else q)
    if bout[0]: fa.append(tuple(range(n))[::-1])
    if bout[1]: fa.append(tuple((m - 1) * n + i for i in range(n)))
    return pts, fa
def tube(nom, chemin, rayons, mat, poids, seg=8, plat=1., haut=V((0, 0, 1)), bouts=(True, True), **k):
    """chemin : points ; rayons : r ou (ra, rb) par point ; repère transporté pour éviter les torsions"""
    P = [V(p) for p in chemin]; T = [(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized() for i in range(len(P))]
    h = V(haut); a = (h - T[0] * h.dot(T[0]))
    if a.length < .05: h = V((0, 1, 0)); a = h - T[0] * h.dot(T[0])
    a.normalize(); R = []
    for t in T: a = (a - t * a.dot(t)).normalized(); R.append((a.copy(), t.cross(a)))
    def f(i, j):
        r = rayons[j]; ra, rb = r if isinstance(r, tuple) else (r, r * plat); an = 2 * pi * i / seg
        return P[j] + R[j][0] * (cos(an) * ra) + R[j][1] * (sin(an) * rb)
    p, fa = grille(seg, len(P), f, bout=bouts); return objet(nom, p, fa, mat, poids, **k)
def tour(nom, prof, mat, poids, c=(0, 0), seg=12, bouts=(True, True), m=None, **k):
    """solide tourné : profil [(r, z)] ; m : matrice"""
    m = m or M.Identity(4)
    p, fa = grille(seg, len(prof), lambda i, j: m @ V((c[0] + cos(2 * pi * i / seg) * prof[j][0], c[1] + sin(2 * pi * i / seg) * prof[j][0], prof[j][1])), bout=bouts)
    return objet(nom, p, fa, mat, poids, **k)
def boule(nom, c, r, mat, poids, seg=10, an=6, m=None, defo=None, **k):
    m = m or M.Identity(4); c = V(c)
    def f(i, j):
        ph = pi * j / (an - 1); u = V((sin(ph) * cos(2 * pi * i / seg), sin(ph) * sin(2 * pi * i / seg), -cos(ph)))
        p = V((u.x * r[0], u.y * r[1], u.z * r[2]))
        return c + m @ (defo(p, u) if defo else p)
    p, fa = grille(seg, an, f); return objet(nom, p, fa, mat, poids, **k)
def boite(nom, c, d, mat, poids, m=None, ch=.2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = V((v.co.x * d[0], v.co.y * d[1], v.co.z * d[2]))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(d) * ch, segments=1, affect='EDGES')
    m = m or M.Identity(4); p = [V(c) + m @ v.co for v in bm.verts]; bm.verts.index_update()
    fa = [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free()
    return objet(nom, p, fa, mat, poids, angle=30)

# ----- manteau : rayon en fonction de l'angle et de la hauteur (sert aussi aux sangles) -----
PROF = [(1.345, .085, .085), (1.31, .14, .115), (1.27, .185, .135), (1.18, .2, .155), (1.06, .2, .165), (.95, .188, .158), (.9, .188, .158), (.82, .215, .185), (.7, .25, .22), (.57, .285, .25), (.44, .315, .28)]
def rayon(z):
    for (z0, a, b), (z1, c, d) in zip(PROF, PROF[1:]):
        if z >= z1: t = (z0 - z) / (z0 - z1); t = max(t, 0); return mix(a, c, t), mix(b, d, t)
    return PROF[-1][1:]
def pt_manteau(an, z, ep=0):
    a, b = rayon(z); k = lisse(.92, .44, z) if z < .92 else 0; k = lisse(0, 1, (.92 - z) / .48) if z < .92 else 0
    pli = 1 + k * .075 * cos(6 * an + .7) + k * .03 * cos(5 * an + 2)
    return V((cos(an) * (a * pli + ep), sin(an) * (b * pli + ep), z))
def w_tronc(p):
    z = p.z
    if z > 1.1: t = lisse(1.06, 1.2, z); w = {'torse': t, 'dos': 1 - t}
    else: t = lisse(.86, 1.0, z); w = {'dos': t, 'bassin': 1 - t}
    if z < .84:
        k = lisse(.84, .5, z) if False else 1 - lisse(.46, .84, z)
        g = lisse(-.09, .09, p.x); ar = lisse(.02, .16, p.y)
        w = {'bassin': 1 - .72 * k, 'cuisse.G': .72 * k * g * (1 - ar * .75), 'cuisse.D': .72 * k * (1 - g) * (1 - ar * .75), 'basque': .72 * k * ar * .75}
    return w
def w_epaules(p):
    w = w_tronc(p); s = abs(p.x); c = 'G' if p.x > 0 else 'D'; k = lisse(.1, .27, s) * .97
    if p.z > 1.0 and k > 0: w = {b: x * (1 - k) for b, x in w.items()}; w[f'bras.{c}'] = k * .82; w[f'epaule.{c}'] = k * .18
    return w
NA = 27
def f_manteau(i, j):
    z = PROF[j][0]; o = .03 + .42 * lisse(0, 1, (.92 - z) / .48) if z < .92 else .0
    an = -pi / 2 + o + (2 * pi - 2 * o) * i / (NA - 1)
    p = pt_manteau(an, z)
    if j == len(PROF) - 1: p.z += .02 * cos(6 * an + .7) + .05 * max(0, -sin(an)) ** 3
    return p
p, f = grille(NA, len(PROF), f_manteau, ferme_u=False, retourne=True)
objet('manteau', p, f, 'laine', w_tronc, epais=.014, doublure='doublure')
# revers dorés de l'ouverture, boutons, ceinture, baudrier
for i, z in enumerate((1.12, 1.045, .975)):
    q = pt_manteau(-pi / 2 + .24, z, .004); tour(f'bouton{i}', [(.0145, 0), (.0145, .006), (.008, .011)], 'laiton', w_tronc, seg=8, m=M.Translation(q) @ M.Rotation(pi / 2, 4, 'X'), bouts=(False, True))
def sangle(nom, zf, larg, ep, mat, seg=28):
    def g(i, j):
        an = 2 * pi * i / seg; z = zf(an); dz, e = ((-larg, -.004), (-larg, ep), (larg, ep), (larg, -.004))[j]; return pt_manteau(an, z + dz, e)
    p, fa = grille(seg, 4, g); return objet(nom, p, fa, mat, w_tronc, angle=30)
sangle('ceinture', lambda a: .915, .021, .012, 'cuir')
sangle('baudrier', lambda a: 1.07 + .135 * cos(a), .015, .009, 'cuir')
bo = pt_manteau(-pi / 2, .915, .017)
for dx, dz, sx, sz in ((-.026, 0, .008, .056), (.026, 0, .008, .056), (0, .024, .06, .008), (0, -.024, .06, .008)): boite('boucle', bo + V((dx, 0, dz)), (sx, .009, sz), 'laiton', w_tronc)
for an, s in ((-.55, 1.), (-2.62, .85)):   # sacoches
    q = pt_manteau(an, .87, .035); m = M.Rotation(an + pi / 2, 4, 'Z')
    boite('sacoche', q, (.095 * s, .05, .1 * s), 'cuir', w_tronc, m); boite('rabat', q + V((0, 0, .03 * s)) + m @ V((0, -.007, 0)), (.102 * s, .056, .05 * s), 'botte', w_tronc, m)
    boite('fermoir', q + m @ V((0, -.037, .004)), (.016, .008, .022), 'laiton', w_tronc, m)
# ----- pèlerine -----
PC = [(1.375, .088, .088), (1.355, .115, .11), (1.335, .185, .145), (1.298, .272, .185), (1.23, .345, .215), (1.15, .385, .238)]
NC = 24
def f_cape(i, j):
    z, a, b = PC[j]; an = 2 * pi * i / NC; k = max(0, (j - 2) / 3); r = 1 + k * .045 * cos(6 * an)
    return V((cos(an) * a * r, sin(an) * b * r, z + (.024 * cos(6 * an) * (j == 5)) - .02 * k * abs(cos(an)) ** 2))
p, f = grille(NC, 6, f_cape, retourne=True); objet('pelerine', p, f, 'cape', w_epaules, epais=.013, doublure='doublure')
# ----- bras, mains -----
def w_bras(c):
    A, B, C = (V(OS[f'{n}.{c}'][0]) for n in ('bras', 'avant', 'main'))
    def w(p):
        ax = (B - A).normalized(); ay = (C - B).normalized(); d1 = (p - B).dot((ax + ay).normalized()); t = lisse(-.045, .045, d1)
        d2 = (p - C).dot(ay); h = lisse(-.01, .02, d2)
        return {f'bras.{c}': 1 - t, f'avant.{c}': t * (1 - h), f'main.{c}': t * h}
    return w
for c, s in (('G', 1), ('D', -1)):
    A, B, C, D = V(OS[f'bras.{c}'][0]), V(OS[f'avant.{c}'][0]), V(OS[f'main.{c}'][0]), V(OS[f'main.{c}'][1]); w = w_bras(c)
    ch = [A.lerp(B, t) for t in (-.12, .25, .6, .84)] + [B] + [B.lerp(C, t) for t in (.18, .5, .8)]
    tube('manche', ch, [.04, .058, .064, .067, .07, .067, .066, .064], 'laine', w, seg=10, bouts=(False, False))
    dc = (C - B).normalized()
    tube('revers', [C - dc * .075, C - dc * .07, C - dc * .004, C - dc * .002, C - dc * .012], [.058, .078, .082, .074, .05], 'cape', f'avant.{c}', seg=12, bouts=(False, True))
    tube('lisere', [C - dc * .068, C - dc * .066, C - dc * .056, C - dc * .054], [.07, .082, .083, .07], 'doublure', f'avant.{c}', seg=12, bouts=(False, False))
    # main : d vers les doigts, pp la paume, th le pouce (axe de prise)
    d = (D - C).normalized(); th = V((0, -1, 0)); th = (th - d * th.dot(d)).normalized(); pp = th.cross(d) * s
    if pp.x * s > 0: pp = -pp
    mk = f'main.{c}'; prise = c == 'D'
    def L(a, b, e): return C + d * a + pp * b + th * e
    tube('paume', [L(-.03, 0, 0), L(.0, 0, 0), L(.03, .0, .002), L(.062, .002, .002), L(.082, .008, 0)], [(.028, .024), (.032, .025), (.046, .023), (.05, .023), (.044, .017)], 'cuir', mk, seg=8, haut=th)
    rc = .037 if prise else .046; cd, cp = .068, .043 if prise else .05
    for k in range(4):
        e = .037 - k * .0245; R = rc - (.003 if k == 3 else 0); fin = 3.5 if prise else 2.2
        ch = [L(cd + R * sin(a), cp - R * cos(a), e) for a in [.35 + (fin - .35) * t / 4 for t in range(5)]]
        tube('doigt', ch, [.0125, .0135, .0128, .0118, .007], 'cuir', mk, seg=5, haut=th)
    ch = [L(.012, .012, .03), L(.03, .034, .052), L(.052, .058 if not prise else .066, .056), L(.075, .07 if not prise else .08, .05)]
    tube('pouce', ch, [.015, .0165, .015, .008], 'cuir', mk, seg=6)
    if prise: PRISE = (L(cd, cp, 0), d, pp, th)
# ----- jambes, bottes -----
for c, s in (('G', 1), ('D', -1)):
    A, B, C = V(OS[f'cuisse.{c}'][0]), V(OS[f'tibia.{c}'][0]), V(OS[f'pied.{c}'][0])
    def w(p, B=B, c=c): t = lisse(.38, .48, p.z); return {f'cuisse.{c}': t, f'tibia.{c}': 1 - t}
    tube('jambe', [A + V((0, 0, .04)), A.lerp(B, .5), A.lerp(B, .86), B, B.lerp(C, .15), B.lerp(C, .4)], [.09, .085, .077, .078, .08, .084], 'pantalon', w, seg=10, haut=V((0, -1, 0)), bouts=(False, False))
    def wb(p, c=c): t = lisse(.07, .15, p.z) if p.y > -.05 else 0; return {f'tibia.{c}': t, f'pied.{c}': 1 - t}
    x = s * .122
    tube('tige', [(x, .012, .09), (x, .014, .16), (x, .008, .25), (x, .0, .31), (x, 0, .315), (x, 0, .3)], [(.062, .058), (.063, .057), (.074, .068), (.088, .084), (.08, .076), (.06, .06)], 'botte', wb, seg=12, haut=V((0, -1, 0)), bouts=(False, True))
    tube('bord', [(x, 0, .278), (x, 0, .281), (x, 0, .318), (x, 0, .322)], [(.082, .078), (.096, .091), (.099, .094), (.086, .082)], 'cuir', wb, seg=12, haut=V((0, -1, 0)), bouts=(False, True))
    # pied : anneaux de l'arrière vers la pointe
    AN = [(.075, .035, .055, .05), (.06, .052, .062, .062), (.0, .058, .066, .066), (-.07, .062, .058, .055), (-.13, .071, .053, .05), (-.18, .066, .046, .043), (-.215, .04, .034, .03)]
    def fp(i, j):
        y, lx, h, zc = AN[j]; a = 2 * pi * i / 12; z = zc + .008 + sin(a) * h; return V((x + s * .006 * j + cos(a) * lx, y, max(.022, z)))
    p, f = grille(12, 7, fp, bout=(True, True)); objet('pied', p, f, 'botte', wb)
    def fs(i, j):
        a = 2 * pi * i / 12; yy = -.07 + sin(a) * .158; l = .074 if sin(a) < 0 else .064; return V((x + s * .018 * (sin(a) < 0) * -sin(a) + cos(a) * l * (1.02 if abs(sin(a)) < .9 else 1), yy, (.0, .026)[j]))
    p, f = grille(12, 2, fs, bout=(True, True)); objet('semelle', p, f, 'cuir', wb, angle=30)
# ----- tête -----
CT = V((0, -.012, 1.585))
def crane(p, u):
    p = p.copy()
    if u.z < 0: p.x *= 1 - .22 * (-u.z) ** 1.5; p.y -= .012 * -u.z
    if u.y < 0: p.y *= .93
    return p
boule('crane', CT, (.138, .145, .175), 'peau', 'tete', seg=16, an=10, defo=crane)
tube('cou', [(0, .01, 1.3), (0, .005, 1.4), (0, 0, 1.47)], [.062, .058, .065], 'peau', lambda p: {'cou': 1 - lisse(1.38, 1.46, p.z), 'tete': lisse(1.38, 1.46, p.z)}, seg=10, bouts=(False, False))
boule('nez', (0, -.163, 1.578), (.037, .044, .034), 'nez', 'tete', seg=10, an=7, defo=lambda p, u: V((p.x * (1.1 if u.z < 0 else .75), p.y * (1 if u.z < .3 else .7), p.z)))
for s in (1, -1):
    boule('oeil', (s * .052, -.1335, 1.622), (.0175, .013, .021), 'oeil', 'tete', seg=10, an=7)
    boule('reflet', (s * .052 + .006, -.1462, 1.6275), (.0042, .003, .0042), 'reflet', 'tete', seg=5, an=4)
    # paupières : calottes au-dessus et poches dessous
    boule('paupiere', (s * .052, -.131, 1.631), (.0245, .0165, .018), 'peau', 'tete', seg=8, an=5, m=M.Rotation(s * -.18, 4, 'Y'))
    boule('poche', (s * .053, -.13, 1.6), (.023, .013, .009), 'nez', 'tete', seg=8, an=5, m=M.Rotation(s * .15, 4, 'Y'))
    tube('sourcil', [(s * .018, -.146, 1.652), (s * .04, -.153, 1.665), (s * .068, -.142, 1.667), (s * .1, -.113, 1.648), (s * .118, -.1, 1.63)], [.008, .015, .0165, .011, .003], 'poil', 'tete', seg=6)
    boule('oreille', (s * .142, .012, 1.6), (.016, .03, .042), 'nez', 'tete', seg=8, an=6, m=M.Rotation(s * .2, 4, 'Z'))
    # moustache : trois mèches par côté
    for k, (dz, l, r) in enumerate(((0, 1, .024), (-.018, .82, .021), (.012, .7, .016))):
        tube('moustache', [(s * .003, -.163, 1.541 + dz * .5), (s * .04, -.169 + k * .004, 1.532 + dz), (s * .085 * l, -.146 + k * .003, 1.513 + dz), (s * .128 * l, -.112, 1.517 + dz * 1.3), (s * .152 * l, -.09, 1.54 + dz * 1.8)], [r * .75, r, r * .85, r * .5, .002], 'poil', 'tete', seg=6)
    # favoris et cheveux
    for k in range(4):
        a = .3 + k * .4; q = V((s * cos(a) * .142, sin(a) * .15 - .012, 1.64)); n = V((s * cos(a), sin(a), 0))
        tube('meche', [q, q + n * .014 + V((0, 0, -.045)), q + n * .012 + V((0, .004, -.1)), q + n * (.034) + V((0, .01, -.15 + .012 * (k % 2)))], [(.03, .014), (.038, .02), (.032, .018), (.004, .003)], 'poil', 'tete', seg=5, haut=n.cross(V((0, 0, 1))))
    for k in (0, 2):
        q = V((s * (.128 - .008 * k), -.02 - .034 * k, 1.545 - .022 * k)); tube('favori', [q + V((0, .008, .06)), q + V((s * .006, 0, .01)), q + V((s * .004, -.012, -.035)), q + V((-s * .016, -.03, -.085))], [(.02, .012), (.03, .02), (.026, .019), .003], 'poil', 'tete', seg=6, haut=V((0, 1, 0)))
def f_chev(i, j):
    a = -.28 + (pi + .56) * i / 14; z = (1.72, 1.66, 1.6, 1.53, 1.485)[j]; k = (1.02, 1.09, 1.1, 1.0, .86)[j]; c = .012 * cos(6 * a) * (j > 2)
    return V((cos(a) * .138 * k, sin(a) * .146 * k - .008, z + c))
p, f = grille(15, 5, f_chev, ferme_u=False); objet('cheveux', p, f, 'poil', 'tete')
# barbe : grosses mèches superposées
for (x, z, l, r) in ((-.062, 1.5, .1, .03), (.062, 1.5, .1, .03), (-.033, 1.495, .14, .034), (.033, 1.495, .135, .034), (0, 1.5, .17, .038)):
    y = -.118 - .02 * (1 - abs(x) / .07)
    tube('barbe', [(x, y + .02, z + .015), (x * 1.05, y - .012, z - .015), (x * .95, y - .022, z - l * .5), (x * .5 + .008, y - .012, z - l)], [r * .7, r, r * .8, .004], 'poil', 'tete', seg=6)
# ----- chapeau : haut-de-forme cabossé, un peu penché -----
MC = M.Translation((0, .005, 1.69)) @ M.Rotation(.13, 4, 'Y') @ M.Rotation(-.1, 4, 'X')
def courbe(p): p = p.copy(); k = max(0, p.z); p.x += .55 * k * k; p.y += .35 * k * k; return MC @ p
NB = 20
BR = [(.13, 0), (.2, .0), (.252, .012), (.262, .02), (.256, .03), (.2, .017), (.146, .016)]
def f_bord(i, j):
    a = 2 * pi * i / NB; r, z = BR[j]; k = max(0, (r - .15) / .11); return courbe(V((cos(a) * r * 1.0, sin(a) * r * .96, z + k * (.05 * cos(a) ** 2 - .022 * sin(a) ** 2) + k * .006 * sin(3 * a))))
p, f = grille(NB, 7, f_bord, bout=(True, False)); objet('bord_chapeau', p, f, 'chapeau', 'tete')
CO = [(.148, .012), (.142, .05), (.137, .12), (.142, .2), (.156, .262), (.16, .27), (.153, .278), (.09, .262), (.03, .256)]
def f_col(i, j):
    a = 2 * pi * i / 20; r, z = CO[j]; b = 1 - .1 * math.exp(-((a - 5.2) / .5) ** 2) * (2 < j < 5) ; return courbe(V((cos(a) * r * b, sin(a) * r * b, z + (.012 * sin(2 * a + 1) if j > 3 else 0))))
p, f = grille(20, 9, f_col, bout=(False, True)); objet('calotte', p, f, 'chapeau', 'tete')
RU = [(.14, .018), (.155, .02), (.15, .062), (.136, .064)]
p, f = grille(20, 4, lambda i, j: courbe(V((cos(2 * pi * i / 20) * RU[j][0], sin(2 * pi * i / 20) * RU[j][0], RU[j][1])))); objet('ruban', p, f, 'echarpe', 'tete', angle=30)
for k, (a, inc) in enumerate(((-.75, .22), (-.62, .05), (-.49, -.14))):   # allumettes glissées dans le ruban
    q = V((cos(a) * .16, sin(a) * .16, .03)); u = V((-sin(a) * inc, cos(a) * inc, 1)).normalized()
    tube('allumette', [courbe(q), courbe(q + u * .1)], [.0055, .0055], 'allumette', 'tete', seg=5); e = courbe(q + u * .108); boule('souffre', e, (.0095, .0095, .013), 'souffre', 'tete', seg=6, an=5)
# ----- écharpe -----
for k, (z, r, rr, inc) in enumerate(((1.385, .112, .037, .0), (1.425, .102, .034, .14))):
    ch = [(cos(a) * r, sin(a) * r * 1.02 - .008, z + sin(a) * .018 + inc * .12 * cos(a)) for a in [2 * pi * i / 14 for i in range(14)]]
    def fe(i, j, ch=ch, rr=rr):
        c = V(ch[j % 14]); n = V((c.x, c.y, 0)).normalized(); a = 2 * pi * i / 7; q = rr * (1 + .1 * cos(j * 2.4)); return c + n * cos(a) * q * .85 + V((0, 0, sin(a) * q))
    p, f = grille(7, 15, fe); objet('tour_cou', p, f, 'echarpe', lambda p: {'torse': .5, 'cou': .5})
def w_ech(p): t = lisse(1.2, 1.12, p.z) if False else 1 - lisse(1.1, 1.22, p.z); return {'echarpe1': 1 - t, 'echarpe2': t}
tube('pan', [(.05, .1, 1.41), (.085, .165, 1.38), (.115, .24, 1.29), (.13, .275, 1.17), (.15, .3, 1.04), (.165, .32, .92)], [(.03, .02), (.045, .018), (.055, .013), (.058, .011), (.062, .011), (.066, .01)], 'echarpe', w_ech, seg=8, haut=V((1, 0, 0)))
for k in range(5): x = .112 + k * .027; tube('frange', [(x, .319 + .004 * (k % 2), .925), (x + .004, .325, .875)], [.0095, .004], 'doublure', 'echarpe2', seg=4)
# ----- bidon d'huile dans le dos -----
cb = (-.03, .285)
tour('bidon', [(.0, .77), (.07, .77), (.092, .785), (.095, .8), (.095, 1.08), (.088, 1.1), (.05, 1.125), (.03, 1.13)], 'cuivre', w_tronc and 'dos', cb, 14, (False, True))
for z in (.82, 1.05): tour('cerclage', [(.09, z - .013), (.101, z - .011), (.101, z + .011), (.09, z + .013)], 'laiton', 'dos', cb, 14, (False, False), angle=30)
tour('goulot', [(.024, 1.12), (.024, 1.145), (.034, 1.147), (.034, 1.17), (.02, 1.176)], 'laiton', 'dos', cb, 10, (False, True), angle=30)
boite('jauge', (cb[0], cb[1] + .095, .935), (.03, .014, .15), 'laiton', 'dos'); boite('niveau', (cb[0], cb[1] + .101, .925), (.014, .01, .11), 'verre', 'dos')
boite('support', (cb[0], .19, .93), (.1, .05, .17), 'cuir', 'dos')
# ----- perche -----
X, Y = -.46, -.2
ch = [(X + .006 * sin(z * 5), Y + .006 * cos(z * 4), z) for z in (0, .25, .5, .75, 1.0, 1.25, 1.5, 1.75, 1.93)]
tube('perche', ch, [.017, .021, .019, .021, .02, .021, .019, .02, .019], 'bois', 'perche', seg=7)
tour('embout', [(.012, -.005), (.024, .01), (.027, .06), (.022, .066)], 'laiton', 'perche', (X, Y), 8, (True, False))
tour('douille', [(.021, 1.86), (.03, 1.865), (.03, 1.9), (.025, 1.91), (.025, 1.97), (.031, 1.98), (.02, 2.0)], 'laiton', 'perche', (X, Y), 8, (False, True), angle=35)
u = (V((CROCHET.x, CROCHET.y, 0)) - V((X, Y, 0))); lg = u.length; u.normalize()
ch = [V((X, Y, 1.98)) + u * a + V((0, 0, b)) for a, b in ((0, 0), (.0, .05), (.03, .11), (.09, .145), (.155, .13), (lg - .012, .075), (lg + .004, .0), (lg - .018, -.03), (lg - .045, -.018), (lg - .05, .004))]
tube('crochet', ch, [.013, .013, .0125, .012, .0115, .011, .0105, .01, .009, .011], 'laiton', 'perche', seg=6)
ch = [V((X, Y, 1.99)) + u * a + V((0, 0, b)) for a, b in ((.01, -.03), (.05, -.02), (.085, .02), (.09, .07), (.066, .085), (.05, .06))]
tube('volute', ch, [.009, .009, .008, .0075, .007, .009], 'laiton', 'perche', seg=5)
# ----- lanterne -----
lx, ly, lz = CROCHET.x + .018 * .91, CROCHET.y + .018 * .4, CROCHET.z; Z = lz - .37
for i in range(1):
    ch = [(lx + cos(a) * .024, ly, lz - .02 + sin(a) * .024) for a in [2 * pi * k / 10 for k in range(11)]]; tube('anneau', ch, [.0055] * 11, 'laiton', 'lanterne', seg=5, haut=V((0, 1, 0)), bouts=(False, False))
tour('toit', [(.012, Z + .33), (.02, Z + .32), (.02, Z + .3), (.04, Z + .285), (.05, Z + .262), (.095, Z + .225), (.099, Z + .212), (.07, Z + .208)][::-1], 'laiton', 'lanterne', (lx, ly), 6, (True, True), angle=35)
tour('socle', [(.05, Z), (.085, Z + .006), (.09, Z + .03), (.075, Z + .042), (.06, Z + .044)], 'laiton', 'lanterne', (lx, ly), 6, (True, True), angle=35)
for k in range(6):
    a = 2 * pi * k / 6; tube('montant', [(lx + cos(a) * .07, ly + sin(a) * .07, Z + .035), (lx + cos(a) * .082, ly + sin(a) * .082, Z + .215)], [.0075, .0075], 'laiton', 'lanterne', seg=4)
boule('flamme', (lx, ly, Z + .115), (.03, .03, .055), 'flamme', 'flamme', seg=8, an=7, defo=lambda p, u: V((p.x * (1 if u.z < 0 else (1 - u.z) ** .7 + .02), p.y * (1 if u.z < 0 else (1 - u.z) ** .7 + .02), p.z * (1.35 if u.z > 0 else .8))))
tour('bougie', [(.022, Z + .04), (.022, Z + .072), (.008, Z + .078)], 'allumette', 'lanterne', (lx, ly), 8, (False, True))

# ---------- un seul maillage pesé ----------
COMPTE = {}
for o in PIECES: k = o.name.split('.')[0]; COMPTE[k] = COMPTE.get(k, 0) + sum(len(q.vertices) - 2 for q in o.data.polygons)
bpy.ops.object.select_all(action='DESELECT')
for o in PIECES: o.select_set(True)
bpy.context.view_layer.objects.active = PIECES[0]; bpy.ops.object.join(); corps = bpy.context.object; corps.name = 'Allumeur'
corps.parent = rig; mo = corps.modifiers.new('squelette', 'ARMATURE'); mo.object = rig
corps.data.calc_loop_triangles()
print('PAR PIECE', sorted(((v, k) for k, v in COMPTE.items()), reverse=True)[:14])
print('TRIANGLES', len(corps.data.loop_triangles), 'sommets', len(corps.data.vertices), 'os', len(arm.bones))

# ---------- pose ----------
bpy.context.view_layer.objects.active = rig
P = rig.pose.bones
def tourne(n, axe, deg):
    """rotation dans le repère du monde, autour de la tête de l'os"""
    bpy.context.view_layer.update(); b = P[n]; h = b.matrix.translation.copy()
    b.matrix = M.Translation(h) @ M.Rotation(math.radians(deg), 4, axe) @ M.Translation(-h) @ b.matrix
def ik2(c, cible, coude):
    """bras à deux os : le poignet va en « cible », le coude vers « coude »"""
    bpy.context.view_layer.update(); a, b = P[f'bras.{c}'], P[f'avant.{c}']; A = a.matrix.translation.copy(); T = V(cible); l1, l2 = a.length, b.length
    d = T - A; D = min(d.length, l1 + l2 - .002); d.normalize(); x = (l1 * l1 - l2 * l2 + D * D) / (2 * D); h = math.sqrt(max(0, l1 * l1 - x * x))
    e = V(coude); e = (e - d * e.dot(d)).normalized(); K = A + d * x + e * h
    for os_, de, vers in ((a, A, K), (b, K, A + d * D)):
        bpy.context.view_layer.update(); y = (os_.matrix.to_3x3() @ V((0, 1, 0))).normalized(); q = y.rotation_difference((vers - de).normalized())
        os_.matrix = M.Translation(de) @ (q.to_matrix() @ os_.matrix.to_3x3()).to_4x4()
def main(c, d, th):
    """oriente la main : doigts vers d, pouce vers th"""
    s = 1 if c == 'G' else -1; bpy.context.view_layer.update(); b = P[f'main.{c}']
    r = arm.bones[f'main.{c}'].matrix_local.to_3x3(); d0 = (r @ V((0, 1, 0))).normalized(); t0 = V((0, -1, 0)); t0 = (t0 - d0 * t0.dot(d0)).normalized()
    d = V(d).normalized(); t = V(th); t = (t - d * t.dot(d)).normalized()
    F0 = M((d0, t0, d0.cross(t0))).transposed(); F = M((d, t, d.cross(t))).transposed(); R = F @ F0.transposed()
    b.matrix = M.Translation(b.matrix.translation) @ (R @ r).to_4x4()
    bpy.context.view_layer.update()
def saisir(z):
    """la main droite prend la perche à la hauteur z (le long de la perche)"""
    bpy.context.view_layer.update(); mp = P['perche'].matrix @ arm.bones['perche'].matrix_local.inverted(); pt = mp @ V((X, Y, z)); th = (mp.to_3x3() @ V((0, 0, 1)))
    d = V((-.25, -1, .1)); d = (d - th * d.dot(th)).normalized()
    p0, d0, pp0, t0 = PRISE; C = V(OS['main.D'][0]); pp = th.cross(d) * (1 if (t0.cross(d0)).dot(pp0) > 0 else -1)
    e = p0 - C; w = pt - (d * e.dot(d0) + pp * e.dot(pp0) + th * e.dot(t0)); ik2('D', w, (-.9, .5, -.5)); main('D', d, th)
def pose_salut():
    tourne('perche', 'Y', -4); tourne('perche', 'X', 3)
    P['bassin'].location = (0, 0, 0)
    tourne('bassin', 'Z', -6); tourne('dos', 'Y', 3); tourne('torse', 'Z', -8); tourne('torse', 'X', 4)
    tourne('cou', 'X', 4); tourne('tete', 'Z', 4); tourne('tete', 'Y', 7)
    tourne('cuisse.G', 'X', -9); tourne('tibia.G', 'X', 7); tourne('pied.G', 'X', 2); tourne('cuisse.D', 'X', 5); tourne('cuisse.G', 'Z', 12); tourne('cuisse.D', 'Z', -14); tourne('pied.D', 'X', -5)
    saisir(1.14)
    ik2('G', (.3, -.27, .98), (.9, .5, -.3)); main('G', (-.72, -.6, .02), (0, -.35, 1))
    tourne('echarpe1', 'Y', -14); tourne('echarpe2', 'Y', -12); tourne('echarpe2', 'X', 10)
# ---------- fin du modèle (animer.py reprend le script jusqu'ici) ----------
pose_salut(); bpy.context.view_layer.update()

# ---------- décor et lumière ----------
def sol():
    bm = bmesh.new()
    for ix in range(-9, 10):
        for iy in range(-9, 10):
            x = (ix + .5 * (iy % 2)) * .155; y = iy * .135
            if math.hypot(x, y) > .98: continue
            t = bmesh.ops.create_cube(bm, size=1)['verts']; h = random.uniform(-.012, .008); a = random.uniform(-.08, .08); sx, sy = random.uniform(.128, .143), random.uniform(.11, .123)
            for v in t: q = V((v.co.x * sx * (1 - .12 * (v.co.z > 0)), v.co.y * sy * (1 - .12 * (v.co.z > 0)), v.co.z * .08)); v.co = M.Rotation(a, 3, 'Z') @ q + V((x, y, -.045 + h))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.016, segments=3, affect='EDGES'); me = bpy.data.meshes.new('paves'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('paves', me); sc.collection.objects.link(o); me.materials.append(matiere('pave', '6d7078', .62, grain=(14, .2), usure='90949c', relief=.7))
    for p in me.polygons: p.use_smooth = True
    n0 = len(PIECES); tour('disque', [(1.05, -.2), (1.1, -.17), (1.1, -.07), (1.07, -.045), (.5, -.05)], 'chapeau', 'racine', seg=64); PIECES[n0].name = 'disque'
sol()
w = bpy.data.worlds.new('m'); sc.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = srgb('27364f'); w.node_tree.nodes['Background'].inputs[1].default_value = .9
fo = bpy.data.meshes.new('fond'); fo.from_pydata([(-30, 9, -8), (30, 9, -8), (30, 9, 20), (-30, 9, 20)], [], [(0, 1, 2, 3)])
def lampe(nom, typ, pos, vers, e, c, t=1.):
    l = bpy.data.lights.new(nom, typ); l.energy = e; l.color = srgb(c)[:3]; o = bpy.data.objects.new(nom, l); sc.collection.objects.link(o); o.location = pos
    if typ == 'AREA': l.size = t
    else: l.shadow_soft_size = t
    o.rotation_euler = (V(vers) - V(pos)).to_track_quat('-Z', 'Y').to_euler(); return o
ml = P['lanterne'].matrix @ arm.bones['lanterne'].matrix_local.inverted(); lf = ml @ V((lx, ly, Z + .12))
lampe('flamme', 'POINT', lf, (0, 0, 0), 48, 'ffa64d', .05)
lampe('cle', 'AREA', (2.2, -2.8, 3.2), (0, 0, 1), 260, 'dfe6ff', 1.8); lampe('contre', 'AREA', (1.6, 2.6, 2.8), (0, 0, 1.2), 330, '7fb0ff', 1.2); lampe('contre2', 'AREA', (-2.4, 2.2, 2.2), (0, 0, 1.2), 150, 'ff9a5c', 1.)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = ECH; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.resolution_x = LARGE; sc.render.resolution_y = int(LARGE * 4 / 3)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 70
for v in VUES:
    pos, vers, res = {'trois': ((1.2, -5.9, 1.75), (-.12, 0, 1.0), 0), 'face': ((-.1, -5.5, 1.3), (-.1, 0, 1.0), 0), 'dos': ((-1.9, 5.2, 1.9), (-.1, 0, 1.0), 0), 'tete': ((.35, -2.3, 1.72), (-.08, 0, 1.58), 0), 'mains': ((-.9, -2.2, 1.35), (-.2, -.1, 1.1), 0)}[v]
    cam.location = pos; cam.rotation_euler = (V(vers) - V(pos)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = os.path.join(SORTIE, f'allumeur-{v}.png'); bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SORTIE, 'allumeur.blend'))
