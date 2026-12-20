# Planches de la maquette 7 (méthode Factorio) : rendus bruts de hf7.py et tapis7.py → images WebP + JSON.
# python3 prepare7.py <rendus du haut fourneau> <rendus des tapis> <sortie>
# Chaque rendu est étiré verticalement (caméra inclinée → cases carrées) et réduit à 96 px par case.
import sys, os, json
from PIL import Image, ImageEnhance, ImageFilter

def accorde(im):
    """Rapproche le rendu des images voisines : couleurs plus franches, contraste et netteté un peu relevés."""
    a = im.getchannel('A'); rgb = im.convert('RGB')
    rgb = ImageEnhance.Color(rgb).enhance(1.35); rgb = ImageEnhance.Contrast(rgb).enhance(1.12)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1.2, percent=70, threshold=2))
    out = rgb.convert('RGBA'); out.putalpha(a); return out

hf, tp, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)

# ---- haut fourneau : 24 images recadrées ensemble, planche de 6 colonnes ----
j = json.load(open(os.path.join(hf, 'hf.json'))); W, H = j['taille']
ims = [Image.open(os.path.join(hf, 'brut-%d.png' % f)).convert('RGBA').resize((W, H), Image.LANCZOS) for f in range(j['images'])]
ims = [accorde(im) for im in ims]
x0 = y0 = 1e9; x1 = y1 = 0
for im in ims:
    b = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    x0, y0, x1, y1 = min(x0, b[0]), min(y0, b[1]), max(x1, b[2]), max(y1, b[3])
cw, ch = x1 - x0, y1 - y0; COL = 6; ROW = (len(ims) + COL - 1) // COL
planche = Image.new('RGBA', (cw * COL, ch * ROW))
for f, im in enumerate(ims): planche.paste(im.crop((x0, y0, x1, y1)), ((f % COL) * cw, (f // COL) * ch))
planche.save(os.path.join(out, 'hf.webp'), quality=80, method=6)
dec = lambda p: [round(p[0] - x0, 1), round(p[1] - y0, 1)] + p[2:]
info = {'hf': {'images': len(ims), 'col': COL, 'w': cw, 'h': ch, 'nw': dec(j['nw']), 'fumees': [dec(p) for p in j['fumees']], 'lueur': dec(j['lueur'])}}

# ---- tapis : une ligne par variante, une colonne par image ----
t = json.load(open(os.path.join(tp, 'tapis.json'))); W, H = t['taille']; NF = t['images']
planche = Image.new('RGBA', (W * NF, H * len(t['variantes'])))
for r, v in enumerate(t['variantes']):
    for f in range(NF):
        im = accorde(Image.open(os.path.join(tp, 'brut-%s-%d.png' % (v, f))).convert('RGBA').resize((W, H), Image.LANCZOS))
        planche.paste(im, (f * W, r * H))
planche.save(os.path.join(out, 'tapis.webp'), quality=90, method=6)
info['tapis'] = {'images': NF, 'pas': t['pas'], 'w': W, 'h': H, 'variantes': t['variantes'], 'nw': t['nw']}
json.dump(info, open(os.path.join(out, 'rendus.json'), 'w'))
print(info)
