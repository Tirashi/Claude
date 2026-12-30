"""Boîte à outils des modèles 3D faits par script (Blender 5.3, module bpy, sans écran).
Tirée de l'allumeur de réverbères (outils/essai-personnage/). Mode d'emploi : SKILL.md ; modèle complet : exemple.py.
Repère : z en haut, le modèle regarde vers -Y, sa gauche est en +X. L'export glTF le tourne vers +Z, comme KayKit."""
import bpy, bmesh, math, os, random, time
import numpy as np
from mathutils import Vector as V, Matrix as M
from mathutils.bvhtree import BVHTree
sin, cos, pi = math.sin, math.cos, math.pi
def mix(a, b, t): return a + (b - a) * t
def lisse(a, b, x):
    """0 avant a, 1 après b, doux entre les deux (a < b)"""
    t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
MAJ = lambda: bpy.context.view_layer.update()

class Scene: pass
S = Scene()   # sc, MT (matières), OS, arm, rig, P (os à poser), REST, PIECES, corps, manque
def debut(graine=7):
    random.seed(graine); bpy.ops.wm.read_factory_settings(use_empty=True)
    S.sc = bpy.context.scene; S.MT = {}; S.REGL = {}; S.OS = {}; S.rig = S.arm = S.P = S.corps = None; S.PIECES = []; S.manque = (0, ''); S.ACT = {}; S.T0 = time.time()

# ---------- matières ----------
def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x < .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def matiere(nom, coul, rug=.8, metal=0, grain=(40, .12), usure=None, emis=0, relief=0, etire=None):
    """coul et usure (arêtes éclaircies) : 'rrggbb' ; grain : (finesse, force) ; emis > 0 : matière qui éclaire. Creux assombris d'office."""
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    S.MT[nom] = m; S.REGL[nom] = (rug, metal, emis); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if emis:
        b.inputs['Base Color'].default_value = srgb(coul); b.inputs['Emission Color'].default_value = srgb(coul); b.inputs['Emission Strength'].default_value = emis; return m
    N = nt.nodes.new; co = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); L(co.outputs['Object'], mp.inputs[0])
    if etire: mp.inputs['Scale'].default_value = etire
    def bruit(e, d=4): n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = e; n.inputs['Detail'].default_value = d; L(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
    def rampe(e, p0, c0, p1, c1):
        r = N('ShaderNodeValToRGB'); k = r.color_ramp.elements; k[0].position = p0; k[0].color = c0; k[1].position = p1; k[1].color = c1; L(e, r.inputs[0]); return r.outputs[0]
    def melange(mode, a, c, f=1.):
        x = N('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode; e = [s for s in x.inputs if s.enabled]
        for s, val in zip(e, (f, a, c)):
            if hasattr(val, 'links'): L(val, s)
            else: s.default_value = val
        return [s for s in x.outputs if s.enabled][0]
    base = srgb(coul); fonce = lambda k: [x * k for x in base[:3]] + [1]
    s = rampe(bruit(grain[0]), .3, fonce(1 - grain[1] * 2.2), .7, fonce(1 + grain[1]))
    s = melange('MULTIPLY', s, rampe(bruit(5, 2), .35, (.72, .72, .8, 1), .65, (1.08, 1.05, 1, 1)))   # grandes taches douces
    if usure: g = N('ShaderNodeNewGeometry'); s = melange('MIX', s, srgb(usure), rampe(g.outputs['Pointiness'], .52, (0, 0, 0, 1), .62, (1, 1, 1, 1)))
    ao = N('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .08; ao.samples = 6
    L(melange('MULTIPLY', s, rampe(ao.outputs['AO'], 0, (.3, .28, .36, 1), .8, (1, 1, 1, 1))), b.inputs['Base Color'])
    if relief: bu = N('ShaderNodeBump'); bu.inputs['Strength'].default_value = relief; bu.inputs['Distance'].default_value = .004; L(bruit(grain[0] * 2), bu.inputs['Height']); L(bu.outputs[0], b.inputs['Normal'])
    return m

# ---------- squelette ----------
def squelette(OS, nom='Squelette'):
    """OS : {nom: (tête, queue, parent ou None)}, les parents d'abord. Finir les noms par .G et .D pour la gauche et la droite."""
    S.OS = OS; S.arm = bpy.data.armatures.new(nom); S.rig = bpy.data.objects.new(nom, S.arm); S.sc.collection.objects.link(S.rig)
    bpy.context.view_layer.objects.active = S.rig; bpy.ops.object.mode_set(mode='EDIT')
    for n, (a, b, p) in OS.items():
        e = S.arm.edit_bones.new(n); e.head = a; e.tail = b
        if p: e.parent = S.arm.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT'); S.P = S.rig.pose.bones; S.REST = {b.name: b.matrix_local.copy() for b in S.arm.bones}
    for b in S.P: b.rotation_mode = 'QUATERNION'
def poids_chaine(noms, large=.05):
    """poids doux aux articulations le long d'une chaîne d'os : bras, jambe, queue, écharpe"""
    A = [V(S.OS[n][0]) for n in noms]; D = [(V(S.OS[n][1]) - V(S.OS[n][0])).normalized() for n in noms]
    def f(p):
        w = {noms[0]: 1.}
        for i in range(1, len(noms)):
            t = lisse(-large, large, (p - A[i]).dot((D[i - 1] + D[i]).normalized())); w = {n: x * (1 - t) for n, x in w.items()}; w[noms[i]] = t
        return w
    return f
def poids_hauteur(*etages):
    """étages (z, os) du bas vers le haut : fondu d'un os à l'autre entre deux hauteurs (torse, manteau)"""
    def f(p):
        if p.z <= etages[0][0]: return {etages[0][1]: 1}
        for (z0, a), (z1, b) in zip(etages, etages[1:]):
            if p.z < z1: t = lisse(z0, z1, p.z); return {a: 1 - t, b: t} if a != b else {a: 1}
        return {etages[-1][1]: 1}
    return f

# ---------- formes ----------
def objet(nom, pts, faces, mat, poids=None, angle=50, epais=0, doublure=None):
    """poids : nom d'os, fonction (point) -> {os: poids}, ou None (objet sans squelette). epais : donne une épaisseur à une nappe (cape, manteau).
    angle : au-delà, l'arête est vive (0 = tout à facettes)."""
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(p) for p in pts], [], faces); o = bpy.data.objects.new(nom, me); S.sc.collection.objects.link(o); me.materials.append(S.MT[mat])
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-6)
    if not epais: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    if epais:
        s = o.modifiers.new('ep', 'SOLIDIFY'); s.thickness = epais; s.offset = -1
        if doublure: me.materials.append(S.MT[doublure]); s.material_offset = 1
        n = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me = n
    if angle:
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(angle))
    if poids:
        f = poids if callable(poids) else (lambda p: {poids: 1}); gr = {}
        for v in me.vertices:
            w = sorted(((x, b) for b, x in f(v.co).items() if x > .004), reverse=True)[:4]; t = sum(x for x, _ in w)
            for x, b in w:
                if b not in gr: assert b in S.OS, f'{nom} : os inconnu {b}'; gr[b] = o.vertex_groups.new(name=b)
                gr[b].add([v.index], x / t, 'REPLACE')
    S.PIECES.append(o); return o
def grille(n, m, f, ferme=True, bouts=(False, False), retourne=False):
    """nappe de m rangées de n points, f(i, j) -> point ; bouts : bouche la première et la dernière rangée. Rend (points, faces) pour objet()."""
    pts = [f(i, j) for j in range(m) for i in range(n)]; fa = []
    for j in range(m - 1):
        for i in range(n if ferme else n - 1): q = (j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i); fa.append(q[::-1] if retourne else q)
    if bouts[0]: fa.append(tuple(range(n))[::-1])
    if bouts[1]: fa.append(tuple((m - 1) * n + i for i in range(n)))
    return pts, fa
def tube(nom, chemin, rayons, mat, poids=None, seg=8, haut=(0, 0, 1), bouts=(True, True), **k):
    """membre, mèche, manche : chemin de points, un rayon r ou (r le long de « haut », r en travers) par point, sans torsion"""
    P = [V(p) for p in chemin]; assert len(P) == len(rayons), f'{nom} : {len(P)} points, {len(rayons)} rayons'
    T = [(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized() for i in range(len(P))]; h = V(haut); a = h - T[0] * h.dot(T[0])
    if a.length < .05: h = V((0, 1, 0)); a = h - T[0] * h.dot(T[0])
    a.normalize(); R = []
    for t in T: a = (a - t * a.dot(t)).normalized(); R.append((a.copy(), t.cross(a)))
    def f(i, j): r = rayons[j]; ra, rb = r if isinstance(r, tuple) else (r, r); an = 2 * pi * i / seg; return P[j] + R[j][0] * (cos(an) * ra) + R[j][1] * (sin(an) * rb)
    return objet(nom, *grille(seg, len(P), f, bouts=bouts), mat, poids, **k)
def tour(nom, profil, mat, poids=None, centre=(0, 0), seg=12, bouts=(True, True), m=None, **k):
    """solide tourné : profil [(rayon, z)] ; m : matrice appliquée ensuite"""
    m = m or M.Identity(4); f = lambda i, j: m @ V((centre[0] + cos(2 * pi * i / seg) * profil[j][0], centre[1] + sin(2 * pi * i / seg) * profil[j][0], profil[j][1]))
    return objet(nom, *grille(seg, len(profil), f, bouts=bouts), mat, poids, **k)
def boule(nom, c, r, mat, poids=None, seg=10, an=6, m=None, defo=None, **k):
    """ellipsoïde de rayons r = (x, y, z) ; defo(p, u) déforme (u : direction unitaire), m : rotation"""
    m = m or M.Identity(4); c = V(c)
    def f(i, j):
        ph = pi * j / (an - 1); u = V((sin(ph) * cos(2 * pi * i / seg), sin(ph) * sin(2 * pi * i / seg), -cos(ph))); p = V((u.x * r[0], u.y * r[1], u.z * r[2])); return c + m @ (defo(p, u) if defo else p)
    return objet(nom, *grille(seg, an, f), mat, poids, **k)
def boite(nom, c, d, mat, poids=None, m=None, ch=.2, **k):
    """boîte de centre c et de côtés d, arêtes chanfreinées (ch : part du plus petit côté)"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = V((v.co.x * d[0], v.co.y * d[1], v.co.z * d[2]))
    if ch: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(d) * ch, segments=1, affect='EDGES')
    m = m or M.Identity(4); p = [V(c) + m @ v.co for v in bm.verts]; bm.verts.index_update(); fa = [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free(); k.setdefault('angle', 30)
    return objet(nom, p, fa, mat, poids, **k)

# ---------- un seul maillage, et son contrôle ----------
def controle(tol=.004, sol=True, tenus=()):
    """pièces en lévitation (reliées à rien) et retournées ; à lancer avant reunir(), qui l'appelle. tenus : pièces normalement à part, prises en main dans la pose"""
    B, bb = [], []
    for o in S.PIECES:
        co = [v.co.copy() for v in o.data.vertices]; B.append((BVHTree.FromPolygons(co, [tuple(p.vertices) for p in o.data.polygons]), co)); a = np.array([tuple(c) for c in co]); bb.append((a.min(0) - tol, a.max(0) + tol))
    n = len(B); lien = list(range(n))
    def r(i):
        while lien[i] != i: i = lien[i]
        return i
    for i in range(n):
        for j in range(i):
            if r(i) == r(j) or (bb[i][0] > bb[j][1]).any() or (bb[j][0] > bb[i][1]).any(): continue
            if B[i][0].overlap(B[j][0]) or any(B[j][0].find_nearest(c, tol)[0] for c in B[i][1]) or any(B[i][0].find_nearest(c, tol)[0] for c in B[j][1]): lien[r(i)] = r(j)
    G = {}
    for i in range(n): G.setdefault(r(i), []).append(S.PIECES[i].name)
    if len(G) > 1:
        gros = max(G.values(), key=len)
        for g in G.values():
            if g is not gros and not set(g) & set(tenus): print('À VÉRIFIER, détaché du reste :', ', '.join(g[:6]))
    for o in S.PIECES:
        bm = bmesh.new(); bm.from_mesh(o.data)
        if all(e.is_manifold for e in bm.edges) and bm.calc_volume(signed=True) < 0: print('À VÉRIFIER, retourné :', o.name)
        bm.free()
    bas = min(b[0][2] for b in bb) + tol
    if sol and abs(bas) > .01: print(f'À VÉRIFIER, le plus bas est à z = {bas:.3f} au lieu de 0')
def reunir(nom, verifie=True, tenus=()):
    """réunit les pièces en un maillage pesé sur le squelette ; imprime le poids de chacune"""
    if verifie: controle(tenus=tenus)
    C = {}
    for o in S.PIECES: k = o.name.split('.')[0]; C[k] = C.get(k, 0) + sum(len(q.vertices) - 2 for q in o.data.polygons)
    bpy.ops.object.select_all(action='DESELECT')
    for o in S.PIECES: o.select_set(True)
    bpy.context.view_layer.objects.active = S.PIECES[0]
    if len(S.PIECES) > 1: bpy.ops.object.join()
    c = S.corps = bpy.context.object; c.name = c.data.name = nom
    if S.rig: c.parent = S.rig; S.mo = c.modifiers.new('squelette', 'ARMATURE'); S.mo.object = S.rig
    sans = sum(not v.groups for v in c.data.vertices) if S.rig else 0; c.data.calc_loop_triangles(); d = c.dimensions
    print('TRIANGLES', len(c.data.loop_triangles), '| sommets', len(c.data.vertices), '| os', len(S.OS), '| taille', ' × '.join(f'{x:.2f}' for x in d), f'| {sans} SOMMETS SANS OS' if sans else '')
    print('LES PLUS LOURDES', ', '.join(f'{k} {v}' for v, k in sorted(((v, k) for k, v in C.items()), reverse=True)[:8])); S.PIECES = []; return c

# ---------- pose (tout dans le repère du monde) ----------
def repose():
    for b in S.P: b.matrix_basis = M.Identity(4)
def tourne(n, axe, deg):
    """tourne l'os autour de sa tête, sur un axe du monde ('X' : pencher, 'Y' : rouler, 'Z' : pivoter)"""
    MAJ(); b = S.P[n]; h = b.matrix.translation.copy(); b.matrix = M.Translation(h) @ M.Rotation(math.radians(deg), 4, axe) @ M.Translation(-h) @ b.matrix
def deplace(n, d): MAJ(); S.P[n].matrix = M.Translation(V(d)) @ S.P[n].matrix
def deux_os(n1, n2, cible, pli):
    """bras ou jambe : le bout du 2e os va sur « cible », le coude ou le genou vers « pli ». Trop loin : l'écart est retenu dans S.manque."""
    MAJ(); a, b = S.P[n1], S.P[n2]; A = a.matrix.translation.copy(); l1, l2 = a.length, b.length; d = V(cible) - A; loin = d.length; D = max(abs(l1 - l2) + 1e-4, min(loin, (l1 + l2) * .9985)); d.normalize()
    x = (l1 * l1 - l2 * l2 + D * D) / (2 * D); h = math.sqrt(max(0, l1 * l1 - x * x)); e = V(pli); e = (e - d * e.dot(d)).normalized(); K = A + d * x + e * h
    for o, de, vers in ((a, A, K), (b, K, A + d * D)):
        MAJ(); y = (o.matrix.to_3x3() @ V((0, 1, 0))).normalized(); o.matrix = M.Translation(de) @ (y.rotation_difference((vers - de).normalized()).to_matrix() @ o.matrix.to_3x3()).to_4x4()
    S.manque = max(S.manque, (abs(loin - D), n1)); return loin - D
def oriente(n, R):
    """donne à l'os son orientation de repos tournée de R (matrice du monde), sans bouger sa tête : pied à plat, lampe qui pend droit"""
    MAJ(); S.P[n].matrix = M.Translation(S.P[n].matrix.translation) @ (R.to_3x3() @ S.REST[n].to_3x3()).to_4x4()
def repere(doigts, axe): d = V(doigts).normalized(); t = V(axe); t = (t - d * t.dot(d)).normalized(); return M((d, t, d.cross(t))).transposed()
def saisir(c, point, doigts, axe, coude, prise, os_=('bras', 'avant', 'main')):
    """la main c ('.G' ou '.D') tient un manche au point donné : doigts vers « doigts », manche le long de « axe » (côté pouce).
    prise : (point, doigts, axe) de la main au repos, noté en modelant. À appeler après avoir placé l'objet tenu."""
    b, a, m = (n + c for n in os_); R = repere(doigts, axe) @ repere(prise[1], prise[2]).transposed(); deux_os(b, a, V(point) - R @ (V(prise[0]) - V(S.OS[m][0])), coude); oriente(m, R)

# ---------- images de contrôle ----------
VUES = {'trois': (.55, -1, .22), 'face': (0, -1, .08), 'profil': (1, 0, .08), 'dos': (-.45, 1, .22), 'dessus': (.01, -.35, 1)}
def eclaire():
    if S.sc.camera: return
    w = bpy.data.worlds.new('m'); S.sc.world = w; w.use_nodes = True; f = w.node_tree.nodes['Background']; f.inputs[0].default_value = srgb('8d97a8'); f.inputs[1].default_value = .7
    for p, e, c in (((-3, -4, 6), 3.2, 'fff1dc'), ((4, 3, 3), 1.6, 'a9c8ff')):
        l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.color = srgb(c)[:3]; l.angle = .15; o = bpy.data.objects.new('l', l); S.sc.collection.objects.link(o); o.rotation_euler = (-V(p)).to_track_quat('-Z', 'Y').to_euler()
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.sc.collection.objects.link(c); S.sc.camera = c; c.data.lens = 70
def cadre(points, vue, marge=1.12):
    d = V(VUES.get(vue, vue) if isinstance(vue, str) else vue).normalized(); c = S.sc.camera; q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix(); m = sum(points, V()) / len(points); L = [R.transposed() @ (p - m) for p in points]
    x0, x1, y0, y1 = min(p.x for p in L), max(p.x for p in L), min(p.y for p in L), max(p.y for p in L); t = max(x1 - x0, y1 - y0) / 2 * marge / math.tan(c.data.angle / 2)
    c.rotation_euler = q.to_euler(); c.location = m + R @ V(((x0 + x1) / 2, (y0 + y1) / 2, max(p.z for p in L) + t))
def sommets():
    dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in ([S.corps] if S.corps else S.PIECES): e = o.evaluated_get(dg); P += [o.matrix_world @ v.co for v in e.data.vertices]
    return P
def rendre(chemin, vue='trois', taille=480, ech=16, points=None):
    eclaire(); MAJ(); s = S.sc; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = ech; s.cycles.use_denoising = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.resolution_x = s.render.resolution_y = taille; cadre(points or sommets(), vue); s.render.filepath = os.path.abspath(chemin); bpy.ops.render.render(write_still=True)
def planche(chemin, vues=('trois', 'face', 'profil', 'dos'), taille=480, ech=16, zoom=None):
    """plusieurs vues dans une image ; zoom = (centre, rayon) pour regarder un détail (visage, main, prise)"""
    from PIL import Image
    P = None
    if zoom: c, r = V(zoom[0]), zoom[1]; P = [c + V((x, y, z)) * r for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    n = len(vues); col = min(n, 4); I = Image.new('RGB', (col * taille, -(-n // col) * taille))
    for k, v in enumerate(vues): t = chemin + f'.{k}.png'; rendre(t, v, taille, ech, P); I.paste(Image.open(t).convert('RGB'), (k % col * taille, k // col * taille)); os.remove(t)
    I.save(chemin); print('PLANCHE', chemin)
def film(chemin, nom, n=8, vue='profil', taille=300, ech=8):
    """n moments d'un mouvement, même cadrage : pieds qui glissent, articulations pincées, objet tenu qui décroche"""
    from PIL import Image
    a = S.rig.animation_data.action = S.ACT[nom]; F = [round(mix(*a.frame_range, k / n)) for k in range(n)]; P = []
    for f in F: S.sc.frame_set(f); P += sommets()[::7]
    I = Image.new('RGB', (4 * taille, -(-n // 4) * taille))
    for k, f in enumerate(F): S.sc.frame_set(f); t = chemin + f'.{k}.png'; rendre(t, vue, taille, ech, P); I.paste(Image.open(t).convert('RGB'), (k % 4 * taille, k // 4 * taille)); os.remove(t)
    I.save(chemin); print('FILM', nom, chemin)

# ---------- couleurs cuites, mouvements, export ----------
def cuire(dossier, taille=1024, ech=24, deux_faces=False):
    """cuit toutes les matières dans une texture et ne garde qu'une matière par famille de brillance : 1 à 4 appels de dessin.
    Après cet appel, les images de contrôle montrent ce que verra le jeu."""
    t0 = time.time(); c = S.corps; s = S.sc; os.makedirs(dossier, exist_ok=True)
    if S.rig: S.mo.show_viewport = S.mo.show_render = False
    bpy.ops.object.select_all(action='DESELECT'); c.select_set(True); bpy.context.view_layer.objects.active = c
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.003, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('couleurs', taille, taille)
    for q in c.material_slots:
        nt = q.material.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = 0; b.inputs['Emission Strength'].default_value = 0
        for l in nt.links:   # peu de triangles : l'usure des arêtes déborderait sur toute la pièce
            if l.from_socket.name == 'Pointiness': e = l.to_node.color_ramp.elements; e[1].position = .95; e[0].position = .6
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = img; nt.nodes.active = n
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = ech; s.cycles.use_denoising = False   # avec le débruiteur, la cuisson peut sortir noire
    k = s.render.bake; k.use_pass_direct = k.use_pass_indirect = False; k.use_pass_color = True; k.margin = 4; bpy.ops.object.bake(type='DIFFUSE')
    img.filepath_raw = os.path.abspath(os.path.join(dossier, 'couleurs.png')); img.file_format = 'PNG'; img.save(); img.pack()
    fam = lambda n: (min((.35, .6, .85), key=lambda x: abs(x - S.REGL[n][0])), .75 if S.REGL[n][1] > .5 else 0, 1 if S.REGL[n][2] else 0); noms = [q.material.name.split('.')[0] for q in c.material_slots]
    F = sorted({fam(n) for n in noms}); idx = [F.index(fam(noms[p.material_index])) for p in c.data.polygons]; c.data.materials.clear()
    for rug, metal, emis in F:
        m = bpy.data.materials.new(f'r{int(rug * 100)}' + ('-metal' if metal else '') + ('-lumiere' if emis else '')); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
        nt.links.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
        if emis: nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1
        m.use_backface_culling = not deux_faces; c.data.materials.append(m)
    c.data.polygons.foreach_set('material_index', idx); c.data.update()
    if S.rig: S.mo.show_viewport = S.mo.show_render = True
    print('CUISSON', len(F), 'matières', round(time.time() - t0), 's')
def mouvement(nom, n, pose, ips=30, boucle=True, bougent=()):
    """n images + 1 ; pose(t) avec t de 0 à 1 règle les os (repose() est déjà appelé). bougent : os dont on garde aussi la position
    (le bassin, un objet tenu rangé sous « racine »). En boucle, pose(1) doit valoir pose(0)."""
    c = S.corps; c.hide_viewport = True; S.sc.render.fps = ips; S.sc.frame_set(0); d = S.rig.animation_data or S.rig.animation_data_create(); a = bpy.data.actions.new(nom); a.use_fake_user = True; d.action = a; S.manque = (0, ''); prec = {}; bouts = []
    for i in range(n + 1):
        repose(); pose(i / n); MAJ()
        if i in (0, n): bouts.append({b.name: b.matrix.copy() for b in S.P})
        for b in S.P:
            q = b.rotation_quaternion.copy()
            if b.name in prec and q.dot(prec[b.name]) < 0: q.negate(); b.rotation_quaternion = q
            prec[b.name] = q; b.keyframe_insert('rotation_quaternion', frame=i)
            if b.name in bougent: b.keyframe_insert('location', frame=i)
            elif b.location.length > .002 and S.REST.get(b.name) and i == 0 and not b.bone.parent: print('À VÉRIFIER,', nom, ':', b.name, 'se déplace, l’ajouter à « bougent »')
    S.ACT[nom] = a; c.hide_viewport = False
    e = max((bouts[0][k].translation - bouts[1][k].translation).length for k in bouts[0]); print('MOUVEMENT', nom, n, 'images |', f'À VÉRIFIER, {S.manque[1]} : cible hors de portée de {S.manque[0] * 1000:.0f} mm' if S.manque[0] > .002 else 'cibles atteintes', f'| À VÉRIFIER, la boucle saute de {e * 1000:.0f} mm' if boucle and e > .003 else '')
def exporter(chemin, blend=None, qualite=86):
    """écrit le .glb (textures JPEG dedans, un clip par mouvement) ; blend : garde aussi la scène Blender"""
    if S.ACT: S.rig.animation_data.action = next(iter(S.ACT.values())); S.sc.frame_set(0)
    if blend: bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(blend))
    bpy.ops.object.select_all(action='DESELECT'); S.corps.select_set(True)
    if S.rig: S.rig.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(chemin), export_format='GLB', use_selection=True, export_animations=bool(S.ACT), export_animation_mode='ACTIONS', export_image_format='JPEG', export_image_quality=qualite, export_yup=True, export_apply=False, export_force_sampling=True, export_optimize_animation_size=True)
    print('GLB', chemin, os.path.getsize(chemin) // 1024, 'Ko | total', round(time.time() - S.T0), 's')
