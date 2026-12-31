"""Pièces à combiner du style héroïque. python base.py <UAL1.glb> <dossier> <anny/data> <pièce…> ; pièces : tete-h1..3, tete-f1..3, coiffe-h1..3, coiffe-f1..3, barbe-1..3
Même squelette que corps-h.glb (heros.py … heroique corps) et corps-f.glb (villageoise.py … corps). Une coiffure ou une barbe est faite sur le visage 1 ; les formes « v2 » et « v3 » l'ajustent aux deux autres."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coiffures import *
from pieces import *
UAL, D, DATA = sys.argv[1:4]
PEAU = dict(h=('c98d6b', 'd19c7c', 'b67a58'), f=('d49c7c',) * 3); IRIS = dict(h=('6f8fa0', '5f7d4c', '6a4a30'), f=('4f8a5a', '6b4a2e', '5f86a8')); COULEUR = dict(h=('6a3c20', '8a6236', '35261f'), f=('5c3423', '7e4526', '2e211d')); SOURCIL = dict(h=((.036, 70), (.028, 60), (.044, 84)), f=((.021, 54), (.023, 56), (.019, 50))); JOUE = dict(h=.30, f=0)
def visage(s, n, piece):
    """tête complète : peau (cou et décolleté compris pour la femme), yeux, cils, sourcils"""
    rig = Rig(UAL); h = Perso(rig, .17); t = Tete(DATA, ('k' if s == 'h' else 'f') + str(n), s == 'f'); ch_, p = '6a3c20' if s == 'h' else '5c3423', PEAU[s][n - 1]; MODELE[0] = .85 if s == 'h' else .55
    if s == 'h':
        monter(h, t, p, ch_, IRIS[s][n - 1], barbe=JOUE['h']); ch = Chaine(rig, heros_ech())
    else:
        t1 = t if n == 1 else Tete(DATA, 'f1', True); h.ech_m = .102; co = Corps(t1, rig, .102); t.monde = t1.monde; h.rig = co.rig; W = co.poids0(t1.P); X = co.met(t.P, W); C = t.peau(p, ch_, 0); a = X[t.T]; ok = (a[:, :, 1].min(1) > 1.13) & (np.abs(a[:, :, 0]).max(1) < .25) & (t.masq['inside-mouth'][t.T].min(1) < .6); T = t.T[ok]; u, i = np.unique(T, return_inverse=True); h.piece('peau', X[u], i.reshape(-1, 3), 'ffffff', os=lambda V: W[u], mat='peau', tri=10 ** 9, bord=0, angle=180, peint=lambda V, b: C[u], normales=X[u], morph={k: d[u] for k, d in t.dP.items()}); visage_objets(h, t, IRIS[s][n - 1], C2=p); ch = Chaine(co.rig, heros_ech(True))
    ep, nb = SOURCIL[s][n - 1]; sourcils_fins(t, h, '4a2814', ep, nb); fabrique_peinte(h, ch, f'{D}/{piece}.glb', Z=1024, dens=dict(oeil=1.6, cils=.5), tex=dict(sourcils=tx_sourcil('38200f' if s == 'h' else '4a2a1a')), BM=.10)
def pose(s, genre, n, piece):
    rig = Rig(UAL); h = Perso(rig, .17); lettre = 'k' if s == 'h' else 'f'; t = Tete(DATA, lettre + '1', s == 'f'); W = None
    if s == 'f': h.ech_m = .102; co = Corps(t, rig, .102); rig = h.rig = co.rig; C = Coiffeur.corps(t, co); h.piece('_corps', co.P0, [q for f in t.G['body'] for a in [[x[0] for x in f]] for q in ((a[0], a[1], a[2]), (a[0], a[2], a[-1])) if len(set(q)) == 3], 'ffffff', os=lambda V: co.poids0(t.V[:len(V)]) if len(V) == 13380 else co.W0[:len(V)], tri=10 ** 9)
    else: C = Coiffeur.tete(t); h.piece('_corps', t.monde(t.P), t.T, 'ffffff', os='Head', tri=10 ** 9)
    # ajustement aux visages 2 et 3 : le déplacement de la peau toute proche, lissé
    ec = {}; kd = cKDTree(t.P); o = t.mi if s == 'h' else 0
    for k in (2, 3): u = Tete(DATA, lettre + str(k), s == 'f', t); ec[f'v{k}'] = (u.P - (u.mi if s == 'h' else 0)) - (t.P - o)
    def morph(V, k): d, i = kd.query(V, 16); g = np.exp(-(d / (d[:, :1] + .10)) ** 2); return (ec[k][i] * g[:, :, None]).sum(1) / g.sum(1)[:, None] * ls(1.4, .5, d[:, :1]) * (ls(t.menton[1] - .65, t.menton[1] - .15, V[:, 1:2]) if genre == 'barbe' else 1)
    p0 = Rubans.piece; Rubans.piece = lambda s_, h_, nom, coul, **k: p0(s_, h_, nom, coul, **{**k, 'morph': morph}); t.X = ec; col = COULEUR[s][n - 1]
    if genre == 'barbe': col = COULEUR['h'][0]; barbe(t, h, col, ('pleine', 'longue', 'bouc')[n - 1])
    else: calotte(C, h, col, morph)
    if genre == 'barbe': pass
    elif s == 'f': (lambda: longue(C, h, rig, col), lambda: queue(C, h, rig, col), lambda: carre(C, h, rig, col))[n - 1]()
    else: (lambda: arriere(C, h, rig, col), lambda: court(C, h, rig, col), lambda: longue(C, h, rig, col, g=12, raie=.06, bas=(6.18, 6.30), alea=.08, p_dev=.30, nuque=.24, onde=(.02, .04), serre=.5, os='Head', recul=.25))[n - 1]()
    fabrique_peinte(h, Chaine(rig, heros_ech(s == 'f')), f'{D}/{piece}.glb', Z=1024, tex=dict(cheveux=tx_racine(col), barbe=tx_racine(col)), BM=.85)
for piece in sys.argv[4:]:
    q, x = piece.split('-'); print('---', piece)
    if q == 'tete': visage(x[0], int(x[1]), piece)
    elif q == 'coiffe': pose(x[0], q, int(x[1]), piece)
    else: pose('h', 'barbe', int(x), piece)
