"""Copie de l'arbre de recherche prête pour l'artefact : python3 outils/ages/recherche-artefact.py <dossier de sortie>"""
import shutil, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'maquettes/ages'; S = Path(sys.argv[1])
shutil.rmtree(S, ignore_errors=True); S.mkdir(parents=True)
shutil.copy(R / 'recherche.html', S / 'index.html')
for n in ('recherche.js', 'recherche-donnees.js'): shutil.copy(R / n, S / n)
shutil.copytree(R / 'recherche', S / 'recherche'); print(sum(f.is_file() for f in S.rglob('*')), 'fichiers')
