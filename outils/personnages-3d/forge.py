"""Forge des personnages : volumes en champ de distance -> maillages légers, pesés sur le squelette de Quaternius
(Universal Animation Library, CC0), couleurs peintes par sommet, écriture directe du .glb.
Repère glTF : y en haut, le personnage regarde vers +Z, sa gauche est en +X, bras en croix au repos."""
import bpy, json, math, struct, time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
T0 = time.time(); A = lambda *p: np.array(p, float)
def ls(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
def srgb(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

# ---------- champs de distance : P (N,3) -> d (N) ----------
def ell(P, c, r, R=None):
    q = P - np.asarray(c, float)
    if R is not None: q = q @ R
    r = np.asarray(r, float); k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
def cap(P, a, ra, b, rb):
    a = np.asarray(a, float); ab = np.asarray(b, float) - a; t = np.clip((P - a) @ ab / max(ab @ ab, 1e-12), 0, 1)
    return np.linalg.norm(P - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
def fil(P, pts, rs, k=0):
    """chaîne de capsules : mèche, os courbe, bourrelet"""
    d = cap(P, pts[0], rs[0], pts[1], rs[1])
    for i in range(1, len(pts) - 1): d = un(d, cap(P, pts[i], rs[i], pts[i + 1], rs[i + 1]), k)
    return d
def boi(P, c, h, r=0, R=None):
    q = P - np.asarray(c, float)
    if R is not None: q = q @ R
    q = np.abs(q) - (np.asarray(h, float) - r); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
def un(a, b, k=0):
    if not k: return np.minimum(a, b)
    h = np.clip(.5 + .5 * (a - b) / k, 0, 1); return a * (1 - h) + b * h - k * h * (1 - h)
def inter(a, b, k=0): return -un(-a, -b, k)
def moins(a, b, k=0): return -un(-a, b, k)
def rot(axe, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return {'x': A([1, 0, 0], [0, c, -s], [0, s, c]), 'y': A([c, 0, s], [0, 1, 0], [-s, 0, c]), 'z': A([c, -s, 0], [s, c, 0], [0, 0, 1])}[axe]
def bruit(P, f=1, g=0):
    """petit bruit lisse sans texture (somme de sinus tournés)"""
    r = np.random.RandomState(g); s = 0
    for i in range(5): v = r.normal(size=3); s = s + np.sin((P @ v) * f * (1 + .5 * i) + r.rand() * 6.3) / (1 + .5 * i)
    return s / 3

# ---------- champ -> maillage ----------
def maille(f, lo, hi, pas):
    lo, hi = A(*lo), A(*hi); K = 4; n = (np.ceil((hi - lo) / pas / K).astype(int) + 1); pg = pas * K
    G = lo + np.stack(np.meshgrid(*[np.arange(m) for m in n], indexing='ij'), -1).reshape(-1, 3) * pg + pg * (K - 1) / K / 2; g = f(G).reshape(n)
    F = np.repeat(np.repeat(np.repeat(g, K, 0), K, 1), K, 2); M = np.abs(F) < pg * 2.6; I = np.argwhere(M); v = np.empty(len(I))
    for a in range(0, len(I), 200000): v[a:a + 200000] = f(lo + I[a:a + 200000] * pas)
    F[M] = v; V, T, _, _ = marching_cubes(F, 0, spacing=(pas,) * 3); return V + lo, T[:, ::-1]
def bmesh_(V, T, nom='m'):
    me = bpy.data.meshes.new(nom); me.from_pydata(np.asarray(V, float).tolist(), [], [tuple(map(int, t)) for t in T]); return me
def allege(V, T, cible, sym=False):
    if cible >= len(T): return V, T
    o = bpy.data.objects.new('d', bmesh_(V, T)); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = cible / len(T); m.use_symmetry = sym; m.symmetry_axis = 'X'
    me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles()
    V2 = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V2); T2 = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T2); bpy.data.objects.remove(o); return V2.reshape(-1, 3), T2.reshape(-1, 3)
def grille(n, m, f, ferme=True):
    V = np.array([f(i, j) for j in range(m) for i in range(n)], float); T = []
    for j in range(m - 1):
        for i in range(n if ferme else n - 1): a, b, c, d = j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i; T += [(a, b, c), (a, c, d)]
    return V, np.array(T)
def epaissir(V, T, e):
    """nappe -> feuille fermée d'épaisseur e vers l'intérieur"""
    me = bmesh_(V, T); N = np.empty(len(V) * 3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); n = len(V); from collections import Counter
    E = Counter(tuple(sorted(x)) for t in T.tolist() for x in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))); B = [(a, b) for t in T.tolist() for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])) if E[tuple(sorted((a, b)))] == 1]
    return np.concatenate([V, V - N * e]), np.concatenate([T, T[:, ::-1] + n] + [np.array([(b, a, a + n), (b, a + n, b + n)]) for a, b in B])

# ---------- squelette et poids de Quaternius ----------
def lire_glb(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
TY = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acces(j, b, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = TY[a['componentType']]; c = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0); tn = np.dtype(t).itemsize * c
    if st and st != tn: return np.stack([np.frombuffer(b, t, c, o + k * st) for k in range(a['count'])])
    return np.frombuffer(b, t, a['count'] * c, o).reshape(-1, c)
def matrice(x):
    a, b, c, d = x.get('rotation', [0, 0, 0, 1]); m = np.eye(4); m[:3, 3] = x.get('translation', [0, 0, 0])
    m[:3, :3] = np.array([[1 - 2 * (b * b + c * c), 2 * (a * b - c * d), 2 * (a * c + b * d)], [2 * (a * b + c * d), 1 - 2 * (a * a + c * c), 2 * (b * c - a * d)], [2 * (a * c - b * d), 2 * (b * c + a * d), 1 - 2 * (a * a + b * b)]]); return m
def tuyau(ch, r, seg=8, haut=(0, 1, 0), bouts=True):
    """tube le long d'un chemin ; r par point : rayon ou (le long de « haut », en travers)"""
    P = np.array(ch, float); n = len(P); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; a = A(*haut); a = a - t[0] * (a @ t[0]); a /= np.linalg.norm(a); V = []
    for i in range(n):
        a = a - t[i] * (a @ t[i]); a /= np.linalg.norm(a); b = np.cross(t[i], a); ra, rb = r[i] if np.ndim(r[i]) else (r[i], r[i]); w = np.arange(seg) * 2 * math.pi / seg; V.append(P[i] + np.outer(np.cos(w) * ra, a) + np.outer(np.sin(w) * rb, b))
    V = np.concatenate(V); T = [t for j in range(n - 1) for i in range(seg) for t in ((j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg), (j * seg + i, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i))]
    if bouts: V = np.concatenate([V, [P[0], P[-1]]]); k = n * seg; T += [(k, (i + 1) % seg, i) for i in range(seg)] + [(k + 1, k - seg + i, k - seg + (i + 1) % seg) for i in range(seg)]
    return V, np.array(T)
def assemble(L):
    o = np.cumsum([0] + [len(v) for v, _ in L]); return np.concatenate([v for v, _ in L]), np.concatenate([t + k for (_, t), k in zip(L, o)])
def dome(c, r, u0, u1, v1, n=14, m=7, R=None, v0=0):
    """calotte autour de l'axe x (pointe vers +x) : u en degrés autour de l'axe (90 = haut), v depuis la pointe"""
    R = np.eye(3) if R is None else R
    def f(i, j): u = math.radians(mix(u0, u1, i / (n - 1))); v = math.radians(mix(v0, v1, j / (m - 1))); return A(*c) + R @ (A(math.cos(v), math.sin(v) * math.sin(u), math.sin(v) * math.cos(u)) * A(*r))
    return grille(n, m, f, False)
class Rig:
    def __init__(s, f):
        s.j, s.b = lire_glb(f); N = s.j['nodes']; s.par = {c: i for i, x in enumerate(N) for c in x.get('children', [])}; s.noms = [N[i]['name'] for i in s.j['skins'][0]['joints']]; s.ix = {n: k for k, n in enumerate(s.noms)}
        s.pos = {x['name']: s.monde(i)[:3, 3] for i, x in enumerate(N)}; P, J, W = [], [], []
        for m in s.j['meshes']:
            for p in m['primitives']: a = p['attributes']; P.append(acces(s.j, s.b, a['POSITION'])); J.append(acces(s.j, s.b, a['JOINTS_0'])); W.append(acces(s.j, s.b, a['WEIGHTS_0']).astype(float))
        s.P = np.concatenate(P).astype(float); J, W = np.concatenate(J), np.concatenate(W); s.W = np.zeros((len(s.P), len(s.noms)))
        for k in range(4): np.add.at(s.W, (np.arange(len(J)), J[:, k]), W[:, k])
        s.W /= s.W.sum(1, keepdims=True); s.cote = np.array([1 if n.endswith('_l') else -1 if n.endswith('_r') else 0 for n in s.noms])
    def monde(s, i): m = matrice(s.j['nodes'][i]); return s.monde(s.par[i]) @ m if i in s.par else m
    def poids(s, V, os=None, sig=.022):
        """os : nom (pièce rigide), {nom: part}, fonction V -> (N, os), ou None : repris du mannequin le plus proche"""
        if callable(os): return os(V)
        if os is not None:
            W = np.zeros((len(V), len(s.noms)))
            for n, x in ({os: 1} if isinstance(os, str) else os).items(): W[:, s.ix[n]] = x
            return W
        d, i = cKDTree(s.P).query(V, 24); g = np.exp(-((d - d[:, :1]) / sig) ** 2); W = (s.W[i] * g[:, :, None]).sum(1)
        for c in (1, -1): W[:, s.cote == c] *= ls(-.03, .03, V[:, :1] * c)   # pas de jambe droite sur la gauche
        return W / W.sum(1, keepdims=True)

# ---------- pièces ----------
class Perso:
    def __init__(s, rig, leger=.2): s.ech_m = .11; s.rig = rig; s.L = []; s.leger = leger; bpy.ops.wm.read_factory_settings(use_empty=True)
    def piece(s, nom, V, T, coul, os=None, mat='mat', tri=600, sym=False, peint=None, angle=45, bord=.25, leger=None, miroir=False, f=None, boite=None, uv=None, normales=None, ao=True, morph=None):
        """uv, normales, morph (formes d'expression {nom: écarts}) : par sommet, pièce jamais allégée ; ao=False : ne fait pas d'ombre peinte (lamelles)"""
        """coul : 'rrggbb' ou fonction (V, base) ; tri : triangles visés ; bord : force de l'usure claire sur les arêtes ; miroir : ajoute l'autre côté"""
        V = np.asarray(V, float); T = np.asarray(T)
        q = V - V.mean(0)
        if normales is None and len(T) > 9 and np.einsum('ij,ij->', q[T[:, 0]], np.cross(q[T[:, 1]], q[T[:, 2]])) < 0: T = T[:, ::-1]   # faces vers l'extérieur
        for c in ((1, -1) if miroir else (1,)):
            q = V * [c, 1, 1]; t = T if c > 0 else T[:, ::-1]; o = os
            if c < 0 and isinstance(os, str): o = os.replace('_l', '_r')
            if c < 0 and isinstance(os, dict): o = {k.replace('_l', '_r'): x for k, x in os.items()}
            s.L.append(dict(nom=nom + ('' if c > 0 else '_r'), V=q, T=t, coul=coul, os=o, mat=mat, tri=tri, sym=sym, peint=peint, angle=angle, bord=bord, leger=leger if leger and leger > 5000 else max(24, .55 * (leger or tri * s.leger)), c=c, f=f, boite=boite, uv=uv, normales=normales, ao=ao, morph=morph and {k: np.asarray(x, float) * (1 if uv is None else 1) for k, x in morph.items()}))
    def champ(s, nom, f, lo, hi, pas, coul, **k): V, T = maille(f, lo, hi, pas); assert len(T), nom + ' : vide'; s.piece(nom, V, T, coul, f=f, boite=(lo, hi, pas), **k)
    def fabrique(s, version):
        """version 'lisse' ou 'facettes' -> liste de morceaux prêts à écrire, un par matière"""
        M = []
        for p in s.L:
            V, T = p['V'], p['T']
            if version == 'facettes' and p['f']:   # on repart du champ avec une grille plus grosse : l'allègement garde mieux les volumes
                lo, hi, pas = p['boite']; q, t = maille(p['f'], lo, hi, pas * 1.7)
                if len(t) > p['leger']: V, T = q * [p['c'], 1, 1], t if p['c'] < 0 else t[:, ::-1]; T = T if np.einsum('ij,ij->', V[T[:, 0]] - V.mean(0), np.cross(V[T[:, 1]] - V.mean(0), V[T[:, 2]] - V.mean(0))) > 0 else T[:, ::-1]
            V, T = allege(V, T, int(p['tri'] if version == 'lisse' else p['leger']), p['sym'])
            if p['f'] and version == 'lisse':
                for _ in range(2): q = V * [p['c'], 1, 1]; d = p['f'](q); g = np.stack([p['f'](q + e) - p['f'](q - e) for e in np.eye(3) * .0008], 1); g /= (g ** 2).sum(1)[:, None] ** .5 + 1e-9; m = .7 * p['boite'][2]; q = q - g * np.clip(d, -m, m)[:, None]; V = q * [p['c'], 1, 1]
            M.append((p, V, T))
        VV = np.concatenate([m[1] for m in M]); of = np.cumsum([0] + [len(m[1]) for m in M]); bvh = BVHTree.FromPolygons(VV.tolist(), np.concatenate([m[2] + o for m, o in zip(M, of) if m[0]['ao']]).tolist())
        r = np.random.RandomState(1); R = r.normal(size=(22, 3)); R /= np.linalg.norm(R, axis=1)[:, None]; S = {}
        for p, V, T in M:
            me = bmesh_(V, T); n = len(V); NV = np.empty(n * 3); me.vertices.foreach_get('normal', NV); NV = NV.reshape(-1, 3)
            for q in me.polygons: q.use_smooth = True
            me.set_sharp_from_angle(angle=math.radians(p['angle'])); NC_ = np.empty(len(T) * 9); me.corner_normals.foreach_get('vector', NC_); NC_ = NC_.reshape(-1, 3)
            if p['f'] and version == 'lisse':   # normales exactes du champ, sauf aux arêtes vives
                q = V * [p['c'], 1, 1]; g = np.stack([p['f'](q + e) - p['f'](q - e) for e in np.eye(3) * .0012], 1) * [p['c'], 1, 1]; g /= np.linalg.norm(g, axis=1)[:, None] + 1e-12; g = g[T.ravel()]; NC_ = np.where(((g * NC_).sum(1) > .88)[:, None], g, NC_)
            if p['normales'] is not None: NV = np.asarray(p['normales'], float); NC_ = NV[T.ravel()]
            base = srgb(p['coul']) if isinstance(p['coul'], str) else srgb('ffffff'); brut = np.tile(base, (n, 1))
            if p['peint']: brut = p['peint'](V, brut)
            if version == 'lisse' and not p['ao']: q = brut
            elif version == 'lisse':
                ao = np.empty(n)
                for i in range(n):
                    o = Vector(V[i] + NV[i] * .004); h = 0
                    for d in R + NV[i] * 1.02:
                        x = bvh.ray_cast(o, Vector(d), .22)[3]
                        if x is not None: h += 1 - x / .22
                    ao[i] = 1 - h / len(R)
                # arêtes saillantes : écart entre le sommet et la moyenne de ses voisins
                E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); m = np.zeros((n, 3)); c = np.zeros(n)
                for a, b in ((0, 1), (1, 0)): np.add.at(m, E[:, a], V[E[:, b]]); np.add.at(c, E[:, a], 1)
                lg = np.zeros(n); np.add.at(lg, E[:, 0], np.linalg.norm(V[E[:, 0]] - V[E[:, 1]], axis=1)); cv = ((V - m / np.maximum(c, 1)[:, None]) * NV).sum(1) / (lg / np.maximum(c / 2, 1) + 1e-6); cv = np.nan_to_num(cv)
                om = np.clip(ao * 1.25, 0, 1) ** 1.5; q = brut * mix(A(.30, .24, .36), A(1, 1, 1), om[:, None]); q = q * (1 + .10 * NV[:, 1:2]) * mix(.88, 1.06, ls(0, 1.7, V[:, 1:2])) * (1 + .07 * bruit(V, 38, len(p['nom']))[:, None])
                a = p['bord'] * ls(.06, .28, cv)[:, None]; q = q * (1 - a) + np.clip(brut * 1.9 + .05, 0, 1) * a
                q = mix((q @ A(.25, .65, .10))[:, None], q, .86)
            else: q = brut
            W = s.rig.poids(V, p['os']); k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); w /= w.sum(1, keepdims=True); c = T.ravel()
            if version == 'facettes':
                f = np.repeat(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), 3, 0); f /= np.linalg.norm(f, axis=1)[:, None] + 1e-12; NC_ = f
                g = q[c].reshape(-1, 3, 3).mean(1); g = g * (1 + .10 * (np.random.RandomState(3).rand(len(T), 1) - .5)); Q = np.repeat(g, 3, 0)
            else: Q = q[c]
            sup = [np.asarray(p['uv'], float)[c] if p['uv'] is not None else np.zeros((len(c), 2))] + [d[c] * ECH_M for d in (p['morph'] or {}).values()]
            X = np.concatenate([V[c], np.round(NC_, 3), np.clip(Q, 0, 1), np.zeros((len(c), 3)), k[c], w[c]] + sup, 1).astype(np.float32); X, I = np.unique(np.round(X, 5), axis=0, return_inverse=True); S.setdefault((p['mat'], tuple(p['morph'] or ())), []).append((X, I.ravel()))
        out = {}
        for m, L in S.items(): of = np.cumsum([0] + [len(x) for x, _ in L]); out[m] = (np.concatenate([x for x, _ in L]), np.concatenate([i + o for (_, i), o in zip(L, of)]))
        print(version, sum(len(i) // 3 for _, i in out.values()), 'triangles |', len(out), 'matières |', round(time.time() - T0, 1), 's'); return out
MATIERES = {'mat': (.85, 0, 0), 'cuir': (.6, 0, 0), 'peau': (.62, 0, 0), 'metal': (.36, .85, 0), 'oeil': (.15, 0, 0), 'lumiere': (.5, 0, 1), 'tissu': (.92, 0, 0), 'cheveux': (.55, 0, 0), 'os': (.7, 0, 0), 'maille': (.45, .7, 0), 'bois': (.75, 0, 0), 'dent': (.35, 0, 0), 'lame': (.24, .9, 0), 'meche': (.5, 0, 0), 'cil': (.8, 0, 0)}
ECH_M = .11   # les formes d'expression sont notées en dm de MakeHuman (tete.py)
class Ecrit:
    def __init__(s): s.b = bytearray(); s.v = []; s.a = []
    def acc(s, x, ct, ty, norm=False, cible=None, mm=False):
        x = np.ascontiguousarray(x); 
        while len(s.b) % 4: s.b += b'\0'
        v = dict(buffer=0, byteOffset=len(s.b), byteLength=x.nbytes); 
        if cible: v['target'] = cible
        s.b += x.tobytes(); s.v.append(v); a = dict(bufferView=len(s.v) - 1, componentType=ct, count=len(x), type=ty)
        if norm: a['normalized'] = True
        if mm: q = x.reshape(len(x), -1); a['min'] = q.min(0).tolist(); a['max'] = q.max(0).tolist()
        s.a.append(a); return len(s.a) - 1
    def fin(s, chemin, g):
        g.update(asset=dict(version='2.0', generator='forge.py'), accessors=s.a, bufferViews=s.v, buffers=[dict(byteLength=len(s.b))]); j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); s.b += b'\0' * (-len(s.b) % 4)
        open(chemin, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(s.b)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(s.b), b'BIN\0') + bytes(s.b)); print(chemin.split('/')[-1], (28 + len(j) + len(s.b)) // 1024, 'Ko')
def noeuds(rig):
    """les os seuls, renumérotés (sans le mannequin)"""
    N = rig.j['nodes']; g = [i for i, x in enumerate(N) if 'mesh' not in x]; r = {i: k for k, i in enumerate(g)}; L = []
    for i in g:
        x = {k: v for k, v in N[i].items() if k in ('name', 'translation', 'rotation')}; c = [r[k] for k in N[i].get('children', []) if k in r]
        if c: x['children'] = c
        L.append(x)
    return L, r
def ecrire(chemin, rig, morceaux, prise=None):
    e = Ecrit(); L, r = noeuds(rig)
    for x in L:
        if prise and x['name'] in prise: x['rotation'] = prise[x['name']]
    sk = rig.j['skins'][0]; J = [r[i] for i in sk['joints']]; ibm = np.stack([np.linalg.inv(rig.monde(i)).T for i in sk['joints']]).reshape(-1, 16).astype(np.float32)
    mats = []; M = {}
    for (m, formes), (X, I) in morceaux.items():
        rg, me, em = MATIERES[m]; mats.append(dict(name=m, pbrMetallicRoughness=dict(roughnessFactor=rg, metallicFactor=me), **({'emissiveFactor': [1, 1, 1]} if em else {}), **({'doubleSided': True} if m in ('meche', 'cil') else {})))
        w = np.round(X[:, 16:20] * 255).astype(int); w[:, 0] += 255 - w.sum(1); u16 = lambda c: np.concatenate([np.round(c * 65535), np.full((len(c), 1), 65535)], 1).astype(np.uint16)
        at = dict(POSITION=e.acc(X[:, :3], 5126, 'VEC3', cible=34962, mm=True), NORMAL=e.acc(np.round(X[:, 3:6] / (np.linalg.norm(X[:, 3:6], axis=1)[:, None] + 1e-9), 4), 5126, 'VEC3', cible=34962), COLOR_0=e.acc(u16(X[:, 6:9]), 5123, 'VEC4', True, 34962), JOINTS_0=e.acc(X[:, 12:16].astype(np.uint8), 5121, 'VEC4', cible=34962), WEIGHTS_0=e.acc(w.astype(np.uint8), 5121, 'VEC4', True, 34962))
        if m in ('meche', 'cil'): at['TEXCOORD_0'] = e.acc(X[:, 20:22], 5126, 'VEC2', cible=34962)
        p = dict(attributes=at, indices=e.acc(I.astype(np.uint16 if len(X) < 65536 else np.uint32), 5123 if len(X) < 65536 else 5125, 'SCALAR', cible=34963), material=len(mats) - 1)
        if formes: p['targets'] = [dict(POSITION=e.acc(X[:, 22 + 3 * k:25 + 3 * k], 5126, 'VEC3', cible=34962, mm=True)) for k in range(len(formes))]
        M.setdefault(formes, []).append(p)
    racine = next(k for k, x in enumerate(L) if x['name'] == 'Armature'); ms = []; co = []
    for f, P in M.items(): nom = 'Tete' if f else 'Corps'; co.append(len(L)); L.append(dict(name=nom, skin=0, mesh=len(ms))); ms.append(dict(name=nom, primitives=P, **({'weights': [0] * len(f), 'extras': {'targetNames': list(f)}} if f else {})))
    e.fin(chemin, dict(scene=0, scenes=[dict(nodes=[racine] + co)], nodes=L, meshes=ms, materials=mats, skins=[dict(joints=J, inverseBindMatrices=e.acc(ibm, 5126, 'MAT4'))]))
