#!/usr/bin/env python3
"""Prépare les fichiers de l'artefact de La taverne (solo : un artefact ne peut pas joindre un autre appareil).
   python3 outils/taverne/artefact.py <dossier de sortie>, puis tout publier avec publish_files."""
import os, re, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'taverne'); S = sys.argv[1]; os.makedirs(os.path.join(S, 'modeles'), exist_ok=True)
lire = lambda n: open(os.path.join(M, n), encoding='utf-8').read()
def ecrire(n, t): assert '../' not in t.replace('../../', ''), n; open(os.path.join(S, n), 'w', encoding='utf-8').write(t)
h = re.sub(r'<script>/\* Ludothèque : mode hors.*?</script>\n', '', lire('index.html'), flags=re.S).replace(' href="../index.html"', '')
ecrire('index.html', h.replace('</head>', '<style>.ludo-retour{display:none!important}</style>\n<script>window.ludoArtefact = true;</script>\n</head>'))
ecrire('style.css', lire('style.css').replace('../polices/', ''))
for n in ('plan.js', 'regles.js', 'soir.js', 'soiree.js', 'sons.js', 'reseau.js', 'jeu.js', 'scene.js'): ecrire(n, lire(n).replace('../lib/', './'))
shutil.copy(os.path.join(R, 'lib', 'three-r188.js'), S); shutil.copy(os.path.join(R, 'polices', 'baloo2.woff2'), S)
for n in os.listdir(os.path.join(M, 'modeles')): shutil.copy(os.path.join(M, 'modeles', n), os.path.join(S, 'modeles', n))
print(sorted(os.listdir(S)), len(os.listdir(os.path.join(S, 'modeles'))), 'modèles')
