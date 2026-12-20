# Transforme les rendus de Blender en sprites d'Usine 2D : étirement vertical (cases carrées au sol),
# réduction à 32 px par case, alpha franc, recadrage ; écrit <nom>-<o>-<f>.png et <nom>.json (coin nord-ouest
# de l'emprise dans le sprite, en pixels).  python3 sprites.py <dossier des rendus> <nom> <dossier de sortie>
import sys, json, math, os
import numpy as np
from PIL import Image, ImageFilter
src, nom, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
I = json.load(open(os.path.join(src, nom + '.json')))
e = math.radians(I['elev']); ss = I['ss']; et = 1 / math.sin(e)
res = {'emprise': I['emprise'], 'images': I['images'], 'o': {}}
for o in sorted(int(k) for k in I['coins']):
    ims = []
    for f in range(I['images']):
        im = Image.open(os.path.join(src, '%s-%d-%d.png' % (nom, o, f))).convert('RGBa')
        W, H = im.size
        im = im.resize((W // ss, round(H * et / ss)), Image.LANCZOS).convert('RGBA')
        ims.append(im)
    # boîte commune à toutes les images de l'animation
    bb = None
    for im in ims:
        b = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
        bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    (nx, ny), _ = I['coins'][str(o)]
    nx, ny = nx / ss - bb[0], ny * et / ss - bb[1]
    for f, im in enumerate(ims):
        im = im.crop(bb)
        A = np.asarray(im).astype(int)
        a = A[..., 3]
        # léger renforcement des détails, puis alpha franc (les ombres restent à demi transparentes)
        rgb = Image.fromarray(A[..., :3].clip(0, 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
        A[..., :3] = np.asarray(rgb)
        ombre = (a < 250) & (A[..., :3].max(-1) < 40)
        A[..., 3] = np.where(a > 200, 255, np.where(a < 20, 0, np.minimum(a, 150)))
        A[..., :3] = np.where(((A[..., 3] > 0) & (A[..., 3] < 255))[..., None], np.array([24, 20, 16]), A[..., :3])
        Image.fromarray(A.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(out, '%s-%d-%d.png' % (nom, o, f)), optimize=True)
    res['o'][o] = {'w': bb[2] - bb[0], 'h': bb[3] - bb[1], 'nx': round(nx, 1), 'ny': round(ny, 1)}
json.dump(res, open(os.path.join(out, nom + '.json'), 'w'), separators=(',', ':'))
print(json.dumps(res))
