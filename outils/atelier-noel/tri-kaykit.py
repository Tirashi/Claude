#!/usr/bin/env python3
"""Garde dans atelier-noel/lourd/ les seuls modèles, personnages et gestes KayKit que le jeu nomme (coque.js, meubles.js, decor.js, figurants.js, feu.js),
   et les têtes, tenues, chapeaux et accessoires du bundle que lutin.js nomme,
   à partir des fichiers complets de la maquette (maquettes/atelier-noel-kaykit/kaykit.js et kaykit-persos.js).
   python3 outils/atelier-noel/tri-kaykit.py"""
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'maquettes', 'atelier-noel-kaykit'); J = os.path.join(R, 'atelier-noel')
src = ''.join(open(os.path.join(J, n)).read() for n in ('decor.js', 'coque.js', 'meubles.js', 'figurants.js', 'feu.js'))
noms = set(re.findall(r"'(?:k:)?([A-Za-z][\w /]*)'", src)); persos = set(re.findall(r"perso\('(\w+)', '(\w+)'", src))
def objets(t):   # les objets JSON d'un fichier « Object.assign(X,{…}) », avec le texte qui les entoure
    d = json.JSONDecoder(); out = []; i = 0
    while True:
        k = min([x for x in (t.find('{"', i), t.find('[{', i)) if x >= 0], default=-1)
        if k < 0: return out + [t[i:]]
        o, e = d.raw_decode(t, k); out += [t[i:k], o]; i = e
def ecrire(n, L):
    t = ''.join(x if isinstance(x, str) else json.dumps(x, separators=(',', ':')) for x in L); open(os.path.join(J, 'lourd', n), 'w').write(t); print(n, len(t) // 1024, 'Ko')
L = objets(open(os.path.join(M, 'kaykit.js')).read()); L[1] = {k: v for k, v in L[1].items() if k[2:] in noms}; print(len(L[1]), 'modèles'); ecrire('kaykit.js', L)
qui = {a for a, _ in persos if a != 'PereNoel'}; gestes = {b for _, b in persos}
lut = open(os.path.join(J, 'lutin.js')).read(); vest = set(re.findall(r"'(\w+/\w+)'", lut)); tenues = set(re.findall(r"\['(\w+)'", lut[lut.index('const TENUES_B'):lut.index('for (const k in TENUES_B)')]))   # vestiaire
L = objets(open(os.path.join(M, 'kaykit-persos.js')).read())
for i, o in enumerate(L):
    if isinstance(o, dict): L[i] = {k: v for k, v in o.items() if k in vest or k.split('/')[0] in tenues and re.search('_(Body|Chest|Arm|Leg|WindupKey)', k) or k.split('/')[0] in qui or k.startswith('Lorekeeper') and not re.search('Backpack|Bag|Book', k) or k == 'Helper_B/Helper_B_Hat'}; print(sorted(L[i]))
    elif isinstance(o, list): L[i] = [c for c in o if c['n'] in gestes]; print([c['n'] for c in L[i]], 'sur', gestes)
ecrire('kaykit-persos.js', L)
