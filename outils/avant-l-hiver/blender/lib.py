# Bibliothèque commune des modèles d'« Avant l'hiver » faits dans Blender.
# Repère du jeu : x = devant, y = haut, z = côté ; une case = 1 ; origine au centre de l'emprise, au sol.
# Converti en repère Blender par G(x, y, z) = (x, -z, y). Les pièces animées sont des enfants d'un vide nommé.
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix
ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, 'modeles')
os.makedirs(SORTIE, exist_ok=True)

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

# palette commune (style industriel : béton, bardage clair, acier, bleu de façade, jaune de sécurité)
PAL = dict(
    beton=('#9b9a93', .95), betonF=('#7d7c76', .95), betonC=('#b9b6ab', .95), asphalte=('#4b4d4f', .95),
    bardage=('#d9dcda', .45, .2), bleu=('#2f5f86', .45, .2), bleuF=('#24496a', .5, .2),
    acier=('#454a50', .5, .35), acierC=('#a3abb2', .42, .3), galva=('#b9bfc4', .4, .35),
    jaune=('#e2ad2b', .5), noir=('#1d2024', .6), toit=('#3a3d41', .9), toitC=('#80868b', .55, .25), caout=('#151618', .8),
    vitre=('#6f8ea3', .22, .25), lame=('#8d939a', .45, .3), blanc=('#f1f2ef', .5), peinture=('#e9e9e4', .7),
    rouge=('#c2452f', .55), orange=('#e2682a', .6), vert=('#4f7a5c', .5, .2), vertF=('#35553f', .55, .2),
    rouille=('#8a4b2c', .85, .3), brique=('#7e4232', .9), briqueF=('#5e3226', .9), cuivre=('#d58a52', .35, .25), cuivreFil=('#d0844c', .3, .3), laiton=('#cfa248', .35, .25),
    bois=('#b88a55', .8), bois2=('#8a6238', .8), boisF=('#5e4128', .85), carton=('#c49a62', .9), caisseB=('#3f6fa0', .6),
    inter=('#6b7076', .85), grille=('#25292d', .5, .3), creme=('#e6dcc3', .7), gris=('#7f858b', .6, .15),
    chaud=('#ffcf8a', .6, 0, '#ffb055', 2.5), braise=('#ff8a2a', .5, 0, '#ff5a10', 8.), cyan=('#6fe0ff', .3, 0, '#2ec8ff', 4.),
    feu=('#ff3b2a', .3, 0, '#ff2010', 6.), lampe=('#fff6d8', .3, 0, '#fff1c0', 5.), ecran=('#7fe3c0', .3, 0, '#3fe0a0', 2.5),
    # nature et matières
    ecorce=('#5a4130', .95), aiguilles=('#2f5530', .85), aiguillesC=('#476f36', .85), aiguillesF=('#203d26', .9),
    feuille=('#5b8a36', .8), feuilleF=('#3f6a2a', .85), feuilleC=('#7fa646', .8), herbe=('#5f8c3a', .9), herbeF=('#40692b', .9), herbeS=('#9aa654', .9),
    roche=('#77736c', .9), rocheC=('#8d887f', .9), rocheF=('#55524e', .92), rocheNue=('#6a645d', .9), mousse=('#55703a', .95),
    minFer=('#6c7f94', .55, .35), minCuivre=('#2fa08a', .5, .2), cuivreBrut=('#9a5a32', .55, .4), charbon=('#232427', .45, .1), calcaire=('#c4bca8', .9),
    # maquette 16 (semi-futuriste) : coque claire, graphite, accents et lumières
    coque=('#e7e5df', .42, .1), coqueF=('#c9c8c2', .45, .1), graphite=('#3b4046', .5, .3), bleuV=('#2f7fc8', .4, .1), sarcelle=('#2a9d8f', .45, .1),
    lumBleu=('#bfe6ff', .3, 0, '#5ab8ff', 3.), lumVerte=('#bff5d8', .3, 0, '#3fe08a', 3.),
    resine=('#c98a2a', .25), plastique=('#f6f3ea', .6),  # raffinerie (22/12)
    eauF=('#0f4f86', .08, .1), eauT=('#25a3b8', .1, .1), eauB=('#8fd6c4', .15, .1), matJ=('#e2b53c', .85), matO=('#cf7426', .85), matB=('#8a4a26', .9), silice=('#c3b9a6', .85), silF=('#a39880', .9), srcEau=('#1f8fb0', .08, .1), srcSol=('#c96f28', .85),# source chaude : eau profonde, turquoise, bord ; tapis de bactéries selon la chaleur ; croûte
    terre=('#5e4836', .95), sable=('#cdb98f', .95), eau=('#3e7e93', .15, .2),
)
MATS = {}
def mat(nom):
    if nom in MATS: return MATS[nom]
    v = PAL[nom]; h, rough = v[0], v[1]; metal = v[2] if len(v) > 2 else 0.
    m = bpy.data.materials.new(nom); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = lin(h); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if len(v) > 3:
        p.inputs['Emission Color'].default_value = lin(v[3]); p.inputs['Emission Strength'].default_value = v[4]
    MATS[nom] = m; return m
class _M(dict):
    def __missing__(self, k): return mat(k)
M = _M()
FONTE = [None]

def debut():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear(); M.clear(); FONTE[0] = None

def col(): return bpy.context.scene.collection
def G(x, y, z): return Vector((x, -z, y))
def _obj(bm, nom, m):
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nom, me); col().objects.link(o)
    if m is not None: me.materials.append(m if not isinstance(m, str) else M[m])
    return o
def bevel(o, w=.03, seg=1, angle=40):
    b = o.modifiers.new('bev', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(angle)
    return o
def _m(m): return M[m] if isinstance(m, str) else m
def enveloppe(pts, m, nom='enveloppe', bev=0):
    """volume convexe passant par des points du jeu (coins, nez en coin, ailettes inclinées)"""
    bm = bmesh.new(); vs = [bm.verts.new(G(*q)) for q in pts]
    bmesh.ops.convex_hull(bm, input=vs); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = _obj(bm, nom, _m(m))
    if bev: bevel(o, bev)
    return o
def ailette(x, c, p0, p1, e, m, nom='ailette'):
    """plaque de corde c (le long de x), de la racine p0 = (y, z) au bout p1, épaisseur e"""
    dy, dz = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dy, dz) or 1; ny, nz = -dz / L * e / 2, dy / L * e / 2
    pts = [(xx, p[0] + s_ * ny, p[1] + s_ * nz) for xx in (x - c / 2, x + c / 2) for p in (p0, p1) for s_ in (-1, 1)]
    return enveloppe(pts, m, nom)

def box(w, h, d, x, y, z, m, bev=.02, nom='boite', ry=0, seg=1):
    """boîte de w (x) × h (y) × d (z), posée sur y ; ry = rotation autour de la verticale"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * w, -v.co.z * d, v.co.y * h + h / 2))
    o = _obj(bm, nom, _m(m)); o.location = G(x, y, z); o.rotation_euler[2] = ry
    if bev: bevel(o, min(bev, w / 2.2, h / 2.2, d / 2.2), seg)
    return o
def cyl(r, h, x, y, z, m, seg=20, bev=.012, nom='cyl', axe='y', r2=None, lisse=True, ouvert=False):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=not ouvert, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    for v in bm.verts: v.co.z += h / 2
    o = _obj(bm, nom, _m(m)); o.location = G(x, y, z)
    if axe == 'x': o.rotation_euler = (0, math.pi / 2, 0)
    if axe == 'z': o.rotation_euler = (math.pi / 2, 0, 0)
    if bev: bevel(o, bev, 1, 30)
    if lisse:
        for f in o.data.polygons: f.use_smooth = True
    return o
def sphere(r, x, y, z, m, seg=16, anneaux=8, nom='sphere', ech=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=anneaux, radius=r)
    o = _obj(bm, nom, _m(m)); o.location = G(x, y, z); o.scale = (ech[0], ech[2], ech[1])
    for f in o.data.polygons: f.use_smooth = True
    return o
def tore(R, r, x, y, z, m, seg=32, segp=8, nom='tore', axe='y'):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=segp, location=G(x, y, z))
    o = bpy.context.active_object; o.name = nom; o.data.materials.append(_m(m))
    if axe == 'x': o.rotation_euler = (0, math.pi / 2, 0)
    if axe == 'z': o.rotation_euler = (math.pi / 2, 0, 0)
    for f in o.data.polygons: f.use_smooth = True
    return o
def poutre(a, b, w, h, m, nom='poutre', bev=0):
    """profilé rectangulaire de a à b (points du jeu), section w × h"""
    A, B_ = G(*a), G(*b); d = B_ - A; L = d.length
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * w, v.co.y * h, v.co.z * L + L / 2))
    o = _obj(bm, nom, _m(m)); o.location = A
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    if bev: bevel(o, bev)
    return o
def barre(a, b, r, m, seg=8, nom='barre'):
    """tube droit de a à b"""
    A, B_ = G(*a), G(*b); d = B_ - A; L = d.length
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=L)
    for v in bm.verts: v.co.z += L / 2
    o = _obj(bm, nom, _m(m)); o.location = A; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    for f in o.data.polygons: f.use_smooth = True
    return o
def tube(pts, r, m, nom='tube', res=3, lisse=True):
    cu = bpy.data.curves.new(nom, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (*G(*p), 1)
    o = bpy.data.objects.new(nom, cu); col().objects.link(o); cu.materials.append(_m(m)); return o
def courbe(pts, r, m, nom='courbe', res=3, n=12):
    """tube lisse (Bézier automatique) passant par les points"""
    cu = bpy.data.curves.new(nom, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.resolution_u = n; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        bp = sp.bezier_points[i]; bp.co = G(*p); bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(nom, cu); col().objects.link(o); cu.materials.append(_m(m)); return o
def texte(t, taille, x, y, z, m, ep=.02, ry=0, nom='texte', bev=.003, res=4):
    """texte lisible depuis +x (posé sur un mur qui regarde +x) ; ry tourne autour de la verticale"""
    if FONTE[0] is None:
        f = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
        FONTE[0] = bpy.data.fonts.load(f) if os.path.exists(f) else False
    cu = bpy.data.curves.new(nom, 'FONT'); cu.body = t; cu.size = taille; cu.extrude = ep; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    cu.bevel_depth = bev; cu.resolution_u = res
    if FONTE[0]: cu.font = FONTE[0]
    o = bpy.data.objects.new(nom, cu); col().objects.link(o); cu.materials.append(_m(m)); o['net'] = 1  # gardé hors de la texture cuite (lettres trop fines)
    o.location = G(x, y, z); o.rotation_euler = (math.pi / 2, 0, math.pi / 2 + ry); return o
def prisme(pts, z0, z1, m, nom='prisme', bev=0, axe='z'):
    """polygone (x, y) du jeu extrudé de z0 à z1 (axe 'z') ; axe 'x' : pts en (z, y), extrudé de x = z0 à z1 ; axe 'y' : pts en (x, z), de y = z0 à z1"""
    bm = bmesh.new(); vs0 = []; vs1 = []
    for (a, b) in pts:
        if axe == 'z': p0, p1 = G(a, b, z0), G(a, b, z1)
        elif axe == 'y': p0, p1 = G(a, z0, b), G(a, z1, b)
        else: p0, p1 = G(z0, b, a), G(z1, b, a)
        vs0.append(bm.verts.new(p0)); vs1.append(bm.verts.new(p1))
    n = len(pts)
    bm.faces.new(vs0); bm.faces.new(list(reversed(vs1)))
    for i in range(n): bm.faces.new((vs0[i], vs0[(i + 1) % n], vs1[(i + 1) % n], vs1[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = _obj(bm, nom, _m(m))
    if bev: bevel(o, bev)
    return o
def tour(profil, x, y0, z, m, seg=32, nom='tour'):
    """solide de révolution autour de la verticale : profil = [(rayon, hauteur), ...] de bas en haut"""
    bm = bmesh.new(); anneaux = []
    for (r, h) in profil:
        an = []
        for i in range(seg):
            a = i / seg * 2 * math.pi; an.append(bm.verts.new(G(x + max(r, 1e-4) * math.cos(a), y0 + h, z + max(r, 1e-4) * math.sin(a))))
        anneaux.append(an)
    for A, B_ in zip(anneaux, anneaux[1:]):
        for i in range(seg): bm.faces.new((A[i], A[(i + 1) % seg], B_[(i + 1) % seg], B_[i]))
    bm.faces.new(list(reversed(anneaux[0])))
    if profil[-1][0] > 1e-3: bm.faces.new(anneaux[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = obj_bm(bm, nom, _m(m))
    for f in o.data.polygons: f.use_smooth = True
    return o
def vide(nom, x, y, z, parent=None):
    e = bpy.data.objects.new(nom, None); col().objects.link(e); e.location = G(x, y, z)
    if parent: e.parent = parent
    return e
def enfant(o, parent):
    """rattache o au vide parent sans le déplacer"""
    bpy.context.view_layer.update()
    o.parent = parent; o.matrix_parent_inverse = parent.matrix_world.inverted(); return o
def rnd(seed): return random.Random(seed)
def hauteur(x, z, defaut=0.):
    """hauteur (repère du jeu) de la surface déjà construite à la verticale de (x, z) : pour poser un objet dessus"""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    ok, p, n, i, o, m = bpy.context.scene.ray_cast(dg, G(x, 50, z), Vector((0, 0, -1)))
    return p.z if ok else defaut

def roc(r, x, y, z, m, seed=1, sub=2, ech=(1, .7, 1), nom='roc', bruit=.28):
    """bloc de roche : icosphère bosselée, facettes franches"""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    R = rnd(seed)
    from mathutils import noise
    off = Vector((R.random() * 50, R.random() * 50, R.random() * 50))
    for v in bm.verts:
        n = noise.noise(v.co * (1.6 / r) + off)
        v.co = v.co * (1 + bruit * n)
        v.co.x *= ech[0]; v.co.y *= ech[2]; v.co.z *= ech[1]
    for v in bm.verts:
        if v.co.z < -r * ech[1] * .35: v.co.z = -r * ech[1] * .35
    o = _obj(bm, nom, _m(m)); o.location = G(x, y + r * ech[1] * .3, z); o.rotation_euler[2] = R.random() * 6.3
    return o

# ---- éléments d'architecture communs ----
def dalle(w, d, h=.14, m='beton', joints=2.0, bord=True):
    box(w, h, d, 0, 0, 0, m, .03, 'dalle', seg=1)
    if joints:
        x = -w / 2 + joints
        while x < w / 2 - .3: box(.03, .01, d - .2, x, h - .005, 0, 'betonF', 0, 'joint'); x += joints
        z = -d / 2 + joints
        while z < d / 2 - .3: box(w - .2, .01, .03, 0, h - .005, z, 'betonF', 0, 'joint'); z += joints
    return h
def bardage(axe, c0, c1, fixe, cote, y0, y1, m='bardage', pas=.2):
    """mur de bardage nervuré : axe 'x' (mur le long de x, z = fixe) ou 'z' (le long de z, x = fixe) ; cote = vers l'extérieur"""
    L = c1 - c0; h = y1 - y0
    if L < .08 or h < .05: return
    n = max(1, int(round(L / pas))); p = L / n
    if axe == 'x':
        box(L, h, .07, (c0 + c1) / 2, y0, fixe, m, .006, 'mur')
        r = box(.045, h - .02, .045, c0 + p / 2, y0 + .01, fixe + cote * .05, m, .012, 'nervure'); dv = (p, 0, 0)
    else:
        box(.07, h, L, fixe, y0, (c0 + c1) / 2, m, .006, 'mur')
        r = box(.045, h - .02, .045, fixe + cote * .05, y0 + .01, c0 + p / 2, m, .012, 'nervure'); dv = (0, -p, 0)
    if n > 1:
        a = r.modifiers.new('reseau', 'ARRAY'); a.count = n; a.use_relative_offset = False; a.use_constant_offset = True
        a.constant_offset_displace = dv; r.modifiers.move(1, 0)
def reseau(o, n, dx=0, dy=0, dz=0):
    """répète o n fois (décalage dans le repère du jeu)"""
    a = o.modifiers.new('reseau', 'ARRAY'); a.count = n; a.use_relative_offset = False; a.use_constant_offset = True
    v = Vector((dx, -dz, dy)); a.constant_offset_displace = o.matrix_basis.to_3x3().inverted() @ v
    if len(o.modifiers) > 1: o.modifiers.move(len(o.modifiers) - 1, 0)
    return o
def hall(x0, x1, z0, z1, y0, h, m='bardage', facade='bleu', poteaux=True, bandeau=.42, ouvertures=(), toitDetails=True):
    """bâtiment rectangulaire bardé : poteaux d'angle, bandeau de façade, acrotère et toit plat.
       ouvertures : liste de (face, c0, c1, ybas, yhaut) avec face '+x', '-x', '+z', '-z' (zones laissées libres)"""
    top = y0 + h
    def mur(face, c0, c1, fixe, cote, axe):
        segs = [(c0, c1, y0, top - bandeau)]
        for (f, a, b, yb, yh) in ouvertures:
            if f != face: continue
            nv = []
            for (s0, s1, sy0, sy1) in segs:
                if b <= s0 or a >= s1: nv.append((s0, s1, sy0, sy1)); continue
                if a > s0: nv.append((s0, a, sy0, sy1))
                if b < s1: nv.append((b, s1, sy0, sy1))
                if yb > sy0: nv.append((max(a, s0), min(b, s1), sy0, yb))
                if yh < sy1: nv.append((max(a, s0), min(b, s1), yh, sy1))
            segs = nv
        for (s0, s1, sy0, sy1) in segs: bardage(axe, s0, s1, fixe, cote, sy0, sy1, m)
    mur('+z', x0, x1, z1, 1, 'x'); mur('-z', x0, x1, z0, -1, 'x'); mur('+x', z0, z1, x1, 1, 'z'); mur('-x', z0, z1, x0, -1, 'z')
    # bandeau et acrotère (cadres, pas de dalle pleine)
    e = .08
    for (w, d, x, z) in ((x1 - x0 + .2, e, (x0 + x1) / 2, z1 + .04), (x1 - x0 + .2, e, (x0 + x1) / 2, z0 - .04), (e, z1 - z0 + .2, x1 + .04, (z0 + z1) / 2), (e, z1 - z0 + .2, x0 - .04, (z0 + z1) / 2)):
        box(w, bandeau, d, x, top - bandeau, z, facade, .02, 'bandeau')
        box(w + .04, .06, d + .04, x, top, z, 'acierC', .01, 'couvertine')
    box(x1 - x0, .05, z1 - z0, (x0 + x1) / 2, top - .12, (z0 + z1) / 2, 'toitC', 0, 'toit')
    n = max(2, int((z1 - z0) / .22)); r = box(x1 - x0 - .04, .035, .035, (x0 + x1) / 2, top - .07, z0 + (z1 - z0) / (2 * n), 'toitC', .008, 'nervureT'); reseau(r, n, dz=(z1 - z0) / n)
    if toitDetails and (x1 - x0) > 1.6 and (z1 - z0) > 1.4:
        box(.42, .1, (z1 - z0) * .55, x0 + (x1 - x0) * .3, top - .07, (z0 + z1) / 2, 'acierC', .01, 'lanterneauT'); box(.36, .02, (z1 - z0) * .5, x0 + (x1 - x0) * .3, top + .03, (z0 + z1) / 2, 'vitre', 0, 'vitreT')
        for k in range(2): cyl(.09, .16, x0 + (x1 - x0) * (.65 + k * .15), top - .07, z0 + (z1 - z0) * .25, 'acierC', 12, .01, 'ventT'); cyl(.13, .03, x0 + (x1 - x0) * (.65 + k * .15), top + .09, z0 + (z1 - z0) * .25, 'acierC', 12, .005, 'chapeauT')
    if poteaux:
        for (x, z) in ((x0, z0), (x0, z1), (x1, z0), (x1, z1)): box(.16, h - bandeau, .16, x, y0, z, 'acier', .02, 'poteau')
    return top - .07
def porte_roulante(face, c, y0, w, h, ouverte=0., cadre='jaune'):
    """porte à lames sur la face '+x' (c = z) ou '+z' (c = x) d'un mur situé en f"""
    pass
def garde_corps(pts, y, h=.42, m='jaune', r=.018):
    """rambarde : poteaux et deux lisses le long d'une polyligne (x, z) à la hauteur y"""
    tube([(p[0], y + h, p[1]) for p in pts], r, m, 'lisse'); tube([(p[0], y + h * .5, p[1]) for p in pts], r * .8, m, 'lisse')
    for (a, b) in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(L / .7))
        for i in range(n + (1 if b == pts[-1] else 0)):
            f = i / n; cyl(r, h, a[0] + (b[0] - a[0]) * f, y, a[1] + (b[1] - a[1]) * f, m, 6, 0, 'poteauGC')
def echelle(x, z, y0, y1, face='x', cage=True, m='acierC'):
    """échelle à crinoline contre un mur ; face = côté vers lequel elle s'écarte ('x' = +x, '-x', 'z', '-z')"""
    s = {'x': (1, 0), '-x': (-1, 0), 'z': (0, 1), '-z': (0, -1)}[face]; t = (-s[1], s[0])
    for o in (-.18, .18): box(.04, y1 - y0, .04, x + t[0] * o, y0, z + t[1] * o, m, 0, 'montant')
    b = box(.03, .03, .36, x, y0 + .3, z, m, 0, 'barreau', ry=0 if s[0] else math.pi / 2); reseau(b, max(1, int((y1 - y0 - .4) / .28)), dy=.28)
    if cage and y1 - y0 > 1.6:
        for i in range(int((y1 - y0 - 1.5) / .35)):
            yy = y0 + 1.5 + i * .35
            tube([(x + t[0] * .2, yy, z + t[1] * .2), (x + t[0] * .2 + s[0] * .38, yy, z + t[1] * .2 + s[1] * .38), (x + s[0] * .45, yy, z + s[1] * .45),
                  (x - t[0] * .2 + s[0] * .38, yy, z - t[1] * .2 + s[1] * .38), (x - t[0] * .2, yy, z - t[1] * .2)], .012, m, 'crinoline', 2)
def cuve(x, z, y0, r, h, m='galva', anneaux=3, toit='dome', nom='cuve'):
    cyl(r, h, x, y0, z, m, 28, .02, nom)
    for i in range(1, anneaux + 1): cyl(r + .015, .04, x, y0 + h * i / (anneaux + 1), z, 'acierC', 28, 0, 'cerclage')
    if toit == 'dome': sphere(r, x, y0 + h, z, m, 28, 10, 'dome', (1, .28, 1))
    elif toit == 'cone': cyl(r + .02, r * .45, x, y0 + h, z, m, 28, .01, 'toitCone', r2=.08)
    return y0 + h
def cheminee(x, z, y0, r, h, bandes=('rouge', 'blanc'), nom='cheminee', fumee=True):
    cyl(r * 1.25, .3, x, y0, z, 'betonF', 24, .02, 'piedCh')
    cyl(r, h, x, y0 + .3, z, 'betonC', 24, .01, nom, r2=r * .82)
    nb = 2
    for i in range(nb):
        yy = y0 + .3 + h - (i * 2 + 1) * h * .07; rr = r * .82 + (r - r * .82) * (1 - (yy - y0) / h)
        cyl(rr + .012, h * .07, x, yy, z, bandes[0], 24, 0, 'bandeCh')
    cyl(r * .86, .08, x, y0 + .3 + h, z, 'acier', 24, .01, 'leCh')
    cyl(r * .7, .05, x, y0 + .3 + h + .03, z, 'noir', 24, 0, 'boucheCh')
    if fumee: vide('Fumee', x, y0 + .35 + h, z)
    return y0 + .3 + h
def tuyau(pts, r, m='acierC', brides=True):
    """conduite coudée avec brides aux coudes"""
    tube(pts, r, m, 'conduite', 3)
    if brides:
        for p in pts[1:-1]: sphere(r * 1.25, p[0], p[1] - r * .0, p[2], m, 10, 6, 'coude')
def lampe_murale(x, y, z, face='x'):
    s = {'x': (1, 0), '-x': (-1, 0), 'z': (0, 1), '-z': (0, -1)}[face]
    box(.12 if s[0] else .3, .08, .3 if s[0] else .12, x + s[0] * .06, y, z + s[1] * .06, 'acier', .015, 'applique')
    box(.14 if s[0] else .06, .05, .06 if s[0] else .14, x - s[0] * .07, y + .06, z - s[1] * .07, 'acier', .005, 'consoleL')  # patte vers le mur
    box(.1 if s[0] else .24, .015, .24 if s[0] else .1, x + s[0] * .07, y - .012, z + s[1] * .07, 'lampe', 0, 'appliqueL')
def borne(x, z, y0=0, h=.6):
    cyl(.06, h, x, y0, z, 'jaune', 12, .015, 'borne'); cyl(.063, .07, x, y0 + h * .7, z, 'noir', 12, 0, 'bandeB')
def palette(x, y, z, charge='caisse', seed=0, ry=0):
    box(.8, .1, .8, x, y, z, 'bois', .01, 'palette', ry)
    R = rnd(seed)
    if charge == 'caisse':
        for (dx, dz) in ((-.18, -.18), (.18, -.18), (-.18, .18), (.18, .18)):
            box(.34, .3, .34, x + dx, y + .1, z + dz, R.choice(('carton', 'carton', 'bois')), .012, 'colis')
        if R.random() < .6: box(.34, .28, .34, x - .18, y + .4, z + .18, 'carton', .012, 'colis')
    elif charge == 'tole':
        for i in range(5): box(.74, .03, .74, x, y + .1 + i * .032, z, 'galva', .004, 'tole')
    elif charge == 'lingots':
        for i in range(3):
            for j in range(4): box(.17, .09, .62, x - .27 + j * .18, y + .1 + i * .09, z, 'acierC' if i % 2 == 0 else 'acierC', .015, 'lingot', math.pi / 2 * (i % 2))
    elif charge == 'sacs':
        for i in range(2):
            for j in range(3): box(.7, .14, .24, x, y + .1 + i * .14, z - .25 + j * .25, 'creme', .05, 'sac', seg=2)
def tas(x, z, r, h, m, nom='tas', seed=3, morceaux=0, mm=None, y=0):
    """tas de matière (cône bosselé) avec quelques morceaux"""
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=18, radius1=r, radius2=r * .12, depth=h)
    from mathutils import noise
    R = rnd(seed); off = Vector((R.random() * 9, R.random() * 9, 0))
    for v in bm.verts:
        v.co.z += h / 2
        if v.co.z > .01: k = 1 + .18 * noise.noise(v.co * 2.2 + off); v.co.x *= k; v.co.y *= k; v.co.z *= 1 + .1 * noise.noise(v.co * 3 + off)
    o = _obj(bm, nom, _m(m)); o.location = G(x, y, z)
    for f in o.data.polygons: f.use_smooth = True
    for i in range(morceaux):
        a = R.random() * 6.3; d = r * (.75 + R.random() * .35)
        roc(.06 + R.random() * .06, x + math.cos(a) * d, y, z + math.sin(a) * d, mm or m, R.randint(1, 999), 1, (1, .7, 1), 'morceau')
    return o

# ---- matières procédurales (cuites dans la texture de couleur) ----
SALE = lin('#3a3128')
RECETTES = {  # nom : (variation, salissure des recoins, coulures, motif)
    'beton': (.07, .5, .10, 'mouchete'), 'betonF': (.07, .45, .08, 'mouchete'), 'betonC': (.06, .5, .12, 'mouchete'), 'asphalte': (.08, .3, 0, 'mouchete'),
    'bardage': (.04, .55, .14, None), 'bleu': (.05, .45, .10, None), 'bleuF': (.05, .4, .08, None), 'blanc': (.04, .5, .12, None), 'peinture': (.05, .4, .06, None),
    'acier': (.08, .35, .04, 'rouilleTache'), 'acierC': (.06, .45, .06, None), 'galva': (.07, .45, .08, None), 'gris': (.06, .45, .06, None), 'lame': (.05, .4, .06, None),
    'jaune': (.06, .5, .06, None), 'vert': (.06, .5, .07, None), 'vertF': (.06, .45, .06, None), 'orange': (.06, .5, .08, None), 'rouge': (.06, .45, .05, None),
    'noir': (.06, .2, 0, None), 'toit': (.10, .35, 0, 'mouchete'), 'toitC': (.07, .45, .05, None), 'caout': (.05, .1, 0, None), 'creme': (.06, .3, 0, None), 'inter': (.05, .4, 0, None),
    'rouille': (.10, .4, .1, 'rouille'), 'brique': (.08, .45, .06, 'briques'), 'briqueF': (.08, .4, .04, 'briques'),
    'bois': (.12, .45, 0, 'bois'), 'bois2': (.12, .45, 0, 'bois'), 'boisF': (.12, .4, 0, 'bois'), 'carton': (.06, .35, 0, None), 'caisseB': (.06, .4, 0, None),
    'ecorce': (.15, .45, 0, 'bois'), 'aiguilles': (.18, .35, 0, None), 'aiguillesC': (.18, .3, 0, None), 'aiguillesF': (.16, .3, 0, None), 'feuille': (.18, .3, 0, None), 'feuilleF': (.18, .3, 0, None), 'feuilleC': (.18, .3, 0, None), 'cuivreBrut': (.1, .3, 0, None),
    'herbe': (.18, .25, 0, None), 'herbeF': (.18, .25, 0, None), 'herbeS': (.15, .2, 0, None),
    'roche': (.12, .45, 0, 'mousse'), 'rocheC': (.12, .45, 0, 'mousse'), 'rocheF': (.12, .4, 0, 'mousse'), 'rocheNue': (.12, .4, 0, 'mouchete'), 'calcaire': (.08, .45, 0, 'strates'),
    'minFer': (.14, .4, 0, 'mouchete'), 'minCuivre': (.12, .35, 0, 'mouchete'), 'charbon': (.10, .2, 0, None), 'terre': (.14, .25, 0, 'mouchete'), 'sable': (.10, .2, 0, 'mouchete'),
    'coque': (.03, .45, .08, None), 'coqueF': (.03, .45, .06, None), 'graphite': (.05, .3, .03, None), 'bleuV': (.04, .4, .05, None), 'sarcelle': (.04, .4, .05, None),
    'cuivre': (.08, .35, 0, None), 'cuivreFil': (.02, .35, 0, None), 'laiton': (.06, .35, 0, None), 'gravier': (.12, .3, 0, 'mouchete'),
    'srcEau': (.03, 0, 0, 'source'), 'srcSol': (.05, .3, 0, 'source'), 'silice': (.07, .45, .1, 'strates'), 'silF': (.08, .45, 0, 'strates'),
}
class _NT:
    def __init__(s, m): s.t = m.node_tree; s.N = s.t.nodes; s.L = s.t.links; s.aj = []
    def n(s, typ, **kw):
        x = s.N.new(typ); s.aj.append(x)
        for k, v in kw.items(): setattr(x, k, v)
        return x
    def l(s, a, b): s.L.new(a, b)
def _recette(m):
    if m.name not in RECETTES: return None
    var, sal, coul, motif = RECETTES[m.name]
    nt = _NT(m); p = nt.N['Principled BSDF']; v0 = tuple(p.inputs['Base Color'].default_value)
    co = nt.n('ShaderNodeTexCoord').outputs['Object']
    def bruit(sc, det=3., vec=None, dist=0.):
        b = nt.n('ShaderNodeTexNoise'); b.inputs['Scale'].default_value = sc; b.inputs['Detail'].default_value = det; b.inputs['Distortion'].default_value = dist
        nt.l(vec or co, b.inputs['Vector']); return b.outputs['Fac']
    def etire(sx, sy, sz):
        vm = nt.n('ShaderNodeVectorMath', operation='MULTIPLY'); nt.l(co, vm.inputs[0]); vm.inputs[1].default_value = (sx, sy, sz); return vm.outputs[0]
    def plage(val, a, b, c, d):
        r = nt.n('ShaderNodeMapRange'); r.clamp = True; nt.l(val, r.inputs[0])
        r.inputs[1].default_value = a; r.inputs[2].default_value = b; r.inputs[3].default_value = c; r.inputs[4].default_value = d; return r.outputs[0]
    def melange(fac, A, Bc, mode='MIX'):
        x = nt.n('ShaderNodeMix', data_type='RGBA', blend_type=mode); x.clamp_factor = True
        if isinstance(fac, float): x.inputs[0].default_value = fac
        else: nt.l(fac, x.inputs[0])
        for i, c in ((6, A), (7, Bc)):
            if isinstance(c, (tuple, list)): x.inputs[i].default_value = tuple(c)
            else: nt.l(c, x.inputs[i])
        return x.outputs[2]
    def fois(a, b):
        x = nt.n('ShaderNodeMath', operation='MULTIPLY'); nt.l(a, x.inputs[0])
        if isinstance(b, float): x.inputs[1].default_value = b
        else: nt.l(b, x.inputs[1])
        return x.outputs[0]
    def teinte(k): return (v0[0] * k, v0[1] * k, v0[2] * k, 1)
    col = v0
    if motif == 'briques':
        sp = nt.n('ShaderNodeSeparateXYZ'); nt.l(co, sp.inputs[0]); ad = nt.n('ShaderNodeMath', operation='ADD'); nt.l(sp.outputs[0], ad.inputs[0]); nt.l(sp.outputs[1], ad.inputs[1])
        cb = nt.n('ShaderNodeCombineXYZ'); nt.l(ad.outputs[0], cb.inputs[0]); nt.l(sp.outputs[2], cb.inputs[1])
        bk = nt.n('ShaderNodeTexBrick'); nt.l(cb.outputs[0], bk.inputs['Vector']); bk.inputs['Scale'].default_value = 1
        bk.inputs['Brick Width'].default_value = .21; bk.inputs['Row Height'].default_value = .075; bk.inputs['Mortar Size'].default_value = .009
        bk.inputs['Color1'].default_value = teinte(1.08); bk.inputs['Color2'].default_value = teinte(.78); bk.inputs['Mortar'].default_value = lin('#a39a8c')
        col = bk.outputs['Color']
    elif motif == 'rouille':
        col = melange(plage(bruit(5, 4), .35, .65, 0., 1.), lin('#5e2f1c'), lin('#a5643a'))
    elif motif == 'strates':
        w = nt.n('ShaderNodeTexWave', wave_type='BANDS', bands_direction='Z'); nt.l(co, w.inputs['Vector']); w.inputs['Scale'].default_value = 4; w.inputs['Distortion'].default_value = 6
        col = melange(fois(w.outputs['Fac'], .35), v0, teinte(.72))
    elif motif == 'bois':
        f = bruit(3, 5, etire(1, 1, 7), 2.)
        col = melange(plage(f, .3, .7, 0., 1.), teinte(.78), teinte(1.12))
    elif motif == 'mouchete':
        col = melange(plage(bruit(60, 2), .55, .75, 0., .5), v0, teinte(.7))
    elif motif == 'rouilleTache':
        col = melange(fois(plage(bruit(7, 4), .6, .75, 0., 1.), .7), v0, lin('#6b3a22'))
    elif motif == 'mousse':
        g = nt.n('ShaderNodeNewGeometry'); sp = nt.n('ShaderNodeSeparateXYZ'); nt.l(g.outputs['Normal'], sp.inputs[0])
        msk = fois(plage(sp.outputs[2], .45, .9, 0., 1.), plage(bruit(3, 4), .4, .6, 0., 1.))
        col = melange(plage(bruit(9, 3), .3, .7, 0., 1.), teinte(.8), teinte(1.15))
        col = melange(fois(msk, .85), col, lin('#5d7a3c'))
    elif motif == 'source':  # source chaude : la couleur suit la distance au conduit (attribut rsource posé par nb6._butteD), bords irréguliers
        at = nt.n('ShaderNodeAttribute'); at.attribute_name = 'rsource'; j = plage(bruit(5, 4), .25, .75, -.045, .045) if m.name == 'srcSol' else plage(bruit(2.5, 3), .25, .75, -.06, .06)
        ad = nt.n('ShaderNodeMath', operation='ADD'); nt.l(at.outputs['Fac'], ad.inputs[0]); nt.l(j, ad.inputs[1])
        cr = nt.n('ShaderNodeValToRGB'); nt.l(fois(ad.outputs[0], .5), cr.inputs[0]); E = cr.color_ramp.elements
        T = ((0, '#0a3a72'), (.24, '#0f5c9a'), (.44, '#1f93b5'), (.64, '#45bcbf'), (.8, '#9adbc9')) if m.name == 'srcEau' else ((.84, '#cfc4ab'), (.95, '#d8cda9'), (1.0, '#e8c24a'), (1.08, '#dfa02c'), (1.17, '#cf7024'), (1.27, '#8f4a28'), (1.36, '#9d7a5a'), (1.46, '#c3b9a6'), (1.64, '#b5aa8e'), (1.78, '#98a06c'), (1.86, '#8a9c5a'))
        while len(E) < len(T): E.new(.5)
        for e, (q, h) in zip(E, T): e.position = q / 2
        for q, h in T:
            next(e for e in E if abs(e.position - q / 2) < 1e-4).color = lin(h)
        col = cr.outputs['Color']
    # variation de teinte à grande échelle
    col = melange(1., col, plage(bruit(1.6, 2), .3, .7, 1 - var, 1 + var), 'MULTIPLY')
    # coulures verticales
    if coul:
        col = melange(1., col, plage(bruit(5, 2, etire(12, 12, .45)), .42, .72, 1., 1 - coul), 'MULTIPLY')
    # salissure dans les recoins (occlusion de près) et au pied des murs
    if sal:
        ao = nt.n('ShaderNodeAmbientOcclusion'); ao.samples = 12; ao.inputs['Distance'].default_value = .3
        msk = fois(plage(ao.outputs['AO'], .45, .95, 1., 0.), plage(bruit(7, 3), .3, .7, .45, 1.))
        sp = nt.n('ShaderNodeSeparateXYZ'); nt.l(co, sp.inputs[0])
        pied = fois(plage(sp.outputs[2], .0, .35, .55, 0.), plage(bruit(11, 2), .35, .65, .4, 1.))
        mx = nt.n('ShaderNodeMath', operation='MAXIMUM'); nt.l(msk, mx.inputs[0]); nt.l(pied, mx.inputs[1])
        col = melange(fois(mx.outputs[0], sal), col, SALE)
    nt.l(col, p.inputs['Base Color'])
    return (nt, v0)
def _defaire(rec):
    nt, v0 = rec; p = nt.N['Principled BSDF']
    for lk in list(p.inputs['Base Color'].links): nt.L.remove(lk)
    for x in nt.aj: nt.N.remove(x)
    p.inputs['Base Color'].default_value = v0

# ---- fin : réunir, UV, occlusion cuite, export ----
def _sortie_mat(m):
    out = next(n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL'); return out, out.inputs['Surface'].links[0].from_socket
def _cuire_relief(C, nom, taille, noeuds, vl):
    """relief (17/12) : les pièces nommées det* ne vont pas dans le modèle ; elles sont cuites, avec des arêtes arrondies
       (nœud Bevel), dans une normal map <nom>-n.jpg ; l'usure des arêtes et une légère salissure vont dans une carte de
       rugosité <nom>-r.jpg (1 = rugosité de la matière, moins sur les arêtes usées : elles brillent un peu)."""
    sc = bpy.context.scene; dets = [o for o in col().objects if o.type == 'MESH' and o.name.startswith('det')]
    for o in dets: o.hide_render = False
    H = C.copy(); H.data = C.data.copy(); col().objects.link(H)
    bpy.ops.object.select_all(action='DESELECT')
    for o in dets: o.select_set(True)
    H.select_set(True); vl.objects.active = H
    if dets: bpy.ops.object.join()
    mats = set(H.data.materials) | set(C.data.materials); aj = []
    for m in mats:                                       # arêtes arrondies dans le relief cuit
        nt = m.node_tree; p = nt.nodes.get('Principled BSDF')
        if not p: continue
        bv = nt.nodes.new('ShaderNodeBevel'); bv.samples = 8; bv.inputs['Radius'].default_value = .018
        nt.links.new(bv.outputs['Normal'], p.inputs['Normal']); aj.append((nt, bv))
    imN = bpy.data.images.new(nom + '-n', taille, taille, alpha=False); imN.generated_color = (.5, .5, 1, 1); imN.colorspace_settings.name = 'Non-Color'
    for (m, n) in noeuds: n.image = imN
    bpy.ops.object.select_all(action='DESELECT'); H.select_set(True); C.select_set(True); vl.objects.active = C
    sc.cycles.samples = 8
    bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT', use_selected_to_active=True, cage_extrusion=.04, max_ray_distance=.12, margin=4)
    for nt, bv in aj: nt.nodes.remove(bv)
    bpy.data.objects.remove(H)
    # usure : 1 - (normale arrondie · vraie normale) près des arêtes, cassée par un bruit ; salissure douce
    imR = bpy.data.images.new(nom + '-r', taille, taille, alpha=False); imR.generated_color = (1, 1, 1, 1); imR.colorspace_settings.name = 'Non-Color'
    for (m, n) in noeuds: n.image = imR
    rest = []
    for m in C.data.materials:
        nt = m.node_tree; N = nt.nodes; L = nt.links; out, src = _sortie_mat(m); nv = []
        def nn(t, **kw):
            x = N.new(t); nv.append(x)
            for k, v in kw.items(): setattr(x, k, v)
            return x
        bv = nn('ShaderNodeBevel'); bv.samples = 8; bv.inputs['Radius'].default_value = .03
        g = nn('ShaderNodeNewGeometry'); d = nn('ShaderNodeVectorMath', operation='DOT_PRODUCT')
        L.new(bv.outputs['Normal'], d.inputs[0]); L.new(g.outputs['Normal'], d.inputs[1])
        r1 = nn('ShaderNodeMapRange'); r1.clamp = True; L.new(d.outputs['Value'], r1.inputs[0])
        r1.inputs[1].default_value = .9; r1.inputs[2].default_value = .995; r1.inputs[3].default_value = 1.; r1.inputs[4].default_value = 0.
        tc = nn('ShaderNodeTexCoord'); bn = nn('ShaderNodeTexNoise'); bn.inputs['Scale'].default_value = 9; bn.inputs['Detail'].default_value = 4
        L.new(tc.outputs['Object'], bn.inputs['Vector'])
        r2 = nn('ShaderNodeMapRange'); r2.clamp = True; L.new(bn.outputs['Fac'], r2.inputs[0])
        r2.inputs[1].default_value = .35; r2.inputs[2].default_value = .65; r2.inputs[3].default_value = .2; r2.inputs[4].default_value = 1.
        u = nn('ShaderNodeMath', operation='MULTIPLY'); L.new(r1.outputs[0], u.inputs[0]); L.new(r2.outputs[0], u.inputs[1])
        r3 = nn('ShaderNodeMapRange'); r3.clamp = True; L.new(u.outputs[0], r3.inputs[0])            # 0 → 1 (intact), 1 → .5 (usé)
        r3.inputs[1].default_value = 0; r3.inputs[2].default_value = 1; r3.inputs[3].default_value = 1.; r3.inputs[4].default_value = .5
        b2 = nn('ShaderNodeTexNoise'); b2.inputs['Scale'].default_value = 2.5; L.new(tc.outputs['Object'], b2.inputs['Vector'])
        r4 = nn('ShaderNodeMapRange'); r4.clamp = True; L.new(b2.outputs['Fac'], r4.inputs[0])
        r4.inputs[1].default_value = .3; r4.inputs[2].default_value = .7; r4.inputs[3].default_value = .88; r4.inputs[4].default_value = 1.
        mu = nn('ShaderNodeMath', operation='MULTIPLY'); L.new(r3.outputs[0], mu.inputs[0]); L.new(r4.outputs[0], mu.inputs[1])
        em = nn('ShaderNodeEmission'); L.new(mu.outputs[0], em.inputs['Color'])
        L.new(em.outputs['Emission'], out.inputs['Surface']); rest.append((nt, nv, src, out))
    bpy.ops.object.select_all(action='DESELECT'); C.select_set(True); vl.objects.active = C
    sc.cycles.samples = 4
    bpy.ops.object.bake(type='EMIT', use_selected_to_active=False, margin=4)
    for nt, nv, src, out in rest:
        nt.links.new(src, out.inputs['Surface'])
        for x in nv: nt.nodes.remove(x)
    from PIL import Image
    t2 = 1024 if taille > 1024 else taille
    for im, suf, t, q in ((imN, 'n', t2, 92), (imR, 'r', min(t2, 512), 85)):
        pth = os.path.join(SORTIE, '_' + suf + '.png'); im.filepath_raw = pth; im.file_format = 'PNG'; im.save()
        x = Image.open(pth).convert('RGB' if suf == 'n' else 'L')
        if x.size[0] != t: x = x.resize((t, t), Image.LANCZOS)
        x.save(os.path.join(SORTIE, nom + '-' + suf + '.jpg'), quality=q, optimize=True); os.remove(pth)
    return dets

def finir(nom, taille=1024, echant=64, distance=1.2, sol=True, corps='Corps', exclus=None, relief=False):
    """réunit les pièces fixes en un seul objet « Corps », cuit l'occlusion ambiante sur ses UV et exporte
       modeles/<nom>.glb et modeles/<nom>-ao.jpg. Les pièces animées (enfants d'un vide) restent à part."""
    vl = bpy.context.view_layer; vl.update()
    for o in list(col().objects):
        if o.type in ('CURVE', 'FONT'):
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); vl.objects.active = o
            par = o.parent; mw = o.matrix_world.copy()
            bpy.ops.object.convert(target='MESH')
    for o in col().objects:
        if o.type != 'MESH': continue
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); vl.objects.active = o
        for m in list(o.modifiers):
            try: bpy.ops.object.modifier_apply(modifier=m.name)
            except Exception: o.modifiers.remove(m)
        o.data.use_auto_smooth = True; o.data.auto_smooth_angle = math.radians(35)
        for p in o.data.polygons: p.use_smooth = True
    stat = [o for o in col().objects if o.type == 'MESH' and o.parent is None and not (exclus and exclus(o)) and not o.get('net') and not o.name.startswith(('det', 'peint'))]
    phases = sorted({o['phase'] for o in stat if o.get('phase')})                # pièces cuites avec le corps puis séparées (ascenseur : Phase2, Phase3)
    if phases:
        for o in stat:
            t = o.data.attributes.new('phase', 'INT', 'FACE'); v = int(o.get('phase') or 0)
            for d in t.data: d.value = v
    bpy.ops.object.select_all(action='DESELECT')
    for o in stat: o.select_set(True)
    vl.objects.active = stat[0]
    bpy.ops.object.join(); C = bpy.context.active_object; C.name = corps
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=.0005)
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.004, area_weight=1.0)
    bpy.ops.object.mode_set(mode='OBJECT')
    tri = sum(len(p.vertices) - 2 for p in C.data.polygons)
    anim = [o for o in col().objects if o.type == 'MESH' and o is not C and not o.name.startswith(('det', 'peint'))]
    tri_a = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in anim)
    recs = [r for r in (_recette(m) for m in C.data.materials) if r]
    imD = bpy.data.images.new(nom + '-d', taille, taille, alpha=False); imD.generated_color = (1, 1, 1, 1)
    imA = bpy.data.images.new(nom + '-a', taille, taille, alpha=False); imA.generated_color = (1, 1, 1, 1); imA.colorspace_settings.name = 'Non-Color'
    noeuds = []
    for m in C.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = imD; m.node_tree.nodes.active = n; noeuds.append((m, n))
    s = None
    if sol:
        bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -.002)); s = bpy.context.active_object
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.render.bake.margin = 4
    sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = distance
    for o in col().objects:
        if o.name.startswith(('det', 'peint')): o.hide_render = True              # relief et peinture : pas d'ombre cuite
        if o.get('sansAO'): o.hide_render = True                                 # pièces qui passent : elles ne laissent pas d'ombre sur le corps
    bpy.ops.object.select_all(action='DESELECT'); C.select_set(True); vl.objects.active = C
    sc.cycles.samples = 12; sc.render.bake.use_pass_direct = False; sc.render.bake.use_pass_indirect = False; sc.render.bake.use_pass_color = True
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'})
    # peinture au sol (17/12) : les pièces plates peint* sont cuites dans la couleur, sur fond magenta (= pas de peinture)
    peints = [o for o in col().objects if o.type == 'MESH' and o.name.startswith('peint')]; pp = None
    if peints:
        imP = bpy.data.images.new(nom + '-p', taille, taille, alpha=False); imP.generated_color = (1, 0, 1, 1)
        for (m, n) in noeuds: n.image = imP
        for o in peints: o.hide_render = False; o.select_set(True)
        C.select_set(True); vl.objects.active = C
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_selected_to_active=True, cage_extrusion=.03, max_ray_distance=.06, margin=0)
        pp = os.path.join(SORTIE, '_p.png'); imP.filepath_raw = pp; imP.file_format = 'PNG'; imP.save()
        for o in peints: bpy.data.objects.remove(o)
        bpy.ops.object.select_all(action='DESELECT'); C.select_set(True); vl.objects.active = C
    for (m, n) in noeuds: n.image = imA
    sc.cycles.samples = echant
    bpy.ops.object.bake(type='AO')
    if s: s.hide_render = True
    if relief: _cuire_relief(C, nom, taille, noeuds, vl)
    else:
        for suf in ('n', 'r'):
            f_ = os.path.join(SORTIE, nom + '-' + suf + '.jpg')
            if os.path.exists(f_): os.remove(f_)
    for o in [o for o in col().objects if o.name.startswith('det')]: bpy.data.objects.remove(o)
    pd, pa = os.path.join(SORTIE, '_d.png'), os.path.join(SORTIE, '_a.png')
    imD.filepath_raw = pd; imD.file_format = 'PNG'; imD.save(); imA.filepath_raw = pa; imA.file_format = 'PNG'; imA.save()
    for (m, n) in noeuds: m.node_tree.nodes.remove(n)
    for r in recs: _defaire(r)
    if s: bpy.data.objects.remove(s)
    if phases:                                                                    # une copie du corps par phase, chacune ne garde que ses faces ; enfants de Corps (même texture)
        import bmesh
        def garde(o, v):
            bm = bmesh.new(); bm.from_mesh(o.data); k = bm.faces.layers.int['phase']
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[k] != v], context='FACES'); bm.to_mesh(o.data); bm.free()
        for v in phases:
            o = C.copy(); o.data = C.data.copy(); o.name = 'Phase%d' % v; col().objects.link(o); garde(o, v)
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); vl.objects.active = o; bpy.ops.object.material_slot_remove_unused(); o.parent = C; o.matrix_parent_inverse = C.matrix_world.inverted()
            print('  Phase%d : %d faces' % (v, len(o.data.polygons)))
        garde(C, 0)
    for o in anim:
        if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    bpy.ops.export_scene.gltf(filepath=os.path.join(SORTIE, nom + '.glb'), export_format='GLB', export_yup=True, export_apply=True,
                              export_texcoords=True, export_normals=True, export_materials='EXPORT', export_extras=False, export_cameras=False, export_lights=False)
    from PIL import Image, ImageFilter, ImageChops
    d = Image.open(pd).convert('RGB')
    if pp:                                                                       # la peinture remplace la couleur là où elle a été cuite
        P_ = Image.open(pp).convert('RGB'); r_, g_, b_ = P_.split()
        # pas touché par la peinture : noir pur (rayon perdu) ou magenta (fond) ; le « noir » peint (#1d2024) passe
        fond = Image.eval(ImageChops.add(ImageChops.invert(r_), ImageChops.add(g_, ImageChops.invert(b_))), lambda v: 255 if v <= 60 else 0)
        vide = Image.eval(ImageChops.lighter(r_, ImageChops.lighter(g_, b_)), lambda v: 255 if v <= 6 else 0)
        msk = ImageChops.invert(ImageChops.lighter(fond, vide))
        d = Image.composite(P_, d, msk); os.remove(pp)
    a = Image.open(pa).convert('L').filter(ImageFilter.GaussianBlur(1.1))
    a = a.point(lambda v: int(255 * (.3 + .7 * (v / 255) ** 1.1)))
    t = ImageChops.multiply(d, Image.merge('RGB', (a, a, a)))
    t2 = taille // 2 if taille > 1024 else taille
    if t2 != taille: t = t.resize((t2, t2), Image.LANCZOS)
    t.save(os.path.join(SORTIE, nom + '.jpg'), quality=84, optimize=True)
    os.remove(pd); os.remove(pa)
    ko = (os.path.getsize(os.path.join(SORTIE, nom + '.glb')) + os.path.getsize(os.path.join(SORTIE, nom + '.jpg'))) // 1024
    print('MODELE %s : %d triangles fixes, %d animés, %d Ko' % (nom, tri, tri_a, ko))
obj_bm = _obj

# ---- trappes : là où un tapis du jeu entre dans une machine ou en sort ----
BH = .78   # dessus des tapis dans le jeu
def trappe(x, z, face, entree, prof=.7, cadre=True, nom='trappe'):
    """trappe sur le bord de l'empreinte, au point (x, z) du bord, face '+x' '-x' '+z' '-z' (vers l'extérieur).
       Un bout de tapis à la hauteur des tapis du jeu (BH) entre de prof dans l'empreinte ; au fond, un cadre
       (vert : entrée, orange : sortie) avec un rideau à lanières ; chevrons peints sur la bande dans le sens du flux."""
    ux, uz = {'+x': (1, 0), '-x': (-1, 0), '+z': (0, 1), '-z': (0, -1)}[face]; vx, vz = -uz, ux
    P = lambda d, v: (x - ux * d + vx * v, z - uz * d + vz * v)
    def bx(lu, h, lv, d, v, y, m, n, bev=.005):
        X, Z = P(d, v)
        return box(lu, h, lv, X, y, Z, m, bev, n) if ux else box(lv, h, lu, X, y, Z, m, bev, n)
    c = 'vert' if entree else 'orange'
    bx(prof, .1, .86, prof / 2, 0, BH - .14, 'graphite', 'chassisTr'); bx(prof, .03, .74, prof / 2, 0, BH - .04, 'caout', 'bandeTr', 0)
    for v in (-.43, .43): bx(prof, .05, .06, prof / 2, v, BH - .02, 'coque', 'rebordTr')
    for d in (.12, prof - .12):
        for v in (-.36, .36): bx(.05, BH - .14, .05, d, v, 0, 'graphite', 'piedTr', 0)
    s_ = 1 if entree else -1  # sens du flux le long de -u (entrée) ou +u (sortie)
    for k in range(2 if prof > .45 else 1):
        d0 = .2 + k * .25
        tip = P(d0 + s_ * .07, 0)
        for w in (-1, 1):
            a = P(d0 - s_ * .07, w * .16); poutre((a[0], BH - .005, a[1]), (tip[0], BH - .005, tip[1]), .045, .012, 'peinture', 'chevronTr')
    if cadre:
        d = prof - .04
        for v in (-.5, .5): bx(.1, BH + .52, .1, d, v, 0, c, 'montantTr', .01)
        bx(.14, .14, 1.1, d, 0, BH + .48, c, 'linteauTr', .01)
        for i in range(8): bx(.015, .44, .1, d - .02, -.35 + i * .1, BH + .04, 'caout', 'laniereTr', 0)
        X, Z = P(d, 0); sphere(.04, X, BH + .66, Z, 'ecran' if entree else 'chaud', 8, 6, 'voyantTr')
