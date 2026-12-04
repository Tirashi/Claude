"""Découpes (pack, planche, x, y, largeur, hauteur) dans les planches des packs comshadow achetés sur itch.io :
Rune Forge, Assyrian Palace, Goblin Cave Lair (« Top-Down Pixel Art Tileset »). Cases de 48 px ; les grandes pièces font 96 px.
Sert à fabriquer la maquette 2 du temple (fabriquer.py)."""
B01 = 'tile-B-01.png'
A4 = 'Auto-tile-A4-Walls-1.png'
THEMES = {
 'A': {  # Rune Forge : temple runique
  'sol':    [('rune', B01, 0, 384, 96, 96), ('rune', B01, 96, 480, 96, 96), ('rune', B01, 0, 480, 96, 96)],
  'mur':    [('rune', A4, 672, 384, 96, 96)],
  'porte':  [('rune', B01, 384, 288, 96, 96)],
  'ouverte':[('rune', B01, 384, 96, 96, 96)],
  'grille': [('rune', B01, 480, 96, 96, 96)],
  'plaque0':[('rune', B01, 576, 480, 96, 96)],
  'plaque1':[('rune', B01, 384, 576, 96, 96)],
  'pilier': [('rune', B01, 480, 0, 48, 96)],
  'bloc':   [('rune', B01, 576, 576, 96, 96)],
  'coffre0':[('gob', B01, 0, 576, 48, 48)],
  'coffre1':[('gob', B01, 96, 624, 48, 48)],
  'torche': [('gob', B01, 0, 288, 48, 96)],
 },
 'B': {  # Assyrian Palace : temple de sable et de mosaïques
  'sol':    [('ass', B01, 480, 0, 96, 96)],
  'mur':    [('ass', B01, 0, 0, 96, 96)],
  'porte':  [('ass', B01, 192, 192, 96, 96)],
  'ouverte':[('ass', B01, 192, 384, 96, 96)],
  'grille': [('ass', B01, 192, 0, 96, 96)],
  'plaque0':[('ass', B01, 384, 288, 96, 96)],
  'plaque1':[('ass', B01, 480, 288, 96, 96)],
  'pilier': [('ass', B01, 0, 384, 48, 192)],
  'bloc':   [('ass', B01, 384, 576, 96, 96)],
  'coffre0':[('gob', B01, 0, 576, 48, 48)],
  'coffre1':[('gob', B01, 96, 624, 48, 48)],
  'torche': [('ass', B01, 192, 576, 96, 96)],
 },
 'C': {  # Goblin Cave Lair : caverne de pierre brute
  'sol':    [('gob', B01, 96, 672, 96, 96)],
  'mur':    [('gob', B01, 480, 0, 96, 96)],
  'porte':  [('gob', B01, 0, 96, 96, 96)],
  'ouverte':[('gob', B01, 0, 0, 96, 96)],
  'grille': [('gob', B01, 96, 96, 96, 96)],
  'plaque0':[('gob', B01, 192, 672, 96, 96)],
  'plaque1':[('gob', B01, 192, 672, 96, 96)],
  'pilier': [('gob', B01, 288, 0, 48, 96)],
  'bloc':   [('rune', B01, 576, 576, 96, 96)],
  'coffre0':[('gob', B01, 0, 576, 48, 48)],
  'coffre1':[('gob', B01, 96, 624, 48, 48)],
  'torche': [('gob', B01, 0, 288, 48, 96)],
 },
}
# feuilles d'animation de Tiny Swords (déjà dans bastion/img) : nom -> (fichier, nombre d'images)
FEUILLES = {
 'guer_repos': ('guer-repos.png', 8), 'guer_marche': ('guer-marche.png', 6), 'guer_coup': ('guer-coup.png', 4),
 'gob_repos': ('gob-repos.png', 8), 'gob_marche': ('gob-marche.png', 6),
}
