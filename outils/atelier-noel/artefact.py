#!/usr/bin/env python3
"""Prépare les fichiers de l'artefact de L'atelier en pagaille (police intégrée, bibliothèques à côté).
   python3 outils/atelier-noel/artefact.py <dossier de sortie> [mobile]
   mobile : l'essai sur téléphone, le même jeu avec maquettes/atelier-noel-mobile/ par-dessus."""
import re, sys, os, base64, shutil
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'atelier-noel'); S = sys.argv[1]; os.makedirs(S, exist_ok=True)
h = open(os.path.join(M, 'index.html')).read(); f = base64.b64encode(open(os.path.join(R, 'polices', 'baloo2.woff2'), 'rb').read()).decode()
h = h.replace('../polices/baloo2.woff2', 'data:font/woff2;base64,' + f).replace('../lib/', '')
h = h.replace('<script src="three.min.js">', '<script>window.SANS_RESEAU = 1; window.ludoArtefact = true;</script>\n<style>.ludo-retour{display:none!important}</style>\n<script src="three.min.js">')   # un artefact ne peut pas joindre un autre ordinateur
h = re.sub(r'<script>\n/\* Ludothèque : mode hors.*?</script>\n', '', h, flags=re.S).replace(' href="../index.html"', '')
assert '../' not in h and 'SANS_RESEAU' in h
if 'mobile' in sys.argv[2:]:
    T = os.path.join(R, 'maquettes', 'atelier-noel-mobile')
    for a, b in (('<title>L\'atelier en pagaille</title>', '<title>L\'atelier en pagaille : essai sur téléphone</title>'), ('initial-scale=1"', 'initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"'), ('</head>', '<link rel="stylesheet" href="tactile.css">\n</head>'), ('<script src="reseau.js"></script>', '<script src="reseau.js"></script>\n<script src="tactile.js"></script>'), ('Vitesse de la souris', 'Vitesse du regard')):
        assert h.count(a) == 1, a; h = h.replace(a, b)
    for n in ('tactile.js', 'tactile.css'): shutil.copy(os.path.join(T, n), S)
open(os.path.join(S, 'index.html'), 'w').write(h)
os.makedirs(os.path.join(S, 'lourd'), exist_ok=True)
for n in ('charge.js', 'jouets.js', 'sons.js', 'coque.js', 'figurants.js', 'feu.js', 'meubles.js', 'decor.js', 'decor-plus.js', 'sauvegarde.js', 'lutin.js', 'coin.js', 'jeu.js', 'quetes.js', 'menus.js', 'reseau.js', 'lourd/rapier3d.js', 'lourd/modeles.js', 'lourd/modeles2.js', 'lourd/lutins.js', 'lourd/kaykit.js', 'lourd/kaykit-persos.js'): shutil.copy(os.path.join(M, n), os.path.join(S, n))
for n in ('three.min.js',): shutil.copy(os.path.join(R, 'lib', n), S)
print(sorted(os.listdir(S)))
