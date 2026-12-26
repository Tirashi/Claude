#!/usr/bin/env python3
"""Touches, souris et gestes de la maquette « Île en blocs », tirés d'Input Prompts de Kenney (CC0).
   python3 -I outils/blocs-maquette/touches.py <dossier dézippé d'Input Prompts> <sortie.js>"""
import sys, os, re, json
src, sortie = sys.argv[1:3]
CLAVIER = 'a b c d e f g i p q r s v z 1 2 9 space_icon escape ctrl shift'.split(); SOURIS = 'left right scroll scroll_vertical move'.split(); DOIGT = 'tap tap_hold swipe_move swipe_horizontal zoom_in'.split()
F = {k: 'Keyboard & Mouse/Vector/keyboard_%s.svg' % k for k in CLAVIER}; F.update({'souris_' + k: 'Keyboard & Mouse/Vector/mouse_%s.svg' % k for k in SOURIS}); F.update({'doigt_' + k: 'Touch/Vector/touch_%s.svg' % k for k in DOIGT})
D = {}
for cle, f in F.items():
    s = open(os.path.join(src, f)).read(); D[cle] = [[1 if c.upper() != '#FFFFFF' else 0, d] for c, d in re.findall(r'<path[^>]*fill="(#\w+)"[^>]*\sd="([^"]+)"', s)]; assert D[cle] and all(re.fullmatch(r'[MLQCZHVmlqczhv0-9 .,\-]+', d) for _, d in D[cle]), cle
open(sortie, 'w').write('// Input Prompts 1.5 de Kenney (CC0), fabriqué par outils/blocs-maquette/touches.py : [accent ?, tracé] sur 64 × 64\nconst TOUCHES = ' + json.dumps(D, separators=(',', ':')) + ';\n'); print(len(D), os.path.getsize(sortie))
