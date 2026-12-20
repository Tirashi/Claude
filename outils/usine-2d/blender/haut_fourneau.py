# Haut fourneau d'Usine 2D, modélisé pour être rendu en pixel art sous ses 4 orientations.
# blender -b --python haut_fourneau.py -- <dossier de sortie> [images par animation]
# Repère : x vers l'est, y vers le nord, z en haut ; 1 case = 1 unité ; emprise 7 × 3 centrée sur l'origine,
# façade au sud (orientation 0). Bouches : entrée ouest (monte-charge), entrée sud (charbon), sortie est (fonte).
import bpy, math, sys, os, json
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rendu as R

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '/tmp/hf'
NIMG = int(argv[1]) if len(argv) > 1 else 6

R.debut()
M = R.materiaux()
P = []  # pièces animées : (objet, fonction(phase))

# ---- dalle ----
R.boite('dalle', (0, 0, .06), (6.9, 2.9, .12), M['beton'])
for x in (-3.3, 3.3):
    for y in (-1.3, 1.3): R.boite('borne', (x, y, .16), (.12, .12, .2), M['jaune'])

# ---- le fourneau ----
FX, FY = -2.0, .25
R.cylindre('pieds', (FX, FY, .5), .95, .9, M['acier'], v=10)                 # socle de briques réfractaires
R.cone('cuve', (FX, FY, 1.75), .8, .55, 1.6, M['rouille'])                  # cuve tronconique
for z in (1.2, 1.7, 2.2): R.tore('cerclage', (FX, FY, z), .78 - (z - 1.2) * .14, .025, M['fer'])
R.tore('tore-vent', (FX, FY, 1.0), 1.05, .09, M['rouille'])                 # conduite circulaire du vent chaud
for a in range(8):
    t = a / 8 * math.tau
    R.tube('tuyere', [(FX + math.cos(t) * 1.0, FY + math.sin(t) * 1.0, 1.0), (FX + math.cos(t) * .82, FY + math.sin(t) * .82, .82)], .035, M['fer'])
R.plateforme((FX, FY, .95), 1.25, M)                                           # passerelle basse
R.plateforme((FX, FY, 2.55), .85, M)                                           # gueulard
R.boite('gueulard', (FX, FY, 2.8), (.6, .6, .5), M['bardage'])
R.toit2('gueulard-toit', (FX, FY, 3.05), (.7, .7), .18, M['toit'])
for dx in (-.22, .22):                                                         # prises de gaz et descente
    R.tube('prise', [(FX + dx, FY + .15, 2.9), (FX + dx, FY + .15, 3.45), (FX + dx * 1.4, FY + .55, 3.6)], .07, M['rouille'])
R.tube('descente', [(FX, FY + .55, 3.6), (FX + .3, FY + 1.0, 3.5), (-.6, 1.0, 2.2)], .1, M['rouille'])
R.cylindre('pot-a-poussiere', (-.6, 1.0, 1.65), .32, 1.1, M['rouille'], v=16)
R.cone('pot-cone', (-.6, 1.0, .9), .08, .32, .4, M['rouille'])
for dx in (-.25, .25):
    for dy in (-.25, .25): R.boite('pied', (-.6 + dx, 1.0 + dy, .55), (.05, .05, .9), M['fer'])
R.echelle((FX - .95, FY - .3, .12), 2.4, M['fer'])

# ---- trois cowpers à l'arrière ----
for i, x in enumerate((.3, 1.25, 2.2)):
    R.cylindre('cowper', (x, .75, 1.25), .4, 2.3, M['acier'], v=20)
    R.dome('cowper-dome', (x, .75, 2.4), .4, M['acier'])
    for z in (.6, 1.3, 2.0): R.tore('cerclage', (x, .75, z), .405, .02, M['fer'])
    R.tube('vent', [(x, .35, 1.5), (x, .1, 1.5)], .07, M['rouille'])
R.tube('vent-chaud', [(2.4, .1, 1.5), (-.9, .1, 1.5), (-1.05, .25, 1.05)], .09, M['rouille'])
R.cylindre('cheminee', (3.05, 1.0, 1.5), .16, 2.9, M['brique'], v=12)
R.tore('cheminee-bague', (3.05, 1.0, 2.9), .17, .03, M['fer'])
R.tube('carneau', [(2.6, .75, .4), (3.05, 1.0, .4)], .09, M['fer'])

# ---- halle de coulée, en façade ----
R.boite('halle', (1.45, -.75, .65), (3.5, 1.2, 1.1), M['bardage'])
R.toit2('halle-toit', (1.45, -.75, 1.2), (3.65, 1.35), .35, M['toit'])
R.boite('lanterneau', (1.45, -.75, 1.6), (2.6, .3, .18), M['toit'])
for x in (.0, .7, 1.4, 2.1, 2.8): R.boite('poteau', (x, -1.36, .65), (.06, .04, 1.1), M['fer'])
for x in (.35, 1.05, 2.45): R.boite('fenetre', (x, -1.37, .85), (.36, .02, .2), M['vitre'])
R.boite('porte', (1.75, -1.37, .45), (.5, .02, .7), M['porte'])
R.boite('trou-coulee', (-.55, -.75, .35), (.3, .9, .4), M['fer'])                 # rigole entre four et halle
lueur = R.boite('lueur', (-.55, -1.2, .3), (.24, .02, .2), M['lueur'])
P.append((lueur, lambda ph: R.lueur_force(M['lueur'], 6 + 5 * math.sin(ph * math.tau * 2) ** 2)))

# ---- monte-charge incliné (entrée ouest) ----
pied, tete = Vector((-3.25, FY, .35)), Vector((FX - .3, FY, 2.85))
R.pont_incline('skip', pied, tete, .42, M)
R.boite('recette', (-3.1, FY, .45), (.7, .9, .7), M['bardage'])                 # recette du minerai
R.toit2('recette-toit', (-3.1, FY, .8), (.8, 1.0), .15, M['toit'])
benne = R.boite('benne', tuple(pied), (.34, .3, .22), M['jaune'])
def anime_benne(ph, b=benne):
    s = (1 - math.cos(ph * math.tau)) / 2
    b.location = pied.lerp(tete, .12 + .8 * s) + Vector((0, 0, .2))
    b.rotation_euler = (0, -math.atan2(tete.z - pied.z, tete.x - pied.x), 0)
P.append((benne, anime_benne))

# ---- bouches de tapis (placées exactement aux ports du jeu) ----
R.bouche('entree-ouest', (-3.5, 0), 'W', 'in', M)
R.bouche('entree-sud', (0.0, -1.5), 'S', 'in', M, contre=-1.36)
R.bouche('sortie-est', (3.5, 0), 'E', 'out', M, contre=3.2)
R.boite('tremie-charbon', (0.0, -1.2, .4), (.7, .5, .6), M['bardage'])         # trémie du charbon au pied de la halle

R.rendre_orientations('haut-fourneau', OUT, (7, 3), P, NIMG)
