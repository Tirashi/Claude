#!/usr/bin/env python3
"""Fichiers de l'artefact de la maquette du village : python3 outils/ages/village-artefact.py <dossier de sortie>, puis publish_files."""
import os, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'maquettes', 'ages'); S = sys.argv[1]; os.makedirs(S + '/modeles', exist_ok=True)
J = ('equipement.js', 'unites.js', 'paysan.js', 'village-donnees.js', 'village.js'); P = ('p-Farmer_A', 'p-Farmer_B', 'gestes-village', 'village')
for f in J: t = open(f'{M}/{f}', encoding='utf-8').read().replace('../../lib/', './'); assert '../' not in t; open(f'{S}/{f}', 'w', encoding='utf-8').write(t)
shutil.copy(M + '/village.html', S + '/index.html'); shutil.copy(R + '/lib/three-r188.js', S)
for n in P: shutil.copy(f'{M}/modeles/{n}.glb', S + '/modeles')
print(len(P) + len(J) + 2, 'fichiers')
