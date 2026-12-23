#!/usr/bin/env python3
"""Copie de Ruines et Artéfacts (temples/) à publier en artefact : python3 outils/temples-artefact.py <sortie.html>
Appelle outils/artefact.py puis intègre les images de temples/img/ en base64 (window.TEMPLES_IMG, lu par jeu.js)."""
import base64, glob, json, os, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = sys.argv[1]
subprocess.check_call([sys.executable, os.path.join(root, 'outils/artefact.py'), 'temples/index.html', out])
imgs = {os.path.basename(f)[:-4]: 'data:image/png;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(os.path.join(root, 'temples/img/*.png')))}
s = open(out, encoding='utf-8').read()
s = s.replace('<script>window.ludoArtefact = true;</script>', '<script>window.ludoArtefact = true; window.TEMPLES_IMG = ' + json.dumps(imgs) + ';</script>', 1)
open(out, 'w', encoding='utf-8').write(s)
print(len(s) // 1024, 'Ko avec les images')
