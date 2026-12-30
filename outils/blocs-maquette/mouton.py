"""Le mouton de « Île en blocs », absent des packs : la vache de Cube Pets (Kenney, CC0) sans cornes ni taches, repeinte, et une laine faite ici.
Lancer : python3 -I outils/blocs-maquette/mouton.py <dossier « GLB format » de Cube Pets> maquettes/blocs-vitrine/moutons.json ; puis vitrine.js. Proposition : pas dans le jeu avant validation."""
import sys, os, json, struct, base64, numpy as np
from PIL import Image
src, sortie = sys.argv[1], sys.argv[2]; b = open(os.path.join(src, 'animal-cow.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); BI = b[28 + n:]
im = np.array(Image.open(os.path.join(src, J['images'][0]['uri'])).convert('RGB')); H, W = im.shape[:2]
def acces(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    return np.frombuffer(BI, {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: 'u1'}[a['componentType']], a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
def maille(nom):   # des triangles détachés : positions, normales, couleurs (n × 3 × 3)
    nd = next(q for q in J['nodes'] if q['name'] == nom); p = J['meshes'][nd['mesh']]['primitives'][0]; A = p['attributes']; P, N, U, I = acces(A['POSITION']), acces(A['NORMAL']), acces(A['TEXCOORD_0']), acces(p['indices']).ravel()
    C = im[np.clip((U[:, 1] % 1 * H).astype(int), 0, H - 1), np.clip((U[:, 0] % 1 * W).astype(int), 0, W - 1)]; f = lambda X: X[I].reshape(-1, 3, 3).astype(float); return f(P), f(N), f(C)
P, N, C = maille('body'); lo, hi = P.min(1), P.max(1)
cornes = (lo[:, 1] > 1.0) & (np.abs(P[:, :, 0]).min(1) > .17) & (lo[:, 2] > .28) & (hi[:, 2] < .56) & (np.abs(P[:, :, 0]).max(1) < .43) & (C[:, :, 2].mean(1) < 200)
taches = (np.abs(P[:, :, 0]).min(1) > .62) & (C.mean((1, 2)) < 120); ok = ~(cornes | taches); P, N, C = P[ok], N[ok], C[ok]
z, ax = P[:, :, 2], np.abs(P[:, :, 0]); yeux = (z.min(1) > .629) & (z.max(1) < .645); museau = (z.max(1) > .645) & (ax.max(1) < .22); narines = z.min(1) > .835; oreilles = ax.max(1) > .63
corps = ~(yeux | museau | narines | oreilles); PT, NT, CT = maille('leg-front-left')
def lobe(c, d, e=3.2, a=12, h=8):   # un coussin arrondi : la sphère poussée vers la boîte, normales lisses
    t = np.linspace(0, np.pi, h + 1); f = np.linspace(0, 2 * np.pi, a + 1); s = np.stack([np.outer(np.sin(t), np.cos(f)), np.outer(np.cos(t), np.ones(a + 1)), np.outer(np.sin(t), np.sin(f))], 2); q = s / (np.abs(s) ** e).sum(2, keepdims=True) ** (1 / e)
    g = np.sign(q) * np.abs(q) ** (e - 1) / np.array(d); g /= np.linalg.norm(g, axis=2, keepdims=True); T = []
    for i in range(h):
        for k in range(a):
            if i: T.append(((i, k), (i, k + 1), (i + 1, k)))
            if i < h - 1: T.append(((i, k + 1), (i + 1, k + 1), (i + 1, k)))
    T = np.array(T); return (q * np.array(d) / 2 + c)[T[..., 0], T[..., 1]], g[T[..., 0], T[..., 1]]
LAINE = [252, 244, 230]; OMBRE = [203, 187, 196]   # crème, et l'ombre lilas des Cube Pets
def degrade(P, haut=LAINE, bas=OMBRE, y0=-.1, y1=1.3): t = np.clip((P[..., 1:2] - y0) / (y1 - y0), 0, 1) ** .8; return np.array(bas) * (1 - t) + np.array(haut) * t
def flocons():   # A : de gros flocons, trois par trois sur le dos, les flancs et l'arrière
    L = []; X, Y, Z = (-.42, 0, .42), (.27, .64, 1.0), (-.42, -.03, .34)
    for i, x in enumerate(X):
        for k, z in enumerate(Z): L.append(((x, 1.2 + (.05 if (i + k) % 2 else 0), z), (.52, .34, .5)))
    for s in (-1, 1):
        for i, y in enumerate(Y):
            for k, z in enumerate(Z): L.append(((s * (.62 + (.04 if (i + k) % 2 else 0)), y, z), (.32, .47, .48)))
    for i, x in enumerate(X):
        for k, y in enumerate(Y): L.append(((x, y, -.62 - (.04 if (i + k) % 2 else 0)), (.52, .47, .32)))
    return L + [((0, .68, -.82), (.26, .28, .24))]
def bourrelets():   # B : trois gros bourrelets, comme les crêtes du sanglier du pack
    return [((0, .72, z), (1.54 + g, 1.36 + g, .46), 5) for z, g in ((-.44, -.06), (-.05, .04), (.33, -.04))] + [((0, .7, -.72), (.28, .3, .24))]
TOUPET = [((-.24, 1.24, .56), (.3, .28, .26)), ((0, 1.27, .6), (.36, .34, .3)), ((.24, 1.24, .56), (.3, .28, .26))]
def mouton(laine, visage, bout, pied, tondu=False, k=.6):
    ps, ns, cs = [], [], []
    def met(p, n, c): ps.append(p); ns.append(n); cs.append(np.broadcast_to(c, p.shape).astype(float))
    clair = C / 246   # les dégradés d'origine, remis sur une autre couleur
    peau = np.array([250, 226, 208]) if tondu else np.array(visage); cc = clair[corps] * peau; avant = (N[corps][:, :, 2] > .75)[..., None] & (P[corps][:, :, 2:] > .6); cc = np.where(avant, clair[corps] * np.array(visage), cc); met(P[corps], N[corps], cc)
    met(P[yeux] + [0, 0, .012], N[yeux], C[yeux]); met(P[museau & ~narines], N[museau & ~narines], C[museau & ~narines] / [235, 187, 151] * np.array(bout)); met(P[narines], N[narines], C[narines])
    o = P[oreilles].copy(); d = .0 if tondu else .16; o[..., 0] += np.sign(o[..., 0]) * d; o[..., 1] -= .04; o[..., 2] += 0 if tondu else .1; met(o, N[oreilles], np.where(C[oreilles][..., 2:] > 200, clair[oreilles] * np.array(visage), C[oreilles] / [235, 187, 151] * np.array(bout)))
    for l in laine + TOUPET: p, q = lobe(*l) if len(l) < 3 else lobe(*l, 24, 16); met(p, q, degrade(p))
    Q, M, K = (np.concatenate(v).reshape(-1, 3) for v in (ps, ns, cs)); Q = (Q + [0, .181, 0]) * k; y = Q[:, 1]; y = (y - y.min()) / (y.max() - y.min()); K = K * (.74 + .26 * y ** .7)[:, None]
    legs = [q for q in J['nodes'] if q['name'].startswith('leg')]; return {'corps': meuble(Q, M, K), 'patte': meuble(PT.reshape(-1, 3) * k, NT.reshape(-1, 3), (CT / 240 * np.array(pied) * .85).reshape(-1, 3)), 'pattes': [[round(float(v) * k, 3) for v in q['translation']] for q in legs]}
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def meuble(P, N, C):
    X, I = np.unique(np.round(np.concatenate([P, N, C], 1), 3), axis=0, return_inverse=True); P, N, C = X[:, :3], X[:, 3:6], X[:, 6:]; m = np.abs(P).max() / .7; return {'p': b64(np.round(P / m * 32767 / .7).astype('<i2')), 'n': b64(np.round(N * 127).astype('i1')), 'c': b64(C.clip(0, 255).round().astype('u1')), 'i': b64(I.ravel().astype('<u2')), 'k': float(m)}
BRUN, BRUN2, PECHE, ROSE = [128, 98, 104], [186, 146, 140], [250, 214, 184], [236, 170, 168]
json.dump({'flocons': mouton(flocons(), BRUN, BRUN2, [118, 90, 98]), 'bourrelets': mouton(bourrelets(), BRUN, BRUN2, [118, 90, 98]), 'peche': mouton(flocons(), PECHE, ROSE, [240, 200, 176]), 'tondu': mouton([], BRUN, BRUN2, [118, 90, 98], True)}, open(sortie, 'w')); print(os.path.getsize(sortie) // 1024, 'Ko')
