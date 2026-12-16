# Nature d'« Avant l'hiver » : arbres, buissons, herbes, rochers, gisements de minerai.
import math
from lib import *
from mathutils import noise

def etage(r, h, y, m, seed, seg=9, tomb=.18, nom='etage'):
    """étage d'aiguilles : cône aux bords déchiquetés et un peu tombants"""
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=0, depth=h)
    R = rnd(seed); off = Vector((R.random() * 40, R.random() * 40, R.random() * 40))
    bot = [v for v in bm.verts if v.co.z < 0]
    for v in bm.verts:
        v.co.z += h / 2
        if v.co.z < .01 and v.co.length > .01:
            k = 1 + .32 * noise.noise(v.co * 3 / r + off); v.co.x *= k; v.co.y *= k; v.co.z -= tomb * h * (k - .7)
    # creuser le dessous pour un bord fin
    for v in bm.verts:
        if v.co.length < .001: v.co.z = h * .25
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if all(v.co.z < h * .3 for v in e.verts)], cuts=1)
    for v in bm.verts: v.co += Vector((noise.noise(v.co * 4 + off) * .04 * r, noise.noise(v.co * 4 + off + Vector((7, 7, 7))) * .04 * r, 0))
    o = obj_bm(bm, nom, M[m]); o.location = G(0, y, 0); o.rotation_euler[2] = R.random() * 6.3
    for f in o.data.polygons: f.use_smooth = False
    return o
def branche(x, y, z, a, L, w, m, seed, tomb=.35):
    """rameau d'aiguilles : touffe aplatie, allongée vers l'extérieur et un peu tombante"""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
    R = rnd(seed); off = Vector((R.random() * 40, R.random() * 40, R.random() * 40))
    for v in bm.verts:
        v.co *= 1 + .25 * noise.noise(v.co * 1.7 + off)
        u = (v.co.x + 1) / 2   # 0 au tronc, 1 au bout
        v.co = Vector((u * L, v.co.y * w * (1 - .55 * u), v.co.z * w * .32 - tomb * L * u * u))
    o = obj_bm(bm, 'rameau', M[m]); o.location = G(x, y, z); o.rotation_euler[2] = a
    for f in o.data.polygons: f.use_smooth = False
    return o
def resineux(H, R0, n, seed, couleurs=('aiguillesF', 'aiguilles', 'aiguillesC'), tronc=.11):
    # allégé le 15/12 (performances : ~1 300 → ~600 triangles) : moins de rameaux par étage, étages à 6 pans, plus de racines
    R = rnd(seed)
    cyl(tronc, H * .92, 0, 0, 0, 'ecorce', 6, 0, 'tronc', r2=tronc * .25)
    for i in range(n):
        f = i / (n - 1); y = H * (.2 + .7 * f); L = R0 * (1 - .82 * f) + .08; nb = max(2, int(4.6 - 2.4 * f))
        m = couleurs[min(2, int(f * 2.99))]
        for j in range(nb):
            a = j / nb * 6.283 + R.random() * .5 + i * .7
            branche(0, y, 0, a, L * (.9 + R.random() * .3), .24 + L * .26, m if R.random() < .75 else couleurs[max(0, min(2, int(f * 2.99) - 1))], seed * 100 + i * 10 + j, .38)
        etage(L * .62, H * .15, y - H * .03, m, seed * 13 + i, 6, .1)
    etage(.18, H * .16, H * .9, couleurs[2], seed + 77, 6, 0)
# versions allégées pour le lointain (retour du 14/12 : 20 images/s) : pas de rameaux, des étages pleins ; même silhouette
def resineux_lod(H, R0, n, seed, couleurs=('aiguillesF', 'aiguilles', 'aiguillesC'), tronc=.11):
    cyl(tronc, H * .92, 0, 0, 0, 'ecorce', 5, 0, 'tronc', r2=tronc * .25)
    for i in range(0, n, 2 if n > 5 else 1):
        f = i / (n - 1); y = H * (.2 + .7 * f); L = R0 * (1 - .82 * f) + .08
        etage(L * 1.02, H * .24, y - H * .1, couleurs[min(2, int(f * 2.99))], seed * 13 + i, 7, .2)
    etage(.18, H * .16, H * .9, couleurs[2], seed + 77, 5, 0)
def bouleau_lod(): bouleau(); _decimer(.45)
# 16/12 : les versions lointaines sont le modèle complet simplifié (modificateur Decimate) : même silhouette, mêmes couleurs ;
# avant, des cônes pleins (resineux_lod) qui ne ressemblaient pas aux arbres de près (« effet d'apparition bizarre »)
def _decimer(ratio):
    for o in list(bpy.context.scene.objects):
        if o.type != 'MESH' or len(o.data.polygons) < 12: continue
        m = o.modifiers.new('dec', 'DECIMATE'); m.ratio = ratio
        bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=m.name)
def pin_lod(): resineux(4.4, 1.15, 8, 1); _decimer(.45)
def pin2_lod(): resineux(3.4, 1.35, 7, 2, tronc=.13); _decimer(.45)
def sapin_lod(): resineux(1.9, .72, 5, 3, ('aiguilles', 'aiguillesC', 'aiguillesC'), .07); _decimer(.45)
def pin(): resineux(4.4, 1.15, 8, 1)
def pin2(): resineux(3.4, 1.35, 7, 2, tronc=.13)
def sapin(): resineux(1.9, .72, 5, 3, ('aiguilles', 'aiguillesC', 'aiguillesC'), .07)
def feuillage(r, x, y, z, m, seed, nom='feuillage'):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
    R = rnd(seed); off = Vector((R.random() * 40, R.random() * 40, R.random() * 40))
    for v in bm.verts: v.co *= 1 + .35 * noise.noise(v.co * 2.2 / r + off)
    o = obj_bm(bm, nom, M[m]); o.location = G(x, y, z); o.scale = (1, 1, .82)
    return o
def bouleau():
    # allégé le 15/12 (performances : ~1 600 → ~700 triangles) : 8 touffes plus grosses au lieu de 16, tronc et marques à 6 pans
    cyl(.07, 2.6, 0, 0, 0, 'blanc', 6, 0, 'tronc', r2=.04)
    for (y, h) in ((.4, .06), (.85, .04), (1.3, .05), (1.75, .04), (2.1, .03)): cyl(.072 - y * .011, h, 0, y, 0, 'noir', 6, 0, 'marque', r2=.07 - y * .011, ouvert=True)
    for (a, y, L) in ((.5, 1.4, .6), (2.6, 1.7, .5), (4.4, 1.2, .55)): poutre((0, y, 0), (math.cos(a) * L, y + .5, math.sin(a) * L), .04, .04, 'blanc', 'branche')
    R = rnd(5)
    for i in range(8):
        a = i / 8 * 6.283 + R.random() * .6; d = .15 + R.random() * .4; y = 1.75 + R.random() * 1.0 - d * .4
        feuillage(.3 + R.random() * .16, math.cos(a) * d, y, math.sin(a) * d, ('feuille', 'feuilleF', 'feuilleC')[i % 3], 50 + i)
    for (a, y, L) in ((1.2, 2.0, .45), (3.3, 2.2, .4), (5.3, 1.9, .45)): poutre((0, y, 0), (math.cos(a) * L, y + .4, math.sin(a) * L), .025, .025, 'blanc', 'rameau')
def buisson():
    for i, (x, z, r) in enumerate(((0, 0, .45), (.5, .25, .35), (-.4, .3, .3), (.2, -.45, .32), (1.2, -.6, .28), (-1.0, -.6, .3))):
        feuillage(r, x, r * .55, z, ('feuilleF', 'feuille', 'aiguilles')[i % 3], 70 + i, 'touffe')
    for (x, z) in ((.35, .0), (-.1, .2), (.1, -.2), (.55, .3), (-.42, .32)): sphere(.03, x, hauteur(x, z) - .01, z, 'rouge', 6, 4, 'baie')
def brin(x, z, h, a, m, pench=.25):
    bm = bmesh.new(); w = .025
    v = [bm.verts.new((-w, 0, 0)), bm.verts.new((w, 0, 0)), bm.verts.new((w * .5, pench * h * .4, h * .6)), bm.verts.new((-w * .5, pench * h * .4, h * .6)), bm.verts.new((0, pench * h, h))]
    bm.faces.new((v[0], v[1], v[2], v[3])); bm.faces.new((v[3], v[2], v[4]))
    o = obj_bm(bm, 'brin', M[m]); o.location = G(x, 0, z); o.rotation_euler[2] = a
    s = o.modifiers.new('ep', 'SOLIDIFY'); s.thickness = .006
    return o
def herbe():
    R = rnd(9)
    for t, (cx, cz) in enumerate(((0, 0), (.55, .35), (-.5, .3), (.15, -.5), (-.35, -.45), (.6, -.3), (-.05, .6), (-.7, -.05))):
        for i in range(14):
            a = R.random() * 6.3; d = R.random() * .1
            brin(cx + math.cos(a) * d, cz + math.sin(a) * d, .22 + R.random() * .22, R.random() * 6.3, R.choice(('herbe', 'herbeF', 'herbeS')))
    for (x, z, m) in ((.3, .1, 'blanc'), (-.2, -.1, 'jaune'), (.45, -.5, 'blanc'), (-.6, .55, 'jaune')):
        barre((x, 0, z), (x + .02, .3, z), .006, 'herbeF', 4, 'tige'); sphere(.03, x + .02, .31, z, m, 8, 4, 'fleur', (1, .5, 1))
def souche():
    cyl(.24, .32, 0, 0, 0, 'ecorce', 12, .02, 'souche'); cyl(.2, .01, 0, .32, 0, 'bois', 12, 0, 'cerne')
    for k in range(4):
        a = k * 1.6; poutre((math.cos(a) * .18, .12, math.sin(a) * .18), (math.cos(a) * .4, 0, math.sin(a) * .4), .09, .08, 'ecorce', 'racine')
    cyl(.15, 1.4, .3, .15, .3, 'ecorce', 10, .02, 'rondin', 'x').rotation_euler[2] = .5
    o = cyl(.12, .01, 0, 0, 0, 'bois', 10, 0, 'cerneR', 'x')
    o.location = G(.3 + 1.4 * math.cos(.5), .15, .3 - 1.4 * math.sin(.5)); o.rotation_euler = (0, math.pi / 2, .5)
    for (x, z) in ((.9, .7), (1.1, .4)): sphere(.05, x, .1, z, 'blanc', 8, 4, 'champi', (1, .5, 1)); cyl(.015, .08, x, 0, z, 'creme', 6, 0, 'pied')
    feuillage(.18, -.3, .08, .2, 'mousse', 3, 'mousse')
def rochers():
    for i, (x, z, r, e) in enumerate(((0, 0, .7, (1, .75, 1)), (.85, .4, .42, (1, .8, 1.1)), (-.7, .55, .35, (1.2, .7, 1)), (.3, -.75, .3, (1, .6, 1)), (-.4, -.6, .18, (1, .8, 1)))):
        roc(r, x, 0, z, ('roche', 'rocheC', 'roche')[i % 3], 20 + i, 2, e)
    for (x, z) in ((.6, -.2), (-.2, .7)): roc(.08, x, 0, z, 'rocheF', 40 + int(x * 10), 1)
def tache(m, seed, r=1.15):
    o = roc(r, 0, -r * .3 * .04 - .0, 0, m, seed + 500, 2, (1.15, .04, 1), 'tache', .35); o.location.z = -.005; return o
def gisement(base, minerai, seed, eclats=8, veine=True, sol=None):
    if sol: tache(sol, seed)
    R = rnd(seed)
    for i, (x, z, r) in enumerate(((0, 0, .55), (.7, .35, .38), (-.6, .4, .34), (.25, -.65, .32))):
        roc(r, x, 0, z, base, seed + i, 2, (1, .75, 1))
    for i in range(eclats):
        a = R.random() * 6.3; d = .3 + R.random() * .6
        roc(.08 + R.random() * .1, math.cos(a) * d, .05, math.sin(a) * d, minerai, seed * 3 + i, 1, (1, .8, 1), 'eclat', .35)
    if veine:
        for i in range(5):
            a = R.random() * 6.3; d = R.random() * .35; x, z = math.cos(a) * d * .8, math.sin(a) * d * .8
            roc(.12 + R.random() * .06, x, hauteur(x, z, .3) - .07, z, minerai, seed * 7 + i, 1, (1, .55, 1), 'veine', .3)
def gisement_fer(): gisement('rocheF', 'minFer', 31, 9, True, 'terre')
def gisement_cuivre():
    gisement('roche', 'cuivreBrut', 41, 6, True, 'terre')
    R = rnd(43)
    for i in range(9):   # cristaux de malachite plantés dans la roche
        a = R.random() * 6.3; d = .15 + R.random() * .7; h = .12 + R.random() * .16; x, z = math.cos(a) * d, math.sin(a) * d
        o = cyl(.05 + R.random() * .03, h, x, hauteur(x, z) - .04, z, 'minCuivre', 6, 0, 'cristal', r2=.01, lisse=False)
        o.rotation_euler = (R.random() - .5, R.random() - .5, R.random() * 6)
def gisement_charbon():
    tache('charbon', 51)
    R = rnd(51)
    for i, (x, z, r) in enumerate(((0, 0, .5), (.65, .35, .36), (-.55, .4, .32), (.2, -.6, .3), (-.4, -.4, .25))):
        roc(r, x, 0, z, 'charbon', 51 + i, 1, (1, .7, 1), 'bloc', .2)
    for i in range(10):
        a = R.random() * 6.3; d = .4 + R.random() * .6; roc(.06 + R.random() * .07, math.cos(a) * d, 0, math.sin(a) * d, 'charbon', 70 + i, 1)
def gisement_calcaire():
    tache('sable', 61, 1.2)
    R = rnd(61)
    for i, (x, z, r, sy) in enumerate(((0, 0, .6, .55), (.75, .45, .38, .5), (-.65, .35, .36, .6), (.2, -.65, .34, .45), (-.4, -.45, .25, .5))):
        roc(r, x, 0, z, 'calcaire', 61 + i, 2, (1.1, sy, 1), 'strate', .18)
        roc(r * .8, x + .05, r * sy * 1.1, z, 'calcaire', 81 + i, 1, (1.1, sy * .6, 1), 'strate', .15)
    for i in range(10):
        a = R.random() * 6.3; d = .5 + R.random() * .5; roc(.05 + R.random() * .05, math.cos(a) * d, 0, math.sin(a) * d, 'calcaire', 90 + i, 1)

# affleurements (comparatif de la maquette 18, direction B) : une grande roche à moitié enterrée, le minerai en veines sur ses faces
def affleurement(base, minerai, seed, veines=8, ep=.35):
    R = rnd(seed)
    roc(.9, 0, -.18, 0, base, seed, 2, (1.4, .62, 1.05), 'bloc', .3)
    roc(.48, .8, -.1, .5, base, seed + 1, 2, (1, .55, 1), 'bloc', .3)
    for b in range(2):   # deux veines qui serpentent sur la roche, en éclats serrés et à peine saillants
        z0 = (b - .5) * .55
        for i in range(veines * 2):
            t = i / (veines * 2 - 1) - .5; x = t * 1.8 * (1 - b * .3); z = z0 + .15 * math.sin(t * 5 + b * 2) + (R.random() - .5) * .06
            roc(.11 + R.random() * .04, x, hauteur(x, z, .3) - .045, z, minerai, seed * 5 + i + b * 50, 1, (1.4, ep, .75), 'veine', .25)
    for i in range(6):
        a = R.random() * 6.3; d = 1.05 + R.random() * .35
        roc(.07 + R.random() * .07, math.cos(a) * d, 0, math.sin(a) * d, minerai if i % 2 else base, seed * 9 + i, 1, (1, .7, 1), 'eclat', .3)
def affleurement_fer(): affleurement('rocheNue', 'minFer', 131, 10, .45)
def affleurement_cuivre():
    affleurement('rocheNue', 'minCuivre', 141)
    R = rnd(143)
    for i in range(7):
        a = R.random() * 6.3; d = .1 + R.random() * .6; x, z = math.cos(a) * d, math.sin(a) * d * .7
        o = cyl(.05 + R.random() * .03, .18 + R.random() * .15, x, hauteur(x, z) - .05, z, 'minCuivre', 6, 0, 'cristal', r2=.01, lisse=False)
        o.rotation_euler = (R.random() - .5, R.random() - .5, R.random() * 6)
def affleurement_charbon(): affleurement('rocheNue', 'charbon', 151, 10, .5)
def affleurement_calcaire():
    R = rnd(161)
    for k in range(3):
        roc(.9 - k * .2, k * .08, -.15 + k * .22, 0, 'calcaire', 161 + k, 2, (1.4, .3, 1.05), 'strate', .14)
    roc(.45, .85, -.08, .5, 'calcaire', 170, 2, (1.1, .4, 1), 'strate', .15)
    for i in range(6):
        a = R.random() * 6.3; d = 1.05 + R.random() * .35; roc(.06 + R.random() * .06, math.cos(a) * d, 0, math.sin(a) * d, 'calcaire', 180 + i, 1)

MODELES = {
    'pin': (pin, dict(taille=1024, distance=.6)), 'pin2': (pin2, dict(taille=512, distance=.6)), 'sapin': (sapin, dict(taille=512, distance=.5)),
    'bouleau': (bouleau, dict(taille=512, distance=.6)), 'buisson': (buisson, dict(taille=512, distance=.4)), 'herbe': (herbe, dict(taille=256, distance=.15)),
    'pin-lod': (pin_lod, dict(taille=256, distance=.6)), 'pin2-lod': (pin2_lod, dict(taille=256, distance=.6)), 'sapin-lod': (sapin_lod, dict(taille=256, distance=.5)),
    'bouleau-lod': (bouleau_lod, dict(taille=256, distance=.6)),
    'souche': (souche, dict(taille=512, distance=.3)), 'rochers': (rochers, dict(taille=512, distance=.5)),
    'gisement-fer': (gisement_fer, dict(taille=512, distance=.4)), 'gisement-cuivre': (gisement_cuivre, dict(taille=512, distance=.4)),
    'gisement-charbon': (gisement_charbon, dict(taille=512, distance=.4)), 'gisement-calcaire': (gisement_calcaire, dict(taille=512, distance=.4)),
    **{'affleurement-' + o: (globals()['affleurement_' + o], dict(taille=512, distance=.5)) for o in ('fer', 'cuivre', 'charbon', 'calcaire')},
}
