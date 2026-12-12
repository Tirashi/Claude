# Hangar de stockage d'« Avant l'hiver », fait dans Blender (comparaison avec le modèle écrit en code).
# Usage : blender -b --python outils/avant-l-hiver/blender/hangar.py
# Sortie : hangar.glb (modèle) et hangar-ao.png (occlusion ambiante cuite, sur l'unique jeu d'UV), à côté de ce script.
# Repère du jeu : x = devant (portes), y = haut, z = côté ; une case = 1. Converti ici en repère Blender (x, -z, y).
import bpy, bmesh, math, os
from mathutils import Vector
ICI = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
COL = sc.collection

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
MATS = {}
def mat(nom, h, rough=.6, metal=0., emis=None, ei=0.):
    if nom in MATS: return MATS[nom]
    m = bpy.data.materials.new(nom); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = lin(h); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if emis:
        p.inputs['Emission Color'].default_value = lin(emis); p.inputs['Emission Strength'].default_value = ei
    MATS[nom] = m; return m
M = dict(
    beton=mat('beton', '#9b9a93', .95), betonF=mat('betonF', '#7d7c76', .95),
    bardage=mat('bardage', '#d9dcda', .42, .35), bleu=mat('bleu', '#2f5f86', .45, .35),
    acier=mat('acier', '#3d4248', .45, .7), acierC=mat('acierC', '#9aa2a9', .38, .75),
    jaune=mat('jaune', '#e2ad2b', .5), noir=mat('noir', '#1d2024', .6), toit=mat('toit', '#3a3d41', .9),
    vitre=mat('vitre', '#6f8ea3', .22, .25), lame=mat('lame', '#8d939a', .4, .55), blanc=mat('blanc', '#f1f2ef', .5),
    rouge=mat('rouge', '#c2452f', .55), orange=mat('orange', '#e2682a', .6), bois=mat('bois', '#b88a55', .8), bois2=mat('bois2', '#8a6238', .8),
    caisseB=mat('caisseB', '#3f6fa0', .6), chaud=mat('chaud', '#ffcf8a', .6, 0, '#ffb055', 2.5),
    cyan=mat('cyan', '#6fe0ff', .3, 0, '#2ec8ff', 4.), feu=mat('feu', '#ff3b2a', .3, 0, '#ff2010', 6.), lampe=mat('lampe', '#fff6d8', .3, 0, '#fff1c0', 5.),
    peinture=mat('peinture', '#e9e9e4', .7), grille=mat('grille', '#25292d', .5, .6))

def G(x, y, z): return Vector((x, -z, y))
def obj_from_bm(bm, nom, m):
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nom, me); COL.objects.link(o); me.materials.append(m); return o
def bevel(o, w=.03, seg=2, angle=40):
    b = o.modifiers.new('bev', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(angle); b.harden_normals = False
    return o
def box(w, h, d, x, y, z, m, bev=.025, nom='boite', rz=0, seg=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * w, -v.co.z * d, v.co.y * h + h / 2))
    o = obj_from_bm(bm, nom, m); o.location = G(x, y, z); o.rotation_euler[2] = rz
    if bev: bevel(o, min(bev, w / 2.2, h / 2.2, d / 2.2), seg)
    return o
def cyl(r, h, x, y, z, m, seg=24, bev=.015, nom='cyl', axe='y', r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    for v in bm.verts: v.co.z += h / 2
    o = obj_from_bm(bm, nom, m); o.location = G(x, y, z)
    if axe == 'x': o.rotation_euler = (0, math.pi / 2, 0)
    if axe == 'z': o.rotation_euler = (math.pi / 2, 0, 0)
    if bev: bevel(o, bev, 2, 30)
    for f in o.data.polygons: f.use_smooth = True
    return o
def tube(pts, r, m, nom='tube'):
    cu = bpy.data.curves.new(nom, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (*G(*p), 1)
    o = bpy.data.objects.new(nom, cu); COL.objects.link(o); cu.materials.append(m); return o
def texte(t, taille, x, y, z, m, ep=.02, rz=0, nom='texte', bev=.004, res=6):
    cu = bpy.data.curves.new(nom, 'FONT'); cu.body = t; cu.size = taille; cu.extrude = ep; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    cu.bevel_depth = bev; cu.resolution_u = res
    o = bpy.data.objects.new(nom, cu); COL.objects.link(o); cu.materials.append(m)
    o.location = G(x, y, z); o.rotation_euler = (math.pi / 2, 0, math.pi / 2 + rz); return o

B = .16          # dessus de la dalle
X0 = -.2         # le corps est décalé vers l'arrière
WX, WZ, HB = 6.2, 6.0, 3.0   # corps : profondeur, largeur, hauteur des murs
Y0 = B + .3      # bas des murs (sur le socle)
TOP = Y0 + HB    # haut des murs
XF = X0 + WX / 2 # façade (portes)

# ---- dalle : béton, joints de dilatation, bordure, bande de sécurité devant les portes
box(7.88, .16, 7.88, 0, 0, 0, M['beton'], .03, 'dalle')
for i in (-2, 0, 2):
    box(.035, .012, 7.7, i, B - .006, 0, M['betonF'], 0, 'joint'); box(7.7, .012, .035, 0, B - .006, i, M['betonF'], 0, 'joint')
box(.55, .02, 5.6, 3.42, B, 0, M['jaune'], 0, 'bande')
for k in range(9): box(.56, .022, .26, 3.42, B, -2.5 + k * .62, M['noir'], 0, 'bande').rotation_euler[2] = .5
for z in (-1.5, 1.5):  # marquage au sol devant chaque porte
    box(1.6, .014, .06, 3.75, B, z - 1.0, M['peinture'], 0, 'marq'); box(1.6, .014, .06, 3.75, B, z + 1.0, M['peinture'], 0, 'marq')
# ---- socle et corps
box(WX + .14, .3, WZ + .14, X0, B, 0, M['betonF'], .03, 'socle')
# bardage nervuré : un plateau et des nervures (modificateur Réseau), interrompu autour des ouvertures
def nervures(axe, c0, c1, fixe, cote, y0, y1):
    """axe 'x' : mur le long de x (côtés, z = fixe) ; axe 'z' : mur le long de z (façade / arrière, x = fixe). cote = +1/-1 vers l'extérieur"""
    L = c1 - c0; h = y1 - y0
    if L < .1 or h < .05: return
    if axe == 'x':
        box(L, h, .07, (c0 + c1) / 2, y0, fixe, M['bardage'], .008, 'mur', 0, 1)
        n = max(1, int(round(L / .2))); pas = L / n
        r = box(.05, h - .02, .05, c0 + pas / 2, y0 + .01, fixe + cote * .055, M['bardage'], .015, 'nervure', 0, 1)
        if n > 1:
            m = r.modifiers.new('reseau', 'ARRAY'); m.count = n; m.use_relative_offset = False; m.use_constant_offset = True; m.constant_offset_displace = (pas, 0, 0); r.modifiers.move(1, 0)
    else:
        box(.07, h, L, fixe, y0, (c0 + c1) / 2, M['bardage'], .008, 'mur', 0, 1)
        n = max(1, int(round(L / .2))); pas = L / n
        r = box(.05, h - .02, .05, fixe + cote * .055, y0 + .01, c0 + pas / 2, M['bardage'], .015, 'nervure', 0, 1)
        if n > 1:
            m = r.modifiers.new('reseau', 'ARRAY'); m.count = n; m.use_relative_offset = False; m.use_constant_offset = True; m.constant_offset_displace = (0, -pas, 0); r.modifiers.move(1, 0)
XB = X0 - WX / 2
WIN = (X0 - 2.55, X0 + 2.55, Y0 + 1.7, Y0 + 2.42)   # bande de fenêtres des côtés
for z, cote in ((WZ / 2, 1), (-WZ / 2, -1)):
    nervures('x', XB, WIN[0], z, cote, Y0, TOP); nervures('x', WIN[1], XF, z, cote, Y0, TOP)
    nervures('x', WIN[0], WIN[1], z, cote, Y0, WIN[2]); nervures('x', WIN[0], WIN[1], z, cote, WIN[3], TOP)
DH = Y0 + 2.45   # haut des baies des portes
for (c0, c1) in ((-WZ / 2, -2.62), (-.38, .38), (2.62, WZ / 2)): nervures('z', c0, c1, XF, 1, Y0, TOP - .32)
for (c0, c1) in ((-2.62, -.38), (.38, 2.62)): nervures('z', c0, c1, XF, 1, DH + .3, TOP - .32)
for (c0, c1) in ((-WZ / 2, 1.22), (2.18, WZ / 2)): nervures('z', c0, c1, XB, -1, Y0, TOP)
nervures('z', 1.22, 2.18, XB, -1, Y0 + 1.98, TOP)
for zc in (-1.5, 1.5): box(.6, DH + .3 - Y0, 2.24, XF - .3, Y0, zc, M['betonF'], 0, 'embrasure')  # fond des baies
# poteaux en acier (profilés) aux angles et entre les travées
for x in (X0 - WX / 2, X0 - WX / 2 + 1.55, X0, X0 + 1.55, XF):
    for z in (-WZ / 2 - .06, WZ / 2 + .06):
        box(.2, HB, .14, x, Y0, z, M['acier'], .02, 'poteau')
for z in (-WZ / 2, -1.5 - 1.25, 0, 1.5 + 1.25, WZ / 2):
    box(.14, HB, .2, X0 - WX / 2 - .06, Y0, z, M['acier'], .02, 'poteau')
# bandeau bleu en cadre (acrotère), couvertine, membrane du toit à la hauteur où les drones se posent dans le jeu (3,54)
ROOF = 3.54
def cadre(ep, h, y, m, deb, nom):
    W2, Z2 = WX / 2 + deb, WZ / 2 + deb
    box(WX + 2 * deb, h, ep, X0, y, Z2 - ep / 2, m, .02, nom); box(WX + 2 * deb, h, ep, X0, y, -Z2 + ep / 2, m, .02, nom)
    box(ep, h, WZ + 2 * deb - 2 * ep, X0 + W2 - ep / 2, y, 0, m, .02, nom); box(ep, h, WZ + 2 * deb - 2 * ep, X0 - W2 + ep / 2, y, 0, m, .02, nom)
cadre(.2, .52, TOP - .32, M['bleu'], .13, 'bandeau')
cadre(.26, .06, TOP + .2, M['acierC'], .16, 'couvertine')
box(WX - .1, ROOF - TOP + .02, WZ - .1, X0, TOP - .02, 0, M['toit'], .01, 'toit')
# bandes de fenêtres sur les côtés
for z in (-WZ / 2 - .05, WZ / 2 + .05):
    box(5.1, .72, .06, X0, Y0 + 1.7, z, M['vitre'], .01, 'vitre')
    box(5.2, .07, .14, X0, Y0 + 1.66, z, M['acier'], .015, 'cadre'); box(5.2, .07, .14, X0, Y0 + 2.4, z, M['acier'], .015, 'cadre')
    for k in range(7): box(.05, .72, .12, X0 - 2.55 + k * 5.1 / 6, Y0 + 1.7, z, M['acier'], .01, 'meneau')
# portes roulantes à lames, cadres jaunes ; la droite à demi levée, intérieur éclairé et caisses
for k, zc in enumerate((-1.5, 1.5)):
    for o in (-1.12, 1.12): box(.16, 2.75, .16, XF + .08, Y0, zc + o, M['jaune'], .03, 'cadreP')
    box(.18, .22, 2.4, XF + .08, Y0 + 2.45, zc, M['jaune'], .03, 'linteau')
    box(.26, .26, 2.2, XF - .25, Y0 + 2.2, zc, M['acier'], .04, 'caisson')
    h = 2.45 if k == 0 else 1.0; y0 = Y0 if k == 0 else Y0 + 1.45
    for i in range(int(h / .14)): box(.05, .12, 2.04, XF + .04, y0 + i * .14, zc, M['lame'], .02, 'lame', 0, 1)
    if k == 1:
        box(.04, 1.45, 2.06, XF - .55, Y0, zc, M['chaud'], 0, 'interieur')
        box(.5, .42, .5, XF - .2, Y0, zc - .5, M['bois'], .03, 'caisse'); box(.45, .38, .45, XF - .2, Y0 + .42, zc - .5, M['caisseB'], .03, 'caisse')
        box(.5, .46, .5, XF - .2, Y0, zc + .45, M['bois2'], .03, 'caisse')
        box(1.1, .1, 1.1, XF + .55, B, zc + .15, M['bois'], .02, 'palette')
        for dz in (-.3, .25): box(.45, .38, .45, XF + .55, B + .1, zc + dz, M['bois'], .025, 'caisse')
    box(.12, .08, .5, XF + .08, Y0 + 1.0, zc + 1.4, M['jaune'], .02, 'butoir')
# enseigne : plaque, lettres en relief, éclairs jaunes
box(.04, .4, 3.4, XF + .2, TOP - .27, 0, M['bleu'], .01, 'plaque')
texte('HANGAR', .3, XF + .22, TOP - .07, .22, M['blanc'], .02, 0, 'lettres')
for zc in (-1.55, 1.55):
    for i in range(3):
        box(.03, .24, .06, XF + .23, TOP - .19, zc - .1 + i * .1, M['jaune'], 0, 'chevron').rotation_euler[0] = .45
# porte de service à l'arrière, auvent, escalier
box(.06, 1.95, .9, X0 - WX / 2 - .05, Y0, 1.7, M['acier'], .015, 'porte')
box(.06, .05, .1, X0 - WX / 2 - .1, Y0 + 1.0, 1.42, M['acierC'], 0, 'poignee')
box(.7, .06, 1.2, X0 - WX / 2 - .35, Y0 + 2.2, 1.7, M['acier'], .02, 'auvent')
for i in range(2): box(.35, .15, 1.0, X0 - WX / 2 - .3 - i * .3, B + i * .15, 1.7, M['betonF'], .02, 'marche')
# descentes d'eau pluviale aux angles
for (x, z) in ((XF + .12, WZ / 2 + .14), (XF + .12, -WZ / 2 - .14), (X0 - WX / 2 - .12, WZ / 2 + .14), (X0 - WX / 2 - .12, -WZ / 2 - .14)):
    tube([(x, TOP + .1, z), (x, B + .35, z), (x + (.25 if x > 0 else -.25), B + .2, z)], .055, M['acierC'], 'descente')
# échelle à crinoline sur l'arrière
lx, lz = X0 - WX / 2 - .22, -2.1
for o in (-.22, .22): box(.05, TOP + .6 - B, .05, lx, B, lz + o, M['acierC'], .01, 'montant')
for i in range(int((TOP + .5 - B - .5) / .3)): box(.04, .04, .44, lx, B + .5 + i * .3, lz, M['acierC'], 0, 'barreau')
for i in range(6):
    y = B + 1.9 + i * .3
    tube([(lx, y, lz - .26), (lx - .4, y, lz - .26), (lx - .48, y, lz), (lx - .4, y, lz + .26), (lx, y, lz + .26)], .018, M['acierC'], 'crinoline')
# toit : centrales de traitement d'air, ventilations, lanterneaux, chemin de câbles, aires de drones
def clim(x, z):
    box(1.1, .6, .7, x, ROOF, z, M['blanc'], .05, 'clim')
    for dx in (-.25, .25):
        cyl(.21, .03, x + dx, ROOF + .6, z, M['grille'], 20, 0, 'grille'); cyl(.06, .05, x + dx, ROOF + .6, z, M['acier'], 12, 0, 'moyeu')
    for i in range(5): box(.012, .3, .6, x - .56, ROOF + .15, z - .0, M['acier'], 0, 'ailette').location = G(x - .56, ROOF + .15, z - .24 + i * .12)
clim(-2.65, 2.3)
for (x, z) in ((2.25, 2.4), (2.25, .55)):
    box(.62, .28, .62, x, ROOF, z, M['acierC'], .04, 'ventil'); cyl(.24, .16, x, ROOF + .28, z, M['acier'], 20, .02, 'ventil'); cyl(.3, .04, x, ROOF + .48, z, M['acier'], 20, .01, 'chapeau')
    for i in range(3): box(.02, .14, .02, x + .2 * math.cos(i * 2.1), ROOF + .34, z + .2 * math.sin(i * 2.1), M['acier'], 0, 'tige')
for (x, z) in ((-.9, 2.3), (.6, 2.3)):
    box(1.0, .22, .7, x, ROOF, z, M['acierC'], .03, 'lanterneau'); box(.9, .06, .6, x, ROOF + .22, z, M['vitre'], .02, 'lanterneau')
tube([(-2.65, ROOF + .2, 1.9), (-2.65, ROOF + .2, .2), (1.6, ROOF + .2, .2), (2.0, ROOF + .2, .55)], .04, M['acier'], 'cable')
PADS = [(-1.9, -1.45), (1.0, -1.45), (-.45, 1.5)]
for i, (px, pz) in enumerate(PADS):
    cyl(1.0, .05, px, ROOF, pz, M['noir'], 40, .01, 'aire')
    bpy.ops.mesh.primitive_torus_add(major_radius=.8, minor_radius=.04, major_segments=48, minor_segments=6, location=G(px, ROOF + .06, pz))
    t = bpy.context.active_object; t.name = 'anneau'; t.data.materials.append(M['jaune'])
    texte('H', .55, px, ROOF + .055, pz, M['peinture'], .004, 0, 'H').rotation_euler = (0, 0, math.pi / 2)
# lampadaires de toit
for z in (2.7, -2.7):
    x = 2.5; cyl(.05, 1.0, x, ROOF, z, M['acier'], 10, .01, 'mat'); box(.46, .08, .2, x + .18, ROOF + 1.0, z, M['acier'], .02, 'tete')
    box(.36, .02, .15, x + .2, ROOF + .985, z, M['lampe'], 0, 'ampoule')
# mât d'antennes (la parabole et le feu sont animés dans le jeu)
mx, mz = -2.9, -2.55
cyl(.07, 3.0, mx, ROOF, mz, M['acierC'], 12, .01, 'mat')
for hh in (.8, 1.6, 2.4): box(.55, .04, .04, mx, ROOF + hh, mz, M['acierC'], .01, 'traverse')
for (dx, dz) in ((.6, .6), (-.6, .6), (.6, -.6)): tube([(mx, ROOF + 2.0, mz), (mx + dx, ROOF + .02, mz + dz)], .01, M['acierC'], 'hauban')
cyl(.05, 1.6, 2.3, ROOF, -2.6, M['acierC'], 10, .01, 'mat_manche')

STATIQUES = [o for o in COL.objects]
# ---- pièces animées (exportées à part, nommées)
def vide(nom, x, y, z):
    e = bpy.data.objects.new(nom, None); COL.objects.link(e); e.location = G(x, y, z); return e
par = vide('Parabole', mx, ROOF + 2.7, mz)
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.55, location=(0, 0, 0))
d = bpy.context.active_object; d.name = 'coupole'
bm = bmesh.new(); bm.from_mesh(d.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > -.2], context='VERTS'); bm.to_mesh(d.data); bm.free()
sol = d.modifiers.new('ep', 'SOLIDIFY'); sol.thickness = .03; d.data.materials.append(M['blanc'])
for f in d.data.polygons: f.use_smooth = True
d.parent = par; d.location = (.15, 0, .35); d.rotation_euler = (0, math.radians(-70), 0)
c = cyl(.03, .55, 0, 0, 0, M['acierC'], 8, 0, 'cornet'); c.parent = par; c.location = (.35, 0, .32); c.rotation_euler = (0, math.radians(-70), 0)
s = cyl(.05, .3, 0, 0, 0, M['acierC'], 10, 0, 'pivot'); s.parent = par; s.location = (0, 0, 0)
feu = vide('Feu', mx, ROOF + 3.05, mz)
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=.08); f = bpy.context.active_object; f.name = 'ampouleFeu'; f.data.materials.append(M['feu']); f.parent = feu
man = vide('Manche', 2.3, ROOF + 1.55, -2.6)
for i in range(4):
    bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=.14 - i * .022, radius2=.12 - i * .022, depth=.24, end_fill_type='NOTHING')
    o = bpy.context.active_object; o.name = 'manche%d' % i; o.data.materials.append(M['orange'] if i % 2 == 0 else M['blanc'])
    o.parent = man; o.location = (.13 + i * .24, 0, 0); o.rotation_euler = (0, math.pi / 2, 0)
    so = o.modifiers.new('ep', 'SOLIDIFY'); so.thickness = .01
    for p in o.data.polygons: p.use_smooth = True
for i, (px, pz) in enumerate(PADS):
    e = vide('Feux%d' % i, px, ROOF + .07, pz)
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=.055); o = bpy.context.active_object; o.name = 'feuAire'; o.data.materials.append(M['cyan'])
        o.parent = e; o.location = (math.cos(a) * .95, -math.sin(a) * .95, 0)
for n in range(1, 7):  # numéro du hangar : un chiffre par nœud, le jeu n'en montre qu'un
    t = texte(str(n), .3, XF + .22, TOP - .07, -.92, M['blanc'], .02, 0, 'N%d' % n, 0, 3)

# ---- appliquer les modificateurs, réunir les pièces fixes, UV d'occlusion, cuisson
bpy.context.view_layer.update()
for o in list(COL.objects):
    if o.type in ('CURVE', 'FONT'):
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        nom = o.name; bpy.ops.object.convert(target='MESH'); o = bpy.context.active_object
        if nom in [s.name for s in STATIQUES] or nom.startswith(('cable', 'descente', 'crinoline', 'hauban', 'lettres', 'H')):
            pass
STATIQUES = [o for o in COL.objects if o.type == 'MESH' and o.parent is None and not o.name.startswith('N') or (o.type == 'MESH' and o.name.startswith('N') and False)]
STATIQUES = [o for o in COL.objects if o.type == 'MESH' and o.parent is None and not (o.name[0] == 'N' and o.name[1:2].isdigit())]
for o in COL.objects:
    if o.type != 'MESH': continue
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    o.data.use_auto_smooth = True; o.data.auto_smooth_angle = math.radians(35)
    for p in o.data.polygons: p.use_smooth = True
bpy.ops.object.select_all(action='DESELECT')
for o in STATIQUES: o.select_set(True)
bpy.context.view_layer.objects.active = STATIQUES[0]
bpy.ops.object.join(); H = bpy.context.active_object; H.name = 'Hangar'
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.004, area_weight=1.0)
bpy.ops.object.mode_set(mode='OBJECT')
print('triangles du corps :', sum(len(p.vertices) - 2 for p in H.data.polygons))
TAILLE = 2048
img = bpy.data.images.new('hangar-ao', TAILLE, TAILLE, alpha=False); img.generated_color = (1, 1, 1, 1)
for m in H.data.materials:
    n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
# un sol sous la dalle pour que l'occlusion de contact soit juste
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -.001)); sol = bpy.context.active_object; sol.name = 'solTmp'
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 96; sc.cycles.use_denoising = False; sc.render.bake.margin = 6
sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = 1.6
bpy.ops.object.select_all(action='DESELECT'); H.select_set(True); bpy.context.view_layer.objects.active = H
bpy.ops.object.bake(type='AO')
img.filepath_raw = os.path.join(ICI, 'hangar-ao.png'); img.file_format = 'PNG'; img.save()
for m in H.data.materials:
    for n in list(m.node_tree.nodes):
        if n.type == 'TEX_IMAGE': m.node_tree.nodes.remove(n)
bpy.data.objects.remove(sol)
# les pièces animées n'ont pas d'UV d'occlusion : une UV unique au milieu de l'image (blanche)
for o in COL.objects:
    if o.type == 'MESH' and o is not H and not o.data.uv_layers:
        o.data.uv_layers.new(name='UVMap')
bpy.ops.export_scene.gltf(filepath=os.path.join(ICI, 'hangar.glb'), export_format='GLB', export_yup=True, export_apply=True,
                          export_texcoords=True, export_normals=True, export_materials='EXPORT', export_extras=False, export_cameras=False, export_lights=False)
# l'occlusion pour le jeu : JPEG 1024 px en niveaux de gris
im2 = bpy.data.images.load(os.path.join(ICI, 'hangar-ao.png')); im2.scale(1024, 1024)
im2.filepath_raw = os.path.join(ICI, 'hangar-ao.jpg'); im2.file_format = 'JPEG'; sc.render.image_settings.quality = 85; im2.save()
os.remove(os.path.join(ICI, 'hangar-ao.png'))
print('fini')
