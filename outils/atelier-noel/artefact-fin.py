#!/usr/bin/env python3
"""Prépare les fichiers de l'artefact d'une maquette de L'atelier en pagaille (par défaut maquettes/atelier-noel-fin).
   python3 outils/atelier-noel/artefact-fin.py <dossier de sortie> [atelier-noel-fin | atelier-noel-vestiaire]"""
import re, sys, os, base64, shutil
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'maquettes', sys.argv[2] if len(sys.argv) > 2 else 'atelier-noel-fin'); S = sys.argv[1]; os.makedirs(os.path.join(S, 'lourd'), exist_ok=True)
h = open(os.path.join(M, 'index.html')).read(); f = base64.b64encode(open(os.path.join(R, 'polices', 'baloo2.woff2'), 'rb').read()).decode()
h = h.replace('../../polices/baloo2.woff2', 'data:font/woff2;base64,' + f)
for s in re.findall(r'<script src="([^"]+)"', h):
    n = s.replace('../../atelier-noel/', '').replace('../../lib/', '').replace('../atelier-noel-fin/', ''); shutil.copy(os.path.normpath(os.path.join(M, s)), os.path.join(S, n)); h = h.replace(f'src="{s}"', f'src="{n}"')
h = h.replace(' class="ludo-retour" href="../index.html"', '')
assert '../' not in h, re.findall(r'.{40}\.\./.{40}', h)
open(os.path.join(S, 'index.html'), 'w').write(h); print(sorted(os.listdir(S)), sum(os.path.getsize(os.path.join(d, x)) for d, _, l in os.walk(S) for x in l) // 1024, 'Ko')
