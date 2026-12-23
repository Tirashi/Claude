# Assemble les vues rendues par blender/planche.py en une planche (une par mode) :
#   python3 planche-assembler.py <dossier> <nom>   ->  <dossier>/<nom>-planche-couleur.png et -gris.png
import sys, os
from PIL import Image, ImageDraw, ImageFont
d, nom = sys.argv[1], sys.argv[2]
VUES = [('face', 'FACE'), ('droite', 'CÔTÉ DROIT'), ('dos', 'DOS'), ('gauche', 'CÔTÉ GAUCHE'), ('dessus', 'DESSUS'), ('34', 'VUE 3/4')]
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
except OSError: F = ImageFont.load_default()
for mode in ('couleur', 'gris'):
    ims = [(t, os.path.join(d, '%s-%s-%s.png' % (nom, v, mode))) for v, t in VUES]
    ims = [(t, Image.open(p).convert('RGB')) for t, p in ims if os.path.exists(p)]
    if not ims: continue
    s = ims[0][1].width; pl = Image.new('RGB', (3 * s, 2 * s), 'white'); g = ImageDraw.Draw(pl)
    for i, (t, im) in enumerate(ims):
        x, y = (i % 3) * s, (i // 3) * s; pl.paste(im, (x, y))
        g.rectangle((x, y, x + s - 1, y + s - 1), outline='white', width=3); g.text((x + 14, y + 10), t, fill='black', font=F)
    out = os.path.join(d, '%s-planche-%s.png' % (nom, mode)); pl.save(out); print(out)
