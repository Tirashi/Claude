#!/usr/bin/env python3
"""Fichiers de l'artefact de l'essai de cavalerie : python3 outils/ages/cavalerie-artefact.py <dossier de sortie>, puis publish_files."""
import os, re, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'maquettes', 'ages'); S = sys.argv[1]; os.makedirs(S + '/modeles', exist_ok=True)
for f in ('equipement.js', 'unites.js', 'cavalerie.js'):
    t = open(f'{M}/{f}', encoding='utf-8').read().replace('../../lib/', './'); assert '../' not in t; open(f'{S}/{f}', 'w', encoding='utf-8').write(t)
shutil.copy(M + '/cavalerie.html', S + '/index.html'); shutil.copy(R + '/lib/three-r188.js', S)
P = ['p-' + n for n in re.findall(r"'(\w+)'", re.search(r'PERSOS = \[(.*?)\]', t).group(1))] + re.findall(r"'(cheval-\w+)'", re.search(r'CHEVAUX = \[(.*?)\]', t).group(1)) + ['gestes-cavalerie', 'armes-cavalerie', 'lance']
for n in P: shutil.copy(f'{M}/modeles/{n}.glb', S + '/modeles')
print(len(P) + 4, 'fichiers')
