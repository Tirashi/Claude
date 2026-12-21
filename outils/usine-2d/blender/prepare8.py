# Planches de la maquette 8 : rendus bruts de batiments7.py et hf7.py → une image WebP par modèle + rendus.json.
# python3 prepare8.py <sortie> <nom>=<dossier> ... [tapis=<dossier des tapis>]
# Chaque rendu est étiré verticalement (caméra inclinée → cases carrées), réduit à 96 px par case, couleurs relevées,
# puis toutes les images d'un modèle sont recadrées ensemble et rangées en planche de 6 colonnes.
import sys, os, json
from PIL import Image, ImageEnhance, ImageFilter

def accorde(im):
    """Couleurs plus franches, contraste et netteté un peu relevés (comme prepare7.py)."""
    a = im.getchannel('A'); rgb = im.convert('RGB')
    rgb = ImageEnhance.Color(rgb).enhance(1.35); rgb = ImageEnhance.Contrast(rgb).enhance(1.12)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1.2, percent=70, threshold=2))
    out = rgb.convert('RGBA'); out.putalpha(a); return out

out = sys.argv[1]; os.makedirs(out, exist_ok=True)
info = {'bat': {}}
for arg in sys.argv[2:]:
    nom, d = arg.split('=', 1)
    if nom == 'tapis':
        t = json.load(open(os.path.join(d, 'tapis.json'))); W, H = t['taille']; NF = t['images']
        pl = Image.new('RGBA', (W * NF, H * len(t['variantes'])))
        for r, v in enumerate(t['variantes']):
            for f in range(NF):
                pl.paste(accorde(Image.open(os.path.join(d, 'brut-%s-%d.png' % (v, f))).convert('RGBA').resize((W, H), Image.LANCZOS)), (f * W, r * H))
        pl.save(os.path.join(out, 'tapis.webp'), quality=90, method=6)
        info['tapis'] = {'images': NF, 'pas': t['pas'], 'w': W, 'h': H, 'variantes': t['variantes'], 'nw': t['nw']}
        continue
    js = [f for f in os.listdir(d) if f.endswith('.json')][0]; j = json.load(open(os.path.join(d, js)))
    W, H = j['taille']
    ims = [accorde(Image.open(os.path.join(d, 'brut-%d.png' % f)).convert('RGBA').resize((W, H), Image.LANCZOS)) for f in range(j['images'])]
    x0 = y0 = 10 ** 9; x1 = y1 = 0
    for im in ims:
        b = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        x0, y0, x1, y1 = min(x0, b[0]), min(y0, b[1]), max(x1, b[2]), max(y1, b[3])
    cw, ch = x1 - x0, y1 - y0; COL = min(6, len(ims)); ROW = (len(ims) + COL - 1) // COL
    pl = Image.new('RGBA', (cw * COL, ch * ROW))
    for f, im in enumerate(ims): pl.paste(im.crop((x0, y0, x1, y1)), ((f % COL) * cw, (f // COL) * ch))
    pl.save(os.path.join(out, nom + '.webp'), quality=82, method=6)
    def dec(p):                                    # décale tous les couples (x, y) d'un point ou d'un rectangle
        r = list(p)
        for i in range(0, len(r) - 1, 2):
            if isinstance(r[i], (int, float)) and isinstance(r[i + 1], (int, float)): r[i] = round(r[i] - x0, 1); r[i + 1] = round(r[i + 1] - y0, 1)
        return r
    pts = j.get('points', {})
    if 'fumees' in j and 'points' not in j: pts = {'fumees': j['fumees'], 'lueur': [j['lueur']]}
    info['bat'][nom] = {'images': len(ims), 'col': COL, 'w': cw, 'h': ch, 'nw': dec(j['nw']), 'emprise': j.get('emprise'),
                        'points': {k: [dec(p) for p in v] for k, v in pts.items()}}
    print(nom, cw, ch, len(ims), flush=True)
json.dump(info, open(os.path.join(out, 'rendus.json'), 'w'))
