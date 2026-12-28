# Contrôle des modèles : pièces en lévitation, pièces qui se traversent, pièces animées qui heurtent le reste.
#   blender -b --python controle.py -- foreuse fonderie ...   (sans nom : tous ; « hangar » lance hangar.py s'il n'est dans aucun module)
# Rien n'est exporté : chaque modèle est construit puis analysé ; rapport dans modeles/controle/<nom>.txt.
import sys, os, math, inspect, random, functools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import lib

# 1. chaque objet créé reçoit la ligne du script qui l'a demandé (première ligne hors de lib.py)
LIBF = os.path.abspath(lib.__file__)
def _source():
    ch = []
    for f in inspect.stack()[2:]:
        fn = os.path.abspath(f.filename)
        if fn == LIBF or fn == os.path.abspath(__file__): continue
        if not fn.startswith(lib.ICI): break
        ch.append('%s:%d' % (f.function, f.lineno))
        if len(ch) == 2: break
    return ' < '.join(ch) or '?'
def _enrobe(f):
    @functools.wraps(f)
    def g(*a, **k):
        avant = set(bpy.data.objects.keys())
        r = f(*a, **k)
        src = None
        for o in bpy.data.objects:
            if o.name not in avant and 'src' not in o:
                if src is None: src = _source()
                o['src'] = src
        return r
    return g
for n, f in list(vars(lib).items()):
    if callable(f) and getattr(f, '__module__', None) == 'lib' and n not in ('finir', 'debut', 'col', 'G', 'mat', 'lin', 'rnd', '_m', '_recette', '_defaire', 'bevel', 'enfant'):
        setattr(lib, n, _enrobe(f))

RAPPORT = []
BOUCHES = []   # (x, z, face, mur) de chaque trappe du modèle en cours, pour vérifier que son tapis est dégagé
def dire(*a): RAPPORT.append(' '.join(str(x) for x in a))

def _groupe(o):
    """nom du vide animé dont l'objet dépend (None = fixe)"""
    p = o.parent; g = None
    while p is not None:
        if p.type == 'EMPTY': g = p.name
        p = p.parent
    return g

class Piece:
    def __init__(s, o, dg):
        s.o = o; s.nom = o.name; s.src = o.get('src', '?'); s.grp = _groupe(o)
        ev = o.evaluated_get(dg); me = ev.to_mesh(); mw = o.matrix_world
        s.v = [mw @ v.co for v in me.vertices]
        s.t = []
        me.calc_loop_triangles()   # vraie triangulation : un éventail déborde des faces concaves (seuil d'une porte percée)
        for lt in me.loop_triangles: s.t.append(tuple(lt.vertices))
        ev.to_mesh_clear()
        s.mat = o.material_slots[0].material.name if o.material_slots and o.material_slots[0].material else '-'
        xs = [v.x for v in s.v]; ys = [v.y for v in s.v]; zs = [v.z for v in s.v]
        s.mn = Vector((min(xs), min(ys), min(zs))); s.mx = Vector((max(xs), max(ys), max(zs)))
        s.bvh = BVHTree.FromPolygons(s.v, s.t, epsilon=0.0)
        # points répartis sur la surface (au moins les sommets et le centre de chaque triangle)
        rnd = random.Random(1); pts = list(s.v); aire = 0
        for (a, b, c) in s.t:
            A, B, C = s.v[a], s.v[b], s.v[c]; ar = (B - A).cross(C - A).length / 2; aire += ar
            pts.append((A + B + C) / 3)
            for _ in range(min(30, int(ar * 600))):
                u, w = rnd.random(), rnd.random()
                if u + w > 1: u, w = 1 - u, 1 - w
                pts.append(A + (B - A) * u + (C - A) * w)
        s.pts = pts; s.aire = aire
    def diag(s): return (s.mx - s.mn).length
    def lieu(s):
        c = (s.mn + s.mx) / 2  # repère du jeu : x, y = haut, z
        return '(%.2f, %.2f, %.2f)' % (c.x, c.z, -c.y)
    def etiq(s): return '%s [%s, %.2f m, %s] %s' % (s.nom, s.mat, s.diag(), s.lieu(), s.src)

def aabb(a, b, m=0.0):
    return all(a.mn[i] - m <= b.mx[i] and b.mn[i] - m <= a.mx[i] for i in range(3))

def dedans(pts, B, marge=.004):
    """fraction des points dans B (normales vers l'extérieur) et profondeur maxi"""
    n = 0; dmax = 0; tot = 0
    for p in pts:
        if not (B.mn.x - .01 <= p.x <= B.mx.x + .01 and B.mn.y - .01 <= p.y <= B.mx.y + .01 and B.mn.z - .01 <= p.z <= B.mx.z + .01):
            tot += 1; continue
        tot += 1
        loc, nor, i, d = B.bvh.find_nearest(p)
        if loc is None: continue
        if (p - loc).dot(nor) < -marge:
            # confirmation par un rayon (parité) pour éviter les faux « dedans » près des arêtes
            hits = 0; q = Vector(p); dr = Vector((.3172, .5413, .7795)).normalized()
            for _ in range(40):
                h = B.bvh.ray_cast(q, dr)
                if h[0] is None: break
                hits += 1; q = h[0] + dr * 1e-4
            if hits % 2 == 1: n += 1; dmax = max(dmax, d)
    return (n / max(1, tot)), dmax

def touche(A, B, tol=.012):
    if not aabb(A, B, tol): return False
    if A.bvh.overlap(B.bvh): return True
    pa = A.pts if len(A.pts) < 4000 else A.pts[::len(A.pts) // 4000 + 1]
    for p in pa:
        if B.mn.x - tol <= p.x <= B.mx.x + tol and B.mn.y - tol <= p.y <= B.mx.y + tol and B.mn.z - tol <= p.z <= B.mx.z + tol:
            r = B.bvh.find_nearest(p, tol)
            if r[0] is not None: return True
    return False

def poses(vide):
    """poses à essayer pour un groupe animé (comme dans la vitrine et le jeu)"""
    n = vide.name
    if n in ('Foret', 'Parabole') or n.startswith('Helice'): return [('rz', a) for a in range(0, 360, 30)]
    if n == 'Lame': return [('ry', a) for a in range(0, 360, 30)]
    if n == 'Rotor': return [('rx', a) for a in range(0, 360, 20)]
    if n == 'Tourelle': return [('rz', a) for a in range(-52, 53, 13)]
    if n == 'Grue': return [('rz', a) for a in range(-30, 31, 10)]
    if n == 'Bras' or (n.startswith('Bras') and n[4:].isdigit()): return [('rz', a) for a in range(-46, 47, 11)]
    if n == 'Coulisse': return [('tz', -.25 * i / 4) for i in range(5)]
    if n == 'Electrodes': return [('tz', d) for d in (-.12, 0, .12)]
    if n == 'Chariot': return [('tx', .325 * i) for i in range(5)]
    if n.startswith('Toupie'): return [('rz', a) for a in range(0, 360, 45)]
    if n == 'Piston': return [('tz', d) for d in (-.12, -.06, 0)]
    if n.startswith('Robot'): return [('rz', a) for a in range(0, -181, -30)]
    if n == 'Presse': return [('tz', d) for d in (-.1, -.05, 0)]
    if n.startswith('Agitateur') or n == 'Carrousel': return [('rz', a) for a in range(0, 360, 20)]
    if n == 'Forage': return [('tz', d) for d in (-.5, -.25, 0)]
    if n == 'Vis': return [('rz', a) for a in range(0, 360, 30)]
    if n == 'Moule': return [('tz', d) for d in (-.32, -.16, 0)]
    if n == 'Bobines': return [('tx', d) for d in (0, .15, .3, .5)]
    if n == 'Buse': return [('tz', d) for d in (-.12, 0)]
    if n == 'PotSortie': return [('tx', d) for d in (0, .3, .6, .9)]
    if n == 'Poche': return [('ty', -d) for d in (0, .35, .7, 1.05, 1.4)]          # du four au répartiteur (vers l'avant)
    if n == 'Bain': return [('tz', d) for d in (-.32, -.16, 0)]
    if n == 'Lance': return [('tz', d) for d in (-.55, -.3, 0)]
    if n == 'Brame': return [('tx', d) for d in (0, .17, .34)]                             # puis de côté dans le hall (ouverture, voir en vitrine)
    if n == 'Cartes': return [('tx', d) for d in (0, .25, .5)]
    if n.startswith('Patte'): return [('rx', a) for a in (-17, 0, 17)]
    return []

def analyser(nom):
    dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update()
    obs = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE', 'FONT')]
    P = [Piece(o, dg) for o in obs]
    P = [p for p in P if p.t]
    dire('== %s : %d pièces, %d animées' % (nom, len(P), sum(1 for p in P if p.grp)))
    # --- A. lévitation : graphe des contacts au repos, relié au sol (z ≈ 0)
    n = len(P); voisins = [set() for _ in P]
    for i in range(n):
        for j in range(i + 1, n):
            if P[i].grp and P[i].grp == P[j].grp: voisins[i].add(j); voisins[j].add(i); continue
            if touche(P[i], P[j]) or touche(P[j], P[i]): voisins[i].add(j); voisins[j].add(i)
    vu = set(i for i in range(n) if P[i].mn.z < .02); pile = list(vu)
    while pile:
        i = pile.pop()
        for j in voisins[i]:
            if j not in vu: vu.add(j); pile.append(j)
    flott = [P[i] for i in range(n) if i not in vu]
    for p in sorted(flott, key=lambda p: -p.diag()):
        dire('  LEVITATION', p.etiq(), 'bas à %.2f' % p.mn.z)
    # --- A2. pièce animée qui ne tient qu'au sol (vis, foret...) : elle doit toucher le bâtiment lui-même
    sols = set(i for i in range(n) if P[i].mn.z < .02 and not P[i].grp)
    hs = max([P[i].mx.z for i in sols] or [0])           # dessus du socle : peinture, gravats, hachures en font partie
    sols |= set(i for i in range(n) if not P[i].grp and P[i].mx.z <= hs + .1)
    grps = {}
    for i in range(n):
        if P[i].grp: grps.setdefault(P[i].grp, []).append(i)
    for g, ids in grps.items():
        fixes_t = set(j for i in ids for j in voisins[i] if not P[j].grp)
        if fixes_t and fixes_t <= sols:
            dire('  ANIM SANS ATTACHE %s : ne touche que le sol (%s)' % (g, ', '.join(sorted({P[j].nom for j in fixes_t}))))
    # --- A3. câbles et conduites courbes : chaque bout doit entrer dans une autre pièce
    for i, p in enumerate(P):
        if p.o.type != 'CURVE': continue
        r = p.o.data.bevel_depth; mw = p.o.matrix_world
        for sp in p.o.data.splines:
            pts = sp.bezier_points if sp.type == 'BEZIER' else sp.points
            for bout in (pts[0], pts[-1]):
                c = mw @ Vector(bout.co[:3]); ok = False
                for j, q in enumerate(P):
                    if j == i or not (q.mn.x - .05 <= c.x <= q.mx.x + .05 and q.mn.y - .05 <= c.y <= q.mx.y + .05 and q.mn.z - .05 <= c.z <= q.mx.z + .05): continue
                    h = q.bvh.find_nearest(c, r + .012)
                    if h[0] is not None: ok = True; break
                if not ok: dire('  CABLE LIBRE', p.etiq(), 'bout à (%.2f, %.2f, %.2f)' % (c.x, c.z, -c.y))
    # --- A4. tapis d'une trappe encombré : rien d'autre que la trappe au-dessus du tapis, du bord jusqu'au mur
    for (x, z, face, mur) in BOUCHES:
        ux, uz = {'+x': (1, 0), '-x': (-1, 0), '+z': (0, 1), '-z': (0, -1)}[face]
        xs = sorted((x, x - ux * (mur - .1))) if ux else (x - .55, x + .55)
        zs = sorted((z, z - uz * (mur - .1))) if uz else (z - .55, z + .55)
        # repère Blender : X = x, Y = -z, Z = hauteur
        lo = Vector((xs[0], -zs[1], lib.BH + .02)); hi = Vector((xs[1], -zs[0], lib.BH + .9))
        for p in P:
            if 'bouche' in p.src or 'trappe' in p.src or not aabb(p, type('b', (), {'mn': lo, 'mx': hi})()): continue
            n_ = sum(1 for q in p.pts[::max(1, len(p.pts) // 3000)] if lo.x <= q.x <= hi.x and lo.y <= q.y <= hi.y and lo.z <= q.z <= hi.z)
            if n_: dire('  TAPIS ENCOMBRE (trappe %s en %s) :' % (face, (x, z)), p.etiq())
    # --- B. pièces fixes qui se traversent : une part notable d'une pièce dans une autre
    fixes = [p for p in P if not p.grp]
    for i, A in enumerate(P):
        for B in P:
            if A is B or A.diag() < .1 or not aabb(A, B): continue
            if A.grp and A.grp == B.grp: continue
            if not A.bvh.overlap(B.bvh): continue
            f, d = dedans(A.pts, B)
            if .08 < f < .94 and d > .05:
                dire('  TRAVERSE %3d%% prof %.2f : %s  DANS  %s' % (f * 100, d, A.etiq(), B.etiq()))
    # --- D. faces confondues : deux pièces ont une face dans le même plan, tournée du même côté, qui se recouvrent
    #        (le navigateur ne sait pas laquelle dessiner : elles clignotent ; Blender ne le montre pas)
    seaux = {}
    for k, p in enumerate(P):
        for (a, b_, c) in p.t:
            A, B_, C = p.v[a], p.v[b_], p.v[c]; nv = (B_ - A).cross(C - A); ar = nv.length / 2
            if ar < 2e-4: continue
            nv.normalize()
            if nv.z < -.9: continue                      # dessous : posé sur le socle ou invisible d'en haut
            cle = (round(nv.x, 2), round(nv.y, 2), round(nv.z, 2), round(nv.dot(A) / .003))
            seaux.setdefault(cle, []).append((k, A, B_, C, nv))
    def proj(nv):
        ax = max(range(3), key=lambda i: abs(nv[i])); return [i for i in range(3) if i != ax]
    def dans2(pt, t, ij):
        (i, j) = ij; P0, P1, P2 = [(q[i], q[j]) for q in t]; x, y = pt[i], pt[j]
        def sg(a, b, c): return (a[0] - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (a[1] - c[1])
        d1, d2, d3 = sg((x, y), P0, P1), sg((x, y), P1, P2), sg((x, y), P2, P0)
        return not ((d1 < -1e-9 or d2 < -1e-9 or d3 < -1e-9) and (d1 > 1e-9 or d2 > 1e-9 or d3 > 1e-9))
    confondues = {}
    for cle, L in seaux.items():
        if len({e[0] for e in L}) < 2: continue
        ij = proj(L[0][4])
        for x in range(len(L)):
            for y in range(x + 1, len(L)):
                ka, kb = L[x][0], L[y][0]
                if ka == kb or (min(ka, kb), max(ka, kb)) in confondues: continue
                ta, tb = L[x][1:4], L[y][1:4]
                ga, gb = (ta[0] + ta[1] + ta[2]) / 3, (tb[0] + tb[1] + tb[2]) / 3
                if dans2(ga, tb, ij) or dans2(gb, ta, ij): confondues[(min(ka, kb), max(ka, kb))] = (ga + gb) / 2
    for (ka, kb), c in confondues.items():
        dire('  FACES CONFONDUES (clignotent) en (%.2f, %.2f, %.2f) : %s  ET  %s' % (c.x, c.z, -c.y, P[ka].etiq(), P[kb].etiq()))
    # --- C. pièces animées : à chaque pose, rien ne doit heurter une pièce d'un autre groupe
    vides = {}
    for p in P:
        if p.grp: vides.setdefault(p.grp, []).append(p)
    for g, membres in vides.items():
        v = bpy.data.objects[g]; ps = poses(v)
        if not ps: continue
        m0 = v.matrix_world.copy(); heurts = {}
        for (k, a) in ps:
            if k == 'tz': R = Matrix.Translation((0, 0, a))
            elif k == 'tx': R = Matrix.Translation((a, 0, 0))
            elif k == 'ty': R = Matrix.Translation((0, a, 0))
            else: R = Matrix.Rotation(math.radians(a), 4, {'rx': 'X', 'ry': 'Y', 'rz': 'Z'}[k])
            M = m0 @ R @ m0.inverted()  # rotation autour de l'origine du vide, dans son repère
            for A in membres:
                vs = [M @ x for x in A.v]
                bv = BVHTree.FromPolygons(vs, A.t)
                for B in P:
                    if B.grp == g: continue
                    if B.grp and B.grp in vides and bpy.data.objects[B.grp].parent is not None: continue
                    if bv.overlap(B.bvh):
                        # le point d'attache (contact au repos) est toléré s'il touchait déjà à la pose 0
                        heurts.setdefault((A.nom, B.nom), set()).add(a)
        base = {kk for kk, vv in heurts.items() if 0 in vv or 0.0 in vv}
        for (an, bn), angs in heurts.items():
            if len(angs) == len(ps): continue  # attache permanente (axe, moyeu, socle)
            A = next(p for p in P if p.nom == an); B = next(p for p in P if p.nom == bn)
            dire('  ANIM %s heurte aux poses %s : %s  CONTRE  %s' % (g, sorted(angs), A.etiq(), B.etiq()))
    return RAPPORT

if __name__ == '__main__':
    import semifutur
    _bouche = semifutur.bouche
    def _bouche_note(x, z, face, entree, mur, *a, **k):
        BOUCHES.append((x, z, face, mur)); return _bouche(x, z, face, entree, mur, *a, **k)
    semifutur.bouche = _bouche_note                     # avant que les autres modules l'importent
    import batiments, nature, objets, variantes, paliers, paliers56, nb3, nb4, nb5, nb6, ressources
    TOUS = {}
    for mod in (batiments, nature, objets, variantes, semifutur, paliers, paliers56, nb3, nb4, nb5, nb6, ressources):
        for k, (f, o) in mod.MODELES.items(): TOUS[k] = f
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    noms = argv or list(TOUS) + ([] if 'hangar' in TOUS else ['hangar'])
    dos = os.path.join(lib.SORTIE, 'controle'); os.makedirs(dos, exist_ok=True)
    for nom in noms:
        RAPPORT.clear(); BOUCHES.clear(); lib.debut()
        if nom == 'hangar' and nom not in TOUS:
            vrai = lib.finir; lib.finir = lambda *a, **k: None
            src = open(os.path.join(lib.ICI, 'hangar.py')).read()
            exec(compile(src, os.path.join(lib.ICI, 'hangar.py'), 'exec'), {'__name__': 'hangar_ctl', '__file__': os.path.join(lib.ICI, 'hangar.py')})
            lib.finir = vrai
        else:
            TOUS[nom]()
        analyser(nom)
        open(os.path.join(dos, nom + '.txt'), 'w').write('\n'.join(RAPPORT) + '\n')
        print('\n'.join(RAPPORT[:1]) + '  -> %d remarques' % (len(RAPPORT) - 1))
