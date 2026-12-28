# Le corps commun des créatures : volumes fondus (champ de distance) -> maillage -> squelette, formes à mélanger, mouvements -> glTF.
# Rien de téléchargé. Blender 5.3 en paquet Python (bpy) + numpy + scikit-image.
# Usage : python creature.py <dossier de sortie> [apercu]
import bpy, bmesh, math, sys, os, time
import numpy as np
from mathutils import Vector as V, Matrix as M
from skimage.measure import marching_cubes
SORTIE = os.path.abspath(sys.argv[1]); APERCU = 'apercu' in sys.argv; T0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
A = lambda *p: np.array(p, float)
def ls(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ---------- squelette : face vers -Y, gauche en +X ----------
OS = {'racine': ((0, 0, 0), (0, 0, .15), None),
      'bassin': ((0, .30, .72), (0, .12, .75), 'racine'), 'dos': ((0, .12, .75), (0, -.12, .75), 'bassin'), 'torse': ((0, -.12, .75), (0, -.34, .80), 'dos'),
      'cou1': ((0, -.34, .82), (0, -.45, .98), 'torse'), 'cou2': ((0, -.45, .98), (0, -.54, 1.13), 'cou1'), 'tete': ((0, -.54, 1.13), (0, -.80, 1.20), 'cou2'),
      'queue1': ((0, .46, .80), (0, .62, .88), 'bassin'), 'queue2': ((0, .62, .88), (0, .76, .99), 'queue1'), 'queue3': ((0, .76, .99), (0, .86, 1.12), 'queue2'), 'queue4': ((0, .86, 1.12), (0, .91, 1.28), 'queue3')}
for c, s in (('G', 1), ('D', -1)):
    OS.update({f'epaule.{c}': ((s * .135, -.29, .70), (s * .145, -.265, .40), 'torse'), f'avant.{c}': ((s * .145, -.265, .40), (s * .145, -.30, .10), f'epaule.{c}'), f'patteA.{c}': ((s * .145, -.30, .10), (s * .145, -.39, .035), f'avant.{c}'),
               f'cuisse.{c}': ((s * .145, .32, .70), (s * .160, .245, .40), 'bassin'), f'jambe.{c}': ((s * .160, .245, .40), (s * .152, .335, .10), f'cuisse.{c}'), f'patteB.{c}': ((s * .152, .335, .10), (s * .152, .245, .035), f'jambe.{c}'),
               f'oreille.{c}': ((s * .125, -.60, 1.345), (s * .235, -.585, 1.50), 'tete')})
# ---------- volumes : (os, centre a, rayon a, centre b, rayon b, fondu) ----------
VOL = []
def cap(o, a, ra, b, rb, k=.07): VOL.append((o, A(*a), ra, A(*b), rb, k))
cap('torse', (0, -.27, .77), .205, (0, -.20, .75), .205); cap('dos', (0, -.12, .735), .205, (0, .12, .735), .2); cap('bassin', (0, .22, .745), .2, (0, .32, .755), .185)
cap('cou1', (0, -.33, .88), .145, (0, -.44, 1.0), .118, .09); cap('cou2', (0, -.44, 1.0), .118, (0, -.545, 1.15), .115, .07)
cap('tete', (0, -.60, 1.245), .185, (0, -.655, 1.25), .185, .06); cap('tete', (0, -.76, 1.185), .108, (0, -.87, 1.165), .078, .08)
for s, c in ((1, 'G'), (-1, 'D')):
    cap('tete', (s * .085, -.70, 1.185), .085, (s * .06, -.74, 1.18), .08, .05)        # joues
    cap('tete', (s * .09, -.725, 1.335), .042, (s * .12, -.69, 1.345), .035, .045)      # arcades
    cap(f'epaule.{c}', (s * .125, -.28, .70), .105, (s * .145, -.265, .42), .064, .07); cap(f'avant.{c}', (s * .145, -.265, .42), .062, (s * .145, -.30, .12), .052, .04)
    cap(f'cuisse.{c}', (s * .13, .30, .68), .135, (s * .158, .245, .43), .078, .07); cap(f'jambe.{c}', (s * .16, .245, .41), .066, (s * .152, .33, .14), .05, .04)
    for o, x, y in ((f'patteA.{c}', .145, -.30), (f'patteB.{c}', .152, .33)):
        cap(o, (s * x, y, .062), .062, (s * x, y - .045, .05), .06, .04)
        for d in (-.036, 0, .036): cap(o, (s * x + d, y - .075, .036), .034, (s * x + d * 1.12, y - .115 + abs(d) * .4, .033), .032, .012)
for i, (r0, r1) in enumerate(((.088, .092), (.092, .098), (.098, .088), (.088, .030))): o = f'queue{i + 1}'; cap(o, OS[o][0], r0, OS[o][1], r1, .018)
def d_capsule(P, a, ra, b, rb):
    ab = b - a; t = np.clip(((P - a) @ ab) / max(ab @ ab, 1e-9), 0, 1); return np.linalg.norm(P - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
YEUX = [(s * .118, -.742, 1.262) for s in (1, -1)]; R_OEIL = .062
def champ(P):
    d = None
    for o, a, ra, b, rb, k in VOL:
        e = d_capsule(P, a, ra, b, rb)
        if d is None: d = e
        else: h = np.clip(.5 + .5 * (d - e) / k, 0, 1); d = d * (1 - h) + e * h - k * h * (1 - h)
    def creuse(d, e, k): h = np.clip(.5 - .5 * (d + e) / k, 0, 1); return d * (1 - h) - e * h + k * h * (1 - h)
    for y in YEUX: d = creuse(d, np.linalg.norm(P - A(*y), axis=1) - R_OEIL * .97, .02)
    # bouche : sillon en sourire, narines
    x, yy, z = P.T; lig = 1.118 + 1.1 * x * x + .10 * np.clip(-yy - .72, 0, .2) * 0
    tube = np.sqrt((z - lig) ** 2 + (np.minimum(0, .105 - np.abs(x))) ** 2) - .0045
    d = np.where(yy < -.72, creuse(d, tube, .009), d)
    return np.maximum(d, -z + .002)
PAS = .0125; lo, hi = A(-.36, -1.02, -.03), A(.36, 1.02, 1.52); n = np.ceil((hi - lo) / PAS).astype(int)
g = np.stack(np.meshgrid(*[lo[i] + PAS * np.arange(n[i]) for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
F = np.concatenate([champ(q) for q in np.array_split(g, 12)]).reshape(n)
sm, fa, _, _ = marching_cubes(F, 0, spacing=(PAS,) * 3); sm = sm + lo
print('champ', round(time.time() - T0, 1), 's', len(fa), 'triangles bruts')

# ---------- remaillage dans Blender ----------
def objet(nom, vs, fs):
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(map(float, v)) for v in vs], [], [tuple(map(int, f)) for f in fs]); o = bpy.data.objects.new(nom, me); sc.collection.objects.link(o); return o
corps = objet('Corps', sm, fa[:, ::-1]); bpy.context.view_layer.objects.active = corps
def triangles(o): o.data.calc_loop_triangles(); return len(o.data.loop_triangles)
CIBLE = 6400
m = corps.modifiers.new('d', 'DECIMATE'); m.ratio = CIBLE / triangles(corps); m.use_symmetry = True; m.symmetry_axis = 'X'
dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(corps.evaluated_get(dg)); corps.modifiers.clear(); corps.data = me
P = np.array([v.co[:] for v in me.vertices])
for _ in range(2):   # recale les points sur la surface exacte
    e = 1e-3; d = champ(P); G = np.stack([(champ(P + np.eye(3)[i] * e) - champ(P - np.eye(3)[i] * e)) / (2 * e) for i in range(3)], 1); G /= np.linalg.norm(G, axis=1)[:, None] + 1e-9; P = P - G * np.clip(d, -.01, .01)[:, None]
me.vertices.foreach_set('co', P.ravel()); me.update()

# ---------- pièces à part : (points, faces, matière, os) ----------
MATS = ['corps', 'nez', 'oeil', 'paupiere', 'griffe']; pts = [P]; faces = [tuple(p.vertices) for p in me.polygons]; mat = [0] * len(faces); rig_ = [None] * len(P); nb = len(P)
def ajoute(vs, fs, mt, os_):
    global nb
    vs = np.array([tuple(v) for v in vs]); pts.append(vs); faces.extend(tuple(int(i) + nb for i in f) for f in fs); mat.extend([MATS.index(mt)] * len(fs)); rig_.extend([os_] * len(vs) if isinstance(os_, str) else os_); nb += len(vs)
def boule(c, r, seg=16, an=10, m=M.Identity(3), haut=(0, 1)):
    vs, fs = [], []
    for j in range(an):
        ph = math.pi * (haut[0] + (haut[1] - haut[0]) * j / (an - 1))
        for i in range(seg): a = 2 * math.pi * i / seg; vs.append(V(c) + m @ V((math.sin(ph) * math.cos(a) * r[0], math.sin(ph) * math.sin(a) * r[1], math.cos(ph) * r[2])))
    for j in range(an - 1):
        for i in range(seg): fs.append((j * seg + i, (j + 1) * seg + i, (j + 1) * seg + (i + 1) % seg, j * seg + (i + 1) % seg))
    return vs, fs
vs, fs = boule((0, -.937, 1.192), (.043, .026, .029), 12, 8); vs = [V((v.x * (1 + 6 * (v.z - 1.192)), v.y, v.z)) for v in vs]; ajoute(vs, fs, 'nez', 'tete')
for s, c in ((1, 'G'), (-1, 'D')):
    y = V((s * .118, -.742, 1.262)); reg = V((s * .62, -.78, .06)).normalized(); R = V((0, 0, 1)).rotation_difference(reg).to_matrix()
    ajoute(*boule(y, (R_OEIL,) * 3, 20, 12, R), 'oeil', 'tete')
    # paupière : calotte qui tourne sur l'oeil (os à part), relevée au repos
    OS[f'paupiere.{c}'] = (tuple(y), tuple(y + V((s * .05, 0, 0)).lerp(V((s * .078, .062, 0)), .5)), 'tete')
    lat = V((0, 0, 1)).cross(reg).normalized(); base = M((lat, reg, lat.cross(reg))).transposed()
    ajoute(*boule(y, (R_OEIL * 1.045,) * 3, 18, 7, base @ M.Rotation(.62, 3, 'X'), (0, .43)), 'paupiere', f'paupiere.{c}')
    for x, yy, o in ((.145, -.30, 'patteA'), (.152, .33, 'patteB')):
        for d in (-.036, 0, .036):
            q = V((s * x + d * 1.12, yy - .142 + abs(d) * .4, .026)); vs, fs = boule((0, 0, 0), (.0135, .026, .014), 8, 6); ajoute([q + v for v in vs], fs, 'griffe', f'{o}.{c}')
    # oreille : feuille creuse
    a, b = V(OS[f'oreille.{c}'][0]), V(OS[f'oreille.{c}'][1]); ax = (b - a); L = ax.length * 1.12; ax.normalize(); av = V((s * .35, -1, .1)); av = (av - ax * av.dot(ax)).normalized(); cote = ax.cross(av)
    vs, fs, nu, nv = [], [], 14, 9
    for face in (0, 1):
        for j in range(nv):
            t = j / (nv - 1); l = .068 * (math.sin(math.pi * min(1, .16 + t * .84)) ** .7) * (1 - .15 * t) + .002
            for i in range(nu + 1):
                u = i / nu * 2 - 1; creux = .030 * (1 - u * u) * (1 - t * .6); ep = .010 * (1 - u ** 4) * (1 - .6 * t)
                vs.append(a - ax * .035 + ax * (t * L) + cote * (u * l) - av * (creux + (ep if face else -ep)))
    w = nu + 1
    for j in range(nv - 1):
        for i in range(nu): q = (j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i); fs += [q, tuple(k + nv * w for k in q[::-1])]
    ajoute(vs, fs, 'corps', f'oreille.{c}')
X = np.concatenate(pts); rig_ = np.array([r or '' for r in rig_]); ncorps = len(P)
me = bpy.data.meshes.new('Creature'); me.from_pydata([tuple(map(float, v)) for v in X], [], faces); 
for n_ in MATS: me.materials.append(bpy.data.materials.new(n_))
me.polygons.foreach_set('material_index', mat); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); bpy.data.objects.remove(corps); corps = bpy.data.objects.new('Creature', me); sc.collection.objects.link(corps)

# ---------- couleurs de sommets : r = longueur du poil, g = ombre des creux, b = ventre clair ----------
x, y, z = X.T; N = np.array([v.normal[:] for v in me.vertices])
poil = np.ones(len(X)); vis = ls(-.60, -.74, y) * (z > 1.0); poil *= 1 - .84 * vis; poil *= 1 - .75 * ls(.34, .12, z); poil += .55 * ls(-.18, -.36, y) * ls(1.12, .9, z) * ls(.6, .75, z); poil += .9 * ls(.70, .92, y)
oreille = np.char.startswith(rig_, 'oreille'); poil[oreille] = .3
for yx in YEUX: poil *= ls(R_OEIL * 1.02, R_OEIL * 1.75, np.linalg.norm(X - A(*yx), axis=1))
ao = np.ones(len(X)); dirs = np.random.default_rng(3).normal(size=(40, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]; tot = np.zeros(len(X)); vu = np.zeros(len(X))
for q in dirs:
    c = np.clip(N @ q, 0, 1)
    if c.max() <= 0: continue
    occ = np.ones(len(X))
    for l in (.03, .07, .13, .22): occ = np.minimum(occ, np.clip(champ(X + N * .006 + q * l) / (l * .45), 0, 1))
    tot += c * occ; vu += c
ao = tot / np.maximum(vu, 1e-6); ventre = np.clip(ls(.1, -.75, N[:, 2]) * (z < 1.02) + ls(1.20, 1.10, z) * (y < -.6) * (z > .98) + ls(.98, .8, z) * ls(-.38, -.46, y) * (z > .6), 0, 1); ventre[oreille] = (N[oreille, 1] < -.15) * .8
col = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); col.data.foreach_set('color', np.stack([np.clip(poil / 2, 0, 1), ao, ventre, np.ones(len(X))], 1).ravel()); me.color_attributes.active_color = col; me.color_attributes.render_color_index = 0

# ---------- poids ----------
arm = bpy.data.armatures.new('squelette'); rig = bpy.data.objects.new('Squelette', arm); sc.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
for n_, (a, b, p) in OS.items():
    e = arm.edit_bones.new(n_); e.head = a; e.tail = b
    if p: e.parent = arm.edit_bones[p]
bpy.ops.object.mode_set(mode='OBJECT')
noms = [n_ for n_ in OS if n_ not in ('racine',) and not n_.startswith(('oreille', 'paupiere'))]; D = {n_: np.full(len(X), 9.) for n_ in noms}
for o, a, ra, b, rb, k in VOL: D[o] = np.minimum(D[o], np.maximum(d_capsule(X, a, ra, b, rb), -.03))
W = np.stack([np.exp(-26 * (D[n_] + .03)) for n_ in noms], 1)
for i, n_ in enumerate(noms):
    if n_.endswith('.G'): W[:, i] *= ls(-.02, .05, x)
    if n_.endswith('.D'): W[:, i] *= ls(.02, -.05, x)
    if n_[:5] in ('epaul', 'cuiss'): W[:, i] *= ls(.80, .58, z)
    if n_[:6] in ('avant.', 'jambe.'): W[:, i] *= ls(.46, .36, z) 
    if n_[:5] == 'patte': W[:, i] *= ls(.15, .085, z)
    if n_[:5] in ('epaul', 'cuiss'): W[:, i] *= ls(.34, .44, z)
    if n_[:6] in ('avant.', 'jambe.'): W[:, i] *= ls(.07, .12, z)
    if n_ in ('bassin', 'dos', 'torse', 'cou1'): W[:, i] *= ls(.44, .60, z)
W[W < W.max(1, keepdims=True) * .06] = 0; W /= W.sum(1, keepdims=True)
gr = {n_: corps.vertex_groups.new(name=n_) for n_ in OS}
for i in range(len(X)):
    if rig_[i]: gr[rig_[i]].add([i], 1, 'REPLACE'); continue
    j = np.argsort(-W[i])[:4]; t = W[i, j].sum()
    for k in j:
        if W[i, k] > 0: gr[noms[k]].add([i], float(W[i, k] / t), 'REPLACE')
corps.parent = rig; mo = corps.modifiers.new('squelette', 'ARMATURE'); mo.object = rig

# ---------- formes à mélanger ----------
corps.shape_key_add(name='Base')
def forme(nom, f):
    k = corps.shape_key_add(name=nom, from_mix=False); q = X + f(X); k.data.foreach_set('co', q.ravel()); return np.abs(q - X).max()
def axe(o_, larg):   # vecteur radial autour d'un membre
    r = np.zeros_like(X)
    for o, a, ra, b, rb, k in VOL:
        if o.startswith(o_): ab = b - a; t = np.clip(((X - a) @ ab) / (ab @ ab), 0, 1); q = X - a - t[:, None] * ab; e = np.linalg.norm(q, axis=1); w = np.exp(-(np.maximum(e - max(ra, rb), 0) / larg) ** 2)[:, None]; s = np.sign(a[0]); r = np.where((np.abs(r).sum(1) == 0)[:, None] & (x * s > 0)[:, None], q * w, r)
    return r
tete = (z > 1.0) & (y < -.5); mus = ls(-.80, -.94, y) * tete * (rig_ != 'oeil')
def museau_long(X): return np.stack([-x * .12 * mus, -mus * .15, -mus * .02], 1)
def museau_large(X): k = ls(-.79, -.89, y) * tete; return np.stack([x * .55 * k, k * .035, (z - 1.17) * .35 * k], 1)
def ventre_rond(X):
    k = np.exp(-((y - .04) / .24) ** 2) * ls(1.0, .85, z) * ls(.40, .56, z) * (rig_ == ''); return np.stack([x * .42 * k, 0 * x, (z - .78) * .42 * k], 1)
def pattes_fortes(X): r = axe('avant', .05) + axe('jambe', .05) + axe('patte', .05); r += .5 * (axe('epaule', .05) + axe('cuisse', .05)); r[:, 2] *= .1; r[z > .62] *= 0; r *= (ls(.62, .45, z))[:, None]; return r * .55
def oreille_(lo, la):
    def f(X):
        q = np.zeros_like(X)
        for s, c in ((1, 'G'), (-1, 'D')):
            i = rig_ == f'oreille.{c}'; a, b = A(*OS[f'oreille.{c}'][0]), A(*OS[f'oreille.{c}'][1]); ax = (b - a) / np.linalg.norm(b - a); t = np.maximum((X[i] - a) @ ax, 0); rad = X[i] - a - ((X[i] - a) @ ax)[:, None] * ax; q[i] = ax * (t * lo)[:, None] + rad * la * np.clip(t / .06, 0, 1)[:, None]
        return q
    return f
def panache(X):
    q = np.zeros_like(X); b = A(0, .885, 1.20); d = X - b; k = np.exp(-(np.linalg.norm(d * A(1, 1, .55), axis=1) / .13) ** 2) * (y > .7); q += d * (1.35 * k)[:, None] * A(1, 1, .55); return q
def garrot(X): k = np.exp(-(((y + .27) / .15) ** 2)) * ls(.80, .95, z) * (rig_ == '') * ls(1.12, .98, z) * (y > -.42); return np.stack([0 * x, .02 * k, .075 * k], 1)
for n_, f in (('museau_long', museau_long), ('museau_large', museau_large), ('ventre', ventre_rond), ('pattes_fortes', pattes_fortes), ('oreilles_longues', oreille_(1.15, -.12)), ('oreilles_larges', oreille_(-.1, .75)), ('panache', panache), ('garrot', garrot)): print('forme', n_, round(forme(n_, f) * 100, 1), 'cm')
print('TRIANGLES', triangles(corps), 'sommets', len(X), 'os', len(OS), round(time.time() - T0, 1), 's')

# ---------- mouvements ----------
bpy.context.view_layer.objects.active = rig; B = rig.pose.bones; MAJ = bpy.context.view_layer.update; IPS = 30; sc.render.fps = IPS
REST = {b.name: b.matrix_local.copy() for b in arm.bones}; sin, cos, pi, rad = math.sin, math.cos, math.pi, math.radians
def tourne(n_, axe_, d):
    if abs(d) < 1e-4: return
    MAJ(); b = B[n_]; h = b.matrix.translation.copy(); b.matrix = M.Translation(h) @ M.Rotation(rad(d), 4, axe_) @ M.Translation(-h) @ b.matrix
def patte(n1, n2, n3, but, pli, a):
    """membre à deux os posé au sol ; a : déroulé du pied (degrés, + = talon levé)"""
    MAJ(); p, q = B[n1], B[n2]; O = p.matrix.translation.copy(); T = V(but); l1, l2 = p.length, q.length; d = T - O; L = min(d.length, (l1 + l2) * .998); d.normalize(); u = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - u * u)); e = V((0, pli, 0)); e = (e - d * e.dot(d)).normalized(); K = O + d * u + e * h
    for o, de, vers in ((p, O, K), (q, K, O + d * L)):
        MAJ(); yv = (o.matrix.to_3x3() @ V((0, 1, 0))).normalized(); r = yv.rotation_difference((vers - de).normalized()); o.matrix = M.Translation(de) @ (r.to_matrix() @ o.matrix.to_3x3()).to_4x4()
    MAJ(); B[n3].matrix = M.Translation(B[n3].matrix.translation) @ (M.Rotation(rad(a), 3, 'X') @ REST[n3].to_3x3()).to_4x4()
def pose(r):
    for b in B: b.matrix_basis = M.Identity(4)
    MAJ(); bx, by, bz = r.get('bassin', (0, 0, 0)); B['bassin'].matrix = M.Translation((bx, by, bz)) @ REST['bassin']
    for n_, d in r.get('rot', []): 
        for ax, v in zip('XYZ', d): tourne(n_, ax, v)
    for c, s in (('G', 1), ('D', -1)):
        for m_, (n1, n2, n3, pli) in {'A': ('epaule', 'avant', 'patteA', 1), 'B': ('cuisse', 'jambe', 'patteB', -1)}.items():
            dx, dy, dz, a = r.get(m_ + c, (0, 0, 0, 0)); a0 = REST[f'{n3}.{c}'].translation; patte(f'{n1}.{c}', f'{n2}.{c}', f'{n3}.{c}', a0 + V((dx, dy, dz)), pli, a)
        f = r.get('clin', 0); b = B[f'paupiere.{c}']; reg = V((s * .62, -.78, .06)).normalized(); lat = V((0, 0, 1)).cross(reg).normalized(); MAJ(); h = b.matrix.translation.copy(); b.matrix = M.Translation(h) @ M.Rotation(rad(f), 4, lat) @ M.Translation(-h) @ b.matrix
    MAJ()
def queue(a, b, c_=0): return [(f'queue{i}', (a, 0, b * (1 + .35 * i) * 1.)) for i in (1, 2, 3, 4)]
def clin(t, *ou): return max([0] + [92 * max(0, 1 - abs(t - o) / .035) for o in ou])
def repos(t):
    s, s2 = sin(2 * pi * t), sin(2 * pi * t - .8); o = 14 * max(0, 1 - abs(t - .62) / .04)
    return dict(bassin=(.006 * s2, 0, -.010 + .004 * s), rot=[('dos', (.8 * s, 0, 0)), ('torse', (-1.2 * s, 0, 0)), ('cou1', (1.4 * s2, 0, 3 * sin(2 * pi * t))), ('cou2', (-1.2 * s2, 0, 4 * s2)), ('tete', (1.5 * s, 3.5 * s2, 5 * s2)), ('oreille.G', (o, 4 * s, 0)), ('oreille.D', (o * .2, -4 * s, 0))] + [(f'queue{i}', (2 * s2, 0, (6 + 3 * i) * sin(4 * pi * t - i * .55))) for i in range(1, 5)], clin=clin(t, .2, .71, .78))
def pas(p, appui=.62, amp=.20, haut=.075):
    p %= 1
    if p < appui: k = p / appui; return (0, -amp / 2 + amp * k, .022 * max(0, (k - .75) / .25), 26 * max(0, (k - .75) / .25))
    k = (p - appui) / (1 - appui); q = k * k * (3 - 2 * k); return (0, amp / 2 - amp * q, .022 * (1 - q) + haut * sin(pi * k), 26 * (1 - k) * (1 + .8 * sin(pi * k)) - 10 * sin(pi * k) * k)
def marche(t):
    c2, s1 = cos(4 * pi * t), sin(2 * pi * t)
    return dict(bassin=(.012 * s1, 0, -.022 + .009 * c2), rot=[('bassin', (0, 2.4 * s1, 3 * cos(2 * pi * t))), ('dos', (.8 * c2, -1.5 * s1, -2.5 * cos(2 * pi * t))), ('torse', (0, -1.8 * s1, -2 * cos(2 * pi * t))), ('cou1', (3 + 2.4 * cos(4 * pi * t - .6), 0, 0)), ('cou2', (-1.5 * c2, 0, 0)), ('tete', (-3 - 2.2 * cos(4 * pi * t - 1), 1.5 * s1, 0)), ('oreille.G', (4 * c2, 5 * c2, 0)), ('oreille.D', (4 * c2, -5 * c2, 0))] + [(f'queue{i}', (3 * cos(4 * pi * t - i * .5), 0, 8 * sin(2 * pi * t - i * .6))) for i in range(1, 5)],
        BG=pas(t), AG=pas(t + .75), BD=pas(t + .5), AD=pas(t + .25), clin=clin(t, .4))
def interp(cles, t):
    for (a, u), (b, w) in zip(cles, cles[1:]):
        if t <= b: k = (t - a) / (b - a); k = k * k * (3 - 2 * k); return u + (w - u) * k
    return cles[-1][1]
def joie(t):   # accroupi, bond, atterrissage, petit frisson
    h = interp([(0, 0), (.18, -.13), (.30, .06), (.44, .30), (.58, .02), (.66, -.12), (.80, 0), (1, 0)], t); air = max(0, min(h - .02, .26)) if .26 < t < .60 else 0
    cab = interp([(0, 0), (.18, 7), (.34, -15), (.5, 4), (.62, 10), (.8, 0), (1, 0)], t); f = 10 * sin(t * 40) * max(0, 1 - abs(t - .82) / .16)
    rep = 1 if air > 0 else 0; k = min(1, air / .2)
    return dict(bassin=(0, 0, -.010 + h), rot=[('bassin', (cab * .6, 0, 0)), ('torse', (0, f * .5, 0)), ('cou1', (-cab * .6, 0, 0)), ('tete', (-cab * .5 - 8 * k, f, 0)), ('oreille.G', (-30 * k + 14 * (h < -.05), 18 * k, 0)), ('oreille.D', (-30 * k + 14 * (h < -.05), -18 * k, 0))] + [(f'queue{i}', (-9 * k + 3, 0, 15 * sin(t * 26 - i * .6) * (t > .05) * min(1, (1 - t) * 6))) for i in range(1, 5)],
        **{'A' + c: (0, -.07 * k, air * .98 + .05 * k, 35 * k) for c in 'GD'}, **{'B' + c: (0, .07 * k, air * .98 + .04 * k, 45 * k) for c in 'GD'}, clin=70 * k)
def curieux(t):   # tend le cou et renifle
    k = interp([(0, 0), (.22, 1), (.78, 1), (1, 0)], t); s = sin(t * 2 * pi * 7) * k
    return dict(bassin=(0, -.02 * k, -.012 - .02 * k), rot=[('torse', (9 * k, 0, 0)), ('cou1', (30 * k, 0, 0)), ('cou2', (16 * k, 0, 0)), ('tete', (-24 * k + 2.2 * s, 9 * k * sin(t * 6.3), 0)), ('oreille.G', (-16 * k, 0, 0)), ('oreille.D', (-16 * k, 0, 0))] + [(f'queue{i}', (0, 0, 9 * sin(4 * pi * t - i * .6))) for i in range(1, 5)], clin=clin(t, .5))
CLIPS = {'repos': (repos, 120), 'marche': (marche, 32), 'joie': (joie, 40), 'curieux': (curieux, 90)}
corps.hide_viewport = True; rig.animation_data_create()
for b in B: b.rotation_mode = 'QUATERNION'
ACT = {}
for n_, (f, nf) in CLIPS.items():
    act = bpy.data.actions.new(n_); act.use_fake_user = True; rig.animation_data.action = act; prec = {}
    for i in range(0, nf + 1):
        pose(f(i / nf))
        for b in B:
            q = b.rotation_quaternion.copy()
            if b.name in prec and q.dot(prec[b.name]) < 0: q.negate(); b.rotation_quaternion = q
            prec[b.name] = q; b.keyframe_insert('rotation_quaternion', frame=i)
        B['bassin'].keyframe_insert('location', frame=i)
    ACT[n_] = act
corps.hide_viewport = False; sc.frame_start = 0; sc.frame_end = 120; rig.animation_data.action = ACT['repos']; sc.frame_set(0)
print('mouvements', round(time.time() - T0, 1), 's')
bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); corps.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(SORTIE, 'creature.glb'), export_format='GLB', use_selection=True, export_animation_mode='ACTIONS', export_yup=True, export_force_sampling=True, export_optimize_animation_size=True, export_morph=True, export_morph_normal=True, export_morph_animation=False, export_vertex_color='ACTIVE', export_texcoords=False, export_materials='EXPORT')
print('glb', os.path.getsize(os.path.join(SORTIE, 'creature.glb')) // 1024, 'Ko', round(time.time() - T0, 1), 's')
if APERCU:
    for m_, c in zip(me.materials, ((.62, .36, .2, 1), (.05, .03, .03, 1), (.01, .01, .015, 1), (.5, .28, .16, 1), (.2, .15, .12, 1))): b = m_.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = .1 if m_.name == 'oeil' else .6
    w = bpy.data.worlds.new('m'); sc.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = (.6, .7, .8, 1); l = bpy.data.lights.new('s', 'SUN'); l.energy = 3; l.angle = .2; lo_ = bpy.data.objects.new('s', l); lo_.rotation_euler = (.7, .2, .7); sc.collection.objects.link(lo_)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 8; sc.cycles.use_denoising = True; sc.render.resolution_x = sc.render.resolution_y = 420; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 70
    KB = corps.data.shape_keys.key_blocks
    for i, (p, but, act, im, cl) in enumerate((((3.2, -3.4, 1.5), (0, -.05, .72), 'repos', 0, {}), ((4.8, 0, 1.0), (0, 0, .72), 'marche', 6, {}), ((.9, -2.6, 1.45), (0, -.6, 1.2), 'repos', 0, {}), ((4.4, -1.5, 1.0), (0, 0, .9), 'joie', 17, {}), ((3.2, -3.4, 1.5), (0, -.05, .72), 'repos', 0, {'museau_long': 1, 'oreilles_longues': 1, 'panache': 1, 'garrot': 1}), ((3.2, -3.4, 1.5), (0, -.05, .72), 'curieux', 45, {'museau_large': 1, 'oreilles_larges': 1, 'ventre': 1, 'pattes_fortes': 1}))):
        for k in KB: k.value = cl.get(k.name, 0)
        rig.animation_data.action = ACT[act]; sc.frame_set(im); cam.location = p; cam.rotation_euler = (V(but) - V(p)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = os.path.join(SORTIE, f'ap{i}.png'); bpy.ops.render.render(write_still=True)
    print('apercu', round(time.time() - T0, 1), 's')
