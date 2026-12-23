#!/usr/bin/env python3
"""Prépare les fichiers de l'artefact de la maquette de l'atelier (police intégrée, bibliothèques à côté).
   python3 outils/atelier-noel/artefact.py <dossier de sortie>"""
import sys, os, base64, shutil
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'maquettes', 'atelier-noel'); S = sys.argv[1]; os.makedirs(S, exist_ok=True)
h = open(os.path.join(M, 'index.html')).read(); f = base64.b64encode(open(os.path.join(R, 'polices', 'baloo2.woff2'), 'rb').read()).decode()
h = h.replace('../../polices/baloo2.woff2', 'data:font/woff2;base64,' + f).replace('../../lib/', '')
h = h.replace('<script src="three.min.js">', '<script>window.SANS_RESEAU = 1;</script>\n<script src="three.min.js">')   # un artefact ne peut pas joindre un autre ordinateur
assert '../' not in h and 'SANS_RESEAU' in h
open(os.path.join(S, 'index.html'), 'w').write(h)
for n in ('modeles.js', 'modeles2.js', 'jouets.js', 'sons.js', 'decor.js', 'jeu.js', 'reseau.js', 'rapier3d.js'): shutil.copy(os.path.join(M, n), S)
for n in ('three.min.js',): shutil.copy(os.path.join(R, 'lib', n), S)
print(sorted(os.listdir(S)))
