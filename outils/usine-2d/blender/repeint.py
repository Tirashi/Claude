# Fusionne un rendu Blender (silhouette, ombre portée) et sa version repeinte en pixel art par Nano Banana 3
# (couleurs et détails), puis réduit à 32 px par case.
# python3 repeint.py <rendus Blender> <nom> <dossier des peintures peint-<o>.png> <dossier de sortie> [orientations]
# La peinture est recalée sur le rendu par la boîte de l'objet (fond magenta détouré), puis découpée par la
# silhouette de Blender : les 4 vues gardent exactement la même forme et la même ombre.
import sys, json, math, os
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from detoure import cle

src, nom, peint, out = sys.argv[1:5]
oris = [int(c) for c in (sys.argv[5] if len(sys.argv) > 5 else '0123')]
os.makedirs(out, exist_ok=True)
I = json.load(open(os.path.join(src, nom + '.json')))
e = math.radians(I['elev']); ss = I['ss']; et = 1 / math.sin(e)
res = {'emprise': I['emprise'], 'o': {}}
for o in oris:
    g = Image.open(os.path.join(src, '%s-%d-0.png' % (nom, o))).convert('RGBa')
    W, H = g.size
    g = g.resize((W, round(H * et)), Image.LANCZOS).convert('RGBA')
    G = np.asarray(g).astype(np.float32)
    objet = G[..., 3] > 245
    ys, xs = np.nonzero(objet); gb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    # peinture : détourage du magenta, boîte de l'objet, recalage sur la boîte du rendu
    p = np.asarray(Image.open(os.path.join(peint, 'peint-%d.png' % o)).convert('RGB')).astype(np.float32)
    _, al = cle(p)
    m = al > .5; ys, xs = np.nonzero(m)
    # on ignore les petites taches isolées en prenant les centiles
    pb = (np.percentile(xs, .2), np.percentile(ys, .2), np.percentile(xs, 99.8) + 1, np.percentile(ys, 99.8) + 1)
    pc = Image.fromarray(p.astype(np.uint8)).crop(tuple(int(round(v)) for v in pb)).resize((gb[2] - gb[0], gb[3] - gb[1]), Image.LANCZOS)
    P = np.zeros_like(G[..., :3]); P[gb[1]:gb[3], gb[0]:gb[2]] = np.asarray(pc)
    # pixels de la silhouette restés magenta (petit décalage) : couleur du rendu Blender
    r, gg, b = P[..., 0], P[..., 1], P[..., 2]
    mag = (np.minimum(r, b) - gg > 60)
    F = np.zeros_like(G)
    F[..., :3] = np.where((objet & ~mag)[..., None], P, G[..., :3])
    F[..., 3] = np.where(objet, 255, np.minimum(G[..., 3] * .42, 95))   # ombre adoucie, comme celle des arbres
    F[..., :3] = np.where((~objet)[..., None], np.array([20, 16, 12]), F[..., :3])   # ombre portée : noir chaud
    im = Image.fromarray(F.clip(0, 255).astype(np.uint8), 'RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    im = im.crop(bb).convert('RGBa')
    im = im.resize((round(im.width / ss), round(im.height / ss)), Image.LANCZOS).convert('RGBA')
    A = np.asarray(im).astype(int); a = A[..., 3]
    rgb = Image.fromarray(A[..., :3].clip(0, 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1, 50, 2))
    A[..., :3] = np.asarray(rgb)
    A[..., 3] = np.where(a > 200, 255, np.where(a < 20, 0, np.minimum(a, 95)))
    A[..., :3] = np.where(((A[..., 3] > 0) & (A[..., 3] < 255))[..., None], np.array([24, 20, 16]), A[..., :3])
    Image.fromarray(A.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(out, '%s-%d.png' % (nom, o)), optimize=True)
    (nx, ny), _ = I['coins'][str(o)]
    res['o'][o] = {'w': A.shape[1], 'h': A.shape[0], 'nx': round((nx - bb[0]) / ss, 1), 'ny': round((ny * et - bb[1]) / ss, 1)}
    print(nom, o, res['o'][o])
json.dump(res, open(os.path.join(out, nom + '.json'), 'w'), separators=(',', ':'))
