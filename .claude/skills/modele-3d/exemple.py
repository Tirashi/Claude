"""Modèle complet à copier : un petit veilleur à grosse tête (proportions de KayKit), lanterne au bout d'un bâton, repos et marche.
   "$PY" .claude/skills/modele-3d/exemple.py <dossier> [apercu]     (apercu : s'arrête après la planche, sans texture ni export)"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from atelier3d import *
D = os.path.abspath(sys.argv[1]); os.makedirs(D, exist_ok=True); debut()

for n, c, k in (('manteau', '35607a', dict(rug=.9, grain=(60, .14), usure='6b98ad')), ('peau', 'e0a583', dict(rug=.6, grain=(12, .05))), ('bonnet', 'b4482f', dict(rug=.9, grain=(70, .16))),
                ('laine', 'eadfc8', dict(rug=.9)), ('cuir', '5c3b28', dict(rug=.6, usure='94684a')), ('bois', '7a5535', dict(rug=.8, etire=(4, 4, .5), grain=(20, .2))),
                ('laiton', 'c9973f', dict(rug=.35, metal=.9, usure='f0cf86')), ('oeil', '17120f', dict(rug=.3, grain=(5, 0))), ('flamme', 'ffbe5c', dict(emis=6))): matiere(n, c, **k)

# squelette : hanche, genou et cheville presque alignés, genou un peu devant
BAT = V((-.4, -.2, 0)); OS = {'racine': ((0, 0, 0), (0, 0, .15), None), 'bassin': ((0, 0, .42), (0, 0, .55), 'racine'), 'torse': ((0, 0, .55), (0, 0, .82), 'bassin'), 'tete': ((0, 0, .84), (0, 0, 1.4), 'torse'),
      'baton': (tuple(BAT), tuple(BAT + V((0, 0, .3))), 'racine'), 'lampe': (tuple(BAT + V((0, -.17, 1.34))), tuple(BAT + V((0, -.17, 1.2))), 'baton')}
for c, s in (('.G', 1), ('.D', -1)):
    OS.update({'cuisse' + c: ((s * .1, 0, .42), (s * .105, -.012, .24), 'bassin'), 'tibia' + c: ((s * .105, -.012, .24), (s * .11, .01, .07), 'cuisse' + c), 'pied' + c: ((s * .11, .01, .07), (s * .12, -.1, .03), 'tibia' + c),
               'bras' + c: ((s * .17, 0, .78), (s * .29, .01, .64), 'torse'), 'avant' + c: ((s * .29, .01, .64), (s * .4, -.02, .51), 'bras' + c), 'main' + c: ((s * .4, -.02, .51), (s * .45, -.03, .45), 'avant' + c)})
squelette(OS)

# tronc et tête
tour('manteau', [(.2, .27), (.215, .3), (.2, .42), (.185, .56), (.17, .7), (.13, .81), (.07, .86)], 'manteau', poids_hauteur((.45, 'bassin'), (.65, 'torse')), seg=16)
tour('ourlet', [(.2, .262), (.226, .27), (.226, .31), (.207, .318)], 'laine', 'bassin', seg=16, bouts=(False, False)); tour('ceinture', [(.185, .5), (.205, .505), (.203, .55), (.182, .555)], 'cuir', 'bassin', seg=16, bouts=(False, False)); boite('boucle', (0, -.203, .527), (.06, .02, .05), 'laiton', 'bassin')
boule('tete', (0, 0, 1.1), (.27, .25, .25), 'peau', 'tete', seg=18, an=12, defo=lambda p, u: V((p.x * (1 - .1 * max(0, -u.z)), p.y, p.z))); boule('nez', (0, -.255, 1.06), (.04, .04, .034), 'peau', 'tete', seg=8)
for s in (1, -1): boule('oeil', (s * .095, -.226, 1.1), (.026, .02, .036), 'oeil', 'tete', seg=8); boule('oreille', (s * .265, .01, 1.07), (.03, .045, .05), 'peau', 'tete', seg=8); tube('sourcil', [(s * .055, -.244, 1.165), (s * .1, -.236, 1.18), (s * .145, -.212, 1.165)], [.01, .015, .008], 'cuir', 'tete', seg=6)
tour('bord', [(.235, 1.2), (.275, 1.21), (.28, 1.27), (.24, 1.28)], 'laine', 'tete', seg=18, bouts=(False, False)); tube('bonnet', [(0, 0, 1.24), (0, 0, 1.3), (0, .02, 1.4), (.03, .06, 1.49), (.09, .1, 1.53)], [.255, .245, .17, .09, .04], 'bonnet', 'tete', seg=14, haut=(0, 1, 0)); boule('pompon', (.12, .115, 1.52), (.06, .06, .06), 'laine', 'tete', seg=8)
# membres ; PRISE : où passe le manche dans la main au repos, sens des doigts, sens du manche
PRISE = {}
for c, s in (('.G', 1), ('.D', -1)):
    A, B, C, E = (V(OS[n + c][0]) for n in ('bras', 'avant', 'main', 'main')); E = V(OS['main' + c][1]); d = (E - C).normalized()
    tube('manche', [A.lerp(B, -.42), A.lerp(B, -.2), A.lerp(B, .1), A.lerp(B, .5), B, B.lerp(C, .5), B.lerp(C, .95)], [.02, .052, .066, .07, .072, .072, .078], 'manteau', poids_chaine(['bras' + c, 'avant' + c]), seg=10); tube('revers', [C - d * .03, C - d * .025, C + d * .012, C + d * .015], [.07, .086, .086, .07], 'laine', 'avant' + c, seg=10)
    av = V((0, -1, 0)); av = (av - d * av.dot(d)).normalized(); paume = d.cross(av) * s; paume = paume if paume.x * s < 0 else -paume; P = C + d * .055 + paume * .045; PRISE[c] = (P, d, av)
    boule('main', C + d * .045, (.055, .055, .05), 'peau', 'main' + c, seg=8); tube('doigts', [C + d * .07, C + d * .108 + paume * .03, C + d * .1 + paume * .08, C + d * .06 + paume * .092], [(.045, .024), (.045, .024), (.04, .022), (.03, .015)], 'peau', 'main' + c, seg=6, haut=av); tube('pouce', [C + d * .03 + av * .04, C + d * .05 + av * .062 + paume * .04, C + d * .07 + av * .055 + paume * .08], [.022, .022, .014], 'peau', 'main' + c, seg=6)
    H, K, T = (V(OS[n + c][0]) for n in ('cuisse', 'tibia', 'pied')); tube('jambe', [H, H.lerp(K, .6), K, K.lerp(T, .5), T], [.075, .072, .068, .066, .064], 'cuir', poids_chaine(['cuisse' + c, 'tibia' + c], .04), seg=8, haut=(0, -1, 0))
    boule('botte', (s * .115, -.045, .06), (.075, .125, .07), 'cuir', 'pied' + c, seg=12, an=7, defo=lambda p, u: V((p.x, p.y, max(p.z, -.06))))
# bâton et lanterne
B0 = BAT; tube('baton', [B0, B0 + V((0, 0, .5)), B0 + V((0, 0, 1.0)), B0 + V((0, 0, 1.4)), B0 + V((0, -.06, 1.47)), B0 + V((0, -.14, 1.45)), B0 + V((0, -.17, 1.38)), B0 + V((0, -.17, 1.335))], [.02, .023, .022, .021, .02, .018, .016, .014], 'bois', 'baton', seg=7, haut=(1, 0, 0))
L = (BAT.x, BAT.y - .17); tour('toit', [(.012, 1.345), (.014, 1.31), (.06, 1.27), (.065, 1.255), (.045, 1.25)][::-1], 'laiton', 'lampe', L, 6, angle=35); tour('socle', [(.045, 1.1), (.062, 1.105), (.062, 1.125), (.045, 1.13)], 'laiton', 'lampe', L, 6, angle=35); boule('flamme', (*L, 1.19), (.036, .036, .066), 'flamme', 'lampe', seg=8)
for k in range(6): a = 2 * pi * k / 6; tube('montant', [(L[0] + cos(a) * .05, L[1] + sin(a) * .05, 1.12), (L[0] + cos(a) * .05, L[1] + sin(a) * .05, 1.26)], [.006, .006], 'laiton', 'lampe', seg=4)
reunir('Veilleur', tenus=('baton',))

# poses : tout part de réglages en mètres et en degrés, puis les mains et les pieds vont sur leurs cibles
Rx = lambda d: M.Rotation(math.radians(d), 4, 'X')
def corps_(bas=0, penche=0, roule=0, pivot=0, tete=(0, 0, 0)):
    deplace('bassin', (0, 0, -.012 + bas)); tourne('bassin', 'Z', pivot); tourne('torse', 'X', penche); tourne('torse', 'Y', roule); tourne('torse', 'Z', -1.6 * pivot)
    for ax, d in zip('XYZ', tete): tourne('tete', ax, d)
def pied(c, y=0, leve=0, deg=0): T = V(OS['pied' + c][0]); deux_os('cuisse' + c, 'tibia' + c, T + V((0, y, leve)), (0, -1, 0)); oriente('pied' + c, Rx(deg))
def tient(incline=0, avance=0, leve=0, pend=0):
    deplace('baton', (.06, avance, leve)); tourne('baton', 'X', incline); oriente('lampe', Rx(pend)); MAJ(); m = S.P['baton'].matrix @ S.REST['baton'].inverted(); saisir('.D', m @ (BAT + V((0, 0, .66))), (.25, -1, 0), m.to_3x3() @ V((0, 0, 1)), (-1, .6, -.3), PRISE['.D'])
def repos(t):
    s = sin(2 * pi * t); corps_(.004 * s, 1.5 * s, tete=(2 * sin(2 * pi * t - .7), 3, 6 * s)); pied('.G'); pied('.D'); tient(pend=3 * s); deux_os('bras.G', 'avant.G', (.3, -.06 - .01 * s, .5 + .006 * s), (1, .6, 0))
PAS, APPUI, N = .24, .6, 22   # longueur d'un appui, part du cycle au sol, images : en jeu, avancer de PAS / (APPUI * N / 30) par seconde
def foulee(p):
    p %= 1
    if p < APPUI: k = p / APPUI; return -PAS / 2 + PAS * k, 0, 0   # à plat, vitesse constante : le pied ne glisse pas
    k = (p - APPUI) / (1 - APPUI); return PAS / 2 - PAS * k * k * (3 - 2 * k), .045 * sin(pi * k), 24 * sin(pi * k) * (1 - 1.6 * k)
def marche(t):
    c, c2 = cos(2 * pi * t), cos(4 * pi * (t - .05)); corps_(-.03 + .01 * c2, 4, 2 * sin(2 * pi * t), 6 * c, (-3, 0, 0)); pied('.G', *foulee(t)); pied('.D', *foulee(t + .5))
    y, l, _ = foulee(t); tient(-y * 12, y * .35, l * .8, 6 * sin(4 * pi * t)); deux_os('bras.G', 'avant.G', (.32, -.03 + .13 * c, .5), (1, .6, 0))
repose(); repos(.1); planche(D + '/planche.png', taille=420); planche(D + '/prise.png', ('trois', 'face', 'profil'), 360, zoom=((-.4, -.22, .66), .17))
if 'apercu' in sys.argv: sys.exit()
cuire(D, 1024); mouvement('repos', 90, repos, bougent=('bassin', 'baton')); mouvement('marche', N, marche, bougent=('bassin', 'baton')); film(D + '/marche.png', 'marche'); exporter(D + '/veilleur.glb', D + '/veilleur.blend')
