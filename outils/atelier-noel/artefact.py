#!/usr/bin/env python3
"""Prépare les fichiers de l'artefact de L'atelier en pagaille (police intégrée, bibliothèques à côté).
   python3 outils/atelier-noel/artefact.py <dossier de sortie>"""
import re, sys, os, base64, shutil
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = os.path.join(R, 'atelier-noel'); S = sys.argv[1]; os.makedirs(S, exist_ok=True)
h = open(os.path.join(M, 'index.html')).read(); f = base64.b64encode(open(os.path.join(R, 'polices', 'baloo2.woff2'), 'rb').read()).decode()
h = h.replace('../polices/baloo2.woff2', 'data:font/woff2;base64,' + f).replace('../lib/', '')
h = h.replace('<script src="three.min.js">', '<script>window.SANS_RESEAU = 1; window.ludoArtefact = true;</script>\n<style>.ludo-retour{display:none!important}</style>\n<script src="three.min.js">')   # un artefact ne peut pas joindre un autre ordinateur
h = re.sub(r'<script>\n/\* Ludothèque : mode hors.*?</script>\n', '', h, flags=re.S).replace(' href="../index.html"', '')
# un raccourci d'essai, dans l'artefact seulement : le mode choisi, déjà rangé, sans toucher aux parties gardées ni aux records
h = h.replace('</body>', """<script>{ const b = document.createElement('button'); b.className = 'et'; b.id = 'b-voirfin'; b.textContent = 'Essai : voir la fin'; b.onclick = () => { Sons.demarrer(); $('charge').hidden = false; const { garder, finie } = Sauve; Sauve.garder = () => {}; Sauve.finie = () => false; setTimeout(() => { jouer('hotte', false); avancer(1); $('charge').hidden = true; const n = setInterval(() => { if (etat === 'titre') { clearInterval(n); Object.assign(Sauve, { garder, finie }); } }, 100); }, 60); }; document.querySelector('[data-page=accueil] .liste').append(b); }</script>\n</body>""", 1); assert 'b-voirfin' in h
assert '../' not in h and 'SANS_RESEAU' in h
open(os.path.join(S, 'index.html'), 'w').write(h)
os.makedirs(os.path.join(S, 'lourd'), exist_ok=True)
for n in ('charge.js', 'jouets.js', 'sons.js', 'coque.js', 'figurants.js', 'feu.js', 'meubles.js', 'decor.js', 'decor-plus.js', 'sauvegarde.js', 'accessoires.js', 'modeles-maison.js', 'tuto.js', 'lutin.js', 'coin.js', 'jeu.js', 'dehors.js', 'fin.js', 'quetes.js', 'chat.js', 'or.js', 'menus.js', 'reseau.js', 'tactile.js', 'tactile.css', 'lourd/rapier3d.js', 'lourd/modeles.js', 'lourd/modeles2.js', 'lourd/lutins.js', 'lourd/kaykit.js', 'lourd/kaykit-persos.js'): shutil.copy(os.path.join(M, n), os.path.join(S, n))
for n in ('three.min.js',): shutil.copy(os.path.join(R, 'lib', n), S)
print(sorted(os.listdir(S)))
