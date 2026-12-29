#!/usr/bin/env python3
"""Fichiers de l'artefact de la maquette des remparts : python3 outils/ages/remparts-artefact.py <dossier de sortie>, puis publish_files."""
import os, re, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'maquettes', 'ages'); S = sys.argv[1]; os.makedirs(S + '/modeles', exist_ok=True)
for f in ('equipement.js', 'unites.js', 'classes.js', 'soldat.js', 'remparts.js'):
    t = open(f'{M}/{f}', encoding='utf-8').read().replace('../../lib/', './'); assert '../' not in t; open(f'{S}/{f}', 'w', encoding='utf-8').write(t)
shutil.copy(M + '/remparts.html', S + '/index.html'); shutil.copy(R + '/lib/three-r188.js', S)
P = sorted({'p-' + n for n in re.findall(r" p: '(\w+)'", open(M + '/classes.js', encoding='utf-8').read())} | set(re.findall(r"'([\w-]+)'", re.search(r"concat\((.*?)\)", t).group(1))))
for n in P: shutil.copy(f'{M}/modeles/{n}.glb', S + '/modeles')
print(len(P) + 7, 'fichiers')
