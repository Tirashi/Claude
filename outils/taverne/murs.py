# Murs de la taverne : Fantasy Town Kit de Kenney (CC0), recoloré pour le style « Grand jour ».
# python3 murs.py <dossier « Models/GLB format » du kit> <sortie> : murs.glb (enduit crème, bois) et cheminee.glb (pierre chaude, plus utilisée que par maquettes/taverne-3d)
import os, shutil, subprocess, sys, tempfile
if len(sys.argv) > 3:
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from kaykit_tasse import decor; decor(sys.argv[4:], sys.argv[3]); sys.exit()
import numpy as np
from PIL import Image
K, S = sys.argv[1:3]; im = np.asarray(Image.open(os.path.join(K, 'Textures', 'colormap.png')).convert('RGB')).astype(float); r, g, b = im[..., 0], im[..., 1], im[..., 2]; mx, mn = im.max(-1), im.min(-1); gris = (mx - mn) / np.maximum(mx, 1) < .28
murs = im.copy(); bois = (r > g) & (g >= b * .9) & ~gris; murs[bois] = np.stack([r * .95, g * .98, b * .9], -1)[bois]; clair = gris & (mx > 158); murs[gris] = np.stack([mx * 1.12 + 14, mx + 6, mx * .86], -1)[gris]; murs[clair] = (251, 243, 226)
v = mx / 255; pierre = np.stack([190 * v + 12, 176 * v + 10, 158 * v + 8], -1)
for sortie, t, noms in (('murs.glb', murs, ['wall', 'wall-half', 'wall-window-shutters', 'wall-detail-diagonal', 'wall-detail-cross', 'wall-detail-horizontal', 'wall-doorway-square']), ('cheminee.glb', pierre, ['chimney-base'])):
    with tempfile.TemporaryDirectory() as d:
        for n in noms: shutil.copy(os.path.join(K, n + '.glb'), d)
        Image.fromarray(t.clip(0, 255).astype('u1')).quantize(256).save(os.path.join(d, 'colormap.png'), optimize=True); subprocess.run([sys.executable, os.path.abspath(__file__), d, S, sortie, *noms], check=True)
