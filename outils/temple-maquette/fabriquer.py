"""Fabrique maquettes/temple-zelda-2.html : python3 -I outils/temple-maquette/fabriquer.py <dossier des packs extraits> <sortie.html>
<dossier des packs> contient rune/x, ass/x, gob/x (contenu des .rar achetés ; voir .claude/skills/packs-itch)."""
import sys, os, io, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from decoupes import THEMES, FEUILLES
from PIL import Image
packs, sortie = sys.argv[1], sys.argv[2]
racine = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def b64(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
themes = {}
for th, objs in THEMES.items():
    themes[th] = {}
    for nom, lst in objs.items():
        themes[th][nom] = []
        for pack, f, x, y, w, h in lst:
            im = Image.open(os.path.join(packs, pack, 'x', f)).convert('RGBA').crop((x, y, x + w, y + h))
            themes[th][nom].append(b64(im))
feuilles = {}
for nom, (f, n) in FEUILLES.items():
    feuilles[nom] = {'src': b64(Image.open(os.path.join(racine, 'bastion', 'img', f)).convert('RGBA')), 'n': n}
assets = {
 'themes': themes, 'feuilles': feuilles,
 'echelle': {'perso': 0.72, 'pilier': 1.0, 'torche': 1.6},
 'noms': {'A': 'Temple runique', 'B': "Temple d'Assur", 'C': 'Caverne gobeline'},
 'lueur': '#ff9a3c55', 'vignette': '#000b',
}
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'modele.html')).read()
open(sortie, 'w').write(src.replace('/*ASSETS*/', 'const ASSETS=' + json.dumps(assets) + ';'))
print(sortie, os.path.getsize(sortie) // 1024, 'Ko')
