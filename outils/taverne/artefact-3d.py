#!/usr/bin/env python3
"""Prépare les fichiers de l'artefact de la maquette à la première personne (maquettes/taverne-3d).
   python3 outils/taverne/artefact-3d.py <dossier de sortie>, puis tout envoyer avec publish_files."""
import os, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'maquettes', 'taverne-3d'); S = sys.argv[1]; os.makedirs(os.path.join(S, 'modeles'), exist_ok=True)
for n in ('index.html', 'jeu.js', 'monde.js'):
    t = open(os.path.join(M, n), encoding='utf-8').read()
    for a in ('../../taverne/', '../../lib/', '../../polices/'): t = t.replace(a, './')
    assert '../' not in t, n; open(os.path.join(S, n), 'w', encoding='utf-8').write(t)
for f in ('lib/three-r188.js', 'polices/baloo2.woff2', 'taverne/sons.js'): shutil.copy(os.path.join(R, f), S)
for d in (os.path.join(R, 'taverne', 'modeles'), os.path.join(M, 'modeles')):
    for n in os.listdir(d): shutil.copy(os.path.join(d, n), os.path.join(S, 'modeles', n))
print(len(os.listdir(S)), len(os.listdir(os.path.join(S, 'modeles'))), 'modèles')
