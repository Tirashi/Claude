# Anime l'allumeur : couleurs cuites dans une texture, trois mouvements, export glTF (allumeur.glb).
# Usage : python animer.py <dossier de sortie> [taille de texture] [sans-cuisson]
import sys, os, math, time
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE_ = os.path.abspath(sys.argv[1]); TAILLE = int(sys.argv[2]) if len(sys.argv) > 2 else 1024; CUIRE = 'sans-cuisson' not in sys.argv
sys.argv = [sys.argv[0], SORTIE_]
exec(compile(open(os.path.join(ICI, 'allumeur.py')).read().split('# ---------- fin du modèle')[0], 'allumeur.py', 'exec'))
T0 = time.time(); IPS = 30

# ---------- texture ----------
mo.show_viewport = mo.show_render = False
bpy.ops.object.select_all(action='DESELECT'); corps.select_set(True); bpy.context.view_layer.objects.active = corps
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.003, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
METAL, VIF = ('laiton', 'cuivre'), ('flamme', 'verre', 'reflet')
img = bpy.data.images.new('couleurs', TAILLE, TAILLE)
if CUIRE:
    for s in corps.material_slots:
        nt = s.material.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = 0; b.inputs['Emission Strength'].default_value = 0
        for l in nt.links:   # peu de triangles : l'usure des arêtes déborderait sur toute la pièce
            if l.from_socket.name == 'Pointiness': e = l.to_node.color_ramp.elements; e[1].position = .95; e[0].position = .6
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = img; nt.nodes.active = n
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = False
    b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = False; b.use_pass_color = True; b.margin = 4
    bpy.ops.object.bake(type='DIFFUSE')
img.filepath_raw = os.path.join(SORTIE_, 'couleurs.png'); img.file_format = 'PNG'; img.save(); img.pack()
def finale(nom, rug, metal, emis=0):
    m = bpy.data.materials.new(nom); nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage'); t.image = img
    nt.links.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if emis: nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emis
    m.use_backface_culling = True; return m
F = [finale('tissu', .85, 0), finale('metal', .36, .75), finale('vif', .5, 0, 1), finale('cuir', .5, 0)]
def famille(n): n = n.split('.')[0]; return 1 if n in METAL else 2 if n in VIF else 3 if n in ('cuir', 'botte', 'oeil', 'nez', 'chapeau') else 0
idx = [famille(corps.material_slots[p.material_index].material.name) for p in corps.data.polygons]
corps.data.materials.clear()
for m in F: corps.data.materials.append(m)
corps.data.polygons.foreach_set('material_index', idx); corps.data.update()
print('texture', round(time.time() - T0), 's')

# ---------- pose à partir de réglages ----------
MAJ = bpy.context.view_layer.update
corps.hide_viewport = True; bpy.context.view_layer.objects.active = rig
REST = {b.name: b.matrix_local.copy() for b in arm.bones}
def deux_os(n1, n2, cible, pli):
    MAJ(); a, b = P[n1], P[n2]; A = a.matrix.translation.copy(); T = V(cible); l1, l2 = a.length, b.length
    d = T - A; D = min(d.length, (l1 + l2) * .9985); d.normalize(); x = (l1 * l1 - l2 * l2 + D * D) / (2 * D); h = math.sqrt(max(0, l1 * l1 - x * x))
    e = V(pli); e = (e - d * e.dot(d)).normalized(); K = A + d * x + e * h
    for o, de, vers in ((a, A, K), (b, K, A + d * D)):
        MAJ(); y = (o.matrix.to_3x3() @ V((0, 1, 0))).normalized(); q = y.rotation_difference((vers - de).normalized()); o.matrix = M.Translation(de) @ (q.to_matrix() @ o.matrix.to_3x3()).to_4x4()
    return (T - A).length - D
def oriente(n, R):
    """rotation du monde R appliquée à l'orientation de repos, sans bouger la tête de l'os"""
    MAJ(); P[n].matrix = M.Translation(P[n].matrix.translation) @ (R.to_3x3() @ REST[n].to_3x3()).to_4x4()
def rx(d): return M.Rotation(math.radians(d), 4, 'X')
def ry(d): return M.Rotation(math.radians(d), 4, 'Y')
def rz(d): return M.Rotation(math.radians(d), 4, 'Z')
def mat_perche(r):
    u = V(r['pu']).normalized(); return M.Translation(V(r['pt'])) @ V((0, 0, 1)).rotation_difference(u).to_matrix().to_4x4()
MANQUE = [0]
def appliquer(r):
    for b in P: b.matrix_basis = M.Identity(4)
    mp = mat_perche(r); P['perche'].matrix = mp @ M.Translation((-X, -Y, 0)) @ REST['perche']
    bx, by, bz = r['bassin']; x, y, z = r['bassinR']
    P['bassin'].matrix = M.Translation((bx, by, bz)) @ M.Translation((0, 0, .78)) @ rz(z) @ ry(y) @ rx(x) @ M.Translation((0, 0, -.78)) @ REST['bassin']
    for n, k in (('dos', 'dos'), ('torse', 'torse'), ('cou', 'cou'), ('tete', 'tete')):
        for ax, d in zip('ZYX', r[k][::-1]):
            if d: tourne(n, ax, d)
    for c, s in (('G', 1), ('D', -1)):   # pieds : point au sol, déroulé du talon à la pointe
        fx, fy, lev, a, lac = r['pied' + c]; A0 = V(OS[f'pied.{c}'][0]); R = rz(lac) @ rx(a)
        piv = V((A0.x, -.12, .0)) if a > 0 else V((A0.x, .075, .0))
        ch = piv + R @ (A0 - piv) + V((fx, fy, lev)); MANQUE[0] = max(MANQUE[0], deux_os(f'cuisse.{c}', f'tibia.{c}', ch, (s * .12, -1, 0))); oriente(f'pied.{c}', R)
    MAJ(); saisir(r['prise'])
    g = r['mainG']; deux_os('bras.G', 'avant.G', g[0:3], r['coudeG']); main('G', r['doigtsG'], r['pouceG'])
    lx_, ly_ = r['lampe']; oriente('lanterne', rx(lx_) @ ry(ly_))
    e = r['ech']; tourne('echarpe1', 'Y', e[0]); tourne('echarpe1', 'X', e[1]); tourne('echarpe2', 'Y', e[2]); tourne('echarpe2', 'X', e[3])
    tourne('basque', 'X', r['basque'])
REPOS = dict(pt=(-.46, -.2, .008), pu=(-.07, -.05, 1), prise=1.14, bassin=(-.012, 0, -.018), bassinR=(0, 0, -6), dos=(0, 2, 0), torse=(3, 0, -6), cou=(3, 0, 0), tete=(0, 6, 4),
    piedG=(.03, -.05, 0, 0, 14), piedD=(-.02, .03, 0, 0, -16), mainG=(.3, -.255, .985), coudeG=(.9, .5, -.3), doigtsG=(-.72, -.6, .02), pouceG=(0, -.35, 1), lampe=(0, 0), ech=(-14, 0, -12, 10), basque=0)
def melange_(a, b, t): return {k: tuple(mix(x, y, t) for x, y in zip(a[k], b[k])) if isinstance(a[k], tuple) else mix(a[k], b[k], t) for k in a}
def avec(r, **k): n = dict(r); n.update(k); return n
def pendule(cadres, tours=1):
    """balancement de la lanterne : pendule amorti entraîné par le mouvement du crochet"""
    pos = [mat_perche(r) @ (CROCHET - V((X, Y, 0))) for r in cadres]; n = len(pos) - (1 if tours > 1 else 0); a = [0, 0]; v = [0, 0]; sortie = []
    for t in range(tours):
        sortie = []
        for i in range(len(pos) if t == tours - 1 else n):
            f = (lambda k: pos[k % n]) if tours > 1 else (lambda k: pos[max(0, min(len(pos) - 1, k))])
            acc = (f(i + 1) - 2 * f(i) + f(i - 1)) * IPS * IPS; sortie.append(tuple(math.degrees(x) for x in a))
            for q in range(10):
                h = 1 / IPS / 10
                for k, force in ((0, acc.y), (1, -acc.x)): v[k] += h * (-9.81 / .3 * a[k] - 1.6 * v[k] + force / .3 * .55); a[k] += h * v[k]
    return sortie
# --- repos : 4 s ---
def repos(t):
    s = sin(2 * pi * t); s2 = sin(2 * pi * t - .7); q = sin(4 * pi * t + 1)
    return avec(REPOS, bassin=(-.012 + .004 * s2, 0, -.02 + .004 * s), torse=(3 - 1.6 * s, 0, -6), dos=(-.6 * s, 2 + .5 * s2, 0), tete=(1.4 * s2, 6 + 1.5 * s2, 4 + 5 * sin(2 * pi * t + .5)),
        mainG=(.3, -.257 - .004 * s, .985 + .006 * s), pu=(-.07 + .004 * s2, -.05, 1), lampe=(1.2 * q, 2.6 * s), ech=(-14 + 3 * s, 2 * s2, -12 + 5 * s2, 10 + 4 * q))
# --- marche : 32 images, le sol défile ---
PAS, APPUI, CYCLE = .42, .58, 32
VITESSE = PAS / (APPUI * CYCLE / IPS)
def pied(p):
    p %= 1
    if p < APPUI:
        k = p / APPUI; y = -PAS / 2 + PAS * k; a = -16 * (1 - lisse(0, .18, k)) + 34 * lisse(.62, 1, k) ; return y, 0, a
    k = (p - APPUI) / (1 - APPUI); y = PAS / 2 - PAS * (k * k * (3 - 2 * k)); return y, .075 * sin(pi * k) ** 1.3, mix(34, -16, lisse(0, .8, k))
def marche(t):
    c1, s1 = cos(2 * pi * t), sin(2 * pi * t); c2 = cos(4 * pi * (t - APPUI / 2 + .02)); g, d = pied(t), pied(t + .5)
    # la perche avance avec le pied gauche : pointe au sol pendant l'appui, puis relevée
    y, lev, _ = pied(t); tip = V((-.47, y - .2, .008 + lev * .9)); hy = -.21 + (y) * .52
    prise = V((-.47, hy, 1.12 + lev * .8 - .012 * c2)); u = (prise - tip).normalized()
    return avec(REPOS, pt=tuple(tip), pu=tuple(u), prise=1.12, bassin=(.014 * sin(2 * pi * t), -.0, -.052 + .014 * c2), bassinR=(3, 2.4 * s1, -7 * c1), dos=(2, -1.6 * s1, 5 * c1), torse=(3, 0, 6 * c1), cou=(0, 0, -2 * c1), tete=(-3 + 1.2 * c2, 0, -2 * c1),
        piedG=(-.02, g[0], g[1], g[2], 4), piedD=(.02, d[0], d[1], d[2], -4),
        mainG=(.345, -.045 + .17 * c1, .82 + .03 * abs(c1)), coudeG=(.5, .9, -.1), doigtsG=(-.08, -.25 + .25 * c1, -1), pouceG=(-.25, -1, .1),
        ech=(-6 + 3 * s1, 9 + 4 * c2, -4 + 5 * sin(2 * pi * t - 1), 9 + 7 * cos(4 * pi * t - 1.2)), basque=6 + 4 * c2)
# --- embraser : 3,4 s, part du repos et y revient ---
R0 = repos(0)
ELAN = avec(R0, pt=(-.46, -.2, .03), pu=(-.05, -.02, 1), bassin=(.0, .02, -.085), bassinR=(6, 0, -4), torse=(12, 0, -2), dos=(4, 0, 0), tete=(4, 0, -4), mainG=(.33, -.24, .86), ech=(-10, -6, -6, 0), lampe=(0, 0))
HAUT = avec(R0, pt=(-.47, -.24, .45), pu=(-.1, -.1, 1), bassin=(-.02, -.01, -.006), bassinR=(-3, 0, -10), torse=(-7, 0, -10), dos=(-4, -2, -3), cou=(-6, 0, -8), tete=(-10, 0, -16), piedG=(.03, -.05, 0, 12, 14),
    mainG=(.55, -.1, 1.12), coudeG=(.6, .8, -.6), doigtsG=(.75, -.5, .3), pouceG=(0, -.4, 1), ech=(-20, 14, -18, 24), basque=5)
TENU = avec(HAUT, pt=(-.47, -.24, .465), bassin=(-.02, -.01, -.004), ech=(-24, 18, -10, 14), mainG=(.555, -.11, 1.14))
CHOC = avec(R0, pt=(-.46, -.2, .008), pu=(-.06, -.04, 1), bassin=(-.005, .01, -.07), bassinR=(5, 0, -6), torse=(9, 0, -6), tete=(6, 3, 0), mainG=(.36, -.22, .92), ech=(-8, 10, 0, -4), basque=-3)
CLES = [(0, R0, 0), (.45, ELAN, 0), (.85, HAUT, 1), (1.75, TENU, 0), (2.05, CHOC, 1), (2.3, melange_(CHOC, R0, .45), 0), (3.0, R0, 0), (3.4, R0, 0)]
def embraser(s):
    for (t0, a, _), (t1, b, vif) in zip(CLES, CLES[1:]):
        if s <= t1 + 1e-6:
            k = (s - t0) / (t1 - t0); return melange_(a, b, k ** 2.2 if vif and t1 > 2 else 1 - (1 - k) ** 2.6 if vif else k * k * (3 - 2 * k))
    return R0
CLIPS = {'repos': [repos(i / 120) for i in range(121)], 'marche': [marche(i / CYCLE) for i in range(CYCLE + 1)], 'embraser': [embraser(i / IPS) for i in range(int(3.4 * IPS) + 1)]}
for n, tours in (('marche', 8), ('embraser', 1)):
    for r, l in zip(CLIPS[n], pendule(CLIPS[n], tours)): r['lampe'] = l
    print(n, 'balancement max', round(max(abs(x) for r in CLIPS[n] for x in r['lampe'])), 'degrés')
# ---------- écriture des clés ----------
sc.render.fps = IPS; rig.animation_data_create(); ACT = {}
for b in P: b.rotation_mode = 'QUATERNION'
for n, cadres in CLIPS.items():
    MANQUE[0] = 0; act = bpy.data.actions.new(n); act.use_fake_user = True; rig.animation_data.action = act; prec = {}; glisse = []
    for i, r in enumerate(cadres):
        appliquer(r); MAJ()
        if n == 'marche': glisse.append((P['pied.G'].matrix @ V((0, .11, 0))).copy())
        for b in P:
            q = b.rotation_quaternion.copy()
            if b.name in prec and q.dot(prec[b.name]) < 0: q.negate(); b.rotation_quaternion = q
            prec[b.name] = q; b.keyframe_insert('rotation_quaternion', frame=i)
            if b.name in ('bassin', 'perche'): b.keyframe_insert('location', frame=i)
    ACT[n] = act; print(n, len(cadres), 'images ; jambe trop courte de', round(MANQUE[0] * 1000), 'mm au pire')
corps.hide_viewport = False; mo.show_viewport = mo.show_render = True
sc.frame_start = 0; sc.frame_end = 120
rig.animation_data.action = ACT['repos']; sc.frame_set(0)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SORTIE_, 'anime.blend'))
bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); corps.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(SORTIE_, 'allumeur.glb'), export_format='GLB', use_selection=True, export_animation_mode='ACTIONS', export_image_format='JPEG', export_image_quality=86, export_yup=True, export_apply=False, export_force_sampling=True, export_optimize_animation_size=True)
print('VITESSE', round(VITESSE, 3), 'glb', os.path.getsize(os.path.join(SORTIE_, 'allumeur.glb')) // 1024, 'Ko', round(time.time() - T0), 's')
