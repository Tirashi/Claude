#!/usr/bin/env python3
"""Fichiers de l'artefact de la vitrine des âges : python3 outils/ages/artefact.py <dossier de sortie>, puis publish_files."""
import os, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'maquettes', 'ages'); S = sys.argv[1]
shutil.copytree(M, S, dirs_exist_ok=True); shutil.copy(os.path.join(R, 'lib', 'three-r188.js'), S)
for f in ('vitrine.js', 'equipement.js'):
    f = os.path.join(S, f); t = open(f, encoding='utf-8').read().replace('../../lib/', './'); assert '../' not in t; open(f, 'w', encoding='utf-8').write(t)
